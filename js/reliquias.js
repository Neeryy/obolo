'use strict';
/* ===== Relíquias com efeito: cada uma muda o jeito de carregar =====
   - Boneca Chorona: chora alto de tempos em tempos e chama quem ouve. Agachado, ela dorme.
   - Ovo de Dragão Instável: vale muito, mas explode se cair ou for jogado. Machuca quem está perto e atordoa monstro.
   - Balão de Alma: solto, não cai, fica boiando no ar. Na mão, você cai devagar.
   - Sino do Defunto: toca quando você corre, e o monstro mais perto vem ver o que foi.
   Quem decide a explosão e quem vem atrás do sino é o capitão: os amigos pedem com 'bm' e 'sn'. */
const TRACO = { barulho: 'faz barulho', brilha: 'brilha no escuro', chora: 'chora alto', explode: 'explode se cair', flutua: 'flutua', chama: 'chama monstro quando você corre' };
Object.assign(ITEMS, {
  chorona: { n: 'Boneca Chorona', v: [30, 52], p: 1, kg: 1, frag: 1.4, tr: 'chora', draw(b, g) {
    b.cone(.11, .2, '#e8a0b8', 0, .1, 0, 0, 0, 0, 10); b.tor(.1, .015, '#f4e4ec', 0, .02, 0, 1.57, 0, 0, TAU, 3, 12); b.sph(.075, '#f4ece4', 0, .26, 0, 1, 1.05, 1); b.sph(.08, '#7a4a2a', 0, .29, -.02, 1.05, .9, 1);
    for (const s of [-1, 1]) { b.sph(.014, '#1a1418', s * .028, .27, .066); b.sph(.016, '#e8a0a8', s * .045, .245, .06, 1, .6, .5); b.limb(s * .06, .17, 0, s * .1, .09, .03, .02, .016, '#f4ece4', 4); }
    b.box(.03, .008, .01, '#8a3a4a', 0, .225, .072); b.box(.012, .06, .01, '#5a3a3a', .04, .14, .09, 0, 0, .3); g.k = 1.6; for (const s of [-1, 1]) g.sph(.012, '#8ad8ff', s * .03, .235, .07, 1, 1.6, .6);
  } },
  instavel: { n: 'Ovo de Dragão Instável', v: [60, 96], p: 1, kg: 1.5, frag: .8, tr: 'explode', draw(b, g) {
    b.cyl(.09, .11, .05, '#3a2a1a', 0, .025, 0, 0, 0, 0, 10); b.sph(.12, '#7a1a10', 0, .17, 0, .85, 1.15, .85); for (let i = 0; i < 9; i++) { const a = i * .7; b.sph(.03, '#5a120a', Math.sin(a) * .09, .12 + (i % 3) * .06, Math.cos(a) * .09, 1, .5, .4); }
    g.k = 3.2; for (let i = 0; i < 4; i++) { const a = i * 1.6; g.tube([[Math.sin(a) * .095, .26, Math.cos(a) * .095], [Math.sin(a + .3) * .105, .19, Math.cos(a + .3) * .105], [Math.sin(a - .2) * .1, .11, Math.cos(a - .2) * .1]], .006, .004, '#ffb03a', 3); }
  } },
  balao: { n: 'Balão de Alma', v: [36, 60], p: 1, kg: .1, frag: .3, tr: 'flutua', draw(b, g) {
    b.tube([[0, 0, 0], [.02, .1, 0], [-.01, .2, .01], [0, .28, 0]], .004, .004, '#e8e0d0', 3); b.cyl(.025, .02, .03, '#c8b8a8', 0, .3, 0, 0, 0, 0, 6);
    g.k = 1.4; g.sph(.13, '#9ad8ff', 0, .44, 0, 1, 1.15, 1); g.k = 2.6; g.sph(.05, '#e8f8ff', 0, .45, 0); for (const s of [-1, 1]) g.sph(.014, '#1a2a4a', s * .04, .47, .12);
  } },
  sino: { n: 'Sino do Defunto', v: [34, 58], p: 1, kg: 1.2, frag: .5, tr: 'chama', draw(b, g) {
    b.lathe([[0, .3], [.03, .3], [.05, .27], [.07, .2], [.085, .1], [.11, .03], [.12, 0], [.1, 0]], '#8a6a2a', 0, 0, 0, 14); b.cyl(.015, .015, .08, '#5a4a2a', 0, .34, 0, 0, 0, 0, 6); b.tor(.03, .01, '#5a4a2a', 0, .4, 0, 0, 0, 0, TAU, 3, 10);
    b.sph(.025, '#3a2a14', 0, .02, 0); b.tor(.115, .008, '#a8883a', 0, .02, 0, 1.57, 0, 0, TAU, 3, 16); g.k = .8; g.tor(.06, .006, '#c8f0a0', 0, .15, 0, 1.57, 0, 0, TAU, 3, 12);
  } }
});

