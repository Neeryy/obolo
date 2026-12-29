'use strict';
/* ===== Passagem: a porta da escada, o alçapão e as saídas como uma porta comum =====
   O que se vê pela porta é desenhado no MESMO quadro da cena, na mesma nitidez e com a profundidade de verdade, com a lanterna, os
   lampiões, a sombra e a neblina que a pessoa vai encontrar do outro lado. Quem cruza a porta leva essas luzes junto. Por isso o
   quadro de antes e o de depois da porta são iguais: não há clarão, escuro, pulo nem troca de imagem.
   Como: 1. desenha o lugar onde a pessoa está; 2. marca na tela o vão da porta (stencil); 3. desenha nesse vão o outro lugar, com a
   câmera levada para lá; 4. põe por cima o que é transparente e está na frente da porta, e as mãos. */
Object.assign(PORTAL, {
  LIM: 34, MAX: 2, V: [], fr: 0, tq: 0, C: new Map(),
  U: { pQ: { value: 0 }, pT: { value: new THREE.Vector2(1, 1) }, pO: { value: [new V3(), new V3()] }, pX: { value: [new V3(), new V3()] }, pU: { value: [new V3(), new V3()] }, pN: { value: [new V3(), new V3()] }, pF: { value: [new THREE.Vector4(0, 0, 0, -1), new THREE.Vector4(0, 0, 0, -1)] } },
  corte: { value: new THREE.Vector4(0, 0, 0, 1) }, // o que estiver atrás deste plano não é desenhado (chamas e poeira, que têm desenho próprio)
  // conta usada pelos acabamentos (neblina, sombra de canto, halos): a que distância está o vão da porta k neste ponto da tela
  GL: `uniform float pQ;uniform vec2 pT;uniform vec3 pO[2],pX[2],pU[2],pN[2];uniform vec4 pF[2];
float pVao(int k,vec2 u){vec4 f=pF[k];if(f.w<0.)return 1e9;vec3 v=vec3((u*2.-1.)*pT,-1.);float d=dot(v,pN[k]);if(d>-1e-5)return 1e9;float t=dot(pO[k],pN[k])/d;if(t<=0.)return 1e9;vec3 q=v*t-pO[k];float a=abs(dot(q,pX[k])),b=dot(q,pU[k]);if(a>f.x||b<f.y)return 1e9;if(b>f.z&&(f.w<.5||a*a+(b-f.z)*(b-f.z)>f.x*f.x))return 1e9;return t;}
bool pHalo(vec2 u,float q,float z){for(int k=0;k<2;k++){float t=pVao(k,u);bool v=t<1e8&&q>t*.996-.012;if(pQ<.5){if(v&&z>t)return true;}else if(k==int(pQ-.5))return !v||z<t;}return false;}
bool pFora(vec2 u,float z){if(pQ<.5)return false;float t=pVao(int(pQ-.5),u);if(t>1e8||z<t*.996-.012)return true;return pQ>1.5&&pVao(0,u)<t;}
`,

  // a profundidade do quadro guarda junto a marca do vão. a marca só serve durante o desenho: dizer ao three que ela não existe
  // depois de criada evita que ele a copie no fim de cada quadro, o que no Windows passa pelo processador e trava
  quadroCom(t, W, H) { t.stencilBuffer = true; t.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedInt248Type, undefined, undefined, undefined, undefined, undefined, undefined, THREE.DepthStencilFormat); const R = GFX.R, a = R.getRenderTarget(); R.setRenderTarget(t); R.setRenderTarget(a); t.stencilBuffer = false; return t; },

  // ---------- quais portas aparecem ----------
  // canto a canto: alguma parte do vão pode ser vista daqui?
  avista(L, e, p) {
    if (e.n.y) return true; const d = Math.hypot(p.x - e.O.x, p.z - e.O.z); if (d < 3.5) return true; const w = e.w / 2 - .06; for (const [s, f] of [[0, .75], [-1, .2], [1, .2], [-.5, .5], [.5, .5]]) if (L.los(p.x, p.z, e.O.x + e.x.x * w * s + e.n.x * f, e.O.z + e.x.z * w * s + e.n.z * f)) return true; return false;
  },
  escolhe() {
    const L = G.L, cam = GFX.cam, R = []; if (!L || !this.ends.length || !(G.state === 'noite' || G.state === 'mini')) return R; cam.updateMatrixWorld(); const cp = this._cp || (this._cp = new V3()); cp.setFromMatrixPosition(cam.matrixWorld); this._pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this._f.setFromProjectionMatrix(this._pm);
    for (const e of this.ends) { if (e.L !== L || !e.on || !e.to || !e.to.on || this.frente(e, cp) < 0) continue; const d = cp.distanceTo(e.O); this._sp.center.copy(e.O).addScaledVector(e.up, (e.h || 0) * .4); this._sp.radius = Math.max(e.w, e.h || 1) * 1.1; if (d > this.LIM * 1.5 || !this._f.intersectsSphere(this._sp)) continue; if (this.avista(L, e, cp)) e.vt = this.fr; else if (!(this.fr - e.vt < 8)) continue; const q = this.quadro(e, cp, cam); if (q) R.push({ d, e, q }); }
    // as que ficam de fora aparecem escuras; quando chega a vez de uma delas, ela clareia aos poucos em vez de surgir de repente
    const V = R.sort((a, b) => a.d - b.d).filter(r => r.d < this.LIM).slice(0, this.MAX); for (const r of R) if (!V.includes(r)) r.e.esc = this.fr; for (const { e } of V) { if (this.fr - e.esc < 4 && !(this.fr - e.vd < 3)) e.a = 0; else if (!(this.fr - e.vd < 3)) e.a = 1; e.a = Math.min(1, e.a + this.dt * 2.2); e.vd = this.fr; } return V;
  },
  // vão da porta: largura, base, altura e forma
  medida(e) { if (!e.md) { const g = e.mesh.geometry; g.computeBoundingBox(); const b = g.boundingBox; e.md = e.forma === 'arco' ? [e.w / 2, e.base, e.h, 1, e.h + e.w / 2] : [b.max.x, b.min.y, b.max.y, 0, b.max.y]; } return e.md; },
  // retângulo da tela que cobre o vão, em partes da tela de -1 a 1
  quadro(e, cp, cam) {
    const [w, a, , , b] = this.medida(e), A = this._q4 || (this._q4 = Array.from({ length: 8 }, () => new THREE.Vector4())), rente = this.frente(e, cp) < .5, n = rente ? 8 : 4; let x0 = 9, y0 = 9, x1 = -9, y1 = -9, atras = 0; const soma = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
    for (let i = 0; i < n; i++) { const s = i % 4 === 0 || i % 4 === 3 ? -1 : 1, y = i % 4 < 2 ? a : b, z = i < 4 ? 0 : -.15, v = A[i]; v.set(e.O.x + e.x.x * w * s + e.up.x * y + e.n.x * z, e.O.y + e.x.y * w * s + e.up.y * y + e.n.y * z, e.O.z + e.x.z * w * s + e.up.z * y + e.n.z * z, 1).applyMatrix4(this._pm); if (v.w < .06) atras++; }
    if (atras === n) return null; if (atras && rente) return [-1, -1, 1, 1]; // atrás da câmera: não aparece
    for (let i = 0; i < n; i++) { const v = A[i]; if (v.w >= .06) soma(v.x / v.w, v.y / v.w); else for (const j of [(i + 1) % 4, (i + 3) % 4]) { const u = A[j]; if (u.w < .06) continue; const t = (.06 - v.w) / (u.w - v.w); soma((v.x + (u.x - v.x) * t) / .06, (v.y + (u.y - v.y) * t) / .06); } }
    x0 = Math.max(-1, x0); y0 = Math.max(-1, y0); x1 = Math.min(1, x1); y1 = Math.min(1, y1); return x1 - x0 < .002 || y1 - y0 < .002 ? null : [x0, y0, x1, y1];
  },
  poeU(V) { // as portas deste quadro, vistas da câmera
    const U = this.U, C = GFX.cam, I = C.matrixWorldInverse, t = Math.tan(C.fov * Math.PI / 360); U.pQ.value = 0; U.pT.value.set(t * C.aspect, t);
    for (let k = 0; k < this.MAX; k++) { const F = U.pF.value[k], r = V[k]; if (!r) { F.set(0, 0, 0, -1); continue; } const e = r.e, m = this.medida(e); U.pO.value[k].copy(e.O).applyMatrix4(I); U.pX.value[k].copy(e.x).transformDirection(I); U.pU.value[k].copy(e.up).transformDirection(I); U.pN.value[k].copy(e.n).transformDirection(I); F.set(m[0], m[1], m[2], m[3]); }
  },

  // ---------- a câmera do outro lado ----------
  // roda f com a câmera (e tudo que está preso nela) no lugar em que ela estaria se a pessoa já tivesse cruzado e
  pose(e, f) {
    const C = GFX.cam, P = C.position, r = C.rotation, s = [P.x, P.y, P.z, r.x, r.y, r.z], M = this.M(e); P.applyMatrix4(M); C.quaternion.premultiply(new THREE.Quaternion().setFromRotationMatrix(M)); C.updateMatrixWorld(true);
    try { f(M); } finally { P.set(s[0], s[1], s[2]); r.set(s[3], s[4], s[5]); C.updateMatrixWorld(true); }
  },
  // para os acabamentos: chama f uma vez por porta visível, com a câmera do outro lado
  cada(f) { this.V.forEach((r, k) => { this.U.pQ.value = k + 1; this.pose(r.e, () => f(r, k + 1)); }); this.U.pQ.value = 0; },

  // ---------- as luzes do outro lado ----------
  // cada porta visível guarda quais lampiões estão acesos lá, com o mesmo acender e apagar aos poucos do lado de cá
  conta(e) {
    let c = this.C.get(e); if (!c) { const velho = [...this.C.entries()].filter(([k]) => !this.V.some(r => r.e === k)).sort((a, b) => a[1].fr - b[1].fr)[0]; if (velho && this.C.size > this.MAX) { c = velho[1]; this.C.delete(velho[0]); } else c = this.nova(); this.novo(c); this.C.set(e, c); } return c;
  },
  nova() { const mk = n => Array.from({ length: n }, () => { const l = new THREE.PointLight('#fff', 0, 15, 1.7); l.userData.k = 0; return l; }); return { pool: mk(8), vela: mk(2), vS: [0, 1].map(() => ({ map: null, mx: new THREE.Matrix4(), t: 0 })), lua: { map: null, mx: new THREE.Matrix4(), x: 1e9, z: 0, t: 0 }, spot: { map: null, mx: new THREE.Matrix4(), kb: 1, ok: 0 }, fr: 0 }; },
  novo(c) { c.zero = 1; c.lua.x = 1e9; c.spot.ok = 0; for (const l of [...c.pool, ...c.vela]) { l.userData.src = l.userData.s = null; l.userData.k = 0; } },
  poolJa(P, L, p) { const S = [...L.lamps].sort((a, b) => ((a.x - p.x) ** 2 + (a.z - p.z) ** 2) - ((b.x - p.x) ** 2 + (b.z - p.z) ** 2)).slice(0, 8); P.forEach((l, i) => { l.userData.src = S[i] || null; l.userData.k = S[i] ? 1 : 0; }); },
  velaJa(A, L, p) { const S = L.lamps.filter(s => s.on !== false && s.k > .35).sort((a, b) => ((a.x - p.x) ** 2 + (a.z - p.z) ** 2) - ((b.x - p.x) ** 2 + (b.z - p.z) ** 2)).slice(0, 2); A.forEach((l, i) => { l.userData.s = S[i] || null; l.userData.k = S[i] ? 1 : 0; }); },
  // roda f com o jogo todo "do outro lado" de e: câmera, lanterna, lampiões, lua, céu e poeira
  em(r, f) {
    const e = r.e, c = this.conta(e), L = G.L, g = GFX, q = REAL.tem && VIS.real ? REAL.vela : null, mo = g.moon, sp = g.spot, U = REAL.U, cp = (a, b) => { b.position.copy(a.position); b.color.copy(a.color); b.intensity = a.intensity; b.distance = a.distance; }, S = this._S || (this._S = { l: Array.from({ length: 10 }, () => new THREE.PointLight()) });
    this.pose(e, M => {
      const pv = new V3(G.p.pos.x, G.p.Y, G.p.pos.z).applyMatrix4(M), J = [...U.jO.value, ...U.jX.value, ...U.jN.value].map(v => v.clone()), piso = U.piso.value, mp = mo.position.clone(), mt = mo.target.position.clone(), mn = mo.shadow.needsUpdate, n = g.mq ? g.mq.n : 0, rq = REAL.q, reais = q ? [...g.pool, ...q] : g.pool;
      if (c.zero) { c.zero = 0; this.poolJa(c.pool, L, pv); if (q) this.velaJa(c.vela, L, pv); } const dt = c.fr === this.fr ? 0 : this.dt; c.fr = this.fr;
      const pool = g.pool; g.pool = c.pool; if (q) REAL.vela = c.vela; if (g.mq) g.mq.n = 0; try { g.lights(L, dt, pv); } finally { g.pool = pool; if (q) REAL.vela = q; if (g.mq) g.mq.n = n; REAL.q = rq; }
      reais.forEach((l, i) => { cp(l, S.l[i]); cp(i < 8 ? c.pool[i] : c.vela[i - 8], l); l.updateMatrixWorld(); }); for (const o of [mo, mo.target, L.sky]) if (o) o.updateMatrixWorld(true);
      // sombras: cada lado tem as suas, para nenhuma ser refeita na hora de cruzar
      const sh = mo.shadow, l = c.lua, m0 = [sh.map, sh.matrix]; sh.map = l.map; sh.matrix = l.mx; sh.needsUpdate = !l.map || Math.hypot(mo.target.position.x - l.x, mo.target.position.z - l.z) > 1.6 || this.fr - l.t > 45; if (sh.needsUpdate) { l.x = mo.target.position.x; l.z = mo.target.position.z; l.t = this.fr; }
      const ss = sp.shadow, t = c.spot, s0 = [ss.map, ss.matrix, ss.autoUpdate, ss.bias], cad = r.d < 7 ? 1 : r.d < 14 ? 2 : 4; ss.map = t.map; ss.matrix = t.mx; ss.autoUpdate = false; ss.needsUpdate = sp.intensity > .01 && (!t.map || !t.ok || this.fr % cad === 0); if (ss.needsUpdate) t.ok = 1; ss.updateMatrices = l => { Object.getPrototypeOf(ss).updateMatrices.call(ss, l); t.kb = this.daPorta(ss, e.to); ss.bias = s0[3] * t.kb; }; ss.bias = s0[3] * t.kb;
      const v0 = q ? q.map((v, i) => { const o = [v.shadow.map, v.shadow.matrix], s = c.vS[i], u = c.vela[i]; v.shadow.map = s.map; v.shadow.matrix = s.mx; v.shadow.needsUpdate = v.intensity > 0 && (!s.map || s.src !== u.userData.s || (r.d < 2.6 ? this.fr + i & 1 : this.fr - s.t > 6 + i)); if (v.shadow.needsUpdate) { s.src = u.userData.s; s.t = this.fr; } return o; }) : null;
      try { f(c, M); } finally {
        l.map = sh.map; sh.map = m0[0]; sh.matrix = m0[1]; mo.position.copy(mp); mo.target.position.copy(mt); sh.needsUpdate = mn; t.map = ss.map; ss.map = s0[0]; ss.matrix = s0[1]; ss.autoUpdate = s0[2]; ss.bias = s0[3]; delete ss.updateMatrices; ss.camera.updateProjectionMatrix(); ss.needsUpdate = false;
        if (q) q.forEach((v, i) => { c.vS[i].map = v.shadow.map; v.shadow.map = v0[i][0]; v.shadow.matrix = v0[i][1]; v.shadow.needsUpdate = false; });
        reais.forEach((o, i) => { cp(S.l[i], o); o.updateMatrixWorld(); }); [...U.jO.value, ...U.jX.value, ...U.jN.value].forEach((v, i) => v.copy(J[i])); U.piso.value = piso;
      }
    });
    if (L.dust) L.dust.material.uniforms.e.value.copy(g.cam.position); if (L.sky) { L.sky.position.copy(g.cam.position); L.sky.updateMatrixWorld(true); } mo.updateMatrixWorld(); mo.target.updateMatrixWorld();
  },
  // a sombra da lanterna começa a contar da porta: o que fica atrás do vão da outra ponta (a parede dela) não pode tapar a luz.
  // o plano de perto da câmera da sombra é deitado sobre o vão; devolve quanto isso muda a escala da folga da sombra
  daPorta(ss, t) {
    const C = ss.camera, P = C.projectionMatrix, pl = this._ps || (this._ps = new THREE.Plane()), q = this._qs || (this._qs = new THREE.Vector4()), v = this._vs || (this._vs = new THREE.Matrix4()); C.updateProjectionMatrix(); pl.setFromNormalAndCoplanarPoint(t.n, t.O).applyMatrix4(C.matrixWorldInverse); let k = 1; const n = pl.normal, E = P.elements;
    if (pl.constant < -.04) { q.set((Math.sign(n.x) + E[8]) / E[0], (Math.sign(n.y) + E[9]) / E[5], -1, (1 + E[10]) / E[14]); const s = 2 / (n.x * q.x + n.y * q.y + n.z * q.z + pl.constant * q.w); if (s > 0 && s < 1e3) { E[2] = n.x * s; E[6] = n.y * s; E[10] = n.z * s + 1; E[14] = pl.constant * s; k = clamp(-pl.constant * s / 2 / C.near, .02, 60); } }
    v.multiplyMatrices(P, C.matrixWorldInverse); ss._frustum.setFromProjectionMatrix(v); ss.matrix.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(v); return k;
  },

  // ---------- desenho ----------
  prepara() {
    const mk = (o, v = 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}') => new THREE.ShaderMaterial({ vertexShader: v, fragmentShader: 'void main(){gl_FragColor=vec4(0.,0.,0.,1.);}', stencilWrite: true, ...o }), tela = 'void main(){gl_Position=vec4(position.xy,1.,1.);}', K = THREE.KeepStencilOp, Q = new THREE.PlaneGeometry(2, 2), me = (g, m, o) => { const x = new THREE.Mesh(g, m); x.frustumCulled = false; x.renderOrder = o; x.matrixAutoUpdate = false; return x; };
    const marca = mk({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide, stencilFunc: THREE.EqualStencilFunc, stencilRef: 0, stencilFail: K, stencilZFail: K, stencilZPass: THREE.IncrementStencilOp });
    this.fecha = me(Q, mk({ colorWrite: false, depthWrite: false, depthTest: false, stencilFunc: THREE.EqualStencilFunc, stencilRef: 1, stencilZPass: THREE.IncrementStencilOp }, tela), 0); this.marca = me(Q, marca, 1); this.tampa = me(Q, new THREE.ShaderMaterial({ // com o rosto na porta a câmera corta o vão ao meio: esta marca faz a conta ponto a ponto e não é cortada
      vertexShader: 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: this.GL + 'varying vec2 u;uniform float k;uniform vec2 nf;void main(){float t=pVao(int(k+.5),u);if(t>1e8)discard;gl_FragDepth=clamp(nf.y*(t-nf.x)/(t*(nf.y-nf.x)),0.,1.);gl_FragColor=vec4(0.);}', uniforms: { ...this.U, k: { value: 0 }, nf: { value: new THREE.Vector2(.05, 190) } },
      colorWrite: false, depthWrite: false, depthFunc: THREE.LessEqualDepth, stencilWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilRef: 0, stencilFail: K, stencilZFail: K, stencilZPass: THREE.IncrementStencilOp }), 2); this.limpaP = me(Q, mk({ depthFunc: THREE.AlwaysDepth, stencilFunc: THREE.EqualStencilFunc, stencilRef: 1 }, tela), 3);
    this.veu = me(Q, new THREE.ShaderMaterial({ vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float a;void main(){gl_FragColor=vec4(.012,.008,.016,a);}', uniforms: { a: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide }), 4);
    const cena = () => { const s = new THREE.Scene(); s.matrixWorldAutoUpdate = false; return s; }; this.SM = cena(); this.SF = cena(); this.tem = 1;
  },
  // só o pedaço da tela que o vão ocupa
  recorta(rt, q, C) {
    const W = rt.width, H = rt.height, x0 = Math.max(0, Math.floor((q[0] + 1) / 2 * W) - 2), y0 = Math.max(0, Math.floor((q[1] + 1) / 2 * H) - 2), x1 = Math.min(W, Math.ceil((q[2] + 1) / 2 * W) + 2), y1 = Math.min(H, Math.ceil((q[3] + 1) / 2 * H) + 2), w = x1 - x0, h = y1 - y0; rt.scissorTest = true; rt.scissor.set(x0, y0, w, h);
    return { vira() { rt.viewport.set(x0, y0, w, h); const m = new THREE.Matrix4().set(W / w, 0, 0, (W - 2 * x0 - w) / w, 0, H / h, 0, (H - 2 * y0 - h) / h, 0, 0, 1, 0, 0, 0, 0, 1); C.projectionMatrix.premultiply(m); C.projectionMatrixInverse.copy(C.projectionMatrix).invert(); }, volta() { rt.viewport.set(0, 0, W, H); rt.scissor.set(0, 0, W, H); rt.scissorTest = false; } };
  },
  // no lugar do desenho simples da cena (js/polido.js e js/realista.js chamam)
  cena(rt) {
    const R = GFX.R, S = GFX.scene, C = GFX.cam, now = performance.now(); this.fr++; this.dt = Math.min(.05, (now - (this.tq || now)) / 1000); this.tq = now; if (G.L && G.L.portaisProntos !== 1 && this.ends.length && G.state === 'noite') this.aquece(rt);
    const V = this.V = this.escolhe(); this.poeU(V); if (!V.length) { R.setRenderTarget(rt); R.render(S, C); return; }
    if (!this.tem) this.prepara(); const vm = G.vm, vv = vm && vm.visible, ac = R.autoClear, au = S.matrixWorldAutoUpdate; if (vm) vm.visible = false; for (const r of V) r.e.mesh.visible = false;
    try {
      R.setRenderTarget(rt); R.render(S, C); const T = this.frentes(R.renderLists.get(S, 0).transparent, V); R.autoClear = false; S.matrixWorldAutoUpdate = false; this.D = this.noVao(); if (this.D.length) this.leve(rt, () => this.espelha(this.D));
      V.forEach((r, k) => { this.poeP(r.e); this.vao(rt, r, k, T); }); this.poeP(null);
      if (vv) vm.visible = true; R.setRenderTarget(rt); this.solta(vv ? [vm] : []);
    } finally { R.autoClear = ac; S.matrixWorldAutoUpdate = au; if (vm) vm.visible = vv; for (const r of V) r.e.mesh.visible = true; this.trava(0); this.corte.value.set(0, 0, 0, 1); R.clippingPlanes = this.NADA; rt.viewport.set(0, 0, rt.width, rt.height); rt.scissor.set(0, 0, rt.width, rt.height); rt.scissorTest = false; }
  },
  NADA: [],
  // o que é transparente e pode estar entre a câmera e alguma porta
  frentes(A, V) { const o = new Set(); for (const i of A) { const b = i.object; if (b.userData.portal) continue; if (b.isSprite || (b.isMesh && b.frustumCulled)) { const p = this._v3 || (this._v3 = new V3()); p.setFromMatrixPosition(b.matrixWorld); if (!V.some(r => this.frente(r.e, p) > -.6 && p.distanceTo(r.e.O) < r.d + 2)) continue; } o.add(b); } return [...o]; },
  luzes() { const g = GFX, l = [g.hemi, g.moon, ...g.pool, g.spot, g.near]; if (VIS.real && REAL.vela) l.push(...REAL.vela); return l; },
  // desenha umas poucas coisas por cima do quadro, com as mesmas luzes e sem refazer sombra
  solta(A) { const F = this.SF, R = GFX.R, l = this.luzes(), s = l.map(x => x.shadow && [x.shadow.autoUpdate, x.shadow.needsUpdate]); l.forEach(x => { if (x.shadow) x.shadow.autoUpdate = x.shadow.needsUpdate = false; }); F.fog = GFX.scene.fog; F.children = [...l, ...A]; try { R.render(F, GFX.cam); } finally { F.children = []; l.forEach((x, i) => { if (s[i]) [x.shadow.autoUpdate, x.shadow.needsUpdate] = s[i]; }); } },
  poeP(e) { if (!e) return; this.marca.geometry = e.mesh.geometry; this.marca.matrixWorld.copy(e.F); },
  // desenhos pequenos no meio do caminho não precisam juntar as amostras do quadro: só o último junta
  leve(rt, f) { const R = GFX.R, n = rt.samples, a = R.shadowMap.autoUpdate; R.setRenderTarget(rt); R.shadowMap.autoUpdate = false; rt.samples = 0; try { f(); } finally { rt.samples = n; R.shadowMap.autoUpdate = a; } },
  // com a trava ligada, tudo que o three desenhar só pinta onde o vão foi marcado
  trava(on) { const s = GFX.R.state.buffers.stencil; s.setLocked(false); if (!on) { s.setTest(false); return; } s.setTest(true); s.setFunc(514, 1, 255); s.setOp(7680, 7680, 7680); s.setMask(0); s.setLocked(true); },
  vao(rt, r, k, T) {
    const e = r.e, R = GFX.R, S = GFX.scene, C = GFX.cam, X = this.recorta(rt, r.q, C), rente = this.frente(e, C.position) < .4; if (rente) { const u = this.tampa.material.uniforms; u.k.value = k; u.nf.value.set(C.near, C.far); } R.setRenderTarget(rt); this.SM.children = [...(k ? [this.fecha] : []), this.marca, ...(rente ? [this.tampa] : []), this.limpaP]; this.leve(rt, () => R.render(this.SM, C)); this.SM.children = [];
    const pj = C.projectionMatrix.clone(), pi = C.projectionMatrixInverse.clone(), pl = this._pl;
    this.em(r, (c, M) => {
      const vp = REAL.U.pVP.value, v0 = vp.clone(); vp.multiply(new THREE.Matrix4().copy(M).invert()); pl.setFromNormalAndCoplanarPoint(e.to.n, e.to.O); this.corte.value.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); R.clippingPlanes = [pl]; X.vira(); R.setRenderTarget(rt); this.trava(1);
      try { R.render(S, C); if (this.D && this.D.length) this.leve(rt, () => this.espelha(this.D)); } finally { this.trava(0); C.projectionMatrix.copy(pj); C.projectionMatrixInverse.copy(pi); vp.copy(v0); }
    });
    if (e.a < 1) { rt.viewport.set(0, 0, rt.width, rt.height); this.veu.geometry = e.mesh.geometry; this.veu.matrixWorld.copy(e.F); this.veu.material.uniforms.a.value = 1 - e.a; R.clippingPlanes = this.NADA; R.setRenderTarget(rt); this.SM.children = [this.veu]; this.trava(1); try { this.leve(rt, () => R.render(this.SM, C)); } finally { this.trava(0); this.SM.children = []; } }
    if (T.length) { rt.viewport.set(0, 0, rt.width, rt.height); pl.setFromNormalAndCoplanarPoint(e.n, e.O); this.corte.value.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); R.setRenderTarget(rt); this.trava(1); try { this.leve(rt, () => this.solta(T)); } finally { this.trava(0); } }
    this.corte.value.set(0, 0, 0, 1); R.clippingPlanes = this.NADA; X.volta();
  },
  // na tela de carregar: desenha uma vez cada porta por dentro, para nada ser preparado na hora em que a pessoa chega perto
  aquece(rt) {
    const L = G.L, C = GFX.cam; L.portaisProntos = 1; if (!this.tem) this.prepara(); const P = C.position.clone(), r = C.rotation, ro = [r.x, r.y, r.z], R = GFX.R, S = GFX.scene, ac = R.autoClear, au = S.matrixWorldAutoUpdate, vm = G.vm, vv = vm && vm.visible, pp = [G.p.pos.x, G.p.Y, G.p.pos.z];
    try { if (vm) vm.visible = false; S.updateMatrixWorld(); R.autoClear = false; S.matrixWorldAutoUpdate = false; for (const e of this.ends) { if (e.L !== L || !e.to) continue; C.position.copy(e.O).addScaledVector(e.n, 1.2); if (!e.n.y) { C.position.y += 1.5; r.set(0, Math.atan2(e.n.x, e.n.z), 0); } else r.set(e.n.y > 0 ? -1.4 : 1.4, 0, 0); G.p.pos.set(C.position.x, 0, C.position.z); C.updateMatrixWorld(true); const q = { d: 1, e, q: [-.12, -.12, .12, .12] }; this.V = [q]; this.D = null; e.mesh.visible = false; try { this.poeP(e); this.vao(rt, q, 0, []); } finally { e.mesh.visible = true; } } } catch (x) { console.error(x); } finally { this.V = []; this.C.forEach(c => this.novo(c)); R.autoClear = ac; S.matrixWorldAutoUpdate = au; if (vm) vm.visible = vv; C.position.copy(P); r.set(...ro); C.updateMatrixWorld(true); G.p.pos.set(pp[0], 0, pp[2]); G.p.Y = pp[1]; }
  },

  // ---------- cruzar ----------
  // a câmera acabou de passar do vão?
  cruzou(e, w) { if (!e || !e.on || !e.to || !e.to.on) return false; const c = GFX.cam.position, z = this.frente(e, c); return z < 0 && z > -.8 && Math.abs(this.lado(e, c)) < w; },
  // leva a pessoa para o mesmo ponto do outro lado, sem empurrão, com a câmera e as luzes junto
  passa(e, p) {
    const M = this.M(e), L = G.L, C = GFX.cam, q = new V3(p.pos.x, p.Y, p.pos.z).applyMatrix4(M), R3 = new THREE.Matrix3().setFromMatrix4(M), gira = (x, z) => new V3(x, 0, z).applyMatrix3(R3), f = gira(-Math.sin(p.yaw), -Math.cos(p.yaw)), v = gira(p.vel.x, p.vel.z), y0 = p.yaw;
    p.pos.set(q.x, 0, q.z); p.Y = q.y; p.yaw = y0 + angD(y0, Math.atan2(-f.x, -f.z)); p.vel.set(v.x, 0, v.z); MAPA.cur = null;
    C.position.applyMatrix4(M); C.rotation.y += p.yaw - y0; C.updateMatrixWorld(true); if (G.fwd) C.getWorldDirection(G.fwd); Object.assign(SND.ear, { x: p.pos.x, z: p.pos.z, yaw: p.yaw }); if (typeof SOM !== 'undefined' && SOM.vivos) for (const s of SOM.vivos) if (s.at) { const a = new V3(s.at.x, 0, s.at.z).applyMatrix4(M); s.at = { x: a.x, z: a.z }; }
    REAL.vp.multiply(new THREE.Matrix4().copy(M).invert()); this.trocaLuz(e, p); for (const o of this.ends) if (o !== e.to && o !== e) o.esc = this.fr; // eram vistas escuras lá de trás
    e.to.vd = this.fr; e.to.a = 1;
  },
  // as luzes de lá viram as de cá, e as de cá ficam guardadas para quem olhar para trás
  trocaLuz(e, p) {
    const L = G.L, g = GFX; if (!L || !g.pool) return; const c = this.C.get(e) || this.nova(), tinha = this.C.get(e) && !c.zero && this.fr - c.fr < 4, q = REAL.tem && VIS.real ? REAL.vela : null; this.C.delete(e); const vira = (a, b, ks) => { for (const k of ks) { const t = a[k]; a[k] = b[k]; b[k] = t; } };
    g.pool.forEach((l, i) => vira(l.userData, c.pool[i].userData, ['src', 'k'])); if (q) q.forEach((l, i) => { vira(l.userData, c.vela[i].userData, ['s', 'k']); const s = c.vS[i], h = l.shadow, t = [h.map, h.matrix]; h.map = s.map; h.matrix = s.mx; s.map = t[0]; s.mx = t[1]; s.src = c.vela[i].userData.s; s.t = this.fr; if (!h.map || !tinha) h.needsUpdate = true; });
    if (!tinha) { this.poolJa(g.pool, L, p.pos); if (q) this.velaJa(q, L, p.pos); } const h = g.moon.shadow, t = [h.map, h.matrix]; h.map = c.lua.map; h.matrix = c.lua.mx; c.lua.map = t[0]; c.lua.mx = t[1]; c.lua.x = g.moon.target.position.x; c.lua.z = g.moon.target.position.z; c.lua.t = this.fr; c.zero = 0; c.spot.ok = 0; c.fr = this.fr; const velha = this.C.get(e.to); if (velha) this.C.delete(e.to); this.C.set(e.to, c);
    if (g.mq) g.mq.n = 0; g.lights(L, 0, p.pos);
  },

  // ---------- som ----------
  // de onde parece vir o som de um lugar que fica do outro lado de uma porta aberta
  ouve(at, longe = 15) {
    const L = G.L, E = SND.ear; if (!at || !L || !this.ends.length || G.port || Math.hypot(at.x - E.x, at.z - E.z) < 24) return at; let m = longe, b = null; for (const e of this.ends) { if (e.L !== L || !e.on || !e.to || !e.to.on || e.n.y) continue; const a = Math.hypot(E.x - e.O.x, E.z - e.O.z); if (a > m) continue; const d = a + Math.hypot(at.x - e.to.O.x, at.z - e.to.O.z); if (d < m) { m = d; b = e; } } if (!b) return at;
    const v = new V3(at.x, 0, at.z).applyMatrix4(this.M(b.to)), n = b.n, o = b.to; return { x: v.x, z: v.z, pt: 1, livre: L.los(E.x, E.z, b.O.x + n.x * .6, b.O.z + n.z * .6) && L.los(o.O.x + o.n.x * .6, o.O.z + o.n.z * .6, at.x, at.z) };
  }
});
{ const l0 = PORTAL.limpa; PORTAL.limpa = function () { l0.call(this); this.V = []; const fora = c => { for (const m of [c.lua.map, c.spot.map, ...c.vS.map(s => s.map)]) if (m) m.dispose(); }; this.C.forEach(fora); this.C.clear(); }; }

