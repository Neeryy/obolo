'use strict';
/* ===== TRILHA: música e ambiente de cada lugar, passos, sussurros e barulhos ao longe =====
   A música sobe quando algo se aproxima, some quando está perto demais e volta com tudo na perseguição.
   Cada computador decide o seu: o sussurro que um ouviu o outro não ouviu. As regras dos monstros não passam por aqui. */

/* ----- passos: o som do chão de verdade ----- */
const PASSOS = {
  n: 0, ult: -9, prox: 20, proxS: 60, segue: 0, vinha: false, q: [],
  // [som, metros por passo, volume, alcance]. Anjo, cavaleiro, esqueleto e carrasco já fazem o próprio barulho quando andam
  BICHO: { vampiro: ['mp_vampiro', 1.5, .8, 7], lobisomem: ['mp_lobo', 1.35, .9, 8], gorgona: ['ar_cobra', 1.7, .8, 8], bruxa: ['mp_bruxa', 1.25, .75, 7], noiva: ['mp_noiva', 1.1, .85, 8], sopravela: ['mp_sopra', .8, .8, 7] },
  chao(X, Z) {
    const L = G.L; if (!L || !L.at) return 'pedra'; try {
      if (L.noPorao && L.noPorao(X, Z) || L.at(X, Z) === BOAT) return 'conves'; if (L.mt && L.noMato && L.noMato(X, Z)) return 'folha';
      const i = L.i(L.gx(X), L.gz(Z)), k = L.kind[i], b = L.bio || G.bio, R = L.rid[i] >= 0 ? L.rooms[L.rid[i]] : null, t = R && R.tag, em = (...a) => a.includes(t);
      if (k === 3) return 'marmore'; if (k === 2) return b === 'vale' ? 'madeira' : 'pedra'; if (t && NOVAS[t]) return NOVAS[t].som;
      if (L.ub[i] && b === 'vale') return em('cozinha', 'adega') ? 'pedra' : 'madeira'; if (L.ub[i] && b === 'ilha') return em('trofeus', 'galeria', 'escadaria') ? 'marmore' : 'pedra';
      if (b === 'porto') return i >= 18 * L.W ? 'conves' : 'pedra'; if (b === 'academia') return em('biblioteca', 'dormitorio', 'aula', 'trofeus') ? 'madeira' : em('estufa', 'patio') ? 'terra' : 'pedra';
      if (b === 'castelo') return em('quarto', 'biblioteca', 'jantar') ? 'madeira' : em('patio') ? 'neve' : em('baile', 'galeria', 'cais') ? 'marmore' : 'pedra';
      if (b === 'vale') return !R || em('milharal', 'cais') ? 'terra' : 'folha'; return em('templo', 'altar', 'patio', 'anfiteatro', 'labirinto') ? 'marmore' : 'areia';
    } catch (e) { return 'pedra'; }
  },
  em(at, o = {}) { return SOM.toca('pas_' + this.chao(at.x, at.z), { at, reach: 7, varia: .08, ...o }); },
  atras(d, l = 0) { const p = G.p.pos, y = G.p.yaw; return { x: p.x + Math.sin(y) * d + Math.cos(y) * l, z: p.z + Math.cos(y) * d - Math.sin(y) * l }; },
  meu(run, soft) {
    const p = G.p.pos, T = TRILHA.T; SOM.toca('pas_' + this.chao(p.x, p.z), { v: (run ? 1 : .62) * (soft ? .5 : 1), vel: run ? 1.04 : .97, varia: .08 }); this.n++; this.ult = T; if (!MEDO.pode()) return;
    // de vez em quando um segundo par de pés anda junto com o seu, um tiquinho atrasado
    if (this.segue > 0) { this.segue--; this.em(this.atras(2.7, .5), { delay: .2 + Math.random() * .05, v: .6 }); } else if (T > this.proxS && this.n > 6 && Math.random() < .03) { this.segue = 6 + Math.floor(Math.random() * 6); this.vinha = true; this.proxS = T + 100 + Math.random() * 90; }
  },
  passo(dt) {
    const T = TRILHA.T; if (this.n && T - this.ult > .62) { // você parou
      const andou = this.n; this.n = 0; if (MEDO.pode()) { if (this.vinha) { this.q.push([T + .1, 2.3]); this.vinha = false; this.segue = 0; } else if (andou > 6 && T > this.prox && Math.random() < .24) { this.prox = T + 38 + Math.random() * 40; const k = 2 + Math.floor(Math.random() * 2); for (let i = 0; i < k; i++) this.q.push([T + .05 + i * .46, 3.6 - i * .7]); } }
    }
    while (this.q.length && this.q[0][0] < T) { const [, d] = this.q.shift(); if (MEDO.pode()) this.em(this.atras(d), { v: .85 }); }
  },
  bicho(m, dt) {
    if (!SOM.on || m.sum || !G.L) return; const x = m.pos.x, z = m.pos.z, a = m.pz || (m.pz = { x, z, d: 0 }), h = Math.hypot(x - a.x, z - a.z); a.x = x; a.z = z; if (h > 2 || !m.moving || m.stun > 0) return;
    let B = this.BICHO[m.k]; const falso = m.k === 'sosia' && !m.ato; if (falso) B = this.FALSO; if (!B) return; if ((a.d += h) < B[1]) return; a.d = 0; const d = Math.hypot(x - SND.ear.x, z - SND.ear.z); if (d > 30) return;
    const o = { at: { x, z }, reach: B[3], v: B[2] * clamp(.65 + (m.speed || 2) * .08, .7, 1.25), varia: .08 }; if (falso) this.em(o.at, o); else SOM.toca(B[0], o);
  },
  FALSO: ['', 1.75, .8, 6]
};
{ const p0 = Mon.prototype.pinta; Mon.prototype.pinta = function (dt) { p0.call(this, dt); PASSOS.bicho(this, dt); }; }
{
  const s = SND; SOM.troca('step', 'pas_pedra', (run, soft) => PASSOS.meu(run, soft));
  SND.passoDe = (at, run) => { s.noise(.09, 420 + Math.random() * 160, .8, run ? .4 : .24, { at, reach: 6 }); s.tone(70, .07, 'sine', run ? .3 : .16, { to: 40, at, reach: 6 }); }; SOM.troca('passoDe', 'pas_pedra', (at, run) => PASSOS.em(at, { reach: 6, v: run ? 1.5 : .95 }));
  SND.passoFalso = at => s.noise(.1, 330, .8, .5, { at }); SOM.troca('passoFalso', 'pas_pedra', at => PASSOS.em(at, { v: 1.1 }));
  SND.folha = at => s.noise(.13, 2100 + Math.random() * 900, .8, .34, { at, reach: 8, to: 900, a: .02 }); SOM.troca('folha', 'pas_folha', at => SOM.toca('pas_folha', { at, reach: 8, varia: .12 }));
}

