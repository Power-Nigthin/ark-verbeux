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

function charSprite(C, dir, fr, o) {
  const sk = SKIN[C.skin], hc = HAIR[C.hairc], ec = EYE[C.eyec], w = [6, 8, 10][C.build], x0 = 8 - w / 2, up = dir === 'u';
  const PS = !!o; o = o || {}; const lean = o.lean || 0, bb = o.b || 0, cr = o.crouch || 0, LL = o.ll || [0, 0], LR = o.lr || [0, 0], AL = o.al || [0, 5], AR = o.ar || [0, 5];
  const cvp = mk(PS ? 24 : 16, PS ? 28 : 24, k => {
    if (PS) k.translate(4, 3);
    if (!PS) { R(k, '#6b4a2a', 5, 17, 2, 6 - fr); R(k, '#6b4a2a', 9, 17, 2, 5 + fr); R(k, '#3a2a1a', 5, 22 - fr, 2, 1); R(k, '#3a2a1a', 9, 21 + fr, 2, 1); }
    else { R(k, '#6b4a2a', 5 + LL[0], 17 + cr, 2, Math.max(1, 6 - LL[1] - cr)); R(k, '#6b4a2a', 9 + LR[0], 17 + cr, 2, Math.max(1, 6 - LR[1] - cr)); R(k, '#3a2a1a', 5 + LL[0], 22 - LL[1], 2, 1); R(k, '#3a2a1a', 9 + LR[0], 22 - LR[1], 2, 1); k.translate(lean, bb + cr); }
    R(k, '#8a6a3a', x0, 9, w, 9); R(k, '#6e5230', x0, 15, w, 3); R(k, '#4a3220', x0, 14, w, 1);
    if (C.sex === 0) R(k, sk, x0 + 1, 9, w - 2, 4);
    if (!PS) { R(k, sk, x0 - 1, 10 + fr, 1, 5); R(k, sk, x0 + w, 11 - fr, 1, 5); } else { arm(k, x0 - 1, 10, x0 - 1 + AL[0], 10 + AL[1], sk); arm(k, x0 + w, 10, x0 + w + AR[0], 10 + AR[1], sk); }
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
  });
  const res = outline(cvp); if (PS) res.hand = [4 + x0 + w + AR[0] + lean + 1 - 13, 3 + 10 + AR[1] + bb + cr + 1 - 30]; return res;
}
function preview() {
  readC(); const s = charSprite(C, 'd', 0), p = $('pv'), k = p.getContext('2d');
  k.imageSmoothingEnabled = false; k.fillStyle = '#3a7031'; k.fillRect(0, 0, p.width, p.height);
  k.drawImage(s, 0, 0, s.width * 4, s.height * 4); $('info').textContent = BUILD[C.build].n;
}
function readC() { C.name = ($('name').value.trim() || 'Survivant').slice(0, 16); IDS.forEach(i => C[i] = +$(i).value); }
[...IDS, 'name'].forEach(i => $(i).addEventListener('input', preview));
$('rnd').onclick = () => { IDS.forEach(i => { const e = $(i), m = e.tagName === 'SELECT' ? e.options.length - 1 : +e.max; e.value = Math.round(Math.random() * m); }); preview(); };
$('go').onclick = () => { if (hasSave() && !confirm('Une sauvegarde existe : une nouvelle partie la remplacera. Continuer ?')) return; start(); };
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
  im.onload = () => { SP[k].fr = [0, 1].map(f => mk(w, d.h, c => c.drawImage(im, f * w, 0, w, d.h, 0, 0, w, d.h))); buildAnims(k); };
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
  coffre: k => { poly(k, [[1, 6], [12, 6], [12, 12], [1, 12]], PL.w); poly(k, [[1, 3], [12, 3], [12, 6], [1, 6]], PL.wl); R(k, '#8a929c', 3, 3, 1, 9); R(k, '#8a929c', 9, 3, 1, 9); R(k, '#e9c88a', 2, 3, 9, 1); R(k, '#ffd54a', 6, 5, 2, 3); R(k, '#5a3a1e', 1, 11, 11, 1); },
  selle: k => { poly(k, [[1, 4], [12, 4], [13, 8], [0, 8]], PL.h); ell(k, 6.5, 4, 4.5, 2.2, PL.h); lin(k, 3, 8, 3, 12, 1.5, PL.dk); lin(k, 10, 8, 10, 12, 1.5, PL.dk); R(k, '#c9a227', 2, 12, 3, 1); R(k, '#c9a227', 9, 12, 3, 1); R(k, '#e8d8a8', 3, 6, 7, 1); },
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
 ['fibre', 'Fibre', 'res', 'Herbe haute.'], ['paille', 'Paille', 'res', 'Arbres (surtout avec une hache).'], ['peau', 'Peau', 'res', 'Dinosaures tués.'], ['viande', 'Viande crue', 'cons', 'Dinosaures tués. Nourrit les carnivores. Se mange (nourriture +15).'],
 ['viande_cuite', 'Viande cuite', 'cons', 'Nourriture +40, soigne 15 PV. Se cuit sur un feu de camp.'], ['baie', 'Baies', 'cons', 'Buissons. Nourrit les herbivores. Se mange (nourriture +6, eau +3).'], ['baie_narco', 'Baies narcotiques', 'res', 'Buissons. Garde un dino endormi.'],
 ['narcotique', 'Narcotique', 'res', 'Sert aux flèches tranquillisantes.'], ['bandage', 'Bandage', 'cons', 'Soigne 25 PV.'],
 ['gourdin', 'Gourdin', 'weapon', 'Assomme bien : beaucoup de torpeur.'], ['lance', 'Lance', 'weapon', 'Dégâts élevés, grande allonge.'], ['pioche', 'Pioche', 'tool', 'Pierre et silex x3.'], ['hache', 'Hache', 'tool', 'Bois x3 et paille.'],
 ['arc', 'Arc', 'weapon', 'Clic : tire des flèches.'], ['torche', 'Torche', 'tool', 'Éclaire la nuit.'], ['fleche', 'Flèche', 'ammo', 'Munition de l\'arc.'], ['fleche_tranq', 'Flèche tranquillisante', 'ammo', 'Beaucoup de torpeur.'],
 ['casque', 'Bonnet de peau', 'armor', 'Armure : −4 % dégâts.', { arm: .04 }], ['chemise', 'Chemise de peau', 'armor', 'Armure : −10 % dégâts.', { arm: .10 }], ['pantalon', 'Pantalon de peau', 'armor', 'Armure : −8 % dégâts.', { arm: .08 }],
 ['gants', 'Gants de peau', 'armor', 'Armure : −3 % dégâts.', { arm: .03 }], ['bottes', 'Bottes de peau', 'armor', 'Armure : −4 % dégâts.', { arm: .04 }],
 ['feu_camp', 'Feu de camp', 'struct', 'Espace : l\'installer. E : cuire de la viande. Éclaire la nuit.'], ['sac_couchage', 'Sac de couchage', 'struct', 'Espace : l\'installer. Point de réapparition.'],
 ['coffre', 'Coffre', 'struct', 'Espace : le poser. E : l\'ouvrir et y ranger des objets.'], ['selle', 'Selle', 'tool', 'Espace près d\'un dino apprivoisé : le seller. Puis monte dessus.'],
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
  { id: 'coffre', time: 4, cost: { bois: 12, pierre: 4, fibre: 6 } }, { id: 'selle', time: 5, cost: { peau: 10, fibre: 8, bois: 3 } },
];
const WPN = { poing: { dmg: 3, tor: 8, rng: 26 }, gourdin: { dmg: 6, tor: 14, rng: 28 }, lance: { dmg: 12, tor: 6, rng: 40 }, hache: { dmg: 8, tor: 8, rng: 28 }, pioche: { dmg: 5, tor: 6, rng: 28 }, torche: { dmg: 3, tor: 4, rng: 26 }, arc: { dmg: 2, tor: 6, rng: 24 } };
const eat = (f, w, h, msg) => () => { P.food = Math.min(P.maxFood, P.food + f); P.water = Math.min(P.maxWat, P.water + w); P.hp = Math.min(P.max, P.hp + h); say(msg); };
const USE = { viande_cuite: eat(40, 0, 15, 'Miam ! Nourriture +40'), viande: eat(15, 0, 0, 'Viande crue : nourriture +15'), baie: eat(6, 3, 0, 'Nourriture +6, eau +3'), bandage: () => { P.hp = Math.min(P.max, P.hp + 25); say('+25 PV'); } };
const structs = [], floats = [], craftQ = [], nc = mk(W, H, () => {}), nctx = nc.getContext('2d');
const have = id => P.inv[id] || 0;
const pop = (t, c) => { const n = floats.filter(f => f.life > .95).length; floats.push({ t, x: P.x, y: P.y - 18 - n * 8, c: c || '#fff', life: 1.2 }); };
const give = (id, n = 1, src) => { P.inv[id] = have(id) + n; if (src) flies.push({ id, x: src.x, y: src.y - 10, t: 0, dur: .5 }); pop('+' + n + ' ' + ITEMS[id].n, '#ffe9a8'); };
const take = (id, n = 1) => { P.inv[id] = have(id) - n; if (P.inv[id] <= 0) delete P.inv[id]; };
const HOT_ORDER = ['gourdin', 'lance', 'pioche', 'hache', 'arc', 'torche', 'feu_camp', 'sac_couchage', 'coffre', 'selle', 'viande_cuite', 'bandage', 'viande', 'baie'];
const hotbar = () => ['poing', ...HOT_ORDER.filter(id => have(id) > 0)];
const curItem = () => { const h = hotbar(); P.sel = clamp(P.sel | 0, 0, h.length - 1); return h[P.sel]; };
const selectSlot = i => { const h = hotbar(); if (i < h.length) { P.sel = i; selPop = 1; } };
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
  fxCraft(q.id); if (ui === 'inv') renderInv();
}

