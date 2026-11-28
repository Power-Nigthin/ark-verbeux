// PixelArk v2 – survie et apprivoisement de dinos en pixel art (canvas, aucune dépendance)
const $ = id => document.getElementById(id);
const cv = $('c'), g = cv.getContext('2d');
g.imageSmoothingEnabled = false;
if (document.fonts) document.fonts.load('8px "Press Start 2P"');
const W = 480, H = 270, T = 16, N = 120, WS = N * T;

// ---------- Outils ----------
let seed = 7;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const hash = (x, y) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 16), 2246822519); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
const noise = (x, y) => Math.sin(x * .11) + Math.cos(y * .13) + Math.sin((x + y) * .07);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
const R = (k, col, x, y, w, h) => { k.fillStyle = col; k.fillRect(x, y, w, h); };
const sh = (h, a) => '#' + [1, 3, 5].map(i => clamp(parseInt(h.substr(i, 2), 16) + a, 0, 255).toString(16).padStart(2, '0')).join('');

// Contour sombre de 1 px autour d'un sprite : donne le rendu "pixel art" propre
function outline(c, oc = '#1a1210') {
  const w = c.width + 2, h = c.height + 2, o = mk(w, h, k => k.drawImage(c, 1, 1)), k = o.getContext('2d');
  const s = k.getImageData(0, 0, w, h).data, a = (x, y) => x >= 0 && y >= 0 && x < w && y < h && s[(y * w + x) * 4 + 3] > 0, pts = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) pts.push(x, y);
  k.fillStyle = oc; for (let i = 0; i < pts.length; i += 2) k.fillRect(pts[i], pts[i + 1], 1, 1);
  return o;
}

// ---------- Création de personnage (inspirée d'ARK : sexe, corpulence, couleurs, coiffure) ----------
const SKIN = ['#f2cfa8', '#e8b98a', '#c98f5f', '#a56a3f', '#7a4a2a', '#4a2c1a'];
const HAIR = ['#1a1410', '#4a2c12', '#8a5a2b', '#d2a94a', '#cfcfcf', '#b5361f', '#2b6cb0', '#7a3fb0'];
const EYE = ['#3b2a1a', '#2b6cb0', '#3f9a3a', '#7a8a99', '#c9a227'];
const BUILD = [
  { hp: 90, sp: 1.1, dm: .9, n: 'Mince : +10% vitesse, moins de vie' },
  { hp: 100, sp: 1, dm: 1, n: 'Normale : équilibrée' },
  { hp: 120, sp: .92, dm: 1.2, n: 'Costaud : +vie, +dégâts, plus lent' },
];
let C = { name: 'Survivant', sex: 0, build: 1, hair: 1, beard: 0, skin: 1, hairc: 1, eyec: 0 };
const IDS = ['sex', 'build', 'hair', 'beard', 'skin', 'hairc', 'eyec'];

function charSprite(C, dir, fr) {
  const sk = SKIN[C.skin], hc = HAIR[C.hairc], ec = EYE[C.eyec], w = [6, 8, 10][C.build], x0 = 8 - w / 2, up = dir === 'u';
  return outline(mk(16, 24, k => {
    R(k, '#6b4a2a', 5, 17, 2, 6 - fr); R(k, '#6b4a2a', 9, 17, 2, 5 + fr);
    R(k, '#3a2a1a', 5, 22 - fr, 2, 1); R(k, '#3a2a1a', 9, 21 + fr, 2, 1);
    R(k, '#8a6a3a', x0, 9, w, 9); R(k, '#6e5230', x0, 15, w, 3); R(k, '#4a3220', x0, 14, w, 1);
    if (C.sex === 0) R(k, sk, x0 + 1, 9, w - 2, 4);
    R(k, sk, x0 - 1, 10 + fr, 1, 5); R(k, sk, x0 + w, 11 - fr, 1, 5);
    R(k, sk, 7, 8, 2, 1); R(k, sk, 5, 2, 6, 6); R(k, 'rgba(0,0,0,.18)', 5, 7, 6, 1);
    const hs = C.hair;
    if (hs === 1) { R(k, hc, 5, 1, 6, 2); R(k, hc, 5, 3, 1, 2); R(k, hc, 10, 3, 1, 2); if (up) R(k, hc, 5, 1, 6, 6); }
    if (hs === 2) { R(k, hc, 4, 1, 8, 2); R(k, hc, 4, 3, 1, 6); R(k, hc, 11, 3, 1, 6); if (up) R(k, hc, 4, 1, 8, 9); }
    if (hs === 3) { R(k, hc, 5, 1, 6, 2); R(k, hc, 5, 3, 1, 2); R(k, hc, 10, 3, 1, 2); R(k, hc, 11, 3, 2, 5); if (up) { R(k, hc, 5, 1, 6, 6); R(k, hc, 7, 7, 2, 4); } }
    if (hs === 4) { R(k, hc, 7, 0, 2, 4); R(k, hc, 6, 1, 4, 1); if (up) R(k, hc, 7, 4, 2, 4); }
    if (!up) {
      R(k, '#fff', 6, 4, 2, 2); R(k, '#fff', 9, 4, 2, 2); R(k, ec, 7, 5, 1, 1); R(k, ec, 10, 5, 1, 1);
      if (C.beard === 1) R(k, hc, 6, 6, 4, 1);
      else if (C.beard === 2) { R(k, hc, 5, 6, 6, 3); R(k, sh(hc, 25), 6, 6, 4, 1); }
      else R(k, 'rgba(0,0,0,.3)', 7, 7, 2, 1);
    }
  }));
}
function preview() {
  readC(); const s = charSprite(C, 'd', 0), p = $('pv'), k = p.getContext('2d');
  k.imageSmoothingEnabled = false; k.fillStyle = '#3a7031'; k.fillRect(0, 0, p.width, p.height);
  k.drawImage(s, 0, 0, s.width * 4, s.height * 4); $('info').textContent = BUILD[C.build].n;
}
function readC() { C.name = ($('name').value.trim() || 'Survivant').slice(0, 16); IDS.forEach(i => C[i] = +$(i).value); }
[...IDS, 'name'].forEach(i => $(i).addEventListener('input', preview));
$('rnd').onclick = () => { IDS.forEach(i => { const e = $(i), m = e.tagName === 'SELECT' ? e.options.length - 1 : +e.max; e.value = Math.round(Math.random() * m); }); preview(); };
$('go').onclick = start;
preview();

// ---------- Terrain (style PokéSurvivor : herbe bruitée, terre en taches, plateau de pierre, mares) ----------
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, y) => vn(x, y) * .55 + vn(x * 2.1 + 5, y * 2.1 + 9) * .3 + vn(x * 4.3 + 11, y * 4.3 + 3) * .15;
const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
const PG = ['#234e24', '#2a5a28', '#31672d', '#397432', '#418036'].map(rgb), PD = ['#654a2e', '#6f5234', '#7b5b3a', '#84633f'].map(rgb);
const PS = ['#4a5742', '#52604a', '#5a6850', '#657459'].map(rgb), PW = ['#2f63a8', '#3470b8', '#3b7cc6'].map(rgb);
const tw = new Uint8Array(N * N), tp = new Uint8Array(N * N);   // tw = eau (bloque), tp = plateau de pierre
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  const away = Math.hypot(x - 60, y - 60) > 9;
  tw[y * N + x] = away && fbm(x * .09 + 40, y * .09 + 7) > .72 ? 1 : 0;
  tp[y * N + x] = !tw[y * N + x] && away && fbm(x * .07 + 90, y * .07 + 30) > .685 ? 1 : 0;
}
const isW = (x, y) => tw[clamp(y / T | 0, 0, N - 1) * N + clamp(x / T | 0, 0, N - 1)];
const gw = (x, y) => x >= 0 && y >= 0 && x < N && y < N && tw[y * N + x], gp = (x, y) => x >= 0 && y >= 0 && x < N && y < N && tp[y * N + x];
// champs de bruit précalculés sur une grille (puis interpolés) : démarrage rapide
const G = 4, GN = WS / G + 2, dG = new Float32Array(GN * GN), sG = new Float32Array(GN * GN);
for (let gy = 0; gy < GN; gy++) for (let gx = 0; gx < GN; gx++) { dG[gy * GN + gx] = fbm(gx * G * .011 + 3, gy * G * .011 + 8); sG[gy * GN + gx] = fbm(gx * G * .006 + 20, gy * G * .006 + 2); }
const samp = (A, px, py) => { const fx = px / G, fy = py / G, x0 = fx | 0, y0 = fy | 0, u = fx - x0, v = fy - y0, i = y0 * GN + x0; return A[i] * (1 - u) * (1 - v) + A[i + 1] * u * (1 - v) + A[i + GN] * (1 - u) * v + A[i + GN + 1] * u * v; };
const bg = mk(WS, WS, b => {
  const img = b.createImageData(WS, WS), d = img.data;
  for (let py = 0; py < WS; py++) for (let px = 0; px < WS; px++) {
    const tx = px >> 4, ty = py >> 4, lx = px & 15, ly = py & 15, r = hash(px * 7 + 1, py * 13 + 3);
    let c;
    if (tw[ty * N + tx]) {
      const L = !gw(tx - 1, ty), Rr = !gw(tx + 1, ty), U = !gw(tx, ty - 1), D = !gw(tx, ty + 1);
      c = (lx < 1 && L) || (lx > 14 && Rr) || (ly < 1 && U) || (ly > 14 && D) ? [24, 52, 96]
        : (lx < 3 && L) || (lx > 12 && Rr) || (ly < 3 && U) || (ly > 12 && D) ? [143, 199, 242]
        : r > .985 ? [170, 212, 245] : PW[r * 3 | 0];
    } else if (tp[ty * N + tx]) {
      c = ly > 10 && !gp(tx, ty + 1) ? [47, 58, 42] : ly < 2 && !gp(tx, ty - 1) ? [120, 134, 104] : PS[r * 4 | 0];
    } else {
      const s = samp(sG, px, py), dm = samp(dG, px, py) + (r - .5) * .08;
      c = dm > .64 ? PD[r * 4 | 0] : PG[clamp(Math.floor((.5 + (r - .5) * .8 - (s - .5) * 1.3) * 5), 0, 4)];
    }
    const i = (py * WS + px) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
  }
  b.putImageData(img, 0, 0);
  // petites fleurs / étincelles en croix
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const h = hash(x * 3 + 1, y * 5 + 2); if (tw[y * N + x] || tp[y * N + x] || h > .09) continue;
    const cx = x * T + 3 + (h * 997 % 10 | 0), cy = y * T + 3 + (h * 313 % 10 | 0), col = ['#e8f4e0', '#ffb3cf', '#ffe27a'][h * 3333 % 3 | 0];
    R(b, col, cx, cy - 1, 1, 1); R(b, col, cx, cy + 1, 1, 1); R(b, col, cx - 1, cy, 1, 1); R(b, col, cx + 1, cy, 1, 1);
  }
});

