'use strict';
/* ===== Ambiente: lugares, céu, água, chamas, poeira, névoa e fachos de luz ===== */
const CELL = 3.4, C2_ = CELL / 2, DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const FLOOR = 0, SOLID = 1, BOAT = 2, WATER = 3;
const BIOMES = {
  academia: { nome: 'Academia Santa Vassoura', sub: 'Escola de bruxaria fechada pela vigilância sanitária', risco: 1, mult: 1, mon: ['anjo', 'bruxa'], fog: '#241a35', dens: .036, hemi: ['#9a90e0', '#4a2c3a', .9], moon: ['#93a5ff', .5], sky: ['#0c0a1c', '#3a2a5a', '#7a5a8a'], water: ['#0d2a30', '#3fb0a0'], grade: [1.02, .97, 1.08], dust: '#ffd9a0', lamp: '#ff9a48' },
  vale: { nome: 'Vale do Pescoço', sub: 'Vilarejo pacato, tirando o cavaleiro', risco: 2, mult: 1.25, raio: .4, mon: ['cavaleiro', 'lobisomem'], fog: '#5a3426', dens: .03, hemi: ['#c88a78', '#34263c', .66], moon: ['#ffb070', .9], sky: ['#1f1428', '#7a3a2a', '#e08a3a'], water: ['#1c2426', '#c07a3a'], grade: [1.1, .98, .88], dust: '#e07a2a', lamp: '#ffb04a' },
  ilha: { nome: 'Ilha da Górgona', sub: 'Ruínas gregas com vista para um naufrágio', risco: 3, mult: 1.5, mon: ['gorgona', 'esqueleto'], fog: '#1c4a50', dens: .027, hemi: ['#7ad0d0', '#4a3f30', .66], moon: ['#d8f0ff', 1.15], sky: ['#081a28', '#1c5a64', '#7ac0a8'], water: ['#0a3038', '#7ae0d0'], grade: [.95, 1.04, 1.02], dust: '#c0fff0', lamp: '#4affd0' },
  castelo: { nome: 'Castelo Purpurina', sub: 'Residência de inverno do Conde. Traga casaco', risco: 4, mult: 1.8, trava: 1, mon: ['vampiro', 'noiva'], fog: '#26304a', dens: .031, hemi: ['#8fb0e8', '#442838', .9], moon: ['#c4dcff', .8], sky: ['#0a1020', '#2a3a5c', '#7a93b8'], water: ['#0e1c30', '#8fb8e0'], grade: [1.0, .98, 1.07], dust: '#f4f8ff', lamp: '#ff9a5a' },
  porto: { nome: 'Porto dos Afogados', sub: 'Aqui ninguém pede nota fiscal', risco: 0, mult: 1, raio: .55, mon: [], fog: '#5a2236', dens: .02, hemi: ['#e8886a', '#2a1838', .85], moon: ['#ffb489', 1.3], sky: ['#1a0c1a', '#5a1c38', '#f0784a'], water: ['#2a1024', '#e8705a'], grade: [1.06, .97, 1.0], dust: '#ffb080', lamp: '#ffa850' }
};
const LUGARES = ['academia', 'vale', 'ilha', 'castelo'];

/* chão, parede e teto: usam os mesmos materiais das peças (js/forma.js). A posição na textura sai da posição no mundo,
   então pedra e tábua continuam de uma célula para a outra. Cada nome diz o material e o tom. */
