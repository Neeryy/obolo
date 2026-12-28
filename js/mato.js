'use strict';
/* ===== Mato do Vale: as árvores em volta das clareiras deixam de ser parede e viram um lugar para andar =====
   O mapa é sorteado como sempre (js/level.js), com o mato fechado. Só no fim, com tudo no lugar, as casas de
   pedra (SOLID) do térreo viram chão de mato. Por isso salas, casas, itens e portas saem iguais para o grupo todo.
   - L.mt[i] = 1: casa de mato aberto. L.noMato(X, Z) diz se um ponto do mundo está no mato.
   - Continuam fechados (moita): a volta do mapa, atrás de escadas, saídas, quadros e fliperama, e umas moitas soltas.
   - Cada casa tem um corredor livre em cruz, no meio: gente, carrinho e monstro sempre passam. Os troncos ficam nos cantos. */
const MATO = {
  LUGAR: { vale: 1 },
  VE: 14, // metros de mato que fecham a visão de todo mundo
  // ---------- que casas abrem ----------
  abre(L) {
    const r = RNG((L.seed ^ 0x3A70F) >>> 0), W0 = L.W0, H = L.H, cx = L.cx, mt = new Uint8Array(L.N), tras = new Set(), I = (x, z) => L.i(x, z);
    for (const o of L.stairs) tras.add(I(o.gx + DIRS[o.k][0], o.gz + DIRS[o.k][1]));
    for (const o of L.saidas || []) tras.add(I(o.s.x + DIRS[o.s.k][0], o.s.z + DIRS[o.s.k][1]));
    for (const o of L.inter) if (o.type === 'quadro' || o.type === 'fliper') tras.add(I(L.gx(o.X - Math.sin(o.ry) * 1.2), L.gz(o.Z - Math.cos(o.ry) * 1.2)));
    const pode = (x, z) => x > 0 && z > 0 && x < W0 - 1 && z < H - 3 && L.t[I(x, z)] === SOLID && !tras.has(I(x, z)) && !(z === H - 4 && Math.abs(x - cx) < 6);
    const C = []; for (let z = 1; z < H - 3; z++) for (let x = 1; x < W0 - 1; x++) if (pode(x, z)) C.push([x, z]);
    for (const [x, z] of C) mt[I(x, z)] = 1;
    // moitas soltas: fazem o caminho dar voltas. Nenhuma pode prender um pedaço do mapa
    const liga = () => { for (let i = 0; i < L.N; i++) if (mt[i]) L.t[i] = FLOOR; const d = L.flood(cx, H - 4, 1); for (let i = 0; i < L.N; i++) if (mt[i]) L.t[i] = SOLID; let ok = 0; for (const [x, z] of C) if (mt[I(x, z)] && d[I(x, z)] >= 0) ok++; return [ok, d]; };
    const S = r.shuffle(C.slice()), nm = Math.round(C.length * .11); let [viva] = liga(), n = 0;
    for (const [x, z] of S) { if (n >= nm) break; const A = [[x, z]]; if (r() < .5) { const [a, c] = DIRS[r.int(0, 3)]; if (pode(x + a, z + c) && mt[I(x + a, z + c)]) A.push([x + a, z + c]); } if (!mt[I(x, z)]) continue; for (const [a, c] of A) mt[I(a, c)] = 0; const [v] = liga(); if (v < viva - A.length) { for (const [a, c] of A) mt[I(a, c)] = 1; continue; } viva = v; n += A.length; }
    const [, d] = liga(); for (const [x, z] of C) if (d[I(x, z)] < 0) mt[I(x, z)] = 0; // bolsão sem entrada continua fechado
    L.tor = new Map(); this.planta(L, r, mt, d);
    for (let i = 0; i < L.N; i++) if (mt[i]) { L.t[i] = FLOOR; L.h[i] = 0; L.dist[i] = d[i]; }
    L.mt = mt;
  },
  // ---------- plantar ----------
  planta(L, r, mt, d) {
    const W0 = L.W0, H = L.H, C2 = C2_, BK = {}, Q = {}, LB = 13.6, bl = (X, Z) => { const a = Math.floor((X + 90) / LB), c = Math.floor((Z + 90) / LB), k = a + '_' + c; if (!BK[k]) { const q = BK[k] = new Builder(.09); q.ox = (a + .5) * LB - 90; q.oz = (c + .5) * LB - 90; } return BK[k]; }, chao = (x, z) => { const k = Math.floor(x / 10) + '_' + Math.floor(z / 10); return Q[k] || (Q[k] = new Superf()); };
    const fora = (x, z) => x < 0 || z < 0 || x >= W0 || z >= H - 3, aberto = (x, z) => !fora(x, z) && (L.t[L.i(x, z)] !== SOLID || mt[L.i(x, z)]), longe = [];
    for (let z = -4; z < H - 3; z++) for (let x = -4; x < W0 + 4; x++) {
      if (L.c(x, z) !== SOLID) continue; const X = L.wx(x), Z = L.wz(z), F = chao(x, z);
      F.quad('leaves', [[X - C2, 0, Z + C2], [X + C2, 0, Z + C2], [X + C2, 0, Z - C2], [X - C2, 0, Z - C2]], [0, 1, 0], [[0, 0], [1.7, 0], [1.7, 1.7], [0, 1.7]], [.5, .5, .5, .5]);
      if (z === H - 4) F.quad('leaves', [[X - C2, -1.4, Z + C2], [X + C2, -1.4, Z + C2], [X + C2, 0, Z + C2], [X - C2, 0, Z + C2]], [0, 0, 1], [[0, 0], [1.7, 0], [1.7, .7], [0, .7]], [.4, .4, .5, .5]);
      let per = 9; for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) if (aberto(x + a, z + c)) per = Math.min(per, Math.max(Math.abs(a), Math.abs(c)));
      if (per > 3) continue; const b = bl(X, Z); b.push(X - b.ox, 0, Z - b.oz);
      if (!fora(x, z) && mt[L.i(x, z)]) this.casa(L, b, r, X, Z, x, z, d[L.i(x, z)]);
      else if (per === 1) this.moita(L, b, r, X, Z, x, z);
      else if (r() < (per === 2 ? .8 : .45)) this.arvore(b, r, r.range(-.8, .8), r.range(-.8, .8), 1.1, { longe: 1 });
      b.pop();
    }
    for (const k in Q) L.root.add(Q[k].mesh());
    for (const k in BK) { const b = BK[k]; if (!b.p.length) continue; const m = LOD.poe(new THREE.Mesh(b.build(), MAT.lit), 8); m.position.set(b.ox, 0, b.oz); m.castShadow = m.receiveShadow = true; L.root.add(m); } // cada pedaço no seu lugar: o jogo pinta do mais perto para o mais longe
  },
  tora(L, X, Z, R) { L.addCol({ x: X, z: Z, r: R }); const k = L.i(L.gx(X), L.gz(Z)); if (!L.tor.has(k)) L.tor.set(k, []); L.tor.get(k).push({ x: X, z: Z, r: R }); },
  // uma casa de mato: troncos nos cantos, corredor em cruz livre
  casa(L, b, r, X, Z, x, z, dist) {
    const K = r.shuffle([[-1, -1], [1, -1], [1, 1], [-1, 1]]), q = r(), n = q < .1 ? 0 : q < .72 ? 1 : 2, p = (a, m0 = 1.02, m1 = 1.34) => a * r.range(m0, m1);
    for (let i = 0; i < n; i++) { const [a, c] = K[i], px = p(a), pz = p(c), R = this.arvore(b, r, px, pz, i ? .62 : r() < .12 ? 1.3 : 1, { seca: r() < .24 }); this.tora(L, X + px, Z + pz, R); }
    // mato baixo: dá para passar por dentro
    for (let i = n; i < 4; i++) { const [a, c] = K[i], s = r(); if (s < .3) this.arbusto(b, r, a * 1.05, c * 1.05, r.range(.75, 1.05)); else if (s < .62) this.folhagem(b, r, a * .95, c * .95); else if (s < .7) { const px = p(a, .95, 1.2), pz = p(c, .95, 1.2); this.toco(b, r, px, pz); this.tora(L, X + px, Z + pz, .3); } }
    // relíquia largada no pé de uma árvore (entra no mesmo sorteio das outras)
    if (n && dist > 9 && r() < .034) { const [a, c] = K[0]; L.spots.push({ x: X + a * .45, y: 0, z: Z + c * .45, mato: 1 }); }
  },
  // moita fechada: folha e cipó até a altura do rosto, dá para ver que não passa
  moita(L, b, r) {
    this.arvore(b, r, r.range(-.9, .9), r.range(-.9, .9), 1.05, { seca: r() < .3 }); const g = r() * TAU;
    for (let i = 0; i < 6; i++) { const a = g + i * TAU / 6; this.sarca(b, r, r.range(1.12, 1.42), r.pick(['#565230', '#6b4a28', '#474a28', '#5c3c24', '#74441f']), Math.sin(a), -.12, Math.cos(a), r.range(.95, 1.2)); }
    this.soPerto(b, () => b.em('casca', () => { b.eco = true; for (let i = 0; i < 6; i++) { const a = g + i * TAU / 6 + r.range(-.4, .4), l = r.range(1.35, 1.85), h = r.range(1.5, 2.2), s = Math.sin(a), c = Math.cos(a), w = r.range(-.35, .35), P = (u, y) => [s * l * u + c * w * u * u, y, c * l * u - s * w * u * u]; b.tube([P(.1, .2), P(.3, h * .72), P(.55, h), P(.82, h * .86), P(1, h * .45)], .026, .009, '#241a16', 3); } b.eco = false; }));
  },
  // só entra na malha de perto: de longe e na sombra não aparece
  soPerto(b, f) { const a = b.F.n, c = b.F0.n, d = b.S0.n; f(); b.F.n = a; b.F0.n = c; b.S0.n = d; },
  /* mudas: plantas feitas aqui mesmo, por conta, uma vez só; depois é só carimbar (Builder.cola).
     tufo = miolo escuro e irregular com folhas de ponta por cima; samambaia = folhas em arco saindo do chão */
  muda(k) { const M = this.mudas || (this.mudas = {}); return M[k] || (M[k] = k[0] === 't' ? this.fazTufo(+k[1]) : k[0] === 'r' ? this.fazSarca(+k[1]) : this.fazSamambaia(+k[1])); },
  vira(b) { const n = b.nv, N = new Int8Array(n * 3); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) N[i * 3 + j] = b.N.a[i * 4 + j]; return { n, P: b.P.a.slice(0, n * 3), N, U: b.U.a.slice(0, n * 2), C: b.C.a.slice(0, n * 4), I: b.I.a.slice(0, b.I.n), F: b.F.a.slice(0, b.F.n) }; },
  fazTufo(q) {
    const r = RNG(900 + q * 31), b = new Builder(.07), f1 = [0, 1, 2, 3, 4].map(() => [r() * TAU, r() * TAU, r.range(1.6, 3.4)]), on = (x, y, z) => { let v = 0; f1.forEach(([a, c, k], i) => { v += Math.sin((x * Math.sin(a) + y * Math.cos(c) + z * Math.cos(a)) * k + a * 3) / (i + 2); }); return .8 + v * .25; }; b.t = 'folhas';
    const E = esfera(4); b.ini2('#7d7d7d', new THREE.Matrix4(), 1, E.P.length / 3); for (let i = 0; i < E.P.length; i += 3) { const x = E.P[i], y = E.P[i + 1], z = E.P[i + 2], k = on(x, y, z); b.v(x * k, y * k, z * k, x, y, z, x * 1.6 + 2, (y + z) * 1.6 + 3); } b.lista(b.I, E.F); b.lista(b.F, E.F);
    // folhas em escama: caem para fora e para baixo, umas por cima das outras
    const NF = 190; for (let i = 0; i < NF; i++) { const y = 1 - 1.9 * (i + .5) / NF, w = Math.sqrt(1 - y * y), a = i * 2.39996 + r.range(-.25, .25), n = new V3(Math.sin(a) * w, y, Math.cos(a) * w), lg = i % 5 === 0, g = r.range(.55, 1.1), d = new V3(Math.sin(a), -.55 - w * .5, Math.cos(a)).add(new V3(r.range(-.8, .8), r.range(-.5, .6), r.range(-.8, .8))); d.addScaledVector(n, r.range(.05, .4) - d.dot(n)).normalize(); b.ini2(new THREE.Color(g, g, g), new THREE.Matrix4(), 1, 4); this.folha(b, n.clone().multiplyScalar(on(n.x, n.y, n.z) * r.range(.96, 1.06)), d, n, r.range(.26, .4), r.range(.06, .095), lg ? 3 : 1, lg ? 1.6 : 0); }
    return this.vira(b);
  },
  // folha de duas abas: base, ponta e os dois lados mais baixos (dobra no meio). gd: tamanho extra na malha de longe
  folha(b, p, d, n, l, w, L, gd) { const s = new V3().crossVectors(d, n).normalize(), poe = (l, w, L) => { const c = (a, e, h) => p.clone().addScaledVector(d, a * l).addScaledVector(s, e * w).addScaledVector(n, h * l), Q = [c(0, 0, 0), c(.48, -1, .02), c(1, 0, -.1), c(.48, 1, .02)], k = Q.map((v, i) => b.v(v.x, v.y, v.z, n.x + s.x * (i === 1 ? -.45 : i === 3 ? .45 : 0) + d.x * .2, n.y + .25, n.z + s.z * (i === 1 ? -.45 : i === 3 ? .45 : 0), 4 + (i === 1 ? -.2 : i === 3 ? .2 : 0), 4 + [0, .3, .62, .3][i])); b.y(k[0], k[3], k[2], L); b.y(k[0], k[2], k[1], L); }; poe(l, w, 1); if (L & 2) poe(l * gd, w * gd * 1.5, 2); },
  // sarça: varas saindo do chão com folha solta na ponta; o miolo escuro só tapa o fundo. De longe vira um monte com folhas grandes
  fazSarca(q) {
    const r = RNG(1300 + q * 23), b = new Builder(.07), E = esfera(3), bola = (k, g, L) => { const f = [0, 1, 2].map(() => [r() * TAU, r() * TAU, r.range(1.8, 3)]); b.ini2(new THREE.Color(g, g, g), new THREE.Matrix4(), 1, E.P.length / 3); for (let i = 0; i < E.P.length; i += 3) { const x = E.P[i], y = E.P[i + 1], z = E.P[i + 2]; let v = 0; f.forEach(([a, c, w]) => { v += Math.sin((x * Math.sin(a) + y * Math.cos(c) + z * Math.cos(a)) * w + a * 3); }); const e = k * (.86 + v * .09); b.v(x * e, y * e * .72 + (L === 1 ? .4 : .5), z * e, x, y, z, x * 1.6 + 2, (y + z) * 1.6 + 3); } b.lista(L === 1 ? b.I : b.F, E.F); };
    b.t = 'folhas'; bola(.6, .17, 1); bola(.92, .6, 2); const cor = () => { const g = r.range(.6, 1.2), s = r(); b.ini2(s < .22 ? new THREE.Color(g * 1.25, g * .86, g * .6) : s < .4 ? new THREE.Color(g * .8, g * 1.05, g * .85) : new THREE.Color(g, g, g), new THREE.Matrix4(), 1, 8); };
    const nv = 15, V = []; for (let i = 0; i < nv; i++) { const a = i * 2.39996 + r.range(-.3, .3), t = Math.sqrt((i + .6) / nv), l = .28 + .86 * t, h = r.range(1.25, 1.62) - t * .55, w = r.range(-.3, .3), D = new V3(Math.sin(a), 0, Math.cos(a)), S = new V3(D.z, 0, -D.x), P = u => D.clone().multiplyScalar(l * (u * .5 + u * u * .5)).addScaledVector(S, w * u * u).setY(h * Math.sin(u * lerp(1.5, 2.2, t)));
      { const g = .42, m = 2, k = []; b.ini2(new THREE.Color(g, g * .9, g * .8), new THREE.Matrix4(), 1, 9); for (let j = 0; j <= m; j++) { const c = P(j / m), R = .02 * (1 - j / m) + .006; for (let e = 0; e < 3; e++) { const y = e * TAU / 3, n = S.clone().multiplyScalar(Math.cos(y)).addScaledVector(D, Math.sin(y)); k.push(b.v(c.x + n.x * R, c.y, c.z + n.z * R, n.x, .2, n.z, 1 + e * .1, 1 + j * .3)); } } for (let j = 0; j < m; j++) for (let e = 0; e < 3; e++) { const A = k[j * 3 + e], B = k[j * 3 + (e + 1) % 3], C = k[j * 3 + 3 + (e + 1) % 3], Q = k[j * 3 + 3 + e]; b.y(A, B, C, 1); b.y(A, C, Q, 1); } }
      V.push([P, D, S]); }
    const mk = b.marca(); V.forEach(([P, , S], i) => { for (let j = 0; j < 6; j++) { const u = .28 + .74 * (j + r()) / 6, c = P(Math.min(1, u)), d = P(Math.min(1, u) + .08).sub(c).normalize().multiplyScalar(j > 4 ? 1 : .45).addScaledVector(S, (j & 1 ? 1 : -1) * r.range(.5, 1)).add(new V3(r.range(-.4, .4), r.range(-.55, .35), r.range(-.4, .4))).normalize(), n = new V3(c.x * .8, .75, c.z * .8).add(new V3(r.range(-.4, .4), 0, r.range(-.4, .4))).normalize(); cor(); this.folha(b, c, d, n, r.range(.2, .33), r.range(.055, .09), (i * 6 + j) % 5 === 0 ? 3 : 1, 2); } });
    b.avesso(mk); return this.vira(b);
  },
  sarca(b, r, s, cor, x, y, z, sy = 1) { b.cola(this.muda('r' + r.int(0, 2)), new THREE.Matrix4().multiplyMatrices(b.m, mtx(x, y, z, 0, r() * TAU, 0, s, s * sy, s)), { tinta: cor }); },
  fazSamambaia(q) {
    const r = RNG(500 + q * 17), b = new Builder(.07), nf = 8, mk = b.marca(); b.t = 'folhas';
    for (let i = 0; i < nf; i++) { const a = i * TAU / nf + r.range(-.25, .25), l = r.range(.75, 1.1), h = r.range(.42, .72), D = new V3(Math.sin(a), 0, Math.cos(a)), S = new V3(D.z, 0, -D.x), P = u => D.clone().multiplyScalar(l * u).setY(h * Math.sin(u * 2.5) * (1 - u * .25) - u * u * .12), g = r.range(.7, 1.1), m = 9; b.ini2(new THREE.Color(g, g, g), new THREE.Matrix4(), 1, 60);
      for (let j = 1; j <= m; j++) { const u = j / (m + 1), c = P(u), e = P(u + .1).sub(c).normalize(), w = .235 * Math.sin(Math.PI * Math.pow(u, .72)) + .02; for (const s of [-1, 1]) { const N0 = new V3(0, 1, 0).addScaledVector(S, s * .3), A = c.clone().addScaledVector(e, -.035), B = c.clone().addScaledVector(e, .04), T = c.clone().addScaledVector(S, s * w).addScaledVector(e, w * .5).setY(c.y - w * .22), k = [A, B, T].map((v, i) => b.v(v.x, v.y, v.z, N0.x, N0.y, N0.z, 2 + i * .07, 2 + u + (i === 2 ? .3 : 0))); s > 0 ? b.y(k[0], k[2], k[1], 1) : b.y(k[0], k[1], k[2], 1); } }
      { const A = P(.03), M1 = P(.5), T = P(1.02), w = .15, k = [A, M1.clone().addScaledVector(S, -w), T, M1.clone().addScaledVector(S, w)].map((v, i) => b.v(v.x, v.y, v.z, 0, 1, 0, 2 + (i & 1) * .2, 2 + i * .2)); b.y(k[0], k[3], k[2], 2); b.y(k[0], k[2], k[1], 2); } }
    b.avesso(mk); return this.vira(b);
  },
  tufo(b, r, s, cor, x, y, z, sx = 1, sy = 1, sz = 1) { const M = new THREE.Matrix4().multiplyMatrices(b.m, mtx(x, y, z, 0, r() * TAU, 0, s * sx, s * sy, s * sz)); b.cola(this.muda('t' + r.int(0, 2)), M, { tinta: cor }); },
  arvore(b, r, x, z, big, o = {}) {
    const tm = b.t; b.open = b.eco = true; b.t = 'casca'; const C = o.seca ? r.pick(['#3a3431', '#2b2624', '#453c36']) : r.pick(['#2c211e', '#382823', '#30261d']), h = r.range(6, 9) * (big < 1 ? big + .12 : big), R = r.range(.25, .34) * big, lx = r.range(-.75, .75), lz = r.range(-.75, .75);
    b.push(x, 0, z, 0); b.tube([[0, -.05, 0], [lx * .14, h * .16, lz * .1], [lx * .45, h * .4, lz * .35], [lx * .95, h * .7, lz], [lx * .8, h, lz * 1.3]], R * 1.12, .05, C, 6);
    if (!o.longe) this.soPerto(b, () => { const n = big < 1 ? 3 : 5, a0 = r() * TAU; for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n + r.range(-.3, .3), l = R * r.range(2, 2.9); b.tube([[Math.sin(a) * R * .55, R * 1.5, Math.cos(a) * R * .55], [Math.sin(a) * R * 1.35, R * .42, Math.cos(a) * R * 1.35], [Math.sin(a) * l, -.04, Math.cos(a) * l]], R * .42, R * .14, C, 4); } });
    // galhos só acima da cabeça; copa em poucos tufos grandes
    const n = o.seca ? 6 : big < 1 ? 4 : 5; for (let i = 0; i < n; i++) { const t = lerp(Math.max(.36, 2.7 / h), .95, (i + r() * .8) / n), a = i * 2.4 + r(), l = r.range(1, 2.2) * (o.seca ? 1.15 : 1) * Math.min(1, big + .1), y = h * t, k = clamp((t - .16) / .54), x0 = lerp(lx * .14, lx * .95, k), z0 = lerp(lz * .1, lz, k), mx = x0 + Math.sin(a) * l * .55, mz = z0 + Math.cos(a) * l * .55, w = o.seca ? r.range(-.9, .9) : .7;
      const galho = () => { b.tube([[x0, y, z0], [mx, y + l * (o.seca ? .1 : .2), mz], [mx + Math.sin(a + w) * l * .5, y + l * (o.seca ? .55 : .75), mz + Math.cos(a + w) * l * .5]], R * .3, .02, C, 4); if (o.seca && !o.longe) for (const s of [-1, 1]) { const e = a + s * r.range(.5, 1.1), l2 = l * r.range(.35, .6); b.limb(mx, y + l * .1, mz, mx + Math.sin(e) * l2, y + l * r.range(.2, .5), mz + Math.cos(e) * l2, .035, .008, C, 4); } };
      if (o.seca) galho(); else if (!o.longe) this.soPerto(b, galho);
      if (!o.seca && r() < (big < 1 ? .7 : .84)) { const q = r.range(.9, 1.35) * (big < 1 ? .72 : 1); this.tufo(b, r, q, r.pick(['#8a3f16', '#a8541a', '#6e2a1a', '#7a4a1c', '#4a3a18']), mx, Math.max(y + l * .45, 2.2 + q * .9), mz, 1.3, .82, 1.3); } }
    b.pop(); b.open = b.eco = false; b.t = tm; return R + .05;
  },
  arbusto(b, r, x, z, s) { this.sarca(b, r, r.range(.62, .88) * s, r.pick(['#66602e', '#7a5028', '#53522a', '#4a4e26']), x, -.06, z, r.range(.8, 1.1)); },
  folhagem(b, r, x, z) { const n = r.int(1, 2); for (let i = 0; i < n; i++) { const s = r.range(.8, 1.25); b.cola(this.muda('s' + r.int(0, 1)), new THREE.Matrix4().multiplyMatrices(b.m, mtx(x + r.range(-.45, .45), 0, z + r.range(-.45, .45), 0, r() * TAU, 0, s, s * r.range(.8, 1.2), s)), { tinta: r.pick(['#68703a', '#7c6c34', '#56682f', '#96602c']) }); } },
  toco(b, r, x, z) { const h = r.range(.3, .55), R = r.range(.24, .32); b.em('casca', () => { b.cyl(R * .92, R * 1.15, h, '#30261d', x, h / 2, z, 0, r() * 6, 0, 9); }); b.em('madeira', () => b.cyl(R * .84, R * .84, .02, '#8a6a44', x, h + .004, z, 0, 0, 0, 9)); },
  // ---------- quanto mato há entre dois pontos (em metros) ----------
  meio(L, ax, az, bx, bz) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / .85); let k = 0; for (let i = 0; i < n; i++) { const t = (i + .5) / n; if (L.noMato(lerp(ax, bx, t), lerp(az, bz, t))) k++; } return n ? k / n * d : 0; },
  // tem tronco no caminho reto de quem tem raio R?
  bate(L, ax, az, bx, bz, R) {
    const dx = bx - ax, dz = bz - az, d = Math.hypot(dx, dz) || 1e-6, n = Math.ceil(d / 1.7), vis = new Set(); for (let i = 0; i <= n; i++) { const X = L.gx(lerp(ax, bx, i / n)), Z = L.gz(lerp(az, bz, i / n)); for (let c = -1; c <= 1; c++) for (let a = -1; a <= 1; a++) { const k = L.i(X + a, Z + c); if (vis.has(k)) continue; vis.add(k); const T = L.tor.get(k); if (T) for (const o of T) { const t = clamp(((o.x - ax) * dx + (o.z - az) * dz) / (d * d)); if (t > 0 && Math.hypot(ax + dx * t - o.x, az + dz * t - o.z) < o.r + R) return true; } } } return false;
  },
  // ---------- no jogo ----------
  dentro: false, _t: 0,
  step(dt) {
    const L = G.L; if (!L || !L.mt || G.dead || G.state !== 'noite') { this.dentro = false; return; } const p = G.p.pos, m = L.noMato(p.x, p.z); if (m === this.dentro) return; this.dentro = m;
    if (m && this.lv !== L) { this.lv = L; UI.room('Mato'); if (!G.run.dicaMato) { G.run.dicaMato = 1; G.say('O mato esconde você. Esconde o resto também.', 4.4); } }
  }
};
Level.prototype.noMato = function (X, Z) { const m = this.mt; if (!m) return false; const x = this.gx(X), z = this.gz(Z); return this.in(x, z) && m[z * this.W + x] === 1; };

