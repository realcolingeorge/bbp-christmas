/* A tiny low-poly renderer with old-console manners: snapped vertices, warped textures, dithered colour.
   Builds the travelling back room and seats the rivals at the table. */
(function () {
'use strict';
const W = 480, H = 270;
const VS = `attribute vec3 p;attribute vec3 n;attribute vec3 c;attribute vec2 u;uniform mat4 M,V;uniform vec3 lamp,lampC,amb,winC;uniform float wob;varying vec3 vc;varying vec3 vu;varying float vd;
void main(){vec4 w=M*vec4(p,1.);vec3 N=normalize(mat3(M)*n);vec4 q=V*w;vec3 L=lamp-w.xyz;float d=length(L);float l=max(dot(N,L/d),0.)*.85+.15;vec3 col=amb+lampC*l*9./(4.+d*d*.55);
vec3 K=vec3(-7.,4.5,-3.)-w.xyz;float k=length(K);col+=winC*max(dot(N,K/k),0.)*7./(6.+k*k*.35);if(dot(n,n)<.01)col=vec3(1.25);
vec2 g=vec2(210.,118.);q.xy=floor(q.xy/q.w*g+.5)/g*q.w;gl_Position=q;vc=c*col;vu=vec3(u*q.w,q.w);vd=q.w;}`;
const FS = `precision mediump float;varying vec3 vc;varying vec3 vu;varying float vd;uniform sampler2D T;uniform vec3 fog;uniform float dim,time;
float by(vec2 p){vec2 a=mod(p,4.);float x=a.x,y=a.y;float m=mod(x+y*2.,4.);vec2 h=mod(p,2.);float b=mod(h.x*2.+h.y*3.,4.);vec2 k=mod(floor(p/2.),2.);return(b*4.+mod(k.x*2.+k.y*3.,4.))/16.;}
void main(){vec4 t=texture2D(T,vu.xy/vu.z/512.);if(t.a<.4)discard;vec3 c=t.rgb*vc;c=mix(c,fog,clamp((vd-6.)/15.,0.,.6));c*=dim;vec2 q=gl_FragCoord.xy;vec2 e=q/vec2(480.,270.)-.5;c*=1.-dot(e,e)*.75;float gr=fract(sin(dot(q+time,vec2(12.9,78.2)))*43758.5);c+=(gr-.5)*.035;c=floor(c*20.+by(q))/20.;gl_FragColor=vec4(c,1.);}`;

const M4 = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  persp(f, a, n, z) { const t = 1 / Math.tan(f / 2); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]); },
  look(e, t, roll) { const s = (a, b) => a.map((v, i) => v - b[i]), nz = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; const f = nz(s(e, t)), r = nz(x([Math.sin(roll), Math.cos(roll), 0], f)), u = x(f, r); return new Float32Array([r[0], u[0], f[0], 0, r[1], u[1], f[1], 0, r[2], u[2], f[2], 0, -dt(r, e), -dt(u, e), -dt(f, e), 1]); },
  trs(x, y, z, ry = 0, rx = 0, rz = 0, s = 1) { const a = Math.cos(ry), b = Math.sin(ry), c = Math.cos(rx), d = Math.sin(rx), e = Math.cos(rz), f = Math.sin(rz); return new Float32Array([(a * e + b * d * f) * s, c * f * s, (-b * e + a * d * f) * s, 0, (-a * f + b * d * e) * s, c * e * s, (b * f + a * d * e) * s, 0, b * c * s, -d * s, a * c * s, 0, x, y, z, 1]); }
};

/* ---------- mesh builder ---------- */
const WHITE = [505, 505, 509, 509];
class Mesh {
  constructor() { this.d = []; }
  quad(a, b, c, d, col, uv = WHITE, glow) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = glow ? [0, 0, 0] : n.map(k => k / l); const C = hex(col).map(k => k / 255), P = (p, s, t) => this.d.push(...p, ...n, ...C, s, t); const [u0, v0, u1, v1] = uv; P(a, u0, v1); P(b, u1, v1); P(c, u1, v0); P(a, u0, v1); P(c, u1, v0); P(d, u0, v0); return this; }
  /* box standing on y; top can taper */
  box(x, y, z, w, h, d, col, o = {}) { const t = o.taper === undefined ? 1 : o.taper, X = w / 2, Z = d / 2, a = X * t, b = Z * (o.tz === undefined ? t : o.tz), sx = o.lean || 0, sz = o.leanz || 0, y1 = y + h, A = [[x - X, y, z + Z], [x + X, y, z + Z], [x + X, y, z - Z], [x - X, y, z - Z]], B = [[x - a + sx, y1, z + b + sz], [x + a + sx, y1, z + b + sz], [x + a + sx, y1, z - b + sz], [x - a + sx, y1, z - b + sz]], uv = o.uv || WHITE, g = o.glow; this.quad(A[0], A[1], B[1], B[0], col, o.front || uv, g).quad(A[1], A[2], B[2], B[1], col, uv, g).quad(A[2], A[3], B[3], B[2], col, uv, g).quad(A[3], A[0], B[0], B[3], col, uv, g).quad(B[0], B[1], B[2], B[3], o.topc || col, uv, g).quad(A[3], A[2], A[1], A[0], col, uv, g); return this; }
  prism(x, z, y0, y1, r0, r1, n, col, o = {}) { const P = (i, r, y) => { const a = (i + .5) / n * Math.PI * 2; return [x + Math.sin(a) * r, y, z + Math.cos(a) * r * (o.sq || 1)]; }; for (let i = 0; i < n; i++) { this.quad(P(i, r0, y0), P(i + 1, r0, y0), P(i + 1, r1, y1), P(i, r1, y1), o.cols ? o.cols[i % o.cols.length] : col, WHITE, o.glow); if (r1 > .01) this.quad([x, y1, z], P(i, r1, y1), P(i + 1, r1, y1), [x, y1, z], o.topc || col, WHITE, o.glow); if (o.bottom) this.quad([x, y0, z], P(i + 1, r0, y0), P(i, r0, y0), [x, y0, z], col, WHITE, o.glow); } return this; }
}