const RELIQ = {
  dica: {},
  avisa(k, t, c) { if (this.dica[k]) return; this.dica[k] = 1; G.pop(t, c); },
  carrega() { const p = G.p; return p ? [...p.bag, p.big].filter(i => i && !(i.duo && i.own !== NET.me)) : []; },
  // ---------- explosão (capitão ou quem joga sozinho) ----------
  boom(it) {
    const P = it.pos, x = P.x, y = P.y, z = P.z; NET.tell('bm', R2(x), R2(y), R2(z)); this.fx(x, y, z);
    for (const o of NET.gente()) { const d = Math.hypot(o.pos.x - x, o.pos.z - z); if (d > 3.4 || o.safe) continue; const n = Math.round(lerp(34, 12, d / 3.4)), dx = (o.pos.x - x) / (d || 1), dz = (o.pos.z - z) / (d || 1); if (o.eu) G.hurt(n, 'bomba', { x: dx, z: dz }); else NET.tell('dn', o.id, n, 'bomba', R2(dx), R2(dz)); }
    for (const m of G.mons) { if (m.sum || m.morto) continue; const d = Math.hypot(m.pos.x - x, m.pos.z - z); if (d < 6) m.hit({ x: (m.pos.x - x) / (d || 1), z: (m.pos.z - z) / (d || 1) }, 1.3, '#ffb03a'); }
    G.noise(x, z, 34); if (it.st === 'barca' || it.st === 'carro') G.arranca(it); G.kill(it);
    // os outros ovos perto estouram logo depois, um puxando o outro
    for (const o of G.items) if (o !== it && o.d.tr === 'explode' && !o.boom && Math.hypot(o.pos.x - x, o.pos.z - z) < 3) { o.boom = 1; G.q.push({ t: .25, f: () => G.items.includes(o) && this.boom(o) }); }
  },
  fx(x, y, z) {
    SND.pancada(null, 1); SND.crash({ x, z }); SND.noise(.9, 180, .6, .9, { to: 60, at: { x, z } }); G.puff(x, y + .4, z, '#ffb03a', 30, 1); G.puff(x, y + .8, z, '#3a2a24', 24, 1); FUMO.solta && FUMO.solta(x, y + .6, z, 'breu', 18, .6);
    const d = G.p ? Math.hypot(G.p.pos.x - x, G.p.pos.z - z) : 99; if (d < 14) { G.shake(clamp(1.2 - d / 12, .2, 1)); GFX.fx.flash = Math.max(GFX.fx.flash || 0, clamp(.9 - d / 16, .1, .8)); }
  },
  // ---------- o sino chama o monstro mais perto ----------
  chama(x, z) {
    const L = G.L, f = L.andar(x), A = G.mons.filter(m => !m.sum && !m.morto && L.andar(m.pos.x) === f).sort((a, b) => Math.hypot(a.pos.x - x, a.pos.z - z) - Math.hypot(b.pos.x - x, b.pos.z - z)), m = A[0];
    if (!m || Math.hypot(m.pos.x - x, m.pos.z - z) > 55) return; m.goal = { x, z }; m.gt = 14; m.path = null; m.hear(x, z, 60);
  },
  // ---------- o que acontece com quem carrega (cada computador cuida do seu jogador) ----------
  step(dt) {
    const p = G.p, C = this.carrega(); if (!C.length) return;
    for (const it of C) {
      if (it.d.tr === 'chora') { if (p.crouch > .5) { it.ch = Math.max(it.ch ?? 6, 2.5); continue; } if ((it.ch = (it.ch ?? 6) - dt) < 0) { it.ch = 9 + RND() * 6; SND.sob(p.pos); SND.noise(.5, 900, 1.2, .25, { to: 1500 }); p.nz = Math.max(p.nz, .95); G.noise(p.pos.x, p.pos.z, 24); this.avisa('chora', 'A boneca está chorando! Agache (C) para ela dormir', '#8ad8ff'); } }
      else if (it.d.tr === 'chama') { it.cs = (it.cs || 0) - dt; if (p.nz > .62 && it.cs < 0) { it.cs = 7; SND.bell(p.pos); G.noise(p.pos.x, p.pos.z, 18); if (NET.cli) NET.ask('sn', R2(p.pos.x), R2(p.pos.z)); else this.chama(p.pos.x, p.pos.z); this.avisa('chama', 'O sino tocou! Ande devagar com ele', '#c8f0a0'); } }
      else if (it.d.tr === 'flutua' && p.vy < 0) p.vy += 7 * dt;
    }
  },
  // o balão solto fica boiando um pouco acima do chão
  boia(dt) { const L = G.L; for (const it of G.items) { if (it.d.tr !== 'flutua' || it.st !== 'mundo' || it.box) continue; const P = it.pos, v = it.vel, alvo = L.floor(P.x, P.z) + 1.25 + Math.sin(it.t * 1.5) * .12; it.rest = false; v.y = (alvo - P.y) * 1.6 + 13 * dt; v.x *= 1 - dt * 1.5; v.z *= 1 - dt * 1.5; it.mesh.rotation.y += dt * .5; } }
};

/* ---------- ligações ---------- */
{ const d0 = G.damage; G.damage = function (it, f, at) { if (it && it.d && it.d.tr === 'explode' && !it.boom && f * (it.d.frag || 1) >= .3 && !it.nofrag) { it.boom = 1; if (NET.cli) return NET.ask('bm', it.id); return RELIQ.boom(it); } return d0.call(this, it, f, at); }; }
PEDIDOS.bm = (a, id) => { const it = NET.item(id); if (it && !it.boom) { it.boom = 1; RELIQ.boom(it); } };
PEDIDOS.sn = (a, x, z) => { if (nums([x, z]) && G.L && !G.port) RELIQ.chama(x, z); };
AVISOS.bm = (x, y, z) => { if (nums([x, y, z]) && G.L) RELIQ.fx(x, y, z); };
{ const s0 = G.step; G.step = function (dt) { const on = this.state === 'noite' && !this.port && !this.dead && this.L && this.p; if (on) RELIQ.step(dt); return s0.call(this, dt); }; }
{ const w0 = G.world; G.world = function (dt) { if (this.L && !this.port) RELIQ.boia(dt); return w0.call(this, dt); }; }
{ const s0 = G.startNight; G.startNight = function (...a) { RELIQ.dica = {}; return s0.apply(this, a); }; }
