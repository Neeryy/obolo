'use strict';
/* ===== Arca da barca: a relíquia guardada voa para dentro do baú e some no ouro =====
   Só o desenho muda. Valor, meta, encomendas e contagem continuam em G.cargo, na mesma hora de antes.
   it.arca = 1: já está dentro (não aparece no convés e não dá para mirar nela). */
const ARCA = {
  A: [], v: new V3(), D: .46,
  // boca do baú no mundo; acompanha a barca quando ela navega
  boca(y) { const L = G.L, b = L.boat; this.v.set(b.x + 5 * BS, y, b.z + 1.55 * BS); if (L.boatG) { L.boatG.updateMatrixWorld(); L.boatG.localToWorld(this.v); } return this.v; },
  // de onde a relíquia sai: da mão de quem guardou, do carrinho ou do chão
  origem(it) {
    if (it.st === 'mao') { const a = NET.on && it.own && it.own !== NET.me && NET.A.get(it.own), p = G.p; if (a) return { ...a.frente }; const h = Math.hypot(G.fwd.x, G.fwd.z) || 1; return { x: p.pos.x + G.fwd.x / h * .95, y: p.Y + .7, z: p.pos.z + G.fwd.z / h * .95 }; }
    if (it.st === 'carro' && BARCA.cart) { const c = BARCA.cart.pos; return { x: c.x, y: (c.y || 0) + .7, z: c.z }; }
    return { x: it.pos.x, y: it.pos.y, z: it.pos.z };
  },
  entra(it, tom, valor) { // tom: altura do "tlim"; valor: o que aparece somando na tela
    const b = this.boca(0), d = it.de; it.de = null; it.arca = 1; const perto = d && Math.hypot(d.x - b.x, d.z - b.z) < 8;
    this.A.push({ it, tom, valor, t: 0, de: perto ? d : { x: b.x, y: 3.4, z: b.z }, gy: it.mesh.rotation.y, giro: (it.id % 2 ? 1 : -1) * 2.6 });
    it.pos.set(b.x, .4, b.z); it.mesh.visible = true; GFX.scene.add(it.mesh); this.voa(this.A[this.A.length - 1]);
  },
  // caiu no convés sozinha (arremessada ou largada): espera um instante e pula para o baú
  pula(it) { if (it.d.obj || it.k === 'chave' || it.fake) return; this.A.push({ it, espera: .45 }); },
  voa(o) {
    const it = o.it, k = Math.min(1, o.t / this.D), b = this.boca(0), h = Math.max(o.de.y, .75) + .4, gr = it.d.big, y1 = gr ? -.2 : .16, u = 1 - k; // curva: sobe, passa por cima da borda e afunda no ouro
    it.mesh.position.set(lerp(o.de.x, b.x, smooth(0, .78, k)), u * u * o.de.y + 2 * u * k * h * 1.25 + k * k * y1, lerp(o.de.z, b.z, smooth(0, .78, k))); it.mesh.rotation.set(0, o.gy + o.giro * k, 0); it.mesh.scale.setScalar(it.s * lerp(lerp(gr ? .4 : .7, gr ? .62 : 1, smooth(0, .4, k)), gr ? .3 : .6, smooth(.45, .95, k)));
  },
  some(o) { const it = o.it, b = this.boca(.72); it.mesh.visible = false; if (it.mesh.parent) it.mesh.parent.remove(it.mesh); SND.coin(o.tom); G.puff(b.x, b.y, b.z, '#ffc23d', 9); if (o.valor) UI.cash(o.valor); },
  step(dt) {
    for (const o of this.A.slice()) {
      const it = o.it, fora = it.st !== 'barca' || !G.items.includes(it);
      if (fora) { this.A.splice(this.A.indexOf(o), 1); continue; }
      if (o.espera !== undefined) { if ((o.espera -= dt) > 0) continue; this.A.splice(this.A.indexOf(o), 1); it.de = { x: it.pos.x, y: it.pos.y + .1, z: it.pos.z }; this.entra(it, G.cargo.indexOf(it) + 1); continue; }
      o.t += dt; if (o.t >= this.D) { this.A.splice(this.A.indexOf(o), 1); this.some(o); } else this.voa(o);
    }
  }
};
{ const f = G.arranca; G.arranca = function (it) { it.de = ARCA.origem(it); if (it.arca) { it.arca = 0; it.mesh.visible = true; } return f.call(this, it); }; }
{ const f = G.world; G.world = function (dt) { f.call(this, dt); if (ARCA.A.length) ARCA.step(dt); }; }
{ const f = G.clear; G.clear = function (...a) { ARCA.A = []; return f.apply(this, a); }; }
