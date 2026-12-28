'use strict';
/* ===== Oficina de modelos: tudo é montado com formas simples, face por face ===== */
const UNIT = { ico2: new THREE.IcosahedronGeometry(1, 2) };
/* ===== Texturas desenhadas à mão pelo código (128 px, estilo PS1) ===== */
function canvasTex(w, h, fn, rep = true) {
  // desenha no dobro do tamanho e põe um granulado fino por cima: mais detalhe sem perder o jeito pixelado
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const x = c.getContext('2d'); x.scale(2, 2); fn(x, w, h, RNG(w * 31 + h + fn.toString().length)); x.setTransform(1, 0, 0, 1, 0, 0);
  try { const im = x.getImageData(0, 0, w * 2, h * 2), d = im.data, r = RNG(w * 7 + h); for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const k = 1 + (r() - .5) * .1; d[i] = Math.min(255, d[i] * k); d[i + 1] = Math.min(255, d[i + 1] * k); d[i + 2] = Math.min(255, d[i + 2] * k); } x.putImageData(im, 0, 0); } catch (e) { }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
function speck(x, w, h, r, n, col, s = 2) { for (let i = 0; i < n; i++) { x.fillStyle = col(r); x.fillRect(Math.floor(r() * w), Math.floor(r() * h), r.int(1, s), r.int(1, s)); } }
function bricks(hue, sat, l0, rows, colsN, mortar) {
  return (x, w, h, r) => {
    x.fillStyle = mortar; x.fillRect(0, 0, w, h); const rh = h / rows;
    for (let j = 0; j < rows; j++) { const cw = w / colsN, off = j % 2 ? cw / 2 : 0; for (let i = -1; i <= colsN; i++) { const l = l0 + r.range(-6, 6), X = Math.round(i * cw + off) + 1, Y = Math.round(j * rh) + 1, W = Math.round(cw) - 2, H = Math.round(rh) - 2; x.fillStyle = hsl(hue + r.range(-10, 10), sat, l); x.fillRect(X, Y, W, H); x.fillStyle = hsl(hue, sat, l + 8, .7); x.fillRect(X, Y, W, 2); x.fillStyle = hsl(hue, sat, l - 11, .8); x.fillRect(X, Y + H - 3, W, 3); x.fillRect(X + W - 2, Y, 2, H); } }
    speck(x, w, h, r, 500, q => hsl(hue, sat, l0 + q.range(-14, 12), .4), 3);
    x.strokeStyle = hsl(hue, sat, l0 - 18, .6); for (let i = 0; i < 4; i++) { x.beginPath(); let a = r() * w, b = r() * h; x.moveTo(a, b); for (let k = 0; k < 6; k++) x.lineTo(a += r.range(-7, 7), b += r.range(2, 9)); x.stroke(); }
  };
}
const TEX = {};
function buildTextures() {
  TEX.stone = canvasTex(128, 128, bricks(268, 13, 41, 8, 4, '#1d1826'));
  TEX.panel = canvasTex(128, 128, (x, w, h, r) => { // papel de parede com lambri
    x.fillStyle = '#5a2338'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#64293f' : '#521e32'; x.fillRect(i * 16, 0, 16, h); }
    x.fillStyle = '#9a6a3f'; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const X = i * 32 + (j % 2 ? 16 : 0) + 8, Y = j * 20 + 8; x.beginPath(); x.moveTo(X, Y - 6); x.lineTo(X + 4, Y); x.lineTo(X, Y + 6); x.lineTo(X - 4, Y); x.fill(); x.fillRect(X - 1, Y - 9, 2, 18); }
    x.fillStyle = '#3f2617'; x.fillRect(0, 84, w, 44); x.fillStyle = '#6b4327'; x.fillRect(0, 82, w, 5); x.fillStyle = '#26150c'; x.fillRect(0, 87, w, 2);
    for (let i = 0; i < 4; i++) { x.fillStyle = '#4d2f1c'; x.fillRect(i * 32 + 4, 94, 24, 26); x.fillStyle = '#2b190f'; x.fillRect(i * 32 + 4, 94, 24, 2); x.fillRect(i * 32 + 4, 94, 2, 26); x.fillStyle = '#6b4327'; x.fillRect(i * 32 + 6, 118, 22, 2); }
    speck(x, w, h, r, 500, q => `rgba(0,0,0,${q() * .25})`, 3);
  });
  TEX.planks = canvasTex(128, 128, (x, w, h, r) => { for (let i = 0; i < 8; i++) { const l = r.range(19, 27); x.fillStyle = hsl(22, 38, l); x.fillRect(i * 16, 0, 16, h); x.fillStyle = hsl(22, 40, l - 11); x.fillRect(i * 16, 0, 1, h); x.fillStyle = hsl(24, 38, l + 5); x.fillRect(i * 16 + 1, 0, 1, h); const c = r.int(0, 127); x.fillStyle = '#120a07'; x.fillRect(i * 16, c, 16, 2); x.fillRect(i * 16 + 3, c + 4, 2, 2); x.fillRect(i * 16 + 11, c + 4, 2, 2); for (let k = 0; k < 9; k++) { x.fillStyle = hsl(20, 36, l - 5, .8); x.fillRect(i * 16 + r.int(2, 13), r.int(0, 127), 1, r.int(8, 30)); } } });
  TEX.flag = canvasTex(128, 128, (x, w, h, r) => { x.fillStyle = '#17131d'; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const l = r.range(27, 38); x.fillStyle = hsl(255 + r.range(-15, 15), 9, l); x.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); x.fillStyle = hsl(255, 10, l + 6); x.fillRect(i * 32 + 1, j * 32 + 1, 30, 2); x.fillStyle = hsl(255, 10, l - 9); x.fillRect(i * 32 + 1, j * 32 + 28, 30, 3); } speck(x, w, h, r, 700, q => hsl(255, 10, q.range(18, 42), .35), 3); });
  TEX.leaves = canvasTex(128, 128, (x, w, h, r) => { x.fillStyle = '#33261b'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const c = r.pick(['#6e3a1b', '#8b4a1e', '#5a2f1a', '#47331f', '#a35f22', '#3c3a20', '#7a2c1c']); x.fillStyle = c; x.save(); x.translate(r() * w, r() * h); x.rotate(r() * 6); x.fillRect(-3, -1, r.int(3, 6), r.int(2, 3)); x.restore(); } });
  TEX.dirt = canvasTex(128, 128, (x, w, h, r) => { x.fillStyle = '#4b3a2c'; x.fillRect(0, 0, w, h); speck(x, w, h, r, 1500, q => hsl(26, 27, q.range(15, 31), .7), 5); speck(x, w, h, r, 60, q => hsl(30, 10, q.range(35, 50)), 5); });
  TEX.marble = canvasTex(128, 128, bricks(42, 17, 62, 4, 2, '#5b564e'));
  TEX.mosaic = canvasTex(128, 128, (x, w, h, r) => { x.fillStyle = '#6d675b'; x.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const d = Math.max(Math.abs(i - 7.5), Math.abs(j - 7.5)); const k = d > 7 ? '#2f5f63' : d > 6 ? '#c9bfa5' : (d > 5 ? '#8f3a2c' : ((i + j) % 4 === 0 || (i - j) % 4 === 0 ? '#3f7a78' : '#b8ae94')); x.fillStyle = k; x.fillRect(i * 8 + 1, j * 8 + 1, 7, 7); x.fillStyle = `rgba(0,0,0,${r() * .3})`; x.fillRect(i * 8 + 1, j * 8 + 1, 7, 7); } });
  TEX.sand = canvasTex(128, 128, (x, w, h, r) => { x.fillStyle = '#9b8a6a'; x.fillRect(0, 0, w, h); speck(x, w, h, r, 1700, q => hsl(39, 24, q.range(38, 62), .6), 4); for (let i = 0; i < 20; i++) { x.fillStyle = hsl(39, 20, 34, .5); const y = i * 6.4; for (let k = 0; k < 128; k += 4) x.fillRect(k, y + Math.sin(k * .1 + i) * 2, 4, 1); } });
  TEX.dark = canvasTex(128, 128, bricks(222, 17, 33, 8, 4, '#121620'));
  TEX.crimson = canvasTex(128, 128, (x, w, h, r) => { x.fillStyle = '#4a0f1e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#541326' : '#430c1a'; x.fillRect(i * 8, 0, 8, h); } x.fillStyle = '#8a6a4a'; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const X = i * 32 + (j % 2 ? 16 : 0) + 8, Y = j * 26 + 14; x.fillRect(X - 1, Y - 10, 2, 20); x.beginPath(); x.moveTo(X, Y - 7); x.quadraticCurveTo(X + 11, Y - 12, X + 9, Y); x.lineTo(X, Y + 5); x.lineTo(X - 9, Y); x.quadraticCurveTo(X - 11, Y - 12, X, Y - 7); x.fill(); } x.fillStyle = '#1c1420'; x.fillRect(0, 84, w, 44); x.fillStyle = '#6a5a50'; x.fillRect(0, 82, w, 4); for (let i = 0; i < 4; i++) { x.fillStyle = '#2a1e2e'; x.fillRect(i * 32 + 4, 93, 24, 28); x.fillStyle = '#0e0a12'; x.fillRect(i * 32 + 4, 93, 24, 2); x.fillRect(i * 32 + 4, 93, 2, 28); x.fillStyle = '#4a3a48'; x.fillRect(i * 32 + 6, 119, 22, 2); } speck(x, w, h, r, 500, q => `rgba(0,0,0,${q() * .3})`, 3); });
  TEX.checker = canvasTex(128, 128, (x, w, h, r) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const k = (i + j) % 2; x.fillStyle = k ? hsl(225, 10, r.range(13, 18)) : hsl(215, 14, r.range(60, 68)); x.fillRect(i * 32, j * 32, 32, 32); x.strokeStyle = k ? 'rgba(160,170,200,.25)' : 'rgba(60,70,100,.35)'; x.beginPath(); let a = i * 32 + r() * 32, b = j * 32; x.moveTo(a, b); for (let q = 0; q < 5; q++) x.lineTo(a += r.range(-6, 6), b += 7); x.stroke(); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(i * 32, j * 32, 32, 1); x.fillRect(i * 32, j * 32, 1, 32); } });
  TEX.darkflag = canvasTex(128, 128, (x, w, h, r) => { x.fillStyle = '#0e1018'; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const l = r.range(22, 32); x.fillStyle = hsl(222, 13, l); x.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); x.fillStyle = hsl(222, 14, l + 6); x.fillRect(i * 32 + 1, j * 32 + 1, 30, 2); x.fillStyle = hsl(222, 14, l - 8); x.fillRect(i * 32 + 1, j * 32 + 28, 30, 3); } speck(x, w, h, r, 700, q => hsl(222, 12, q.range(14, 36), .35), 3); });
  TEX.snow = canvasTex(128, 128, (x, w, h, r) => { x.fillStyle = '#aebdd4'; x.fillRect(0, 0, w, h); speck(x, w, h, r, 1600, q => hsl(214, 30, q.range(66, 88), .5), 6); speck(x, w, h, r, 120, q => hsl(214, 24, q.range(48, 60), .4), 5); });
  TEX.grass = canvasTex(128, 128, (x, w, h, r) => { x.fillStyle = '#2f3f2c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { x.fillStyle = hsl(r.range(85, 130), 24, r.range(14, 30)); x.fillRect(r() * w, r() * h, 1, r.int(2, 6)); } speck(x, w, h, r, 60, q => q.pick(['#d8c8e8', '#e8d890']), 2); });
  TEX.plaster = canvasTex(128, 128, (x, w, h, r) => { x.fillStyle = '#80705e'; x.fillRect(0, 0, w, h); speck(x, w, h, r, 1300, q => hsl(32, 16, q.range(36, 52), .4), 7); x.strokeStyle = 'rgba(40,28,22,.5)'; for (let i = 0; i < 6; i++) { x.beginPath(); let a = r() * w, b = r() * h; x.moveTo(a, b); for (let k = 0; k < 6; k++) x.lineTo(a += r.range(-9, 9), b += r.range(2, 9)); x.stroke(); } });
  TEX.cobble = canvasTex(128, 128, (x, w, h, r) => { x.fillStyle = '#1f151e'; x.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = -1; i < 8; i++) { const X = i * 16 + (j % 2 ? 8 : 0), l = r.range(26, 40); x.fillStyle = hsl(338 + r.range(-20, 20), 11, l); x.beginPath(); x.ellipse(X + 8, j * 16 + 8, 7.2, 6.8, 0, 0, 7); x.fill(); x.fillStyle = hsl(345, 14, l + 9, .6); x.beginPath(); x.ellipse(X + 7, j * 16 + 6, 4, 2.6, 0, 0, 7); x.fill(); } });
  TEX.portraits = [0, 1, 2, 3, 4].map(s => canvasTex(48, 64, (x, w, h) => {
    const r = RNG(s * 97 + 5), H = r.range(0, 360); const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, hsl(H, 30, 22)); gr.addColorStop(1, hsl(H + 40, 35, 9)); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = hsl(H + 180, 32, 20); x.beginPath(); x.ellipse(24, 64, 20, 23, 0, 0, 7); x.fill(); const sk = r.pick(['#c9a98a', '#9fb3a0', '#d8cfc4', '#8a6a55']); x.fillStyle = sk; x.fillRect(20, 36, 8, 9); x.beginPath(); x.ellipse(24, 28, 9, 12, 0, 0, 7); x.fill();
    x.fillStyle = hsl(r.range(10, 50), 30, 15); x.beginPath(); x.ellipse(24, 19, 11, 7, 0, 0, 7); x.fill(); if (s % 2) { x.fillRect(12, 18, 4, 22); x.fillRect(32, 18, 4, 22); } if (s === 2) { x.fillStyle = '#1b1420'; x.beginPath(); x.moveTo(24, -2); x.lineTo(36, 20); x.lineTo(12, 20); x.fill(); x.fillRect(7, 18, 34, 3); }
    x.fillStyle = '#fff'; x.fillRect(18, 27, 4, 3); x.fillRect(26, 27, 4, 3); x.fillStyle = '#a01818'; x.fillRect(19 + s % 2, 27, 2, 3); x.fillRect(27 + s % 2, 27, 2, 3); x.fillStyle = '#4a2020'; x.fillRect(20, 35, 8, 1);
    for (let i = 0; i < 200; i++) { x.fillStyle = `rgba(0,0,0,${r() * .25})`; x.fillRect(r() * w, r() * h, 3, 1); }
  }, false));
}