/* ----- música e ambiente ----- */
const TRILHA = {
  T: 0, L: {}, tq: 0, caca: false, cq: 0, solto: 0, livre: 0, calor: 0, falso: 50, falsoT: 0, bote: -99, est: '', perto: 99, onda: null,
  // quanto cada uma toca quando nada acontece
  MUS: { menu: .6, porto: .3, academia: .17, castelo: .2, vale: .18, ilha: .19, porao: .18, mar: .2 }, AMB: { menu: .22, porto: .34, academia: .34, castelo: .36, vale: .38, ilha: .36, porao: .38, mar: .36 }, TEN: .36, CAC: .56,
  // altura do canal da música: na tela inicial, entre uma noite e outra (mapa, resultado) e jogando, onde ela fica bem abaixo dos passos, dos monstros e da voz
  ALTO: { titulo: .9, telas: .4, jogo: .18 },
  LIM: { anjo: 9, gorgona: 8, carrasco: 6, cavaleiro: 21, sopravela: 10 }, // a que distância cada um já é perseguição (o resto: 13 m)
  onde() {
    if (typeof DEM !== 'undefined' && DEM.on) return 'demonio'; if (G.dead && (G.state === 'noite' || G.state === 'mini')) return G.deadT > 4.4 ? 'alma' : null; const s = SND.song; if (!s) return null; if (this.noPorto()) return 'porto'; if (s === 'menu') return 'menu'; if (!G.L || !G.p) return s;
    if (PORAO.dentro()) return 'porao'; return G.aboard ? 'mar' : s;
  },
  noPorto() { return !!(G.port && G.L && (G.state === 'noite' || G.state === 'mini')); },
  // liga, muda ou apaga uma camada que toca em volta
  camada(n, v, s) {
    const c = SND.ctx, t = c.currentTime; let q = this.L[n]; if (v < .004) { if (q && q.v) { q.v = 0; q.mata = t + s * 2.2; SOM.vai(q.g.gain, 0, s); } return; }
    if (!q) { const B = SOM.b[n]; if (!B) { SOM.pega(n); return; } const o = c.createBufferSource(), g = c.createGain(); o.buffer = B.u; o.loop = true; o.loopStart = .1; o.loopEnd = .1 + SOMLISTA.loop[n]; g.gain.value = 0; o.connect(g); g.connect(n[0] === 'a' ? SOM.amb : SND.mus); o.start(t, .2); q = this.L[n] = { o, g, v: 0 }; }
    q.uso = this.T; q.mata = 0; if (Math.abs(q.v - v) > .012) { q.v = v; SOM.vai(q.g.gain, v, s); }
  },
  faz(D) { const t = SND.ctx.currentTime; for (const n in this.L) { const q = this.L[n]; if (!D[n]) this.camada(n, 0, this.some || 2); if (q.mata && q.mata < t) { try { q.o.stop(); q.g.disconnect(); } catch (e) { } delete this.L[n]; } } for (const n in D) this.camada(n, D[n][0], D[n][1]); },
  // quem está por perto e o que está fazendo
  perigo(dt) {
    let perto = 99, caca = 99, canta = false, cala = false; const E = SND.ear; for (const m of G.mons || []) { if (m.sum || !m.pos) continue; const d = Math.hypot(m.pos.x - E.x, m.pos.z - E.z); if (m.stun > 0) { perto = Math.min(perto, d + 8); continue; } if (m.k === 'bruxa' && d < 24) { if (m.sing === false) cala = true; else if (d < 20) canta = true; } if (m.k === 'sosia' && !m.ato) continue; perto = Math.min(perto, d); if (m.hunt && d < (this.LIM[m.k] || 13) && !(m.k === 'bruxa' && !m.sing)) caca = Math.min(caca, d); }
    this.perto = perto; this.canta = canta; this.cala = cala; if (G.aboard) caca = 99; this.dc = caca;
    if (caca < 99) { this.cq += dt; this.solto = 0; } else { this.cq = 0; this.solto += dt; }
    if (!this.caca && this.cq > .25) { this.caca = true; this.livre = 0; if (this.T - this.bote > 16) { this.bote = this.T; const f = SOM.quando.ferrao || -9; SOM.toca('bote', { v: SND.ctx.currentTime - f < 1.2 ? .55 : 1, varia: .02 }); } }
    if (this.caca && this.solto > 2.2) { this.caca = false; this.livre = 9; if (G.opt.susto && Math.random() < .5) this.uf = 1.3; }
    if (this.uf > 0 && (this.uf -= dt) <= 0 && !this.caca && !cala) SOM.toca('ufa', { v: .8 });
  },
  passo(dt) {
    this.T += dt; if (!SND.ctx) return; SOM.passo(dt); if (!SOM.on) return; const parado = UI.paused && !NET.on; if (!parado) PASSOS.passo(dt);
    if ((this.tq += dt) < .1) return; const q = this.tq; this.tq = 0; const lug = this.onde(), D = {}; this.some = 2; if (lug !== this.lug) { this.lug = lug; this.falso = this.T + 45 + Math.random() * 50; this.falsoT = 0; this.livre = 0; if (lug && lug !== 'alma') SOM.lugar(lug); this.limpa(); }
    const alto = this.ALTO[lug !== 'menu' ? 'jogo' : G.state === 'titulo' ? 'titulo' : 'telas']; if (lug && alto !== this.alto) { this.alto = alto; SOM.vai(SND.mus.gain, alto, .8); }
    if (this.surdo !== (lug === 'alma')) { this.surdo = lug === 'alma'; if (SOM.abafa) SOM.vai(SOM.abafa.frequency, this.surdo ? 520 : 18000, 1); }
    const p = (n, v, s = 3.5) => { if (v > .004) D[n] = [v, s]; }; if (!lug) { this.caca = false; this.faz(D); return; }
    const noite = ['academia', 'castelo', 'vale', 'ilha', 'porao', 'mar'].includes(lug);
    if (!noite) { this.caca = false; this.perto = 99; if (lug === 'demonio') { p('mus_caca', .46, .6); p('mus_tensao', .28); p('amb_porao', .3); } else if (lug === 'alma') { p('amb_' + (G.bio || 'porao'), .6); p('mus_tensao', .16, 5); } else { p('mus_' + lug, this.MUS[lug] * (parado ? .5 : 1)); p('amb_' + (lug === 'menu' ? 'mar' : lug), this.AMB[lug]); } this.faz(D); MEDO.passo(q, lug, parado); return; }
    if (parado) { p('amb_' + lug, .16); this.faz(D); return; }
    this.perigo(q); let m = this.MUS[lug], a = this.AMB[lug], t = 0, c = 0, s = 3.5; const d = this.perto;
    if (this.livre > 0) this.livre -= q;
    if (this.cala) { m = t = c = 0; a = .02; s = .3; this.some = .25; this.est = 'cala'; }
    else if (this.caca) { m = 0; a *= .5; this.dura = (this.dura || 0) + q; c = clamp(1.15 - this.dc / 26, .6, 1) * (this.dura > 24 ? .6 : 1); s = this.dura > 24 ? 6 : .2; this.some = 1.2; this.est = 'caca'; }
    else if (this.canta) { m *= .22; a *= .6; s = 1.5; this.est = 'canta'; }
    else if (this.livre > 0) { m = 0; s = 5; this.some = 2.5; this.est = 'respiro'; }
    else if (d < 10.5 && lug !== 'mar') { this.calor += q; m = 0; a *= .42; t = this.calor > 15 ? .45 : 0; s = 1.4; this.some = 1.3; this.est = 'silencio'; } // perto demais: a música some
    else if (d < 24 && lug !== 'mar') { const k = (24 - d) / 13.5; m *= 1 - .8 * k; t = .2 + .65 * k; s = 2.5; this.est = 'tensao'; }
    else { this.est = 'calmo'; if (lug !== 'mar' && this.T > this.falso) { this.falsoT = 9 + Math.random() * 6; this.falso = this.T + 75 + Math.random() * 75; } if (this.falsoT > 0) { m = 0; a *= .3; this.some = 1.5; this.est = 'falso'; if ((this.falsoT -= q) <= 0) { const r = Math.random(); if (r < .4) MEDO.sussurra(); else if (r < .72) MEDO.graca(); } } }
    if (!this.caca) this.dura = 0; if (d >= 10.5) this.calor = 0; p('mus_' + lug, m, s); p('amb_' + lug, a, s); if (lug === 'mar' && G.bio) p('amb_' + G.bio, .12); p('mus_tensao', t * this.TEN, s); p('mus_caca', c * this.CAC, s); if (t < .01 && d < 40) SOM.pega('mus_tensao').then(() => SOM.pega('mus_caca')); this.faz(D); MEDO.passo(q, lug, false);
  },
  // solta da memória a música dos lugares por onde ninguém anda mais
  limpa() { const fora = this.lug === 'menu' || this.lug === 'porto' ? ['mus_menu', 'mus_porto', 'amb_porto'] : [], fica = [...fora, 'jogo', 'noite', 'gato', 'amb_mar', 'mus_tensao', 'mus_caca', 'mus_' + this.lug, 'amb_' + this.lug, 'mus_' + G.bio, 'amb_' + G.bio, 'mus_mar']; for (const n in SOM.b) if (!fica.includes(n) && !this.L[n]) SOM.solta(n); }
};
// a música antiga só toca se o arquivo da nova não veio
{ const f = SND.tick; SND.tick = function () { const s = this.song; if (SOM.on && s && !SOM.falhou('mus_' + (TRILHA.noPorto() ? 'porto' : s))) return; return f.call(this); }; }

