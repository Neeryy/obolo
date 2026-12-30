'use strict';
/* ===== SALAS NOVAS: duas por lugar =====
   Academia: Sala de Música e Banheiro. Castelo: Lavanderia e Teatro de Marionetes. Vale: Circo Abandonado e Ferraria.
   Ilha: Farol e Mercado de Peixe. Os móveis vêm de modelos/salas.json (feitos em /home/claude/pecas/salas1..3.py).
   A cada noite o sorteio escolhe quais salas especiais aparecem (js/level.js, gen), então o mapa não repete sempre as mesmas. */
Object.assign(SALAS, { musica: 'Sala de Música', banheiro: 'Banheiro Assombrado', lavanderia: 'Lavanderia', teatro: 'Teatro de Marionetes', circo: 'Circo Abandonado', ferraria: 'Ferraria', farol: 'Farol', mercado: 'Mercado de Peixe' });
// [nome, largura, fundura, altura do teto]: entram no mesmo sorteio das salas especiais de cada lugar
const SALAS_NOVAS = { academia: [['musica', 5, 4, 6.4], ['banheiro', 4, 4, 5]], castelo: [['lavanderia', 5, 4, 5.4], ['teatro', 6, 5, 7]], vale: [['circo', 7, 7, 0], ['ferraria', 5, 5, 0]], ilha: [['farol', 6, 6, 0], ['mercado', 6, 5, 0]] };
BAND_TAGS.academia.push('musica', 'banheiro'); BAND_TAGS.castelo.push('lavanderia', 'banheiro'); BAND_TAGS.vale.push('banheiro', 'musica'); BAND_TAGS.ilha.push('musica');
Object.assign(OBJROOM, { musica: ['livros', 'castical', 'banco'], banheiro: ['balde', 'garrafa', 'balde'], lavanderia: ['balde', 'cesto', 'cesto'], teatro: ['castical', 'banco', 'cadeira'], circo: ['balde', 'caixote', 'lampiao'], ferraria: ['lenha', 'balde', 'caixote'], farol: ['caixote', 'barril', 'garrafa'], mercado: ['cesto', 'balde', 'jarro'] });