const SUPERF = {
  stone: ['blocos', .112, .083, .145], panel: ['painel', .25, .25, .25], planks: ['tabuas', .086, .035, .0165], flag: ['lajes', .073, .064, .096], leaves: ['folhasec', .066, .043, .022], dirt: ['terra', .07, .045, .031], marble: ['cantaria', .43, .38, .29],
  mosaic: ['mosaico', .3, .31, .33], sand: ['areia', .32, .255, .155], dark: ['cantaria', .048, .06, .1], crimson: ['carmim', .25, .25, .25], checker: ['xadrez', .215, .245, .285], darkflag: ['lajes', .036, .043, .063], snow: ['neve', .47, .55, .67], grass: ['grama', .034, .05, .036], plaster: ['reboco', .23, .168, .115], cobble: ['calcada', .084, .06, .072]
};
class Superf {
  constructor() { this.P = new Monte(Float32Array, 1536); this.N = new Monte(Int8Array, 1536); this.C = new Monte(Uint8Array, 2048); this.U = new Monte(Int16Array, 1024); this.nq = 0; }
  // P: 4 cantos; uv: só para os que têm desenho certo no lugar (mosaico, papel de parede); cs: claro e escuro de cada canto
  quad(tex, P, n, uv, cs) {
    const S = SUPERF[tex], lay = CAMADA[S[0]], L = MATS[S[0]][0], k = this.nq * 4, A = this.P.cabe(12), B = this.N.cabe(12), C = this.C.cabe(16), U = this.U.cabe(8), fixo = lay === CAMADA.mosaico || lay === CAMADA.painel || lay === CAMADA.carmim, ch = Math.abs(n[1]) > .5, ax = Math.abs(n[0]) > Math.abs(n[2]), q = []; let u0 = 1e9, v0 = 1e9;
    for (let i = 0; i < 4; i++) { const p = P[i], u = fixo ? uv[i][0] : (ch ? p[0] : ax ? p[2] : p[0]) / L, v = fixo ? uv[i][1] : (ch ? -p[2] : p[1]) / L; q.push(u, v); u0 = Math.min(u0, u); v0 = Math.min(v0, v); } u0 = Math.floor(u0 + 1e-4); v0 = Math.floor(v0 + 1e-4);
    for (let i = 0; i < 4; i++) { const p = P[i], m = ch && n[1] > 0 && !fixo ? 1 + .13 * Math.sin(p[0] * .31 + 1.3 * Math.sin(p[2] * .23)) * Math.sin(p[2] * .37 + p[0] * .11) : 1, c = cs[i] * m * 1.06; for (let j = 0; j < 3; j++) { A[k * 3 + i * 3 + j] = p[j]; B[k * 3 + i * 3 + j] = Math.round(n[j] * 127); C[k * 4 + i * 4 + j] = Math.min(255, Math.sqrt(Math.min(1, c * S[j + 1] / 1.25)) * 255 + .5); } C[k * 4 + i * 4 + 3] = lay; U[k * 2 + i * 2] = Math.round((q[i * 2] - u0) * 1023.97); U[k * 2 + i * 2 + 1] = Math.round((q[i * 2 + 1] - v0) * 1023.97); }
    this.P.n += 12; this.N.n += 12; this.C.n += 16; this.U.n += 8; this.nq++;
  }
  mesh() {
    const n = this.nq * 4, g = new THREE.BufferGeometry(), I = new (n < 65535 ? Uint16Array : Uint32Array)(this.nq * 6); for (let i = 0; i < this.nq; i++) I.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
    g.setAttribute('position', new THREE.BufferAttribute(this.P.a.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.N.a.slice(0, n * 3), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(this.C.a.slice(0, n * 4), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(this.U.a.slice(0, n * 2), 2, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); const m = new THREE.Mesh(g, MAT.chao); m.receiveShadow = m.castShadow = true; return m;
  }
}

/* --- céu, água, chamas e poeira --- */
const TIME = { value: 0 };
function makeSky(B) {
  const c = new THREE.Mesh(new THREE.SphereGeometry(150, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(B.sky[0]) }, b: { value: new THREE.Color(B.sky[1]) }, c: { value: new THREE.Color(B.sky[2]) }, m: { value: new THREE.Color(B.moon[0]) }, t: TIME, luaK: { value: B.lua || 1 } },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 a,b,c,m;uniform float t,luaK;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){vec3 v=normalize(d);float y=v.y;vec3 k=mix(c,b,smoothstep(-.02,.16,y));k=mix(k,a,smoothstep(.12,.6,y));vec2 q=v.xz/(abs(y)+.18);float cl=n(q*1.6+t*.02)*.6+n(q*3.7-t*.03)*.3+n(q*8.)*.12;cl=smoothstep(.5,.85,cl)*smoothstep(0.,.2,y);
    vec3 md=normalize(vec3(-.42,.36,-.83));float r=dot(v,md);float disc=smoothstep(1.-.0055*luaK*luaK,1.-.0045*luaK*luaK,r);float cr=n(v.xy*46.)*.35;vec3 st=vec3(step(.9972,h(floor(v.xy*190.)+floor(v.z*7.))))*smoothstep(.15,.5,y);k+=st*.7*(1.-cl);k+=m*(pow(max(r,0.),60.)*.5+pow(max(r,0.),7.)*.13);k=mix(k,m*(1.9-cr*1.6),disc);k=mix(k,mix(b,c,.55)*.9+m*pow(max(r,0.),12.)*.4,cl*.7);k*=smoothstep(-.28,-.1,y);gl_FragColor=vec4(k,1.);}` }));
  return c; // abaixo do horizonte o céu é escuro: uma fresta no piso não vira ponto de luz
}
function makeWater(B, y) {
  const w = new THREE.Mesh(new THREE.PlaneGeometry(320, 320).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ fog: false, uniforms: { t: TIME, a: { value: new THREE.Color(B.water[0]) }, b: { value: new THREE.Color(B.water[1]) }, f: { value: new THREE.Color(B.fog) }, m: { value: new THREE.Color(B.moon[0]) }, k: { value: B.dens } },
    vertexShader: 'varying vec3 w;varying float z;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;vec4 v=viewMatrix*q;z=-v.z;gl_Position=projectionMatrix*v;}',
    fragmentShader: `varying vec3 w;varying float z;uniform float t,k;uniform vec3 a,b,f,m;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}vec3 n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f),q=6.*f*(1.-f);float a=h(i),b=h(i+vec2(1,0)),c=h(i+vec2(0,1)),e=h(i+1.);return vec3(mix(mix(a,b,u.x),mix(c,e,u.x),u.y),q*(vec2(b-a,c-a)+(a-b-c+e)*u.yx));} // valor e inclinação de uma vez só
    void main(){float d=max(0.,z),fo=1.-exp(-k*k*z*z*.6);if(fo>.985){gl_FragColor=vec4(f,1.);return;}vec2 p=w.xz;vec3 W=n(p*.15+t*.045);p+=(W.xx-W.zy*.6)*1.7;float k1=1./(1.+d*.035);vec3 A=n(p*.42+vec2(t*.16,t*.09)),B=n(p*.95+vec2(-t*.21,t*.17)),D=n(p*2.6+vec2(t*.35,-t*.28));float h0=A.x+B.x*.5;vec2 g=A.yz*.42+B.yz*.48+D.yz*1.7*k1;
    vec3 N=normalize(vec3(-g.x*.75*k1,1.,-g.y*.75*k1)),E=normalize(cameraPosition-w);float F=1.-max(dot(N,E),0.);F*=F;F*=F;vec3 L=normalize(vec3(-.42,.34,-.83)),R=reflect(-E,N);
    vec3 c=mix(a*.42,a*1.2,W.x*.5+h0*.42);c=mix(c,f*1.05+b*.05,clamp(F*1.1,0.,.8));float hh=max(0.,h0-.78);c+=b*hh*hh*.75;float cr=smoothstep(.05,0.,abs(h0-1.02+D.x*.1))*smoothstep(.45,.8,1.-W.x);c+=mix(b,vec3(.8),.35)*cr*.3*k1;
    float sp=max(dot(R,L),0.);c+=m*(pow(sp,220.)*2.2+pow(sp,28.)*.16);gl_FragColor=vec4(mix(c,f,fo),1.);}` }));
  w.position.y = y; return w;
}
function makeFlames(list) { // chamas e halos: quadradinhos virados para a câmera
  const g = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1); g.index = pl.index; g.attributes.position = pl.attributes.position; g.attributes.uv = pl.attributes.uv; g.instanceCount = list.length;
  const P = [], C = []; for (const f of list) { P.push(f.x, f.y, f.z, f.s); const c = new THREE.Color(f.c); C.push(c.r, c.g, c.b, f.k); }
  g.setAttribute('o', new THREE.InstancedBufferAttribute(new Float32Array(P), 4)); g.setAttribute('k', new THREE.InstancedBufferAttribute(new Float32Array(C), 4));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: { t: TIME, d: { value: .03 } },
    vertexShader: 'attribute vec4 o,k;varying vec2 u;varying vec4 c;varying float s,z;void main(){u=uv*2.-1.;c=k;s=o.x*3.1+o.z*1.7;vec4 v=modelViewMatrix*vec4(o.xyz,1.);z=-v.z;v.xy+=position.xy*o.w;gl_Position=projectionMatrix*v;}',
    fragmentShader: `varying vec2 u;varying vec4 c;varying float s,z;uniform float t,d;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){float fo=exp(-d*d*z*z*.5);if(c.a>.5){float r=length(u);float f=pow(max(0.,1.-r),2.2)*(.85+.15*sin(t*9.+s));gl_FragColor=vec4(c.rgb*f*.34*fo,1.);}else{vec2 p=u;p.x+=(n(vec2(s+p.y*1.6-t*3.2,s))-.5)*.7*(p.y+1.)*.5;float w=mix(.5,.02,smoothstep(-.8,.85,p.y))*smoothstep(-1.,-.65,p.y);float f=smoothstep(w,w*.25,abs(p.x));vec3 q=mix(c.rgb*1.5,vec3(3.2,2.8,1.9),smoothstep(w*.55,0.,abs(p.x))*smoothstep(.3,-.6,p.y));gl_FragColor=vec4(q*f*fo*1.5,1.);}}` }));
  m.frustumCulled = false; return m;
}
function makeDust(col, fall) {
  const N = 260, g = new THREE.BufferGeometry(), p = new Float32Array(N * 3), r = RNG(9); for (let i = 0; i < N * 3; i++) p[i] = r(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: TIME, c: { value: new THREE.Color(col) }, e: { value: new V3() }, w: { value: fall } },
    vertexShader: 'uniform float t,w;uniform vec3 e;varying float a;void main(){vec3 L=vec3(22.,8.,22.);vec3 v=vec3(sin(t*.3+position.y*40.)*.6+t*w*.5,-t*w,cos(t*.23+position.x*50.)*.6);vec3 q=mod(position*L+v-e+L*.5,L)-L*.5+e;vec4 k=viewMatrix*vec4(q,1.);a=smoothstep(11.,5.,-k.z)*smoothstep(.5,1.4,-k.z)*(.5+.5*sin(t*2.+position.z*60.));gl_PointSize=mix(2.,3.4,w)*(1.+3./max(1.,-k.z));gl_Position=projectionMatrix*k;}',
    fragmentShader: 'varying float a;uniform vec3 c;void main(){gl_FragColor=vec4(c,a*.6);}' })); m.frustumCulled = false; return m;
}
// névoa rasteira: dois tapetes de ruído perto do chão
// salas com abismo: a névoa do chão some ali, senão o buraco parece um lago (js/abismo.js)
const ABIS_U = { abR: { value: Array.from({ length: 6 }, () => new THREE.Vector4(9999, 9999, 0, 0)) } }, ABIS_GL = 'uniform vec4 abR[6];float fAb(vec2 p){float k=1.;for(int i=0;i<6;i++){vec2 e=abs(p-abR[i].xy)-abR[i].zw;k*=.03+.97*smoothstep(-1.6,.2,max(e.x,e.y));}return k;}';
function makeMist(B, W, D, k = 1) {
  const G = new THREE.Group(); for (const [y, a] of [[.18, .5], [.62, .3]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: { t: TIME, c: { value: new THREE.Color(B.fog).lerp(new THREE.Color(B.moon[0]), .35) }, a: { value: a * k }, d: { value: B.dens }, ...ABIS_U },
    vertexShader: 'varying vec3 w;varying float z;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;vec4 v=viewMatrix*q;z=-v.z;gl_Position=projectionMatrix*v;}',
    fragmentShader: `varying vec3 w;varying float z;uniform float t,a,d;uniform vec3 c;${ABIS_GL}float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){vec2 p=w.xz;float q=n(p*.16+vec2(t*.07,t*.03))*.6+n(p*.42-vec2(t*.09,-t*.05))*.4;q=smoothstep(.42,.85,q);q*=fAb(w.xz);gl_FragColor=vec4(c,q*a*smoothstep(.6,4.,z)*exp(-d*d*z*z));}` })); m.position.y = y; m.renderOrder = 2; G.add(m); } return G;
}
// fachos de luar que entram pelas janelas
class Shafts {
  constructor() { this.p = []; this.a = []; }
  add(b, y, w, h) { const T = (x, yy, z) => b.at(x, yy, z), top = y + h / 2, bot = y - h / 2, L = 4.6, dn = 3.4, A = [T(-w / 2, bot, .1), T(w / 2, bot, .1), T(w / 2, top, .1), T(-w / 2, top, .1)], B = [T(-w * .75, bot - dn, L), T(w * .75, bot - dn, L), T(w * .75, top - dn, L), T(-w * .75, top - dn, L)]; for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]]) { const q = i === 0 && j === 2 ? [A[0], A[2], B[2], B[0]] : [A[i], A[j], B[j], B[i]]; for (const k of [0, 1, 2, 0, 2, 3]) { this.p.push(q[k].x, q[k].y, q[k].z); this.a.push(k < 2 ? 1 : 0); } } }
  mesh(col) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(this.a, 1)); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, uniforms: { c: { value: new THREE.Color(col) }, t: TIME }, vertexShader: 'attribute float a;varying float v,z;varying vec3 w;void main(){v=a;w=position;vec4 q=modelViewMatrix*vec4(position,1.);z=-q.z;gl_Position=projectionMatrix*q;}', fragmentShader: 'uniform vec3 c;uniform float t;varying float v,z;varying vec3 w;void main(){float s=.75+.25*sin(w.x*3.1+w.z*2.3+t*.5);gl_FragColor=vec4(c*v*v*.075*s*smoothstep(.3,2.5,z),1.);}' })); m.renderOrder = 3; return m; }
}
