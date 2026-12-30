'use strict';
/* ===== Conde Purpurina: ensaio de fotos na luz da lanterna, purpurina rosa e revoada cor-de-rosa =====
   Aqui fica só o que se vê. Quando ele posa, sopra a lanterna ou vira morcego: js/truques.js. */

/* ---------- paetê e maquiagem: grãozinhos que acendem um de cada vez quando a luz ou ele se mexe ---------- */
for (const [O, n] of [[MODELOS, 'material'], [PAVOR, 'cru']]) { const f = O[n]; O[n] = function (D, o = {}) { const m = f.call(this, D, o); if (D.H.nome !== 'vampiro' && D.H.nome !== 'condefera') return m; const h = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = s => { h(s); s.uniforms.tGl = TIME;
  s.vertexShader = 'varying vec3 vGl;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGl = position;');
  s.fragmentShader = `varying vec3 vGl;uniform float tGl;vec3 hGl(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}\n` + s.fragmentShader.replace('#include <opaque_fragment>', `{ float mg = smoothstep(.62, .92, orm.b); if (mg > .01) { vec3 V = normalize(vViewPosition); float b = 0.; for (int i = 0; i < 2; i++) { vec3 p = vGl * (i == 0 ? 230. : 480.), c = floor(p), r = hGl(c + float(i) * 7.), q = fract(p) - .5 - (r - .5) * .45, n2 = normalize(normal + (r - .5) * 1.7 + sin(tGl * (1.2 + r.zxy * 2.6) + r * 40.) * .16); b += pow(max(0., dot(n2, V)), i == 0 ? 130. : 70.) * step(.35, r.y) * smoothstep(.42, .12, length(q)) * clamp(1.7 - length(fwidth(p)) * .8, 0., 1.) * (i == 0 ? 2.4 : 1.1); }
    vec3 L = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse; float lu = min(2.2, dot(L, vec3(1.)) / max(.12, dot(diffuseColor.rgb, vec3(1.)))); outgoingLight += mix(vec3(1., .72, .9), diffuseColor.rgb * 2.2, .35) * b * mg * lu * 3.2; } }
  #include <opaque_fragment>`); }; m.customProgramCacheKey = () => k() + 'G'; return m; }; }

