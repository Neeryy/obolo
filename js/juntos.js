'use strict';
/* ===== JUNTOS: relíquia pesada se carrega a dois =====
   No jogo em grupo, uma pessoa só não levanta as mais pesadas (caldeirão, busto, baú, relógio e âncora): ela arrasta, devagar e
   fazendo barulho. Quando um amigo aperta E do outro lado, os dois levantam e a relíquia vai entre eles. Quem anda puxa o outro;
   se um larga, leva um susto ou fica longe demais, ela cai. Sozinho (fora do grupo) tudo continua como antes.
   Quem segura fica em it.duo = { a, b }: a é quem pegou primeiro (e é o dono, it.own), b é quem ajuda.
   Cada computador calcula o lugar da relíquia pelos dois bonecos; pela rede só viajam "pegou" (pg), "ajudou" (dj) e "soltou" (sl). */
const JUNTOS = {
  P: 5, // peso (p em js/art.js) a partir do qual precisa de duas pessoas
  ALCANCE: 3, FOLGA: .95, // até onde dá para ajudar; quanto os dois podem se afastar antes de escorregar
  // deita: vai deitada entre os dois. h: altura, w: meia largura, m: meia distância entre as mãos
  JEITO: { relogio: { deita: 1, h: 1.07, w: .2, m: .17 }, ancora: { deita: 1, h: .97, w: .2, m: .13 }, busto: { deita: 1, h: .7, w: .2, m: .17 }, bau: { h: .51, w: .37, m: .15 }, caldeirao: { h: .52, w: .31, m: .2 } },
  _m: new THREE.Matrix4(), _x: new V3(), _y: new V3(), _z: new V3(),
  jeito(it) { return this.JEITO[it.k] || { h: .7, w: .3, m: .2 }; },
  pesada(it) { return !!(it && it.d.big && !it.d.obj && it.d.p >= this.P); },
  vale(it) { return NET.on && NET.A.size > 0 && this.pesada(it); },
  tem(it, id) { return !!it && (it.own === id || !!(it.duo && it.duo.b === id)); }, // id está com ela nas mãos?
  de(id) { for (const it of G.items) if (it.duo && it.st === 'mao' && (it.duo.a === id || it.duo.b === id)) return it; return null; },
  par(it) { const D = it.duo; return D && D.b ? (D.a === NET.me ? D.b : D.a) : null; }, // com quem eu carrego

  /* ---------- pegar, ajudar e soltar ---------- */
  pega(it, quem) { // já está na mão de quem: sai da mão e vai para o chão, arrastada
    if (!this.vale(it)) return; const m = it.mesh; if (m.parent) m.parent.remove(m); swapMat(m, false); m.scale.setScalar(it.s); GFX.scene.add(m); it.tomba = null;
    const H = this.ponto(quem), c = new V3().copy(it.pos); if (H && Math.hypot(c.x - H.x, c.z - H.z) > this.ALCANCE) { const y = H.yaw || 0; c.set(H.x - Math.sin(y) * 1.1, H.y, H.z - Math.cos(y) * 1.1); }
    it.duo = { a: quem, b: null, u: 0, c, o: c.clone(), v: new V3(), ga: new V3(), gb: new V3(), anda: 0, bate: 0, longe: 0, t: 0, q0: m.quaternion.clone(), p0: m.position.clone(), n: 1 }; it.halo.visible = quem !== NET.me; SND.noise(.3, 260, 1.1, .3, { at: { x: c.x, z: c.z } });
    if (quem === NET.me && !G.run.dicaJ) { G.run.dicaJ = 1; G.pop('Pesada demais para uma pessoa só. Um amigo aperta E nela e ajuda', '#ffc23d'); }
  },
  pede(it) { const p = G.p, D = it.duo; if (p.big || !D || D.b || D.a === NET.me) return SND.no(); if (NET.cli) { if (it.ped > performance.now()) return; it.ped = performance.now() + 900; return NET.ask('dj', it.id); } NET.tell('dj', it.id, NET.me); this.ajuda(it, NET.me); },
  ajuda(it, quem) {
    const D = it.duo; if (!D || D.b || D.a === quem) return; it.ped = 0; D.b = quem; D.t = 0; D.longe = 0; it.halo.visible = false; SND.thud({ x: D.o.x, z: D.o.z }, .16); if (quem === NET.me) { G.grab = null; UI.ring(0); if (BARCA.cart && BARCA.cart.held) BARCA.cart.held = false; G.p.big = it; G.view(); SND.pick(0); }
    if (D.a === NET.me || quem === NET.me) { UI.slots(); G.pop(`Você e ${NET.nome(this.par(it))} levantaram! Andem juntos`, '#7fe08a'); }
  },
  avisa(it, quem) { if (it && it.duo && G.p && G.p.big === it && quem !== NET.me) { G.pop(`${NET.nome(quem)} soltou!`, '#ff6a5a'); G.shake(.25); } },
  // sai das mãos dos dois; guarda como estava, para tombar em vez de pular para o lugar
  larga(it) { const D = it.duo; if (!D) return; it.duo = null; it.tomba = { t: 0, q: it.mesh.quaternion.clone(), p: it.mesh.position.clone() }; if (G.p && G.p.big === it) this.some(); },
  solta(it, thr) { // eu soltei
    const D = it.duo, p = G.p, f = G.fwd, L = G.L, P = it.pos; let x = D.o.x, z = D.o.z; if (L.at(x, z) === SOLID || Math.hypot(x - p.pos.x, z - p.pos.z) > 4) { x = p.pos.x; z = p.pos.z; } const fy = L.floor(x, z), y = Math.max(fy + .04, D.b ? D.o.y - .25 : fy + .04), ry = D.ry || 0, v = D.v; this.larga(it);
    swapMat(it.mesh, false); it.st = 'mundo'; it.rest = false; it.mesh.rotation.set(0, ry, 0); P.set(x, y, z); it.vel.set(clamp(v.x, -4, 4) + (thr ? f.x * 3.6 : 0), thr && D.b ? 1.8 : .2, clamp(v.z, -4, 4) + (thr ? f.z * 3.6 : 0)); it.halo.visible = true; if (it.beam) it.beam.visible = true; G.view(); UI.slots(); NET.soltou(it);
  },
  escapa(it, t) { const D = it.duo; if (!D || !D.b) return; G.pop(t, '#ff6a5a'); G.shake(.35); SND.sting && SND.no(); G.damage(it, .4, { x: D.o.x, y: D.o.y, z: D.o.z }); if (!it.duo || !G.items.includes(it)) return; G.p.big = null; this.solta(it, false); },

  /* ---------- onde ela está ---------- */
  ponto(id) { if (id === NET.me) { const p = G.p; return p && { x: p.pos.x, y: p.Y, z: p.pos.z, yaw: p.yaw }; } const a = NET.A.get(id); return a && a.a ? { x: a.pos.x, y: a.Y, z: a.pos.z, yaw: a.yaw } : null; },
  // o mesmo ponto visto do lado de cá, quando um dos dois já passou pela porta da escada
  perto(P, R) {
    if (!P || Math.hypot(P.x - R.x, P.z - R.z) < 6) return P; let b = P, bd = 5; for (const e of PORTAL.ends) { if (e.L !== G.L || !e.on || !e.to || !e.to.on || Math.hypot(P.x - e.O.x, P.z - e.O.z) > 6) continue; const v = new V3(P.x, P.y, P.z).applyMatrix4(PORTAL.M(e)), d = Math.hypot(v.x - R.x, v.z - R.z); if (d < bd) { bd = d; b = { x: v.x, y: v.y, z: v.z, yaw: P.yaw, pt: 1 }; } } return b;
  },
  // x, y, z: eixos da relíquia no mundo; devolve a rotação
  gira(x, y, z) { return new THREE.Quaternion().setFromRotationMatrix(this._m.makeBasis(x, y, z)); },
  // d: direção (no chão) da relíquia para quem segura; e: inclinação
  eixos(J, d, e) { const s = Math.sin(e), c = Math.cos(e); if (J.deita) { const y = new V3(d.x * s, c, d.z * s), z = new V3(-d.x * c, s, -d.z * c); return [new V3().crossVectors(y, z), y, z]; } const x = new V3(d.x * c, s, d.z * c), y = new V3(-d.x * s, c, -d.z * s); return [x, y, new V3().crossVectors(x, y)]; },
  leva(it, D, dt) {
    const L = G.L, J = this.jeito(it), s = it.s, meu = D.a === NET.me || D.b === NET.me, R = this.ponto(meu ? NET.me : D.a), A = D.a === NET.me ? R : this.perto(this.ponto(D.a), R || {}); D.t += dt; if (!R || !A) return; let B = D.b ? D.b === NET.me ? R : this.perto(this.ponto(D.b), R) : null; const dono = D.a === NET.me;
    D.u = clamp(D.u + (B ? dt * 3.4 : -dt * 4)); const u = smooth(0, 1, D.u);
    // arrastada por um só: vai atrás de quem puxa, com a ponta de baixo raspando no chão
    const c = D.c, corda = J.deita ? J.h * s * .8 + .42 : J.w * s * 2 + .5; if (Math.hypot(c.x - A.x, c.z - A.z) > 3) { const q = this.perto({ x: c.x, y: c.y, z: c.z }, A); c.set(q.x, q.y, q.z); } let dx = c.x - A.x, dz = c.z - A.z, d = Math.hypot(dx, dz); if (d < .05) { dx = -Math.sin(A.yaw); dz = -Math.cos(A.yaw); d = 1; }
    const x0 = c.x, z0 = c.z; if (d > corda) { c.x = A.x + dx / d * corda; c.z = A.z + dz / d * corda; } else if (d < corda * .55) { const k = Math.min(1, dt * 5); c.x = lerp(c.x, A.x + dx / d * corda * .55, k); c.z = lerp(c.z, A.z + dz / d * corda * .55, k); } L.collide(c, .2, 'i', L.floor(c.x, c.z)); c.y = L.floor(c.x, c.z); const rasto = Math.hypot(c.x - x0, c.z - z0); dx = A.x - c.x; dz = A.z - c.z; d = Math.hypot(dx, dz) || 1; const n1 = { x: dx / d, z: dz / d };
    const [X1, Y1, Z1] = this.eixos(J, n1, J.deita ? .98 + Math.sin(D.anda * 9) * .03 : .3 + Math.sin(D.anda * 9) * .02), q1 = this.gira(X1, Y1, Z1), p1 = new V3(c.x, c.y, c.z); if (J.deita) p1.set(c.x - n1.x * Math.cos(.98) * J.w * s, c.y + Math.sin(.98) * J.w * s, c.z - n1.z * Math.cos(.98) * J.w * s); else p1.addScaledVector(X1, J.w * s);
    if (!B && rasto < 1) { D.anda += rasto; if (D.anda - D.n > 0) { D.n = D.anda + .8; const at = { x: c.x, z: c.z }; SND.noise(.34, 240 + RND() * 90, 1.1, .42, { at }); SND.thud(at, .1); if (dono) { G.noise(c.x, c.z, 11); G.p.nz = Math.max(G.p.nz, .6); } } }
    let q = q1, P = p1, ej = [X1, Y1, Z1];
    if (B) { // levantada pelos dois
      let ex = A.x - B.x, ez = A.z - B.z; const e = Math.hypot(ex, ez) || 1; ex /= e; ez /= e; const n2 = { x: ex, z: ez }, M = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2, z: (A.z + B.z) / 2 }, mx = M.x, mz = M.z, inc = clamp((A.y - B.y) / e, -.6, .6); L.collide(M, .3, 'i', M.y); const px = M.x - mx, pz = M.z - mz, pr = Math.hypot(px, pz);
      const w = D.anda += Math.hypot(mx - (D.mx ?? mx), mz - (D.mz ?? mz)) > 1 ? 0 : Math.hypot(mx - (D.mx ?? mx), mz - (D.mz ?? mz)), [X2, Y2, Z2] = this.eixos(J, n2, J.deita ? Math.PI / 2 - inc : inc), bal = Math.sin(w * 3.4) * .025, y = M.y + 1.05 + bal, p2 = new V3(M.x, y, M.z).addScaledVector(Y2, -J.h * s * .5); q = q1.clone().slerp(this.gira(X2, Y2, Z2), u); P = p1.clone().lerp(p2, u); ej = [X1.lerp(X2, u), Y1.lerp(Y2, u), Z1.lerp(Z2, u)];
      if (dono && D.mx !== undefined && dt > 0 && D.u > .8) { // bateu na parede, ficou para trás ou alguém entrou no meio
        const vx = (mx - D.mx) / dt, vz = (mz - D.mz) / dt, f = pr > .02 ? -(vx * px + vz * pz) / pr : 0; D.bate -= dt; if (pr > .06 && f > 2 && f < 9 && D.bate < 0) { D.bate = .9; G.shake(.22); SND.thud(M, .4); G.noise(M.x, M.z, 11); G.damage(it, Math.min(.42, f * .09), { x: M.x, y: y, z: M.z }); if (!it.duo) return; }
        const max = this.boa(it) + this.FOLGA, cego = !B.pt && !A.pt && !L.los(A.x, A.z, B.x, B.z); D.longe = e > max || cego || pr > .9 ? D.longe + dt : 0; if (D.longe > (cego ? .7 : .35) || e > max + 1.1) return this.escapa(it, 'Escorregou das mãos!');
      } D.mx = mx; D.mz = mz;
      if (meu) this.puxa(it, D.a === NET.me ? B : A, dt);
    } else { D.mx = undefined; if (D.b && dono && (D.longe += dt) > 1.2) { G.p.big = null; return this.solta(it, false); } }
    const m = it.mesh, k = Math.min(1, D.t * 5); if (D.q0 && k < 1) { m.quaternion.slerpQuaternions(D.q0, q, k); m.position.lerpVectors(D.p0, P, D.p0.distanceTo(P) < 3 ? k : 1); } else { D.q0 = null; m.quaternion.copy(q); m.position.copy(P); }
    const ox = D.o.x, oz = D.o.z; D.o.copy(P).addScaledVector(ej[1], J.h * s * .5); if (dt > 0 && Math.hypot(D.o.x - ox, D.o.z - oz) < 1.5) { D.v.x = damp(D.v.x, (D.o.x - ox) / dt, 12, dt); D.v.z = damp(D.v.z, (D.o.z - oz) / dt, 12, dt); } it.pos.set(D.o.x, P.y, D.o.z); D.ry = Math.atan2(ej[0].x, ej[0].z) - Math.PI / 2; // de frente para o mesmo lado quando fica em pé
    if (J.deita) { D.ga.copy(P).addScaledVector(ej[1], J.h * s * .93); D.gb.copy(P).addScaledVector(ej[1], J.h * s * .07); } else { D.ga.copy(P).addScaledVector(ej[0], J.w * s).addScaledVector(ej[1], J.h * s * .35); D.gb.copy(P).addScaledVector(ej[0], -J.w * s).addScaledVector(ej[1], J.h * s * .35); }
  },
  boa(it) { const J = this.jeito(it); return (J.deita ? J.h : J.w * 2) * it.s + .95; }, // distância boa entre os dois
  // um puxa o outro, como numa corda
  puxa(it, O, dt) {
    const p = G.p, L = G.L; if (dt <= 0 || G.state !== 'noite' || G.dead) return; const dx = O.x - p.pos.x, dz = O.z - p.pos.z, d = Math.hypot(dx, dz) || 1, nx = dx / d, nz = dz / d, b = this.boa(it); let v = 0; if (d > b) v = Math.min(4.8, (d - b) * 4.8); // andando cada um para um lado, trava; correndo, escapa
    else if (d < b - .5) v = -Math.min(3, (b - .5 - d) * 6); if (!v) return; p.pos.x += nx * v * dt; p.pos.z += nz * v * dt; L.collide(p.pos, .36, 'p', p.Y);
  },
  // depois que cai: fica em pé rolando do jeito que estava
  tombando(it, dt) { const T = it.tomba, m = it.mesh; if (it.st !== 'mundo') { it.tomba = null; return; } if (T.ry === undefined) { T.ry = m.rotation.y; T.o = T.p.clone().sub(it.pos); if (T.o.length() > 2.5) { it.tomba = null; return; } T.f = new THREE.Quaternion().setFromAxisAngle(YUP, T.ry); } T.t += dt; const k = Math.min(1, T.t / .38), e = k * k * (3 - 2 * k); if (k >= 1) { m.rotation.set(0, T.ry, 0); m.position.copy(it.pos); it.tomba = null; return; } m.quaternion.slerpQuaternions(T.q, T.f, e); m.position.copy(it.pos).addScaledVector(T.o, 1 - e); },

  /* ---------- peso e velocidade de quem carrega ---------- */
  kg(it) { return it && it.duo ? it.duo.b ? kgDe(it) * .6 : kgDe(it) * 1.25 : kgDe(it) * 1.25; },
  vel() { const it = G.p.big; return it && it.duo ? it.duo.b ? .82 : .52 : 1; },
  corre() { const it = G.p.big; return !(it && it.duo && !it.duo.b); },
  texto(it) { const p = this.par(it); return p ? `${it.d.n}, com ${NET.nome(p)}. Andem juntos. G solta` : `${it.d.n}. Pesada demais: chame alguém para ajudar. G solta`; },

  /* ---------- as minhas mãos nela ---------- */
  maos(manga) { this.some(); const it = G.p.big, J = this.jeito(it), H = this.H = new THREE.Group(); part(H, b => { for (const q of [-1, 1]) { b.peca('mao_aberta', q * J.m, 0, 0, 0, 0, 0, [q, 1, 1]); manga(b, q * (J.m + .003), -.02, .048, q); } }); H.traverse(m => { if (m.isMesh) m.castShadow = false; }); GFX.scene.add(H); this.poeMaos(); },
  some() { if (this.H) { GFX.scene.remove(this.H); this.H.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); this.H = null; } },
  poeMaos() { const it = G.p && G.p.big, D = it && it.duo; if (!this.H) return; if (!D || G.dead) return this.some(); const g = D.a === NET.me ? D.ga : D.gb, p = G.p, a = Math.atan2(p.pos.x - g.x, p.pos.z - g.z), H = this.H; H.position.set(g.x + Math.sin(a) * .02, g.y - .05, g.z + Math.cos(a) * .02); H.rotation.set(0, a, 0); },
  // o boneco do amigo fica de frente para ela e olha para onde quiser
  boneco(a, dt) {
    const it = this.de(a.id), r = a.v.root, h = a.v.head; if (!it || a.morto || a.frog) { if (a.jv) { a.jv = 0; h.rotation.y = 0; } return; } const o = it.duo.o, t = Math.hypot(o.x - a.pos.x, o.z - a.pos.z) < 5 ? Math.atan2(o.x - a.pos.x, o.z - a.pos.z) : r.rotation.y, y = r.rotation.y; a.jv = Math.min(1, (a.jv || 0) + dt * 5); r.rotation.y = y + angD(y, t) * a.jv; h.rotation.y = clamp(angD(t, y), -1.25, 1.25) * a.jv;
  },
  step(dt) { if (!G.L || !G.p) return; for (const it of G.items.slice()) { if (it.duo) { if (it.st !== 'mao') { it.duo = null; if (G.p.big === it) { G.p.big = null; G.view(); UI.slots(); } } else this.leva(it, it.duo, dt); } else if (it.tomba) this.tombando(it, dt); } this.poeMaos(); },
  // mirando numa relíquia que um amigo arrasta sozinho
  mira() {
    const p = G.p, c = GFX.cam.position, f = G.fwd; if (!NET.on || p.big || G.frog > 0 || G.port) return null; let b = null, ba = .5; for (const it of G.items) { const D = it.duo; if (!D || D.b || D.a === NET.me || it.st !== 'mao') continue; const x = D.o.x - c.x, y = D.o.y - c.y, z = D.o.z - c.z, d = Math.hypot(x, y, z); if (d > this.ALCANCE) continue; const a = Math.acos(clamp((x * f.x + y * f.y + z * f.z) / (d || 1), -1, 1)); if (a < ba && G.L.los(p.pos.x, p.pos.z, D.o.x, D.o.z)) { ba = a; b = it; } } return b;
  }
};
{ const w0 = G.world; G.world = function (dt) { const r = w0.call(this, dt); JUNTOS.step(dt); return r; }; }
{ const a0 = G.arranca; G.arranca = function (it) { if (it.duo) JUNTOS.larga(it); else it.tomba = null; return a0.call(this, it); }; }
{ const r0 = G.release; G.release = function (it, thr) { return it.duo ? JUNTOS.solta(it, thr) : r0.call(this, it, thr); }; }
{ const t0 = G.take; G.take = function (it) { return it.duo ? JUNTOS.pede(it) : t0.call(this, it); }; }
{ const t0 = G.target; G.target = function () { const it = JUNTOS.mira(); return it ? { it } : t0.call(this); }; }
{ const c0 = G.clear; G.clear = function () { JUNTOS.some(); return c0.call(this); }; }
{ const a0 = Mon.prototype.agarra; Mon.prototype.agarra = function (it) { if (it.duo) G.arranca(it); return a0.call(this, it); }; }
Object.assign(PEDIDOS, { dj(a, id) { const it = NET.item(id), D = it && it.duo; if (!D || it.st !== 'mao' || D.b || D.a === a.id || a.morto || JUNTOS.de(a.id) || Math.hypot(a.pos.x - D.o.x, a.pos.z - D.o.z) > 6) return NET.tell('ng', a.id, id); JUNTOS.ajuda(it, a.id); NET.tell('dj', id, a.id); } });
Object.assign(AVISOS, { dj(id, quem) { const it = NET.item(id); if (it) JUNTOS.ajuda(it, quem); } });