/* ----- medo e graça: sussurro no ouvido, barulho longe, assombração desastrada ----- */
const MEDO = {
  tp: 26, tl: 9, tg: 60, ult: '',
  LG: { academia: ['lg_academia', 'lg_em_cima', 'lg_arranha', 'lg_porta', 'lg_crianca', 'lg_lamento'], castelo: ['lg_castelo', 'lg_em_cima', 'lg_corrente', 'lg_porta', 'lg_lamento', 'trovao'], vale: ['lg_vale', 'lg_arranha', 'lg_lamento', 'lg_crianca', 'trovao'], ilha: ['lg_ilha', 'lg_lamento', 'lg_corrente'], porao: ['lg_porao', 'lg_em_cima', 'lg_corrente', 'lg_arranha'], mar: ['lg_mar'], porto: ['lg_mar'], menu: ['lg_mar', 'lg_lamento'] },
  pode() { return G.state === 'noite' && !G.port && !G.dead && !G.aboard && G.opt.susto && G.t > 12 && !TRILHA.caca && !TRILHA.cala && !TRILHA.canta && !(typeof SUSTO !== 'undefined' && SUSTO.cena); },
  sorte(a, b) { return a + Math.random() * (b - a); },
  passo(dt, lug, parado) {
    if (parado || !SOM.b.noite) return; const fala = SOM.voz < 1, jogo = G.state === 'noite' || G.state === 'mini';
    if (lug === 'menu') { if ((this.tl -= dt) < 0) { this.tl = this.sorte(24, 50); this.longe('menu', .5); } return; } if (!jogo) return;
    if (lug === 'porto') { if ((this.tl -= dt) < 0) { this.tl = this.sorte(20, 45); this.longe('porto', .7); } if ((this.tg -= dt) < 0) { this.tg = this.sorte(60, 130); this.graca(.7); } return; }
    if (lug === 'demonio' || lug === 'alma') { if ((this.tl -= dt) < 0) { this.tl = this.sorte(12, 26); this.longe(G.bio || 'porao', .8); } return; }
    if (TRILHA.caca || TRILHA.cala || TRILHA.canta || fala) return;
    if ((this.tl -= dt) < 0) { this.tl = this.sorte(9, 24); if (TRILHA.perto > 10 || Math.random() < .4) this.longe(lug); }
    if (lug === 'mar') return; if ((this.tp -= dt * (G.lan ? 1 : 1.5)) < 0) { this.tp = this.sorte(22, 48); this.sussurra(); }
    if (TRILHA.est !== 'silencio' && (this.tg -= dt) < 0) { this.tg = this.sorte(75, 150); this.graca(); }
  },
  frase() { return Math.random() < .66 ? 'sus_medo' : 'sus_graca'; },
  sussurra() {
    if (!SOM.tem('sus_medo')) return; if (!G.opt.susto || !this.pode()) { if (G.state === 'noite' && !G.dead) SOM.toca(this.frase(), { at: PASSOS.atras(this.sorte(-6, 7), this.sorte(-6, 6)), reach: 5 }); return; }
    const l = Math.random() < .5 ? -1 : 1; let k = Math.random(); if (k < .4 && this.ult === 'o') k = .5; const f = this.frase();
    if (k < .4) { this.ult = 'o'; let d = 0; if (Math.random() < .35) { SOM.toca('respira', { rel: [l * .97, 0, .22], v: .55, ate: 1.3 }); d = 1.25; } SOM.toca(f, { rel: [l * .97, 0, .22], v: 1.2, delay: d, varia: .04 }); } // no ouvido
    else if (k < .62) { this.ult = 'p'; SOM.toca(f, { rel: [-l, 0, .25], rel3: [0, 0, 1], rel2: [l, 0, .25], v: 1.25, varia: .05 }); } // passa por trás da cabeça
    else if (k < .86) { this.ult = 'a'; SOM.toca(f, { at: PASSOS.atras(2, l * .8), reach: 6, v: 1.5, livre: 1 }); } // logo atrás
    else if (k < .94) { this.ult = 'c'; SOM.toca('sus_coro', { rel: [0, .2, 1], v: 1 }); } // muitos ao mesmo tempo
    else { this.ult = 's'; SOM.toca('psiu', { at: PASSOS.atras(1.6, -l), reach: 6, v: 1.1, livre: 1 }); }
  },
  longe(lug, v = 1) {
    const L = this.LG[lug] || this.LG.porao; let n = Math.random() < .55 ? L[0] : RND.pick(L); if (n === this.lgu && L.length > 1) n = RND.pick(L.filter(x => x !== n)); this.lgu = n; if (!SOM.tem(n)) return;
    if (n === 'lg_em_cima') return SOM.toca(n, { rel: [this.sorte(-.3, .3), .94, this.sorte(-.2, .2)], v: .5 * v, varia: .06 }); const a = Math.random() * TAU, d = this.sorte(12, 22), P = G.p && G.p.pos && lug !== 'menu' ? G.p.pos : null;
    if (!P) return SOM.toca(n, { rel: [Math.cos(a), 0, Math.sin(a)], v: .3 * v }); SOM.toca(n, { at: { x: P.x + Math.cos(a) * d, z: P.z + Math.sin(a) * d }, reach: 18, v: (n === 'trovao' ? .7 : 1) * v, livre: 1, varia: .06 });
  },
  graca(v = 1) { if (!SOM.tem('graca')) return; SOM.toca('graca', { at: PASSOS.atras(this.sorte(3.5, 8), this.sorte(-6, 6)), reach: 9, v, livre: 1, varia: .02 }); }
};

/* ----- começa a buscar os sons depois que a tela inicial já apareceu, um de cada vez, do mais usado ao menos usado ----- */
SOM.busca = async function () { if (this.foi) return; this.foi = true; for (const n of ['jogo', 'mus_menu', 'amb_mar', 'noite', 'mus_porto', 'amb_porto', 'gato', 'mus_tensao', 'mus_caca']) { if (!await this.pega(n)) await this.pega(n); } };
setTimeout(() => { const v = () => { const c = document.querySelector('#carga'); if (!c || c.hidden) SOM.busca(); else setTimeout(v, 300); }; v(); }, 900);
