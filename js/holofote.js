'use strict';
/* ===== O último desfile: o que acontece quando o Conde Purpurina pega você =====
   A tela apaga, um holofote acende e ele posa para você, no palco só dele. Na última pose a luz apaga. No escuro, os olhos
   acendem vermelhos, chegam mais perto... e quem vem na sua cara é o bicho (modelos/condefera). Aí acabou.
   Em grupo, um amigo que jogue a luz no Conde a tempo ainda salva quem está preso. */
const SHOW = {
  on: 0, t: 0, palco: 0, mata: 0,
  LUZ: .55, PASSO: .85, // quando a luz acende e quanto dura cada pose (dois tempos da música)
  FILA: [2, 1, 3, 0, 4], // poses de js/conde.js: dedo para o céu, moldura no rosto, beijo, mão na cintura e a capa aberta no fim
  // uma câmera por pose: [de onde, para onde, abertura, quanto chega perto até a pose acabar]
  CAMS: [[[-1.05, .5, 3.7], [0, 1.08, 0], 38, .3], [[.42, 1.72, 1.75], [0, 1.68, 0], 36, .25], [[.3, 1.45, 2.5], [0, 1.36, 0], 38, .5], [[1.5, 1.15, 3.6], [0, 1.02, 0], 36, .3], [[0, .85, 4.9], [0, 1.08, 0], 38, 1.5]],
  get FIM() { return this.LUZ + this.PASSO * this.FILA.length + .95; }, // o holofote apaga

  /* ---------- o palco ---------- */
  monta() {
    if (this.S) return; PAVOR.monta(); const S = this.S = new THREE.Scene(); this.C = new THREE.PerspectiveCamera(38, 1.6, .05, 40); this.L = [];
    const foco = (cor, i, p, a, b) => { const l = new THREE.SpotLight(cor, 0, 0, a, b, 0); l.position.set(...p); l.target.position.set(0, .8, 0); S.add(l, l.target); l.userData.i = i; this.L.push(l); return l; };
    const l = foco('#fff1f4', 3.6, [.5, 5.2, 5], .225, .3); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0006; l.shadow.camera.near = 2; l.shadow.camera.far = 11; foco('#ff3fa4', 2.2, [-2.6, 3.4, -3], .5, .8); foco('#b06bff', 1.4, [2.8, 2.6, -2.8], .5, .8); this.amb = new THREE.HemisphereLight('#ffc4e0', '#7a2a58', 0); this.amb.userData.i = .75; S.add(this.amb); this.L.push(this.amb);
    const ch = new THREE.Mesh(new THREE.CircleGeometry(7, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#7a3a5e', roughness: .42, metalness: 0 })); ch.receiveShadow = true; S.add(ch);
    // o facho de luz com poeira brilhando dentro
    const g = new THREE.CylinderGeometry(.1, 1.5, 7, 56, 1, true); g.translate(0, -3.5, 0); this.facho = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { l: { value: 0 }, t: TIME }, vertexShader: 'varying vec3 n,v,p;void main(){p=position;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-q.xyz;gl_Position=projectionMatrix*q;}',
      fragmentShader: 'varying vec3 n,v,p;uniform float l,t;float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float N(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){float b=pow(abs(dot(normalize(n),normalize(v))),1.7),y=clamp(-p.y/7.,0.,1.),q=.6+.7*N(p*2.2+vec3(0.,t*.25,t*.1));gl_FragColor=vec4(vec3(1.,.74,.88)*b*q*l*.10*pow(1.-y,1.3)*smoothstep(0.,.06,y),1.);}' })); this.facho.position.set(.5, 5.2, 5); this.facho.lookAt(0, .6, 0); this.facho.rotateX(-Math.PI / 2); this.facho.renderOrder = 8; S.add(this.facho);
    const px = (w, f) => { const c = document.createElement('canvas'); c.width = c.height = w; f(c.getContext('2d'), w); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }, sp = (map, o = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0, ...o })); s.visible = false; S.add(s); return s; };
    const cor = px(64, x => { x.translate(32, 34); const g = x.createRadialGradient(-8, -10, 2, 0, 0, 34); g.addColorStop(0, '#ffd0ea'); g.addColorStop(.4, '#ff4fae'); g.addColorStop(1, '#d01078'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 24); x.bezierCurveTo(-42, -4, -20, -34, 0, -14); x.bezierCurveTo(20, -34, 42, -4, 0, 24); x.fill(); }); this.H = Array.from({ length: 9 }, () => ({ s: sp(cor), l: 0, v: new V3() }));
    this.tim = sp(px(128, x => { x.translate(64, 64); const g = x.createRadialGradient(0, 0, 0, 0, 0, 26); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-64, -64, 128, 128); x.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.beginPath(); x.moveTo(-5, 0); x.quadraticCurveTo(-1, -8, 0, -62); x.quadraticCurveTo(1, -8, 5, 0); x.fill(); } }), { blending: THREE.AdditiveBlending, depthTest: false }); this.tim.renderOrder = 30;
    // o Conde do palco: o mesmo do mapa, com o material que não depende da luz da fase; só o chão recebe sombra, para o rosto ficar limpo
    const v = this.v = MON.vampiro(); this.B = {}; v.root.traverse(n => { if (n.isBone && !this.B[n.name]) this.B[n.name] = n; if (n.isSkinnedMesh) { n.frustumCulled = false; if (!n.userData.pelo && n.userData.lod) { n.material = PAVOR.cru.call(MODELOS, n.userData.lod, { luz: 1.1 }); n.geometry = n.userData.lod.g; n.userData.lod = null; n.castShadow = true; n.receiveShadow = false; } } }); if (v.pelo) v.pelo.perto = 1; this.m = { t: 0, pos: new V3(), yaw: 0, lit: true, posa: this.FILA[0], hunt: false, moving: false, speed: 0, stun: 0, near: true }; S.add(v.root); for (let i = 0; i < 12; i++) v.anim(.05, this.m);
  },
  acende(k) { for (const l of this.L) l.intensity = l.userData.i * k; this.facho.material.uniforms.l.value = k; },

  /* ---------- começa e acaba ---------- */
  comeca() {
    if (this.on || G.dead || !MODELOS.d.vampiro) return; this.monta(); this.on = 1; this.t = 0; this.palco = 0; this.n = -1; this.fl = 0; this.f = {}; this.mata = 0; if (MAPA.on) MAPA.toggle(); PAVOR.b = null; PAVOR.pos = 0; PAVOR.q = { luz: 0, k: 1, pr: 1 }; this.acende(0); for (const h of this.H) { h.l = 0; h.s.visible = false; } this.tim.visible = false;
    document.body.classList.add('pavor', 'matou'); SND.cala(0, .03); SND.pavor('chave', .55, { vel: .8 }); if (!PURPURINA.P) PURPURINA.monta(); for (const q of PURPURINA.P) q.l = 0; for (const K of PURPURINA.K) this.S.add(K.m);
  },
  fim() { if (!this.on) return; this.on = this.palco = 0; if (PURPURINA.K) for (const K of PURPURINA.K) GFX.scene.add(K.m); this.som(0); if (G.dead) { if (!PAVOR.r) { PAVOR.q = null; SND.cala(1, .5); document.body.classList.remove('pavor'); } return; } if (!PAVOR.b) { PAVOR.q = null; SND.cala(1, .5); } document.body.classList.remove('pavor', 'matou'); },
  uma(n, t, f) { if (this.t >= t && !this.f[n]) { this.f[n] = 1; f(); } },
  // a música do desfile sai por um fio só dela, para parar no meio da nota quando a luz apaga
  som(v) { const c = SND.ctx; if (this.mus) { try { this.mus.stop(); } catch (e) { } this.mus = null; } if (!v || !c || !c.createBufferSource) return; const X = GRITOS.pega('desfile'); if (!X) return; if (!this.buf) { this.buf = c.createBuffer(1, X.length, GRITOS.SR); this.buf.getChannelData(0).set(X); } const s = this.mus = c.createBufferSource(), g = c.createGain(); s.buffer = this.buf; g.gain.value = v * (SND.vol ?? .8); s.connect(g); g.connect(c.destination); s.start(); },

  passo(dt) {
    if (!this.on) return; if (G.dead || !G.L || G.state !== 'noite') return this.fim(); this.t += dt; const t = this.t, F = this.FIM, susto = PAVOR.on('vampiro');
    if (t < F) this.desfile(dt); else {
      this.uma('apaga', F, () => { this.palco = 0; this.som(0); this.acende(0); SND.pavor('chave', .95); PAVOR.q = { luz: 0, k: 1, pr: 1 }; }); // breu
      const u = t - F, B = PAVOR.figura('vampiro'); this.uma('ar', F + .75, () => SND.pavor('folego', .55, { vel: .72 }));
      // os olhos: longe, some, perto, some
      const longe = u > 1 && u < 2.05, perto = u > 2.35 && u < 3.05; if (B && (longe || perto)) { const k = longe ? (u - 1) / 1.05 : (u - 2.35) / .7, pisca = longe && u > 1.5 && u < 1.6; if (!this.f[longe ? 'o1' : 'o2']) { this.f[longe ? 'o1' : 'o2'] = 1; B.calmo = null; SND.pavor(longe ? 'zumbe' : 'osso0', longe ? .05 : .7); } PAVOR.q = pisca ? { luz: 0, k: 1, pr: 1 } : { F: B, luz: 0, brasa: 1, k: 1, a: 0, d: B.q.d * (longe ? lerp(2.7, 2.35, k) : lerp(1.5, 1.2, k)), rol: longe ? 0 : .3 * smooth(0, .3, k), la: 0, br: 1.15 * smooth(0, longe ? .5 : .1, k), con: 9, zb: .015, vira: 1 }; PAVOR.pose(B, PAVOR.q, dt); } else PAVOR.q = { luz: 0, k: 1, pr: 1 };
      this.uma('mata', F + 3.2, () => { this.mata = 1; FEITICO.mord = null; G.presa = false; G.p.hp = 0; this.fim2 = 1; G.die('vampiro'); this.mata = 0; UI.slots(); if (!G.dead && susto) PAVOR.bam('vampiro', { jeito: 'bote', d: .7, v: 1.1, fim: () => { PAVOR.q = null; SND.cala(1, .6); } }); this.fim(); });
    }
  },
  desfile(dt) {
    const t = this.t - this.LUZ; if (t < 0) return; const N = this.FILA.length, i = Math.min(N - 1, Math.floor(t / this.PASSO)), u = clamp((t - i * this.PASSO) / (i === N - 1 ? this.PASSO + .95 : this.PASSO)), S = this, m = this.m, c = this.C; this.palco = 1;
    this.uma('luz', this.LUZ, () => { SND.pavor('chave', .9); this.som(.62); }); const liga = CALM ? Math.min(1, t * 3) : t < .05 ? 1 : t < .1 ? .15 : t < .15 ? .9 : t < .19 ? .4 : 1; this.acende(liga);
    m.t += dt; m.posa = this.FILA[i]; this.v.anim(dt, m); const [p, a, fv, perto] = this.CAMS[i], k = 1 - perto * u / Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]); c.position.set(a[0] + (p[0] - a[0]) * k, a[1] + (p[1] - a[1]) * k, a[2] + (p[2] - a[2]) * k); c.aspect = GFX.cam.aspect; c.fov = fv * (c.aspect < 1.2 ? 1.5 : 1); c.updateProjectionMatrix(); c.lookAt(...a); if (!CALM) c.rotateZ([.05, -.04, .03, -.06, 0][i]); this.v.root.rotation.y = Math.atan2(p[0], p[2]) * .7; c.updateMatrixWorld();
    if (i !== this.n) { this.n = i; this.fl = CALM ? 0 : 1; SND.pavor('clique', .7, { vel: .95 + RND() * .1 }); PURPURINA.solta(0, .5, 0, 110, .3, 1.4, 1.9); if (this.FILA[i] === 3) this.H.forEach((h, j) => { h.l = -.18 - j * .06; h.f = RND() * 9; }); }
    this.pu = (this.pu || 0) + dt * 70; const n = this.pu | 0; this.pu -= n; if (n) PURPURINA.solta(0, .2, 0, n, .55, 1.9, .5); this.fl = Math.max(0, this.fl - dt * 7);
    // o beijo vira coraçõezinhos que voam para a câmera; na última pose, o dente brilha
    const boca = this.w || (this.w = new V3()); this.v.root.updateMatrixWorld(true); this.B.cabeca.localToWorld(boca.set(0, .055, .13)); for (const h of this.H) { if (h.l === 0) continue; if (h.l < 0) { h.l = Math.min(0, h.l + dt); if (h.l < 0) continue; h.l = .95; h.s.visible = true; h.s.position.copy(boca); h.v.copy(c.position).sub(boca).multiplyScalar(.95).add(new V3((RND() - .5) * .9, (RND() - .3) * .6, 0)); } h.l -= dt; h.s.position.addScaledVector(h.v, dt); h.s.position.x += Math.sin(m.t * 7 + h.f) * dt * .25; const q = 1 - h.l / .95; h.s.scale.setScalar(.05 + .11 * q); h.s.material.rotation = Math.sin(m.t * 6 + h.f) * .3; h.s.material.opacity = Math.min(1, q * 8) * clamp(h.l * 5); if (h.l <= 0) { h.l = 0; h.s.visible = false; } }
    const T = N * this.PASSO + .12; this.uma('tim', this.LUZ + T, () => SND.pavor('tim', .5)); const b = clamp((t - T) / .5); this.tim.visible = t > T && b < 1; if (this.tim.visible) { this.tim.position.copy(boca).lerp(c.position, .06); this.tim.position.x += .018; this.tim.position.y += .012; this.tim.scale.setScalar(.3 * Math.sin(b * Math.PI)); this.tim.material.rotation = b * 1.2; this.tim.material.opacity = 1; }
  },

  /* ---------- som: feito na hora, como os gritos ---------- */
  musica(g) { // batida de passarela, 141 por minuto: bumbo, palma, chimbal, baixo e acorde
    const SR = g.SR, b = 60 / 141.2, d = this.FIM - this.LUZ + .05, n = d * SR | 0, X = new Float32Array(n), R = g.acaso(77), soma = (t0, dur, f) => { const a = t0 * SR | 0, m = Math.min(n - a, dur * SR | 0); for (let i = 0; i < m; i++) X[a + i] += f(i / SR); }, nota = k => 55 * Math.pow(2, k / 12);
    const pa = g.faixa(1500, 1.1), ch = g.faixa(8500, .9), L = [0, 0, 12, 0, 3, 3, 15, 5], AC = [[0, 3, 7], [0, 3, 7], [5, 8, 12], [3, 7, 10], [0, 3, 7]];
    for (let i = 0; i * b < d; i++) { const t = i * b; soma(t, .32, u => Math.sin(6.283 * (46 * u + 4.6 * (1 - Math.exp(-u * 26)))) * Math.exp(-u * 8.5) * .95); if (i % 2) soma(t, .2, u => pa(R() * 2 - 1) * (Math.exp(-((u * 1000) % 11) * .35) * (u < .033 ? 1 : 0) + Math.exp(-u * 24)) * 1.5); soma(t + b / 2, .09, u => ch(R() * 2 - 1) * Math.exp(-u * 48) * 1.5); }
    for (let i = 0; i * b / 2 < d; i++) { const f = nota(L[i % 8]); soma(i * b / 2 + .01, b * .46, u => Math.tanh((Math.sin(6.283 * f * u) + .6 * Math.sin(12.566 * f * u + .4) + .4 * Math.sin(18.85 * f * u)) * 1.6) * Math.min(1, u * 200) * Math.exp(-u * 5) * .34); }
    AC.forEach((a, i) => { for (const q of [0, .75, 1.5]) for (const k of a) { const f = nota(k + 36); soma(i * 2 * b + q * b, .3, u => { let s = 0; for (let h = 1; h < 7; h++) s += Math.sin(6.283 * f * h * u * (1 + .002 * h)) / h; return s * Math.exp(-u * 11) * .13; }); } }); { const T = AC.length * 2 * b; for (const k of [0, 7, 12, 15, 19]) { const f = nota(k + 24); soma(T, .9, u => { let s = 0; for (let h = 1; h < 8; h++) s += Math.sin(6.283 * f * h * u) / h; return s * Math.exp(-u * 2.2) * .16; }); } }
    for (let i = 0; i < n; i++) X[i] = Math.tanh(X[i] * .9) * .8 * Math.min(1, i / 60); return X;
  },
  sons(g) { const SR = g.SR, faz = (d, f) => { const X = new Float32Array(d * SR | 0); for (let i = 0; i < X.length; i++) X[i] = f(i / SR, i); return X; }, R = g.acaso(5), a = g.faixa(950, 3), b = g.faixa(2600, 2), c = g.faixa(3600, 1.2); return {
    chave: () => faz(.6, t => Math.tanh((Math.sin(6.283 * (58 * t + 3 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 11) * 1.4 + a(R() * 2 - 1) * Math.exp(-t * 45) * 3 + b(R() * 2 - 1) * (t > .035 ? Math.exp(-(t - .035) * 90) : 0) * 3 + Math.sin(6.283 * 1210 * t) * Math.exp(-t * 26) * .16) * 1.1)),
    clique: () => faz(.22, t => Math.tanh((c(R() * 2 - 1) * (Math.exp(-t * 130) + (t > .075 ? Math.exp(-(t - .075) * 95) : 0)) * 3 + Math.sin(6.283 * (5200 + 9000 * t) * t) * Math.exp(-t * 20) * .10))),
    tim: () => faz(1.3, t => (Math.sin(6.283 * 3136 * t) + .6 * Math.sin(6.283 * 4699 * t) + .35 * Math.sin(6.283 * 6272 * t)) * Math.exp(-t * 4.2) * Math.min(1, t * 400) * .4) }; }
};

