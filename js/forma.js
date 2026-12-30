'use strict';
/* ===== Forma: peças com quina chanfrada, curvas lisas, relevo de material e malha leve para longe =====
   Cada vértice leva a cor, o número do material e a posição na textura. Os materiais (madeira, pedra, ferro...) ficam
   empilhados em duas imagens: cor (materiais_cor) e relevo + aspereza (materiais_rel). */
const mtx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new V3(sx, sy, sz));
// material: [tamanho de uma repetição da textura em metros, metal, brilho da luz, força do relevo]
const MATS = {
  liso: [.5, 0, .35, .7], madeira: [.62, 0, .32, 1], velha: [.8, 0, .22, 1], pedra: [.9, 0, .22, 1], marmore: [.8, 0, .5, 1], ferro: [.5, .55, 1.25, 1], ouro: [.42, .5, 1.6, 1], pano: [.3, 0, .16, 1], couro: [.34, 0, .55, 1], osso: [.42, 0, .5, 1],
  ceramica: [.5, 0, .7, 1], casca: [.9, 0, .15, 1], folhas: [.55, 0, .3, 1], palha: [.5, 0, .2, 1], corda: [.16, 0, .15, 1], pele: [.26, 0, .5, 1], papel: [.4, 0, .15, .8], pelo: [.3, 0, .35, 1], escama: [.3, 0, .8, 1], vidro: [.6, 0, 2.2, .25],
  tabuas: [2.4, 0, .3, 1, 1], blocos: [2, 0, .22, 1, 2], lajes: [2.4, 0, .4, 1, 1], telha: [2, 0, .4, 1, 2], reboco: [3.6, 0, .14, 1, 2],
  calcada: [2, 0, .45, 1, 1], mosaico: [3.4, 0, .6, 1, 1], xadrez: [2, 0, .85, 1, 1], grama: [2, 0, .1, 1, 1], neve: [2, 0, .35, 1, 1], terra: [2, 0, .15, 1, 1], folhasec: [2, 0, .2, 1, 1], areia: [2, 0, .2, 1, 1], painel: [2, 0, .3, 1, 2], carmim: [2, 0, .3, 1, 2], cantaria: [2.4, 0, .25, 1, 2] // no fim, 1: tamanho fixo, não cresce com a peça; 2: fixo e sempre em pé
};
const CAMADA = {}, MATN = Object.keys(MATS); MATN.forEach((k, i) => CAMADA[k] = i);
const METAL = new Map(), MATCOR = new Map(); // cores que sempre são de um material
{ const poe = (m, l) => { for (const c of l) MATCOR.set(new THREE.Color(c).getHex(), CAMADA[m]); }; poe('marmore', ['#b0a68c', '#c9c0a8', '#a89e84', '#8d897c']); poe('velha', ['#33211a', '#2c1a12']); }
const materialDa = c => { // adivinha o material pela cor, para o que não diz de que é feito
  const h = c.getHex(); let m = MATCOR.get(h); if (m !== undefined) return m; const q = c.getHSL({}, THREE.SRGBColorSpace), H = q.h * 360, S = q.s, L = q.l; let k = 'pano';
  if (METAL.has(h)) k = METAL.get(h); else if (S < .13) k = L < .1 || L > .8 ? 'liso' : 'pedra'; else if (H >= 8 && H <= 46) k = L > .62 ? 'osso' : S > .78 ? 'liso' : L < .5 || S < .45 ? 'madeira' : 'liso'; else if (H > 46 && H < 72) k = L > .6 ? 'osso' : 'liso'; else if (H >= 72 && H <= 175) k = S < .16 ? 'pedra' : 'liso'; else if (S < .24) k = 'pedra';
  m = CAMADA[k]; MATCOR.set(h, m); return m;
};
class Monte { constructor(T, n) { this.a = new T(n); this.n = 0; } cabe(k) { if (this.n + k > this.a.length) { const b = new this.a.constructor(Math.max(this.a.length * 2, this.n + k)); b.set(this.a); this.a = b; } return this.a; } }
// esfera feita de 6 faces de grade (sem ponta nos polos); quina da caixa: índices prontos
const ESF = {}, esfera = n => ESF[n] || (ESF[n] = (() => { const P = [], U = [], I = [], F = [], ax = [[[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];
  ax.forEach(([N, A, B], f) => { const b = f * (n + 1) * (n + 1); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = Math.tan((i / n * 2 - 1) * Math.PI / 4), v = Math.tan((j / n * 2 - 1) * Math.PI / 4), x = N[0] + A[0] * u + B[0] * v, y = N[1] + A[1] * u + B[1] * v, z = N[2] + A[2] * u + B[2] * v, l = Math.hypot(x, y, z); P.push(x / l, y / l, z / l); U.push(u, v); }
    const w = (s, o) => { for (let j = 0; j < n; j += s) for (let i = 0; i < n; i += s) { const a = b + j * (n + 1) + i, c = a + s, d = a + s * (n + 1), e = d + s; o.push(a, c, e, a, e, d); } }; w(1, I); w(n > 2 ? 2 : 1, F); }); return { P, U, I, F }; })());
const CAIXA = (() => { const near = [], far = [], som = [], pos = (a, c) => [0, 1, 2].map(k => (c >> k & 1 ? 1 : -1) * (k === a ? 1 : .8)), ok = (o, t, ps, md) => { const [A, B, C] = t.map(ps), u = B.map((v, i) => v - A[i]), w = C.map((v, i) => v - A[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], s = n[0] * md[0] + n[1] * md[1] + n[2] * md[2]; o.push(...(s > 0 ? t : [t[0], t[2], t[1]])); }, id = (a, c) => a * 8 + c, ps = v => pos(v >> 3, v & 7), qd = (o, q, f = ps) => { const m = [0, 1, 2].map(k => q.reduce((s, v) => s + f(v)[k], 0)); ok(o, [q[0], q[1], q[2]], f, m); ok(o, [q[0], q[2], q[3]], f, m); };
  for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, c = (a + 2) % 3; for (const s of [0, 1]) { const C = (i, j) => s << a | i << b | j << c, q = [C(0, 0), C(1, 0), C(1, 1), C(0, 1)]; qd(near, q.map(k => id(a, k))); qd(far, q.map(k => id(a, k))); qd(som, q.map(k => id(0, k)), v => pos(3, v & 7)); } // faces
    for (const i of [0, 1]) for (const j of [0, 1]) { const k = i << b | j << c; qd(near, [id(b, k), id(b, k | 1 << a), id(c, k | 1 << a), id(c, k)]); } } // quinas
  for (let c = 0; c < 8; c++) ok(near, [id(0, c), id(1, c), id(2, c)], ps, pos(3, c)); return { near, far, som }; })();
const MA = new THREE.Matrix4(), MB = new THREE.Matrix4(), QA = new THREE.Quaternion(), QE = new THREE.Euler(0, 0, 0, 'YXZ'), CA = new THREE.Color(), YUP = new V3(0, 1, 0);
class Builder {
  constructor(jit = .07) { this.jit = jit * .5; this.luz = jit <= .032; this.liso = 0; this.st = []; this.m = new THREE.Matrix4(); this.r = RNG(77); this.r2 = RNG(1234); this.k = 1; this.t = null; this.P = new Monte(Float32Array, 384); this.N = new Monte(Int8Array, 512); this.C = this.luz ? new Monte(Float32Array, 384) : new Monte(Uint8Array, 512); this.U = new Monte(Int16Array, 256); this.I = new Monte(Uint32Array, 512); this.F = new Monte(Uint32Array, 256); this.F0 = new Monte(Uint32Array, 128); this.S0 = new Monte(Uint32Array, 128); this.nv = 0; this.c4 = [0, 0, 0, 0]; }
  get p() { return { length: this.nv * 3 }; }
  push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) { this.st.push(this.m.clone()); this.m.multiply(mtx(x, y, z, rx, ry, rz, s)); return this; }
  pop() { this.m = this.st.pop(); return this; }
  pushS(sx, sy, sz) { this.st.push(this.m.clone()); this.m.multiply(mtx(0, 0, 0, 0, 0, 0, sx, sy, sz)); return this; }
  at(x, y, z) { return new V3(x, y, z).applyMatrix4(this.m); }
  em(t, f) { const a = this.t; this.t = t; f ? f() : 0; if (f) this.t = a; return this; } // tudo dentro de f é desse material
  // --- começo de cada peça: matriz, cor, material e tamanho da textura ---
  ini(col, x, y, z, rx, ry, rz, tam, nv) {
    QE.set(rx || 0, ry || 0, rz || 0); QA.setFromEuler(QE); MB.makeRotationFromQuaternion(QA); MB.elements[12] = x || 0; MB.elements[13] = y || 0; MB.elements[14] = z || 0; this.ini2(col, MA.multiplyMatrices(this.m, MB), tam, nv);
  }
  ini2(col, M, tam, nv) {
    const e = M.elements, E = this.E = Float64Array.from(e), a = E[0], b = E[4], c = E[8], d = E[1], f = E[5], g = E[9], h = E[2], i = E[6], j = E[10], A = f * j - g * i, B = g * h - d * j, D = d * i - f * h, det = a * A + b * B + c * D; this.flip = det < 0; const s = det < 0 ? -1 : 1; // normais: matriz dos cofatores
    this.G = [A * s, B * s, D * s, (c * i - b * j) * s, (a * j - c * h) * s, (b * h - a * i) * s, (b * g - c * f) * s, (c * d - a * g) * s, (a * f - b * d) * s]; const es = this.es = Math.cbrt(Math.abs(det)) || 1e-6;
    this.cor(col); const lay = this.t ? CAMADA[this.t] : materialDa(CA), T = MATS[MATN[lay]][0] * (MATS[MATN[lay]][4] ? 1 : Math.pow(clamp(tam * es / .6, .3, 7), .55)); this.c4[3] = lay; this.us = es / T; this.ou = this.r2() * 8; this.ov = this.r2() * 8; this.b0 = this.nv; if (nv) this.reserva(nv);
  }
  cor(col) { CA.set(col); const j = (1 + (this.r() - .5) * 2 * this.jit) * this.k, q = this.c4, k = this.luz ? 0 : 1; if (k) { q[0] = Math.min(255, Math.sqrt(CA.r * j / 1.25) * 255 + .5) | 0; q[1] = Math.min(255, Math.sqrt(CA.g * j / 1.25) * 255 + .5) | 0; q[2] = Math.min(255, Math.sqrt(CA.b * j / 1.25) * 255 + .5) | 0; } else { q[0] = CA.r * j; q[1] = CA.g * j; q[2] = CA.b * j; } }
  reserva(n) { this.P.cabe(n * 3); this.N.cabe(n * 4); this.C.cabe(n * (this.luz ? 3 : 4)); this.U.cabe(n * 2); }
  v(x, y, z, nx, ny, nz, u, w) {
    const E = this.E, G = this.G, P = this.P.cabe(3), N = this.N.cabe(4), k = this.nv; let i = k * 3; P[i] = E[0] * x + E[4] * y + E[8] * z + E[12]; P[i + 1] = E[1] * x + E[5] * y + E[9] * z + E[13]; P[i + 2] = E[2] * x + E[6] * y + E[10] * z + E[14]; this.P.n = i + 3;
    const a = G[0] * nx + G[1] * ny + G[2] * nz, b = G[3] * nx + G[4] * ny + G[5] * nz, c = G[6] * nx + G[7] * ny + G[8] * nz, l = 127 / (Math.sqrt(a * a + b * b + c * c) || 1); i = k * 4; N[i] = Math.round(a * l); N[i + 1] = Math.round(b * l); N[i + 2] = Math.round(c * l); this.N.n = i + 4;
    const q = this.c4; if (this.luz) { const C = this.C.cabe(3); i = k * 3; C[i] = q[0]; C[i + 1] = q[1]; C[i + 2] = q[2]; this.C.n = i + 3; } else { const C = this.C.cabe(4); C[i] = q[0]; C[i + 1] = q[1]; C[i + 2] = q[2]; C[i + 3] = q[3]; this.C.n = i + 4; }
    const U = this.U.cabe(2); i = k * 2; U[i] = u * 1023.97; U[i + 1] = w * 1023.97; this.U.n = i + 2; return this.nv++; // 32 repetições no máximo
  }
  q(a, b, c, d, L) { this.y(a, b, c, L); this.y(a, c, d, L); } // L: 1 perto, 2 longe, 3 os dois
  y(a, b, c, L) { if (this.flip) { const t = b; b = c; c = t; } if (L & 1) { const I = this.I, A = I.cabe(3); A[I.n++] = a; A[I.n++] = b; A[I.n++] = c; } if (L & 2) { const F = this.F, A = F.cabe(3); A[F.n++] = a; A[F.n++] = b; A[F.n++] = c; } }
  lista(M, L) { const A = M.cabe(L.length), b = this.b0, f = this.flip; let n = M.n; for (let i = 0; i < L.length; i += 3) { A[n++] = b + L[i]; A[n++] = b + L[f ? i + 2 : i + 1]; A[n++] = b + L[f ? i + 1 : i + 2]; } M.n = n; }
  // folhas finas e formas abertas: o avesso vira uma cópia própria, porque o jogo só pinta a frente de cada triângulo (bem mais leve)
  marca() { return [this.nv, this.I.n, this.F.n]; }
  avesso([v0, i0, f0]) {
    const n = this.nv - v0; if (!n) return this; this.reserva(n); const P = this.P.a, N = this.N.a, C = this.C.a, U = this.U.a, c = this.luz ? 3 : 4, v1 = this.nv; P.copyWithin(v1 * 3, v0 * 3, v1 * 3); C.copyWithin(v1 * c, v0 * c, v1 * c); U.copyWithin(v1 * 2, v0 * 2, v1 * 2); for (let i = v0 * 4, j = v1 * 4; i < v1 * 4; i++, j++) N[j] = -N[i]; this.P.n += n * 3; this.N.n += n * 4; this.C.n += n * c; this.U.n += n * 2; this.nv += n;
    for (const [M, m0] of [[this.I, i0], [this.F, f0]]) { const m1 = M.n, A = M.cabe(m1 - m0); let k = m1; for (let i = m0; i < m1; i += 3) { A[k++] = A[i] + n; A[k++] = A[i + 2] + n; A[k++] = A[i + 1] + n; } M.n = k; } return this;
  }
  tri(a, b, c, col) { // triângulo solto, já no lugar
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z, nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz); if (l < 1e-9) return; const mk = this.marca(); this.ini2(col, MA.identity(), Math.sqrt(l), 3); const X = Math.abs(nx), Y = Math.abs(ny), Z = Math.abs(nz), s = this.us, k = Y > X && Y > Z ? p => [p.x, p.z] : X > Z ? p => [p.z, p.y] : p => [p.x, p.y], o = k(a).map(Math.floor);
    const i = [a, b, c].map(p => { const w = k(p); return this.v(p.x, p.y, p.z, nx, ny, nz, (w[0] - o[0]) * s, (w[1] - o[1]) * s); }); this.y(...i, 3); if (!this.luz) this.avesso(mk);
  }
  box(w, h, d, col, x, y, z, rx, ry, rz) {
    w = Math.abs(w); h = Math.abs(h); d = Math.abs(d); const mn = Math.min(w, h, d), mx = Math.max(w, h, d); this.ini(col, x, y, z, rx, ry, rz, mx, 24); const es = this.es, c = mn * es < .007 ? 0 : Math.min(mn * .2, .02 / es), s = this.us, H = [w / 2, h / 2, d / 2], g = mx === h || MATS[MATN[this.c4[3]]][4] === 2 ? 1 : mx === w ? 0 : 2, ou = this.ou, ov = this.ov, lim = 30 / Math.max(1e-6, mx * s), S = Math.min(s, s * lim);
    for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, e = (a + 2) % 3, V = a === g ? e : g, U = V === b ? e : b; for (let k = 0; k < 8; k++) { const p = [0, 1, 2].map(i => (k >> i & 1 ? 1 : -1) * (H[i] - (i === a ? 0 : c))), sg = k >> a & 1 ? 1 : -1; this.v(p[0], p[1], p[2], a === 0 ? sg : 0, a === 1 ? sg : 0, a === 2 ? sg : 0, (p[U] + H[U]) * S + (ou + a * .37 + sg * .21) % 1, (p[V] + H[V]) * S + (ov + a * .23) % 1); } }
    this.lista(this.I, c ? CAIXA.near : CAIXA.far); this.lista(this.F0, CAIXA.far); this.lista(this.S0, CAIXA.som); return this;
  }
  esf(M, col, n, tam) { const q = esfera(n); this.ini2(col, M, tam, q.P.length / 3); const s = this.us / (this.es || 1) * tam * this.es, ou = this.ou % 1, ov = this.ov % 1; for (let i = 0, j = 0; i < q.P.length; i += 3, j += 2) this.v(q.P[i], q.P[i + 1], q.P[i + 2], q.P[i], q.P[i + 1], q.P[i + 2], (q.U[j] + 1) * s * .75 + ou + i * 0, (q.U[j + 1] + 1) * s * .75 + ov); this.lista(this.I, q.I); this.lista(this.F, q.F); return this; }
  sph(r, col, x, y, z, sx = 1, sy = 1, sz = 1, det = 1) { const R = r * Math.max(sx, sy, sz) * this.esc(); return this.bola(r * sx, r * sy, r * sz, col, x, y, z, 0, .3, 0, det === 0 && R < .2 ? 2 : R < .02 ? 2 : R < .12 ? 4 : R < .7 ? 6 : 8); }
  bola(rx, ry, rz, col, x, y, z, ax, ay, az, n) { const M = new THREE.Matrix4().multiplyMatrices(this.m, mtx(x || 0, y || 0, z || 0, ax || 0, ay || 0, az || 0, rx, ry, rz)); const t = Math.max(rx, ry, rz) * this.esc(); this.esf(M, col, n, 1); return this; }
  esc() { const e = this.m.elements; return Math.hypot(e[0], e[1], e[2]); }
  lados(seg, r) { if (seg < 6 && !(seg === 5 && r < .05)) return seg; if (this.eco) return Math.max(seg, r > .25 ? 10 : r > .12 ? 7 : 5); return Math.max(r > .05 ? Math.round(seg * 1.6) : seg, r > .6 ? 28 : r > .25 ? 22 : r > .12 ? 16 : r > .05 ? 12 : r > .018 ? 9 : 6); }
  // anel de vértices em volta do eixo Y; devolve o número do primeiro
  anel(n, r, y, nr, ny, un, v, a0, al, fl) { const b = this.nv; for (let i = 0; i <= n; i++) { const a = a0 + al * i / n, s = Math.sin(a), c = Math.cos(a); if (fl) { for (const k of [-.5, .5]) { const q = a + al / n * k * fl; this.v(s * r, y, c * r, Math.sin(q) * nr, ny, Math.cos(q) * nr, un * i / n, v); } } else this.v(s * r, y, c * r, s * nr, ny, c * nr, un * i / n, v); } return b; }
  tira(a, b, n, fl, nivel) { for (let i = 0; i < n; i++) { if (fl) this.q(a + i * 2 + 1, a + i * 2 + 2, b + i * 2 + 2, b + i * 2 + 1, 3); else this.q(a + i, a + i + 1, b + i + 1, b + i, nivel & 1); } if (!fl && nivel & 2) { const s = n >= 8 && n % 2 === 0 ? 2 : 1; for (let i = 0; i < n; i += s) this.q(a + i, a + i + s, b + i + s, b + i, 2); } }
  tampa(n, r, y, ny, a0, al) { const b = this.nv, s = this.us, ou = this.ou % 1, ov = this.ov % 1, ch = al > TAU - .001; if (!ch) this.v(0, y, 0, 0, ny, 0, r * s + ou, r * s + ov); const c = this.nv; for (let i = 0; i <= n; i++) { const a = a0 + al * i / n, x = Math.sin(a) * r, z = Math.cos(a) * r; this.v(x, y, z, 0, ny, 0, (x + r) * s + ou, (z + r) * s + ov); }
    const f = (i, j, k, L) => ny > 0 ? this.y(i, j, k, L) : this.y(i, k, j, L); if (!ch) { for (let i = 0; i < n; i++) f(b, c + i, c + i + 1, 3); } else { for (let i = 1; i < n - 1; i++) f(c, c + i, c + i + 1, 1); const s2 = n >= 8 && n % 2 === 0 ? 2 : 1; for (let i = s2; i < n - s2 + 1 - (s2 - 1); i += s2) if (i + s2 <= n) f(c, c + i, c + i + s2, 2); } return c; }
  // cilindro/cone no eixo Y já com ini() feito
  cil(rt, rb, h, seg, open, a0 = 0, al = TAU) {
    const es = this.es, R = Math.max(rt, rb), n0 = this.lados(seg, R * es), ch = al > TAU - .001, n = ch ? (n0 >= 8 ? n0 + n0 % 2 : n0) : Math.max(3, Math.round(n0 * al / TAU)), fl = n0 < 6 ? 1 : 0, sl = (rb - rt) / h, nl = Math.hypot(1, sl), nr = 1 / nl, ny = sl / nl, rep = Math.min(30, ch ? Math.max(1, Math.round(TAU * R * this.us)) : al * R * this.us), vs = Math.min(this.us, 30 / h), v0 = this.ov % 1;
    const mk = this.marca(), cc = open || fl || R * es < .012 ? 0 : Math.min(R * .22, h * .2, .012 / es), cb = rb > cc * 1.5 ? cc : 0, ct = rt > cc * 1.5 ? cc : 0; const s0 = this.anel(n, rb - sl * cb, -h / 2 + cb, nr, ny, rep, v0, a0, al, fl), s1 = this.anel(n, rt + sl * ct, h / 2 - ct, nr, ny, rep, v0 + h * vs, a0, al, fl); this.tira(s0, s1, n, fl, 3);
    if (open) return this.luz ? this : this.avesso(mk); if (rb > 1e-4) { const c = this.tampa(n, rb - cb, -h / 2, -1, a0, al); if (cb) this.tira(c, s0, n, 0, 3); } if (rt > 1e-4) { const c = this.tampa(n, rt - ct, h / 2, 1, a0, al); if (ct) this.tira(s1, c, n, 0, 3); }
    if (!ch) for (const [a, s] of [[a0, 1], [a0 + al, -1]]) { const X = Math.sin(a), Z = Math.cos(a), nx = -Z * s, nz = X * s, k = [[0, -h / 2], [rb, -h / 2], [rt, h / 2], [0, h / 2]].map(([r, y]) => this.v(X * r, y, Z * r, nx, 0, nz, r * this.us, (y + h / 2) * vs)); s > 0 ? this.q(k[0], k[1], k[2], k[3], 3) : this.q(k[0], k[3], k[2], k[1], 3); }
    return this;
  }
  cyl(rt, rb, h, col, x, y, z, rx, ry, rz, seg = 8, open = false) { this.ini(col, x, y, z, rx, ry, rz, Math.max(h, rt * 2, rb * 2)); return this.cil(rt, rb, h, seg, open); }
  cone(r, h, col, x, y, z, rx, ry, rz, seg = 6) { this.ini(col, x, y, z, rx, ry, rz, Math.max(h, r * 2)); return this.cil(0, r, h, seg, false); }
  rosca(R, r, arc, s1, s2) { // anel (toro) no plano XY
    const es = this.es, fl = s1 <= 4 && r * es > .05, m = fl ? 4 : r * es < .012 ? 5 : r * es < .04 ? 8 : 10, ch = arc > TAU - .001, n = Math.max(3, Math.round(Math.max(Math.round(s2 * 1.6), (R * es > .6 ? 40 : R * es > .25 ? 30 : R * es > .08 ? 22 : 14) * arc / TAU))), rep = Math.min(30, ch ? Math.max(1, Math.round(TAU * R * this.us)) : arc * R * this.us), ru = Math.max(1, Math.round(TAU * r * this.us)), mm = fl ? 8 : m + 1, b = this.nv;
    for (let i = 0; i <= n; i++) { const a = arc * i / n, c = Math.cos(a), s = Math.sin(a); for (let j = 0; j < mm; j++) { let f, g; if (fl) { f = Math.floor(j / 2) * TAU / 4 + (j & 1) * TAU / 4; g = Math.floor(j / 2) * TAU / 4 + TAU / 8; } else f = g = j / m * TAU; const q = R + r * Math.cos(f); this.v(q * c, q * s, r * Math.sin(f), Math.cos(g) * c, Math.cos(g) * s, Math.sin(g), ru * (fl ? (j + 1 >> 1) / 4 : j / m), rep * i / n); } }
    const e = n >= 12 && n % 2 === 0 ? 2 : 1; for (let j = 0; j < mm - 1; j += fl ? 2 : 1) { for (let i = 0; i < n; i++) { const a = b + i * mm + j, c = a + mm; this.q(a, c, c + 1, a + 1, 1); } for (let i = 0; i < n; i += e) { const a = b + i * mm + j, c = a + mm * e; this.q(a, c, c + 1, a + 1, 2); } }
    if (!ch) for (const [i, s] of [[0, -1], [n, 1]]) { const a = arc * i / n, c = Math.cos(a), S = Math.sin(a), k = this.nv; for (let j = 0; j < m; j++) { const f = j / m * TAU, q = R + r * Math.cos(f); this.v(q * c, q * S, r * Math.sin(f), -S * s, c * s, 0, Math.cos(f) * r * this.us + .5, Math.sin(f) * r * this.us + .5); } for (let j = 1; j < m - 1; j++) s > 0 ? this.y(k, k + j + 1, k + j, 3) : this.y(k, k + j, k + j + 1, 3); }
    return this;
  }
  tor(R, r, col, x, y, z, rx, ry, rz, arc = TAU, s1 = 5, s2 = 14) { this.ini(col, x, y, z, rx, ry, rz, (R + r) * 2); return this.rosca(R, r, arc, s1, s2); }
  limb(ax, ay, az, bx, by, bz, ra, rb, col, seg = 6) {
    const d = new V3(bx - ax, by - ay, bz - az), len = d.length(); if (len < 1e-4) return this; MB.makeRotationFromQuaternion(QA.setFromUnitVectors(YUP, d.multiplyScalar(1 / len))); MB.setPosition((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
    this.ini2(col, MA.multiplyMatrices(this.m, MB), Math.max(len, ra * 2, rb * 2)); return this.cil(rb, ra, len, seg, !!this.open);
  }
  // cano contínuo por uma linha de pontos, com curva suave e pontas arredondadas
  tube(pts, r0, r1, col, seg = 6, reto) {
    let P = pts.map(p => new V3(...p)).filter((p, i, A) => !i || p.distanceTo(A[i - 1]) > 1e-5), n = P.length - 1; if (n < 1) return this; let T = P.map((_, i) => i / n), torto = 0; for (let i = 1; i < n; i++) torto = Math.max(torto, P[i].clone().sub(P[i - 1]).angleTo(P[i + 1].clone().sub(P[i])));
    if (torto > .12 && !reto) { const k = this.eco ? 2 : torto > .5 ? 4 : torto > .25 ? 3 : 2, C = new THREE.CatmullRomCurve3(P, false, 'centripetal'), Q = [], t2 = []; for (let i = 0; i <= n * k; i++) { Q.push(C.getPoint(i / (n * k))); t2.push(i / (n * k)); } P = Q; T = t2; n = P.length - 1; }
    let len = 0; const A = [0]; for (let i = 1; i <= n; i++) A.push(len += P[i].distanceTo(P[i - 1])); this.ini2(col, this.m, Math.max(len, r0 * 2, r1 * 2)); const es = this.es, R = Math.max(r0, r1), m0 = this.lados(seg, R * es), fl = m0 < 6 && R * es > .03, m = m0 < 6 && !fl ? 6 : m0, rep = Math.max(1, Math.round(TAU * R * this.us)), vs = Math.min(this.us, 28 / len), v0 = this.ov % 1;
    const tg = i => P[Math.min(n, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(); let t = tg(0), N = new V3(Math.abs(t.y) < .9 ? 0 : 1, Math.abs(t.y) < .9 ? 1 : 0, 0).cross(t).normalize(); const an = [], D = new V3();
    const poe = (c, r, N, B, t, nt, v) => { const b = this.nv; for (let j = 0; j <= m; j++) { const a = j / m * TAU, cs = Math.cos(a), sn = Math.sin(a); const x = N.x * cs + B.x * sn, y = N.y * cs + B.y * sn, z = N.z * cs + B.z * sn, k = Math.sqrt(Math.max(0, 1 - nt * nt)); this.v(c.x + x * r, c.y + y * r, c.z + z * r, x * k + t.x * nt, y * k + t.y * nt, z * k + t.z * nt, rep * j / m, v); } an.push(b); };
    for (let i = 0; i <= n; i++) { t = tg(i); N.addScaledVector(t, -N.dot(t)).normalize(); const B = t.clone().cross(N), r = lerp(r0, r1, T[i]); if (i === 0 && r * es > .006) { poe(P[0].clone().addScaledVector(t, -r * .3), r * .62, N, B, t, -.85, v0 - r * .4 * vs); } const sl = (r0 - r1) / len; poe(P[i], r, N, B, t, sl / Math.hypot(1, sl), v0 + A[i] * vs); if (i === n && r * es > .006) poe(P[n].clone().addScaledVector(t, r * .3), r * .62, N, B, t, .85, v0 + (len + r * .4) * vs); }
    for (let k = 0; k < an.length - 1; k++) for (let j = 0; j < m; j++) this.q(an[k] + j, an[k] + j + 1, an[k + 1] + j + 1, an[k + 1] + j, 1); const s = m >= 8 && m % 2 === 0 ? 2 : 1, z = []; for (let k = 0; k < an.length; k += k ? 2 : 1) z.push(an[k]); if (z[z.length - 1] !== an[an.length - 1]) z.push(an[an.length - 1]); for (let k = 0; k < z.length - 1; k++) for (let j = 0; j < m; j += s) this.q(z[k] + j, z[k] + j + s, z[k + 1] + j + s, z[k + 1] + j, 2);
    for (const [k, i, d] of [[an[0], 0, -1], [an[an.length - 1], n, 1]]) { t = tg(i); const b = this.nv; for (let j = 0; j < m; j++) { const p = (k + j) * 3; this.P.cabe(3); this.cru(k + j, t.x * d, t.y * d, t.z * d); } for (let j = 1; j < m - 1; j++) d > 0 ? this.y(b, b + j, b + j + 1, 3) : this.y(b, b + j + 1, b + j, 3); }
    return this;
  }
  cru(i, nx, ny, nz) { const k = this.nv, P = this.P.a, a = P[i * 3], b = P[i * 3 + 1], c = P[i * 3 + 2]; this.v(0, 0, 0, nx, ny, nz, .5, .5); const Q = this.P.a; Q[k * 3] = a; Q[k * 3 + 1] = b; Q[k * 3 + 2] = c; return k; } // repete um vértice com outra normal
  // peça de torno: perfil [[raio, altura], ...] com as quinas do perfil arredondadas
  torno(pts, seg, a0 = 0, al = TAU) {
    const es = this.es; let p = pts.map(q => [Math.max(0, q[0]), q[1]]).filter((q, i, A) => !i || Math.hypot(q[0] - A[i - 1][0], q[1] - A[i - 1][1]) > 1e-5); const o = [p[0]], lim = .012 / es;
    for (let i = 1; i < p.length - 1; i++) { const a = p[i - 1], b = p[i], c = p[i + 1], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), cs = ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) / (l1 * l2), an = Math.acos(clamp(cs, -1, 1)); if (an < .3 || b[0] < 1e-5) { o.push(b); continue; } const k = Math.min(l1 * .35, l2 * .35, an > 1 ? lim : lim * 4), A = [b[0] + (a[0] - b[0]) * k / l1, b[1] + (a[1] - b[1]) * k / l1], C = [b[0] + (c[0] - b[0]) * k / l2, b[1] + (c[1] - b[1]) * k / l2]; o.push(A); if (an > .8) o.push([(A[0] + C[0]) / 4 + b[0] / 2, (A[1] + C[1]) / 4 + b[1] / 2]); o.push(C); } if (p.length > 1) o.push(p[p.length - 1]);
    const R = Math.max(...o.map(q => q[0])), n1 = this.lados(seg, R * es), ch = al > TAU - .001, n0 = ch ? n1 >= 8 ? n1 + n1 % 2 : n1 : Math.max(3, Math.round(n1 * al / TAU)), fl = n1 < 6 ? 1 : 0, rep = Math.min(30, Math.max(1, Math.round(al * R * this.us))), m = o.length - 1, S = [], L = [0]; for (let i = 0; i < m; i++) { const dx = o[i + 1][0] - o[i][0], dy = o[i + 1][1] - o[i][1], l = Math.hypot(dx, dy); S.push([dy / l, -dx / l, l]); L.push(L[i] + l); } const vs = Math.min(this.us, 28 / L[m]), v0 = this.ov % 1; let an = [];
    const mk = this.marca(), ab = !this.luz && (o[0][0] > R * .04 || o[m][0] > R * .04) && !(o[0][0] === o[m][0] && o[0][1] === o[m][1]);
    for (let i = 0; i <= m; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(m - 1, i)], x = a[0] * a[2] + b[0] * b[2], y = a[1] * a[2] + b[1] * b[2], l = Math.hypot(x, y) || 1; an.push(this.anel(n0, o[i][0], o[i][1], x / l, y / l, rep, v0 + L[i] * vs, a0, al, fl)); } for (let i = 0; i < m; i++) this.tira(an[i], an[i + 1], n0, fl, 3); return ab ? this.avesso(mk) : this;
  }
  lathe(pts, col, x, y, z, seg = 10, rx, ry, rz, s = 1) { this.push(x || 0, y || 0, z || 0, ry || 0, rx || 0, rz || 0, s); const R = pts.reduce((m, p) => Math.max(m, p[0] * 2, Math.abs(p[1] - pts[0][1])), 0); this.ini2(col, this.m, R); this.torno(pts, seg); return this.pop(); }
  // superfície de grade f(i, j) -> V3 local, com normal suave; dir vira o lado de fora
  malha(f, ni, nj, tam, dir = 1, fecha, so) {
    const mk = this.marca();
    const Q = []; for (let j = 0; j <= nj; j++) for (let i = 0; i <= ni; i++) Q.push(f(i, j)); const w = ni + 1, D = (a, b) => new V3().subVectors(Q[a], Q[b]), b = this.nv; let len = 0; for (let i = 0; i < ni; i++) len += Q[i].distanceTo(Q[i + 1]); let alt = 0; for (let j = 0; j < nj; j++) alt += Q[j * w].distanceTo(Q[(j + 1) * w]); const u = fecha ? Math.max(1, Math.round(len * this.us)) : Math.min(28, len * this.us), v = Math.min(28, alt * this.us), ou = this.ou % 1, ov = this.ov % 1;
    for (let j = 0; j <= nj; j++) for (let i = 0; i <= ni; i++) { const k = j * w + i, a = i < ni ? k + 1 : fecha ? j * w + 1 : k, c = i > 0 ? k - 1 : fecha ? j * w + ni - 1 : k, d = j < nj ? k + w : k, e = j > 0 ? k - w : k, n = D(a, c).cross(D(d, e)).multiplyScalar(dir), p = Q[k]; if (n.lengthSq() < 1e-14) n.set(0, 1, 0); this.v(p.x, p.y, p.z, n.x, n.y, n.z, u * i / ni + ou, v * j / nj + ov); }
    const qd = (i, j, s, L) => { const a = b + j * w + i, c = a + s, d = a + w * s; dir > 0 ? this.q(a, c, d + s, d, L) : this.q(a, d, d + s, c, L); }; for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) qd(i, j, 1, 1); const s = ni % 2 === 0 && nj % 2 === 0 ? 2 : 1; for (let j = 0; j < nj; j += s) for (let i = 0; i < ni; i += s) qd(i, j, s, 2); return so || this.luz ? this : this.avesso(mk);
  }
  // manto com pregas: perfil [[raio, y], ...]
  robe(prof, col, { seg = 20, amp = .12, n = 7, sx = 1, sz = 1, a0 = 0, a1 = TAU, x = 0, y = 0, z = 0, in: inn = null, rag = 0 } = {}) {
    const S = Math.max(12, Math.round(Math.max(seg, n * 6 * (a1 - a0) / TAU) / 2) * 2), m = prof.length - 1, nj = m * 2, ch = a1 - a0 > TAU - .001, pr = t => { const i = Math.min(m - 1, Math.floor(t)), u = t - i, g = k => { const c = q => prof[clamp(q, 0, m)][k], a = c(i - 1), b = c(i), d = c(i + 1), e = c(i + 2); return m < 2 ? lerp(b, d, u) : .5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u); }; return [Math.max(0, g(0)), g(1)]; };
    const f = k => (i, jj) => { const j = jj / 2, a = lerp(a0, a1, i / S), [r, yy] = pr(j), q = 1 + Math.cos(a * n + j * .3) * amp * (1 - j / (prof.length - .5)), tr = i / S * seg % 2, rg = rag && jj === 0 ? rag * (tr < 1 ? tr : 2 - tr) : 0; return new V3(x + Math.sin(a) * r * q * sx * k, y + yy + rg, z + Math.cos(a) * r * q * sz * k); }; const tam = Math.abs(prof[m][1] - prof[0][1]) + prof[0][0]; this.ini2(col, this.m, tam); this.malha(f(1), S, nj, tam, 1, ch, !!inn && ch); if (inn) { this.ini2(inn, this.m, tam); this.malha(f(.95), S, nj, tam, -1, ch, ch); } return this;
  }
  // placa recortada, com a borda chanfrada
  chapa(pts, th, z0 = 0) {
    let p = pts.map(q => new THREE.Vector2(q[0], q[1])).filter((q, i, A) => q.distanceTo(A[(i + 1) % A.length]) > 1e-5); if (p.length < 3) return this; if (THREE.ShapeUtils.isClockWise(p)) p.reverse(); const n = p.length, es = this.es, s = this.us, ed = p.map((q, i) => p[(i + 1) % n].clone().sub(q)), le = ed.map(e => e.length()), no = ed.map((e, i) => new THREE.Vector2(e.y / le[i], -e.x / le[i])), c = th * es < .006 ? 0 : Math.min(th * .28, Math.min(...le) * .25, .012 / es), T = THREE.ShapeUtils.triangulateShape(p, []);
    const ins = p.map((q, i) => { const a = no[(i + n - 1) % n], b = no[i], k = 1 + a.dot(b); return new THREE.Vector2(q.x - (a.x + b.x) / Math.max(.4, k) * c, q.y - (a.y + b.y) / Math.max(.4, k) * c); }), ou = this.ou % 1, ov = this.ov % 1, mnx = Math.min(...p.map(q => q.x)), mny = Math.min(...p.map(q => q.y)), S = Math.min(s, 28 / Math.max(1e-6, Math.max(...p.map(q => q.x)) - mnx, Math.max(...p.map(q => q.y)) - mny)), cap = (z, nz) => { const b = this.nv; for (const q of ins) this.v(q.x, q.y, z, 0, 0, nz, (q.x - mnx) * S + ou, (q.y - mny) * S + ov); for (const t of T) nz > 0 ? this.y(b + t[0], b + t[1], b + t[2], 3) : this.y(b + t[0], b + t[2], b + t[1], 3); return b; };
    const A = cap(z0 + th, 1), B = cap(z0, -1); let u = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = no[(i + n - 1) % n], b = no[i], d = no[j], na = a.dot(b) > .75 ? a.clone().add(b).normalize() : b, nb = d.dot(b) > .75 ? d.clone().add(b).normalize() : b, k = this.nv, u1 = u + le[i] * S; this.v(p[i].x, p[i].y, z0 + c, na.x, na.y, 0, u % 24, 0); this.v(p[j].x, p[j].y, z0 + c, nb.x, nb.y, 0, u % 24 + u1 - u, 0); this.v(p[j].x, p[j].y, z0 + th - c, nb.x, nb.y, 0, u % 24 + u1 - u, th * s); this.v(p[i].x, p[i].y, z0 + th - c, na.x, na.y, 0, u % 24, th * s); this.q(k, k + 1, k + 2, k + 3, 3); if (c) { this.q(k + 3, k + 2, A + j, A + i, 3); this.q(k + 1, k, B + i, B + j, 3); } u = u1; } return this;
  }
  plate(pts, th, col, x, y, z, rx, ry, rz, s = 1) { this.push(x || 0, y || 0, z || 0, ry || 0, rx || 0, rz || 0, s); const X = pts.map(p => p[0]), Y = pts.map(p => p[1]); this.ini2(col, this.m, Math.max(Math.max(...X) - Math.min(...X), Math.max(...Y) - Math.min(...Y))); this.chapa(pts, th); return this.pop(); }
  geo(g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const q = g.parameters || {}, M = new THREE.Matrix4().multiplyMatrices(this.m, mtx(x, y, z, rx, ry, rz, sx, sy, sz)), mx = Math.max(sx, sy, sz);
    if (g.type === 'IcosahedronGeometry' || g.type === 'SphereGeometry') { const R = q.radius * mx * this.esc(); return this.esf(M.multiply(mtx(0, 0, 0, 0, 0, 0, q.radius)), col, R < .02 ? 2 : R < .12 ? 4 : R < .7 ? 6 : 8, 1); }
    if (g.type === 'CylinderGeometry' || g.type === 'ConeGeometry') { const rt = q.radiusTop || 0, rb = q.radiusBottom === undefined ? q.radius : q.radiusBottom; this.ini2(col, M, Math.max(q.height, rt * 2, rb * 2)); return this.cil(rt, rb, q.height, q.radialSegments, q.openEnded, q.thetaStart || 0, q.thetaLength === undefined ? TAU : q.thetaLength); }
    if (g.type === 'TorusGeometry') { this.ini2(col, M, (q.radius + q.tube) * 2); return this.rosca(q.radius, q.tube, q.arc, q.radialSegments, q.tubularSegments); }
    const mk = this.marca(), dob = () => this.luz ? this : this.avesso(mk); if (g.type === 'CircleGeometry') { this.ini2(col, M, q.radius * 2); const n = q.segments < 6 ? q.segments : Math.max(16, q.segments), b = this.nv, s = this.us; for (let i = 0; i < n; i++) { const a = i / n * TAU, X = Math.cos(a) * q.radius, Y = Math.sin(a) * q.radius; this.v(X, Y, 0, 0, 0, 1, (X + q.radius) * s, (Y + q.radius) * s); } for (let i = 1; i < n - 1; i++) this.y(b, b + i, b + i + 1, 3); return dob(); }
    const P = g.attributes.position, N = g.attributes.normal; if (!g.boundingSphere) g.computeBoundingSphere(); this.ini2(col, M, g.boundingSphere.radius * 2, P.count); const b = this.nv, s = this.us; for (let i = 0; i < P.count; i++) { const X = P.getX(i), Y = P.getY(i), Z = P.getZ(i), a = N.getX(i), c = N.getY(i), d = N.getZ(i), A = Math.abs(a), C = Math.abs(c), D = Math.abs(d), u = A > C && A > D ? [Z, Y] : C > D ? [X, Z] : [X, Y]; this.v(X, Y, Z, a, c, d, u[0] * s, u[1] * s); } const n = g.index ? g.index.count : P.count; for (let i = 0; i < n; i += 3) g.index ? this.y(b + g.index.getX(i), b + g.index.getX(i + 1), b + g.index.getX(i + 2), 3) : this.y(b + i, b + i + 1, b + i + 2, 3); return g.type === 'BoxGeometry' || g.type === 'ExtrudeGeometry' || g.type.endsWith('hedronGeometry') ? this : dob();
  }
  // peça pronta, modelada no Blender (modelos/pecas); as partes que brilham vão para g
  peca(nome, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, o = {}) {
    const D = PECAS.d[nome]; if (!D) { if (!PECAS.faltou[nome]) { PECAS.faltou[nome] = 1; console.warn('peça ' + nome + ' não existe'); } return this; } const M = new THREE.Matrix4().multiplyMatrices(this.m, Array.isArray(s) ? mtx(x, y, z, rx, ry, rz, ...s) : mtx(x, y, z, rx, ry, rz, s)); this.cola(D.b, M, o); if (D.g && o.g) o.g.cola(D.g, M, o.luz ? { ...o, tinta: o.luz } : o); return this;
  }
  // só a malha de longe, sem os pontos que ela não usa (para miniaturas)
  magra(D) { if (D.m) return D.m; const R = new Int32Array(D.n).fill(-1), F = D.F.map ? D.F : [], I = new Uint32Array(F.length), L = []; for (let i = 0; i < F.length; i++) { const v = F[i]; if (R[v] < 0) { R[v] = L.length; L.push(v); } I[i] = R[v]; } const t = (A, k) => { if (!A) return A; const q = new A.constructor(L.length * k); L.forEach((v, i) => { for (let j = 0; j < k; j++) q[i * k + j] = A[v * k + j]; }); return q; }; return D.m = { n: L.length, P: t(D.P, 3), N: t(D.N, 3), C: t(D.C, 4), U: t(D.U, 2), I, F: I }; }
  cola(D, M, o) {
    if (this.leve && D && D.n) D = this.magra(D); if (!D || !D.n) return; const b = this.nv, n = D.n; this.b0 = b; this.E = M.elements; const e = M.elements, det = M.determinant(); this.flip = det < 0; const sg = det < 0 ? -1 : 1, G = new THREE.Matrix3().getNormalMatrix(M).elements, P = this.P.cabe(n * 3), N = this.N.cabe(n * 4), p = D.P, q = D.N; let i = this.P.n, j = this.N.n;
    for (let k = 0; k < n; k++) { const x = p[k * 3], y = p[k * 3 + 1], z = p[k * 3 + 2]; P[i++] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[i++] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[i++] = e[2] * x + e[6] * y + e[10] * z + e[14]; const a = q[k * 3], c = q[k * 3 + 1], d = q[k * 3 + 2], X = G[0] * a + G[3] * c + G[6] * d, Y = G[1] * a + G[4] * c + G[7] * d, Z = G[2] * a + G[5] * c + G[8] * d, l = 127 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1); N[j] = Math.round(X * l); N[j + 1] = Math.round(Y * l); N[j + 2] = Math.round(Z * l); j += 4; }
    this.P.n = i; this.N.n = j; const t = o.tinta && new THREE.Color(o.tinta), T = t ? [t.r, t.g, t.b] : [1, 1, 1], V = o.tintas && Object.entries(o.tintas).reduce((q, [m, c]) => { const x = new THREE.Color(c); q[CAMADA[m]] = [x.r, x.g, x.b].map(Math.sqrt); return q; }, {}), jt = o.jit === 0 ? 1 : 1 + (this.r() - .5) * 2 * this.jit * .6;
    if (this.luz) { const C = this.C.cabe(n * 3), kk = 3 * (o.k || 1), h = this.C.n; for (let k = 0; k < n; k++) for (let m = 0; m < 3; m++) { const w = D.C[k * 4 + m] / 255; C[h + k * 3 + m] = w * w * 1.25 * kk * T[m]; } this.C.n += n * 3; }
    else { const C = this.C.cabe(n * 4), h = this.C.n; if (V) { for (let k = 0; k < n * 4; k += 4) { const f = V[D.C[k + 3]]; for (let m = 0; m < 3; m++) C[h + k + m] = f ? Math.min(255, D.C[k + m] * f[m]) : D.C[k + m]; C[h + k + 3] = D.C[k + 3]; } } else if (!t && jt === 1) C.set(D.C, h); else { const f = T.map(v => Math.sqrt(v * jt)); for (let k = 0; k < n * 4; k += 4) { const tz = t && o.so !== undefined && D.C[k + 3] !== CAMADA[o.so]; for (let m = 0; m < 3; m++) C[h + k + m] = Math.min(255, D.C[k + m] * (tz ? 1 : f[m])); C[h + k + 3] = D.C[k + 3]; } } this.C.n += n * 4; }
    this.U.cabe(n * 2).set(D.U, this.U.n); this.U.n += n * 2; this.nv += n; this.lista(this.I, D.I); this.lista(this.F, D.F);
  }
  copa(i, r, cor, x, y, z, sx, sy, sz) { this.peca(i & 1 ? 'copa_a' : 'copa_b', x, y, z, 0, i * 2.1 + x, 0, [r * sx, r * sy, r * sz], { tinta: cor }); return this; } // tufo de folhas
  build() {
    const g = new THREE.BufferGeometry(), n = this.nv, f = this.F.n + this.F0.n; g.setAttribute('position', new THREE.BufferAttribute(this.P.a.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.N.a.slice(0, n * 4), 4, true));
    if (this.luz) g.setAttribute('color', new THREE.BufferAttribute(this.C.a.slice(0, n * 3), 3)); else { g.setAttribute('color', new THREE.BufferAttribute(this.C.a.slice(0, n * 4), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(this.U.a.slice(0, n * 2), 2, true)); }
    const T = n < 65535 ? Uint16Array : Uint32Array, X = new T(this.I.n + f + this.S0.n); let o = 0; for (const M of [this.I, this.F0, this.F, this.S0]) { X.set(M.a.subarray(0, M.n), o); o += M.n; } g.setIndex(new THREE.BufferAttribute(X, 1)); g.userData.lod = { p: [0, this.I.n], l: [this.I.n, f], s: [this.I.n + this.F0.n, this.F.n + this.S0.n] }; g.setDrawRange(0, this.I.n); return g;
  }
}
/* perto usa a malha inteira; longe e na sombra, a leve (é só outro pedaço da mesma lista de triângulos) */
const LOD = {
  poe(m, d = 6) { if (!m.geometry.userData.lod) return m; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); m.userData.ld = d; m.onBeforeShadow = LOD.som; m.onBeforeRender = LOD.ve; return m; },
  som(r, o, c, sc, g) { g.setDrawRange(...g.userData.lod.s); },
  ve(r, s, c, g) { const L = g.userData.lod, q = LOD.v || (LOD.v = new V3()); q.setFromMatrixPosition(c.matrixWorld); this.worldToLocal(q); const e = this.matrixWorld.elements, d = g.boundingBox.distanceToPoint(q) * Math.hypot(e[0], e[1], e[2]), lg = d > (L.lg ? this.userData.ld * .85 : this.userData.ld); L.lg = lg; g.setDrawRange(...(lg ? L.l : L.p)); }
};
const PECAS = {
  d: {}, faltou: {},
  async textura(nome, u) { // recorta a folha de materiais em camadas de 512
    const im = await MODELOS.foto(nome), T = 512, C = Math.round(im.width / T), n = MATN.length, a = new Uint8Array(T * T * 4 * n), c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d', { willReadFrequently: true });
    for (let i = 0; i < n; i++) { x.drawImage(im, i % C * T, (i / C | 0) * T, T, T, 0, 0, T, T); a.set(x.getImageData(0, 0, T, T).data, i * T * T * 4); } if (im.close) im.close();
    const t = new THREE.DataArrayTexture(a, T, T, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = u === TEXM.cor ? 8 : 2; t.generateMipmaps = true; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; }; u.value = t; // depois de ir para a placa de vídeo, solta a cópia
  },
  async pecas(arq = 'pecas.json') { // um arquivo só, comprimido: cada número é a diferença para o anterior (feito em junta.py)
    const J = await (await MODELOS.arq(arq)).json(), s = atob(J.d), Z = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) Z[i] = s.charCodeAt(i); const B = new Uint8Array(await new Response(new Blob([Z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    let o = 0; const [Pl, Ph, Ul, Uh, Il, Ih, Fl, Fh, Nn, Cc, Tt] = J.t.map(n => { const r = { a: B.subarray(o, o + n), i: 0 }; o += n; return r; }), v16 = (L, H, n) => { let v = 0; const r = new Uint16Array(n); for (let i = 0; i < n; i++) r[i] = v = (v + L.a[L.i++] + (H.a[H.i++] << 8)) & 65535; return r; }, v8 = (S, n) => { let v = 0; const r = new Uint8Array(n); for (let i = 0; i < n; i++) r[i] = v = (v + S.a[S.i++]) & 255; return r; };
    for (const k in J.m) { const D = this.d[k] = {}; for (const w in J.m[k]) { const [n, ni, nf, lo, hi] = J.m[k][w], P = new Float32Array(n * 3), N = new Int8Array(n * 3), C = new Uint8Array(n * 4), U = new Int16Array(n * 2), I = new Uint16Array(ni); for (let c = 0; c < 3; c++) { const a = v16(Pl, Ph, n), e = (hi[c] - lo[c]) / 65535; for (let i = 0; i < n; i++) P[i * 3 + c] = lo[c] + a[i] * e; } for (let c = 0; c < 2; c++) { const a = v16(Ul, Uh, n); for (let i = 0; i < n; i++) U[i * 2 + c] = a[i] << 16 >> 16; }
      let m = 0; for (let i = 0; i < ni; i++) { const e = Il.a[Il.i++] + (Ih.a[Ih.i++] << 8), v = I[i] = (m - e) & 65535; if (v >= m) m = v + 1; } const F = v16(Fl, Fh, nf); for (let c = 0; c < 3; c++) { const a = v8(Nn, n); for (let i = 0; i < n; i++) N[i * 3 + c] = a[i] << 24 >> 24; } for (let c = 0; c < 3; c++) { const a = v8(Cc, n); for (let i = 0; i < n; i++) C[i * 4 + c] = a[i]; } for (let i = 0; i < n; i++) C[i * 4 + 3] = Tt.a[Tt.i++]; D[w] = { n, P, N, U, C, I, F }; } }
    for (const k in J.x || {}) this.d[k].b.W = Uint8Array.from(atob(J.x[k]), c => c.charCodeAt(0)); // quanto cada ponto acompanha a queixada
  },
  async tenta(f) { for (let i = 0; ; i++) try { return await f(); } catch (e) { console.warn('peças:', e.message); if (i > 2) return; await new Promise(r => setTimeout(r, 700 * (i + 1))); } },
  carrega() { return Promise.all([this.tenta(() => this.pecas()).then(() => this.tenta(() => this.pecas('bocas.json'))).then(() => this.tenta(() => this.pecas('salas.json'))).then(() => this.tenta(() => this.pecas('espolios.json'))).then(() => this.tenta(() => this.pecas('novos.json'))), this.tenta(() => this.textura('materiais_cor.webp', TEXM.cor)), this.tenta(() => this.textura('materiais_rel.webp', TEXM.rel))]); }
};
/* ===== Materiais ===== */
const TEXM = (() => { const n = MATN.length, f = (r, g, b) => { const a = new Uint8Array(n * 4); for (let i = 0; i < n; i++) a.set([r, g, b, 255], i * 4); const t = new THREE.DataArrayTexture(a, 1, 1, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; }; return { cor: { value: f(128, 128, 128) }, rel: { value: f(128, 128, 200) } }; })();
const PARM = MATN.map(k => new THREE.Vector4(MATS[k][1], MATS[k][2], MATS[k][3], 0));
const GL_REL = 'precision highp sampler2DArray;uniform sampler2DArray tCor,tRel;uniform vec4 parM[' + MATN.length + '];in vec2 vU;flat in float vL;\nvec3 relevo(vec3 N,vec3 P,vec3 t){vec3 a=dFdx(P),b=dFdy(P);vec2 s=dFdx(vU),q=dFdy(vU);vec3 e=cross(b,N),f=cross(N,a),T=e*s.x+f*q.x,B=e*s.y+f*q.y;float d=max(dot(T,T),dot(B,B));if(d<1e-20)return N;float k=inversesqrt(d);return normalize(T*(t.x*k)+B*(t.y*k)+N*t.z);}\n', GL_VT = 'out vec2 vU;flat out float vL;\n';
/* luz mais barata nos objetos do cenário: brilho por uma conta mais curta, e sem calcular sombra em face virada para o outro lado (medido: 8% menos por quadro) */
{ const C = THREE.ShaderChunk, tr = (k, a, b) => { if (!C[k].includes(a)) console.warn('luz: trecho mudou em ' + k); C[k] = C[k].split(a).join(b); };
  tr('lights_fragment_begin', '( directLight.visible && receiveShadow )', '( directLight.visible && receiveShadow && dot(geometryNormal,directLight.direction)>0. )');
  tr('lights_physical_pars_fragment', 'reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );', `
#ifdef OBOLO
  vec3 hh=normalize(directLight.direction+geometryViewDir);float nh=saturate(dot(geometryNormal,hh)),lh=saturate(dot(directLight.direction,hh)),a1=material.roughness*material.roughness,a2=a1*a1,dd=nh*nh*(a2-1.)+1.;
  reflectedLight.directSpecular+=irradiance*material.specularColor*(a2/(12.566*dd*dd*max(.1,lh*lh)*(a1+.5)));
#else
  reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
#endif`); }
const litHook = s => {
  s.uniforms.tCor = TEXM.cor; s.uniforms.tRel = TEXM.rel; s.uniforms.parM = { value: PARM };
  s.vertexShader = GL_VT + s.vertexShader.replace('#include <color_vertex>', 'vColor=vec4(color.rgb*color.rgb*1.25,1.);vL=floor(color.a*255.+.5);vU=uv*32.;');
  s.fragmentShader = '#define OBOLO\n' + GL_REL + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec3 uvL=vec3(vU,vL);vec3 mC=texture(tCor,uvL).rgb,mR=texture(tRel,uvL).rgb;vec4 mP=parM[int(vL+.5)];diffuseColor.rgb*=mC*mC*4.;')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(mR.b,.12,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mP.x*.45;')
    .replace('#include <normal_fragment_maps>', 'normal=relevo(normal,-vViewPosition,vec3((mR.xy*2.-1.)*mP.z*1.15,1.));').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor*=mP.y;material.specularF90*=min(1.,mP.y);');
  // dentro do abismo a rocha escurece até sumir, por cima da neblina da cena (js/abismo.js)
  s.uniforms.abR = ABIS_U.abR; s.vertexShader = 'out vec3 vPz;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvPz=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = 'in vec3 vPz;\n' + ABIS_GL + '\n' + s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif(vPz.y<-1.5)gl_FragColor.rgb*=1.-(1.-fAb(vPz.xz))*smoothstep(1.5,8.,-vPz.y);');
  REAL.leva(s); if (VIS.real) VIS.real.tinta(s); else if (!POL.nao) POL.tinta(s); // acabamento de cada versão (js/realista.js e js/polido.js)
};
// luz que não chega num ponto (longe, de costas ou na sombra) não entra na conta: a imagem é a mesma e o quadro sai mais rápido

const MAT = { novo(o = {}) { const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.FrontSide, shadowSide: THREE.FrontSide, roughness: .8, metalness: 0, ...o }); m.onBeforeCompile = litHook; m.customProgramCacheKey = () => 'obolo-mat'; return m; }, glow: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }) };
MAT.lit = MAT.novo();
// chão, parede e teto enchem a tela: a mesma textura e o mesmo relevo, com uma conta de luz mais curta (o brilho é um só, simples)
MAT.chao = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.FrontSide, shadowSide: THREE.FrontSide }); MAT.chao.customProgramCacheKey = () => 'obolo-chao';
MAT.chao.onBeforeCompile = s => {
  litHook(s); s.fragmentShader = s.fragmentShader.replace('#include <lights_lambert_pars_fragment>', THREE.ShaderChunk.lights_lambert_pars_fragment.replace('struct LambertMaterial {', 'float chR,chE;\nstruct LambertMaterial {').replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', 'float chN=max(0.,1.-chR*(1.-dot(geometryNormal,normalize(directLight.direction+geometryViewDir))));chN*=chN;reflectedLight.directDiffuse+=irradiance*(BRDF_Lambert(material.diffuseColor)+chE*chN*chN);'))
    .replace('#include <lights_lambert_fragment>', '#include <lights_lambert_fragment>\nfloat ch2=max(mR.b,.16);ch2*=ch2;ch2*=ch2;chR=min(2.88/ch2,400.);chE=chR*.0021*mP.y;chR*=.18;');
};
// fantasma: só o contorno acende. Primeiro marca a frente (vultoZ), depois pinta, para não ver uma parte através da outra
MAT.vultoZ = new THREE.MeshBasicMaterial({ colorWrite: false });
MAT.vulto = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthFunc: THREE.LessEqualDepth, blending: THREE.AdditiveBlending, vertexColors: true, uniforms: { t: TIME },
  vertexShader: 'varying vec3 c,n,p;varying float y;void main(){c=color.rgb*color.rgb*1.25;n=normalMatrix*normal;y=position.y;vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*q;}',
  fragmentShader: 'varying vec3 c,n,p;varying float y;uniform float t;void main(){vec3 N=normalize(n),V=normalize(-p);float f=1.-abs(dot(N,V)),l=max(0.,dot(N,normalize(vec3(-.4,.8,.45))));vec3 k=mix(vec3(.2,.62,.95),vec3(.75,.93,1.),f);gl_FragColor=vec4(k*c*(.10+l*.24+f*f*.75)*(.42+.58*smoothstep(-.05,.75,y))*(.9+.1*sin(t*2.+y*5.))*exp(p.z*.012),1.);}' });