/* ===== Relíquias ===== */
const GOLD = '#d9a032', IRON = '#5b5a66', BONE = '#d8cdb4', WOOD = '#5b3a24', CLAY = '#b0562f', STONE = '#a5a294';
for (const c of [GOLD, '#b98a35', '#a8761f', '#c98a18']) METAL.set(new THREE.Color(c).getHex(), 'ouro'); for (const c of [IRON, '#b9bfc8', '#9aa0ab', '#8d939e', '#b8bec8', '#6c727d', '#5c626c', '#474a57', '#2f2f38', '#b7b9c4']) METAL.set(new THREE.Color(c).getHex(), 'ferro');
// v: faixa de valor · p: peso · frag: quanto quebra · tr: mania (barulho/brilha)
const ITEMS = {
  calice: { n: 'Cálice de Baco', v: [12, 28], p: 1, frag: 0 },
  pocao: { n: 'Poção Duvidosa', v: [10, 24], p: 1, frag: 1.6 },
  cranio: { n: 'Caveira de Escritório', v: [14, 32], p: 1, frag: .4 },
  livro: { n: 'Livro que Morde', v: [16, 38], p: 1, frag: 0, tr: 'barulho' },
  ampulheta: { n: 'Ampulheta Rachada', v: [14, 34], p: 1, frag: 1.4 },
  gancho: { n: 'Gancho de Capitão', v: [12, 26], p: 1, frag: 0 },
  medalhao: { n: 'Medalhão da Lua', v: [20, 44], p: 1, frag: 0 },
  abobora: { n: 'Abóbora Risonha', v: [18, 42], p: 2, frag: .9, tr: 'barulho' },
  pena: { n: 'Pena de Anjo', v: [22, 48], p: 0, frag: 0 },
  elmo: { n: 'Elmo Espartano', v: [26, 54], p: 2, frag: 0 },
  lira: { n: 'Lira de Orfeu', v: [28, 60], p: 1, frag: .7 },
  cristal: { n: 'Bola de Cristal', v: [30, 62], p: 1, frag: 1.8 },
  cartucho: { n: 'Cartucho Dourado', v: [36, 70], p: 0, frag: .3 },
  ovo: { n: 'Ovo de Dragão', v: [55, 96], p: 3, frag: 1 },
  coroa: { n: 'Coroa do Rei Afogado', v: [62, 120], p: 1, frag: 0 },
  maca: { n: 'Maçã de Ouro da Discórdia', v: [75, 135], p: 1, frag: 0, tr: 'brilha' },
  // --- grandes: só com as duas mãos ---
  anfora: { n: 'Ânfora de Pandora', big: 1, v: [44, 92], p: 4, frag: 2 },
  espelho: { n: 'Espelho Fofoqueiro', big: 1, v: [52, 104], p: 3, frag: 2.2 },
  caldeirao: { n: 'Caldeirão da Tia', big: 1, v: [40, 76], p: 6, frag: 0 },
  busto: { n: 'Busto de Filósofo', big: 1, v: [44, 88], p: 5, frag: 1.1 },
  bau: { n: 'Baú de Dotes', big: 1, v: [60, 118], p: 6, frag: 0 },
  relogio: { n: 'Relógio das Treze Horas', big: 1, v: [58, 112], p: 5, frag: 1.3, tr: 'barulho' },
  gaiola: { n: 'Gaiola da Fada Brava', big: 1, v: [54, 106], p: 3, frag: .6, tr: 'brilha' },
  ancora: { n: 'Âncora Maldita', big: 1, v: [46, 86], p: 7, frag: 0 }
};
const PAINT_ITEM = { n: 'Pintura Saqueada', p: 1, frag: .2 };
const TOKEN_ITEM = { n: 'Ficha Dourada', p: 0, frag: 0 };
ITEMS.chave = { n: 'Chave do Cofre de Hades', p: 0, frag: 0, off: 1, v: [5, 5] };
ITEMS.pintura = PAINT_ITEM; ITEMS.ficha = TOKEN_ITEM; PAINT_ITEM.v = TOKEN_ITEM.v = [10, 20]; PAINT_ITEM.off = TOKEN_ITEM.off = 1;
for (const k in ITEMS) ITEMS[k].draw = (b, g) => b.peca(k, 0, 0, 0, 0, 0, 0, 1, { g }); // cada relíquia é uma peça esculpida (modelos/pecas.json)
const rarity = v => v >= 58 ? 2 : v >= 28 ? 1 : 0;
const RAR = ['Comum', 'Raro', 'Lendário'], RARC = ['#eadfc8', '#5fd6c4', '#ffc23d'];