// ---------- Effets et animations ----------
const parts = [], rings = [], dying = [], flies = [], fallen = [], banners = [], shaking = [], slashes = [], ffs = [];
let shake = 0, redFlash = 0, hpFlash = 0, selPop = 0, leafT = 0;
const rr = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const wmap = new Map(), whiteOf = im => { if (!wmap.has(im)) wmap.set(im, mk(im.width, im.height, k => { k.drawImage(im, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#fff'; k.fillRect(0, 0, im.width, im.height); })); return wmap.get(im); };
function emit(x, y, n, o) {   // émet n particules
  for (let i = 0; i < n; i++) {
    const a = o.a !== undefined ? o.a + rr(-(o.sp || 0), o.sp || 0) : rr(0, 6.283), v = rr(o.v0 || 20, o.v1 || 60), l = rr(o.l0 || .4, o.l1 || .8);
    parts.push({ x: x + rr(-(o.jx || 0), o.jx || 0), y: y + rr(-(o.jy || 0), o.jy || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v + (o.up || 0), g: o.g === undefined ? 120 : o.g, life: l, max: l,
      c: Array.isArray(o.c) ? pick(o.c) : (o.c || '#fff'), sz: o.sz || 1, kind: o.kind || 'sq', rot: rr(0, 6.28), vr: rr(-8, 8), top: !!o.top, dr: o.dr || 0, sw: rr(0, 6.28) });
  }
}
const popAt = (x, y, t, c) => floats.push({ t, x, y, c: c || '#fff', life: 1.2 });
const wob = (o, s) => { o.sw = s; o.fl = .12; if (!shaking.includes(o)) shaking.push(o); };
const ring = (x, y, r0, r1, c, life) => rings.push({ x, y, r0, r1, c, t: 0, life: life || .5 });
const LEAF = ['#6cc45a', '#4ea840', '#8ccf5a', '#38893a'], CHIP = ['#8a5a2b', '#a8743c', '#5a3a1e', '#d9b27a'], STONE = ['#8a929c', '#b5bcc4', '#5b626b'], SPARK = ['#fff3b0', '#ffd54a', '#fff'];
const fxTree = t => { wob(t, 1); emit(t.x + rr(-9, 9), t.y - 27, 4, { c: LEAF, kind: 'leaf', v0: 8, v1: 30, a: 1.57, sp: 1.2, g: 30, l0: .9, l1: 1.5 }); emit(t.x + P.face * -3, t.y - 9, 4, { c: CHIP, v0: 30, v1: 70, a: P.face > 0 ? 3.6 : -.45, sp: .7, up: -30, g: 220, l0: .3, l1: .55 }); shake = Math.max(shake, .15); };
const fxTreeFall = t => { fallen.push({ kind: 'tree', img: treeS[(t.x | 0) & 1], x: t.x, y: t.y, t: 0, dir: P.x < t.x ? 1 : -1 }); emit(t.x, t.y - 20, 14, { c: LEAF, kind: 'leaf', v0: 15, v1: 55, g: 40, l0: 1, l1: 1.8 }); emit(t.x, t.y - 4, 8, { c: CHIP, v0: 40, v1: 90, a: -1.57, sp: 1.2, g: 220, l0: .4, l1: .7 }); emit(t.x, t.y, 5, { c: '#cdbf9a', kind: 'smoke', sz: 3, v0: 6, v1: 20, g: -6, l0: .5, l1: .9 }); shake = Math.max(shake, .5); };
const fxRock = (r, tool) => { wob(r, .8); emit(r.x, r.y - 7, 4, { c: STONE, v0: 30, v1: 70, a: -1.57, sp: 1.2, g: 220, l0: .3, l1: .5 }); if (tool === 'pioche') { emit(r.x, r.y - 7, 8, { c: SPARK, v0: 50, v1: 110, a: -1.57, sp: 1.4, g: 260, l0: .2, l1: .4, top: true }); ring(r.x, r.y - 7, 1, 7, '#fff3b0', .18); } shake = Math.max(shake, .12); };
const fxRockBreak = r => { fallen.push({ kind: 'rock', img: rockS, x: r.x, y: r.y, t: 0 }); emit(r.x, r.y - 6, 14, { c: STONE, v0: 30, v1: 90, a: -1.57, sp: 1.6, g: 240, l0: .4, l1: .7 }); emit(r.x, r.y - 4, 6, { c: '#b5bcc4', kind: 'smoke', sz: 3, v0: 6, v1: 22, g: -6, l0: .5, l1: .9 }); shake = Math.max(shake, .4); };
const fxTuft = f => { wob(f, 1); emit(f.x, f.y - 8, 5, { c: ['#5cc050', '#2f7a2f', '#9bd860'], v0: 15, v1: 45, a: -1.57, sp: 1, g: 120, l0: .3, l1: .6 }); };
const fxBush = b => { wob(b, 1); emit(b.x, b.y - 8, 7, { c: ['#d9467a', '#7a3fc0', '#9a5ce0'], v0: 25, v1: 65, a: -1.57, sp: 1, g: 180, l0: .4, l1: .7, sz: 2 }); emit(b.x, b.y - 8, 4, { c: LEAF, kind: 'leaf', v0: 10, v1: 30, g: 40, l0: .7, l1: 1.2 }); };
const fxHit = (d, dmg) => {
  const h = d.s.fr[0].height, a = Math.atan2(d.y - P.y, d.x - P.x); d.sq = .15; if (!d.atk && !d.ko) d.hurtT = .3; d.kx = Math.cos(a) * 55 / Math.max(1, d.s.s * .8); d.ky = Math.sin(a) * 30 / Math.max(1, d.s.s * .8);
  popAt(d.x, d.y - h - 4, '-' + Math.max(1, Math.round(dmg)), '#ff8a7a'); emit(d.x, d.y - h * .55, 5, { c: SPARK, v0: 40, v1: 90, a: a, sp: 1, g: 200, l0: .15, l1: .3, top: true });
  emit(d.x, d.y - h * .55, 4, { c: ['#d04040', '#a02828'], v0: 25, v1: 70, a: a, sp: 1.2, g: 250, l0: .3, l1: .5 }); shake = Math.max(shake, .2 + Math.min(.3, d.s.s * .08));
};
const fxKill = d => { const h = d.s.fr[0].height; dying.push({ im: d.s.an ? d.s.an.fall[4] : d.s.fr[0], x: d.x, y: d.y, face: d.face, t: 0 }); for (let i = 0; i < 8; i++) emit(d.x + rr(-12, 12) * d.s.s * .5, d.y - rr(2, h * .8), 1, { c: ['#e8e8e8', '#bfc6cc'], kind: 'smoke', sz: 3 + d.s.s, v0: 5, v1: 25, g: -10, l0: .6, l1: 1.1 }); emit(d.x, d.y - h * .5, 10, { c: SPARK, kind: 'star', v0: 30, v1: 80, g: 60, l0: .5, l1: .9, top: true }); shake = Math.max(shake, .5); };
const fxKO = d => { ring(d.x, d.y - 8, 2, 22 + d.s.s * 6, '#b98aff', .6); emit(d.x, d.y - d.s.fr[0].height * .6, 8, { c: ['#b98aff', '#e0c8ff', '#fff'], kind: 'star', v0: 20, v1: 60, g: 30, l0: .6, l1: 1, top: true }); };
const fxFeed = d => { d.bowT = .6; emit(d.x + rr(-6, 6), d.y - d.s.fr[0].height * .6, 2, { c: '#ff6b9a', kind: 'heart', v0: 8, v1: 20, a: -1.57, sp: .5, g: -14, l0: .9, l1: 1.3, top: true }); emit(d.x, d.y - 8, 4, { c: ['#d8a060', '#8a5a2b'], v0: 15, v1: 40, a: -1.57, sp: 1, g: 150, l0: .3, l1: .5 }); };
const fxTame = d => { const y = d.y - d.s.fr[0].height * .5; ring(d.x, y, 3, 40, '#ff9fc0', .7); ring(d.x, y, 1, 28, '#ffe27a', .9); emit(d.x, y, 14, { c: '#ff6b9a', kind: 'heart', v0: 20, v1: 60, g: -10, l0: 1, l1: 1.6, top: true }); emit(d.x, y, 14, { c: SPARK, kind: 'star', v0: 30, v1: 90, g: 40, l0: .6, l1: 1.1, top: true }); banners.push({ txt: d.s.n + ' apprivoisé !', sub: 'Il te suit maintenant', t: 0, c: '#ff9fc0' }); };
const fxLevel = () => { ring(P.x, P.y - 8, 2, 40, '#ffd54a', .7); ring(P.x, P.y - 8, 2, 26, '#fff3b0', .5); emit(P.x, P.y - 10, 18, { c: SPARK, kind: 'star', v0: 30, v1: 90, a: -1.57, sp: 1.6, g: 60, l0: .7, l1: 1.3, top: true }); banners.push({ txt: 'NIVEAU ' + P.lv + ' !', sub: '+1 point à répartir', t: 0, c: '#ffd54a' }); shake = Math.max(shake, .3); };
const fxCraft = id => { emit(P.x, P.y - 12, 10, { c: SPARK, kind: 'star', v0: 20, v1: 55, g: -10, l0: .6, l1: 1, top: true }); ring(P.x, P.y - 8, 2, 16, '#7fe3f5', .4); flies.push({ id, x: P.x, y: P.y - 22, t: 0, dur: 1, rise: true }); };
const fxHeal = () => { emit(P.x, P.y - 10, 8, { c: ['#5ad45a', '#9be59b'], kind: 'star', v0: 15, v1: 40, a: -1.57, sp: 1, g: -20, l0: .7, l1: 1.1, top: true }); ring(P.x, P.y - 8, 2, 14, '#5ad45a', .4); };
const fxHurt = (d, dmg) => { redFlash = .35; shake = Math.max(shake, .8); const a = Math.atan2(P.y - d.y, P.x - d.x); d.lg = .2; if (!blocked(P.x + Math.cos(a) * 7, P.y + Math.sin(a) * 7)) { P.x += Math.cos(a) * 7; P.y += Math.sin(a) * 7; }
  popAt(P.x, P.y - 26, '-' + Math.max(1, Math.round(dmg)), '#ff4a4a'); emit(P.x, P.y - 10, 6, { c: ['#d04040', '#a02828'], v0: 30, v1: 80, a: a, sp: 1.2, g: 250, l0: .3, l1: .55 }); };
function updateFx(dt) {
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; if ((p.life -= dt) <= 0) { parts.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.kind === 'leaf') p.x += Math.sin(p.sw + p.life * 6) * 10 * dt; }
  [rings, dying, flies, fallen, slashes].forEach(a => { for (let i = a.length - 1; i >= 0; i--) { a[i].t += dt; if (a[i].t > (a[i].life || a[i].dur || (a === fallen ? .8 : a === dying ? .6 : .2))) { if (a === fallen && a[i].kind === 'tree') emit(a[i].x, a[i].y - 8, 6, { c: '#cdbf9a', kind: 'smoke', sz: 3, v0: 5, v1: 18, g: -6, l0: .4, l1: .8 }); a.splice(i, 1); } } });
  if (banners.length && (banners[0].t += dt) > 2.2) banners.shift();
  for (let i = shaking.length - 1; i >= 0; i--) { const o = shaking[i]; o.sw = Math.max(0, o.sw - dt * 2.6); o.fl = Math.max(0, (o.fl || 0) - dt); if (!o.sw && !o.fl) shaking.splice(i, 1); }
  shake = Math.max(0, shake - dt * 3); redFlash = Math.max(0, redFlash - dt); hpFlash = Math.max(0, hpFlash - dt); selPop = Math.max(0, selPop - dt * 5);
  if (P.hp < (P.hpPrev || P.hp) - .2) hpFlash = .3; P.hpPrev = P.hp;
  if (P.mv && ((P.dt2 = (P.dt2 || 0) - dt) <= 0)) { P.dt2 = .17; emit(P.x + rr(-3, 3), P.y - 1, 1, { c: ['#cdbf9a', '#b5a780'], kind: 'smoke', sz: 1.4, v0: 2, v1: 9, a: -1.57, sp: 1.2, g: -8, l0: .3, l1: .5 }); }
  for (const d of dinos) {
    if (d.sq > 0) d.sq -= dt; if (d.lg > 0) d.lg -= dt;
    if (d.kx || d.ky) { const nx = d.x + d.kx * dt, ny = d.y + d.ky * dt; if (!blocked(nx, ny)) { d.x = nx; d.y = ny; } d.kx *= 1 - 8 * dt; d.ky *= 1 - 8 * dt; if (Math.abs(d.kx) < 1 && Math.abs(d.ky) < 1) d.kx = d.ky = 0; }
    if (d.ko && ((d.zt = (d.zt || 0) - dt) <= 0)) { d.zt = .9; emit(d.x + 6, d.y - d.s.fr[0].height - 2, 1, { c: '#c8b0ff', kind: 'z', v0: 4, v1: 8, a: -1.2, g: -6, l0: 1.4, l1: 1.8, top: true }); }
    if (d.mv && d.s.s >= 2 && ((d.stt = (d.stt || 0) - dt) <= 0)) { d.stt = .5; const pd = dist(d, P); emit(d.x, d.y - 1, 3, { c: '#cdbf9a', kind: 'smoke', sz: 2.4, v0: 5, v1: 20, g: -6, l0: .4, l1: .8 }); if (pd < 220) shake = Math.max(shake, .55 * (1 - pd / 220)); }
  }
  for (const f of structs) if (f.id === 'feu_camp') {
    if ((f.et = (f.et || 0) - dt) <= 0) { f.et = f.q > 0 ? .03 : .07; emit(f.x + rr(-3, 3), f.y - 9, 1, { c: ['#ffd54a', '#ff8a2a', '#ff5a2a'], v0: 3, v1: 12, a: -1.57, sp: .7, g: -22, l0: .7, l1: 1.3, top: true }); }
    if ((f.st = (f.st || 0) - dt) <= 0) { f.st = .45; emit(f.x + rr(-2, 2), f.y - 14, 1, { c: '#aab', kind: 'smoke', sz: 2.4, v0: 3, v1: 8, a: -1.57, sp: .4, g: -14, l0: 1, l1: 1.7 }); }
  }
  for (const f of ffs) { f.ph += dt * 2; f.a += rr(-1, 1) * dt * 2; f.x += Math.cos(f.a) * 9 * dt; f.y += (Math.sin(f.ph * .6) * 6 + Math.sin(f.a) * 5) * dt; if (f.x < cam.x - 30 || f.x > cam.x + W + 30 || f.y < cam.y - 30 || f.y > cam.y + H + 30) { f.x = cam.x + rr(0, W); f.y = cam.y + rr(0, H); } }
  if ((leafT -= dt) <= 0) { leafT = rr(.5, 1.1); const vt = trees.filter(t => Math.abs(t.x - cam.x - W / 2) < W / 2 && Math.abs(t.y - cam.y - H / 2) < H / 2 + 30); if (vt.length) { const t = pick(vt); emit(t.x + rr(-9, 9), t.y - 26 + rr(-4, 4), 1, { c: LEAF, kind: 'leaf', v0: 2, v1: 8, g: 12, l0: 2.2, l1: 3.4 }); } }
}
function drawParts(cx, cy, top) {
  for (const p of parts) {
    if (p.top !== top) continue; const x = p.x - cx, y = p.y - cy; if (x < -10 || x > W + 10 || y < -10 || y > H + 10) continue; g.globalAlpha = Math.min(1, p.life / (p.max * .5));
    if (p.kind === 'sq') R(g, p.c, x | 0, y | 0, p.sz, p.sz);
    else if (p.kind === 'leaf') { g.save(); g.translate(x, y); g.rotate(p.rot); g.fillStyle = p.c; g.fillRect(-1.5, -1, 3, 2); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-1.5, -1, 1, 1); g.restore(); }
    else if (p.kind === 'smoke') { g.fillStyle = p.c; g.globalAlpha *= .5; g.beginPath(); g.arc(x, y, p.sz + (1 - p.life / p.max) * p.sz * 1.6, 0, 6.283); g.fill(); }
    else if (p.kind === 'star') { R(g, p.c, x - 1 | 0, y | 0, 3, 1); R(g, p.c, x | 0, y - 1 | 0, 1, 3); }
    else if (p.kind === 'heart') { [[1, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [2, 2], [3, 2], [2, 3]].forEach(a => R(g, p.c, (x | 0) + a[0] - 2, (y | 0) + a[1], 1, 1)); }
    else if (p.kind === 'z') text('z', x, y, p.c, 6 + (1 - g.globalAlpha) * 3);
  }
  g.globalAlpha = 1;
}
function drawFxWorld(cx, cy) {
  fallen.forEach(f => { const k = f.t / .8; g.save(); g.translate(f.x - cx, f.y - cy);
    if (f.kind === 'tree') { g.rotate(k * k * 1.45 * f.dir); g.globalAlpha = k > .7 ? 1 - (k - .7) / .3 : 1; g.drawImage(f.img, -15, -35); } else { g.scale(1 - k * .45, 1 - k * .45); g.globalAlpha = 1 - k; g.drawImage(f.img, -10, -12); } g.restore(); });
  dying.forEach(f => { const k = f.t / .6, w = f.im.width, h = f.im.height; g.save(); g.translate(f.x - cx | 0, f.y - cy - k * 8 | 0); g.scale(f.face, 1 - k * .15); g.globalAlpha = 1 - k; g.drawImage(f.im, -Math.round(w / 2), -h); if (k < .35) { g.globalAlpha = (1 - k / .35) * .8; g.drawImage(whiteOf(f.im), -Math.round(w / 2), -h); } g.restore(); });
  flies.forEach(f => { const u = f.t / f.dur; let x, y, a = 1; if (f.rise) { x = f.x; y = f.y - u * 16; a = u > .7 ? 1 - (u - .7) / .3 : 1; } else { const e = u * u; x = f.x + (P.x - f.x) * e; y = f.y + (P.y - 10 - f.y) * e - Math.sin(u * Math.PI) * 12; a = u > .85 ? 1 - (u - .85) / .15 : 1; }
    g.globalAlpha = a; g.drawImage(ICON[f.id], x - 8 - cx | 0, y - 8 - cy | 0); g.globalAlpha = 1; });
  rings.forEach(r => { if (r.t < 0) return; const u = r.t / r.life, e = 1 - (1 - u) * (1 - u); g.strokeStyle = r.c; g.globalAlpha = 1 - u; g.lineWidth = 1.5; g.beginPath(); g.arc(r.x - cx, r.y - cy, r.r0 + (r.r1 - r.r0) * e, 0, 6.283); g.stroke(); g.globalAlpha = 1; });
  slashes.forEach(s => { if (s.t < 0) return; const u = s.t / .16; g.save(); g.translate(s.x - cx + s.face * 6, s.y - cy); g.scale(s.face, 1); g.strokeStyle = `rgba(255,255,255,${1 - u})`; g.lineWidth = 2.4 * (1 - u * .6) + .4; g.beginPath(); g.arc(0, 0, 12 + u * 5, -1 + u * .7, .9 + u * .7); g.stroke(); g.restore(); });
}
function drawFireflies(cx, cy, night) {
  if (night < .25) return; g.globalCompositeOperation = 'lighter';
  for (const f of ffs) { const x = f.x - cx, y = f.y - cy, a = .3 + .3 * Math.sin(f.ph * 3); g.fillStyle = '#d8ff6a'; g.globalAlpha = a * Math.min(1, (night - .2) * 4); g.beginPath(); g.arc(x, y, 3, 0, 6.283); g.fill(); g.globalAlpha = Math.min(1, (night - .2) * 4); R(g, '#fff', x | 0, y | 0, 1, 1); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}

// ---------- Survie : poids et icônes d'état (comme dans ARK) ----------
const WEIGHT = { bois: .5, pierre: .6, silex: .2, fibre: .1, paille: .1, peau: .5, viande: 1, viande_cuite: .6, baie: .1, baie_narco: .1, narcotique: .2, bandage: .2, gourdin: 2, lance: 2, pioche: 2, hache: 2, arc: 2, torche: 1, fleche: .1, fleche_tranq: .15, casque: 1, chemise: 2, pantalon: 2, gants: .5, bottes: 1, feu_camp: 6, sac_couchage: 5, coffre: 8, selle: 4 };
const weight = () => Object.keys(P.inv).reduce((s, id) => s + have(id) * (WEIGHT[id] || .2), 0) + Object.values(P.armor).reduce((s, id) => s + (WEIGHT[id] || 1), 0);
const SIP = { r: mkp('#e8505b'), y: mkp('#ffd54a'), b: mkp('#4fa8ff'), g: mkp('#b8c4cc') };
const SI = {
  hp: outline(mk(10, 10, k => { ell(k, 3, 3.5, 2.7, 2.7, SIP.r); ell(k, 7, 3.5, 2.7, 2.7, SIP.r); poly(k, [[.5, 4.5], [9.5, 4.5], [5, 9.5]], SIP.r); }), '#1a1210'),
  sta: outline(mk(10, 10, k => { poly(k, [[6, 0], [2, 5.5], [4.6, 5.5], [3.5, 10], [8, 4], [5.4, 4]], SIP.y); }), '#1a1210'),
  food: outline(mk(10, 10, k => { ell(k, 4.5, 4.5, 3.6, 3.3, PL.m); lin(k, 6.5, 6.5, 9, 9, 2, PL.cl); R(k, '#f0a0a0', 3, 3, 2, 1); }), '#1a1210'),
  wat: outline(mk(10, 10, k => { ell(k, 5, 6, 3.4, 3.4, SIP.b); poly(k, [[5, 0], [8, 5], [2, 5]], SIP.b); R(k, '#d8ecff', 3, 6, 1, 2); }), '#1a1210'),
  wgt: outline(mk(10, 10, k => { poly(k, [[2.5, 3.5], [7.5, 3.5], [9.5, 9.5], [.5, 9.5]], SIP.g); lin(k, 3.5, 2, 6.5, 2, 1.5, SIP.g); }), '#1a1210'),
};

// ---------- Animations des dinosaures : le sprite est déformé image par image (marche, repos, attaque, rugissement…) ----------
for (const k in SP) SP[k].k = k; ['raptor', 'compy', 'carno'].forEach(k => SP[k].pounce = 1);
const ANIM_HX = { compy: .72, dodo: .62, raptor: .72, parasaur: .72, trike: .75, stego: .8, ankylo: .8, carno: .74, therizino: .72, rex: .76, giga: .78, diplo: .84 };
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ease3 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
let SX = 0, SY = 0, DX = 0, DY = 0;
function warp(base, pad, f) {   // recopie le sprite en déplaçant chaque pixel selon f
  const w = base.width, h = base.height, W2 = w + 2 * pad, H2 = h + pad, src = base.getContext('2d').getImageData(0, 0, w, h).data, out = mk(W2, H2, () => {}), oc = out.getContext('2d'), im = oc.createImageData(W2, H2), d = im.data;
  for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { f(x - pad, y - pad); const sx = Math.round(SX), sy = Math.round(SY); if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue; const si = (sy * w + sx) * 4; if (!src[si + 3]) continue; const di = (y * W2 + x) * 4; d[di] = src[si]; d[di + 1] = src[si + 1]; d[di + 2] = src[si + 2]; d[di + 3] = 255; }
  oc.putImageData(im, 0, 0); return out;
}
function buildAnims(k) {
  const sp = SP[k], base = sp.fr[0], w = base.width, h = base.height, s = Math.max(.75, Math.sqrt(w * h) / 30), pad = Math.ceil(5 * s) + 2, hx = ANIM_HX[k] || .74, an = { bw: w, bh: h, pad };
  const gen = (n, fn) => Array.from({ length: n }, (_, i) => warp(base, pad, (bx, by) => {
    const u = bx / w, v = by / h; fn(i / n, u, v, ss(hx - .12, hx + .1, u) * (1 - ss(.5, .8, v)), 1 - ss(0, .42, u), ss(.58, .98, v), ss(.4, .56, u) * 2 - 1); SX = bx - DX; SY = by - DY; }));
  an.walk = gen(8, (t, u, v, hw, tw, lw, zn) => { const f = t * 6.283, sw = Math.sin(f), cf = Math.cos(f);
    DX = lw * zn * sw * 2.4 * s * ((v - .58) / .4); DY = -Math.abs(sw) * 1.3 * s * (1 - lw * .7) + tw * Math.sin(f + u * 5) * 1.4 * s + hw * Math.sin(2 * f + 1) * .6 * s - lw * Math.max(0, zn * cf) * 1.2 * s; });
  an.idle = gen(8, (t, u, v, hw, tw, lw) => { const f = t * 6.283; DX = 0; DY = -(1 - lw) * Math.sin(f) * .55 * s + hw * Math.sin(f + .6) * .5 * s + tw * Math.sin(f * .5 + u * 4) * .9 * s; });
  const prof = t => t < .35 ? -ease3(t / .35) : t < .58 ? -1 + 2.4 * ease3((t - .35) / .23) : 1.4 * (1 - ease3((t - .58) / .42));
  an.atk = gen(8, (t, u, v, hw, tw, lw) => { const L = prof(t), pn = sp.pounce ? Math.sin(3.14159 * clamp((t - .35) / .4, 0, 1)) * 2.5 * s : 0;
    DX = L * (1.2 + 2.6 * hw) * s * (1 - lw * .5); DY = (L > 0 ? L * 2.2 : L * 1.5) * hw * s - tw * L * 1.2 * s + (L < 0 ? -L * .4 * s * (1 - lw) : 0) - pn * (1 - lw * .2); });
  an.roar = gen(6, (t, u, v, hw, tw, lw) => { const r = Math.sin(3.14159 * clamp(t * 1.3, 0, 1)); DX = -r * .6 * s * (1 - lw); DY = -hw * r * 3.2 * s + hw * Math.sin(t * 50) * .5 * s - (1 - lw) * r * .8 * s - tw * r * 1.5 * s; });
  an.hurt = gen(4, (t, u, v, hw, tw, lw) => { const r = Math.sin(3.14159 * t); DX = -r * 2.6 * s * (1 - lw * .4); DY = -hw * r * 1.2 * s; });
  an.bow = gen(6, (t, u, v, hw) => { const r = Math.sin(3.14159 * t); DX = hw * r * 1.6 * s; DY = hw * r * 3.4 * s; });
  an.hop = gen(6, t => { DX = 0; DY = -Math.sin(3.14159 * t) * 3.6 * s; });
  const koF = q => warp(base, pad, (bx, by) => { SX = bx; SY = h - (h - by) / q - ss(hx - .12, hx + .1, bx / w) * (1 - q) * 6 * s; });   // le dino s'affaisse
  an.fall = [1, .92, .84, .78, .74].map(koF); an.sleep = [.74, .752, .764, .752].map(koF); an.wake = an.fall.slice().reverse();
  sp.an = an;
}
if (typeof DINO_IMG === 'undefined') for (const k in SP) buildAnims(k);
function dinoPose(d) {
  const now = performance.now();
  if (d.ko) return (d.koT || 0) < .4 ? ['fall', (d.koT || 0) / .4] : ['sleep', (now / 1800 + d.x) % 1];
  if (d.wakeT > 0) return ['wake', 1 - d.wakeT / .4];
  if (d.atk) return ['atk', d.atk.t / d.atk.dur];
  if (d.rt > 0) return ['roar', 1 - d.rt / .9];
  if (d.hurtT > 0) return ['hurt', 1 - d.hurtT / .3];
  if (d.bowT > 0) return ['bow', 1 - d.bowT / .6];
  if (d.hopT > 0) return ['hop', 1 - d.hopT / .5];
  if (d.mv) return ['walk', d.wp || 0];
  return ['idle', (now / 2400 + d.x * .013) % 1];
}
function startAtk(d, tgt) { d.atk = { t: 0, dur: .5 + d.s.s * .07, tgt, done: false }; d.face = tgt.x > d.x ? 1 : -1; d.cd = 1.1; }
function strike(d, tgt) {
  const dm = d.s.dmg;
  if (tgt === P) { if (P.dead > 0 || dist(d, P) > 11 * d.s.s + 24) return; if (P.mount) { const m = P.mount; m.hp -= dm; m.flash = .15; m.sq = .15; popAt(m.x, m.y - 24, '-' + Math.round(dm), '#ff8a7a'); emit(m.x, m.y - 14, 5, { c: ['#d04040', '#a02828'], v0: 30, v1: 80, g: 250, l0: .3, l1: .5 }); shake = Math.max(shake, .6); } else { P.hp -= dm * P.fort; P.hurt = .2; fxHurt(d, dm * P.fort); } }
  else if (tgt && dinos.includes(tgt)) hit(tgt, dm, 6);
  fxStrike(d, tgt);
}
function fxStrike(d, tgt) {
  const tx = tgt.x, ty = tgt.y - 8, k = d.s.k, big = d.s.s >= 2, dust = (x, y, n) => emit(x, y, n, { c: '#cdbf9a', kind: 'smoke', sz: 3, v0: 10, v1: 30, g: -6, l0: .4, l1: .8 });
  if (['rex', 'giga', 'carno', 'raptor', 'compy', 'dodo'].includes(k)) { emit(tx, ty, big ? 8 : 4, { c: ['#fff', '#ffd0d0', '#d04040'], v0: 30, v1: 90, a: d.face > 0 ? 0 : 3.14, sp: 1.1, g: 120, l0: .15, l1: .35, top: true }); ring(tx, ty, 1, big ? 14 : 8, '#ffd0d0', .2); }
  if (k === 'raptor' || k === 'therizino') for (let i = 0; i < (k === 'therizino' ? 3 : 2); i++) slashes.push({ x: tx - d.face * 4, y: ty - 3 + i * 4, face: -d.face, t: -i * .05 });
  if (k === 'trike') { dust(d.x + d.face * 12, d.y - 2, 6); shake = Math.max(shake, .6); }
  if (k === 'stego' || k === 'ankylo') { const bx = d.x - d.face * 22; dust(bx, d.y - 3, 8); ring(bx, d.y - 3, 2, 22, '#cdbf9a', .3); emit(bx, d.y - 6, 5, { c: STONE, v0: 30, v1: 70, a: -1.57, sp: 1.2, g: 220, l0: .3, l1: .5 }); shake = Math.max(shake, .6); }
  if (k === 'diplo') { ring(d.x + d.face * 24, d.y - 2, 3, 46, '#cdbf9a', .45); dust(d.x + d.face * 24, d.y - 2, 10); shake = Math.max(shake, 1); }
  if (big) { shake = Math.max(shake, .9); dust(d.x + d.face * 10, d.y - 1, 5); }
}
const fxRoar = d => { const w = d.s.an ? d.s.an.bw : 30, h = d.s.an ? d.s.an.bh : 20, hx = d.x + d.face * w * .38, hy = d.y - h * .62;
  for (let i = 0; i < 3; i++) rings.push({ x: hx, y: hy, r0: 3, r1: 30 + d.s.s * 14, c: '#fff', t: -i * .16, life: .55 });
  shake = Math.max(shake, .9); popAt(d.x, d.y - h - 10, '!', '#ffd54a'); emit(d.x, d.y - 2, 6, { c: '#cdbf9a', kind: 'smoke', sz: 3, v0: 10, v1: 30, g: -6, l0: .5, l1: .9 }); };
// ---------- Animations du personnage ----------
function arm(k, x1, y1, x2, y2, col) { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) || 1; for (let i = 0; i <= n; i++) R(k, col, Math.round(x1 + (x2 - x1) * i / n), Math.round(y1 + (y2 - y1) * i / n), 1, 1); }
function buildPlayerAnims() {
  const set = dir => {
    const F = o => charSprite(C, dir, 0, o), A = {}, rd = Math.round;
    A.idle = [0, 0, -1, 0].map(b => F({ b }));
    A.walk = Array.from({ length: 6 }, (_, i) => { const f = i / 6 * 6.283, s = Math.sin(f), c = Math.cos(f); return F({ b: Math.abs(s) > .85 ? -1 : 0, ll: [rd(s * 1.5), rd(Math.max(0, c) * 2)], lr: [-rd(s * 1.5), rd(Math.max(0, -c) * 2)], al: [0, 5 - rd(s * 1.5)], ar: [0, 5 + rd(s * 1.5)] }); });
    A.run = Array.from({ length: 6 }, (_, i) => { const f = i / 6 * 6.283, s = Math.sin(f), c = Math.cos(f); return F({ b: i % 3 === 0 ? -2 : -1, lean: 1, ll: [rd(s * 2), rd(Math.max(0, c) * 3)], lr: [-rd(s * 2), rd(Math.max(0, -c) * 3)], al: [-1, 3 - rd(s * 2)], ar: [1, 3 + rd(s * 2)] }); });
    A.atk = Array.from({ length: 7 }, (_, i) => { const t = i / 6; let ar, lean, cr = 0;
      if (t < .35) { const k = t / .35; ar = [rd(k * 3), rd(5 - k * 10)]; lean = -rd(k); } else if (t < .6) { const k = (t - .35) / .25; ar = [rd(3 + k * 2), rd(-5 + k * 9)]; lean = rd(-1 + k * 3); cr = k > .4 ? 1 : 0; } else { const k = (t - .6) / .4; ar = [rd(5 - k * 5), rd(4 + k)]; lean = rd(2 - k * 2); }
      return F({ lean, crouch: cr, ar, al: [-1, 4], ll: [lean > 0 ? -1 : 0, 0], lr: [lean > 0 ? 1 : 0, 0] }); });
    A.hurt = Array.from({ length: 4 }, (_, i) => { const r = Math.sin(3.14159 * i / 3); return F({ lean: -rd(r * 2), al: [-2, 3 - rd(r * 2)], ar: [2, 3 - rd(r * 2)] }); });
    A.eat = Array.from({ length: 6 }, (_, i) => F({ crouch: 1, b: i % 2, ar: [-4, -2 + (i % 2)], al: [0, 5] }));
    A.drink = Array.from({ length: 6 }, (_, i) => F({ crouch: 3, lean: 1, b: i % 2, ar: [1, 5], al: [-1, 5] }));
    A.ride = [F({ crouch: 3, ar: [3, 3], al: [-3, 3], ll: [-2, 0], lr: [2, 0] })];
    return A;
  };
  P.an = { d: set('d'), u: set('u') }; Object.assign(P, { pose: 'idle', fi: 0, wp: 0, swingT: 0, actT: 0, dead: 0, act: 'eat' });
}
function updatePlayerPose() {
  if (P.dead > 0) { P.pose = 'dead'; return; }
  let pose, fi;
  if (P.hurt > 0) { pose = 'hurt'; fi = Math.min(3, Math.floor((1 - P.hurt / .2) * 4)); }
  else if (P.actT > 0) { pose = P.act; fi = Math.floor(performance.now() / 120) % 6; }
  else if (P.swingT > 0) { pose = 'atk'; fi = Math.min(6, Math.floor((1 - P.swingT / .35) * 7)); }
  else if (P.mv) { pose = P.running ? 'run' : 'walk'; fi = Math.floor((P.wp || 0) * 6) % 6; }
  else { pose = 'idle'; fi = Math.floor(performance.now() / 380) % 4; }
  P.pose = pose; P.fi = fi;
}

// ---------- Monde ----------
const trees = [], rocks = [], bushes = [], dinos = [], shots = [], toasts = [], P = {};
const okSpot = (x, y) => Math.hypot(x - WS / 2, y - WS / 2) > 80 && !isW(x, y);
for (let i = 0; i < 300; i++) { const x = rnd() * WS, y = rnd() * WS; if (okSpot(x, y)) trees.push({ x, y, hp: 3, id: trees.length }); }
for (let i = 0; i < 110; i++) { const x = rnd() * WS, y = rnd() * WS; if (okSpot(x, y)) rocks.push({ x, y, hp: 3, id: rocks.length }); }
for (let i = 0; i < 80; i++) { const x = rnd() * WS, y = rnd() * WS; if (!isW(x, y)) bushes.push({ x, y, t: 0 }); }
const tufts = []; for (let i = 0; i < 6000 && tufts.length < 1000; i++) { const x = rnd() * WS, y = rnd() * WS; if (fbm(x * .012 + 70, y * .012 + 15) > .57 && okSpot(x, y)) tufts.push({ x, y, id: tufts.length }); }
const N0 = { trees: trees.length, rocks: rocks.length, tufts: tufts.length };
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
const DEF = { up: ['z', 'w', 'arrowup'], down: ['s', 'arrowdown'], left: ['q', 'a', 'arrowleft'], right: ['d', 'arrowright'], attack: [' '], feed: ['e'], narco: ['r'], craft: ['c'], inventory: ['i', 'tab'], pause: ['p'], sprint: ['shift'], mount: ['f'] };
const LBL = { up: 'Aller en haut', down: 'Aller en bas', left: 'Aller à gauche', right: 'Aller à droite', attack: 'Frapper / récolter', feed: 'Nourrir / cueillir', narco: 'Baie narcotique', craft: 'Fabrication', inventory: 'Inventaire', pause: 'Menu / pause', sprint: 'Courir (endurance)', mount: 'Monter / descendre du dino' };
let KEYS = null; try { KEYS = JSON.parse(localStorage.getItem('pixelark.keys')); } catch (e) {}
if (!KEYS || !KEYS.up || !KEYS.pause || !KEYS.sprint || !KEYS.mount) KEYS = JSON.parse(JSON.stringify(DEF));
const saveKeys = () => { try { localStorage.setItem('pixelark.keys', JSON.stringify(KEYS)); } catch (e) {} };
const NICE = { ' ': 'Espace', arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→', tab: 'Tab', escape: 'Échap', enter: 'Entrée', shift: 'Maj' };
const keyName = a => KEYS[a].map(k => NICE[k] || k.toUpperCase()).join(' / ');
const joy = { x: 0, y: 0 }, TV = {}, hbRects = [];
const down = a => KEYS[a].some(k => K[k]) || TV[a] === true;
const actOf = k => Object.keys(KEYS).find(a => KEYS[a].includes(k));
function setKey(a, k) { for (const o in KEYS) KEYS[o] = KEYS[o].filter(x => x !== k); KEYS[a] = [k]; saveKeys(); }

// ---------- Inventaire, points de niveau (comme dans ARK) ----------
const STATS = [
  ['hp', 'Vie', () => Math.ceil(P.hp) + ' / ' + P.max, '+10 PV max', () => P.hp / P.max, 'rgba(240,96,108,.5)'],
  ['sta', 'Endurance', () => Math.ceil(P.sta) + ' / ' + P.maxSta, '+10 d\'endurance', () => P.sta / P.maxSta, 'rgba(255,213,74,.45)'],
  ['food', 'Nourriture', () => Math.ceil(P.food) + ' / ' + P.maxFood, '+10 de nourriture max', () => P.food / P.maxFood, 'rgba(224,136,58,.5)'],
  ['wat', 'Eau', () => Math.ceil(P.water) + ' / ' + P.maxWat, '+10 d\'eau max', () => P.water / P.maxWat, 'rgba(79,168,255,.5)'],
  ['wgt', 'Poids', () => Math.round(weight()) + ' / ' + P.maxW, '+10 de poids max', () => weight() / P.maxW, 'rgba(184,196,204,.4)'],
  ['mel', 'Mêlée', () => Math.round(P.dm * 100) + ' %', '+6 % de dégâts'], ['spd', 'Vitesse', () => (100 + 3 * P.st.spd) + ' %', '+3 % de vitesse'],
  ['craft', 'Fabrication', () => (P.st.craft ? '−' : '') + Math.min(60, 8 * P.st.craft) + ' %', '−8 % de temps de fabrication'],
  ['fort', 'Fortitude', () => Math.round((1 - P.fort) * 100) + ' %', '−3 % de dégâts reçus'], ['tor', 'Torpeur', () => Math.round(P.tm * 100) + ' %', '+5 % de torpeur infligée'],
];
function applyStats() { const B = P.B, st = P.st; P.max = B.hp + 10 * st.hp; P.maxSta = 100 + 10 * st.sta; P.maxFood = 100 + 10 * st.food; P.maxWat = 100 + 10 * st.wat; P.maxW = 120 + 10 * st.wgt; P.sp = 80 * B.sp * (1 + .03 * st.spd); P.dm = B.dm * (1 + .06 * st.mel); P.fort = Math.max(.25, (1 - .03 * st.fort) * (1 - armorPct())); P.tm = 1 + .05 * st.tor; }
function spend(k) { if (P.pts <= 0 || !(k in P.st)) return; P.st[k]++; P.pts--; applyStats(); if (k === 'hp') P.hp = Math.min(P.max, P.hp + 10); if (k === 'sta') P.sta = Math.min(P.maxSta, P.sta + 10); if (k === 'food') P.food = Math.min(P.maxFood, P.food + 10); if (k === 'wat') P.water = Math.min(P.maxWat, P.water + 10); renderInv(); }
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
  const rows = STATS.map(r => `<div class="st" style="--f:${Math.round(100 * clamp(r[4] ? r[4]() : 0, 0, 1))}%;--c:${r[5] || 'transparent'}"><span>${r[1]}<small>${r[3]}</small></span><em>${r[2]()}</em><button data-k="${r[0]}" ${P.pts > 0 ? '' : 'disabled'}>+</button></div>`).join('');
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
const OVS = { menu: $('menu'), inv: $('inv'), settings: $('settings'), chest: $('chest') };
function openUI(n) { ui = n; for (const k in OVS) OVS[k].classList.toggle('hide', k !== n); if (n === 'inv') renderInv(); if (n === 'settings') renderSettings(); if (n === 'chest') renderChest(); }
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
  if (ui === 'chest' && a === 'feed') { closeUI(); return; }
  if (ui) return;
  if (/^[0-9]$/.test(k)) { selectSlot((+k + 9) % 10); return; }
  if (a === 'craft') { invTab = 'craft'; openUI('inv'); } else if (a === 'feed') useE(); else if (a === 'narco') narco(); else if (a === 'mount') toggleMount();
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
});
addEventListener('keyup', e => { K[e.key.toLowerCase()] = 0; });
cv.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) * W / r.width; my = (e.clientY - r.top) * H / r.height; });
cv.addEventListener('mousedown', e => {
  if (state !== 'play' || ui) return;
  const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) * W / r.width; my = (e.clientY - r.top) * H / r.height;
  if (mx > W - 28 && my < 28) { openUI('menu'); return; }
  const hh = hbRects.find(r => mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h); if (hh) { selectSlot(hh.i); return; }
  clickUse();
});
cv.addEventListener('wheel', e => { if (state !== 'play' || ui) return; e.preventDefault(); const h = hotbar().length; P.sel = (curItemIndex() + (e.deltaY > 0 ? 1 : -1) + h) % h; selPop = 1; }, { passive: false });
const curItemIndex = () => { curItem(); return P.sel; };

