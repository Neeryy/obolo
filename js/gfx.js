'use strict';
/* ===== Imagem: renderiza em baixa resolução e aplica contorno, brilho, retícula e cor ===== */
const GFX = {
  res: 720, fx: { hurt: 0, stone: 0, fade: 0, warp: 0, flash: 0, calm: 0 },
  init(canvas) {
    const R = this.R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.info.autoReset = false;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(72, 1.6, .05, 190); this.cam.rotation.order = 'YXZ'; this.scene.add(this.cam);
    this.hemi = new THREE.HemisphereLight('#fff', '#222', .5); this.scene.add(this.hemi);
    this.moon = new THREE.DirectionalLight('#fff', .5); this.moon.castShadow = true; const s = this.moon.shadow; s.mapSize.set(2048, 2048); s.camera.left = s.camera.bottom = -30; s.camera.right = s.camera.top = 30; s.camera.near = 1; s.camera.far = 120; s.bias = -.0012; s.normalBias = .06; this.scene.add(this.moon, this.moon.target);
    this.pool = []; for (let i = 0; i < 8; i++) { const l = new THREE.PointLight('#fff', 0, 15, 1.7); l.userData.k = 0; this.scene.add(l); this.pool.push(l); }
    this.spot = new THREE.SpotLight('#ffe0b0', 0, 26, .6, .75, .8); this.spot.castShadow = true; this.spot.shadow.mapSize.set(1536, 1536); this.spot.shadow.bias = -.002; this.spot.shadow.normalBias = .03; this.spot.shadow.camera.near = .3; this.cam.add(this.spot, this.spot.target); this.spot.position.set(-.22, -.12, .1); this.spot.target.position.set(0, -.05, -5);
    this.near = new THREE.PointLight('#ffb870', 0, 8, 1.6); this.cam.add(this.near); this.near.position.set(-.3, -.1, -.35);
    const V = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', Q = new THREE.PlaneGeometry(2, 2), mk = (f, U) => { const m = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: f, uniforms: U, depthTest: false, depthWrite: false }); const s = new THREE.Scene(); const q = new THREE.Mesh(Q, m); q.frustumCulled = false; s.add(q); return { s, m }; };
    this.oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const T = v => ({ value: v });
    this.bright = mk('varying vec2 u;uniform sampler2D c;uniform vec2 p;void main(){vec3 s=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec3 q=min(texture2D(c,u+vec2(i,j)*p*1.5).rgb,vec3(6.));float l=max(q.r,max(q.g,q.b));s+=q*smoothstep(.85,1.7,l);}gl_FragColor=vec4(s/9.,1.);}', { c: T(null), p: T(new THREE.Vector2()) });
    this.blur = mk('varying vec2 u;uniform sampler2D c;uniform vec2 p;void main(){vec3 s=texture2D(c,u).rgb*.2;s+=(texture2D(c,u+p*1.4).rgb+texture2D(c,u-p*1.4).rgb)*.2;s+=(texture2D(c,u+p*3.3).rgb+texture2D(c,u-p*3.3).rgb)*.13;s+=(texture2D(c,u+p*5.2).rgb+texture2D(c,u-p*5.2).rgb)*.07;gl_FragColor=vec4(s,1.);}', { c: T(null), p: T(new THREE.Vector2()) });
    this.post = mk(`varying vec2 u;uniform sampler2D c,d,b;uniform vec2 r;uniform float t,hurt,stone,fade,warp,flash,expo,frog;uniform vec3 moon,mc;uniform vec3 grade;
      float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
      float vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b2=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=vec2(h(i+g),h(i+g+7.7));float q=length(g+o-f);if(q<a){b2=a;a=q;}else if(q<b2)b2=q;}return b2-a;}
      float D(vec2 v){return texture2D(d,v).x;}
      void main(){vec2 v=(floor(u*r)+.5)/r,px=1./r;vec2 q=v-.5;float rr=length(q*vec2(1.25,1.));
      if(warp>0.){float a=warp*3.5*(1.-smoothstep(0.,.8,rr));q=mat2(cos(a),-sin(a),sin(a),cos(a))*q*(1.-warp*.6);v=q+.5;}
      v+=vec2(sin(v.y*30.+t*8.),0.)*hurt*.004;vec3 k=texture2D(c,v).rgb;k.r=mix(k.r,texture2D(c,v+q*.012*(hurt+.12)).r,.8);k.b=mix(k.b,texture2D(c,v-q*.012*(hurt+.12)).b,.8);
      float z=D(v),zl=1./max(1e-5,1.-z);float e=abs(D(v+vec2(px.x,0.))+D(v-vec2(px.x,0.))-2.*z)+abs(D(v+vec2(0.,px.y))+D(v-vec2(0.,px.y))-2.*z);e=smoothstep(.035,.12,e*zl)*step(z,.9999);float dist=.05*zl;e*=exp(-dist*.055);k*=1.-e*.72;
      if(z<.9999){float d2=.05*zl,ra=clamp(r.y*.62/d2,3.,46.),ao=0.;float an=h(floor(v*r))*6.283;for(int i=0;i<6;i++){float f=(float(i)+.5)/6.;an+=2.4;vec2 o=vec2(cos(an),sin(an))*ra*f/r;float q2=(D(v+o)+D(v-o))*.5;float dz=(z-q2)*d2*d2/.05;ao+=smoothstep(.012,.2,dz)*(1.-smoothstep(.5,1.5,dz));}k*=1.-ao/6.*.95*exp(-d2*.03);}
      if(moon.z>0.){vec2 s=v,dl=(moon.xy-v)/14.;float ry=0.;for(int i=0;i<14;i++){s+=dl;ry+=step(.99995,D(s))*step(0.,s.x)*step(s.x,1.)*step(0.,s.y)*step(s.y,1.)*(1.-float(i)/18.);}float md=length((v-moon.xy)*vec2(r.x/r.y,1.));k+=mc*ry/14.*exp(-md*2.1)*.42*moon.z;}
      k+=texture2D(b,v).rgb*.75;k*=expo;k=k*(1.+k*.09)/(1.+k*.62);k*=grade*1.32;float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,1.14);
      if(stone>0.){float cr=vor(q*9.+3.);float w=smoothstep(1.-stone,1.35-stone,rr*1.25+.12);vec3 s=vec3(l*.9+.06)*vec3(.95,1.02,.96);s*=mix(1.,smoothstep(.0,.07,cr),step(.02,w));k=mix(k,s,clamp(w*1.6+stone*.35,0.,1.));}
      k=pow(max(k,0.),vec3(1./2.2));k*=1.-smoothstep(.42,.98,rr)*.62;if(frog>0.){k=mix(k,k*vec3(.72,1.25,.6)+vec3(0.,.03,0.),frog);k*=1.-frog*smoothstep(.34,.52,rr)*.8;}k=mix(k,vec3(.62,.03,.05),hurt*smoothstep(.15,.75,rr)*.85);
      k+=(h(v*r+fract(t)*91.)-.5)*.035;vec2 m=mod(floor(u*r),4.);float by=fract((m.x*2.+m.y*3.)*.25+m.x*m.y*.3125);k=floor(k*44.+by*.9)/44.;
      k=mix(k,vec3(1.,.93,.75),flash);k*=1.-fade;gl_FragColor=vec4(k,1.);}`, { c: T(null), d: T(null), b: T(null), r: T(new THREE.Vector2()), t: TIME, hurt: T(0), stone: T(0), fade: T(0), warp: T(0), flash: T(0), expo: T(1.5), frog: T(0), moon: T(new V3()), mc: T(new THREE.Color()), grade: T(new V3(1, 1, 1)) });
    this.size(); addEventListener('resize', () => this.size());
  },
  size() {
    const w = innerWidth || 1280, h = innerHeight || 720; this.R.setPixelRatio(1); const H = Math.max(200, Math.round(Math.min(this.res, h) * (this.k || 1))), W = Math.max(2, Math.round(H * w / h)); this.R.setSize(W, H, false);
    for (const k of ['rt', 'b1', 'b2']) this[k] && this[k].dispose(); const o = { type: THREE.HalfFloatType, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter };
    this.rt = new THREE.WebGLRenderTarget(W, H, o); this.rt.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); const bw = Math.max(1, W >> 2), bh = Math.max(1, H >> 2); this.b1 = new THREE.WebGLRenderTarget(bw, bh, { ...o, depthBuffer: false }); this.b2 = new THREE.WebGLRenderTarget(bw, bh, { ...o, depthBuffer: false });
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.post.m.uniforms.r.value.set(W, H); this.W = W; this.H = H;
  },
  // resolução automática: se o computador não aguenta, desenha com um pouco menos de pixels e volta ao normal quando sobra fôlego
  adapta(ms, ok) { const A = this.ad || (this.ad = { t: 0, n: 0, s: 0, cool: 0, lv: 0, fail: 0, w: 0 }); if (!ok || document.hidden) { A.w = 3000; A.t = A.s = A.n = A.q = 0; return; } if (A.w > 0) { A.w -= ms; return; } if (ms > 250) return; A.s += ms; A.q = (A.q || 0) + ms * ms; A.n++; A.t += ms; A.cool -= ms; if (A.t < 2000) return;
    const avg = A.s / A.n, dp = Math.sqrt(Math.max(0, A.q / A.n - avg * avg)); A.t = A.s = A.n = A.q = 0; const trava = dp < 1.2 && Math.abs(avg - 1000 / Math.round(1000 / avg)) < 1.2 && avg > 25; // tela travada em 30 quadros por economia de bateria: não é falta de força
    if (avg > 21 && A.lv < 3 && !trava) { A.lv++; A.cool = Math.min(120000, 20000 * ++A.fail); } else if (avg < 17.5 && A.lv > 0 && A.cool <= 0) { A.lv--; A.cool = 6000; } else return; this.k = [1, .85, .72, .6][A.lv]; A.w = 1500; this.size(); },
  biome(B) { const esc = B.risco ? .11 : .85; this.scene.fog = new THREE.FogExp2(new THREE.Color(B.fog).multiplyScalar(B.risco ? .32 : .9), B.dens * (B.risco ? 1.22 : 1)); this.hemi.color.set(B.hemi[0]); this.hemi.groundColor.set(B.hemi[1]); this.hemi.intensity = B.hemi[2] * esc; this.moon.color.set(B.moon[0]); this.moon.intensity = B.moon[1] * (B.risco ? .3 : .9); this.post.m.uniforms.expo.value = B.risco ? 1.2 : 1.5; this.post.m.uniforms.grade.value.set(...B.grade); this.B = B; this.post.m.uniforms.mc.value.set(B.moon[0]).multiplyScalar(B.raio || 1); },
  tint(c) { if (c) { this.spot.color.set(c[1]); this.near.color.set(c[2]); } },
  lights(L, dt, p) { // as 8 luzes mais próximas acompanham o jogador
    const A = L.lamps; for (const l of A) l.d = (l.x - p.x) ** 2 + (l.z - p.z) ** 2; const S = [...A].sort((a, b) => a.d - b.d).slice(0, 8); for (const l of this.pool) if (l.userData.src && !S.includes(l.userData.src)) { l.userData.k -= dt * 5; if (l.userData.k <= 0) { l.userData.src = null; l.intensity = 0; } }
    for (const s of S) if (!this.pool.some(l => l.userData.src === s)) { const f = this.pool.find(l => !l.userData.src); if (f) { f.userData.src = s; f.userData.k = 0; } }
    for (const l of this.pool) { const s = l.userData.src; if (!s) continue; if (S.includes(s)) l.userData.k = Math.min(1, l.userData.k + dt * 4); l.position.set(s.x, s.y, s.z); l.color.copy(s.c); const f = s.steady ? 1 : .86 + Math.sin(TIME.value * 11 + s.x * 3) * .07 + Math.sin(TIME.value * 23 + s.z) * .07; l.intensity = s.k * 1.45 * l.userData.k * f * (s.on === false || this.blackout > 0 ? 0 : 1); l.distance = 12 + s.k * .6; }
    const m = this.moon, Q = this.mq || (this.mq = { r: new THREE.Matrix4().lookAt(new V3(-25, 32, -38), new V3(), new V3(0, 1, 0)), i: new THREE.Matrix4(), v: new V3(), n: 0 }); if (!Q.n) Q.i.copy(Q.r).invert();
    // sombra da lua: o centro anda em passos do tamanho de um pixel da sombra (não treme) e ela é redesenhada um quadro sim, um não
    m.shadow.autoUpdate = false; if (!(Q.n++ & 1)) { const tx = 60 / m.shadow.mapSize.x, v = Q.v.set(p.x, 0, p.z).applyMatrix4(Q.i); v.x = Math.round(v.x / tx) * tx; v.y = Math.round(v.y / tx) * tx; v.applyMatrix4(Q.r); m.target.position.copy(v); m.position.set(v.x - 25, v.y + 32, v.z - 38); m.shadow.needsUpdate = true; } if (L.dust) L.dust.material.uniforms.e.value.copy(this.cam.position); if (L.sky) L.sky.position.copy(this.cam.position);
  },
  render() { // lanterna apagada não redesenha a sombra dela
    const R = this.R, P = this.post.m.uniforms, f = this.fx, q = (s, t) => { R.setRenderTarget(t); R.render(s.s, this.oc); }; R.info.reset();
    this.spot.shadow.autoUpdate = this.spot.intensity > .01; R.setRenderTarget(this.rt); R.render(this.scene, this.cam); const B = this.bright.m.uniforms, U = this.blur.m.uniforms; B.c.value = this.rt.texture; B.p.value.set(1 / this.W, 1 / this.H); q(this.bright, this.b1);
    U.c.value = this.b1.texture; U.p.value.set(1 / this.b1.width, 0); q(this.blur, this.b2); U.c.value = this.b2.texture; U.p.value.set(0, 1 / this.b1.height); q(this.blur, this.b1); U.c.value = this.b1.texture; U.p.value.set(2 / this.b1.width, 0); q(this.blur, this.b2); U.c.value = this.b2.texture; U.p.value.set(0, 2 / this.b1.height); q(this.blur, this.b1);
    P.c.value = this.rt.texture; P.d.value = this.rt.depthTexture; P.b.value = this.b1.texture; for (const k of ['hurt', 'stone', 'fade', 'warp', 'flash', 'frog']) P[k].value = f[k] || 0; const M = this.mv || (this.mv = new V3()); M.set(-.42, .36, -.83).normalize().multiplyScalar(80).add(this.cam.position).project(this.cam); P.moon.value.set(M.x * .5 + .5, M.y * .5 + .5, this.rays && M.z < 1 && Math.abs(M.x) < 1.5 && Math.abs(M.y) < 1.6 ? 1 : 0); q(this.post, null);
  },
  // miniaturas dos modelos para a mochila, a loja e o grimório
  thumb(obj, S = 112, ang = .5, extra, focus) {
    const s = new THREE.Scene(); s.add(obj); if (extra) s.add(extra); s.add(new THREE.HemisphereLight('#cfc4ff', '#4a3428', 1.7)); const d = new THREE.DirectionalLight('#ffe2b8', 3.6); d.position.set(2, 3, 4); s.add(d); const d2 = new THREE.DirectionalLight('#58d8c8', 2); d2.position.set(-3, 1, -3); s.add(d2);
    obj.updateMatrixWorld(true); const bx = new THREE.Box3().setFromObject(obj), c = bx.getCenter(new V3()), z = bx.getSize(new V3()).length(); if (focus) { c.set(0, bx.min.y + (bx.max.y - bx.min.y) * focus[0], 0); if (focus[2]) c.z = focus[2]; } const D = z * (focus ? focus[1] : 1.62), cam = new THREE.PerspectiveCamera(34, 1, .01, 100); cam.position.set(c.x + Math.sin(ang) * D, c.y + D * .16, c.z + Math.cos(ang) * D); cam.lookAt(c);
    const rt = new THREE.WebGLRenderTarget(S, S, { samples: 4 }), R = this.R, a = R.getClearAlpha(); R.setClearColor(0, 0); R.setRenderTarget(rt); R.clear(); R.render(s, cam); const px = new Uint8Array(S * S * 4); R.readRenderTargetPixels(rt, 0, 0, S, S, px); R.setRenderTarget(null); R.setClearColor(0, a); rt.dispose();
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), im = x.createImageData(S, S); for (let y = 0; y < S; y++) for (let i = 0; i < S; i++) { const A = ((S - 1 - y) * S + i) * 4, B = (y * S + i) * 4, al = px[A + 3]; for (let k = 0; k < 3; k++) im.data[B + k] = 255 * Math.pow(px[A + k] / 255, 1 / 2.2); im.data[B + 3] = al; } x.putImageData(im, 0, 0); s.remove(obj); if (extra) s.remove(extra); return cv.toDataURL();
  }
};
