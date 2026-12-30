'use strict';
/* ===== Andares: cada fase pode ter de 1 a 6 andares. =====
   Os andares de cima ficam na mesma grade, em faixas separadas por rocha, e escadas levam de um para o outro.
   Monstro não sobe escada: cada um fica no andar onde nasceu. */
const BAND_W = 26, BAND_GAP = 14;
function andares(seed) { const v = RNG((seed ^ 0xA11D5) >>> 0)(); return v < .14 ? 1 : v < .36 ? 2 : v < .58 ? 3 : v < .76 ? 4 : v < .9 ? 5 : 6; }
const andarNome = f => f ? `${f}º andar` : 'Térreo';
const BAND_TAGS = {
  academia: ['biblioteca', 'dormitorio', 'aula', 'armaduras', 'trofeus', 'pocoes', 'cozinha', 'observatorio'],
  castelo: ['quarto', 'galeria', 'jantar', 'biblioteca', 'armaduras', 'quarto', 'cripta'],
  vale: ['quarto', 'cozinha', 'biblioteca', 'jantar', 'dormitorio', 'adega', 'quarto'],
  ilha: ['trofeus', 'armaduras', 'galeria', 'biblioteca', 'cripta', 'jantar']
};
SALAS.escadaria = 'Escadaria';

