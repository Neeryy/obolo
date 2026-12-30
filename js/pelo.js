'use strict';
/* ===== Pelo de verdade e baba do Lobisomem =====
   Pelo: cada fio é uma fita fina e curva que nasce na pele, segue o penteado do corpo (modelos/lobisomem_pelo.json: comprimento,
   direção e cor em cada ponto da pele) e se junta com os vizinhos em mechas. Tudo sai de uma vez só na placa de vídeo.
   A ponta usa os ossos um instante atrasados: por isso o pelo balança quando ele anda, corre ou vira a cabeça.
   De longe entram menos fios, mais grossos. Baba: ver BABA, no fim. O jeito de agir dele continua em monsters.js. */
const PELO = {
  COR: .95, SUSTO: 1.5, DENS: 1.7, G: null,
  LADO: 3, // gomos de cada fio visto de perto (de longe são 2)

  /* ---------- onde nasce cada fio ---------- */
  largo: L => .0009 + L * .0185, // largura do fio na raiz, pelo comprimento
  MAX: [92000, 34000], // teto de fios: corpo e rosto (cada modelo pode trazer o seu)
  QUEM: ['lobisomem', 'vampiro', 'condefera', 'bruxa', 'noiva', 'tecela'], // quem tem pelo, cabelo ou pluma de fio
  planta(D) {
    const J = D.pelo, g = D.g, P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, jc = J.c, jd = J.d, jk = J.k, jw = J.w, no = ['cabeca', 'mandibula'].map(n => D.H.ossos.findIndex(b => b.n === n)), nt = I.length / 3, Q = new Float32Array(nt), ro = new Uint8Array(nt), so = [0, 0];
    let sd = 7; const r = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    for (let t = 0; t < nt; t++) { // quantos fios cabem em cada triângulo
      const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2], la = jc[a], lb = jc[b], lc = jc[c]; if (la + lb + lc < 6 || (la < 2) + (lb < 2) + (lc < 2) > 1) continue;
      const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2], ar = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2, L = (la + lb + lc) / 765 * J.mx, w = ro[t] = (si[a * 4] === no[0] || si[a * 4] === no[1]) && L < .034 ? 1 : 0; so[w] += Q[t] = ar * this.DENS / (this.largo(L) * Math.max(L, .008) * .6);
    }
    return [0, 1].map(w => {
      const f = Math.min(1, (J.max || this.MAX)[w] / so[w]), T = []; for (let t = 0; t < nt; t++) if (ro[t] === w && Q[t]) for (let n = Math.floor(Q[t] * f + r()); n > 0; n--) T.push(t); for (let i = T.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = T[i]; T[i] = T[j]; T[j] = t; } // na ordem sorteada, qualquer pedaço da lista cobre o corpo por igual
      const n = T.length, fA = new Float32Array(n * 4), fB = new Int8Array(n * 4), fL = new Uint8Array(n * 4), fC = new Int8Array(n * 4), fD = new Int8Array(n * 4), fE = new Uint8Array(n * 4), fO = new Uint8Array(n * 4), fP = new Uint8Array(n * 4), X = new Float32Array(n * 3), M = new Float32Array(n), E = new Float32Array(n * 3), S3 = new Float32Array(n), mL = 255 / J.mx / 1.3;
      for (let i = 0; i < n; i++) {
        const t = T[i], a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2], i4 = i * 4, i3 = i * 3; let v = r(), q = r(); if (v + q > 1) { v = 1 - v; q = 1 - q; } const u = 1 - v - q, s0 = r(), s1 = r(), s2 = r(), s3 = r(), L = Math.max(.004, (jc[a] * u + jc[b] * v + jc[c] * q) / 255 * J.mx) * (.6 + s1 * s1 * .75), m = u > v && u > q ? a : v > q ? b : c;
        const x = P[a * 3] * u + P[b * 3] * v + P[c * 3] * q, y = P[a * 3 + 1] * u + P[b * 3 + 1] * v + P[c * 3 + 1] * q, z = P[a * 3 + 2] * u + P[b * 3 + 2] * v + P[c * 3 + 2] * q; let dx = jd[a * 3] * u + jd[b * 3] * v + jd[c * 3] * q, dy = jd[a * 3 + 1] * u + jd[b * 3 + 1] * v + jd[c * 3 + 1] * q, dz = jd[a * 3 + 2] * u + jd[b * 3 + 2] * v + jd[c * 3 + 2] * q, l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
        dx = dx / l + (s2 - .5) * .22; dy = dy / l + (s3 - .5) * .22; dz = dz / l + (s0 - .5) * .22; l = Math.sqrt(dx * dx + dy * dy + dz * dz); dx /= l; dy /= l; dz /= l; let nx = N[a * 4] * u + N[b * 4] * v + N[c * 4] * q, ny = N[a * 4 + 1] * u + N[b * 4 + 1] * v + N[c * 4 + 1] * q, nz = N[a * 4 + 2] * u + N[b * 4 + 2] * v + N[c * 4 + 2] * q; l = 127 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        fA[i4] = x; fA[i4 + 1] = y; fA[i4 + 2] = z; fA[i4 + 3] = s0; fB[i4] = dx * 127; fB[i4 + 1] = dy * 127; fB[i4 + 2] = dz * 127; fC[i4] = nx * l; fC[i4 + 1] = ny * l; fC[i4 + 2] = nz * l; M[i] = L; S3[i] = r(); X[i3] = x + dx * L; X[i3 + 1] = y + dy * L; X[i3 + 2] = z + dz * L;
        fL[i4] = Math.min(255, L * mL); fL[i4 + 1] = jw[a] * u + jw[b] * v + jw[c] * q; fL[i4 + 2] = s1 * 255; fL[i4 + 3] = s3 * 255; const br = (.74 + s2 * .46) * (s3 > .93 ? 1.55 : 1); for (let k = 0; k < 3; k++) fE[i4 + k] = Math.min(255, (jk[a * 3 + k] * u + jk[b * 3 + k] * v + jk[c * 3 + k] * q) * br); for (let k = 0; k < 4; k++) { fO[i4 + k] = si[m * 4 + k]; fP[i4 + k] = sw[m * 4 + k]; }
      }
      // mechas: cada fio dobra a ponta para a do guia mais perto (dois tamanhos: mechas grandes e, dentro delas, miúdas)
      const mecha = (ng, cel, f0, f1) => { ng = Math.min(n, Math.floor(ng)); const h = new Int32Array(16384).fill(-1), px = new Int32Array(ng), key = (x, y, z) => (x * 73856093 ^ y * 19349663 ^ z * 83492791) & 16383, ic = 1 / cel; for (let i = 0; i < ng; i++) { const k = key(Math.floor(fA[i * 4] * ic), Math.floor(fA[i * 4 + 1] * ic), Math.floor(fA[i * 4 + 2] * ic)); px[i] = h[k]; h[k] = i; }
        for (let i = 0; i < n; i++) { const i4 = i * 4, ax = fA[i4], ay = fA[i4 + 1], az = fA[i4 + 2], cx = Math.floor(ax * ic - .5), cy = Math.floor(ay * ic - .5), cz = Math.floor(az * ic - .5); let b = -1, bd = cel * cel * .5; for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) for (let z = 0; z < 2; z++) for (let j = h[key(cx + x, cy + y, cz + z)]; j >= 0; j = px[j]) { const j4 = j * 4, ex = fA[j4] - ax, ey = fA[j4 + 1] - ay, ez = fA[j4 + 2] - az, d = ex * ex + ey * ey + ez * ez; if (d < bd && fC[i4] * fC[j4] + fC[i4 + 1] * fC[j4 + 1] + fC[i4 + 2] * fC[j4 + 2] > 6000) { bd = d; b = j; } } if (b < 0 || b === i) continue; const f = f0 + (f1 - f0) * S3[i]; for (let k = 0; k < 3; k++) E[i * 3 + k] += (X[b * 3 + k] - X[i * 3 + k] - E[i * 3 + k]) * f; } };
      if (w) mecha(n / 14, .016, .25, .7); else { mecha(n / 45, .08, .35, .85); mecha(n / 6, .030, .1, .5); }
      for (let i = 0; i < n; i++) { const x = E[i * 3] / M[i], y = E[i * 3 + 1] / M[i], z = E[i * 3 + 2] / M[i], l = Math.sqrt(x * x + y * y + z * z), k = (l > .9 ? .9 / l : 1) * 127; fD[i * 4] = x * k; fD[i * 4 + 1] = y * k; fD[i * 4 + 2] = z * k; }
      const G = [this.LADO, 2].map(s => { const o = new THREE.InstancedBufferGeometry(), p = [], ix = []; for (let j = 0; j < s; j++) p.push(-1, j / s, 0, 1, j / s, 0); p.push(0, 1, 0); for (let j = 0; j < s - 1; j++) { const e = j * 2; ix.push(e, e + 1, e + 2, e + 2, e + 1, e + 3); } const e = (s - 1) * 2; ix.push(e, e + 1, e + 2); o.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); o.setIndex(ix); o.instanceCount = n; return o; }), at = (k, a, nz) => { const t = new THREE.InstancedBufferAttribute(a, 4, nz); for (const o of G) o.setAttribute(k, t); };
      at('fA', fA); at('fB', fB, true); at('fL', fL, true); at('fC', fC, true); at('fD', fD, true); at('fE', fE, true); at('skinIndex', fO); at('skinWeight', fP, true); return { G, n };
    });
  },

  /* ---------- o fio na tela ---------- */
  material(D, W) { // W: ossos atrasados
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color().setScalar(this.COR * (D.H.nome === 'vampiro' ? .72 : 1)), roughness: .55, metalness: 0, side: THREE.DoubleSide }), U = m.userData.u = { ossoA: { value: W }, mxL: { value: D.pelo.mx * 1.3 }, gros: { value: 1 }, pxT: { value: .001 }, tP: TIME, cai: { value: .3 } };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
      s.vertexShader = `attribute vec4 fA,fB,fL,fC,fD,fE;uniform highp sampler2D ossoA;uniform float mxL,gros,pxT,tP,cai;varying vec3 vTg,vCor;varying vec3 vFi;
        mat4 ossoL(float i){int z=textureSize(ossoA,0).x,j=int(i)*4,x=j%z,y=j/z;return mat4(texelFetch(ossoA,ivec2(x,y),0),texelFetch(ossoA,ivec2(x+1,y),0),texelFetch(ossoA,ivec2(x+2,y),0),texelFetch(ossoA,ivec2(x+3,y),0));}\n` + s.vertexShader
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(fC.xyz);')
        .replace('#include <begin_vertex>', 'vec3 transformed = fA.xyz;')
        .replace('#include <skinning_vertex>', `float fT = position.y, fS = fA.w, cL = fL.x * mxL; mat4 sM = bindMatrixInverse * (boneMatX * skinWeight.x + boneMatY * skinWeight.y + boneMatZ * skinWeight.z + boneMatW * skinWeight.w);
          vec3 r0 = (sM * vec4(fA.xyz, 1.)).xyz, d0 = mat3(sM) * fB.xyz * cL, j0 = mat3(sM) * fD.xyz * cL; vec4 pR = vec4(fA.xyz + fB.xyz * cL, 1.);
          vec3 at = (bindMatrixInverse * (ossoL(skinIndex.x) * pR - boneMatX * pR)).xyz; at *= .62 * cL / (.62 * cL + length(at)); // balanço: a ponta vem atrás, mas nunca arranca
          vec3 cv = j0 + at + vec3(0., -cai * cL, 0.) + vec3(sin(tP * 1.7 + r0.x * 9. + fS * 3.), 0., cos(tP * 1.3 + r0.y * 7. + fS * 4.)) * cL * .035; vec3 ax = normalize(cross(d0, vec3(.31, .2, .93)) + 1e-5); float on = 6. + fL.z * 7.;
          transformed = r0 + d0 * fT + cv * fT * fT + ax * sin(fT * on + fS * 40.) * cL * .035 * fT; vec3 tO = d0 + 2. * cv * fT;`)
        .replace('#include <project_vertex>', `#include <project_vertex>
          vTg = normalize((modelViewMatrix * vec4(tO, 0.)).xyz); { float w = (.0009 + cL * .0185) * .5 * gros * (.75 + .5 * fL.z) * (1. - fT * fT * .82) * 1.1, z = -mvPosition.z; w = max(w, pxT * z * (1. - fT * .5)); vec3 sd = cross(vTg, normalize(mvPosition.xyz)); sd = normalize(sd + 1e-6); mvPosition.xyz += sd * position.x * w; vFi = vec3(fT, fL.y, position.x); gl_Position = projectionMatrix * mvPosition; }
          vCor = fE.rgb * fE.rgb; { float bd = step(.55, fL.w) * smoothstep(.5, .68, fT) * smoothstep(1., .82, fT); vCor *= mix(mix(.6, .20, smoothstep(.010, .040, cL)), 1.06, smoothstep(0., .7, fT)); vCor = mix(vCor, vCor * 1.5 + .012, bd); vCor *= mix(1., .5, fL.y * .8); }`);
      s.fragmentShader = 'varying vec3 vTg,vCor;varying vec3 vFi;\n' + s.fragmentShader
        .replace('#include <map_fragment>', 'diffuseColor.rgb *= vCor;')
        .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 fTg = normalize(vTg); vec3 normal = normalize(vNormal); { vec3 V_ = normalize(vViewPosition); vec3 q = V_ - fTg * dot(V_, fTg); normal = normalize(normal + normalize(q + 1e-5) * .35); } vec3 nonPerturbedNormal = normal;')
        .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
          // luz de cabelo: o brilho corre ao longo do fio (dois reflexos, um da cor da luz e outro da cor do pelo) e a borda acende contra a luz
          vec3 fTn; void RE_Direct_Fio(const in IncidentLight dl, const in vec3 gP, const in vec3 gN, const in vec3 gV, const in vec3 gC, const in PhysicalMaterial mt, inout ReflectedLight rl) {
            float tl = dot(fTn, dl.direction), sl = sqrt(max(0., 1. - tl * tl)), nl = dot(gN, dl.direction), wr = clamp((nl + .38) / 1.38, 0., 1.); vec3 H = normalize(dl.direction + gV), t1 = normalize(fTn + gN * .16), t2 = normalize(fTn - gN * .12); float h1 = dot(t1, H), h2 = dot(t2, H);
            float s1 = pow(max(0., 1. - h1 * h1), mix(34., 90., vFi.y)), s2 = pow(max(0., 1. - h2 * h2), 11.); vec3 ir = dl.color * wr * wr; ir /= 1. + dot(ir, vec3(.3, .59, .11)) * .11; rl.directDiffuse += ir * (.35 + .65 * sl) * mt.diffuseColor * .3183 * 1.12; rl.directSpecular += ir * (vec3(.030 + .075 * vFi.y) * s1 + mt.diffuseColor * .20 * s2) * (.35 + .65 * vFi.x);
            float ct = pow(max(0., dot(-dl.direction, gV)), 4.); rl.directDiffuse += dl.color * mt.diffuseColor * ct * .10 * vFi.x; }
          #undef RE_Direct
          #define RE_Direct RE_Direct_Fio`)
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nfTn = fTg;'); };
    m.customProgramCacheKey = () => 'obolo-pelo'; return m;
  },

  /* ---------- fôlego: se o jogo pesar com ele por perto, o pelo afina na hora (até 30%) e volta aos poucos ---------- */
  folga: 1, visto: 0, ms: 0, base: 17, t0: 0, // base: como o jogo roda sem ele por perto
  sente() { const t = performance.now(), d = t - this.t0; this.t0 = t; if (d > 250 || d <= 0) return; this.ms += (d - this.ms) * .12; if (!this.visto) { this.base += (d - this.base) * .02; this.folga = Math.min(1, this.folga + .004); return; } this.visto = 0; if (this.ms > 25 && this.ms > this.base * 1.2) this.folga = Math.max(.3, this.folga * .985); else if (this.ms < 19) this.folga = Math.min(1, this.folga + .0015); },

  /* ---------- pelo num lobisomem ---------- */
  veste(v, k = 'lobisomem') {
    const D = MODELOS.d[k]; if (!D || !D.pelo) return null; let M = null; v.root.traverse(n => { if (n.isSkinnedMesh && !M && n.userData.lod === D) M = n; }); if (!M) return null; /* o véu da Noiva também é malha: os fios são do corpo */ if (!D.fios) D.fios = this.planta(D);
    const K = M.skeleton, t = Math.max(4, Math.ceil(Math.sqrt(K.bones.length * 4) / 4) * 4), A = new Float32Array(t * t * 4), W = new THREE.DataTexture(A, t, t, THREE.RGBAFormat, THREE.FloatType); W.needsUpdate = true; const m = this.material(D, W), H = { D, M, K, A, W, m, perto: 0, q: -1, F: [] };
    for (const f of D.fios) { const o = new THREE.SkinnedMesh(f.G[0], m); o.userData.pelo = f; o.castShadow = false; o.receiveShadow = true; o.boundingBox = M.boundingBox; o.boundingSphere = M.boundingSphere; o.bind(K, new THREE.Matrix4()); o.onBeforeRender = (R, S, C) => this.antes(H, o, C); M.parent.add(o); H.F.push(o); } return H;
  },
  // uma vez por quadro: o esqueleto atrasado corre atrás do de agora
  antes(H, o, C) {
    const T = TIME.value, N = H.K.boneMatrices, A = H.A; if (H.q !== T || H.ini === undefined) { const dt = clamp(T - H.q, 0, .1), k = H.ini === undefined || Math.hypot(N[12] - A[12], N[13] - A[13], N[14] - A[14]) > 3 ? 1 : 1 - Math.exp(-dt * 11); H.ini = 1; H.q = T; for (let i = 0; i < N.length; i++) A[i] += (N[i] - A[i]) * k; H.W.needsUpdate = true; }
    H.m.userData.u.pxT.value = Math.tan((C.fov || 60) * Math.PI / 360) / Math.max(300, GFX.H || 720) * .8;
  },
  // quantos fios entram, pela distância até a câmera; computador sem fôlego usa menos
  mede(H, m) {
    let d = 0; const r = H.M.parent; if (!H.perto && r && r.parent === GFX.scene && m && m.pos) { const c = GFX.cam.position; d = Math.hypot(m.pos.x - c.x, m.pos.z - c.z); } const lv = GFX.ad && GFX.ad.lv || 0, f = (d < 1.9 ? 1 : clamp(1.9 / d, .08, 1)) / (1 + lv * .5) * (H.perto ? 1 : this.folga), g = Math.pow(1 / f, .62), [a, b] = H.F; if (d < 9 && !H.perto) this.visto = 1;
    const ga = a.userData.pelo.G[d > 3.6 ? 1 : 0]; if (a.geometry !== ga) a.geometry = ga; H.f = f; H.g = g; ga.instanceCount = 0; a.visible = d < 60; b.visible = d < 6; H.n = [Math.round(a.userData.pelo.n * f), Math.round(b.userData.pelo.n * f)]; H.m.userData.u.gros.value = g; const gb = b.userData.pelo.G[d > 1.7 ? 1 : 0]; if (b.geometry !== gb) b.geometry = gb;
  }
};
{ const f = PELO.antes; PELO.antes = function (H, o, C) { f.call(this, H, o, C); o.geometry.instanceCount = H.n ? H.n[H.F.indexOf(o)] : o.userData.pelo.n; }; }
{ const f = MODELOS.um; MODELOS.um = async function (k) { const p = PELO.QUEM.includes(k) ? this.arq(k + '_pelo.json').then(r => r.json()).catch(() => null) : null; await f.call(this, k); if (p) { const J = await p; if (J && J.n === this.d[k].H.nv) this.d[k].pelo = J; } }; }
// dente e nariz não estouram quando a lanterna chega perto; no visual realista o olho continua âmbar
{ const f = MODELOS.material; MODELOS.material = function (D, o = {}) { const m = f.call(this, D, o); if (!['lobisomem', 'vampiro', 'gorgona', 'gorgona_cauda', 'noiva', 'anjo', 'esqueleto', 'bruxa', 'carrasco', 'tecela', 'sosia', 'sopravela', 'zombeteiro'].includes(D.H.nome) || o.perto) return m; const lobo = D.H.nome === 'lobisomem'; const h = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = s => { h(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '{ vec3 zL = outgoingLight - totalEmissiveRadiance; zL /= 1. + max(0., dot(zL, vec3(.3, .59, .11)) - .35) * 1.5; outgoingLight = zL + totalEmissiveRadiance;' + (VIS.real && lobo ? ' outgoingLight *= mix(vec3(1.), vec3(1.35, .62, .10), smoothstep(.12, .4, orm.r));' : '') + ' }\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => k() + (lobo ? 'L' : 'M'); return m; }; }
for (const k of PELO.QUEM) if (MON[k]) { const f = MON[k]; MON[k] = () => { const v = f(); let H = null; try { H = PELO.veste(v, k); } catch (e) { console.warn('pelo:', e.message); } if (!H) return v; const an = v.anim; v.pelo = H; PELO.mede(H); v.anim = (dt, m) => { an(dt, m); PELO.mede(H, m); }; return v; }; }

/* ---------- baba ----------
   Fios que nascem no beiço, esticam, engrossam na ponta e soltam um pingo; o fio encolhe e começa de novo. Entre as presas ficam
   três fios de um lado a outro, que afinam quando a boca abre. Caçando, baba mais e mais comprido. É só imagem: não machuca nem avisa ninguém.
   Os pontos estão no quadro da cabeça da escultura (z para o focinho) e são levados para o osso certo */
const BABA = {
  CAB: { t: [0, 1.755, .325], a: .22, e: 1.08 }, NO: 8, LADOS: 7, AN: 14,
  FIOS: [[.0335, -.0955, .2500, 1], [-.0335, -.0905, .2500, 1], [.0043, -.0532, .2885, 1], [.0335, -.1482, .1775], [-.0500, -.1055, .0867]], // [x, y, z, 1 = de cima: ponta das presas e dentes da frente; os outros, do beiço de baixo]
  QUEIXO: [0.0, -0.1737, 0.1968, .040], // tufo do queixo: a baba escorre por cima dele
  PONTES: [[0.0335, -0.093, 0.25, 0.0275, -0.1143, 0.249], [-0.042, -0.067, 0.143, -0.0345, -0.0913, 0.1198], [0.042, -0.067, 0.143, 0.0345, -0.0913, 0.1198]], // da presa de cima à de baixo
  leva(p) { const c = Math.cos(this.CAB.a), s = Math.sin(this.CAB.a), e = this.CAB.e, [x, y, z] = p; return [x * e + this.CAB.t[0], (y * c - z * s) * e + this.CAB.t[1], (y * s + z * c) * e + this.CAB.t[2]]; },
  mat(p = '') { const g = this.ms || (this.ms = {}); if (g[p]) return g[p]; const m = g[p] = new THREE.MeshStandardMaterial({ color: '#cfd8d2', roughness: .07, metalness: 0, transparent: true, depthWrite: false }); // clara de ovo: a luz atravessa (não depende do lado), a borda e o reflexo acendem
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
      void RE_Direct_Baba(const in IncidentLight dl, const in vec3 gP, const in vec3 gN, const in vec3 gV, const in vec3 gC, const in PhysicalMaterial mt, inout ReflectedLight rl) { float nl = dot(gN, dl.direction), nh = max(0., dot(gN, normalize(dl.direction + gV))), at = max(0., dot(-dl.direction, gV)); rl.directDiffuse += dl.color * mt.diffuseColor * (.16 + .10 * max(0., nl) + .30 * at * at * at); rl.directSpecular += dl.color * (pow(nh, 70.) * 1.1 + pow(nh, 9.) * .07); }
      #undef RE_Direct
      #define RE_Direct RE_Direct_Baba`).replace('#include <opaque_fragment>', `float bF = pow(1. - abs(dot(normal, normalize(vViewPosition))), 1.6), bS = dot(reflectedLight.directSpecular, vec3(.34)); outgoingLight = reflectedLight.directDiffuse * (.8 + bF * .8) + reflectedLight.indirectDiffuse * (1.6 + bF * 1.6) + reflectedLight.directSpecular * ${p ? '.25' : '1.'}; outgoingLight /= 1. + dot(outgoingLight, vec3(.33)) * ${p ? '2.2' : '.8'}; diffuseColor.a = clamp(.20 + bF * .55 + bS, 0., .95);
      #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'obolo-baba' + p; return m; },
  poe(v) {
    const H = v.pelo, os = H.D.H.ossos, B = {}; v.root.traverse(n => { if (n.isBone && !B[n.name]) B[n.name] = n; }); const loc = (p, b) => { const q = this.leva(p), o = os.find(x => x.n === b).o; return new V3(q[0] - o[0], q[1] - o[1], q[2] - o[2]); };
    const X = { v, B, t: 0, q0: loc(this.QUEIXO, 'mandibula'), F: this.FIOS.map(p => ({ a: loc(p, p[3] ? 'cabeca' : 'mandibula'), b: p[3] ? 'cabeca' : 'mandibula', cima: p[3], P: Array.from({ length: this.NO }, () => ({ p: new V3(), o: new V3() })), L: .012, M: .06 + RND() * .12, v: .035, h: RND() * 1.5, e: RND() * .8, g: 0, ini: 0 })), Y: this.PONTES.map(p => ({ a: loc(p.slice(0, 3), 'cabeca'), b: loc(p.slice(3), 'mandibula'), s: RND() * 9 })), D: Array.from({ length: 4 }, () => ({ l: 0, p: new V3(), v: new V3() })), m0: new THREE.Matrix4(), mi: new THREE.Matrix4(), mc: new THREE.Matrix4(), mm: new THREE.Matrix4(), solto: 0 };
    const nr = X.F.length * this.AN + X.Y.length * 9 + X.D.length * 6, S = this.LADOS, g = new THREE.BufferGeometry(), ix = []; let q = 0; X.S = [...X.F.map(() => this.AN), ...X.Y.map(() => 9), ...X.D.map(() => 6)]; for (const n of X.S) { for (let i = 0; i < n - 1; i++) for (let k = 0; k < S; k++) { const a = (q + i) * S + k, b = (q + i) * S + (k + 1) % S, c = a + S, d = b + S; ix.push(a, c, b, b, c, d); } q += n; }
    X.pos = new THREE.BufferAttribute(new Float32Array(nr * S * 3), 3); X.nor = new THREE.BufferAttribute(new Float32Array(nr * S * 3), 3); X.pos.setUsage(THREE.DynamicDrawUsage); X.nor.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', X.pos); g.setAttribute('normal', X.nor); g.setIndex(ix); const o = X.o = new THREE.Mesh(g, this.mat()); o.frustumCulled = false; o.castShadow = false; o.receiveShadow = false; o.renderOrder = 6; v.root.add(o); return X;
  },
  // caminho do osso até a raiz do monstro, com a pose deste quadro
  ate(b, root, M) { M.identity(); for (let n = b; n && n !== root; n = n.parent) { n.updateMatrix(); M.premultiply(n.matrix); } return M; },
  tubo(X, q, P, R, nr) {
    const S = this.LADOS, a = X.pos.array, b = X.nor.array, K = this.cs || (this.cs = Array.from({ length: S }, (_, k) => [Math.cos(k / S * TAU), Math.sin(k / S * TAU)])); let j = q * S * 3;
    for (let i = 0; i < nr; i++) {
      const p = P[i], g = P[i < nr - 1 ? i + 1 : i], h = P[i ? i - 1 : 0], r = R[i]; let tx = g.x - h.x, ty = g.y - h.y, tz = g.z - h.z, l = tx * tx + ty * ty + tz * tz; if (l < 1e-12) { tx = tz = 0; ty = -1; } else { l = 1 / Math.sqrt(l); tx *= l; ty *= l; tz *= l; }
      let ux = .12 * tz - .94 * ty, uy = .94 * tx - .31 * tz, uz = .31 * ty - .12 * tx; l = 1 / (Math.sqrt(ux * ux + uy * uy + uz * uz) || 1); ux *= l; uy *= l; uz *= l; const wx = ty * uz - tz * uy, wy = tz * ux - tx * uz, wz = tx * uy - ty * ux;
      for (let k = 0; k < S; k++, j += 3) { const c = K[k][0], s = K[k][1], nx = ux * c + wx * s, ny = uy * c + wy * s, nz = uz * c + wz * s; a[j] = p.x + nx * r; a[j + 1] = p.y + ny * r; a[j + 2] = p.z + nz * r; b[j] = nx; b[j + 1] = ny; b[j + 2] = nz; }
    } return q + nr;
  },
  passo(X, dt, m) {
    const v = X.v, root = v.root, perto = v.pelo.perto; dt = Math.min(dt, .05); if (!perto && m && m.pos && root.parent === GFX.scene) { const c = GFX.cam.position; if (Math.hypot(m.pos.x - c.x, m.pos.z - c.z) > 13) { X.o.visible = false; return; } } X.o.visible = true; X.t += dt; const caca = m && (m.hunt || m.morde) ? 1 : 0, mul = perto ? 2.2 : 1 + caca * .7;
    root.updateWorldMatrix(true, false); X.m0.copy(root.matrixWorld); X.mi.copy(X.m0).invert(); this.ate(X.B.cabeca, root, X.mc); this.ate(X.B.mandibula, root, X.mm); const Q = X.Q || (X.Q = new V3()); Q.copy(X.q0).applyMatrix4(X.mm).applyMatrix4(X.m0); const A = X.A || (X.A = new V3()), G = X.G || (X.G = Array.from({ length: 14 }, () => new V3())), R = X.R || (X.R = new Float32Array(14)), D = X.dd || (X.dd = new V3()); let q = 0; const fi = perto ? .2 : .5, px = perto ? 0 : Math.tan((GFX.cam.fov || 60) * Math.PI / 360) / Math.max(300, GFX.H || 720) * .75 * GFX.cam.position.distanceTo(D.setFromMatrixPosition(X.m0));
    for (const f of X.F) {
      A.copy(f.a).applyMatrix4(f.cima ? X.mc : X.mm).applyMatrix4(X.m0); const N = f.P; if (!f.ini || N[0].p.distanceToSquared(A) > 1.5) { f.ini = 1; N.forEach((n, i) => { n.p.copy(A); n.p.y -= i * .002; n.o.copy(n.p); }); }
      // estica devagar, a gota cresce; no limite ela cai
      f.e -= dt * mul; if (f.e < 0 && !f.sobe) { f.L += dt * f.v * mul * (1 + f.L * 9); f.g = Math.min(1, f.g + dt * .45 * mul); if (f.L > f.M) { f.L = f.M; f.h -= dt * mul; } if (f.h < 0) { f.sobe = 1; const n = N[N.length - 1]; this.pinga(X, n.p, D.copy(n.p).sub(n.o).multiplyScalar(.35 / Math.max(dt, .008)), .0030 + f.g * .0018); f.g = 0; } } if (f.sobe) { f.L = damp(f.L, .010, 13, dt); if (f.L < .014) { f.sobe = 0; f.e = RND.range(.05, .9); f.h = RND.range(.3, 1.8); f.M = .07 + RND() * (perto ? .13 : .11 + caca * .10); f.v = RND.range(.02, .045); } }
      N[0].o.copy(N[0].p); N[0].p.copy(A); const l = f.L / (N.length - 1), k = Math.pow(.80, dt * 60); for (let i = 1; i < N.length; i++) { const n = N[i]; D.copy(n.p).sub(n.o).multiplyScalar(k); const w = D.length(); if (w > .09) D.multiplyScalar(.09 / w); n.o.copy(n.p); n.p.add(D); n.p.y -= 9.8 * dt * dt; } for (let r = 0; r < 5; r++) for (let i = 1; i < N.length; i++) { const a = N[i - 1].p, b = N[i].p; D.copy(b).sub(a); const w = D.length() || 1e-6, c = (w - l) / w; if (i === 1) b.addScaledVector(D, -c); else { b.addScaledVector(D, -c * .5); a.addScaledVector(D, c * .5); } if (!r) { D.copy(b).sub(Q); const w2 = D.length(), rq = this.QUEIXO[3] * 1.1; if (w2 < rq) b.addScaledVector(D, (rq - w2) / (w2 + 1e-5)); } }
      for (let i = 1; i < N.length - 1; i++) { D.copy(N[i - 1].p).add(N[i + 1].p).multiplyScalar(.5).sub(N[i].p); N[i].p.addScaledVector(D, .45); } { const e = N.length - 1; D.copy(N[e - 1].p).multiplyScalar(2).sub(N[e - 2].p).sub(N[e].p); N[e].p.addScaledVector(D, .4); }
      const be = Math.min(.030, f.L * .45), n0 = N.length - 1; for (let i = 0; i < this.AN; i++) { // 7 anéis no fio, 7 na gota
        const t = i < 7 ? i / 7 * (1 - be / Math.max(f.L, .001)) : 1 - be / Math.max(f.L, .001) * (1 - (i - 6) / 7), u = clamp(t, 0, 1) * n0, j = Math.min(n0 - 1, Math.floor(u)); G[i].copy(N[j].p).lerp(N[j + 1].p, u - j).applyMatrix4(X.mi); const z = Math.min(1, f.L / .03), w = i < 7 ? 0 : (i - 6) / 7, go = w ? Math.sin(Math.PI * Math.pow(w, 1.7)) * (.0035 + f.g * .0055) * (1 - w * .1) : 0;
        R[i] = Math.max(px * (w > .95 ? .3 : 1), Math.max(.0070 * Math.pow(1 - t, 3) + .0034 / (1 + f.L * 2.5), 0) * (w > .5 ? 1 - (w - .5) * 2 : 1) + go) * z * fi; } for (let r = 0; r < 3; r++) for (let i = 1; i < 8; i++) { const a = G[i - 1], b = G[i], c = G[i + 1]; b.set(b.x * .5 + (a.x + c.x) * .25, b.y * .5 + (a.y + c.y) * .25, b.z * .5 + (a.z + c.z) * .25); } q = this.tubo(X, q, G, R, this.AN);
    }
    for (const y of X.Y) { const a = X.a1 || (X.a1 = new V3()), b = X.a2 || (X.a2 = new V3()); a.copy(y.a).applyMatrix4(X.mc); b.copy(y.b).applyMatrix4(X.mm); const d = a.distanceTo(b), ab = Math.max(0, 1 - d / .16), sg = .012 + .012 * Math.sin(X.t * 2.3 + y.s); for (let i = 0; i < 9; i++) { const t = i / 8; G[i].copy(a).lerp(b, t); G[i].y -= Math.sin(t * Math.PI) * sg; R[i] = Math.max(px, .0046 * Math.pow(Math.abs(t * 2 - 1), 3) + .0018 + .0020 * ab) * (d < .15 ? 1 : 0) * fi; } q = this.tubo(X, q, G, R, 9); }
    for (const d of X.D) { // pingo que cai na própria cena (na cara do susto não há chão)
      if (d.l > 0) { d.l -= dt; d.v.y -= 9.8 * dt; d.p.addScaledVector(d.v, dt); } A.copy(d.p).applyMatrix4(X.mi); const s = d.l > 0 ? d.r : 0; for (let i = 0; i < 6; i++) { const t = i / 5; G[i].copy(A); G[i].y += (t - .4) * s * 3.4; R[i] = Math.sin(Math.min(1, t * 1.02) * Math.PI) ** .6 * s * (1 - t * .55); } q = this.tubo(X, q, G, R, 6); }
    X.pos.needsUpdate = X.nor.needsUpdate = true;
  },
  pinga(X, p, v, r) { if (!X.v.pelo.perto && X.v.root.parent === GFX.scene) return this.cai(p, v, r); const d = X.D.find(d => d.l <= 0); if (d) { d.l = .5; d.r = r; d.p.copy(p); d.v.copy(v); } },

  /* ---------- pingos soltos no mundo e a poça que fica no chão ---------- */
  K: 40, I: 0, V: [],
  monta() { const m = this.mat('p'), a = new THREE.SphereGeometry(1, 8, 6), b = new THREE.SphereGeometry(1, 14, 5, 0, TAU, 0, Math.PI / 2); this.g1 = new THREE.InstancedMesh(a, m, this.K); this.g2 = new THREE.InstancedMesh(b, m, this.K); for (const g of [this.g1, this.g2]) { g.frustumCulled = false; g.castShadow = g.receiveShadow = false; g.renderOrder = 5; g.visible = false; GFX.scene.add(g); } for (let i = 0; i < this.K; i++) this.V.push({ e: 0, p: new V3(), v: new V3(), r: 0, l: 0 }); this.M4 = new THREE.Matrix4(); this.Z = new THREE.Matrix4().makeScale(0, 0, 0); },
  cai(p, v, r) { if (!this.g1) this.monta(); const q = this.V[this.I = (this.I + 1) % this.K]; q.e = 1; q.p.copy(p); q.v.copy(v); q.r = r; q.l = 3; q.f = G.L ? G.L.floor(p.x, p.z) : 0; if (Math.abs(q.f - p.y) > 3) q.e = 0; this.on = 1; },
  chao(dt) { if (!this.on) return; let n = 0; if (this.g1.parent !== GFX.scene) for (const g of [this.g1, this.g2]) GFX.scene.add(g); this.V.forEach((q, i) => { let a = this.Z, b = this.Z; if (q.e === 1) { q.v.y -= 9.8 * dt; q.p.addScaledVector(q.v, dt); q.l -= dt; if (q.p.y <= q.f + .01) { q.e = 2; q.l = 7; q.p.y = q.f + .003; q.k = RND.range(4.5, 8); } else if (q.l < 0) q.e = 0; else a = this.M4.makeScale(q.r, q.r * 1.7, q.r).setPosition(q.p); } if (q.e === 2) { q.l -= dt; if (q.l <= 0) q.e = 0; else { const t = 7 - q.l, s = q.r * q.k * smooth(0, .12, t) * (q.l < 2 ? q.l / 2 : 1); b = this.M4.makeScale(s, Math.max(.0004, q.r * .5 * (q.l / 7)), s * .86).setPosition(q.p); } } this.g1.setMatrixAt(i, a); this.g2.setMatrixAt(i, b); if (q.e) n++; }); this.g1.instanceMatrix.needsUpdate = this.g2.instanceMatrix.needsUpdate = true; this.g1.visible = this.g2.visible = n > 0; this.on = n; }
};
{ const f = G.fx; G.fx = function (dt) { f.call(this, dt); BABA.chao(dt); PELO.sente(); }; }
{ const f = G.clear; G.clear = function () { for (const q of BABA.V) q.e = 0; if (BABA.g1) BABA.g1.visible = BABA.g2.visible = false; BABA.on = 0; return f.apply(this, arguments); }; }
{ const f = MON.lobisomem; MON.lobisomem = () => { const v = f(); if (!v.pelo) return v; const X = v.baba = BABA.poe(v), an = v.anim; v.anim = (dt, m) => { an(dt, m); if (!v.pelo.perto) BABA.passo(X, dt, m); }; return v; }; }
// na cara do susto a boca abre depois da animação: a baba anda por último, já com a boca escancarada
{ const f = PAVOR.figura; PAVOR.figura = function (k) { const F = f.call(this, k); if (F && F.v.pelo && !F.v.pelo.perto) { const H = F.v.pelo; H.perto = 1; PELO.mede(H); H.m.color.setScalar(PELO.COR * PELO.SUSTO); H.M.material.color.multiplyScalar(PELO.SUSTO); if (F.v.baba) for (const f of F.v.baba.F) { f.L = f.M = .03 + RND() * .06; f.g = .8; } } return F; }; }
{ const f = PAVOR.pose; PAVOR.pose = function (F, q, dt) { f.call(this, F, q, dt); if (F.v.baba) BABA.passo(F.v.baba, dt, F.m); }; }
{ const f = Mon.prototype.remove; Mon.prototype.remove = function () { f.call(this); if (this.v.pelo) { this.v.pelo.W.dispose(); this.v.pelo.m.dispose(); } if (this.v.baba) this.v.baba.o.geometry.dispose(); }; }