function skull(b, g, x, y, z, s = 1, eye = null, osso = BONE) {
  b.push(x, y, z, 0, 0, 0, s / .8); b.peca('o_cranio', 0, -.12, 0, 0, 0, 0, 1, osso === BONE ? {} : { tinta: new THREE.Color(osso).multiplyScalar(1 / .75) }); b.pop();
  if (eye) { g.push(x, y, z, 0, 0, 0, s); g.sph(.02, eye, -.042, .012, .092); g.sph(.02, eye, .042, .012, .092); g.pop(); }
}
function pumpkin(b, g, x, y, z, r, face = true) { b.push(x, y, z, 0, 0, 0, r / .2); b.peca(face ? 'abobora' : 'o_abobrinha', 0, -.15, 0, 0, 0, 0, 1, { g: { cola: (D, M, o) => { g.cola(D, M, o); } } }); b.pop(); }

/* ===== Monstros ===== cada um devolve { root, anim(dt, m) } */
function part(parent, fn, x = 0, y = 0, z = 0, mat) { const g = make(fn, mat); g.position.set(x, y, z); parent.add(g); return g; }
const MON = {
  anjo() {
    const root = new THREE.Group(), S = '#aeb0a8', S2 = '#8d9189', mat = MAT.novo();
    const body = part(root, b => {
      b.cyl(.52, .6, .14, '#74776f', 0, .07, 0, 0, 0, 0, 8);
      b.robe([[.5, .14], [.44, .3], [.36, .8], [.3, 1.2], [.235, 1.42], [.25, 1.6]], S, { seg: 26, amp: .13, n: 9, sz: .85 });
      b.sph(.27, S, 0, 1.66, 0, 1.05, .75, .7); b.cyl(.08, .1, .16, S, 0, 1.86, 0); b.tor(.25, .025, S2, 0, 1.42, 0, 1.57, 0, 0, TAU, 4, 12);
    }, 0, 0, 0, mat);
    const head = part(root, b => {
      b.sph(.15, S, 0, .13, 0, .9, 1.15, 1); b.sph(.175, S2, 0, .18, -.045, 1, 1, .95); for (let i = 0; i < 9; i++) { const a = 1.2 + i * .47; b.tube([[Math.sin(a) * .13, .2, Math.cos(a) * .13 - .03], [Math.sin(a) * .19, .02, Math.cos(a) * .19 - .05], [Math.sin(a) * .17, -.16, Math.cos(a) * .17 - .06]], .05, .025, S2, 5); }
      b.box(.03, .07, .04, S, 0, .11, .15); b.box(.055, .02, .03, '#30322f', -.055, .145, .132); b.box(.055, .02, .03, '#30322f', .055, .145, .132); b.box(.012, .2, .02, '#3a3c38', .045, .14, .14, 0, 0, .35);
      b.tor(.24, .018, '#c79a3a', 0, .42, -.08, 1.35, 0, 0, 4.4, 4, 12);
    }, 0, 1.92, .02, mat);
    const evil = part(head, (b, g) => { b.sph(.055, '#121311', 0, .015, .125, 1, 1.5, .5); g.k = 3; g.sph(.022, '#ff3b30', -.055, .145, .15); g.sph(.022, '#ff3b30', .055, .145, .15); });
    const pray = part(root, b => { for (const s of [-1, 1]) { b.limb(s * .28, 1.72, 0, s * .27, 1.36, .2, .085, .07, S); b.limb(s * .27, 1.36, .2, s * .035, 1.6, .33, .065, .045, S); b.box(.045, .2, .08, S, s * .03, 1.69, .34, -.2); } }, 0, 0, 0, mat);
    const grab = part(root, b => { for (const s of [-1, 1]) { b.limb(s * .28, 1.72, 0, s * .4, 1.62, .4, .085, .065, S); b.limb(s * .4, 1.62, .4, s * .25, 1.78, .78, .065, .045, S); for (let i = 0; i < 4; i++) b.limb(s * (.21 + i * .03), 1.79, .78, s * (.17 + i * .045), 1.84 - i * .02, .98, .02, .008, S, 4); } }, 0, 0, 0, mat);
    part(root, b => {
      for (const s of [-1, 1]) { const L = s < 0 ? 1 : .52; b.tube([[s * .1, 1.6, -.16], [s * .5, 2.05, -.34], [s * .95 * L, 2.3 * (s < 0 ? 1 : .93), -.42]], .07, .05, S2); const n = s < 0 ? 11 : 5; for (let i = 0; i < n; i++) { const t = i / 10, X = s * lerp(.18, .98, t), Y = lerp(1.65, 2.3, Math.sqrt(t)); for (let k = 0; k < 2; k++) { const len = (k ? .62 : 1.15) * (1 - t * .25); b.plate([[-.075, 0], [.075, 0], [.06, -len * .7], [0, -len], [-.06, -len * .7]], .02, k ? S : S2, X, Y, -.34 - k * -.05 - t * .08, .06, 0, s * (.1 + t * .32)); } } }
    }, 0, 0, 0, mat);
    grab.visible = evil.visible = false;
    return { root, h: 2.3, r: .5, anim(dt, m) { const near = m.near && !m.stun; pray.visible = !near; grab.visible = evil.visible = near; head.rotation.x = near ? -.1 : .42; body.rotation.z = m.moving ? Math.sin(m.t * 30) * .02 : 0; } };
  },
  vampiro() {
    const root = new THREE.Group(), D = '#2b2036', R = '#8c1c2e', P = '#e6dbe4'; const bodyG = new THREE.Group(); root.add(bodyG);
    part(bodyG, b => {
      for (const s of [-1, 1]) { b.limb(s * .1, .95, 0, s * .11, .1, 0, .09, .065, '#1b1622'); b.box(.12, .09, .27, '#0e0b12', s * .11, .05, .05); }
      b.robe([[.42, .16], [.36, .5], [.25, 1.02], [.24, 1.3], [.27, 1.52]], D, { seg: 22, amp: .12, n: 6, a0: .5, a1: TAU - .5, sz: .8, in: R, rag: .1 });
      b.sph(.2, R, 0, 1.28, .03, .95, 1.45, .7); b.box(.02, .4, .02, GOLD, 0, 1.25, .175); b.sph(.24, D, 0, 1.52, -.01, 1.1, .45, .72); b.plate([[-.07, 0], [.07, 0], [.05, -.2], [0, -.26], [-.05, -.2]], .04, '#f2ecea', 0, 1.56, .14, .1); b.sph(.03, '#d02c3c', 0, 1.54, .19);
      for (const s of [-1, 1]) b.plate([[0, 0], [s * .2, .02], [s * .26, .36], [s * .1, .22]], .02, D, s * .05, 1.52, -.02, -.25, s * .5); b.plate([[-.2, 0], [.2, 0], [.26, .3], [0, .2], [-.26, .3]], .02, R, 0, 1.52, -.14, -.12);
    });
    const head = part(bodyG, (b, g) => { b.cyl(.055, .065, .14, P, 0, -.02, 0); b.sph(.125, P, 0, .15, 0, .88, 1.22, 1); b.box(.13, .06, .1, P, 0, .055, .045); b.sph(.135, '#15101c', 0, .215, -.03, .98, .9, 1.02); b.plate([[-.1, 0], [0, -.06], [.1, 0], [.08, .06], [-.08, .06]], .05, '#15101c', 0, .235, .07, -.35); for (const s of [-1, 1]) { b.cone(.03, .11, P, s * .12, .17, 0, 0, 0, -s * .5, 4); b.box(.05, .012, .02, '#15101c', s * .05, .19, .12, 0, 0, s * .3); b.cone(.009, .035, '#fff', s * .025, .035, .1, Math.PI, 0, 0, 4); } b.box(.026, .055, .035, P, 0, .13, .125); b.box(.06, .012, .02, '#7a1626', 0, .06, .1); g.k = 2.6; g.sph(.016, '#ff2a3c', -.047, .163, .115); g.sph(.016, '#ff2a3c', .047, .163, .115); }, 0, 1.62, .01);
    const arm = s => { const g = new THREE.Group(); g.position.set(s * .27, 1.52, 0); bodyG.add(g); part(g, b => { b.limb(0, 0, 0, s * .04, -.32, .02, .075, .06, D); }); const f = new THREE.Group(); f.position.set(s * .04, -.32, .02); g.add(f); part(f, b => { b.limb(0, 0, 0, 0, -.26, 0, .06, .055, D); b.cyl(.065, .06, .05, '#f2ecea', 0, -.27, 0); b.sph(.045, P, 0, -.33, 0, .8, 1.2, .6); for (let i = 0; i < 4; i++) b.limb(-.03 + i * .02, -.36, 0, -.036 + i * .024, -.47, .02, .011, .005, P, 4); }); return [g, f]; };
    const L = arm(-1), Rr = arm(1);
    const N = 70, pg = new THREE.BufferGeometry(), pp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = RND() * TAU, h = RND() * 1.9; pp[i * 3] = Math.sin(a) * (.3 + RND() * .3); pp[i * 3 + 1] = h; pp[i * 3 + 2] = Math.cos(a) * (.3 + RND() * .3); } pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    const spark = new THREE.Points(pg, new THREE.PointsMaterial({ color: new THREE.Color(2.3, 1.9, 2.4), size: .05, transparent: true })); root.add(spark); spark.visible = false; let pose = 0;
    return { root, h: 1.95, r: .4, anim(dt, m) {
      pose = damp(pose, m.lit ? 1 : 0, 9, dt); spark.visible = pose > .4; spark.rotation.y += dt * 1.4; spark.material.size = .03 + Math.abs(Math.sin(m.t * 9)) * .05; const w = m.moving ? Math.sin(m.t * 5) : Math.sin(m.t * 1.5) * .2, hunt = m.hunt && !m.lit ? 1 : 0;
      L[0].rotation.set(lerp(w * .25 - hunt * 1.4, -.5, pose), 0, lerp(-.12, -1.35, pose)); L[1].rotation.set(lerp(-.2, -.4, pose), 0, lerp(0, -.5, pose)); Rr[0].rotation.set(lerp(-w * .25 - hunt * 1.4, -2.5, pose), 0, lerp(.12, .75, pose)); Rr[1].rotation.set(lerp(-.2, -.5, pose), 0, lerp(0, -1.9, pose));
      head.rotation.set(lerp(0, -.5, pose), lerp(0, .6, pose), lerp(0, .3, pose)); bodyG.position.y = m.moving ? .06 + Math.sin(m.t * 5) * .03 : .02; bodyG.rotation.x = hunt * .15;
    } };
  },
  cavaleiro() {
    const root = new THREE.Group(), H = '#26222b', H2 = '#19161d', body = new THREE.Group(); root.add(body);
    part(body, (b, g) => {
      b.sph(.42, H, 0, 1.38, .05, .82, .95, 1.75); b.sph(.4, H, 0, 1.42, .55, .85, 1.02, .95); b.sph(.41, H, 0, 1.42, -.55, .88, 1, 1);
      b.tube([[0, 1.55, .72], [0, 1.95, 1.02], [0, 2.25, 1.22]], .27, .15, H, 8); b.limb(0, 2.32, 1.12, 0, 2.02, 1.66, .16, .085, H, 7); b.limb(0, 2.02, 1.66, 0, 1.96, 1.74, .085, .07, H2, 7);
      for (const s of [-1, 1]) { b.cone(.05, .18, H, s * .08, 2.47, 1.1, -.2, 0, -s * .2, 4); b.box(.02, .3, .03, '#6b3420', s * .1, 2.17, 1.4, .95); }
      b.box(.6, .09, .75, '#5c1f22', 0, 1.79, 0); b.robe([[.52, 1.3], [.45, 1.6], [.36, 1.8]], '#5c1f22', { seg: 16, amp: .02, n: 4, sz: 1.05, rag: .06 });
      g.k = 3; g.sph(.032, '#ffb030', -.1, 2.24, 1.3); g.sph(.032, '#ffb030', .1, 2.24, 1.3);
    });
    const mane = part(body, (b, g) => { g.k = 2; for (let i = 0; i < 9; i++) { const t = i / 8; g.cone(.07, .34 - t * .08, i % 2 ? '#ff6a1a' : '#ffa52a', 0, lerp(1.86, 2.5, t), lerp(.62, 1.04, t), -.9 + t * .3, 0, (i % 2 ? .15 : -.15), 4); } for (let i = 0; i < 5; i++) g.cone(.07, .5, i % 2 ? '#ff6a1a' : '#ffa52a', (i - 2) * .035, 1.4 - i * .02, -1.05 - i * .03, -2.5 - i * .06, 0, 0, 4); });
    const legs = [[-.2, .72], [.2, .72], [-.2, -.62], [.2, -.62]].map(([x, z], i) => { const up = new THREE.Group(); up.position.set(x, 1.22, z); body.add(up); part(up, b => b.limb(0, .1, 0, 0, -.5, i < 2 ? .02 : -.04, .15, .075, H)); const lo = new THREE.Group(); lo.position.set(0, -.5, 0); up.add(lo); part(lo, (b, g) => { b.limb(0, 0, 0, 0, -.56, .02, .07, .05, H2); b.cyl(.07, .1, .12, '#0f0d12', 0, -.64, .03); g.k = 1.6; g.cone(.05, .14, '#ff7a1a', 0, -.52, -.06, -.7, 0, 0, 4); }); return [up, lo]; });
    const rider = new THREE.Group(); rider.position.set(0, 1.8, -.05); body.add(rider);
    part(rider, (b, g) => {
      const K = '#2f3440'; for (const s of [-1, 1]) { b.limb(s * .14, .1, 0, s * .42, -.2, .32, .13, .1, '#38303a'); b.limb(s * .42, -.2, .32, s * .44, -.72, .22, .1, .08, '#120f14'); b.box(.12, .08, .28, '#120f14', s * .44, -.75, .28); b.sph(.12, GOLD, s * .33, .76, 0, 1.1, .5, 1); }
      b.sph(.3, K, 0, .45, 0, 1, 1.35, .75); b.box(.46, .08, .34, '#6b3420', 0, .12, 0); for (let i = 0; i < 4; i++) b.sph(.022, GOLD, 0, .28 + i * .13, .23); b.sph(.33, K, 0, .72, 0, 1.1, .42, .75); b.cyl(.15, .12, .2, '#7a1f26', 0, .9, 0, 0, 0, 0, 8, true); b.cyl(.09, .1, .1, '#1a1416', 0, .86, 0);
      g.k = 2; for (let i = 0; i < 5; i++) g.cone(.05, .24 + (i % 2) * .08, i % 2 ? '#ff6a1a' : '#ffb03a', Math.sin(i * 1.26) * .05, 1.02, Math.cos(i * 1.26) * .05, 0, 0, Math.sin(i * 1.26) * -.2, 4);
    });
    const cape = part(rider, b => b.robe([[.62, -.85], [.5, -.3], [.38, .3], [.27, .82]], '#7a1f26', { seg: 14, amp: .1, n: 7, a0: Math.PI * .58, a1: Math.PI * 1.42, sz: 1.35, in: '#4a1218', rag: .16 }));
    const arm = part(rider, (b, g) => { b.limb(0, 0, 0, .2, .3, .2, .1, .08, '#2f3440'); b.limb(.2, .3, .2, .3, .68, .35, .08, .065, '#2f3440'); b.sph(.07, '#1a1416', .31, .73, .36); pumpkin(b, g, .31, 1.0, .4, .27); }, .3, .7, 0);
    part(rider, b => { b.limb(-.32, .7, 0, -.42, .35, .2, .1, .075, '#2f3440'); b.limb(-.42, .35, .2, -.36, .3, .5, .075, .06, '#2f3440'); b.sph(.065, '#1a1416', -.36, .3, .54); b.box(.035, .06, 1.15, '#c9ced8', -.36, .34, 1.1, -.12); b.box(.2, .05, .05, GOLD, -.36, .3, .6); });
    return { root, h: 2.6, r: .8, anim(dt, m) { const v = m.speed || 0, w = m.t * (v > 8 ? 15 : v > .5 ? 9 : 0), A = v > 8 ? .95 : v > .5 ? .55 : 0; legs.forEach(([u, l], i) => { const p = w + [0, .7, 3.4, 4.1][i]; u.rotation.x = Math.sin(p) * A; l.rotation.x = Math.max(0, Math.cos(p)) * A * 1.4; }); body.position.y = Math.abs(Math.sin(w * .5)) * A * .2; body.rotation.x = Math.sin(w) * A * .08 - (m.rear || 0) * .55; mane.scale.setScalar(1 + Math.sin(m.t * 19) * .03); cape.rotation.x = -.1 - A * .5 + Math.sin(m.t * 7) * .05; arm.rotation.x = m.hunt ? -.5 : 0; } };
  },
  lobisomem() {
    const root = new THREE.Group(), F = '#5a463c', F2 = '#3c2d29', body = new THREE.Group(); body.position.y = 1.12; root.add(body); const tuft = (b, x, y, z, a, s = 1, c = F2) => b.cone(.07 * s, .26 * s, c, x, y, z, a, 0, x * -2, 4);
    const chest = part(body, b => { b.sph(.36, F, 0, .42, .2, 1.05, .95, .95); b.sph(.27, F, 0, .1, .02, .95, 1.1, .9); b.sph(.24, F, 0, -.1, -.06, 1, .9, .9); b.sph(.2, '#8d7462', 0, .36, .42, 1, 1.1, .6); for (let i = 0; i < 14; i++) { const t = i / 13; tuft(b, (i % 3 - 1) * .13, lerp(-.05, .75, t), lerp(-.32, .0, t), -2 - t * .5, 1 + t * .5); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) tuft(b, s * (.32 + i * .03), .62 - i * .06, .1 - i * .06, -.8, 1.1); b.robe([[.31, -.45], [.29, -.2], [.27, -.05]], '#31415e', { seg: 14, amp: .05, n: 5, rag: .12 }); });
    const head = new THREE.Group(); head.position.set(0, .72, .42); body.add(head);
    part(head, (b, g) => { b.sph(.19, F, 0, .05, 0, .95, .95, 1.05); b.limb(0, .01, .1, 0, -.04, .38, .115, .07, F, 6); b.sph(.035, '#140e0d', 0, .0, .4); for (const s of [-1, 1]) { b.cone(.07, .24, F2, s * .13, .26, -.04, -.2, 0, -s * .25, 4); b.box(.09, .025, .05, F2, s * .08, .12, .16, 0, 0, s * .4); for (let i = 0; i < 3; i++) b.cone(.014, .05, '#f3ead0', s * .055, -.08, .2 + i * .06, Math.PI, 0, 0, 4); } for (let i = 0; i < 7; i++) tuft(b, Math.sin(i * .9 - 2.7) * .14, -.04, -.14, -2.4, .9); g.k = 3; g.sph(.024, '#ffd23a', -.075, .085, .17); g.sph(.024, '#ffd23a', .075, .085, .17); });
    const jaw = part(head, b => { b.limb(0, 0, 0, 0, -.02, .26, .08, .05, F2, 6); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.cone(.012, .045, '#f3ead0', s * .04, .05, .1 + i * .06, 0, 0, 0, 4); }, 0, -.1, .08);
    const arm = s => { const u = new THREE.Group(); u.position.set(s * .36, .56, .2); body.add(u); part(u, b => { b.limb(0, 0, 0, s * .1, -.46, .04, .13, .085, F); tuft(b, s * .1, -.42, -.06, -2.6, .8); }); const l = new THREE.Group(); l.position.set(s * .1, -.46, .04); u.add(l); part(l, b => { b.limb(0, 0, 0, 0, -.46, .1, .1, .065, F); b.sph(.085, F2, 0, -.5, .12, 1, .8, 1.1); for (let i = 0; i < 4; i++) b.cone(.02, .19, '#e6dcc0', -.055 + i * .037, -.62, .17, Math.PI - .25, 0, 0, 4); }); return [u, l]; };
    const leg = s => { const u = new THREE.Group(); u.position.set(s * .16, -.12, 0); body.add(u); part(u, b => b.limb(0, 0, 0, s * .03, -.42, .2, .15, .095, F)); const l = new THREE.Group(); l.position.set(s * .03, -.42, .2); u.add(l); part(l, b => { b.limb(0, 0, 0, 0, -.32, -.26, .09, .06, F); b.limb(0, -.32, -.26, 0, -.53, -.12, .06, .055, F2); b.box(.13, .07, .3, F2, 0, -.55, .02); for (let i = 0; i < 3; i++) b.cone(.018, .08, '#e6dcc0', -.04 + i * .04, -.56, .2, 1.57, 0, 0, 4); }); return [u, l]; };
    const aL = arm(-1), aR = arm(1), lL = leg(-1), lR = leg(1), tail = part(body, b => b.tube([[0, -.1, -.2], [0, -.12, -.45], [0, -.02, -.68], [0, .1, -.8]], .09, .02, F2));
    return { root, h: 1.9, r: .5, anim(dt, m) { const v = m.speed || 0, run = v > 5, w = m.t * (run ? 13 : 6), A = run ? .95 : v > .3 ? .4 : .04; body.rotation.x = damp(body.rotation.x, run ? .55 : .18, 6, dt); body.position.y = 1.12 + (run ? Math.abs(Math.sin(w)) * .16 - .12 : 0); aL[0].rotation.x = Math.sin(w) * A - (m.hunt ? .5 : .1); aR[0].rotation.x = -Math.sin(w) * A - (m.hunt ? .5 : .1); aL[1].rotation.x = aR[1].rotation.x = -.35 - A * .3; lL[0].rotation.x = -Math.sin(w) * A - body.rotation.x; lR[0].rotation.x = Math.sin(w) * A - body.rotation.x; lL[1].rotation.x = Math.max(0, Math.cos(w)) * A; lR[1].rotation.x = Math.max(0, -Math.cos(w)) * A; head.rotation.set(-body.rotation.x * .8 + (m.sniff ? Math.sin(m.t * 12) * .12 - .3 : 0), m.sniff ? Math.sin(m.t * 1.6) * .7 : 0, 0); jaw.rotation.x = m.hunt ? .5 + Math.sin(m.t * 10) * .1 : .12; tail.rotation.y = Math.sin(m.t * 4) * .3; } };
  },
  gorgona() {
    const root = new THREE.Group(), K = '#7f9e80', K2 = '#4f7060', body = new THREE.Group(); body.position.y = .85; root.add(body);
    part(body, (b, g) => {
      b.limb(0, -.5, -.05, 0, .1, 0, .27, .19, K2, 9); b.sph(.21, K, 0, .3, 0, 1, 1.4, .72); b.sph(.23, GOLD, 0, .47, .02, 1.05, .8, .85); b.box(.03, .2, .03, '#e8b84a', 0, .45, .21); b.sph(.045, '#7a2a26', 0, .56, .2); b.robe([[.34, -.32], [.29, -.08], [.2, .1]], '#e6dcc4', { seg: 18, amp: .1, n: 8, sz: .9, rag: .08 }); b.tor(.21, .03, GOLD, 0, .1, 0, 1.57, 0, 0, TAU, 4, 12); b.cyl(.06, .075, .16, K, 0, .7, 0);
      for (const s of [-1, 1]) { b.sph(.1, GOLD, s * .25, .58, 0, 1, .8, 1); }
    });
    const arm = s => part(body, b => { b.limb(0, 0, 0, s * .16, -.24, .08, .06, .05, K); b.limb(s * .16, -.24, .08, s * .1, -.1, .36, .048, .035, K); b.cyl(.056, .056, .07, GOLD, s * .13, -.17, .22, 1); for (let i = 0; i < 4; i++) b.limb(s * .1 - .03 + i * .02, -.09, .38, s * .1 - .045 + i * .03, -.06, .52, .012, .004, '#2c3a30', 4); }, s * .25, .57, .02), aL = arm(-1), aR = arm(1);
    const head = new THREE.Group(); head.position.set(0, .8, 0); body.add(head);
    part(head, (b, g) => { b.sph(.13, K, 0, .1, 0, .9, 1.15, .98); b.box(.03, .05, .04, K, 0, .09, .125); b.box(.075, .02, .02, '#3a1c22', 0, .025, .115); for (const s of [-1, 1]) { b.cone(.01, .035, '#fff', s * .025, .01, .118, Math.PI, 0, 0, 4); b.box(.06, .014, .02, K2, s * .05, .155, .115, 0, 0, s * .35); } b.sph(.14, K2, 0, .16, -.05, 1, .85, 1); g.k = 4; g.sph(.024, '#eaff4a', -.048, .122, .112, 1.2, .8, .6); g.sph(.024, '#eaff4a', .048, .122, .112, 1.2, .8, .6); });
    const snakes = []; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .2, up = i % 2; const g = part(head, (b, gl) => { const c = i % 3 ? '#4f7a4a' : '#7a9a3a'; b.tube([[0, 0, 0], [0, .12, .03], [0, .22, .1], [0, .24, .2], [0, .2, .27]], .035, .022, c, 5); b.sph(.036, c, 0, .19, .29, .9, .7, 1.3); gl.k = 2.5; gl.sph(.008, '#ffd040', -.02, .205, .31); gl.sph(.008, '#ffd040', .02, .205, .31); }, Math.sin(a) * .09, .17 + up * .05, Math.cos(a) * .09 - .05); g.rotation.set(0, a, 0); g.userData.a = a; snakes.push(g); }
    const N = 16, segs = []; for (let i = 0; i < N; i++) { const r = lerp(.26, .045, i / N); const s = make(b => { b.sph(r, i % 2 ? K2 : '#5d8068', 0, 0, 0, 1, .85, 1.35); b.box(r * .9, r * .3, r * 1.2, '#a8b88a', 0, -r * .6, 0); if (i === N - 1) b.cone(.03, .2, '#cbb98a', 0, 0, -.1, -1.57); }); root.parent; segs.push(s); }
    const tail = new THREE.Group(); segs.forEach(s => tail.add(s)); const trail = [];
    return { root, extra: tail, h: 1.9, r: .5, anim(dt, m) {
      const p = m.pos, yaw = m.yaw; if (!trail.length || m.reset) { trail.length = 0; for (let i = 0; i < 80; i++) trail.push([p.x - Math.sin(yaw) * i * .06, p.z - Math.cos(yaw) * i * .06]); m.reset = 0; }
      const sway = Math.sin(m.t * 3.2) * .16 * (m.moving ? 1 : .4), hx = p.x + Math.cos(yaw) * sway, hz = p.z - Math.sin(yaw) * sway; if (Math.hypot(hx - trail[0][0], hz - trail[0][1]) > .06) { trail.unshift([hx, hz]); if (trail.length > 90) trail.pop(); }
      let acc = 0, k = 0, want = .1; for (let i = 0; i < N; i++) { while (k < trail.length - 2 && acc < want) { acc += Math.hypot(trail[k][0] - trail[k + 1][0], trail[k][1] - trail[k + 1][1]); k++; } const t = trail[k], u = trail[Math.max(0, k - 2)], s = segs[i], r = lerp(.26, .045, i / N); s.position.set(t[0], (i < 2 ? .42 - i * .17 : r * .8), t[1]); s.rotation.y = Math.atan2(u[0] - t[0], u[1] - t[1]); want += r * 1.15; }
      body.position.set(Math.cos(0) * sway, .85 + Math.sin(m.t * 2) * .04, 0); body.rotation.z = -sway * .5; snakes.forEach((g, i) => { g.rotation.y = g.userData.a + Math.sin(m.t * 2.3 + i) * .35; g.rotation.x = (i % 2 ? -.25 : .35) + Math.sin(m.t * 3.1 + i * 1.7) * .3; }); aL.rotation.x = aR.rotation.x = m.hunt ? -.5 + Math.sin(m.t * 3) * .1 : .2;
    } };
  },
  esqueleto() {
    const root = new THREE.Group(), body = new THREE.Group(); body.position.y = .86; root.add(body); const B = BONE, B2 = '#b5a88c';
    part(body, b => {
      b.tube([[0, 0, 0], [0, .2, -.03], [0, .42, 0], [0, .6, .02]], .035, .03, B2); b.sph(.12, B, 0, 0, 0, 1.15, .6, .7); for (let i = 0; i < 5; i++) b.tor(.15 - Math.abs(i - 2) * .013, .016, B, 0, .2 + i * .075, .02, 1.57, 0, 0, TAU, 4, 10); b.box(.36, .035, .05, B, 0, .56, 0); b.box(.04, .3, .02, B, 0, .36, .17);
      b.robe([[.2, -.14], [.17, .02]], '#b8433a', { seg: 12, amp: .05, n: 5, rag: .08 }); b.robe([[.22, .04], [.205, .3], [.2, .58]], '#3a4a66', { seg: 14, amp: .03, n: 5, a0: .6, a1: TAU - .6, in: '#26324a', rag: .07 }); b.box(.4, .06, .03, '#4a2c18', 0, .3, .19, 0, 0, .7); b.box(.07, .07, .02, GOLD, 0, .3, .205, 0, 0, .7);
    });
    const head = part(body, (b, g) => { skull(b, g, 0, .14, .02, 1.05, '#58ffd0'); const h = '#2a1c22'; b.sph(.15, h, 0, .235, 0, 1, .6, 1.05); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + Math.PI; b.plate([[-.2, 0], [.2, 0], [.1, .13], [-.1, .13]], .025, h, Math.sin(a) * .15, .2, Math.cos(a) * .15, .25, a); } b.box(.09, .06, .01, B, 0, .3, .2); b.box(.2, .035, .04, '#17100e', -.02, .16, .13, 0, 0, .3); b.sph(.04, '#17100e', .053, .155, .125); }, 0, .62, .02);
    const lim = (x, y, l1, l2, peg) => { const u = new THREE.Group(); u.position.set(x, y, 0); body.add(u); part(u, b => { b.limb(0, 0, 0, 0, -l1, 0, .024, .02, B); b.sph(.035, B, 0, 0, 0); b.sph(.033, B, 0, -l1, 0); }); const l = new THREE.Group(); l.position.y = -l1; u.add(l); part(l, b => { if (peg) { b.cyl(.035, .02, l2, '#6a4326', 0, -l2 / 2, 0); } else { b.limb(-.012, 0, 0, -.012, -l2, 0, .014, .012, B); b.limb(.014, 0, 0, .014, -l2, 0, .012, .01, B); if (y < .3) b.box(.07, .04, .2, '#2a1c14', 0, -l2, .05); else for (let i = 0; i < 4; i++) b.limb(-.02 + i * .014, -l2, 0, -.03 + i * .02, -l2 - .1, .02, .008, .004, B, 4); } }); return [u, l]; };
    const aL = lim(-.2, .55, .26, .25), aR = lim(.2, .55, .26, .25), lL = lim(-.09, -.04, .4, .4), lR = lim(.09, -.04, .4, .42, true); const sack = part(body, b => { b.sph(.17, '#8a6d48', 0, .22, -.25, 1, 1.15, .85); b.cone(.06, .12, '#8a6d48', 0, .44, -.24); b.tor(.05, .012, '#5b3a24', 0, .4, -.24, 1.57); }); let fall = 0;
    return { root, h: 1.75, r: .4, anim(dt, m) { const w = m.t * (m.speed > 4 ? 15 : 8), A = m.moving ? (m.speed > 4 ? 1.1 : .55) : 0; fall = damp(fall, m.stun > 0 ? 1 : 0, 10, dt); body.position.y = .86 * (1 - fall * .82) + Math.abs(Math.sin(w)) * A * .12; body.scale.y = 1 - fall * .55; lL[0].rotation.x = Math.sin(w) * A - fall * 1.5; lR[0].rotation.x = -Math.sin(w) * A - fall * 1.5; lL[1].rotation.x = Math.max(0, -Math.cos(w)) * A; lR[1].rotation.x = Math.max(0, Math.cos(w)) * A * .6; const c = m.loot ? -2.6 : -.5; aL[0].rotation.set(c + (m.loot ? 0 : Math.sin(w) * A * .5), 0, -.2 - fall); aR[0].rotation.set(c - (m.loot ? 0 : Math.sin(w) * A * .5), 0, .2 + fall); aL[1].rotation.x = aR[1].rotation.x = m.loot ? -.3 : -.9; head.rotation.set(fall * 1.1, Math.sin(m.t * 3) * .25, Math.sin(m.t * 7) * .08 + fall); body.rotation.x = A * .12; sack.scale.setScalar(1 + (m.loot ? .15 : 0)); } };
  }
};

