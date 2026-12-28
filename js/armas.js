'use strict';
/* ===== Armas: a que você carrega não ocupa espaço na mochila =====
   Aperte o número do espaço de novo para trocar entre o item e a arma. */
const ARMAS = {
  varinha: { n: 'Varinha', d: 'Feitiço que atordoa de longe. Poucas cargas por noite', tipo: 'tiro', p: 0 },
  espada: { n: 'Espada Enferrujada', d: 'Golpe de perto que atordoa. Não acaba nunca', tipo: 'golpe', p: 70, alc: 2.5, k: .85, nz: 9, cd: .55 },
  frigideira: { n: 'Frigideira da Tia', d: 'BONK! Atordoa mais, mas o barulho chama monstros', tipo: 'golpe', p: 45, alc: 2.15, k: 1.35, nz: 22, cd: .7 },
  besta: { n: 'Besta do Caçador', d: '6 flechas por noite. Atordoam de longe, sem barulho', tipo: 'tiro', p: 95 },
  estilingue: { n: 'Estilingue', d: 'Pedrinhas sem fim. Atordoa pouco e faz barulho onde cai', tipo: 'tiro', p: 30 }
};
const ARMAK = Object.keys(ARMAS);
// desenho das armas na mão (primeira pessoa), na loja e no boneco dos amigos
const ARTE = {
  varinha(b, g, on = 1) { b.peca('varinha'); b.peca(on ? 'varinha_on' : 'varinha_off', 0, 0, 0, 0, 0, 0, 1, { g }); if (on) { const T = [-.0295, .1274, -.2401]; for (let i = 0; i < 3; i++) { const a = i * 2.09; g.k = 2.2; g.sph(.0035, '#bff4ff', T[0] + Math.cos(a) * .026, T[1] + .012 + Math.sin(a) * .02, T[2] - .01); } } },
  espada(b) { b.peca('espada'); }, frigideira(b) { b.peca('frigideira'); }, estilingue(b) { b.peca('estilingue'); },
  besta(b, g, on = 1) { b.peca('besta'); if (on) b.peca('flecha', 0, 0, 0, 0, 0, 0, 1, { g }); }
};
// onde a mão segura cada arma: ponto do cabo, direção do cabo, grossura e giro da mão
const GRIP = { varinha: { p: [-.0034, -.0153, .0289], d: [-.032, .175, -.33], rg: .018, roll: .25 }, espada: { p: [0, -.022, .016], d: [0, .08, -.07], rg: .017, roll: .2 }, frigideira: { p: [0, -.036, .034], d: [0, .17, -.14], rg: .015, roll: .2 }, besta: { p: [0, -.05, .07], d: [0, 1, .12], rg: .02, roll: .4 }, estilingue: { p: [0, -.046, .02], d: [0, .1, -.06], rg: .016, roll: .2 } };
// animações da mão direita em primeira pessoa: [tempo, x, y, z, giro x, giro y, giro z]
const ANIM = {
  magia: { d: .5, k: [[0, 0, 0, 0, 0, 0, 0], [.08, .012, .035, .045, .6, -.05, -.12], [.15, -.025, .025, -.1, -.65, .06, .1], [.28, -.012, .012, -.05, -.25, .02, .04], [.5, 0, 0, 0, 0, 0, 0]] },
  espada: { d: .55, k: [[0, 0, 0, 0, 0, 0, 0], [.15, .06, .11, .05, .75, -.35, -.95], [.25, -.17, -.05, -.11, -.95, .65, .85], [.33, -.22, -.08, -.08, -1.1, .8, 1.0], [.55, 0, 0, 0, 0, 0, 0]] },
  frigideira: { d: .62, k: [[0, 0, 0, 0, 0, 0, 0], [.2, .01, .13, .07, 1.25, 0, -.2], [.29, -.03, -.06, -.11, -1.0, .05, .12], [.38, -.03, -.075, -.1, -1.08, .05, .12], [.62, 0, 0, 0, 0, 0, 0]] },
  besta: { d: .42, k: [[0, 0, 0, 0, 0, 0, 0], [.04, 0, .03, .075, .24, 0, .03], [.42, 0, 0, 0, 0, 0, 0]] },
  estilingue: { d: .5, k: [[0, 0, 0, 0, 0, 0, 0], [.16, -.01, -.012, .1, .18, 0, 0], [.2, .005, .012, -.06, -.14, 0, 0], [.5, 0, 0, 0, 0, 0, 0]] },
  objeto: { d: .56, k: [[0, 0, 0, 0, 0, 0, 0], [.18, .025, .11, .05, 1.05, 0, -.3], [.28, -.06, -.05, -.11, -.95, .2, .32], [.56, 0, 0, 0, 0, 0, 0]] }
};
const POSE0 = [0, 0, 0, 0, 0, 0], pose = (A, t) => { const K = A.k; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = smooth(a[0], b[0], t); return POSE0.map((_, j) => a[j + 1] + (b[j + 1] - a[j + 1]) * u); };
// vitrine na loja do Seu Olavo: armas grandes, de pé no expositor
const VITRINE = k => (b, g) => { b.push(0, .05, 0, 0, -.2, 0, 2.6); ARTE[k](b, g, 1); b.pop(); };
const RACK = k => (b, g) => { b.push(0, .1, 0, 0, 1.4, 0, 1.8); g.push(0, .1, 0, 0, 1.4, 0, 1.8); ARTE[k](b, g, 1); b.pop(); g.pop(); };
PROP.armeiro = (b, g, L) => { const W = '#4a2c1c', W2 = '#6b4327'; for (const s of [-1, 1]) b.box(.16, 2.6, .16, W, s * 1.75, 1.3, 0); b.box(3.7, .14, .2, W2, 0, 2.55, 0); b.box(3.7, .1, .12, W2, 0, .9, -.02); b.box(3.5, 2.1, .06, '#2a1910', 0, 1.5, -.12); for (let i = 0; i < 5; i++) b.box(.04, .3, .14, IRON, -1.4 + i * .7, 2.35, .02); b.box(3.9, .12, .9, '#3a2a2a', 0, 2.75, .25, .25); g.k = 1.8; g.box(1.2, .3, .04, '#ffb04a', 0, 3.05, .1); b.box(1.32, .42, .05, '#2a1c14', 0, 3.05, .07); g.k = .02; for (let i = 0; i < 5; i++) g.box(.12, .14, .02, '#1a0c04', -.4 + i * .2, 3.05, .13); L.lamp(b, 0, 2.6, .9, '#ffb868', 7); L.box(b, 0, 0, 3.8, .5); };
for (const k of ARMAK) { SHOP['arma_' + k] = { n: ARMAS[k].n, d: ARMAS[k].d, p: ARMAS[k].p, max: k === 'varinha' ? 0 : 1, q: 'arma', arma: k }; GOODS['arma_' + k] = RACK(k); }
SHOP.arma_varinha.max = 99; // a varinha de sempre: de graça, só para voltar a carregar ela