/* ---------- textures: faces, wood, plaster, six windows ---------- */
const MOODS = ['ok', 'blink', 'drunk', 'happy'];
const CITIES = [
  { id: 'yale', name: 'New Haven', sub: 'Yale. It is raining on the gargoyles.', lamp: [1.25, .92, .55], win: [.2, .3, .6], amb: [.17, .14, .2], fog: [.05, .06, .13] },
  { id: 'nyc', name: 'New York', sub: 'The table is $9 a minute.', lamp: [1.25, .95, .6], win: [.65, .5, .2], amb: [.17, .13, .17], fog: [.09, .06, .1] },
  { id: 'chs', name: 'Charleston', sub: 'Humid. The tiles are sweating.', lamp: [1.3, .9, .6], win: [.7, .4, .45], amb: [.2, .15, .17], fog: [.12, .07, .1] },
  { id: 'cdmx', name: 'Mexico City', sub: 'Nobody mention what happened here.', lamp: [1.35, .85, .45], win: [.7, .3, .6], amb: [.2, .12, .2], fog: [.12, .05, .12] },
  { id: 'seoul', name: 'Seoul', sub: 'The karaoke machine turned itself on.', lamp: [1.15, .85, .75], win: [.3, .5, .9], amb: [.15, .13, .23], fog: [.05, .05, .15] },
  { id: 'nh', name: 'White Mountains', sub: 'The window does not close.', lamp: [1.35, .95, .5], win: [.4, .6, .8], amb: [.15, .16, .21], fog: [.08, .11, .16] }
];
function skyline(P, id) {
  const R = seeded(id.length * 77 + id.charCodeAt(0)), g = (a, b, n = 8) => { for (let i = 0; i < n; i++) P.rect(0, i * 64 / n, 128, 64 / n + 1, mix(a, b, i / (n - 1))); };
  const win = (x, y, w, h, c, p = .5) => { for (let a = x + 1; a < x + w - 1; a += 3) for (let b = y + 2; b < y + h - 1; b += 4) if (R() < p) P.rect(a, b, 1, 2, c); };
  if (id === 'yale') { g('#141a3c', '#4a5a8c'); P.ell(104, 12, 6, 6, '#f6eecb'); P.rect(0, 46, 128, 18, '#2a2436'); for (const [x, w, h] of [[2, 22, 26], [26, 14, 20], [70, 26, 24], [100, 26, 30]]) { P.rect(x, 64 - h, w, h, '#4c4152').poly([[x - 1, 64 - h], [x + w / 2, 54 - h], [x + w + 1, 64 - h]], '#2e2a42'); win(x, 64 - h, w, h, '#ffcf6b', .6); } P.rect(46, 12, 16, 52, '#6a5a64').rect(44, 24, 20, 2, '#7f6d74'); for (const x of [45, 52, 59]) P.poly([[x, 12], [x + 2, 3], [x + 4, 12]], '#6a5a64'); P.rect(51, 18, 6, 10, '#ffd780').rect(53, 18, 1, 10, '#4a3e4c').ell(54, 36, 4, 4, '#f4e8c4').line(54, 36, 54, 33, '#222').line(54, 36, 56, 37, '#222'); }
  if (id === 'nyc') { g('#1a1030', '#c8643c'); for (const [x, w, h, c] of [[0, 14, 34, '#2a1e3a'], [12, 12, 44, '#342442'], [24, 16, 28, '#241a34'], [40, 10, 40, '#3a2848'], [70, 16, 36, '#2c203c'], [86, 12, 48, '#382646'], [98, 14, 30, '#261c36'], [112, 16, 42, '#32223e']]) { P.rect(x, 64 - h, w, h, c); win(x, 64 - h, w, h, '#ffd05c', .55); } P.rect(52, 20, 14, 44, '#4a3450').rect(55, 12, 8, 8, '#4a3450').rect(58, 2, 2, 10, '#d8c8e0'); win(52, 14, 14, 50, '#ffe9a8', .8); P.rect(0, 58, 128, 6, '#14101c'); for (let i = 0; i < 9; i++) P.rect(i * 15 + 3, 59, 5, 2, i % 3 ? '#ffd23c' : '#ff5a4a'); }
  if (id === 'chs') { g('#ff9a7a', '#ffe0b0'); P.ell(24, 26, 9, 9, '#fff3c4'); const cs = ['#f7a8b8', '#fce29a', '#a8dcc8', '#9cc8ec', '#f4b98a', '#d4b0e4']; cs.forEach((c, i) => { const x = i * 21, h = 30 + (i * 7) % 9; P.rect(x, 64 - h, 21, h, c).rect(x, 63 - h, 21, 2, dark(c, .25)); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) P.rect(x + 3 + a * 6, 68 - h + b * 9, 4, 6, '#3c4a5c').rect(x + 2 + a * 6, 68 - h + b * 9, 1, 6, '#2f6a54'); }); for (const x of [16, 100]) { P.line(x, 64, x + 2, 24, '#6a4a34', 2); for (let a = 0; a < 7; a++) P.line(x + 2, 24, x + 2 + Math.cos(a) * 13, 24 + Math.sin(a) * 9, '#2f7a4c', 2); } }
  if (id === 'cdmx') { g('#3a1450', '#ff8a4c'); P.poly([[62, 40], [88, 14], [96, 14], [126, 40]], '#5a3464').poly([[82, 20], [88, 14], [96, 14], [103, 20], [96, 18], [90, 22]], '#fff'); const cs = ['#e8447c', '#f7b733', '#3cb4a4', '#5a6ce0', '#f07a3c']; for (let i = 0; i < 9; i++) { const h = 14 + R() * 14; P.rect(i * 15, 64 - h, 15, h, cs[i % 5]); win(i * 15, 64 - h, 15, h, '#fff0b0', .6); } P.rect(40, 26, 14, 38, '#e8d4b4').rect(43, 18, 8, 8, '#d8b890').ell(47, 18, 5, 4, '#f0a040').rect(46, 9, 2, 6, '#ffd84a'); for (let i = 0; i < 10; i++) P.poly([[i * 13, 3], [i * 13 + 11, 3], [i * 13 + 11, 10], [i * 13 + 5, 8], [i * 13, 10]], cs[(i + 2) % 5]).dot(i * 13 + 3, 6, '#3a1450').dot(i * 13 + 8, 6, '#3a1450'); P.rect(0, 2, 128, 1, '#fff'); }
  if (id === 'seoul') { g('#0c1438', '#7a4aa0'); P.poly([[0, 46], [30, 26], [64, 18], [98, 28], [128, 46], [128, 64], [0, 64]], '#1c2348').rect(63, 2, 2, 12, '#e8f0ff').ell(64, 12, 5, 3, '#8ee8ff').rect(62, 14, 4, 8, '#cfd8f0'); for (let i = 0; i < 11; i++) { const h = 10 + R() * 18; P.rect(i * 12, 56 - h, 11, h + 8, i % 2 ? '#2a2c58' : '#343066'); win(i * 12, 56 - h, 11, h, pick(['#ffde7a', '#8ee8ff']), .5); } for (const [x, c] of [[6, '#ff4a8c'], [32, '#4affd0'], [86, '#ffd04a'], [112, '#ff6a4a']]) P.rect(x, 34, 5, 18, c).rect(x + 1, 36, 3, 3, '#fff').rect(x + 1, 41, 3, 3, '#fff').rect(x + 1, 46, 3, 3, '#fff'); P.poly([[40, 52], [46, 44], [82, 44], [90, 52], [84, 50], [46, 50]], '#26302c').rect(48, 50, 34, 14, '#b84a3a').rect(52, 53, 8, 8, '#f4e4c0').rect(70, 53, 8, 8, '#f4e4c0'); }
  if (id === 'nh') { g('#1c3458', '#f4b48c'); P.poly([[0, 40], [22, 18], [40, 34], [62, 8], [88, 32], [104, 20], [128, 38], [128, 64], [0, 64]], '#4a6484').poly([[52, 20], [62, 8], [74, 19], [68, 18], [62, 23], [57, 18]], '#fff').poly([[16, 24], [22, 18], [28, 24], [22, 26]], '#fff').poly([[0, 50], [30, 40], [70, 48], [128, 40], [128, 64], [0, 64]], '#2f4c4c'); for (let i = 0; i < 17; i++) { const x = i * 8 + R() * 4, h = 14 + R() * 12; for (let k = 0; k < 4; k++) P.poly([[x - 5 + k, 64 - h * k / 4], [x + 5 - k, 64 - h * k / 4], [x, 64 - h * (k + 1.7) / 4]], k % 2 ? '#1f3f36' : '#17302c'); } }
  for (let i = 0; i < 45; i++) if (id !== 'chs' && id !== 'cdmx') P.dot(R() * 128, R() * 64, '#eef6ff');
}
function atlas() {
  const P = new Px(512, 512), R = seeded(7); P.rect(500, 500, 12, 12, '#fff');
  IDS.forEach((id, i) => MOODS.forEach((m, j) => P.put(faceTex(id, m), i * 32, j * 32)));
  CITIES.forEach((c, i) => { const Q = new Px(128, 64); skyline(Q, c.id); P.put(Q, (i % 4) * 128, 128 + (i >> 2) * 64); });
  for (let i = 0; i < 4; i++) { P.rect(320, i * 16, 64, 16, mix('#8a5a36', '#5a3620', R())); P.rect(320, i * 16 + 15, 64, 1, '#2a1610'); for (let k = 0; k < 16; k++) P.rect(320 + R() * 56, i * 16 + 1 + R() * 12, 4 + R() * 12, 1, mix('#3e2414', '#a87248', R())); }
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const n = R(); P.dot(384 + x, y, y > 40 ? mix('#4a2f3c', '#5e3c48', n) : mix('#6b5a4a', '#857058', n * .7)); if (y > 40 && x % 16 === 0) P.dot(384 + x, y, '#2c1a24'); } P.rect(384, 40, 64, 2, '#a87c4c'); for (let i = 0; i < 7; i++) P.ell(384 + R() * 60, R() * 38, 3 + R() * 5, 2 + R() * 6, '#61503f');
  // two framed prints: bee, open book
  P.rect(448, 0, 32, 32, '#f0dfb4').ell(464, 17, 8, 6, '#ffc02e').rect(461, 11, 2, 12, '#2a1a14').rect(466, 11, 2, 12, '#2a1a14').ell(459, 9, 4, 4, '#e8f4ff').ell(468, 9, 4, 4, '#e8f4ff').dot(457, 16, '#2a1a14');
  P.rect(480, 0, 32, 32, '#28405c').poly([[484, 10], [495, 13], [495, 26], [484, 23]], '#fff6e0').poly([[508, 10], [497, 13], [497, 26], [508, 23]], '#fff6e0'); for (let i = 0; i < 3; i++) P.rect(486, 15 + i * 3, 7, 1, '#8a7a6a').rect(499, 15 + i * 3, 7, 1, '#8a7a6a');
  return P;
}