// ---------- Actions ----------
const near = (arr, r) => arr.filter(o => dist(o, P) < r).sort((a, b) => dist(a, P) - dist(b, P))[0];
function gain(x) { P.xp += x; while (P.xp >= P.lv * 50) { P.xp -= P.lv * 50; P.lv++; P.pts++; P.hp = P.max; fxLevel(); say('Niveau ' + P.lv + ' ! +1 point (' + keyName('inventory') + ')'); } }
function clickUse() { if (curItem() === 'arc') shoot(); else act(); }
function shoot() {
  if (P.cd > 0 || P.dead > 0) return; const am = have('fleche_tranq') ? 'fleche_tranq' : have('fleche') ? 'fleche' : null;
  if (!am) return say('Plus de flèches (' + keyName('craft') + ' pour en fabriquer)');
  P.cd = .45; take(am); const a = Math.atan2(cam.y + my - P.y + 8, cam.x + mx - P.x);
  shots.push({ x: P.x, y: P.y - 8, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, a, life: .8, dmg: am === 'fleche' ? 10 : 2, tor: am === 'fleche' ? 6 : 40 });
}
function addTor(d, v) {
  d.tor = Math.min(d.torMax, d.tor + v); if (v > 1) emit(d.x, d.y - d.s.fr[0].height * .7, 3, { c: ['#b98aff', '#e0c8ff'], kind: 'star', v0: 15, v1: 45, a: -1.57, sp: 1, g: -20, l0: .5, l1: .9, top: true });
  if (d.tor >= d.torMax && !d.ko) { d.ko = true; d.koT = 0; d.prog = 0; d.aggro = false; d.atk = null; fxKO(d); say(d.s.n + ' endormi ! Nourris-le (' + keyName('feed') + ')'); }
}
function onKill(d) {
  const m = Math.max(1, Math.ceil(d.s.s * 1.5)), h = Math.round(d.s.s); give('viande', m, d); if (h > 0) give('peau', h, d); say(d.s.n + ' tué');
}
function hit(d, dmg, tor) {
  if (d.tame) return; d.hp -= dmg; d.flash = .15; fxHit(d, dmg);
  if (d.ko) d.prog = Math.max(0, d.prog - 8); else d.aggro = true;   // frapper un dino endormi ruine l'apprivoisement
  addTor(d, tor); if (d.hp <= 0) { fxKill(d); dinos.splice(dinos.indexOf(d), 1); onKill(d); gain(10 + d.lvl * 3); spawnWild(); }
}
function place(id) {
  const x = P.x + P.face * 14, y = P.y; if (isW(x, y)) return say('Impossible de poser ça ici');
  P.cd = .5; take(id); structs.push({ id, x, y, q: 0, t: 0, inv: id === 'coffre' ? {} : undefined }); emit(x, y - 2, 8, { c: '#cdbf9a', kind: 'smoke', sz: 3, v0: 8, v1: 24, g: -6, l0: .4, l1: .8 }); ring(x, y - 4, 2, 18, '#ffe27a', .4);
  if (id === 'sac_couchage') { P.spawn = { x, y: y + 4 }; say('Point de réapparition défini'); } else if (id === 'coffre') say('Coffre posé (' + keyName('feed') + ' : l\'ouvrir)'); else say('Feu de camp installé (' + keyName('feed') + ' : cuire de la viande)');
}
function gather(kind, tool, src) {
  if (kind === 'tree') { give('bois', tool === 'hache' ? 3 : 1, src); if (tool === 'hache' || Math.random() < .35) give('paille', 1, src); }
  else if (kind === 'rock') { give('pierre', tool === 'pioche' ? 3 : 1, src); if (Math.random() < (tool === 'pioche' ? .7 : .25)) give('silex', 1, src); }
  else give('fibre', 1, src);
}
function act() {
  if (P.cd > 0 || P.dead > 0) return; const id = curItem(), it = ITEMS[id];
  if (USE[id]) { P.cd = .6; take(id); USE[id](); fxHeal(); P.act = 'eat'; P.actT = .6; return; }
  if (P.mount) return mountAct();
  if (id === 'selle') return saddleUp();
  if (it.cat === 'struct') return place(id);
  if (P.sta < 5) { P.cd = .3; return say('Essoufflé !'); } P.sta -= 5; P.stT = 1.2; const w = WPN[id] || WPN.poing; P.cd = .35; P.swingT = .35; slashes.push({ x: P.x, y: P.y - 8, face: P.face, t: 0 });
  const d = near(dinos.filter(d => !d.tame), w.rng); if (d) return hit(d, w.dmg * P.dm, w.tor * P.tm);
  const t = near(trees, 24); if (t) { t.hp--; gather('tree', id, t); fxTree(t); if (t.hp <= 0) { fxTreeFall(t); trees.splice(trees.indexOf(t), 1); } return; }
  const r = near(rocks, 24); if (r) { r.hp--; gather('rock', id, r); fxRock(r, id); if (r.hp <= 0) { fxRockBreak(r); rocks.splice(rocks.indexOf(r), 1); } return; }
  const f = near(tufts, 18); if (f) { f.hp = (f.hp || 2) - 1; gather('tuft', id, f); fxTuft(f); if (f.hp <= 0) tufts.splice(tufts.indexOf(f), 1); }
}
function useE() {
  if (P.dead > 0) return;
  const d = near(dinos.filter(d => d.ko && !d.tame), 30);
  if (d) {
    const k = d.s.diet === 'm' ? (have('viande') ? 'viande' : 'viande_cuite') : 'baie';
    if (!have(k)) return say(d.s.diet === 'm' ? 'Il lui faut de la viande' : 'Il lui faut des baies');
    take(k); fxFeed(d); d.prog += Math.max(8, 28 / (1 + .1 * (d.lvl - 1))) * (k === 'viande_cuite' ? 1.5 : 1);
    if (d.prog >= 100) { d.tame = true; d.ko = false; d.hp = d.max; d.tor = 0; fxTame(d); gain(30 + d.lvl * 8); say(d.s.n + ' apprivoisé !'); }
    return;
  }
  const cf = near(structs.filter(s => s.id === 'coffre'), 28); if (cf) return openChest(cf);
  const f = near(structs.filter(s => s.id === 'feu_camp'), 28);
  if (f) { if (!have('viande')) return say('Il faut de la viande crue pour cuisiner'); take('viande'); f.q++; return say('Cuisson en cours…'); }
  const b = bushes.find(b => b.t <= 0 && dist(b, P) < 22);
  if (b) { b.t = 20; fxBush(b); give('baie', 2, b); if (Math.random() < .5) give('baie_narco', 1, b); return; }
  const nearW = [[0, 0], [14, 0], [-14, 0], [0, 12], [0, -14], [10, 10], [-10, -10]].some(o => isW(P.x + o[0], P.y + o[1]));
  if (nearW) { if (P.water >= P.maxWat - 1) return say('Tu n\'as plus soif'); P.water = Math.min(P.maxWat, P.water + 30); P.act = 'drink'; P.actT = .7; emit(P.x + P.face * 10, P.y - 4, 8, { c: ['#9fd0f5', '#4fa8ff', '#fff'], v0: 20, v1: 55, a: -1.57, sp: 1.2, g: 200, l0: .3, l1: .55 }); ring(P.x + P.face * 10, P.y - 2, 2, 12, '#9fd0f5', .35); return say('Tu bois : eau +30'); }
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
  const dead = P.dead > 0, jm = Math.hypot(joy.x, joy.y) > .2, dx = dead ? 0 : clamp((down('right') ? 1 : 0) - (down('left') ? 1 : 0) + (jm ? joy.x : 0), -1, 1), dy = dead ? 0 : clamp((down('down') ? 1 : 0) - (down('up') ? 1 : 0) + (jm ? joy.y : 0), -1, 1);
  const spr = down('sprint') && (dx || dy) && P.sta > 1 && !P.tired, ow = weight() > P.maxW ? clamp(1 - (weight() - P.maxW) / P.maxW * 1.5, .2, 1) : 1;
  const l = Math.hypot(dx, dy) || 1, sp = P.sp * (P.hp <= 30 ? .6 : 1) * (spr ? 1.55 : 1) * ow * dt;
  P.food = Math.max(0, P.food - dt * .15); P.water = Math.max(0, P.water - dt * .2);
  P.sta = clamp(P.sta + (spr ? -16 : P.stT > 0 ? 0 : 14) * dt, 0, P.maxSta); P.stT = spr ? .8 : (P.stT || 0) - dt; if (P.sta <= 1) P.tired = true; else if (P.tired && P.sta > P.maxSta * .25) P.tired = false;
  if (spr && Math.random() < dt * 16) emit(P.x + rr(-3, 3), P.y - 1, 1, { c: ['#cdbf9a', '#b5a780'], kind: 'smoke', sz: 2, v0: 4, v1: 14, a: P.face > 0 ? 3.14 : 0, sp: .8, g: -6, l0: .3, l1: .5 });
  P.in = { dx, dy, spr: !!spr };
  if (P.mount) { const d = P.mount; P.mv = false; P.running = false; P.x = d.x; P.y = d.y; if (d.hp <= 0 || d.ko || dead) dismount(); }
  else {
    P.mv = !!(dx || dy);
    if (P.mv) { P.anim += dt * 8; if (dx) P.face = dx; if (dy) P.dir = dy < 0 ? 'u' : 'd'; }
    const nx = P.x + dx / l * sp, ny = P.y + dy / l * sp;
    if (!blocked(nx, P.y)) P.x = clamp(nx, 8, WS - 8);
    if (!blocked(P.x, ny)) P.y = clamp(ny, 8, WS - 8);
    if (P.mv) P.wp = ((P.wp || 0) + sp / 22) % 1; P.running = !!spr;
  }
  P.cd -= dt; P.hurt -= dt; P.swingT -= dt; P.actT -= dt; if (down('attack') && !dead) act();
  if (P.food > 15 && P.water > 15) P.hp = Math.min(P.max, P.hp + dt * 1.2);
  if (P.food <= 0 || P.water <= 0) { P.hp -= dt * 1.5; if ((P.warnT = (P.warnT || 0) - dt) <= 0) { P.warnT = 6; say(P.food <= 0 ? 'Tu meurs de faim ! Mange de la viande ou des baies' : 'Tu meurs de soif ! Bois près de l\'eau (' + keyName('feed') + ')'); } }
  if (P.hp <= 0 && !(P.dead > 0)) { P.dead = 1.4; shake = Math.max(shake, 1); emit(P.x, P.y - 8, 12, { c: ['#d04040', '#a02828', '#e8e8e8'], v0: 30, v1: 90, g: 200, l0: .4, l1: .8 }); say('Tu es tombé…'); }
  if (P.dead > 0 && (P.dead -= dt) <= 0) { const sp = P.spawn || { x: WS / 2, y: WS / 2 }; P.x = sp.x; P.y = sp.y; P.hp = P.max; P.food = P.maxFood; P.water = P.maxWat; P.sta = P.maxSta; say('Retour au camp'); }
  bushes.forEach(b => b.t -= dt); updateFx(dt);

  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; emit(s.x, s.y, 1, { c: s.dmg > 5 ? '#e8e0c8' : '#7fe3ff', v0: 0, v1: 4, g: 0, l0: .18, l1: .3 });
    const d = dinos.find(d => !d.tame && Math.hypot(d.x - s.x, d.y - 6 * d.s.s - s.y) < 8 * d.s.s + 3);
    if (d) { shots.splice(i, 1); hit(d, s.dmg, s.tor * P.tm); } else if (s.life <= 0 || blocked(s.x, s.y + 8)) shots.splice(i, 1);
  }

  for (const d of dinos.slice()) {
    d.cd -= dt; d.flash -= dt; d.wt -= dt; d.mv = false; d.pt = (d.pt || 0) + dt;
    for (const kk of ['hurtT', 'bowT', 'hopT', 'wakeT', 'rt']) if (d[kk] > 0) d[kk] -= dt;
    if (d.ko) { d.koT = (d.koT || 0) + dt; d.tor -= 2 * dt; if (d.tor <= 0) { d.ko = false; d.tor = 0; d.prog = 0; d.aggro = true; d.wakeT = .4; d.koT = 0; say(d.s.n + ' se réveille !'); } continue; }
    d.koT = 0;
    if (!d.tame) d.tor = Math.max(0, d.tor - 3 * dt);
    if (d.atk) { const a = d.atk; a.t += dt; if (!a.done && a.t >= a.dur * .45) { a.done = true; strike(d, a.tgt); } if (a.t >= a.dur) d.atk = null; if (d.tame && d.hp <= 0) dinos.splice(dinos.indexOf(d), 1); continue; }
    if (d.rt > 0) { d.face = P.x > d.x ? 1 : -1; continue; }
    if (d === P.mount) {
      const I = P.in || { dx: 0, dy: 0 }, l2 = Math.hypot(I.dx, I.dy), st = (MOUNT[d.s.k] || 70) * (I.spr ? 1.5 : 1) * dt;
      if (l2 > .15) { const vx = I.dx / l2, vy = I.dy / l2, nx = d.x + vx * st, ny = d.y + vy * st; let mvd = false;
        if (!blocked(nx, d.y)) { d.x = clamp(nx, 8, WS - 8); mvd = true; } if (!blocked(d.x, ny)) { d.y = clamp(ny, 8, WS - 8); mvd = true; }
        d.mv = mvd; if (mvd) { d.anim += dt * 7; d.wp = ((d.wp || 0) + st / (10 + d.s.s * 6)) % 1; } if (Math.abs(vx) > .2) d.face = vx > 0 ? 1 : -1; }
      P.face = d.face; if (d.hp <= 0) { dismount(); dinos.splice(dinos.indexOf(d), 1); } continue;
    }
    let tx = null, ty = null, spd = d.s.sp;
    if (d.tame) {
      const foe = dinos.find(o => !o.tame && dist(o, d) < 90);
      if (foe) { tx = foe.x; ty = foe.y; if (dist(foe, d) < 14 * d.s.s + 4 && d.cd <= 0) startAtk(d, foe); }
      else if (dist(d, P) > 36) { tx = P.x + (d.x < P.x ? -20 : 20); ty = P.y; spd *= 1.3; }
      else if (!(d.hopT > 0) && Math.random() < dt * .12) d.hopT = .5;
    } else {
      const pd = dist(d, P);
      if (d.aggro || (d.s.aggr && pd < 100)) {
        if (!d.roared && d.s.aggr && d.s.s >= 1.5 && pd > 40) { d.roared = true; d.rt = .9; fxRoar(d); continue; }
        tx = P.x; ty = P.y; if (pd > 220) { d.aggro = false; d.roared = false; }
        if (pd < 11 * d.s.s + 8 && d.cd <= 0 && !(P.dead > 0)) startAtk(d, P);
      } else {
        if (d.wt <= 0) { d.wt = 1 + Math.random() * 3; const a = Math.random() * 6.28, m = Math.random() < .4 ? 0 : 1; d.vx = Math.cos(a) * m; d.vy = Math.sin(a) * m; }
        spd *= .4; tx = d.x + d.vx * 10; ty = d.y + d.vy * 10;
      }
    }
    if (tx !== null && Math.hypot(tx - d.x, ty - d.y) > 4) {
      const a = Math.atan2(ty - d.y, tx - d.x), vx = Math.cos(a), vy = Math.sin(a), st = spd * dt, nx = d.x + vx * st, ny = d.y + vy * st;
      if (!blocked(nx, ny)) { d.x = clamp(nx, 8, WS - 8); d.y = clamp(ny, 8, WS - 8); d.mv = true; d.anim += dt * 7; d.wp = ((d.wp || 0) + st / (10 + d.s.s * 6)) % 1; }
      if (Math.abs(vx) > .2) d.face = vx > 0 ? 1 : -1;
    }
    if (d.tame && d.hp <= 0) dinos.splice(dinos.indexOf(d), 1);
  }
  structs.forEach(f => { if (f.q > 0) { f.t += dt; if (f.t >= 4) { f.t = 0; f.q--; give('viande_cuite', 1); } } });
  for (let i = floats.length - 1; i >= 0; i--) if ((floats[i].life -= dt) <= 0) floats.splice(i, 1);
  while (dinos.filter(d => !d.tame).length < 45) spawnWild();
  if (P.mount) { P.x = P.mount.x; P.y = P.mount.y; }
  updatePlayerPose();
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
  const sk = shake > 0 ? shake * 3 : 0, cx = clamp((cam.x | 0) + Math.round((Math.random() - .5) * 2 * sk), 0, WS - W), cy = clamp((cam.y | 0) + Math.round((Math.random() - .5) * 2 * sk), 0, WS - H);
  g.drawImage(bg, cx, cy, W, H, 0, 0, W, H);
  const vis = o => o.x > cx - 40 && o.x < cx + W + 40 && o.y > cy - 20 && o.y < cy + H + 60, items = [];
  const focus = near(dinos.filter(d => !d.tame), 80);
  tufts.filter(vis).forEach(t => items.push([t.y, () => { const now = performance.now(), pd = Math.hypot(t.x - P.x, t.y - P.y); let o = Math.round(Math.sin(now / 800 + t.x * .1) * .7); if (pd < 13) o += P.x < t.x ? 1 : -1; if (t.sw > 0) o += Math.round(Math.sin(now / 30) * 2 * t.sw); g.drawImage(tuftS, 0, 0, 16, 5, t.x - 8 + o - cx | 0, t.y - 15 - cy | 0, 16, 5); g.drawImage(tuftS, 0, 5, 16, 11, t.x - 8 - cx | 0, t.y - 10 - cy | 0, 16, 11); }]));
  structs.filter(vis).forEach(f => items.push([f.y, () => { const x = f.x - cx | 0, y = f.y - cy | 0; shadow(x, y, 14); g.drawImage(ICON[f.id], x - 8, y - 14);
    if (f.id === 'feu_camp') { const fl = Math.floor(performance.now() / 120) % 3; R(g, '#ffe27a', x - 1 + fl % 2, y - 12 - fl, 2, 2); R(g, '#ff8a2a', x - 2, y - 9, 1, 1); if (f.q > 0) bar(x - 8, y - 20, 16, f.t / 4, '#ffa24d'); } }]));
  trees.filter(vis).forEach(t => items.push([t.y, () => { const img = treeS[(t.x | 0) & 1], X = t.x - 15 - cx | 0, Y = t.y - 35 - cy | 0, now = performance.now(), o = Math.round(Math.sin(now / 1300 + t.x * .07) * .8) + (t.sw > 0 ? Math.round(Math.sin(now / 32) * 3 * t.sw) : 0);
    shadow(t.x - cx, t.y - cy, 18); g.drawImage(img, 0, 27, 30, 9, X, Y + 27, 30, 9); g.drawImage(img, 0, 0, 30, 27, X + o, Y, 30, 27);
    if (t.fl > 0) { g.globalAlpha = .35; g.drawImage(whiteOf(img), 0, 0, 30, 27, X + o, Y, 30, 27); g.globalAlpha = 1; } }]));
  rocks.filter(vis).forEach(r => items.push([r.y, () => { const o = r.sw > 0 ? Math.round(Math.sin(performance.now() / 28) * 2 * r.sw) : 0, X = r.x - 10 + o - cx | 0, Y = r.y - 12 - cy | 0; shadow(r.x - cx, r.y - cy, 16); g.drawImage(rockS, X, Y); if (r.fl > 0) { g.globalAlpha = .7; g.drawImage(whiteOf(rockS), X, Y); g.globalAlpha = 1; } }]));
  bushes.filter(vis).forEach(b => items.push([b.y, () => { const o = b.sw > 0 ? Math.round(Math.sin(performance.now() / 30) * 2 * b.sw) : 0, im = bushS[b.t > 0 ? 1 : 0], X = b.x - 9 + o - cx | 0, Y = b.y - 12 - cy | 0; shadow(b.x - cx, b.y - cy, 14); g.drawImage(im, X, Y); if (b.fl > 0) { g.globalAlpha = .5; g.drawImage(whiteOf(im), X, Y); g.globalAlpha = 1; } }]));
  dinos.filter(vis).forEach(d => items.push([d.y, () => {
    const an = d.s.an, ps = dinoPose(d), arr = an ? an[ps[0]] : null, im = arr ? arr[Math.min(arr.length - 1, Math.floor(ps[1] * arr.length))] : d.s.fr[d.mv ? Math.floor(d.anim) & 1 : 0];
    const w = im.width, h = im.height, bh = an ? an.bh : h, x = d.x - cx + Math.round(Math.sin((d.lg || 0) / .2 * Math.PI) * 4 * d.face), y = d.y - cy;
    shadow(x, y, (an ? an.bw : w) * .8);
    const q = Math.max(0, d.sq || 0) / .15, sx = 1 + .14 * q, sy = 1 - .1 * q;
    g.save(); g.translate(x | 0, y | 0); g.scale(d.face * sx, sy); if (d.ko) g.globalAlpha = .92; g.drawImage(im, -Math.round(w / 2), -h, w, h);
    if (d.flash > 0) { g.globalAlpha = .65; g.drawImage(whiteOf(im), -Math.round(w / 2), -h, w, h); } g.restore();
    if (d.saddle && !d.ko) { const sd = saddlePos(d), sx2 = sd[0] - cx - 4 | 0, sy2 = sd[1] - cy | 0; R(g, '#6b3a1e', sx2, sy2, 8, 3); R(g, '#c9a227', sx2, sy2 + 3, 8, 1); R(g, '#3a2a1a', sx2 + 3, sy2, 2, 1); }
    if (d.ko && (d.koT || 0) > .4) for (let i = 0; i < 3; i++) { const a2 = performance.now() / 260 + i * 2.1, sx2 = x + Math.cos(a2) * 9 | 0, sy2 = y - bh * .55 + Math.sin(a2) * 3 | 0; R(g, '#ffd54a', sx2 - 1, sy2, 3, 1); R(g, '#ffd54a', sx2, sy2 - 1, 1, 3); }
    if (d.tame) text('♥', x - 3, y - bh - 6, '#ff6b9a');
    if (d === focus || d.hp < d.max) { bar(x - 10, y - bh - 14, 20, d.hp / d.max, '#e04848'); bar(x - 10, y - bh - 10, 20, d.tor / d.torMax, '#a070ff'); }
    if (d === focus) { textC(d.s.n + ' Niv.' + d.lvl, x, y - bh - 18, '#fff', 7); if (d.ko) bar(x - 10, y - bh - 6, 20, d.prog / 100, '#5ad45a'); }
    if (d.saddle && d.tame && !P.mount && !d.ko && dist(d, P) < 56) text('[' + keyName('mount') + '] monter', x - 22, y - bh - 24, '#ffe9a8', 6);
  }]));
  items.push([P.mount ? P.mount.y + .5 : P.y, () => {
    const x = P.x - cx, y = P.y - cy, an = P.an[P.dir], arr = an[P.pose] || an.idle, im = arr[Math.min(arr.length - 1, P.fi | 0)];
    if (P.mount) { const sd = saddlePos(P.mount); sprite(an.ride[0], sd[0] - cx, sd[1] - cy + 1, P.face, 1, P.hurt > 0 ? .75 : 1); return; }
    shadow(x, y, 10);
    if (P.dead > 0) { const k = ease3((1.4 - P.dead) / .4), fade = P.dead < .35 ? P.dead / .35 : 1, b0 = an.idle[0]; g.save(); g.translate(x | 0, y | 0); g.rotate(k * 1.5 * -P.face); g.globalAlpha = fade; g.scale(P.face, 1); g.drawImage(b0, -Math.round(b0.width / 2), -b0.height + 1); g.restore(); return; }
    sprite(im, x, y + 1, P.face, 1, P.hurt > 0 ? .75 : 1);
    const ci = curItem();
    if (ITEMS[ci].held) {
      const hd = im.hand || [5, -8]; let ang = .25;
      if (P.swingT > 0) { const t = 1 - P.swingT / .35; ang = t < .35 ? .25 - ease3(t / .35) * 1.35 : t < .6 ? -1.1 + ease3((t - .35) / .25) * 2.6 : 1.5 - ease3((t - .6) / .4) * 1.25; }
      g.save(); g.translate(x + P.face * hd[0] | 0, y + hd[1] | 0); g.scale(P.face, 1); g.rotate(ang); g.drawImage(ICON[ci], -3, -15); g.restore();
    }
  }]);
  items.sort((a, b) => a[0] - b[0]).forEach(i => i[1]());
  shots.forEach(s => { g.save(); g.translate(s.x - cx | 0, s.y - cy | 0); g.rotate(s.a); g.drawImage(dartS, -3, -1); g.restore(); });
  drawFxWorld(cx, cy); drawParts(cx, cy, false);

  // cycle jour / nuit (le temps passe comme dans ARK)
  const night = clamp(-Math.sin(clock) * .9, 0, .55);
  if (night > 0) {   // la nuit s'éclaire près des feux de camp et avec une torche
    nctx.globalCompositeOperation = 'source-over'; nctx.clearRect(0, 0, W, H); nctx.fillStyle = `rgba(8,16,60,${night})`; nctx.fillRect(0, 0, W, H); nctx.globalCompositeOperation = 'destination-out';
    const lights = structs.filter(f => f.id === 'feu_camp').map(f => [f.x - cx, f.y - cy - 6, 95]); if (curItem() === 'torche') lights.push([P.x - cx, P.y - cy - 8, 80]);
    for (const L of lights) { const gr = nctx.createRadialGradient(L[0], L[1], 4, L[0], L[1], L[2]); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); nctx.fillStyle = gr; nctx.fillRect(L[0] - L[2], L[1] - L[2], L[2] * 2, L[2] * 2); }
    nctx.globalCompositeOperation = 'source-over'; g.drawImage(nc, 0, 0);
  }
  drawParts(cx, cy, true); drawFireflies(cx, cy, night);

  if (redFlash > 0) { g.fillStyle = `rgba(255,0,0,${redFlash * .4})`; g.fillRect(0, 0, W, H); }
  // ATH compact
  const hh = (6 + clock / 6.283 * 24) % 24 | 0, mm = (clock / 6.283 * 24 * 60) % 60 | 0, day = Math.floor(clock / 6.283) + 1, hw = 72, hpw = Math.round(hw * clamp(P.hp / P.max, 0, 1));
  text(C.name, 6, 10, '#fff', 7); text('Niv.' + P.lv, 6, 20, '#ffd54a', 6);
  rb(5, 22, 58, 5, '#10141a'); R(g, '#4fc3f7', 6, 23, 56 * clamp(P.xp / (P.lv * 50), 0, 1), 3);
  [['hp', P.hp / P.max, '#f0606c', Math.ceil(P.hp)], ['sta', P.sta / P.maxSta, '#ffd54a', Math.ceil(P.sta)], ['food', P.food / P.maxFood, '#e0883a', Math.ceil(P.food)], ['wat', P.water / P.maxWat, '#4fa8ff', Math.ceil(P.water)], ['wgt', weight() / P.maxW, '#b8c4cc', Math.round(weight())]].forEach((r, n) => {
    const y = H - 80 + n * 14, low = r[1] < .2 && r[0] !== 'wgt' || (r[0] === 'wgt' && r[1] > 1), fl = low && ((performance.now() / 250 | 0) & 1);
    g.globalAlpha = fl ? .4 : 1; g.drawImage(SI[r[0]], W - 76, y - 3); g.globalAlpha = 1;
    rb(W - 62, y, 42, 6, '#10141a'); rb(W - 61, y + 1, Math.round(40 * clamp(r[1], 0, 1)), 4, r[0] === 'wgt' && r[1] > 1 ? '#ff5a5a' : r[0] === 'hp' && hpFlash > 0 ? '#ffd9d9' : r[2]);
    text(String(r[3]), W - 17, y + 6, low ? '#ff8a8a' : '#e8eef2', 6); });
  if (P.pts > 0) text(`+${P.pts} point${P.pts > 1 ? 's' : ''} (${keyName('inventory')})`, 6, 33, '#9be59b', 6);
  textC(`${hh}:${String(mm).padStart(2, '0')}`, W / 2, 13, '#fff', 9); textC(`Jour ${day}${night > .2 ? ' · nuit' : ''}`, W / 2, 21, '#a9bcff', 6);
  if (P.mount) { const m = P.mount; textC(m.s.n + ' Niv.' + m.lvl, W / 2, 46, '#ffe9a8', 6); rb(W / 2 - 30, 49, 60, 5, '#10141a'); rb(W / 2 - 29, 50, Math.round(58 * clamp(m.hp / m.max, 0, 1)), 3, '#f0606c'); }
  rb(W - 24, 6, 18, 18, '#e8f0ff'); rb(W - 23, 7, 16, 16, '#12162a'); R(g, '#e8f0ff', W - 19, 11, 3, 8); R(g, '#e8f0ff', W - 14, 11, 3, 8);
  if (saveFlash > 0) { g.globalAlpha = Math.min(1, saveFlash); text('Sauvegardé', W - 66, 36, '#9be59b', 6); g.globalAlpha = 1; }
  const hb = hotbar(), sw = 20, x0 = (W - (hb.length * (sw + 3) - 3)) / 2 | 0, sel = curItem();   // barre : objets équipables que tu possèdes
  hbRects.length = 0;
  hb.forEach((id, i) => { const x = x0 + i * (sw + 3), y = H - 26; hbRects.push({ i, x: x - 2, y: y - 2, w: sw + 4, h: sw + 4 }); rb(x - 1, y - 1, sw + 2, sw + 2, id === sel ? '#ffe9a8' : '#59626e'); rb(x, y, sw, sw, '#161b22'); const bp = id === sel ? Math.round(selPop * 4) : 0; g.drawImage(ICON[id], x + 2 - (bp >> 1), y + 2 - (bp >> 1), 16 + bp, 16 + bp); if (i < 10) text(String((i + 1) % 10), x + 1, y + 6, '#cfd8dc', 5); if (id !== 'poing' && !ITEMS[id].held) text(String(have(id)), x + 12, y + 19, '#fff', 6); });
  const rs = Object.keys(P.inv).filter(id => ITEMS[id] && !ITEMS[id].hot && ITEMS[id].cat !== 'armor'), rx = (W - rs.length * 30) / 2 | 0;   // ressources et munitions
  rs.forEach((id, i) => { g.drawImage(ICON[id], rx + i * 30, H - 46); text(String(have(id)), rx + i * 30 + 17, H - 34, '#ffe9a8', 6); });
  if (curItem() === 'arc') text('Clic : tirer', x0, H - 29, '#cfd8dc', 5);
  toasts.forEach((t, i) => { g.globalAlpha = Math.min(1, t.life); textC(t.t, W / 2, 40 + i * 10 - (1 - clamp((2.8 - t.life) * 6, 0, 1)) * 6, '#fff', 8); g.globalAlpha = 1; });
  floats.forEach(f => text(f.t, f.x - cx - f.t.length * 1.5, f.y - cy - (1.2 - f.life) * 14, f.c, 6));
  banners.slice(0, 1).forEach(b => { const u = b.t, z = u < .3 ? 8 + 10 * (u / .3) * (1 + .3 * Math.sin(u / .3 * Math.PI)) : 18, a = u > 1.7 ? Math.max(0, (2.2 - u) / .5) : 1; g.globalAlpha = a; textC(b.txt, W / 2, H / 2 - 36, b.c, Math.round(z)); textC(b.sub, W / 2, H / 2 - 22, '#fff', 7); g.globalAlpha = 1; });
  g.strokeStyle = '#fff'; g.strokeRect(mx - 3, my - 3, 6, 6);
  if (ui) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, W, H); }
}

