'use strict';
/* ===== Baralho: a barraca de cartas do Seu Valete, os poderes das cartas e o apito de navio =====
   Cada carta comprada vale para o grupo inteiro e para o resto da partida. Comprar de novo sobe o nível (e o preço).
   Z: apito do navio. Y: vira um item (só o esqueleto ainda leva você). Espaço no ar: segundo pulo. */
{ // preço que sobe a cada nível
  const C = (n, d, p, max, q) => { const s = { n, d, max, q: 'eu', carta: 1 }; Object.defineProperty(s, 'p', { enumerable: true, get() { return Math.round(p * (1 + .5 * ((G.run && G.run.up[this.k]) || 0)) / 5) * 5; } }); return s; };
  Object.assign(SHOP, {
    c_forca: C('Carta da Força', 'O peso das relíquias atrapalha bem menos. No nível 3 você levanta sozinho as que pedem duas pessoas', 90, 3),
    c_pulo: C('Carta do Pulo Duplo', 'Aperte Espaço de novo no ar e pule mais uma vez', 140, 1),
    c_item: C('Carta do Disfarce', 'Tecla Y: você vira um item. Os monstros não pegam você. Só o esqueleto, que rouba itens', 160, 1),
    c_vida: C('Carta do Coração', 'Mais 20 de vida máxima por nível', 80, 4),
    c_folego: C('Carta do Fôlego', 'Você corre por bem mais tempo antes de cansar', 60, 3),
    c_sopro: C('Carta do Sopro', 'O fôlego volta mais rápido', 60, 3),
    apito: { n: 'Apito de navio', d: 'Tecla Z: um apito que todo mundo do grupo escuta, em qualquer lugar do mapa', p: 60, max: 1, q: 'barca' }
  });
  for (const k in SHOP) if (SHOP[k].carta) Object.defineProperty(SHOP[k], 'k', { value: k });
}
const BARALHO = {
  K: ['c_forca', 'c_pulo', 'c_item', 'c_vida', 'c_folego', 'c_sopro'], tex: {},
  n(k) { return (G.run && G.run.up[k]) || 0; },
  /* ---------- a pintura de cada carta ---------- */
  arte(k) {
    if (this.tex[k]) return this.tex[k]; const c = document.createElement('canvas'), W = c.width = 384, H = c.height = 576, x = c.getContext('2d'), T = '#21101c', F = { c_forca: ['#c9582a', '#6a1c1a'], c_pulo: ['#3a8ac8', '#1a2a6a'], c_item: ['#7a4ab8', '#2a1448'], c_vida: ['#c83a4a', '#4a0e22'], c_folego: ['#38b0a8', '#0e3a4a'], c_sopro: ['#d8a838', '#6a3a12'] }[k];
    x.fillStyle = '#f0e4c4'; x.fillRect(0, 0, W, H); const g = x.createRadialGradient(W / 2, 236, 20, W / 2, 236, 270); g.addColorStop(0, F[0]); g.addColorStop(1, F[1]); x.fillStyle = g; x.beginPath(); x.roundRect(26, 26, W - 52, 424, 18); x.fill(); x.save(); x.clip();
    x.globalAlpha = .16; x.fillStyle = '#fff3c8'; for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(W / 2, 236); const a = i / 16 * TAU; x.lineTo(W / 2 + Math.cos(a) * 420, 236 + Math.sin(a) * 420); x.lineTo(W / 2 + Math.cos(a + .2) * 420, 236 + Math.sin(a + .2) * 420); x.fill(); } x.globalAlpha = 1; x.restore();
    x.lineWidth = 5; x.strokeStyle = '#c9982f'; x.beginPath(); x.roundRect(26, 26, W - 52, 424, 18); x.stroke(); x.lineWidth = 2; x.beginPath(); x.roundRect(36, 36, W - 72, 404, 12); x.stroke(); for (const [X, Y] of [[26, 26], [W - 26, 26], [26, 450], [W - 26, 450]]) { x.save(); x.translate(X, Y); x.rotate(Math.PI / 4); x.fillStyle = '#c9982f'; x.fillRect(-11, -11, 22, 22); x.fillStyle = F[0]; x.fillRect(-5, -5, 10, 10); x.restore(); }
    x.lineJoin = x.lineCap = 'round'; const S = (d, f, w = 8) => { const p = new Path2D(d); if (f) { x.fillStyle = f; x.fill(p); } if (w) { x.lineWidth = w; x.strokeStyle = T; x.stroke(p); } }, L = (d, c, w) => { x.lineWidth = w; x.strokeStyle = c; x.stroke(new Path2D(d)); }, O = (X, Y, a, b, f, w = 8, r = 0) => { x.beginPath(); x.ellipse(X, Y, a, b, r, 0, TAU); if (f) { x.fillStyle = f; x.fill(); } if (w) { x.lineWidth = w; x.strokeStyle = T; x.stroke(); } };
    if (k === 'c_forca') { // braço de ferro segurando uma bigorna
      S('M96 420 C92 350 110 322 150 312 C210 298 246 300 262 262 C272 236 262 206 262 190 L318 190 C330 250 330 330 268 372 C230 398 190 396 176 424 Z', '#e8a878'); S('M150 312 C168 268 226 262 252 288 C240 306 196 304 150 312 Z', '#f4c098', 6); L('M196 288 C210 280 226 280 236 286', '#fff0d8', 7); S('M84 446 C86 400 94 380 108 366 L186 408 C176 424 176 436 176 446 Z', '#8c1c2e'); L('M100 398 L176 436', '#e8dcc0', 9);
      S('M252 196 C240 168 252 150 274 148 C292 140 326 146 330 168 C336 188 326 200 314 202 Z', '#e8a878'); for (const X of [270, 288, 306]) L(`M${X} 152 L${X} 174`, T, 5); S('M118 60 L318 60 C312 96 268 96 256 104 L256 118 L292 146 L166 146 L196 118 L196 104 C150 100 126 86 118 60 Z', '#5a6474'); L('M140 72 L296 72', '#9aa8b8', 7); x.fillStyle = '#ffd86a'; for (const [X, Y] of [[90, 190], [120, 230], [338, 250]]) { x.save(); x.translate(X, Y); for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 4); x.fillRect(-2.5, -15, 5, 30); } x.restore(); }
    } else if (k === 'c_pulo') { // bota com asas e dois rastros
      for (const [y, a] of [[400, .9], [336, .6]]) { x.globalAlpha = a; O(192, y, 92, 20, null, 0); L(`M100 ${y} C140 ${y + 26} 244 ${y + 26} 284 ${y}`, '#dff4ff', 10); L(`M130 ${y - 16} C160 ${y - 2} 224 ${y - 2} 254 ${y - 16}`, '#dff4ff', 6); x.globalAlpha = 1; }
      S('M150 108 L236 100 L236 210 C262 226 316 226 322 262 L322 286 L150 292 C140 250 152 200 150 108 Z', '#8a4a24'); S('M146 278 L326 270 L326 296 L236 300 L230 312 L146 314 Z', '#3a1c14'); S('M142 96 L242 88 L244 122 L144 130 Z', '#e8c070'); for (const y of [160, 186, 212]) L(`M196 ${y} L238 ${y - 6}`, '#ffe8b8', 7); L('M166 146 C160 190 164 230 162 262', '#c07a44', 8);
      S('M150 190 C96 178 62 140 52 96 C84 112 98 108 110 104 C100 122 126 128 134 124 C126 142 146 152 152 150 Z', '#f8f4ea'); L('M78 122 C98 148 122 164 146 174', '#b8c8d8', 6); L('M112 128 C122 144 136 152 148 158', '#b8c8d8', 5);
    } else if (k === 'c_item') { // vaso com olhos e pezinhos, esqueleto espiando
      O(292, 128, 40, 42, '#efe6d0', 7); O(278, 124, 11, 13, T, 0); O(306, 124, 11, 13, T, 0); S('M288 144 L292 134 L297 144 Z', T, 0); S('M268 162 L316 162 L312 184 L272 184 Z', '#efe6d0', 6); for (const X of [282, 292, 302]) L(`M${X} 162 L${X} 184`, T, 4);
      S('M142 396 C120 404 112 414 114 424 L172 424 L170 392 Z', '#c98a4a', 7); S('M226 392 L224 424 L282 424 C284 412 272 402 250 396 Z', '#c98a4a', 7); S('M146 128 L238 128 L232 152 C228 178 292 214 290 288 C288 354 246 402 192 402 C138 402 96 354 94 288 C92 214 156 178 152 152 Z', '#2f8a9a'); S('M136 106 L248 106 L244 132 L140 132 Z', '#e8c070'); L('M104 268 C150 292 234 292 280 268', '#e8c070', 10); L('M106 316 C150 340 234 340 278 316', '#e8c070', 10); L('M126 226 C132 206 146 194 160 184', '#9adce8', 9);
      for (const s of [-1, 1]) { O(192 + s * 34, 236, 27, 31, '#fffaf0', 7); O(192 + s * 34 + 9, 232, 11, 14, T, 0); O(192 + s * 34 + 13, 226, 4, 5, '#fff', 0); } L('M176 296 C186 304 200 304 210 296', T, 7);
    } else if (k === 'c_vida') { // coração coroado em chamas
      S('M192 150 C176 110 200 92 188 58 C226 78 236 104 226 128 C240 118 244 104 242 92 C268 120 262 152 240 172 L144 172 C124 150 122 124 144 98 C142 114 148 126 158 132 C158 122 166 108 170 96 C178 116 178 134 192 150 Z', '#ffb03a', 7); S('M192 160 C182 140 194 126 192 108 C210 124 214 142 208 160 Z', '#fff0a8', 0);
      S('M192 408 C96 344 70 286 78 236 C86 180 150 166 192 216 C234 166 298 180 306 236 C314 286 288 344 192 408 Z', '#d8283a'); S('M192 392 C126 344 100 298 98 262 C130 330 190 350 250 330 C234 354 214 376 192 392 Z', '#9a1428', 0); L('M104 246 C106 218 124 204 146 206', '#ff9aa0', 13); O(168, 214, 6, 6, '#ff9aa0', 0); L('M116 300 L156 300 L174 262 L198 342 L218 288 L232 300 L272 300', '#fff4e0', 10);
      S('M130 176 L118 130 L152 152 L192 116 L232 152 L266 130 L254 176 C216 188 168 188 130 176 Z', '#ffd24a', 7); O(192, 158, 9, 11, '#5fe0cc', 5);
    } else if (k === 'c_folego') { // pulmões de vento
      L('M192 84 L192 190', T, 40); L('M192 84 L192 190', '#f4e0d0', 24); for (const y of [100, 124, 148, 172]) L(`M182 ${y} L202 ${y}`, '#c89a90', 6); for (const s of [-1, 1]) { x.save(); x.translate(192, 0); x.scale(s, 1); S('M22 210 C34 156 74 140 100 176 C134 224 142 320 126 376 C118 404 84 398 62 380 C38 360 20 372 18 340 Z', '#8fe8f8'); L('M0 186 C18 200 36 206 48 232', T, 22); L('M0 186 C18 200 36 206 48 232', '#f4e0d0', 11); L('M48 232 C62 262 66 300 60 338 M54 256 C76 258 92 276 98 302 M62 300 C78 310 84 326 84 348', '#2a8ab0', 7); L('M84 176 C104 196 114 226 118 256', '#e8fcff', 10); x.restore(); }
      x.globalAlpha = .9; L('M58 108 C90 84 120 104 104 122 C94 132 82 122 90 114', '#e8fcff', 7); L('M326 96 C296 74 264 92 280 110 C290 120 302 110 294 102', '#e8fcff', 7); x.globalAlpha = 1;
    } else { // cara de vento soprando em espiral
      O(142, 206, 84, 84, '#fff0d0'); O(108, 236, 26, 22, '#ff9a7a', 0); S('M66 150 C44 122 74 88 106 104 C118 70 172 68 182 102 C220 96 232 140 208 160 C176 130 110 128 66 150 Z', '#ffffff'); for (const [X, r] of [[116, 0], [164, 0]]) L(`M${X - 14} 196 C${X - 6} 184 ${X + 6} 184 ${X + 14} 196`, T, 8); L('M100 170 L128 178 M180 170 L154 178', T, 8); O(196, 240, 24, 19, '#7a2a2a', 8, .3);
      for (const [y, w, l] of [[0, 15, 1], [44, 12, .84], [-40, 10, .66]]) { x.save(); x.translate(216, 252 + y); x.scale(l, 1); L('M8 0 C60 -14 118 0 122 40 C124 72 78 78 76 50 C76 34 96 32 100 46', T, w + 9); L('M8 0 C60 -14 118 0 122 40 C124 72 78 78 76 50 C76 34 96 32 100 46', '#fffaf0', w); x.restore(); }
      S('M168 330 L214 330 L190 366 L226 366 L150 436 L172 384 L138 384 Z', '#ffe04a', 7);
    }
    x.fillStyle = T; x.textAlign = 'center'; x.font = '700 47px "Grenze Gotisch",Georgia,serif'; const nm = SHOP[k].n.replace(/^Carta d[aoe]s? /, ''); x.fillText(nm, W / 2, 510, W - 60); x.fillStyle = '#c9982f'; for (const s of [-1, 1]) { x.fillRect(W / 2 + s * 60 - 34, 528, 68, 3); } x.save(); x.translate(W / 2, 530); x.rotate(Math.PI / 4); x.fillStyle = F[0]; x.fillRect(-9, -9, 18, 18); x.restore();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.cv = c; return this.tex[k] = t;
  },
  carta(k) { const G0 = new THREE.Group(); G0.add(make(b => b.peca('g_moldura', 0, 0, 0, 0, 0, 0, 1, { jit: 0, tinta: new THREE.Color(.24, .24, .24) }))); const m = new THREE.Mesh(new THREE.PlaneGeometry(.3, .45), new THREE.MeshBasicMaterial({ map: this.arte(k), color: '#a69e94' })); m.position.z = .0075; G0.add(m); return G0; },
  // a carta comprada aparece grande na tela de todo mundo
  mostra(k) { const e = this.el || (this.el = Object.assign(document.createElement('div'), { id: 'cartona' })); if (!e.parentNode) document.body.append(e); const n = this.n(k), s = SHOP[k]; e.innerHTML = `<img alt="" src="${this.arte(k).cv.toDataURL()}"><b></b><p></p>`; e.querySelector('b').textContent = s.n + (s.max > 1 ? `, nível ${n}` : ''); e.querySelector('p').textContent = s.d; e.className = ''; void e.offsetWidth; e.className = 'on'; clearTimeout(this.et); this.et = setTimeout(() => e.className = '', 4200); SND.bola(); },
  /* ---------- quanto cada carta muda ---------- */
  peso() { return Math.pow(.72, this.n('c_forca')); }, gasta() { return 1 / (1 + .35 * this.n('c_folego')); }, volta() { return 1 + .5 * this.n('c_sopro'); }, vida() { return 20 * this.n('c_vida'); },
  segundo() { const p = G.p; if (!this.n('c_pulo') || p.y <= .02 || p.p2 || p.big || G.frog > 0 || TRAMPA.queda) return false; p.p2 = 1; p.vy = 4.9; const L = p.pos; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; G.puff(L.x + Math.cos(a) * .4, p.Y + .05, L.z + Math.sin(a) * .4, '#dff4ff', 1); } SND.noise(.22, 700, 1.2, .3, { to: 2400 }); return true; }
};
// a vida máxima muda na hora da compra e no começo de cada noite
{ const e0 = G.enter; G.enter = function (L, port) { const r = e0.call(this, L, port), v = BARALHO.vida(), p = this.p; if (v && p) { p.max += v; if (!this.dead) p.hp = p.max; } return r; }; }
{ const v0 = JUNTOS.vale; JUNTOS.vale = function (it) { return BARALHO.n('c_forca') < 3 && v0.call(this, it); }; }
{ const c0 = PORTO.comprou; PORTO.comprou = function (o, R, meu) { const s = SHOP[o.k]; c0.call(this, o, R, meu); if (s.carta) { BARALHO.mostra(o.k); const p = G.p; if (o.k === 'c_vida' && p) { p.max += 20; p.hp += 20; } } if (o.k === 'apito') G.q.push({ t: .4, f: () => SND.apitao() }); }; }

