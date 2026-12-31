'use strict';
/* ===== Varinha de levitar: segure o clique e o que estiver na mira flutua na sua frente =====
   A varinha não atordoa mais monstro nenhum. Com as mãos vazias e a varinha na mão:
   - segure o botão esquerdo mirando numa relíquia, num objeto solto ou num amigo: ele sobe e segue a mira;
   - a rodinha do mouse aproxima ou afasta; solte o botão e ele cai (relíquia que bate ou cai de alto perde valor);
   - solte em cima do carrinho e a relíquia cai dentro; botão direito arremessa longe.
   A varinha tem fôlego: dura 8 s seguidos (mais 2 s por lasca comprada e 4 s com Hécate) e recarrega sozinha.
   Rede: quem levanta manda na posição do que levanta e conta para os outros no campo "lv" (e "la" para amigo).
   Quem decide o estrago de relíquia é o capitão, como sempre. */
const LEVITA = {
  ALCANCE: 9, it: null, a: null, pede: 0, baixo: false, dist: 2.6, cd: 0, longe: 0, raios: new Map(), luz: null,
  max() { const p = G.p; return 4 + (p && p.wand ? p.wand : 2) * 2; },
  pode() { const p = G.p; return !!p && G.state === 'noite' && !G.port && !G.dead && !(G.frog > 0) && !UI.paused && !(typeof DISF !== 'undefined' && DISF.eu); },
  // o que está na mira: relíquia, objeto solto ou amigo, o mais perto do centro da tela
  mira() {
    const O = GFX.cam.position, f = G.fwd, L = G.L, p = G.p; let b = null, bs = 1e9;
    const olha = (x, y, z, r, o) => { const dx = x - O.x, dy = y - O.y, dz = z - O.z, t = dx * f.x + dy * f.y + dz * f.z; if (t < .3 || t > this.ALCANCE) return; const d = Math.hypot(dx - f.x * t, dy - f.y * t, dz - f.z * t); if (d > r + t * .03 || !L.los(p.pos.x, p.pos.z, x, z)) return; const s = d + t * .05; if (s < bs) { bs = s; b = { ...o, t }; } };
    for (const it of G.items) if (it.st === 'mundo' && !it.arca) olha(it.pos.x, it.pos.y + (it.d.big ? .35 : .15), it.pos.z, it.d.big ? .55 : .36, { it });
    if (NET.on) for (const a of NET.A.values()) if (a.a && !a.morto && !a.sumiu && a.v.root.visible) olha(a.pos.x, a.Y + 1, a.pos.z, .6, { a });
    return b;
  },
  comeca() {
    const p = G.p; if (!this.pode() || this.it || this.a) return; if (p.vara === undefined) p.vara = this.max();
    if (p.vara < .6) { SND.no(); return G.pop('A varinha está recarregando', '#c9b98a'); }
    const alvo = this.mira(); G.anima('magia'); if (!alvo) { SND.no(); return; } p.kick = 1; SND.wand(); G.shake(.08);
    if (alvo.a) { this.a = alvo.a; this.dist = clamp(alvo.t, 2, 5); G.pop(`${alvo.a.n} está flutuando!`, '#8fe8ff'); G.aud(6); return; }
    const it = alvo.it; if (it.fake) return G.take(it); this.dist = clamp(alvo.t, 1.6, 4.5);
    if (NET.cli) { this.pede = it.id; return NET.ask('lv', it.id); } this.pega(it, NET.me);
  },
  // quem manda nas relíquias (capitão ou quem joga sozinho) marca a relíquia como flutuando
  pega(it, quem) { if (!it || it.st !== 'mundo' || it.arca) return; NET.tell('lv', it.id, quem); this.marca(it, quem); },
  marca(it, quem) { it.st = 'voa'; it.own = quem; it.rest = false; it.vel.set(0, 0, 0); it.voaT = G.t; it.halo.visible = false; if (!it.mesh.parent) GFX.scene.add(it.mesh); if (quem === NET.me) { this.it = it; this.pede = 0; this.longe = 0; } },
  solta(joga) {
    if (this.a) { this.a = null; return; } const it = this.it; if (!it) return; this.it = null; if (!G.items.includes(it) || it.st !== 'voa') return;
    const c = BARCA.cart, L = G.L;
    if (!joga && c && c.mon < 0 && G.valioso(it) && Math.hypot(it.pos.x - c.pos.x, it.pos.z - c.pos.z) < 1.15 && it.pos.y < L.floor(c.pos.x, c.pos.z) + 2.4 && BARCA.room() + (it.d.big ? 2 : 1) <= CARRO.MAX) return BARCA.load(it); // em cima do carrinho: cai dentro
    const f = G.fwd, v = it.vel; if (joga) { v.set(f.x * 11, 2.4 + f.y * 8, f.z * 11); SND.arremesso(); }
    G.pousa(it, it.pos.x, it.pos.y, it.pos.z, v.x, v.y, v.z, it.mesh.rotation.y); it.nofrag = 0; it.own = NET.me; NET.soltou(it); it.own = null;
  },
  // bateu na parede ou no chão com força: perde valor (quem decide é o capitão)
  bate(it, f) { if (this.cd > G.t || f < .08) return; this.cd = G.t + .35; SND.thud(it.pos, .3); if (NET.cli) NET.ask('av', it.id, R2(Math.min(f, 2))); else G.damage(it, Math.min(f, 2), it.pos); },
  voa(it, P, dt) {
    const L = G.L, v = it.vel, q = it.pos, ox = q.x, oz = q.z; v.x += ((P.x - q.x) * 40 - v.x * 9) * dt; v.y += ((P.y - q.y) * 40 - v.y * 9) * dt; v.z += ((P.z - q.z) * 40 - v.z * 9) * dt; const s = Math.hypot(v.x, v.y, v.z); if (s > 14) v.multiplyScalar(14 / s);
    q.addScaledVector(v, dt); const sp = Math.hypot(v.x, v.z); if (L.collide(q, .22, 'i', q.y)) { if (sp > 3.2) this.bate(it, (sp - 2.5) * .14); const nx = q.x - ox, nz = q.z - oz, nl = Math.hypot(nx, nz) || 1, d = (v.x * nx + v.z * nz) / nl; v.x -= 1.4 * d * nx / nl; v.z -= 1.4 * d * nz / nl; v.x *= .5; v.z *= .5; }
    const fl = L.floor(q.x, q.z) + .06; if (q.y < fl) { if (v.y < -3.2) this.bate(it, (-v.y - 3) * .13); q.y = fl; v.y = Math.max(0, v.y); }
    it.mesh.position.copy(q); it.mesh.position.y += Math.sin(G.t * 4 + it.id) * .03; it.mesh.rotation.y += dt * .9; it.mesh.rotation.x = clamp(v.z * .05, -.4, .4);
    this.longe = Math.hypot(P.x - q.x, P.z - q.z) > 3.5 ? this.longe + dt : 0; if (this.longe > 1.1) { G.pop('Prendeu atrás da parede', '#c9b98a'); this.solta(false); }
  },
  // o que vai para os outros: [id da relíquia ou 0, ponto x, y, z] e o amigo levantado
  envia() { const P = this.ponto; if (!P || !(this.it || this.a)) return { lv: null, la: null }; const I2 = v => Math.round(v * 100) / 100; return { lv: [this.it ? this.it.id : 0, I2(P.x), I2(P.y), I2(P.z)], la: this.a ? this.a.id : null }; },
  // alguém está me levantando? (roda antes do passo do jogo)
  antes(dt) {
    const p = G.p, L = G.L; this.sobe = null; if (!p || !L || !NET.on || G.dead || G.port) return; for (const a of NET.A.values()) if (a.la === NET.me && a.lv && !a.morto && !a.sumiu) this.sobe = a;
    const A = this.sobe; if (!A) { if (this.voando) { this.voando = false; G.presa = false; } return; } if (!this.voando) { this.voando = true; G.pop(`${A.n} está te levantando com a varinha!`, '#8fe8ff'); G.aud(8); if (SND.sobe) SND.sobe(); }
    const q = A.lv, fl = L.floor(p.pos.x, p.pos.z), i = L.i(L.gx(p.pos.x), L.gz(p.pos.z)), teto = (L.indoor || (L.ub && L.ub[i])) && !(L.sky_ && L.sky_[i]) ? L.h[i] : 9, Y = clamp(q[2] - 1.05, fl, fl + Math.max(.3, teto - 2.1));
    this.guarda = {}; for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ShiftLeft', 'Space']) if (KEY[k]) { this.guarda[k] = true; KEY[k] = false; } // pendurado no ar não dá para andar
    p.vel.x = clamp((q[1] - p.pos.x) * 5, -6, 6); p.vel.z = clamp((q[3] - p.pos.z) * 5, -6, 6); p.vy = clamp((Y - p.Y) * 5, -4, 4) + 12.5 * dt; if (p.Y < fl + .43) p.Y = Math.max(p.Y, fl + .44);
  },
  depois() { if (this.guarda) { for (const k in this.guarda) KEY[k] = true; this.guarda = null; } },
  step(dt) {
    const p = G.p, L = G.L; if (!p || !L) return; if (p.vara === undefined) p.vara = this.max();
    if (this.it && (!G.items.includes(this.it) || this.it.st !== 'voa' || this.it.own !== NET.me)) this.it = null; if (this.a && (!NET.A.has(this.a.id) || this.a.morto || this.a.sumiu)) this.a = null;
    const ativo = this.it || this.a; if (ativo) { p.vara -= dt * (this.a ? 1.6 : 1); if (p.vara <= 0 || !this.pode() || !this.baixo) { p.vara = Math.max(0, p.vara); if (p.vara <= 0) G.pop('A varinha cansou', '#c9b98a'); this.solta(false); } } else p.vara = Math.min(this.max(), p.vara + dt * .5);
    const O = GFX.cam.position, f = G.fwd; this.ponto = { x: O.x + f.x * this.dist, y: O.y + f.y * this.dist - .12, z: O.z + f.z * this.dist }; if (this.it) this.voa(this.it, this.ponto, dt);
    // relíquias que os amigos estão levantando
    if (NET.on) for (const a of NET.A.values()) { const v = a.lv; if (!v || !(v[0] > 0)) continue; const it = NET.item(v[0]); if (!it || it.st !== 'voa' || it.own !== a.id) continue; it.voaT = G.t; it.pos.x = damp(it.pos.x, v[1], 14, dt); it.pos.y = damp(it.pos.y, v[2], 14, dt); it.pos.z = damp(it.pos.z, v[3], 14, dt); it.mesh.position.copy(it.pos); it.mesh.rotation.y += dt * .9; }
    // capitão: relíquia de quem caiu da rede no meio do voo volta para o chão
    if (NET.host) for (const it of G.items) if (it.st === 'voa' && it.own !== NET.me && G.t - (it.voaT || 0) > 3) { G.pousa(it, it.pos.x, it.pos.y, it.pos.z, 0, 0, 0, it.mesh.rotation.y); NET.tell('sl', it.id, NET.me, ...NET.vet(it)); }
    this.desenha(dt); this.hud();
  },
  // da ponta da varinha até o que flutua sobe um fio de almazinhas, e outras rodam em volta do que está no ar (para mim e para os amigos)
  // tudo numa malha só, de bolinhas que brilham: barato de desenhar
  NA: 16, NR: 12,
  raio(k, A, B) {
    let r = this.raios.get(k); if (!r) { const n = (this.NA + this.NR) * 2, geo = new THREE.IcosahedronGeometry(1, 1), mat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85, depthWrite: false, blending: THREE.AdditiveBlending }), m = new THREE.InstancedMesh(geo, mat, n), c = new THREE.Color();
      for (let i = 0; i < n; i++) { const q = i % (this.NA + this.NR), rabo = i >= this.NA + this.NR; c.set(q < this.NA ? (q % 3 ? '#6fd8ff' : '#c8f6ff') : (q % 4 === 0 ? '#ffe6b0' : q % 2 ? '#9fe0ff' : '#e8fbff')); if (rabo) c.multiplyScalar(.45); m.setColorAt(i, c); } m.frustumCulled = false; m.renderOrder = 4;
      const b = make((b, g) => { g.k = 1.6; g.sph(.045, '#d8f8ff', 0, 0, 0); }); r = { m, b, M: new THREE.Matrix4(), Q: new THREE.Quaternion(), S: new THREE.Vector3(), P: new THREE.Vector3(), t0: Math.random() * 9 }; this.raios.set(k, r); }
    if (!A) { if (r.m.parent) { GFX.scene.remove(r.m); GFX.scene.remove(r.b); } return; } if (!r.m.parent) { GFX.scene.add(r.m); GFX.scene.add(r.b); }
    const t = G.t + r.t0, dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z, d = Math.hypot(dx, dy, dz) || 1, px = -dz / d, pz = dx / d, mx = A.x + dx * .5, my = A.y + dy * .5 + Math.min(.45, d * .12), mz = A.z + dz * .5;
    const T = this.NA + this.NR, ant = r.ant || (r.ant = new Float32Array(T * 3)), poe = (i, x, y, z, s) => { r.P.set(x, y, z); r.S.setScalar(Math.max(.001, s)); r.M.compose(r.P, r.Q, r.S); r.m.setMatrixAt(i, r.M); const o = i * 3, lx = ant[o], ly = ant[o + 1], lz = ant[o + 2], pula = Math.hypot(x - lx, y - ly, z - lz) > .4; r.P.set(pula ? x : (x + lx) / 2, pula ? y : (y + ly) / 2, pula ? z : (z + lz) / 2); r.S.setScalar(Math.max(.001, s * .7)); r.M.compose(r.P, r.Q, r.S); r.m.setMatrixAt(T + i, r.M); ant[o] = lerp(lx, x, .5); ant[o + 1] = lerp(ly, y, .5); ant[o + 2] = lerp(lz, z, .5); }; // cada uma deixa um rastrinho
    for (let i = 0; i < this.NA; i++) { // o fio: cada almazinha vai da varinha até a relíquia, em espiral, e nasce de novo na ponta
      const u = (t * .85 + i / this.NA) % 1, a = 1 - u, x = a * a * A.x + 2 * a * u * mx + u * u * B.x, y = a * a * A.y + 2 * a * u * my + u * u * B.y, z = a * a * A.z + 2 * a * u * mz + u * u * B.z, w = Math.sin(u * Math.PI), e = Math.sin(u * 14 - t * 7) * .07 * w;
      poe(i, x + px * e, y + Math.cos(u * 14 - t * 7) * .05 * w, z + pz * e, (.014 + .02 * w) * (.8 + .2 * Math.sin(t * 9 + i)));
    }
    for (let j = 0; j < this.NR; j++) { // a roda: sobem e descem em volta, como almas dançando
      const q = j / this.NR, ang = t * (1.6 + (j % 3) * .35) + q * Math.PI * 2, R = .3 + Math.sin(t * 1.3 + j) * .05, h = Math.sin(ang * 2 + j) * .14 + (q - .5) * .18;
      poe(this.NA + j, B.x + Math.cos(ang) * R, B.y + h, B.z + Math.sin(ang) * R, .016 + .012 * (.5 + .5 * Math.sin(t * 6 + j * 1.7)));
    }
    r.m.instanceMatrix.needsUpdate = true; r.m.material.opacity = .7 + Math.sin(t * 5) * .12; r.b.position.set(B.x, B.y, B.z); r.b.scale.setScalar(1 + Math.sin(t * 4) * .2);
  },
  desenha() {
    const O = GFX.cam.position, f = G.fwd, L = G.L, eu = this.it || this.a; let B = null;
    if (eu) { B = this.it ? this.it.pos : { x: this.a.pos.x, y: this.a.Y + 1, z: this.a.pos.z }; const s = Math.hypot(f.x, f.z) || 1; this.raio('eu', { x: O.x + f.x * .55 - f.z / s * .18, y: O.y - .2 + f.y * .5, z: O.z + f.z * .55 + f.x / s * .18 }, B); } else this.raio('eu', null);
    if (!this.luz) this.luz = { x: 0, y: 0, z: 0, c: new THREE.Color('#7fe4ff'), k: 0, steady: 1 }; const i = L.lamps.indexOf(this.luz); if (B) { Object.assign(this.luz, { x: B.x, y: B.y + .2, z: B.z, k: 4 }); if (i < 0) L.lamps.push(this.luz); } else if (i >= 0) L.lamps.splice(i, 1);
    if (NET.on) for (const a of NET.A.values()) { const v = a.lv, ok = v && a.a && !a.morto && !a.sumiu; const fx = Math.sin(a.yaw || 0), fz = Math.cos(a.yaw || 0); this.raio(a.id, ok ? { x: a.pos.x - fx * .5, y: a.Y + 1.35, z: a.pos.z - fz * .5 } : null, ok ? { x: v[1], y: v[2], z: v[3] } : null); }
  },
  hud() { const b = $('#varaB'); if (!b) return; const p = G.p, k = clamp(p.vara / this.max()); const w = Math.round(k * 100) + '%'; if (b.style.width !== w) b.style.width = w; b.classList.toggle('pouca', k < .25); },
  limpa() { this.it = this.a = null; this.baixo = false; this.voando = false; for (const k of [...this.raios.keys()]) this.raio(k, null); if (G.p) G.p.vara = undefined; }
};

