'use strict';
/* ===== Pavor: o susto forte de quando um monstro ataca e de quando ele mata =====
   A cara do próprio monstro é desenhada por cima do jogo, numa cena só dela, no escuro e com luz de baixo: assim ela
   enche a tela em qualquer canto do mapa, não some dentro da parede e fica igual no visual clássico e no realista.
   Só acontece na tela de quem levou. Quem desliga os sustos não vê nada disso; no modo calmo não treme nem pisca. */
const PAVOR = {
  F: {}, cru: MODELOS.material, q: null,
  // o: osso da cabeça; p: para onde a câmera olha; l: cor da luz; d: distância com a cara cheia na tela (boca e olhos ficam em rostos.js)
  CARAS: {
    vampiro: { de: 'condefera', p: [0, .055, .1], l: '#ffc8b8', d: .44, fv: .62, la: 2.3, y: -.03, g: .1 }, // de perto ele é bicho
    noiva: { p: [0, .025, .1], l: '#b8d0ff', d: .43, fv: .74, la: 1.6, y: .02 },
    bruxa: { p: [0, .035, .1], l: '#e4ffc0', d: .46, fv: .58, la: 2, y: -.05, g: .16 },
    gorgona: { p: [0, .075, .1], cx: .1, l: '#e4ffc8', d: .4, fv: .62, la: 2.5, y: -.05, g: .12 },
    tecela: { p: [0, .055, .12], l: '#f4f4ff', la: 3.2, d: .40, fv: .62, y: .02, g: .12 },
    anjo: { o: 'rostoB', tr: .4, p: [0, .065, .12], l: '#dce8ff', d: .38, fv: .66, la: 1.9, y: -.04, g: .1 },
    carrasco: { p: [0, .09, .09], la: 2.4, l: '#ffd4a4', d: .42, fv: .7 },
    esqueleto: { p: [0, .085, .08], l: '#c8ecff', d: .42, fv: .72, la: 1.7, y: -.04, g: .12 },
    lobisomem: { p: [0, -.09, .22], cx: .2, l: '#ffd0a0', d: .74, fv: .54, la: 2.4, g: .24, y: -.06 },
    cavaleiro: { o: 'abobora', p: [0, .235, .1], l: '#ffa860', d: .72, fv: .72, la: 1.5 },
    sosia: { p: [0, .15, .05], l: '#ffd0c0', d: .4, fv: .8, la: 2.2 },
    sopravela: { p: [0, .125, .12], l: '#ffc890', d: .54, fv: .66, la: 2.6, g: .14 }
  },
  monta() {
    if (this.S) return; const S = this.S = new THREE.Scene(); this.C = new THREE.PerspectiveCamera(80, 1.6, .012, 12); this.A = new THREE.PointLight('#ffd0a0', 0, 0, 1.5); this.R = new THREE.PointLight('#5a86ff', 0, 0, 1.5); this.L2 = new THREE.PointLight('#ffffff', 0, 0, 1.5); this.H = new THREE.AmbientLight('#7a88a8', .03); S.add(this.A, this.R, this.L2, this.H);
    const T = v => ({ value: v }); this.U = { f: T(null), r: T(new THREE.Vector2(1, 1)), t: TIME, k: T(0), pr: T(0), zb: T(0), ab: T(0), br: T(1), con: T(1.25), sat: T(.85), neg: T(0), vig: T(1), ras: T(0), al: T(1), cor: T(new THREE.Color('#fff')) };
    const m = new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;uniform sampler2D f;uniform vec2 r;uniform float t,k,pr,zb,ab,br,con,sat,neg,vig,ras,al;uniform vec3 cor;
      float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
      void main(){vec2 v=u;float lin=floor(v.y*26.);v.x+=(h(vec2(lin,floor(t*24.)))-.5)*ras*step(.62,h(vec2(lin+9.,floor(t*24.))));vec2 q=v-.5;vec4 s=vec4(0.);float w=0.,an=h(u*r+fract(t));for(int i=0;i<12;i++){float a=(float(i)+an)/12.,e=1.-a*.75;vec2 c=q*(1.-zb*a)+.5,d=q*ab*(1.+a);s.r+=texture2D(f,c-d).r*e;s.ga+=texture2D(f,c).ga*e;s.b+=texture2D(f,c+d).b*e;w+=e;}s/=w;
      vec3 c=s.rgb*br*1.5;c=c*(1.+c*.1)/(1.+c*.8);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat)*cor;c=pow(max(c,0.),vec3(1./2.2));c=clamp((c-.42)*con+.42,0.,1.)*step(.0005,s.a);
      float rr=length(q*vec2(1.25,1.)),g=h(floor(u*r*.5)+fract(t)*77.);c*=1.-smoothstep(.34,.86,rr)*vig*.85;c+=(g-.5)*.1*(.35+c)*step(.01,s.a);float A=max(s.a*al,k+(1.-k)*smoothstep(.2,.8,rr)*min(1.,k*2.));c*=al;
      c=mix(c,(1.-c)*vec3(.8,.77,.72),neg);A=max(A,neg);A=mix(A,1.,pr);c*=1.-pr;gl_FragColor=vec4(max(c,0.),A);}` });
    this.P = new THREE.Scene(); const e = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); e.frustumCulled = false; this.P.add(e); this.oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  },
  // de perto a textura do corpo é curta: aqui a pele ganha poro, ruga, veia e umidade
  carne(m, o, F) {
    if (o.veu) return m; const h = m.onBeforeCompile, c = m.customProgramCacheKey(); m.onBeforeCompile = s => { h(s); // depois da pele vem o rosto de cada um
      s.vertexShader = 'varying vec3 vPv;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPv = position;');
      s.fragmentShader = `varying vec3 vPv;float hP(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
        float nP(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hP(i),hP(i+vec3(1,0,0)),f.x),mix(hP(i+vec3(0,1,0)),hP(i+vec3(1,1,0)),f.x),f.y),mix(mix(hP(i+vec3(0,0,1)),hP(i+vec3(1,0,1)),f.x),mix(hP(i+vec3(0,1,1)),hP(i+vec3(1,1,1)),f.x),f.y),f.z);}
        float veia,alturaP;\n` + s.fragmentShader
        .replace('#include <map_fragment>', '#include <map_fragment>\n{ vec3 q = vPv + (nP(vPv * 38.) - .5) * .03; float v1 = abs(nP(q * 52.) - .5), v2 = abs(nP(q * 110. + 7.) - .5); veia = ((1. - smoothstep(.0, .05, v1)) * .7 + (1. - smoothstep(0., .06, v2)) * .3) * smoothstep(.42, .7, nP(vPv * 26. + 3.)); alturaP = nP(vPv * vec3(420., 300., 420.)) * .5 * clamp(1.6 - length(fwidth(vPv)) * 420., 0., 1.) + nP(vPv * vec3(170., 90., 170.)) * .9 + nP(vPv * 900.) * .22 * clamp(1.6 - length(fwidth(vPv)) * 900., 0., 1.) + veia * .5; diffuseColor.rgb *= mix(vec3(1.), vec3(.5, .3, .34), clamp(veia, 0., 1.) * .75) * (.72 + .5 * nP(vPv * vec3(170., 90., 170.))); }\n/*rosto*/')
        .replace('#include <lights_physical_fragment>', '{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), R1 = cross(sy, normal), R2 = cross(normal, sx); float dt = dot(sx, R1), ax = dFdx(alturaP) * .0012, ay = dFdy(alturaP) * .0012; vec3 gr = sign(dt) * (ax * R1 + ay * R2); normal = normalize(abs(dt) * normal - gr); roughnessFactor = clamp(roughnessFactor * .75 + nP(vPv * 60.) * .16, ' + (F ? '.34 * roughnessK' : '.34') + ', 1.); }\n#include <lights_physical_fragment>'); if (F) ROSTOS.pele(s, F); };
    m.customProgramCacheKey = () => c + (F ? 'rosto' + F.k : 'carne'); return m;
  },
  // cópia do monstro só para o susto, com material próprio, boca que rasga e olhos fundos
  figura(k) {
    if (this.F[k]) return this.F[k]; const q = this.CARAS[k], M = q && q.de || k; if (!q || !MODELOS.d[M] || !MON[M]) return null; this.monta(); const R = ROSTOS.R[k], v = MON[M](), B = {}, F = { k, q, v, B, m: { t: 2, pos: GFX.cam.position, yaw: 0, moving: false, hunt: true, near: true, speed: 0, stun: 0, sing: false, awake: 1, reset: 1, ato: { tecela: 2, sosia: 1, sopravela: 3 }[k] || 0 } };
    ROSTOS.uni(F, MODELOS.d[M].H.ossos.find(b => b.n === (q.o || 'cabeca')).o); v.root.traverse(n => { if (n.isBone && !B[n.name]) B[n.name] = n; if (n.isSkinnedMesh && !n.userData.pelo) { let o = {}; const D = n.userData.lod; for (const c in D.m || {}) if (D.m[c] === n.material) o = JSON.parse(c); n.material = this.carne(this.cru.call(MODELOS, D, { ...o, luz: (o.luz || 1.2) * .92 }), o, R && D === MODELOS.d[M] ? F : null); n.castShadow = n.receiveShadow = false; n.frustumCulled = false; } }); if (R) for (const c of v.root.children) if (c !== v.raiz && !c.isSkinnedMesh) c.traverse(n => { if (n.material === MAT.glow) n.visible = false; });
    const h = F.h = B[q.o || 'cabeca']; F.s0 = h.scale.clone(); if (R) for (const c of h.children) if (!c.isBone) c.traverse(n => { if (n.material === MAT.glow) n.visible = false; });
    ROSTOS.faz(F);
    this.F[k] = F; return F;
  },
  // q: a boca 0 a 1, d distância, x/y desvio, rol giro da câmera, tr tremor da cabeça, luz 0 a 1, es cara esticada
  pose(F, q, dt) {
    const v = F.v, m = F.m, c = F.q, B = F.B, a = q.a; for (const o of this.S.children.slice()) if (o.isGroup && o !== v.root) this.S.remove(o); if (v.root.parent !== this.S) this.S.add(v.root); v.root.visible = true; m.t += dt; F.h.scale.copy(F.s0); v.root.position.set(0, 0, 0); v.root.rotation.set(0, 0, 0); v.anim(dt, m); v.root.position.set(0, 0, 0); v.root.rotation.y = (q.gira ?? 0) + (c.g || 0) * (q.vira || 1); if (v.extra && v.extra.parent) v.extra.parent.remove(v.extra);
    const tr = CALM ? 0 : (q.tr || 0) * (c.tr || 1), h = F.h; if (tr) { h.rotation.z += (RND() - .5) * tr; h.rotation.y += (RND() - .5) * tr * 1.2; h.rotation.x += (RND() - .5) * tr * .5; } const es = 1 + a * (q.es ?? .16); if (c.o !== 'rostoB') h.scale.set(1 - a * .05, es, 1); else h.scale.set(1, es, 1);
    const J = B.mandibula || B.mandB; if (F.boca && J) { J.rotation.set(0, 0, 0); J.position.copy(J.userData.p0); }
    (this.POSE[F.k] || (() => { }))(B, a, F); if (F.boca) h.rotation.y *= .4; ROSTOS.move(F, a, q.luz, q.brasa); v.root.updateMatrixWorld(true); const p = this.w || (this.w = new V3()); p.set(...c.p); if (F.boca) p.y -= ROSTOS.R[F.k].b[5] * a * .3; h.localToWorld(p); if (!F.calmo) F.calmo = p.clone(); else F.calmo.lerp(p, tr ? .45 : 1); const o = F.calmo, C = this.C; C.aspect = GFX.cam.aspect; C.fov = (q.fov || 80) * (c.fv || 1); C.updateProjectionMatrix(); const D = q.d; C.up.set(0, 1, 0); C.position.set(o.x + (q.x || 0) * D, o.y + ((q.y || 0) + (c.y || 0)) * D, o.z + D); C.lookAt(o.x + (q.x || 0) * D, o.y + (q.y || 0) * D, o.z); C.rotateZ(q.rol || 0); const l = q.luz, u = c.d / .22; this.A.color.set(c.l); this.A.position.set(o.x + .07 * u, o.y - .3 * u, o.z + .2 * u); this.A.intensity = l * .1 * u * u * (q.la ?? 1) * (c.la || 1); this.R.position.set(o.x - .34 * u, o.y + .3 * u, o.z - .16 * u); this.R.intensity = l * .28 * u * u; this.L2.color.set(c.l); this.L2.position.set(o.x - .1 * u, o.y + .06 * u, o.z + .55 * u); this.L2.intensity = l * .03 * u * u * (q.lf ?? 1); this.H.intensity = l * .03;
  },
  POSE: {
    vampiro(B, a, F) { const t = F.m.t; B.mandibula.rotation.x = -.24 + a * .34 + Math.sin(t * 31) * .02 * a; B.lingua1.rotation.set(-.12 * a + Math.sin(t * 9) * .05 * a, 0, 0); B.lingua2.rotation.set(-.2 * a + Math.sin(t * 9 - 1) * .08 * a, 0, 0); for (const [l, k] of [['_e', 1], ['_d', -1]]) { const o = B['mao' + l], p = o.userData.p0; o.position.set(p.x + k * .05 * (1 - a), p.y - .3 * (1 - a), p.z - .1 * (1 - a)); } },
    gorgona(B, a, F) { B.cabeca.rotation.x -= F.q.cx * a; B.mandibula.rotation.x = -.12 + a * .62; const t = F.m.t; B.lingua1.rotation.set(-.3 * a + Math.sin(t * 34) * .16 * a, Math.sin(t * 9) * .2, 0); B.lingua2.rotation.set(-.35 * a + Math.sin(t * 34 - 1) * .3 * a, Math.sin(t * 9 - 1) * .35, 0); },
    lobisomem(B, a, F) { B.cabeca.rotation.x -= F.q.cx * a; B.mandibula.rotation.x = -.1 + a * .5; },
    esqueleto(B, a, F) { B.mandibula.rotation.x = -.10 + a * .62 + (a > .5 ? Math.sin(F.m.t * 47) * .035 : 0); B.mandibula.position.y = B.mandibula.userData.p0.y - a * .018; }, // o queixo despenca e bate
    noiva(B, a, F) { B.rostoA.scale.setScalar(.001); B.rostoB.scale.setScalar(1); const q = B.mandibula; q.rotation.x = -.36 + a * .50; q.position.copy(q.userData.p0); q.position.y -= a * .062; q.position.z += a * .010; }, // os pontos esticam e a boca desce até o peito
    cavaleiro(B, a, F) { B.abobora.rotation.set(.40, Math.sin(F.m.t * 17) * .05 * a, 0); }, // a abóbora encara
    bruxa(B, a, F) { const t = F.m.t; B.mandibula.rotation.x = -.16 + a * .30 + Math.sin(t * 19) * .03 * a; B.lingua1.rotation.set(-.35 * a + Math.sin(t * 9) * .10, Math.sin(t * 13) * .22 * a, 0); B.lingua2.rotation.set(-.55 * a + Math.sin(t * 9 - 1) * .2, Math.sin(t * 13 - 1) * .5 * a, 0); }, // gargalhada de língua solta
    anjo(B, a) { B.mandB.rotation.x = -.34 + a * .42; }, // a pedra quebra e abre
    carrasco(B, a, F) { const t = F.m.t, p = o => o.position.copy(o.userData.p0).y, k = Math.max(0, Math.sin(t * 34)); p(B.boca_c); p(B.boca_b); p(B.dente_c); p(B.dente_b); B.boca_c.position.y += a * .016; B.boca_b.position.y -= a * .020; B.boca_c.scale.x = B.boca_b.scale.x = 1 + a * .12; B.dente_c.position.y += a * .003; B.dente_b.position.y -= a * (.004 + k * .008); B.dente_b.rotation.x = a * k * .08; }, // nunca abre a boca: arreganha o pano e bate os dentes
    tecela(B, a, F) { const t = F.m.t; for (const [l, k] of [['_e', 1], ['_d', -1]]) { const o = Math.sin(t * 23 + k) * .06 * a; B['jaw' + l].rotation.set(0, k * a * (.25 + o * .5), k * a * .09); B['quel' + l].rotation.set(-a * .30, k * (.05 + a * .62 + o), k * a * .24); B['garfo' + l].rotation.set(-a * .2, 0, k * (a * .55 + o * 3)); B['palpo' + l].rotation.set(Math.sin(t * 14 + k) * .22 * a - a * .2, k * a * .35, 0); } }, // abre para os lados
    sopravela(B, a, F) { const t = F.m.t; B.bochecha_e.scale.setScalar(1 + a * .25); B.bochecha_d.scale.setScalar(1 + a * .25); B.boca.scale.set(1 + a * .55, 1 + a * .55, 1 + a * .35); for (let i = 0; i < 4; i++) { const o = B['anel' + i]; o.rotation.set(0, 0, (i % 2 ? -1 : 1) * (t * 3.2 + i)); o.scale.setScalar(1 + a * Math.sin(t * 17 - i * 1.3) * .14); } } // os anéis de dente giram para lados opostos
  },
  desenha() {
    const q = this.q; if (!q || !this.S) return; const R = GFX.R, U = this.U, D = R.getDrawingBufferSize(this.tam || (this.tam = new THREE.Vector2())), z = Math.min(1, 1080 / D.y), W = Math.max(2, D.x * z | 0), H = Math.max(2, D.y * z | 0); if (!this.rt || this.rt.width !== W || this.rt.height !== H) { if (this.rt) this.rt.dispose(); this.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }); U.r.value.set(W, H); }
    const a = R.getClearAlpha(), ac = R.autoClear, cc = this.cc || (this.cc = new THREE.Color()); R.getClearColor(cc); if (q.F && q.luz + (q.brasa || 0) > 0) { R.setClearColor(0, 0); R.setRenderTarget(this.rt); R.clear(); R.render(this.S, this.C); R.setClearColor(cc, a); U.f.value = this.rt.texture; U.al.value = 1; } else { U.f.value = this.nada || (this.nada = new THREE.DataTexture(new Uint8Array(4), 1, 1)); if (!this.nada.v) { this.nada.v = 1; this.nada.needsUpdate = true; } }
    for (const [k, d] of [['k', 0], ['pr', 0], ['zb', 0], ['ab', 0], ['br', 1], ['con', 1.25], ['sat', .85], ['neg', 0], ['vig', 1], ['ras', 0]]) U[k].value = q[k] ?? d; U.cor.value.set(q.cor || '#fff'); R.autoClear = false; R.setRenderTarget(null); R.render(this.P, this.oc); R.autoClear = ac;
  }
};

/* ---------- som do susto: vai direto para a caixa de som, por fora do volume do resto, que se cala ---------- */
Object.assign(SND, {
  // k: nome em GRITOS; o: volume, velocidade, lado (-1 a 1), atraso, até quando toca
  pavor(k, v = 1, o = {}) {
    const c = this.ctx; if (!c || !c.createBufferSource) return; const X = GRITOS.pega(k); if (!X) return; const N = this.pavN || (this.pavN = {}); let b = N[k]; if (!b) { b = N[k] = c.createBuffer(1, X.length, GRITOS.SR); b.getChannelData(0).set(X); }
    const t = c.currentTime + (o.delay || 0), s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = o.vel || 1; g.gain.setValueAtTime(v * (this.vol ?? .8) * 1.1, t); if (o.ate) { g.gain.setValueAtTime(v * (this.vol ?? .8) * 1.1, t + o.ate); g.gain.linearRampToValueAtTime(0, t + o.ate + .02); } s.connect(g); let f = g; if (o.lado && c.createStereoPanner) { const q = c.createStereoPanner(); q.pan.value = o.lado; g.connect(q); f = q; } if (!this.pavBus) { const w = this.pavBus = c.createWaveShaper(), C = new Float32Array(1025); for (let i = 0; i < 1025; i++) C[i] = Math.tanh((i / 512 - 1) * 1.25) / Math.tanh(1.25) * .96; w.curve = C; w.connect(c.destination); } f.connect(this.pavBus); s.start(t); if (o.ate) s.stop(t + o.ate + .05);
  },
  // abafa o jogo inteiro (a voz dos amigos continua): v é quanto sobra, em s segundos
  cala(v, s = .01) {
    const c = this.ctx; if (!c || !this.master) return; if (!this.surdo) { this.surdo = c.createGain(); this.surdo.gain.value = 1; try { this.master.disconnect(); } catch (e) { } this.master.connect(this.surdo); const k = c.createDynamicsCompressor(); this.surdo.connect(k); k.connect(c.destination); }
    const g = this.surdo.gain, t = c.currentTime, a = g.value; if (g.cancelScheduledValues) g.cancelScheduledValues(t); g.setValueAtTime(a, t); g.linearRampToValueAtTime(v, t + s);
  }
});

Object.assign(PAVOR, {
  b: null, r: null, pos: 0, ult: -9, saco: {}, vez: {},
  on(k) { const q = this.CARAS[k]; return G.opt.susto && !!q && !!MODELOS.d[q.de || k] && !!GFX.R; },
  // tira um da sacola; só repete depois que todos saíram
  tira(n, L) { const S = this.saco; if (!S[n] || !S[n].length) { S[n] = RND.shuffle(L.slice()); if (S[n].length > 1 && S[n][S[n].length - 1] === this.vez[n]) S[n].unshift(S[n].pop()); } return this.vez[n] = S[n].pop(); },
  grita(k, v, o) { const i = this.gi = 1 - (this.gi || 0); SND.pavor(k + i, v, { vel: .93 + RND() * .14, ...o }); },
  // a cara pula na tela. o: jeito, d (duração), v (volume), k (quanto o mundo some), lado
  bam(k, o) { const F = this.figura(k); if (!F) return false; F.calmo = null; F.m.t = 2 + RND() * 20; this.b = { F, t: 0, d: .5, v: 1, k: 1, lado: RND() < .5 ? 1 : -1, vira: RND() < .5 ? 1 : -1, ...o }; this.grita(F.q.de || k, this.b.v, { ate: this.b.d + (o.eco || 0), lado: o.pan || 0 }); G.shake(1); this.passo(0); return true; },
  // onde a cara está a cada instante, conforme o jeito
  JEITO: {
    bote(b, t, u) { const p = 1 - Math.pow(1 - clamp(t / .1), 4), e = smooth(b.d - .12, b.d, t); return { d: lerp(lerp(4.6, .8, p), .56, u) * lerp(1, .3, e), a: smooth(.02, .15, t), rol: b.vira * lerp(.35, .1, p), zb: lerp(.55, .025, p) + e * .5, tr: t > .1 ? .3 : 0, fov: lerp(108, 88, p) }; },
    lado(b, t, u) { const p = 1 - Math.pow(1 - clamp(t / .13), 3); return { d: lerp(.95, .66, u), a: smooth(.04, .17, t), x: -b.lado * lerp(3.6, .1, p), rol: b.lado * lerp(1.2, .34, p), zb: lerp(.4, .025, p), ab: .006, tr: t > .13 ? .32 : 0, fov: 90 }; },
    cima(b, t, u) { const p = 1 - Math.pow(1 - clamp(t / .12), 3); return { d: lerp(.95, .66, u), a: smooth(.03, .16, t), y: lerp(3.2, 0, p) + (t > .12 ? Math.sin((t - .12) * 30) * .22 * Math.exp(-(t - .12) * 9) : 0), rol: Math.PI + b.vira * .16, zb: lerp(.4, .025, p), tr: t > .12 ? .3 : 0, fov: 88 }; },
    treme(b, t, u) { const n = Math.floor(t * 15), R = i => Math.abs(Math.sin((n + i * 7.3) * 78.233 + b.vira) * 43758.5) % 1; return { d: lerp(.88, .62, u) * (.92 + R(1) * .16), a: .55 + .45 * smooth(0, .2, t), x: (R(2) - .5) * .24, y: (R(3) - .5) * .18, rol: (R(4) - .5) * .55, zb: .06 + R(5) * .16, ab: .004 + R(6) * .012, tr: .6, ras: R(7) > .6 ? .16 : .03, fov: 86 + R(1) * 14 }; },
    dentro(b, t, u) { const p = 1 - Math.pow(1 - clamp(t / .09), 3), e = smooth(b.d - .13, b.d - .03, t); return { d: lerp(lerp(3, .58, p), .44, u), a: (1 - e * .92) * smooth(.01, .1, t), rol: b.vira * .14, zb: .03 + e * .35, tr: t > .09 ? .25 : 0, fov: 100, morde: e }; }
  },
  passoBam(dt) {
    const b = this.b, c = b.F.q; b.t += dt; const t = b.t, u = clamp(t / b.d), J = this.JEITO[b.jeito](b, t, u); if (J.morde > .5 && !b.f) { b.f = 1; SND.pavor('osso0', .8); }
    if (CALM) { J.tr = 0; J.ras = 0; J.rol = (J.rol || 0) * .4; J.zb = Math.min(J.zb || 0, .1); J.x = J.y = 0; J.d = c.d ? Math.max(.95, J.d) : J.d; } const luz = clamp(t / .03) * (b.jeito === 'treme' && !CALM && Math.floor(t * 15) % 6 === 4 ? .12 : 1);
    const q = this.q = { F: b.F, luz, k: b.k * clamp(t / .02), ab: .003, br: 1.7, con: 1.22, vira: b.vira, ...J, d: J.d * c.d, pr: smooth(b.d - .05, b.d, t), neg: !CALM && b.neg && t > .045 && t < .085 ? 1 : 0, brasa: 1 }; this.pose(b.F, q, dt); if (b.F.F !== 0 && t >= b.d) { this.b = null; if (b.fim) b.fim(); else this.q = null; }
  },
  passo(dt) {
    if (this.b) return this.passoBam(dt); if (this.r) return; if (this.pos > 0) { this.pos -= dt; const k = clamp(this.pos / .42); this.q = this.pos > 0 ? { luz: 0, k: .55 * k, pr: clamp((this.pos - .32) / .1) } : null; }
  },
  /* ----- um monstro acertou você e você ainda está vivo: menos de meio segundo, e o corpo continua obedecendo ----- */
  ataque(k, dir, o = {}) {
    if (!this.on(k) || G.dead || G.port || this.r || this.b) return; const agora = performance.now() / 1000, perto = agora - this.ult < 6; this.ult = agora; const p = G.p, a = dir ? angD(p.yaw, Math.atan2(dir.x, dir.z)) : 0, jeito = o.jeito || this.tira('ataque', ['bote', 'lado', 'cima', 'dentro', 'treme']), lado = Math.abs(a) > .5 ? -Math.sign(a) : RND() < .5 ? 1 : -1;
    SND.cala(0); if (!this.bam(k, { jeito, d: o.d || (perto ? .34 : .5), v: perto ? .8 : 1, k: 1, lado, pan: jeito === 'lado' ? -lado * .5 : 0, neg: !perto, fim: () => { this.q = { luz: 0, k: 1, pr: 1 }; this.pos = .5; SND.cala(.12, .02); SND.cala(1, 2.4); SND.pavor('zumbe', .05); for (const d of [.25, .95, 1.7]) SND.pavor('soco', .16, { delay: d, vel: .8, ate: .16 }); } })) return SND.cala(1, .3); this.mudo = 2.6;
  },
  /* ----- morte: o susto vem em hora que não dá para prever ----- */
  // pedaço da cena de cada um que serve de respiro entre os sustos [de, até]
  TRECHO: { geral: [1.2, 2.9], anjo: [0, 2], vampiro: [1.05, 2.9], cavaleiro: [.5, 2.6], lobisomem: [2.2, 3.05], gorgona: [.5, 2.6], bruxa: [.1, 1.75], noiva: [1.8, 3.05], carrasco: [.5, 2.6], sopravela: [1.3, 2.85], tecela: [.5, 2.35], sosia: [0, .84] },
  morte(k) {
    this.b = null; this.pos = 0; this.vista = (this.vista || 0) + 1; const tipo = this.vista === 1 ? 'golpe' : this.tira('morte', ['golpe', 'cena', 'escuro', 'duas']), F = this.figura(k), seg = this.TRECHO[MORTE.CENAS[k] ? k : 'geral'], r = this.r = { k, tipo, t: 0, F, seg, ini: 0, dur: 0, E: [], i: 0 }, L = (t, f) => r.E.push([t, f]), jf = () => this.tira('fatal', ['treme', 'bote', 'cima', 'lado']), escuro = () => { this.q = { luz: 0, k: 1, pr: 1 }; r.modo = 'breu'; }, bam = (jeito, d, v, depois) => { r.modo = 'bam'; SND.cala(0); this.bam(k, { jeito, d, v, k: 1, neg: true, fim: () => { escuro(); if (depois) depois(); } }); };
    document.body.classList.add('pavor'); SND.cala(0); escuro(); const folego = (t, lado) => L(t, () => SND.pavor('folego', .5, { lado, vel: .86 + RND() * .1 })), osso = () => { SND.pavor('osso1', 1); SND.pavor('soco', .55, { vel: .7 }); }; let z;
    if (tipo === 'golpe') { const a = .5 + RND.range(.5, .85), d = RND.range(1.2, 1.45); z = a + d; L(0, () => bam('bote', .46, 1, () => SND.pavor('zumbe', .06))); L(a, () => { r.modo = 'cena'; r.ini = a; r.dur = d; SND.cala(.55, .15); }); L(z, () => bam(jf(), .72, 1.1, osso)); z += .72; }
    else if (tipo === 'cena') { const d = RND.range(1.55, 2.25); L(0, () => { SND.pavor('soco', .8, { ate: .3 }); r.modo = 'cena'; r.ini = .28; r.dur = d; G.shake(1); }); L(.3, () => SND.cala(.5, .2)); folego(.55, RND() < .5 ? -.8 : .8); z = .28 + d; L(z, () => bam(jf(), .95, 1.1, osso)); z += .95; }
    else if (tipo === 'escuro') { const a = RND.range(.9, 1.5), e = RND.range(.35, .75); L(0, () => SND.pavor('osso0', .9)); folego(.35, -.85); L(a, () => { r.modo = 'olhos'; F.calmo = null; r.o = 0; SND.pavor('folego', .4, { lado: .3, vel: .7, ate: e }); }); z = a + e; L(z, () => bam(this.tira('fatal2', ['bote', 'treme']), 1, 1.15, osso)); z += 1; }
    else { const a = RND.range(2.35, 2.8); L(0, () => bam(this.tira('duas', ['lado', 'cima', 'dentro']), .5, .95, () => { osso(); SND.pavor('zumbe', .05); })); L(1.15, () => document.body.classList.add('pavor-txt')); L(a, () => { document.body.classList.remove('pavor-txt'); bam('treme', .8, 1.15, osso); }); z = a + .8; }
    r.z = z; L(Math.min(3.75, z + .22), () => document.body.classList.add('pavor-txt'));
  },
  cena(dt) { // o jogo dos olhos no escuro
    const r = this.r, F = r.F; r.o += dt; const q = this.q = { F, luz: 0, brasa: 1, k: 1, a: .03, d: F.q.d * (F.boca ? 2.1 : 2.6), rol: Math.sin(r.o * 2) * .06, br: .9, con: F.boca ? 5 : 2, zb: .02, vira: 1 }; if (!F.boca) q.luz = .1; this.pose(F, q, dt);
  },
  passoMorte(dt) {
    const r = this.r, c = MORTE.c; r.t += dt; while (r.i < r.E.length && r.t >= r.E[r.i][0]) r.E[r.i++][1](); if (r.modo === 'olhos' && !this.b) this.cena(dt);
    let alvo = r.seg[0]; if (r.modo === 'cena') { const u = clamp((r.t - r.ini) / r.dur); alvo = lerp(r.seg[0], r.seg[1], u); const n = Math.sin(r.t * 19) + Math.sin(r.t * 31 + 2) * .7; this.q = r.t < r.ini ? { luz: 0, k: 1, pr: 1 } : { luz: 0, k: CALM ? .4 : n > 1.25 ? .82 : .46, vig: 1, pr: 1 - smooth(0, .12, r.t - r.ini) }; } else if (r.t > r.ini + r.dur && r.ini) alvo = r.seg[1]; return alvo;
  },
  acaba() { if (!this.r) return; this.r = null; this.b = null; this.q = null; this.pos = 0; document.body.classList.remove('pavor', 'pavor-txt'); SND.cala(1, .8); },
  // deixa tudo pronto no começo da noite, um pouquinho por vez, para o susto não engasgar
  prepara() { const n = this.np = (this.np || 0) + 1; SND.cala(1); if (!G.opt.susto || !GFX.R) return; const L = [...new Set([...G.mons.map(m => m.k), ...(this.EXTRA || [])])].filter(k => this.CARAS[k] && !this.F[k]), passo = () => { if (n !== this.np) return; const k = L.shift(); if (!k) return; if (this.b || this.r || !this.on(k)) return void setTimeout(passo, 400); const F = this.figura(k); if (F) { const q0 = this.q; this.pose(F, { a: 1, d: F.q.d, luz: 1 }, .02); const R = GFX.R, t = this.mini || (this.mini = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 4 })), usa = f => { const w = R.getRenderTarget(); R.setRenderTarget(t); try { return f(); } finally { R.setRenderTarget(w); } };
      // a placa de vídeo prepara o desenho em segundo plano; só depois a cara é desenhada uma vez, bem pequena, para não engasgar na hora do susto
      const fim = () => { if (n !== this.np) return; if (!this.b && !this.r && this.on(k)) { const q1 = this.q; this.pose(F, { a: 1, d: F.q.d, luz: 1 }, .02); usa(() => R.render(this.S, this.C)); this.q = q1; } setTimeout(passo, 180); }; let p = null; try { if (R.compileAsync && R.extensions.has('KHR_parallel_shader_compile')) p = usa(() => R.compileAsync(this.S, this.C)); } catch (e) { p = null; } this.q = q0; if (p) p.then(fim, fim); else fim(); return; } setTimeout(passo, 180); }; setTimeout(passo, 600); }
});

/* ---------- ligações com o resto do jogo ---------- */
{ const r0 = GFX.render; GFX.render = function () { r0.call(this); PAVOR.desenha(); }; }
{ const s0 = G.startNight; G.startNight = function (...a) { const r = s0.apply(this, a); PAVOR.prepara(); return r; }; }
{ const h0 = G.hurt; G.hurt = function (n, k, dir) { const r = h0.call(this, n, k, dir); if (r && !this.dead) PAVOR.ataque(k, dir); return r; }; }
{ const c0 = MORTE.comeca; MORTE.comeca = function (k) { const on = PAVOR.on(k); if (on) SND.cala(0); c0.call(this, k); if (on && this.c) PAVOR.morte(k); else if (on) SND.cala(1, .3); }; }
{ const f0 = MORTE.fim; MORTE.fim = function () { f0.call(this); PAVOR.acaba(); }; }
// a cena antiga vira o respiro entre um susto e outro: quem manda no relógio dela é o pavor
{ const s0 = MORTE.step; MORTE.step = function (dt) { if (!PAVOR.r || !this.c) return s0.call(this, dt); const alvo = PAVOR.passoMorte(dt), r = PAVOR.r; let f = Math.max(0, alvo - this.c.t), n = 0; do { const q = Math.min(f, .05); s0.call(this, q); f -= q; } while (f > .001 && this.c && ++n < 90); if (!this.c) return; PAVOR.passo(dt); if (r.t > r.z) GFX.fx.fade = 1; }; }
{ const s0 = G.step; G.step = function (dt) { s0.call(this, dt); if (PAVOR.mudo > 0) PAVOR.mudo -= dt; if (!PAVOR.r) { if ((PAVOR.b || PAVOR.pos > 0) && (this.state !== 'noite' || !this.L)) { PAVOR.b = PAVOR.q = null; PAVOR.pos = 0; SND.cala(1, .3); } else PAVOR.passo(dt); } }; }
// o locutor não faz piada em cima do susto
{ const q0 = G.quip; G.quip = function (k) { if (PAVOR.mudo > 0 && k === 'dano') return; return q0.call(this, k); }; }
{ const d0 = UI.dead; UI.dead = function (k) { d0.call(this, k); if (PAVOR.on(k)) { $('#morte h2').textContent = 'Você morreu'; $('#morte p').textContent = ''; } }; }
// ataques que não passam pelo dano: mordida do Conde, cara colada, sapo e bolso roubado
{ const p0 = FEITICO.pega; FEITICO.pega = function (k, i, n) { const m = this.mord, c = this.cara, s = G.frog, r = p0.call(this, k, i, n); if (this.cara && !c) PAVOR.ataque('sopravela', null, { jeito: 'bote' }); else if (k === 'sapo' && G.frog > 0 && !(s > 0)) PAVOR.ataque('bruxa', null); return r; }; }
{ const s0 = G.steal; G.steal = function () { const it = s0.call(this); if (it) PAVOR.ataque('esqueleto', null, { d: .4 }); return it; }; }
{ const a0 = AVISOS.rb; AVISOS.rb = function (id, i, who) { const r = a0.call(this, id, i, who); if (who === NET.me) PAVOR.ataque('esqueleto', null, { d: .4 }); return r; }; }
addEventListener('load', () => GRITOS.prepara());