// móvel aumentado: os cômodos têm de 13 a 24 metros, e no tamanho de verdade ele sumiria no meio
const ESCALA = (s, f) => function (b, g, L, ...a) { const q = { get r() { return L.r; }, box: (b, x, z, w, d) => L.box(b, x, z, w * s, d * s), circ: (b, x, z, r) => L.circ(b, x, z, r * s), flame: (b, x, y, z, k, c) => L.flame(b, x, y, z, k * s, c), halo: (b, x, y, z, k, c) => L.halo(b, x, y, z, k * s, c), lamp: (...o) => L.lamp(...o), spot: (...o) => L.spot(...o) }; for (const o of [b, g]) o.push(0, 0, 0, 0, 0, 0, s); f(b, g, q, ...a); b.pop(); g.pop(); };
Object.assign(PROP, {
  piano: ESCALA(1.35, (b, g, L) => { b.peca('n_piano'); L.box(b, 0, .45, 1.6, 1.25); L.box(b, -.25, -.55, 1.05, 1.1); L.flame(b, .5, 1.27, .62, .22); L.lamp(b, .4, 1.7, .6, null, 8); L.spot(b, -.3, 1.06, .55); b.peca('n_banqueta', .05, 0, 1.72); L.circ(b, .05, 1.72, .24); }),
  harpa: ESCALA(1.25, (b, g, L) => { b.peca('n_harpa'); L.box(b, 0, 0, .42, .75); L.spot(b, .7, 0, .1); }),
  partitura: ESCALA(1.1, (b, g, L) => { b.peca('n_partitura'); L.circ(b, 0, 0, .2); }),
  gramofone: ESCALA(1.3, (b, g, L) => { b.peca('n_gramofone', 0, 0, .42, 0, .15); L.box(b, 0, .42, .66, .58); L.spot(b, .75, 0, .5); }),
  pia: ESCALA(1.12, (b, g, L) => { b.peca('n_pia'); L.box(b, 0, .26, .74, .54); L.spot(b, .72, 0, .5); }),
  privada: ESCALA(1.12, (b, g, L) => { b.peca('n_privada'); L.box(b, 0, .3, .46, .66); L.halo(b, 0, .4, .45, .9, '#5aff7a'); }),
  cabine: ESCALA(1.13, (b, g, L) => { b.peca('n_cabine'); for (const s of [-1, 1]) L.box(b, s * .68, .76, .1, 1.6); L.box(b, 0, .36, .46, .7); L.box(b, -.28, 1.86, .7, .1); L.spot(b, .32, 0, 1.15); }),
  banheira: ESCALA(1.25, (b, g, L) => { b.peca('n_banheira', 0, 0, .62); L.box(b, 0, .62, 1.9, .95); L.spot(b, 1.25, 0, .6); }),
  tina: ESCALA(1.25, (b, g, L) => { b.peca('n_tina', 0, 0, 0, 0, L.r() * TAU); L.circ(b, 0, 0, .74); L.spot(b, 1.05, 0, .3); }),
  varal: ESCALA(1.2, (b, g, L) => { b.peca('n_varal'); for (const s of [-1, 1]) L.circ(b, s * 2.3, 0, .16); }),
  cesto: ESCALA(1.35, (b, g, L) => { b.peca('n_cesto', 0, 0, 0, 0, L.r.range(-.5, .5)); L.circ(b, 0, 0, .42); L.spot(b, .8, 0, .2); }),
  palco: ESCALA(1.5, (b, g, L) => { b.peca('n_palco'); L.box(b, 0, .76, 3.7, 1.5); for (let i = 0; i < 7; i++) L.flame(b, -1.32 + i * .44, .86, 1.36, .13); L.lamp(b, 0, 2, 2.1, '#ffb070', 26); L.spot(b, 1.2, .76, 1.1); }),
  pipoca: ESCALA(1.25, (b, g, L) => { b.peca('n_pipoca', 0, 0, 0, 0, 0, 0, 1, { g, k: .5 }); L.box(b, 0, 0, 1.16, .8); L.lamp(b, 0, 1.5, .5, '#ffb04a', 9); L.halo(b, 0, 1.45, 0, 1.6, '#ffb04a'); L.spot(b, 1, 0, .3); }),
  forja: ESCALA(1.25, (b, g, L) => { b.peca('n_forja', 0, 0, 0, 0, 0, 0, 1, { g, k: .75 }); L.flame(b, -.15, 1.12, .6, .45); L.flame(b, .2, 1.08, .68, .34); L.lamp(b, 0, 1.45, 1.2, '#ff7a2a', 17); L.halo(b, 0, 1.1, .8, 2.6, '#ff7a2a'); L.box(b, .1, .56, 2.2, 1.12); L.spot(b, 1.5, 0, 1.25); }),
  bigorna: ESCALA(1.35, (b, g, L) => { b.peca('n_bigorna'); L.circ(b, 0, 0, .4); L.spot(b, .85, 0, .1); }),
  armas: ESCALA(1.2, (b, g, L, pe) => { if (pe) for (const x of [-1.05, 1.05]) b.box(.11, 2.3, .11, '#4a3224', x, 1.13, -.03); b.peca('n_armas'); L.box(b, 0, .16, 2.3, .34); L.spot(b, .1, 0, .8); }),
  rede: ESCALA(1.15, (b, g, L) => { b.peca('n_rede'); }),
  peixes: ESCALA(1.2, (b, g, L) => { b.peca('n_peixes'); for (const s of [-1, 1]) L.box(b, s * 1.24, 0, .16, .62); L.box(b, 0, 0, 2.3, .14); L.spot(b, .3, 0, .85); }),
  polvo: ESCALA(1.35, (b, g, L) => { b.peca('n_polvo', 0, 0, 0, 0, L.r.range(-.6, .6)); L.circ(b, 0, 0, .46); L.spot(b, -1, 0, .4); }),
  caixaPeixe: ESCALA(1.2, (b, g, L) => { b.peca('n_caixa_peixe', -.35, 0, .5, 0, L.r.range(-.12, .12)); b.peca('n_caixa_peixe', .75, 0, .52, 0, L.r.range(-.2, .2)); if (L.r() < .7) b.peca('n_caixa_peixe', .15, .39, .5, 0, L.r.range(-.3, .3)); L.box(b, .2, .5, 2, .66); L.spot(b, -.2, 0, 1.15); }),
  farol: ESCALA(1.25, (b, g, L) => { b.peca('n_farol', 0, 0, 0, 0, 0, 0, 1, { g, k: .8 }); L.circ(b, 0, 0, 2.02); L.lamp(b, 0, 3.2, 2.5, '#ffc070', 15); L.halo(b, 0, 8.1, 0, 6, '#ffe2a0'); L.spot(b, 1.6, 0, 2.1); }),
  carrossel: ESCALA(1.25, (b, g, L) => { b.peca('n_carrossel'); L.circ(b, 0, 0, 2.5); L.lamp(b, 0, 2.7, 2.7, '#ffb060', 16); L.lamp(b, 0, 2.7, -2.7, '#ffb060', 16); L.spot(b, 1.9, 0, 2.1); L.spot(b, -2, 0, -2); }),
  picadeiro: ESCALA(1.25, (b, g, L) => { for (let i = 0; i < 8; i++) { if (i % 4 === 0) continue; const a = i * Math.PI / 4; b.peca('n_picadeiro', 0, 0, 0, 0, a); for (let k = -2; k <= 2; k++) { const q = a + k * Math.PI / 20; L.circ(b, Math.sin(q) * 3.21, Math.cos(q) * 3.21, .22); } } })
});

