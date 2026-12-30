'use strict';
/* ===== Mapas temáticos: cada monstro tem um lugar com a cara dele =====
   Um mapa temático é montado sobre um dos 4 lugares de base (BIOMES[k].base): o gerador de salas, escadas, porão e saídas
   continua o mesmo, mas a cor do céu, a névoa, a lua, as salas sorteadas, os monstros da casa e a decoração são dele.
   No código, L.bio é o lugar de base e L.tema é o mapa temático; L.B é sempre o do tema.
   Cada tema pode ter:
   - salas e comuns: as salas sorteadas no lugar das do lugar de base (as etiquetas têm que existir no lugar de base);
   - decora(L, r): o que se põe nas salas antes de tudo virar malha (L.place, L.block para não fechar caminho);
   - depois(L): ajustes depois de pronto (luz mais fraca, por exemplo);
   - regra: uma frase que Caronte diz ao chegar, e o efeito dela em js/tema.js. */
const TEMA = {
  // ---------- ajudas para decorar ----------
  // casas livres dentro de uma sala, longe das portas e da barca, onde dá para pôr um enfeite sem fechar caminho
  casas(L, R, m = 1) { const C = []; for (let z = R.z + m; z < R.z + R.d - m; z++) for (let x = R.x + m; x < R.x + R.w - m; x++) { const i = L.i(x, z); if (L.c(x, z) !== FLOOR || L.nav[i] || L.used.has(x + ',' + z) || L.rdir[i] >= 0 || L.kind[i] || z > L.H - 7) continue; C.push([x, z]); } return C; },
  // ocupa a casa (se não fechar caminho), tira dela os lugares de relíquia e objeto, e devolve o ponto no mundo
  ocupa(L, x, z, r = .4) {
    if (!L.block(x, z)) return null; L.used.add(x + ',' + z); const X = L.wx(x), Z = L.wz(z); this.longe(L, X, Z, 1.3); L.addCol({ x: X, z: Z, r }); return { X, Z };
  },
  // ninguém põe relíquia nem objeto em cima do enfeite: vale agora e de novo no fim da montagem
  longe(L, X, Z, d) { (L.obst = L.obst || []).push({ X, Z, d }); const f = s => Math.hypot(s.x - X, s.z - Z) > d; L.spots = L.spots.filter(f); if (L.osp) L.osp = L.osp.filter(f); },
  pedra: ['#8d8b80', '#7e7c72', '#9a978a', '#86847a'],

  // um bloco de 2 x 2 casas livres na sala, o mais perto do meio, para uma peça grande; devolve o centro no mundo
  grande(L, R, C, d) {
    const tem = new Set(C.map(([x, z]) => x + ',' + z)), Q = [[0, 0], [1, 0], [0, 1], [1, 1]], cand = C.filter(([x, z]) => Q.every(([a, c]) => tem.has(x + a + ',' + (z + c)))).sort((a, b) => Math.hypot(a[0] + .5 - R.x - R.w / 2, a[1] + .5 - R.z - R.d / 2) - Math.hypot(b[0] + .5 - R.x - R.w / 2, b[1] + .5 - R.z - R.d / 2));
    for (const [x, z] of cand.slice(0, 6)) { const ok = []; for (const [a, c] of Q) { if (!L.block(x + a, z + c)) break; ok.push([a, c]); } if (ok.length < 4) { for (const [a, c] of ok) L.nav[L.i(x + a, z + c)] = 0; continue; }
      for (const [a, c] of Q) L.used.add(x + a + ',' + (z + c)); const X = (L.wx(x) + L.wx(x + 1)) / 2, Z = (L.wz(z) + L.wz(z + 1)) / 2; this.longe(L, X, Z, d); return { X, Z }; }
    return null;
  },
  // ---------- gente virada pedra (Górgona) ----------
  // pose: articulações de uma pessoa de 1,75 m. a = altura do chão até o quadril
  POSES: {
    protege: { q: 1.0, t: [0, .02], c: [.06, -.15], ce: [-.25, 1.38, .06], me: [-.08, 1.62, .26], cd: [.25, 1.38, .06], md: [.08, 1.6, .28], pe: [[-.12, .02, .1], [.12, .02, -.12]], jo: [[-.12, .52, .12], [.13, .5, -.05]] },
    foge: { q: .98, t: [.28, 0], c: [-.2, .55], ce: [-.38, 1.12, -.25], me: [-.42, .9, -.5], cd: [.3, 1.25, .3], md: [.32, 1.05, .58], pe: [[-.12, .08, -.55], [.12, .02, .42]], jo: [[-.13, .48, -.32], [.12, .55, .32]] },
    ajoelha: { q: .55, t: [.35, 0], c: [.3, 0], ce: [-.22, 1.05, .32], me: [-.1, 1.12, .2], cd: [.22, 1.05, .32], md: [.1, 1.12, .2], pe: [[-.13, .05, -.42], [.13, .05, -.42]], jo: [[-.13, .06, .2], [.13, .06, .2]] },
    grita: { q: 1.0, t: [-.12, 0], c: [-.35, 0], ce: [-.32, 1.75, -.05], me: [-.38, 2.08, -.05], cd: [.32, 1.75, -.05], md: [.38, 2.08, -.05], pe: [[-.15, .02, 0], [.15, .02, .05]], jo: [[-.14, .52, .05], [.15, .52, .08]] },
    escudo: { q: .9, t: [.12, -.1], c: [.05, .35], ce: [-.3, 1.3, .25], me: [-.2, 1.4, .45], cd: [.3, 1.1, .05], md: [.32, .85, .2], pe: [[-.15, .02, .3], [.15, .02, -.3]], jo: [[-.14, .45, .25], [.15, .5, -.1]], esc: 1 },
    aponta: { q: 1.0, t: [0, .15], c: [.0, .4], ce: [-.25, 1.3, 0], me: [-.3, 1.0, 0], cd: [.3, 1.45, .25], md: [.35, 1.55, .62], pe: [[-.12, .02, 0], [.12, .02, .1]], jo: [[-.12, .52, .03], [.13, .52, .08]] }
  },
  estatua(b, pose, r, quebra) {
    const P = this.POSES[pose], C = r.pick(this.pedra), C2 = r.pick(this.pedra), q = P.q, inc = P.t[0], H = [0, q, 0], N = [Math.sin(P.t[1]) * .1, q + .5 * Math.cos(inc), Math.sin(inc) * .5], cab = [N[0] + Math.sin(P.c[1]) * .05, N[1] + .17, N[2] + Math.sin(P.c[0]) * .1];
    b.em('pedra', () => {
      b.sph(.36, '#6a685e', 0, .06, 0, 1, .18, 1); b.cyl(.34, .38, .12, C2, 0, .03, 0); // pedestal raso, meio enterrado
      b.limb(...H, ...N, .17, .2, C, 9); b.sph(.17, C, ...H, 1.1, .8, .9); // tronco e quadril
      b.sph(.12, C, ...cab, .92, 1.05, 1); b.sph(.045, C2, cab[0], cab[1] - .02, cab[2] + .11); // cabeça e nariz
      b.sph(.04, '#55534a', cab[0] - .04, cab[1] + .02, cab[2] + .1); b.sph(.04, '#55534a', cab[0] + .04, cab[1] + .02, cab[2] + .1); // olhos fundos
      b.sph(.05, '#4c4a42', cab[0], cab[1] - .065, cab[2] + .1, 1, 1.3, .6); // boca aberta de susto
      for (let s = 0; s < 2; s++) { const k = s ? 1 : -1, j = P.jo[s], p = P.pe[s], h = [k * .1, q - .05, 0]; b.limb(...h, ...j, .085, .07, C, 7); b.limb(...j, ...p, .07, .05, C, 7); b.box(.1, .07, .22, C2, p[0], p[1] + .03, p[2] + .05); }
      const om = [[-.2, N[1] - .05, N[2]], [.2, N[1] - .05, N[2]]], c = [P.ce, P.cd], m = [P.me, P.md];
      for (let s = 0; s < 2; s++) { if (quebra === s) { b.sph(.07, C2, om[s][0], om[s][1], om[s][2]); continue; } b.limb(...om[s], ...c[s], .065, .05, C, 7); b.limb(...c[s], ...m[s], .05, .04, C, 7); b.sph(.05, C, ...m[s], 1, .8, 1.2); }
      if (P.esc) { const e = P.me; b.cyl(.28, .28, .05, C2, e[0], e[1], e[2] + .05, Math.PI / 2, 0, 0, 14); b.sph(.07, '#6e6c62', e[0], e[1], e[2] + .09); }
      if (quebra === 2) { b.sph(.12, C, .45, .1, .3, 1, .9, 1); b.sph(.07, C2, -.35, .05, -.2); } // pedaço que caiu no chão
    });
  },
  // fonte com a cabeça da Górgona e as cobras paradas no ar; os olhos ainda brilham
  fonte(b, g) {
    const C = '#8a887c', D = '#6a685e'; b.em('pedra', () => { b.cyl(1.55, 1.7, .55, D, 0, .27, 0, 0, 0, 0, 20); b.cyl(1.35, 1.35, .1, '#3c5a52', 0, .5, 0, 0, 0, 0, 20); b.cyl(.38, .5, 1.6, C, 0, 1.2, 0, 0, 0, 0, 12); b.sph(.62, C, 0, 2.45, 0, 1, 1.1, .95, 2); b.sph(.24, C, 0, 2.3, .55, 1, .8, .8);
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, R = .55, x = Math.sin(a) * R, z = Math.cos(a) * R * .9, y = 2.7 + Math.cos(a * 3) * .12; const l = .55 + (i % 3) * .2, P = [[x, y, z], [x * 1.5, y + .25, z * 1.5], [x * 1.9 + Math.cos(a) * .2, y + .1 + l * .4, z * 1.9 - Math.sin(a) * .2], [x * 2.1, y + l * .6, z * 2.1]]; b.tube(P, .07, .035, i % 2 ? C : '#7a786c', 6); b.sph(.07, C, ...P[3], 1.3, .8, 1.6); }
      b.sph(.09, '#5a584e', -.2, 2.55, .52); b.sph(.09, '#5a584e', .2, 2.55, .52); b.box(.42, .06, .06, '#4c4a42', 0, 2.15, .6); });
    g.k = 3.4; g.sph(.055, '#6affc0', -.2, 2.56, .58); g.sph(.055, '#6affc0', .2, 2.56, .58); g.k = 1.2; g.cyl(1.32, 1.32, .02, '#2a8a70', 0, .56, 0, 0, 0, 0, 20);
  },

  // ---------- floresta da lua cheia (Lobisomem) ----------
  ossos(b, r) { const C = ['#d8d0bc', '#c8bea6', '#e0d8c4']; b.em('pedra', () => { for (let i = 0; i < 7; i++) { const a = r() * TAU, d = r() * .5, x = Math.cos(a) * d, z = Math.sin(a) * d, c = r.pick(C), l = r.range(.25, .5), o = r() * TAU; b.limb(x, .05, z, x + Math.cos(o) * l, .05 + r() * .1, z + Math.sin(o) * l, .025, .02, c, 5); b.sph(.04, c, x, .05, z); } b.sph(.12, '#d4ccb6', r.range(-.3, .3), .1, r.range(-.3, .3), 1, .8, 1.15); }); },
  tronco(b, r) { // árvore morta com três riscos de garra fundos
    const h = r.range(3.2, 4.6), C = '#2a2018'; b.em('madeira', () => { b.cyl(.2, .32, h, C, 0, h / 2, 0, 0, 0, 0, 9); for (let i = 0; i < 3; i++) { const a = r() * TAU, y = h * r.range(.55, .9); b.limb(0, y, 0, Math.cos(a) * 1.2, y + r.range(.3, .9), Math.sin(a) * 1.2, .08, .03, C, 5); } for (let i = 0; i < 3; i++) b.box(.035, .7, .03, '#8a6a4a', -.08 + i * .08, 1.35 - i * .05, .3, 0, 0, .15); for (let i = 0; i < 5; i++) b.cyl(.06, .02, .4, '#3a2c20', Math.cos(i * 1.3) * .35, .1, Math.sin(i * 1.3) * .35, 0, 0, 1.2); });
  },
  roda(b, g, r) { // círculo de pedras do uivo, com a pedra do meio arranhada
    b.em('pedra', () => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r() * .2, R = 2.25, h = r.range(1.3, 2.3); b.box(.5, h, .32, r.pick(['#4a4a52', '#3e3e46', '#55555e']), Math.sin(a) * R, h / 2 - .1, Math.cos(a) * R, r.range(-.1, .1), a, r.range(-.08, .08)); } b.cyl(.85, .95, .45, '#4a4a50', 0, .2, 0, 0, .3, 0, 9); for (let i = 0; i < 4; i++) b.box(.04, .02, 1.1, '#9a8a7a', -.18 + i * .12, .44, 0, 0, .3, 0); });
    g.k = .9; g.cyl(.8, .8, .01, '#c8d0ff', 0, .44, 0, 0, 0, 0, 16); // o luar batendo na pedra
  },
  // ---------- mais desenhos ----------
  velas(b, g, L, r) { const n = r.int(5, 9); for (let i = 0; i < n; i++) { const a = r() * TAU, d = r() * .55, x = Math.cos(a) * d, z = Math.sin(a) * d, h = r.range(.18, .55); b.cyl(.045, .05, h, r.pick(['#efe6d0', '#e8dcc0', '#d8ccb0']), x, h / 2, z, 0, 0, 0, 7); b.sph(.06, '#e0d4b8', x, .02, z, 1.4, .3, 1.4); L.flame(b, x, h + .07, z, .12); } L.lamp(b, 0, .9, 0, '#ffb060', 6); },
  casulo(b, g, L, r) { const h = r.range(1.7, 2.5), C = '#e6e2d4'; b.tube([[0, 3.4, 0], [0, h + .5, 0]], .008, .008, '#d8d4c8', 3, 1); b.sph(.24, C, 0, h, 0, 1, 1.9, 1); for (let i = 0; i < 6; i++) b.tor(.24, .012, '#cfcabc', 0, h - .35 + i * .14, 0, Math.PI / 2, 0, i * .4, TAU, 3, 12); if (r() < .4) { g.k = 2.5; g.sph(.02, '#ff3a2a', -.05, h + .25, .21); g.sph(.02, '#ff3a2a', .05, h + .25, .21); } },
  teias(b, g, L, r) { for (let i = 0; i < 3; i++) { b.push(r.range(-.8, .8), 0, r.range(-.8, .8), r() * TAU); PROP.web(b, g, L, r.range(1.6, 3)); b.pop(); } },
  forca(b, g) { const W = '#3a2818'; b.em('madeira', () => { b.box(1.6, .3, 1.6, '#2e2014', 0, .15, 0); b.box(.16, 3.2, .16, W, -.55, 1.9, 0); b.box(1.2, .14, .14, W, -.05, 3.45, 0); b.limb(-.55, 2.9, 0, -.15, 3.4, 0, .05, .05, W, 5); }); b.em('corda', () => { b.tube([[.45, 3.4, 0], [.45, 2.6, 0]], .02, .02, '#8a7a5a', 5); b.tor(.13, .025, '#8a7a5a', .45, 2.45, 0, 0, 0, 0, TAU, 5, 12); }); },
  cepo(b, g, L, r) { b.em('madeira', () => { b.cyl(.42, .48, .7, '#4a3020', 0, .35, 0, 0, 0, 0, 12); b.box(.08, .5, .2, '#3a2a1a', .15, .95, .05, 0, 0, .5); }); b.box(.5, .32, .04, '#7a7c84', -.05, .85, .05, 0, 0, .5); g.k = .25; g.sph(.2, '#5a0a0a', 0, .71, 0, 1.4, .05, 1); },
  correntes(b, g, L, r) { for (let i = 0; i < 3; i++) b.peca('q_corrente', r.range(-.7, .7), r.range(1.3, 2.4), r.range(-.7, .7), 0, r() * TAU, 0); },
  bolo(b, g, L) { const C = '#f4ece0'; for (let i = 0; i < 4; i++) b.cyl(.55 - i * .12, .55 - i * .12, .3, C, 0, .85 + i * .3, 0, 0, 0, 0, 16); b.cyl(.7, .7, .7, '#6a3a3a', 0, .35, 0, 0, 0, 0, 12); for (let i = 0; i < 4; i++) b.tor(.55 - i * .12, .025, '#e8c8d0', 0, .72 + i * .3, 0, Math.PI / 2, 0, 0, TAU, 4, 18); b.sph(.07, '#1a1a1a', -.06, 2.1, 0, 1, 1.4, 1); b.sph(.07, '#ffffff', .06, 2.1, 0, 1, 1.4, 1); L.flame(b, 0, 2.3, 0, .1); L.circ(b, 0, 0, .7); },
  veus(b, g, L, r) { for (let i = 0; i < 2; i++) { const x = r.range(-.8, .8), z = r.range(-.8, .8); b.box(.9, 2.6, .01, '#f0ece4', x, 1.9, z, r.range(-.1, .1), r() * TAU, r.range(-.08, .08)); } },
  globo(b, g, L) { b.tube([[0, 4, 0], [0, 3.1, 0]], .01, .01, '#999', 3, 1); b.sph(.42, '#b8b8c8', 0, 2.75, 0, 1, 1, 1, 2); g.k = 1.6; for (let i = 0; i < 30; i++) { const a = i * 2.4, y = Math.cos(i * .9) * .35; g.box(.07, .07, .02, i % 3 ? '#ffb4f0' : '#fff4ff', Math.sin(a) * Math.sqrt(.18 - y * y * .9) * 1.0, 2.75 + y, Math.cos(a) * Math.sqrt(.18 - y * y * .9)); } L.lamp(b, 0, 2.4, 0, '#ff5ab4', 12); },
  baloes(b, g, L, r) { const n = r.int(3, 6), C = ['#e83a3a', '#3ac0e8', '#ffd23a', '#7ae83a', '#c07aff', '#ff7ac0']; for (let i = 0; i < n; i++) { const x = r.range(-.4, .4), z = r.range(-.4, .4), h = r.range(1.9, 2.8); b.tube([[0, .9, 0], [x * .5, h * .6, z * .5], [x, h - .3, z]], .006, .006, '#ddd', 3); b.sph(.26, r.pick(C), x, h, z, 1, 1.2, 1); } b.box(.12, .9, .12, '#5a3a2a', 0, .45, 0); },
  caveiras(b, g, L, r) { for (let i = 0; i < 5; i++) skull(b, g, r.range(-.5, .5), r.range(0, .3) + i * .05, r.range(-.5, .5), r.range(.8, 1.2)); },
  // espalha enfeites pelas salas. E: [{ p: nome em PROP ou função (b, g, L, r), n: quantos por sala, em: salas, raio, solto: não ocupa casa }]
  espalha(L, r, E, max = 40) {
    let n = 0; for (const R of r.shuffle(L.rooms.slice())) { if (R.tag === 'cais') continue; const C = r.shuffle(this.casas(L, R)); let i = 0;
      for (const e of E) { if (e.em && !e.em.includes(R.tag)) continue; const P = typeof e.p === 'string' && PROP[e.p], f = P ? (b, g, LL) => P(b, g, LL) : typeof e.p === 'function' ? e.p : null; if (!f) continue; // PROP recebe só (b, g, L): o 4º parâmetro dele é tamanho, não o sorteio
        for (let k = 0; k < (e.n || 1) && i < C.length && n < max; k++) { const [x, z] = C[i++]; let X = L.wx(x), Z = L.wz(z); if (e.solto) { L.used.add(x + ',' + z); this.longe(L, X, Z, .9); X += r.range(-.5, .5); Z += r.range(-.5, .5); } else { const o = this.ocupa(L, x, z, e.raio || .5); if (!o) continue; } L.place((b, g, LL) => f(b, g, LL, r), X, Z, r() * TAU); n++; } } }
    return n;
  },
  // um bloco grande (2 x 2) numa sala das escolhidas
  centro(L, r, tags, f, d = 2.4, col = 1.6) { for (const R of r.shuffle(L.rooms.filter(R => tags.includes(R.tag)))) { const o = this.grande(L, R, r.shuffle(this.casas(L, R)), d); if (!o) continue; L.addCol({ x: o.X, z: o.Z, r: col }); L.place((b, g, LL) => f(b, g, LL, r), o.X, o.Z, r() * TAU); return o; } return null; },
  // ---------- decorações de cada tema ----------
  decora(L) {
    const T = L.tema && TEMAS[L.tema]; if (!T || !T.decora) return; try { T.decora(L, RNG((L.seed ^ 0x7E3A) >>> 0)); } catch (e) { console.warn('tema', L.tema, e); }
  }
};

