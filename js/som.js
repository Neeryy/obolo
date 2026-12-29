'use strict';
/* ===== SOM: os sons gravados do jogo (sons/*.mp3) no lugar dos bipes =====
   Os sons curtos ficam colados em dois arquivos (jogo.mp3 e noite.mp3); js/somlista.js diz onde cada um começa.
   Enquanto um arquivo não chegou (ou se não chegar), o som antigo de js/util.js continua tocando, sem erro.
   Músicas, ambiente, passos e sussurros: js/trilha.js. */
const SOM = {
  b: {}, pede: {}, erro: {}, ult: {}, quando: {}, vivos: [], on: false, k: null, voz: 1, MAX: 18,
  // altura de cada som, medida ao lado do som antigo que ele substitui
  G: { gato_bravo: .75, ui: 0.087, nao: 0.131, clique: 0.211, moeda: 0.194, pega0: 0.179, pega1: 0.214, pega2: 0.278, compra: 0.33, fanfarra: 0.298, chave: 0.202, varinha: 0.293, rodinha: 0.045, dor: 0.507, grito: 0.408, coracao: 0.327, croac: 0.268, quebra: 0.437, baque: 0.277, sino: 0.501, range: 0.253, bate: 0.501, batida: 0.411, canhao: 0.803, galinha: 0.47, sapo: 0.237, estalo: 0.268, pancada: 0.562, rajada: 0.204, ferrao: 0.531, bu: 0.563, riso_palhaco: 0.292, psiu: 0.273, sus_medo: 0.231, sus_graca: 0.279, morcegos: 0.172, rosnado: 0.399, uivo: 0.562, relincho: 0.387, mp_cavalo: 0.302, ar_pedra: 0.354, sibilo: 0.311, mp_osso: 0.124, riso_conde: 0.194, riso_fundo: 0.25, riso_bruxa: 0.274, riso_osso: 0.226, riso_crianca: 0.253, violino: 0.206, canto0: 0.334, canto1: 0.334, canto2: 0.334, canto3: 0.334, canto4: 0.334, canto5: 0.334, canto6: 0.334, canto7: 0.334, choro: 0.276, urro: 0.55, guincho: 0.434, respira: 0.244, sopro: 0.374, ar_machado: 0.143, mp_carrasco: 0.26, teia: 0.096, mp_tecela: 0.174, chega: 0.389, calou: 0.157, fareja: 0.201, puxa_ar: 0.21, vasculha: 0.052, arremesso: 0.061, mergulho: 0.247, fim_medo: 0.288, musica_medo: 0.291, racha: 0.192, fuen: 0.246, besta: 0.229, espada: 0.08, frigideira: 0.441, grampo: 0.064, papel: 0.09, bola: 0.289, alma_entra: 0.205, alma_sai: 0.185, alma_liga: 0.271, alma_grito: 0.435, tosse: 0.117, sobe: 0.305, desce: 0.264, hipnose: 0.576, gosma: 0.179, pingo: 0.1, fervura: 0.238, miado: 0.128, fala_louro: 0.056, trovao: 0.268, fala_caronte: 0.085, fala_locutor: 0.047, fala_velha: 0.064, fala_noiva: 0.052, bote: 0.7, ufa: 0.113, sus_coro: 0.169, graca: 0.418, mordida: 0.247, engole: 0.297, pistola: 0.31, pas_pedra: 0.173, pas_marmore: 0.164, pas_madeira: 0.145, pas_conves: 0.141, pas_folha: 0.149, pas_terra: 0.16, pas_areia: 0.094, pas_neve: 0.104, mp_lobo: 0.35, mp_bruxa: 0.301, mp_noiva: 0.37, mp_sopra: 0.236, mp_vampiro: 0.373, ar_cobra: 0.184, lg_academia: 0.223, lg_castelo: 0.262, lg_vale: 0.241, lg_ilha: 0.199, lg_porao: 0.234, lg_mar: 0.171, lg_lamento: 0.238, lg_porta: 0.218, lg_crianca: 0.684, lg_arranha: 0.398, lg_corrente: 0.255, lg_em_cima: 0.188 },
  /* ----- buscar e abrir os arquivos ----- */
  abre(a) { let c = null; const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; try { c = new O(1, 1, 32000); } catch (e) { c = SND.ctx; } return new Promise((ok, no) => { if (!c || !c.decodeAudioData) return no(new Error('sem áudio')); const p = c.decodeAudioData(a, ok, no); if (p && p.catch) p.catch(no); }); },
  pega(n) {
    if (this.b[n]) return Promise.resolve(this.b[n]); if (this.pede[n]) return this.pede[n];
    if ((this.erro[n] || 0) > 2 || typeof fetch !== 'function') return Promise.resolve(null);
    return this.pede[n] = (async () => {
      try {
        const r = await fetch(`sons/${n}.mp3`); if (!r.ok) throw new Error(r.status); const u = await this.abre(await r.arrayBuffer()); let d = 0;
        if (SOMLISTA[n]) { const x = u.getChannelData(0), N = Math.min(x.length, u.sampleRate * .4); let i = 0; while (i < N && Math.abs(x[i]) < .45) i++; if (i < N) d = i / u.sampleRate - SOMLISTA.M; } // o estalo do começo mostra quanto este navegador atrasou o arquivo
        this.b[n] = { u, d };
      } catch (e) { this.erro[n] = (this.erro[n] || 0) + 1; }
      delete this.pede[n]; return this.b[n] || null;
    })();
  },
  solta(n) { delete this.b[n]; },
  falhou(n) { return (this.erro[n] || 0) > 2 || typeof fetch !== 'function'; },
  banco(n) { for (const b of ['jogo', 'noite', 'gato']) if (SOMLISTA[b] && SOMLISTA[b][n]) return b; return null; },
  tem(n) { const b = this.banco(n); return !!(b && this.b[b] && SND.ctx); },

  /* ----- tocar um som pelo nome -----
     at, reach: lugar no mundo; rel: [x, y, z] grudado na cabeça (x direita, z atrás); rel2: para onde anda
     v: volume; vel: velocidade (e altura); varia: sorteio em volta dela; delay; i: qual variação; dest; ate: corta em s */
  toca(n, o = {}) {
    const c = SND.ctx, B = this.b[this.banco(n)]; if (!c || !B) return false; const A = SOMLISTA[this.banco(n)][n];
    let i = o.i ?? Math.floor(Math.random() * A.length); if (o.i === undefined && A.length > 1 && i === this.ult[n]) i = (i + 1) % A.length; this.ult[n] = i; this.quando[n] = c.currentTime;
    const [off, dur] = A[i % A.length], vel = (o.vel || 1) * (1 + (Math.random() * 2 - 1) * (o.varia ?? .05)), t = c.currentTime + .004 + (o.delay || 0), D = Math.min(dur, (o.ate || 99) * vel), s = c.createBufferSource(); s.buffer = B.u; s.playbackRate.value = vel;
    const [g, k] = SND.out({ ...o, dura: D / vel + (o.delay || 0) }, o.dest), v = (o.v ?? 1) * (this.G[n] ?? 1) * k; g.gain.value = v; if (o.ate) { g.gain.setValueAtTime(v, t + D / vel - .06); g.gain.linearRampToValueAtTime(.0001, t + D / vel); }
    s.connect(g); s.start(t, off + B.d, D); return s;
  },

  /* ----- de onde o som vem ----- */
  // parede ou porta fechada no meio: chega abafado
  parede(at, d) { const L = G.L; if (d < 1.4 || d > 60 || !L || !L.los || G.port) return false; try { return !L.los(SND.ear.x, SND.ear.z, at.x, at.z); } catch (e) { return false; } },
  lado(at) { const E = SND.ear; return Math.atan2(at.x - E.x, -(at.z - E.z)) + E.yaw; },
  poe(p, x, y, z, t) { if (p.positionX) { if (t === undefined) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else { p.positionX.linearRampToValueAtTime(x, t); p.positionY.linearRampToValueAtTime(y, t); p.positionZ.linearRampToValueAtTime(z, t); } } else if (p.setPosition && t === undefined) p.setPosition(x, y, z); },
  limpa() { const t = SND.ctx.currentTime; for (let i = this.vivos.length; i--;) if (this.vivos[i].fim < t) this.vivos.splice(i, 1); },

  /* ----- eco de cada lugar: [segundos, quanto, escuro (0 a 1)] ----- */
  ECO: { menu: [1.9, .2, .5], porto: [.5, .1, .3], mar: [.45, .07, .3], academia: [1.7, .26, .55], castelo: [2.8, .28, .65], vale: [.75, .1, .4], ilha: [1.3, .2, .35], porao: [1.5, .34, .8], demonio: [2.6, .4, .75] },
  ondas: {},
  onda(k) { if (this.ondas[k]) return this.ondas[k]; const c = SND.ctx, [s, , esc] = this.ECO[k], n = Math.floor(c.sampleRate * s), b = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let y = 0; for (let i = 0; i < n; i++) { const q = i / n, a = 1 - Math.min(.97, esc * (.55 + q * .5)); y += ((Math.random() * 2 - 1) - y) * a; d[i] = y / Math.sqrt(a) * Math.exp(-6.2 * q) * Math.min(1, i / (c.sampleRate * .004)); } for (const [t, v] of [[.013, .5], [.021, .4], [.034, .35], [.047, .25]]) { const i = Math.floor(c.sampleRate * t * (1 + ch * .11)); if (i < n) d[i] += v * (ch ? -1 : 1); } } return this.ondas[k] = b; },
  lugar(k) { if (!this.eco || this.k === k || !this.ECO[k]) return; this.k = k; try { this.eco.buffer = this.onda(k); } catch (e) { const c = SND.ctx, n = c.createConvolver(); n.buffer = this.onda(k); this.sfxD.disconnect(this.eco); this.eco = n; this.sfxD.connect(n); n.connect(this.ecoG); } this.ecoG.gain.value = this.ECO[k][1]; },

  // monta os canais por cima dos do jogo: efeitos com o eco do lugar; música e ambiente no mesmo "fundo", que baixa quando um amigo fala
  liga() {
    const c = SND.ctx; if (this.on || !c || !c.createBufferSource || !c.createConvolver) return; this.on = true;
    const G1 = v => { const g = c.createGain(); g.gain.value = v; return g; };
    try { SND.sfx.disconnect(); SND.mus.disconnect(); } catch (e) { }
    this.sfxD = G1(1); SND.sfx.connect(this.sfxD); this.sfxD.connect(SND.master); this.eco = c.createConvolver(); this.ecoG = G1(.2); this.sfxD.connect(this.eco); this.eco.connect(this.ecoG); this.ecoG.connect(SND.master);
    this.fundo = G1(1); this.amb = G1(1); SND.mus.connect(this.fundo); this.amb.connect(this.fundo); if (c.createBiquadFilter) { const f = this.abafa = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 18000; this.fundo.connect(f); f.connect(SND.master); } else this.fundo.connect(SND.master);
    this.lugar('menu'); if (c.createPanner) { const p = c.createPanner(); try { p.panningModel = 'HRTF'; } catch (e) { } this.aq = p; } // o primeiro pede ao navegador as orelhas: assim já estão prontas na hora do susto
  },
  vai(par, v, s) { const c = SND.ctx, t = c.currentTime; if (par.cancelScheduledValues) par.cancelScheduledValues(t); if (par.setTargetAtTime) par.setTargetAtTime(v, t, Math.max(.01, s / 3)); else par.value = v; },

  /* ----- a cada quadro ----- */
  passo(dt) {
    if (!SND.ctx) return; if (!this.on) this.liga(); if (!this.on) return; this.limpa();
    for (const q of this.vivos) if (q.at) { const a = this.lado(q.at); this.poe(q.p, Math.sin(a), 0, -Math.cos(a)); } // o jogador vira a cabeça e o som fica onde estava
    // amigo falando: o fundo desce e volta
    let fala = false; if (typeof VOZ !== 'undefined' && VOZ.fala && NET.on && NET.A) for (const id of NET.A.keys()) if (VOZ.fala(id)) { fala = true; break; }
    this.fz = fala ? .45 : Math.max(0, (this.fz || 0) - dt); const v = this.fz > 0 ? .42 : 1; if (v !== this.voz) { this.voz = v; this.vai(this.fundo.gain, v, v < 1 ? .25 : 1.4); this.vai(this.sfxD.gain, v < 1 ? .78 : 1, v < 1 ? .25 : 1); }
  }
};

