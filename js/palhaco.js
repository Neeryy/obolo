'use strict';
/* ===== Zombeteiro: o palhaço é jump scare. Ele nunca aparece devagar =====
   Antes do susto só existe o clima (luz, som, silêncio): ninguém vê o palhaço chegando. Quando ele aparece, já é na sua cara.
   A cara usa a mesma tela dos outros sustos fortes (js/pavor.js), com três caras que se revezam. Ele não machuca. */

/* ---------- as três caras ---------- */
Object.assign(PAVOR.CARAS, {
  zombeteiro: { p: [0, .255, .27], l: '#fff0d8', d: .86, fv: .62, y: -.05, la: 1.7, g: .14 }, // ri com a língua para fora
  zomb_olho: { de: 'zombeteiro', p: [0, .255, .27], l: '#ffe8d4', d: .86, fv: .62, y: -.05, la: 1.7, g: .14 }, // olho de gente arregalado
  zomb_oco: { de: 'zombeteiro', p: [0, .255, .27], l: '#d8e8ff', d: .86, fv: .62, y: -.05, la: 2.1, g: .14 } // sem olho, escorrendo
});
PAVOR.EXTRA = ['zombeteiro', 'zomb_olho', 'zomb_oco'];
Object.assign(ROSTOS.R, { zomb_olho: { e: [.102, .378, .262, .058], nariz: [0, .308, .392, .080], tipo: 7, cor: '#cfd8e0' }, zomb_oco: { e: [.102, .378, .262, .064], nariz: [0, .308, .392, .080], tipo: 2, cor: '#dff6ff' } });
for (const k of PAVOR.EXTRA) PAVOR.POSE[k] = (B, a) => { const p = B.mandibula.userData.p0; B.mandibula.rotation.x = -.12 + a * .40; B.mandibula.position.set(p.x, p.y - a * .035, p.z); };
{ const f0 = PAVOR.figura; PAVOR.figura = function (k) { const nova = !this.F[k], F = f0.call(this, k); if (!F || !nova || !PAVOR.EXTRA.includes(k)) return F;
  F.m.bu = true; F.m.laugh = k === 'zombeteiro'; const g = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: '#0a0003' })); g.position.set(0, .13, .02); g.scale.set(.13, .2, .07); F.h.add(g); if (k === 'zomb_oco') F.anima.push(() => { F.U.eN.value = 1; }); return F; }; }

/* ---------- grito dele: gargalhada que estoura, buzina e o soco ---------- */
Object.assign(GRITOS.RECEITA, { zombeteiro: (g, R, d) => [[g.voz({ d, f: [[0, 520], [.05, 1420], [.15, 720], [.19, 1560], [.31, 780], [.35, 1640], [.47, 820], [.52, 1500], [d, 700]], tam: 1.04, sub: .5, asp: .68, jit: .08 }, R), .85], [g.voz({ d, f: [[0, 170], [.08, 340], [.5, 290], [d, 110]], tam: .66, sub: .7, asp: .85, sat: 4 }, R), .55], [g.metal(.5, 233, R), .4, .1]] });

/* ---------- jeitos de entrar que só ele tem ---------- */
Object.assign(PAVOR.JEITO, {
  // já está ali, colado: a cara enche a tela no primeiro instante e a boca escancara
  cola(b, t, u) { return { d: lerp(.86, .56, u), a: .12 + .88 * smooth(.05, .17, t), x: -b.lado * .05, rol: b.vira * lerp(.05, .16, u), zb: t < .04 ? .3 : .03, ab: t < .1 ? .012 : .003, tr: t > .05 ? .34 : 0, fov: 92 }; },
  // boneco de mola: salta de baixo e fica balançando
  mola(b, t, u) { const p = 1 - Math.pow(1 - clamp(t / .07), 3), w = Math.exp(-t * 5); return { d: lerp(.98, .62, u), a: smooth(.02, .12, t), y: lerp(-2.4, 0, p) + (t > .07 ? Math.sin((t - .07) * 34) * .42 * w : 0), rol: b.vira * Math.sin(t * 27) * .4 * w, zb: lerp(.4, .025, p), tr: t > .07 ? .22 : 0, fov: 90 }; }
});

