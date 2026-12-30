'use strict';
/* ===== Carrinho: toda noite ele espera na barca, e é nele que as relíquias viajam =====
   - Não se compra mais: em toda noite (fora do porto) tem um carrinho na barca.
   - Em cima dele aparece quanto vale tudo o que está dentro e quantos espaços estão ocupados.
   - Relíquia pequena ocupa 1 espaço, grande ocupa 2. Cabem 14, mas só 8 ficam firmes: o resto vai empilhando por cima,
     e correndo, virando rápido ou batendo, o que está em cima cai no chão (e pode quebrar).
   - O esqueleto não rouba mais da mão: ele pega o carrinho, sai correndo e larga longe. Grito ou tiro fazem ele largar antes.
   Quem decide queda e roubo é o capitão (ou quem joga sozinho); os outros só copiam. */
const CARRO = {
  ESTAVEL: 8, MAX: 14,
  // valor e espaços em cima do carrinho
  placa(c) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 112; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); s.scale.set(.95, .42, 1); s.position.set(0, 1.55, 0); s.renderOrder = 3; c.m.add(s); c.tag = { s, cv, tx, k: '' }; this.pinta(c);
  },
  pinta(c) {
    const T = c.tag; if (!T) return; const v = c.items.reduce((a, i) => a + i.val, 0), r = BARCA.room(), k = v + '/' + r; if (k === T.k) return; T.k = k; const x = T.cv.getContext('2d'), alto = r > this.ESTAVEL;
    x.clearRect(0, 0, 256, 112); x.fillStyle = 'rgba(22,10,20,.78)'; x.beginPath(); x.roundRect ? x.roundRect(6, 6, 244, 100, 18) : x.rect(6, 6, 244, 100); x.fill();
    x.textAlign = 'center'; x.fillStyle = '#ffc23d'; x.font = '700 46px sans-serif'; x.fillText(`${v} óbolos`, 128, 54);
    x.fillStyle = alto ? '#ff7a66' : '#c9bfa8'; x.font = '600 26px sans-serif'; x.fillText(r ? `${r} de ${this.MAX} espaços${alto ? ' · pode cair!' : ''}` : 'vazio', 128, 90); T.tx.needsUpdate = true;
  },
  // o que está em cima escorrega para fora: só o capitão decide
  cai(c, vx, vz) {
    const it = c.items[c.items.length - 1]; if (!it) return; const L = G.L, y = L.floor(c.pos.x, c.pos.z) + 1.05, a = RND() * TAU, s = RND.range(.8, 1.8);
    G.pousa(it, c.pos.x, y, c.pos.z, vx * .6 + Math.sin(a) * s, 2.2 + RND(), vz * .6 + Math.cos(a) * s, RND() * TAU); it.nofrag = 0; NET.tell('sl', it.id, NET.me, ...NET.vet(it)); SND.thud(c.pos, .3);
    if (NET.perto(c.pos, 12)) G.pop(`${it.d.n} caiu do carrinho!`, '#ff6a5a'); if (!G.run.dicaCai) { G.run.dicaCai = 1; G.say('Carrinho cheio demais derruba o que está em cima. Ande devagar ou leve menos.', 5); }
  },
  passo(c, dt) {
    const L = G.L; if (!c || !L || dt <= 0) return; const ox = c.ox ?? c.pos.x, oz = c.oz ?? c.pos.z, vx = (c.pos.x - ox) / dt, vz = (c.pos.z - oz) / dt; c.ox = c.pos.x; c.oz = c.pos.z;
    const ax = (vx - (c.vx || 0)) / dt, az = (vz - (c.vz || 0)) / dt; c.vx = vx; c.vz = vz; const sp = Math.hypot(vx, vz), ac = Math.hypot(ax, az); this.pinta(c);
    if (NET.cli || sp > 30) return; const sobra = BARCA.room() - this.ESTAVEL; if (sobra <= 0) return; // o pulo de quando o carrinho muda de lugar de uma vez não conta
    const tranco = Math.max(0, ac - 12) / 15 + Math.max(0, sp - 4.6) * .4; c.cd = Math.max(0, (c.cd || 0) - dt); if (tranco <= 0 || c.cd > 0) return;
    if (RND() < 1 - Math.exp(-sobra * tranco * .9 * dt)) { c.cd = .35; this.cai(c, vx, vz); }
  }
};