// ---------- Sprites du décor ----------
const blob = (k, cx, cy, rx, ry, f) => { for (let y = 0; y <= cy * 2; y++) for (let x = 0; x <= cx * 2; x++) { const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d <= 1) R(k, f(x, y, d), x, y, 1, 1); } };
const makeTree = pal => outline(mk(28, 34, k => {
  R(k, '#5e3b1e', 11, 22, 6, 12); R(k, '#3f2812', 15, 22, 2, 12); R(k, '#3f2812', 9, 32, 10, 2);
  blob(k, 14, 13, 13, 12, (x, y) => { const t = (14 - x) * .5 + (13 - y) * .8, n = hash(x * 3, y * 5); return t > 6 ? pal[0] : t > 1 ? (n > .85 ? pal[0] : pal[1]) : t > -4 ? (n > .85 ? pal[1] : pal[2]) : pal[3]; });
}), '#10281a');
const treeS = [makeTree(['#6cc45a', '#4ea840', '#38893a', '#276b2c']), makeTree(['#8ccf5a', '#6cb04a', '#4f9640', '#357a36'])];
const rockS = outline(mk(18, 12, k => {
  blob(k, 9, 5, 8, 5, (x, y) => { const t = (9 - x) * .4 + (5 - y); return t > 2.5 ? '#c3cad3' : t > .5 ? '#9aa3ad' : t > -2 ? '#7b838d' : '#5b626b'; });
}));
const bushS = [0, 1].map(e => outline(mk(16, 12, k => {
  blob(k, 8, 6, 7, 5, (x, y) => { const t = (8 - x) * .4 + (6 - y); return t > 1.5 ? '#4aa040' : t > -1.5 ? '#2f7d34' : '#215f28'; });
  if (!e) [[4, 4], [9, 3], [7, 6], [11, 6], [5, 8]].forEach(p => R(k, '#9a5ce0', p[0], p[1], 2, 2));
}), '#10281a'));
const tuftS = mk(16, 16, k => {   // touffe d'herbe haute
  [[1, 9], [3, 12], [5, 8], [7, 14], [9, 10], [11, 13], [13, 9]].forEach(a => { R(k, '#1d4a22', a[0], 15 - a[1], 2, a[1]); R(k, '#2f7a2f', a[0], 17 - a[1], 1, a[1] - 2); R(k, '#5cc050', a[0], 15 - a[1], 1, 2); });
});
const dartS = mk(6, 2, k => { R(k, '#cfd8dc', 0, 0, 4, 1); R(k, '#4fc3f7', 4, 0, 2, 2); });

