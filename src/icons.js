// Minimalist monochrome inline SVG icons paired with common lyric words
// Used by Visual, Fisheye Visual, and Codestyle Visual styles.
(function (global) {
  const I = {
    hourglass: '<path d="M6 2h12v3l-4 4 4 4v3H6v-3l4-4-4-4V2zm2 2v1l4 4 4-4V4H8zm8 16v-1l-4-4-4 4v1h8z" fill="currentColor"/>',
    clock: '<circle cx="12" cy="12" r="9.5" fill="currentColor"/><path d="M12 7v5.2l3.5 2" stroke="#000" stroke-width="2" stroke-linecap="round" fill="none"/>',
    heart: '<path d="M12 21s-7.5-4.7-9.6-9.2C.9 8.5 3.1 4.5 7 4.5c2.2 0 3.9 1.2 5 2.8 1.1-1.6 2.8-2.8 5-2.8 3.9 0 6.1 4 4.6 7.3C19.5 16.3 12 21 12 21z" fill="currentColor"/>',
    fire: '<path d="M12.5 2c.5 3.5-2.3 5.7-2.8 8.3-.3 1.4.4 2.8 1.6 3.2.2-1.4 1.3-2.5 2.4-3.3 2.5 2.3 3.8 5.2 2.8 8.2-.9 2.6-3.3 3.6-5.7 3.6C7 22 4.5 19.2 4.5 15.6c0-4.2 3.3-6.6 5.2-9.5C11 4.2 11.7 3.1 12.5 2z" fill="currentColor"/>',
    moon: '<path d="M15.6 3.2A8.8 8.8 0 1 0 20.8 16a7.2 7.2 0 0 1-5.2-12.8z" fill="currentColor"/>',
    sun: '<circle cx="12" cy="12" r="4.8" fill="currentColor"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    star: '<path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6-4.8-4.6 6.6-.9L12 2.5z" fill="currentColor"/>',
    rain: '<path d="M7 15h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 8a3.5 3.5 0 0 0 0 7z" fill="currentColor"/><path d="M8 18l-1.2 3M12.5 18l-1.2 3M17 18l-1.2 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    water: '<path d="M2.5 8.5c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 3-2M2.5 13c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 3-2M2.5 17.5c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 3-2" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" fill="none"/>',
    road: '<path d="M8.5 3L4 21h4.2l1.1-4.5h5.4L15.8 21H20L15.5 3h-7zm2.7 3h1.6l.4 3h-2.4l.4-3zm-.7 5.5h3l.4 3h-3.8l.4-3z" fill="currentColor"/>',
    city: '<path d="M3 21V9l5-3v15H3zm6 0V4h6v17H9zm7 0v-9h5v9h-5zm-5-13h2v2h-2V8zm0 4h2v2h-2v-2zm0 4h2v2h-2v-2zm-6-4h2v2H5v-2zm13 3h2v2h-2v-2z" fill="currentColor"/>',
    eye: '<path d="M12 5C6.5 5 2 10.5 2 12s4.5 7 10 7 10-5.5 10-7-4.5-7-10-7zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm0-6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" fill="currentColor"/>',
    coin: '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.2" fill="none"/><path d="M12 7v10M14.5 9.5c0-1-1.1-1.5-2.5-1.5s-2.5.6-2.5 1.7c0 2.3 5 1.4 5 3.8 0 1.1-1.1 1.8-2.5 1.8s-2.5-.6-2.5-1.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
    home: '<path d="M12 3L3 10.5h2.5V20h5v-5.5h3V20h5v-9.5H21L12 3z" fill="currentColor"/>',
    music: '<path d="M9 17.5a2.5 2.5 0 1 1-2-2.45V6l11-2.5v10.5a2.5 2.5 0 1 1-2-2.45V7.1L9 8.7v8.8z" fill="currentColor"/>',
    spark: '<path d="M12 2l2.1 7.9L22 12l-7.9 2.1L12 22l-2.1-7.9L2 12l7.9-2.1L12 2z" fill="currentColor"/>',
    bolt: '<path d="M13 2L4.5 13H11l-1 9 8.5-11H12l1-9z" fill="currentColor"/>',
    crown: '<path d="M3 18L2 7l5.5 4L12 4l4.5 7L22 7l-1 11H3zm0 2h18v2H3v-2z" fill="currentColor"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="18" r="1" fill="currentColor"/>',
    car: '<path d="M5 11l1.8-4.5h10.4L19 11h1.5v7h-2v-2h-13v2h-2v-7H5zm2.8-2.5L6.8 11h10.4l-1-2.5H7.8zM7 13.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm10 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z" fill="currentColor"/>',
    snow: '<path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    coffee: '<path d="M4 7h12v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V7zm12 1h2a2.5 2.5 0 0 1 0 5h-2V8zM8 3v2M12 3v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>',
    cloud: '<path d="M7 18h10.5a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 6.5 8.5 4.2 4.2 0 0 0 7 18z" fill="currentColor"/>',
    tag: '<path d="M3 11.5V4h7.5l10 10-7.5 7.5-10-10zM7.5 8.5a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4z" fill="currentColor"/>',
    window: '<rect x="3.5" y="4" width="17" height="16" rx="2" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 4v16M3.5 12h17" stroke="currentColor" stroke-width="1.8"/>',
    shadow: '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 3a9 9 0 0 1 0 18V3z" fill="currentColor"/>',
    dance: '<circle cx="13" cy="4.5" r="2" fill="currentColor"/><path d="M12 7.5L8 11l3 2-1.5 7M12 7.5l4.5 2.5 2-2M11 13l4.5 3.5L17 21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    key: '<circle cx="8" cy="12" r="4.2" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12.2 12H21M17.5 12v3M20.5 12v2.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    hand: '<path d="M8 12V6a1.3 1.3 0 0 1 2.6 0v4V4.5a1.3 1.3 0 0 1 2.6 0V10V5.5a1.3 1.3 0 0 1 2.6 0V11v-3a1.3 1.3 0 0 1 2.6 0v6.5A6.5 6.5 0 0 1 11.9 21H11a5.5 5.5 0 0 1-5.5-5.5V12a1.25 1.25 0 0 1 2.5 0z" fill="currentColor"/>',
    globe: '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" fill="none"/><ellipse cx="12" cy="12" rx="4" ry="9" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M3.5 9h17M3.5 15h17" stroke="currentColor" stroke-width="1.6"/>'
  };

  const MAP = {
    wait: 'hourglass', waiting: 'hourglass', pause: 'hourglass', moment: 'hourglass', forever: 'hourglass',
    minute: 'clock', minutes: 'clock', hour: 'clock', hours: 'clock', clock: 'clock', time: 'clock', times: 'clock', second: 'clock', seconds: 'clock', late: 'clock', midnight: 'moon',
    heart: 'heart', hearts: 'heart', love: 'heart', loved: 'heart', loving: 'heart', babe: 'heart', baby: 'heart', kiss: 'heart', darling: 'heart', soul: 'heart',
    fire: 'fire', flame: 'fire', flames: 'fire', burn: 'fire', burning: 'fire', hot: 'fire', lit: 'fire', smoke: 'fire', heat: 'fire',
    moon: 'moon', moonlight: 'moon', night: 'moon', nights: 'moon', dark: 'moon', darkness: 'moon', sleep: 'moon', sleeps: 'moon', dream: 'moon', dreams: 'moon',
    sun: 'sun', sunny: 'sun', morning: 'sun', dawn: 'sun', day: 'sun', days: 'sun', summer: 'sun', light: 'sun', lights: 'sun', gold: 'sun', golden: 'sun', shine: 'sun', bright: 'sun', warm: 'sun', warming: 'sun',
    star: 'star', stars: 'star', neon: 'star', sky: 'cloud', skies: 'cloud', heaven: 'star', magic: 'spark', sparkle: 'spark', diamond: 'spark', diamonds: 'spark', silver: 'spark', lucky: 'spark',
    rain: 'rain', raining: 'rain', storm: 'rain', tears: 'rain', tear: 'rain', cry: 'rain', crying: 'rain',
    water: 'water', ocean: 'water', sea: 'water', wave: 'water', waves: 'water', river: 'water', drown: 'water', swim: 'water', drifting: 'water',
    road: 'road', roads: 'road', street: 'road', streets: 'road', highway: 'road', mile: 'road', miles: 'road', away: 'road', run: 'road', running: 'road',
    city: 'city', cities: 'city', town: 'city', skyline: 'city', building: 'city', downtown: 'city',
    eye: 'eye', eyes: 'eye', see: 'eye', seen: 'eye', look: 'eye', looking: 'eye', watch: 'eye', watching: 'eye', blind: 'eye',
    money: 'coin', coin: 'coin', coins: 'coin', gold: 'coin', rich: 'coin', cash: 'coin', dollar: 'coin', price: 'coin', paid: 'coin',
    home: 'home', house: 'home', room: 'home', door: 'home', stay: 'home', returning: 'home',
    music: 'music', song: 'music', beat: 'music', louder: 'music', sound: 'music', sing: 'music', melody: 'music', radio: 'music', rhythm: 'music',
    electric: 'bolt', lightning: 'bolt', thunder: 'bolt', flash: 'bolt', energy: 'bolt', power: 'bolt',
    king: 'crown', queen: 'crown', crown: 'crown', majesty: 'crown', royal: 'crown', throne: 'crown',
    call: 'phone', calling: 'phone', phone: 'phone', number: 'phone', text: 'phone', ring: 'phone',
    car: 'car', drive: 'car', driving: 'car', fast: 'car', ride: 'car', wheel: 'car', speed: 'car',
    cold: 'snow', ice: 'snow', winter: 'snow', snow: 'snow', freeze: 'snow', frozen: 'snow',
    coffee: 'coffee', cup: 'coffee', drink: 'coffee', wine: 'coffee', taste: 'coffee',
    cloud: 'cloud', clouds: 'cloud', smoke: 'cloud', fog: 'cloud', mist: 'cloud', air: 'cloud',
    name: 'tag', save: 'tag', keep: 'tag',
    window: 'window', windows: 'window', glass: 'window', mirror: 'window', ledge: 'window',
    shadow: 'shadow', shadows: 'shadow', ghost: 'shadow', fade: 'shadow', fading: 'shadow', quiet: 'shadow', silence: 'shadow',
    dance: 'dance', dancing: 'dance', move: 'dance', moving: 'dance', jump: 'dance', party: 'dance',
    key: 'key', keys: 'key', lock: 'key', locked: 'key', open: 'key', secret: 'key',
    hand: 'hand', hands: 'hand', hold: 'hand', holding: 'hand', touch: 'hand', reach: 'hand',
    world: 'globe', earth: 'globe', planet: 'globe', everywhere: 'globe', universe: 'globe', globe: 'globe'
  };

  function getLyricIconSvg(word, className = 'lyric-icon') {
    const clean = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
    const key = MAP[clean];
    if (!key || !I[key]) return '';
    return `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true">${I[key]}</svg>`;
  }

  global.getLyricIconSvg = getLyricIconSvg;
})(typeof window !== 'undefined' ? window : globalThis);