/* ----- ligar o som: os canais do jogo e, em seguida, os novos ----- */
{ const f = SND.init; SND.init = function () { const r = f.call(this); if (this.ctx) SOM.liga(); return r; }; }

/* ----- todo som com lugar passa por aqui: distância igual à de antes, agora com frente e costas e abafado por parede ----- */
{
  const f = SND.out; SND.out = function (o, dest) {
    if (!o.at && !o.rel) return f.call(this, o, dest); const c = this.ctx; if (!SOM.on) return f.call(this, o, dest);
    const g = c.createGain(); let fim = g, v = 1, a = 0, d = 1;
    if (o.at) { d = Math.hypot(o.at.x - this.ear.x, o.at.z - this.ear.z); v = 1 / Math.pow(1 + d / (o.reach || 7), 2); a = SOM.lado(o.at); if (!o.livre && c.createBiquadFilter && SOM.parede(o.at, d)) { const q = c.createBiquadFilter(); q.type = 'highshelf'; q.frequency.value = 900; q.gain.value = -13; fim.connect(q); fim = q; v *= .86; } }
    SOM.limpa(); const perto = o.at && d < .4;
    if (!perto && c.createPanner && SOM.vivos.length < SOM.MAX) {
      const p = c.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.rolloffFactor = 0; const t = c.currentTime + (o.delay || 0), D = o.dura || 1.3;
      if (o.rel) { SOM.poe(p, ...o.rel); if (o.rel2 && p.positionX) { p.positionX.setValueAtTime(o.rel[0], t); p.positionY.setValueAtTime(o.rel[1], t); p.positionZ.setValueAtTime(o.rel[2], t); const m = o.rel3; if (m) SOM.poe(p, ...m, t + D * .5); SOM.poe(p, ...o.rel2, t + D); } } else SOM.poe(p, Math.sin(a), 0, -Math.cos(a));
      SOM.vivos.push({ p, at: o.at && !o.rel ? o.at : null, fim: c.currentTime + (o.delay || 0) + D + .1 }); fim.connect(p); fim = p; v *= 1.2;
    } else if (!perto && c.createStereoPanner) { const p = c.createStereoPanner(), x = o.rel ? clamp(o.rel[0], -1, 1) : Math.sin(a) * Math.min(1, d / 2) * .85; p.pan.value = x; fim.connect(p); fim = p; }
    fim.connect(dest || this.sfx); return [g, v];
  };
}