/* ===== Apito de navio (Z) ===== */
SND.apitao = function (v = 1, dur = 1.5) { for (const [f, a] of [[116.5, .2], [146.8, .16], [174.6, .13], [233, .07]]) { this.tone(f * .97, dur, 'sawtooth', a * .55 * v, { a: .09, to: f, vib: 5.5, vibD: .006 }); this.tone(f, dur + .2, 'triangle', a * v, { a: .06 }); } this.noise(dur, 950, .7, .22 * v, { a: .05 }); this.noise(.35, 2600, .8, .16 * v, { delay: dur * .9, to: 700 }); };
const APITO = {
  cd: 0,
  toca() { if (!BARALHO.n('apito')) return; if (G.frog > 0) return SND.croak(); if (G.t < this.cd) return; this.cd = G.t + 1.9; if (NET.cli) { NET.ask('az'); return this.ouve(NET.me); } this.vale(NET.on ? NET.me : 'eu', G.p.pos); },
  vale(id, pos) { NET.tell('az', id); this.ouve(id); if (!G.port) for (const m of G.mons) m.hear(pos.x, pos.z, 28); },
  ouve(id) { const eu = id === 'eu' || id === NET.me, a = NET.A.get(id), d = eu || !a || !G.p ? 0 : Math.hypot(a.pos.x - G.p.pos.x, a.pos.z - G.p.pos.z); SND.apitao(eu ? 1 : lerp(.95, .5, clamp(d / 60))); const vai = !G.port && G.run && G.run.wallet + G.cargo.reduce((s, i) => s + i.val, 0) >= G.run.quota; G.pop(`${eu ? 'Você' : NET.nome(id)} apitou!${vai ? ' A meta está batida, voltem para a barca' : ''}`, '#ffd86a'); if (eu && G.p) { G.p.nz = 1; G.shake(.12); } }
};
PEDIDOS.az = a => { if (a.morto || !BARALHO.n('apito') || performance.now() < (a.apT || 0)) return; a.apT = performance.now() + 1500; APITO.vale(a.id, a.pos); };
AVISOS.az = id => { if (id !== NET.me) APITO.ouve(id); };
{ const c0 = G.clear; G.clear = function () { APITO.cd = 0; return c0.apply(this, arguments); }; }

