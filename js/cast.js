/* The BBP cast: who they are, and how to draw them (48x48 portraits, 32x32 faces, 26x36 walking sprites).
   To restyle someone, change their colours or hair style here and both games update. */
(function () {
'use strict';
const S1 = ['#f2c6a0', '#d99e78', '#ffe0c0'], S2 = ['#e8b98c', '#c98f62', '#fbd9b0'], S3 = ['#dfa878', '#b97c50', '#f5cb9e'], S4 = ['#f4cfa8', '#d8a67c', '#ffe6c8'];
const CAST = {
  colin:   { name: 'Colin', tag: 'The Ripped One', skin: S1, hair: ['#6b4526', '#452a16', '#a5713f'], style: 'quiff', top: ['#c4622d', '#8d3f1c', '#e98a4e'], leg: '#2f3f5c', boot: '#4a3226', pack: '#2f6b4f', col: '#ffb347', eye: '#3f6e8c',
    perk: 'Too Handsome to Lose', perkText: 'A quarter of all chaos stops to admire his jawline and forgets why it came.' },
  mateo:   { name: 'Mateo', tag: 'Fortified With Vitamin C', skin: S4, hair: ['#7a4a2a', '#50301a', '#a36c40'], style: 'mop', top: ['#4f7a86', '#365662', '#6f9ca6'], leg: '#b9a78c', boot: '#e8e2d2', pack: '#8c3b3b', col: '#7fc8d8', eye: '#4a3626',
    perk: '180 Gummies', perkText: 'Drinks and brownies wear off more than twice as fast.' },
  celeste: { name: 'Celeste', tag: 'The Gremlin', skin: S1, hair: ['#b98a4c', '#87602f', '#e2b975'], style: 'bob', top: ['#7c7f88', '#565962', '#9ea1aa'], trim: '#f6f0e4', leg: '#8fa9c4', boot: '#6b4a35', pack: '#3f7f8c', col: '#ff8fc0', eye: '#5c4326',
    perk: 'Already Winning', perkText: 'Celeste usually wins. Rivals slow down and chaos is lighter. It was never a fair table.' },
  kate:    { name: 'Kate', tag: 'Grandmaster', skin: S4, hair: ['#23202c', '#121019', '#4a465e'], style: 'long', glasses: '#c9a7b8', shades: true, top: ['#d5dce2', '#a3acb8', '#f3f6f8'], leg: '#5c6349', boot: '#3a3030', pack: '#c23b6a', col: '#e8f0ff', eye: '#2a1c18',
    perk: 'Three Moves Ahead', perkText: 'Four hints instead of two: she can see a word hiding in your rack.' },
  will:    { name: 'Will', tag: 'Tenor on Loan', skin: S2, hair: ['#26222c', '#131018', '#4f4a5c'], style: 'swept', glasses: '#8e7a5e', top: ['#6a6d7a', '#484b57', '#90939f'], knit: true, inner: '#17171d', leg: '#3a4152', boot: '#2d2a2a', pack: '#a87a32', col: '#b8bccb', eye: '#2a1c18',
    perk: 'Perfect Pitch', perkText: 'Poems and serenades scatter in half the time. Will knows how it ends.' },
  sarah:   { name: 'Sarah', tag: 'Politely Concerned', skin: S2, hair: ['#5b3a28', '#3a2318', '#87583c'], style: 'pony', top: ['#a4584e', '#773a35', '#c67a6c'], lanyard: '#3b8fd0', leg: '#2b2b35', boot: '#5e5148', pack: '#5b7f3f', col: '#e58c7a', eye: '#3a2418',
    perk: 'Unbothered', perkText: 'Longer quiet gaps between disasters. Sarah is simply not engaging with this.' },
  nat:     { name: 'Nat', tag: 'Dressed for a Hike', skin: S1, hair: ['#7b5230', '#553619', '#a9794a'], style: 'cap', cap: ['#e07a35', '#a9521c', '#f8a565'], top: ['#7ea3cf', '#5678a6', '#a8c5e6'], lanyard: '#2fa37a', leg: '#c6ad82', boot: '#5b4634', pack: '#2f3f5c', col: '#ffa45c', eye: '#4d6b4a',
    perk: 'Moisture Wicking', perkText: 'That hiking shirt sheds everything: spills and snow are half as big.' },
  kamran:  { name: 'Kamran', tag: 'Do Not Ask About Mexico', skin: S3, hair: ['#3a2a22', '#211612', '#66503f'], style: 'curl', top: ['#1f2a36', '#121a24', '#3a4a5c'], zip: true, paint: '#2f6fd0', leg: '#30405c', boot: '#d8d2c6', pack: '#6a3f86', col: '#6f9cff', eye: '#38241a',
    perk: 'Time Machine', perkText: 'Three rewinds instead of one: puts your board back how it was ten seconds ago.' },
  vicky:   { name: 'Vicky', tag: 'Sticky', skin: S1, hair: ['#4a2f2c', '#2d1b1c', '#744a44'], tips: ['#b8627a', '#8d4460', '#dd8ea0'], style: 'wavy', top: ['#6f7d78', '#4d5955', '#93a29c'], inner: '#a8aeb0', hood: true, tongue: true, leg: '#30343f', boot: '#6b4a35', pack: '#d08c2e', col: '#ff7f9c', eye: '#5d6a3c',
    perk: 'Stickyyy', perkText: 'Placed tiles stay glued: quakes, wind and hooves cannot shift your board.' },
  jaeha:   { name: 'Jaeha', tag: 'Wore the Hat', skin: S2, hair: ['#2a2024', '#150f12', '#4c3c42'], style: 'cap', fringe: true, cap: ['#c22f36', '#871c26', '#ea5a58'], top: ['#83868e', '#5f626b', '#a4a7ae'], stripe: '#e0a53a', leg: '#a9abb3', boot: '#f0ece2', pack: '#2b4a8c', col: '#ff5f5f', eye: '#2a1c18',
    perk: 'Editorial Immunity', perkText: 'A third of all chaos gets redirected to a rival, with corrections.' }
};
const IDS = Object.keys(CAST); for (const k of IDS) CAST[k].id = k;

/* ---------- features on a face centred at (cx), eye line at (ey) ---------- */
function features(P, cx, ey, c, mood) {
  const [sk, sd, sl] = c.skin, br = c.hair[1], ink = '#2a1620', id = c.id, L = cx - 5, R = cx + 5, male = id === 'colin';
  if (mood === 'dead') { for (const x of [L, R]) P.line(x - 2, ey - 2, x + 2, ey + 2, ink).line(x + 2, ey - 2, x - 2, ey + 2, ink); }
  else for (const x of [L, R]) {
    const m = x === L ? 1 : -1;
    if (mood === 'blink') P.rect(x - 2, ey + 1, 5, 1, ink);
    else if (mood === 'happy') P.dots([[x - 2, ey + 1], [x - 1, ey], [x, ey - 1], [x + 1, ey], [x + 2, ey + 1]], ink);
    else if (mood === 'drunk') { P.rect(x - 2, ey, 5, 3, '#f7d8cf').rect(x - 2, ey - 1, 5, 2, sd).rect(x - (x === L ? 0 : 1), ey + 1, 2, 2, c.eye).rect(x - 2, ey + 1, 5, 1, ink).dot(x + (x === L ? 0 : -1), ey + 2, ink); }
    else { P.rect(x - 2, ey - 1, 5, 3, '#fff8ee').rect(x - 1, ey - 1, 3, 3, c.eye).rect(x, ey, 1, 2, ink).dot(x - 1, ey - 1, '#fff'); P.rect(x - 2, ey - 2, 5, 1, ink); if (!male && ['celeste', 'kate', 'sarah', 'vicky'].includes(id)) P.dot(x - 3 * m, ey - 2, ink).dot(x - 3 * m, ey - 1, ink); }
    const by = ey - (mood === 'shock' ? 6 : mood === 'drunk' ? 4 : 5), th = ['kamran', 'colin', 'vicky'].includes(id) ? 2 : 1;
    if (mood === 'angry') P.line(x - 3 * m, by - 1, x + 2 * m, by + 2, br, 1).line(x - 3 * m, by, x + 2 * m, by + 3, br, 1); else { P.rect(x - 2, by, 5, th, br); P.dot(x - 3 * m, by + 1, br); }
  }
  P.rect(cx, ey + 3, 1, 4, sd).rect(cx - 1, ey + 6, 3, 1, sd).dot(cx - 1, ey + 5, sl);
  const my = ey + 10;
  if (mood === 'dead') P.rect(cx - 2, my, 5, 1, ink).rect(cx + 1, my + 1, 2, 2, '#e06a7c');
  else if (mood === 'shock') P.ell(cx + .5, my + .5, 2.6, 3, '#5a1a2a').rect(cx - 1, my + 1, 3, 1, '#e06a7c');
  else if (mood === 'angry') P.rect(cx - 4, my - 1, 9, 4, ink).rect(cx - 3, my, 7, 1, '#fff').rect(cx - 3, my + 2, 7, 1, '#e8dcd2');
  else if (mood === 'sad') P.rect(cx - 2, my, 5, 1, ink).dot(cx - 3, my + 1, ink).dot(cx + 3, my + 1, ink);
  else if (mood === 'drunk') P.path([[cx - 4, my], [cx - 2, my + 1], [cx, my], [cx + 2, my + 1], [cx + 4, my]], ink).rect(cx + 1, my + 1, 2, 2, '#e06a7c');
  else if (c.tongue) P.rect(cx - 4, my - 1, 9, 1, ink).rect(cx - 3, my, 7, 2, '#7a2436').rect(cx - 2, my, 4, 3, '#ee8494').rect(cx, my, 1, 2, '#c95a70');
  else if (id === 'colin') P.rect(cx - 3, my, 7, 1, ink).dot(cx + 4, my - 1, ink).rect(cx - 1, my + 2, 3, 1, sd);
  else if (id === 'celeste') P.rect(cx - 3, my, 6, 1, '#a63f50').dot(cx + 3, my - 1, '#a63f50').dot(cx - 4, my - 1, '#a63f50').dots([[cx - 5, my - 1], [cx + 4, my], [cx + 5, my - 2]], '#5a2e1a');
  else if (['will', 'nat', 'kamran', 'mateo', 'jaeha'].includes(id)) P.rect(cx - 4, my - 1, 9, 1, ink).rect(cx - 3, my, 7, 2, '#fffaf0').rect(cx - 2, my + 2, 5, 1, ink).dot(cx - 5, my - 2, sd).dot(cx + 5, my - 2, sd);
  else P.rect(cx - 3, my, 7, 1, '#a04a50').dot(cx - 4, my - 1, '#a04a50').dot(cx + 4, my - 1, '#a04a50');
  const blush = mood === 'drunk' ? '#ea6a62' : mix(sk, '#ee7a6a', .35); if (mood !== 'dead') { P.rect(cx - 9, ey + 5, 3, 2, blush).rect(cx + 7, ey + 5, 3, 2, blush); if (mood === 'drunk') P.rect(cx - 1, ey + 5, 3, 2, blush); }
  if (c.paint) P.rect(cx - 8, ey + 3, 2, 5, c.paint).dot(cx - 7, ey + 2, c.paint).dot(cx - 9, ey + 4, c.paint);
  if (c.glasses) { const g = c.glasses; for (const x of [L, R]) { P.rect(x - 3, ey - 3, 7, 1, g).rect(x - 3, ey + 3, 7, 1, g).rect(x - 4, ey - 2, 1, 5, g).rect(x + 4, ey - 2, 1, 5, g).dot(x + 2, ey - 2, '#ffffff'); } P.rect(cx - 1, ey - 1, 2, 1, g); }
}

/* ---------- 48x48 bust ---------- */
const memo = new Map(); const once = (k, f) => memo.get(k) || (memo.set(k, f()), memo.get(k));
function portrait(id, mood = 'ok', o = {}) {
  return once(`p${id}${mood}${o.bare ? 'b' : ''}${o.bow ? 'w' : ''}${o.night ? 'n' : ''}`, () => {
    const c = CAST[id], P = new Px(48, 48), cx = 24, [sk, sd, sl] = mood === 'dead' ? c.skin.map(s => mix(s, '#8fb0c8', .5)) : c.skin, [h, hd, hl] = c.hair, [t, td, tl] = c.top, wide = id === 'colin', st = c.style;
    // hair behind the head
    if (st === 'bob') P.poly([[12, 14], [18, 5], [30, 5], [37, 13], [38, 30], [36, 40], [30, 41], [18, 41], [11, 40], [10, 28]], hd);
    if (st === 'long') P.poly([[12, 13], [18, 5], [30, 5], [36, 13], [38, 30], [38, 48], [10, 48], [10, 30]], hd);
    if (st === 'wavy') { P.poly([[11, 14], [18, 4], [30, 4], [37, 13], [39, 26], [42, 36], [40, 47], [8, 47], [6, 36], [9, 26]], hd); P.poly([[8, 31], [40, 31], [42, 37], [40, 47], [8, 47], [6, 37]], c.tips[1]); }
    if (st === 'pony') { P.poly([[32, 10], [40, 12], [43, 22], [41, 34], [37, 38], [37, 24]], hd).line(39, 15, 40, 30, hl); }
    // neck + torso
    P.rect(20, 32, 9, 9, sd);
    const sh = wide ? [[0, 48], [1, 42], [7, 38], [18, 36], [31, 36], [42, 38], [47, 42], [48, 48]] : [[5, 48], [7, 42], [12, 39], [19, 37], [30, 37], [36, 39], [41, 42], [43, 48]];
    if (o.bare) { P.poly(sh, sk).poly([[34, 37], [42, 38], [47, 42], [48, 48], [38, 48]], sd).line(12, 40, 21, 38, sl).line(24, 41, 24, 47, sd).path([[10, 47], [16, 46], [23, 45]], sd).path([[26, 45], [32, 46], [38, 47]], sd).line(18, 37, 22, 40, sd).line(30, 37, 26, 40, sd); }
    else {
      P.poly(sh, t).poly([[33, 38], sh[5], sh[6], sh[7], [36, 48]], td).line(sh[2][0] + 2, sh[2][1] + 1, 17, 38, tl);
      if (id === 'sarah') { P.poly([[5, 48], [7, 42], [12, 39], [16, 38], [15, 48]], sk).poly([[33, 38], [36, 39], [41, 42], [43, 48], [35, 48]], sd); }
      if (c.trim) P.poly([[17, 37], [31, 37], [29, 42], [24, 45], [19, 42]], sk).path([[16, 37], [18, 41], [23, 45], [25, 45], [30, 41], [32, 37]], c.trim, 2).dots([[24, 41], [24, 42]], '#e8c25a');
      else if (c.zip) P.poly([[18, 36], [30, 36], [28, 42], [24, 45], [20, 42]], '#0e141c').poly([[15, 38], [19, 34], [21, 38], [23, 45]], tl).poly([[33, 38], [30, 34], [28, 38], [25, 45]], td).line(24, 45, 24, 47, '#c8ccd4').rect(32, 43, 5, 1, '#e9eef5').line(34, 44, 34, 46, '#e9eef5').dot(32, 42, '#e9eef5').dot(36, 42, '#e9eef5');
      else if (c.hood) P.poly([[18, 37], [30, 37], [29, 48], [19, 48]], c.inner).poly([[18, 37], [30, 37], [27, 42], [21, 42]], sk).line(17, 37, 18, 47, tl).line(31, 37, 30, 47, td).path([[20, 38], [24, 43], [28, 38]], '#1d1820').rect(24, 43, 1, 2, '#ef6a4a');
      else if (c.knit) { P.poly([[17, 36], [31, 36], [28, 41], [20, 41]], c.inner); for (let y = 40; y < 48; y += 2) for (let x = 6; x < 43; x += 3) if (P.g.getImageData(x, y, 1, 1).data[3]) P.dot(x + (y % 4 ? 1 : 0), y, tl); }
      else { P.poly([[19, 36], [30, 36], [27, 41], [22, 41]], id === 'mateo' ? '#e8dccb' : sk); if (id === 'mateo') P.path([[15, 39], [20, 43], [28, 43], [33, 39]], td, 2).line(21, 43, 21, 47, '#e8e2d2').line(27, 43, 27, 47, '#e8e2d2'); if (c.stripe) P.path([[14, 47], [19, 45], [29, 45], [34, 47]], c.stripe, 2); if (wide) P.path([[12, 47], [18, 46], [23, 45], [25, 45], [30, 46], [36, 47]], td).line(24, 42, 24, 47, td); }
      if (c.lanyard) P.line(18, 37, 23, 46, c.lanyard).line(30, 37, 25, 46, c.lanyard).rect(23, 45, 3, 3, '#1d2430');
    }
    if (o.bow) P.poly([[17, 38], [23, 41], [23, 42], [17, 45]], '#1d2a5c').poly([[32, 38], [26, 41], [26, 42], [32, 45]], '#141d42').rect(23, 40, 3, 3, '#3a4d9c');
    // head
    const face = wide ? [[14, 15], [17, 10], [31, 10], [34, 15], [34, 27], [32, 32], [28, 36], [20, 36], [16, 32], [14, 27]] : ['mateo', 'jaeha'].includes(id) ? [[14, 15], [17, 10], [31, 10], [34, 15], [34, 26], [32, 32], [27, 35], [21, 35], [16, 32], [14, 26]] : [[14, 15], [17, 10], [31, 10], [34, 15], [34, 25], [31, 31], [26, 35], [22, 35], [17, 31], [14, 25]];
    P.rect(12, 20, 3, 6, sk).rect(33, 20, 3, 6, sd).dot(13, 22, sd);
    P.poly(face, sk).poly([[31, 12], [34, 15], [34, 26], [31, 32], [27, 35], [30, 28]], sd).line(16, 16, 16, 23, sl); P.rect(20, 35, 8, 1, sd);
    if (wide) P.dots([[17, 31], [18, 32], [30, 32], [31, 31], [19, 34], [29, 34]], mix(sd, '#5a3a2a', .4));
    if (o.bare || wide) P.dots([[16, 29], [17, 30]], sd);
    features(P, cx, 21, c, mood);
    // hair in front
    if (st === 'quiff') { P.poly([[13, 21], [12, 13], [14, 7], [20, 3], [29, 1], [36, 4], [37, 10], [35, 21], [33, 20], [33, 14], [29, 11], [24, 13], [18, 11], [15, 15], [15, 21]], h).poly([[30, 3], [36, 4], [37, 10], [35, 20], [33, 14], [31, 11]], hd).path([[15, 10], [19, 6], [26, 4], [32, 4]], hl).path([[17, 11], [21, 7], [28, 6]], hl).path([[22, 11], [27, 8], [33, 7]], hd).dots([[27, 0], [31, 1], [22, 2]], h); }
    if (st === 'mop') { P.poly([[12, 23], [10, 14], [14, 5], [22, 1], [31, 2], [37, 8], [38, 16], [36, 24], [34, 18], [31, 16], [29, 18], [25, 15], [23, 18], [19, 15], [17, 18], [14, 17]], h).poly([[31, 3], [37, 8], [38, 16], [36, 24], [34, 17], [33, 9]], hd).path([[14, 13], [17, 7], [23, 4]], hl).path([[20, 14], [24, 8], [29, 6]], hl).path([[17, 16], [20, 10]], hd).path([[26, 15], [30, 9]], hd); }
    if (st === 'swept') { P.poly([[12, 22], [10, 13], [11, 6], [17, 2], [27, 0], [35, 4], [38, 11], [36, 22], [34, 16], [30, 11], [24, 9], [18, 12], [15, 15], [14, 21]], h).path([[13, 9], [18, 5], [26, 3], [32, 6]], hl).path([[16, 11], [21, 7], [28, 6]], hl).path([[9, 7], [12, 4], [16, 3]], h).path([[8, 10], [11, 8]], h); }
    if (st === 'curl') { for (const [x, y, r] of [[14, 13, 4], [16, 8, 4], [21, 5, 4], [27, 4, 4], [32, 7, 4], [35, 12, 4], [24, 8, 5], [19, 10, 3], [29, 9, 4]]) P.ell(x, y, r, r, h); P.rect(12, 14, 2, 7, hd).rect(34, 14, 2, 7, hd); for (const [x, y] of [[15, 7], [20, 4], [26, 3], [31, 6], [24, 7], [18, 9], [29, 9]]) P.dots([[x, y], [x + 1, y - 1], [x + 2, y - 1]], hl).dots([[x + 2, y + 1], [x + 1, y + 2]], hd); }
    if (st === 'bob') { P.poly([[13, 30], [11, 14], [17, 5], [24, 3], [31, 5], [37, 13], [37, 31], [34, 34], [34, 18], [30, 12], [22, 8], [18, 13], [15, 20], [14, 34], [11, 36]], h).path([[16, 10], [21, 6], [28, 6], [33, 11], [35, 20], [35, 31]], hl).path([[14, 14], [13, 24], [13, 33]], hl).path([[22, 5], [21, 8]], hd); }
    if (st === 'long') { P.poly([[13, 47], [10, 30], [12, 13], [18, 5], [24, 3], [31, 5], [36, 12], [38, 30], [36, 47], [34, 46], [34, 17], [29, 11], [23, 8], [18, 13], [15, 19], [15, 46]], h).path([[13, 18], [12, 30], [13, 42]], hl).path([[35, 16], [36, 30], [35, 42]], hl).path([[17, 9], [22, 6]], hl); }
    if (st === 'wavy') { P.poly([[13, 24], [11, 14], [17, 5], [24, 3], [31, 5], [37, 13], [36, 25], [34, 24], [34, 17], [29, 10], [23, 7], [18, 12], [15, 18], [15, 24]], h).path([[14, 14], [18, 8], [22, 5]], hl).path([[33, 9], [35, 16]], hl); for (const [x, y] of [[12, 27], [9, 34], [12, 41], [36, 27], [39, 34], [36, 41]]) P.ell(x, y, 3.4, 4.4, y < 30 ? h : c.tips[0]).path([[x - 2, y - 1], [x, y - 3], [x + 1, y - 2]], y < 30 ? hl : c.tips[2]); }
    if (st === 'pony') { P.poly([[13, 22], [12, 12], [17, 5], [25, 3], [32, 5], [36, 12], [35, 22], [33, 16], [30, 11], [24, 9], [19, 11], [16, 15], [14, 22]], h).path([[15, 12], [19, 7], [26, 6]], hl).path([[14, 17], [14, 26]], h).path([[34, 17], [34, 24]], hd); }
    if (st === 'cap') { const [k, kd, kl] = c.cap; P.rect(12, 14, 3, 8, h).rect(33, 14, 3, 8, hd); if (c.fringe) P.poly([[15, 13], [33, 13], [33, 18], [29, 16], [26, 19], [22, 16], [18, 19], [15, 17]], h); P.poly([[11, 14], [12, 8], [17, 3], [24, 1], [31, 3], [36, 8], [37, 14]], k).poly([[31, 3], [36, 8], [37, 14], [31, 14], [31, 8]], kd).path([[15, 9], [18, 5], [23, 3]], kl).poly([[8, 15], [12, 12], [35, 12], [40, 15], [37, 17], [11, 17]], kd).rect(12, 13, 23, 1, kl).rect(19, 6, 10, 5, id === 'nat' ? '#fff1d6' : '#fff').rect(20, 7, 8, 1, kd).rect(20, 9, 6, 1, kd).dot(24, 0, kl); }
    if (c.shades) P.poly([[15, 6], [23, 6], [22, 10], [16, 10]], '#17141f').poly([[25, 6], [33, 6], [32, 10], [26, 10]], '#17141f').rect(23, 6, 2, 1, '#17141f').line(17, 7, 19, 9, '#5a5670').line(27, 7, 29, 9, '#5a5670');
    if (o.night) P.poly([[12, 13], [17, 4], [28, 1], [40, 4], [45, 13], [42, 16], [36, 9], [36, 14]], '#f1ead8').poly([[12, 13], [36, 13], [36, 16], [12, 16]], '#d8cbb0').ell(43, 17, 2.5, 2.5, '#fffaf0');
    return P.outline('#1c0f1a');
  });
}
/* 32x32 front-of-head texture for the low-poly table */
function faceTex(id, mood) { return once('f' + id + mood, () => { const c = CAST[id], P = new Px(32, 32); P.rect(0, 0, 32, 32, c.skin[0]).rect(0, 0, 32, 5, c.skin[1]).rect(27, 0, 5, 32, mix(c.skin[0], c.skin[1], .5)).rect(0, 29, 32, 3, c.skin[1]); features(P, 16, 14, c, mood); return P; }); }

/* ---------- 26x36 walking sprite, facing right ---------- */
function sprite(id, anim = 'idle', f = 0, o = {}) {
  f |= 0; return once(`s${id}${anim}${f}${o.bare ? 'b' : ''}${o.pack === false ? 'x' : ''}${o.bow ? 'w' : ''}${o.night ? 'n' : ''}`, () => {
    const c = CAST[id], P = new Px(26, 36), dead = anim === 'dead', [sk, sd] = dead ? c.skin.map(s => mix(s, '#8fb0c8', .5)) : c.skin, [h, hd, hl] = c.hair, [t, td, tl] = c.top, st = c.style, big = id === 'colin' ? 1 : 0, bob = anim === 'walk' && f % 2 ? 1 : 0, y = bob, bt = c.boot, lg = c.leg, ld = dark(lg, .3);
    const step = anim === 'walk' ? [[-3, 0, 3, 0], [-1, 0, 1, -1], [3, 0, -3, 0], [1, -1, -1, 0]][f % 4] : [-2, 0, 2, 0];
    if (o.pack !== false && !dead) P.rect(3, 14 + y, 6, 11, c.pack).rect(3, 14 + y, 2, 11, dark(c.pack)).rect(3, 12 + y, 6, 2, light(c.pack)).rect(4, 19 + y, 4, 1, dark(c.pack));
    const shorts = ['colin', 'nat'].includes(id);
    for (const [dx, dy, col] of [[step[2], step[3], ld], [step[0], step[1], lg]]) { const x = 12 + dx; P.poly([[11, 24 + y], [15, 24 + y], [x + 2.5, 32 + dy], [x - .5, 32 + dy]], col); if (shorts) P.rect(x, 29 + dy, 2, 3, sk); P.rect(x - 1, 32 + dy, 5, 2, bt); }
    // torso
    if (o.bare) P.rect(8 - big, 14 + y, 9 + big * 2, 10, sk).rect(8, 14 + y, 2, 10, sd).rect(13, 17 + y, 4, 1, sd).rect(14, 19 + y, 1, 5, sd).rect(12, 20 + y, 5, 1, sd).rect(12, 22 + y, 5, 1, sd);
    else { P.rect(8 - big, 14 + y, 9 + big * 2, 11, t).rect(8 - big, 14 + y, 2, 11, td).rect(14, 15 + y, 2, 1, tl); if (c.trim) P.rect(13, 14 + y, 4, 1, c.trim); if (c.zip) P.rect(15, 14 + y, 1, 4, '#c8ccd4'); if (c.knit) P.dots([[11, 17], [14, 19], [12, 21], [15, 22], [10, 20]], tl); if (c.lanyard) P.path([[13, 14 + y], [15, 18 + y]], c.lanyard).rect(15, 18 + y, 1, 2, '#1d2430'); if (c.stripe) P.rect(12, 18 + y, 5, 1, c.stripe); }
    if (o.bow) P.rect(13, 14 + y, 5, 2, '#2a3a8c').dot(15, 14 + y, '#8ea0ff');
    // arm
    const slv = ['colin', 'sarah', 'kate', 'jaeha'].includes(id) || o.bare, up = anim === 'cheer' ? 1 : 0, ax = anim === 'walk' ? [2, 0, -2, 0][f % 4] : 0;
    const ac = o.bare ? sk : t, tw = 3 + big;
    if (up) P.line(12, 15, 17, 8, slv ? sk : ac, tw - 1).rect(17, 6, 3, 3, sk); else P.poly([[10, 15 + y], [10 + tw, 15 + y], [10 + tw + ax, 23 + y], [10 + ax, 23 + y]], slv ? sk : ac).rect(10, 15 + y, tw, slv && !o.bare ? 3 : 0, td).rect(10 + ax, 22 + y, tw, 2, sk).line(10, 16 + y, 10 + ax, 22 + y, slv ? sd : td);
    // head
    if (['bob', 'long', 'wavy'].includes(st)) { const len = { bob: 11, long: 16, wavy: 15 }[st]; P.rect(6, 4 + y, 8, len, hd); if (c.tips) P.rect(5, 12 + y, 8, 7, c.tips[1]).rect(6, 13 + y, 2, 5, c.tips[2]); else P.rect(7, 6 + y, 1, len - 3, hl); }
    if (st === 'pony') P.rect(5, 5 + y, 3, 9, hd).rect(5, 6 + y, 1, 6, hl);
    P.rect(11, 12 + y, 4, 3, sd).poly([[8, 4 + y], [18, 4 + y], [19, 8 + y], [18, 12 + y], [16, 13 + y], [10, 13 + y], [8, 10 + y]], sk).rect(8, 5 + y, 2, 7, sd).rect(19, 8 + y, 1, 2, sk);
    if (dead) P.dots([[13, 7], [15, 9], [15, 7], [13, 9], [14, 8], [17, 7], [18, 8]], '#2a1620').rect(15, 11, 2, 2, '#e06a7c');
    else { P.rect(14, 7 + y, 1, 2, '#22121c').rect(17, 7 + y, 1, 2, '#22121c').rect(13, 5 + y, 2, 1, hd).rect(16, 5 + y, 2, 1, hd).rect(15, 11 + y, 3, 1, c.tongue ? '#ee7f90' : '#8a3c40'); if (c.glasses) P.rect(12, 6 + y, 4, 1, c.glasses).rect(12, 9 + y, 3, 1, c.glasses).rect(16, 6 + y, 3, 1, c.glasses).rect(16, 9 + y, 3, 1, c.glasses).dot(12, 7 + y, c.glasses); if (c.paint) P.rect(12, 9 + y, 1, 2, c.paint); }
    if (st === 'cap') { const [k, kd, kl] = c.cap; P.rect(7, 5 + y, 3, 5, h).poly([[7, 5 + y], [8, 1 + y], [11, y - .5], [16, 0 + y], [19, 5 + y]], k).rect(10, 1 + y, 4, 1, kl).rect(16, 4 + y, 6, 1, kd).rect(7, 4 + y, 9, 1, kd); if (c.fringe) P.rect(13, 5 + y, 5, 1, h); }
    else if (st === 'quiff') P.poly([[7, 9 + y], [7, 3 + y], [10, 0 + y], [17, -1 + y], [20, 2 + y], [19, 5 + y], [14, 4 + y], [11, 5 + y], [10, 9 + y]], h).path([[9, 2 + y], [12, 1 + y], [17, 1 + y]], hl);
    else if (st === 'mop') P.poly([[6, 10 + y], [6, 3 + y], [10, 0 + y], [17, 0 + y], [20, 4 + y], [19, 7 + y], [17, 6 + y], [15, 7 + y], [12, 6 + y], [10, 10 + y]], h).path([[8, 3 + y], [12, 1 + y], [16, 2 + y]], hl);
    else if (st === 'swept') P.poly([[7, 9 + y], [6, 3 + y], [9, 0 + y], [17, -1 + y], [20, 3 + y], [19, 6 + y], [14, 3 + y], [11, 5 + y], [10, 9 + y]], h).path([[8, 2 + y], [13, 0 + y], [17, 1 + y]], hl).dot(5, 2 + y, h);
    else if (st === 'curl') { for (const [a, b] of [[8, 5], [9, 2], [12, 1], [15, 1], [18, 3]]) P.ell(a + .5, b + y + .5, 2.4, 2.2, h); P.rect(7, 5 + y, 3, 5, hd).dots([[9, 1 + y], [13, 0 + y], [16, 1 + y]], hl); }
    else P.poly([[7, 13 + y], [7, 3 + y], [10, 0 + y], [16, 0 + y], [19, 3 + y], [19, 6 + y], [15, 4 + y], [12, 5 + y], [11, 9 + y], [10, 13 + y]], h).path([[9, 3 + y], [12, 1 + y], [16, 2 + y]], hl);
    if (c.shades) P.rect(12, 2 + y, 7, 2, '#17141f').dot(14, 2 + y, '#5a5670');
    if (o.night) P.poly([[7, 5 + y], [8, 0 + y], [16, 0 + y], [19, 5 + y]], '#f1ead8').rect(3, 1 + y, 5, 3, '#f1ead8').rect(2, 3 + y, 2, 2, '#fff');
    return P.outline('#1c0f1a');
  });
}

/* ---------- big anime Colin, 150x180: the reason we are all here ---------- */
function heroColin(mouth = 0, bare = true) {
  return once('hero' + mouth + bare, () => {
    const c = CAST.colin, P = new Px(170, 180), [sk, sd, sl] = c.skin, sx = mix(sd, '#8a4038', .35), [h, hd, hl] = c.hair, X = 85, m = l => l.map(([x, y]) => [2 * X - x, y]), both = (l, col, col2) => { P.poly(l, col); P.poly(m(l), col2 || col); };
    // arms
    both([[36, 78], [22, 82], [10, 98], [4, 122], [6, 146], [16, 166], [30, 170], [34, 152], [30, 132], [38, 112], [46, 96]], sk, sd);
    P.poly([[10, 98], [6, 114], [9, 128], [20, 130], [30, 118], [32, 104], [24, 96]], light(sk, .15)).path([[9, 128], [18, 133], [30, 126]], sx, 2).path([[31, 100], [31, 114], [27, 124]], sx).path([[12, 140], [18, 156], [26, 166]], sd, 2).path([[14, 102], [10, 112], [11, 122]], sl, 2);
    P.path(m([[9, 128], [18, 133], [30, 126]]), sx, 2).path(m([[31, 100], [31, 114], [27, 124]]), sx).path(m([[14, 104], [11, 112]]), sk, 2);
    // fists
    for (const [fx, k, kd] of [[22, sk, sd], [148, sd, sx]]) { P.ell(fx, 169, 11, 9, k).rect(fx - 9, 166, 18, 8, k); for (let i = 0; i < 4; i++) P.line(fx - 8 + i * 5, 168, fx - 8 + i * 5, 176, kd); P.line(fx - 8, 165, fx + 6, 164, light(k, .2)); }
    // torso V
    P.poly([[34, 80], [58, 70], [112, 70], [136, 80], [134, 104], [126, 130], [116, 156], [116, 180], [54, 180], [54, 156], [44, 130], [36, 104]], sk).poly([[112, 70], [136, 80], [134, 104], [126, 130], [116, 156], [116, 180], [102, 180], [108, 140], [118, 106]], sd);
    // traps + collarbones
    both([[58, 72], [70, 58], [76, 58], [76, 74]], sk, sd); P.path([[50, 80], [66, 78], [80, 82]], sx, 2).path(m([[50, 80], [66, 78], [80, 82]]), sx, 2).path([[50, 78], [66, 76], [79, 80]], sl);
    // delts
    P.ell(35, 88, 12, 13, sk).ell(135, 88, 12, 13, sd).path([[28, 80], [25, 88], [27, 96]], sl, 2).path([[45, 84], [47, 94], [42, 102]], sx).path(m([[45, 84], [47, 94], [42, 102]]), sx);
    // pecs
    P.path([[48, 100], [54, 110], [68, 114], [82, 109], [84, 100]], sx, 2).path(m([[48, 100], [54, 110], [68, 114], [82, 109], [84, 100]]), sx, 2).line(85, 84, 85, 176, sx, 1).path([[54, 90], [64, 86], [76, 88]], sl, 2).path([[95, 88], [106, 87], [114, 90]], light(sk, .1), 2).rect(61, 106, 3, 2, sx).rect(107, 106, 3, 2, sx);
    // abs: 4 rows
    for (let r = 0; r < 4; r++) { const y = 120 + r * 14, w = 17 - r; P.rect(X - w - 1, y - 1, w, 14, mix(sk, sx, .55)).rect(X + 2, y - 1, w, 14, mix(sd, sx, .6)).rect(X - w, y, w - 2, 11, light(sk, .16)).rect(X - w, y + 7, w - 2, 4, mix(sk, sd, .4)).rect(X + 3, y, w - 2, 11, sk).rect(X + 3, y + 7, w - 2, 4, mix(sk, sd, .6)).path([[X - w, y + 11], [X - 9, y + 13], [X - 2, y + 11]], sx).path([[X + 3, y + 11], [X + 9, y + 13], [X + w, y + 11]], sx).line(X - w + 1, y + 1, X - 5, y + 1, sl); }
    for (let i = 0; i < 4; i++) { P.line(48 + i * 2, 118 + i * 10, 60, 124 + i * 9, sx).line(122 - i * 2, 118 + i * 10, 110, 124 + i * 9, sx); } // serratus / obliques
    if (!bare) { P.g.globalCompositeOperation = 'source-atop'; P.poly([[24, 74], [146, 74], [146, 106], [128, 106], [126, 180], [44, 180], [42, 106], [24, 106]], c.top[0]).poly([[112, 74], [146, 74], [146, 106], [128, 106], [126, 180], [104, 180]], c.top[1]).path([[50, 104], [66, 112], [83, 106], [87, 106], [104, 112], [120, 104]], c.top[1], 2).line(85, 108, 85, 178, c.top[1]); for (let i = 0; i < 3; i++) P.path([[68, 128 + i * 16], [85, 131 + i * 16], [102, 128 + i * 16]], c.top[1]); P.g.globalCompositeOperation = 'source-over'; P.poly([[70, 68], [100, 68], [90, 82], [80, 82]], sk); }
    // neck + head
    P.poly([[72, 48], [98, 48], [100, 74], [85, 80], [70, 74]], sd).path([[76, 58], [82, 76]], sx).path([[94, 58], [88, 76]], sx);
    P.rect(60, 30, 4, 10, sk).rect(106, 30, 4, 10, sd);
    P.poly([[63, 18], [107, 18], [107, 42], [102, 54], [92, 63], [78, 63], [68, 54], [63, 42]], sk).poly([[100, 18], [107, 18], [107, 42], [102, 54], [92, 63], [87, 63], [97, 52], [101, 40]], sd).path([[66, 24], [66, 42], [70, 52]], sl);
    P.path([[69, 50], [73, 55], [78, 58]], sd, 2).path([[101, 50], [97, 55]], sx, 2);
    for (const s of [-1, 1]) { const e = X + s * 11; P.poly([[e - 7, 33], [e + 7, 33], [e + 5, 40], [e - 5, 40]], '#fff8ee').rect(e - 3, 33, 6, 7, c.eye).rect(e - 1, 34, 3, 5, '#16202c').rect(e - 3, 33, 2, 2, '#fff').rect(e + 1, 37, 2, 1, '#bfe6ff').path([[e - 8, 33], [e - 5, 32], [e + 5, 32], [e + 8, 33]], '#20101a', 1).path(s < 0 ? [[e - 8, 25], [e + 1, 26], [e + 7, 30]] : [[e + 8, 25], [e - 1, 26], [e - 7, 30]], hd, 3); }
    P.path([[86, 38], [88, 45], [84, 47]], sx).rect(82, 47, 5, 1, sx);
    if (mouth === 0) P.path([[78, 54], [86, 54], [93, 52]], '#5a1a2a', 1).rect(81, 57, 8, 1, sd); else if (mouth === 1) P.poly([[77, 51], [94, 51], [91, 59], [80, 59]], '#4a0f1e').rect(78, 51, 15, 2, '#fff').rect(82, 57, 7, 2, '#d85a6c'); else P.poly([[76, 50], [95, 50], [93, 62], [78, 62]], '#4a0f1e').rect(77, 50, 17, 3, '#fff').rect(80, 59, 11, 3, '#d85a6c').rect(79, 57, 13, 1, '#7a2436');
    // glorious wind-blown hair
    P.poly([[60, 34], [57, 20], [60, 8], [54, 6], [66, 1], [78, 3], [82, -4], [94, 0], [104, -3], [103, 4], [116, 5], [110, 11], [118, 18], [110, 20], [109, 34], [106, 30], [105, 21], [98, 16], [92, 23], [87, 14], [78, 22], [76, 14], [66, 22], [64, 32]], h).poly([[98, 4], [116, 5], [110, 11], [118, 18], [110, 20], [109, 34], [106, 30], [105, 21], [98, 14]], hd).path([[62, 12], [70, 6], [80, 6]], hl, 2).path([[70, 16], [78, 9], [90, 5]], hl, 2).path([[88, 12], [96, 7], [104, 6]], hl);
    P.poly([[54, 172], [116, 172], [117, 180], [53, 180]], c.leg).rect(80, 172, 10, 5, '#d8b25a');
    return P.outline('#180a14');
  });
}
Object.assign(window, { CAST, IDS, portrait, faceTex, sprite, heroColin });
})();
