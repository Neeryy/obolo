'use strict';
/* ===== Fantasma do Baile: monstro dançarino de terror cômico (modelos/baile.json, feito no Meshy) =====
   Regra: ele vem dançando, deslizando para trás. De tempos em tempos para e faz pose.
   Enquanto ele está na pose, quem se mexer perto dele vira par de dança: ele gira até a pessoa e ataca.
   m.ato: 0 dançando, 1 pose, 2 indo buscar o par. */
MODELOS.LISTA.push('baile');
Object.assign(LORE, { baile: { n: 'Fantasma do Baile', foto: [.78, .62], sent: 'Pista', regra: 'Do nada a tela apaga e você vai parar na pista dele. Ele dança, as luzes apagam e ele aparece na sua cara.', dica: 'Ele não mata, mas o susto tira vida. Quando ouvir as vozes, se prepare.', morte: 'Você dançou. Ele conduziu.' } });
Object.assign(CHAVE, { baile: 5 }); Object.assign(ARM.VEL, { baile: 4 }); Object.assign(ABATE.HP, { baile: 24 });
Object.assign(ABATE.JEITO, { baile: ['lado', '#c79aff', 'rosa', '#e0c0ff'] });
{ const D = [{ n: 'Caco de Globo Espelhado', v: [30, 38], kg: .4, frag: 1.1, tr: 'brilha' }, (b, g) => { b.plate([[0, 0], [.1, .02], [.14, .12], [.06, .18], [-.04, .12]], .02, '#c8ccd8', 0, .02, 0); g.k = 2.2; for (let i = 0; i < 6; i++) g.box(.035, .035, .005, i % 2 ? '#e8f0ff' : '#b8c4ff', -.01 + (i % 3) * .045, .05 + Math.floor(i / 3) * .05, .014); }];
  UNICO.baile = D[0]; ITEMS.un_baile = Object.assign({ p: 1, un: 1 }, D[0], { draw: D[1] }); }

