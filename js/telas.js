'use strict';
/* ===== Tela de início, travessia (carregamento) e a prancha (derrota) =====
   O HTML e o visual da tela de início estão no index.html e em css/telas.css; aqui ficam o foco do menu,
   a travessia desenhada em camadas que seguem mexendo mesmo com o jogo travado montando o mapa,
   e a cena em 3D de Caronte jogando o grupo da barca quando a meta das 3 noites não sai. */

/* ---------- tela de início: com jogo salvo, "Continuar a dívida" vira a ação principal ---------- */
{ const t0 = TITLE.start; TITLE.start = function (...a) { const r = t0.apply(this, a); const c = $('#tCont'); if (c && !c.hidden) c.focus({ preventScroll: true }); setTimeout(() => { try { ZARPA.retrato(); } catch (e) { } }, 1500); /* a foto da barca fica pronta antes da primeira travessia */ return r; }; }

/* ---------- a travessia ---------- */
const TRAVESSIA_DICAS = [
  'Caronte não aceita fiado. Nem cartão.',
  'Relíquia quebrada é óbolo perdido: o lugar só tem o valor exato da meta.',
  'Cada monstro obedece a uma regra. Aprenda a dele antes que ele aprenda a sua.',
  'Correr faz barulho. Agachado, quase ninguém te ouve.',
  'A barca não espera. Quando o sino tocar, corra para ela.',
  'Olhe atrás dos quadros, dentro dos armários e no fundo das gavetas.',
  'Relíquia não cabe na mochila: vai nas mãos e depois no carrinho.',
  'Três noites para pagar a meta. Na terceira, Caronte confere a conta.',
  'Com a varinha, segure o clique para levantar relíquias, amigos e o carrinho.',
  'Nem toda porta é porta, e nem toda relíquia é relíquia.'
];
Object.assign(ZARPA, {
  // fotografa a barca do jogo (com as cores do estaleiro) e o Caronte, do lado e sem fundo, só o que fica acima da água
  retrato() {
    let k = ''; try { k = JSON.stringify(NAVIO.atual()); } catch (e) { } if (this.foto && this.foto.k === k) return this.foto;
    const W = 1760, H = 800, s = new THREE.Scene(), g = new THREE.Group(); s.add(g); poeBarca(g, 0, 0); const c = makeCaronte(), CS = 1.85; c.scale.setScalar(CS); c.position.set(POPA.WX + .3, POPA.QH, 2.55); c.rotation.y = .45; g.add(c);
    g.traverse(m => { if (m.userData && m.userData.ld) m.userData.ld = 1e9; });
    s.add(new THREE.HemisphereLight('#8a6aa0', '#1a0a14', 1.5)); const lua = new THREE.DirectionalLight('#ffb08a', 5); lua.position.set(14, 18, -20); s.add(lua); const fr = new THREE.DirectionalLight('#c8a8d8', 1.6); fr.position.set(8, 6, 30); s.add(fr); const al = new THREE.PointLight('#4dffd8', 60, 7); s.add(al); const bo = new THREE.PointLight('#ffb890', 40, 8); s.add(bo);
    const cam = new THREE.PerspectiveCamera(26, W / H, .5, 200); cam.position.set(9, 8.5, 43); cam.lookAt(2.4, 4.2, 0); g.updateMatrixWorld(true); cam.updateMatrixWorld(true);
    const lp = new V3(...CARON.l.slice(0, 3)).multiplyScalar(CS).applyEuler(c.rotation).add(c.position); al.position.copy(c.position).add(new V3(1.2, 2.2, 1.6)); bo.position.copy(c.position).add(new V3(-1.2, 2.6, -1.5));
    const R = GFX.R, rt = new THREE.WebGLRenderTarget(W, H, { samples: 4 }), a = R.getClearAlpha(), cp = R.clippingPlanes; R.setClearColor(0, 0); R.clippingPlanes = [new THREE.Plane(new V3(0, 1, 0), .72)]; R.setRenderTarget(rt); R.clear(); R.render(s, cam);
    const px = new Uint8Array(W * H * 4); R.readRenderTargetPixels(rt, 0, 0, W, H, px); R.setRenderTarget(null); R.clippingPlanes = cp; R.setClearColor(0, a); rt.dispose();
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), im = x.createImageData(W, H); for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const A = ((H - 1 - y) * W + i) * 4, B = (y * W + i) * 4; for (let q = 0; q < 3; q++) im.data[B + q] = 255 * Math.pow(px[A + q] / 255, 1 / 2.2); im.data[B + 3] = px[A + 3]; } x.putImageData(im, 0, 0);
    const P = q => { const v = q.clone().project(cam); return [(v.x * .5 + .5) * 100, (.5 - v.y * .5) * 100]; }, agua = P(new V3(2.6, -.72, 0))[1];
    const luzes = []; for (const [x0, z0, y0] of [[-6.2, 2.7, POPA.QH], [8.4, 2.9, 0], [-6.2, -2.7, POPA.QH], [8.4, -2.9, 0]]) luzes.push([new V3(x0 * BS, 2.9 + y0, z0 * BS), z0 > 0 ? 1 : .6]);
    g.traverse(m => { if (m.geometry && m.parent === g) { } }); s.remove(g);
    return this.foto = { k, url: cv.toDataURL('image/png'), agua, luzes: luzes.map(([q, f]) => [...P(q), f]) };
  },
  poeFoto() { const e = this.el; if (!e) return; let f = null; try { f = this.retrato(); } catch (er) { console.warn('retrato da barca', er); } e.classList.toggle('real', !!f); if (!f) return; const b = e.querySelector('.barcaR'); if (b.dataset.k === f.k) return; b.dataset.k = f.k; b.style.setProperty('--agua', (f.agua / 100).toFixed(4)); b.querySelectorAll('img').forEach(i => i.src = f.url); b.querySelectorAll('.lumeR').forEach(l => l.remove()); for (const [x, y, s] of f.luzes) { const l = document.createElement('i'); l.className = 'lumeR'; l.style.left = x + '%'; l.style.top = y + '%'; l.style.setProperty('--s', s); b.querySelector('.casco').append(l); } },
  monta() {
    const e = this.el = document.createElement('div'); e.id = 'zarpa'; e.setAttribute('role', 'status');
    e.innerHTML = `<i class="estrelas"></i><i class="lua"></i><i class="montes"></i><i class="brilho"></i>
      <i class="nevoa n1"></i>
      <div class="barca"><svg viewBox="0 0 440 200" aria-hidden="true">
        <path d="M252 124V8h6v116zM196 30h118v4H196zM212 96h84v4h-84z"/>
        <path class="vela" d="M200 33q26 24 14 62l10-5 9 7 10-6 9 6 9-5 10 5 9-6 8 5q-8-38 20-63z"/>
        <path class="rasgo" d="M236 52h40v4h-40zM240 64h30v3h-30z"/>
        <path d="M24 88l12-4q8 22 26 34l16 6h270q30-2 52-22l18-30 14-4-10 16q-10 26-34 50-12 10-30 14H86q-26-4-44-22-14-14-18-38z"/>
        <path d="M60 124h322q-12 24-44 30H80q-14-2-20-12z"/>
        <path class="faixa" d="M68 132h296l-4 4H72z"/>
        <circle class="osso" cx="420" cy="72" r="9"/><path d="M415 70h3v3h-3zM421 70h3v3h-3z"/>
        <path d="M62 124V56h4v68z"/><path d="M56 56h16l-3 12H59z"/>
        <path d="M348 124V62h4v62zM342 62h16l-3 11h-10z"/>
        <path d="M86 124l8-58q12-34 28-4l6 62z"/><path d="M92 66q14-24 30-2l-6 6q-10-12-20 0z"/>
        <path d="M108 38l-6 14h14z"/>
        <circle cx="104" cy="58" r="1.8" class="olho"/><circle cx="111" cy="58" r="1.8" class="olho"/>
      </svg><i class="vara"></i><i class="lume"></i><i class="lume l2"></i></div>
      <div class="barcaR"><div class="casco"><img alt=""></div><img class="reflexo" alt=""></div>
      <i class="rastro"></i>
      <i class="onda o1"></i><i class="onda o2"></i><i class="onda o3"></i><i class="onda o4"></i>
      <i class="nevoa n2"></i>
      <i class="alma"></i><i class="alma"></i><i class="alma"></i><i class="alma"></i><i class="alma"></i>
      <i class="vinheta"></i>
      <div class="carrega"><i class="obolo"></i><b>Atravessando o Estige</b><p class="dica"></p></div>`;
    document.body.append(e); this.dk = Math.floor(Math.random() * TRAVESSIA_DICAS.length); this.dt = 0;
  },
  show(ms = 2600) {
    if (!this.el || !this.el.querySelector('.carrega')) { if (this.el) this.el.remove(); this.monta(); }
    const e = this.el; this.poeFoto(); e.hidden = false; e.classList.remove('sai'); this.t0 = performance.now(); this.ate = this.t0 + ms;
    if (!this.on) { this.on = true; this.dica(true); const loop = () => { if (!this.on) return; this.draw(); if (performance.now() > this.ate) return this.hide(); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
    this.draw();
  },
  dica(ja) { const p = this.el.querySelector('.dica'); this.dk = (this.dk + 1) % TRAVESSIA_DICAS.length; this.tD = performance.now(); if (ja) { p.textContent = TRAVESSIA_DICAS[this.dk]; return; } p.classList.add('troca'); setTimeout(() => { p.textContent = TRAVESSIA_DICAS[this.dk]; p.classList.remove('troca'); }, 480); },
  draw() {
    if (!this.el) return; const t = (performance.now() - this.t0) / 1000, b = this.el.querySelector('b');
    const txt = typeof CARGA !== 'undefined' && CARGA.esperando === 'tela' ? CARGA.texto() : 'Atravessando o Estige' + '.'.repeat(1 + (Math.floor(t * 2) % 3));
    if (b.textContent !== txt) b.textContent = txt; if (performance.now() - (this.tD || 0) > 4200) this.dica();
  }
});

