// Lyrics fetching, word-level timing, caching, and demo song engine.
const fs = require('fs');
const path = require('path');

function safeFileName(text) {
  return String(text || '')
    .replace(/[\\/:*?"<>|]/g, '_')
    .trim()
    .slice(0, 120) || 'track';
}

function countSyllables(word) {
  const clean = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 1;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

function buildWordTiming(text, start, end) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  let dur = Math.max(0.45, end - start);
  const maxPhrase = Math.max(1.8, words.length * 0.56);
  if (dur > maxPhrase) dur = maxPhrase;

  const weights = words.map((w) => {
    let wt = countSyllables(w) * 1.15 + Math.min(4, w.replace(/[^a-zA-Z0-9]/g, '').length * 0.28);
    if (/[,;:]$/.test(w)) wt += 0.65;
    if (/[.!?]$/.test(w)) wt += 0.9;
    return Math.max(0.8, wt);
  });
  const totalW = weights.reduce((a, b) => a + b, 0);

  let cur = start;
  return words.map((w, i) => {
    const wd = (weights[i] / totalW) * dur;
    const item = { w, s: +cur.toFixed(3), e: +(cur + wd).toFixed(3) };
    cur += wd;
    return item;
  });
}

function parseLrc(lrcText, fallbackDuration = 240) {
  const raw = [];
  for (const line of String(lrcText || '').split(/\r?\n/)) {
    const stamps = [...line.matchAll(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g)];
    if (!stamps.length) continue;
    const body = line.replace(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g, '').trim();
    if (!body) continue;
    const hasWordTags = /<\d{1,2}:\d{2}[.:]\d{1,3}>/.test(body);
    for (const m of stamps) {
      const min = parseInt(m[1], 10);
      const sec = parseInt(m[2], 10);
      const frac = m[3] ? parseFloat('0.' + m[3]) : 0;
      raw.push({ start: min * 60 + sec + frac, body, hasWordTags });
    }
  }
  raw.sort((a, b) => a.start - b.start);

  return raw.map((item, i) => {
    const nextStart = i < raw.length - 1
      ? Math.max(item.start + 0.5, raw[i + 1].start)
      : Math.max(item.start + 4.0, fallbackDuration || item.start + 4.0);

    if (item.hasWordTags) {
      const tags = [...item.body.matchAll(/<(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?>\s*([^<]+)/g)];
      const tmp = tags
        .map((t) => ({
          s: parseInt(t[1], 10) * 60 + parseInt(t[2], 10) + (t[3] ? parseFloat('0.' + t[3]) : 0),
          w: t[4].trim()
        }))
        .filter((x) => x.w);
      if (tmp.length) {
        const words = tmp.map((x, idx) => ({
          w: x.w,
          s: +x.s.toFixed(3),
          e: +(idx < tmp.length - 1 ? Math.max(x.s + 0.12, tmp[idx + 1].s) : Math.min(nextStart, x.s + 0.7)).toFixed(3)
        }));
        return {
          start: +item.start.toFixed(3),
          end: +nextStart.toFixed(3),
          text: words.map((x) => x.w).join(' '),
          words
        };
      }
    }

    return {
      start: +item.start.toFixed(3),
      end: +nextStart.toFixed(3),
      text: item.body,
      words: buildWordTiming(item.body, item.start, nextStart)
    };
  });
}

function parseNetEaseYrc(yrcText) {
  const out = [];
  for (const rawLine of String(yrcText || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('{')) continue;
    const hdr = line.match(/^\[(\d+),(\d+)\](.*)$/);
    if (!hdr) continue;
    const lineStart = parseInt(hdr[1], 10) / 1000;
    const lineDur = parseInt(hdr[2], 10) / 1000;
    const tokens = [...hdr[3].matchAll(/\((\d+),(\d+),\d+\)([^(]*)/g)];
    if (!tokens.length) continue;

    const words = [];
    let curWord = '';
    let curS = -1;
    let curE = 0;

    const flush = () => {
      if (curWord) {
        words.push({ w: curWord, s: +curS.toFixed(3), e: +Math.max(curS + 0.08, curE).toFixed(3) });
        curWord = '';
        curS = -1;
      }
    };

    for (const tok of tokens) {
      const ts = parseInt(tok[1], 10) / 1000;
      const td = parseInt(tok[2], 10) / 1000;
      const chunk = tok[3] || '';
      if (!chunk || /^\s+$/.test(chunk)) {
        flush();
        continue;
      }
      if (/^\s/.test(chunk)) flush();
      const piece = chunk.trim();
      if (piece) {
        if (curS < 0) curS = ts;
        curWord += piece;
        curE = ts + td;
      }
      if (/\s$/.test(chunk)) flush();
    }
    flush();

    if (!words.length) continue;
    out.push({
      start: +lineStart.toFixed(3),
      end: +(lineStart + Math.max(0.6, lineDur)).toFixed(3),
      text: words.map((x) => x.w).join(' '),
      words
    });
  }
  return out;
}

async function fetchJson(url, headers = {}, timeoutMs = 5500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers, signal: ctrl.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function parseTtmlTime(str) {
  if (!str) return 0;
  const s = String(str).trim();
  if (/^\d+(?:\.\d+)?s?$/.test(s)) return parseFloat(s);
  const parts = s.split(':').map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parseFloat(s) || 0;
}

function unescapeXml(s) {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

function parseBetterLyricsTtml(ttml) {
  if (!ttml || !/itunes:timing="Word"/i.test(ttml)) return [];
  const pMatches = [...String(ttml).matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/gi)];
  const out = [];
  for (const pm of pMatches) {
    const attrs = pm[1] || '';
    const inner = pm[2] || '';
    const bM = attrs.match(/begin="([^"]+)"/i);
    const eM = attrs.match(/end="([^"]+)"/i);
    if (!bM) continue;
    const pStart = parseTtmlTime(bM[1]);
    const pEnd = eM ? parseTtmlTime(eM[1]) : pStart + 3.0;

    // Extract syllable/word spans + detect trailing spaces between spans
    const spanRe = /<span\b([^>]*)>([\s\S]*?)<\/span>(\s*)/gi;
    const words = [];
    let curWord = '';
    let curS = -1;
    let curE = 0;
    let sm;
    while ((sm = spanRe.exec(inner)) !== null) {
      const sa = sm[1] || '';
      if (/ttm:role="x-bg"/i.test(sa)) continue; // skip overlapping background vocal duplicates cleanly
      const sb = sa.match(/begin="([^"]+)"/i);
      const se = sa.match(/end="([^"]+)"/i);
      const rawTxt = unescapeXml(sm[2].replace(/<[^>]+>/g, ''));
      const trailingSpace = sm[3] && sm[3].length > 0;
      const chunk = rawTxt.trim();
      if (!chunk) {
        if (curWord) { words.push({ w: curWord, s: +curS.toFixed(3), e: +Math.max(curS + 0.08, curE).toFixed(3) }); curWord = ''; curS = -1; }
        continue;
      }
      const ws = sb ? parseTtmlTime(sb[1]) : (curS >= 0 ? curE : pStart);
      const we = se ? parseTtmlTime(se[1]) : ws + 0.25;
      if (curS < 0) curS = ws;
      curWord += chunk;
      curE = Math.max(curE, we);
      if (trailingSpace || /\s$/.test(rawTxt)) {
        words.push({ w: curWord, s: +curS.toFixed(3), e: +Math.max(curS + 0.08, curE).toFixed(3) });
        curWord = ''; curS = -1; curE = 0;
      }
    }
    if (curWord) {
      words.push({ w: curWord, s: +curS.toFixed(3), e: +Math.max(curS + 0.08, curE).toFixed(3) });
    }
    if (!words.length) continue;
    out.push({
      start: +pStart.toFixed(3),
      end: +Math.max(pEnd, words[words.length - 1].e + 0.1).toFixed(3),
      text: words.map((x) => x.w).join(' '),
      words
    });
  }
  return out;
}

async function fetchBetterLyrics(artist, title) {
  const url = `https://lyrics-api.boidu.dev/getLyrics?a=${encodeURIComponent(artist || '')}&s=${encodeURIComponent(title || '')}`;
  const data = await fetchJson(url, { 'User-Agent': 'VerciFree/2.0' }, 4500);
  if (!data || !data.ttml) return null;
  const lines = parseBetterLyricsTtml(data.ttml);
  if (lines.length >= 2) {
    return { ok: true, source: 'Better Lyrics', timing: 'word-by-word', wordSynced: true, lines };
  }
  return null;
}

async function fetchNetEaseWordLyrics(artist, title, duration) {
  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    'Referer': 'https://music.163.com/'
  };
  const q = encodeURIComponent(`${artist} ${title}`.trim());
  const search = await fetchJson(`https://music.163.com/api/search/get?s=${q}&type=1&limit=6`, headers, 5000);
  const songs = search && search.result && search.result.songs;
  if (!Array.isArray(songs) || !songs.length) return null;

  const targetMs = duration > 5 ? duration * 1000 : 0;
  let best = null;
  let bestScore = -1;
  const lowTitle = String(title || '').toLowerCase().trim();

  for (const song of songs) {
    const diff = targetMs ? Math.abs((song.duration || 0) - targetMs) : 0;
    if (targetMs && diff > 14000) continue;
    let score = 100 - diff / 200;
    const sName = String(song.name || '').toLowerCase();
    if (sName === lowTitle) score += 30;
    else if (sName.includes(lowTitle)) score += 15;
    if (score > bestScore) {
      bestScore = score;
      best = song;
    }
  }
  if (!best) return null;

  const lyricData = await fetchJson(
    `https://music.163.com/api/song/lyric/v1?id=${best.id}&cp=false&tv=0&kv=0&lv=0&rv=0&yv=0&ytv=0&yrv=0`,
    headers,
    5000
  );
  if (lyricData && lyricData.yrc && lyricData.yrc.lyric) {
    const lines = parseNetEaseYrc(lyricData.yrc.lyric);
    if (lines.length >= 2) {
      return { ok: true, source: 'NetEase', timing: 'word-by-word', wordSynced: true, lines };
    }
  }
  return null;
}

