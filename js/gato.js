'use strict';
/* ===== O gato da praça perde a paciência: quem clica nele sem parar ouve uma bronca de voz grossa, e quem está por perto também ===== */
const GATO = {
  QUANTOS: 7, PAUSA: 2200, n: 0, t: -9999, ate: 0, // cliques seguidos, com menos de 2,2 s entre um e outro
  clica() { const a = performance.now(); if (a < this.ate) return true; this.n = a - this.t < this.PAUSA ? this.n + 1 : 1; this.t = a; if (this.n < this.QUANTOS) return false; NET.ask('gb'); NET.tell('gb', NET.me); this.fala(); return true; },
  fala() { const g = G.port && G.L && G.L.folk && G.L.folk.find(f => f.k === 'gato'); if (!g) return; const at = { x: g.root.position.x, z: g.root.position.z }; this.n = 0; this.ate = performance.now() + 2300; g.talk = 2.2; SND.gatoBravo(at); if (NET.perto(at, 14)) G.say('Para com essa merda!', 3.2, 'Gato'); }
};
{ const t0 = PORTO.talk; PORTO.talk = function (k, ...a) { if (k === 'gato' && GATO.clica()) return; return t0.call(this, k, ...a); }; }
PEDIDOS.gb = a => { if (!G.port) return; NET.tell('gb', a.id); GATO.fala(); };
AVISOS.gb = id => { if (id !== NET.me) GATO.fala(); };