/* ----- o mapa ----- */
// o desenho antigo do mato gasta os mesmos sorteios, mas não planta nada (quem planta é MATO, no fim)
{ const f0 = Level.prototype.forest, nada = { quad() { } }, SOMBRA = {}; for (const k of ['tube', 'limb', 'copa', 'push', 'pop']) SOMBRA[k] = () => SOMBRA; Level.prototype.forest = function () { if (!MATO.LUGAR[this.bio]) return f0.apply(this, arguments); this.place = (fn, X, Z, ry, ...a) => { fn(SOMBRA, SOMBRA, this, ...a); }; f0.call(this, () => nada); delete this.place; }; }
{ const b0 = Level.prototype.build; Level.prototype.build = function () { const v = b0.apply(this, arguments); if (MATO.LUGAR[this.bio]) MATO.abre(this); return v; }; }
// árvore fecha a visão: 14 m de mato no meio e ninguém vê ninguém
{ const l0 = Level.prototype.los; Level.prototype.los = function (ax, az, bx, bz) { if (!l0.call(this, ax, az, bx, bz)) return false; return !this.mt || Math.hypot(bx - ax, bz - az) < MATO.VE || MATO.meio(this, ax, az, bx, bz) < MATO.VE; }; }
// caminho dos monstros: reto só quando não tem tronco no meio; senão, de casa em casa pelo corredor livre
{ const c0 = Level.prototype.clear; Level.prototype.clear = function (ax, az, bx, bz, nod) { return c0.call(this, ax, az, bx, bz, nod) && !(this.mt && MATO.bate(this, ax, az, bx, bz, .5)); }; }
{ const p0 = Level.prototype.path; Level.prototype.path = function (fx, fz, tx, tz, nod) { const P = p0.call(this, fx, fz, tx, tz, nod); if (!this.mt || !P || !P.length) return P; if (!this.noMato(fx, fz) && !P.slice(0, 6).some(q => this.noMato(q[0], q[1]))) return P; let k = 0; for (let i = 1; i < Math.min(P.length, 9); i++) if (this.clear(fx, fz, P[i][0], P[i][1], nod)) k = i; if (k) P.splice(0, k); else if (MATO.bate(this, fx, fz, P[0][0], P[0][1], .45)) { const X = this.wx(this.gx(fx)), Z = this.wz(this.gz(fz)); if (Math.hypot(X - fx, Z - fz) > .5) P.unshift([X, Z]); } return P; }; }
// tronco também segura monstro (os outros móveis já ficam fora do caminho deles)
{ const c0 = Level.prototype.collide; Level.prototype.collide = function (p, r, who, base) { let hit = c0.call(this, p, r, who, base); if (who !== 'm' || !this.mt) return hit; const X = this.gx(p.x), Z = this.gz(p.z), R = Math.min(r, .5); for (let z = Z - 1; z <= Z + 1; z++) for (let x = X - 1; x <= X + 1; x++) { const T = this.tor.get(this.i(x, z)); if (T) for (const o of T) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), m = R + o.r; if (d < m && d > 1e-4) { p.x = o.x + dx / d * m; p.z = o.z + dz / d * m; hit = 1; } } } return hit; }; }
// lugar ao acaso: monstro prefere as clareiras, a não ser que tenha gente no mato
{ const r0 = Level.prototype.rnd; Level.prototype.rnd = function (minD, px, pz, maxD, band) { const q = r0.call(this, minD, px, pz, maxD, band); if (!this.mt || !this.noMato(q.x, q.z)) return q; let gente = false; try { gente = NET.gente().some(T => this.noMato(T.pos.x, T.pos.z)); } catch (e) { } if (RND() < (gente ? .85 : .3)) return q; let u = q; for (let k = 0; k < 6; k++) { u = r0.call(this, minD, px, pz, maxD, band); if (!this.noMato(u.x, u.z)) break; } return u; }; }