/* ---------- o boneco e a dança ---------- */
const BAILE = {
  // reserva, se o modelo não chegar: corpo magro de fraque roxo e a cabeça de globo
  reserva() {
    const root = new THREE.Group(), raiz = new THREE.Group(); root.add(raiz); const B = {};
    const osso = (n, pai, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); (pai ? B[pai] : raiz).add(g); B[n] = g; return g; };
    osso('quadril', null, 0, 1.0, 0); osso('coluna', 'quadril', 0, .2, 0); osso('peito', 'coluna', 0, .3, 0); osso('pescoco', 'peito', 0, .32, 0); osso('cabeca', 'pescoco', 0, .12, 0);
    for (const [s, l] of [[1, '_e'], [-1, '_d']]) { osso('braco' + l, 'peito', s * .22, .24, 0); osso('antebraco' + l, 'braco' + l, 0, -.34, 0); osso('mao' + l, 'antebraco' + l, 0, -.32, 0); osso('coxa' + l, 'quadril', s * .11, 0, 0); osso('canela' + l, 'coxa' + l, 0, -.46, 0); osso('pe' + l, 'canela' + l, 0, -.46, 0); }
    part(B.peito, b => { b.box(.42, .6, .22, '#6a2a8a', 0, -.15, 0); b.box(.16, .5, .02, '#3ac8b0', 0, -.12, .12); b.box(.3, .5, .05, '#5a2078', 0, -.55, -.1); });
    part(B.cabeca, (b, g) => { b.sph(.22, '#b8bcc8', 0, .18, 0); g.k = 2.5; g.sph(.045, '#6aff8a', .08, .22, .19); g.sph(.045, '#6aff8a', -.08, .22, .19); b.box(.22, .04, .02, '#2a1a1a', 0, .1, .2); });
    for (const l of ['_e', '_d']) { part(B['braco' + l], b => b.limb(0, 0, 0, 0, -.34, 0, .05, .04, '#6a2a8a')); part(B['antebraco' + l], b => b.limb(0, 0, 0, 0, -.32, 0, .035, .03, '#8a9a80')); part(B['coxa' + l], b => b.limb(0, 0, 0, 0, -.46, 0, .07, .06, '#2a5a6a')); part(B['canela' + l], b => b.limb(0, 0, 0, 0, -.46, 0, .06, .09, '#2a5a6a')); part(B['pe' + l], b => b.box(.12, .12, .24, '#d8a820', 0, -.02, .05)); }
    return { root, raiz, B };
  },
  // ---------- coreografia: passos clássicos de dança pop numa sequência própria, no ritmo de 120 batidas por minuto ----------
  // cada passo devolve a pose: ângulos por osso [x, y, z] e o corpo inteiro (px, py, pz, ry, rz). Braço: z levanta para o lado (esquerdo +, direito −), x negativo leva para a frente.
  PASSOS() {
    const S = Math.sin, C = Math.cos, ab = Math.abs, bt = t => t * TAU * 1, sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
    const P = () => ({ ossos: {}, px: 0, py: 0, pz: 0, ry: 0, rz: 0 }), o = (p, n, x = 0, y = 0, z = 0) => { p.ossos[n] = [x, y, z]; return p; };
    // pernas do deslize para trás: uma reta escorrega, a outra dobra com o calcanhar no ar; troca a cada batida
    const desliza = (p, u, k = 1) => { const f = (u * 2) % 2, ladoA = f < 1, q = sm(f < 1 ? f : f - 1); for (const [l, A] of [['_e', ladoA], ['_d', !ladoA]]) { const dob = A ? 1 - ab(q - .5) * .4 : .15 * q; o(p, 'coxa' + l, -.62 * dob + (A ? 0 : .35 * q), 0, 0); o(p, 'canela' + l, 1.25 * dob); o(p, 'pe' + l, .85 * dob); } p.py = -.08 * k; return p; };
    return [
      // 0 pose de abertura: braço direito apontando para o alto, esquerdo na cintura, ponta de um pé
      { d: 2, f(u, t) { const p = P(), a = sm(u * 3); o(p, 'braco_d', -.3 * a, 0, -2.5 * a); o(p, 'antebraco_d', -.15 * a); o(p, 'braco_e', 0, 0, .35 * a); o(p, 'antebraco_e', -1.9 * a, 0, .5 * a); o(p, 'mao_e', .5 * a); o(p, 'coxa_d', -.12 * a, 0, -.08 * a); o(p, 'canela_d', .35 * a); o(p, 'pe_d', .9 * a); o(p, 'cabeca', -.2 * a, .3 * a, .25 * a); o(p, 'coluna', -.08 * a, 0, .08 * a); p.py = .03 * a; return p; } },
      // 1 deslize para trás, no lugar, com os braços soltos marcando
      { d: 4, f(u, t) { const p = desliza(P(), t); const b = S(bt(t)); p.pz = .35 - .7 * u; o(p, 'braco_e', b * .35, 0, -.2 + ab(b) * .15); o(p, 'braco_d', -b * .35, 0, .2 - ab(b) * .15); o(p, 'antebraco_e', -.5); o(p, 'antebraco_d', -.5); o(p, 'coluna', .06, 0, 0); o(p, 'cabeca', .1 + ab(S(bt(t * 2))) * .08, 0, 0); o(p, 'quadril', 0, S(bt(t)) * .12, 0); return p; } },
      // 2 giro rápido com braços fechados, duas voltas
      { d: 1.5, f(u, t) { const p = P(), g = sm(u); p.ry = g * TAU * 2; p.pz = .35 * (1 - g) - .35; o(p, 'braco_e', -.4, 0, -.55); o(p, 'braco_d', -.4, 0, .55); o(p, 'antebraco_e', -1.9, 0, 0); o(p, 'antebraco_d', -1.9, 0, 0); o(p, 'coxa_d', -.5, 0, .1); o(p, 'canela_d', 1.2); o(p, 'pe_d', .6); o(p, 'pe_e', .6 * S(u * Math.PI)); p.py = .05 * S(u * Math.PI); o(p, 'fraque', .6); return p; } },
      // 3 ponta dos pés, joelhos juntos, braços abertos
      { d: 1.5, f(u, t) { const p = P(), a = sm(u * 4); p.py = .11 * a; o(p, 'pe_e', 1.0 * a); o(p, 'pe_d', 1.0 * a); o(p, 'coxa_e', 0, 0, -.05 * a); o(p, 'coxa_d', 0, 0, .05 * a); o(p, 'braco_e', 0, 0, .95 * a); o(p, 'braco_d', 0, 0, -.95 * a); o(p, 'antebraco_e', 0, 0, .5 * a); o(p, 'antebraco_d', 0, 0, -.5 * a); o(p, 'cabeca', -.25 * a, 0, 0); o(p, 'peito', -.1 * a); p.pz = -.35 * (1 - u); return p; } },
      // 4 passo lateral deslizado, ida e volta, com estalo de ombro
      { d: 4, f(u, t) { const p = P(), lado = S(u * TAU), b = t * 2 % 1, pop = ab(S(bt(t * 2))); p.px = lado * .45; const k = C(u * TAU) > 0 ? 1 : -1; for (const [l, s] of [['_e', 1], ['_d', -1]]) { const fr = (b < .5) === (s === k); o(p, 'coxa' + l, fr ? -.5 : .08, 0, s * (fr ? .3 : .08)); o(p, 'canela' + l, fr ? 1.1 : .15); o(p, 'pe' + l, fr ? .9 : 0); } o(p, 'peito', 0, lado * .25, pop * .12 * k); o(p, 'braco_e', -.2 - pop * .4, 0, .25 + pop * .5); o(p, 'braco_d', -.2 - pop * .4, 0, -.25 - pop * .5); o(p, 'antebraco_e', -1.2); o(p, 'antebraco_d', -1.2); o(p, 'cabeca', 0, -lado * .4, 0); p.py = -.04 - pop * .04; o(p, 'quadril', 0, lado * .15, -pop * .08 * k); return p; } },
      // 5 chutes: direita, esquerda, direita, esquerda, com o braço oposto apontando
      { d: 4, f(u, t) { const p = P(), i = Math.floor(u * 4), v = u * 4 % 1, l = i % 2 ? '_e' : '_d', op = i % 2 ? '_d' : '_e', s = i % 2 ? 1 : -1, ch = S(clamp(v / .6) * Math.PI); o(p, 'coxa' + l, -1.75 * ch, 0, 0); o(p, 'canela' + l, .2 + 1.3 * (1 - ch) * S(clamp(v / .6) * Math.PI * .5 + .2)); o(p, 'pe' + l, -.5 * ch); o(p, 'canela' + (i % 2 ? '_d' : '_e'), .35 * ch); p.py = -.06 * ch; o(p, 'braco' + op, -1.5 * ch, 0, -s * .25); o(p, 'antebraco' + op, -.1); o(p, 'braco' + l, .3 * ch, 0, s * -.55 * ch); o(p, 'coluna', -.12 * ch, 0, s * .06 * ch); o(p, 'cabeca', -.15 * ch, -s * .3 * ch, 0); o(p, 'fraque', .5 * ch); return p; } },
      // 6 joelhos abrindo e fechando com o quadril marcando o ritmo
      { d: 3, f(u, t) { const p = P(), b = S(bt(t * 2)), ab2 = ab(b); p.py = -.22 * ab2; for (const [l, s] of [['_e', 1], ['_d', -1]]) { o(p, 'coxa' + l, -.6 * ab2, s * .55 * b, s * .3 * ab2); o(p, 'canela' + l, 1.2 * ab2); o(p, 'pe' + l, .4 * ab2); } o(p, 'quadril', -.15 * ab2, S(bt(t)) * .2, 0); o(p, 'braco_e', -.6, 0, .4 + ab2 * .4); o(p, 'braco_d', -.6, 0, -.4 - ab2 * .4); o(p, 'antebraco_e', -1.4 + b * .4); o(p, 'antebraco_d', -1.4 - b * .4); o(p, 'coluna', .15 * ab2, 0, 0); o(p, 'cabeca', -.1 + ab2 * .15, S(bt(t)) * .2, 0); return p; } },
      // 7 inclinada de lado com o braço varrendo por cima, para os dois lados
      { d: 3, f(u, t) { const p = P(), lado = u < .5 ? 1 : -1, v = sm(S((u < .5 ? u : u - .5) * 2 * Math.PI)); p.rz = -lado * .35 * v; o(p, 'coluna', 0, 0, -lado * .25 * v); o(p, 'peito', 0, 0, -lado * .2 * v); o(p, lado > 0 ? 'braco_d' : 'braco_e', 0, 0, -lado * 2.6 * v); o(p, lado > 0 ? 'braco_e' : 'braco_d', -.3 * v, 0, lado * .2); o(p, lado > 0 ? 'antebraco_e' : 'antebraco_d', -1.6 * v); o(p, lado > 0 ? 'coxa_e' : 'coxa_d', 0, 0, lado * .35 * v); o(p, lado > 0 ? 'canela_d' : 'canela_e', .45 * v); p.px = lado * .12 * v; p.py = -.05 * v; o(p, 'cabeca', 0, 0, -lado * .3 * v); return p; } },
      // 8 passo e toque com estalo de dedos, apontando para um lado e para o outro
      { d: 4, f(u, t) { const p = P(), b = t * 2 % 2, lado = b < 1 ? 1 : -1, q = sm((b % 1) * 3), pop = ab(S(bt(t * 2))); p.px = lado * .12 * q; o(p, lado > 0 ? 'coxa_e' : 'coxa_d', -.2 * q, 0, lado * .3 * q); o(p, lado > 0 ? 'pe_e' : 'pe_d', .6 * q); o(p, lado > 0 ? 'canela_d' : 'canela_e', .25); o(p, lado > 0 ? 'braco_e' : 'braco_d', -.2, 0, lado * 1.45 * q); o(p, lado > 0 ? 'antebraco_e' : 'antebraco_d', 0, 0, lado * .2); o(p, lado > 0 ? 'braco_d' : 'braco_e', -.7, 0, -lado * .3); o(p, lado > 0 ? 'antebraco_d' : 'antebraco_e', -1.8 - pop * .3); o(p, 'cabeca', 0, lado * .45 * q, 0); o(p, 'quadril', 0, lado * .1, lado * .08 * pop); p.py = -.04 * pop; return p; } },
      // 9 giro final e pose de novo
      { d: 2, f(u, t) { const p = P(), g = sm(u * 1.6), a = sm((u - .55) * 3); p.ry = g * TAU; p.py = .1 * a; o(p, 'pe_e', 1.0 * a); o(p, 'pe_d', 1.0 * a); o(p, 'braco_d', -.3 * a, 0, -2.6 * a); o(p, 'braco_e', 0, 0, .35 * a); o(p, 'antebraco_e', -1.9 * a, 0, .5 * a); o(p, 'cabeca', -.25 * a, .3 * a, .2 * a); o(p, 'fraque', .6 * (1 - a)); return p; } }
    ];
  },
  mistura(a, b, k) { const r = { ossos: {}, px: lerp(a.px, b.px, k), py: lerp(a.py, b.py, k), pz: lerp(a.pz, b.pz, k), ry: lerp(a.ry % TAU, b.ry % TAU, k), rz: lerp(a.rz, b.rz, k) }; for (const n of new Set([...Object.keys(a.ossos), ...Object.keys(b.ossos)])) { const x = a.ossos[n] || [0, 0, 0], y = b.ossos[n] || [0, 0, 0]; r.ossos[n] = [lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k)]; } return r; },
  cria() {
    const m3 = !!MODELOS.d.baile, v = m3 ? MODELOS.cria('baile', { luz: 1.3 }) : this.reserva(), B = v.B, r = v.raiz; if (v.malha) v.malha.frustumCulled = false;
    const R = {}; for (const k in B) R[k] = B[k].rotation.clone(); const PS = this.PASSOS(), tot = PS.reduce((a, p) => a + p.d, 0), ini = []; { let a = 0; for (const p of PS) { ini.push(a); a += p.d; } }
    let T = 0, gira = 0, ant = null, antK = 0, qual = -1;
    const coreo = (t) => { const tt = t % tot; let i = 0; while (i < PS.length - 1 && tt >= ini[i + 1]) i++; const u = (tt - ini[i]) / PS[i].d; let p = PS[i].f(u, tt - ini[i]); if (u < .12 && i > 0 || (u < .12 && i === 0)) { const j = (i + PS.length - 1) % PS.length, q = PS[j].f(1, PS[j].d); p = BAILE.mistura(q, p, (u / .12) ** 2 * (3 - 2 * (u / .12))); p.ry = PS[i].f(u, tt - ini[i]).ry; } return p; };
    return { root: v.root, h: 2.1, r: .4, anim(dt, m) {
      const t = m.t || 0; T += dt; const M = m.moving && m.ato === 0, k = M ? 1 : m.ato === 1 ? 2 : m.ato === 2 ? 3 : 0;
      let p; if (k === 0) p = coreo(T); else if (k === 1) { p = PS[1].f(.5, T); p.pz = 0; p.ry = Math.PI; } else if (k === 2) p = PS[0].f(1, 2); else { p = PS[2].f(.5, .75); gira += dt * 16; p.ry = gira; }
      if (k !== qual) { ant = ant || p; antK = 1; qual = k; } if (antK > 0) { antK = Math.max(0, antK - dt * 5); p = BAILE.mistura(p, ant, antK * antK); } else ant = p;
      if (antK === 0) ant = p;
      if (k === 0) { const bb = Math.abs(Math.sin(T * Math.PI * 2)), g = .6; for (const l of ['_e', '_d']) { const c = p.ossos['canela' + l] || (p.ossos['canela' + l] = [0, 0, 0]), x = p.ossos['coxa' + l] || (p.ossos['coxa' + l] = [0, 0, 0]); c[0] += .3 * bb * g; x[0] -= .15 * bb * g; } p.py -= .035 * bb * g; const co = p.ossos.coluna || (p.ossos.coluna = [0, 0, 0]); co[0] += .05 * bb * g; }
      for (const n in B) { const a = p.ossos[n] || [0, 0, 0], q = R[n]; B[n].rotation.set(q.x + a[0], q.y + a[1], q.z + a[2]); }
      r.position.set(p.px, p.py, p.pz); r.rotation.set(0, p.ry, p.rz + (m.stun > 0 ? Math.sin(t * 20) * .12 : 0));
    } };
  }
};
MON.baile = () => fluido(BAILE.cria(), 16);

