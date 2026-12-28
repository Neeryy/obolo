'use strict';
/* ===== Portais: a porta da escada (e o alçapão do porão) mostra o outro lugar de verdade, já carregado.
   Cada ponta tem um quadro (origem, direita, cima, normal para o lado de quem olha). Olhando para uma ponta,
   o jogo desenha a cena vista da outra ponta, como se as duas portas estivessem coladas. Passar por ela leva
   para o mesmo ponto do outro lado, sem tela, sem corte e sem tecla. */
const PORTAL = {
  ends: [], rts: [], S: new THREE.Matrix4().makeRotationY(Math.PI), _v: new V3(), _f: new THREE.Frustum(), _pm: new THREE.Matrix4(), _pl: new THREE.Plane(), _sp: new THREE.Sphere(),
  reset() { this.ends = []; },
  // o: { O, n, up, forma: 'arco' | 'ret', w, h, base, root, on }
  par(A, B) { const a = this.end(A), b = this.end(B); a.to = b; b.to = a; return [a, b]; },
  end(o) {
    const n = o.n.clone().normalize(), up = o.up.clone().normalize(), x = new V3().crossVectors(up, n).normalize(), F = new THREE.Matrix4().makeBasis(x, up, n).setPosition(o.O);
    const e = Object.assign({ on: true, base: 0 }, o, { n, up, x, F, Fi: F.clone().invert() }); e.mesh = this.superficie(e); this.ends.push(e); return e;
  },
  superficie(e) {
    let g; if (e.forma === 'arco') { const s = new THREE.Shape(), w = e.w / 2, b = e.base, h = e.h; s.moveTo(-w, b); s.lineTo(w, b); s.lineTo(w, h); s.absarc(0, h, w, 0, Math.PI, false); s.lineTo(-w, b); g = new THREE.ShapeGeometry(s, 16); } else g = new THREE.PlaneGeometry(e.w, e.h);
    const m = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, on: { value: 0 }, r: { value: new THREE.Vector2(1, 1) } }, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform sampler2D t;uniform float on;uniform vec2 r;void main(){vec3 k=vec3(.012,.008,.016);if(on>.5)k=texture2D(t,gl_FragCoord.xy/r).rgb;gl_FragColor=vec4(k,1.);}' });
    const me = new THREE.Mesh(g, m); me.matrixAutoUpdate = false; me.matrix.copy(e.F); me.frustumCulled = false; me.userData.portal = 1; (e.root || G.L.root).add(me); return me;
  },
  // leva o espaço da frente de e para trás da outra ponta (é o que a câmera de lá enxerga através de e)
  M(e) { return e.to.F.clone().multiply(this.S).multiply(e.Fi); },
  frente(e, p) { return this._v.set(p.x, p.y, p.z).sub(e.O).dot(e.n); },
  lado(e, p) { return this._v.set(p.x, p.y, p.z).sub(e.O).dot(e.x); },
  rt(k) { const W = Math.max(2, GFX.W >> 1), H = Math.max(2, GFX.H >> 1); let t = this.rts[k]; if (!t || t.width !== W || t.height !== H) { if (t) t.dispose(); t = this.rts[k] = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter }); } return t; },
  // antes do desenho normal: as duas portas mais perto que estão na frente da câmera ganham a imagem do outro lado
  draw() {
    const L = G.L, cam = GFX.cam; for (const e of this.ends) e.mesh.material.uniforms.on.value = 0; if (!L || !this.ends.length || !(G.state === 'noite' || G.state === 'mini')) return;
    cam.updateMatrixWorld(); const cp = cam.getWorldPosition(new V3()); this._pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this._f.setFromProjectionMatrix(this._pm);
    const C = []; for (const e of this.ends) { if (e.L !== L || !e.on || !e.to || !e.to.on) continue; const d = cp.distanceTo(e.O); if (d > 22) continue; if (this.frente(e, cp) < -.02) continue; this._sp.center.copy(e.O).addScaledVector(e.up, (e.h || 0) * .4); this._sp.radius = Math.max(e.w, e.h || 1) * 1.1; if (!this._f.intersectsSphere(this._sp)) continue; C.push([d, e]); }
    if (!C.length) return; C.sort((a, b) => a[0] - b[0]);
    const R = GFX.R, vc = this.vc || (this.vc = new THREE.PerspectiveCamera()), sup = this.ends.map(e => e.mesh), pool = GFX.pool.map(l => [l.position.clone(), l.color.clone(), l.intensity, l.distance]), spot = GFX.spot.shadow.autoUpdate, vm = G.vm && G.vm.visible;
    vc.layers.set(0); if (!VIS.real) { vc.layers.enable(POL.C1); vc.layers.enable(POL.C2); } vc.matrixAutoUpdate = false; vc.matrixWorldAutoUpdate = false; for (const m of sup) m.visible = false; if (G.vm) G.vm.visible = false; GFX.spot.shadow.autoUpdate = false;
    C.slice(0, 2).forEach(([, e], k) => {
      const M = this.M(e); vc.projectionMatrix.copy(cam.projectionMatrix); vc.projectionMatrixInverse.copy(cam.projectionMatrixInverse); vc.matrixWorld.multiplyMatrices(M, cam.matrixWorld); vc.matrixWorldInverse.copy(vc.matrixWorld).invert(); vc.matrix.copy(vc.matrixWorld);
      const vp = new V3().setFromMatrixPosition(vc.matrixWorld); this.luz(L, vp);
      this._pl.setFromNormalAndCoplanarPoint(e.to.n, e.to.O); this._pl.constant -= .004; R.clippingPlanes = [this._pl];
      const t = this.rt(k); R.setRenderTarget(t); R.render(GFX.scene, vc); R.clippingPlanes = []; e.mesh.material.uniforms.t.value = t.texture; e.mesh.material.uniforms.on.value = 1; e.mesh.material.uniforms.r.value.set(GFX.W, GFX.H);
    });
    R.setRenderTarget(null); for (const m of sup) m.visible = true; if (G.vm) G.vm.visible = vm; GFX.spot.shadow.autoUpdate = spot; GFX.pool.forEach((l, i) => { l.position.copy(pool[i][0]); l.color.copy(pool[i][1]); l.intensity = pool[i][2]; l.distance = pool[i][3]; });
  },
  // as 8 luzes do lado de lá (para o outro andar não aparecer apagado)
  luz(L, p) { const S = L.lamps.map(l => [(l.x - p.x) ** 2 + (l.z - p.z) ** 2, l]).sort((a, b) => a[0] - b[0]).slice(0, 8); GFX.pool.forEach((l, i) => { const s = S[i] && S[i][1]; if (!s) { l.intensity = 0; return; } l.position.set(s.x, s.y, s.z); l.color.copy(s.c); l.intensity = s.k * 1.45 * (s.on === false || GFX.blackout > 0 ? 0 : 1); l.distance = 12 + s.k * .6; }); },
  // passa o jogador pela ponta e: mesmo ponto do outro lado, um passinho para dentro, olhando para o mesmo lado
  passa(e, p) {
    const M = this.M(e), q = new V3(p.pos.x, p.Y, p.pos.z), z = this.frente(e, GFX.cam.position); q.applyMatrix4(M); const n = e.to.n; q.addScaledVector(n, Math.max(0, 2 * z) + .02);
    const R3 = new THREE.Matrix3().setFromMatrix4(M), f = new V3(-Math.sin(p.yaw), 0, -Math.cos(p.yaw)).applyMatrix3(R3), v = new V3(p.vel.x, 0, p.vel.z).applyMatrix3(R3);
    p.pos.set(q.x, 0, q.z); p.Y = q.y; p.yaw = Math.atan2(-f.x, -f.z); p.vel.set(v.x, 0, v.z); MAPA.cur = null;
  },
  limpa() { for (const e of this.ends) if (e.mesh.parent) e.mesh.parent.remove(e.mesh); this.ends = []; }
};
{ const r0 = GFX.render; GFX.render = function () { try { PORTAL.draw(); } catch (err) { console.error(err); } return r0.call(this); }; }
{ const c0 = G.clear; G.clear = function () { PORTAL.limpa(); return c0.call(this); }; }
{ const b0 = Level.prototype.build; Level.prototype.build = function () { const r = b0.apply(this, arguments); if (this.portalEsc) this.portalEsc(); return r; }; }