function start(sv) {
  if (sv) Object.assign(C, sv.C); else readC(); const B = BUILD[C.build];
  Object.assign(P, { x: WS / 2, y: WS / 2, hp: B.hp, max: B.hp, sp: 80 * B.sp, dm: B.dm, lv: 1, mount: null, xp: 0, inv: { baie: 3 }, sel: 0, armor: {}, spawn: null, face: 1, dir: 'd', anim: 0, cd: 0, hurt: 0, mv: false,
    spr: { d: [charSprite(C, 'd', 0), charSprite(C, 'd', 1)], u: [charSprite(C, 'u', 0), charSprite(C, 'u', 1)] } });
  buildPlayerAnims();
  structs.length = 0; craftQ.length = 0; floats.length = 0; [parts, rings, dying, flies, fallen, banners, shaking, slashes, ffs].forEach(a => a.length = 0); shake = redFlash = hpFlash = 0;
  for (let i = 0; i < 30; i++) ffs.push({ x: P.x + rr(-240, 240), y: P.y + rr(-135, 135), ph: rr(0, 6.28), a: rr(0, 6.28) });
  P.B = B; P.st = { hp: 0, sta: 0, food: 0, wat: 0, wgt: 0, spd: 0, mel: 0, fort: 0, craft: 0, tor: 0 }; P.pts = 0; applyStats(); P.hp = P.max; P.food = P.maxFood; P.water = P.maxWat; P.sta = P.maxSta; P.tired = false;
  dinos.length = 0; for (let i = 0; i < 45; i++) spawnWild();
  if (sv) applySave(sv);
  $('creator').classList.add('hide'); document.body.classList.add('playing'); state = 'play'; last = performance.now();
  if (!sv) say('Frappe les arbres, les rochers et l\'herbe haute, puis fabrique ton équipement (' + keyName('craft') + ')'); requestAnimationFrame(loop);
}
function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; saveFlash = Math.max(0, saveFlash - dt); if (!ui) update(dt); tickCraft(dt); if (ui === 'inv' && craftQ.length && now - lastInvR > 300) { lastInvR = now; renderInv(); } draw(); requestAnimationFrame(loop); }