Object.assign(Level.prototype, {
  bx(k) { return this.W0 + BAND_GAP + (k - 1) * (BAND_W + BAND_GAP); },
  // em que andar fica a coluna x da grade (ou a posição X do mundo)
  bandX(x) { if (this.nf < 2 || x < this.W0 + BAND_GAP / 2) return 0; return clamp(1 + Math.floor((x - this.W0 - BAND_GAP / 2) / (BAND_W + BAND_GAP)), 1, this.nf - 1); },
  andar(X) { return this.bandX(this.gx(X)); },
  genBand(k) {
    const r = this.r, x0 = this.bx(k), x1 = x0 + BAND_W - 1, H = this.H, z0 = 2, z1 = H - 7, bio = this.bio, mine = [];
    const carve = (x, z, h) => { if (x < x0 || x > x1 || z < z0 || z > z1) return; const i = this.i(x, z); if (this.t[i] === SOLID) { this.t[i] = FLOOR; this.h[i] = h; this.ub[i] = k; } };
    const free = (x, z, w, d, m = 1) => !mine.some(o => x < o.x + o.w + m && x + w + m > o.x && z < o.z + o.d + m && z + d + m > o.z);
    const room = (x, z, w, d, h, tag) => { const R = { x, z, w, d, h, tag, cx: x + (w >> 1), cz: z + (d >> 1), id: this.rooms.length, up: k }; for (let j = z; j < z + d; j++) for (let i = x; i < x + w; i++) { carve(i, j, h); this.rid[this.i(i, j)] = R.id; } this.rooms.push(R); mine.push(R); return R; };
    const lw = 6, ld = 4, lx = x0 + (BAND_W >> 1) - 3 + r.int(-4, 4), lz = z1 - ld + 1 - r.int(0, 4), land = room(lx, lz, lw, ld, 6, 'escadaria');
    const tags = r.shuffle([...BAND_TAGS[bio]]), n = r.int(4, 7);
    for (let q = 0; q < n; q++) { const tag = tags[q % tags.length]; for (let t = 0; t < 220; t++) { let w = r.int(4, 7), d = r.int(4, 6); if (r() < .5) [w, d] = [d, w]; const x = r.int(x0 + 1, x1 - w), z = r.int(z0, z1 - d); if (!free(x, z, w, d)) continue; room(x, z, w, d, r.pick([5.2, 6.4]), tag); break; } }
    const link = (a, b) => { let x = a.cx, z = a.cz; const hz = r() < .5, mv = ax => { const T = ax ? b.cx : b.cz; while ((ax ? x : z) !== T) { if (ax) x += Math.sign(T - x); else z += Math.sign(T - z); carve(x, z, 3.5); } }; mv(hz); mv(!hz); };
    const inn = [land], out = mine.slice(1), ds = (a, b) => Math.abs(a.cx - b.cx) + Math.abs(a.cz - b.cz); while (out.length) { let B = 1e9, p; for (const a of inn) for (const b of out) if (ds(a, b) < B) { B = ds(a, b); p = [a, b]; } link(...p); inn.push(p[1]); out.splice(out.indexOf(p[1]), 1); } for (let e = 0; e < 2; e++) { const a = r.pick(mine), b = r.pick(mine.filter(o => o !== a)); if (b) link(a, b); }
    for (const R of mine) for (let z = R.z; z < R.z + R.d; z++) for (let x = R.x; x < R.x + R.w; x++) for (let q = 0; q < 4; q++) { const a = x + DIRS[q][0], b = z + DIRS[q][1]; if (this.c(a, b) !== FLOOR || this.rid[this.i(a, b)] >= 0 || !this.pass(x, z, q)) continue; const s1 = [a + DIRS[(q + 1) % 4][0], b + DIRS[(q + 1) % 4][1]], s2 = [a - DIRS[(q + 1) % 4][0], b - DIRS[(q + 1) % 4][1]]; if (this.c(...s1) !== SOLID || this.c(...s2) !== SOLID) continue; if (r() < .75) this.addDoor(x, z, q, 'sala'); }
    this.bands[k] = { k, land, x0, x1 }; this.seeds.push([land.cx, land.cz]);
  },
  floodS(seeds, avoid) { const d = new Int16Array(this.N).fill(-1), q = []; for (const [x, z] of seeds) { const i = this.i(x, z); if (d[i] < 0) { d[i] = 0; q.push(i); } } for (let k = 0; k < q.length; k++) { const c = q[k], X = c % this.W, Z = (c / this.W) | 0; for (let e = 0; e < 4; e++) { const n = this.i(X + DIRS[e][0], Z + DIRS[e][1]); if (this.pass(X, Z, e) && d[n] < 0 && !(avoid && this.nav[n])) { d[n] = d[c] + 1; q.push(n); } } } return d; },
  distAll() { const d = this.flood(this.cx, this.H - 4); for (let k = 1; k < this.nf; k++) { const B = this.bands[k], e = this.flood(B.land.cx, B.land.cz); for (let i = 0; i < this.N; i++) if (e[i] >= 0 && d[i] < 0) d[i] = e[i] + k * 40; } return d; },
  rnd(minD, px, pz, maxD = 1e9, band) { // lugar livre ao acaso, sempre no mesmo andar do ponto pedido
    const bd = band ?? this.andar(px), a = bd ? this.bx(bd) : 1, b = bd ? this.bx(bd) + BAND_W - 1 : this.W0 - 2; let far = null, fd = -1;
    for (let k = 0; k < 260; k++) { const x = RND.int(a, b), z = RND.int(1, this.H - 5), i = this.i(x, z); if (this.c(x, z) !== FLOOR || this.nav[i] || this.kind[i] === 3 || this.dist[i] <= 3) continue; const X = this.wx(x), Z = this.wz(z), d = Math.hypot(X - px, Z - pz); if (d >= minD && d <= maxD) return { x: X, z: Z }; if (d > fd && d <= maxD) { fd = d; far = { x: X, z: Z }; } }
    if (far) return far; const R = this.rooms.find(R => (R.up || 0) === bd && R.tag !== 'cais') || this.rooms[1]; return { x: this.wx(R.cx), z: this.wz(R.cz) };
  },
  // escadas: uma para subir em cada andar (menos o último) e uma para descer em cada andar de cima
  escadas() {
    if (this.nf < 2) return; const r = this.r, spot = R => { for (const s of this.wallSpots(R)) { const id = s.x + ',' + s.z, fx = s.x - DIRS[s.k][0], fz = s.z - DIRS[s.k][1]; if (this.used.has(id) || this.used.has(fx + ',' + fz) || this.c(fx, fz) !== FLOOR || this.rdir[this.i(fx, fz)] >= 0 || this.fy[this.i(s.x, s.z)] !== this.fy[this.i(fx, fz)]) continue; if (!this.block(s.x, s.z)) continue; this.used.add(id); this.used.add(id + 'w' + s.k); return s; } return null; };
    const mk = (s, up, f) => { const [a, c] = DIRS[s.k], o = { type: 'escada', up, f, to: up ? f + 1 : f - 1, X: s.X, Z: s.Z, x: s.X - a * 2.9, z: s.Z - c * 2.9, ry: s.ry, yaw: Math.atan2(a, c), on: true, gx: s.x, gz: s.z, k: s.k }; this.place(PROP.stairs, s.X, s.Z, s.ry, up, f); this.stairs.push(o); (this.stairCell || (this.stairCell = new Map())).set(this.i(s.x, s.z), o); return o; };
    const ups = [], downs = [];
    for (let f = 0; f < this.nf; f++) {
      if (f) { const L0 = this.bands[f].land, s = spot(L0); if (s) downs[f] = mk(s, false, f); }
      if (f < this.nf - 1) { let C = this.rooms.filter(R => (R.up || 0) === f && !['cais', 'labirinto', 'milharal', 'cofre', 'escadaria', 'abismo'].includes(R.tag)); C.sort((a, b) => this.dist[this.i(a.cx, a.cz)] - this.dist[this.i(b.cx, b.cz)]); if (f === 0) C = [...C.slice(C.length >> 2), ...C.slice(0, C.length >> 2)]; else C.reverse(); for (const R of C) { const s = spot(R); if (s) { ups[f] = mk(s, true, f); break; } } }
    }
    for (let f = 0; f < this.nf - 1; f++) { const u = ups[f], d = downs[f + 1]; if (!u || !d) { if (u) u.on = false; if (d) d.on = false; continue; } u.dest = d; d.dest = u; }
    // as duas portas viram um portal: de uma você já vê o outro andar (o de baixo fica 1,3 m abaixo, no alto da escada)
    this.portalEsc = () => { for (const o of this.stairs) { if (!o.up || !o.dest) continue; const pe = s => { const [a, c] = DIRS[s.k], n = new V3(-a, 0, -c), y0 = s.up ? 1.3 : 0; return { L: this, root: this.root, O: new V3(s.X + n.x * .62, y0, s.Z + n.z * .62), n, up: new V3(0, 1, 0), forma: 'arco', w: 1.56, h: 2.4 - y0, base: -y0, esc: s }; }; const [A, B] = PORTAL.par(pe(o), pe(o.dest)); o.pt = A; o.dest.pt = B; } };
  }
});