const PALHACO = {
  // um susto dele na tela: d em segundos, v volume
  bate(why, jeito, o = {}) { ZOMB.op = { jeito, ...o }; const r = ZOMB.scare(why); ZOMB.op = null; return r; }, // op passa por fora porque outros arquivos também embrulham o scare
  // ele some no mesmo instante; só a risada continua, em algum canto atrás de você
  risada(v = 1) { const at = SUSTO.atras(3.5); if (SOM.tem('riso_palhaco')) SOM.toca('riso_palhaco', { at, reach: 11, v: 1.5 * v, livre: 1 }); else SND.kkk(); },
  // a cena roda até bater; enquanto isso não se vê palhaço nenhum
  cena(passo, fim) { let t = 0; SUSTO.cena = { palhaco: 1, passo(dt) { t += dt; if (G.mons.some(m => m.hunt && m.dist(G.p.pos) < 5) || PAVOR.b || PAVOR.pos > 0) return SUSTO.fim(); passo(t, dt); }, fim }; return true; },
  espera: (a, b) => a + RND() * (b - a),
  virou: (y, k = 1.9) => Math.abs(angD(y, G.p.yaw)) > k,
  // a voz diz "Não olhe para trás". Olhou, ele está lá
  NAO: 0, // posição da frase entre os sussurros gravados (sus_medo)
  naoOlhe() { const y = G.p.yaw; let r = 0; return this.cena((t, dt) => {
    if (t > .5 && this.virou(y)) return this.bate('tras', 'cola', { pan: RND() < .5 ? -.4 : .4 }); if (!r && t > 2.6) { r = 1; SND.respira(SUSTO.atras(.7), .5); } if (r === 1 && t > 5) { r = 2; SND.passoFalso(SUSTO.atras(1.2)); }
    if (t > 8) { SUSTO.fim(); G.say('Você não olhou para trás. Ele ficou magoado.', 3.4); } }); },
  CAIXA: [[0, 0], [4, 1], [7, 2], [4, 3], [5, 4], [2, 5], [7, 6], [4, 7], [0, 8], [4, 9], [7, 10], [9, 11], [7, 12], [5, 13], [4, 14], [2, 15]]
};
SND.caixinha = function (n, at, v = 1) { const f = 1046.5 * Math.pow(2, n / 12); this.tone(f, .9, 'sine', .22 * v, { a: .002, at, reach: 9 }); this.tone(f * 2.76, .28, 'sine', .07 * v, { a: .001, at, reach: 9 }); this.tone(f * 5.4, .09, 'triangle', .04 * v, { a: .001, at, reach: 9 }); this.noise(.018, 5200, 3, .1 * v, { at, reach: 9 }); };

/* ---------- a hora do susto ---------- */
{ const s0 = ZOMB.scare; ZOMB.scare = function (why = 'cara') {
  const o = this.op || {}; if (!PAVOR.on('zombeteiro')) return s0.call(this, why); if (this.st || PAVOR.b || PAVOR.r || PAVOR.pos > 0 || G.dead) return false;
  const J = { tras: ['cola'], porta: ['cola', 'bote', 'cima'], bau: ['mola'], caixa: ['mola'], mimico: ['mola', 'bote'] }, jeito = o.jeito || RND.pick(J[why] || ['bote', 'cima', 'lado', 'treme', 'cola', 'mola']), k = PAVOR.tira('palhaco', PAVOR.EXTRA), c = SUSTO.cena; if (c && c.palhaco) SUSTO.cena = null, c.fim && c.fim();
  SUSTO.breu = 0; GFX.blackout = 0; G.flick = 0; this.why = why; this.wait = null; this.next = 1e9; this.n = 0; SND.cala(0); const curto = !!o.curto, foi = PAVOR.bam(k, { jeito, d: o.d || .72, v: o.v || 1, k: 1, lado: o.lado || (RND() < .5 ? 1 : -1), pan: o.pan || 0, neg: !curto, eco: .12, fim: () => { PAVOR.q = { luz: 0, k: 1, pr: 1 }; PAVOR.pos = .5; SND.cala(1, .7); this.st = null; this.depois(why, curto); } });
  if (!foi) { SND.cala(1, .2); return s0.call(this, why); } this.st = 'pavor'; this.t = 0; if (why === 'mimico' || why === 'bau' || why === 'porta') SUSTO.grande = Math.max(SUSTO.grande, 22); SUSTO.pequeno = Math.max(SUSTO.pequeno, 10); ALBUM.mon('zombeteiro'); return true;
}; }
ZOMB.depois = function (why, curto) {
  if (!G.p || !G.L) return; G.q.push({ t: .3, f: () => PALHACO.risada(curto ? .7 : 1) }); if (curto) return; const p = G.p, f = G.fwd; G.aud(26); G.q.push({ t: .5, f: () => { G.quip('zoeira'); G.puff(p.pos.x + f.x * 1.4, 1.4 + p.Y, p.pos.z + f.z * 1.4, '#ffc23d', 26); } });
  if (!G.port && RND() < .4) G.q.push({ t: 1.6, f: () => { if (!G.L || G.port || G.state !== 'noite') return; G.spawn('ficha', p.pos.x + G.fwd.x, p.Y + .02, p.pos.z + G.fwd.z, RND.int(12, 30)); G.pop('Ele deixou uma ficha. Foi mal aí!', '#ffc23d'); } });
};
{ const p0 = ZOMB.step; ZOMB.step = function (dt) { if (this.st !== 'pavor') return p0.call(this, dt); this.t += dt; if (!PAVOR.b || this.t > 2) this.st = null; SUSTO.step(dt); }; }
{ const c0 = SUSTO.calma; SUSTO.calma = function (r) { return c0.call(this, r) && !PAVOR.b && !(PAVOR.pos > 0) && !FEITICO.mord && !FEITICO.hip && !FEITICO.cara && !FEITICO.teia && !FEITICO.voo; }; }

