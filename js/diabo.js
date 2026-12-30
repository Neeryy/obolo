'use strict';
/* ===== O demônio do GAME OVER: modelo esculpido (modelos/demonio), braços que alcançam qualquer ponto
   e tudo o que ele sabe fazer: respirar, urrar, sair do poço, galopar, agarrar, comer, quebrar e lamber os beiços. ===== */
const INFERNO = { // texturas do chão e do mar de lava
  t: {},
  async carrega() { await Promise.all(['cor', 'nor', 'bri', 'lava'].map(async k => { try { const t = MODELOS.textura(await MODELOS.foto('inferno_' + k + '.webp'), k !== 'nor'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; this.t[k] = t; } catch (e) { console.warn('inferno ' + k + ':', e.message); } })); },
  chao() { const t = this.t; return this.mc || (this.mc = new THREE.MeshStandardMaterial({ map: t.cor || null, normalMap: t.nor || null, normalScale: new THREE.Vector2(1.1, -1.1), emissiveMap: t.bri || null, emissive: new THREE.Color(t.bri ? '#ffffff' : '#000'), emissiveIntensity: 2.2, roughness: .84, metalness: 0, vertexColors: true, color: t.cor ? '#fff' : '#4a3630' })); },
  lava(k = .5) { return new THREE.MeshBasicMaterial({ map: this.t.lava || null, color: new THREE.Color().setScalar(1).multiplyScalar(this.t.lava ? k : 1).multiply(new THREE.Color(this.t.lava ? '#fff' : '#5a0a04')) }); }
};
{ const ca = MODELOS.carrega; MODELOS.carrega = function (av) { return Promise.all([ca.call(this, av), INFERNO.carrega()]).then(r => r[0]); }; }

class Diabo {
  constructor(luz = 1.5) {
    this.root = new THREE.Group(); this.tem = !!MODELOS.d.demonio; this.t = 0; this.fi = 0; this.w = { corre: 0, anda: 0, urra: 0 }; this.boca = 0; this.fecha = { e: .3, d: .3 }; this.mao = { e: { p: new V3(), k: 0, f: [0, -.3, 1], n: [0, -1, 0] }, d: { p: new V3(), k: 0, f: [0, -.3, 1], n: [0, -1, 0] } }; this.olha = [0, 0]; this.curva = 0; this.lambe = 0; this.asa = 0; this.baixa = 0; this.tras = 0;
    if (this.tem) { const q = MODELOS.cria('demonio', { mat: this.brasa(luz) }); q.malha.frustumCulled = false; this.root.add(q.root); this.B = q.B; this.malha = q.malha; }
    else { const c = new THREE.Group(); for (const n of ['dm_rosto', 'dm_boca', 'dm_queixo']) c.add(make((b, g) => b.peca(n, 0, 0, 0, 0, 0, 0, 1, { g, jit: 0 }))); c.scale.setScalar(.34); c.position.set(0, 2.0, .2); this.root.add(c); this.B = null; } // sem o arquivo do modelo, vai a cara antiga
    this.q = [0, 1, 2, 3, 4, 5].map(() => new THREE.Quaternion()); this.v = Array.from({ length: 9 }, () => new V3());
  }
  // pele em brasa: quem acaba de sair da lava sai derretido e vai esfriando; perto da lava continua aceso
  brasa(luz) {
    const U = this.q0 = { uq: { value: 0 }, uy: { value: -999 }, uf: { value: 1 }, ut: TIME }, m = Diabo.mat || (Diabo.mat = MODELOS.material(MODELOS.d.demonio, { luz, brilho: 3.4 })); if (m.userData.fogo) { this.q0 = m.userData.fogo; return m; } m.userData.fogo = U; const f = m.onBeforeCompile;
    m.onBeforeCompile = s => { f(s); Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vMu,vCo;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvMu = (modelMatrix * vec4(transformed, 1.)).xyz; vCo = position;');
      s.fragmentShader = `varying vec3 vMu,vCo;uniform float uq,uy,uf,ut;
        float hF(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
        float nF(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hF(i),hF(i+vec3(1,0,0)),f.x),mix(hF(i+vec3(0,1,0)),hF(i+vec3(1,1,0)),f.x),f.y),mix(mix(hF(i+vec3(0,0,1)),hF(i+vec3(1,0,1)),f.x),mix(hF(i+vec3(0,1,1)),hF(i+vec3(1,1,1)),f.x),f.y),f.z);}
        ` + s.fragmentShader.replace('#include <lights_physical_fragment>', `{ float hq = max(0., vMu.y - uy) / uf, ca = clamp(max(uq, exp(-hq) * step(uy, vMu.y + uf)) , 0., 1.);
          if (ca > .01) { float no = nF(vec3(vCo.x * 11., vCo.y * 3.4 + ut * 1.9, vCo.z * 11.)) * .62 + nF(vec3(vCo.x * 31., vCo.y * 9. + ut * 3.1, vCo.z * 31.)) * .38, k = smoothstep(no * .85 + .04, no * .85 + .42, ca * 1.12); float cr = nF(vec3(vCo.x * 17., vCo.y * 12. + ut * .5, vCo.z * 17.) + no * 2.), cs = smoothstep(.60, .44, cr), lu = .45 + 1.3 * clamp(dot(diffuseColor.rgb, vec3(.4, .4, .2)), 0., 1.), fr = pow(clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 1.3) * .8 + .2; diffuseColor.rgb *= 1. - .6 * k; vec3 qu = mix(vec3(.20, .010, .001), vec3(1.05, .13, .008), cs); qu = mix(qu, vec3(1.7, .62, .07), smoothstep(.40, .22, cr) * k); totalEmissiveRadiance += qu * k * fr * lu * 1.25 + vec3(.16, .010, .0) * ca * .5 * fr; } }
          #include <lights_physical_fragment>`); };
    m.customProgramCacheKey = () => 'obolo-diabo'; return m;
  }
  calor(q, y, f) { const U = this.q0; if (!U) return; U.uq.value = q; U.uy.value = y; U.uf.value = f; } // quanto derreteu, altura da lava e até onde ela esquenta
  g(b, x = 0, y = 0, z = 0) { const r = this.B[b].rotation; r.set(r.x + x, r.y + y, r.z + z); }
  // o braço chega até um ponto do mundo; o cotovelo sai para fora e para trás
  alcanca(l, p, k) {
    if (k < .01) return; const s = l === 'e' ? 1 : -1, B = this.B, a = B['braco_' + l], f = B['antebraco_' + l], m = B['mao_' + l], [S, T, d, n, E, u1, u2, w1] = this.v, [P, q1, q2, r, l1, l2] = this.q; a.getWorldPosition(S); a.parent.getWorldQuaternion(P); const e = this.root.scale.x * (this.pai || 1); u1.copy(f.userData.p0); u2.copy(m.userData.p0); const L1 = u1.length() * e, L2 = u2.length() * e; u1.normalize(); u2.normalize();
    T.copy(p); d.subVectors(T, S); let D = d.length() || .001; d.divideScalar(D); D = clamp(D, Math.abs(L1 - L2) + .02 * e, (L1 + L2) * .995); const c = clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1);
    n.set(s * .85, .15, -.75).applyQuaternion(this.root.getWorldQuaternion(r)); n.addScaledVector(d, -n.dot(d)).normalize(); E.copy(d).multiplyScalar(c).addScaledVector(n, Math.sqrt(1 - c * c)); // direção do braço
    w1.copy(u1).applyQuaternion(P); q1.setFromUnitVectors(w1, E).multiply(P); l1.copy(P).invert().multiply(q1); T.copy(d).multiplyScalar(D).addScaledVector(E, -L1).normalize(); w1.copy(u2).applyQuaternion(q1); q2.setFromUnitVectors(w1, T).multiply(q1); l2.copy(q1).invert().multiply(q2);
    a.quaternion.slerp(l1, k); f.quaternion.slerp(l2, k); a.updateMatrixWorld(true);
  }
  // vira a mão: para onde os dedos apontam e para onde a palma olha (na frente dele: x lado, y cima, z frente)
  vira(l, f, n, k) {
    if (k < .01) return; const m = this.B['mao_' + l], [X, Y, Z] = this.v, [R, P] = this.q, M = this.mt || (this.mt = new THREE.Matrix4()); Y.set(-f[0], -f[1], -f[2]).normalize(); Z.set(-n[0], -n[1], -n[2]); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); X.crossVectors(Y, Z); M.makeBasis(X, Y, Z); R.setFromRotationMatrix(M); this.root.getWorldQuaternion(P).multiply(R); m.parent.getWorldQuaternion(R).invert(); m.quaternion.slerp(R.multiply(P), k); m.updateMatrixWorld(true);
  }
  pega(l, f, n) { const m = this.mao[l], s = l === 'e' ? 1 : -1; m.f = [f[0] * s, f[1], f[2]]; m.n = [n[0] * s, n[1], n[2]]; }
  pontoBoca(v) { if (!this.B) return this.root.localToWorld(v.set(0, 1.4, .5)); return this.B.cabeca.localToWorld(v.set(0, -.07, .40)); }
  pontoMao(v) { if (!this.B) return this.root.localToWorld(v.set(0, 1.2, .9)); return this.B.dedos_e.localToWorld(v.set(-.04, -.08, .02)); }
  pose(dt, vel = 0, corre = false) {
    this.t += dt; const t = this.t, B = this.B, w = this.w; if (!B) return; const e = this.root.scale.x; w.corre = damp(w.corre, corre && vel > .5 ? 1 : 0, 7, dt); w.anda = damp(w.anda, !corre && vel > .25 ? 1 : 0, 7, dt); this.fi += dt * (vel / e) * (w.corre > .5 ? 2.15 : 2.9); const c = w.corre, a = w.anda, u = w.urra, f = this.fi, g = (b, x, y, z) => this.g(b, x, y, z), sn = Math.sin;
    for (const n in B) { B[n].rotation.set(0, 0, 0); B[n].position.copy(B[n].userData.p0); }
    const re = sn(t * 1.7), pf = f * 1; B.quadril.position.y += re * .008 - .30 * c + Math.abs(sn(pf)) * .11 * c - Math.abs(sn(f)) * .03 * a - this.baixa;
    g('quadril', .10 + .74 * c + sn(pf * 2) * .07 * c + .05 * a - .16 * u + this.curva * .5, sn(f) * .06 * a, sn(f) * .05 * a); g('coluna', .10 + re * .015 + .10 * c - .14 * u + this.curva * .3, -sn(f) * .08 * a + sn(t * .5) * .03); g('peito', .06 + re * .03 - .10 * u + this.curva * .2, sn(f) * .06 * (a + c));
    g('pescoco', -.10 - .42 * c + .05 * u - this.curva * .35 - this.tras * .4, this.olha[0] * .45); g('cabeca', -.08 + sn(t * .9) * .035 - .40 * c - .22 * u - this.curva * .30 + this.olha[1] - this.tras * .5, this.olha[0] * .55 + sn(t * .6) * .05 * (1 - c), sn(t * .77) * .05 + sn(t * 31) * .03 * u);
    g('mandibula', .03 + Math.max(0, re) * .04 + this.boca * .92 + sn(t * 27) * .035 * u); const li = this.lambe; for (const [i, n] of ['lingua1', 'lingua2', 'lingua3'].entries()) g(n, sn(t * 2.1 - i * .8) * .10 - .10 * u * i - li * [.15, .55, .75][i], sn(t * 1.3 - i * .7) * .12 + sn(t * 5.2 - i * .5) * .42 * li, 0);
    for (const [l, s] of [['e', 1], ['d', -1]]) {
      const F = f + (s > 0 ? 0 : Math.PI), G = pf + (s > 0 ? 0 : 1.1), h = this.fecha[l];
      g('braco_' + l, -.12 + sn(F) * -.35 * a - .25 * u, 0, s * (.14 + .75 * u + re * .015)); g('antebraco_' + l, -.32 - .28 * a - .55 * u, 0, s * .05); g('mao_' + l, -.05 + .25 * u); g('dedos_' + l, h * 1.25 - .55 * u + sn(t * 1.9 + s) * .05); g('pontas_' + l, h * 1.35 - .25 * u + sn(t * 2.3 + s) * .06); g('dedao_' + l, h * .55, 0, s * h * .3);
      // pernas de bode: joelho para a frente, calcanhar para trás
      g('coxa_' + l, -.10 + sn(F) * .52 * a + (-1.02 + sn(G) * .62) * c + .05 * u - this.baixa * 1.3 - this.curva * .5, 0, s * .03); g('canela_' + l, .10 + Math.max(0, Math.cos(F)) * .62 * a + (.62 + Math.max(0, Math.cos(G)) * .75) * c + this.baixa * 2.5); g('tarso_' + l, -.05 - Math.max(0, Math.cos(F)) * .32 * a - (.40 + Math.max(0, Math.cos(G)) * .45) * c - this.baixa * 1.2); g('pe_' + l, .05 + sn(F + .6) * .25 * a + sn(G + .6) * .3 * c);
      const ab = this.asa; g('asa1_' + l, .05 * re - .25 * c, s * (.32 - .62 * ab + .30 * c), s * (sn(t * (2 + 5 * ab)) * (.05 + .10 * ab) + .10 * ab)); g('asa2_' + l, 0, s * (.42 - .70 * ab + sn(t * (2 + 5 * ab) - .8) * (.06 + .10 * ab) + .35 * c), 0);
    }
    g('rabo1', .10 * re - .55 * c, sn(t * 1.4) * .22 + sn(f) * .2 * a); g('rabo2', -.12 - .2 * c, sn(t * 1.4 - .8) * .35); g('rabo3', -.12 - .2 * c, sn(t * 1.4 - 1.6) * .5); const ba = sn(f * 2) * .16 * (a + c); g('tangaf1', -.06 - .62 * c - ba); g('tangaf2', -.05 + ba); g('tangat1', .06 + .30 * c + ba); g('tangat2', .05 - ba);
    this.root.updateMatrixWorld(true);
    if (c > .02) for (const [l, s] of [['e', 1], ['d', -1]]) { const G = pf + 2.2 + (s > 0 ? 0 : 1.1), p = this.root.localToWorld(this.pm || (this.pm = new V3())); this.root.localToWorld(p.set(s * .52, .16 + Math.max(0, sn(G)) * .42, .78 + Math.cos(G) * .62)); const w = c * .95 * (1 - this.mao[l].k); this.alcanca(l, p, w); this.vira(l, [s * .15, -.12 - Math.max(0, sn(G)) * .9, 1], [0, -1, .1], w * .9); }
    for (const l of ['e', 'd']) if (this.mao[l].k > .01) { const m = this.mao[l]; this.alcanca(l, m.p, m.k); this.vira(l, m.f, m.n, m.k); }
  }
}