/* ---------- o carrinho em toda noite ---------- */
{ const o0 = BARCA.outfit; BARCA.outfit = function () { const u = G.run.up, era = u.carro; if (!G.port) u.carro = 1; try { o0.call(this); } finally { u.carro = era; } const c = this.cart; if (c) { c.mon = -1; CARRO.placa(c); } }; }
BARCA.load = function (it) {
  const c = this.cart; if (!it || it.d.obj || it.k === 'chave') { SND.no(); return G.pop('Isso não vale nada. O carrinho é para relíquias', '#c9b98a'); } if (c.mon >= 0) { SND.no(); return G.pop('O esqueleto está com o carrinho!', '#ff6a5a'); }
  const n = this.room() + (it.d.big ? 2 : 1); if (n > CARRO.MAX) { SND.no(); return G.pop('Carrinho cheio! Leve até a arca da barca.', '#ff6a5a'); }
  if (n > CARRO.ESTAVEL && this.room() <= CARRO.ESTAVEL) G.pop('Carrinho lotado: o que vai por cima pode cair', '#ffc23d');
  if (NET.cli) return NET.ask('cg', it.id); NET.tell('cg', it.id); G.arranca(it); this.poe(it);
};
// as camadas de cima ficam tortas, para dar para ver que estão bambas
{ const a0 = BARCA.arrange; BARCA.arrange = function () { a0.call(this); let n = 0; for (const i of this.cart.items) { n += i.d.big ? 2 : 1; if (n > CARRO.ESTAVEL) { const k = (n - CARRO.ESTAVEL) / (CARRO.MAX - CARRO.ESTAVEL); i.mesh.position.y += .08 * k; i.mesh.position.x += Math.sin(n * 2.3) * .08; i.mesh.rotation.x = Math.sin(n * 1.7) * .35 * k; i.mesh.rotation.z = Math.cos(n * 1.3) * .35 * k; } } if (this.cart.tag) CARRO.pinta(this.cart); }; }
{ const u0 = BARCA.useCart; BARCA.useCart = function () { const c = this.cart; if (c && c.mon >= 0) { SND.no(); return G.pop('O esqueleto levou o carrinho! Grite (Q) ou acerte ele.', '#ff6a5a'); } return u0.call(this); }; }
// o carrinho vai atrás do esqueleto que pegou; e cai coisa quando está cheio demais
{ const s0 = BARCA.step; BARCA.step = function (dt) {
  const c = this.cart, L = G.L;
  if (c && c.mon >= 0 && L) { const m = G.mons[c.mon]; if (!m || m.morto || m.sum) { if (!NET.cli) LADRAO.larga(m || { i: c.mon }, false); } else { c.held = false; c.by = null; const tx = m.pos.x + Math.sin(m.yaw) * 1.15, tz = m.pos.z + Math.cos(m.yaw) * 1.15; c.pos.x = damp(c.pos.x, tx, 16, dt); c.pos.z = damp(c.pos.z, tz, 16, dt); L.collide(c.pos, .55, 'p', L.floor(m.pos.x, m.pos.z)); c.yaw += angD(c.yaw, m.yaw) * (1 - Math.exp(-12 * dt)); c.roll = (c.roll || 0) + dt * 6; if (c.roll > 1) { c.roll = 0; SND.squeak(c.pos); } } }
  const r = s0.call(this, dt); if (c && this.cart === c) CARRO.passo(c, dt); return r;
}; }
// rede: o capitão confere o espaço novo e não deixa empurrar o carrinho que está com o esqueleto
PEDIDOS.cg = (a, id) => { const it = NET.item(id), c = BARCA.cart; if (!it || !c || c.mon >= 0 || !JUNTOS.tem(it, a.id) || !G.valioso(it) || BARCA.room() + (it.d.big ? 2 : 1) > CARRO.MAX) return; NET.tell('cg', id); G.arranca(it); BARCA.poe(it); };
{ const c0 = PEDIDOS.cc; PEDIDOS.cc = function (a, ...v) { const c = BARCA.cart; if (c && c.mon >= 0) return; return c0.call(this, a, ...v); }; }
// ck: o esqueleto pegou (i, fase 2 = agarrando, 3 = correndo) ou largou o carrinho (i = -1, onde ficou)
AVISOS.ck = (i, s, x, z, yaw) => {
  const c = BARCA.cart; if (!c) return; i |= 0;
  if (i >= 0) { const m = G.mons[i]; if (!m) return; m.cartS = s | 0; if (s === 3) { c.mon = i; if (c.held) { c.held = false; G.shake(.3); } c.by = null; if (NET.perto(m.pos, 30)) G.pop('O esqueleto roubou o carrinho! Grite (Q) ou acerte ele!', '#ff6a5a'); } return; }
  const m = G.mons[c.mon]; if (m) m.cartS = 0; c.mon = -1; if (nums([x, z, yaw])) { c.pos.x = x; c.pos.z = z; c.yaw = yaw; } if (NET.perto(c.pos, 14)) G.pop('O esqueleto largou o carrinho!', '#7fe08a');
};

