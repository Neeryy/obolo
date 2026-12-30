'use strict';
/* ===== Monstros modelados no Blender: malha contínua, esqueleto e texturas assadas =====
   Cada monstro tem 4 arquivos em modelos/: .json (malha, ossos e pesos), _cor, _nor (relevo) e _mat (brilho próprio, aspereza e metal). */
const MODELOS = {
  LISTA: ['lobisomem', 'vampiro', 'condefera', 'esqueleto', 'bruxa', 'noiva', 'noiva_veu', 'gorgona', 'gorgona_cauda', 'anjo', 'cavaleiro', 'zombeteiro', 'demonio'], d: {}, falhas: [],
  async arq(u) { const r = await fetch('modelos/' + u); if (!r.ok) throw new Error(u + ' ' + r.status); return r; },
  async foto(u) { const b = await (await this.arq(u)).blob(); if (window.createImageBitmap) try { return await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch (e) { } return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(b); }); },
  textura(im, cor) { const t = new THREE.Texture(im); t.flipY = false; t.anisotropy = 4; t.colorSpace = cor ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true; return t; },
  le(J) { // monta a malha a partir dos números do .json
    const H = J.cab, n = H.nv, P = new Float32Array(n * 3), N = new Int8Array(n * 4), g = new THREE.BufferGeometry(), at = (T, a, k, nz) => new THREE.BufferAttribute(T.from(a), k, nz);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { P[i * 3 + k] = H.lo[k] + (H.hi[k] - H.lo[k]) * J.pos[i * 3 + k] / 65535; N[i * 4 + k] = J.nor[i * 3 + k]; }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('uv', at(Uint16Array, J.uv, 2, true)); g.setAttribute('skinIndex', at(Uint8Array, J.osso, 4)); g.setAttribute('skinWeight', at(Uint8Array, J.peso, 4, true)); g.setIndex(at(Uint16Array, J.tri, 1));
    let gl = null; if (J.longe) { gl = new THREE.BufferGeometry(); for (const k in g.attributes) gl.setAttribute(k, g.attributes[k]); gl.setIndex(at(Uint16Array, J.longe, 1)); } return { H, g, gl };
  },
  async um(k) { const [b, c, n, m] = await Promise.all([this.arq(k + '.json').then(r => r.json()), this.foto(k + '_cor.webp'), this.foto(k + '_nor.webp'), this.foto(k + '_mat.webp')]), D = this.le(b); D.t = { cor: this.textura(c, 1), nor: this.textura(n), mat: this.textura(m) }; this.d[k] = D; },
  async carrega(aviso) { let n = 0; await Promise.all(this.LISTA.map(k => this.um(k).catch(e => { this.falhas.push(k); console.warn('modelo ' + k + ':', e.message); }).then(() => aviso && aviso(++n / this.LISTA.length)))); },
  // o relevo vem na posição de descanso e gira junto com os ossos; "perto" é a luz própria de quem aparece colado na câmera
  material(D, o = {}) {
    const m = new THREE.MeshStandardMaterial({ map: D.t.cor, roughness: 1, metalness: 0, transparent: !!o.vidro, opacity: o.vidro || 1, color: new THREE.Color().setScalar(o.luz || 1.2), depthWrite: !o.veu, side: o.dois ? THREE.DoubleSide : THREE.FrontSide }), U = m.userData.u = { tNor: { value: D.t.nor }, tMat: { value: D.t.mat }, brilho: { value: o.brilho || 3.2 }, alma: { value: new THREE.Color(o.alma || '#000') }, pa: MAT.view.uniforms.a, pw: MAT.view.uniforms.w };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
      s.vertexShader = 'varying vec3 vT0,vT1,vT2;\n' + s.vertexShader.replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>\nmat3 nmT = normalMatrix * mat3(skinMatrix); vT0 = nmT[0]; vT1 = nmT[1]; vT2 = nmT[2];');
      s.fragmentShader = 'varying vec3 vT0,vT1,vT2;uniform sampler2D tNor,tMat;uniform float brilho,pa;uniform vec3 alma,pw;\n' + s.fragmentShader
        .replace('#include <roughnessmap_fragment>', 'vec3 orm = texture2D(tMat, vMapUv).rgb; float roughnessFactor = orm.g;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = orm.b * .3;')
        .replace('#include <normal_fragment_maps>', 'normal = normalize(mat3(vT0, vT1, vT2) * (texture2D(tNor, vMapUv).xyz * 2. - 1.))' + (o.dois ? ' * faceDirection;' : ';'))
        .replace('#include <emissivemap_fragment>', o.veu ? 'totalEmissiveRadiance += diffuseColor.rgb * alma; diffuseColor.a = mix(diffuseColor.a, .8, orm.r);' : 'totalEmissiveRadiance += diffuseColor.rgb * orm.r * brilho + diffuseColor.rgb * alma;')
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nfloat sk = mix(.55, 1.6, orm.b); material.specularColor *= sk; material.specularF90 *= sk;')
        .replace('#include <opaque_fragment>', o.perto ? 'float dP = max(0., dot(normal, normalize(vec3(-.35, .8, .5)))), rP = max(0., dot(normal, normalize(vec3(.8, .1, -.4)))), sP = pow(max(0., dot(normal, normalize(vec3(-.17, .4, 1.)))), 60.) * (1. - orm.g) * .5; outgoingLight = diffuseColor.rgb * (vec3(.16, .13, .2) + pw * (.12 + dP * .78) * pa + vec3(.12, .3, .32) * rP * .6) + pw * sP * pa + totalEmissiveRadiance;\n#include <opaque_fragment>' : '#include <opaque_fragment>'); };
    m.customProgramCacheKey = () => 'obolo-monstro' + (o.perto ? 'P' : '') + (o.dois ? 'D' : '') + (o.veu ? 'V' : ''); return m;
  },
  // de longe usa a malha leve (a textura é a mesma, não dá para notar)
  troca(M, d) { const q = M.userData.lod; if (!q || !q.gl) return; const l = M.geometry === q.gl; if (!l && d > 6.4) M.geometry = q.gl; else if (l && d < 5.7) M.geometry = q.g; },
  cria(k, o = {}) { // { root, malha, B: ossos pelo nome }
    const D = this.d[k], root = new THREE.Group(), raiz = new THREE.Group(), B = {}, A = [], inv = []; root.add(raiz); D.H.ossos.forEach((b, i) => { const q = new THREE.Bone(), pai = b.p >= 0 ? D.H.ossos[b.p].o : [0, 0, 0]; q.position.set(b.o[0] - pai[0], b.o[1] - pai[1], b.o[2] - pai[2]); q.name = b.n; q.userData.p0 = q.position.clone(); (b.p >= 0 ? A[b.p] : raiz).add(q); A.push(q); B[b.n] = q; inv.push(new THREE.Matrix4().makeTranslation(-b.o[0], -b.o[1], -b.o[2])); });
    const M = new THREE.SkinnedMesh(D.g, o.mat || (D.m = D.m || {})[JSON.stringify(o)] || (D.m[JSON.stringify(o)] = this.material(D, o))); M.castShadow = M.receiveShadow = !o.perto; const lo = new V3(...D.H.lo), hi = new V3(...D.H.hi); M.boundingBox = new THREE.Box3(lo, hi); M.boundingSphere = new THREE.Sphere(lo.clone().add(hi).multiplyScalar(.5), lo.distanceTo(hi) * .62); M.userData.lod = D; root.add(M); root.updateMatrixWorld(true); M.bind(new THREE.Skeleton(A, inv), new THREE.Matrix4()); return { root, raiz, malha: M, B };
  }
};