/* ----- troca de um som do jogo pelo gravado. No grupo, o som de monstro continua indo para os amigos pelo mesmo nome ----- */
SOM.troca = function (n, precisa, novo) {
  const velho = SND[n]; if (!SONS.includes(n) && this.VAO.includes(n)) SONS.push(n);
  SND[n] = function (...a) {
    const ok = SOM.on && [].concat(precisa).every(k => SOM.tem(k)); if (!ok) return velho ? velho.apply(this, a) : undefined;
    const m = NET.mon; if (NET.host && m && SONS.includes(n)) NET.eco(n, a); NET.mon = null; try { return novo(...a); } finally { NET.mon = m; }
  };
};
SOM.VAO = ['creak', 'slam', 'bell', 'psiu', 'chicken', 'frog', 'chega', 'calou', 'fareja', 'puxaAr']; // sons com lugar que os monstros também fazem
{
  const T = (n, p, f) => SOM.troca(n, p, f), S = (n, o) => SOM.toca(n, o), P = (at, reach, v, x) => ({ at, reach, v, ...x });
  // tela e bolso
  T('ui', 'ui', () => S('ui')); T('no', 'nao', () => S('nao')); T('click', 'clique', i => S('clique', { vel: 1 + (i || 0) * .1 })); T('coin', 'moeda', (i = 0, at) => S('moeda', { at, vel: Math.pow(1.03, Math.min(i, 20)) }));
  T('pick', ['pega0', 'pega1', 'pega2'], (r = 0) => S('pega' + clamp(r | 0, 0, 2), { varia: .02 })); T('buy', 'compra', () => S('compra', { varia: .02 })); T('jackpot', 'fanfarra', () => S('fanfarra', { varia: 0 })); T('key', 'chave', () => S('chave')); T('wand', 'varinha', () => S('varinha')); T('squeak', 'rodinha', () => S('rodinha', { varia: .15 }));
  // o corpo
  T('hurt', 'dor', () => { S('dor'); S('baque', { v: .7 }); }); T('scream', 'grito', () => S('grito')); T('heart', 'coracao', v => S('coracao', { v, varia: .02 })); T('croak', 'croac', () => S('croac'));
  // coisas do mundo
  T('crash', 'quebra', at => S('quebra', P(at, 9))); T('thud', 'baque', (at, v = .3) => S('baque', P(at, 8, v / .3, { vel: v > .6 ? .8 : 1 }))); T('bell', 'sino', at => S('sino', P(at, 26))); T('creak', 'range', at => S('range', P(at, 9, 1, { varia: .1 }))); T('slam', 'bate', at => S('bate', P(at, 16))); T('knock', 'batida', at => S('batida', P(at, 13)));
  T('cannon', 'canhao', () => S('canhao')); T('chicken', 'galinha', at => S('galinha', P(at, 13, 1, { varia: .09 }))); T('frog', 'sapo', at => S('sapo', P(at, 20))); T('estalo', 'estalo', (at, v = .5) => S('estalo', P(at, 12, v / .5, { varia: .12 }))); T('pancada', 'pancada', (at, v = .9) => S('pancada', P(at, 20, v / .9))); T('vento', 'rajada', (at, v = .4) => S('rajada', P(at, 16, v / .4)));
  // sustos
  T('sting', 'ferrao', () => S('ferrao', { varia: .03 })); T('boo', 'bu', () => S('bu')); T('kkk', 'riso_palhaco', () => S('riso_palhaco')); T('psiu', 'psiu', at => S('psiu', P(at, 5, 1, { varia: .08 })));
  T('whisper', ['sus_medo', 'sus_graca'], at => S(Math.random() < .74 ? 'sus_medo' : 'sus_graca', P(at, 5, 1, { varia: .04 }))); T('bats', 'morcegos', at => S('morcegos', P(at, 9)));
  // monstros
  T('growl', 'rosnado', (at, v = .3) => S('rosnado', P(at, 11, v / .3))); T('howl', 'uivo', at => S('uivo', P(at, 28))); T('neigh', 'relincho', at => S('relincho', P(at, 24))); T('hoof', 'mp_cavalo', (at, f = 1) => S('mp_cavalo', P(at, 15, 1, { vel: f, varia: .06 })));
  T('scrape', 'ar_pedra', at => S('ar_pedra', P(at, 9))); T('hiss', 'sibilo', at => S('sibilo', P(at, 9))); T('bones', 'mp_osso', at => { for (let i = 0; i < 3; i++) S('mp_osso', P(at, 9, 1 - i * .2, { delay: i * .13, varia: .12 })); });
  T('laugh', ['riso_conde', 'riso_bruxa', 'riso_crianca', 'riso_osso', 'riso_fundo'], (at, f = 260) => { const k = f >= 600 ? 'riso_crianca' : f >= 390 ? 'riso_bruxa' : f >= 325 ? 'riso_osso' : f >= 285 || f < 185 ? 'riso_fundo' : 'riso_conde'; S(k, P(at, 12, 1, { varia: .05 })); });
  T('violin', 'violino', at => S('violino', P(at, 11, 1, { varia: .02 }))); T('sing', ['canto0', 'canto7'], (at, i) => S('canto' + (((i | 0) % 8 + 8) % 8), P(at, 12, 1, { varia: 0 }))); T('sob', 'choro', at => S('choro', P(at, 10)));
  T('urro', 'urro', (at, v = .5, f = 70) => S('urro', P(at, 16, v / .5, { vel: clamp(f / 70, .7, 1.4) }))); T('guincho', 'guincho', (at, v = .3, f = 900) => S('guincho', P(at, 18, v / .3, { vel: clamp(f / 900, .6, 1.5) }))); T('respira', 'respira', (at, v = .35) => S('respira', P(at, 5, v / .35)));
  T('sopro', 'sopro', at => S('sopro', P(at, 20))); T('arrasta', ['ar_machado', 'mp_carrasco'], at => { S('ar_machado', P(at, 22)); S('mp_carrasco', P(at, 18, .9)); }); T('fia', 'teia', at => S('teia', P(at, 12))); T('pinca', 'mp_tecela', (at, k = 1) => { S('mp_tecela', P(at, 16, k)); S('mp_tecela', P(at, 16, k * .8, { delay: .17 })); });

  /* ----- sons que o jogo fazia com bipe solto, agora com nome. Sem o arquivo, volta o bipe ----- */
  const N = (n, p, velho, novo) => { SND[n] = velho; T(n, p, novo); }, s = SND;
  N('chega', 'chega', at => { s.noise(1.1, 260, .5, .45, { at, reach: 34, to: 90 }); s.tone(55, 1.4, 'sine', .4, { to: 38, at, reach: 34 }); }, at => S('chega', P(at, 34)));
  N('calou', 'calou', at => s.noise(.12, 900, 2, .4, { at }), at => S('calou', P(at, 12))); N('fareja', 'fareja', at => s.noise(.16, 1500, 2, .3, { at }), at => S('fareja', P(at, 8, 1, { varia: .1 }))); N('puxaAr', 'puxa_ar', at => s.noise(.8, 500, 1.6, .5, { at, to: 1400, a: .5 }), at => S('puxa_ar', P(at, 9)));
  N('vasculha', 'vasculha', k => s.noise(.08, 700 + k * 900, 2, .13), k => S('vasculha', { vel: .92 + k * .25, varia: .1 })); N('arremesso', 'arremesso', () => s.noise(.14, 500, 1, .16, { to: 1400 }), () => S('arremesso')); N('mergulho', 'mergulho', at => s.noise(.5, 500, .7, .4, { at, to: 200 }), at => S('mergulho', P(at, 9)));
  N('fimMedo', 'fim_medo', (v = 1) => [220, 207, 196, 147].forEach((f, i) => s.tone(f, 1.2, 'sawtooth', .12 * v, { delay: i * .35 })), (v = 1) => S('fim_medo', { v, varia: 0 })); N('faisca', 'varinha', at => s.tone(300, .4, 'sawtooth', .2, { to: 1800, at, reach: 9 }), at => S('varinha', P(at, 9))); N('berro', 'grito', at => { s.tone(420, .75, 'sawtooth', .5, { to: 620, vib: 9, vibD: .06, at, reach: 18 }); s.noise(.6, 1800, 1.5, .4, { at, reach: 18 }); }, at => S('grito', P(at, 18, 1.3)));
  N('trovao', 'trovao', () => { }, (v = 1) => S('trovao', { v })); N('medo', 'musica_medo', () => [0, .3, .6].forEach(d => s.tone(392, .8, 'triangle', .14, { delay: d })), () => S('musica_medo', { varia: 0 })); N('racha', 'racha', k => s.noise(.12, 260, 4, .3 * k), k => S('racha', { v: k })); N('fuen', 'fuen', () => { s.noise(.9, 700, .7, .5, { to: 200 });[330, 311, 294, 220].forEach((q, i) => s.tone(q, .5, 'triangle', .16, { delay: .4 + i * .3 })); }, () => { S('mergulho', {}); S('fuen', { delay: .35, varia: 0 }); });
  N('besta', 'besta', () => { s.tone(160, .12, 'square', .2, { to: 60 }); s.noise(.08, 3000, 1, .2); }, () => S('besta')); N('puxaElastico', 'arremesso', () => s.noise(.14, 900, 1, .08, { to: 300 }), () => S('range', { v: .25, vel: 2.2, ate: .3 })); N('elastico', 'besta', () => { s.tone(700, .08, 'triangle', .15, { to: 220 }); s.noise(.06, 2400, 2, .12); }, () => S('besta', { vel: 1.7, v: .7 })); N('espada', 'espada', () => s.noise(.16, 600, 1.2, .18, { to: 1800 }), () => S('espada')); N('frigideira', 'frigideira', () => { s.tone(520, .5, 'triangle', .3, { to: 480, vib: 8, vibD: .05 }); s.tone(1040, .3, 'sine', .12); }, () => S('frigideira')); N('tinido', 'espada', () => s.tone(1800, .25, 'triangle', .08, { to: 1500 }), () => S('grampo', { vel: .8, v: 1.4 })); N('tiro', 'pistola', at => s.noise(.08, 2600, 1, .2, { at, reach: 9 }), at => S('besta', P(at, 9, 1, { vel: 1.3 })));
  N('papel', 'papel', () => s.noise(.2, 3000, .7, .12), () => S('papel')); N('bola', 'bola', () => s.tone(240, 1.2, 'sine', .25, { to: 760, vib: 6 }), (vel = 1) => S('bola', { vel, varia: 0 })); N('almaEntra', 'alma_entra', () => { s.tone(500, .35, 'sine', .16, { to: 170 }); s.noise(.3, 900, 1, .1, { to: 300 }); }, () => S('alma_entra')); N('almaSai', 'alma_sai', () => s.tone(200, .3, 'sine', .14, { to: 520 }), () => S('alma_sai')); N('almaLiga', 'alma_liga', () => s.tone(300, .9, 'sine', .15, { to: 140, vib: 9 }), () => S('alma_liga', { varia: 0 })); N('almaVe', 'alma_sai', on => s.tone(on ? 300 : 600, .6, 'sine', .15, { to: on ? 140 : 900, vib: 9 }), on => S(on ? 'alma_entra' : 'alma_sai', { vel: .8 })); N('almaGrita', 'alma_grito', at => s.tone(620, .8, 'sawtooth', .3, { to: 240, vib: 13, vibD: .08, at, reach: 10 }), at => S('alma_grito', P(at, 10)));
  N('tosse', 'tosse', () => { for (let i = 0; i < 2; i++) s.noise(.12, 620, 1.6, .5, { delay: i * .2, to: 260 }); }, () => S('tosse')); N('sobe', 'sobe', () => s.tone(200, 2.4, 'sine', .3, { to: 760, vib: 6, vibD: .04 }), () => S('sobe', { varia: 0 })); N('desce', 'desce', () => s.tone(700, .5, 'sine', .25, { to: 120 }), () => S('desce')); N('hipnose', 'hipnose', () => s.tone(110, 3.6, 'sine', .35, { to: 98, vib: 3, vibD: .05, a: .4 }), () => S('hipnose', { varia: 0 })); N('gosma', 'gosma', () => s.noise(.35, 2600, 1.4, .4, { to: 900 }), (v = 1) => S('gosma', { v, varia: .12 })); N('pingo', 'pingo', at => s.tone(1800 + RND() * 600, .08, 'sine', .05, { to: 900, at }), at => S('pingo', P(at, 7, 1, { varia: .12 }))); N('gritoLonge', 'grito', at => { s.tone(520, 1.5, 'sawtooth', .5, { to: 300, vib: 8, vibD: .07, a: .05, at, reach: 14 }); s.noise(1.2, 1700, 1.4, .3, { at, reach: 14 }); }, at => S('grito', P(at, 14, 1.2, { vel: .72 })));
  N('garrafa', 'arremesso', at => s.noise(.2, 900, 1.2, .25, { at, to: 1900 }), at => S('arremesso', P(at, 8, 1.2))); N('fervura', 'fervura', at => s.noise(1.6, 900, .7, .35, { at, to: 300 }), at => S('fervura', P(at, 8))); N('miau', 'miado', () => s.tone(620, .3, 'sine', .15, { to: 480, vib: 6, vibD: .04 }), () => S('miado'));
  N('gatoBravo', 'gato_bravo', at => { s.tone(92, .5, 'sawtooth', .3, { to: 70, at, reach: 14 }); s.tone(110, .7, 'sawtooth', .3, { delay: .6, to: 60, at, reach: 14 }); }, at => S('gato_bravo', P(at, 14, 1, { varia: .02 })));
  N('louro', 'fala_louro', at => s.tone(1400, .3, 'square', .1, { to: 900, vib: 20, vibD: .1, at, reach: 12 }), at => { S('fala_louro', P(at, 12, 1.6)); S('fala_louro', P(at, 12, 1.4, { delay: .19 })); }); N('risinho', 'riso_crianca', () => { s.tone(480, .12, 'square', .05, { to: 360 }); s.tone(430, .12, 'square', .05, { delay: .16, to: 320 }); }, () => S('riso_crianca', { v: .4 }));
  N('terremoto', 'trovao', () => { s.tone(55, 4, 'sawtooth', .16, { to: 38 }); s.noise(2.5, 120, .6, .15); }, () => { S('trovao', { vel: .8 }); S('lg_em_cima', { v: .8, vel: .8 }); });

  /* ----- fala resmungada das legendas: cada um com a sua voz, de "blá" em "blá" ----- */
  SND.resmunga = (quem, t) => {
    const w = String(quem || '').toLowerCase(), k = /caronte|olavo/.test(w) ? 'fala_caronte' : /gato/.test(w) ? '' : /noiva|atadura/.test(w) ? 'fala_noiva' : /papagaio|louro/.test(w) ? 'fala_louro' : /morgana|sibila|cassandra|velha|vidente|bruxa/.test(w) ? 'fala_velha' : 'fala_locutor';
    if (!k) return; const grosso = /olavo/.test(w) ? 1.16 : 1; if (!SOM.on || !SOM.tem(k)) { if (quem === 'Caronte') for (let i = 0; i < Math.min(9, t.length / 8); i++) s.tone(88 + RND() * 40, .09, 'sawtooth', .05, { delay: i * .085 }); else for (let i = 0; i < 3; i++) s.tone(500 + RND() * 200, .04, 'square', .02, { delay: i * .06 }); return; }
    const n = clamp(Math.round(t.length / 9), 2, 9), p = { fala_caronte: .2, fala_velha: .15, fala_noiva: .19, fala_louro: .13, fala_locutor: .14 }[k]; let d = 0; for (let i = 0; i < n; i++) { S(k, { delay: d, varia: .07, vel: grosso * (i === n - 1 ? .92 : 1), v: i % 3 === 0 ? 1 : .8 }); d += p * (.8 + Math.random() * .5) + (Math.random() < .18 ? .12 : 0); }
  };
}
