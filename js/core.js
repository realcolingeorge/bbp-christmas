/* BBP Christmas — shared toolkit: colours, pixel font, pixel painter, sound. No libraries, no network. */
(function () {
'use strict';

/* ---------- colour + maths ---------- */
const hex = c => { c = c.replace('#', ''); if (c.length === 3) c = c.replace(/./g, '$&$&'); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const dark = (c, t = .3) => mix(c, '#140a1e', t), light = (c, t = .3) => mix(c, '#fff4d8', t);
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const seeded = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
Object.assign(window, { hex, mix, dark, light, rnd, irnd, pick, shuffle, clamp, lerp, seeded });

/* ---------- pixel font (drawn for this game) ---------- */
const G = {
A:'.###./#...#/#...#/#####/#...#/#...#/#...#',B:'####./#...#/#...#/####./#...#/#...#/####.',C:'.###./#...#/#..../#..../#..../#...#/.###.',
D:'####./#...#/#...#/#...#/#...#/#...#/####.',E:'#####/#..../#..../####./#..../#..../#####',F:'#####/#..../#..../####./#..../#..../#....',
G:'.###./#...#/#..../#.###/#...#/#...#/.###.',H:'#...#/#...#/#...#/#####/#...#/#...#/#...#',I:'###/.#./.#./.#./.#./.#./###',
J:'..###/...#./...#./...#./...#./#..#./.##..',K:'#...#/#..#./#.#../##.../#.#../#..#./#...#',L:'#..../#..../#..../#..../#..../#..../#####',
M:'#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#',N:'#...#/##..#/##..#/#.#.#/#..##/#..##/#...#',O:'.###./#...#/#...#/#...#/#...#/#...#/.###.',
P:'####./#...#/#...#/####./#..../#..../#....',Q:'.###./#...#/#...#/#...#/#.#.#/#..#./.##.#',R:'####./#...#/#...#/####./#.#../#..#./#...#',
S:'.####/#..../#..../.###./....#/....#/####.',T:'#####/..#../..#../..#../..#../..#../..#..',U:'#...#/#...#/#...#/#...#/#...#/#...#/.###.',
V:'#...#/#...#/#...#/#...#/#...#/.#.#./..#..',W:'#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#',X:'#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
Y:'#...#/#...#/.#.#./..#../..#../..#../..#..',Z:'#####/....#/...#./..#../.#.../#..../#####',
a:'..../..../.##./...#/.###/#..#/.###',b:'#.../#.../###./#..#/#..#/#..#/###.',c:'.../.../.##/#../#../#../.##',d:'...#/...#/.###/#..#/#..#/#..#/.###',
e:'..../..../.##./#..#/####/#.../.###',f:'.##/#../###/#../#../#../#..',g:'..../..../.###/#..#/#..#/.###/...#/###.',h:'#.../#.../###./#..#/#..#/#..#/#..#',
i:'#/./#/#/#/#/#',j:'.#/../.#/.#/.#/.#/.#/#.',k:'#.../#.../#..#/#.#./##../#.#./#..#',l:'#./#./#./#./#./#./.#',m:'...../...../####./#.#.#/#.#.#/#.#.#/#.#.#',
n:'..../..../###./#..#/#..#/#..#/#..#',o:'..../..../.##./#..#/#..#/#..#/.##.',p:'..../..../###./#..#/#..#/###./#.../#...',q:'..../..../.###/#..#/#..#/.###/...#/...#',
r:'.../.../#.#/##./#../#../#..',s:'..../..../.###/#.../.##./...#/###.',t:'.#./.#./###/.#./.#./.#./..#',u:'..../..../#..#/#..#/#..#/#..#/.###',
v:'...../...../#...#/#...#/#...#/.#.#./..#..',w:'...../...../#...#/#.#.#/#.#.#/#.#.#/.#.#.',x:'..../..../#..#/#..#/.##./#..#/#..#',
y:'..../..../#..#/#..#/#..#/.###/...#/###.',z:'..../..../####/...#/.##./#.../####',
0:'.##./#..#/#..#/#..#/#..#/#..#/.##.',1:'.#./##./.#./.#./.#./.#./###',2:'.##./#..#/...#/..#./.#../#.../####',3:'###./...#/...#/.##./...#/...#/###.',
4:'#..#/#..#/#..#/####/...#/...#/...#',5:'####/#.../###./...#/...#/#..#/.##.',6:'.##./#.../#.../###./#..#/#..#/.##.',7:'####/...#/...#/..#./..#./.#../.#..',
8:'.##./#..#/#..#/.##./#..#/#..#/.##.',9:'.##./#..#/#..#/.###/...#/...#/.##.',
'.':'././././././#',',':'../../../../../.#/.#/#.','!':'#/#/#/#/#/./#','?':'.##./#..#/...#/..#./.#../..../.#..',"'":'#/#/./././.','"':'#.#/#.#/.../.../...',
':':'././#/././#/.',';':'../../.#/../../.#/.#/#.','-':'.../.../.../###/.../.../...','—':'....../....../....../######/....../....../......','(':'.#/#./#./#./#./#./.#',')':'#./.#/.#/.#/.#/.#/#.',
'/':'...#/...#/..#./..#./.#../.#../#...','+':'...../..#../..#../#####/..#../..#../.....','%':'##..#/##.#./...#./..#../.#.../.#.##/#..##','$':'..#../.####/#.#../.###./..#.#/####./..#..',
'&':'.##../#..#./#.#../.#.../#.#.#/#..#./.##.#','*':'.../#.#/.#./#.#/.../.../...','#':'.#.#./#####/.#.#./.#.#./.#.#./#####/.#.#.','=':'..../..../####/..../####/..../....',
'<':'...#/..#./.#../#.../.#../..#./...#','>':'#.../.#../..#./...#/..#./.#../#...','…':'...../...../...../...../...../...../#.#.#','[':'##/#./#./#./#./#./##',']':'##/.#/.#/.#/.#/.#/##',
'♥':'.#.#./#####/#####/.###./..#../...../.....','★':'..#../..#../#####/.###./.###./#...#/.....','→':'...../..#../...#./#####/...#./..#../.....','←':'...../..#../.#.../#####/.#.../..#../.....',
'♪':'..##/..#./..#./..#./.##./###./.#..','×':'...../#...#/.#.#./..#../.#.#./#...#/.....','é':'..#./.#../.##./#..#/####/#.../.###','ñ':'.##./..../###./#..#/#..#/#..#/#..#','✝':'..#../..#../#####/..#../..#../..#../..#..',
'✓':'...../....#/...#./#.#../.#.../...../.....','·':'././././#/./.','_':'..../..../..../..../..../..../####','‘':'#/#/./././.','’':'#/#/./././.','“':'#.#/#.#/.../.../...','”':'#.#/#.#/.../.../...','~':'...../...../.#.../#.#.#/...#./...../.....'
};
const glyph = {};
for (const k in G) { const r = G[k].split('/'); const w = Math.max(...r.map(s => s.length)); const runs = []; r.forEach((s, y) => { let x = 0; while (x < s.length) { if (s[x] === '#') { let e = x; while (s[e] === '#') e++; runs.push([x, y, e - x]); x = e; } else x++; } }); glyph[k] = { w, runs }; }
const gw = ch => ch === ' ' ? 3 : (glyph[ch] || glyph['?']).w;
const cache = new Map();
const Font = {
  h: 9,
  width(s, sc = 1) { let w = 0; for (const ch of s) w += gw(ch) + 1; return Math.max(0, w - 1) * sc; },
  raster(s, col, sc) {
    const key = col + sc + s; let c = cache.get(key); if (c) return c;
    if (cache.size > 1500) cache.clear();
    c = document.createElement('canvas'); c.width = Math.max(1, Font.width(s, sc)); c.height = 9 * sc;
    const g = c.getContext('2d'); g.fillStyle = col; let x = 0;
    for (const ch of s) { if (ch !== ' ') for (const [a, b, l] of (glyph[ch] || glyph['?']).runs) g.fillRect((x + a) * sc, b * sc, l * sc, sc); x += gw(ch) + 1; }
    cache.set(key, c); return c;
  },
  draw(g, s, x, y, col = '#fff', o = {}) {
    s = String(s); if (!s) return 0; const sc = o.sc || 1, w = Font.width(s, sc);
    if (o.align === 'c') x -= w / 2; else if (o.align === 'r') x -= w; x = Math.round(x); y = Math.round(y);
    if (o.out) { const r = Font.raster(s, o.out, sc); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) g.drawImage(r, x + a * sc, y + b * sc); }
    if (o.sh) g.drawImage(Font.raster(s, o.sh, sc), x + sc, y + sc);
    g.drawImage(Font.raster(s, col, sc), x, y); return w;
  },
  wrap(s, max, sc = 1) { const out = []; for (const para of String(s).split('\n')) { let l = ''; for (const w of para.split(' ')) { const t = l ? l + ' ' + w : w; if (Font.width(t, sc) > max && l) { out.push(l); l = w; } else l = t; } out.push(l); } return out; }
};
window.Font = Font;

/* <px-t sc="3" c="#fff" sh="#000" w="200">text</px-t> — pixel text as a DOM element */
class PxT extends HTMLElement {
  static get observedAttributes() { return ['c', 'sc', 'sh', 'out', 'w']; }
  connectedCallback() { if (this._t === undefined) { this._t = this.textContent; this.setAttribute('aria-label', this._t); } this.paint(); }
  attributeChangedCallback() { if (this._t !== undefined) this.paint(); }
  set text(v) { v = String(v); if (v === this._t) return; this._t = v; this.setAttribute('aria-label', v); this.paint(); }
  get text() { return this._t; }
  paint() {
    const sc = +(this.getAttribute('sc') || 2), max = +(this.getAttribute('w') || 0), al = this.getAttribute('al');
    const lines = max ? Font.wrap(this._t || '', max / sc) : (this._t || '').split('\n');
    const w = Math.max(1, ...lines.map(l => Font.width(l))) + 4, h = lines.length * 10 + 2;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    lines.forEach((l, i) => Font.draw(g, l, al === 'c' ? w / 2 : 2, 1 + i * 10, this.getAttribute('c') || '#fff', { sh: this.getAttribute('sh') || 0, out: this.getAttribute('out') || 0, align: al }));
    c.style.cssText = `width:${w * sc}px;height:${h * sc}px;image-rendering:pixelated;display:block`; c.setAttribute('aria-hidden', 'true');
    this.replaceChildren(c); this.style.display = this.style.display || 'inline-block';
  }
}
customElements.define('px-t', PxT);

/* ---------- pixel painter: no anti-aliasing, ever ---------- */
class Px {
  constructor(w, h) { this.w = w; this.h = h; this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h; this.g = this.c.getContext('2d', { willReadFrequently: true }); }
  dot(x, y, c) { this.g.fillStyle = c; this.g.fillRect(Math.floor(x), Math.floor(y), 1, 1); return this; }
  dots(list, c) { for (const [x, y] of list) this.dot(x, y, c); return this; }
  rect(x, y, w, h, c) { this.g.fillStyle = c; this.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); return this; }
  ell(cx, cy, rx, ry, c) { this.g.fillStyle = c; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) { const t = 1 - ((y + .5 - cy) / ry) ** 2; if (t <= 0) continue; const w = Math.sqrt(t) * rx, a = Math.round(cx - w), b = Math.round(cx + w); if (b > a) this.g.fillRect(a, y, b - a, 1); } return this; }
  poly(p, c) {
    this.g.fillStyle = c; const ys = p.map(q => q[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    for (let y = y0; y < y1; y++) { const yy = y + .5, xs = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if ((a[1] <= yy) !== (b[1] <= yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((m, n) => m - n); for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) this.g.fillRect(a, y, b - a, 1); } } return this;
  }
  line(x0, y0, x1, y1, c, t = 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); this.g.fillStyle = c; for (let i = 0; i <= n; i++) this.g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t); return this; }
  path(p, c, t) { for (let i = 0; i + 1 < p.length; i++) this.line(...p[i], ...p[i + 1], c, t); return this; }
  put(src, x, y) { this.g.drawImage(src.c || src, Math.round(x), Math.round(y)); return this; }
  outline(c) {
    const im = this.g.getImageData(0, 0, this.w, this.h), d = im.data, w = this.w, h = this.h, a = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 20, add = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) add.push([x, y]);
    return this.dots(add, c);
  }
  tint(c, t) { this.g.save(); this.g.globalCompositeOperation = 'source-atop'; this.g.globalAlpha = t; this.g.fillStyle = c; this.g.fillRect(0, 0, this.w, this.h); this.g.restore(); return this; }
}
window.Px = Px;

