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
    b.em('pano'); b.lathe([[0, .0], [.12, .0], [.115, .04], [.09, .1], [.06, .16], [.045, .19], [0, .2]], '#d8809a', 0, 0, 0, 14); b.tor(.115, .014, '#f4e4ec', 0, .012, 0, 1.57, 0, 0, TAU, 4, 16); b.tor(.05, .01, '#f4e4ec', 0, .185, 0, 1.57, 0, 0, TAU, 3, 12); // vestido de babado
    b.em('ceramica'); b.sph(.075, '#f2e8e0', 0, .265, 0, 1, 1.04, .98); for (const s of [-1, 1]) { b.limb(s * .045, .175, 0, s * .085, .1, .025, .018, .014, '#f2e8e0', 6); b.sph(.016, '#f2e8e0', s * .087, .095, .028); b.sph(.018, '#f0a8b0', s * .042, .245, .062, 1, .6, .4); }
    b.em('liso'); for (const s of [-1, 1]) { b.sph(.017, '#f8f4f0', s * .027, .275, .062, 1, 1, .5); b.sph(.011, '#2a3a6a', s * .027, .275, .07); } b.sph(.008, '#8a3a4a', 0, .238, .072, 1.6, .7, .6); b.tube([[-.03, .32, .045], [-.01, .29, .068], [-.02, .26, .07], [.0, .24, .073]], .0025, .0025, '#4a3a3a', 3); // olhos, boca e a rachadura
    b.em('pelo'); b.sph(.08, '#6a3a1a', 0, .29, -.015, 1.04, .9, 1); for (const s of [-1, 1]) b.tube([[s * .06, .3, -.02], [s * .085, .24, -.01], [s * .07, .19, .0]], .022, .012, '#6a3a1a', 5); b.em('pano'); b.tor(.03, .01, '#d8809a', .05, .34, -.02, 0, .6, 0, TAU, 3, 10);
    g.k = 1.8; for (const s of [-1, 1]) { g.sph(.009, '#8ad8ff', s * .03, .255, .07, 1, 1.4, .6); g.sph(.007, '#8ad8ff', s * .032, .228, .066, 1, 1.4, .6); }
  } },
  instavel: { n: 'Ovo de Dragão Instável', v: [60, 96], p: 1, kg: 1.5, frag: .8, tr: 'explode', draw(b, g) {
    b.em('madeira'); for (let i = 0; i < 10; i++) { const a = i * .63; b.tube([[Math.sin(a) * .1, .02, Math.cos(a) * .1], [Math.sin(a + .9) * .12, .045, Math.cos(a + .9) * .12], [Math.sin(a + 1.8) * .1, .03, Math.cos(a + 1.8) * .1]], .012, .01, i % 2 ? '#5a3a1a' : '#4a2e14', 4); } // ninho de gravetos
    b.em('escama'); b.lathe([[0, .04], [.06, .05], [.095, .1], [.105, .16], [.095, .23], [.065, .29], [.03, .315], [0, .32]], '#6a140c', 0, 0, 0, 16);
    g.k = 3.4; for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4; g.tube([[Math.sin(a) * .07, .29, Math.cos(a) * .07], [Math.sin(a + .25) * .1, .22, Math.cos(a + .25) * .1], [Math.sin(a - .15) * .104, .15, Math.cos(a - .15) * .104], [Math.sin(a + .1) * .09, .09, Math.cos(a + .1) * .09]], .006, .003, '#ffb03a', 3); } g.k = 2; g.sph(.03, '#ff7a1a', 0, .31, 0, 1, .4, 1);
  } },
  balao: { n: 'Balão de Alma', v: [36, 60], p: 1, kg: .1, frag: .3, tr: 'flutua', draw(b, g) {
    b.em('corda'); b.tube([[0, 0, 0], [.02, .08, 0], [-.012, .16, .01], [0, .22, 0]], .004, .004, '#e8e0d0', 3); b.tor(.012, .004, '#e8e0d0', 0, .225, 0, 1.57, 0, 0, TAU, 3, 8);
    b.em('vidro'); b.sph(.13, '#bfe8ff', 0, .4, 0, 1, 1.12, 1); g.k = 1.1; g.cone(.06, .14, '#9ad8ff', 0, .25, 0, 3.14, 0, 0, 8); g.tube([[0, .25, 0], [.02, .21, .01], [-.01, .18, 0]], .03, .004, '#9ad8ff', 5); // a alma e a pontinha de fumaça
    g.k = 2.2; g.sph(.075, '#e8f8ff', 0, .41, 0); b.em('liso'); for (const s of [-1, 1]) b.sph(.016, '#1a2a4a', s * .042, .43, .118, 1, 1.4, .5); b.sph(.014, '#1a2a4a', 0, .38, .124, 1, 1.3, .5);
  } },
  sino: { n: 'Sino do Defunto', v: [34, 58], p: 1, kg: 1.2, frag: .5, tr: 'chama', draw(b, g) {
    b.em('ouro'); b.lathe([[0, .3], [.03, .3], [.05, .28], [.065, .22], [.075, .14], [.095, .06], [.12, .015], [.125, 0], [.105, 0], [.09, .03]], '#8a6a2a', 0, 0, 0, 18); b.tor(.115, .007, '#a8883a', 0, .02, 0, 1.57, 0, 0, TAU, 3, 18); b.tor(.07, .005, '#a8883a', 0, .16, 0, 1.57, 0, 0, TAU, 3, 14);
    b.em('madeira'); b.cyl(.018, .022, .1, '#3a2414', 0, .35, 0, 0, 0, 0, 8); b.sph(.024, '#3a2414', 0, .41, 0); b.em('ferro'); b.sph(.022, '#3a3a3e', 0, .025, 0);
    b.em('osso'); b.sph(.025, '#d8ccb0', 0, .12, .078, 1, 1.05, .5); for (const s of [-1, 1]) b.sph(.007, '#2a1a0a', s * .009, .124, .09); b.box(.016, .004, .004, '#2a1a0a', 0, .108, .09); // caveirinha em relevo
    b.em('pedra'); for (let i = 0; i < 9; i++) { const a = i * .8; b.sph(.014, '#5a8a6a', Math.sin(a) * .088, .05 + (i % 3) * .045, Math.cos(a) * .088, 1, .5, .35); } // azinhavre que brilha de leve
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

/* ---------- relíquias esculpidas no Blender (modelos/r_*.json): quando o arquivo chega, trocam o desenho de cima ---------- */
const RELIQ3D = { chorona: ['r_chorona', .56] };
for (const k in RELIQ3D) MODELOS.LISTA.push(RELIQ3D[k][0]);
RELIQ.veste = function (it) {
  const q = RELIQ3D[it.k]; if (!q || !MODELOS.d[q[0]] || it.esc3d) return; it.esc3d = 1; const v = MODELOS.cria(q[0], { luz: 1.15 });
  for (const o of it.mesh.children.slice()) if (o !== it.halo && o !== it.aura && !o.isSprite) it.mesh.remove(o);
  v.root.scale.setScalar(q[1]); it.mesh.add(v.root);
};

/* ---------- ligações ---------- */
{ const d0 = G.damage; G.damage = function (it, f, at) { if (it && it.d && it.d.tr === 'explode' && !it.boom && f * (it.d.frag || 1) >= .3 && !it.nofrag) { it.boom = 1; if (NET.cli) return NET.ask('bm', it.id); return RELIQ.boom(it); } return d0.call(this, it, f, at); }; }
PEDIDOS.bm = (a, id) => { const it = NET.item(id); if (it && !it.boom) { it.boom = 1; RELIQ.boom(it); } };
PEDIDOS.sn = (a, x, z) => { if (nums([x, z]) && G.L && !G.port) RELIQ.chama(x, z); };
AVISOS.bm = (x, y, z) => { if (nums([x, y, z]) && G.L) RELIQ.fx(x, y, z); };
{ const s0 = G.spawn; G.spawn = function (...a) { const it = s0.apply(this, a); if (it && it.k && RELIQ3D[it.k]) RELIQ.veste(it); return it; }; }
{ const s0 = G.step; G.step = function (dt) { const on = this.state === 'noite' && !this.port && !this.dead && this.L && this.p; if (on) RELIQ.step(dt); return s0.call(this, dt); }; }
{ const w0 = G.world; G.world = function (dt) { if (this.L && !this.port) RELIQ.boia(dt); return w0.call(this, dt); }; }
{ const s0 = G.startNight; G.startNight = function (...a) { RELIQ.dica = {}; return s0.apply(this, a); }; }