async function fetchLrclib(artist, title, album, duration) {
  const headers = { 'User-Agent': 'VerciFree/2.0 (desktop lyrics app)' };
  const params = new URLSearchParams({ artist_name: artist || '', track_name: title || '' });
  if (album) params.set('album_name', album);
  if (duration > 5) params.set('duration', String(Math.round(duration)));

  let data = await fetchJson(`https://lrclib.net/api/get?${params.toString()}`, headers, 5500);
  if (!data || !data.syncedLyrics) {
    const q = encodeURIComponent(`${artist} ${title}`.trim());
    const list = await fetchJson(`https://lrclib.net/api/search?q=${q}`, headers, 5500);
    if (Array.isArray(list) && list.length) {
      data = list.find((x) => x.syncedLyrics) || list.find((x) => x.plainLyrics) || null;
    }
  }
  if (!data) return null;

  if (data.syncedLyrics) {
    const lines = parseLrc(data.syncedLyrics, duration || 240);
    if (lines.length) {
      const hasWord = /<\d{1,2}:\d{2}[.:]\d{1,3}>/.test(data.syncedLyrics);
      return {
        ok: true,
        source: 'LRCLIB',
        timing: hasWord ? 'word-by-word' : 'line-by-line',
        wordSynced: hasWord,
        lines
      };
    }
  }
  if (data.plainLyrics) {
    const arr = String(data.plainLyrics).split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    if (arr.length) {
      const step = duration > 10 ? duration / arr.length : 3.2;
      const lines = arr.map((text, i) => {
        const s = i * step;
        const e = s + step;
        return { start: +s.toFixed(3), end: +e.toFixed(3), text, words: buildWordTiming(text, s, e) };
      });
      return { ok: true, source: 'LRCLIB (plain)', timing: 'estimated', wordSynced: false, lines };
    }
  }
  return null;
}