/* ----- os monstros ----- */
// no mato eles perdem você de vista antes: 7 m no escuro, 13 m com a lanterna acesa
{ const s0 = Mon.prototype.see; Mon.prototype.see = function (T = this.T) { if (!s0.call(this, T)) return false; const L = G.L; return !L.mt || MATO.meio(L, this.pos.x, this.pos.z, T.pos.x, T.pos.z) < (T.shine ? 13 : 7); }; }
// cavalo não galopa entre árvores
{ const g0 = Mon.prototype.go; Mon.prototype.go = function (x, z, sp, dt) { if (this.k === 'cavaleiro' && G.L.mt && G.L.noMato(this.pos.x, this.pos.z)) sp *= .56; return g0.call(this, x, z, sp, dt); }; }
// folha seca estala quando algum deles anda por perto (cada computador toca o seu)
{ const p0 = Mon.prototype.pinta; Mon.prototype.pinta = function (dt) { p0.call(this, dt); const L = G.L; if (!L || !L.mt || !this.moving || this.sum || !L.noMato(this.pos.x, this.pos.z)) return; if ((this.fo = (this.fo ?? 0) - dt * Math.max(1, this.speed || 1)) > 0) return; this.fo = 1.9; if (this.dist(G.p.pos) < 22) SND.noise(.13, 2100 + Math.random() * 900, .8, .34, { at: { x: this.pos.x, z: this.pos.z }, reach: 8, to: 900, a: .02 }); }; }