/* ---------- scene ---------- */
function room() {
  const m = new Mesh(), wood = [320, 0, 384, 64], wall = [384, 0, 448, 64];
  for (let i = 0; i < 6; i++) m.quad([-12 + i * 4, 0 - 3, -6], [-8 + i * 4, -3, -6], [-8 + i * 4, 7.5, -6], [-12 + i * 4, 7.5, -6], '#e8d8c8', wall);
  for (let i = 0; i < 4; i++) { m.quad([-10, -3, 6 - i * 3 + 0], [-10, -3, 3 - i * 3], [-10, 7.5, 3 - i * 3], [-10, 7.5, 6 - i * 3], '#c8b8b0', wall).quad([10, -3, 3 - i * 3], [10, -3, 6 - i * 3], [10, 7.5, 6 - i * 3], [10, 7.5, 3 - i * 3], '#c8b8b0', wall); }
  for (const x of [-6, 0, 6]) m.box(x, 6.4, -2, .6, .6, 9, '#6a4028', { uv: wood });
  // window frame + shelves
  m.box(0, 1.9, -5.9, 7.2, .3, .5, '#7a4a2c').box(0, 5.55, -5.9, 7.2, .3, .5, '#7a4a2c').box(-3.45, 2, -5.9, .3, 3.7, .5, '#7a4a2c').box(3.45, 2, -5.9, .3, 3.7, .5, '#7a4a2c').box(0, 2.1, -5.85, .14, 3.5, .2, '#7a4a2c').box(0, 3.75, -5.85, 7, .14, .2, '#7a4a2c').box(0, 2.15, -5.7, 6.9, .12, .3, '#ffffff');
  for (const s of [-1, 1]) for (const y of [2.2, 3.9]) { m.box(s * 6.6, y, -5.6, 4.4, .16, .9, '#8a5a36', { uv: wood }); for (let i = 0; i < 6; i++) { const h = .6 + ((i * 7 + y * 3) % 5) * .13, c = ['#3f8f5a', '#c8702e', '#e8b030', '#a83248', '#4a78b8', '#d8d0c0'][(i + (s > 0 ? 2 : 0) + (y > 3 ? 3 : 0)) % 6]; m.prism(s * 6.6 - 1.7 + i * .68, -5.55, y + .16, y + .16 + h, .19, .17, 6, c).prism(s * 6.6 - 1.7 + i * .68, -5.55, y + .16 + h, y + .42 + h, .08, .07, 5, dark(c)); } }
  m.quad([-5.4, 4.95, -5.9], [-4.1, 4.95, -5.9], [-4.1, 6.25, -5.9], [-5.4, 6.25, -5.9], '#ffffff', [448, 0, 480, 32]).quad([4.1, 4.95, -5.9], [5.4, 4.95, -5.9], [5.4, 6.25, -5.9], [4.1, 6.25, -5.9], '#ffffff', [480, 0, 512, 32]);
  // tree in the corner, presents
  for (let i = 0; i < 4; i++) m.prism(8.2, -4, -.6 + i * 1.25, 1.4 + i * 1.25, 1.75 - i * .38, .1, 7, i % 2 ? '#2f7a4c' : '#266640');
  m.prism(8.2, -4, 5.2, 5.7, .02, .28, 5, '#ffd84a', { glow: 1, bottom: 1 }); m.box(6.7, -1, -3.2, 1, 1.2, 1, '#c22f36').box(6.7, -1, -3.2, .2, 1.24, 1.04, '#ffe9a8').box(-8.4, -.6, -4.2, 1.6, 1.4, 1.3, '#6a4028').box(-8.4, .8, -4.2, 1.3, .3, 1, '#e8b030');
  // the hive on the left
  for (const [y, r0, r1, c] of [[1.1, .5, .9, '#e8a830'], [1.6, .95, 1.0, '#d08c20'], [2.1, 1.0, .8, '#e8a830'], [2.6, .8, .35, '#d08c20']]) m.prism(-8.4, -4.2, y, y + .5, r0, r1, 8, c); m.prism(-8.4, -3.3, 1.75, 2.1, .2, .2, 6, '#3a1c08');
  return m;
}
function table() { const m = new Mesh(); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) m.quad([-9 + i * 3, 0, 5 - j * 2], [-6 + i * 3, 0, 5 - j * 2], [-6 + i * 3, 0, 3 - j * 2], [-9 + i * 3, 0, 3 - j * 2], '#d8a888', [320, 0, 384, 64]); m.quad([-9, -.5, 5], [9, -.5, 5], [9, 0, 5], [-9, 0, 5], '#8a5a3c').quad([9, -.5, -1], [-9, -.5, -1], [-9, 0, -1], [9, 0, -1], '#8a5a3c'); return m; }
function headMesh(c, i) {
  const [sk, sd] = c.skin, [h, hd, hl] = c.hair, st = c.style, m = new Mesh(), F = m2 => [i * 32, m2 * 32, i * 32 + 32, m2 * 32 + 32], out = {};
  // faceted head, face quad separate per mood
  m.box(0, 0, 0, .74, .34, .8, sk, { taper: 1.28, tz: 1.14 }).box(0, .34, 0, .95, .62, .92, sk, { taper: .96 }).box(-.5, .42, -.02, .12, .26, .2, sk).box(.5, .42, -.02, .12, .26, .2, sd);
  if (st === 'quiff') m.box(0, .86, -.06, 1.06, .3, 1.02, h, { taper: .86 }).box(.05, 1.02, .22, .9, .34, .6, h, { taper: .7, lean: .12, topc: hl }).box(-.48, .6, -.18, .14, .36, .66, hd).box(.48, .6, -.18, .14, .36, .66, hd).box(0, .3, -.48, .96, .7, .16, hd);
  if (st === 'mop') m.box(0, .72, -.04, 1.14, .46, 1.12, h, { taper: .74, topc: hl }).box(-.26, .68, .52, .5, .3, .14, h, { taper: 1.1 }).box(.24, .74, .52, .5, .24, .14, hl).box(-.55, .42, -.12, .14, .44, .74, hd).box(.55, .42, -.12, .14, .44, .74, hd).box(0, .2, -.5, 1.04, .8, .18, hd);
  if (st === 'swept') m.box(0, .82, -.06, 1.12, .32, 1.06, h, { taper: .9 }).box(-.12, 1.04, .1, 1.06, .32, .84, h, { taper: .66, lean: -.2, topc: hl }).box(-.54, .5, -.2, .14, .46, .7, hd).box(.54, .5, -.2, .14, .46, .7, hd).box(0, .24, -.5, 1, .8, .16, hd);
  if (st === 'curl') { const R = seeded(5); for (let a = 0; a < 26; a++) { const x = (R() - .5) * 1.02, z = (R() - .55) * 1.02; m.box(x, .82 + R() * .22, z, .32, .28, .32, a % 4 ? h : hl, { taper: .7 }); } m.box(-.5, .5, -.2, .12, .42, .6, hd).box(.5, .5, -.2, .12, .42, .6, hd).box(0, .3, -.48, .96, .7, .16, hd); }
  if (['bob', 'long', 'wavy', 'pony'].includes(st)) { m.box(0, .84, -.06, 1.1, .32, 1.08, h, { taper: .78, topc: hl }).box(-.34, .74, .5, .36, .24, .1, h).box(.36, .78, .5, .34, .2, .1, h); const L = { bob: .75, long: 1.5, wavy: 1.3, pony: .5 }[st], y = .95 - L; if (st !== 'pony') { m.box(-.57, y, -.02, .2, L, .74, h, { taper: .9 }).box(.57, y, -.02, .2, L, .74, hd, { taper: .9 }).box(0, y, -.5, 1.1, L, .2, hd); if (c.tips) m.box(-.62, y - .1, .06, .34, .66, .7, c.tips[0]).box(.62, y - .1, .06, .34, .66, .7, c.tips[1]).box(-.6, y + .3, .3, .16, .4, .24, c.tips[2]); } else m.box(-.52, .5, -.14, .1, .4, .7, hd).box(.52, .5, -.14, .1, .4, .7, hd).box(0, .24, -.5, 1, .7, .16, hd).box(.42, -.5, -.6, .3, 1.35, .3, h, { taper: 1.3 }).box(.42, .72, -.56, .34, .12, .34, '#3b8fd0'); }
  if (st === 'cap') { const [k, kd, kl] = c.cap; m.box(0, .8, -.04, 1.12, .24, 1.1, k).box(0, 1.04, -.04, 1.12, .26, 1.1, k, { taper: .55, topc: kl }).box(0, .8, .72, .92, .08, .5, kd).box(0, .9, .52, .4, .2, .06, '#fff6e0').box(-.5, .5, -.12, .12, .34, .6, h).box(.5, .5, -.12, .12, .34, .6, hd).box(0, .3, -.48, .96, .55, .14, hd); if (c.fringe) m.box(0, .72, .5, .9, .12, .08, h); }
  if (c.shades) m.box(-.26, .98, .46, .42, .2, .16, '#17141f').box(.26, .98, .46, .42, .2, .16, '#17141f').box(0, 1.08, .46, .2, .06, .1, '#17141f');
  // santa hats for the hatless on alternating seats look festive: a small bobble sprig instead
  out.base = m; out.faces = MOODS.map((_, j) => { const f = new Mesh(), [a, b, c2, d] = F(j); return f.quad([-.42, .02, .462], [.42, .02, .462], [.47, .34, .472], [-.47, .34, .472], '#ffffff', [a + 2, b + 21, c2 - 2, d]).quad([-.47, .34, .472], [.47, .34, .472], [.455, .94, .452], [-.455, .94, .452], '#ffffff', [a, b, c2, b + 21]); });
  return out;
}
function bodyMesh(c) {
  const [t, td, tl] = c.top, [sk, sd] = c.skin, big = c.id === 'colin', w = big ? 1.45 : 1.08, m = new Mesh();
  m.box(0, -1.4, 0, w, 1.5, .72, t, { taper: big ? 1.42 : 1.2, tz: 1 }).box(0, .1, 0, w * (big ? 1.42 : 1.2), .26, .72, tl, { taper: .5, tz: .8 }).box(0, .22, .02, big ? .5 : .4, .34, .4, sd);
  if (big) m.box(-.42, -.52, .36, .76, .5, .18, tl, { taper: .9 }).box(.42, -.52, .36, .76, .5, .18, t, { taper: .9 }).box(0, -1.15, .36, .5, .5, .06, td);
  if (c.trim) m.box(0, .04, .36, .62, .14, .12, c.trim); if (c.zip) m.box(0, -.5, .37, .05, .7, .04, '#d0d4dc').box(.3, -.24, .37, .22, .2, .03, '#e9eef5'); if (c.lanyard) m.box(-.14, -.4, .37, .06, .6, .03, c.lanyard).box(.14, -.4, .37, .06, .6, .03, c.lanyard).box(0, -.5, .38, .14, .14, .06, '#1d2430'); if (c.stripe) m.box(0, -.42, .37, .6, .12, .03, c.stripe); if (id2(c, 'mateo')) m.box(-.1, -.6, .37, .04, .6, .03, '#e8e2d2').box(.1, -.6, .37, .04, .6, .03, '#e8e2d2'); if (c.inner) m.box(0, -.5, .37, .34, .62, .03, c.inner);
  return m;
}
const id2 = (c, n) => c.id === n;
function armMesh(c) { const [t, td] = c.top, sk = c.skin[0], big = c.id === 'colin', w = big ? .46 : .3, bare = ['colin', 'sarah', 'kate', 'jaeha'].includes(c.id), m = new Mesh(); m.box(0, -.06, .1, w, w * .95, 1.15, bare ? sk : t, { taper: .85, tz: 1 }).box(0, -.04, .82, w * .95, w * .8, .32, sk).box(0, 0, -.42, w * 1.15, w * 1.1, .4, bare ? t : td); return m; }
function props(id) {
  const m = new Mesh();
  if (id === 'yale') m.box(0, 0, 0, 1, .6, .7, '#24408c').box(0, .5, .3, .8, .6, .6, '#f0e8dc').box(0, .52, .62, .56, .26, .14, '#d8c8b8').box(0, .7, .68, .16, .1, .08, '#2a1a1a').box(-.18, .86, .6, .08, .1, .04, '#1a1010').box(.18, .86, .6, .08, .1, .04, '#1a1010').box(-.36, 1.02, .24, .2, .2, .2, '#c89a70').box(.36, 1.02, .24, .2, .2, .2, '#c89a70');
  if (id === 'nyc') m.box(0, .15, 0, 1.7, .4, .8, '#ffc62e').box(0, .55, 0, .95, .34, .72, '#ffd75a', { taper: .8 }).box(0, .89, 0, .34, .16, .2, '#fff', { glow: 1 }).box(-.5, 0, .3, .3, .3, .3, '#1a1a1e').box(.5, 0, .3, .3, .3, .3, '#1a1a1e').box(0, .3, .41, 1.5, .08, .02, '#1a1a1e');
  if (id === 'chs') { m.prism(0, 0, 0, .3, .3, .5, 8, '#e8a030').prism(0, 0, .3, .8, .5, .46, 8, '#f4b83c').prism(0, 0, .8, 1.05, .46, .22, 8, '#e8a030'); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; m.box(Math.sin(a) * .1, 1, Math.cos(a) * .1, .16, .6, .1, i % 2 ? '#3f9a54' : '#2f7a44', { taper: .2, lean: Math.sin(a) * .3, leanz: Math.cos(a) * .3 }); } }
  if (id === 'cdmx') { const cs = ['#ff4a8c', '#ffc62e', '#3cd0b4', '#6a7cff', '#ff7a3c']; for (let i = 0; i < 5; i++) m.box(0, .5 + i * .16, 0, 1.3, .16, .5, cs[i]); m.box(.6, 1.1, 0, .4, .7, .4, cs[0]).box(.78, 1.5, 0, .5, .3, .34, cs[2]).box(-.45, 0, 0, .2, .5, .3, cs[3]).box(.45, 0, 0, .2, .5, .3, cs[1]).box(-.7, .9, 0, .14, .5, .14, cs[4]); }
  if (id === 'seoul') for (const [x, z] of [[-.5, 0], [0, .15], [.5, -.05]]) m.prism(x, z, 0, .7, .17, .17, 7, '#3fae6a').prism(x, z, .7, .95, .17, .07, 7, '#3fae6a').prism(x, z, .95, 1.15, .07, .07, 5, '#e8f0e0').box(x, .2, z + .16, .24, .3, .03, '#fff6e0');
  if (id === 'nh') m.box(0, .5, 0, 1, .7, .6, '#6a4a34').box(.5, .9, 0, .5, .5, .5, '#7a5840').box(.82, .84, 0, .4, .34, .36, '#8a684c').box(-.35, 0, 0, .16, .5, .3, '#4a3424').box(.35, 0, 0, .16, .5, .3, '#4a3424').box(.5, 1.4, -.45, .5, .1, .7, '#d8c09a').box(.5, 1.4, .45, .5, .1, .7, '#d8c09a').box(.5, 1.4, 0, .5, .3, .4, '#c22f36', { taper: .3 }).box(.5, 1.7, 0, .14, .14, .14, '#fff');
  return m;
}
function mug() { return new Mesh().prism(0, 0, 0, .42, .2, .22, 8, '#e8e0d0', { topc: '#f3dca0' }).box(.27, .08, 0, .1, .24, .08, '#e8e0d0'); }
function lampMesh() { return new Mesh().box(0, .55, 0, .05, 4, .05, '#2a1c18').prism(0, 0, .1, .6, 1.15, .35, 6, '#d08c20', { cols: ['#e8a830', '#c47c1c'] }).prism(0, 0, -.02, .1, .4, .5, 6, '#fff2b8', { glow: 1, bottom: 1 }); }