function getDemoTrack() {
  const raw = [
    { start: 0.2,  text: 'Every clock in the city slows down' },
    { start: 3.4,  text: 'I keep your name like a lucky coin' },
    { start: 6.6,  text: 'Wait another minute till the morning comes' },
    { start: 10.1, text: 'Fire in your eyes beneath the midnight moon' },
    { start: 13.7, text: 'Rain across the road and hearts returning home' },
    { start: 17.4, text: 'Silver water drifting through a neon sky' },
    { start: 21.0, text: 'Turn the music louder while the shadows dance' },
    { start: 24.7, text: 'Cold coffee warming on a quiet window ledge' },
    { start: 28.4, text: 'Calling out your number through the summer night' },
    { start: 32.0, text: 'Save a little magic for the morning light' }
  ];
  const duration = 36.2;
  const lines = raw.map((r, i) => {
    const end = i < raw.length - 1 ? raw[i + 1].start : duration;
    return {
      start: r.start,
      end,
      text: r.text,
      words: buildWordTiming(r.text, r.start, end - 0.15)
    };
  });
  return {
    title: 'City Slows (Built-in Demo)',
    artist: 'VerciFree Preview',
    album: 'Preview Track',
    duration,
    lyrics: {
      ok: true,
      source: 'Demo Track',
      timing: 'word-by-word',
      wordSynced: true,
      lines
    }
  };
}