/* ----- o jogador ----- */
{ const s0 = SND.step; SND.step = function (run, soft) { s0.call(this, run, soft); if (MATO.dentro) this.noise(.12, 2300 + Math.random() * 900, .7, run ? .13 : .07, { to: 1000, a: .015 }); }; }
{ const s0 = G.step; G.step = function (dt) { s0.call(this, dt); MATO.step(dt); }; }

/* ----- mapa de papel: as clareiras continuam com o contorno de antes; o mato que você viu vira arvorezinha ----- */
{ const d0 = MAPA.draw; MAPA.draw = function () {
  const L = G.L; if (!L || !L.mt) return d0.call(this); for (let i = 0; i < L.N; i++) if (L.mt[i]) L.t[i] = SOLID; try { d0.call(this); } finally { for (let i = 0; i < L.N; i++) if (L.mt[i]) L.t[i] = FLOOR; }
  const [x0, x1] = this.faixa(); if (x0 !== 0) return; const c = $('#mapaV'), x = c.getContext('2d'), S = 16; x.save(); x.globalCompositeOperation = 'multiply';
  for (let z = 0; z < L.H; z++) for (let i = x0; i < x1; i++) { const q = L.i(i, z); if (!L.mt[q] || !this.ex[q]) continue; const X = i * S, Z = z * S, h = (i * 7 + z * 13) % 5; x.fillStyle = '#c3bf93'; x.fillRect(X, Z, S, S); x.strokeStyle = '#6d6a3c'; x.lineWidth = 1.4; const a = X + 5 + h, b = Z + 12 - h % 3; x.beginPath(); x.moveTo(a, b); x.lineTo(a, b - 7); x.moveTo(a - 3.4, b - 2.6); x.lineTo(a, b - 7.5); x.lineTo(a + 3.4, b - 2.6); x.stroke(); } x.restore();
}; }
