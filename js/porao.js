'use strict';
/* ===== Porão da barca: um andar de baixo escuro, com sussurros, o quartinho da vidente e salas vazias para o futuro =====
   Fica numa faixa da grade separada por rocha (como os andares), com chão de BARCA: lá embaixo você conta como a bordo.
   Um alçapão no convés leva para baixo e a escada do porão traz de volta. */
const POR_W = 6, POR_D = 4;
// salas em metros a partir do canto do porão (x para a proa, z para o lado de fora)
const POR = {
  corr: [5.4, 8.2], // corredor do meio
  salas: [{ k: 'a', x: [0, 5.6], z: [0, 5.4], porta: 2.8 }, { k: 'b', x: [5.6, 10.8], z: [0, 5.4], porta: 8.2 }, { k: 'vid', x: [10.8, 20.4], z: [0, 5.4], porta: 15.6 }, { k: 'c', x: [0, 10.2], z: [8.2, 13.6], porta: 5.1 }, { k: 'd', x: [10.2, 20.4], z: [8.2, 13.6], porta: 15.3 }]
};

{ const g0 = Level.prototype.gen; Level.prototype.gen = function () { g0.call(this); if (this.bio === 'porto') return; const x0 = this.W - POR_W, z0 = this.H - 5 - POR_D; for (let z = z0; z < z0 + POR_D; z++) for (let x = x0; x < x0 + POR_W; x++) { const i = this.i(x, z); this.t[i] = BOAT; this.fy[i] = 0; } this.por = { x0, z0, X: this.wx(x0) - C2_, Z: this.wz(z0) - C2_, W: POR_W * CELL, D: POR_D * CELL }; }; }
{ const b0 = Level.prototype.bandX; Level.prototype.bandX = function (x) { if (this.por && x >= this.por.x0 - 2) return 99; return b0.call(this, x); }; }
Level.prototype.noPorao = function (X, Z) { const P = this.por; return !!P && X > P.X - .5 && X < P.X + P.W + .5 && Z > P.Z - .5 && Z < P.Z + P.D + .5; };