/* ---------- lava que se mexe: incha, faz onda, espirra e jorra ---------- */
class LavaViva { // disco de lava com relevo; uv(x, z) casa com o mar em volta
  constructor(g, R, na, nr, luz, uv) {
    this.R = R; this.bolha = 0; this.rb = R * .3; this.mexe = .1; this.on = []; const V = [0, 0, 0], U = [...uv(0, 0)], I = []; for (let j = 1; j <= nr; j++) for (let i = 0; i < na; i++) { const a = i / na * TAU, r = R * j / nr, x = Math.sin(a) * r, z = Math.cos(a) * r; V.push(x, 0, z); U.push(...uv(x, z)); }
    for (let i = 0; i < na; i++) I.push(0, 1 + i, 1 + (i + 1) % na); for (let j = 0; j < nr - 1; j++) for (let i = 0; i < na; i++) { const a = 1 + j * na + i, b = 1 + j * na + (i + 1) % na; I.push(a, a + na, b, b, a + na, b + na); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(V.length).fill(1), 3)); q.setIndex(I);
    const m = INFERNO.lava(luz); m.vertexColors = true; this.m = new THREE.Mesh(q, m); this.m.userData.meu = 1; this.m.frustumCulled = false; g.add(this.m);
  }
  onda(f, v, w) { this.on.push({ t: 0, f, v, w }); }
  step(dt, t) {
    const P = this.m.geometry.attributes.position, C = this.m.geometry.attributes.color, p = P.array, c = C.array, R = this.R; for (const o of this.on) o.t += dt; this.on = this.on.filter(o => o.t * o.v < R + o.w * 3);
    for (let i = 0; i < p.length; i += 3) { const x = p[i], z = p[i + 2], r = Math.hypot(x, z), bo = 1 - Math.min(1, r / R), e = Math.min(1, bo * 5), g = Math.exp(-(r * r) / (this.rb * this.rb)); let y = (Math.sin(x * 2.1 / this.rb + t * 2.3) * Math.sin(z * 1.8 / this.rb - t * 1.9) + .6 * Math.sin((x + z) * 3.7 / this.rb + t * 4.1)) * this.mexe * e, k = 1; y += this.bolha * g * (1 + .22 * Math.sin(x * 5 / this.rb + t * 6) * Math.sin(z * 4.3 / this.rb - t * 5)); k += this.bolha / this.rb * g * 2.6;
      for (const o of this.on) { const d = (r - o.t * o.v) / o.w, w = Math.exp(-d * d) * o.f * Math.exp(-o.t * 1.1) * e; y += w; k += Math.max(0, w) / o.w * 1.5; } p[i + 1] = y; c[i] = k; c[i + 1] = k * k * .75 + .25; c[i + 2] = k; } P.needsUpdate = C.needsUpdate = true;
  }
}
class Respingos { // gotas de lava: nascem quase brancas, esticam na velocidade e escurecem
  constructor(g, n = 420) {
    this.n = n; this.i = 0; const m = this.m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ fog: false }), n); m.userData.meu = 1; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.L = Array.from({ length: n }, () => ({ l: 0, v0: 1, s: 0, p: new V3(), v: new V3(), pl: 0 })); this.c = new THREE.Color(); this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.u = new V3(0, 1, 0); this.d = new V3(); this.e = new V3(); for (let i = 0; i < n; i++) { m.setMatrixAt(i, this.M.makeScale(0, 0, 0)); m.setColorAt(i, this.c); } g.add(m);
  }
  solta(x, y, z, vx, vy, vz, s, l = 3) { const q = this.L[this.i = (this.i + 1) % this.n]; q.p.set(x, y, z); q.v.set(vx, vy, vz); q.s = s; q.l = q.v0 = l; q.pl = 0; }
  jorro(x, y, z, n, r, sobe, abre, s, l) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, k = Math.sqrt(Math.random()), f = .35 + .65 * Math.random(); this.solta(x + Math.sin(a) * r * k, y, z + Math.cos(a) * r * k, Math.sin(a) * abre * (.3 + k), sobe * f, Math.cos(a) * abre * (.3 + k), s * (.3 + Math.random() ** 2 * 1.1), l); } }
  step(dt, gr, fundo, piso) { // piso(x, z) diz a altura do chão onde a gota gruda; sem chão, ela some na lava
    const m = this.m, L = this.L; let vivo = 0; for (let i = 0; i < this.n; i++) { const q = L[i]; if (q.l <= 0) { if (q.s) { q.s = 0; m.setMatrixAt(i, this.M.makeScale(0, 0, 0)); } continue; } vivo++; q.l -= dt; if (!q.pl) { q.v.y -= gr * dt; q.p.addScaledVector(q.v, dt); const h = piso && piso(q.p.x, q.p.z); if (h !== null && h !== undefined && h !== false && q.v.y < 0 && q.p.y < h + .02) { q.p.y = h + .015; q.pl = 1; q.l = Math.min(q.l, .9 + Math.random() * .8); q.v0 = q.l * 1.6; } else if (q.p.y < fundo) { q.l = 0; } }
      const k = clamp(q.l / q.v0), f = Math.min(1, q.l * 3) * (this.olho ? smooth(this.longe * .45, this.longe, q.p.distanceTo(this.olho)) : 1), s = Math.max(1e-4, q.s * f); // gota não passa na cara da câmera
      if (q.pl) { this.e.set(s * 1.7, s * .22, s * 1.7); this.Q.identity(); } else { const v = q.v.length(); this.d.copy(q.v).divideScalar(v || 1); this.Q.setFromUnitVectors(this.u, this.d); const st = 1 + Math.min(3.2, v / gr * 2.6); this.e.set(s / Math.sqrt(st), s * st, s / Math.sqrt(st)); } m.setMatrixAt(i, this.M.compose(q.p, this.Q, this.e)); this.c.setRGB(.35 + 1.05 * k, .03 + .52 * k * k, .004 + .10 * k * k * k); m.setColorAt(i, this.c); }
    m.visible = vivo > 0; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true;
  }
}
class Jato { // coluna de lava que sobe, aguenta um pouco e desaba
  constructor(g, x, y, z, h, r) {
    Object.assign(this, { x, y, z, h, r, t: -1 }); const q = new THREE.CylinderGeometry(.5, 1, 1, 20, 14, true).translate(0, .5, 0), P = q.attributes.position, C = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const k = P.getY(i), b = Math.pow(1 - k, .5); const pe = .55 + .45 * smooth(0, .3, k); C[i * 3] = b * pe; C[i * 3 + 1] = b * b * .34 * pe; C[i * 3 + 2] = b * b * .10 * pe; } q.setAttribute('color', new THREE.BufferAttribute(C, 3)); const t = this.tx = INFERNO.t.lava ? INFERNO.t.lava.clone() : null; if (t) { t.needsUpdate = true; t.repeat.set(2, 1.4); }
    this.m = new THREE.Group(); for (const [e, k] of [[1, .8], [.55, 1.15]]) { const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color().setScalar(k), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.scale.set(e, 1, e); m.userData.meu = 1; m.frustumCulled = false; this.m.add(m); } this.m.position.set(x, y, z); this.m.visible = false; g.add(this.m);
  }
  liga() { this.t = 0; }
  step(dt, R) { if (this.t < 0) return; const t = this.t += dt, k = smooth(0, .32, t) * (1 - smooth(1.1, 1.9, t)); this.m.visible = k > .01; if (t > 2) { this.t = -1; return; } const w = this.r * (1 + .10 * Math.sin(t * 31)) * lerp(1.5, 1, k); this.m.scale.set(w, Math.max(.01, this.h * k * (1 + .05 * Math.sin(t * 23))), w); this.m.rotation.y = t * 1.4; if (this.tx) this.tx.offset.y = -t * 2.6; if (t < 1.2) for (let i = 0; i < 3; i++) R.solta(this.x + (Math.random() - .5) * this.r, this.y + this.h * k * (.3 + .7 * Math.random()), this.z + (Math.random() - .5) * this.r, (Math.random() - .5) * 11, 4 + Math.random() * 13, (Math.random() - .5) * 11, .09 + Math.random() * .22, 2.4); }
}