// ---------- Dinosaures ----------
// ---- rendu des dinos : rampes de couleurs "pixel art" (ombres bleutées, lumières chaudes) + ombrage à 5 tons avec tramage ----
const hsl = h => { const [r, g, b] = rgb(h).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  return [d ? (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
const hex = (h, s, l) => { s = clamp(s, 0, 1); l = clamp(l, 0, 1); const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return '#' + [f(0), f(8), f(4)].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join(''); };
const toward = (h, t, m) => { const d = ((t - h + 540) % 360) - 180; return (h + Math.sign(d) * Math.min(Math.abs(d), m) + 360) % 360; };
const ramp = (c, lift = 0, sat = 1) => { const [h, s0, l0] = hsl(c), s = s0 * sat, l = clamp(l0 + lift, 0, .9);
  return [hex(toward(h, 250, 30), s * .95, l * .36), hex(toward(h, 250, 16), s, l * .64), hex(h, s, l), hex(toward(h, 60, 14), s * .9, Math.min(.92, l * 1.2 + .05)), hex(toward(h, 60, 24), s * .65, Math.min(.96, l * 1.42 + .1))]; };
const mkp = c => { const t = ramp(c), bt = ramp(c, .1, .8); return { t, bt, dk: t[0], lo: t[1], mid: t[2], hi: t[3], bel: bt[2] }; };
const BAYER = [0, .5, .75, .25];
// ellipse volumique : normale de sphère + lumière en haut à gauche, tramage, ligne sombre de séparation entre les parties du corps
const ell = (k, cx, cy, rx, ry, p, bel) => {
  const W = k.canvas.width, Hh = k.canvas.height, o = k.__o || (k.__o = new Uint8Array(W * Hh)), T = p.t || [p.dk, p.lo, p.mid, p.hi, p.hi], BT = p.bt || T;
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    if (x < 0 || y < 0 || x >= W || y >= Hh) continue;
    const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny; if (d > 1) continue;
    const v = (-nx * .45 - ny * .65 + Math.sqrt(1 - d) * .6) * .5 + .28 + (BAYER[(x & 1) + (y & 1) * 2] - .375) * .12;
    let col = (bel && ny > .2 ? BT : T)[v > .78 ? 4 : v > .66 ? 3 : v > .38 ? 2 : v > .2 ? 1 : 0];
    if (d > .72 && o[y * W + x]) col = T[0];
    R(k, col, x, y, 1, 1); o[y * W + x] = 1;
  }
};
const atop = (k, fn) => { k.globalCompositeOperation = 'source-atop'; fn(); k.globalCompositeOperation = 'source-over'; };   // dessine seulement sur le corps (rayures, taches)
const eye = (k, x, y) => { R(k, '#fff3b0', x, y, 2, 2); R(k, '#111', x + 1, y, 1, 2); };
const claws = (k, x, y, n) => { for (let i = 0; i < n; i++) R(k, '#f1ead2', x + i * 2, y, 1, 1); };
// finition pixel art : lumière sur le haut du corps + grain de peau
function polish(c, sd) {
  const k = c.getContext('2d'), w = c.width, h = c.height, im = k.getImageData(0, 0, w, h), d = im.data, o = d.slice(), a = (x, y) => x >= 0 && y >= 0 && x < w && y < h && o[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (!o[i + 3]) continue;
    let m = a(x, y - 1) ? 0 : 16;
    for (let ch = 0; ch < 3; ch++) d[i + ch] = clamp(o[i + ch] + m, 0, 255);
  }
  k.putImageData(im, 0, 0); return c;
}
// grand carnivore bipède (T-Rex, Carnotaure, Giganotosaure) : même dessin à des échelles différentes
function thero(k, p, f, u, ho) {
  const o = f ? 1 : -1, E = (cx, cy, rx, ry, b) => ell(k, cx * u, cy * u, rx * u, ry * u, p, b), Q = (c, x, y, w, h) => R(k, c, Math.round(x * u), Math.round(y * u), Math.max(1, Math.round(w * u)), Math.max(1, Math.round(h * u)));
  E(4, 17, 5, 2.6); E(11, 16, 6, 4.5);
  [[19, o], [25, -o]].forEach(l => { E(l[0], 22, 5, 5); Q(p.lo, l[0] + l[1] - 2, 25, 4, 6); Q(p.dk, l[0] + l[1] - 4, 31, 8, 2); Q('#f1ead2', l[0] + l[1] + 2, 31, 1, 1); Q('#f1ead2', l[0] + l[1] + 4, 31, 1, 1); });
  E(22, 16, 10, 7.5, true); atop(k, () => [13, 16, 19, 22, 25].forEach(x => { Q(p.lo, x, 9, 1, 5); Q(p.dk, x, 9, 1, 2); }));
  E(30, 10, 4, 6); E(36, 8, 6, 4.5); Q(p.mid, 38, 7, 8, 4); Q('#1a1210', 38, 11, 8, 1); Q(p.lo, 37, 12, 8, 2);
  for (let i = 0; i < 4; i++) { Q('#fff', 39 + i * 2, 11, 1, 1); Q('#fff', 40 + i * 2, 12, 1, 1); }
  Q('#fff3b0', 38, 5, 2, 2); Q('#111', 39, 5, 1, 2); Q(p.dk, 37, 4, 5, 1); Q(p.dk, 44, 7, 1, 1);
  Q(p.lo, 30, 16, 3, 2); Q('#f1ead2', 33, 16, 1, 1); Q('#f1ead2', 33, 17, 1, 1);
  if (ho) { Q('#f1ead2', 36, 1, 1, 3); Q('#f1ead2', 40, 1, 1, 3); }
}
const SP = {
  dodo: { n: 'Dodo', c: '#b8935a', hp: 20, tor: 30, sp: 35, dmg: 2, s: .8, aggr: 0, diet: 'b', w: 3, W: 20, H: 19, draw(k, p, f) {
    const o = f ? 1 : -1;
    R(k, '#d89a3a', 7 + o, 15, 1, 3); R(k, '#d89a3a', 10 - o, 15, 1, 3); R(k, '#b87a20', 6 + o, 18, 3, 1); R(k, '#b87a20', 9 - o, 18, 3, 1);
    ell(k, 3, 9, 2, 2.5, { hi: p.mid, mid: p.lo, lo: p.dk, dk: p.dk }); R(k, p.dk, 1, 6, 2, 2);
    ell(k, 9, 10, 6, 5.5, p, true); ell(k, 8, 10, 3, 2.5, { hi: p.mid, mid: p.lo, lo: p.dk, dk: p.dk });
    ell(k, 14, 5, 3, 3, p); R(k, '#e8b840', 16, 4, 4, 2); R(k, '#c08020', 18, 6, 2, 1); R(k, '#fff3b0', 14, 3, 1, 1); R(k, '#111', 15, 3, 1, 1);
  } },
  raptor: { n: 'Raptor', c: '#4f9f45', hp: 30, tor: 40, sp: 55, dmg: 6, s: 1, aggr: 1, diet: 'm', w: 3, W: 30, H: 20, draw(k, p, f) {
    const o = f ? 1 : -1;
    ell(k, 6, 9, 6, 2.2, p); ell(k, 2, 8, 3, 1.3, p);
    [[12, o], [17, -o]].forEach(l => { ell(k, l[0], 13, 3, 3, p); R(k, p.lo, l[0] + l[1] - 1, 15, 2, 3); R(k, p.dk, l[0] + l[1] - 2, 18, 4, 1); claws(k, l[0] + l[1] + 2, 18, 1); });
    ell(k, 15, 10, 7, 4.5, p, true); atop(k, () => [9, 12, 15].forEach(x => { R(k, p.lo, x, 6, 1, 5); R(k, p.dk, x, 6, 1, 2); }));
    ell(k, 21, 6, 3, 4, p); ell(k, 24, 4, 4, 3, p); R(k, p.mid, 26, 4, 4, 3); R(k, p.lo, 25, 7, 4, 1);
    R(k, '#fff', 26, 7, 1, 1); R(k, '#fff', 28, 7, 1, 1); eye(k, 24, 3); R(k, p.lo, 20, 11, 2, 1); claws(k, 22, 11, 1);
  } },
  trike: { n: 'Tricératops', c: '#6f8fb8', hp: 70, tor: 70, sp: 30, dmg: 10, s: 1.4, aggr: 0, diet: 'b', w: 2, W: 40, H: 24, draw(k, p, f) {
    const o = f ? 1 : -1, fr = { hi: '#e0805a', mid: '#c0583a', lo: '#8a3a2a', dk: '#5a2418' };
    ell(k, 4, 14, 4, 2.4, p);
    [[9, o], [14, -o], [25, -o], [30, o]].forEach((l, i) => { R(k, i % 2 ? p.lo : p.dk, l[0] + l[1] - 1, 17, 3, 6); R(k, p.dk, l[0] + l[1] - 2, 22, 5, 2); });
    ell(k, 18, 13, 11, 6.5, p, true); [11, 15, 19, 23].forEach(x => R(k, p.lo, x, 8, 1, 3));
    ell(k, 29, 9, 5.5, 6, fr); [[26, 6], [29, 4], [32, 6]].forEach(a => R(k, '#f1ead2', a[0], a[1], 1, 1));
    ell(k, 33, 13, 4, 3.5, p); R(k, '#e8dfc0', 36, 14, 3, 3); R(k, '#b8ad88', 38, 16, 1, 1);
    R(k, '#f4eed0', 34, 7, 1, 5); R(k, '#f4eed0', 36, 8, 1, 4); R(k, '#f4eed0', 37, 11, 2, 2); eye(k, 33, 12);
  } },
  rex: { n: 'T-Rex', c: '#b5473a', hp: 160, tor: 100, sp: 40, dmg: 18, s: 2.2, aggr: 1, diet: 'm', w: 1, W: 56, H: 40, draw(k, p, f) { thero(k, p, f, 1.15); } },
  carno: { n: 'Carnotaure', c: '#c0702f', hp: 80, tor: 70, sp: 50, dmg: 12, s: 1.5, aggr: 1, diet: 'm', w: 2, W: 41, H: 29, draw(k, p, f) { thero(k, p, f, .85, true); } },
  giga: { n: 'Giganotosaure', c: '#8d8a68', hp: 260, tor: 160, sp: 38, dmg: 28, s: 3, aggr: 1, diet: 'm', w: 1, W: 73, H: 52, draw(k, p, f) { thero(k, p, f, 1.5); } },
  compy: { n: 'Compy', c: '#5fb8a0', hp: 10, tor: 15, sp: 70, dmg: 1, s: .5, aggr: 1, diet: 'm', w: 3, W: 14, H: 10, draw(k, p, f) {
    const o = f ? 1 : -1;
    R(k, p.dk, 5 + o, 7, 1, 2); R(k, p.dk, 8 - o, 7, 1, 2); ell(k, 2, 5, 2, 1, p); ell(k, 6, 5, 3.5, 2.5, p, true); ell(k, 10, 3, 2, 1.8, p);
    R(k, p.mid, 11, 3, 2, 1); R(k, '#111', 10, 2, 1, 1); R(k, '#ffd54a', 9, 2, 1, 1);
  } },
  parasaur: { n: 'Parasaure', c: '#6aa05a', hp: 50, tor: 60, sp: 45, dmg: 4, s: 1.2, aggr: 0, diet: 'b', w: 3, W: 38, H: 32, draw(k, p, f) {
    const o = f ? 1 : -1, cr = '#e0883a';
    ell(k, 5, 18, 6, 3, p); ell(k, 1, 17, 3, 1.6, p);
    [[13, o], [18, -o]].forEach(l => { ell(k, l[0], 22, 3, 4, p); R(k, p.lo, l[0] + l[1] - 1, 25, 3, 5); R(k, p.dk, l[0] + l[1] - 2, 30, 5, 1); });
    ell(k, 15, 18, 8, 5, p, true); [10, 13, 16, 19].forEach(x => R(k, p.dk, x, 14, 1, 2));
    ell(k, 23, 12, 3, 6, p); ell(k, 27, 7, 4, 3, p); R(k, p.mid, 29, 7, 5, 3); R(k, p.lo, 29, 10, 5, 1);
    R(k, cr, 22, 3, 6, 2); R(k, cr, 19, 4, 4, 2); R(k, cr, 17, 5, 3, 2); R(k, sh(cr, -40), 17, 6, 2, 1);
    R(k, '#fff3b0', 27, 6, 2, 2); R(k, '#111', 28, 6, 1, 2); R(k, p.lo, 21, 19, 2, 2);
  } },
  stego: { n: 'Stégosaure', c: '#7a9a5a', hp: 90, tor: 80, sp: 30, dmg: 12, s: 1.5, aggr: 0, diet: 'b', w: 2, W: 46, H: 28, draw(k, p, f) {
    const o = f ? 1 : -1, pl = '#e0883a';
    [[9, o], [14, -o], [28, -o], [33, o]].forEach((l, i) => { R(k, i % 2 ? p.lo : p.dk, l[0] + l[1] - 1, 19, 3, 6); R(k, p.dk, l[0] + l[1] - 2, 24, 5, 2); });
    ell(k, 8, 17, 7, 3.5, p); [[1, 12], [3, 14], [5, 12]].forEach(a => R(k, '#f1ead2', a[0], a[1], 1, 4));
    ell(k, 22, 15, 13, 7, p, true);
    for (let i = 0; i < 7; i++) { const h = 3 + Math.min(i, 6 - i) * 2; R(k, pl, 11 + i * 3, 9 - h, 2, h + 1); R(k, sh(pl, 50), 11 + i * 3, 9 - h, 1, h); }
    ell(k, 36, 18, 3, 2.5, p); R(k, p.mid, 38, 19, 4, 2); R(k, '#fff3b0', 37, 17, 1, 1); R(k, '#111', 38, 17, 1, 1);
  } },
  ankylo: { n: 'Ankylosaure', c: '#8a7a5a', hp: 110, tor: 90, sp: 25, dmg: 14, s: 1.5, aggr: 0, diet: 'b', w: 2, W: 44, H: 22, draw(k, p, f) {
    const o = f ? 1 : -1, bn = '#d8d0b0';
    [[10, o], [16, -o], [26, -o], [31, o]].forEach((l, i) => { R(k, i % 2 ? p.lo : p.dk, l[0] + l[1] - 1, 14, 4, 6); R(k, p.dk, l[0] + l[1] - 2, 19, 6, 2); });
    ell(k, 6, 13, 5, 2, p); ell(k, 3, 13, 3.5, 3.4, { hi: '#b8a888', mid: '#8a7a60', lo: '#5e5240', dk: '#3a3228' });
    ell(k, 20, 11, 13, 6.5, p, true); for (let x = 9; x <= 30; x += 3) { R(k, p.dk, x, 6 + (x % 2), 2, 1); R(k, p.hi, x + 1, 8, 1, 1); }
    for (let x = 8; x <= 32; x += 4) R(k, bn, x, 3 + (x % 3), 1, 2);
    ell(k, 35, 14, 4, 3.5, p); R(k, bn, 32, 10, 2, 2); R(k, bn, 36, 10, 2, 2); R(k, '#fff3b0', 36, 13, 1, 1); R(k, '#111', 37, 13, 1, 1);
  } },
  therizino: { n: 'Thérizinosaure', c: '#9a6a8a', hp: 150, tor: 110, sp: 30, dmg: 20, s: 2, aggr: 0, diet: 'b', w: 1, W: 42, H: 42, draw(k, p, f) {
    const o = f ? 1 : -1, bn = '#f1ead2';
    ell(k, 6, 24, 6, 3, p);
    [[14, o], [20, -o]].forEach(l => { ell(k, l[0], 28, 4, 5, p); R(k, p.lo, l[0] + l[1] - 1, 31, 3, 8); R(k, p.dk, l[0] + l[1] - 3, 39, 7, 2); });
    ell(k, 17, 22, 8, 7, p, true); for (let x = 10; x < 22; x++) R(k, p.hi, x, 15 + (x % 2), 1, 2);
    ell(k, 24, 12, 3, 8, p); ell(k, 28, 5, 3, 2.5, p); R(k, '#e8b840', 30, 5, 3, 2); R(k, '#fff3b0', 28, 4, 1, 1); R(k, '#111', 29, 4, 1, 1);
    R(k, p.lo, 22, 19, 5, 2); for (let i = 0; i < 3; i++) for (let j = 0; j < 9; j++) R(k, bn, 26 + j, 19 + i * 2 + (j >> 2), 1, 1);
  } },
  diplo: { n: 'Diplodocus', c: '#a89060', hp: 300, tor: 200, sp: 20, dmg: 10, s: 3.4, aggr: 0, diet: 'b', w: 1, W: 76, H: 51, draw(k, p, f) {
    const o = f ? 1 : -1;
    [[22, o], [28, -o], [41, -o], [47, o]].forEach((l, i) => { R(k, i % 2 ? p.lo : p.dk, l[0] + l[1] - 2, 36, 6, 12); R(k, p.dk, l[0] + l[1] - 3, 47, 8, 3); });
    ell(k, 15, 34, 9, 5, p); ell(k, 6, 36, 7, 3, p); ell(k, 1, 38, 3, 1.4, p); ell(k, 35, 30, 16, 9, p, true);
    for (let i = 0; i < 9; i++) ell(k, 48 + i * 2.2, 25 - i * 2.1, 3.3 - i * .13, 3.3 - i * .13, p);
    ell(k, 69, 6, 4, 3, p); R(k, p.mid, 72, 6, 3, 3); R(k, '#fff3b0', 68, 4, 2, 2); R(k, '#111', 69, 4, 1, 2); R(k, p.lo, 32, 24, 9, 2);
  } },
};
const POOL = []; for (const k in SP) for (let i = 0; i < SP[k].w; i++) POOL.push(k);
for (const k in SP) { const s = SP[k], p = mkp(s.c); s.fr = [0, 1].map(f => outline(polish(mk(s.W, s.H, c => s.draw(c, p, f)), 0), sh(p.dk, -30))); }
// Sprites pixel art (dinos.js) : remplacent les dessins de secours dès qu'ils sont chargés
if (typeof DINO_IMG !== 'undefined') for (const k in DINO_IMG) {
  const d = DINO_IMG[k], im = new Image(), w = d.w;
  im.onload = () => { SP[k].fr = [0, 1].map(f => mk(w, d.h, c => c.drawImage(im, f * w, 0, w, d.h, 0, 0, w, d.h))); };
  im.src = d.src;
}

// ---------- Objets : icônes pixel art (même rendu que les dinos : rampes de couleurs, ombrage volumique, contour) ----------
const lin = (k, x0, y0, x1, y1, w, p) => {   // trait épais ombré
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, n = Math.ceil(L * 2), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
  for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
    for (let o = -w / 2 + .5; o <= w / 2 - .01; o += .5) { const s = (nx * o * -.6 + ny * o * -.8) / (w / 2); R(k, p.t[w < 2 ? 2 : s > .3 ? 3 : s > -.3 ? 2 : 1], Math.round(x + nx * o), Math.round(y + ny * o), 1, 1); } }
};
const poly = (k, pts, p) => {   // polygone rempli, éclairé en haut à gauche
  const xs = pts.map(a => a[0]), ys = pts.map(a => a[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
    let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > y + .5) !== (b[1] > y + .5) && x + .5 < (b[0] - a[0]) * (y + .5 - a[1]) / (b[1] - a[1]) + a[0]) c = !c; }
    if (c) { const u = ((x - x0) / (x1 - x0 || 1) + (y - y0) / (y1 - y0 || 1)) / 2; R(k, p.t[u < .25 ? 3 : u < .55 ? 2 : 1], x, y, 1, 1); }
  }
};
const PL = { w: mkp('#8a5a2b'), wl: mkp('#d9b27a'), s: mkp('#8a929c'), f: mkp('#3c4f58'), g: mkp('#9ab04a'), y: mkp('#e0c060'), h: mkp('#a8743c'), m: mkp('#c8443f'), c: mkp('#8a4a24'),
  b1: mkp('#d9467a'), b2: mkp('#7a3fc0'), fl: mkp('#ff8a2a'), fy: mkp('#ffe27a'), cl: mkp('#e8e0c8'), sk: mkp('#e8b98a'), bl: mkp('#4a7a8a'), dk: mkp('#5a3a1e'), tq: mkp('#4fc3f7') };
