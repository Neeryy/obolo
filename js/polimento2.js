'use strict';
/* ===== Polimento de movimento para todos os monstros =====
   - Todo monstro ganha o movimento fluido dos novos: cada parte segue a pose com um pouco de atraso, sem tranco.
   - Ninguém sai do zero para a corrida de uma vez: a velocidade sobe e desce aos poucos (a perna acompanha).
   Fica de fora o Anjo, que só se mexe quando ninguém olha e precisa parar na hora, e o Zombeteiro, que some e aparece. */
const POLIR = { FORA: ['anjo', 'zombeteiro'] };
for (const k in MON) { if (POLIR.FORA.includes(k)) continue; const f0 = MON[k]; MON[k] = (...a) => { const v = f0(...a); try { return fluido(v, 13); } catch (e) { return v; } }; }
{ const g0 = Mon.prototype.go; Mon.prototype.go = function (x, z, sp, dt) {
  if (POLIR.FORA.includes(this.k) || !(dt > 0)) return g0.call(this, x, z, sp, dt);
  this.vs = this.vs === undefined ? sp : damp(this.vs, sp, sp > this.vs ? 5.5 : 9, Math.min(dt, .1)); return g0.call(this, x, z, sp > 0 ? Math.max(this.vs, Math.min(sp, .6)) : 0, dt);
}; }
{ const s0 = Mon.prototype.stop; Mon.prototype.stop = function () { if (this.vs) this.vs = Math.max(0, this.vs * .5); return s0.call(this); }; }