const TEMAS = {
  jardim: {
    bio: { base: 'ilha', nome: 'Jardim de Pedra', sub: 'A Górgona coleciona visitantes. Todos de pedra', risco: 3, mult: 1.5, mon: ['gorgona', 'anjo'], fog: '#2a3c36', dens: .033, hemi: ['#a0c0b0', '#3a3a30', .62], moon: ['#e4fff2', 1.25], lua: 1.5, sky: ['#061410', '#1c3a30', '#6a9a80'], water: ['#0a2a24', '#6ad0b0'], grade: [.92, 1.05, .98], dust: '#d8ffe8', lamp: '#6affc0',
      salas: [['jardim', 8, 7, 0], ['labirinto', 9, 9, 0], ['jardim', 7, 7, 0], ['colosso', 8, 7, 0], ['anfiteatro', 9, 8, 0], ['termas', 7, 6, 0], ['jardim', 6, 6, 0]], comuns: ['jardim', 'altar', 'jardim', 'patio', 'altar', 'jardim'] },
    regra: 'Aqui toda estátua já foi gente. Uma delas ainda se mexe: olhe para o chão.',
    decora(L, r) {
      const P = Object.keys(TEMA.POSES); let n = 0, fonte = false;
      for (const R of r.shuffle(L.rooms.slice())) {
        if (R.tag === 'cais') continue; const C = r.shuffle(TEMA.casas(L, R)); if (!C.length) continue;
        if (!fonte && ['jardim', 'patio', 'altar', 'termas'].includes(R.tag)) { const o = TEMA.grande(L, R, C, 2.2); if (o) { fonte = true; L.addCol({ x: o.X, z: o.Z, r: 1.7 }); L.place((b, g) => TEMA.fonte(b, g), o.X, o.Z, r() * TAU); L.lamp(L.b, o.X, 2.2, o.Z, '#6affc0', 7, 1); continue; } }
        const q = Math.min(C.length, R.tag === 'labirinto' ? 5 : R.tag === 'jardim' ? 4 : 2); for (let i = 0; i < q && n < 34; i++) { const [x, z] = C[i], o = TEMA.ocupa(L, x, z, .38); if (!o) continue; const pose = r.pick(P), qb = r() < .3 ? r.int(0, 2) : -1; L.place((b) => TEMA.estatua(b, pose, r, qb), o.X + r.range(-.4, .4), o.Z + r.range(-.4, .4), r() * TAU); n++; }
      }
    }
  },
  lua: {
    bio: { base: 'vale', nome: 'Floresta da Lua Cheia', sub: 'Noite de lua cheia. Qualquer barulho chega longe', risco: 2, mult: 1.25, mon: ['lobisomem', 'lobisomem'], fog: '#0a0e1c', dens: .04, hemi: ['#5a6aa0', '#0a0a14', .42], moon: ['#f6f2dc', 1.7], lua: 2.8, raio: .55, sky: ['#02030a', '#0a1430', '#2a3a5c'], water: ['#05080e', '#8090b8'], grade: [.88, .95, 1.14], dust: '#c8d4ff', lamp: '#ffb060',
      salas: [['acampamento', 7, 6, 0], ['cemiterio', 9, 8, 0], ['milharal', 9, 9, 0], ['vila', 9, 7, 0], ['acampamento', 6, 6, 0], ['moinho', 7, 7, 0], ['horta', 7, 6, 0], ['cemiterio', 7, 7, 0]], comuns: ['horta', 'poco', 'cemiterio', 'poco', 'horta'] },
    regra: 'Lua cheia: aqui os passos fazem mais barulho, e são dois lobisomens.',
    barulho: 1.3, luz: .5,
    decora(L, r) {
      let roda = false, n = 0;
      for (const R of r.shuffle(L.rooms.slice())) {
        if (R.tag === 'cais') continue; const C = r.shuffle(TEMA.casas(L, R)); if (!C.length) continue;
        if (!roda && ['acampamento', 'horta', 'cemiterio', 'milharal'].includes(R.tag)) { const o = TEMA.grande(L, R, C, 2.8); if (o) { roda = true; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; L.addCol({ x: o.X + Math.sin(a) * 2.25, z: o.Z + Math.cos(a) * 2.25, r: .35 }); } L.addCol({ x: o.X, z: o.Z, r: .9 }); L.place((b, g) => TEMA.roda(b, g, r), o.X, o.Z, 0); continue; } }
        const q = Math.min(C.length, 3); for (let i = 0; i < q && n < 26; i++) { const [x, z] = C[i]; if (r() < .5) { const o = TEMA.ocupa(L, x, z, .35); if (o) { L.place(b => TEMA.tronco(b, r), o.X, o.Z, r() * TAU); n++; } } else { L.used.add(x + ',' + z); L.place(b => TEMA.ossos(b, r), L.wx(x) + r.range(-.6, .6), L.wz(z) + r.range(-.6, .6), r() * TAU); n++; } }
      }
    }
  },
  anjos: {
    bio: { base: 'vale', nome: 'Cemitério dos Anjos', sub: 'Cada túmulo tem um anjo. Nem todos ficam no lugar', risco: 2, mult: 1.25, mon: ['anjo', 'anjo'], fog: '#22242e', dens: .036, hemi: ['#a8a8c0', '#24222c', .55], moon: ['#e8ecff', 1.3], lua: 1.3, sky: ['#06060e', '#1c1e30', '#5a5a70'], water: ['#0c0e16', '#8a90b0'], grade: [.97, .98, 1.06], dust: '#e0e4ff', lamp: '#c8d0ff',
      salas: [['cemiterio', 9, 8, 0], ['cemiterio', 9, 9, 0], ['igreja', 8, 10, 0], ['cemiterio', 7, 7, 0], ['horta', 7, 6, 0], ['moinho', 7, 7, 0]], comuns: ['cemiterio', 'poco', 'cemiterio', 'horta', 'cemiterio'] },
    regra: 'Os anjos só andam quando ninguém olha. Saia de ré e feche as portas.', luz: .7,
    decora(L, r) { TEMA.centro(L, r, ['cemiterio', 'horta'], (b, g, LL) => PROP.fountain(b, g, LL)); TEMA.espalha(L, r, [{ p: 'tomb', n: 4, raio: .45 }, { p: 'statue', n: 1, em: ['cemiterio', 'igreja'], raio: .6 }, { p: 'gargoyle', n: 1, raio: .6 }, { p: TEMA.velas, n: 1, solto: 1 }], 40); }
  },
  baile: {
    bio: { base: 'castelo', nome: 'Baile do Conde', sub: 'Festa de gala. O anfitrião não gosta de luz na cara', risco: 4, mult: 1.8, trava: 1, mon: ['vampiro', 'vampiro', 'noiva'], fog: '#2a1430', dens: .03, hemi: ['#d090e0', '#3a1838', .8], moon: ['#ffc8f0', .8], sky: ['#120614', '#3a1440', '#a04a90'], water: ['#1a0a1c', '#e07ad0'], grade: [1.06, .94, 1.08], dust: '#ffc8f8', lamp: '#ff6ac0',
      salas: [['jantar', 7, 5, 6.8], ['galeria', 9, 4, 6.4], ['teatro', 6, 5, 7], ['galeria', 7, 4, 6.4], ['patio', 8, 7, 10, 1], ['biblioteca', 6, 6, 7], ['adega', 5, 5, 5.2]], comuns: ['quarto', 'galeria', 'jantar', 'quarto', 'galeria', 'adega'] },
    regra: 'Baile do Conde: muita luz rosa, e o anfitrião detesta lanterna na cara. Use isso.',
    decora(L, r) { TEMA.espalha(L, r, [{ p: TEMA.globo, n: 1, em: ['baile', 'galeria', 'jantar', 'teatro'], solto: 1 }, { p: 'candelabra', n: 2, raio: .35 }, { p: 'mirror', n: 1, raio: .5 }, { p: TEMA.baloes, n: 1, solto: 1 }], 36); }
  },
  estrada: {
    bio: { base: 'vale', nome: 'Estrada das Abóboras', sub: 'O Cavaleiro passa por aqui toda noite. Procurando cabeça', risco: 2, mult: 1.25, mon: ['cavaleiro', 'cavaleiro'], fog: '#5a2c14', dens: .034, hemi: ['#e09060', '#2c1c20', .62], moon: ['#ffa050', 1.1], lua: 1.6, raio: .5, sky: ['#140808', '#5a2410', '#e07a2a'], water: ['#1c1410', '#e07a3a'], grade: [1.12, .96, .82], dust: '#ff9a4a', lamp: '#ff8a2a',
      salas: [['milharal', 9, 9, 0], ['milharal', 9, 8, 0], ['igreja', 8, 10, 0], ['cemiterio', 9, 8, 0], ['moinho', 7, 7, 0], ['vila', 9, 7, 0], ['horta', 7, 6, 0]], comuns: ['horta', 'poco', 'horta', 'cemiterio', 'poco'] },
    regra: 'O Cavaleiro vê lanterna de longe. Ouviu casco? Apague a luz (F).',
    decora(L, r) { TEMA.espalha(L, r, [{ p: 'pumpkins', n: 2, solto: 1 }, { p: 'scarecrow', n: 1, raio: .3 }, { p: 'hay', n: 1, raio: .5 }, { p: 'tomb', n: 1, em: ['cemiterio'], raio: .45 }], 40); }
  },
  naufragio: {
    bio: { base: 'ilha', nome: 'Naufrágio do Mão-Leve', sub: 'Os piratas morreram. O hábito de roubar, não', risco: 3, mult: 1.5, mon: ['esqueleto', 'esqueleto', 'gorgona'], fog: '#1a3040', dens: .03, hemi: ['#80b0d0', '#2a2a24', .66], moon: ['#d0f0ff', 1.1], sky: ['#061020', '#143048', '#5a90a8'], water: ['#082030', '#5ac0e0'], grade: [.94, 1.0, 1.06], dust: '#c0e8ff', lamp: '#ffc060',
      salas: [['naufragio', 9, 7, 0], ['farol', 6, 6, 0], ['mercado', 6, 5, 0], ['acampamento', 6, 6, 0], ['naufragio', 9, 7, 0], ['termas', 7, 6, 0]], comuns: ['patio', 'altar', 'patio', 'jardim', 'patio'] },
    regra: 'Os esqueletos daqui roubam o carrinho. Grite (Q) e ele larga.',
    decora(L, r) { TEMA.centro(L, r, ['patio', 'acampamento', 'mercado'], (b, g, LL) => PROP.bonfire(b, g, LL), 2.4, 1.1); TEMA.espalha(L, r, [{ p: 'barrels', n: 1, raio: .7 }, { p: 'crates', n: 1, raio: .7 }, { p: TEMA.caveiras, n: 1, solto: 1 }, { p: 'chest', n: 1, raio: .5 }], 36); }
  },
  pantano: {
    bio: { base: 'vale', nome: 'Pântano da Bruxa', sub: 'Ela canta desafinado. Aproveite para andar', risco: 2, mult: 1.25, mon: ['bruxa', 'bruxa'], fog: '#1c3018', dens: .045, hemi: ['#90c070', '#1c2014', .58], moon: ['#d0ffb0', 1.0], sky: ['#061006', '#183018', '#5a8a3a'], water: ['#0c1a0c', '#7ae05a'], grade: [.95, 1.08, .9], dust: '#c8ff9a', lamp: '#8aff4a',
      salas: [['horta', 7, 6, 0], ['acampamento', 6, 6, 0], ['moinho', 7, 7, 0], ['horta', 8, 7, 0], ['cemiterio', 8, 8, 0], ['vila', 9, 7, 0]], comuns: ['poco', 'horta', 'poco', 'horta', 'poco'] },
    regra: 'A Bruxa só vê quem se mexe no silêncio. Parou a música? Fique parado.',
    decora(L, r) { TEMA.centro(L, r, ['horta', 'acampamento'], (b, g, LL) => PROP.cauldron(b, g, LL), 2.4, 1.2); TEMA.espalha(L, r, [{ p: 'cauldron', n: 1, em: ['horta', 'vila', 'acampamento'], raio: .7 }, { p: 'shrooms', n: 2, solto: 1 }, { p: 'brazier', n: 1, raio: .4 }], 34); }
  },
  casarao: {
    bio: { base: 'castelo', nome: 'Casarão da Noiva', sub: 'O casamento foi cancelado. A noiva, não', risco: 4, mult: 1.8, trava: 1, mon: ['noiva', 'noiva', 'sosia'], fog: '#2c2a34', dens: .032, hemi: ['#d0c8e0', '#2c2430', .78], moon: ['#fff0f4', .9], sky: ['#0c0a10', '#2c2838', '#8a7a90'], water: ['#141218', '#c8b8d0'], grade: [1.02, .98, 1.04], dust: '#ffffff', lamp: '#ffd0b0',
      salas: [['jantar', 7, 5, 6.8], ['lavanderia', 5, 4, 5.4], ['galeria', 9, 4, 6.4], ['biblioteca', 6, 6, 7], ['jantar', 6, 5, 6.8], ['patio', 8, 7, 10, 1]], comuns: ['quarto', 'quarto', 'quarto', 'galeria', 'quarto', 'jantar'] },
    regra: 'A Noiva não abre porta de ninguém. Entre e feche a porta (E).',
    decora(L, r) { TEMA.espalha(L, r, [{ p: TEMA.bolo, n: 1, em: ['jantar', 'baile'], raio: .6 }, { p: TEMA.veus, n: 1, solto: 1 }, { p: 'candelabra', n: 1, raio: .35 }, { p: 'mirror', n: 1, em: ['quarto', 'galeria'], raio: .5 }], 34); }
  },
  circo: {
    bio: { base: 'vale', nome: 'Circo do Zombeteiro', sub: 'O espetáculo é você. A plateia ri de tudo', risco: 2, mult: 1.3, mon: ['sosia', 'carrasco'], fog: '#3a1a2a', dens: .03, hemi: ['#e0a0c0', '#2a1424', .7], moon: ['#ffe0a0', 1.1], sky: ['#120612', '#4a1a3a', '#e07aa0'], water: ['#1a0c14', '#ff8ac0'], grade: [1.08, .96, 1.0], dust: '#ffd0f0', lamp: '#ffb050',
      salas: [['circo', 7, 7, 0], ['circo', 8, 7, 0], ['acampamento', 6, 6, 0], ['vila', 9, 7, 0], ['circo', 7, 7, 0], ['horta', 7, 6, 0]], comuns: ['horta', 'poco', 'horta', 'poco', 'horta'] },
    regra: 'Aqui é a casa do Zombeteiro. Ouviu "psiu" atrás? Não olhe.', sustos: 1.8,
    decora(L, r) { TEMA.espalha(L, r, [{ p: TEMA.baloes, n: 2, solto: 1 }, { p: 'pipoca', n: 1, raio: .6 }, { p: 'tent', n: 1, em: ['acampamento', 'horta', 'circo'], raio: .8 }], 34); }
  },
  capela: {
    bio: { base: 'academia', nome: 'Capela das Mil Velas', sub: 'Mil velas acesas. Alguém vem soprando uma por uma', risco: 1, mult: 1.1, mon: ['sopravela', 'sopravela', 'bruxa'], fog: '#2a1c14', dens: .036, hemi: ['#e0b080', '#2a1810', .6], moon: ['#ffd8a0', .6], sky: ['#0c0806', '#2c1a10', '#7a5a3a'], water: ['#140c08', '#ffb060'], grade: [1.1, .98, .86], dust: '#ffd0a0', lamp: '#ffa040',
      salas: [['biblioteca', 8, 6, 7], ['observatorio', 6, 6, 9.5], ['musica', 5, 4, 6.4], ['trofeus', 7, 4, 6.4], ['patio', 6, 6, 9, 1], ['biblioteca', 6, 5, 7]], comuns: ['aula', 'dormitorio', 'aula', 'biblioteca', 'dormitorio', 'aula'] },
    regra: 'O Sopra-Vela apaga a luz por onde passa. Tenha sempre um pavio na barca.', luz: .8,
    decora(L, r) { TEMA.espalha(L, r, [{ p: TEMA.velas, n: 3, solto: 1 }, { p: 'candelabra', n: 1, raio: .35 }, { p: 'pew', n: 1, em: ['aula', 'salao', 'musica'], raio: .7 }], 44); }
  },
  masmorra: {
    bio: { base: 'castelo', nome: 'Masmorra do Carrasco', sub: 'Lá embaixo ninguém escuta grito. Ele escuta', risco: 4, mult: 1.8, trava: 1, mon: ['carrasco', 'carrasco', 'esqueleto'], fog: '#1c1414', dens: .036, hemi: ['#a08080', '#1c1010', .55], moon: ['#ffb0a0', .5], sky: ['#080404', '#201010', '#5a2a2a'], water: ['#100808', '#c05040'], grade: [1.05, .93, .92], dust: '#ffb0a0', lamp: '#ff6a3a',
      salas: [['masmorra', 6, 5, 5.2], ['cripta', 7, 6, 6.4], ['masmorra', 7, 5, 5.2], ['adega', 5, 5, 5.2], ['cripta', 6, 6, 6.4], ['patio', 8, 7, 10, 1]], comuns: ['masmorra', 'adega', 'masmorra', 'armaduras', 'adega', 'masmorra'] },
    regra: 'O Carrasco desiste de quem perde de vista. Quebre a linha de visão.', luz: .75,
    decora(L, r) { TEMA.centro(L, r, ['patio', 'baile', 'masmorra'], (b, g) => TEMA.forca(b, g), 2.4, 1); TEMA.espalha(L, r, [{ p: TEMA.cepo, n: 1, raio: .5 }, { p: TEMA.correntes, n: 1, solto: 1 }, { p: 'cage', n: 1, em: ['masmorra', 'cripta'], raio: .9 }, { p: 'brazier', n: 1, raio: .4 }], 34); }
  },
  sotao: {
    bio: { base: 'academia', nome: 'Sótão da Tecelã', sub: 'Tudo aqui está embrulhado. Até quem entrou antes', risco: 1, mult: 1.15, mon: ['tecela', 'tecela', 'anjo'], fog: '#26242a', dens: .04, hemi: ['#b0a8c0', '#1c1820', .6], moon: ['#e8e0ff', .6], sky: ['#08080c', '#1c1a24', '#5a5468'], water: ['#0e0c12', '#a090c0'], grade: [.98, .98, 1.04], dust: '#ffffff', lamp: '#e0c8a0',
      salas: [['biblioteca', 8, 6, 7], ['trofeus', 7, 4, 6.4], ['pocoes', 6, 5, 6.4], ['observatorio', 6, 6, 9.5], ['cozinha', 5, 5, 5.4], ['banheiro', 4, 4, 5]], comuns: ['dormitorio', 'biblioteca', 'dormitorio', 'armaduras', 'aula', 'dormitorio'] },
    regra: 'Cuidado onde pisa: a Tecelã sente a teia mexer.',
    decora(L, r) { TEMA.espalha(L, r, [{ p: TEMA.teias, n: 2, solto: 1 }, { p: TEMA.casulo, n: 2, raio: .35 }, { p: 'crates', n: 1, raio: .7 }], 44); }
  },
  espelhos: {
    bio: { base: 'castelo', nome: 'Salão dos Espelhos', sub: 'Tem mais gente aqui do que entrou', risco: 4, mult: 1.8, trava: 1, mon: ['sosia', 'sosia', 'vampiro'], fog: '#1c2430', dens: .03, hemi: ['#a8c0e0', '#1c2030', .8], moon: ['#e0f0ff', .9], sky: ['#06080e', '#1a2434', '#6a7a90'], water: ['#0c1018', '#a0c0e8'], grade: [.96, 1.0, 1.08], dust: '#e8f4ff', lamp: '#c8e0ff',
      salas: [['galeria', 9, 4, 6.4], ['galeria', 7, 4, 6.4], ['jantar', 7, 5, 6.8], ['teatro', 6, 5, 7], ['biblioteca', 6, 6, 7], ['lavanderia', 5, 4, 5.4]], comuns: ['galeria', 'quarto', 'galeria', 'armaduras', 'quarto', 'galeria'] },
    regra: 'O Falso Amigo tem a cara de alguém do grupo. Quem não fala, não é amigo.',
    decora(L, r) { TEMA.espalha(L, r, [{ p: 'mirror', n: 3, raio: .5 }, { p: 'candelabra', n: 1, raio: .35 }], 44); }
  }
};
/* ---------- os lugares do folclore ---------- */
Object.assign(TEMA, {
  // figueira enorme, oca no pé, com dois olhos verdes lá dentro: a casa do Curupira
  figueira(b, g, L, r) {
    const C = '#2a2018'; b.em('madeira', () => { b.cyl(.85, 1.35, 5.2, C, 0, 2.6, 0, 0, 0, 0, 12); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r() * .3; b.tube([[Math.sin(a) * .8, 1.1, Math.cos(a) * .8], [Math.sin(a) * 1.5, .45, Math.cos(a) * 1.5], [Math.sin(a) * 2.1, .05, Math.cos(a) * 2.1]], .32, .1, '#241a12', 6); }
      for (let i = 0; i < 5; i++) { const a = i * 1.3 + r() * .4, y = 3.8 + i * .35; b.limb(0, y, 0, Math.sin(a) * 2.4, y + 1.1, Math.cos(a) * 2.4, .3, .12, C, 7); } b.sph(.55, '#0a0806', 0, .7, .95, 1, 1.4, .5); });
    for (let i = 0; i < 9; i++) { const a = i * .7, R = 1.2 + (i % 3) * .8; b.copa(i, r.range(1.4, 2.1), r.pick(['#1e3a1a', '#26441e', '#1a3016']), Math.sin(a) * R, 5.6 + (i % 4) * .5, Math.cos(a) * R, 1.2, .8, 1.2); }
    for (let i = 0; i < 6; i++) { const a = r() * TAU; b.tube([[Math.sin(a) * 2, 5.4, Math.cos(a) * 2], [Math.sin(a) * 2.2, 3.4, Math.cos(a) * 2.2], [Math.sin(a) * 2.1, 1.6 + r() * .8, Math.cos(a) * 2.1]], .03, .015, '#3a5a24', 4); }
    g.k = 4; for (const s of [-1, 1]) g.sph(.07, '#8aff3a', s * .16, .85, 1.12); g.k = 2.2; for (let i = 0; i < 14; i++) { const a = r() * TAU, d = r.range(1.5, 3.5); g.sph(.04, '#c8ff6a', Math.sin(a) * d, r.range(.6, 3.5), Math.cos(a) * d); } L.lamp(b, 0, 1.4, 1.6, '#8aff4a', 5);
  },
  // lagoa com vitórias-régias e uma flor que brilha
  lagoa(b, g, L, r) {
    b.em('pedra', () => { for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; b.sph(r.range(.18, .3), r.pick(TEMA.pedra), Math.sin(a) * 1.45, .06, Math.cos(a) * 1.45, 1.2, .55, 1); } });
    b.cyl(1.38, 1.38, .04, '#0a2a30', 0, .03, 0, 0, 0, 0, 20); g.k = .5; g.cyl(1.3, 1.3, .01, '#2ab0b8', 0, .06, 0, 0, 0, 0, 20);
    for (let i = 0; i < 4; i++) { const a = r() * TAU, d = r.range(.2, .9), R = r.range(.3, .45); b.cyl(R, R, .02, '#2f6a2a', Math.sin(a) * d, .08, Math.cos(a) * d, 0, 0, 0, 14); b.box(R * .9, .03, .04, '#0a2a30', Math.sin(a) * d + R * .45, .09, Math.cos(a) * d, 0, r() * TAU, 0); }
    g.k = 2.6; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.cone(.06, .16, '#ffd0f0', Math.sin(a) * .07, .17, Math.cos(a) * .07 + .3, Math.cos(a) * .7, 0, -Math.sin(a) * .7, 4); } g.sph(.05, '#fff4a0', 0, .17, .3); L.lamp(b, 0, .6, .3, '#5ae0e8', 3);
  },
  // a pedra onde a Iara se penteia: espelho, pente e pérolas
  pedraIara(b, g, L, r) {
    b.em('pedra', () => { b.sph(1.1, '#4a5a58', 0, .5, 0, 1.3, .8, 1, 2); b.sph(.7, '#55625e', .6, 1.1, -.3, 1, .9, 1, 2); b.sph(.45, '#3e4c4a', -.7, .3, .6, 1.2, .7, 1); });
    b.cyl(1.9, 1.9, .03, '#0a2a30', 0, .02, 0, 0, 0, 0, 20); g.k = .5; g.cyl(1.8, 1.8, .01, '#2ab0b8', 0, .045, 0, 0, 0, 0, 20);
    b.box(.32, .06, .03, '#d8c8a8', -.1, 1.38, .5, 0, .4, 0); g.k = 1.6; g.cyl(.2, .2, .02, '#c8f0ff', .35, 1.55, .25, 1.2, .3, 0, 14); g.k = 1.8; for (let i = 0; i < 9; i++) g.sph(.035, '#e8f4ff', r.range(-.6, .6), 1.25 + r() * .1, r.range(-.2, .6)); L.lamp(b, 0, 2, .6, '#7af0ff', 5);
  },
  juncos(b, g, L, r) { const n = r.int(6, 11); for (let i = 0; i < n; i++) { const x = r.range(-.5, .5), z = r.range(-.5, .5), h = r.range(1.1, 2.1); b.limb(x, 0, z, x + r.range(-.15, .15), h, z + r.range(-.15, .15), .02, .008, r.pick(['#4a6a2a', '#5a7a34', '#3a5a22']), 4); if (r() < .5) b.cyl(.035, .035, .2, '#5a3a1c', x, h * .85, z, 0, 0, 0, 5); } },
  // tronco queimado ainda em brasa
  queimado(b, g, L, r) { const h = r.range(2.2, 3.6), C = '#141010'; b.em('madeira', () => { b.cyl(.18, .3, h, C, 0, h / 2, 0, r.range(-.08, .08), 0, r.range(-.08, .08), 8); for (let i = 0; i < 2; i++) { const a = r() * TAU, y = h * r.range(.5, .85); b.limb(0, y, 0, Math.cos(a) * .9, y + r.range(.2, .7), Math.sin(a) * .9, .08, .03, C, 5); } }); b.cyl(.9, 1, .03, '#1e1612', 0, .015, 0, 0, 0, 0, 12); g.k = 2.2; for (let i = 0; i < 7; i++) g.sph(.03 + r() * .03, r.pick(['#ff6a1a', '#ff9a2a', '#ffd23a']), r.range(-.25, .25), r.range(.05, h * .7), r.range(-.25, .25)); },
  // chão queimado com o rastro de fogo da cobra
  brasas(b, g, L, r) {
    b.cyl(2.3, 2.5, .04, '#1a1210', 0, .02, 0, 0, 0, 0, 20); b.em('madeira', () => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r() * .3; b.cyl(.12, .14, 1.3, '#1a1410', Math.sin(a) * 1.4, .12, Math.cos(a) * 1.4, 1.57, a, 0, 6); } });
    g.k = 2.8; const P = []; for (let i = 0; i < 12; i++) { const t = i / 11, a = t * 4.5; P.push([Math.sin(a) * (1.8 - t * 1.2), .05, Math.cos(a) * (1.8 - t * 1.2)]); } g.tube(P, .09, .04, '#ff7a1a', 5); g.k = 3.4; for (let i = 0; i < 20; i++) { const a = r() * TAU, d = r() * 2; g.sph(.03 + r() * .04, r.pick(['#ff5a1a', '#ffb03a']), Math.sin(a) * d, .05, Math.cos(a) * d); }
    g.k = 6; for (const s of [-1, 1]) g.sph(.12, '#fff0a0', s * .2, .12, .2); L.lamp(b, 0, .8, 0, '#ff6a1a', 6);
  },
  // cruzeiro da encruzilhada, com fitas e velas no pé
  cruzeiro(b, g, L, r) { b.em('pedra', () => { b.box(1.3, .4, 1.3, '#5a5650', 0, .2, 0); b.box(1, .3, 1, '#6a665e', 0, .55, 0); }); b.em('madeira', () => { b.box(.2, 3.4, .2, '#3a2818', 0, 2.3, 0); b.box(1.5, .18, .18, '#3a2818', 0, 3.3, 0); }); for (let i = 0; i < 4; i++) b.box(.06, r.range(.6, 1.1), .01, r.pick(['#c4202e', '#e8c83a', '#3a7ae0', '#f0ece4']), -.6 + i * .4, 2.8, .1, 0, 0, r.range(-.2, .2)); b.push(0, .7, 0); g.push(0, .7, 0); TEMA.velas(b, g, L, r); b.pop(); g.pop(); },
  // marcas de casco ainda quentes no chão
  cascos(b, g, L, r) { g.k = 1.6; const a = r() * TAU; for (let i = 0; i < 6; i++) { const x = Math.sin(a) * (i - 2.5) * .7 + (i % 2 ? .2 : -.2) * Math.cos(a), z = Math.cos(a) * (i - 2.5) * .7 - (i % 2 ? .2 : -.2) * Math.sin(a); g.tor(.09, .02, '#ff6a1a', x, .02, z, 1.57, 0, 0, Math.PI * 1.4, 3, 8); } },
  // touceira de bambu
  bambu(b, g, L, r) { const n = r.int(6, 10); for (let i = 0; i < n; i++) { const x = r.range(-.5, .5), z = r.range(-.5, .5), h = r.range(3, 4.8), lx = r.range(-.3, .3), lz = r.range(-.3, .3); b.limb(x, 0, z, x + lx, h, z + lz, .06, .045, r.pick(['#7a8a3a', '#8a9a40', '#6a7a30']), 6); for (let k = 1; k < 6; k++) { const t = k / 6; b.cyl(.065, .065, .04, '#5a6a24', x + lx * t, h * t, z + lz * t, 0, 0, 0, 6); } for (let k = 0; k < 3; k++) b.plate([[0, 0], [.06, .25], [0, .5], [-.03, .25]], .01, '#5a7a2a', x + lx, h - k * .3, z + lz, r.range(-1, 1), r() * TAU, r.range(.5, 1.2)); } },
  // garrafa no toco: dizem que o Saci fica preso dentro
  garrafa(b, g, L, r) { b.em('madeira', () => b.cyl(.3, .34, .5, '#4a3020', 0, .25, 0, 0, 0, 0, 10)); b.cyl(.09, .1, .26, '#2a5a3a', 0, .63, 0, 0, 0, 0, 10); b.cyl(.035, .05, .1, '#2a5a3a', 0, .81, 0, 0, 0, 0, 8); b.cyl(.03, .03, .05, '#8a6a3a', 0, .88, 0, 0, 0, 0, 6); g.k = 2.4; g.cone(.04, .08, '#ff3a2a', 0, .62, 0, 0, 0, 0, 6); g.k = 1.2; g.sph(.07, '#ff6a3a', 0, .6, 0); },
  // folhas girando no ar, paradas no meio do redemoinho
  folhas(b, g, L, r) { for (let i = 0; i < 26; i++) { const t = i / 26, a = t * 14, R = .25 + t * .9; b.plate([[0, 0], [.05, .06], [0, .14], [-.05, .06]], .01, r.pick(['#8a5a1c', '#a07a2a', '#6a4a1a', '#7a8a2a']), Math.sin(a) * R, .2 + t * 3.2, Math.cos(a) * R, r() * TAU, a, r() * TAU); } b.cyl(.8, .9, .02, '#4a3a24', 0, .01, 0, 0, 0, 0, 14); }
});
Object.assign(TEMAS, {
  mata: {
    bio: { base: 'vale', nome: 'Mata do Curupira', sub: 'A floresta tem dono. E ele tem os pés virados', risco: 2, mult: 1.25, mon: ['curupira', 'curupira', 'saci'], fog: '#0c1a0e', dens: .046, hemi: ['#6a9a5a', '#0a120a', .5], moon: ['#d8ffd0', .9], lua: 1.2, raio: .5, sky: ['#020604', '#0a1a0e', '#2a4a2a'], water: ['#040a06', '#5aa05a'], grade: [.9, 1.06, .9], dust: '#c8ff6a', lamp: '#9aff5a',
      salas: [['acampamento', 7, 6, 0], ['horta', 8, 7, 0], ['milharal', 9, 9, 0], ['acampamento', 6, 6, 0], ['moinho', 7, 7, 0], ['horta', 7, 6, 0], ['cemiterio', 7, 7, 0]], comuns: ['horta', 'poco', 'horta', 'acampamento', 'poco'] },
    regra: 'Mata do Curupira: os dedos das pegadas verdes apontam para onde ele veio. Siga os dedos e você se afasta.', luz: .6,
    decora(L, r) { TEMA.centro(L, r, ['acampamento', 'horta', 'milharal'], (b, g, LL) => TEMA.figueira(b, g, LL, r), 3.2, 1.6); TEMA.espalha(L, r, [{ p: (b, g, L) => PROP.tree(b, g, L, .8), n: 2, raio: .45 }, { p: 'bush', n: 1, raio: .6 }, { p: 'shrooms', n: 2, solto: 1 }, { p: TEMA.juncos, n: 1, solto: 1 }], 40); }
  },
  rio: {
    bio: { base: 'ilha', nome: 'Rio da Iara', sub: 'A água é calma. A cantoria, não', risco: 3, mult: 1.5, mon: ['iara', 'iara', 'tecela'], fog: '#0a2a34', dens: .036, hemi: ['#6ac0d0', '#0a1a20', .6], moon: ['#d0f8ff', 1.3], lua: 1.6, sky: ['#020a10', '#0a2a3a', '#3a8aa0'], water: ['#04161c', '#5ae0f0'], grade: [.9, 1.02, 1.12], dust: '#a8f0ff', lamp: '#6ae0f0',
      salas: [['termas', 7, 6, 0], ['jardim', 8, 7, 0], ['naufragio', 9, 7, 0], ['farol', 6, 6, 0], ['acampamento', 6, 6, 0], ['termas', 7, 6, 0]], comuns: ['patio', 'jardim', 'altar', 'jardim', 'patio'] },
    regra: 'Rio da Iara: quando ouvir o canto, agache (C) e fique calado até acabar.',
    decora(L, r) { TEMA.centro(L, r, ['patio', 'jardim', 'termas', 'acampamento'], (b, g, LL) => TEMA.pedraIara(b, g, LL, r), 2.8, 1.4); TEMA.espalha(L, r, [{ p: TEMA.lagoa, n: 1, raio: 1.4 }, { p: TEMA.juncos, n: 2, solto: 1 }, { p: 'rock', n: 1, raio: .6 }, { p: 'plants', n: 1, solto: 1 }], 34); }
  },
  queimada: {
    bio: { base: 'vale', nome: 'Campo do Boitatá', sub: 'O fogo daqui anda sozinho. E tem olhos', risco: 2, mult: 1.25, mon: ['boitata', 'boitata', 'lobisomem'], fog: '#1a0c06', dens: .04, hemi: ['#c07a4a', '#140806', .45], moon: ['#ffc890', 1.2], lua: 2, raio: .5, sky: ['#060202', '#2a0e06', '#7a2a10'], water: ['#0c0604', '#e06a2a'], grade: [1.12, .92, .8], dust: '#ff8a3a', lamp: '#ff7a2a',
      salas: [['milharal', 9, 9, 0], ['vila', 9, 7, 0], ['acampamento', 7, 6, 0], ['horta', 8, 7, 0], ['moinho', 7, 7, 0], ['cemiterio', 8, 8, 0]], comuns: ['horta', 'poco', 'milharal', 'poco', 'horta'] },
    regra: 'Campo do Boitatá: lanterna acesa chama a cobra de fogo. Ande no escuro e use a lua.', luz: .55,
    decora(L, r) { TEMA.centro(L, r, ['milharal', 'acampamento', 'horta'], (b, g, LL) => TEMA.brasas(b, g, LL, r), 2.8, 1.2); TEMA.espalha(L, r, [{ p: TEMA.queimado, n: 2, raio: .35 }, { p: 'hay', n: 1, raio: .5 }, { p: 'brazier', n: 1, raio: .4 }], 38); }
  },
  encruzilhada: {
    bio: { base: 'vale', nome: 'Encruzilhada da Mula', sub: 'Toda sexta-feira ela passa por aqui. Hoje é sexta', risco: 2, mult: 1.25, mon: ['mula', 'mula', 'cavaleiro'], fog: '#2a1810', dens: .034, hemi: ['#d09a6a', '#1c120c', .58], moon: ['#ffe0b0', 1.2], lua: 1.4, raio: .5, sky: ['#0a0604', '#2a1a10', '#8a5a30'], water: ['#140c08', '#e09a4a'], grade: [1.08, .98, .86], dust: '#ffb46a', lamp: '#ffa040',
      salas: [['igreja', 8, 10, 0], ['vila', 9, 7, 0], ['milharal', 9, 9, 0], ['cemiterio', 9, 8, 0], ['vila', 8, 7, 0], ['horta', 7, 6, 0], ['moinho', 7, 7, 0]], comuns: ['poco', 'horta', 'poco', 'vila', 'horta'] },
    regra: 'Encruzilhada da Mula: ouviu o casco batendo? Saia da linha dela e não deixe relíquia no chão.',
    decora(L, r) { TEMA.centro(L, r, ['vila', 'horta', 'cemiterio', 'milharal'], (b, g, LL) => TEMA.cruzeiro(b, g, LL, r), 2.4, .9); TEMA.espalha(L, r, [{ p: TEMA.cascos, n: 2, solto: 1 }, { p: 'fence', n: 1, raio: .4 }, { p: 'tomb', n: 1, em: ['cemiterio', 'igreja'], raio: .45 }, { p: 'lamppost', n: 1, raio: .3 }], 38); }
  },
  sitio: {
    bio: { base: 'vale', nome: 'Sítio do Redemoinho', sub: 'O vento leva chapéu, cachimbo e o que você estiver carregando', risco: 2, mult: 1.25, mon: ['saci', 'saci', 'curupira'], fog: '#3a2a16', dens: .038, hemi: ['#d0b07a', '#1c1610', .6], moon: ['#fff0c8', 1.1], lua: 1.3, raio: .5, sky: ['#0a0806', '#3a2a14', '#a07a3a'], water: ['#140e08', '#d0a04a'], grade: [1.06, 1.0, .86], dust: '#e0c08a', lamp: '#ffc060',
      salas: [['horta', 8, 7, 0], ['vila', 9, 7, 0], ['milharal', 9, 9, 0], ['moinho', 7, 7, 0], ['acampamento', 7, 6, 0], ['horta', 7, 6, 0]], comuns: ['horta', 'poco', 'horta', 'milharal', 'poco'] },
    regra: 'Sítio do Saci: ande em dupla. Quem anda sozinho perde o que carrega. Acertou ele, ele larga.',
    decora(L, r) { TEMA.centro(L, r, ['horta', 'milharal', 'acampamento'], (b, g, LL) => TEMA.folhas(b, g, LL, r), 2.2, .8); TEMA.espalha(L, r, [{ p: TEMA.bambu, n: 2, raio: .55 }, { p: TEMA.garrafa, n: 1, raio: .35 }, { p: 'scarecrow', n: 1, raio: .3 }, { p: 'hay', n: 1, raio: .5 }], 38); }
  }
});
for (const k in TEMAS) { TEMAS[k].bio.chave = TEMAS[k].bio.base; BIOMES[k] = TEMAS[k].bio; if (!LUGARES.includes(k)) LUGARES.push(k); }

