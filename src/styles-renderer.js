// All 13 Verci-inspired real-time LETTER-BY-LETTER animated lyric renderers
// Flagship Native Design combines iOS Messages (grouped bubbles + tails + glow), Apple Maps, Notifications & Wallet.
// Constellation, Branches & Web feature full living 60fps procedural canvas motion.
(function (global) {
  const STYLES = [
    {
      id: 'native',
      name: 'Native Design',
      cat: 'iPhone screens',
      desc: 'Combined Messages, Maps, Notifications & Wallet cards gliding upward.',
      bg: ['#183a6e', '#040812', '#0a3366'],
      cardBg: 'linear-gradient(135deg, #1b4f9c 0%, #091830 58%, #0a84ff 125%)',
      mini: '<span style="background:#0a84ff;padding:4px 9px;border-radius:12px;font-size:11px;font-weight:600">You know</span>',
      native: true
    },
    {
      id: 'native-map',
      name: 'Native Design Map',
      cat: 'iPhone screens',
      desc: 'Apple Maps-style cards sliding upward as every letter lights up.',
      bg: ['#2b2e68', '#05070e', '#1e425e'],
      cardBg: 'linear-gradient(135deg, #25285a 0%, #101828 60%, #2a6f6b 125%)',
      mini: '<span style="font-size:11px;opacity:0.9">● Tokyo</span>',
      native: true
    },
    {
      id: 'native-money',
      name: 'Native Design Money',
      cat: 'iPhone screens',
      desc: 'Lyrics flowing letter-by-letter across a sleek dark Wallet card.',
      bg: ['#2b2c32', '#050507', '#40344e'],
      cardBg: 'linear-gradient(135deg, #2b2c35 0%, #0d0d11 65%, #5b4870 130%)',
      mini: '<span style="font-size:12px;letter-spacing:0.04em">CARD ···</span>',
      native: true
    },
    {
      id: 'native-notif',
      name: 'Native Design Notifications',
      cat: 'iPhone screens',
      desc: 'Glass lock-screen notifications sliding up on the beat.',
      bg: ['#312456', '#06050b', '#1b4965'],
      cardBg: 'linear-gradient(135deg, #432b7a 0%, #13111c 60%, #1c587a 130%)',
      mini: '<span style="background:rgba(255,255,255,0.16);padding:4px 8px;border-radius:8px;font-size:10px">now · lyric</span>',
      native: true
    },
    {
      id: 'ship',
      name: 'Ship',
      cat: 'Kinetic type',
      desc: 'Words land one by one on a wall that drifts in 3D.',
      bg: ['#0d3d64', '#08111c', '#a35d35'],
      cardBg: 'linear-gradient(125deg, #0d3a5d 0%, #1a3045 55%, #b1693d 125%)',
      mini: '<div style="line-height:1"><div>the</div><div style="background:#f0f2f5;color:#111;padding:0 5px;transform:rotate(-3deg);display:inline-block">city</div></div>'
    },
    {
      id: 'fisheye',
      name: 'Fisheye',
      cat: 'Kinetic type',
      desc: 'A tight stack of words bulging through a convex lens.',
      bg: ['#4a1f6d', '#0d0914', '#b55d53'],
      cardBg: 'linear-gradient(135deg, #501f73 0%, #7d2d5b 58%, #e07b5f 125%)',
      mini: '<div style="transform:scale(1.15)">the</div>'
    },
    {
      id: 'visual',
      name: 'Visual',
      cat: 'Kinetic type',
      desc: 'Big stacked words paired with minimalist inline icons.',
      bg: ['#57233f', '#0c0508', '#8d435c'],
      cardBg: 'linear-gradient(135deg, #3c1428 0%, #7f2f51 60%, #e08d6c 130%)',
      mini: '<span>moon ☾</span>'
    },
    {
      id: 'fisheye-visual',
      name: 'Fisheye Visual',
      cat: 'Kinetic type',
      desc: 'Convex lens words with minimalist icons beside matches.',
      bg: ['#0f4c45', '#071010', '#8f7d3a'],
      cardBg: 'linear-gradient(135deg, #0b514a 0%, #246858 58%, #c7a959 130%)',
      mini: '<span>◆ fire</span>'
    },
    {
      id: 'codestyle',
      name: 'Codestyle',
      cat: 'Motion scenes',
      desc: 'Typed out letter-by-letter like code under a blinking red cursor.',
      bg: ['#192534', '#06080b', '#6d232b'],
      cardBg: 'linear-gradient(135deg, #161b22 0%, #232c3d 60%, #8e2c38 130%)',
      mini: '<span style="font-family:Consolas,monospace;font-size:12px">hi<span style="color:#ff453a">|</span></span>'
    },
    {
      id: 'codestyle-visual',
      name: 'Codestyle Visual',
      cat: 'Motion scenes',
      desc: 'Code typing enhanced with inline word icons.',
      bg: ['#1f2438', '#06070c', '#6e4535'],
      cardBg: 'linear-gradient(135deg, #1c2238 0%, #3d335c 58%, #a65c42 130%)',
      mini: '<span style="font-family:Consolas,monospace;font-size:11px">city<span style="color:#ff453a">|</span></span>'
    },
    {
      id: 'branches',
      name: 'Branches',
      cat: 'Motion scenes',
      desc: 'A living branch grows & blossoms as words light up.',
      bg: ['#143b2c', '#060e0b', '#566b30'],
      cardBg: 'linear-gradient(135deg, #0e3829 0%, #1e5740 58%, #798c44 130%)',
      mini: '<span style="font-size:11px">─●─●─</span>'
    },
    {
      id: 'web',
      name: 'Web',
      cat: 'Motion scenes',
      desc: 'Spinning silk strands & dewdrops linking every word.',
      bg: ['#262344', '#07060d', '#3e4d70'],
      cardBg: 'linear-gradient(135deg, #1e1c3a 0%, #343461 58%, #5b71a1 130%)',
      mini: '<span style="font-size:12px">✳ web</span>'
    },
    {
      id: 'constellation',
      name: 'Constellation',
      cat: 'Motion scenes',
      desc: 'Shooting stars & glowing constellations across a drifting sky.',
      bg: ['#0d1f44', '#03060d', '#3c2666'],
      cardBg: 'linear-gradient(135deg, #0b1838 0%, #1e2759 58%, #634499 130%)',
      mini: '<span style="font-size:11px">✦──✦──★</span>'
    }
  ];

  const MAP_PLACES = [
    'Shibuya Crossing, Tokyo',
    'Marina Bay, Singapore',
    'Times Square, New York',
    'Soho, London',
    'Montmartre, Paris',
    'Marine Drive, Mumbai'
  ];

  const WALLET_RE = /\b(money|cash|gold|coin|coins|paid|price|rich|bank|dollar|buy|spend|lucky|diamond|diamonds|silver|worth|cost|time|clock)\b/i;

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }
  function easeOutCubic(x) {
    return 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  }
  function esc(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function fmtWord(word, settings) {
    const raw = String(word || '');
    if (settings && settings.romanizeHindi !== false && global.VerciTranslit) {
      return global.VerciTranslit.transliterateWord(raw);
    }
    return raw;
  }

  function getActiveLineIdx(lines, t) {
    if (!lines || !lines.length) return -1;
    for (let i = lines.length - 1; i >= 0; i--) {
      if (t >= lines[i].start - 0.14) return i;
    }
    return 0;
  }

  function getActiveWordIdx(line, t) {
    if (!line || !line.words || !line.words.length) return 0;
    for (let i = line.words.length - 1; i >= 0; i--) {
      if (t >= line.words[i].s) return i;
    }
    return 0;
  }

  function buildLetterLineHtml(line, settings, withIcons = false) {
    const words = line.words || [];
    return words.map((wt, wi) => {
      const disp = fmtWord(wt.w, settings);
      const chars = Array.from(disp);
      const spans = chars.map((ch, ci) =>
        `<span class="lt" data-w="${wi}" data-c="${ci}" data-n="${chars.length}">${esc(ch)}</span>`
      ).join('');
      const ico = withIcons && global.getLyricIconSvg ? global.getLyricIconSvg(disp) : '';
      return `<span class="wd" data-w="${wi}">${spans}${ico}</span>`;
    }).join(' ');
  }

  // Zero-alloc cached letter animation: caches DOM refs & last opacity per element, zero textShadow blur, zero querySelectorAll per frame!
  function prepareLetterMeta(rootEl) {
    const raw = rootEl.querySelectorAll('.lt');
    const list = [];
    for (let i = 0; i < raw.length; i++) {
      const el = raw[i];
      list.push({
        el,
        wi: Number(el.dataset.w),
        ci: Number(el.dataset.c),
        n: Math.max(1, Number(el.dataset.n)),
        lastOp: -1
      });
    }
    return list;
  }

  function animateLettersCached(letterMeta, line, t, opts = {}) {
    if (!letterMeta || !letterMeta.length || !line || !line.words) return;
    const minOp = opts.minOp !== undefined ? opts.minOp : 0.27;
    const words = line.words;

    for (let i = 0; i < letterMeta.length; i++) {
      const m = letterMeta[i];
      const wt = words[m.wi];
      if (!wt) continue;
      let op;
      if (t <= wt.s) {
        op = minOp;
      } else if (t >= wt.e) {
        op = 1;
      } else {
        const dur = Math.max(0.10, wt.e - wt.s);
        const wp = (t - wt.s) / dur;
        const charStart = (m.ci / m.n) * 0.84;
        const charWidth = Math.max(0.18, 1 / m.n + 0.16);
        const cp = clamp((wp - charStart) / charWidth, 0, 1);
        op = minOp + cp * (1 - minOp);
      }
      const rounded = Math.round(op * 50) / 50; // 2% steps = super silky & avoids redundant DOM writes!
      if (rounded !== m.lastOp) {
        m.lastOp = rounded;
        m.el.style.opacity = String(rounded);
      }
    }
  }

  function mapSvgGrid() {
    return `<svg class="map-grid" viewBox="0 0 360 84" preserveAspectRatio="none">
      <rect width="360" height="84" fill="#182230"/>
      <path d="M0 72 L110 22 L240 38 L360 10" stroke="#2c3e55" stroke-width="10" fill="none"/>
      <path d="M40 0 L150 84 M210 0 L185 84 M295 0 L330 84" stroke="#233246" stroke-width="6" fill="none"/>
      <path d="M0 28 L360 60" stroke="#2a3d54" stroke-width="4" fill="none"/>
      <rect x="64" y="30" width="38" height="20" rx="3" fill="#202e40"/>
      <rect x="130" y="8" width="44" height="22" rx="3" fill="#1f3142"/>
      <rect x="242" y="44" width="52" height="24" rx="3" fill="#22354a"/>
      <path d="M180 40 L180 16 L242 24" stroke="#0a84ff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.9"/>
    </svg>`;
  }

  // Decide which rich iOS card type each line uses inside the combined Native Design feed!
  // Mirrors real Verci 2: mostly grouped iMessage gray/blue bubbles, mixed with Maps, Notifications, and Wallet cards!
  function getNativeItemPlan(line, li) {
    const text = String(line.text || '');
    // Trigger Wallet card naturally on money/coin/time lyrics or every 9th line
    if (li > 0 && (li % 9 === 7 || (WALLET_RE.test(text) && li % 4 === 1))) {
      return { kind: 'wallet', side: 'center' };
    }
    // Apple Maps card every ~6th line (e.g. li=0 or 5 or 11 so users immediately see variety!)
    if (li === 3 || (li > 3 && li % 6 === 3)) {
      return { kind: 'map', side: 'in' };
    }
    // Glass Notification card occasionally
    if (li > 0 && li % 8 === 5) {
      return { kind: 'notif', side: 'center' };
    }
    // Grouped iMessage rhythm: [in, in, out, out, in, ...] just like real Verci hero video!
    const cycle = ['in', 'in', 'out', 'out', 'in', 'out'];
    const side = cycle[li % cycle.length];
    return { kind: 'msg', side };
  }

  function drawStarShape(ctx, x, y, r, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(0, -r * 2.2);
    ctx.quadraticCurveTo(r * 0.28, -r * 0.28, r * 2.2, 0);
    ctx.quadraticCurveTo(r * 0.28, r * 0.28, 0, r * 2.2);
    ctx.quadraticCurveTo(-r * 0.28, r * 0.28, -r * 2.2, 0);
    ctx.quadraticCurveTo(-r * 0.28, -r * 0.28, 0, -r * 2.2);
    ctx.fill();
    ctx.restore();
  }

  function drawLetterWordCanvas(ctx, text, x, y, wordProg, fontSize, scale, activeCol, dimCol, sungCol, isActive, isSung) {
    ctx.save();
    ctx.font = `${isActive ? '700' : '500'} ${Math.round(fontSize * scale)}px "Segoe UI", sans-serif`;
    ctx.textAlign = 'left';
    const totalW = ctx.measureText(text).width;
    let cx = x - totalW / 2;
    if (isSung) {
      ctx.fillStyle = sungCol;
      ctx.globalAlpha = 0.94;
      ctx.fillText(text, cx, y);
      ctx.restore();
      return;
    }
    if (!isActive) {
      ctx.fillStyle = dimCol;
      ctx.globalAlpha = 0.36;
      ctx.fillText(text, cx, y);
      ctx.restore();
      return;
    }
    // Fast per-letter sweep with NO expensive shadowBlur!
    const chars = Array.from(text);
    const n = Math.max(1, chars.length);
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const cw = ctx.measureText(ch).width;
      const cp = clamp((wordProg - (i / n) * 0.84) / Math.max(0.2, 1 / n + 0.16), 0, 1);
      const lift = cp > 0.05 && cp < 0.95 ? -Math.sin(cp * Math.PI) * 3.5 : 0;
      ctx.fillStyle = cp > 0.2 ? activeCol : dimCol;
      ctx.globalAlpha = 0.34 + cp * 0.66;
      ctx.fillText(ch, cx, y + lift);
      cx += cw;
    }
    ctx.restore();
  }

  // Ultra-fast fake glow stroke (20x faster than ctx.shadowBlur on Windows!)
  function strokeGlow(ctx, accent, widthPx, alpha = 1) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = accent;
    ctx.globalAlpha = alpha * 0.26;
    ctx.lineWidth = widthPx * 3.4;
    ctx.stroke();
    ctx.globalAlpha = alpha;
    ctx.lineWidth = widthPx;
    ctx.stroke();
    ctx.restore();
  }

  // Deterministic drifting petals / particles for Branches
  function makeSeededParticles(count, seed = 1) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const a = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
      const b = Math.sin(i * 39.3468 + seed * 11.135) * 24634.6345;
      arr.push({
        u: a - Math.floor(a),
        v: b - Math.floor(b),
        speed: 0.4 + ((i * 17) % 10) / 14,
        size: 1.2 + (i % 4) * 0.75,
        phase: i * 1.13
      });
    }
    return arr;
  }
  const BG_STARS = makeSeededParticles(64, 7);
  const PETALS = makeSeededParticles(20, 3);

  class LyricStageRenderer {
    constructor(container) {
      this.container = container;
      this.lastStyle = '';
      this.lastLineIdx = -999;
      this.lastWordIdx = -999;
      this.lastTrackSig = '';
      this.lastRomanize = null;
      this.feedTrack = null;
      this.canvas = null;
      this.lastMsgPlan = null;
      this.activeLetters = null;
      this.codeKey = '';
      this.animClock = 0;
      this.lastPerf = performance.now();
    }

    resetDom() {
      this.container.innerHTML = '';
      this.feedTrack = null;
      this.canvas = null;
      this.lastLineIdx = -999;
      this.lastWordIdx = -999;
      this.lastMsgPlan = null;
      this.activeLetters = null;
      this.codeKey = '';
    }

    ensureCanvas() {
      if (!this.canvas || !this.container.contains(this.canvas)) {
        this.container.innerHTML = '';
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'scene-canvas';
        this.container.appendChild(this.canvas);
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = this.container.getBoundingClientRect();
      const w = Math.max(10, Math.round(rect.width * dpr));
      const h = Math.max(10, Math.round(rect.height * dpr));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      const ctx = this.canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);
      return { ctx, width: rect.width, height: rect.height };
    }

    ensureFeed() {
      if (!this.feedTrack || !this.container.contains(this.feedTrack)) {
        this.container.innerHTML = '<div class="feed-viewport"><div class="feed-track"></div></div>';
        this.feedTrack = this.container.querySelector('.feed-track');
      }
      return this.feedTrack;
    }

    appendFeedItem(track, itemEl, maxVisible = 4, sameGroup = false) {
      if (sameGroup && track.lastElementChild && track.lastElementChild.dataset.kind === 'msg') {
        track.lastElementChild.classList.add('no-tail');
        itemEl.classList.add('same-group');
      }
      // Estimate scroll delta without forcing synchronous layout reflow (fixes 289ms hitch spike!)
      const estH = itemEl.dataset.kind === 'map' ? 168 : itemEl.dataset.kind === 'wallet' ? 98 : 66;
      track.appendChild(itemEl);

      const items = Array.from(track.children);
      for (let idx = 0; idx < items.length; idx++) {
        const el = items[idx];
        const age = items.length - 1 - idx;
        el.classList.remove('active', 'past', 'older', 'leaving');
        if (age === 0) el.classList.add('active');
        else if (age === 1) el.classList.add('past');
        else if (age === 2) el.classList.add('older');
        else el.classList.add('leaving');
      }

      if (items.length > 1) {
        track.style.transition = 'none';
        track.style.transform = `translate3d(0,${estH}px,0)`;
        requestAnimationFrame(() => {
          if (!track.isConnected) return;
          track.style.transition = 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)';
          track.style.transform = 'translate3d(0,0,0)';
        });
      }

      while (track.children.length > maxVisible + 1) {
        track.removeChild(track.firstChild);
      }
    }

    render({ styleId, lines, time, settings, meta }) {
      const now = performance.now();
      this.animClock += Math.min(0.05, Math.max(0.001, (now - this.lastPerf) / 1000));
      this.lastPerf = now;

      const style = styleId || 'native';
      const romanize = settings ? settings.romanizeHindi !== false : true;
      const trackSig = (meta && meta.title) ? `${meta.source}|${meta.title}|${lines ? lines.length : 0}` : 'empty';

      if (style !== this.lastStyle || trackSig !== this.lastTrackSig || romanize !== this.lastRomanize) {
        this.lastStyle = style;
        this.lastTrackSig = trackSig;
        this.lastRomanize = romanize;
        this.resetDom();
      }

      if (!lines || !lines.length) {
        if (!this.container.querySelector('.empty-msg')) {
          this.container.innerHTML = `<div class="empty-msg" style="text-align:center;opacity:0.55;font-size:16px">
            ${meta && meta.lyricsStatus === 'loading' ? 'Finding synced lyrics…' : 'Waiting for music…'}
          </div>`;
        }
        return;
      }

      const li = getActiveLineIdx(lines, time);
      const line = lines[li];
      const wi = getActiveWordIdx(line, time);

      if (style === 'native') {
        this.renderFeedStyle('native', lines, li, time, settings, meta, 4);
      } else if (style === 'native-map') {
        this.renderFeedStyle('native-map', lines, li, time, settings, meta, 2);
      } else if (style === 'native-notif') {
        this.renderFeedStyle('native-notif', lines, li, time, settings, meta, 3);
      } else if (style === 'native-money') {
        this.renderNativeMoney(line, li, time, settings, meta);
      } else if (style === 'ship') {
        this.renderShip(line, li, wi, time, settings);
      } else if (style === 'fisheye' || style === 'fisheye-visual') {
        this.renderFisheye(line, li, wi, time, settings, style === 'fisheye-visual');
      } else if (style === 'visual') {
        this.renderVisual(line, li, wi, time, settings);
      } else if (style === 'codestyle' || style === 'codestyle-visual') {
        this.renderCodestyle(lines, li, time, settings, style === 'codestyle-visual');
      } else if (style === 'constellation') {
        this.renderConstellation(line, li, time, settings);
      } else if (style === 'branches') {
        this.renderBranches(line, li, time, settings);
      } else if (style === 'web') {
        this.renderWeb(line, li, time, settings);
      } else {
        this.renderFeedStyle('native', lines, li, time, settings, meta, 4);
      }
    }

    renderFeedStyle(mode, lines, li, t, settings, meta, maxVis) {
      const track = this.ensureFeed();
      const line = lines[li];

      if (this.lastLineIdx >= 0 && (li < this.lastLineIdx || li - this.lastLineIdx > 2)) {
        track.innerHTML = '';
        this.lastLineIdx = -999;
        this.lastMsgPlan = null;
      }

      if (li !== this.lastLineIdx) {
        const prevAct = track.querySelector('.feed-item.active');
        if (prevAct && this.activeLetters) {
          for (let k = 0; k < this.activeLetters.length; k++) {
            this.activeLetters[k].el.style.opacity = '0.96';
          }
        }

        const item = document.createElement('div');
        item.dataset.idx = String(li);

        const plan = mode === 'native'
          ? getNativeItemPlan(line, li)
          : mode === 'native-map'
            ? { kind: 'map', side: 'center' }
            : { kind: 'notif', side: 'center' };

        item.dataset.kind = plan.kind;
        const sameGroup = !!(
          mode === 'native' &&
          plan.kind === 'msg' &&
          this.lastMsgPlan &&
          this.lastMsgPlan.kind === 'msg' &&
          this.lastMsgPlan.side === plan.side
        );

        if (plan.kind === 'msg') {
          // Alternate electric violet & sky-blue edit accents on outgoing bubbles (matches chatting lyrics edit vibe!)
          const editTint = plan.side === 'out' ? ((Math.floor(li / 2) % 2 === 0) ? ' edit-violet' : ' edit-sky') : '';
          item.className = `feed-item ${plan.side}${editTint} enter`;
          const useIcons = mode === 'native' && settings && settings.editFx !== false;
          item.innerHTML = `<div class="nd-bubble">${buildLetterLineHtml(line, settings, useIcons)}</div>`;
        } else if (plan.kind === 'map') {
          const place = MAP_PLACES[li % MAP_PLACES.length];
          item.className = `feed-item ${mode === 'native' ? 'in' : 'center'} enter`;
          item.innerHTML = `<div class="nd-map-card">
            <div class="nd-map-top">
              ${mapSvgGrid()}
              <div class="nd-map-pin"><svg viewBox="0 0 24 24" width="14" height="14" fill="#fff"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg></div>
              <div class="nd-map-tag">Maps</div>
            </div>
            <div class="nd-map-body">
              <div class="nd-map-lyric">${buildLetterLineHtml(line, settings, false)}</div>
              <div class="nd-map-loc">↱ ${esc(place)}</div>
            </div>
          </div>`;
        } else if (plan.kind === 'wallet') {
          const sub = meta && meta.artist ? `${meta.artist}` : 'Wallet · Live Lyric';
          item.className = 'feed-item out enter';
          item.innerHTML = `<div class="nd-money-card" style="width:min(360px,84vw);padding:16px 20px;border-radius:22px">
            <div class="nd-money-top" style="margin-bottom:10px">
              <span>Apple Cash · ${esc(sub)}</span>
              <span>•••• ${String((li * 137 + 4281) % 9000 + 1000)}</span>
            </div>
            <div class="nd-money-balance" style="font-size:21px;min-height:auto">${buildLetterLineHtml(line, settings, false)}</div>
          </div>`;
        } else {
          const appTitle = (meta && meta.source && meta.source !== 'Demo') ? meta.source : 'Music';
          item.className = 'feed-item center enter';
          item.innerHTML = `<div class="nd-notif">
            <div class="nd-notif-head">
              <span class="nd-notif-app"><span class="nd-notif-icon">♪</span>${esc(appTitle)}</span>
              <span>now</span>
            </div>
            <div class="nd-notif-text">${buildLetterLineHtml(line, settings, false)}</div>
          </div>`;
        }

        this.appendFeedItem(track, item, maxVis, sameGroup);
        this.activeLetters = prepareLetterMeta(item);
        this.lastLineIdx = li;
        this.lastMsgPlan = plan;
        if (typeof this.onLineChange === 'function') this.onLineChange(li, plan);
      }

      if (this.activeLetters) {
        animateLettersCached(this.activeLetters, line, t, { minOp: 0.27 });
      }
    }

    renderNativeMoney(line, li, t, settings, meta) {
      if (li !== this.lastLineIdx) {
        const sub = meta && meta.artist ? `${meta.artist} · ${meta.title}` : 'Now Playing';
        this.container.innerHTML = `<div class="nd-money-wrap">
          <div class="nd-money-card">
            <div class="nd-money-top">
              <span>Wallet · Live Lyric</span>
              <span>•••• ${String((li * 137 + 4281) % 9000 + 1000)}</span>
            </div>
            <div class="nd-money-balance enter">${buildLetterLineHtml(line, settings, false)}</div>
            <div class="nd-money-tx">
              <span>${esc(sub)}</span>
              <span style="color:#30d158">Synced</span>
            </div>
          </div>
        </div>`;
        this.activeLetters = prepareLetterMeta(this.container);
        this.lastLineIdx = li;
      }
      if (this.activeLetters) animateLettersCached(this.activeLetters, line, t, { minOp: 0.24 });
    }

    renderShip(line, li, wi, t, settings) {
      const words = line.words || [];
      const progress = clamp((t - line.start) / Math.max(0.5, line.end - line.start), 0, 1);
      const drift = Math.sin(this.animClock * 1.1) * 4;
      const rotY = -12 + progress * 24 + drift * 0.4;
      const rotX = 7 - progress * 5 + Math.cos(this.animClock * 0.8) * 2;

      if (li !== this.lastLineIdx || wi !== this.lastWordIdx) {
        const isNewLine = li !== this.lastLineIdx;
        this.lastLineIdx = li;
        this.lastWordIdx = wi;
        if (isNewLine && typeof this.onLineChange === 'function') this.onLineChange(li, { kind: 'ship' });
        const winStart = Math.max(0, wi - 2);
        const winEnd = Math.min(words.length, winStart + 5);
        const offsets = [-38, 12, 22, 30, -24];
        const items = words.slice(winStart, winEnd).map((wt, idx) => {
          const gi = winStart + idx;
          const st = gi < wi ? 'sung' : gi === wi ? 'current' : 'upcoming';
          const disp = fmtWord(wt.w, settings);
          const ox = offsets[gi % offsets.length];
          const chars = Array.from(disp);
          const inner = gi === wi
            ? chars.map((ch, ci) => `<span class="lt" data-w="${gi}" data-c="${ci}" data-n="${chars.length}">${esc(ch)}</span>`).join('')
            : esc(disp);
          return `<div class="ship-word ${st}" style="margin-left:${ox}px">${inner}</div>`;
        }).join('');
        this.container.innerHTML = `<div class="ship-scene${isNewLine ? ' zoom-line-enter' : ''}"><div class="ship-wall" id="shipWall">${items}</div></div>`;
        this.activeLetters = prepareLetterMeta(this.container);
      }

      const wall = this.container.querySelector('#shipWall');
      if (wall) {
        wall.style.transform = `translateY(${drift.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg)`;
      }
      if (this.activeLetters) animateLettersCached(this.activeLetters, line, t, { minOp: 0.3 });
    }

    renderFisheye(line, li, wi, t, settings, withIcons) {
      if (li !== this.lastLineIdx || wi !== this.lastWordIdx) {
        const isNewLine = li !== this.lastLineIdx;
        this.lastLineIdx = li;
        this.lastWordIdx = wi;
        const words = line.words || [];
        const winStart = Math.max(0, wi - 2);
        const winEnd = Math.min(words.length, winStart + 5);
        const html = words.slice(winStart, winEnd).map((wt, idx) => {
          const gi = winStart + idx;
          const dist = Math.abs(gi - wi);
          const scale = Math.max(0.56, 1.18 - dist * 0.23);
          const opacity = Math.max(0.22, 1 - dist * 0.30);
          const st = gi === wi ? 'current' : gi < wi ? 'sung' : 'upcoming';
          const disp = fmtWord(wt.w, settings);
          const ico = withIcons && global.getLyricIconSvg ? global.getLyricIconSvg(disp) : '';
          const chars = Array.from(disp);
          const inner = gi === wi
            ? chars.map((ch, ci) => `<span class="lt" data-w="${gi}" data-c="${ci}" data-n="${chars.length}">${esc(ch)}</span>`).join('')
            : esc(disp);
          return `<div class="fisheye-word ${st}" style="opacity:${opacity.toFixed(2)};transform:scale(${scale.toFixed(2)})${gi === wi ? ' rotate(-1.5deg)' : ''}">${inner}${ico}</div>`;
        }).join('');
        this.container.innerHTML = `<div class="fisheye-stack${isNewLine ? ' zoom-line-enter' : ''}">${html}</div>`;
        this.activeLetters = prepareLetterMeta(this.container);
      }
      if (this.activeLetters) animateLettersCached(this.activeLetters, line, t, { minOp: 0.32 });
    }

    renderVisual(line, li, wi, t, settings) {
      if (li !== this.lastLineIdx || wi !== this.lastWordIdx) {
        const isNewLine = li !== this.lastLineIdx;
        this.lastLineIdx = li;
        this.lastWordIdx = wi;
        if (isNewLine && typeof this.onLineChange === 'function') this.onLineChange(li, { kind: 'visual' });
        const words = line.words || [];
        const winStart = Math.max(0, wi - 1);
        const winEnd = Math.min(words.length, winStart + 3);
        const html = words.slice(winStart, winEnd).map((wt, idx) => {
          const gi = winStart + idx;
          const st = gi === wi ? 'current' : gi < wi ? 'sung' : 'upcoming';
          const disp = fmtWord(wt.w, settings);
          const ico = global.getLyricIconSvg ? global.getLyricIconSvg(disp) : '';
          if (gi === wi) {
            const chars = Array.from(disp);
            const inner = chars.map((ch, ci) => `<span class="lt" data-w="${gi}" data-c="${ci}" data-n="${chars.length}">${esc(ch)}</span>`).join('');
            return `<div class="visual-word ${st}"><span class="vw-text">${inner}</span>${ico}</div>`;
          }
          return `<div class="visual-word ${st}">${esc(disp)}${ico}</div>`;
        }).join('');
        this.container.innerHTML = `<div class="visual-stack${isNewLine ? ' zoom-line-enter' : ''}">${html}</div>`;
        this.activeLetters = prepareLetterMeta(this.container);
      }
      if (this.activeLetters) animateLettersCached(this.activeLetters, line, t, { minOp: 0.32 });
    }

    renderCodestyle(lines, li, t, settings, withIcons) {
      const cur = lines[li];
      let built = '';
      let activeTailOp = 1;
      cur.words.forEach((wt, idx) => {
        if (t < wt.s) return;
        const disp = fmtWord(wt.w, settings);
        const chars = Array.from(disp);
        const dur = Math.max(0.12, (wt.e - wt.s) * 0.85);
        const exact = clamp((t - wt.s) / dur, 0, 1) * chars.length;
        const fullCount = Math.floor(exact);
        const frac = exact - fullCount;

        if (fullCount > 0) built += esc(chars.slice(0, fullCount).join(''));
        if (fullCount < chars.length) {
          const op = (0.35 + frac * 0.65).toFixed(2);
          built += `<span style="opacity:${op}">${esc(chars[fullCount])}</span>`;
        } else {
          if (withIcons && global.getLyricIconSvg) built += global.getLyricIconSvg(disp);
          // Only append space if the NEXT word has already started (no dangling space wrap before cursor!)
          if (idx < cur.words.length - 1 && t >= cur.words[idx + 1].s) {
            built += ' ';
          }
        }
      });

      const codeKey = `${li}:${built}`;
      if (codeKey === this.codeKey) return;
      this.codeKey = codeKey;

      let box = this.container.querySelector('.code-box');
      if (!box) {
        this.container.innerHTML = '<div class="code-box"></div>';
        box = this.container.querySelector('.code-box');
      }
      // Cursor sits INSIDE the quotes directly after the typed character!
      const liveInner = `"${built}<span class="code-cursor"></span>"`;
      if (li !== this.lastLineIdx) {
        const start = Math.max(0, li - 2);
        let html = '';
        for (let i = start; i <= li; i++) {
          const ln = lines[i];
          const isAct = i === li;
          const pastTxt = isAct ? '' : ln.words.map((wt) => {
            const disp = fmtWord(wt.w, settings);
            const ico = withIcons && global.getLyricIconSvg ? global.getLyricIconSvg(disp) : '';
            return esc(disp) + ico;
          }).join(' ');
          html += `<div class="code-row ${isAct ? 'active enter' : 'past'}">
            <span class="code-ln">${String(i + 1).padStart(2, '0')}</span>
            <span class="code-content">${isAct ? `<span class="code-kw">sing</span>(<span class="code-str" id="codeLive">${liveInner}</span>)` : pastTxt}</span>
          </div>`;
        }
        box.innerHTML = html;
        this.lastLineIdx = li;
        if (typeof this.onLineChange === 'function') this.onLineChange(li, { kind: 'code' });
      } else {
        const live = box.querySelector('#codeLive');
        if (live) live.innerHTML = liveInner;
      }
    }

    applyCameraZoom(ctx, width, height, line, t, settings) {
      if (settings && settings.zoomEffect === false) return 1;
      const inDur = 0.36;
      const outDur = 0.24;
      const elapsed = Math.max(0, t - line.start + 0.14);
      const remain = line.end - t;
      const lineLen = Math.max(0.6, line.end - line.start);
      const p = clamp(elapsed / lineLen, 0, 1);

      let zoom = 1.0 + p * 0.048; // subtle living push-in while lyric displays
      let alpha = 1.0;
      if (elapsed < inDur) {
        const k = easeOutCubic(elapsed / inDur);
        zoom = 0.80 + 0.20 * k;
        alpha = clamp(k * 1.2, 0.05, 1);
      } else if (remain < outDur && remain >= -0.05) {
        const k = clamp((outDur - remain) / outDur, 0, 1);
        zoom = (1.0 + p * 0.048) + k * 0.10; // zoom out / pull past lens as line transitions!
        alpha = clamp(1 - k * 0.88, 0.08, 1);
      }
      ctx.translate(width * 0.5, height * 0.5);
      ctx.scale(zoom, zoom);
      ctx.translate(-width * 0.5, -height * 0.5);
      return alpha;
    }

    // ─── LIVING CONSTELLATION ("the stars"): parallax drift, 4-pt twinkling glints, shooting stars & sonar rings! ───
    renderConstellation(line, li, t, settings) {
      const { ctx, width, height } = this.ensureCanvas();
      const words = line.words || [];
      if (!words.length) return;
      ctx.save();
      const camAlpha = this.applyCameraZoom(ctx, width, height, line, t, settings);
      ctx.globalAlpha = camAlpha;
      const ac = this.animClock;
      const accent = (settings && settings.highlightColor) || '#FF4D79';
      const lyricCol = (settings && settings.lyricColor) || '#F3D7DE';
      const scale = Math.max(0.75, ((settings && settings.scale) || 100) / 100);
      const lineFade = easeOutCubic((t - line.start + 0.14) / 0.45);

      // 1. Drifting parallax starfield with twinkling 4-point sparkles
      for (let i = 0; i < BG_STARS.length; i++) {
        const s = BG_STARS[i];
        const sx = ((s.u * width + ac * 14 * s.speed) % (width + 20)) - 10;
        const sy = ((s.v * height - ac * 5 * s.speed + height * 4) % height);
        const tw = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(ac * (1.8 + s.speed * 2.2) + s.phase));
        if (i % 7 === 0) {
          drawStarShape(ctx, sx, sy, s.size * (1.1 + tw * 0.7), '#fff', tw * 0.75);
        } else {
          ctx.save();
          ctx.fillStyle = '#fff';
          ctx.globalAlpha = tw * 0.65;
          ctx.beginPath();
          ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 2. Shooting star streaking smoothly across sky every 3.5s
      const cycle = ac % 3.5;
      if (cycle < 1.1) {
        const mp = cycle / 1.1;
        const sx = width * (0.08 + mp * 0.72);
        const sy = height * (0.12 + mp * 0.34);
        const tailX = sx - 110;
        const tailY = sy - 52;
        const grad = ctx.createLinearGradient(sx, sy, tailX, tailY);
        grad.addColorStop(0, `rgba(255,255,255,${(1 - mp) * 0.92})`);
        grad.addColorStop(0.35, `rgba(180,210,255,${(1 - mp) * 0.45})`);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Constellation node coordinates with gentle orbital float
      const pts = words.map((_, i) => {
        const frac = words.length === 1 ? 0.5 : i / (words.length - 1);
        const x = width * (0.13 + frac * 0.74) + Math.sin(ac * 1.1 + i * 1.3) * 4;
        const y = height * (0.49 + Math.sin(i * 1.55 + li * 1.8) * 0.19) + Math.cos(ac * 1.4 + i) * 5;
        return { x, y };
      });

      // Faint skeleton
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.setLineDash([4, 7]);
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = lineFade;
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      ctx.restore();

      // Active traced comet beam (fast double-stroke glow — zero shadowBlur!)
      ctx.beginPath();
      let headPt = null;
      words.forEach((wt, i) => {
        if (t < wt.s) return;
        const p = pts[i];
        if (!headPt) { ctx.moveTo(p.x, p.y); headPt = p; }
        else {
          const prev = pts[i - 1];
          const prog = easeOutCubic((t - wt.s) / Math.max(0.14, (wt.e - wt.s) * 0.55));
          headPt = { x: prev.x + (p.x - prev.x) * prog, y: prev.y + (p.y - prev.y) * prog };
          ctx.lineTo(headPt.x, headPt.y);
        }
      });
      if (headPt) strokeGlow(ctx, accent, 2.6, lineFade);

      // Moving comet sparkle at beam tip
      if (headPt) {
        drawStarShape(ctx, headPt.x, headPt.y, 4.5, '#fff', 0.95);
      }

      // Draw each star word with expanding sonar ring when active!
      words.forEach((wt, i) => {
        const p = pts[i];
        const cur = t >= wt.s && t < wt.e;
        const sung = t >= wt.e;
        const wp = clamp((t - wt.s) / Math.max(0.1, wt.e - wt.s), 0, 1);
        const labelY = p.y > height * 0.5 ? p.y - 22 : p.y + 30;

        if (cur) {
          // Expanding sonar ripple
          const rippleR = 10 + wp * 34;
          ctx.save();
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1.8;
          ctx.globalAlpha = (1 - wp) * 0.72;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rippleR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          drawStarShape(ctx, p.x, p.y, 6 + Math.sin(ac * 10) * 1.2, accent, 0.95);
          drawStarShape(ctx, p.x, p.y, 3.6, '#fff', 1);
        } else if (sung) {
          drawStarShape(ctx, p.x, p.y, 3.5 + Math.sin(ac * 4 + i) * 0.5, '#fff', 0.9);
        } else {
          ctx.save();
          ctx.fillStyle = '#a0a6bc';
          ctx.globalAlpha = 0.42 * lineFade;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        drawLetterWordCanvas(ctx, fmtWord(wt.w, settings), p.x, labelY, wp, cur ? 24 : 18, scale, '#fff', 'rgba(255,255,255,0.45)', lyricCol, cur, sung);
      });
      ctx.restore();
    }

    // ─── LIVING BRANCHES: gently swaying vine, animated growing twigs & floating petals! ───
    renderBranches(line, li, t, settings) {
      const { ctx, width, height } = this.ensureCanvas();
      const words = line.words || [];
      if (!words.length) return;
      ctx.save();
      ctx.globalAlpha = this.applyCameraZoom(ctx, width, height, line, t, settings);
      const ac = this.animClock;
      const accent = (settings && settings.highlightColor) || '#FF4D79';
      const lyricCol = (settings && settings.lyricColor) || '#F3D7DE';
      const scale = Math.max(0.75, ((settings && settings.scale) || 100) / 100);

      // Drifting blossom sparkles rising gently in the background
      for (let i = 0; i < PETALS.length; i++) {
        const pt = PETALS[i];
        const px = ((pt.u * width + Math.sin(ac * pt.speed + pt.phase) * 28) + width) % width;
        const py = ((pt.v * height - ac * 22 * pt.speed) % height + height) % height;
        ctx.save();
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.22 + 0.18 * Math.sin(ac * 3 + pt.phase);
        ctx.beginPath();
        ctx.arc(px, py, pt.size * 1.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const sway = Math.sin(ac * 1.35) * 6;
      const baseY = height * 0.52;
      const nodes = words.map((_, i) => {
        const frac = words.length === 1 ? 0.5 : i / (words.length - 1);
        const dir = i % 2 === 0 ? -1 : 1;
        const bx = width * (0.11 + frac * 0.78);
        const by = baseY + Math.sin(frac * Math.PI * 2 + ac * 1.2) * 5;
        return {
          bx, by, dir,
          tx: bx + dir * 12 + sway * dir * 0.6,
          ty: by + dir * Math.min(82, height * 0.22)
        };
      });

      // Base organic trunk curve
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(width * 0.06, baseY);
      ctx.bezierCurveTo(width * 0.35, baseY - 12 + sway, width * 0.65, baseY + 12 - sway, width * 0.94, baseY);
      ctx.stroke();

      // Glowing growing trunk progress (fast double-stroke glow!)
      const pAll = easeOutCubic((t - line.start + 0.1) / Math.max(0.4, line.end - line.start - 0.18));
      ctx.beginPath();
      const segs = 28;
      for (let s = 0; s <= segs; s++) {
        const f = (s / segs) * pAll;
        const x = width * (0.06 + 0.88 * f);
        const y = baseY + Math.sin(f * Math.PI * 2 + ac * 1.2) * 5;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      strokeGlow(ctx, accent, 2.8, 1);
      ctx.restore();

      words.forEach((wt, i) => {
        const n = nodes[i];
        const cur = t >= wt.s && t < wt.e;
        const sung = t >= wt.e;
        const wp = clamp((t - wt.s) / Math.max(0.12, wt.e - wt.s), 0, 1);
        const grow = sung ? 1 : cur ? easeOutCubic(Math.min(1, wp * 2.2)) : 0.18;

        // Sample quadratic Bezier partway from base to tip so twig visibly grows!
        const cx = n.bx;
        const cy = n.ty * 0.55 + n.by * 0.45;
        ctx.save();
        ctx.strokeStyle = (cur || sung) ? accent : 'rgba(255,255,255,0.18)';
        ctx.lineWidth = cur ? 2.8 : 1.6;
        ctx.globalAlpha = cur ? 1 : sung ? 0.8 : 0.3;
        ctx.beginPath();
        ctx.moveTo(n.bx, n.by);
        const steps = 12;
        let tipX = n.bx, tipY = n.by;
        for (let s = 1; s <= steps; s++) {
          const u = (s / steps) * grow;
          const inv = 1 - u;
          tipX = inv * inv * n.bx + 2 * inv * u * cx + u * u * n.tx;
          tipY = inv * inv * n.by + 2 * inv * u * cy + u * u * n.ty;
          ctx.lineTo(tipX, tipY);
        }
        ctx.stroke();

        // Blossom bud glowing at twig tip
        const budR = cur ? (5 + Math.sin(ac * 10) * 1.5) : sung ? 4.2 : 2.2;
        if (cur) {
          ctx.fillStyle = accent;
          ctx.globalAlpha = 0.25;
          ctx.beginPath();
          ctx.arc(tipX, tipY, 16, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = cur ? 1 : sung ? 0.9 : 0.35;
        ctx.fillStyle = cur ? '#fff' : sung ? accent : '#999';
        ctx.beginPath();
        ctx.arc(tipX, tipY, budR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawLetterWordCanvas(ctx, fmtWord(wt.w, settings), n.tx, n.ty + n.dir * 26, wp, cur ? 24 : 18, scale, '#fff', 'rgba(255,255,255,0.42)', lyricCol, cur, sung);
      });
      ctx.restore();
    }

    // ─── LIVING WEB: rotating silk rings, growing spokes, woven cross-threads & dewdrop pulses! ───
    renderWeb(line, li, t, settings) {
      const { ctx, width, height } = this.ensureCanvas();
      const words = line.words || [];
      if (!words.length) return;
      ctx.save();
      ctx.globalAlpha = this.applyCameraZoom(ctx, width, height, line, t, settings);
      const ac = this.animClock;
      const accent = (settings && settings.highlightColor) || '#FF4D79';
      const lyricCol = (settings && settings.lyricColor) || '#F3D7DE';
      const scale = Math.max(0.75, ((settings && settings.scale) || 100) / 100);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const maxR = Math.min(width * 0.34, height * 0.36);
      const rot = ac * 0.14 + li * 0.4;

      const pts = words.map((_, i) => {
        const ang = (Math.PI * 2 * i) / Math.max(1, words.length) - Math.PI / 2 + rot;
        const r = maxR * (0.78 + (i % 2) * 0.2 + Math.sin(ac * 2 + i) * 0.03);
        return { x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r };
      });

      // Breathing silk rings
      [0.35, 0.65, 0.96].forEach((f, ri) => {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1;
        const pulse = 1 + Math.sin(ac * 1.8 - ri * 0.8) * 0.025;
        ctx.beginPath();
        pts.forEach((p, i) => {
          const rx = cx + (p.x - cx) * f * pulse;
          const ry = cy + (p.y - cy) * f * pulse;
          if (i === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        });
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      });

      // Center core pulse
      ctx.save();
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.25 + 0.12 * Math.sin(ac * 4);
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      words.forEach((wt, i) => {
        const p = pts[i];
        const cur = t >= wt.s && t < wt.e;
        const sung = t >= wt.e;
        const wp = clamp((t - wt.s) / Math.max(0.12, wt.e - wt.s), 0, 1);
        const reach = sung ? 1 : cur ? easeOutCubic(Math.min(1, wp * 2)) : 0.25;
        const ex = cx + (p.x - cx) * reach;
        const ey = cy + (p.y - cy) * reach;

        ctx.save();
        ctx.strokeStyle = (cur || sung) ? accent : 'rgba(255,255,255,0.16)';
        ctx.lineWidth = cur ? 2.8 : 1.3;
        ctx.globalAlpha = cur ? 1 : sung ? 0.72 : 0.3;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        if (cur) strokeGlow(ctx, accent, 2.4, 0.9);

        // Silk cross-strand weaving to previous star
        if (i > 0 && (cur || sung)) {
          const prev = pts[i - 1];
          const midX = (prev.x + ex) * 0.5 + (cx - (prev.x + ex) * 0.5) * 0.25;
          const midY = (prev.y + ey) * 0.5 + (cy - (prev.y + ey) * 0.5) * 0.25;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.quadraticCurveTo(midX, midY, ex, ey);
          ctx.stroke();
        }

        // Racing dewdrop pulse along active spoke
        if (cur) {
          const dp = (ac * 2.2) % 1;
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(cx + (p.x - cx) * dp, cy + (p.y - cy) * dp, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = cur ? accent : sung ? '#fff' : '#8e8e93';
        ctx.beginPath();
        ctx.arc(p.x, p.y, cur ? 6.5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const ly = p.y < cy ? p.y - 16 : p.y + 24;
        drawLetterWordCanvas(ctx, fmtWord(wt.w, settings), p.x, ly, wp, cur ? 23 : 17, scale, '#fff', 'rgba(255,255,255,0.4)', lyricCol, cur, sung);
      });
      ctx.restore();
    }
  }

  global.VERCI_STYLES = STYLES;
  global.LyricStageRenderer = LyricStageRenderer;
})(typeof window !== 'undefined' ? window : globalThis);