/* ---------- o megatubarão (modelos/megalodon.json, feito no Meshy; sem o arquivo, um tubarão simples feito aqui) ---------- */
MODELOS.LISTA.push('megalodon');
const TUBARAO = {
  LEN: 7.5, // comprimento no jogo, em metros
  cria() {
    const root = new THREE.Group(), gira = new THREE.Group(); root.add(gira); let B = {}, lo, hi;
    if (MODELOS.d.megalodon) { const v = MODELOS.cria('megalodon', { luz: 1.25 }); gira.add(v.root); B = v.B; v.malha.frustumCulled = false; lo = new V3(...MODELOS.d.megalodon.H.lo); hi = new V3(...MODELOS.d.megalodon.H.hi); }
    else { // reserva: corpo, barbatanas e uma mandíbula que abre
      const b = new Builder(.05), c1 = '#4a5560', c2 = '#c8c0b0'; b.sph(1, c1, 0, 0, 0, .62, .7, 3.4); b.sph(1, c2, 0, -.28, .3, .5, .42, 2.6); b.push(0, .62, -.2, 0, -.5); b.cone(.55, 1.5, c1, 0, .5, 0); b.pop(); b.push(0, 0, -3.5); b.box(.12, 2.6, .9, c1, 0, .5, -.2, -.35); b.box(.12, 1.6, .7, c1, 0, -.6, -.1, .5); b.pop(); for (const s of [-1, 1]) { b.push(s * .55, -.35, .9, 0, .4, s * .9); b.box(1.6, .1, .7, c1, s * .7, 0, 0); b.pop(); } b.sph(.09, '#e8e0c8', .42, .22, 2.35); b.sph(.09, '#e8e0c8', -.42, .22, 2.35); b.box(1.0, .12, .5, '#6a1a1a', 0, -.18, 2.9);
      gira.add(new THREE.Mesh(b.build(), MAT.lit)); const j = new THREE.Group(); j.position.set(0, -.25, 2.2); const jb = new Builder(.04); jb.sph(1, c2, 0, -.05, .55, .5, .22, .85); for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.2; jb.cone(.05, .2, '#f0e8d0', Math.sin(a) * .42, .16, .55 + Math.cos(a) * .72, 0, 0, 0); } j.add(new THREE.Mesh(jb.build(), MAT.lit)); gira.add(j); B = { mandibula: j }; lo = new V3(-1, -1, -3.8); hi = new V3(1, 1.2, 3.4); }
    const len = hi.z - lo.z, k = this.LEN / len; gira.scale.setScalar(k);
    const boca = new V3(0, lo.y + (hi.y - lo.y) * .42, hi.z - len * .1).multiplyScalar(k), meio = new V3(0, (lo.y + hi.y) / 2, (lo.z + hi.z) / 2).multiplyScalar(k), cauda = Object.keys(B).filter(n => /^cauda\d/.test(n)).sort().map(n => B[n]);
    const T = { root, B, u: 0, vai: 0, t: 0, j0: B.mandibula ? B.mandibula.rotation.x : 0,
      poe(p, d, u, dt) { T.t += dt; root.quaternion.setFromUnitVectors(new V3(0, 0, 1), d); const q = boca.clone().applyQuaternion(root.quaternion); root.position.copy(p).sub(q); root.updateMatrixWorld(true);
        const ab = u < .47 ? smooth(.12, .4, u) : Math.max(0, 1 - (u - .47) * 14); if (B.mandibula) B.mandibula.rotation.x = T.j0 + (MODELOS.d.megalodon ? -.32 + ab * .5 : ab * .62);
        cauda.forEach((o, i) => { o.rotation.y = Math.sin(T.t * 13 - i * .9) * .16 * (1 + i * .35); }); if (B.cabeca) B.cabeca.rotation.x = -ab * .12; },
      boca() { return boca.clone().applyMatrix4(root.matrixWorld); }, meio() { return meio.clone().applyMatrix4(root.matrixWorld); } };
    return T;
  }
};