/* ---------- a pista: a tela apaga, vozes, você vai parar na pista dele, as luzes miram nele, ele dança, tudo apaga e ele aparece na sua cara ---------- */
const PISTA = {
  on: false, X: 9000, Z: 9000,
  B: { fog: '#0a0410', dens: .035, hemi: ['#4a2a6a', '#05020a', .35], moon: ['#6a4aa0', .25], sky: ['#000', '#000', '#000'], water: ['#000', '#000'], grade: [1.05, .95, 1.05] },
  CORES: ['#ff3ac8', '#3ae8ff', '#ffd23a', '#8a5aff', '#3aff8a', '#ff6a3a'],
  comeca() {
    if (this.on || G.dead || G.port || G.state !== 'noite' || !G.p) return false; const p = G.p; this.on = true; this.t = 0; this.fase = 0; this.dano = 0;
    this.volta = { x: p.pos.x, z: p.pos.z, Y: p.Y, yaw: p.yaw, pitch: p.pitch, safe: G.safe }; G.congela = 1; G.safe = true; if (G.vm) G.vm.visible = false; document.body.classList.add('na-pista'); if (typeof MINI !== 'undefined' && G.state === 'mini') MINI.close();
    return true;
  },
  monta() {
    const g = this.g = new THREE.Group(); g.position.set(this.X, 0, this.Z); GFX.scene.add(g); const b = new Builder(.02), gl = new Builder(.02); this.lamps = []; this.cones = [];
    // chão de pista: quadrados que acendem, numa roda de 7 metros
    this.chao = []; const N = 9, T = .9; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i - (N - 1) / 2) * T, z = (j - (N - 1) / 2) * T; if (Math.hypot(x, z) > 4.2) continue; const m = new THREE.Mesh(new THREE.BoxGeometry(T * .94, .06, T * .94), new THREE.MeshBasicMaterial({ color: '#111' })); m.position.set(x, -.03, z); g.add(m); this.chao.push(m); }
    b.cyl(4.6, 4.8, .12, '#1a0e1c', 0, -.08, 0, 0, 0, 0, 40); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; b.box(.5, 3.2, .5, '#1a1020', Math.cos(a) * 7.5, 1.6, Math.sin(a) * 7.5); }
    g.add(new THREE.Mesh(b.build(), MAT.lit));
    // holofotes em volta, cada um com um feixe de luz colorida
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3, c = this.CORES[i], pos = new V3(Math.cos(a) * 6.5, 4.2, Math.sin(a) * 6.5); const L = { x: this.X + pos.x, y: 3, z: this.Z + pos.z, c: new THREE.Color(c), k: 0, steady: 1 }; this.lamps.push(L);
      const geo = new THREE.ConeGeometry(.5, 6.6, 24, 1, true); geo.translate(0, -3.5, 0); const cone = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); cone.position.copy(pos); g.add(cone); const cab = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 8), new THREE.MeshBasicMaterial({ color: c })); cab.position.copy(pos); g.add(cab); this.cones.push({ cone, L, a, pos, cab }); }
    this.luzC = { x: this.X, y: 3.5, z: this.Z, c: new THREE.Color('#fff0ff'), k: 0, steady: 1 }; this.lamps.push(this.luzC);
    // ele, no meio, parado no escuro até as luzes acharem
    this.d = BAILE.cria(); g.add(this.d.root); this.d.root.position.set(0, 0, 0); this.d.root.rotation.y = 0; this.d.anim(0, { t: 0, moving: false, ato: 0 });
    this.fl = makeFlames([]); GFX.biome(this.B); GFX.scene.fog.density = this.B.dens;
  },
  desmonta() { if (this.g) { GFX.scene.remove(this.g); this.g = null; } this.musicaPara(); },
  // batida própria no ritmo da dança, feita na hora (bumbo, chimbal, palmas e um baixo)
  musica() { this.mus = []; const bpm = 120, bt = 60 / bpm, D = 13.5, notas = [55, 55, 65.4, 73.4, 55, 55, 82.4, 73.4]; if (!SND.ctx) return; for (let i = 0; i < D / bt; i++) { const t = i * bt; SND.tone(58, .22, 'sine', .55, { to: 34, delay: t }); SND.noise(.045, 9000, 1, .07, { delay: t + bt / 2 }); if (i % 2) SND.noise(.12, 1600, 1.2, .16, { delay: t }); SND.tone(notas[i % 8] * 2, bt * .45, 'sawtooth', .07, { delay: t + bt * .5 }); } },
  musicaPara() { },
  passo(dt) {
    const t = this.t += dt, c = GFX.cam, F = GFX.fx;
    if (this.fase === 0) { F.fade = Math.min(1, t / 1.1); if (t > .25 && !this.v1) { this.v1 = 1; SND.whisper && SND.whisper(null); } if (t > .8 && !this.v2) { this.v2 = 1; SND.whisper && SND.whisper(null); } if (t > 1.3) { this.fase = 1; this.t0 = t; this.monta(); SND.whisper && SND.whisper(null); } return this.camera(dt, 0); }
    const u = t - this.t0, D = this.d, g = this.g;
    // 0 a 1,2 s: abre na pista escura; 1,2 a 3: holofotes varrem a pista; 3 a 3,8: todos miram nele; 3,8 a 17,3: dança; depois apaga
    const dancando = u > 3.8 && u < 17.3, mira = clamp((u - 2.9) / .8), aceso = u > 1 && u < 17.3;
    if (this.fase === 1) { F.fade = u < 1.2 ? Math.max(0, 1 - u / 1.2) : 0; if (u > 3.6 && !this.som) { this.som = 1; this.musica(); } if (u >= 17.3) { this.fase = 2; this.t2 = t; F.fade = 1; SND.respira && SND.respira(null); } }
    for (const K of this.cones) { const va = u * (.9 + K.a * .1) + K.a * 3, livre = new V3(Math.cos(va) * 2.5, -4.2, Math.sin(va * 1.3) * 2.5), alvo = new V3(-K.pos.x, -K.pos.y + 1.2, -K.pos.z), dir = livre.lerp(alvo, mira).normalize(); K.cone.quaternion.setFromUnitVectors(new V3(0, -1, 0), dir); const pulso = dancando ? .5 + .5 * Math.abs(Math.sin(u * Math.PI * 2 + K.a)) : 1; K.cone.material.opacity = aceso ? (.075 - .04 * mira) * pulso : 0; K.cab.visible = aceso; const foco = K.pos.clone().add(dir.clone().multiplyScalar(K.pos.y / Math.max(.2, -dir.y) * .9)); K.L.x = this.X + foco.x; K.L.z = this.Z + foco.z; K.L.y = 1.6; K.L.k = aceso ? 5 * pulso : 0; }
    this.luzC.k = dancando ? 3 + Math.abs(Math.sin(u * Math.PI * 2)) * 2 : u > 3 && u < 17.3 ? 2 : 0;
    this.chao.forEach((m, i) => { const on = aceso && u > 3.6 && ((i * 7 + Math.floor(u * 4)) % 5 === 0); m.material.color.set(on ? this.CORES[(i + Math.floor(u * 2)) % 6] : '#140a18'); });
    if (this.fase >= 1 && this.fase < 3) D.anim(dancando ? dt : 0, { t: u, moving: false, ato: 0 });
    if (this.fase === 2) { const v = t - this.t2; F.fade = 1; if (v > 1.4) { this.fase = 3; this.t3 = t; this.susto(); } }
    if (this.fase === 3) { const v = t - this.t3; F.fade = v < .05 ? 0 : v > .9 ? Math.min(1, (v - .9) / .4) : 0; G.shake && (GFX.cam.rotation.z += (Math.random() - .5) * .08 * Math.max(0, 1 - v)); if (v > 1.5) return this.fim(); }
    this.camera(dt, u);
    GFX.lights({ lamps: this.lamps }, dt, c.position.clone().multiplyScalar(1));
  },
  // a câmera: no escuro fica onde você estava; na pista, na beira olhando para ele e chegando perto devagar
  camera(dt, u) {
    const c = GFX.cam; if (this.fase === 0) return;
    if (this.fase === 3) { c.position.set(this.X, 1.75, this.Z + .62); c.lookAt(this.X, 1.78, this.Z); c.updateMatrixWorld(true); return; }
    const k = clamp(u / 17), z = lerp(6.2, 3.6, k * k), bal = Math.sin(u * .5) * .5;
    c.position.set(this.X + bal, 1.6, this.Z + z); c.lookAt(this.X, 1.25, this.Z); c.updateMatrixWorld(true);
  },
  susto() { const D = this.d; D.root.position.set(0, -.12, 0); D.root.rotation.set(0, 0, 0); for (let i = 0; i < 20; i++) D.anim(.03, { t: i * .03, moving: false, ato: 1 }); for (const K of this.cones) { K.cone.material.opacity = 0; K.cab.visible = false; K.L.k = 0; } this.chao.forEach(m => m.material.color.set('#000')); this.luzC.x = this.X; this.luzC.y = 1.2; this.luzC.z = this.Z + 1.2; this.luzC.c.set('#c8ffd8'); this.luzC.k = 9;
    SND.urro && SND.urro(null, 1, 60); SND.gritoLonge && SND.gritoLonge(null); SND.noise(.6, 900, .6, .5, { to: 200 }); G.shake && G.shake(1); const p = G.p; this.dano = Math.min(35, Math.max(0, p.hp - 1)); p.hp = Math.max(1, p.hp - 35); GFX.fx.hurt = 1; GFX.fx.flash = .45; },
  fim() {
    const V = this.volta, p = G.p; this.desmonta(); this.on = false; this.fase = 0; this.v1 = this.v2 = this.som = 0; GFX.biome(G.L.B || BIOMES[G.L.bio]); p.pos.set(V.x, 0, V.z); p.Y = V.Y; p.yaw = V.yaw; p.pitch = V.pitch; G.safe = V.safe; G.congela = 0; if (G.vm) G.vm.visible = true; document.body.classList.remove('na-pista'); GFX.fx.fade = .8; G.pop('O Fantasma do Baile tirou você para dançar', '#d8a8ff');
  }
};
{ const s0 = G.step; G.step = function (dt) { const r = s0.call(this, dt); if (PISTA.on && this.state === 'noite') PISTA.passo(dt); else if (PISTA.on) { PISTA.desmonta(); PISTA.on = false; G.congela = 0; } return r; }; }
{ const c0 = G.clear; G.clear = function (...a) { if (PISTA.on) { PISTA.desmonta(); PISTA.on = false; G.congela = 0; document.body.classList.remove('na-pista'); } return c0.apply(this, a); }; }

/* ---------- como ele age (no capitão ou em quem joga sozinho): fica escondido e, de tempos em tempos, leva alguém para a pista ---------- */
Object.assign(Mon.prototype, {
  baile(dt, d, rage) {
    const T = this.T, L = G.L; this.v.root.visible = false; this.stop(); this.hunt = false; this.ato = 0;
    this.cc = (this.cc ?? RND.range(35, 60)) - dt;
    if (this.cc < 0 && !T.safe && d < 30 && L.andar(T.pos.x) === L.andar(this.pos.x)) { this.cc = RND.range(70, 110); this.manda(T, 'pista', 0); return; }
    this.roam(2, dt, 10);
  }
});
{ const p0 = Mon.prototype.pinta; Mon.prototype.pinta = function (dt) { p0.call(this, dt); if (this.k === 'baile') this.v.root.visible = false; }; }
{ const p0 = FEITICO.pega; FEITICO.pega = function (k, i, n) { if (k !== 'pista') return p0.call(this, k, i, n); PISTA.comeca(); }; }