Object.assign(G, {
  armaK() { const k = this.est.arma; return k && ARMAS[k] && (k === 'varinha' || this.run.up['arma_' + k]) ? k : 'varinha'; },
  equipa(k) { this.est.arma = k; try { localStorage.setItem('obolo1l', JSON.stringify(this.est)); } catch (e) { } SND.click(3); this.pop(`Agora você carrega: ${ARMAS[k].n}`, '#5fe0cc'); this.view(); UI.slots(); },
  anima(k) { const p = this.p; p.an = { k, t: 0 }; p.swing = 1; },
  ataca() { // clique: bate com o que estiver na mão
    const p = this.p; if (this.frog > 0) return SND.croak(); if (this.port) return; if (p.big) return this.drop(true); const h = this.mao(); if (h) return this.golpe(h); if ((p.cd || 0) > this.t) return; const k = this.armaK(), A = ARMAS[k];
    if (A.tipo === 'golpe') { p.cd = this.t + A.cd; return this.golpe(null, A, k); }
    if (k === 'varinha') { if (p.wand <= 0) { SND.no(); return this.pop('Varinha sem feitiço', '#c9b98a'); } p.wand--; this.anima('magia'); this.q.push({ t: .12, f: () => { if (this.dead || this.state !== 'noite') return; p.kick = 1; SND.wand(); this.shake(.18); this.tiro(0, 26, 9); } }); return; }
    if (k === 'besta') { if ((p.flechas || 0) <= 0) { SND.no(); return this.pop('Acabaram as flechas', '#c9b98a'); } p.flechas--; p.cd = this.t + .5; p.kick = 1; this.anima('besta'); SND.tone(160, .12, 'square', .2, { to: 60 }); SND.noise(.08, 3000, 1, .2); this.view(); UI.slots(); return this.tiro(1, 34, 2); }
    if (k === 'estilingue') { p.cd = this.t + .5; this.anima('estilingue'); SND.noise(.14, 900, 1, .08, { to: 300 }); this.q.push({ t: .18, f: () => { if (this.dead || this.state !== 'noite') return; p.kick = .6; SND.tone(700, .08, 'triangle', .15, { to: 220 }); SND.noise(.06, 2400, 2, .12); this.tiro(2, 20, 1); } }); return; }
  },
  tiro(t, vel, nz) { const p = this.p, m = make(BALA[t]); if (t === 0) { const c = GFX.cam.position, f = this.fwd; this.puff(c.x + f.x * 1.3 + .12, c.y - .1 + f.y * 1.3, c.z + f.z * 1.3, '#bff4ff', 4); GFX.fx.flash = Math.max(GFX.fx.flash || 0, .05); } m.position.copy(GFX.cam.position).addScaledVector(this.fwd, .5); m.position.y -= .1; m.lookAt(m.position.clone().add(this.fwd)); GFX.scene.add(m); const v = this.fwd.clone().multiplyScalar(vel); if (t === 2) v.y += 2.2; const w = [R2(m.position.x), R2(m.position.y), R2(m.position.z), R2(v.x), R2(v.y), R2(v.z), t]; this.bolts.push({ mesh: m, v, l: t === 2 ? 1.6 : .9, t }); NET.tell('fe', NET.me, ...w); NET.ask('fe', ...w); this.noise(p.pos.x, p.pos.z, nz); },
  golpe(h, A, k) { // golpe de perto: com a arma ou com o que estiver na mão
    const p = this.p; if ((p.cd || 0) > this.t && h) return; const kg = h ? kgDe(h) : 0, alc = A ? A.alc : 1.9 + Math.min(.6, kg * .05), forca = A ? A.k : clamp(kg / 6, .3, 1.1); if (h) p.cd = this.t + .5 + Math.min(.5, kg * .04); const an = h ? 'objeto' : k === 'frigideira' ? 'frigideira' : 'espada'; this.anima(an); this.shake(.08); SND.noise(.16, 600, 1.2, .18, { to: 1800 });
    this.q.push({ t: { espada: .22, frigideira: .27, objeto: .25 }[an], f: () => { if (this.dead || this.state !== 'noite') return; const P = p.pos, f = this.fwd, fl = Math.hypot(f.x, f.z) || 1, fx = f.x / fl, fz = f.z / fl, ang = (x, z, d) => Math.acos(clamp(((x - P.x) * fx + (z - P.z) * fz) / (d || 1), -1, 1)); let acertou = 0;
      for (const m of this.mons) { const d = Math.hypot(m.pos.x - P.x, m.pos.z - P.z); if (d > alc + m.v.r * .6 || ang(m.pos.x, m.pos.z, d) > .8 || this.L.andar(m.pos.x) !== this.L.andar(P.x) || !this.L.los(P.x, P.z, m.pos.x, m.pos.z)) continue; if (!NET.cli) m.hit({ x: fx, z: fz }, forca, k === 'frigideira' ? '#ffd23a' : '#efe2c0'); else NET.ask('ht', m.i, R2(fx), R2(fz), R2(forca)); acertou = 2; this.slow = .06; GFX.fx.flash = .12; this.aud(8); break; }
      let n = 0; for (const it of this.items.slice()) { if (it.st !== 'mundo' || it === h || n >= 2) continue; const d = Math.hypot(it.pos.x - P.x, it.pos.z - P.z); if (d > alc * .85 || Math.abs(it.pos.y - p.Y - .6) > 1.3 || ang(it.pos.x, it.pos.z, d) > .9 || !this.L.los(P.x, P.z, it.pos.x, it.pos.z)) continue; this.bate(it, fx, fz, A ? A.k * 1.3 : .6 + kg * .08); n++; acertou = acertou || 1; }
      if (k === 'frigideira' && acertou) { SND.tone(520, .5, 'triangle', .3, { to: 480, vib: 8, vibD: .05 }); SND.tone(1040, .3, 'sine', .12); } else if (k === 'espada' && acertou) { SND.tone(1800, .25, 'triangle', .08, { to: 1500 }); SND.thud(null, .3); } else if (acertou) SND.thud(null, .4);
      if (acertou) { this.noise(P.x, P.z, A ? A.nz : 8 + kg); p.nz = Math.max(p.nz, .6); if (h && this.items.includes(h)) this.damage(h, .35 + (acertou > 1 ? .3 : 0), { x: P.x + fx, y: p.Y + 1, z: P.z + fz }); } else this.noise(P.x, P.z, 3); } });
  },
  bate(it, dx, dz, f) { const P = it.pos; if (NET.cli) return NET.ask('qb', it.id, R2(dx), R2(dz), R2(f)); this.pousa(it, P.x, P.y + .04, P.z, dx * 3.2 * f, 1.6 + f, dz * 3.2 * f, it.mesh.rotation.y + RND.range(-1, 1)); it.nofrag = 0; if (NET.on) NET.tell('sl', it.id, NET.me, ...NET.vet(it)); this.damage(it, f * (it.d.obj ? 1 : .5), P); },
  faisca(x, y, z, vx, vy, vz, t = 0) { const m = make(BALA[t] || BALA[0]); m.position.set(x, y, z); m.lookAt(x + vx, y + vy, z + vz); GFX.scene.add(m); this.bolts.push({ mesh: m, v: new V3(vx, vy, vz), l: t === 2 ? 1.6 : .9, amigo: 1, o: { x, z }, t }); if (!t) SND.tone(300, .4, 'sawtooth', .2, { to: 1800, at: { x, z }, reach: 9 }); else SND.noise(.08, 2600, 1, .2, { at: { x, z }, reach: 9 }); }
});
const BALA = [(b, g) => { g.k = 3.6; g.sph(.075, '#a8f0ff', 0, 0, 0, 1, 1, 1, 2); g.k = 1.6; g.tor(.1, .006, '#5fd8f0', 0, 0, 0, 0, 0, 0, TAU, 4, 24); g.tor(.1, .006, '#5fd8f0', 0, 0, 0, 1.571, 0, 0, TAU, 4, 24); }, (b, g) => b.peca('flecha', 0, -.047, -.18, 0, Math.PI, 0, 1.35, { g }), b => b.em('pedra', () => b.sph(.05, '#8a8478', 0, 0, 0))];
// pedidos e sons novos na rede
PEDIDOS.qb = (a, id, dx, dz, f) => { const it = NET.item(id); if (it && it.st === 'mundo' && nums([dx, dz, f])) G.bate(it, clamp(dx, -1, 1), clamp(dz, -1, 1), clamp(f, 0, 2)); };
{ const b0 = G.boot; G.boot = function () { b0.call(this); this.armaIcon = {}; for (const k of ARMAK) this.armaIcon[k] = GFX.thumb(make(VITRINE(k)), 96, .9); }; }