/* chamas, halos e poeira têm desenho próprio: ganham o corte no plano da porta */
{
  const poe = (m, onde) => { const f = v => v.includes('pCorte') ? v : 'uniform vec4 pCorte;\n' + v.replace(/\}\s*$/, `if(dot(${onde},pCorte.xyz)+pCorte.w<0.)gl_Position=vec4(2.,2.,2.,1.);}`); m.uniforms.pCorte = PORTAL.corte; m.vertexShader = f(m.vertexShader); for (const r of REAL.reg) if (r.m === m) { r.c.v = f(r.c.v); r.r.v = f(r.r.v); } return m; }, inst = '(modelMatrix*vec4(o.xyz,1.)).xyz';
  const f = makeFlames; makeFlames = l => { const o = f(l); poe(o.material, inst); for (const h of o.children) if (h.material && h.material.isShaderMaterial) poe(h.material, inst); return o; }; const d = makeDust; makeDust = (...a) => { const o = d(...a); poe(o.material, 'q'); return o; }; poe(MAT.vulto, '(modelMatrix*vec4(position,1.)).xyz');
}
{ const f = SND.out; SND.out = function (o, dest) { if (o && o.at && !o.rel) { const a = PORTAL.ouve(o.at); if (a !== o.at) o = { ...o, at: a, livre: o.livre || a.livre }; } return f.call(this, o, dest); }; }