/* ===== Capitão Caronte e a barca ===== */
const CARON = { p: 'car_a', l: [.36, .42, .59, 1.15], c: '#6fd08a', k: .6, ab: .45, n: '#182c26', r: 1.3 }; // Caronte: peça, lanterna (x, y, z, tamanho), cor e força da luz dela, quanto o pano devolve de luz, névoa
const breu = o => { // pano que quase não devolve luz: só a lanterna dele o alcança, a barra balança devagar e se desfaz perto do chão
  const m = MAT.novo(); m.customProgramCacheKey = () => 'obolo-breu'; const L = o.l; m.onBeforeCompile = s => { litHook(s); Object.assign(s.uniforms, { tB: TIME, lp: { value: new V3(L[0], L[1] + .08 * L[3], L[2]) }, lc: { value: new THREE.Color(o.c).multiplyScalar(o.k) }, ab: { value: o.ab } });
    const F = 'float pnB(float a){return step(abs(a-' + CAMADA.pano + '.),.5);}\n';
    s.vertexShader = F + 'uniform float tB;uniform vec3 lp;out vec3 vB,vT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=position;float hB=pnB(floor(color.a*255.+.5))*smoothstep(1.9,0.,position.y);transformed.xz+=hB*hB*.06*vec2(sin(tB*.8+position.y*2.6+position.x*3.),cos(tB*.65+position.y*2.1+position.z*4.));').replace('#include <project_vertex>', '#include <project_vertex>\nvT=(modelViewMatrix*vec4(lp,1.)).xyz-mvPosition.xyz;');
    s.fragmentShader = F + 'uniform float tB,ab;uniform vec3 lc;in vec3 vB,vT;float hB(vec3 p){return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*43758.5);}\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(pnB(floor(vL+.5))>.5&&hB(floor(vB*120.))>smoothstep(-.05,.2,vB.y)+.02)discard;').replace('#include <opaque_fragment>', 'outgoingLight*=ab;float dB=dot(vT,vT);outgoingLight+=diffuseColor.rgb*lc*(max(0.,dot(normal,vT/sqrt(dB)))+.06)*(.93+.07*sin(tB*7.+sin(tB*3.1)*2.))/(.02+dB);outgoingLight*=smoothstep(.0009,.0024,max(vColor.r,max(vColor.g,vColor.b)));\n#include <opaque_fragment>'); }; return m;
};
function nevoaCar(o) { // névoa rasteira só em volta dele
  const G = new THREE.Group(); for (const [y, a, r] of [[.05, .85, 1], [.2, .5, .8], [.42, .28, .62]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(o.r * 2 * r, o.r * 2 * r).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: { t: TIME, c: { value: new THREE.Color(o.n) }, a: { value: a }, f: { value: y * 7 } },
    vertexShader: 'varying vec2 u,w;void main(){u=uv*2.-1.;vec4 q=modelMatrix*vec4(position,1.);w=q.xz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec2 u,w;uniform float t,a,f;uniform vec3 c;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){float r=length(u);vec2 p=w*1.7+f;float q=n(p+vec2(t*.12,-t*.09))*.6+n(p*2.3-vec2(t*.1,t*.14))*.4;gl_FragColor=vec4(c,a*smoothstep(1.,.25,r)*smoothstep(.22,.75,q+.25*(1.-r)));}` })); m.position.y = y; m.renderOrder = 3; G.add(m); } return G;
}
function makeCaronte() {
  const root = new THREE.Group(), o = CARON, [x, y, z, s] = o.l; const q = part(root, (b, g) => { b.peca(o.p, 0, 0, 0, 0, 0, 0, 1, { g, jit: 0 }); b.peca('car_lampada', x, y, z, 0, .4, 0, s, { g, jit: 0 }); }); (q || root).traverse(m => { if (m.isMesh && m.material === MAT.lit) m.material = breu(o); }); root.add(nevoaCar(o)); return root;
}
/* Barca em três pedaços (casco, popa e proa com o mastro). Sem dizer qual, desenha tudo. As cores vêm do estaleiro. */
function drawBoat(b, g, qual) {
  const N = typeof NAVIO !== 'undefined' ? NAVIO.cores() : { casco: ['#3b2519', '#54331f'], faixa: '#7a2a26', vela: ['#8a2a30', '#701f28'] }, P = (n, x = 0, y = 0, z = 0, ry = 0, o = {}) => b.peca(n, x, y, z, 0, ry, 0, 1, { g, jit: 0, ...o }), so = (n, cor, f) => P(n, 0, 0, 0, 0, { tinta: new THREE.Color(cor).multiplyScalar(f) }), { QH, WX } = POPA;
  if (qual === undefined || qual === 0) {
    // o convés vem primeiro: quem está a bordo olha para ele, e o que fica escondido embaixo não é pintado à toa
    P('b_sino', 3.1 * BS, 0, -2.7 * BS); P('b_arca', 5 * BS, 0, 1.6 * BS, Math.PI); P('b_rolo', 7.3 * BS, .02, 2.3 * BS);
    P('b_conves'); so('b_casco_b', N.casco[1], 1.9); so('b_casco_a', N.casco[0], 1.9); so('b_faixa', N.faixa, 1.5);
  }
  if (qual === undefined || qual === 1) { P('b_popa'); P('b_espelho'); P('b_leme', WX, QH, 0); P('b_bitacula', WX + .9, QH, 1.15); P('b_mezena', -9.4 * BS, QH, 0); for (const s of [-1, 1]) P('b_lampada', -6.2 * BS, QH, s * 2.7 * BS); }
  if (qual === undefined || qual === 2) { P('b_proa'); P(N.carranca ? 'b_carranca_o' : 'b_carranca', 17.72, 2.2, 0); P('b_mastro'); so('b_vela_a', N.vela[0], 1.6); so('b_vela_b', N.vela[1], 1.6); for (const s of [-1, 1]) P('b_lampada', 8.4 * BS, 0, s * 2.9 * BS); }
}
// a barca pronta para pôr no cenário: cada pedaço troca sozinho entre a malha de perto e a de longe
function poeBarca(G, x, z) {
  for (let i = 0; i < 3; i++) { const b = new Builder(.09), g = new Builder(.03); b.push(x, 0, z); g.push(x, 0, z); drawBoat(b, g, i); for (const [B, m] of [[b, MAT.lit], [g, MAT.glow]]) { if (!B.nv) continue; const q = LOD.poe(new THREE.Mesh(B.build(), m), 8); q.castShadow = q.receiveShadow = m === MAT.lit; q.userData.casco = 1; G.add(q); } }
}

/* Popa elevada (tombadilho) como nos galeões: o leme fica atrás, no meio da largura, em cima do tombadilho */
// tamanho da barca: o casco, o convés e o tombadilho crescem 30% no comprimento e na largura; as peças mantêm o tamanho
const BS = 1.3;
const POPA = { QH: 1.35, X0: -10.6 * BS + .15, XF: -5.6 * BS, XE: -5.6 * BS + 2.2, SW: 1.3, WX: -7.6 * BS };
// meia largura do casco (por dentro da amurada) num ponto x da barca
function hullW(x) { const u = x / BS; let w = 3.55; if (u > 8.2) w *= Math.sqrt(Math.max(0, 1 - Math.pow((u - 8.2) / 5.2, 2))); if (u < -8.6) w *= lerp(1, .78, Math.min(1, (-8.6 - u) / 2)); return w * BS; }