/* ---------- o esqueleto ladrão de carrinho (só roda no capitão, que manda nos monstros) ---------- */
const LADRAO = {
  livre(m, c) { const L = G.L; return c.mon < 0 && c.items.length > 0 && L.at(c.pos.x, c.pos.z) !== BOAT && L.andar(c.pos.x) === L.andar(m.pos.x) && !G.mons.some(o => o !== m && (o.cartS || 0) >= 2); },
  // longe da barca e de todo mundo, no mesmo andar
  esconderijo(m) { const L = G.L, f = L.andar(m.pos.x), G0 = NET.gente(); let b = null, bs = -1; for (let k = 0; k < 6; k++) { const q = L.rnd(28, L.boat.x, L.boat.z, 1e9, f); if (!q || L.andar(q.x) !== f) continue; const s = Math.min(Math.hypot(q.x - m.pos.x, q.z - m.pos.z), ...G0.map(T => Math.hypot(q.x - T.pos.x, q.z - T.pos.z))); if (s > bs) { bs = s; b = q; } } return b || L.rnd(18, m.pos.x, m.pos.z, 1e9, f); },
  leva(m) {
    const c = BARCA.cart; if (!c || !this.livre(m, c)) { m.cartS = 0; return; } c.mon = m.i; if (c.held) { c.held = false; G.shake(.3); } if (c.by) c.by = null; m.cartS = 3; m.tc = 0; m.goal = this.esconderijo(m); m.path = null;
    NET.tell('ck', m.i, 3); SND.laugh(m.pos, 340); G.quip('roubo'); if (NET.perto(m.pos, 30)) G.pop('O esqueleto roubou o carrinho! Grite (Q) ou acerte ele!', '#ff6a5a'); G.aud(12);
  },
  larga(m, longe) {
    const c = BARCA.cart; if (m && m.cartS !== undefined) { m.cartS = 0; m.cd = 25; m.goal = null; m.path = null; } if (!c || c.mon < 0) return; c.mon = -1; NET.tell('ck', -1, 0, R2(c.pos.x), R2(c.pos.z), R2(c.yaw));
    if (longe && m && m.pos) SND.laugh(m.pos, 300); if (NET.perto(c.pos, 14)) G.pop(longe ? 'O esqueleto largou o carrinho em algum canto...' : 'O esqueleto largou o carrinho!', longe ? '#ffc23d' : '#7fe08a'); else if (longe) G.pop('O esqueleto escondeu o carrinho em algum lugar do mapa', '#ffc23d');
  },
  passo(m, dt, d) {
    const c = BARCA.cart, L = G.L; if (m.snd < 0 && m.moving) { SND.bones(m.pos); m.snd = m.cartS === 3 ? .45 : 1; }
    if (!c || G.port) { m.cartS = 0; return m.roam(2.8, dt); }
    if (m.cartS === 3) { m.hunt = true; m.tc += dt; const r = m.goal ? m.go(m.goal.x, m.goal.z, 6.2, dt) : 0; if (r < 1.4 || m.tc > 13) this.larga(m, true); return; }
    if (m.cartS === 2) { m.stop(); m.hunt = true; m.tc += dt; m.yaw += angD(m.yaw, Math.atan2(c.pos.x - m.pos.x, c.pos.z - m.pos.z)) * (1 - Math.exp(-10 * dt)); if (!this.livre(m, c) && c.mon !== m.i) { m.cartS = 0; NET.tell('ck', m.i, 0); return; } if (m.tc > .9) this.leva(m); return; }
    const ok = this.livre(m, c);
    if (m.cartS === 1) { if (!ok) { m.cartS = 0; return m.roam(2.8, dt); } m.hunt = true; m.tc += dt; const r = m.go(c.pos.x, c.pos.z, m.dist(c.pos) > 8 ? 4.2 : 4.8, dt); if (r < 1.35) { m.cartS = 2; m.tc = 0; SND.laugh(m.pos, 360); NET.tell('ck', m.i, 2); } else if (m.tc > 25) { m.cartS = 0; m.cd = 10; } return; }
    if (m.cd > 0 || !ok) return m.roam(2.8, dt);
    const dc = m.dist(c.pos); if (dc < 26 && (dc < 8 || L.los(m.pos.x, m.pos.z, c.pos.x, c.pos.z) || RND() < dt * .05)) { m.cartS = 1; m.tc = 0; m.path = null; return; }
    return m.roam(2.8, dt);
  }
};
{ const e0 = Mon.prototype.esqueleto; Mon.prototype.esqueleto = function (dt, d) { if (this.leva || (!this.cartS && this.cd <= 0 && DISF.acha(this))) return e0.call(this, dt, d); return LADRAO.passo(this, dt, d); }; }
// grito, tiro ou objeto na cabeça: ele solta o carrinho onde estiver
{ const d0 = Mon.prototype.drop; Mon.prototype.drop = function () { if (this.k === 'esqueleto' && !NET.cli) { const c = BARCA.cart; if (c && c.mon === this.i) LADRAO.larga(this, false); else if (this.cartS) { this.cartS = 0; NET.tell('ck', this.i, 0); } } return d0.call(this); }; }