function create(canvas, seats) {
  canvas.width = W; canvas.height = H; const gl = canvas.getContext('webgl', { antialias: false, alpha: false }); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
  const U = {}; for (const k of ['M', 'V', 'lamp', 'lampC', 'amb', 'winC', 'fog', 'dim', 'time', 'T']) U[k] = gl.getUniformLocation(pr, k); const at = ['p', 'n', 'c', 'u'].map(k => gl.getAttribLocation(pr, k));
  const up = m => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.d), gl.STATIC_DRAW); return { b, n: m.d.length / 11 }; };
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas().c); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const I = M4.trs(0, 0, 0), mRoom = up(room()), mTable = up(table()), mMug = up(mug()), mLamp = up(lampMesh()), mProp = {}, mWin = {}, people = {}, bulbs = ['#ff5a4a', '#ffd84a', '#5ae88a', '#6ab4ff', '#ff7ad0'].map(c => up(new Mesh().prism(0, 0, -.1, .1, .1, .06, 5, c, { glow: 1, bottom: 1 })));
  CITIES.forEach((c, i) => { mProp[c.id] = up(props(c.id)); const x = (i % 4) * 128, y = 128 + (i >> 2) * 64; mWin[c.id] = up(new Mesh().quad([-3.4, 2.1, -5.92], [3.4, 2.1, -5.92], [3.4, 5.6, -5.92], [-3.4, 5.6, -5.92], '#c8c8c8', [x, y, x + 128, y + 64], 1)); });
  IDS.forEach((id, i) => { const h = headMesh(CAST[id], i); people[id] = { base: up(h.base), faces: h.faces.map(up), body: up(bodyMesh(CAST[id])), arm: up(armMesh(CAST[id])) }; });
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
  const S = { seats: seats || [], city: CITIES[0], dim: 1, dark: 0, party: 0, drunk: 0, shake: 0, cam: { e: [0, 4.3, 8.2], t: [0, .9, -2] }, want: null, t: 0, lampSwing: .06 };
  let VP = I;
  const draw = (m, M) => { gl.bindBuffer(gl.ARRAY_BUFFER, m.b); at.forEach((a, i) => { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, i === 3 ? 2 : 3, gl.FLOAT, false, 44, [0, 12, 24, 36][i]); }); gl.uniformMatrix4fv(U.M, false, M); gl.drawArrays(gl.TRIANGLES, 0, m.n); };
  S.seatX = i => { const n = S.seats.length; return n < 2 ? 0 : (i - (n - 1) / 2) * Math.min(3.1, 12.6 / (n - 1 || 1)); };
  S.project = (x, y, z) => { const q = [0, 1, 3].map(r => VP[r] * x + VP[4 + r] * y + VP[8 + r] * z + VP[12 + r]); return [(q[0] / q[2] * .5 + .5), (.5 - q[1] / q[2] * .5)]; };
  S.render = dt => {
    S.t += dt; const t = S.t, C = S.city; if (S.want) for (const k of ['e', 't']) for (let i = 0; i < 3; i++) S.cam[k][i] = lerp(S.cam[k][i], S.want[k][i], 1 - Math.exp(-dt * 3));
    const sw = Math.sin(t * 1.3) * (S.lampSwing + S.shake * .25), lamp = [sw * 3, 4.4, -.2], fl = Math.sin(t * 23) * Math.sin(t * 7.7) > .93 ? .82 : 1, d = S.drunk, k = S.shake;
    const e = [S.cam.e[0] + Math.sin(t * .4) * .12 + Math.sin(t * .9) * d * .5 + rnd(-k, k) * .14, S.cam.e[1] + Math.sin(t * .6) * .05 + Math.cos(t * 1.1) * d * .25 + rnd(-k, k) * .14, S.cam.e[2]];
    VP = M4.mul(M4.persp(.82, 16 / 9, .3, 60), M4.look(e, S.cam.t, Math.sin(t * .8) * d * .09)); gl.viewport(0, 0, W, H); gl.clearColor(...C.fog, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(U.V, false, VP); gl.uniform3fv(U.lamp, lamp); const on = 1 - S.dark; let lc = C.lamp.map(v => v * fl * (.05 + on * .95) * 2.15), am = C.amb.map(v => v * (.25 + on * .75) * 2.8);
    if (S.party) { const p = [0, 2.1, 4.2].map(q => .5 + .5 * Math.sin(t * 1.6 + q)); lc = lc.map((v, i) => lerp(v, p[i] * 1.6, S.party * .7)); am = am.map((v, i) => lerp(v, p[2 - i] * .45, S.party * .6)); }
    gl.uniform3fv(U.lampC, lc); gl.uniform3fv(U.amb, am); gl.uniform3fv(U.winC, C.win); gl.uniform3fv(U.fog, C.fog); gl.uniform1f(U.dim, S.dim); gl.uniform1f(U.time, Math.floor(t * 12) % 97); gl.uniform1i(U.T, 0);
    draw(mRoom, I); draw(mTable, I); draw(mWin[C.id], I); draw(mLamp, M4.trs(sw * 3, 4.6, -.4, t * .1, 0, sw)); draw(mProp[C.id], M4.trs(-6.7, 0, .1, .45 + Math.sin(t * .5) * .06, 0, 0, 1.15));
    for (let i = 0; i < 34; i++) { const x = -9.4 + i * .57; draw(bulbs[Math.floor(i + t * .7) % 5], M4.trs(x, 6.15 - Math.abs(Math.sin(i * .42)) * .55, -5.4 + Math.sin(i) * .05)); }
    for (let i = 0; i < 9; i++) draw(bulbs[(i + Math.floor(t)) % 5], M4.trs(8.2 + Math.sin(i * 2.1) * (1.35 - i * .12), .1 + i * .5, -4 + Math.cos(i * 2.1) * (1.35 - i * .12) + .1));
    S.seats.forEach((s, i) => {
      const P = people[s.id], x = S.seatX(i), z = -2.55 - Math.abs(x) * .04, dr = s.drunk || 0, q = i * 1.7, bob = Math.sin(t * 2 + q) * .03 + (s.cheer ? Math.abs(Math.sin(t * 9 + q)) * .25 : 0), sway = Math.sin(t * (1 + dr * .3) + q) * (.03 + dr * .13), ry = -x * .07 + Math.sin(t * .7 + q * 2) * .16;
      const big = s.id === 'colin' ? .1 : 0; draw(P.body, M4.trs(x, .62 + bob, z, -x * .06, 0, sway * .5)); draw(P.base, M4.trs(x - sway * .9, 1.02 + bob, z + .06, ry, .06 + dr * .1 * Math.sin(t * .8 + q), sway, 1.12));
      const bl = (t * .9 + q) % 3.4 < .12, m = s.cheer ? 3 : dr > .55 ? 2 : bl ? 1 : s.happy > t ? 3 : 0; draw(P.faces[m], M4.trs(x - sway * .9, 1.02 + bob, z + .06, ry, .06 + dr * .1 * Math.sin(t * .8 + q), sway, 1.12));
      const w = s.busy ? 6 : 2.2, a = Math.sin(t * w + q) * .16, b = Math.cos(t * w * 1.1 + q) * .16; if (s.cheer) { draw(P.arm, M4.trs(x - .72 - big * 3, 1.0, z, 0, -2.2 + a, 0)); draw(P.arm, M4.trs(x + .72 + big * 3, 1.0, z, 0, -2.2 + b, 0)); } else { draw(P.arm, M4.trs(x - .7 - big * 3 + a * .4, .28, z + .72 + b, .42 + a, .12)); draw(P.arm, M4.trs(x + .7 + big * 3 - b * .4, .28, z + .72 + a, -.42 + b, .12)); }
      draw(mMug, M4.trs(x + 1.15, .0, z + 1.65, q, 0, 0, 1.1));
    });
  };
  return S;
}
window.PS1 = { create, CITIES };
})();
