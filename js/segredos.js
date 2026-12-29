'use strict';
/* ===== Segredos: baús, armários, cômodas, quadros com cofre, portas falsas e objetos soltos =====
   Relíquia agora fica escondida. Quem quer achar tem que abrir, olhar atrás e quebrar. */

/* ----- esconderijos: corpo fixo (b) + parte que mexe (tampa, porta, gaveta, quadro) ----- */
const HIDE = {
  bau: {
    n: 'Baú', body(b, g) { b.peca('h_bau', 0, 0, 0, 0, 0, 0, 1, { g }); },
    part(b, g) { b.peca('h_bau_t', 0, 0, 0, 0, 0, 0, 1, { g }); },
    hinge: [0, .48, .07], ins: [0, .32, .36], open(m, k) { m.rotation.x = -k * 1.95; }, d: .62
  },
  armario: {
    n: 'Armário', body(b, g) { b.peca('h_armario', 0, 0, 0, 0, 0, 0, 1, { g }); },
    part(b, g, s) { b.peca('h_armario_p', 0, 0, 0, 0, 0, 0, [s, 1, 1], { g }); },
    hinge: [.64, 0, .62], two: 1, ins: [0, .9, .3], open(m, k, s) { m.rotation.y = s * k * 1.85; }, d: .7
  },
  comoda: {
    n: 'Cômoda', body(b, g) { b.peca('h_comoda', 0, 0, 0, 0, 0, 0, 1, { g }); },
    part(b, g) { b.peca('h_comoda_g', 0, 0, 0, 0, 0, 0, 1, { g }); },
    hinge: [0, .76, .52], ins: [0, .8, .3], open(m, k) { m.position.z = k * .38; }, d: .62
  },
  quadro: {
    n: 'Quadro', wall: 1, body(b, g) { b.peca('h_quadro', 0, 0, 0, 0, 0, 0, 1, { g }); },
    part(b, g) { b.peca('h_quadro_m', 0, 0, 0, 0, 0, 0, 1, { g }); },
    canvas: 1, hinge: [-.56, 2.15, .2], ins: [0, 2.08, .16], open(m, k) { m.rotation.y = -k * 1.7; }, d: 1.0
  },
  porta: {
    n: 'Porta', wall: 1, body(b, g) { b.peca('h_porta', 0, 0, 0, 0, 0, 0, 1, { g }); },
    part(b, g) { b.peca('h_porta_p', 0, 0, 0, 0, 0, 0, 1, { g }); },
    hinge: [-.6, 0, .17], ins: [0, 1, .3], open(m, k) { m.rotation.y = -k * 1.5; }, d: .9
  }
};

