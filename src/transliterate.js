// Smart Devanagari (Hindi/Marathi) -> Natural English/Hinglish Romanization
// Zero dependencies, runs instantaneously offline.
// Example: "नमस्ते" -> "namaste", "तुम ही हो" -> "tum hi ho", "दिल की बात" -> "dil ki baat"

(function (global) {
  const DEVANAGARI_RE = /[\u0900-\u097F]/;

  const INDEPENDENT_VOWELS = {
    'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo',
    'ऋ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
    'ऑ': 'o', 'ऑ': 'o', 'ऍ': 'e', 'अं': 'an', 'अः': 'ah'
  };

  const MATRAS = {
    'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo',
    'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
    'ॉ': 'o', 'ॅ': 'e'
  };

  const CONSONANTS = {
    'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng',
    'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny',
    'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
    'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
    'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
    'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'w', 'ळ': 'l',
    'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
    // Precomposed nukta codepoints
    'क़': 'q', 'ख़': 'kh', 'ग़': 'gh', 'ज़': 'z', 'ड़': 'd', 'ढ़': 'dh', 'फ़': 'f',
    'क़': 'q', 'ख़': 'kh', 'ग़': 'gh', 'ज़': 'z', 'ड़': 'd', 'ढ़': 'dh', 'फ़': 'f'
  };

  const NUKTA_MAP = {
    'क': 'q', 'ख': 'kh', 'ग': 'gh', 'ज': 'z', 'ड': 'd', 'ढ': 'dh', 'फ': 'f'
  };

  // High-frequency Hindi / Bollywood song words for ultra-natural Hinglish spelling
  const DICT = {
    'नमस्ते': 'namaste', 'नमस्कार': 'namaskar', 'मैं': 'main', 'मै': 'main',
    'तुम': 'tum', 'तू': 'tu', 'तुझे': 'tujhe', 'तुझसे': 'tujhse', 'तुझको': 'tujhko',
    'तुमसे': 'tumse', 'तुम्हारा': 'tumhara', 'तुम्हारी': 'tumhari', 'तुम्हारे': 'tumhare',
    'तुम्हें': 'tumhe', 'तेरा': 'tera', 'तेरी': 'teri', 'तेरे': 'tere',
    'मेरा': 'mera', 'मेरी': 'meri', 'मेरे': 'mere', 'मुझे': 'mujhe', 'मुझसे': 'mujhse', 'मुझको': 'mujhko',
    'हम': 'hum', 'हमें': 'humein', 'हमारा': 'humara', 'हमारी': 'humari', 'हमारे': 'humare',
    'वह': 'woh', 'वो': 'woh', 'वे': 'woh', 'यह': 'yeh', 'ये': 'yeh',
    'है': 'hai', 'हैं': 'hain', 'हूँ': 'hoon', 'हूं': 'hoon', 'हो': 'ho',
    'था': 'tha', 'थी': 'thi', 'थे': 'the', 'थीं': 'thin',
    'नहीं': 'nahi', 'नही': 'nahi', 'ना': 'na', 'न': 'na',
    'ही': 'hi', 'भी': 'bhi', 'तो': 'toh', 'की': 'ki', 'का': 'ka', 'के': 'ke', 'को': 'ko',
    'से': 'se', 'में': 'mein', 'मे': 'mein', 'पर': 'par', 'पे': 'pe', 'और': 'aur',
    'या': 'ya', 'कि': 'ki', 'जो': 'jo', 'जब': 'jab', 'तब': 'tab', 'अब': 'ab', 'कब': 'kab',
    'सब': 'sab', 'कुछ': 'kuch', 'कोई': 'koi', 'कहीं': 'kahin', 'कही': 'kahi', 'यहीं': 'yahin', 'वहीं': 'wahin',
    'यहाँ': 'yahan', 'वहाँ': 'wahan', 'कहाँ': 'kahan', 'जहाँ': 'jahan',
    'क्यों': 'kyun', 'क्यूँ': 'kyun', 'क्यूं': 'kyun', 'क्योंकि': 'kyunki', 'क्या': 'kya', 'कैसे': 'kaise', 'कैसा': 'kaisa', 'कैसी': 'kaisi',
    'दिल': 'dil', 'प्यार': 'pyaar', 'इश्क': 'ishq', 'इश्क़': 'ishq', 'मोहब्बत': 'mohabbat', 'मुहब्बत': 'mohabbat',
    'ज़िंदगी': 'zindagi', 'जिंदगी': 'zindagi', 'ज़िन्दगी': 'zindagi', 'जिन्दगी': 'zindagi',
    'रात': 'raat', 'दिन': 'din', 'सुबह': 'subah', 'शाम': 'shaam', 'चाँद': 'chaand', 'चांद': 'chaand', 'चाँदनी': 'chaandni',
    'तारे': 'taare', 'सितारे': 'sitaare', 'आसमान': 'aasmaan', 'आसमां': 'aasmaan', 'सूरज': 'sooraj', 'धूप': 'dhoop',
    'आँखें': 'aankhein', 'आंखें': 'aankhein', 'आँखों': 'aankhon', 'आंखों': 'aankhon', 'नज़र': 'nazar', 'नजर': 'nazar',
    'निगाहें': 'nigaahein', 'ख़्वाब': 'khwaab', 'ख्वाब': 'khwaab', 'सपना': 'sapna', 'सपने': 'sapne',
    'ख़ुशी': 'khushi', 'खुशी': 'khushi', 'ग़म': 'gham', 'गम': 'gham', 'दर्द': 'dard', 'आँसू': 'aansoo', 'आंसू': 'aansoo',
    'साँस': 'saans', 'सांस': 'saans', 'साँसें': 'saansein', 'सांसें': 'saansein', 'धड़कन': 'dhadkan',
    'जान': 'jaan', 'जहाँ': 'jahaan', 'दुनिया': 'duniya', 'रास्ता': 'raasta', 'रास्ते': 'raaste', 'सफ़र': 'safar', 'सफर': 'safar',
    'साथ': 'saath', 'पास': 'paas', 'दूर': 'door', 'याद': 'yaad', 'यादें': 'yaadein',
    'बात': 'baat', 'बातें': 'baatein', 'आवाज़': 'awaaz', 'आवाज': 'awaaz', 'गीत': 'geet', 'गाना': 'gaana',
    'बारिश': 'baarish', 'हवा': 'hawa', 'हवाएँ': 'hawayein', 'बादल': 'baadal', 'फूल': 'phool', 'खुशबू': 'khushboo', 'ख़ुशबू': 'khushboo',
    'रंग': 'rang', 'रौशनी': 'roshni', 'रोशनी': 'roshni', 'अंधेरा': 'andhera', 'साया': 'saaya',
    'कहानी': 'kahaani', 'सुकून': 'sukoon', 'जुनून': 'junoon', 'चैन': 'chain', 'इंतज़ार': 'intezaar', 'इंतजार': 'intezaar',
    'कर': 'kar', 'करो': 'karo', 'करना': 'karna', 'करता': 'karta', 'करती': 'karti', 'करते': 'karte', 'किया': 'kiya',
    'जा': 'jaa', 'जाना': 'jaana', 'जाता': 'jaata', 'जाती': 'jaati', 'जाते': 'jaate', 'गया': 'gaya', 'गई': 'gayi', 'गए': 'gaye',
    'आ': 'aa', 'आना': 'aana', 'आया': 'aaya', 'आई': 'aayi', 'आए': 'aaye', 'रहा': 'raha', 'रही': 'rahi', 'रहे': 'rahe',
    'हुआ': 'hua', 'हुई': 'hui', 'हुए': 'hue', 'होता': 'hota', 'होती': 'hoti', 'होते': 'hote', 'होगा': 'hoga', 'होगी': 'hogi',
    'सकता': 'sakta', 'सकती': 'sakti', 'सकते': 'sakte', 'लगा': 'laga', 'लगी': 'lagi', 'लगे': 'lage',
    'देखा': 'dekha', 'देखी': 'dekhi', 'देखो': 'dekho', 'सुन': 'sun', 'सुनो': 'suno', 'कहो': 'kaho', 'कहा': 'kaha',
    'मिले': 'mile', 'मिला': 'mila', 'मिली': 'mili', 'खो': 'kho', 'खोया': 'khoya', 'बिना': 'bina', 'बिन': 'bin',
    'संग': 'sang', 'अकेला': 'akela', 'अकेले': 'akele', 'वक्त': 'waqt', 'वक़्त': 'waqt', 'पल': 'pal', 'साल': 'saal',
    'आज': 'aaj', 'कल': 'kal', 'अभी': 'abhi', 'कभी': 'kabhi', 'सदा': 'sada', 'हमेशा': 'hamesha',
    'एक': 'ek', 'दो': 'do', 'सौ': 'sau', 'हज़ार': 'hazaar', 'हजार': 'hazaar',
    'सही': 'sahi', 'ज़्यादा': 'zyada', 'ज्यादा': 'zyada', 'थोड़ा': 'thoda', 'थोड़ी': 'thodi',
    'बड़ा': 'bada', 'बड़ी': 'badi', 'छोटा': 'chhota', 'अच्छा': 'achha', 'अच्छी': 'achhi', 'सच्चा': 'sachha', 'सच्ची': 'sachhi',
    'ख़ूबसूरत': 'khoobsurat', 'खूबसूरत': 'khoobsurat', 'प्यारा': 'pyaara', 'प्यारी': 'pyaari', 'प्यारे': 'pyaare',
    'तेज़': 'tez', 'तेज': 'tez', 'धीरे': 'dheere', 'ख़ामोश': 'khamosh', 'खामोश': 'khamosh', 'तन्हा': 'tanha',
    'इक़रार': 'iqraar', 'इकरार': 'iqraar', 'एतबार': 'aitbaar', 'वादा': 'waada', 'कसम': 'kasam', 'क़सम': 'kasam',
    'दुआ': 'dua', 'ख़ुदा': 'khuda', 'खुदा': 'khuda', 'रब': 'rab', 'मौला': 'maula', 'सनम': 'sanam', 'हमसफ़र': 'humsafar',
    'दीवाना': 'deewana', 'दीवानी': 'deewani', 'आशिक़': 'aashiq', 'आशिक': 'aashiq', 'यारा': 'yaara', 'यार': 'yaar',
    'सजना': 'sajna', 'सजन': 'sajan', 'माही': 'maahi', 'सोहनी': 'sohni', 'मुस्काना': 'muskaana', 'मुस्कान': 'muskaan',
    'हँसी': 'hansi', 'हंसी': 'hansi', 'चाहत': 'chaahat', 'चाहता': 'chahta', 'चाहती': 'chahti', 'चाहते': 'chahte',
    'जीना': 'jeena', 'मरना': 'marna', 'छोड़': 'chhod', 'थाम': 'thaam', 'बहाना': 'bahaana', 'बताना': 'bataana',
    'आजा': 'aaja', 'चला': 'chala', 'चली': 'chali', 'चले': 'chale', 'रुका': 'ruka', 'रुक': 'ruk', 'बस': 'bas',
    'जग': 'jag', 'ज़माने': 'zamaane', 'जमाने': 'zamaane', 'फिरा': 'phira', 'तेरी-मेरी': 'teri-meri',
    'अपना': 'apna', 'अपनी': 'apni', 'अपने': 'apne', 'पराया': 'paraya', 'दूसरा': 'doosra',
    'हाथ': 'haath', 'बाँहों': 'baahon', 'बाहों': 'baahon', 'गले': 'gale', 'चेहरा': 'chehra', 'होंठ': 'honth',
    'लब': 'lab', 'लबों': 'labon', 'कदम': 'qadam', 'क़दम': 'qadam', 'नशा': 'nasha', 'जाम': 'jaam',
    'धुन': 'dhun', 'सुर': 'sur', 'ताल': 'taal', 'साज़': 'saaz', 'साज': 'saaz', 'झील': 'jheel', 'दरिया': 'dariya',
    'समंदर': 'samandar', 'लहर': 'lahar', 'लहरें': 'lahrein', 'मौसम': 'mausam', 'बहार': 'bahaar', 'सावन': 'saawan',
    'शहर': 'shahar', 'गली': 'gali', 'घर': 'ghar', 'दर': 'dar', 'मंज़िल': 'manzil', 'मंजिल': 'manzil',
    'हवाले': 'hawaale', 'बेताब': 'betaab', 'इंक़लाब': 'inqalaab', 'इंकलाब': 'inqalaab',
    'राजा': 'raja', 'रानी': 'rani', 'इंतहा': 'inteha', 'बेवफ़ा': 'bewafa', 'वफ़ा': 'wafa', 'जफ़ा': 'jafa'
  };

  function hasDevanagari(str) {
    return DEVANAGARI_RE.test(String(str || ''));
  }

  // Determine nasal letter for anusvara (ं) based on following consonant
  function nasalForNext(nextChar) {
    if (!nextChar) return 'n';
    if ('पफबभम'.includes(nextChar)) return 'm';
    if ('कखगघ'.includes(nextChar)) return 'n';
    if ('चछजझ'.includes(nextChar)) return 'n';
    if ('टठडढणतथदधन'.includes(nextChar)) return 'n';
    return 'n';
  }

  // Tokenize a single Devanagari word into consonant/vowel syllables for schwa deletion
  function transliterateWord(word) {
    if (!word || !hasDevanagari(word)) return word;
    if (/[-–—/]/.test(word)) {
      return word.split(/([-–—/])/).map((p) => (/^[-–—/]$/.test(p) ? p : transliterateWord(p))).join('');
    }

    // Preserve surrounding punctuation cleanly
    const m = word.match(/^([^ऀ-ॿ]*)(.*?)([^ऀ-ॿ]*)$/);
    const lead = m ? m[1] : '';
    const core = m ? m[2] : word;
    const trail = m ? m[3] : '';
    if (!core) return word;

    // Direct natural Hinglish dictionary override
    if (DICT[core]) {
      return lead + DICT[core] + trail;
    }

    // Parse into units: { type: 'V'|'C', sound, vowel, hasHalant, nasal }
    const units = [];
    const chars = Array.from(core);
    let i = 0;
    while (i < chars.length) {
      const ch = chars[i];
      const next = chars[i + 1];

      if (INDEPENDENT_VOWELS[ch]) {
        const u = { type: 'V', sound: INDEPENDENT_VOWELS[ch], vowel: '', hasHalant: false, nasal: '' };
        i++;
        if (chars[i] === 'ँ' || chars[i] === 'ं') {
          u.nasal = nasalForNext(chars[i + 1]);
          i++;
        } else if (chars[i] === 'ः') {
          u.nasal = 'h';
          i++;
        }
        units.push(u);
        continue;
      }

      if (CONSONANTS[ch]) {
        let base = CONSONANTS[ch];
        i++;
        // Handle decomposed nukta mark U+093C
        if (chars[i] === '\u093C') {
          base = NUKTA_MAP[ch] || base;
          i++;
        }
        const u = { type: 'C', sound: base, vowel: 'a', hasHalant: false, nasal: '', explicitVowel: false };
        if (chars[i] === '\u094D') { // halant / virama
          u.vowel = '';
          u.hasHalant = true;
          i++;
        } else if (MATRAS[chars[i]]) {
          u.vowel = MATRAS[chars[i]];
          u.explicitVowel = true;
          i++;
        }
        if (chars[i] === 'ँ' || chars[i] === 'ं') {
          u.nasal = nasalForNext(chars[i + 1]);
          i++;
        } else if (chars[i] === 'ः') {
          u.nasal = 'h';
          i++;
        }
        units.push(u);
        continue;
      }

      if (ch === 'ँ' || ch === 'ं') {
        if (units.length) units[units.length - 1].nasal = nasalForNext(next);
        i++;
        continue;
      }
      if (ch === '।') { units.push({ type: 'P', sound: '.', vowel: '', nasal: '' }); i++; continue; }
      if (ch === '॥') { units.push({ type: 'P', sound: '.', vowel: '', nasal: '' }); i++; continue; }
      if (ch === '\u200C' || ch === '\u200D' || ch === '\u093C' || ch === '\u094D') { i++; continue; }
      units.push({ type: 'P', sound: ch, vowel: '', nasal: '' });
      i++;
    }

    // Hindi schwa-deletion rules:
    // 1. Delete inherent final 'a' on word-final consonant (if word has >= 2 units)
    const lastIdx = units.length - 1;
    if (units.length >= 2 && units[lastIdx].type === 'C' && !units[lastIdx].explicitVowel && !units[lastIdx].hasHalant && !units[lastIdx].nasal) {
      const prev = units[lastIdx - 1];
      // Keep final 'a' after explicit conjunct (e.g. 'pyaara' vs 'namaste' handled) or 'y' after 'i'
      if (!(prev && prev.hasHalant && (units[lastIdx].sound === 'y' || units[lastIdx].sound === 'r'))) {
        units[lastIdx].vowel = '';
      }
    }

    // 2. Delete medial inherent 'a' right-to-left (matches standard Hindi phonology: chamakte, dhadkanein, samajhna)
    for (let k = units.length - 2; k >= 1; k--) {
      const u = units[k];
      if (u.type !== 'C' || u.explicitVowel || u.hasHalant || u.nasal || u.vowel !== 'a') continue;
      const prev = units[k - 1];
      const next = units[k + 1];
      const prevHasVowel = prev && (prev.type === 'V' || (prev.type === 'C' && prev.vowel !== ''));
      const nextHasVowel = next && (next.type === 'V' || (next.type === 'C' && (next.explicitVowel || next.vowel !== '')));
      if (prevHasVowel && nextHasVowel && !prev.hasHalant) {
        u.vowel = '';
      }
    }

    let out = units.map((u) => u.sound + (u.vowel || '') + (u.nasal || '')).join('');
    // Polish common endings for natural Hinglish readability
    out = out
      .replace(/ee$/g, 'i')
      .replace(/aa$/g, 'a')
      .replace(/oo$/g, 'u')
      .replace(/aen$/g, 'ayein')
      .replace(/en$/g, 'ein');

    return lead + out + trail;
  }

  function transliterateText(text) {
    if (!hasDevanagari(text)) return text;
    return String(text).split(/(\s+)/).map((tok) => (/\s+/.test(tok) ? tok : transliterateWord(tok))).join('');
  }

  const api = { hasDevanagari, transliterateWord, transliterateText };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.VerciTranslit = api;
})(typeof window !== 'undefined' ? window : globalThis);