/* ===== Disfarce (Y): virar um item ===== */
const DISF = {
  K: ['coroa', 'lira', 'elmo', 'cristal', 'ovo', 'anfora', 'vaso', 'mascara', 'ampulheta', 'livro', 'taca', 'maca', 'cartucho', 'abobora'], eu: null,
  lista() { return this.L || (this.L = this.K.filter(k => ITEMS[k] && ITEMS[k].draw).concat(this.K.some(k => ITEMS[k]) ? [] : Object.keys(ITEMS).filter(k => !ITEMS[k].big && !ITEMS[k].obj && k !== 'chave').slice(0, 8))); },
  pode() { const p = G.p; if (G.frog > 0) return SND.croak(), false; if (G.dead || G.oculto || TRAMPA.queda || TRAMPA.preso || G.state !== 'noite') return false; if (p.big || (BARCA.cart && BARCA.cart.held)) { SND.no(); G.pop('Largue o que está nas mãos primeiro (G)', '#ff6a5a'); return false; } return true; },
  tecla() { if (this.eu) return this.volta(); if (!BARALHO.n('c_item') || !this.pode()) return; const k = RND.pick(this.lista()); this.vira(k); },
  // item com olhinhos: abrem quando ele anda
  faz(k) { const g = new THREE.Group(), m = make(ITEMS[k].draw); m.scale.setScalar(1.35); g.add(m); const bx = new THREE.Box3().setFromObject(m), h = bx.max.y - bx.min.y, z = Math.min(bx.max.z, .3) * .92, y = bx.min.y + h * .58, o = new THREE.Group(), r = clamp(h * .13, .03, .06); o.position.set(0, y, 0); for (const s of [-1, 1]) o.add(make(b => { b.em('liso', () => { b.sph(r, '#fffaf0', s * r * 1.15, 0, z, 1, 1.1, .7); b.sph(r * .45, '#140a10', s * r * 1.15 + r * .12, r * .05, z + r * .62, 1, 1.2, .6); }); })); g.add(o); g.userData = { o, h, w: 0, k }; return g; },
  some(g) { if (g && g.parent) g.parent.remove(g); },
  avisa(k) { NET.tell('vi', NET.me, k || ''); NET.ask('vi', k || ''); },
  vira(k) { const p = G.p; G.grab = null; UI.ring(0); this.eu = { k, g: this.faz(k), leva: -1, t: 0, bob: 0 }; GFX.scene.add(this.eu.g); p.cr = false; p.arma = p.arma; SND.magia ? SND.magia() : SND.bola(); G.puff(p.pos.x, p.Y + .7, p.pos.z, '#c9a0ff', 26, 1); G.pop(`Você virou: ${ITEMS[k].n}. Aperte Y para voltar`, '#c9a0ff'); this.avisa(k); if (G.vm) G.vm.visible = false; },
  volta(mudo) { const E = this.eu; if (!E) return; this.eu = null; this.some(E.g); const p = G.p; if (p && G.state === 'noite' && !G.dead) { G.puff(p.pos.x + G.fwd.x * 1.6, p.Y + .1, p.pos.z + G.fwd.z * 1.6, '#c9a0ff', 12); if (!mudo) SND.bola(); G.view(); p.inv = Math.max(p.inv, .8); } this.avisa(''); },
  // o esqueleto pegou (i: qual monstro) ou largou (-1; fim: chegou no esconderijo)
  pego(i, fim) { const E = this.eu; if (!E) return; if (i >= 0) { E.leva = i; this.bracos(i); G.shake(.4); SND.laugh(null, 340); G.pop('O esqueleto roubou você! Aperte Y para dar um susto nele', '#ff6a5a'); return; } E.leva = -1; if (fim) { this.volta(1); G.p.inv = 0; G.hurt(15, 'esqueleto', { x: 0, z: 0 }); G.say('Ele percebeu que era gente. Jogou fora e pediu desculpa. Mentira, não pediu.', 4); } },
  move(g, x, y, z, yaw, v, dt, alto) { const u = g.userData; u.w += dt * (4 + v * 3); const a = Math.min(1, v / 1.4), q = Math.abs(Math.sin(u.w)); g.position.set(x, y + .02 + (alto ? 0 : q * .2 * a), z); g.rotation.set(0, yaw + Math.PI, Math.sin(u.w) * .16 * a); const s = 1 + (alto ? 0 : (q - .5) * .12 * a); g.scale.set(2 - s, s, 2 - s); u.o.visible = v > .3 || alto; u.o.position.x = Math.sin(TIME.value * 3) * .006; },
  step(dt) {
    const E = this.eu, p = G.p; if (E) {
      if (G.dead || G.state !== 'noite' || G.frog > 0 || TRAMPA.queda || G.oculto) { this.volta(1); } else {
        G.safe = true; if (G.vm) G.vm.visible = false; const m = E.leva >= 0 ? G.mons[E.leva] : null; let X = p.pos.x, Y = p.Y, Z = p.pos.z, D = 2.5, A = .75;
        if (m) { p.pos.x = m.pos.x; p.pos.z = m.pos.z; p.Y = G.L.floor(m.pos.x, m.pos.z); p.vy = 0; p.vel.set(0, 0, 0); X = m.pos.x; Z = m.pos.z; Y = p.Y; this.move(E.g, X, Y + 2.02, Z, m.yaw || 0, 1, dt, 1); D = 3.6; A = 2.1; } else { this.move(E.g, X, Y, Z, p.yaw, G.real || 0, dt, p.y > .05); }
        // câmera atrás, sem atravessar parede
        const c = GFX.cam, pt = clamp(p.pitch - .18, -1.1, .5), sy = Math.sin(p.yaw), cy = Math.cos(p.yaw), ch = Math.cos(pt); let d = D; for (let q = .3; q <= D; q += .15) if (G.L.at(X + sy * ch * q, Z + cy * ch * q) === SOLID) { d = Math.max(.35, q - .35); break; } E.d = damp(E.d ?? d, d, d < (E.d ?? d) ? 40 : 6, dt); c.position.set(X + sy * ch * E.d, Math.max(Y + .25, Y + A - Math.sin(pt) * E.d), Z + cy * ch * E.d); c.rotation.set(pt, p.yaw, 0); c.updateMatrixWorld(true);
      }
    }
    // os amigos disfarçados
    for (const a of NET.A.values()) { const k = a.vk && !a.morto && a.a ? a.vk : null; if (a.vg && a.vg.userData.k !== k) { this.some(a.vg); a.vg = null; } if (!k) continue; if (!a.vg) { a.vg = this.faz(k); } if (!a.vg.parent) GFX.scene.add(a.vg); a.v.root.visible = false; a.lamp.on = false; const m = a.leva >= 0 ? G.mons[a.leva] : null; a.vg.visible = !(a.f & 64); if (m) this.move(a.vg, m.pos.x, G.L.floor(m.pos.x, m.pos.z) + 2.02, m.pos.z, m.yaw || 0, 1, dt, 1); else this.move(a.vg, a.pos.x, a.Y, a.pos.z, a.yaw, a.real, dt, a.f & 1024); }
  },
  bracos(i) { const m = G.mons[i]; if (!m || m.lv) return; m.lv = 1; const a0 = m.v.anim; m.v.anim = (dt, q) => { const l = q.loot, c = DISF.eu && DISF.eu.leva === q.i || [...NET.A.values()].some(a => a.vk && a.leva === q.i); if (c) q.loot = 1; a0(dt, q); q.loot = l; }; }, // braços para cima enquanto carrega alguém
  /* ---------- o esqueleto (só o capitão manda nos monstros) ---------- */
  leva(m, dt) {
    const T = m.leva, sumiu = !T.vk || !NET.gente().includes(T); if (sumiu) { m.leva = null; NET.tell('ci', T.eu ? NET.me : T.id, -1, 0); if (T.eu) this.pego(-1, 0); else T.leva = -1; m.stun = 3.5; m.cd = 14; SND.bones(m.pos); SND.scream(m.pos); if (NET.perto(m.pos, 14)) G.pop('O esqueleto levou o maior susto!', '#7fe08a'); return; }
    m.hunt = true; m.tLeva += dt; if (!m.goal || m.go(m.goal.x, m.goal.z, 5.4, dt) < 1.4 || m.tLeva > 9) { if (m.goal && m.tLeva > 3) { m.leva = null; m.cd = 16; NET.tell('ci', T.eu ? NET.me : T.id, -1, 1); if (T.eu) this.pego(-1, 1); else { T.leva = -1; } SND.laugh(m.pos, 340); m.goal = null; return; } m.goal = G.L.rnd(24, m.pos.x, m.pos.z); m.path = null; }
  },
  acha(m) { let b = null, r = 15; for (const T of NET.gente()) { if (!T.vk || T.aboard || (T.eu && G.aboard) || G.L.andar(T.pos.x) !== G.L.andar(m.pos.x)) continue; const d = m.dist(T.pos); if (d < r && (d < 3 || m.see(T))) { r = d; b = T; } } return b; }
};
Object.defineProperty(EU, 'vk', { configurable: true, get() { return DISF.eu ? DISF.eu.k : null; } });
{ const e0 = Mon.prototype.esqueleto; Mon.prototype.esqueleto = function (dt, d) {
  if (this.leva) return DISF.leva(this, dt);
  if (!this.loot && this.cd <= 0) { const T = DISF.acha(this); if (T) { this.T = T; this.hunt = true; if (this.snd < 0) { SND.bones(this.pos); this.snd = .8; } this.go(T.pos.x, T.pos.z, 4.3, dt); if (this.dist(T.pos) < 1.2) { this.leva = T; this.tLeva = 0; this.goal = G.L.rnd(24, this.pos.x, this.pos.z); this.path = null; SND.laugh(this.pos, 340); NET.tell('ci', T.eu ? NET.me : T.id, this.i, 0); if (T.eu) DISF.pego(this.i, 0); else { T.leva = this.i; DISF.bracos(this.i); } } return; } }
  return e0.call(this, dt, d); }; }