// ---------- Sauvegarde (navigateur : localStorage, avec export / import en fichier) ----------
const SAVE_KEY = 'pixelark.save'; let saveFlash = 0;
const goneIds = (arr, n) => { const has = new Set(arr.map(o => o.id)), g = []; for (let i = 0; i < n; i++) if (!has.has(i)) g.push(i); return g; };
function snapshot() {
  return { v: 1, t: Date.now(), C: Object.assign({}, C), clock, day: Math.floor(clock / 6.283) + 1,
    P: { x: Math.round(P.x), y: Math.round(P.y), hp: Math.round(P.hp), xp: P.xp, lv: P.lv, pts: P.pts, st: P.st, inv: P.inv, armor: P.armor, sel: P.sel, food: P.food, water: P.water, sta: P.sta, spawn: P.spawn, face: P.face, dir: P.dir },
    gone: { trees: goneIds(trees, N0.trees), rocks: goneIds(rocks, N0.rocks), tufts: goneIds(tufts, N0.tufts) },
    bush: bushes.map(b => Math.round(b.t > 0 ? b.t : 0)), structs: structs.map(f => ({ id: f.id, x: Math.round(f.x), y: Math.round(f.y), q: f.q, t: f.t, inv: f.inv })),
    craft: craftQ.map(q => ({ id: q.id, t: q.t, dur: q.dur })), tames: dinos.filter(d => d.tame).map(d => ({ k: d.s.k, lvl: d.lvl, hp: Math.round(d.hp), x: Math.round(d.x), y: Math.round(d.y), saddle: !!d.saddle })) };
}
function saveGame(silent) {
  if (state !== 'play') return false;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot())); saveFlash = 1.6; if (!silent) say('Partie sauvegardée'); return true; }
  catch (e) { say('Sauvegarde impossible (stockage bloqué ou plein)'); return false; }
}
function readSave() { try { const sv = JSON.parse(localStorage.getItem(SAVE_KEY)); return sv && sv.v === 1 && sv.P && sv.C ? sv : null; } catch (e) { return null; } }
const hasSave = () => !!readSave();
function applySave(sv) {
  const s = sv.P; Object.assign(P, { x: s.x, y: s.y, xp: s.xp || 0, lv: s.lv || 1, pts: s.pts || 0, inv: s.inv || {}, armor: s.armor || {}, sel: s.sel || 0, spawn: s.spawn || null, face: s.face || 1, dir: s.dir || 'd' });
  Object.assign(P.st, s.st || {}); applyStats();
  P.hp = clamp(s.hp || P.max, 1, P.max); P.food = clamp(s.food == null ? P.maxFood : s.food, 0, P.maxFood); P.water = clamp(s.water == null ? P.maxWat : s.water, 0, P.maxWat); P.sta = P.maxSta;
  clock = sv.clock || clock;
  [[trees, 'trees'], [rocks, 'rocks'], [tufts, 'tufts']].forEach(([arr, k]) => { const g = new Set((sv.gone || {})[k] || []); for (let i = arr.length - 1; i >= 0; i--) if (g.has(arr[i].id)) arr.splice(i, 1); });
  (sv.bush || []).forEach((t, i) => { if (bushes[i]) bushes[i].t = t; });
  structs.length = 0; (sv.structs || []).forEach(f => structs.push({ id: f.id, x: f.x, y: f.y, q: f.q || 0, t: f.t || 0, inv: f.inv }));
  craftQ.length = 0; (sv.craft || []).forEach(q => { if (ITEMS[q.id]) craftQ.push({ id: q.id, t: q.t || 0, dur: q.dur }); });
  dinos.length = 0; for (let i = 0; i < 45; i++) spawnWild();   // les dinos sauvages sont regénérés autour de toi
  (sv.tames || []).forEach(t => { const sp = SP[t.k]; if (!sp) return; const m = 1 + .1 * (t.lvl - 1);
    dinos.push({ s: sp, x: t.x, y: t.y, lvl: t.lvl, hp: Math.min(t.hp, sp.hp * m), max: sp.hp * m, tor: 0, torMax: sp.tor * m, prog: 0, ko: false, tame: true, saddle: !!t.saddle, vx: 0, vy: 0, wt: 0, face: 1, cd: 0, aggro: false, flash: 0, anim: 0, mv: false }); });
  say('Partie chargée : bon retour !');
}
function refreshSaveBox() {
  const sv = readSave(), box = $('savebox'); if (!box) return;
  box.classList.toggle('hide', !sv); if (!sv) return;
  const ago = Date.now() - sv.t, txt = ago < 90000 ? 'à l\'instant' : ago < 5400000 ? 'il y a ' + Math.round(ago / 60000) + ' min' : ago < 129600000 ? 'il y a ' + Math.round(ago / 3600000) + ' h' : 'il y a ' + Math.round(ago / 86400000) + ' j';
  $('saveinfo').textContent = `Partie sauvegardée : ${sv.C.name} · Niv. ${sv.P.lv} · Jour ${sv.day || 1} · ${txt}`;
}
$('cont').onclick = () => { const sv = readSave(); if (sv) start(sv); };
$('msave').onclick = () => { saveGame(false); };
$('mquit').onclick = () => { saveGame(true); location.reload(); };
$('sexp').onclick = () => {
  const data = state === 'play' ? JSON.stringify(snapshot()) : localStorage.getItem(SAVE_KEY); if (!data) return alert('Aucune sauvegarde à exporter.');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = 'pixelark-sauvegarde.json'; a.click();
};
$('simp').onclick = () => $('sfile').click();
$('sfile').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader();
  r.onload = () => { try { const sv = JSON.parse(r.result); if (!sv || sv.v !== 1 || !sv.P || !sv.C) throw 0; localStorage.setItem(SAVE_KEY, r.result); location.reload(); } catch (err) { alert('Fichier de sauvegarde invalide.'); } }; r.readAsText(f); };