/* ----- o que cada sala tem; f: as mesmas ferramentas que as outras salas usam (js/level.js, decorate) ----- */
const NOVAS = {
  // casas em volta de um móvel grande no meio: monstro dá a volta
  tapa(L, X, Z, r) { const C = []; for (let z = L.gz(Z - r) - 1; z <= L.gz(Z + r) + 1; z++) for (let x = L.gx(X - r) - 1; x <= L.gx(X + r) + 1; x++) { const i = L.i(x, z); if (L.c(x, z) !== FLOOR || L.nav[i] || Math.hypot(Math.max(0, Math.abs(L.wx(x) - X) - .5), Math.max(0, Math.abs(L.wz(z) - Z) - .5)) > r) continue; C.push([i, x, z]); } for (const [i, x, z] of C) { L.nav[i] = 1; L.used.add(x + ',' + z); } if (!L.reach(true)) for (const [i] of C) L.nav[i] = 0; },
  // enche uma parede inteira: por casa da parede cabem `por` peças lado a lado
  fila(L, R, k, n, fn, por = 1) { let q = 0; for (const s of L.wallSpots(R).filter(s => s.k === k).sort((a, b) => a.x + a.z - b.x - b.z)) { if (q >= n) break; if (L.used.has(s.x + ',' + s.z) || !L.block(s.x, s.z)) continue; L.used.add(s.x + ',' + s.z); L.used.add(s.x + ',' + s.z + 'w' + s.k); for (let i = 0; i < por; i++) { const u = ((i + .5) / por - .5) * CELL; L.place(fn, s.X + Math.cos(s.ry) * u, s.Z - Math.sin(s.ry) * u, s.ry); } q++; } return q; },
  lados(L, R) { const n = [0, 1, 2, 3].map(k => L.wallSpots(R).filter(s => s.k === k && !L.used.has(s.x + ',' + s.z)).length); return [0, 1, 2, 3].sort((a, b) => n[b] - n[a] || a - b); }, // paredes, da mais livre para a mais ocupada
  musica: { piso: 'planks', som: 'madeira', f(L, R, { X, Z, wallP, inner, chandelier }) {
    const lo = R.w >= R.d, ry = L.r.pick(lo ? [Math.PI / 2, -Math.PI / 2] : [0, Math.PI]); L.place(PROP.rug, X, Z, lo ? 0 : Math.PI / 2, 6.4, 4.8, '#4a2a5a'); L.place(PROP.piano, X, Z, ry); NOVAS.tapa(L, X, Z, 1.6); chandelier(X, Math.min(R.h - .9, 5), Z, '#ffb070', 1.2);
    inner(R, (x, z) => L.place(PROP.harpa, x, z, Math.atan2(X - x, Z - z)), 1, 0); inner(R, (x, z) => { const a = Math.atan2(X - x, Z - z) + Math.PI, c = Math.cos(a), s = Math.sin(a); for (const [u, v, q] of [[-.75, .1, -.12], [.75, .1, .12]]) { const px = x + c * u + s * v, pz = z - s * u + c * v; L.place(PROP.partitura, px, pz, a + Math.PI + q); L.place((b, g, L) => { b.peca('n_banqueta', 0, 0, 0, 0, 0, 0, 1.1); L.circ(b, 0, 0, .24); }, px + s * .95, pz + c * .95, 0); } }, 2, 0); wallP(R, 1, PROP.gramofone); wallP(R, 3, PROP.shelf); wallP(R, 1, PROP.statue); wallP(R, 2, PROP.window, 1, Math.min(4.2, R.h - 1.6)); wallP(R, 2, PROP.candelabra);
  } },
  banheiro: { piso: 'checker', som: 'pedra', parede: 1, f(L, R, { wallP, inner, X, Z }) {
    const K = NOVAS.lados(L, R), k = K[0]; NOVAS.fila(L, R, k, 3, PROP.cabine, 2); NOVAS.fila(L, R, K.find(q => q === (k + 2) % 4 && L.wallSpots(R).some(s => s.k === q)) ?? K[1], 2, PROP.pia, 3); inner(R, (x, z) => L.place((b, g, L) => { for (const q of [b, g]) q.push(0, 0, -.75); PROP.banheira(b, g, L); b.pop(); g.pop(); }, x, z, L.r() * TAU), 1, 1); wallP(R, 2, PROP.privada); wallP(R, 1, PROP.banheira); wallP(R, 1, PROP.barrels); wallP(R, 2, PROP.web, 1, Math.min(4.4, R.h - .6));
    L.lamp(L.bld(X, Z)[0], X, Math.min(3.6, R.h - .8), Z, '#7affb0', 9);
  } },
  lavanderia: { piso: 'darkflag', som: 'pedra', parede: 1, f(L, R, { wallP, inner, P, X, Z }) {
    const lo = R.w >= R.d, M = lo ? R.w : R.d, N = lo ? R.d : R.w, y0 = L.floor(L.wx(R.cx), L.wz(R.cz)); for (let j = 1; j < N - 1; j++) for (const o of M > 4 ? [-1, 1] : [0]) { const u = o * M * CELL * .24, v = (j - (N - 1) / 2) * CELL + L.r.range(-.5, .5), x = X + (lo ? u : v), z = Z + (lo ? v : u); if (L.r() < .12 || Math.abs(L.floor(x, z) - y0) > .05) continue; L.place(PROP.varal, x, z, (lo ? 0 : Math.PI / 2) + (L.r() < .5 ? Math.PI : 0) + L.r.range(-.06, .06)); }
    wallP(R, 1, PROP.fireplace); wallP(R, 4, (b, g, L) => { for (const q of [b, g]) q.push(0, 0, 1.05); PROP.tina(b, g, L); b.pop(); g.pop(); }); wallP(R, 2, (b, g, L) => { for (const [x, z] of [[-.75, .7], [.7, .8]]) { for (const q of [b, g]) q.push(x, 0, z); PROP.cesto(b, g, L); b.pop(); g.pop(); } }); inner(R, P(PROP.cesto), 2, 0); wallP(R, 1, PROP.barrels); wallP(R, 1, PROP.kitchen); wallP(R, 2, PROP.web, 1, 4);
  } },
  teatro: { piso: 'planks', som: 'madeira', f(L, R, { wallP, X, Z }) {
    let S = null; const livre = (x, z) => L.rid[L.i(x, z)] === R.id && L.c(x, z) === FLOOR && !L.used.has(x + ',' + z) && L.rdir[L.i(x, z)] < 0, fundo = s => s.k % 2 ? R.w : R.d, A = L.wallSpots(R).sort((a, b) => fundo(b) - fundo(a) || Math.hypot(a.X - X, a.Z - Z) - Math.hypot(b.X - X, b.Z - Z)), porta = (x, z) => [0, 1, 2, 3].some(k => L.door(x, z, k));
    for (const s of A) { const [a, c] = DIRS[(s.k + 1) % 4], V = [-1, 0, 1].map(j => [s.x + a * j, s.z + c * j]); if (V.some(([x, z]) => !livre(x, z) || porta(x, z) || !L.hasWall(x, z, s.k))) continue; const ok = []; for (const v of V) if (L.block(...v)) ok.push(v); if (ok.length < 3) { for (const [x, z] of ok) L.nav[L.i(x, z)] = 0; continue; } for (const [x, z] of V) { L.used.add(x + ',' + z); L.used.add(x + ',' + z + 'w' + s.k); } S = s; break; }
    if (S) { const [a, c] = DIRS[S.k]; L.place(PROP.palco, S.X, S.Z, S.ry); L.marionetes(S); for (let i = 2; i < fundo(S); i++) for (const j of [-1, 1]) { const x = S.x - a * i + (a ? 0 : j), z = S.z - c * i + (a ? j : 0); if (!livre(x, z) || porta(x, z) || !L.block(x, z)) continue; L.used.add(x + ',' + z); for (const q of [-.8, .8]) L.place(PROP.pew, L.wx(x) - a * q * 1 - (a ? 0 : j * .35), L.wz(z) - c * q - (a ? j * .35 : 0), S.ry + Math.PI); } const q = fundo(S) * CELL; L.place(PROP.rug, S.X - a * (q / 2 + 1.6), S.Z - c * (q / 2 + 1.6), S.ry, 1.7, q - 4.6, '#6a1626'); }
    wallP(R, 4, PROP.banner, 1); wallP(R, 3, PROP.candelabra); wallP(R, 1, PROP.crates); wallP(R, 1, PROP.statue);
  } },
  circo: { piso: 'dirt', som: 'terra', f(L, R, { X, Z, wallP, inner, P, r }) {
    L.place(PROP.carrossel, X, Z, 0); L.place(PROP.picadeiro, X, Z, r.pick([0, Math.PI / 2])); NOVAS.tapa(L, X, Z, 3.1); L.gira(X, Z); L.bandeiras(R, X, Z); inner(R, (x, z) => L.place(PROP.pipoca, x, z, Math.atan2(X - x, Z - z) + .3), 1, 0); inner(R, P(PROP.pumpkins), 2, 0); inner(R, P(PROP.cart), 1, 0); inner(R, P(PROP.lamppost), 2, 0); wallP(R, 2, (b, g, L) => { for (const q of [b, g]) q.push(0, 0, 1.7); PROP.tent(b, g, L); b.pop(); g.pop(); }); wallP(R, 2, PROP.hay); wallP(R, 1, PROP.crates); wallP(R, 1, PROP.barrels);
  } },
  ferraria: { piso: 'dirt', som: 'terra', f(L, R, { X, Z, wallP, inner, P }) {
    wallP(R, 1, PROP.forja); inner(R, (x, z) => L.place(PROP.bigorna, x, z, L.r() * TAU), 2); wallP(R, 2, PROP.armas, 0, 1); wallP(R, 1, PROP.barrels); wallP(R, 1, PROP.crates); wallP(R, 1, PROP.hay); inner(R, P(PROP.cart)); inner(R, P(PROP.lamppost), 1, 0); wallP(R, 1, PROP.fence);
  } },
  farol: { piso: 'sand', som: 'areia', f(L, R, { X, Z, wallP, inner, P }) {
    const s = [...L.doors].length, ry = L.r.pick([0, Math.PI / 2, Math.PI, -Math.PI / 2]); L.place(PROP.farol, X, Z, ry); NOVAS.tapa(L, X, Z, 2.6); L.facho(X, L.floor(X, Z) + 8.1 * 1.25, Z); wallP(R, 2, PROP.crates); wallP(R, 1, PROP.barrels); wallP(R, 3, PROP.rede, 1); wallP(R, 1, PROP.amphoras); inner(R, P(PROP.brazier), 2, 0); inner(R, P(PROP.polvo), 1, 0); wallP(R, 1, PROP.caixaPeixe);
  } },
  mercado: { piso: 'planks', som: 'madeira', f(L, R, { X, Z, wallP, inner, P, r }) {
    const lo = R.w >= R.d, C = [['#8a3a2e', '#d8c8a0'], ['#2f6a6a', '#d8c8a0'], ['#6a5a2a', '#c9b98a']]; for (const o of [-1, 1]) { const x = X + (lo ? o * R.w * CELL * .24 : 0), z = Z + (lo ? 0 : o * R.d * CELL * .24), c = C[(o + 1) / 2 | 0]; L.place(PROP.stall, x, z, lo ? (o > 0 ? 0 : Math.PI) : Math.PI / 2 * o, c[0], c[1]); L.peixaria(x, z, lo ? (o > 0 ? 0 : Math.PI) : Math.PI / 2 * o); NOVAS.tapa(L, x, z, 1.4); }
    inner(R, (x, z) => L.place(PROP.peixes, x, z, lo ? 0 : Math.PI / 2), 2, 0); inner(R, P(PROP.polvo), 2, 0); wallP(R, 3, PROP.caixaPeixe); wallP(R, 3, PROP.rede, 1); wallP(R, 1, PROP.barrels); inner(R, P(PROP.brazier), 2, 0); wallP(R, 1, PROP.crates);
  } }
};
const SEM_LUZ = o => { o.traverse(m => { if (m.isMesh) m.castShadow = false; }); return o; };
Object.assign(Level.prototype, {
  // marionetes penduradas no palco: balançam devagar e viram o rosto para quem chega perto
  marionetes(S) {
    const y = this.floor(S.X - DIRS[S.k][0] * .5, S.Z - DIRS[S.k][1] * .5), G3 = new THREE.Group(); G3.position.set(S.X, y, S.Z); G3.rotation.y = S.ry; G3.scale.setScalar(1.5); this.root.add(G3); const A = [[-.85, .72], [.05, .55], [.88, .8]].map(([x, z], i) => { const m = make(b => b.peca('n_marionete', 0, 0, 0, 0, 0, 0, i === 1 ? 1.06 : 1, { jit: 0 })); m.position.set(x, 2.5 + (i === 1 ? .06 : 0), z); G3.add(m); return { m, x, z, o: i * 2.1 }; }), v = new V3();
    this.anim.push((t, dt) => { const p = G.p; let d = 99, X = 0, Z = 0; if (p) { v.set(p.pos.x, 0, p.pos.z); G3.worldToLocal(v); d = Math.hypot(v.x, v.z); X = v.x; Z = v.z; } for (const q of A) { const a = d < 9 ? clamp(Math.atan2(X - q.x, Z - q.z), -1.3, 1.3) : Math.sin(t * .23 + q.o) * .5; q.m.rotation.y = damp(q.m.rotation.y, a, 1.6, dt || 0); q.m.rotation.z = Math.sin(t * 1.1 + q.o) * .035; q.m.rotation.x = Math.sin(t * .9 + q.o * 2) * .03; } });
  },
  // o carrossel ainda gira sozinho, bem devagar, com os cavalos subindo e descendo
  gira(X, Z) {
    const y = this.floor(X, Z), G3 = new THREE.Group(); G3.position.set(X, y, Z); this.root.add(G3); G3.scale.setScalar(1.25); const top = make((b, g) => b.peca('n_carrossel_topo', 0, 0, 0, 0, 0, 0, 1, { g, k: .8 })); G3.add(top); const H = [0, 1].map(k => { const m = make(b => { for (let i = 0; i < 4; i++) { const a = (i * 2 + k) * TAU / 8, q = k ? 1.35 : 1.85; b.peca(k ? 'n_cavalo_b' : 'n_cavalo', Math.sin(a) * q, .27, Math.cos(a) * q, 0, a + Math.PI / 2, 0, k ? .92 : 1); } }); G3.add(m); return m; });
    this.anim.push(t => { G3.rotation.y = t * .22; H[0].position.y = Math.sin(t * .9) * .12; H[1].position.y = Math.sin(t * .9 + Math.PI) * .12; });
  },
  bandeiras(R, X, Z) { // fios de bandeirinhas do mastro do carrossel até a beirada
    const [b] = this.bld(X, Z), y0 = this.floor(X, Z), r = this.r; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .3, q = Math.min(R.w, R.d) * CELL / 2 - .9, x1 = X + Math.sin(a) * q, z1 = Z + Math.cos(a) * q, P = []; for (let k = 0; k <= 8; k++) { const u = k / 8; P.push([lerp(X, x1, u), y0 + lerp(5.35, 3.1, u) - Math.sin(u * Math.PI) * .55, lerp(Z, z1, u)]); } b.tube(P, .012, .012, '#8a7a5a', 5); b.em('velha', () => b.cyl(.05, .07, 3.2, '#4a3426', x1, y0 + 1.6, z1, 0, 0, 0, 8)); this.addCol({ x: x1, z: z1, r: .12 });
      for (let k = 0; k < 16; k++) { const u = (k + .5) / 16, x = lerp(X, x1, u), z = lerp(Z, z1, u), y = y0 + lerp(5.35, 3.1, u) - Math.sin(u * Math.PI) * .55, dx = Math.sin(a) * .13, dz = Math.cos(a) * .13; b.t = 'pano'; b.tri(new V3(x - dx, y, z - dz), new V3(x + dx, y - .02, z + dz), new V3(x + r.range(-.04, .04), y - .32, z + r.range(-.04, .04)), ['#8e2230', '#c9a83a', '#2f6a6a', '#d8c8a0'][k % 4]); b.t = null; } } },
  // a luz do farol gira e varre a ilha
  facho(X, Y, Z) {
    if (!NOVAS.mf) {
      const N = 28, L = 36, P = [], Q = [], I = []; for (let i = 0; i <= N; i++) { const a = i / N * TAU, c = Math.cos(a), s = Math.sin(a); for (let k = 0; k <= 4; k++) { const u = k / 4, q = .2 + 2.9 * u; P.push(c * q, s * q, .5 + u * L); Q.push(c, s, -.08); } } for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k, c = a + 5; I.push(a, c, c + 1, a, c + 1, a + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I);
      NOVAS.mf = { g, m: new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 n,v;varying float l;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-q.xyz;l=position.z;gl_Position=projectionMatrix*q;}', fragmentShader: `varying vec3 n,v;varying float l;void main(){float b=abs(dot(normalize(n),normalize(v))),u=clamp(l/${L.toFixed(1)},0.,1.);float k=pow(b,2.4)*(1.-u)*(1.-u)*.34*smoothstep(1.2,7.,length(v));gl_FragColor=vec4(vec3(1.,.86,.58)*k,1.);}` }) };
    }
    const G3 = new THREE.Group(); G3.position.set(X, Y, Z); for (const s of [0, 1]) { const m = new THREE.Mesh(NOVAS.mf.g, NOVAS.mf.m); m.rotation.order = 'YXZ'; m.rotation.set(.05, s * Math.PI, 0); m.renderOrder = 4; m.frustumCulled = false; G3.add(m); } this.root.add(G3); this.anim.push(t => { G3.rotation.y = t * .55; });
  },
  peixaria(X, Z, ry) { const y = this.floor(X, Z); const [b] = this.bld(X, Z); b.push(X, y, Z, ry); for (const [x, a] of [[-1.7, .1], [-.55, -.15], [.6, .05], [1.75, -.1]]) b.peca('n_caixa_peixe', x, .97, .62, 0, a, 0, .82); b.pop(); }
});