function isCreditOrNoiseLine(text) {
  const s = String(text || '').trim();
  if (!s) return true;
  if (/^[\s♪♫♩♬*\-–—.•·]+$/.test(s)) return true;
  if (/(作词|作曲|编曲|制作人|混音|母带|监制|录音|吉他|贝斯|鼓|和声|策划|出品|发行|统筹|营销)\s*[:：]/.test(s)) return true;
  if (/^(lyrics|music|written|composed|produced|arranged|mixed|mastered|recorded|vocals?|feat\.?|by)\s*[:\-–—]/i.test(s)) return true;
  // Filter standalone section headers like [Chorus], (Verse 1), （Bridge）
  if (/^[(\[（【]\s*(intro|outro|verse|chorus|pre-?chorus|post-?chorus|bridge|hook|interlude|instrumental|solo|break|ad-?lib)[^)\]）】]*[)\]）】]$/i.test(s)) return true;
  return false;
}

function cleanParsedLines(lines, artist = '', title = '') {
  const artistParts = String(artist || '')
    .toLowerCase()
    .split(/[,/&]|feat\.?|ft\.?/i)
    .map((p) => p.trim())
    .filter((p) => p.length >= 3);
  const titleLow = String(title || '').toLowerCase().trim();

  const filtered = lines.filter((line, idx) => {
    const t = String(line.text || '').trim();
    if (isCreditOrNoiseLine(t)) return false;

    // Normalize both ASCII () and full-width Chinese （） parentheses!
    const wrappedInParens = /^[(\[（【].+[)\]）】]$/.test(t);
    const bare = t.replace(/^[(\[（【]+|[)\]）】]+$/g, '').trim().toLowerCase();

    // Strip standalone artist name tags anywhere in the song (e.g. "（The Kid LAROI）", "(Justin Bieber)")
    if (wrappedInParens && artistParts.length) {
      const stripped = bare.replace(/\b(the|and|with|feat\.?|ft\.?|x)\b/g, ' ').replace(/[,/&]/g, ' ').replace(/\s+/g, ' ').trim();
      const matchesArtist = artistParts.some((ap) => bare === ap || bare.includes(ap));
      if (matchesArtist && stripped.length <= artistParts.join(' ').length + 10) {
        return false;
      }
    }

    // Skip title/artist header lines at the start
    if (idx <= 2 && artistParts.length && titleLow) {
      const hasArtist = artistParts.some((ap) => bare.includes(ap));
      if (hasArtist && bare.includes(titleLow) && bare.length < titleLow.length + artistParts.join(' ').length + 18) {
        return false;
      }
    }
    return true;
  });

  // Sort strictly by start and repair overlapping/zero-length word spans
  filtered.sort((a, b) => a.start - b.start);
  for (let i = 0; i < filtered.length; i++) {
    const cur = filtered[i];
    if (i < filtered.length - 1 && filtered[i + 1].start > cur.start) {
      cur.end = Math.min(cur.end, filtered[i + 1].start);
    }
    if (cur.end <= cur.start) cur.end = +(cur.start + 1.8).toFixed(3);
    if (Array.isArray(cur.words)) {
      cur.words = cur.words.filter((w) => w && w.w && String(w.w).trim() !== '');
      for (let k = 0; k < cur.words.length; k++) {
        const w = cur.words[k];
        if (k > 0 && w.s < cur.words[k - 1].s) w.s = cur.words[k - 1].e;
        if (w.e <= w.s) w.e = +(w.s + 0.16).toFixed(3);
      }
    }
  }
  return filtered;
}