$('sdel').onclick = () => { if (!hasSave()) return alert('Aucune sauvegarde.'); if (confirm('Supprimer définitivement la sauvegarde ?')) { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} refreshSaveBox(); if (state === 'play') say('Sauvegarde supprimée'); } };
setInterval(() => { if (state === 'play' && !(P.dead > 0)) saveGame(true); }, 20000);   // sauvegarde automatique toutes les 20 s
addEventListener('pagehide', () => saveGame(true)); addEventListener('beforeunload', () => saveGame(true));
document.addEventListener && document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(true); });
refreshSaveBox();

// ---------- Monture (selle) et coffre de stockage ----------
const MOUNT = { raptor: 105, parasaur: 100, carno: 95, rex: 85, giga: 80, trike: 70, stego: 60, ankylo: 55, therizino: 70, diplo: 50 };
const SADDLE = { raptor: [0, .62], parasaur: [.02, .6], trike: [0, .55], stego: [-.03, .7], ankylo: [-.02, .55], carno: [-.02, .65], therizino: [-.04, .6], rex: [-.04, .68], giga: [-.04, .7], diplo: [-.02, .62] };
function saddlePos(d) { const sd = SADDLE[d.s.k] || [0, .6], w = d.s.an ? d.s.an.bw : 30, h = d.s.an ? d.s.an.bh : 20; return [d.x + d.face * sd[0] * w, d.y - sd[1] * h]; }
function mount(d) { P.mount = d; d.aggro = false; d.atk = null; ring(d.x, d.y - 12, 2, 26, '#ffe9a8', .4); emit(d.x, d.y - 14, 6, { c: ['#fff3b0', '#ffd54a'], kind: 'star', v0: 20, v1: 50, a: -1.57, sp: 1.2, g: 40, l0: .4, l1: .8, top: true }); say('Tu montes ' + d.s.n + ' (' + keyName('mount') + ' pour descendre)'); }
function dismount() { const d = P.mount; if (!d) return; P.mount = null; P.x = d.x + d.face * 16; P.y = d.y + 4; if (blocked(P.x, P.y)) { P.x = d.x; P.y = d.y + 8; } say('Tu descends'); }
function toggleMount() { if (P.dead > 0) return; if (P.mount) return dismount(); const d = near(dinos.filter(d => d.tame && d.saddle && !d.ko), 46); if (d) mount(d); else say('Aucun dino sellé à proximité'); }
function saddleUp() {
  const d = near(dinos.filter(d => d.tame && !d.saddle), 40); if (!d) return say('Approche-toi d\'un dino apprivoisé');
  if (!MOUNT[d.s.k]) return say(d.s.n + ' est trop petit pour être monté');
  P.cd = .6; take('selle'); d.saddle = true; ring(d.x, d.y - 10, 2, 24, '#ffd54a', .5); emit(d.x, d.y - 12, 8, { c: ['#fff3b0', '#ffd54a'], kind: 'star', v0: 20, v1: 55, g: 20, l0: .5, l1: .9, top: true }); say(d.s.n + ' porte une selle ! (' + keyName('mount') + ' pour monter)');
}
function mountAct() { const d = P.mount; if (d.atk || d.cd > 0) return; const t = near(dinos.filter(o => !o.tame), 14 * d.s.s + 24); P.cd = .3; if (t) startAtk(d, t); }
let chestRef = null, xferQ = 1;
function openChest(f) { chestRef = f; if (!f.inv) f.inv = {}; openUI('chest'); }
function renderChest() {
  const f = chestRef, ci = Object.keys(f.inv).filter(id => ITEMS[id]), pi = Object.keys(P.inv).filter(id => ITEMS[id]);
  const slots = (list, src, who) => { let h = ''; for (let i = 0; i < 20; i++) { const id = list[i]; h += id ? `<div class="slot" data-xfer="${id}" data-from="${who}" title="${ITEMS[id].n}"><img src="${icon(id)}"><b>${src[id]}</b></div>` : '<div class="slot"></div>'; } return h; };
  $('chestc').innerHTML = `<div class="ap"><h2>COFFRE</h2><div class="grid">${slots(ci, f.inv, 'c')}</div><div class="tabs"><button data-xq="all">Tout retirer</button>${ci.length ? '' : '<button data-take="1">Ramasser le coffre</button>'}</div></div>`
    + `<div class="ap"><h2>QUANTITÉ</h2><div class="tabs"><button data-q="1" class="${xferQ === 1 ? 'on' : ''}">×1</button><button data-q="5" class="${xferQ === 5 ? 'on' : ''}">×5</button><button data-q="999" class="${xferQ === 999 ? 'on' : ''}">Tout</button></div><p>Clique sur un objet pour le déplacer.</p><p>Poids : ${Math.round(weight())} / ${P.maxW}</p><p>${keyName('feed')} ou Échap pour fermer</p></div>`
    + `<div class="ap"><h2>INVENTAIRE</h2><div class="grid">${slots(pi, P.inv, 'p')}</div><div class="tabs"><button data-xq="allp">Tout déposer</button></div></div>`;
}
$('chestc').onclick = e => {
  let t = e.target; while (t && t !== $('chestc') && !(t.dataset && (t.dataset.xfer || t.dataset.q || t.dataset.xq || t.dataset.take))) t = t.parentNode; if (!t || !t.dataset) return; const d = t.dataset, f = chestRef; if (!f) return;
  const mv = (id, from, n) => { const src = from === 'c' ? f.inv : P.inv; n = Math.min(n, src[id] || 0); if (n <= 0) return; src[id] -= n; if (src[id] <= 0) delete src[id]; const dst = from === 'c' ? P.inv : f.inv; dst[id] = (dst[id] || 0) + n; };
  if (d.xfer) mv(d.xfer, d.from, xferQ); else if (d.q) xferQ = +d.q; else if (d.xq === 'all') Object.keys(f.inv).forEach(id => mv(id, 'c', 9999)); else if (d.xq === 'allp') Object.keys(P.inv).forEach(id => mv(id, 'p', 9999));
  else if (d.take) { if (Object.keys(f.inv).length) return; structs.splice(structs.indexOf(f), 1); give('coffre', 1); closeUI(); return; }
  renderChest();
};

