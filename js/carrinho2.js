'use strict';
/* ===== Carrinho mais solto e carrinho na varinha =====
   - Empurrar: o carrinho não fica mais grudado na frente do jogador. Ele tem peso: acelera, freia, vira atrasado,
     inclina nas curvas e, solto, ainda anda um pouco até parar.
   - A placa que ficava em cima dele saiu: o valor e os espaços aparecem pequenos no canto de baixo, à esquerda,
     quando você está empurrando ou perto dele.
   - Varinha: mire no carrinho e segure o clique. Ele flutua e segue a mira, com tudo o que tem dentro.
     Solte e ele cai; cair de alto derruba o que está em cima. Botão direito joga ele para a frente.
   Rede: levantar o carrinho é o mesmo que pegar para empurrar (pedido "cc"); a altura vai no campo "cy". */
const CARRO2 = {
  // canto da tela no lugar da placa
  hud(c, perto) {
    const e = $('#carroV'); if (!e) return; const mostra = !!c && perto; if (e.hidden === mostra) e.hidden = !mostra; if (!mostra) return;
    const v = c.items.reduce((a, i) => a + i.val, 0), r = BARCA.room(), alto = r > CARRO.ESTAVEL, k = v + '/' + r + alto;
    if (e.dataset.k === k) return; e.dataset.k = k; e.classList.toggle('bambo', alto);
    e.innerHTML = `<span>Carrinho</span><b>${v}</b> óbolos <small>${r ? `${r} de ${CARRO.MAX} espaços${alto ? ', pode cair' : ''}` : 'vazio'}</small>`;
  },
  // empurrando: mola até o ponto na frente do jogador, com o carrinho virando atrasado
  empurra(c, dt) {
    const p = G.p, L = G.L; c.v = c.v || { x: 0, z: 0 }; c.wy = c.wy || 0;
    c.wy += (angD(c.yaw, p.yaw) * 30 - c.wy * 9.5) * dt; c.yaw += c.wy * dt;
    const fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw), tx = p.pos.x + fx * 1.35, tz = p.pos.z + fz * 1.35, ox = c.pos.x, oz = c.pos.z;
    const pv = p.vel || { x: 0, z: 0 }; c.v.x += ((tx - c.pos.x) * 60 + (pv.x - c.v.x) * 13) * dt; c.v.z += ((tz - c.pos.z) * 60 + (pv.z - c.v.z) * 13) * dt; const s = Math.hypot(c.v.x, c.v.z); if (s > 11) { c.v.x *= 11 / s; c.v.z *= 11 / s; }
    c.pos.x += c.v.x * dt; c.pos.z += c.v.z * dt; c.pos.y = p.Y; if (L.collide(c.pos, .55, 'p', L.floor(p.pos.x, p.pos.z))) { c.v.x = (c.pos.x - ox) / dt * .5; c.v.z = (c.pos.z - oz) / dt * .5; }
    const q = Math.hypot(c.pos.x - ox, c.pos.z - oz); c.roll += q; if (c.roll > 1.6) { c.roll = 0; SND.squeak(c.pos); G.noise(c.pos.x, c.pos.z, 7); p.nz = Math.max(p.nz, .34); }
    if (Math.hypot(tx - c.pos.x, tz - c.pos.z) > 1.9 || p.big || G.frog > 0) c.held = false;
  },
  // solto: ainda rola um pouco e para
  rola(c, dt) {
    const L = G.L, v = c.v; if (!v || (Math.abs(v.x) < .01 && Math.abs(v.z) < .01)) return; const k = Math.exp(-3.2 * dt), ox = c.pos.x, oz = c.pos.z; v.x *= k; v.z *= k;
    c.pos.x += v.x * dt; c.pos.z += v.z * dt; if (L.collide(c.pos, .55, 'p', L.floor(c.pos.x, c.pos.z))) { v.x = (c.pos.x - ox) / dt * .3; v.z = (c.pos.z - oz) / dt * .3; }
    c.wy = (c.wy || 0) * k; c.yaw += c.wy * dt;
  },
  teto(x, z) { const L = G.L, fl = L.floor(x, z), X = L.gx(x), Z = L.gz(z); if ((L.in && !L.in(X, Z)) || !L.h) return fl + 6; const i = L.i(X, Z), h = L.h[i], coberto = (L.indoor || (L.ub && L.ub[i])) && !(L.sky_ && L.sky_[i]); return coberto && h > 0 ? fl + Math.max(.3, h - 1.15) : fl + 6; },
  // nada de número quebrado: se a conta der errado, o carrinho volta para o chão em vez de sumir
  sao(c) { const L = G.L; if (!isFinite(c.pos.x) || !isFinite(c.pos.z)) { const p = G.p; c.pos.x = p.pos.x; c.pos.z = p.pos.z - 1.4; } if (c.v && !(isFinite(c.v.x) && isFinite(c.v.z))) c.v = { x: 0, z: 0 }; if (!isFinite(c.vy)) c.vy = 0; if (c.fy !== undefined && !isFinite(c.fy)) c.fy = L.floor(c.pos.x, c.pos.z); if (!isFinite(c.yaw)) c.yaw = 0; if (!isFinite(c.wy)) c.wy = 0; },
  // na varinha: mola em três eixos até a mira
  voa(c, dt) {
    const L = G.L, P = LEVITA.ponto; if (!P) return; c.v = c.v || { x: 0, z: 0 }; c.vy = c.vy || 0; if (c.fy === undefined) c.fy = L.floor(c.pos.x, c.pos.z);
    const ox = c.pos.x, oz = c.pos.z, fl = L.floor(c.pos.x, c.pos.z), ty = clamp(P.y - .55, fl, this.teto(c.pos.x, c.pos.z));
    c.v.x += ((P.x - c.pos.x) * 30 - c.v.x * 8) * dt; c.v.z += ((P.z - c.pos.z) * 30 - c.v.z * 8) * dt; c.vy += ((ty - c.fy) * 30 - c.vy * 8) * dt; const s = Math.hypot(c.v.x, c.v.z); if (s > 10) { c.v.x *= 10 / s; c.v.z *= 10 / s; }
    c.pos.x += c.v.x * dt; c.pos.z += c.v.z * dt; c.fy = Math.max(L.floor(c.pos.x, c.pos.z), c.fy + c.vy * dt);
    if (L.collide(c.pos, .55, 'p', c.fy)) { const hx = (c.pos.x - ox) / dt, hz = (c.pos.z - oz) / dt; if (Math.hypot(c.v.x - hx, c.v.z - hz) > 4) { SND.thud(c.pos, .25); G.shake(.05); } c.v.x = hx * .4; c.v.z = hz * .4; }
    c.wy = (c.wy || 0) + (angD(c.yaw, G.p.yaw) * 4 - c.wy * 2.5) * dt; c.yaw += c.wy * dt;
    LEVITA.longeC = Math.hypot(P.x - c.pos.x, P.z - c.pos.z) > 3.5 ? (LEVITA.longeC || 0) + dt : 0; if (LEVITA.longeC > 1.1) { G.pop('O carrinho prendeu na parede', '#c9b98a'); LEVITA.soltaCarro(false); }
  },
  // caindo depois de solto da varinha
  cai(c, dt) {
    const L = G.L; if (c.fy === undefined) return; const fl = L.floor(c.pos.x, c.pos.z); if (c.fy <= fl + .001 && !(c.vy > 0)) { c.fy = undefined; c.vy = 0; return; }
    c.vy = (c.vy || 0) - 13 * dt; c.fy += c.vy * dt;
    if (c.fy <= fl) { const f = -c.vy; c.fy = undefined; c.vy = 0; SND.thud(c.pos, Math.min(.5, .1 + f * .05)); if (f > 3) G.shake(Math.min(.4, f * .04)); if (!NET.cli && f > 4.5 && c.items.length) { const n = f > 7 ? 2 : 1; for (let k = 0; k < n; k++) CARRO.cai(c, (c.v && c.v.x) || 0, (c.v && c.v.z) || 0); } }
  },
  // corpo do carrinho: altura, balanço e inclinação
  pose(c, dt) {
    const L = G.L, m = c.m, ac = c.ac || (c.ac = { x: 0, z: 0, lx: 0, lz: 0 }), v = c.v || { x: 0, z: 0 }, sx = (v.x - ac.lx) / Math.max(dt, 1e-3), sz = (v.z - ac.lz) / Math.max(dt, 1e-3); ac.lx = v.x; ac.lz = v.z;
    const fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw), fr = sx * fx + sz * fz, la = sx * fz - sz * fx, k = 1 - Math.exp(-8 * dt); ac.x += (clamp(-fr * .006, -.09, .09) - ac.x) * k; ac.z += (clamp(la * .008, -.13, .13) - ac.z) * k;
    const voa = c.fy !== undefined, bob = voa ? Math.sin(G.t * 2.6) * .05 : 0; if (voa) m.position.y = c.fy + bob; m.rotation.x = ac.x + (voa ? Math.sin(G.t * 1.7) * .06 : 0); m.rotation.z = ac.z + (voa ? Math.sin(G.t * 2.1) * .07 : 0);
    if (voa) for (const i of c.items) i.pos.set(c.pos.x, m.position.y + .5, c.pos.z);
  }
};
// a placa sai: o valor vai para o canto da tela
CARRO.placa = function (c) { c.tag = null; CARRO2.hud(c, false); };
CARRO.pinta = function (c) { const p = G.p; CARRO2.hud(c, !!p && !G.port && (c.held || c.fy !== undefined || Math.hypot(c.pos.x - p.pos.x, c.pos.z - p.pos.z) < 6)); };
{ const s0 = BARCA.step; BARCA.step = function (dt) {
  const c = this.cart; if (!c || !G.p || !G.L || dt <= 0) return s0.call(this, dt);
  if (c.voa && (!c.held || c.mon >= 0)) { c.voa = false; if (LEVITA.carro === c) LEVITA.carro = null; }
  let era = false;
  if (c.held && c.mon < 0) { if (c.voa) CARRO2.voa(c, dt); else CARRO2.empurra(c, dt); era = c.held; c.held = false; }
  else if (!c.by && c.mon < 0) { CARRO2.rola(c, dt); if (!c.voa) CARRO2.cai(c, dt); }
  CARRO2.sao(c); try { s0.call(this, dt); } finally { if (era && this.cart === c) c.held = true; }
  if (this.cart !== c) return; if (c.by && c.mon < 0) { const a = NET.A.get(c.by); c.fy = a && a.cy > 0 ? damp(c.fy ?? a.cy, a.cy, 12, dt) : undefined; }
  if (c.m.parent && c.m.position.x === c.pos.x) { c.m.rotation.y = c.yaw + Math.PI; CARRO2.pose(c, dt); } CARRO.pinta(c);
}; }
// varinha: o carrinho entra na mira
LEVITA.mira = function () {
  const O = GFX.cam.position, f = G.fwd, L = G.L, p = G.p; let b = null, bs = 1e9;
  const olha = (x, y, z, r, o) => { const dx = x - O.x, dy = y - O.y, dz = z - O.z, t = dx * f.x + dy * f.y + dz * f.z; if (t < .3 || t > this.ALCANCE) return; const d = Math.hypot(dx - f.x * t, dy - f.y * t, dz - f.z * t); if (d > r + t * .03 || !L.los(p.pos.x, p.pos.z, x, z)) return; const s = d + t * .05; if (s < bs) { bs = s; b = { ...o, t }; } };
  for (const it of G.items) if (it.st === 'mundo' && !it.arca) olha(it.pos.x, it.pos.y + (it.d.big ? .35 : .15), it.pos.z, it.d.big ? .55 : .36, { it });
  if (NET.on) for (const a of NET.A.values()) if (a.a && !a.morto && !a.sumiu && a.v.root.visible) olha(a.pos.x, a.Y + 1, a.pos.z, .6, { a });
  const c = BARCA.cart; if (c && c.mon < 0 && !c.by && !c.held && !G.port) olha(c.pos.x, (c.fy ?? L.floor(c.pos.x, c.pos.z)) + .5, c.pos.z, .75, { carro: c });
  return b;
};
{ const c0 = LEVITA.comeca; LEVITA.comeca = function () {
  const p = G.p; if (!this.pode() || this.it || this.a || this.carro) return; if (p.vara === undefined) p.vara = this.max();
  if (p.vara < .6) return c0.call(this); const alvo = this.mira(); if (!alvo || !alvo.carro) return c0.call(this);
  G.anima('magia'); p.kick = 1; SND.wand(); G.shake(.08); this.dist = clamp(alvo.t, 2, 4.5); this.pedeC = G.t; this.longeC = 0;
  if (NET.cli) return NET.ask('cc', 1); NET.tell('cc', NET.me); BARCA.pega();
}; }
{ const p0 = BARCA.pega; BARCA.pega = function () { const c = this.cart; if (c && LEVITA.pedeC && G.t - LEVITA.pedeC < 2 && LEVITA.baixo) { LEVITA.pedeC = 0; c.held = true; c.voa = true; c.vy = 0; if (c.fy === undefined) c.fy = G.L.floor(c.pos.x, c.pos.z); LEVITA.carro = c; G.pop('O carrinho está flutuando!', '#8fe8ff'); if (!G.run.dicaCV) { G.run.dicaCV = 1; G.say('Solte o clique e ele cai. Botão direito joga para a frente. Cair de alto derruba o que está em cima.', 5); } return; } LEVITA.pedeC = 0; return p0.call(this); }; }
LEVITA.soltaCarro = function (joga) {
  const c = this.carro; this.carro = null; if (!c) return; c.voa = false; if (joga) { const f = G.fwd; c.v = { x: f.x * 7, z: f.z * 7 }; c.vy = 2 + f.y * 5; SND.arremesso(); } else c.vy = Math.min(c.vy || 0, 1.5);
  if (c.held) { c.held = false; SND.thud(c.pos, .1); }
};
{ const s0 = LEVITA.solta; LEVITA.solta = function (joga) { if (this.carro) return this.soltaCarro(joga); return s0.call(this, joga); }; }
{ const r0 = G.arremessa; G.arremessa = function (...a) { if (LEVITA.carro) return LEVITA.soltaCarro(true); return r0.apply(this, a); }; }
{ const s0 = LEVITA.step; LEVITA.step = function (dt) {
  const p = G.p, c = this.carro; let v1;
  if (c && p) { if (!c.voa || !c.held || BARCA.cart !== c) this.carro = null; else { p.vara = (p.vara ?? this.max()) - dt * 1.4; if (p.vara <= 0 || !this.pode() || !this.baixo) { if (p.vara <= 0) G.pop('A varinha cansou', '#c9b98a'); p.vara = Math.max(0, p.vara); this.soltaCarro(false); } v1 = p.vara; } }
  const r = s0.call(this, dt); if (this.carro && p && v1 !== undefined) { p.vara = Math.min(p.vara, v1); this.hud(); } return r; // com o carrinho no ar a varinha não recarrega
}; }
{ const d0 = LEVITA.desenha; LEVITA.desenha = function (dt) {
  d0.call(this, dt); const c = this.carro; if (!c) return; const O = GFX.cam.position, f = G.fwd, s = Math.hypot(f.x, f.z) || 1, B = { x: c.pos.x, y: (c.fy ?? 0) + .6, z: c.pos.z };
  this.raio('eu', { x: O.x + f.x * .55 - f.z / s * .18, y: O.y - .2 + f.y * .5, z: O.z + f.z * .55 + f.x / s * .18 }, B); const L = G.L, i = L.lamps.indexOf(this.luz); Object.assign(this.luz, { x: B.x, y: B.y + .2, z: B.z, k: 4 }); if (i < 0) L.lamps.push(this.luz);
}; }
{ const l0 = LEVITA.limpa; LEVITA.limpa = function () { this.carro = null; this.pedeC = 0; return l0.call(this); }; }
addEventListener('wheel', e => { if (!LEVITA.carro) return; e.stopPropagation(); LEVITA.dist = clamp(LEVITA.dist + (e.deltaY > 0 ? -.35 : .35), 2, 5); }, { capture: true, passive: true });
// rede: a altura do carrinho no ar vai junto
{ const e0 = LEVITA.envia; LEVITA.envia = function () { const o = e0.call(this), c = BARCA.cart; o.cy = c && c.voa && c.held && c.fy !== undefined ? Math.round(c.fy * 100) / 100 : null; return o; }; }
{ const r0 = Amigo.prototype.recebe; Amigo.prototype.recebe = function (d) { r0.call(this, d); this.cy = typeof d.cy === 'number' && isFinite(d.cy) ? d.cy : null; }; }