/* ---------- a prancha: Caronte confere a conta e joga o grupo no rio ---------- */
const FIM3D = {
  B: { fog: '#2c0c1c', dens: .02, hemi: ['#c06a5a', '#1a0a18', .62], moon: ['#ff9470', 1.25], sky: ['#07030a', '#2c0c1e', '#9a3030'], water: ['#16060e', '#b8443a'], grade: [1.1, .93, .95] },
  PX: 1.2, DY: 0, WY: -.8,
  start(extra = []) {
    const B = this.B, root = this.root = new THREE.Group(), boat = this.boat = new THREE.Group(); root.add(boat); poeBarca(boat, 0, 0);
    const ZE = this.ZE = hullW(this.PX) + .15, PX = this.PX, DY = this.DY; this.lamps = []; const fl = [];
    // a prancha para fora do casco, do lado do rio
    const pr = new Builder(.06); pr.box(.62, .07, 3.5, '#5a3a24', PX, DY + .08, ZE + 1.55); for (let i = 0; i < 6; i++) pr.box(.66, .05, .07, '#3e2818', PX, DY + .13, ZE + .1 + i * .62); pr.box(.08, .2, .5, '#3e2818', PX - .34, DY + .04, ZE - .1); pr.box(.08, .2, .5, '#3e2818', PX + .34, DY + .04, ZE - .1);
    boat.add(new THREE.Mesh(pr.build(), MAT.lit));
    // Caronte na borda, de frente para a prancha
    const car = this.car = makeCaronte(); car.scale.setScalar(1.12); car.position.set(PX - .9, DY, ZE - 2.6); car.rotation.y = .35; boat.add(car);
    const lu = this.lume = { x: 0, y: 0, z: 0, c: new THREE.Color('#4dffd8'), k: 14 }; this.lamps.push(lu);
    for (const [x0, z0] of [[-6.2, 2.7], [8.4, 2.9], [8.4, -2.9]]) { const x = x0 * BS, z = z0 * BS; this.lamps.push({ x, y: 2.4 + (x < -5 ? POPA.QH : 0), z, c: new THREE.Color('#4dffd8'), k: 10, barca: 1 }); fl.push({ x, y: 2.24 + (x < -5 ? POPA.QH : 0), z, s: 3.2, c: '#4dffd8', k: 1 }); }
    // quem devia: eu e o grupo, em fila no convés
    const gente = [{ i: NET.on ? NET.i || 0 : 0, r: ROUPA.minha() }]; if (NET.on) for (const a of NET.A.values()) { let r = null; try { r = a.rk ? JSON.parse(a.rk) : null; } catch (e) { } gente.push({ i: a.i, r: ROUPA.de(r) }); } gente.push(...extra);
    this.D = gente.slice(0, 4).map((q, k) => { const v = boneco(q.i, q.r), h = new THREE.Group(); h.add(v.root); v.root.position.y = -.85; /* gira pelo quadril, não pelos pés */ root.add(h); const d = { v, h, k, fase: 'fila', x: PX + (k % 2 ? .35 : -.25), z: ZE - .7 - k * .75, y: DY, vy: 0, t: 0 }; h.position.set(d.x, d.y + .85, d.z); v.anim(.1, { real: 0, pitch: 0 }); return d; });
    // o megatubarão espera embaixo d'água, do lado da prancha
    this.tub = TUBARAO.cria(); this.tub.root.visible = false; root.add(this.tub.root);
    // almas boiando e a névoa
    const sg = new Builder(.02), r = RNG(44); sg.k = 1.8; for (let i = 0; i < 30; i++) { const X = r.range(-30, 30), Z = r.range(-20, 26); if (Math.abs(X) < 16 && Z > -6 && Z < 18) continue; sg.sph(.15, '#5fe0cc', X, this.WY + .25, Z, 1, .7, 1); fl.push({ x: X, y: this.WY + .35, z: Z, s: 2, c: '#3ad0b8', k: 1 }); }
    const s = new Builder(.1); for (let i = 0; i < 22; i++) { const a = -2.6 + i * .22, d = r.range(40, 80), hh = r.range(5, 16); s.sph(hh, r.pick(['#2a1024', '#341428', '#22091c']), Math.cos(a) * d, -hh * .2, Math.sin(a) * d - 12, r.range(.6, 1.2), r.range(.8, 1.7), .8, 1); }
    root.add(new THREE.Mesh(s.build(), MAT.lit), new THREE.Mesh(sg.build(), MAT.glow));
    this.fl = makeFlames(fl); this.fl.material.uniforms.d.value = .012; boat.add(this.fl); this.sky = makeSky(B); root.add(this.sky); root.add(makeWater(B, this.WY)); this.dust = makeDust('#ff9a7a', .04); root.add(this.dust);
    this.gotas = []; GFX.scene.add(root); GFX.biome(B); this.t = 0; this.fim = 0; this.ultimo = 0; this.vaiT = 0; G.state = 'prancha'; GFX.fx.fade = 1;
    const o = $('#over'); o.classList.remove('fim'); let f = o.querySelector('.fala'); if (!f) { f = document.createElement('p'); f.className = 'fala'; o.append(f); const p = document.createElement('button'); p.className = 'pula'; p.textContent = 'Pular'; p.onclick = () => this.pula(); o.append(p); }
    const falta = G.run ? Math.max(0, G.run.quota - G.ganho(G.run)) : 0; f.innerHTML = ''; f.append('Sem óbolo, sem barca.'); const i = document.createElement('i'); i.textContent = falta ? `Faltaram ${falta} óbolos para a meta.` : 'A conta não fechou.'; f.append(i); f.classList.remove('on');
    SND.play && SND.play(null);
  },
  stop() { if (!this.root) return; GFX.scene.remove(this.root); this.root = null; this.D = []; const o = $('#over'); o.classList.remove('fim'); const f = o.querySelector('.fala'); if (f) f.classList.remove('on'); if (G.state === 'prancha') G.state = 'menu'; },
  pula() { if (!this.root || this.fim) return; this.t = Math.max(this.t, 9); for (const d of this.D) if (d.fase !== 'fundo') { d.fase = 'fundo'; d.h.visible = false; } if (this.tub) { this.tub.vai = 0; this.tub.root.visible = false; } this.ultimo = this.ultimo || this.t - 2; this.vaiT = Math.max(this.vaiT, 2.1); },
  splash(x, z, k = 1) {
    const n = Math.round(70 * k), P = new Float32Array(n * 3), V = []; for (let i = 0; i < n; i++) { P.set([x, this.WY, z], i * 3); const a = Math.random() * TAU, s = Math.random(); V.push([Math.cos(a) * (1 + s * 2.2) * Math.sqrt(k), (3 + Math.random() * 4.5) * Math.sqrt(k), Math.sin(a) * (1 + s * 2.2) * Math.sqrt(k)]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffd9b0', size: .11, transparent: true, opacity: .95, depthWrite: false }));
    const an = new THREE.Mesh(new THREE.RingGeometry(.95, 1, 64), new THREE.MeshBasicMaterial({ color: '#e8b8a0', transparent: true, opacity: .32, side: THREE.DoubleSide, depthWrite: false })); an.rotation.x = -Math.PI / 2; an.position.set(x, this.WY + .03, z); an.scale.setScalar(.2); an.userData.k = k;
    const an2 = an.clone(); an2.material = an.material.clone(); this.root.add(m, an, an2); this.gotas.push({ m, V, an, an2, t: 0 }); if (SND.fuen) SND.fuen(); G.shake && G.shake(.25);
  },
  // o tubarão sobe de baixo do casco, pega quem caiu no ar, fecha a boca e mergulha do outro lado
  bote(d, fim) { const T = this.tub, zC = fim + 1.3 * .6, WY = this.WY; Object.assign(T, { alvo: d, u: 0, vai: 1, zC, emergiu: 0, afundou: 0, P0: [zC - .6, WY - 5], P1: [zC - 1.8, WY + 6.8], P2: [zC + 4.2, WY - 5] }); T.root.visible = true; },
  passoTub(dt) {
    const T = this.tub; if (!T || !T.vai) return; const WY = this.WY, PX = this.PX, dur = 1.9; T.u += dt / dur; const u = Math.min(1, T.u), v = 1 - u, [a, b, c] = [T.P0, T.P1, T.P2];
    const z = v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], y = v * v * a[1] + 2 * v * u * b[1] + u * u * c[1], dz = 2 * v * (b[0] - a[0]) + 2 * u * (c[0] - b[0]), dy = 2 * v * (b[1] - a[1]) + 2 * u * (c[1] - b[1]);
    T.poe(new V3(PX, y, z), new V3(0, dy, dz).normalize(), u, dt);
    const d = T.alvo; if (d && d.fase === 'cai' && u >= .47) { d.fase = 'comido'; d.t = 0; this.ultimo = this.t; G.shake && G.shake(.35); if (SND.fuen) SND.fuen(); }
    if (!T.emergiu && y > WY - .3 && dy > 0) { T.emergiu = 1; this.splash(PX, z, 1.5); }
    if (!T.afundou && u > .6 && T.meio().y < WY) { T.afundou = 1; this.splash(PX, T.meio().z, 2); }
    if (u >= 1) { T.vai = 0; T.root.visible = false; if (d && d.fase !== 'fundo') { d.fase = 'fundo'; d.h.visible = false; } }
  },
  step(dt) {
    if (!this.root) return; this.t += dt; const t = this.t, PX = this.PX, ZE = this.ZE, DY = this.DY, WY = this.WY, c = GFX.cam, bo = this.boat;
    bo.position.y = Math.sin(t * .9) * .1; bo.rotation.set(Math.sin(t * .7) * .016, 0, Math.sin(t * .5) * .01);
    // a fala de Caronte aparece com a fila e some quando a última pessoa cai
    const f = $('#over .fala'); if (f) f.classList.toggle('on', t > .8 && !this.ultimo);
    // Caronte anda até a beira da prancha atrás da fila e empurra com o remo
    const car = this.car, alvo = Math.min(1, Math.max(0, (t - 1.2) / 3.4)), ea = alvo * alvo * (3 - 2 * alvo); car.position.x = lerp(PX - .9, PX - .2, ea); car.position.z = lerp(ZE - 2.6, ZE - 1.15, ea); car.rotation.y = lerp(.35, 0, ea);
    let emp = 0; for (const d of this.D) if (d.fase === 'borda') emp = Math.max(emp, Math.sin(Math.min(1, d.t / .7) * Math.PI)); car.rotation.x = damp(car.rotation.x, emp * .22, 8, dt); car.position.y = DY + Math.sin(t * 2.1) * .02;
    const lp = new V3(.42, 1.25, .35).applyEuler(car.rotation).multiplyScalar(1.12).add(car.position).add(bo.position); Object.assign(this.lume, { x: lp.x, y: lp.y, z: lp.z });
    // cada um anda a prancha, balança na ponta e cai no rio
    for (const d of this.D) {
      const h = d.h, v = d.v, sai = 1.1 + d.k * 2.2, fim = ZE + 3.05; d.t += dt;
      if (d.fase === 'fila') { v.anim(dt, { real: 0, pitch: -.1 }); h.position.set(d.x, DY + .85 + bo.position.y, d.z); if (t > sai) { d.fase = 'anda'; d.t = 0; } }
      else if (d.fase === 'anda') { d.z += dt * 1.55; d.x = damp(d.x, PX, 3, dt); const naPr = d.z > ZE - .1; d.y = DY + (naPr ? .14 : 0); h.position.set(d.x, d.y + .85 + bo.position.y, d.z); h.rotation.z = naPr ? Math.sin(d.t * 5) * .05 : 0; v.anim(dt, { real: 1.9, pitch: .25 }); if (d.z >= fim) { d.fase = 'borda'; d.t = 0; } }
      else if (d.fase === 'borda') { h.rotation.z = Math.sin(d.t * 11) * .22 * Math.min(1, d.t * 2); h.rotation.x = Math.sin(d.t * 7) * .12; v.anim(dt, { real: 0, big: 1, grito: 1, pitch: .5 }); if (d.t > .5 && !d.bote) { d.bote = 1; this.bote(d, fim); } if (d.t > .85) { d.fase = 'cai'; d.t = 0; d.vy = 1.4; d.vz = 1.3; } }
      else if (d.fase === 'cai') { d.vy -= 9.8 * dt; d.y += d.vy * dt; d.z += d.vz * dt; h.rotation.x = damp(h.rotation.x, 1.2, 2.6, dt); h.rotation.z = damp(h.rotation.z, .5, 2, dt); h.position.set(PX, d.y + .85 + bo.position.y, d.z); v.anim(dt, { real: 0, big: 1, grito: 1, pitch: 0 }); if (d.y + .85 < WY - .2) { d.fase = 'fundo'; h.visible = false; this.splash(PX, d.z); } }
      else if (d.fase === 'comido') { const B = this.tub, m = B.boca(); h.position.lerp(m, Math.min(1, dt * 18)); h.quaternion.slerp(B.root.quaternion, Math.min(1, dt * 10)); v.anim(dt, { real: 0, big: 1, grito: 1, pitch: 0 }); if (B.u > .8 && h.position.y < WY - .6) { d.fase = 'fundo'; h.visible = false; } }
    }
    this.passoTub(dt);
    for (const s of this.gotas) { s.t += dt; const P = s.m.geometry.attributes.position; for (let i = 0; i < s.V.length; i++) { const q = s.V[i]; q[1] -= 9.8 * dt; P.array[i * 3] += q[0] * dt; P.array[i * 3 + 1] = Math.max(WY - .2, P.array[i * 3 + 1] + q[1] * dt); P.array[i * 3 + 2] += q[2] * dt; } P.needsUpdate = true; s.m.material.opacity = Math.max(0, .95 - s.t * .6); const k = (.4 + Math.sqrt(s.t) * 1.5) * (s.an.userData.k || 1); s.an.scale.setScalar(k); s.an.material.opacity = Math.max(0, .32 - s.t * .14); const k2 = Math.max(.01, Math.sqrt(Math.max(0, s.t - .45)) * 1.1); s.an2.scale.setScalar(k2); s.an2.material.opacity = s.t > .45 ? Math.max(0, .24 - (s.t - .45) * .1) : 0; }
    // a barca vai embora depois da última queda, e o epitáfio entra
    const todos = this.D.every(d => d.fase === 'fundo') && !this.tub.vai;
    if (todos && this.ultimo) { this.vaiT += dt; bo.position.x += dt * Math.min(2.2, this.vaiT * .5); if (!this.fim && this.vaiT > 2.2) { this.fim = 1; $('#over').classList.add('fim'); const b = $('#oGo'); if (b && !b.disabled) b.focus({ preventScroll: true }); } }
    // câmera: do lado, fecha na queda e sobe olhando a barca sumir na névoa
    const cQ = this.D.find(d => d.fase === 'borda' || d.fase === 'cai' || d.fase === 'comido') || (this.tub.vai ? 1 : null), zC = this.tub.zC || ZE + 3.8;
    const sh1 = { o: [PX + 4.2, 2.3, ZE + 6.2], a: [PX - .3, .9, ZE + .6] }, sh2 = { o: [PX + 8.2, WY + 1.9, zC + 1.8], a: [PX, WY + 1.5, zC + .5] }, sh3 = { o: [PX - 3, 4.5, ZE + 15], a: [bo.position.x + 2, 1.5, 0] };
    const S = this.vaiT > .6 ? sh3 : cQ ? sh2 : sh1, V = this.cv || (this.cv = { o: new V3(...sh1.o), a: new V3(...sh1.a) }), kk = S === sh3 ? .7 : 1.6;
    for (const [q, p] of [[V.o, S.o], [V.a, S.a]]) { q.x = damp(q.x, p[0], kk, dt); q.y = damp(q.y, p[1], kk, dt); q.z = damp(q.z, p[2], kk, dt); }
    c.fov = 50; c.position.set(V.o.x + Math.sin(t * .4) * .08, V.o.y + Math.sin(t * .53) * .05, V.o.z); c.lookAt(V.a); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
    for (const l of this.lamps) if (l.barca) { if (l.x0 == null) l.x0 = l.x; l.x = l.x0 + bo.position.x; }
    GFX.lights({ lamps: this.lamps, dust: this.dust, sky: this.sky }, dt, c.position.clone().multiplyScalar(.2)); G.fx(dt); GFX.fx.fade = damp(GFX.fx.fade, 0, 1.8, dt);
  }
};
{ const s0 = G.step; G.step = function (dt) { if (this.state === 'prancha') { TIME.value += dt; return FIM3D.step(dt); } return s0.call(this, dt); }; }
{ const o0 = HUB.over; HUB.over = function (...a) { const r = o0.apply(this, a); try { FIM3D.start(); } catch (e) { console.warn('prancha', e); FIM3D.stop(); $('#over').classList.add('fim'); } return r; }; }
{ const sh = UI.show; UI.show = function (n) { if (n !== 'over' && FIM3D.root) FIM3D.stop(); return sh.call(this, n); }; }