PEDIDOS.vi = (a, k) => { k = typeof k === 'string' && Object.prototype.hasOwnProperty.call(ITEMS, k) && ITEMS[k].draw && BARALHO.n('c_item') ? k : null; a.vk = k; if (!k) a.leva = -1; NET.tell('vi', a.id, k || ''); if (NET.perto(a.pos, 30)) G.puff(a.pos.x, a.Y + .7, a.pos.z, '#c9a0ff', 18, 1); };
AVISOS.vi = (id, k) => { const a = NET.A.get(id); if (!a || id === NET.me) return; a.vk = typeof k === 'string' && Object.prototype.hasOwnProperty.call(ITEMS, k) && ITEMS[k].draw ? k : null; if (!a.vk) a.leva = -1; if (NET.perto(a.pos, 30)) G.puff(a.pos.x, a.Y + .7, a.pos.z, '#c9a0ff', 18, 1); };
AVISOS.ci = (id, i, fim) => { if (id === NET.me) return DISF.pego(i | 0, fim); const a = NET.A.get(id); if (a) { a.leva = i | 0; if (i >= 0) DISF.bracos(i | 0); } };
{ const s0 = Amigo.prototype.sai; Amigo.prototype.sai = function () { DISF.some(this.vg); this.vg = this.vk = null; return s0.call(this); }; }
{ const e0 = Amigo.prototype.entra; Amigo.prototype.entra = function () { DISF.some(this.vg); this.vg = this.vk = null; this.leva = -1; return e0.call(this); }; }
{ const c0 = G.clear; G.clear = function () { if (DISF.eu) { DISF.some(DISF.eu.g); DISF.eu = null; } return c0.apply(this, arguments); }; }
{ const h0 = G.hurt; G.hurt = function (...a) { if (DISF.eu) { DISF.volta(1); this.p.inv = 0; this.safe = this.aboard; } return h0.apply(this, a); }; }
{ const s0 = G.step; G.step = function (dt) { if (DISF.eu && DISF.eu.leva >= 0) for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft']) KEY[k] = false; if (DISF.eu) KEY.ShiftLeft = false; const r = s0.call(this, dt); if (this.p && this.L) { if (this.p.y <= 0) this.p.p2 = 0; DISF.step(dt); if (DISF.eu) { this.tg = null; } } return r; }; }
for (const f of ['ataca', 'arremessa', 'use', 'drop', 'cast', 'yell']) { const f0 = G[f]; if (f0) G[f] = function (...a) { if (DISF.eu) { if (f === 'yell') DISF.volta(); else if (f !== 'drop') { SND.no(); if ((this.dY || 0) < this.t) { this.dY = this.t + 2; this.pop('Você é um item. Aperte Y para voltar', '#c9a0ff'); } return; } else return; } return f0.apply(this, a); }; }
{ const k0 = G.key; G.key = function (e) { const c = e.code; if (this.state === 'noite' && !this.dead && !(typeof DEM !== 'undefined' && DEM.on) && !CARTA.on && !BANCA.on) { if (c === 'KeyZ') return APITO.toca(); if (c === 'KeyY') return DISF.tecla(); if (c === 'Space' && BARALHO.segundo()) return; if (DISF.eu && /^(Digit\d|Key[BCEFGHQRTV])$/.test(c)) { if (c === 'KeyE') this.use(); return; } } return k0.call(this, e); }; }