/* ---------- sound: small synth + original tunes ---------- */
const Snd = {
  ctx: null, muted: false, detune: 0, track: null, _i: 0, _next: 0,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    this.ctx = new A(); this.master = this.ctx.createGain(); this.master.gain.value = this.muted ? 0 : .5; this.master.connect(this.ctx.destination);
    this.mus = this.ctx.createGain(); this.mus.gain.value = .5; this.lp = this.ctx.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 5200; this.mus.connect(this.lp); this.lp.connect(this.master);
    const n = this.ctx.sampleRate; this.nb = this.ctx.createBuffer(1, n, n); const d = this.nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    setInterval(() => this.tick(), 40);
  },
  toggle() { this.muted = !this.muted; if (this.master) this.master.gain.value = this.muted ? 0 : .5; return this.muted; },
  tone(f, d = .1, type = 'square', v = .15, at = 0, slide = 0, out) {
    if (!this.ctx) return; const t = Math.max(this.ctx.currentTime, 0) + at, o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + d);
    o.detune.value = this.detune * Math.sin(t * 3) * 60; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out || this.master); o.start(t); o.stop(t + d + .02);
  },
  noise(d = .2, v = .2, f = 1200, at = 0, type = 'lowpass', out) { if (!this.ctx) return; const t = this.ctx.currentTime + at, s = this.ctx.createBufferSource(), g = this.ctx.createGain(), q = this.ctx.createBiquadFilter(); s.buffer = this.nb; s.loop = true; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(q); q.connect(g); g.connect(out || this.master); s.start(t, Math.random()); s.stop(t + d + .02); },
  fx: {
    pick(s) { s.tone(520, .05, 'triangle', .2, 0, 200); }, place(s) { s.noise(.05, .25, 900); s.tone(190, .06, 'square', .1); }, bad(s) { s.tone(160, .16, 'sawtooth', .12, 0, -60); },
    word(s) { s.tone(660, .08, 'triangle', .16); s.tone(990, .12, 'triangle', .14, .07); }, buzz(s) { for (let i = 0; i < 6; i++) s.tone(170 + i * 24, .09, 'sawtooth', .13, i * .05, 60); s.tone(880, .3, 'square', .12, .3); },
    rival(s) { s.tone(150, .22, 'sawtooth', .13, 0, 90); }, spill(s) { s.noise(.6, .3, 700); s.tone(400, .4, 'sine', .12, 0, -300); }, boom(s) { s.noise(.9, .5, 220); s.tone(70, .8, 'sine', .4, 0, -40); },
    pop(s) { s.tone(300, .07, 'square', .14, 0, 500); }, tear(s) { s.noise(.16, .22, 3200, 0, 'highpass'); }, hey(s) { s.tone(440, .08, 'square', .1); s.tone(587, .1, 'square', .1, .08); }, chomp(s) { s.noise(.08, .4, 600); s.noise(.08, .4, 500, .13); },
    step(s) { s.noise(.04, .06, 500); }, talk(s) { s.tone(rnd(260, 420), .025, 'square', .035); }, coin(s) { s.tone(988, .07, 'square', .1); s.tone(1319, .2, 'square', .1, .07); }, hurt(s) { s.tone(220, .25, 'sawtooth', .16, 0, -150); },
    splash(s) { s.noise(.5, .35, 1500); }, death(s) { [392, 370, 330, 262].forEach((f, i) => s.tone(f, .32, 'triangle', .22, i * .24)); s.tone(131, 1, 'triangle', .22, .96); }, thunder(s) { s.noise(1.6, .6, 160); s.noise(.2, .4, 2400); },
    gong(s) { [196, 294, 442, 588].forEach((f, i) => s.tone(f, 2.2, 'sine', .13 / (i * .4 + 1))); }, warp(s) { for (let i = 0; i < 14; i++) s.tone(200 + i * 90, .12, 'sawtooth', .07, i * .06, 300); }, bark(s) { s.tone(210, .09, 'sawtooth', .22, 0, -80); s.tone(230, .1, 'sawtooth', .22, .18, -90); },
    choir(s) { [[262, 330, 392], [294, 349, 440], [262, 330, 392, 523]].forEach((c, i) => c.forEach(f => s.tone(f, .5, 'triangle', .09, i * .42))); }, doom(s) { [73, 78, 73, 78, 82].forEach((f, i) => s.tone(f, .34, 'sawtooth', .22, i * .34)); }, power(s) { for (let i = 0; i < 20; i++) s.tone(110 * 2 ** (i / 8), .16, 'sawtooth', .07, i * .06, 40); s.noise(1.6, .14, 900, .2); },
    win(s) { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => s.tone(f, .2, 'square', .12, i * .12)); }, lose(s) { [440, 415, 392, 311].forEach((f, i) => s.tone(f, .3, 'triangle', .2, i * .22)); }
  },
  sfx(n) { if (this.ctx && this.fx[n]) this.fx[n](this); },
  /* tunes: 16 steps per bar; semitones above root; '.' = rest */
  tunes: {
    hive: { bpm: 104, root: 110, swing: .18, lead: 'square', bass: '0..0..3.5..5.3..|0..0..3.7..6.5..|-4..-4..0.3..3.0..|-2..-2..2.5..4.2..', mel: '....12..15.12.10..|7...10.12......3.|....8.12.15..12.|10...14.17.14...|....12.15.19.17.15.|12...7..10......|8.12.15.20..19..|17.14.10.14.....', drum: 'k..h..s.k.kh..sh' },
    sting: { bpm: 142, root: 110, swing: .1, lead: 'sawtooth', bass: '0.0.12.0.3.0.5.6.|0.0.12.0.7.6.5.3.|-4.-4.8.-4.0.3.5.3.|-2.-2.10.-2.2.5.6.7.', mel: '12.15.19.15.24..19..|18.15.12.15.18......|20.15.12.15.8..12..|22.17.14.17.10.14.17.18.', drum: 'k.hhs.hkk.khs.sh' },
    trail: { bpm: 112, root: 130.8, swing: 0, lead: 'square', bass: '0...7...0...7...|5...12..5...12..|0...7...4...7...|7...14..7...11..', mel: '12..16..19.16..12.|17..21..24..21..|19..16..12..14.16.|14......11......|12..16..19..24..|21.19.17..21....|19.16.14.12.14.16.11.|12..............', drum: 'k...h...s...h...' },
    ridge: { bpm: 126, root: 146.8, swing: 0, lead: 'square', bass: '0.7.12.7.0.7.12.7.|-4.3.8.3.-4.3.8.3.|-2.5.10.5.-2.5.10.5.|0.7.12.7.3.7.10.7.', mel: '19...24..22.19..|20...15..19.20..|22.20.19..17..14.|15.17.19........', drum: 'k..hs..hk.khs..h' },
    camp: { bpm: 74, root: 98, swing: 0, lead: 'triangle', bass: '0.......7.......|-4.......3.......|-2.......5.......|0.......-5.......', mel: '..12..15..19....|..20..19..15....|..17..14..10....|..12......7.....', drum: '' },
    doom: { bpm: 92, root: 82.4, swing: 0, lead: 'sawtooth', bass: '0.0.0.1.0.0.6.5.|0.0.0.1.8.7.6.1.', mel: '12.......13......|18.......17..13..', drum: 'k...k...s...k.kk' },
    finale: { bpm: 156, root: 110, swing: 0, lead: 'sawtooth', bass: '0.0.12.0.0.0.12.0.|-4.-4.8.-4.-4.-4.8.-4.|-2.-2.10.-2.-2.-2.10.-2.|3.3.15.3.-2.-2.10.11.', mel: '24...22.24..19..|20...19.20..15..|22...20.22..17.14.|19..22..26......|27...26.24..22..|24...20.19..15..|22.24.26..29..26.|24..............', drum: 'k.hks.hkk.hks.ss' }
  },
  parse(p) { return p.split('|').map(b => { const o = []; let i = 0; while (i < b.length && o.length < 16) { if (b[i] === '.') { o.push(null); i++; } else { const m = /^-?\d+/.exec(b.slice(i)); if (!m) { i++; continue; } o.push(+m[0]); i += m[0].length; } } while (o.length < 16) o.push(null); return o; }).flat(); },
  music(name) { if (this.track && this.track.name === name) return; if (!name) { this.track = null; return; } const t = this.tunes[name]; this.track = Object.assign({ name, B: this.parse(t.bass), M: this.parse(t.mel) }, t); this._i = 0; this._next = 0; },
  tick() {
    const t = this.track; if (!t || !this.ctx || this.ctx.state !== 'running') return; if (this._next < this.ctx.currentTime) this._next = this.ctx.currentTime + .05; const st = 60 / t.bpm / 4;
    while (this._next < this.ctx.currentTime + .16) {
      const i = this._i++, at = this._next - this.ctx.currentTime + (i % 2 ? st * t.swing : 0), b = t.B[i % t.B.length], m = t.M[i % t.M.length], f = s => t.root * 2 ** (s / 12);
      if (b !== null) this.tone(f(b), st * 1.8, 'triangle', .34, at, 0, this.mus); if (m !== null) { this.tone(f(m), st * 2.6, t.lead, t.lead === 'triangle' ? .2 : .085, at, 0, this.mus); this.tone(f(m) * 1.005, st * 2.2, 'triangle', .07, at + .01, 0, this.mus); }
      const d = t.drum && t.drum[i % t.drum.length]; if (d === 'k') this.tone(120, .12, 'sine', .5, at, -80, this.mus); else if (d === 's') this.noise(.11, .2, 1800, at, 'highpass', this.mus); else if (d === 'h') this.noise(.03, .1, 7000, at, 'highpass', this.mus);
      this._next += st;
    }
  }
};
window.Snd = Snd;
})();