/* ---------- os sustos grandes dele: todos terminam de repente ---------- */
for (const k of ['cara', 'tras', 'teto', 'espia', 'longe']) delete SUSTO.GRANDES[k];
Object.assign(SUSTO.GRANDES, {
  // a luz acaba e volta. Não tem nada. Aí tem
  apagao() { const P = PALHACO, a = P.espera(1, 1.7), b = a + P.espera(.35, 1.5), volta = RND() < .3; G.flick = a; GFX.blackout = a; SND.whisper(SUSTO.atras(2)); return P.cena(t => { if (t > (volta ? a : b)) P.bate('cara', RND.pick(['bote', 'treme', 'cola'])); }); },
  // "Não olhe para trás"
  tras() { const at = SUSTO.atras(1.4); if (SOM.tem('sus_medo')) SOM.toca('sus_medo', { at, reach: 6, v: 1.9, livre: 1, varia: .02, i: PALHACO.NAO }); else SND.psiu(at); return PALHACO.naoOlhe(); },
  // poeira cai do teto, estala, e ele despenca de cabeça para baixo
  teto() { const P = PALHACO, p = G.p, a = P.espera(1, 2.1); SND.creak(SUSTO.atras(.6)); for (let i = 0; i < 4; i++) G.q.push({ t: .15 + i * .22, f: () => { G.puff(p.pos.x + G.fwd.x, p.Y + 2.5, p.pos.z + G.fwd.z, '#8a7f6a', 6); if (i === 2) SND.estalo(SUSTO.atras(-.6), .5); } }); return P.cena(t => { if (t > a) P.bate('cara', 'cima'); }); },
  // caixinha de música: a manivela vai cansando, falta uma nota... e o boneco pula
  caixinha() { const P = PALHACO, A = RND() * TAU, at = { x: G.p.pos.x + Math.sin(A) * 2.6, z: G.p.pos.z + Math.cos(A) * 2.6 }, n = RND.int(9, 15), fim = P.espera(.5, 1.9); let i = 0, q = .1; return P.cena(t => { if (i < n && t > q) { SND.caixinha(P.CAIXA[i][0], at, 1.1); i++; q = t + .17 + .34 * Math.pow(i / n, 3); if (i === n) q = t + fim; } else if (i >= n && t > q) P.bate('cara', 'mola'); }); },
  // sapato grande vem correndo pelas costas, para bem atrás e fica quieto
  sapato() { const P = PALHACO, y = G.p.yaw, n = 9, fim = P.espera(.6, 1.7); let i = 0, q = .05; return P.cena(t => { if (i < n) { if (t > q) { const at = SUSTO.atras(7 - i * .72); SND.passoFalso(at); SND.squeak(at); i++; q = t + lerp(.34, .17, i / n); if (i === n) q = t + fim; } } else if (P.virou(y, 1.4) || t > q) P.bate(P.virou(y, 1.4) ? 'tras' : 'cara', P.virou(y, 1.4) ? 'cola' : RND.pick(['bote', 'lado'])); }); },
  // a luz pisca três vezes: longe, perto, na cara. Entre uma e outra, breu
  pisca() {
    const P = PALHACO, p = G.p; if (CALM) return false; let D = 0; for (const d of [9, 8, 7, 6]) if (SUSTO.frente(d)) { D = d; break; } if (!D) return false; const v = SUSTO.figura('zombeteiro'), m = { t: RND() * 9, laugh: true }, H = [[.6, D], [1.2, 2.5]], T = 1.75 + RND() * .5; let on = -1; SND.click(0); SND.noise(.5, 500, .8, .3, { to: 120 });
    return P.cena((t, dt) => {
      m.t += dt; const k = H.findIndex(([a]) => t > a && t < a + .11); if (k !== on) { on = k; if (k >= 0) { const q = SUSTO.frente(H[k][1]) || SUSTO.frente(H[k][1] * .7); if (q) { SUSTO.poe(v, q, p.yaw); v.anim(.3, m); } SND.click(0); SND.tone(70 - k * 12, .7, 'sine', .55, { to: 36 }); } else SUSTO.tira(v); }
      if (k >= 0) { SUSTO.ex = k ? .95 : 1.25; GFX.spot.intensity *= k ? .4 : 2.2; GFX.near.intensity *= k ? .5 : 2.5; } else SUSTO.ex = .02; if (t > T) P.bate('cara', RND.pick(['cola', 'bote']));
    }, () => { SUSTO.tira(v); SUSTO.ex = 1; });
  },
  // a sua lanterna morre. Quem aperta F ilumina ele
  lanterna() { const P = PALHACO; if (!G.lan || NET.vendo) return false; const pior = 5.5 + RND() * 2; G.lan = false; SND.click(0); SND.vento(null, .25); G.view(); UI.slots(); G.pop('A sua lanterna apagou! Acenda de novo (F)', '#ffb04a'); let r = 0; return P.cena(t => { if (!r && t > 1.4) { r = 1; SND.respira(SUSTO.atras(-.8), .45); } if (G.lan) P.bate('cara', 'cola'); else if (t > pior) { G.lan = true; G.view(); UI.slots(); P.bate('cara', 'treme'); } }); },
  // um susto curto, a risada vai embora, você respira... e vem o de verdade
  dobro() { const P = PALHACO, a = P.espera(1.5, 3); if (!P.bate('cara', RND.pick(['lado', 'cima']), { d: .34, v: .8, curto: 1 })) return false; G.q.push({ t: .9, f: () => { if (!SUSTO.on() || SUSTO.cena || ZOMB.st) return; P.cena(t => { if (t > a) P.bate('cara', RND.pick(['treme', 'mola'])); }); } }); return true; }
});