/* ===== os amigos na porta: passam andando, sem sumir de um lado e surgir do outro ===== */
{
  const olho = a => PORTAL._am.set(a.x, a.Y + 1.62, a.z); PORTAL._am = new V3();
  // a porta que a pessoa acabou de cruzar: ela estava perto de uma ponta e o aviso novo já é de perto da outra
  PORTAL.cruzando = function (L, de, para) { let b = null, m = 3.2; for (const e of this.ends) { if (e.L !== L || !e.to) continue; const d = olho(de).distanceTo(e.O); if (d > m || this.frente(e, olho(de)) < -.3 || Math.hypot(para.x - e.to.O.x, para.z - e.to.O.z) > 5 || Math.abs(para.Y + 1.62 - e.to.O.y) > 3.4) continue; m = d; b = e; } return b; };
  PORTAL.gira = function (e, y) { const v = new V3(-Math.sin(y), 0, -Math.cos(y)).transformDirection(this.M(e)); return y + angD(y, Math.atan2(-v.x, -v.z)); };
  const s0 = Amigo.prototype.step; Amigo.prototype.step = function (dt) {
    const a = this.a, L = G.L, eu = () => ({ x: this.pos.x, z: this.pos.z, Y: this.Y }); let e = null; if (a && L && !this.novo && !this.morto && Math.hypot(a.x - this.pos.x, a.z - this.pos.z) > 6) e = PORTAL.cruzando(L, eu(), a); if (!e) return s0.call(this, dt);
    // enquanto o corpo não chega na porta, ele continua andando até ela; só então vai para o outro lado, no mesmo ponto e no mesmo passo
    const v = new V3(a.x, a.Y, a.z).applyMatrix4(PORTAL.M(e.to)); this.a = { ...a, x: v.x, Y: v.y, z: v.z, yaw: PORTAL.gira(e.to, a.yaw) }; try { s0.call(this, dt); } finally { this.a = a; }
    if (PORTAL.frente(e, olho(eu())) >= 0) return; const q = new V3(this.pos.x, this.Y, this.pos.z).applyMatrix4(PORTAL.M(e)); this.yaw = PORTAL.gira(e, this.yaw); this.pos.set(q.x, 0, q.z); this.Y = q.y; s0.call(this, 0);
  };
  // quem está bem no vão aparece metade de cada lado: a outra metade é o mesmo corpo desenhado mais uma vez, levado pela porta
  PORTAL.noVao = function () {
    const R = [], L = G.L; if (!L || !NET.on) return R; for (const a of NET.A.values()) { const o = a.v.root; if (!a.a || !o.visible || !o.parent) continue; for (const e of this.ends) { if (e.L !== L || !e.on || !e.to) continue; const p = olho({ x: a.pos.x, Y: a.Y, z: a.pos.z }), f = this.frente(e, p), v = e.n.y; if (v ? f * v < -2 || f * v > 2 || Math.hypot(p.x - e.O.x, p.z - e.O.z) > .9 : Math.abs(f) > .95 || Math.abs(this.lado(e, p)) > e.w / 2 + .3 || Math.abs(p.y - e.O.y) > 3) continue; R.push([o, this.M(e)]); break; } } return R;
  };
  PORTAL.espelha = function (R) { for (const [o, M] of R) { const m = o.matrix.clone(), au = o.matrixAutoUpdate; o.matrixAutoUpdate = false; o.matrix.premultiply(M); o.updateMatrixWorld(true); try { this.solta([o]); } finally { o.matrix.copy(m); o.matrixAutoUpdate = au; o.updateMatrixWorld(true); } } };
  // o nome em cima da cabeça também aparece pela porta aberta
  const t0 = NET.tela; NET.tela = function (dt) {
    t0.call(this, dt); const V = PORTAL.V; if (!V.length || G.state !== 'noite' || FANT.on) return; const c = GFX.cam, W = innerWidth, H = innerHeight, w = this.vp || (this.vp = new V3()), z = this.vz || (this.vz = new V3());
    for (const a of this.A.values()) { const t = a.tag; if (!t || !t.hidden || !a.a || a.f & 64 || a.arm >= 0) continue; for (const { e } of V) { if (!e.to || Math.hypot(a.pos.x - e.to.O.x, a.pos.z - e.to.O.z) > 26) continue; w.set(a.pos.x, a.Y + (a.morto ? .7 : a.frog ? .75 : a.f & 8 ? 1.75 : 2.05), a.pos.z).applyMatrix4(PORTAL.M(e.to)); const f = PORTAL.frente(e, c.position), g = PORTAL.frente(e, w), d = w.distanceTo(c.position); if (f < 0 || g > 0 || d > 30) continue; z.copy(c.position).lerp(w, f / (f - g)).applyMatrix4(e.Fi); const [l, b, , , h] = PORTAL.medida(e); if (Math.abs(z.x) > l || z.y < b || z.y > h + .3 || !G.L.los(e.to.O.x + e.to.n.x * .5, e.to.O.z + e.to.n.z * .5, a.pos.x, a.pos.z)) continue; w.project(c); if (w.z > 1 || Math.abs(w.x) > 1.1 || Math.abs(w.y) > 1.1) continue;
      t.hidden = false; t.style.transform = `translate(-50%,-100%) translate(${Math.round((w.x * .5 + .5) * W)}px,${Math.round((.5 - w.y * .5) * H)}px) scale(${clamp(1.15 - d / 34, .5, 1.05).toFixed(2)})`; const q = t.firstChild, n = t.lastChild; if (n.textContent !== a.n) n.textContent = a.n; const s = a.fala && a.fala.ate > performance.now() ? a.fala.t : ''; if (q.textContent !== s) q.textContent = s; break; } }
  };
}