// desenho da escada: sobe até uma porta em arco (ou desce para o escuro)
// o arco da escada que sobe: a mesma peça, com a tábua da placa em cima do arco em vez de pendurada no vão, e com as pedras
// recolhidas para trás do vão (três centímetros delas apareciam soltos no ar para quem desce)
const ARCO = {
  dy: .8, dz: -.115,
  cima() {
    const T = PECAS.d; if (!T.c_arco || T.c_arco_cima) return T.c_arco ? 'c_arco_cima' : 'c_arco'; const B = T.c_arco.b, P = B.P.slice();
    for (let i = 0; i < P.length; i += 3) {
      const x = Math.abs(P[i]), y = P[i + 1], z = P[i + 2]; if (x < .5 && y > 2.8 && z > .655) { P[i + 1] += this.dy; P[i + 2] += this.dz; } // a tábua
      else if (y > 3.362 && z > .6 && Math.abs(x - .36) < .03) { P[i] = 0; P[i + 1] = 3.5; P[i + 2] = .45; } // os ganchos dela
      else if (y > .2 && z > .3) P[i + 2] = .3 + (z - .3) * (y > 2.44 && y < 2.56 && x > .77 ? .78 : .9);
    }
    T.c_arco_cima = { ...T.c_arco, b: { ...B, P, m: null } }; return 'c_arco_cima';
  }
};
PROP.stairs = function (b, g, L, up, f) {
  const S = L.bio === 'castelo' ? '#4b4656' : L.bio === 'ilha' ? '#b0a68c' : L.bio === 'vale' ? '#5a4030' : '#5a5568';
  b.peca(up ? ARCO.cima() : 'c_arco', 0, 0, 0, 0, 0, 0, 1, { tintas: { pedra: S } });
  // o vão da porta é um portal (portal.js): mostra o outro andar
  b.peca(up ? 'c_degraus' : 'c_descida');
  // na escada que sobe, a placa e o clarão ficam em cima do arco: pendurados no vão, batiam no rosto de quem passa pela porta
  b.peca('c_seta', 0, up ? 3.1 + ARCO.dy : 3.1, up ? .715 + ARCO.dz : .715, 0, 0, up ? 0 : Math.PI, 1, { g, k: .6, luz: up ? '#5fe0cc' : '#ffb04a' });
  L.lamp(b, 0, 3.5, 1.4, up ? '#5fe0cc' : '#ffb04a', 4, 1); if (up) { const c = b.at(0, 3.9, .7); Object.assign(L.fl[L.fl.length - 1], { x: c.x, y: c.y, z: c.z }); } for (const s of [-1, 1]) { L.box(b, s * 1.05, .3, .5, .62); L.box(b, s * .97, 1.15, .16, 1.9); }
};