/* ---------- o "não olhe para trás" tem relógio próprio: vem umas três ou quatro vezes por noite ---------- */
{ const r0 = SUSTO.reset; SUSTO.reset = function () { r0.call(this); this.nao = 70 + RND() * 50; }; const s0 = SUSTO.step; SUSTO.step = function (dt) { s0.call(this, dt); if (!this.on() || this.cena) return; this.nao -= dt; if (this.nao < 0) { if (this.grande > 7 && this.calma(9) && this.solta('tras')) { this.nao = 130 + RND() * 80; this.pequeno = Math.max(this.pequeno, 14); this.grande = Math.max(this.grande, 22); } else this.nao = 4; } }; }

/* ---------- qualquer hora em que a voz do jogo disser "Não olhe para trás", vale ---------- */
{ const t0 = SOM.toca; SOM.toca = function (n, o) { const s = t0.call(this, n, o); if (n === 'sus_medo' && s && this.ult[n] === PALHACO.NAO && !(o && o.i !== undefined) && !SUSTO.cena && SUSTO.calma(9)) PALHACO.naoOlhe(); return s; }; }
Object.assign(LORE.zombeteiro, { regra: 'Não machuca. Só aparece de repente na sua cara, ri e some.', dica: 'Ouviu "não olhe para trás"? Então não olhe.' });
