'use strict';
/* ===== Gritos do susto forte: feitos amostra por amostra, sem baixar nada =====
   Uma garganta de mentira (pulsos + ressonâncias da boca) que falha, raspa e satura como um grito de verdade.
   O ouvido trata como perigo o som que treme entre 30 e 150 vezes por segundo: é essa aspereza que assusta. */
const GRITOS = {
  SR: 32000, B: {}, pronto: false,
  acaso(s) { s = s >>> 0 || 7; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  linha(P, t) { if (t <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (t < P[i][0]) { const a = P[i - 1], b = P[i], k = (t - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * k; } return P[P.length - 1][1]; },
  // filtro que deixa passar uma faixa (uma "ressonância")
  faixa(f, q) { const w = 2 * Math.PI * Math.min(f, 15000) / this.SR, al = Math.sin(w) / (2 * q), a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return x => { const y = b0 * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; },
  // f: altura no tempo; tam: tamanho da boca (menor que 1 = bicho grande); sub: rouquidão; asp: aspereza; ar: sopro
  voz(o, R) {
    const SR = this.SR, n = o.d * SR | 0, X = new Float32Array(n), T = o.tam || 1, F = (o.F || [[820, 4, .7], [1450, 5, 1], [2900, 5, 1.5], [3900, 6, 1.1]]).map(([f, q, g]) => [this.faixa(f * T, q), g]), [vr, vd] = o.vib || [7, .02], sub = o.sub ?? .35, asp = o.asp ?? .6, ar = (o.ar ?? .25) * .55, jit = o.jit ?? .05, sat = o.sat || 3; let fi = 0, par = 1, ga = 1, j = 0, ja = 0, jb = 0, jn = 0, ra = 0, rf = 70, hp = 0, hx = 0, h2 = 0, hy = 0; const co = 1 - Math.min(.5, 6.283 * (o.corte ?? 750 * T) / SR);
    for (let i = 0; i < n; i++) {
      const t = i / SR; if (jn-- <= 0) { jn = SR / 85 | 0; ja = jb; jb = (R() * 2 - 1) * jit; if (R() < .02) jb *= 3; rf = 48 + R() * 62; } j = jb + (ja - jb) * jn / (SR / 85);
      const f = this.linha(o.f, t) * (1 + j + Math.sin(t * vr * 6.283) * vd); fi += f / SR; if (fi >= 1) { fi -= 1; par = -par; ga = (par > 0 ? 1 : 1 - sub) * (1 - .35 * R()); }
      const g = (Math.pow(1 - fi, 3.2) - .24) * ga; ra += rf / SR * 6.283; const br = (R() * 2 - 1) * ar * (.35 + (fi < .4 ? 1 : 0)), s = g + br; let y = 0; for (const [q, k] of F) y += q(s) * k; hp = .86 * (hp + s - hx); hx = s; y = y * 2.6 + hp * .3; h2 = co * (h2 + y - hy); hy = y; const m = .5 + .5 * Math.sin(ra);
      X[i] = Math.tanh(h2 * sat) * (1 - asp * m * m * (3 - 2 * m)) * (o.e ? this.linha(o.e, t) : 1);
    } return X;
  },
  // batida grave + estalo + violinos arranhando em nota errada: o soco que abre o susto
  soco(o, R) {
    const SR = this.SR, n = o.d * SR | 0, X = new Float32Array(n), V = []; for (let i = 0; i < 15; i++) V.push([(o.b || 420) * Math.pow(2, R() * 2.7), R(), .94 + R() * .12, .5 + R()]); const p = this.faixa(1900, .5), q = this.faixa(900, .8); let gr = 0;
    for (let i = 0; i < n; i++) { const t = i / SR; gr += (30 + 95 * Math.exp(-t * 9)) / SR; let c = 0; for (const v of V) { v[1] += v[0] * (1 + (v[2] - 1) * t * 1.6) / SR; v[1] -= v[1] | 0; c += (v[1] * 2 - 1) * v[3]; } const r = R() * 2 - 1, cr = r * Math.exp(-t * 130) * 1.5 + q(r) * Math.exp(-t * 16) * 1.6; X[i] = Math.tanh(p(c * .3 + r * .35) * (.62 + .38 * Math.sin(t * 107)) * Math.exp(-t * (o.k || 1.7)) * 1.7 + cr) * (o.agudo ?? .75) + Math.tanh(Math.sin(gr * 6.283) * Math.exp(-t * (o.fim || 5)) * 2.2) * .8; } return X;
  },
  // estalos de osso com carne molhada por baixo
  osso(d, R) { const SR = this.SR, n = d * SR | 0, X = new Float32Array(n), m = this.faixa(240, 1.2); for (let i = 0; i < n; i++) { const t = i / SR; X[i] = m(R() * 2 - 1) * (.5 + .5 * Math.sin(t * 61 + Math.sin(t * 23) * 3)) * Math.exp(-t * 4) * 2.4; } const Q = 11 + R() * 6 | 0; for (let j = 0; j < Q; j++) { const a = Math.pow(R(), 1.4) * d * .75 * SR | 0, f = this.faixa(700 + R() * 2900, 5 + R() * 8), g = .7 + R() * 1.5, k = 70 + R() * 160; for (let i = 0; i < SR * .07 && a + i < n; i++) X[a + i] += f((R() * 2 - 1) * Math.exp(-i / SR * k)) * g * 5; } for (let i = 0; i < n; i++) X[i] = Math.tanh(X[i] * 1.5); return X; },
  // respiração rouca colada na orelha: puxa o ar e solta raspando
  folego(R) { const SR = this.SR, n = 2.5 * SR | 0, X = new Float32Array(n), A = [this.faixa(620, 2), this.faixa(1650, 3), this.faixa(2900, 3)]; let ph = 0, g = 0; for (let i = 0; i < n; i++) { const t = i / SR, dentro = t < 1.05, e = dentro ? Math.pow(Math.sin(Math.min(1, t / 1.05) * Math.PI), 1.4) * .75 : Math.pow(Math.max(0, Math.sin((t - 1.12) / 1.38 * Math.PI)), .7); ph += (dentro ? 0 : 24 + 9 * Math.sin(t * 5)) / SR; if (ph > 1) { ph -= 1; g = .6 + R() * .8; } const r = R() * 2 - 1, s = r * (dentro ? 1 : .55 + 1.1 * g * Math.exp(-ph * 9)); X[i] = Math.tanh((A[0](s) + A[1](s) * (dentro ? 1.2 : .7) + A[2](s) * .5) * 2.6) * e; } return X; },
  // o ouvido depois da pancada: apito que vai sumindo
  zumbe(R) { const SR = this.SR, n = 3 * SR | 0, X = new Float32Array(n); let a = 0, b = 0; for (let i = 0; i < n; i++) { const t = i / SR; a += 4310 / SR; b += 4337 / SR; X[i] = (Math.sin(a * 6.283) + Math.sin(b * 6.283)) * .5 * Math.min(1, t * 8) * Math.exp(-t * 1.5); } return X; },
  // junta camadas [som, volume, atraso] e corta seco no fim
  junta(d, C) { const n = d * this.SR | 0, X = new Float32Array(n); for (const [S, v, a = 0] of C) { const o = a * this.SR | 0; for (let i = 0; i < S.length && i + o < n; i++) X[i + o] += S[i] * v; } let m = 0; for (let i = 0; i < n; i++) { X[i] = Math.tanh(X[i] * .8); m = Math.max(m, Math.abs(X[i])); } const F = this.SR * .03 | 0; for (let i = 0; i < n; i++) X[i] *= .97 / m * Math.min(1, (n - i) / F); return X; },
  // estalinhos rápidos (patas, chocalho de osso)
  chia(d, r0, r1, f, R) { const SR = this.SR, n = d * SR | 0, X = new Float32Array(n), q = this.faixa(f, 6), q2 = this.faixa(f * 1.9, 7); let ph = 0, e = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (r0 + (r1 - r0) * t / d) * (1 + (R() - .5) * .2) / SR; if (ph > 1) { ph -= 1; e = .6 + R() * .7; } const s = (R() * 2 - 1) * e * Math.exp(-ph * 14); X[i] = Math.tanh((q(s) + q2(s)) * 9); } return X; },
  // pedra e metal raspando
  metal(d, b, R) { const SR = this.SR, n = d * SR | 0, X = new Float32Array(n), P = [1, 1.41, 2.09, 2.74, 3.93, 5.2].map(k => [b * k * (1 + (R() - .5) * .03), R()]), q = this.faixa(b * 3.1, .7); let j = 0; for (let i = 0; i < n; i++) { const t = i / SR; if (i % 350 === 0) j = (R() - .5) * .09; let s = 0; for (const p of P) { p[1] += p[0] * (1 + j + .25 * Math.sin(t * 3)) / SR; p[1] -= p[1] | 0; s += p[1] * 2 - 1; } X[i] = Math.tanh(q(s + (R() * 2 - 1) * 1.6) * (.6 + .4 * Math.sin(t * 380)) * 1.8); } return X; },
  RECEITA: {
    noiva: (g, R, d) => [[g.voz({ d, f: [[0, 820], [.09, 1290], [.55, 1180], [d, 640]], tam: 1.06, sub: .25, asp: .62, ar: .3, vib: [8, .03] }, R), .8], [g.voz({ d, f: [[0, 410], [.09, 640], [d, 300]], tam: .74, sub: .6, asp: .75 }, R), .5], [g.voz({ d, f: [[0, 1640], [.12, 2320], [d, 1500]], tam: 1.3, asp: .5, ar: .5 }, R), .28, .02]],
    bruxa: (g, R, d) => [[g.voz({ d, f: [[0, 560], [.07, 1080], [.22, 860], [.36, 1220], [.5, 930], [.66, 1130], [d, 520]], tam: 1, sub: .55, asp: .72, jit: .09 }, R), .85], [g.voz({ d, f: [[0, 250], [.1, 430], [d, 190]], tam: .78, sub: .7, asp: .8 }, R), .5]],
    gorgona: (g, R, d) => [[g.voz({ d, f: [[0, 480], [.1, 930], [.6, 840], [d, 360]], tam: .95, sub: .4, asp: .7, ar: .5 }, R), .7], [g.voz({ d, f: [[0, 90], [d, 60]], tam: 2.1, ar: 1.6, asp: .85, sub: .2, F: [[2600, 2, 1], [3900, 2, 1], [5200, 2, .8]] }, R), .62]],
    tecela: (g, R, d) => [[g.voz({ d, f: [[0, 900], [.08, 1560], [.5, 1380], [d, 760]], tam: 1.12, sub: .5, asp: .7, jit: .08 }, R), .68], [g.chia(d, 34, 66, 2100, R), .7], [g.voz({ d, f: [[0, 210], [d, 130]], tam: .7, asp: .85 }, R), .42]],
    vampiro: (g, R, d) => [[g.voz({ d, f: [[0, 230], [.08, 450], [.5, 390], [d, 140]], tam: .82, sub: .6, asp: .8, jit: .07 }, R), .85], [g.voz({ d: d * .8, f: [[0, 2500], [.1, 3150], [d * .8, 1900]], tam: 1.5, asp: .7, ar: .4 }, R), .34, .03]],
    carrasco: (g, R, d) => [[g.voz({ d, f: [[0, 95], [.1, 178], [.6, 150], [d, 58]], tam: .6, sub: .65, asp: .85, ar: .4, sat: 4 }, R), 1], [g.voz({ d, f: [[0, 190], [.1, 360], [d, 120]], tam: .72, sub: .5, asp: .8 }, R), .5]],
    sosia: (g, R, d) => [[g.voz({ d, f: [[0, 300], [.05, 940], [.21, 420], [.24, 1180], [.45, 700], [.48, 1300], [d, 380]], tam: .98, sub: .6, asp: .7, jit: .1 }, R), .75], [g.voz({ d, f: [[0, 150], [.1, 290], [d, 90]], tam: .66, sub: .7, asp: .85 }, R), .62], [g.chia(d, 22, 48, 1500, R), .38]],
    lobisomem: (g, R, d) => [[g.voz({ d, f: [[0, 82], [.1, 158], [.5, 136], [d, 55]], tam: .56, sub: .7, asp: .9, ar: .6, sat: 4.5 }, R), 1], [g.voz({ d, f: [[0, 330], [.1, 610], [d, 210]], tam: .8, sub: .6, asp: .85, ar: .5 }, R), .5]],
    anjo: (g, R, d) => [[g.metal(d, 560, R), .7], [g.voz({ d, f: [[0, 640], [.06, 1130], [d, 880]], tam: .9, sub: .3, asp: .75, ar: .4 }, R), .6], [g.voz({ d, f: [[0, 130], [d, 70]], tam: .6, asp: .85 }, R), .5]],
    cavaleiro: (g, R, d) => [[g.voz({ d, f: [[0, 620], [.1, 1180], [.5, 1010], [d, 380]], tam: .84, sub: .4, asp: .55, vib: [13, .13], ar: .4 }, R), .72], [g.voz({ d, f: [[0, 80], [.1, 165], [d, 60]], tam: .55, sub: .6, asp: .88, sat: 4 }, R), .8]],
    esqueleto: (g, R, d) => [[g.voz({ d, f: [[0, 340], [.07, 780], [.5, 620], [d, 210]], tam: 1.08, sub: .7, asp: .8, jit: .1, ar: .45 }, R), .75], [g.chia(d, 26, 15, 1250, R), .7]],
    sopravela: (g, R, d) => [[g.voz({ d, f: [[0, 1050], [.07, 1980], [.3, 1500], [.42, 2150], [d, 1100]], tam: 1.36, sub: .5, asp: .7, jit: .09 }, R), .75], [g.voz({ d, f: [[0, 240], [.08, 400], [d, 170]], tam: .8, sub: .7, asp: .85 }, R), .6]]
  },
  // dois gritos por monstro (nunca o mesmo seguido), cada um com o soco na frente
  faz(k, i) { const R = this.acaso(k.length * 977 + k.charCodeAt(0) * 131 + k.charCodeAt(2) * 17 + i * 7919), d = 1.35, C = this.RECEITA[k](this, R, d); return this.junta(d, [...C.map(([s, v, a]) => [s, v, (a || 0) + .004]), [this.soco({ d, b: 520 + R() * 260, agudo: .8, k: 2.6 }, R), .62]]); },
  LISTA() { const L = []; for (const k in this.RECEITA) L.push([k + '0', () => this.faz(k, 0)], [k + '1', () => this.faz(k, 1)]); const R = this.acaso(99); L.unshift(['osso0', () => this.osso(.5, R)], ['osso1', () => this.osso(.75, R)], ['folego', () => this.folego(R)], ['zumbe', () => this.zumbe(R)], ['soco', () => this.soco({ d: 1.4, b: 300, agudo: .5, fim: 3 }, R)]); return L; },
  // faz tudo aos pedacinhos enquanto a pessoa ainda está no menu
  prepara() { if (this.fila) return; const L = this.fila = this.LISTA(), passo = () => { const q = L.shift(); if (!q) { this.pronto = true; return; } if (!this.B[q[0]]) this.B[q[0]] = q[1](); setTimeout(passo, 30); }; setTimeout(passo, 1500); },
  pega(n) { if (!this.B[n]) { const q = this.LISTA().find(a => a[0] === n); if (!q) return null; this.B[n] = q[1](); } return this.B[n]; }
};