/* ----- escada sem carregamento: você anda pela escada e já está no outro andar, sem tela, corte ou tecla ----- */
const ESCADA = {
  // posição na escada: u = distância da parede, v = de lado
  uv(o, X, Z) { const [a, c] = DIRS[o.k], dx = X - o.X, dz = Z - o.Z; return [-(dx * a + dz * c), dx * c - dz * a]; },
  noDegrau(L, X, Z) { const o = L.stairCell && L.stairCell.get(L.i(L.gx(X), L.gz(Z))); if (!o || !o.up) return null; const [u, v] = this.uv(o, X, Z); if (Math.abs(v) > .78 || u > 2.22 || u < 0) return null; return this.rampa(u); },
  // altura do pé: sobe junto com os degraus e arredonda no começo e no fim, para o passo não dar um tranco ao chegar em cima
  rampa(u) { const A = .82, B = 2.02, r = .2, F = x => x <= A ? 0 : x >= B ? (B - A) / 2 + (x - B) : (x - A) ** 2 / 2 / (B - A); return 1.3 * (1 - (F(u + r) - F(u - r)) / (2 * r)); },
  step(dt) { const L = G.L; if (!L || !L.stairCell || G.dead || G.state !== 'noite' || G.port) return; this.cd = Math.max(0, (this.cd || 0) - dt); const p = G.p, o = L.stairCell.get(L.i(L.gx(p.pos.x), L.gz(p.pos.z))); if (!o) return;
    if (!o.pt) { if (this.cd) return; const [u, v] = this.uv(o, p.pos.x, p.pos.z); if (Math.abs(v) < .7 && u < .9) { this.cd = 1.5; SND.no(); G.pop('A escada desabou. Ache outra.', '#c9b98a'); } return; }
    if (PORTAL.cruzou(o.pt, .78)) this.passa(o); },
  passa(o) { if (BARCA.cart && BARCA.cart.held) { BARCA.cart.held = false; G.pop('O carrinho não sobe escada', '#c9b98a'); } PORTAL.passa(o.pt, G.p);
    if (!G.run.dicaAndar) { G.run.dicaAndar = 1; G.q.push({ t: 1.2, f: () => G.say('Monstro não sobe escada. Mas cada andar tem os seus.', 4.2) }); } }
};
{ const fl = Level.prototype.floor; Level.prototype.floor = function (X, Z) { const y = this.stairCell ? ESCADA.noDegrau(this, X, Z) : null; return y === null ? fl.call(this, X, Z) : Math.max(y, fl.call(this, X, Z)); }; }
