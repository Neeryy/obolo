'use strict';
/* ===== Física de corpo para os monstros do Meshy =====
   - Rastro: o corpo da Boitatá e a cauda da Górgona passam exatamente por onde a cabeça passou, como cobra de verdade,
     com uma ondulação de lado que cresce quando ela anda.
   - Mola: partes soltas (cauda da Iara e da Mula, chapéu da Bruxa, capuz e avental do Carrasco, fogo da Mula)
     atrasam, balançam e voltam quando o monstro acelera, freia ou vira.
   - Cabelo de cobras da Górgona: cada mecha se contorce sozinha (na placa de vídeo, sem custo de osso). */
const FISICA = {
  _q: new THREE.Quaternion(), _q2: new THREE.Quaternion(), _v: new THREE.Vector3(), _u: new THREE.Vector3(),
  chao(x, z, y0) { try { if (G.L && G.state === 'noite') return G.L.floor(x, z); } catch (e) { } return y0 || 0; },
  // corrente que segue o rastro de uma âncora. B: ossos; ancora: nome do osso da âncora; nomes: corrente da âncora até a ponta
  rastro(B, ancora, nomes, o = {}) {
    const A = B[ancora], cad = nomes.map(n => B[n]), P = [A, ...cad].map(b => { b.updateWorldMatrix(true, false); return b.getWorldPosition(new THREE.Vector3()); });
    // a ponta: continua na direção do último osso
    const fim = P[P.length - 1].clone().add(P[P.length - 1].clone().sub(P[P.length - 2]).multiplyScalar(o.fim ?? .9)); P.push(fim);
    const Lc = [0]; for (let i = 1; i < P.length; i++) Lc.push(Lc[i - 1] + P[i].distanceTo(P[i - 1]));
    const r = []; for (let i = 0; i < P.length - 1; i++) r.push(P[i + 1].clone().sub(P[i]).normalize());
    const altura = P.map(p => p.y); let trilha = null, ultimo = null; const rootQ = new THREE.Quaternion(), Qw = cad.map(() => new THREE.Quaternion()), Qa = new THREE.Quaternion();
    const st = { amp: o.amp ?? .12, onda: o.onda ?? 1.3, cresce: o.cresce ?? 1, fase: 0, V: 0 };
    const local = (m, x, y, z, out) => { const c = Math.cos(m.yaw), s = Math.sin(m.yaw), dx = x - m.pos.x, dz = z - m.pos.z; return out.set(dx * c - dz * s, y - (m.y0 ?? 0), dx * s + dz * c); };
    const mundo = (m, p) => { const c = Math.cos(m.yaw), s = Math.sin(m.yaw); return { x: m.pos.x + p.x * c + p.z * s, y: (m.y0 ?? 0) + p.y, z: m.pos.z - p.x * s + p.z * c }; };
    return {
      st,
      passo(dt, m) {
        if (!m || !m.pos || !isFinite(m.pos.x)) return; const yaw = m.yaw || 0; m.yaw = yaw;
        const a = mundo(m, P[0]);
        if (!trilha || (ultimo && Math.hypot(a.x - ultimo.x, a.z - ultimo.z) > 4)) { trilha = P.map(p => mundo(m, p)); } // começo ou teletransporte (escada): estica na pose de descanso
        ultimo = a; if (Math.hypot(a.x - trilha[0].x, a.z - trilha[0].z) > .025) { trilha.unshift(a); let s = 0; for (let i = 1; i < trilha.length; i++) { s += Math.hypot(trilha[i].x - trilha[i - 1].x, trilha[i].z - trilha[i - 1].z); if (s > Lc[Lc.length - 1] + .5) { trilha.length = i + 1; break; } } } else trilha[0] = a;
        const sp = m.moving ? Math.max(m.speed || 0, 1) : 0; st.V = damp(st.V, m.moving ? 1 : 0, 3, dt); st.fase += dt * (sp / st.onda) * Math.PI * 2 * .8;
        // pontos-alvo ao longo do rastro
        const T = []; let k = 0, acc = 0;
        for (let j = 0; j < P.length; j++) {
          const L = Lc[j]; while (k < trilha.length - 2 && acc + Math.hypot(trilha[k + 1].x - trilha[k].x, trilha[k + 1].z - trilha[k].z) < L) { acc += Math.hypot(trilha[k + 1].x - trilha[k].x, trilha[k + 1].z - trilha[k].z); k++; }
          const p0 = trilha[k], p1 = trilha[Math.min(k + 1, trilha.length - 1)], seg = Math.hypot(p1.x - p0.x, p1.z - p0.z) || 1e-6; let f = clamp((L - acc) / seg, 0, 1); if (k >= trilha.length - 2 && L - acc > seg) f = (L - acc) / seg; // passou do fim: continua reto
          let x = p0.x + (p1.x - p0.x) * f, z = p0.z + (p1.z - p0.z) * f; const tx = (p1.x - p0.x) / seg, tz = (p1.z - p0.z) / seg;
          const w = st.amp * st.V * Math.min(1, L / .5) * (1 + st.cresce * L / Lc[Lc.length - 1]) * Math.sin(L / st.onda * Math.PI * 2 - st.fase); x += -tz * w; z += tx * w;
          T.push(local(m, x, FISICA.chao(x, z, m.y0) + altura[j], z, new THREE.Vector3()));
        }
        // gira cada osso para apontar do seu ponto ao próximo (tudo no espaço do monstro)
        A.parent.updateWorldMatrix(true, false); rootQ.identity(); let paiQ = Qa.copy(rootQ);
        for (let i = 0; i < cad.length + 1; i++) {
          const b = i === 0 ? A : cad[i - 1], d = this._d || (this._d = new THREE.Vector3()); d.copy(T[i + 1]).sub(T[i]); if (d.lengthSq() < 1e-8) continue; d.normalize();
          const q = FISICA._q.setFromUnitVectors(r[i], d); if (i === 0) { b.quaternion.copy(q); paiQ = Qa.copy(q); if (o.solta) o.solta(q); } else { b.quaternion.copy(FISICA._q2.copy(paiQ).invert().multiply(q)); paiQ = Qa.copy(q); }
        }
      },
      // quaternion do osso âncora no espaço do monstro, para quem é filho dele e não deve girar junto
      qa() { return A.quaternion; }
    };
  },
  // mola de um osso: o ângulo segue o alvo com atraso e passa um pouco do ponto
  mola(k = 60, c = 7) { return { v: new THREE.Vector3(), x: new THREE.Vector3(), k, c, passo(dt, alvo) { dt = Math.min(dt, .05); this.v.x += ((alvo.x - this.x.x) * this.k - this.v.x * this.c) * dt; this.v.y += ((alvo.y - this.x.y) * this.k - this.v.y * this.c) * dt; this.v.z += ((alvo.z - this.x.z) * this.k - this.v.z * this.c) * dt; this.x.addScaledVector(this.v, dt); return this.x; } }; },
  // inércia do corpo: quanto o monstro acelerou para a frente, para o lado e virou (no espaço dele)
  inercia() { return { lx: null, lz: null, ly: null, vf: 0, vl: 0, ga: 0, af: 0, al: 0, passo(dt, m) { if (!m || !m.pos || dt <= 0) return this; if (this.lx === null) { this.lx = m.pos.x; this.lz = m.pos.z; this.ly = m.yaw || 0; } const vx = (m.pos.x - this.lx) / dt, vz = (m.pos.z - this.lz) / dt, y = m.yaw || 0, c = Math.cos(y), s = Math.sin(y), f = vx * s + vz * c, l = vx * c - vz * s, g = angD(this.ly, y) / dt; this.lx = m.pos.x; this.lz = m.pos.z; this.ly = y; const k = 1 - Math.exp(-10 * Math.min(dt, .1)); if (Math.abs(f) < 30) { this.af += ((f - this.vf) / dt * .08 - this.af) * k; this.vf += (f - this.vf) * k; } if (Math.abs(l) < 30) { this.al += ((l - this.vl) / dt * .08 - this.al) * k; this.vl += (l - this.vl) * k; } if (Math.abs(g) < 40) this.ga += (g - this.ga) * k; return this; } }; },
  // cabelo de cobras: mexe os vértices do osso "cabelo" na placa de vídeo
  cabelo(v, osso, forca = 1) {
    const M = v.malha, nomes = MODELOS.d && Object.keys(v.B), i = nomes ? nomes.indexOf(osso) : -1; if (!M || i < 0) return;
    const g = M.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = si.count, w = new Float32Array(n);
    for (let k = 0; k < n; k++) for (let c = 0; c < 4; c++) if (si.getComponent(k, c) === i) w[k] += sw.getComponent(k, c);
    if (!g.attributes.mecha) g.setAttribute('mecha', new THREE.BufferAttribute(w, 1));
    const mat = M.material; if (mat.userData.cabelo) return mat.userData.cabelo; const U = { tc: { value: 0 }, fc: { value: forca } }; mat.userData.cabelo = U; const o0 = mat.onBeforeCompile, k0 = mat.customProgramCacheKey;
    mat.onBeforeCompile = sh => { if (o0) o0(sh); Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float mecha; uniform float tc; uniform float fc;').replace('#include <begin_vertex>', `#include <begin_vertex>
        if (mecha > .01) { vec3 p = position; float a = tc * 3.1 + p.x * 23. + p.z * 19.; float b = tc * 2.3 + p.y * 17. + p.x * 11.;
          transformed += vec3(sin(a) * .022, sin(b * 1.3) * .012, cos(a * .9 + p.y * 9.) * .022) * mecha * fc * (.4 + clamp((p.y - 1.62) * 4., 0., 1.6)); }`); };
    mat.customProgramCacheKey = () => (k0 ? k0() : '') + 'cabelo'; mat.needsUpdate = true; return U;
  }
};

/* ---------- onda de cobra: o corpo ondula do pescoço para a cauda e atrasa nas curvas ---------- */
FISICA.onda = function (cad, o = {}) {
  const In = FISICA.inercia(), lag = cad.map(() => FISICA.mola(o.k || 26, o.c || 5)); let fase = 0, V = 0;
  return { In, get V() { return V; }, get fase() { return fase; }, passo(dt, m) {
    In.passo(dt, m); const sp = m.moving ? Math.max(m.speed || 0, 1) : 0; V = damp(V, m.moving ? 1 : 0, 3, dt); fase += dt * (.9 + sp * (o.f || 1.1)); const n = cad.length;
    cad.forEach((b, i) => { if (!b) return; const u = (i + 1) / n, amp = (o.amp || .14) * (.35 + .65 * u) * (.25 + .75 * V), giroLag = lag[i].passo(dt, { x: 0, y: clamp(-In.ga * (o.atraso || .05) * (1 + i * .35), -.5, .5), z: 0 }).y;
      b.rotation.set(Math.sin(fase * .5 - i * .6) * (o.sobe || .03) * V, Math.sin(fase - i * (o.passo || .75)) * amp + giroLag, Math.sin(fase - i * .75 + 1.2) * .03 * V); });
  } };
};

/* ---------- Boitatá: pescoço com inércia e corpo inteiro ondulando ---------- */
FOLK3D.boitata = function () {
  const v = MODELOS.cria('boitata', { luz: 1.5 }), B = v.B, r = v.raiz;
  if (!B.c1) return { root: v.root, h: 1.6, r: .55, anim(dt, m) { const t = m.t, sp = m.moving ? (m.hunt ? 8 : 4.5) : 1.8, A = m.moving ? 1 : .4; r.rotation.y = Math.sin(t * sp * .5) * .08 * A; giro(B.corpo, 0, Math.sin(t * sp * .5 + 1) * .05 * A, 0); } };
  const corpo = Object.keys(B).filter(n => /^c\d+$/.test(n)).sort((a, b) => +a.slice(1) - +b.slice(1)).map(n => B[n]), pesc = ['pescoco1', 'pescoco2', 'pescoco3', 'pescoco4', 'cabeca'].map(n => B[n]);
  const Ob = FISICA.onda([B.corpo, ...corpo], { amp: .16, passo: .7, atraso: .06, f: 1.3 }), Mc = FISICA.mola(45, 7); let C = 0;
  return { root: v.root, h: 1.6, r: .55, anim(dt, m) {
    const t = m.t || 0; C = damp(C, m.hunt ? 1 : 0, 5, dt); Ob.passo(dt, m); const In = Ob.In, V = Ob.V;
    const lat = Mc.passo(dt, { x: clamp(-In.af * .02, -.3, .3), y: clamp(-In.ga * .1 - In.al * .03, -.6, .6), z: clamp(In.ga * .04, -.2, .2) });
    pesc.forEach((b, i) => { if (!b) return; const cab = i === 4, bal = Math.sin(Ob.fase * .8 - i * .7) * .07 * (.4 + V) + Math.sin(t * 1.3 - i * .5) * .04;
      giro(b, (cab ? (m.hunt ? -.16 : .04) + Math.sin(t * 3) * .03 : (m.hunt && i === 1 ? .2 : 0) + Math.sin(t * 1.5 - i * .6) * .04) + lat.x * (cab ? .25 : .35), (cab ? Math.sin(t * .7) * .16 * (1 - C) : bal) + lat.y * (i === 0 ? .5 : .25), (cab ? Math.sin(t * 1.1) * .05 : 0) + lat.z * .3); });
    r.position.y = Math.sin(t * 2.2) * .012; r.rotation.z = Math.sin(Ob.fase) * .02 * V;
  } };
};

/* ---------- Górgona: cauda ondulando, cabelo vivo e corpo com inércia ---------- */
{ const g0 = MESHY2.gorgona; MESHY2.gorgona = function () {
  const v = g0.call(this); let B = null; v.root.traverse(o => { if (o.isSkinnedMesh) B = { malha: o, B: Object.fromEntries(o.skeleton.bones.map(b => [b.name, b])) }; });
  if (!B || !B.B.cauda1) return v; const ossos = B.B, U = FISICA.cabelo({ malha: B.malha, B: ossos }, 'cabelo', 1.15);
  const Oc = FISICA.onda(['cauda1', 'cauda2', 'cauda3', 'cauda4', 'cauda5'].map(n => ossos[n]), { amp: .17, passo: .9, atraso: .08, f: 1.6 }), Mt = FISICA.mola(40, 6), an = v.anim;
  v.anim = (dt, m) => {
    an(dt, m); Oc.passo(dt, m); if (U) U.tc.value = (m.t || 0); const In = Oc.In;
    const lat = Mt.passo(dt, { x: clamp(In.af * .02, -.25, .25), y: 0, z: clamp(-In.al * .03 - In.ga * .05, -.25, .25) }); ossos.coluna.rotation.x += lat.x * .6; ossos.coluna.rotation.z += lat.z; ossos.peito.rotation.z += lat.z * .5; ossos.cabeca.rotation.z -= lat.z * .7;
    ossos.base.rotation.y += Math.sin(Oc.fase + .8) * .05 * Oc.V; ossos.quadril.rotation.y -= Math.sin(Oc.fase + .8) * .05 * Oc.V;
    if (ossos.cabelo) { ossos.cabelo.rotation.x += -lat.x * .8; ossos.cabelo.rotation.z += -lat.z * 1.2; }
  };
  return v;
}; }

/* ---------- molas nos outros ---------- */
FISICA.molas = function (v, lista) { // lista: [osso, quanto gira por aceleração (x frente, z lado, y virada), k, c]
  const In = FISICA.inercia(), M = lista.map(([n, , k, c]) => FISICA.mola(k || 50, c || 6)), an = v.anim; let B = null; v.root.traverse(o => { if (o.isSkinnedMesh && !B) B = Object.fromEntries(o.skeleton.bones.map(b => [b.name, b])); }); if (!B) return v;
  v.anim = (dt, m) => { an(dt, m); In.passo(dt, m); lista.forEach(([n, g], i) => { const b = B[n]; if (!b) return; const a = M[i].passo(dt, { x: clamp(In.af * g[0], -.6, .6), y: clamp(-In.ga * g[2], -.6, .6), z: clamp(-In.al * g[1] - In.ga * g[1] * .5, -.6, .6) }); b.rotation.x += a.x; b.rotation.y += a.y; b.rotation.z += a.z; }); };
  return v;
};
for (const [k, lista] of Object.entries({
  carrasco: [['avental', [.05, .02, .02], 55, 6], ['capuz', [-.03, .03, .02], 70, 7]],
  bruxa: [['chapeu', [-.04, .05, .03], 60, 5]],
  lobisomem: [['mandibula', [.03, 0, 0], 80, 6], ['cabeca', [-.015, .015, .01], 70, 8]]
})) { const m0 = MESHY2[k]; if (m0) MESHY2[k] = function () { return FISICA.molas(m0.call(this), lista); }; }
for (const [k, lista] of Object.entries({
  iara: [['cauda1', [.02, .03, .03], 40, 5], ['cauda2', [.03, .04, .04], 35, 4.5], ['cauda3', [.04, .05, .05], 30, 4], ['cauda4', [.05, .06, .06], 26, 3.5], ['cauda5', [.06, .07, .07], 22, 3]],
  mula: [['cauda', [.06, .06, .05], 45, 4.5], ['fogo', [-.05, .05, .04], 30, 3.5], ['pescoco', [.02, .01, .01], 60, 7]],
  curupira: [['cabeca', [-.02, .02, .01], 70, 7]]
})) { const f0 = FOLK3D[k]; if (f0) FOLK3D[k] = function () { return FISICA.molas(f0.call(this), lista); }; }