// ---------- Contrôles tactiles (téléphone / tablette) ----------
(function touchControls() {
  const on = typeof window !== 'undefined' && ('ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0 || /[?&]touch=1/.test(location.search));
  if (!on) return; document.body.classList.add('touch');
  const joyEl = $('joy'), knob = $('knob'); let jid = null;
  const upd = e => { const r = joyEl.getBoundingClientRect(), R0 = r.width / 2; let x = (e.clientX - (r.left + R0)) / R0, y = (e.clientY - (r.top + R0)) / R0; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } joy.x = x; joy.y = y; knob.style.transform = `translate(${x * R0 * .55}px,${y * R0 * .55}px)`; };
  const rel = () => { jid = null; joy.x = joy.y = 0; knob.style.transform = 'translate(0,0)'; };
  joyEl.addEventListener('pointerdown', e => { e.preventDefault(); jid = e.pointerId; try { joyEl.setPointerCapture(e.pointerId); } catch (_) {} upd(e); });
  document.addEventListener('pointermove', e => { if (jid === e.pointerId) upd(e); });
  ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, e => { if (jid === e.pointerId) rel(); }));
  document.querySelectorAll('[data-t]').forEach(b => {
    const t = b.dataset.t;
    b.addEventListener('pointerdown', e => {
      e.preventDefault(); if (state !== 'play') return;
      if (t === 'attack' || t === 'sprint') { TV[t] = true; return; }
      if (ui && t !== 'menu' && t !== 'inv') return;
      if (t === 'use') useE(); else if (t === 'mount') toggleMount(); else if (t === 'narco') narco();
      else if (t === 'inv') { if (ui === 'inv') closeUI(); else if (!ui) { invTab = 'inv'; openUI('inv'); } }
      else if (t === 'craft') { invTab = 'craft'; openUI('inv'); } else if (t === 'menu') { if (!ui || ui === 'settings') openUI('menu'); else closeUI(); }
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, () => { if (t === 'attack' || t === 'sprint') TV[t] = false; }));
  });
})();