/* ---------- ligações ---------- */
// enfeites entram antes de tudo virar malha (podaLuz roda uma vez, no fim da montagem)
{ const p0 = Level.prototype.podaLuz; Level.prototype.podaLuz = function (...a) { if (this.tema) TEMA.decora(this); return p0.apply(this, a); }; }
// luz mais fraca nos temas escuros
{ const b0 = Level.prototype.build; Level.prototype.build = function (...a) { const v = b0.apply(this, a); const T = this.tema && TEMAS[this.tema]; for (const o of this.obst || []) { const f = s => Math.hypot(s.x - o.X, s.z - o.Z) > o.d; this.spots = this.spots.filter(f); if (this.osp) this.osp = this.osp.filter(f); } if (T && T.luz) for (const l of this.lamps) l.k *= T.luz; return v; }; }
// a música e o ambiente são os do lugar de base
{ const p0 = SND.play; SND.play = function (k, ...a) { const B = BIOMES[k]; return p0.call(this, B && B.base ? B.base : k, ...a); }; }
// barulho: na floresta da lua cheia os passos chegam mais longe
{ const n0 = G.noise; G.noise = function (x, z, r) { const T = this.L && this.L.tema && TEMAS[this.L.tema]; return n0.call(this, x, z, T && T.barulho ? r * T.barulho : r); }; }
// Caronte explica a regra do lugar ao chegar
{ const s0 = G.startNight; G.startNight = function (bio, ...a) { const v = s0.call(this, bio, ...a); const T = TEMAS[bio]; if (T && T.regra) this.q.push({ t: 7.5, f: () => this.say(T.regra, 6, 'Caronte') }); return v; }; }
// no circo do Zombeteiro os sustos vêm mais seguido
{ const o = typeof SUSTO !== 'undefined' && SUSTO; if (o && o.espera) { const e0 = o.espera; o.espera = function (...a) { const T = G.L && G.L.tema && TEMAS[G.L.tema]; return e0.apply(this, a) / (T && T.sustos || 1); }; } }