Object.assign(Level.prototype, {
  hideAt(kind, s, keep) { // monta o esconderijo encostado na parede do lugar s
    const H = HIDE[kind], X = s.X, Z = s.Z, ry = s.ry, y = this.floor(X - Math.sin(ry) * .4, Z - Math.cos(ry) * .4);
    this.place((b, g, L) => { H.body(b, g, L); if (!H.wall) L.box(b, 0, H.d / 2 + .05, kind === 'armario' ? 1.4 : 1.2, H.d); }, X, Z, ry);
    const root = new THREE.Group(); root.position.set(X, y, Z); root.rotation.y = ry; this.root.add(root); const parts = [];
    for (const sd of H.two ? [-1, 1] : [1]) { const hg = new THREE.Group(); hg.position.set(H.hinge[0] * (H.two ? sd : 1), H.hinge[1], H.hinge[2]); root.add(hg); hg.add(make((b, g) => H.part(b, g, sd))); if (H.canvas) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.95, 1.32), new THREE.MeshLambertMaterial({ map: this.r.pick(TEX.portraits) })); m.position.set(.55, 0, .045); hg.add(m); } parts.push({ m: hg, s: sd }); }
    const f = H.d + .55, ins = new V3(...H.ins).applyAxisAngle(new V3(0, 1, 0), ry).add(new V3(X, y, Z)), o = { type: 'esconde', kind, on: true, X: X + Math.sin(ry) * .3, Z: Z + Math.cos(ry) * .3, x: X + Math.sin(ry) * f, z: Z + Math.cos(ry) * f, ry, y, ins, parts, op: 0, its: [], fake: kind === 'porta' ? 1 : 0, cap: kind === 'armario' ? 2 : 1, X0: X, Z0: Z };
    // cada item escondido tem o seu lugar: nunca um em cima do outro
    o.vaga = (n, big) => { const S = { bau: [[0, .3, .34]], armario: big ? [[-.3, .1, .32], [.3, .1, .32]] : [[-.3, .89, .3], [.3, .89, .3]], comoda: [[0, .7, .3]], quadro: [[0, 1.9, .1]], porta: [[0, .02, .3]] }[kind], v = S[Math.min(n, S.length - 1)]; return new V3(...v).applyAxisAngle(new V3(0, 1, 0), ry).add(new V3(X, y, Z)); };
    // alguns quadros escondem um cofre de disco e algumas cômodas têm cadeado de runas (sorteio pela posição: igual para todo o grupo)
    const hs = (Math.imul(Math.round(X * 10), 73856093) ^ Math.imul(Math.round(Z * 10), 19349663)) >>> 0; if (kind === 'quadro' && hs % 100 < 45) o.lock = 'cofre'; if (kind === 'comoda' && hs % 100 < 40) o.lock = 'runas';
    if (o.lock === 'runas') { o.cad = make((b, g) => b.peca('cadeado', 0, 0, 0, 0, 0, 0, 1, { g })); parts[0].m.add(o.cad); }
    this.inter.push(o); this.hides.push(o); return o;
  },
  segredos() {
    const r = this.r, sp = (R, keep) => { for (const s of this.wallSpots(R, keep)) { const id = s.x + ',' + s.z, iw = id + 'w' + s.k; if (this.used.has(keep ? iw : id) || this.used.has(iw)) continue; if (this.fy[this.i(s.x, s.z)] || this.rdir[this.i(s.x, s.z)] >= 0) continue; if (!keep && !this.block(s.x, s.z)) continue; this.used.add(iw); if (!keep) this.used.add(id); return s; } return null; };
    const casa = R => this.indoor || R.up || R.inner;
    for (const R of [...this.rooms.slice(1), ...this.inner]) {
      if (['cofre', 'labirinto', 'milharal', 'escadaria'].includes(R.tag)) continue; const A = R.w * R.d, n = clamp(Math.round(A / 9 + r.range(-.4, .8)), 1, R.inner ? 2 : 4);
      for (let q = 0; q < n; q++) { const k = casa(R) ? r.pick(['bau', 'armario', 'comoda', 'quadro', 'quadro', 'bau', 'armario']) : r.pick(['bau', 'bau', 'bau']), s = sp(R, HIDE[k].wall); if (s) this.hideAt(k, s); }
    }
    // portas falsas: parecem de verdade, mas atrás só tem parede e um susto
    const C = r.shuffle(this.rooms.slice(1).filter(R => casa(R) && !['cofre', 'escadaria'].includes(R.tag))); let nf = r.int(2, 4) + (this.nf > 2 ? 1 : 0); for (const R of C) { if (nf <= 0) break; const s = sp(R, 1); if (s) { this.hideAt('porta', s); nf--; } }
    // chão para objetos soltos
    this.osp = []; for (const R of this.rooms.slice(1)) { if (R.tag === 'cofre') continue; const m = clamp(Math.round(R.w * R.d / 5), 2, 9); for (let q = 0; q < m * 3 && this.osp.length < 400; q++) { const x = r.int(R.x, R.x + R.w - 1), z = r.int(R.z, R.z + R.d - 1), i = this.i(x, z); if (this.c(x, z) !== FLOOR || this.nav[i] || this.rdir[i] >= 0 || this.kind[i] === 3) continue; const X = this.wx(x) + r.range(-1.2, 1.2), Z = this.wz(z) + r.range(-1.2, 1.2); if (this.at(X, Z) !== FLOOR) continue; this.osp.push({ x: X, y: this.floor(X, Z), z: Z, R, chao: 1 }); if (this.osp.filter(o => o.R === R).length >= m) break; } }
  },
  tickHides(dt) { for (const o of this.hides) { const w = o.forca ?? (o.on ? 0 : 1); if (o.op === w) continue; const v = o.vel || 1; o.op = w > o.op ? Math.min(w, o.op + dt * 2.6 * v) : Math.max(w, o.op - dt * 3 * v); const k = smooth(0, 1, o.op), H = HIDE[o.kind]; for (const p of o.parts) H.open(p.m, k, p.s); } }
});

