'use strict';
/* ===== O pavio da lanterna =====
   Aceso, ele queima. Perto do fim a luz enfraquece e treme; no fim, apaga. Na barca tem uma bancada de pavios: E troca por um novo, de graça. */
const PAVIO = {
  DUR: 210, // segundos de luz acesa com um pavio inteiro
  v() { return G.p && G.p.pavio !== undefined ? G.p.pavio : 1; },
  // força da luz: cheia até 30%, depois cai
  k() { if (G.port) return 1; const v = this.v(); return v > .3 ? 1 : .32 + .68 * v / .3; },
  bruxu() { const v = this.v(); if (G.port || v > .12) return 1; const t = TIME.value; return clamp(.62 + Math.sin(t * 23) * .2 + Math.sin(t * 37 + 1) * .22 + (Math.sin(t * 5.3) > .93 ? -.5 : 0), .08, 1); },
  step(dt) {
    const p = G.p; if (!p || G.port || G.state !== 'noite' || G.dead) return; if (p.pavio === undefined) p.pavio = 1; const a = p.pavio; if (G.lan) p.pavio = Math.max(0, a - dt / this.DUR); const v = p.pavio;
    if (a > .3 && v <= .3) { G.pop('O pavio está acabando', '#ffb04a'); SND.noise(.3, 2200, 1.5, .15); if (!G.run.dicaPv) { G.run.dicaPv = 1; G.say('O pavio da lanterna está no fim. Na barca tem uma bancada com pavio novo.', 5); } } if (a > .1 && v <= .1) G.pop('A luz vai apagar!', '#ff8a5a');
    if (v <= 0 && G.lan) { G.lan = false; SND.click(0); SND.noise(.9, 1400, .8, .3, { a: .05, to: 300 }); FUMO.solta(p.pos.x + G.fwd.x * .5, p.Y + 1.1, p.pos.z + G.fwd.z * .5, 'cinza', 5, .1); G.view(); UI.slots(); G.say('O pavio acabou. Volte à barca e ponha um novo.', 5); }
  },
  troca() { const p = G.p; if (this.v() > .985) { SND.no(); return G.pop('O pavio ainda está inteiro', '#c9b98a'); } p.pavio = 1; G.lan = true; SND.click(3); SND.noise(.5, 1800, .9, .3, { a: .02, to: 600 }); GFX.fx.flash = Math.max(GFX.fx.flash || 0, .12); G.pop('Pavio novo!', '#ffc23d'); G.view(); UI.slots(); },
  // bancada: carretéis de pavio, lata de óleo e uma lanterna de amostra
  bancada() {
    const L = G.L, b = L.boat, X = b.x + 5.7 * BS, Z = b.z - 2.42 * BS, m = make((b, g) => {
      b.em('velha', () => { b.box(1.1, .07, .5, '#5a3d29', 0, .78, 0); for (const s of [-1, 1]) { b.box(.08, .78, .44, '#4a2f1e', s * .48, .39, 0); } b.box(1.0, .05, .4, '#4a2f1e', 0, .25, 0); b.box(1.1, .5, .05, '#4a2f1e', 0, 1.05, -.23); b.box(1.16, .06, .12, '#6b4327', 0, 1.32, -.21); });
      for (const [x, y, c] of [[-.36, .82, '#e8dcc0'], [-.16, .82, '#d8c49a'], [-.3, .28, '#e8dcc0'], [.05, .28, '#c9b48a']]) { b.em('madeira', () => { for (const q of [0, .17]) b.cyl(.085, .085, .02, '#7a5434', x, y + q, .02, 0, 0, 0, 14); }); b.em('corda', () => b.cyl(.065, .065, .15, c, x, y + .085, .02, 0, 0, 0, 14)); }
      b.em('ouro', () => { b.lathe([[0, 0], [.09, 0], [.1, .02], [.1, .13], [.06, .17], [.03, .18], [.03, .22], [0, .22]], '#b98a35', .1, .815, .03, 14); b.tube([[.18, .87, .03], [.27, .93, .03], [.31, 1.0, .03]], .014, .006, '#b98a35', 7); });
      for (let i = 0; i < 6; i++) b.em('corda', () => b.tube([[-.42 + i * .14, 1.24, -.19], [-.42 + i * .14, 1.1, -.17], [-.4 + i * .14, .98, -.18]], .009, .009, '#efe3cb', 5)); b.peca('lanterna', .38, .93, .02, 0, .4, 0, 1.5); g.k = 2.6; g.sph(.03, '#ffb450', .38, .94, .02, 1, 1.7, 1); });
    m.position.set(X, .02, Z); L.boatG.add(m); L.addCol({ x: X, z: Z, w: .56, d: .3 }); G.inter.push({ type: 'pavio', x: X, z: Z + .95, X, Z, on: true, txt: 'Trocar o pavio da lanterna' }); const q = { x: X + .4, y: 1.35, z: Z + .3, z0: Z + .3, c: new THREE.Color('#ffb450'), k: 3.4, barco: 1 }; L.lamps.push(q);
  }
};
{ const e0 = G.enter; G.enter = function (L, port) { const r = e0.call(this, L, port); this.p.pavio = 1; return r; }; }
{ const o0 = BARCA.outfit; BARCA.outfit = function (...a) { const r = o0.apply(this, a); if (!G.port) PAVIO.bancada(); return r; }; }
{ const w0 = G.world; G.world = function (dt) { const r = w0.call(this, dt); PAVIO.step(dt); const v = PAVIO.v(); if (this.lanF && !this.port) { this.lanF.scale.multiplyScalar(.45 + .55 * Math.min(1, v / .3)); this.lanF.position.y = -.06 - .02 * (1 - v); } return r; }; }
{ const u0 = G.use; G.use = function () { const T = this.tg; if (T && T.o && T.o.type === 'pavio' && !(this.frog > 0)) return PAVIO.troca(); return u0.call(this); }; }
{ const k0 = G.key; G.key = function (e) { if (e.code === 'KeyF' && this.state === 'noite' && !this.dead && !this.port && !this.lan && PAVIO.v() <= 0) { SND.click(0); SND.noise(.1, 2600, 2, .15); return this.pop('Sem pavio. Tem um novo na barca', '#c9b98a'); } return k0.call(this, e); }; }
{ const r0 = REV.eu; REV.eu = function () { const r = r0.call(this); G.p.pavio = 1; return r; }; }
// quando a barca sai, a bancada vai junto
{ const s0 = EVT.sai; EVT.sai = function () { const r = s0.call(this); for (const o of G.inter) if (o.type === 'pavio') { o.on0 = o.on0 ?? o.on; o.on = false; } return r; }; }