/* ---------- ligações com o resto do jogo ---------- */
// clique com a varinha e as mãos vazias: levita em vez de atirar (a varinha não atordoa mais)
{ const a0 = G.ataca; G.ataca = function (...a) { const p = this.p; if (p && !this.port && !this.dead && !(this.frog > 0) && !p.big && !this.mao() && this.armaK() === 'varinha' && !(typeof DISF !== 'undefined' && DISF.eu)) { LEVITA.baixo = true; return LEVITA.comeca(); } return a0.apply(this, a); }; }
{ const r0 = G.arremessa; G.arremessa = function (...a) { if (LEVITA.it || LEVITA.a) return LEVITA.solta(true); return r0.apply(this, a); }; }
addEventListener('mouseup', e => { if (e.button === 0) LEVITA.baixo = false; });
addEventListener('blur', () => { LEVITA.baixo = false; });
addEventListener('wheel', e => { if (!(LEVITA.it || LEVITA.a)) return; e.stopPropagation(); LEVITA.dist = clamp(LEVITA.dist + (e.deltaY > 0 ? -.35 : .35), LEVITA.a ? 2 : 1.3, LEVITA.a ? 5 : 5.5); }, { capture: true, passive: true });
{ const s0 = G.step; G.step = function (dt) { if (this.L && this.p && this.state === 'noite') LEVITA.antes(dt); try { return s0.call(this, dt); } finally { LEVITA.depois(); } }; }
{ const w0 = G.world; G.world = function (dt) { const r = w0.call(this, dt); LEVITA.step(dt); return r; }; }
{ const c0 = G.clear; G.clear = function (...a) { LEVITA.limpa(); return c0.apply(this, a); }; }
// presença: o que eu levanto vai junto com a minha posição
{ const p0 = NET.pres; NET.pres = function (o) { if (o && 'p' in o) Object.assign(o, LEVITA.envia()); return p0.call(this, o); }; }
{ const r0 = Amigo.prototype.recebe; Amigo.prototype.recebe = function (d) { r0.call(this, d); this.lv = nums(d.lv) && d.lv.length === 4 ? d.lv.map(Number) : null; this.la = typeof d.la === 'string' ? limpa(d.la, 24) : null; }; }
// lv: o capitão marca a relíquia como flutuando para quem pediu
PEDIDOS.lv = (a, id) => { const it = NET.item(id); if (!it || it.fake || a.morto || it.st !== 'mundo') return; LEVITA.pega(it, a.id); };
AVISOS.lv = (id, quem) => { const it = NET.item(id); if (!it || typeof quem !== 'string') return; if (quem === NET.me && LEVITA.pede !== id) return; LEVITA.marca(it, quem); };
// barra da varinha no canto da tela, no lugar das estrelinhas de feitiço
{ const s0 = UI.slots; UI.slots = function (...a) { const r = s0.apply(this, a); const e = $('#cintura .fe'); if (e && G.p && !G.port && G.armaK() === 'varinha') { e.innerHTML = '<span>Levitar</span><b class="vara"><i id="varaB"></i></b>'; LEVITA.hud(); } return r; }; }
// o pedido 'av' (relíquia bateu) também vale para a que está flutuando
{ const v0 = PEDIDOS.av; PEDIDOS.av = (a, id, f) => { const it = NET.item(id); if (it && it.st === 'voa' && it.own === a.id && f > 0) return G.damage(it, clamp(f, 0, 3), it.pos); return v0(a, id, f); }; }