const meatIc = (k, p, hl) => { ell(k, 6.5, 6.5, 5, 4, p); R(k, hl, 4, 4, 2, 1); R(k, hl, 7, 7, 2, 1); R(k, hl, 5, 8, 1, 1); lin(k, 10, 10, 13, 13, 2, PL.cl); ell(k, 12.5, 12.5, 1.3, 1.3, PL.cl); };
const berryIc = (k, p) => { [[4, 9, 2.3], [8, 9, 2.3], [6, 5.5, 2.3], [10.5, 5.5, 1.9]].forEach(b => { ell(k, b[0], b[1], b[2], b[2], p); R(k, '#fff', Math.round(b[0] - 1), Math.round(b[1] - 1), 1, 1); }); R(k, '#3f9a3a', 5, 1, 4, 2); R(k, '#2d6a2d', 6, 3, 1, 2); };
const arrowIc = (k, tip, fea) => { lin(k, 2, 12, 11, 3, 1.2, PL.wl); poly(k, [[9, 5], [12, 0], [13, 4]], tip); R(k, fea, 1, 10, 3, 1); R(k, fea, 2, 12, 3, 1); R(k, fea, 0, 11, 2, 1); };
const IC = {
  poing: k => { ell(k, 7, 8, 4.5, 4, PL.sk); R(k, '#c9936a', 4, 5, 1, 2); R(k, '#c9936a', 6, 4, 1, 2); R(k, '#c9936a', 8, 4, 1, 2); R(k, '#c9936a', 10, 5, 1, 2); },
  bois: k => { lin(k, 3, 8, 9, 3, 3, PL.w); ell(k, 9.5, 2.8, 1.5, 1.8, PL.wl); lin(k, 2, 11, 10, 6, 5, PL.w); ell(k, 10.5, 5.5, 2.4, 2.9, PL.wl); R(k, '#a8743c', 10, 5, 1, 1); },
  pierre: k => { ell(k, 5, 9, 4, 3.5, PL.s); ell(k, 9, 7, 4.5, 4, PL.s); R(k, '#d8dde2', 8, 5, 2, 1); R(k, '#d8dde2', 4, 8, 1, 1); },
  silex: k => { poly(k, [[3, 10], [5, 2], [9, 1], [12, 6], [10, 12], [6, 12]], PL.f); R(k, '#a9d4de', 6, 3, 1, 4); R(k, '#7fb0c0', 9, 3, 1, 2); R(k, '#7fb0c0', 7, 9, 2, 1); },
  fibre: k => { lin(k, 3, 12, 9, 2, 1.5, PL.g); lin(k, 5, 12, 11, 3, 1.5, PL.g); lin(k, 7, 12, 12, 5, 1.5, PL.g); lin(k, 2, 10, 6, 2, 1.5, mkp('#b8cc6a')); lin(k, 3, 8, 10, 8, 2, PL.w); },
  paille: k => { [[2, 12, 7, 1], [4, 12, 9, 1], [6, 12, 11, 2], [8, 12, 12, 4], [3, 11, 5, 2]].forEach(a => lin(k, a[0], a[1], a[2], a[3], 1.5, PL.y)); lin(k, 3, 9, 11, 8, 2, PL.w); R(k, '#fff3b0', 6, 2, 1, 1); },
  peau: k => { poly(k, [[3, 2], [5, 3], [8, 2], [11, 3], [12, 6], [11, 9], [12, 12], [9, 11], [6, 12], [4, 9], [2, 7], [3, 5]], PL.h); R(k, '#c9955a', 5, 4, 2, 1); R(k, '#7a4f26', 8, 7, 2, 1); R(k, '#7a4f26', 5, 9, 1, 1); },
  viande: k => meatIc(k, PL.m, '#f0a0a0'),
  viande_cuite: k => meatIc(k, PL.c, '#c98a52'),
  baie: k => berryIc(k, PL.b1),
  baie_narco: k => berryIc(k, PL.b2),
  narcotique: k => { ell(k, 7, 9, 4.5, 3.8, PL.b2); R(k, '#cfe8f0', 6, 3, 3, 4); R(k, '#a8743c', 6, 1, 3, 2); R(k, '#fff', 4, 8, 1, 2); R(k, '#d9b3ff', 8, 10, 2, 1); },
  bandage: k => { ell(k, 6, 7, 4.5, 4.5, PL.cl); ell(k, 6, 7, 1.8, 1.8, PL.h); lin(k, 9, 10, 13, 12, 3, PL.cl); R(k, '#c8443f', 11, 11, 1, 2); },
  gourdin: k => { lin(k, 2, 12, 9, 6, 2.4, PL.w); ell(k, 10, 4.5, 3, 3.6, PL.h); R(k, '#5a3a1e', 9, 3, 1, 1); R(k, '#5a3a1e', 11, 5, 1, 1); },
  lance: k => { lin(k, 1, 12, 10, 4, 2, PL.w); poly(k, [[9, 5], [10, 2], [13, 0], [12, 4], [10, 6]], PL.s); lin(k, 8, 7, 10, 5, 2, PL.y); },
  pioche: k => { lin(k, 2, 12, 10, 4, 2, PL.w); poly(k, [[5, 3], [9, 1], [13, 4], [13, 6], [10, 3], [7, 5]], PL.s); lin(k, 8, 5, 10, 3, 2, PL.y); },
  hache: k => { lin(k, 2, 12, 9, 5, 2, PL.w); poly(k, [[7, 1], [11, 1], [13, 4], [12, 8], [9, 7], [8, 4]], PL.s); R(k, '#d8dde2', 12, 3, 1, 4); lin(k, 8, 6, 10, 4, 2, PL.y); },
  arc: k => { lin(k, 5, 1, 2, 4, 2, PL.w); lin(k, 2, 4, 2, 9, 2, PL.w); lin(k, 2, 9, 5, 12, 2, PL.w); lin(k, 5, 1, 5, 12, 1, PL.cl); lin(k, 5, 6.5, 12, 6.5, 1, PL.wl); poly(k, [[11, 5], [14, 6.5], [11, 8]], PL.f); },
  torche: k => { lin(k, 2, 13, 8, 6, 2.4, PL.w); ell(k, 8.5, 5.5, 2.6, 2.4, PL.dk); ell(k, 9.5, 2.5, 2.6, 3.2, PL.fl); R(k, '#ffe27a', 9, 2, 1, 3); },
  fleche: k => arrowIc(k, PL.f, '#e8e0c8'),
  fleche_tranq: k => arrowIc(k, PL.tq, '#b98aff'),
  casque: k => { ell(k, 7, 7, 5.5, 4.5, PL.h); lin(k, 1, 10.5, 13, 10.5, 2, PL.w); R(k, '#e8d8a8', 5, 5, 1, 1); R(k, '#e8d8a8', 8, 4, 1, 1); R(k, '#e8d8a8', 10, 6, 1, 1); },
  chemise: k => { poly(k, [[4, 3], [6, 2], [8, 2], [10, 3], [13, 5], [11, 8], [10, 7], [10, 12], [4, 12], [4, 7], [3, 8], [1, 5]], PL.h); ell(k, 7, 2.5, 1.5, 1, PL.dk); R(k, '#e8d8a8', 6, 6, 1, 3); R(k, '#e8d8a8', 8, 6, 1, 3); },
  pantalon: k => { poly(k, [[3, 2], [11, 2], [12, 12], [8, 12], [7, 6], [6, 12], [2, 12]], PL.h); R(k, '#5a3a1e', 3, 2, 8, 2); R(k, '#e8d8a8', 4, 8, 1, 2); },
  gants: k => { ell(k, 6.5, 9, 3.5, 3.5, PL.h); [[4, 7, 4, 2], [6, 7, 6, 1], [8, 7, 8, 2]].forEach(a => lin(k, a[0], a[1], a[2], a[3], 1.5, PL.h)); lin(k, 9, 9, 12, 6, 2, PL.h); R(k, '#5a3a1e', 3, 11, 7, 2); },
  bottes: k => { poly(k, [[4, 1], [8, 1], [8, 8], [12, 9], [12, 12], [4, 12]], PL.h); R(k, '#3a2a1a', 4, 12, 9, 1); R(k, '#e8d8a8', 5, 3, 2, 1); R(k, '#e8d8a8', 5, 5, 2, 1); },
  feu_camp: k => { lin(k, 2, 12, 11, 9, 3, PL.w); lin(k, 3, 9, 12, 12, 3, PL.w); ell(k, 2.5, 12, 1.8, 1.3, PL.s); ell(k, 12, 12, 1.8, 1.3, PL.s); ell(k, 7, 6, 3, 4.5, PL.fl); R(k, '#ffe27a', 6, 5, 2, 4); },
  sac_couchage: k => { ell(k, 7, 7, 5.5, 4.5, PL.bl); ell(k, 3.5, 7, 1.6, 3.6, mkp('#6aa0b0')); R(k, '#8a5a2b', 7, 3, 1, 9); R(k, '#8a5a2b', 10, 3, 1, 9); },
};
const ITEMS = {}, ICON = {};
[['poing', 'Poings', 'weapon', 'Toujours disponibles.'], ['bois', 'Bois', 'res', 'Arbres.'], ['pierre', 'Pierre', 'res', 'Rochers.'], ['silex', 'Silex', 'res', 'Rochers (surtout avec une pioche).'],
 ['fibre', 'Fibre', 'res', 'Herbe haute.'], ['paille', 'Paille', 'res', 'Arbres (surtout avec une hache).'], ['peau', 'Peau', 'res', 'Dinosaures tués.'], ['viande', 'Viande crue', 'res', 'Dinosaures tués. Nourrit les carnivores.'],
 ['viande_cuite', 'Viande cuite', 'cons', 'Soigne 35 PV. Se cuit sur un feu de camp.'], ['baie', 'Baies', 'res', 'Buissons. Nourrit les herbivores.'], ['baie_narco', 'Baies narcotiques', 'res', 'Buissons. Garde un dino endormi.'],
 ['narcotique', 'Narcotique', 'res', 'Sert aux flèches tranquillisantes.'], ['bandage', 'Bandage', 'cons', 'Soigne 25 PV.'],
 ['gourdin', 'Gourdin', 'weapon', 'Assomme bien : beaucoup de torpeur.'], ['lance', 'Lance', 'weapon', 'Dégâts élevés, grande allonge.'], ['pioche', 'Pioche', 'tool', 'Pierre et silex x3.'], ['hache', 'Hache', 'tool', 'Bois x3 et paille.'],
 ['arc', 'Arc', 'weapon', 'Clic : tire des flèches.'], ['torche', 'Torche', 'tool', 'Éclaire la nuit.'], ['fleche', 'Flèche', 'ammo', 'Munition de l\'arc.'], ['fleche_tranq', 'Flèche tranquillisante', 'ammo', 'Beaucoup de torpeur.'],
 ['casque', 'Bonnet de peau', 'armor', 'Armure : −4 % dégâts.', { arm: .04 }], ['chemise', 'Chemise de peau', 'armor', 'Armure : −10 % dégâts.', { arm: .10 }], ['pantalon', 'Pantalon de peau', 'armor', 'Armure : −8 % dégâts.', { arm: .08 }],
 ['gants', 'Gants de peau', 'armor', 'Armure : −3 % dégâts.', { arm: .03 }], ['bottes', 'Bottes de peau', 'armor', 'Armure : −4 % dégâts.', { arm: .04 }],
 ['feu_camp', 'Feu de camp', 'struct', 'Espace : l\'installer. E : cuire de la viande. Éclaire la nuit.'], ['sac_couchage', 'Sac de couchage', 'struct', 'Espace : l\'installer. Point de réapparition.'],
].forEach(a => { const o = a[4] || {}; ITEMS[a[0]] = Object.assign({ id: a[0], n: a[1], cat: a[2], desc: a[3], hot: ['weapon', 'tool', 'cons', 'struct'].includes(a[2]), held: ['weapon', 'tool'].includes(a[2]) }, o); });
for (const id in IC) ICON[id] = outline(mk(14, 14, k => IC[id](k)), '#1a1210');
const RECIPES = [
  { id: 'gourdin', time: 2, cost: { bois: 3, fibre: 2 } }, { id: 'lance', time: 3, cost: { bois: 3, silex: 2, fibre: 3 } },
  { id: 'pioche', time: 3, cost: { bois: 3, pierre: 2, silex: 2, fibre: 2 } }, { id: 'hache', time: 3, cost: { bois: 3, pierre: 3, silex: 2, fibre: 2 } },
  { id: 'arc', time: 4, cost: { bois: 4, fibre: 6 } }, { id: 'torche', time: 2, cost: { bois: 2, paille: 3, silex: 1 } },
  { id: 'fleche', time: 1, cost: { bois: 1, silex: 1 }, n: 3 }, { id: 'narcotique', time: 2, cost: { baie_narco: 4 } },
  { id: 'fleche_tranq', time: 1, cost: { fleche: 2, narcotique: 1 }, n: 2 }, { id: 'bandage', time: 2, cost: { fibre: 4 } },
  { id: 'feu_camp', time: 3, cost: { bois: 4, pierre: 3, paille: 4, silex: 1 } }, { id: 'sac_couchage', time: 4, cost: { peau: 5, fibre: 8 } },
  { id: 'casque', time: 4, cost: { peau: 3, fibre: 3 } }, { id: 'chemise', time: 5, cost: { peau: 6, fibre: 5 } }, { id: 'pantalon', time: 5, cost: { peau: 5, fibre: 4 } },
  { id: 'gants', time: 3, cost: { peau: 2, fibre: 2 } }, { id: 'bottes', time: 4, cost: { peau: 3, fibre: 2 } },
];
const WPN = { poing: { dmg: 3, tor: 8, rng: 26 }, gourdin: { dmg: 6, tor: 14, rng: 28 }, lance: { dmg: 12, tor: 6, rng: 40 }, hache: { dmg: 8, tor: 8, rng: 28 }, pioche: { dmg: 5, tor: 6, rng: 28 }, torche: { dmg: 3, tor: 4, rng: 26 }, arc: { dmg: 2, tor: 6, rng: 24 } };
const USE = { viande_cuite: () => { P.hp = Math.min(P.max, P.hp + 35); say('Miam ! +35 PV'); }, bandage: () => { P.hp = Math.min(P.max, P.hp + 25); say('+25 PV'); } };
const structs = [], floats = [], craftQ = [], nc = mk(W, H, () => {}), nctx = nc.getContext('2d');
const have = id => P.inv[id] || 0;
const pop = (t, c) => floats.push({ t, x: P.x, y: P.y - 18, c: c || '#fff', life: 1.2 });
const give = (id, n = 1) => { P.inv[id] = have(id) + n; pop('+' + n + ' ' + ITEMS[id].n, '#ffe9a8'); };
const take = (id, n = 1) => { P.inv[id] = have(id) - n; if (P.inv[id] <= 0) delete P.inv[id]; };
const hotbar = () => ['poing', ...Object.keys(ITEMS).filter(id => ITEMS[id].hot && id !== 'poing' && have(id) > 0)];
const curItem = () => { const h = hotbar(); P.sel = clamp(P.sel | 0, 0, h.length - 1); return h[P.sel]; };
const selectSlot = i => { const h = hotbar(); if (i < h.length) P.sel = i; };
const armorPct = () => Object.values(P.armor).reduce((s, id) => s + ITEMS[id].arm, 0);
const canCraft = (r, m = 1) => Object.keys(r.cost).every(i => have(i) >= r.cost[i] * m);
function queueCraft(id, m) {
  const r = RECIPES.find(r => r.id === id); if (!r || !canCraft(r, m)) return say('Il manque des ressources');
  for (const i in r.cost) take(i, r.cost[i] * m); for (let j = 0; j < m; j++) craftQ.push({ id, t: 0, dur: r.time }); renderInv();
}
function tickCraft(dt) {
  if (!craftQ.length) return; const q = craftQ[0]; q.t += dt / (1 - Math.min(.6, .08 * P.st.craft));
  if (q.t < q.dur) return; craftQ.shift(); const r = RECIPES.find(r => r.id === q.id), it = ITEMS[q.id];
  if (it.cat === 'armor') { const slot = { casque: 'tete', chemise: 'torse', pantalon: 'jambes', gants: 'mains', bottes: 'pieds' }[q.id]; if (P.armor[slot]) give(P.armor[slot]); P.armor[slot] = q.id; applyStats(); say(it.n + ' équipé'); }
  else { give(q.id, r.n || 1); say(it.n + ' fabriqué'); }
  if (ui === 'inv') renderInv();
}