// mãos e objetos segurados têm luz própria, para a lanterna colada na câmera não estourar a imagem
MAT.view = new THREE.ShaderMaterial({ vertexColors: true, side: THREE.FrontSide, uniforms: { a: { value: .5 }, w: { value: new THREE.Color('#ffd0a0') }, tCor: TEXM.cor, tRel: TEXM.rel, parM: { value: PARM } },
  vertexShader: GL_VT + 'varying vec3 c,n,p;void main(){c=color.rgb*color.rgb*1.25;vL=floor(color.a*255.+.5);vU=uv*32.;n=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*q;}',
  fragmentShader: GL_REL + 'varying vec3 c,n,p;uniform float a;uniform vec3 w;void main(){vec3 m=normalize(n)*(gl_FrontFacing?1.:-1.),u=vec3(vU,vL),k=texture(tCor,u).rgb,e=texture(tRel,u).rgb;vec4 q=parM[int(vL+.5)];m=relevo(m,p,vec3((e.xy*2.-1.)*q.z*1.15,1.));vec3 V=normalize(-p),L=normalize(vec3(-.35,.8,.5)),H=normalize(L+V),R=normalize(vec3(.8,.1,-.4)),b=c*k*k*4.;float d=max(0.,dot(m,L)),r=max(0.,dot(m,R)),g=max(.12,e.b),z=2./(g*g*g*g)-1.,s=pow(max(0.,dot(m,H)),min(z,300.))*(min(z,300.)+8.)*.012*q.y;vec3 F=mix(vec3(.5),b*2.4,min(1.,q.x*2.));gl_FragColor=vec4(b*(1.-q.x*.35)*(vec3(.16,.13,.2)+w*(.12+d*.78)*a+vec3(.12,.3,.32)*r*.6)+F*(w*s*a*.8+vec3(.1,.24,.26)*pow(r,4.)*q.x),1.);}' });
const swapMat = (o, view) => o.traverse(m => { if (!m.isMesh) return; if (view && m.material === MAT.lit) m.material = MAT.view; else if (!view && m.material === MAT.view) m.material = MAT.lit; m.castShadow = m.receiveShadow = !view && m.material === MAT.lit; });
// cria um grupo a partir de uma função que desenha em dois construtores: iluminado (b) e brilhante (g)
function make(fn, lit = MAT.lit, glow = MAT.glow) {
  const b = new Builder(), g = new Builder(.02), G = new THREE.Group(); g.k = 2.4; fn(b, g);
  if (b.nv) { const m = LOD.poe(new THREE.Mesh(b.build(), lit)); m.castShadow = m.receiveShadow = true; G.add(m); }
  if (g.nv) G.add(new THREE.Mesh(g.build(), glow));
  return G;
}