const PORAO = {
  P(L, x, z) { return { x: L.por.X + x, z: L.por.Z + z }; },
  // ---------- tudo que é fixo no porão e o alçapão do convés ----------
  monta(L) {
    const P = L.por, H = 3.1, W = '#3a2416', W2 = '#4a2e1c', W3 = '#2a1a10', S = POR;
    const m = make((b, g) => {
      // chão de tábuas, teto com vigas curvas e paredes de tábua (um pouco para dentro da rocha)
      b.em('tabuas', () => { for (let i = 0; i < 6; i++) b.box(P.W / 6 + .01, .08, P.D, ['#5a3d29', '#54392a'][i & 1], (i + .5) * P.W / 6, .02, P.D / 2); for (let i = 0; i < 6; i++) b.box(P.W / 6 + .01, .08, P.D, '#3a2518', (i + .5) * P.W / 6, H, P.D / 2); });
      b.em('velha', () => { for (let i = 0; i < 10; i++) { const x = 1 + i * 2.05; b.box(.26, .28, P.D, W, x, H - .16, P.D / 2); for (const s of [0, 1]) b.limb(x, H - .26, s ? P.D - .08 : .08, x, .1, s ? P.D - .45 : .45, .12, .16, W, 7); } });
      const parede = (x0, z0, x1, z1) => { const L2 = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0), n = Math.max(1, Math.round(L2 / .38)); b.em('velha', () => { for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = lerp(x0, x1, t), z = lerp(z0, z1, t); b.box(L2 / n - .015, H, .1 + (i * 7 % 3) * .008, ['#33211a', '#3b281b', '#372418'][i * 5 % 3], x, H / 2, z, 0, -a, 0); } for (const y of [.12, H - .42]) b.box(L2, .14, .15, W3, (x0 + x1) / 2, y, (z0 + z1) / 2, 0, -a, 0); }); };
      parede(.05, .05, P.W - .05, .05); parede(.05, P.D - .05, P.W - .05, P.D - .05); parede(.05, .05, .05, P.D - .05); parede(P.W - .05, .05, P.W - .05, P.D - .05);
      // divisórias com vão de porta
      for (const zw of S.corr) { const R = S.salas.filter(r => r.z.includes(zw)); let x = 0; for (const r of R.sort((a, c) => a.x[0] - c.x[0])) { parede(x, zw, r.porta - .75, zw); b.em('velha', () => { b.box(.2, H, .22, W2, r.porta - .82, H / 2, zw); b.box(.2, H, .22, W2, r.porta + .82, H / 2, zw); b.box(1.86, .28, .22, W2, r.porta, H - .13, zw); }); x = r.porta + .75; } parede(x, zw, P.W, zw); }
      for (const r of S.salas) if (r.x[1] < P.W - .1) { const zA = r.z[0] === 0 ? 0 : r.z[0], zB = r.z[1]; parede(r.x[1], zA, r.x[1], zB); }
      // postes, correntes e cordas penduradas no corredor
      for (let i = 0; i < 4; i++) { const x = 3.2 + i * 4.6; b.em('velha', () => { for (const z of S.corr) b.box(.26, H, .26, W, x, H / 2, z + (z === S.corr[0] ? .14 : -.14)); }); b.peca('q_corrente', x - .8, H, 6.8 + (i % 2 ? .5 : -.4), 0, i); }
      // barris e caixotes encostados (o corredor fica livre)
      for (const [x, z] of [[4.6, 5.75], [5.15, 5.7], [12.4, 7.85], [18.9, 7.8]]) b.peca('o_barril', x, .04, z, 0, x * 3, 0, [1.16, 1.24, 1.16]);
      for (const [x, z, s] of [[9.6, 7.8, .6], [10.3, 7.75, .45]]) b.peca('o_caixote', x, .04, z, 0, x * .7, 0, s / .56);
      // teias de aranha nos cantos
      for (const [x, y, z, ry] of [[.12, H - .1, .12, -.6], [P.W - .12, H - .1, .12, -2.2], [.12, H - .1, P.D - .12, .8], [10.6, H - .1, 5.25, 2.6], [10.4, H - .1, 8.35, -.5]]) b.peca('m_teia', x, y, z, 0, ry, 0, .75);
      // poças e gotas: o casco sua
      for (const [x, z, r] of [[7.4, 6.3, .5], [13.8, 7.2, .7], [3.2, 11, .6]]) { g.k = .25; g.cyl(r, r, .005, '#1a2a30', x, .065, z, 0, 0, 0, 20); }
      // escada de subida no fim do corredor
      b.peca('q_escada', 0, 0, 6.8); g.k = .4; g.box(1.1, .02, 1.0, '#6a8090', .62, H - .06, 6.8);
      // salas vazias: só umas sacas, um caixote e espaço de sobra
      for (const [x, z] of [[.7, .8], [6.4, 4.6], [.8, 12.8], [19.5, 12.7], [11, 9]]) b.peca('q_saco', x, .05, z, 0, x * .3, 0, .95);
      b.peca('o_caixote', 4.7, .04, 1.0, 0, .3, 0, 1.25); b.peca('o_caixote', 8.9, .04, 12.9, 0, -.2, 0, [1.6, .9, 1.07]);
      // placa da sala da vidente
      const vd = S.salas[2]; b.peca('q_placa', vd.porta, H - .5, 5.3, 0, 0, 0, 1, { g, k: .9 / 2.7 });
      // ---------- o quartinho da vidente, bem mais encorpado ----------
      const cx = 15.6, cz = 2.0; b.peca('q_tapete', cx, .055, cz + .3);
      for (let i = 0; i < 12; i++) b.peca('q_cortina', 11.2 + i * .8, .07, .04, 0, 0, 0, [1.22, .985, 1], { tintas: { pano: i % 2 ? '#4a2660' : '#6a3586' } }); for (const z of [.6, 1.4, 2.2, 3.0, 3.8, 4.6]) { b.peca('q_cortina', 10.87, .07, z, 0, Math.PI / 2, 0, [1.22, .985, 1], { tintas: { pano: z % 1.6 < .8 ? '#4a2660' : '#6a3586' } }); b.peca('q_cortina', 20.33, .07, z, 0, -Math.PI / 2, 0, [1.22, .985, 1], { tintas: { pano: z % 1.6 < .8 ? '#6a3586' : '#4a2660' } }); }
      // cortina de contas na porta
      for (let i = 0; i < 9; i++) b.peca('q_contas', vd.porta - .66 + i * .165, H - .27, 5.42, 0, i, 0, 1, { tintas: { vidro: ['#8c1c2e', '#c9a8ff', '#5fe0cc'][i % 3] } });
      // mesa redonda, toalha e cartas
      b.peca('q_mesa', cx, .06, cz);
      // velas por toda parte
      for (const [x, y, z, h] of [[cx - .5, .86, cz - .3, .14], [cx + .55, .86, cz - .2, .2]]) { g.k = 3; g.cone(.016, .05, '#ffb347', x, y + h + .03, z, 0, 0, 0, 6); } for (const [x, y, z, h] of [[12.2, .07, 4.4, .3], [12.5, .07, 4.6, .2], [19.2, .07, 4.4, .26]]) b.peca('pr_velinha', x, y, z, 0, x, 0, [1.6, h / .12, 1.6], { g });
      // estantes com potes, livros e caveiras
      for (const sx of [11.3, 19.3]) { b.peca('q_estante', sx + (sx < 15 ? .4 : -.4), 0, 0); g.k = .8; g.sph(.035, sx < 15 ? '#8aff6a' : '#ff8a4a', sx + (sx < 15 ? .4 : -.4), 1.4, .375); skull(b, g, sx + (sx < 15 ? 1.05 : -1.05), 1.98, .32, .5, '#b78cff'); }
      // ervas e ossos pendurados
      for (let i = 0; i < 9; i++) { const x = 11.6 + i * .95, z = 1.0 + (i % 3) * 1.2; if (i % 3 === 1) { b.em('corda', () => b.cyl(.006, .006, .5, '#c9b98a', x, H - .25, z, 0, 0, 0, 4)); b.limb(x - .1, H - .48, z, x + .1, H - .62, z, .026, .02, '#d8cdb4', 7); for (const s of [-1, 1]) for (const q of [-1, 1]) b.sph(.026, '#d8cdb4', x + s * .1 + q * .012, H - .55 - s * .07 + q * .018, z); } else b.peca('q_ervas', x, H, z, 0, i * 1.7, 0, 1); }
      // caldeirão com brilho verde, espelho e tapeçaria de estrelas
      { b.push(19.4, .06, 3.9, 0, 0, 0, 1.9); g.push(19.4, .06, 3.9, 0, 0, 0, 1.9); ITEMS.caldeirao.draw(b, g); b.pop(); g.pop(); }
      b.peca('m_quadro', 15.6, -.45, .16, 0, 0, 0, [.92, 1, 1]); b.em('madeira', () => b.box(1.02, 1.42, .04, '#2a1910', 15.6, 1.75, .17)); g.k = .35; g.box(.94, 1.34, .02, '#6a6a8a', 15.6, 1.75, .19); b.peca('q_tapecaria', 13.0, 1.9, .24);
      // cadeira de espaldar alto da vidente
      b.peca('q_cadeira', cx, .06, cz - .95);
    });
    m.position.set(P.X, .02, P.Z); L.root.add(m); this.m = m;
    // paredes de dentro também seguram o jogador
    const col = (x0, z0, x1, z1) => { const c = this.P(L, (x0 + x1) / 2, (z0 + z1) / 2); L.addCol({ x: c.x, z: c.z, w: Math.max(.09, Math.abs(x1 - x0) / 2), d: Math.max(.09, Math.abs(z1 - z0) / 2) }); };
    for (const zw of POR.corr) { const R = POR.salas.filter(r => r.z.includes(zw)).sort((a, c) => a.x[0] - c.x[0]); let x = 0; for (const r of R) { col(x, zw, r.porta - .72, zw); x = r.porta + .72; } col(x, zw, P.W, zw); }
    for (const r of POR.salas) if (r.x[1] < P.W - .1) col(r.x[1], r.z[0], r.x[1], r.z[1]);
    col(15.0, 1.4, 16.2, 2.6);
    for (const [x, z, r] of [[4.6, 5.75, .3], [5.15, 5.7, .3], [12.4, 7.85, .3], [18.9, 7.8, .3], [19.4, 3.9, .45], [9.6, 7.8, .35], [10.3, 7.75, .3]]) { const c = this.P(L, x, z); L.addCol({ x: c.x, z: c.z, r }); }
    // luz: só duas lanternas fracas no corredor e as velas da vidente
    for (const [x, k] of [[6, 2.2], [15.5, 1.8]]) { const c = this.P(L, x, 6.8); L.lamps.push({ x: c.x, y: 2.5, z: c.z, c: new THREE.Color('#ff9a48'), k }); }
    const vc = this.P(L, 15.6, 2.4); L.lamps.push({ x: vc.x, y: 2.2, z: vc.z, c: new THREE.Color('#b07aff'), k: 1.5 });
    const lan = make((b, g) => { for (const x of [6, 15.5]) b.peca('q_lanterna', x, 3.1, 6.8, 0, 0, 0, 1, { g }); }); lan.position.set(P.X, .02, P.Z); L.root.add(lan);
    // alçapão na proa do convés (longe do caminho da escada) e a escada de baixo
    const b = L.boat, AX = b.x + 12.4, AZ = b.z, AY = L.floor(AX, AZ), ha = make(bb => bb.peca('b_alcapao'));
    ha.position.set(AX, AY + .01, AZ); ha.rotation.y = Math.PI; L.boatG.add(ha); L.addCol({ x: AX + .68, z: AZ, w: .08, d: .78 }); for (const s of [-1, 1]) L.addCol({ x: AX, z: AZ + s * .75, w: .72, d: .07 });
    // o alçapão é um portal: olhando para baixo você já vê o porão; lá de baixo, olhando para cima, vê o convés e o céu
    const topo = this.P(L, .62, 6.8); this.A = { X: AX, Z: AZ, Y: AY }; this.B = { X: topo.x, Z: topo.z };
    const [pa, pb] = PORTAL.par({ L, root: L.root, O: new V3(AX, AY + .04, AZ), n: new V3(0, 1, 0), up: new V3(1, 0, 0), forma: 'ret', w: 1.1, h: 1.22 }, { L, root: L.root, O: new V3(topo.x, 3.04, topo.z), n: new V3(0, -1, 0), up: new V3(1, 0, 0), forma: 'ret', w: 1.0, h: 1.1 });
    this.pa = pa; this.pb = pb; this.modo = null; this.buraco = false; this.desce = 1; this.cd = 0;
  },
  // passagem direta: entrou no alçapão, desce pela escada de mão e chega lá embaixo; na escada do porão, sobe e sai no convés
  passa(dt) { if (!this.pa || G.dead || G.state !== 'noite' || G.port) { this.modo = null; this.buraco = false; return; } const p = G.p, A = this.A, B = this.B, c = GFX.cam.position, up = 2.4 + 12.5 * dt, cl = (X, Z, rx, rz) => { p.pos.x = clamp(p.pos.x, X - rx, X + rx); p.pos.z = clamp(p.pos.z, Z - rz, Z + rz); p.pos.x += (clamp(p.pos.x, X - .08, X + .08) - p.pos.x) * Math.min(1, dt * 8); p.pos.z += (clamp(p.pos.z, Z - .08, Z + .08) - p.pos.z) * Math.min(1, dt * 8); p.vel.set(0, 0, 0); }; // vai para o meio do buraco, para o rosto não passar por dentro da borda
    if ((this.cd -= dt) > 0 && !this.modo) return;
    if (!this.modo) { if (Math.abs(p.pos.x - A.X) < .42 && Math.abs(p.pos.z - A.Z) < .4 && p.Y < A.Y + .3) { this.modo = 'desce'; this.buraco = true; if (BARCA.cart && BARCA.cart.held) { BARCA.cart.held = false; G.pop('O carrinho fica no convés', '#c9b98a'); } SND.creak(p.pos); } else if (this.dentro() && Math.abs(p.pos.x - B.X) < .42 && Math.abs(p.pos.z - B.Z) < .34 && p.Y < .3) { this.modo = 'sobe'; SND.creak(p.pos); } return; }
    if (this.modo === 'desce') { cl(A.X, A.Z, .3, .3); p.vy = -2.4; if (PORTAL.frente(this.pa, c) < 0) { PORTAL.passa(this.pa, p); this.buraco = false; this.modo = 'desce2'; this.t = 3 + RND() * 3; if (!G.run.dicaPorao) { G.run.dicaPorao = 1; G.q.push({ t: 1.6, f: () => G.say('Bem-vindo ao porão. Não liga para as vozes. Elas não pagam aluguel.', 4.4, 'Caronte') }); } } return; }
    if (this.modo === 'desce2') { cl(B.X, B.Z, .3, .3); if (p.Y <= .05) { p.Y = 0; p.vy = 0; this.modo = null; this.cd = .8; SND.step(false); } else p.vy = -2.4; return; }
    if (this.modo === 'sobe') { cl(B.X, B.Z, .3, .3); p.vy = up; if (PORTAL.frente(this.pb, c) < 0) { PORTAL.passa(this.pb, p); this.buraco = true; this.modo = 'sobe2'; } return; }
    if (this.modo === 'sobe2') { cl(A.X, A.Z, .3, .3); if (p.Y >= A.Y - .02) { p.Y = A.Y; p.vy = 0; this.buraco = false; this.modo = 'sai'; } else p.vy = up; return; }
    if (this.modo === 'sai') { p.Y = A.Y; p.vy = 0; p.pos.x -= 2.6 * dt; p.pos.z += (A.Z - p.pos.z) * Math.min(1, dt * 6); if (p.pos.x < A.X - .85) { this.modo = null; this.cd = .8; } }
  },
  dentro() { return G.L && G.L.noPorao && G.L.noPorao(G.p.pos.x, G.p.pos.z); },
  // sussurros, rangidos e gotas: assusta sem machucar
  step(dt) { if (G.state !== 'noite' || G.dead || !this.dentro()) return; this.t = (this.t ?? 4) - dt; if (this.t > 0) return; this.t = 5 + RND() * 9; const p = G.p, a = RND() * TAU, r = 2.5 + RND() * 4, at = { x: p.pos.x + Math.cos(a) * r, z: p.pos.z + Math.sin(a) * r }, q = RND();
    if (q < .5) { SND.whisper(at); if (RND() < .4) G.q.push({ t: .9, f: () => SND.whisper({ x: at.x + 1, z: at.z - 1 }) }); if (RND() < .25) G.pop(RND.pick(['…psiu…', '…tem alguém aí?…', '…desce mais…', '…devolve meu óbolo…', '…ele está atrás de você…']), '#8a8aa8'); }
    else if (q < .75) SND.creak(at); else if (q < .9) { SND.pingo(at); G.q.push({ t: .35, f: () => SND.pingo(at) }); } else { SND.knock(at); G.flick = Math.max(G.flick || 0, .5); } }
};


/* ----- ligações ----- */
{ const bd = Level.prototype.build; Level.prototype.build = function () { bd.call(this); if (this.por) PORAO.monta(this); }; }
{ const st = G.step; G.step = function (dt) { st.call(this, dt); PORAO.passa(dt); PORAO.step(dt); }; }
{ const fl = Level.prototype.floor; Level.prototype.floor = function (X, Z) { const A = PORAO.A; if (PORAO.buraco && A && this === G.L && Math.abs(X - A.X) < .55 && Math.abs(Z - A.Z) < .5) return -4; return fl.call(this, X, Z); }; }