// ---------- Monde ----------
const trees = [], rocks = [], bushes = [], dinos = [], shots = [], toasts = [], P = {};
const okSpot = (x, y) => Math.hypot(x - WS / 2, y - WS / 2) > 80 && !isW(x, y);
for (let i = 0; i < 300; i++) { const x = rnd() * WS, y = rnd() * WS; if (okSpot(x, y)) trees.push({ x, y, hp: 3 }); }
for (let i = 0; i < 110; i++) { const x = rnd() * WS, y = rnd() * WS; if (okSpot(x, y)) rocks.push({ x, y, hp: 3 }); }
for (let i = 0; i < 80; i++) { const x = rnd() * WS, y = rnd() * WS; if (!isW(x, y)) bushes.push({ x, y, t: 0 }); }
const tufts = []; for (let i = 0; i < 6000 && tufts.length < 1000; i++) { const x = rnd() * WS, y = rnd() * WS; if (fbm(x * .012 + 70, y * .012 + 15) > .57 && okSpot(x, y)) tufts.push({ x, y }); }
const say = t => toasts.push({ t, life: 2.8 });
const blocked = (x, y) => isW(x, y) || trees.some(t => Math.abs(t.x - x) < 7 && Math.abs(t.y - y) < 6) || rocks.some(r => Math.abs(r.x - x) < 8 && Math.abs(r.y - y) < 5);

function spawnWild() {
  const s = SP[POOL[rnd() * POOL.length | 0]], lvl = 1 + (rnd() * 9 | 0), m = 1 + .1 * (lvl - 1);
  let x, y; do { x = rnd() * WS; y = rnd() * WS; } while (Math.hypot(x - P.x, y - P.y) < 200 || isW(x, y));
  dinos.push({ s, x, y, lvl, hp: s.hp * m, max: s.hp * m, tor: 0, torMax: s.tor * m, prog: 0, ko: false, tame: false,
    vx: 0, vy: 0, wt: 0, face: 1, cd: 0, aggro: false, flash: 0, anim: 0, mv: false });
}

// ---------- Entrées ----------
const K = {}; let mx = W / 2, my = H / 2, state = 'menu', clock = .6, last = 0, rebind = null, ui = null;

