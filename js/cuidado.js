'use strict';
/* ===== Cuidado com as coisas =====
   Relíquia e objeto solto quebram se você não tomar cuidado: correr esbarra e derruba, andar por cima chuta de leve,
   agachado (C) não encosta em nada. Largar de pé derruba no chão; largar agachado coloca com jeito. Quem decide o estrago é o capitão. */
for (const k in ITEMS) { const d = ITEMS[k]; if (!d.obj && !d.off && !d.un) d.frag = Math.max(d.frag || 0, .35); } // até metal amassa e perde valor
const CUIDADO = {
  ANDA: .26, CORRE: 1, // força da topada
  passo() {
    const p = G.p, L = G.L; if (!p || !L || G.port || G.dead || G.state !== 'noite' || G.frog > 0 || G.presa || G.oculto || G.aboard || p.crouch > .45) return; const v = Math.hypot(p.vel.x, p.vel.z), real = Math.min(v, G.real || 0); if (real < 1.6) return; const corre = real > 4.3, X = p.vel.x / v, Z = p.vel.z / v;
    for (const it of G.items) {
      if (it.st !== 'mundo' || !it.rest || it.fake || it.arca || it.duo || it.d.off && !it.d.obj || it.cui > G.t) continue; const dx = it.pos.x - p.pos.x, dz = it.pos.z - p.pos.z, d = Math.hypot(dx, dz), y = it.pos.y - p.Y, g = it.d.big ? .2 : 0; if (d > 1.02 + g || y < -.4 || y > 1.4) continue;
      const alto = y > .3; if (alto ? !corre : d > (corre ? .6 : .46) + g || p.y > y + .3) continue; if ((dx * X + dz * Z) / (d || 1) < -.2 || !L.los(p.pos.x, p.pos.z, it.pos.x, it.pos.z)) continue; // só o que está na frente ou do lado
      it.cui = G.t + 1.1; const s = d > .05 ? .5 : 0; let a = X + dx / (d || 1) * s, b = Z + dz / (d || 1) * s; const h = Math.hypot(a, b) || 1; if (alto && L.collide) { a = -dx / (d || 1) * .7 + X * .6; b = -dz / (d || 1) * .7 + Z * .6; } else { a /= h; b /= h; } // o que está em cima do móvel cai para o lado de quem esbarrou
      G.bate(it, clamp(a, -1, 1), clamp(b, -1, 1), corre ? this.CORRE : this.ANDA); SND.thud({ x: it.pos.x, z: it.pos.z }, corre ? .4 : .18); if (corre) { G.shake(.16); if (!G.run.dicaQ) { G.run.dicaQ = 1; G.say('Correndo você derruba tudo, e coisa quebrada não vale nada. Ande perto das coisas ou agache (C).', 5.5); } }
    }
  }
};
{ const w0 = G.world; G.world = function (dt) { const r = w0.call(this, dt); CUIDADO.passo(); return r; }; }