/* ---------- purpurina: estrelinhas que saem dele, piscam e caem ---------- */
const PURPURINA = {
  N: 700, i: 0, C: [[2.6, .5, 1.5], [2.4, .9, 1.7], [2.2, .25, 1.1], [2.6, 1.3, 2.1], [2.7, .7, 1.2]],
  monta() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 15); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); x.fillStyle = '#fff'; for (const r of [0, 1]) { x.save(); x.translate(32, 32); x.rotate(r * Math.PI / 2); x.beginPath(); x.moveTo(0, -31); x.quadraticCurveTo(2.2, -3, 3.4, 0); x.quadraticCurveTo(2.2, 3, 0, 31); x.quadraticCurveTo(-2.2, 3, -3.4, 0); x.quadraticCurveTo(-2.2, -3, 0, -31); x.fill(); x.restore(); }
    const tx = new THREE.CanvasTexture(c); this.P = []; this.K = [.09, .19].map(s => { const n = this.N / 2, o = new THREE.BufferGeometry(), p = new THREE.BufferAttribute(new Float32Array(n * 3).fill(-999), 3), q = new THREE.BufferAttribute(new Float32Array(n * 3), 3); o.setAttribute('position', p); o.setAttribute('color', q); const m = new THREE.Points(o, new THREE.PointsMaterial({ map: tx, size: s, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.frustumCulled = false; m.visible = false; m.renderOrder = 4; GFX.scene.add(m); return { m, p, q }; }); for (let i = 0; i < this.N; i++) this.P.push({ l: 0 });
  },
  // n estrelinhas em volta de (x, y, z): r é a largura, h a altura da nuvem, f a força com que saem
  solta(x, y, z, n, r = .35, h = 1.7, f = .5) { if (!this.P) this.monta(); for (let k = 0; k < n; k++) { const q = this.P[this.i = (this.i + 1) % this.N], a = RND() * TAU, d = r * (.5 + RND() * .6); q.x = x + Math.cos(a) * d; q.z = z + Math.sin(a) * d; q.y = y + RND() * h; q.vx = Math.cos(a) * f * RND.range(.4, 1.6); q.vz = Math.sin(a) * f * RND.range(.4, 1.6); q.vy = f * RND.range(-.1, 1.5); q.l = q.L = RND.range(.9, 2); q.c = RND.pick(this.C); q.w = RND.range(9, 22); q.f = RND() * 9; } this.on = true; },
  step(dt) { if (!this.on) return; let viva = 0; for (let i = 0; i < this.N; i++) { const q = this.P[i], K = this.K[i & 1], j = i >> 1; if (q.l <= 0) { if (!q.fora) { K.p.setXYZ(j, 0, -999, 0); q.fora = 1; } continue; } q.fora = 0; q.l -= dt; viva++; q.vy -= .75 * dt; q.vx *= 1 - dt * 1.3; q.vz *= 1 - dt * 1.3; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const k = Math.max(0, q.l / q.L), b = Math.min(1, k * 2.4) * (.25 + .75 * Math.pow(.5 + .5 * Math.sin(q.l * q.w + q.f), 2)); K.p.setXYZ(j, q.x, q.y, q.z); K.q.setXYZ(j, q.c[0] * b, q.c[1] * b, q.c[2] * b); } for (const K of this.K) { K.m.visible = viva > 0; K.p.needsUpdate = K.q.needsUpdate = true; } this.on = viva > 0; }
};
{ const f = G.fx; G.fx = function (dt) { f.call(this, dt); PURPURINA.step(dt); }; }

/* ---------- as poses ----------
   Direções no corpo dele: x para a esquerda dele, y para cima, z para a frente.
   b: braço, antebraço e mão (e: esquerdo, d: direito); p: coxa e canela; q c t n k: giros de quadril, coluna, peito, pescoço e cabeça
   v: para onde o corpo vira; capa: quanto ela abre; w: a capa vai junto com os braços */
const CONDE = {
  T: 5, T2: 3.3, PASSO: .82, // segundos de ensaio até ele ir embora (T2 com a lanterna melhorada) e segundos por pose
  POSES: [
    // mão na cintura, mão atrás da cabeça
    { q: [0, .25, .2], c: [-.06, 0, -.16], t: [-.1, 0, -.2], n: [0, 0, .1], k: [-.22, -.35, .24], be: [[.86, -.5, -.12], [-.72, -.6, .34], [-.8, -.5, -.1]], bd: [[-.62, .78, .02], [.62, .62, -.5], [.8, -.3, -.3]], pe: [[.12, -1, .28], [.02, -1, -.32]], pd: [[-.12, -1, -.02], [-.06, -1, 0]], capa: .35 },
    // rosto emoldurado pelas mãos
    { q: [0, -.3, -.14], c: [0, 0, .12], t: [-.05, .12, .08], n: [0, .1, -.05], k: [-.12, .2, -.2], be: [[.7, -.1, .7], [-.42, .9, .02], [-.85, .5, .1]], bd: [[-.72, -.42, .55], [.8, .5, .3], [.95, .25, .1]], pe: [[.16, -1, 0], [.1, -1, 0]], pd: [[-.08, -1, .34], [.12, -1, -.4]], capa: .15 },
    // dedo para o céu
    { q: [0, .35, .26], c: [0, 0, -.2], t: [-.08, .1, -.2], n: [0, 0, .06], k: [-.3, -.55, .12], be: [[.84, -.52, -.16], [-.7, -.6, .36], [-.8, -.5, -.1]], bd: [[-.62, .8, .16], [-.55, .85, .14], [-.5, .9, .1]], pe: [[.02, -1, .06], [0, -1, 0]], pd: [[-.55, -1, .12], [-.42, -1, -.04]], capa: .3 },
    // joga beijo, com o pé levantado atrás
    { q: [.16, 0, -.12], c: [.14, 0, .06], t: [.1, .18, .1], n: [-.1, 0, 0], k: [-.22, .08, -.28], be: [[.72, -.35, -.6], [.7, .2, -.7], [.7, .6, -.3]], bd: [[-.42, -.2, .85], [.18, .72, .66], [.1, .5, .85]], pe: [[.02, -1, .04], [0, -1, 0]], pd: [[-.04, -1, .12], [-.1, .16, -1]], capa: .4 },
    // abre a capa inteira
    { q: [-.06, 0, 0], c: [-.14, 0, 0], t: [-.2, 0, 0], n: [-.05, 0, 0], k: [-.42, .3, .1], be: [[.93, .3, .12], [.86, .5, .1], [.8, .6, .1]], bd: [[-.93, .3, .12], [-.86, .5, .1], [-.8, .6, .1]], pe: [[.26, -1, .22], [.12, -1, -.1]], pd: [[-.2, -1, -.08], [-.1, -1, -.02]], capa: 1.05, w: 1 },
    // de costas, olhando por cima do ombro
    { v: 1.5, q: [0, .1, .22], c: [.03, -.35, -.16], t: [0, -.4, -.12], n: [0, -.55, .05], k: [-.12, -.72, .12], be: [[.86, -.46, .2], [-.7, -.62, -.3], [-.8, -.4, .1]], bd: [[-.72, -.6, .1], [-.4, .8, .5], [.1, .9, .4]], pe: [[.1, -1, .2], [.02, -1, -.3]], pd: [[-.06, -1, 0], [-.04, -1, 0]], capa: .12 },
    // desmaio de novela: costas da mão na testa
    { q: [-.12, -.35, .1], c: [-.2, 0, -.1], t: [-.22, 0, -.12], n: [-.12, 0, .08], k: [-.4, -.15, .32], be: [[.7, -.1, -.72], [.82, .25, -.5], [.8, .5, -.2]], bd: [[-.72, .62, .4], [.86, .5, .22], [.7, -.5, .3]], pe: [[.1, -1, .36], [.02, -1, -.42]], pd: [[-.12, -1, -.18], [-.04, -1, -.1]], capa: .5 },
    // agachado de lado, perna esticada
    { q: [.1, .2, .12], c: [.05, 0, -.18], t: [-.08, .1, -.16], n: [0, 0, 0], k: [-.3, -.2, .2], be: [[.6, -.62, .5], [-.3, -.75, .55], [-.1, -1, .3]], bd: [[-.5, .86, .1], [.42, .9, .06], [.9, .3, 0]], pe: [[.42, -.35, .84], [.08, -1, -.5]], pd: [[-.96, -.42, .12], [-.95, -.44, .08]], capa: .55 }
  ],
  // calcula uma vez só os giros de cada osso em cada pose
  calcula(v) {
    const B = v.B, r = v.raiz, O = Object.keys(B), q0 = {}, y0 = r.position.y, ry = r.rotation.y, pe = new V3(), chao = () => { r.updateMatrixWorld(true); let m = 9; for (const l of ['pe_e', 'pe_d']) { B[l].getWorldPosition(pe); r.parent.worldToLocal(pe); m = Math.min(m, pe.y); } return m; }; for (const o of O) q0[o] = B[o].quaternion.clone(); const zera = () => { for (const o of O) B[o].rotation.set(0, 0, 0); r.position.y = 0; r.rotation.y = 0; }; zera(); const base = chao();
    const L = this.POSES.map(p => { zera(); for (const [o, e] of [['quadril', p.q], ['coluna', p.c], ['peito', p.t], ['pescoco', p.n], ['cabeca', p.k]]) giro(B[o], ...e); for (const [l, b, c] of [['_e', p.be, p.pe], ['_d', p.bd, p.pd]]) { aponta(r, B['braco' + l], B['antebraco' + l], 1, ...b[0]); aponta(r, B['antebraco' + l], B['mao' + l], 1, ...b[1]); aponta(r, B['mao' + l], B['dedos' + l], 1, ...b[2]); aponta(r, B['coxa' + l], B['canela' + l], 1, ...c[0]); aponta(r, B['canela' + l], B['pe' + l], 1, ...c[1]); const k = l === '_e' ? 1 : -1; giro(B['capaL1' + l], p.w ? .1 : .14, 0, k * p.capa); giro(B['capaL2' + l], .06, 0, k * p.capa * .3); giro(B['capaL3' + l], .06); if (c[1][1] > -.5 && Math.abs(c[1][0]) < .5) giro(B['pe' + l], .5); }
      giro(B.capa1, .12 - Math.min(0, p.c[0] + p.t[0]) * .8); giro(B.capa2, .06); giro(B.capa3, .06); const y = base - chao(), Q = {}; for (const o of O) Q[o] = B[o].quaternion.clone(); return { Q, y, v: p.v || 0 }; });
    for (const o of O) B[o].quaternion.copy(q0[o]); r.position.y = y0; r.rotation.y = ry; return L;
  }
};
{ const f = MON.vampiro; MON.vampiro = () => {
  const v = f(); if (!v.root.children.length) return v; let raiz = null; const B = {}; v.root.traverse(o => { if (o.isBone && o.name === 'quadril') raiz = o.parent; if (o.isBone) B[o.name] = o; }); if (!raiz || !B.capaL1_e) return v; while (raiz.parent && raiz.parent !== v.root) raiz = raiz.parent;
  const an = v.anim, K = { B, raiz }, q = new THREE.Quaternion(); let L = null, P = 0, tp = 0, n = -1, ord = [], y = 0, vy = 0, S = null, fora = 9;
  v.anim = (dt, m) => {
    const lit = !!m.lit && !(m.stun > 0); an(dt, lit ? { ...m, lit: false, hunt: false, moving: false } : m); P = damp(P, lit ? 1 : 0, lit ? 16 : 7, dt); fora = lit ? 0 : fora + dt; if (!lit && fora > 1.2) { tp = 0; n = -1; } m.fez = 0; if (P < .01) return;
    if (!L) { L = CONDE.calcula(K); S = {}; for (const o in B) S[o] = B[o].quaternion.clone(); } if (lit) { tp += dt; const i = m.posa ?? Math.floor(tp / CONDE.PASSO); if (i !== n) { n = i; if (!ord.length) ord = RND.shuffle(L.map((_, i) => i)); K.i = m.posa ?? ord.pop(); m.fez = 1; K.t = 0; } } K.t += dt;
    const p = L[K.i], k = 1 - Math.exp(-15 * dt), b = 1 + Math.exp(-K.t * 9) * Math.sin(K.t * 26) * .05; for (const o in B) { S[o].slerp(p.Q[o], k); B[o].quaternion.slerp(S[o], Math.min(1, P * b)); } y = damp(y, p.y, 15, dt); vy += angD(vy, p.v) * k; raiz.position.y = lerp(raiz.position.y, y + Math.sin(m.t * 2.6) * .006, P); raiz.rotation.y = (vy + Math.sin(m.t * 1.7) * .05) * P;
  }; return v;
}; }

/* ---------- em volta dele: brilho rosa, purpurina e o clique da foto a cada pose ---------- */
{ const p0 = Mon.prototype.pinta; Mon.prototype.pinta = function (dt) {
  p0.call(this, dt); if (this.k !== 'vampiro' || !G.L) return; const lit = this.lit && !this.sum && !(this.stun > 0), l = this.brilho || (this.brilho = { x: 0, y: 0, z: 0, c: new THREE.Color('#ff5fb8'), k: 0, steady: 1 }), i = G.L.lamps.indexOf(l); this.flash = Math.max(0, (this.flash || 0) - dt * 5);
  if (lit) { const x = this.pos.x, z = this.pos.z; this.pu = (this.pu || 0) + dt * 95; const n = this.pu | 0; this.pu -= n; if (n) PURPURINA.solta(x, this.y0 + .15, z, n, .5); if (this.v && this.fez) { this.flash = CALM ? 0 : 1; PURPURINA.solta(x, this.y0 + .6, z, 60, .3, 1.2, 1.7); this.sozinho(() => SND.foto(this.pos)); } }
  l.k = damp(l.k, lit ? .8 : 0, 9, dt); if (l.k > .02 || this.flash > 0) { if (i < 0) G.L.lamps.push(l); const c = GFX.cam.position, d = Math.hypot(c.x - this.pos.x, c.z - this.pos.z) || 1; l.x = this.pos.x + (c.x - this.pos.x) / d * 1.25; l.z = this.pos.z + (c.z - this.pos.z) / d * 1.25; l.y = this.y0 + .9; } else if (i >= 0) G.L.lamps.splice(i, 1); const k = l.k; l.k = k; l.c.set('#ff5fb8'); if (this.flash > .01) l.c.lerp(CONDE.br || (CONDE.br = new THREE.Color('#ffffff')), this.flash * .8);
}; }
SND.foto = function (at) { this.noise(.035, 3800, 2.4, .42, { at, reach: 9 }); this.noise(.05, 2300, 2, .34, { at, reach: 9, delay: .075 }); this.tone(5200, .22, 'sine', .03, { at, reach: 9, to: 7800 }); };

/* ---------- a revoada: morcegos cor-de-rosa saem rodando do corpo dele e voam por cima de você ---------- */
FUMO.T.rosa = ['#ff4fa6', '#ffa0d6', .3, 1];
// o mesmo morcego de antes, agora com dobra de asa e corpo mais escuro
{ const p0 = MORCEGO.pinta; MORCEGO.pinta = function () { p0.call(this); const c = this.tx.image, x = c.getContext('2d'); x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(0, 0, 0, 32); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(70,0,50,.55)'); x.fillStyle = g; x.fillRect(0, 0, 64, 32); x.strokeStyle = 'rgba(90,0,60,.6)'; x.lineWidth = 1; for (const s of [-1, 1]) for (const [a, b] of [[30, 7], [23, 18], [13, 20]]) { x.beginPath(); x.moveTo(32 + s * 5, 12); x.quadraticCurveTo(32 + s * a * .6, 5, 32 + s * a, b); x.stroke(); } x.fillStyle = 'rgba(60,0,40,.75)'; x.beginPath(); x.ellipse(32, 18, 3.6, 9, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; for (const s of [-1, 1]) { x.beginPath(); x.arc(32 + s * 1.6, 12.5, .9, 0, 7); x.fill(); } this.tx.needsUpdate = true; }; }
MORCEGO.CORES = ['#ff4fae', '#ff7cc6', '#ff2f92', '#ffa6dc', '#e93fa0'];
MORCEGO.solta = function (x, y, z, tx, tz, n = 16) {
  if (!this.tx) this.pinta(); n = Math.round(n * 2.6); const d = Math.hypot(tx - x, tz - z) || 1, ux = (tx - x) / d, uz = (tz - z) / d; PURPURINA.solta(x, y - 1.1, z, 90, .4, 1.9, 1.9);
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tx, color: this.CORES[i % this.CORES.length], transparent: true, depthWrite: false, opacity: 0 })), a = RND() * TAU; s.visible = false; GFX.scene.add(s); const v = RND.range(4.5, 8.5); this.A.push({ s, a, r: RND.range(.12, .3), h: y + RND.range(-1.15, .75), cx: x, cz: z, esp: i / n * .5, gira: RND.range(.28, .62), w: RND.range(6, 11), sobe: RND.range(.2, 1.1), vx: ux * v + RND.range(-1.9, 1.9), vy: RND.range(-.15, 1.2), vz: uz * v + RND.range(-1.9, 1.9), l: RND.range(1.7, 2.9), f: RND() * 9, k: RND.range(.26, .56) }); }
};
MORCEGO.step = function (dt) {
  for (let j = this.A.length; j--;) { const q = this.A[j], p = q.s.position; if (q.esp > 0) { q.esp -= dt; continue; } q.f += dt * 26; if (!q.s.visible) { q.s.visible = true; p.set(q.cx + Math.cos(q.a) * q.r, q.h, q.cz + Math.sin(q.a) * q.r); }
    if (q.gira > 0) { q.gira -= dt; q.a += q.w * dt; q.r += dt * 1.5; q.h += q.sobe * dt; p.set(q.cx + Math.cos(q.a) * q.r, q.h, q.cz + Math.sin(q.a) * q.r); } else { q.l -= dt; p.x += q.vx * dt; p.y += (q.vy + Math.sin(q.f * .3) * .9) * dt; p.z += q.vz * dt; if (RND() < dt * 1.6) PURPURINA.solta(p.x, p.y, p.z, 1, .05, .05, .15); }
    q.s.scale.set(q.k, q.k * (.28 + .32 * Math.abs(Math.sin(q.f))), 1); q.s.material.opacity = Math.min(1, (q.op = (q.op || 0) + dt * 9)) * clamp(q.l * 2.5); if (q.l <= 0) { GFX.scene.remove(q.s); q.s.material.dispose(); this.A.splice(j, 1); } }
};
