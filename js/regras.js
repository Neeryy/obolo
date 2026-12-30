'use strict';
/* ===== Cada noite tem a sua meta, e ela só sobe. E quanto mais tempo na fase, mais monstros =====
   A meta é de cada nível de 3 noites: no fim da terceira, se o que entrou na barca nessas noites chega na meta, o grupo volta ao porto
   com o dinheiro todo para gastar e começa outro nível com uma meta maior; se não chega, o contrato acaba (js/demonio.js). */
const NOITE = {
  // quantas noites já passaram desde o começo do contrato (0 na primeira)
  i(r = G.run) { return (r.tier || 0) * NIGHTS + Math.max(0, Math.min(NIGHTS, r.night) - 1) + (r.night > NIGHTS ? 1 : 0); }, n(r) { return this.i(r) + 1; },
  // de noite, dentro da barca é onde se vê o dinheiro
  visivel() { return !!G.p && (G.aboard || !!(G.L && G.L.noPorao && G.L.noPorao(G.p.pos.x, G.p.pos.z))); }
};
{ const l0 = HUB.load; HUB.load = function (...a) { const r = l0.apply(this, a); if (r) r.quota = META3(r.tier || 0); return r; }; } // a meta é do nível de 3 noites (js/game.js)

/* ----- a noite vai enchendo: de tempos em tempos entra mais um monstro ----- */
const ONDA = {
  t: 0, n: 0, MAX: 14,
  espera() { return Math.max(55, 105 - 6 * ((G.run.nivel || 1) - 1)); },
  reset() { this.n = 0; this.t = this.espera() + 20; },
  step(dt) { if (NET.cli || !G.L || G.port || (G.state !== 'noite' && G.state !== 'mini') || EVT.fora === 1) return; if ((this.t -= dt) > 0) return; this.t = this.espera(); if (G.mons.length >= this.MAX || !G.mons.length) return; const k = this.sorteia(); this.poe(k); NET.tell('nm', k, this.n); const m = G.mons[G.mons.length - 1]; m.some(); m.vida = 1.5; },
  // os da casa primeiro; conforme a noite passa, vêm os de fora também
  sorteia() { const B = BIOMES[G.L.bio], nv = (G.run.nivel || 1) + this.n, fora = Object.keys(MON).filter(k => !B.mon.includes(k) && NIVEL.cabe(k) && CHAVE[k] <= nv), T = [...B.mon.filter(k => NIVEL.cabe(k)), ...fora], c = k => G.mons.filter(m => m.k === k).length, q = Math.min(...T.map(c)); return RND.pick(T.filter(k => c(k) === q)); },
  poe(k, n) { this.n = n ?? this.n + 1; const L = G.L, m = new Mon(k, { x: L.boat.x, z: L.boat.z - 60 }); m.pos.set(9999, 0, 9999); m.v.root.visible = false; if (m.v.extra) m.v.extra.visible = false; m.i = G.mons.length; m.sum = true; G.mons.push(m); if (GFX.R.compileAsync) try { GFX.R.compileAsync(m.v.root, GFX.cam, GFX.scene).catch(() => { }); } catch (e) { } if (PAVOR.CARAS && PAVOR.CARAS[k] && !PAVOR.F[k]) PAVOR.prepara(); G.q.push({ t: 1.2, f: () => { if (G.dead) return; SND.vento(null, .35); G.flick = Math.max(G.flick || 0, .5); G.pop(RND.pick(['Mais um monstro entrou aqui', 'Algo novo chegou. E está com fome', 'Você demorou. Eles chamaram reforço']), '#ff8a6a'); } }); }
};
AVISOS.nm = (k, n) => { if (typeof k === 'string' && MON[k] && G.L && !G.port && G.mons.length < ONDA.MAX) ONDA.poe(k, n | 0); };
{ const s0 = G.startNight; G.startNight = function (...a) { const r = s0.apply(this, a); ONDA.reset(); return r; }; }
{ const w0 = G.world; G.world = function (dt) { const r = w0.call(this, dt); ONDA.step(dt); return r; }; }