/* ----- objetos soltos: qualquer coisa que dá para pegar, jogar, bater e quebrar ----- */
const OBJ = {
  vaso: { n: 'Vaso', kg: 2, frag: 3, oco: 1 },
    vasoG: { n: 'Vaso grego', kg: 3, frag: 3, oco: 1 },
  castical: { n: 'Castiçal', kg: 1.5, frag: 0 },
  garrafa: { n: 'Garrafa', kg: 1, frag: 3.5 },
  livros: { n: 'Pilha de livros', kg: 3, frag: .3 },
  prato: { n: 'Prato', kg: .8, frag: 3 },
  balde: { n: 'Balde', kg: 2.5, frag: 0 },
  vassoura: { n: 'Vassoura', kg: 1.2, frag: .5 },
  cadeira: { n: 'Cadeira', kg: 6, frag: 1, big: 1 },
  banco: { n: 'Banquinho', kg: 4, frag: 1 },
  caixote: { n: 'Caixote', kg: 9, frag: 1.2, big: 1, oco: 1 },
  barril: { n: 'Barril', kg: 14, frag: .8, big: 1, oco: 1 },
  cesto: { n: 'Cesto', kg: 1.5, frag: .6 },
  jarro: { n: 'Jarro de barro', kg: 3, frag: 2.5, oco: 1 },
  urna: { n: 'Urna', kg: 4, frag: 2, oco: 1 },
  lenha: { n: 'Lenha', kg: 3, frag: .2 },
  abobrinha: { n: 'Abóbora', kg: 3.5, frag: 1.4 },
  cranio: { n: 'Caveira velha', kg: 1, frag: 1.6 },
  ossos: { n: 'Osso', kg: .6, frag: .4 },
  lampiao: { n: 'Lampião apagado', kg: 1.5, frag: 1.8 }
};
for (const k in OBJ) { const o = OBJ[k]; ITEMS['o_' + k] = Object.assign(o, { draw: (b, g) => b.peca('o_' + k, 0, 0, 0, 0, 0, 0, 1, { g }), obj: 1, off: 1, p: o.kg / 3, v: [10, 10] }); }
const OBJSET = {
  academia: ['vaso', 'castical', 'garrafa', 'livros', 'livros', 'cadeira', 'banco', 'vassoura', 'caixote', 'cranio', 'prato', 'lampiao'],
  castelo: ['vaso', 'castical', 'castical', 'urna', 'prato', 'cadeira', 'livros', 'garrafa', 'garrafa', 'cranio', 'banco', 'ossos'],
  vale: ['balde', 'cesto', 'caixote', 'barril', 'lenha', 'vassoura', 'banco', 'jarro', 'abobrinha', 'abobrinha', 'lampiao', 'cadeira'],
  ilha: ['jarro', 'vasoG', 'vasoG', 'cesto', 'caixote', 'barril', 'prato', 'castical', 'ossos', 'cranio', 'urna']
};
const OBJROOM = { cozinha: ['prato', 'balde', 'garrafa', 'prato'], biblioteca: ['livros', 'livros', 'castical'], adega: ['garrafa', 'barril', 'garrafa'], cripta: ['urna', 'castical', 'cranio', 'ossos'], masmorra: ['ossos', 'cranio', 'balde'], jantar: ['prato', 'garrafa', 'castical', 'cadeira'], dormitorio: ['livros', 'castical', 'banco'], quarto: ['castical', 'vaso', 'livros'], cemiterio: ['ossos', 'cranio', 'lampiao'], horta: ['abobrinha', 'balde', 'cesto'], acampamento: ['lenha', 'caixote', 'cesto'], naufragio: ['barril', 'caixote', 'garrafa'], templo: ['vasoG', 'jarro', 'urna'], aula: ['livros', 'banco', 'cadeira'] };
const kgDe = it => it ? (it.d.kg ?? it.d.p * 3) : 0, kgTxt = it => String(Math.round(kgDe(it) * 10) / 10).replace('.', ',');