// ---------- Touches modifiables ----------
const DEF = { up: ['z', 'w', 'arrowup'], down: ['s', 'arrowdown'], left: ['q', 'a', 'arrowleft'], right: ['d', 'arrowright'], attack: [' '], feed: ['e'], narco: ['r'], craft: ['c'], inventory: ['i', 'tab'], pause: ['p'] };
const LBL = { up: 'Monter', down: 'Descendre', left: 'Aller à gauche', right: 'Aller à droite', attack: 'Frapper / récolter', feed: 'Nourrir / cueillir', narco: 'Baie narcotique', craft: 'Fabrication', inventory: 'Inventaire', pause: 'Menu / pause' };
let KEYS = null; try { KEYS = JSON.parse(localStorage.getItem('pixelark.keys')); } catch (e) {}
if (!KEYS || !KEYS.up || !KEYS.pause) KEYS = JSON.parse(JSON.stringify(DEF));
const saveKeys = () => { try { localStorage.setItem('pixelark.keys', JSON.stringify(KEYS)); } catch (e) {} };
const NICE = { ' ': 'Espace', arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→', tab: 'Tab', escape: 'Échap', enter: 'Entrée', shift: 'Maj' };
const keyName = a => KEYS[a].map(k => NICE[k] || k.toUpperCase()).join(' / ');
const down = a => KEYS[a].some(k => K[k]);
const actOf = k => Object.keys(KEYS).find(a => KEYS[a].includes(k));
function setKey(a, k) { for (const o in KEYS) KEYS[o] = KEYS[o].filter(x => x !== k); KEYS[a] = [k]; saveKeys(); }

// ---------- Inventaire, points de niveau (comme dans ARK) ----------
const STATS = [
  ['hp', 'Vie', () => P.max, '+10 PV'], ['spd', 'Vitesse', () => (100 + 3 * P.st.spd) + ' %', '+3 % de vitesse'], ['mel', 'Mêlée', () => Math.round(P.dm * 100) + ' %', '+6 % de dégâts'],
  ['fort', 'Fortitude', () => Math.round((1 - P.fort) * 100) + ' %', '−3 % de dégâts reçus'], ['craft', 'Fabrication', () => (P.st.craft ? '−' : '') + Math.min(60, 8 * P.st.craft) + ' %', '−8 % de temps de fabrication'], ['tor', 'Torpeur', () => Math.round(P.tm * 100) + ' %', '+5 % de torpeur infligée'],
];
function applyStats() { const B = P.B, st = P.st; P.max = B.hp + 10 * st.hp; P.sp = 80 * B.sp * (1 + .03 * st.spd); P.dm = B.dm * (1 + .06 * st.mel); P.fort = Math.max(.25, (1 - .03 * st.fort) * (1 - armorPct())); P.tm = 1 + .05 * st.tor; }
function spend(k) { if (P.pts <= 0 || !(k in P.st)) return; P.st[k]++; P.pts--; applyStats(); if (k === 'hp') P.hp = Math.min(P.max, P.hp + 10); renderInv(); }
const iconURL = {}, icon = k => iconURL[k] || (iconURL[k] = ICON[k].toDataURL());
let invTab = 'inv', lastInvR = 0;
function renderInv() {
  const own = Object.keys(P.inv).filter(id => ITEMS[id]), tamed = dinos.filter(d => d.tame), hb = hotbar(), old = $('invl');
  const keep = old && old.scrollTop || 0;
  let body;
  if (invTab === 'inv') {
    let slots = ''; for (let i = 0; i < 25; i++) { const id = own[i]; slots += id ? `<div class="slot" data-use="${id}" title="${ITEMS[id].n} — ${ITEMS[id].desc}"><img src="${icon(id)}"><b>${have(id)}</b></div>` : '<div class="slot"></div>'; }
    body = `<div class="grid">${slots}</div><p>Clique sur un objet pour l'équiper (barre du bas, touches 1-9).</p>`;
  } else {
    const q = craftQ[0], qs = q ? `<div class="queue">En fabrication : ${ITEMS[q.id].n} ${Math.min(99, Math.round(100 * q.t / q.dur))} %${craftQ.length > 1 ? ' (+' + (craftQ.length - 1) + ' en attente)' : ''}<div class="xp"><i style="width:${Math.min(100, 100 * q.t / q.dur)}%"></i></div></div>` : '';
    body = qs + RECIPES.map(r => { const it = ITEMS[r.id], c1 = canCraft(r, 1), c5 = canCraft(r, 5);
      return `<div class="rec"><img src="${icon(r.id)}"><div class="rn">${it.n}${r.n > 1 ? ' ×' + r.n : ''}<small>${it.desc}</small><div class="ing">${Object.keys(r.cost).map(i => `<span class="${have(i) >= r.cost[i] ? 'ok' : 'no'}"><img src="${icon(i)}">${have(i)}/${r.cost[i]}</span>`).join('')}</div></div><div class="rb"><button data-craft="${r.id}" data-m="1" ${c1 ? '' : 'disabled'}>×1</button><button data-craft="${r.id}" data-m="5" ${c5 ? '' : 'disabled'}>×5</button></div></div>`; }).join('');
  }
  const rows = STATS.map(r => `<div class="st"><span>${r[1]}<small>${r[3]}</small></span><em>${r[2]()}</em><button data-k="${r[0]}" ${P.pts > 0 ? '' : 'disabled'}>+</button></div>`).join('');
  const arm = ['tete', 'torse', 'jambes', 'mains', 'pieds'].map(sl => P.armor[sl] ? `<div class="slot" title="${ITEMS[P.armor[sl]].n}"><img src="${icon(P.armor[sl])}"></div>` : '<div class="slot"></div>').join('');
  $('invc').innerHTML = `<div class="ap l" id="invl"><div class="tabs"><button data-tab="inv" class="${invTab === 'inv' ? 'on' : ''}">INVENTAIRE</button><button data-tab="craft" class="${invTab === 'craft' ? 'on' : ''}">FABRICATION</button></div>${body}</div>`
    + `<div class="ap"><h2>${C.name.toUpperCase()}</h2>Niveau ${P.lv}<div class="xp"><i style="width:${100 * P.xp / (P.lv * 50)}%"></i></div><div class="pts">Points disponibles : ${P.pts}</div>${rows}<p>Armure : −${Math.round(armorPct() * 100)} % de dégâts</p><div class="grid g5">${arm}</div></div>`
    + `<div class="ap"><h2>MOI</h2><canvas id="invpv"></canvas><p>Équipé : ${ITEMS[curItem()].n}</p><p>Apprivoisés : ${tamed.length ? tamed.slice(0, 6).map(d => d.s.n + ' Niv.' + d.lvl).join(', ') : 'aucun'}</p><p>${keyName('inventory')} ou Échap pour fermer</p></div>`;
  const nl = $('invl'); if (nl) nl.scrollTop = keep;
  const pv = $('invpv'), sp = P.spr.d[0]; pv.width = sp.width * 6; pv.height = sp.height * 6; const k = pv.getContext('2d'); k.imageSmoothingEnabled = false; k.drawImage(sp, 0, 0, pv.width, pv.height);
}
function renderSettings() {
  $('keys').innerHTML = Object.keys(LBL).map(a => `<div class="krow"><span>${LBL[a]}</span><button data-a="${a}" class="kb${rebind === a ? ' on' : ''}">${rebind === a ? 'Appuie sur une touche…' : keyName(a)}</button></div>`).join('')
    + '<div class="note">Clique sur une touche puis appuie sur la nouvelle (Échap annule). Souris : clic gauche = utiliser l\'objet équipé (tirer à l\'arc). Molette ou 1-9 : changer d\'objet.</div>';
}
const OVS = { menu: $('menu'), inv: $('inv'), settings: $('settings') };
function openUI(n) { ui = n; for (const k in OVS) OVS[k].classList.toggle('hide', k !== n); if (n === 'inv') renderInv(); if (n === 'settings') renderSettings(); }
function closeUI() { ui = null; for (const k in OVS) OVS[k].classList.add('hide'); }
$('mres').onclick = closeUI; $('minv').onclick = () => openUI('inv'); $('mset').onclick = () => openUI('settings'); $('keysBtn').onclick = () => openUI('settings');
$('kreset').onclick = () => { KEYS = JSON.parse(JSON.stringify(DEF)); saveKeys(); renderSettings(); };
$('kback').onclick = () => { rebind = null; if (state === 'play') openUI('menu'); else closeUI(); };
$('keys').onclick = e => { const a = e.target.dataset && e.target.dataset.a; if (a) { rebind = a; renderSettings(); } };
$('invc').onclick = e => {
  let t = e.target; while (t && t !== $('invc') && !(t.dataset && (t.dataset.k || t.dataset.tab || t.dataset.craft || t.dataset.use))) t = t.parentNode; if (!t || !t.dataset) return; const d = t.dataset;
  if (d.k) spend(d.k); else if (d.tab) { invTab = d.tab; renderInv(); } else if (d.craft) queueCraft(d.craft, +d.m); else if (d.use) { const i = hotbar().indexOf(d.use); if (i >= 0) { P.sel = i; renderInv(); } }
};

// ---------- Entrées ----------
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (rebind) { e.preventDefault(); if (k !== 'escape') setKey(rebind, k); rebind = null; renderSettings(); return; }
  K[k] = 1;
  if (state !== 'play') { if (k === 'escape' && ui) closeUI(); return; }
  const a = actOf(k);
  if (a === 'pause' || k === 'escape') { e.preventDefault(); if (!ui || ui === 'settings') openUI('menu'); else closeUI(); return; }
  if (a === 'inventory') { e.preventDefault(); if (ui === 'inv') closeUI(); else if (!ui) { invTab = 'inv'; openUI('inv'); } return; }
  if (ui) return;
  if (/^[1-9]$/.test(k)) { selectSlot(+k - 1); return; }
  if (a === 'craft') { invTab = 'craft'; openUI('inv'); } else if (a === 'feed') useE(); else if (a === 'narco') narco();
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
});
addEventListener('keyup', e => { K[e.key.toLowerCase()] = 0; });
cv.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) * W / r.width; my = (e.clientY - r.top) * H / r.height; });
cv.addEventListener('mousedown', e => {
  if (state !== 'play' || ui) return;
  const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) * W / r.width; my = (e.clientY - r.top) * H / r.height;
  if (mx > W - 28 && my < 28) { openUI('menu'); return; }
  clickUse();
});
cv.addEventListener('wheel', e => { if (state !== 'play' || ui) return; e.preventDefault(); const h = hotbar().length; P.sel = (curItemIndex() + (e.deltaY > 0 ? 1 : -1) + h) % h; }, { passive: false });
const curItemIndex = () => { curItem(); return P.sel; };