class LyricsService {
  constructor(userDataDir) {
    this.cacheDir = path.join(userDataDir, 'lyrics-cache');
    this.localDir = path.join(userDataDir, 'Lyrics');
    fs.mkdirSync(this.cacheDir, { recursive: true });
    fs.mkdirSync(this.localDir, { recursive: true });
  }

  async lookup({ artist, title, album, duration, forceRefresh = false }) {
    if (!title) {
      return { ok: false, source: 'none', timing: 'none', wordSynced: false, lines: [] };
    }

    // 1. Check user's local .lrc files first
    const candidates = [
      path.join(this.localDir, `${safeFileName(`${artist} - ${title}`)}.lrc`),
      path.join(this.localDir, `${safeFileName(title)}.lrc`)
    ];
    for (const file of candidates) {
      if (fs.existsSync(file)) {
        try {
          const text = fs.readFileSync(file, 'utf8');
          const lines = parseLrc(text, duration || 240);
          if (lines.length) {
            const hasWord = /<\d{1,2}:\d{2}[.:]\d{1,3}>/.test(text);
            return {
              ok: true,
              source: 'Local .lrc',
              timing: hasWord ? 'word-by-word' : 'line-by-line',
              wordSynced: hasWord,
              lines
            };
          }
        } catch {}
      }
    }

    // 2. Disk cache (v4 adds Better Lyrics Apple-grade TTML word sync!)
    const cacheFile = path.join(this.cacheDir, `v4_${safeFileName(`${artist}__${title}`)}.json`);
    if (!forceRefresh && fs.existsSync(cacheFile)) {
      try {
        const cached = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
        if (cached && cached.ok && Array.isArray(cached.lines) && cached.lines.length) {
          return cached;
        }
      } catch {}
    }

    // 3. Race Better Lyrics (Apple-grade TTML Word sync used by Mochy!), NetEase yrc, and LRCLIB
    const [blResult, neResult, lrclibResult] = await Promise.all([
      fetchBetterLyrics(artist, title),
      fetchNetEaseWordLyrics(artist, title, duration || 0),
      fetchLrclib(artist, title, album || '', duration || 0)
    ]);

    const best = (blResult && blResult.wordSynced)
      ? blResult
      : (neResult && neResult.wordSynced)
        ? neResult
        : (lrclibResult || neResult || { ok: false, source: 'none', timing: 'none', wordSynced: false, lines: [] });

    if (best.ok && Array.isArray(best.lines)) {
      best.lines = cleanParsedLines(best.lines, artist, title);
      best.ok = best.lines.length > 0;
    }

    if (best.ok) {
      try {
        fs.writeFileSync(cacheFile, JSON.stringify(best), 'utf8');
      } catch {}
    }
    return best;
  }
}

module.exports = { LyricsService, getDemoTrack };