/* ---------- ligações ---------- */
// o grito do bicho: garganta enorme por baixo, guincho de morcego por cima e as duas metades do queixo estalando
GRITOS.RECEITA.condefera = (g, R, d) => [[g.voz({ d, f: [[0, 120], [.07, 320], [.5, 262], [d, 84]], tam: .6, sub: .7, asp: .88, ar: .55, jit: .08, sat: 4.6 }, R), 1], [g.voz({ d, f: [[0, 760], [.08, 1720], [.3, 1380], [.42, 1960], [d, 820]], tam: 1.25, sub: .45, asp: .72, jit: .09, ar: .4 }, R), .62], [g.chia(d, 40, 16, 1300, R), .4]];
{ const l0 = GRITOS.LISTA; GRITOS.LISTA = function () { const L = l0.call(this), S = SHOW.sons(this); for (const k in S) L.push([k, S[k]]); L.push(['desfile', () => SHOW.musica(this)]); return L; }; }
{ const s0 = G.step; G.step = function (dt) { s0.call(this, dt); SHOW.passo(dt); }; }
{ const c0 = G.clear; G.clear = function () { SHOW.fim(); return c0.apply(this, arguments); }; }
// o palco usa o mesmo pincel do susto: troca a cena e a câmera só na hora de desenhar
{ const d0 = PAVOR.desenha; PAVOR.desenha = function () { if (!SHOW.palco) return d0.call(this); const S = this.S, C = this.C, q = this.q, f = SHOW.fl, R = GFX.R; this.S = SHOW.S; this.C = SHOW.C; this.q = { F: 1, luz: 1, k: 1, br: 1.05 + f * f * 2.4, con: 1.08, sat: 1.12, vig: .7, ab: .0012 + f * .004, zb: 0 }; const a = R.shadowMap.needsUpdate; R.shadowMap.needsUpdate = true; try { d0.call(this); } finally { this.S = S; this.C = C; this.q = q; R.shadowMap.needsUpdate = a; } }; }
// com a tela preta não precisa desenhar a fase
{ const r0 = GFX.render; GFX.render = function (...a) { if (!SHOW.on) return r0.apply(this, a); const R = this.R; R.setRenderTarget(null); const c = R.getClearAlpha(), k = SHOW.cc || (SHOW.cc = new THREE.Color()); R.getClearColor(k); R.setClearColor(0, 1); R.clear(); R.setClearColor(k, c); PAVOR.desenha(); }; }
// nenhum outro susto entra no meio do desfile, e a morte dele é uma só: o bote do bicho
{ const b0 = PAVOR.bam; PAVOR.bam = function (k, o) { return SHOW.on && !SHOW.mata && k !== 'vampiro' ? false : b0.call(this, k, o); }; }
{ const m0 = PAVOR.morte; PAVOR.morte = function (k) { if (!SHOW.mata || k !== 'vampiro') return m0.call(this, k); this.b = null; this.pos = 0; const F = this.figura(k), r = this.r = { k, tipo: 'show', t: 0, F, seg: [0, 1], ini: 0, dur: 0, E: [], i: 0, modo: 'breu', z: 1.05 }; document.body.classList.add('pavor'); SND.cala(0); this.q = { luz: 0, k: 1, pr: 1 };
  r.E.push([0, () => this.bam(k, { jeito: 'bote', d: 1.05, v: 1.25, k: 1, neg: true, fim: () => { this.q = { luz: 0, k: 1, pr: 1 }; SND.pavor('osso1', 1); SND.pavor('soco', .55, { vel: .7 }); } })], [1.75, () => document.body.classList.add('pavor-txt')]); }; }
// deixa o palco pronto no começo da noite, para não engasgar na hora
{ const n0 = G.startNight; G.startNight = function (...a) { const r = n0.apply(this, a); if (!SHOW.S && MODELOS.d.vampiro) setTimeout(() => { if (G.L && !SHOW.S && !G.dead) { SHOW.monta(); try { if (GFX.R.compileAsync) GFX.R.compileAsync(SHOW.S, SHOW.C); } catch (e) { } } }, 5200); return r; }; }