/* ===== Portas de saída: algumas são de verdade (levam ao cais, perto da barca), outras são falsas e só dão susto.
   As duas ficam fechadas e parecem iguais; só abrindo para saber. Pelo caminho normal o cais continua sempre alcançável. */
const SAIDA = {
  W: 1.3, H: 2.25,
  placa() { if (this.tex) return this.tex; const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#062a1a'; x.fillRect(0, 0, 256, 96); x.strokeStyle = '#7dffb0'; x.lineWidth = 6; x.strokeRect(6, 6, 244, 84); x.fillStyle = '#9dffc4'; x.font = '700 54px "Grenze Gotisch", serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SAÍDA', 128, 52); this.tex = new THREE.CanvasTexture(c); return this.tex; },
  // monta uma porta num ponto de parede s (de wallSpots). real: leva ao cais; cais: é a porta do lado de fora
  porta(L, s, tipo) {
    const [a, c] = DIRS[s.k], n = new V3(-a, 0, -c), W = this.W, H = this.H, X = s.X, Z = s.Z, ry = Math.atan2(n.x, n.z), cor = L.bio === 'ilha' ? '#8a7a60' : L.bio === 'vale' ? '#4a3020' : '#3a3440';
    const vale = L.bio === 'vale', fr = make((b, g) => { b.peca(vale ? 's_batente_v' : 's_batente_p', 0, 0, 0, 0, 0, 0, 1, { tinta: cor, jit: 0 }); b.peca('s_marco'); if (tipo === 'falsa') b.peca('s_falsa'); });
    fr.position.set(X, 0, Z); fr.rotation.y = ry; L.root.add(fr);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(.9, .34), new THREE.MeshBasicMaterial({ map: this.placa(), toneMapped: false })); pl.position.set(0, H + .45, .36); fr.add(pl); L.lamps.push({ x: X + n.x * .6, y: H + .4, z: Z + n.z * .6, c: new THREE.Color('#5dffa0'), k: 2.2 });
    // folha da porta com dobradiça de um lado: abre para dentro da sala
    const leaf = new THREE.Group(), lm = make(b => b.peca('s_folha'));
    leaf.add(lm); leaf.position.set(-W / 2 + .03, 0, .34); fr.add(leaf);
    const col = { x: X + n.x * .34, z: Z + n.z * .34, w: Math.abs(n.z) > .5 ? W / 2 : .06, d: Math.abs(n.z) > .5 ? .06 : W / 2 }; L.addCol(col);
    for (const sx of [-1, 1]) { const px = X + n.z * sx * (W / 2 + .2) + n.x * .25, pz = Z - n.x * sx * (W / 2 + .2) + n.z * .25; L.addCol({ x: px, z: pz, r: .2 }); }
    const o = { type: 'saida', tipo, s, n, X: X + n.x * .4, Z: Z + n.z * .4, x: X + n.x * 1.25, z: Z + n.z * 1.25, on: true, aberta: 0, leaf, col, fr };
    if (tipo !== 'falsa') o.pt = PORTAL.end({ L, root: L.root, O: new V3(X + n.x * .3, 0, Z + n.z * .3), n, up: new V3(0, 1, 0), forma: 'ret', w: W - .04, h: H - .04, on: false });
    if (o.pt) { o.pt.mesh.geometry.translate(0, (H - .04) / 2, 0); }
    L.inter.push(o); L.saidas.push(o); return o;
  },
  monta(L) {
    L.saidas = []; if (L.bio === 'porto') return; const r = RNG((L.seed ^ 0x5A1DA) >>> 0), bloq = ['cais', 'labirinto', 'milharal', 'cofre', 'escadaria'];
    const spot = R => { for (const s of L.wallSpots(R)) { const id = s.x + ',' + s.z, fx = s.x - DIRS[s.k][0], fz = s.z - DIRS[s.k][1]; if (L.used.has(id) || L.c(fx, fz) !== FLOOR || L.rdir[L.i(fx, fz)] >= 0 || L.fy[L.i(s.x, s.z)] !== L.fy[L.i(fx, fz)] || L.fy[L.i(s.x, s.z)]) continue; if (L.stairCell && L.stairCell.has(L.i(s.x, s.z))) continue; L.used.add(id); L.used.add(id + 'w' + s.k); return s; } return null; };
    const cais = L.rooms.find(R => R.tag === 'cais'), fora = []; if (cais) { for (let k = 0; k < 4; k++) { const s = spot(cais); if (!s) break; if (s.k === 2) continue; fora.push(s); } }
    const plano = []; for (let f = 0; f < (L.nf || 1); f++) { const C = r.shuffle(L.rooms.filter(R => (R.up || 0) === f && !bloq.includes(R.tag) && !R.inner)); C.sort((a, b) => (L.dist[L.i(b.cx, b.cz)] || 0) - (L.dist[L.i(a.cx, a.cz)] || 0)); const quer = f ? [1, 1] : [2, 2]; let nr = 0, nf = 0; for (const R of C) { if (nr >= quer[0] && nf >= quer[1]) break; const real = nr < quer[0] && (nf >= quer[1] || r() < .5); const s = spot(R); if (!s) continue; plano.push([s, real]); real ? nr++ : nf++; } }
    for (const [s, real] of plano) { if (real && !fora.length) { this.porta(L, s, 'falsa'); continue; } const o = this.porta(L, s, real ? 'real' : 'falsa'); if (real) { const q = this.porta(L, fora.shift(), 'cais'); o.par = q; q.par = o; o.pt.to = q.pt; q.pt.to = o.pt; } }
  },
  ang(o) { return o.aberta; },
  abre(o, eu = true) {
    if (o.aberta || o.trava) return; if (NET.cli && eu) { NET.ask('sx', G.L.inter.indexOf(o)); o.trava = 1; setTimeout(() => o.trava = 0, 900); return; } if (NET.on && !NET.cli) NET.tell('sx', G.L.inter.indexOf(o), eu ? NET.me : '');
    this.faz(o, eu);
  },
  faz(o, eu) {
    SND.creak({ x: o.X, z: o.Z });
    if (o.tipo === 'falsa') { o.aberta = 1; o.col.off = true; o.alvo = -1.9; if (eu) this.susto(o); G.q.push({ t: 1.4, f: () => { o.alvo = 0; SND.knock({ x: o.X, z: o.Z }); SND.thud({ x: o.X, z: o.Z }, .5); o.col.off = false; o.aberta = 2; o.on = false; } }); return; }
    for (const q of [o, o.par]) { if (!q) continue; q.aberta = 1; q.alvo = -1.75; q.col.off = true; q.on = false; if (q.pt) q.pt.on = true; }
  },
  susto(o) { G.shake(.6); GFX.fx.flash = .5; SND.laugh({ x: o.X, z: o.Z }, 160); SND.knock({ x: o.X, z: o.Z }); G.flick = Math.max(G.flick || 0, 1.2); if (!(window.ZOMB && ZOMB.scare('porta'))) { SND.tone(90, .9, 'sawtooth', .35, { to: 40 }); GFX.fx.hurt = .35; } G.pop('Era uma saída falsa!', '#ff6a5a'); },
  step(dt) {
    const L = G.L; if (!L || !L.saidas || !L.saidas.length) return; for (const o of L.saidas) { const t = o.alvo || 0, a = o.leaf.rotation.y; o.leaf.rotation.y = damp(a, t, t ? 7 : 14, dt); }
    if (G.dead || G.state !== 'noite') return; if ((this.cd = (this.cd || 0) - dt) > 0) return; const p = G.p, c = GFX.cam.position;
    for (const o of L.saidas) { const e = o.pt; if (!e || !e.on || !e.to || !e.to.on) continue; const z = PORTAL.frente(e, c); if (z > .12 || z < -.6) continue; const x = PORTAL.lado(e, p.pos); if (Math.abs(x) > .55) continue; const vin = p.vel.x * e.n.x + p.vel.z * e.n.z; if (vin > -.05) continue; if (BARCA.cart && BARCA.cart.held) { BARCA.cart.held = false; G.pop('O carrinho não passa pela saída', '#c9b98a'); } PORTAL.passa(e, p); this.cd = .4; SND.step(false); break; }
  }
};
{ const b0 = Level.prototype.build; Level.prototype.build = function () { const r = b0.apply(this, arguments); try { SAIDA.monta(this); } catch (err) { console.error(err); this.saidas = this.saidas || []; } return r; }; }
{ const us = G.use; G.use = function () { const T = this.tg; if (T && T.o && T.o.type === 'saida') return SAIDA.abre(T.o); return us.call(this); }; }
{ const st = G.step; G.step = function (dt) { st.call(this, dt); SAIDA.step(dt); }; }
PEDIDOS.sx = (a, i) => { const o = G.L && G.L.inter[i]; if (!o || o.type !== 'saida' || o.aberta) return; NET.tell('sx', i, a.id); SAIDA.faz(o, false); if (o.tipo === 'falsa') NET.tell('sz', a.id); };
AVISOS.sx = (i, quem) => { const o = G.L && G.L.inter[i]; if (!o || o.type !== 'saida' || o.aberta) return; SAIDA.faz(o, quem === NET.me); };
AVISOS.sz = () => {};