// ---------- Actions ----------
const near = (arr, r) => arr.filter(o => dist(o, P) < r).sort((a, b) => dist(a, P) - dist(b, P))[0];
function gain(x) { P.xp += x; while (P.xp >= P.lv * 50) { P.xp -= P.lv * 50; P.lv++; P.pts++; P.hp = P.max; say('Niveau ' + P.lv + ' ! +1 point (' + keyName('inventory') + ')'); } }
function clickUse() { if (curItem() === 'arc') shoot(); else act(); }
function shoot() {
  if (P.cd > 0) return; const am = have('fleche_tranq') ? 'fleche_tranq' : have('fleche') ? 'fleche' : null;
  if (!am) return say('Plus de flèches (' + keyName('craft') + ' pour en fabriquer)');
  P.cd = .45; take(am); const a = Math.atan2(cam.y + my - P.y + 8, cam.x + mx - P.x);
  shots.push({ x: P.x, y: P.y - 8, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, a, life: .8, dmg: am === 'fleche' ? 10 : 2, tor: am === 'fleche' ? 6 : 40 });
}
function addTor(d, v) {
  d.tor = Math.min(d.torMax, d.tor + v);
  if (d.tor >= d.torMax && !d.ko) { d.ko = true; d.prog = 0; d.aggro = false; say(d.s.n + ' endormi ! Nourris-le (' + keyName('feed') + ')'); }
}
function onKill(d) {
  const m = Math.max(1, Math.ceil(d.s.s * 1.5)), h = Math.round(d.s.s); give('viande', m); if (h > 0) give('peau', h); say(d.s.n + ' tué');
}
function hit(d, dmg, tor) {
  if (d.tame) return; d.hp -= dmg; d.flash = .15;
  if (d.ko) d.prog = Math.max(0, d.prog - 8); else d.aggro = true;   // frapper un dino endormi ruine l'apprivoisement
  addTor(d, tor); if (d.hp <= 0) { dinos.splice(dinos.indexOf(d), 1); onKill(d); gain(10 + d.lvl * 3); spawnWild(); }
}
function place(id) {
  const x = P.x + P.face * 14, y = P.y; if (isW(x, y)) return say('Impossible de poser ça ici');
  P.cd = .5; take(id); structs.push({ id, x, y, q: 0, t: 0 });
  if (id === 'sac_couchage') { P.spawn = { x, y: y + 4 }; say('Point de réapparition défini'); } else say('Feu de camp installé (' + keyName('feed') + ' : cuire de la viande)');
}
function gather(kind, tool) {
  if (kind === 'tree') { give('bois', tool === 'hache' ? 3 : 1); if (tool === 'hache' || Math.random() < .35) give('paille', 1); }
  else if (kind === 'rock') { give('pierre', tool === 'pioche' ? 3 : 1); if (Math.random() < (tool === 'pioche' ? .7 : .25)) give('silex', 1); }
  else give('fibre', 1);
}
function act() {
  if (P.cd > 0) return; const id = curItem(), it = ITEMS[id];
  if (USE[id]) { P.cd = .6; take(id); USE[id](); return; }
  if (it.cat === 'struct') return place(id);
  const w = WPN[id] || WPN.poing; P.cd = .35;
  const d = near(dinos.filter(d => !d.tame), w.rng); if (d) return hit(d, w.dmg * P.dm, w.tor * P.tm);
  const t = near(trees, 24); if (t) { t.hp--; gather('tree', id); if (t.hp <= 0) trees.splice(trees.indexOf(t), 1); return; }
  const r = near(rocks, 24); if (r) { r.hp--; gather('rock', id); if (r.hp <= 0) rocks.splice(rocks.indexOf(r), 1); return; }
  const f = near(tufts, 18); if (f) { f.hp = (f.hp || 2) - 1; gather('tuft', id); if (f.hp <= 0) tufts.splice(tufts.indexOf(f), 1); }
}
function useE() {
  const d = near(dinos.filter(d => d.ko && !d.tame), 30);
  if (d) {
    const k = d.s.diet === 'm' ? (have('viande') ? 'viande' : 'viande_cuite') : 'baie';
    if (!have(k)) return say(d.s.diet === 'm' ? 'Il lui faut de la viande' : 'Il lui faut des baies');
    take(k); d.prog += Math.max(8, 28 / (1 + .1 * (d.lvl - 1))) * (k === 'viande_cuite' ? 1.5 : 1);
    if (d.prog >= 100) { d.tame = true; d.ko = false; d.hp = d.max; d.tor = 0; gain(30 + d.lvl * 8); say(d.s.n + ' apprivoisé !'); }
    return;
  }
  const f = near(structs.filter(s => s.id === 'feu_camp'), 28);
  if (f) { if (!have('viande')) return say('Il faut de la viande crue pour cuisiner'); take('viande'); f.q++; return say('Cuisson en cours…'); }
  const b = bushes.find(b => b.t <= 0 && dist(b, P) < 22);
  if (b) { b.t = 20; give('baie', 2); if (Math.random() < .5) give('baie_narco', 1); return; }
  say('Rien à faire ici');
}
function narco() {
  const d = near(dinos.filter(d => d.ko && !d.tame), 30);
  if (d && have('baie_narco')) { take('baie_narco'); addTor(d, 25); say('Baie narcotique : il dort plus longtemps'); }
}

// ---------- Mise à jour ----------
const cam = { x: 0, y: 0 };
function update(dt) {
  clock += dt * .035;
  const dx = (down('right') ? 1 : 0) - (down('left') ? 1 : 0), dy = (down('down') ? 1 : 0) - (down('up') ? 1 : 0);
  const l = Math.hypot(dx, dy) || 1, sp = P.sp * (P.hp <= 30 ? .6 : 1) * dt;
  P.mv = !!(dx || dy);
  if (P.mv) { P.anim += dt * 8; if (dx) P.face = dx; if (dy) P.dir = dy < 0 ? 'u' : 'd'; }
  const nx = P.x + dx / l * sp, ny = P.y + dy / l * sp;
  if (!blocked(nx, P.y)) P.x = clamp(nx, 8, WS - 8);
  if (!blocked(P.x, ny)) P.y = clamp(ny, 8, WS - 8);
  P.cd -= dt; P.hurt -= dt; if (down('attack')) act();
  P.hp = Math.min(P.max, P.hp + dt * 1.2);
  if (P.hp <= 0) { const sp = P.spawn || { x: WS / 2, y: WS / 2 }; P.x = sp.x; P.y = sp.y; P.hp = P.max; say('Tu es tombé… retour au camp'); }
  bushes.forEach(b => b.t -= dt);

  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    const d = dinos.find(d => !d.tame && Math.hypot(d.x - s.x, d.y - 6 * d.s.s - s.y) < 8 * d.s.s + 3);
    if (d) { shots.splice(i, 1); hit(d, s.dmg, s.tor * P.tm); } else if (s.life <= 0 || blocked(s.x, s.y + 8)) shots.splice(i, 1);
  }

  for (const d of dinos.slice()) {
    d.cd -= dt; d.flash -= dt; d.wt -= dt; d.mv = false;
    if (d.ko) { d.tor -= 2 * dt; if (d.tor <= 0) { d.ko = false; d.tor = 0; d.prog = 0; d.aggro = true; say(d.s.n + ' se réveille !'); } continue; }
    if (!d.tame) d.tor = Math.max(0, d.tor - 3 * dt);
    let tx = null, ty = null, spd = d.s.sp;
    if (d.tame) {
      const foe = dinos.find(o => !o.tame && dist(o, d) < 90);
      if (foe) { tx = foe.x; ty = foe.y; if (dist(foe, d) < 12 * d.s.s && d.cd <= 0) { d.cd = .9; hit(foe, d.s.dmg, 6); } }
      else if (dist(d, P) > 36) { tx = P.x + (d.x < P.x ? -20 : 20); ty = P.y; spd *= 1.3; }
    } else {
      const pd = dist(d, P);
      if (d.aggro || (d.s.aggr && pd < 100)) {
        tx = P.x; ty = P.y; if (pd > 220) d.aggro = false;
        if (pd < 10 * d.s.s + 6 && d.cd <= 0) { d.cd = 1; P.hp -= d.s.dmg * P.fort; P.hurt = .2; }
      } else {
        if (d.wt <= 0) { d.wt = 1 + Math.random() * 3; const a = Math.random() * 6.28, m = Math.random() < .4 ? 0 : 1; d.vx = Math.cos(a) * m; d.vy = Math.sin(a) * m; }
        spd *= .4; tx = d.x + d.vx * 10; ty = d.y + d.vy * 10;
      }
    }
    if (tx !== null && Math.hypot(tx - d.x, ty - d.y) > 4) {
      const a = Math.atan2(ty - d.y, tx - d.x), vx = Math.cos(a), vy = Math.sin(a), nx = d.x + vx * spd * dt, ny = d.y + vy * spd * dt;
      if (!blocked(nx, ny)) { d.x = clamp(nx, 8, WS - 8); d.y = clamp(ny, 8, WS - 8); d.mv = true; d.anim += dt * 7; }
      if (Math.abs(vx) > .2) d.face = vx > 0 ? 1 : -1;
    }
    if (d.tame && d.hp <= 0) dinos.splice(dinos.indexOf(d), 1);
  }
  structs.forEach(f => { if (f.q > 0) { f.t += dt; if (f.t >= 4) { f.t = 0; f.q--; give('viande_cuite', 1); } } });
  for (let i = floats.length - 1; i >= 0; i--) if ((floats[i].life -= dt) <= 0) floats.splice(i, 1);
  while (dinos.filter(d => !d.tame).length < 45) spawnWild();
  cam.x = clamp(P.x - W / 2, 0, WS - W); cam.y = clamp(P.y - H / 2, 0, WS - H);
  for (let i = toasts.length - 1; i >= 0; i--) if ((toasts[i].life -= dt) <= 0) toasts.splice(i, 1);
}

// ---------- Rendu ----------
const FONT = '"Press Start 2P", "Courier New", monospace';
const hud = $('hud'), g2 = hud.getContext('2d');
function hudBegin() {   // le texte est dessiné à la vraie résolution de l'écran : net et lisible
  const r = cv.getBoundingClientRect(), dpr = typeof devicePixelRatio === 'number' ? devicePixelRatio : 1, w = Math.max(1, Math.round(r.width * dpr));
  if (hud.width !== w) { hud.width = w; hud.height = Math.round(w * H / W); }
  g2.setTransform(hud.width / W, 0, 0, hud.width / W, 0, 0); g2.clearRect(0, 0, W, H);
}
const text = (s, x, y, col = '#fff', sz = 8) => {
  g2.font = sz + 'px ' + FONT; g2.globalAlpha = g.globalAlpha; g2.lineJoin = 'round'; g2.lineWidth = Math.max(1.6, sz * .34);
  g2.strokeStyle = '#0a0d18'; g2.strokeText(s, x, y); g2.fillStyle = col; g2.fillText(s, x, y); g2.globalAlpha = 1;
};
const textC = (s, x, y, col, sz = 8) => { g2.font = sz + 'px ' + FONT; text(s, x - g2.measureText(s).width / 2, y, col, sz); };
const rb = (x, y, w, h, c) => { if (w <= 2) return; g.fillStyle = c; g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2); };
const shadow = (x, y, w) => { g.fillStyle = 'rgba(0,0,0,.28)'; const a = w / 2 | 0; g.fillRect(x - a + 2 | 0, y - 2 | 0, w - 4, 1); g.fillRect(x - a | 0, y - 1 | 0, w, 2); g.fillRect(x - a + 2 | 0, y + 1 | 0, w - 4, 1); };
const bar = (x, y, w, v, col) => { R(g, '#000', x - 1, y - 1, w + 2, 4); R(g, col, x, y, w * clamp(v, 0, 1), 2); };
const sprite = (img, x, y, face, sc = 1, alpha = 1) => {
  g.save(); g.globalAlpha = alpha; g.translate(x | 0, y | 0); g.scale(face, 1);
  g.drawImage(img, -Math.round(img.width * sc / 2), -Math.round(img.height * sc), Math.round(img.width * sc), Math.round(img.height * sc)); g.restore();
};

