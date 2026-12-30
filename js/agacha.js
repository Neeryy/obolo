'use strict';
/* ===== Agachado: cócoras de verdade, andando que nem pato e espiando por cima =====
   A perna agora tem joelho (js/rede.js): a coxa deita, a canela fica em pé e os joelhos abrem para os lados. */
const AGACHA = {
  Q: new THREE.Quaternion(), R: new THREE.Quaternion(), E: new THREE.Euler(), Y: new V3(0, 1, 0),
  // continua cuidando do boneco enquanto ele termina de levantar
  sai(b, dt) { const a = b.ag; if (!a) return false; if (a.c < .02) { this.solta(b); return false; } return true; },
  solta(b) { const o = b.ag && b.ag.o; b.ag = null; if (!o) return; for (const l of [o.lL, o.lR]) { l.rotation.set(0, 0, 0); l.scale.y = 1; l.userData.k.rotation.set(0, 0, 0); l.userData.k.position.set(0, -.3, 0); l.userData.k.scale.y = 1; } o.body.position.set(0, 0, 0); o.body.rotation.set(0, 0, 0); o.body.scale.set(1, 1, 1); o.head.position.set(0, 1.26, .01); o.head.rotation.set(0, 0, 0); o.aL.rotation.set(0, 0, 0); o.aR.rotation.set(0, 0, 0); },
  anda(b, s, dt, o) {
    const a = b.ag || (b.ag = { c: 0, v: 0, w: 0, k: 0, t: 0, o, esp: 1.6, e: 0 }); a.o = o; const alvo = s.cr ? 1 : 0; a.v += ((alvo - a.c) * 150 - a.v * 15) * dt; a.c = Math.max(0, a.c + a.v * dt); a.t += dt; const c = Math.min(1.12, a.c), k = a.k = damp(a.k, Math.min(1, s.real / 1.4), 10, dt); a.w += s.real * dt * 5.2; const S = Math.sin(a.w), C = Math.cos(a.w), pa = k * c;
    // parado: de tempos em tempos estica o pescoço, olha para um lado e para o outro e se encolhe de novo
    a.esp -= dt; if (k > .2) a.esp = Math.max(a.esp, .8); if (a.esp < -2.1) a.esp = 2.2 + Math.random() * 2.5; const u = a.esp < 0 ? -a.esp : 0; a.e = damp(a.e, u > 0 && u < 1.9 ? 1 : 0, 13, dt); const olha = a.e * Math.sin(clamp((u - .35) / 1.3) * TAU) * .95, treme = Math.sin(a.t * 31) * .006 * c * (1 - a.e);
    const { body, head, lL, lR, aL, aR, luz, fogo, wand, boca } = o, inc = .4 * c - a.e * .16, rol = S * .17 * pa; body.rotation.order = 'YXZ'; body.position.set(S * .05 * pa, -.288 * c + a.e * .07 + Math.abs(C) * .05 * pa + treme, (-.27 + a.e * .06) * c); body.rotation.set(inc, -S * .16 * pa, rol); body.scale.set(1 + .05 * (c - 1 + Math.max(0, 1 - Math.abs(a.v) * .3) * .4) * c, 1 - Math.min(.1, Math.abs(a.v) * .012), 1);
    for (const [l, n] of [[lL, -1], [lR, 1]]) { // coxa deitada, joelho para fora, canela em pé
      const f = S * -n, sobe = Math.max(0, C * n) * pa, th = -(1.5 + .3 * sobe + a.e * -.22 - f * .2 * pa) * c - inc, sp = n * (.72 + .12 * sobe) * c; l.rotation.set(th, sp, 0); l.position.y = .6; l.scale.y = 1 - .06 * c; this.E.set(body.rotation.x, body.rotation.y, body.rotation.z, 'YXZ'); this.Q.setFromEuler(this.E); this.R.setFromEuler(l.rotation); this.Q.multiply(this.R).invert(); this.R.setFromAxisAngle(this.Y, n * .5 * c); this.Q.multiply(this.R); this.E.set(.55 * sobe, 0, -n * .16 * sobe, 'XYZ'); this.R.setFromEuler(this.E); this.Q.multiply(this.R); const K = l.userData.k; K.quaternion.slerpQuaternions(K.quaternion.identity(), this.Q, Math.min(1, c * 1.4)); }
    boca.fala(dt, s.grito ? 1 : s.voz || 0); head.position.set(0, 1.26 + a.e * .1 - .035 * c * (1 - a.e), .01 + .05 * c); head.rotation.order = 'YXZ'; head.rotation.set(clamp(-s.pitch, -.7, .7) - inc * .95 - boca.tomba - Math.abs(C) * .06 * pa, olha + S * .12 * pa, -rol * 1.25);
    // mãozinhas na frente, na ponta dos dedos
    const g = S * .32 * pa; aL.rotation.x = damp(aL.rotation.x, s.big ? -1.15 : s.lan ? -1.25 - s.pitch * .3 + g * .3 : -1.5 + g - a.e * .25, 12, dt); aR.rotation.x = damp(aR.rotation.x, s.big ? -1.15 : s.item ? -1.2 : s.grito ? -2.6 : s.golpe ? -2.3 : -1.5 - g - a.e * .25, s.golpe ? 30 : 12, dt); aL.rotation.z = s.big ? .12 : -.2 * c + Math.sin(a.t * 3.1) * .05; aR.rotation.z = s.big ? -.12 : .2 * c - Math.sin(a.t * 3.1 + 1) * .05; luz.rotation.x = -aL.rotation.x - body.rotation.x; luz.visible = !s.big; fogo.visible = !!s.lan; wand.visible = !s.item && !s.big;
  },
  /* ----- na sua tela: agachar tem peso, o joelho estala e a câmera ginga que nem pato ----- */
  y: 0, vy: 0, cr: 0, pw: 0,
  camera(dt) {
    const p = G.p; if (!p || G.dead || G.state !== 'noite' || G.frog > 0) return; const cr = p.cr ? 1 : 0; if (cr !== this.cr) { this.cr = cr; this.vy = cr ? -1.5 : 1.1; if (!G.port) SND.noise(.05, cr ? 1500 : 2100, 3, .1); if (cr && RND() < .5) SND.noise(.035, 2600, 5, .12, { delay: .09 }); } this.vy += (-this.y * 210 - this.vy * 13) * dt; this.y += this.vy * dt; if (CALM) return;
    const c = GFX.cam, k = clamp(p.crouch) * clamp((G.real || 0) / 1.4); this.pw += (G.real || 0) * dt * 3.4; c.position.y += this.y * .8 + (Math.abs(Math.sin(this.pw)) - .5) * .045 * k; c.rotation.z += Math.sin(this.pw) * .034 * k; c.position.x += Math.cos(p.yaw) * Math.sin(this.pw) * .035 * k; c.position.z -= Math.sin(p.yaw) * Math.sin(this.pw) * .035 * k; if (this.vm0 !== G.vm) this.vm0 = G.vm; if (G.vm && k > .02) { G.vm.rotation.z += Math.sin(this.pw - .5) * .05 * k; G.vm.position.y += this.y * .25; } c.updateMatrixWorld(true);
  }
};
{ const s0 = G.step; G.step = function (dt) { const r = s0.call(this, dt); if (!TRAMPA.queda) AGACHA.camera(dt); return r; }; }