function draw() {
  hudBegin();
  const cx = cam.x | 0, cy = cam.y | 0;
  g.drawImage(bg, cx, cy, W, H, 0, 0, W, H);
  const vis = o => o.x > cx - 40 && o.x < cx + W + 40 && o.y > cy - 20 && o.y < cy + H + 60, items = [];
  const focus = near(dinos.filter(d => !d.tame), 80);
  tufts.filter(vis).forEach(t => items.push([t.y, () => g.drawImage(tuftS, t.x - 8 - cx | 0, t.y - 15 - cy | 0)]));
  structs.filter(vis).forEach(f => items.push([f.y, () => { const x = f.x - cx | 0, y = f.y - cy | 0; shadow(x, y, 14); g.drawImage(ICON[f.id], x - 8, y - 14);
    if (f.id === 'feu_camp') { const fl = Math.floor(performance.now() / 120) % 3; R(g, '#ffe27a', x - 1 + fl % 2, y - 12 - fl, 2, 2); R(g, '#ff8a2a', x - 2, y - 9, 1, 1); if (f.q > 0) bar(x - 8, y - 20, 16, f.t / 4, '#ffa24d'); } }]));
  trees.filter(vis).forEach(t => items.push([t.y, () => { shadow(t.x - cx, t.y - cy, 18); g.drawImage(treeS[(t.x | 0) & 1], t.x - 15 - cx | 0, t.y - 35 - cy | 0); }]));
  rocks.filter(vis).forEach(r => items.push([r.y, () => { shadow(r.x - cx, r.y - cy, 16); g.drawImage(rockS, r.x - 10 - cx | 0, r.y - 12 - cy | 0); }]));
  bushes.filter(vis).forEach(b => items.push([b.y, () => { shadow(b.x - cx, b.y - cy, 14); g.drawImage(bushS[b.t > 0 ? 1 : 0], b.x - 9 - cx | 0, b.y - 12 - cy | 0); }]));
  dinos.filter(vis).forEach(d => items.push([d.y, () => {
    const sc = 1, x = d.x - cx, y = d.y - cy, im = d.s.fr[d.mv ? Math.floor(d.anim) & 1 : 0], h = im.height * sc;
    shadow(x, y, im.width * sc * .8);
    if (d.ko) { g.save(); g.translate(x | 0, y | 0); g.scale(d.face, -1); g.globalAlpha = .85; g.drawImage(im, -Math.round(im.width * sc / 2), 0, Math.round(im.width * sc), Math.round(h)); g.restore(); text('Zz', x - 5, y - h - 2, '#b9a0ff'); }
    else sprite(im, x, y - (d.mv && (Math.floor(d.anim) & 1) ? 1 : 0), d.face, sc, d.flash > 0 ? .5 : 1);
    if (d.tame) text('♥', x - 3, y - h - 6, '#ff6b9a');
    if (d === focus || d.hp < d.max) { bar(x - 10, y - h - 14, 20, d.hp / d.max, '#e04848'); bar(x - 10, y - h - 10, 20, d.tor / d.torMax, '#a070ff'); }
    if (d === focus) { textC(d.s.n + ' Niv.' + d.lvl, x, y - h - 18, '#fff', 7); if (d.ko) bar(x - 10, y - h - 6, 20, d.prog / 100, '#5ad45a'); }
  }]));
  items.push([P.y, () => {
    const im = P.spr[P.dir][P.mv ? Math.floor(P.anim) & 1 : 0], x = P.x - cx, y = P.y - cy;
    shadow(x, y, 10); sprite(im, x, y + 1, P.face, 1, P.hurt > 0 ? .5 : 1);
    const ci = curItem(); if (ITEMS[ci].held) { g.save(); g.translate(x + P.face * 5 | 0, y - 7 | 0); g.scale(P.face, 1); g.rotate(P.cd > 0 ? -.9 + (.45 - P.cd) * 5 : .2); g.drawImage(ICON[ci], -3, -15); g.restore(); }
  }]);
  items.sort((a, b) => a[0] - b[0]).forEach(i => i[1]());
  shots.forEach(s => { g.save(); g.translate(s.x - cx | 0, s.y - cy | 0); g.rotate(s.a); g.drawImage(dartS, -3, -1); g.restore(); });

  // cycle jour / nuit (le temps passe comme dans ARK)
  const night = clamp(-Math.sin(clock) * .9, 0, .55);
  if (night > 0) {   // la nuit s'éclaire près des feux de camp et avec une torche
    nctx.globalCompositeOperation = 'source-over'; nctx.clearRect(0, 0, W, H); nctx.fillStyle = `rgba(8,16,60,${night})`; nctx.fillRect(0, 0, W, H); nctx.globalCompositeOperation = 'destination-out';
    const lights = structs.filter(f => f.id === 'feu_camp').map(f => [f.x - cx, f.y - cy - 6, 95]); if (curItem() === 'torche') lights.push([P.x - cx, P.y - cy - 8, 80]);
    for (const L of lights) { const gr = nctx.createRadialGradient(L[0], L[1], 4, L[0], L[1], L[2]); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); nctx.fillStyle = gr; nctx.fillRect(L[0] - L[2], L[1] - L[2], L[2] * 2, L[2] * 2); }
    nctx.globalCompositeOperation = 'source-over'; g.drawImage(nc, 0, 0);
  }

  // ATH compact
  const hh = (6 + clock / 6.283 * 24) % 24 | 0, mm = (clock / 6.283 * 24 * 60) % 60 | 0, day = Math.floor(clock / 6.283) + 1, hw = 72, hpw = Math.round(hw * clamp(P.hp / P.max, 0, 1));
  text(C.name, 6, 10, '#fff', 7); text('Niv.' + P.lv, 6, 20, '#ffd54a', 6);
  rb(40, 12, hw + 2, 9, '#2a1020'); rb(41, 13, hpw, 7, '#f0606c'); textC(`${Math.ceil(P.hp)}/${P.max}`, 41 + hw / 2, 19.5, '#fff', 6);
  R(g, '#10182a', 41, 23, hw, 2); R(g, '#4fc3f7', 41, 23, hw * P.xp / (P.lv * 50), 2);
  if (P.pts > 0) text(`+${P.pts} point${P.pts > 1 ? 's' : ''} (${keyName('inventory')})`, 6, 33, '#9be59b', 6);
  textC(`${hh}:${String(mm).padStart(2, '0')}`, W / 2, 13, '#fff', 9); textC(`Jour ${day}${night > .2 ? ' · nuit' : ''}`, W / 2, 21, '#a9bcff', 6);
  rb(W - 24, 6, 18, 18, '#e8f0ff'); rb(W - 23, 7, 16, 16, '#12162a'); R(g, '#e8f0ff', W - 19, 11, 3, 8); R(g, '#e8f0ff', W - 14, 11, 3, 8);
  const hb = hotbar(), sw = 20, x0 = (W - (hb.length * (sw + 3) - 3)) / 2 | 0, sel = curItem();   // barre : objets équipables que tu possèdes
  hb.forEach((id, i) => { const x = x0 + i * (sw + 3), y = H - 26; rb(x - 1, y - 1, sw + 2, sw + 2, id === sel ? '#f08a3c' : '#3a4458'); rb(x, y, sw, sw, '#12162a'); g.drawImage(ICON[id], x + 2, y + 2, 16, 16); if (i < 9) text(String(i + 1), x + 1, y + 6, '#cfd8dc', 5); if (id !== 'poing' && !ITEMS[id].held) text(String(have(id)), x + 12, y + 19, '#fff', 6); });
  const rs = Object.keys(P.inv).filter(id => ITEMS[id] && !ITEMS[id].hot && ITEMS[id].cat !== 'armor'), rx = (W - rs.length * 30) / 2 | 0;   // ressources et munitions
  rs.forEach((id, i) => { g.drawImage(ICON[id], rx + i * 30, H - 46); text(String(have(id)), rx + i * 30 + 17, H - 34, '#ffe9a8', 6); });
  if (curItem() === 'arc') text('Clic : tirer', x0, H - 29, '#cfd8dc', 5);
  toasts.forEach((t, i) => { g.globalAlpha = Math.min(1, t.life); textC(t.t, W / 2, 40 + i * 10, '#fff', 8); g.globalAlpha = 1; });
  floats.forEach(f => text(f.t, f.x - cx - f.t.length * 1.5, f.y - cy - (1.2 - f.life) * 14, f.c, 6));
  g.strokeStyle = '#fff'; g.strokeRect(mx - 3, my - 3, 6, 6);
  if (ui) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, W, H); }
}

function start() {
  readC(); const B = BUILD[C.build];
  Object.assign(P, { x: WS / 2, y: WS / 2, hp: B.hp, max: B.hp, sp: 80 * B.sp, dm: B.dm, lv: 1, xp: 0, inv: { baie: 3 }, sel: 0, armor: {}, spawn: null, face: 1, dir: 'd', anim: 0, cd: 0, hurt: 0, mv: false,
    spr: { d: [charSprite(C, 'd', 0), charSprite(C, 'd', 1)], u: [charSprite(C, 'u', 0), charSprite(C, 'u', 1)] } });
  structs.length = 0; craftQ.length = 0; floats.length = 0;
  P.B = B; P.st = { hp: 0, spd: 0, mel: 0, fort: 0, craft: 0, tor: 0 }; P.pts = 0; applyStats(); P.hp = P.max;
  dinos.length = 0; for (let i = 0; i < 45; i++) spawnWild();
  $('creator').classList.add('hide'); state = 'play'; last = performance.now();
  say('Frappe les arbres, les rochers et l\'herbe haute, puis fabrique ton équipement (' + keyName('craft') + ')'); requestAnimationFrame(loop);
}
function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; if (!ui) update(dt); tickCraft(dt); if (ui === 'inv' && craftQ.length && now - lastInvR > 300) { lastInvR = now; renderInv(); } draw(); requestAnimationFrame(loop); }
