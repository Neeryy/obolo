'use strict';
/* ===== Carrasco, Bruxa, Górgona e Lobisomem feitos no Meshy (modelos/*2.json) =====
   Quando o arquivo chega, substitui a versão antiga; se não chegar, fica a antiga. Mesmo formato: { root, h, r, anim(dt, m) }.
   O machado e a vassoura são os dos modelos antigos (modelos/machado2 e vassoura2), presos na mão e no corpo dos novos. */
MODELOS.LISTA.push('carrasco2', 'bruxa2', 'gorgona2', 'lobisomem2', 'machado2', 'vassoura2');
// movimento fluido: cada osso segue a pose calculada com um pouco de atraso, sem trancos quando o monstro troca de passo ou de ação
function fluido(v, k = 14) {
  if (!v || v.__fl) return v; v.__fl = true; const os = []; v.root.traverse(o => { if (o.isBone) os.push(o); }); if (v.root.children[0] && !os.includes(v.root.children[0])) os.push(v.root.children[0]);
  const Q = os.map(o => o.quaternion.clone()), P = os.map(o => o.position.clone()), an = v.anim; let ini = false;
  v.anim = (dt, m) => { an(dt, m); const f = ini ? 1 - Math.exp(-k * Math.min(Math.max(dt, 0), .1)) : 1; ini = true; for (let i = 0; i < os.length; i++) { const o = os[i]; Q[i].slerp(o.quaternion, f); o.quaternion.copy(Q[i]); P[i].lerp(o.position, f); o.position.copy(P[i]); } };
  return v;
}
// passo contínuo: a fase anda com a velocidade, então trocar de andar para correr não pula a perna
const fase = () => { let p = 0; return (dt, hz) => (p += Math.min(Math.max(dt, 0), .1) * hz); };
const MESHY2 = {
  carrasco() {
    const v = MODELOS.cria('carrasco2', { luz: 1.1 }), B = v.B, r = v.raiz, ph = fase(); let V = 0, E = 0, S = 0;
    // a mão direita foi fechada no Blender em volta de um cabo de frente para trás; o machado entra nesse buraco e acompanha a mão
    const ax = MODELOS.d.machado2 ? MODELOS.cria('machado2', { luz: 1.05 }) : null, pega = new THREE.Group(), alin = new THREE.Group(); B.mao_d.add(pega); pega.position.set(.03, -.02, -.05); pega.add(alin); alin.rotation.x = .686 + Math.PI;
    if (ax) { alin.add(ax.root); ax.root.position.set(-.037, .017, -.014); ax.malha.frustumCulled = false; }
    return fluido({ root: v.root, h: 2.3, r: .6, anim(dt, m) {
      const t = m.t; V = damp(V, m.moving ? 1 : 0, 4, dt); E = damp(E, m.ato === 1 ? 1 : 0, m.ato === 1 ? 4.2 : 12, dt); S = damp(S, m.ato === 2 ? 1 : 0, m.ato === 2 ? 22 : 4, dt); const w = ph(dt, 3.1), sn = Math.sin(w), cs = Math.cos(w), ar = Math.sin(t * 1.5), L = Math.max(E, S), q = 1 - L;
      r.position.set(sn * V * .05 * q, Math.abs(cs) * V * .05 - S * .14, S * .1); r.rotation.set(0, 0, sn * V * .035 * q);
      giro(B.quadril, V * .05 + S * .35 - E * .08, sn * V * .1 * q, 0); giro(B.coluna, ar * .012 + S * .3 - E * .1, -sn * V * .1 * q, sn * V * .04); giro(B.peito, ar * .018 + S * .18 - E * .2, -sn * V * .06 - E * .1, 0);
      giro(B.pescoco, .05 - S * .25 + E * .08, 0, 0); giro(B.cabeca, .06 - S * .3 + E * .18, Math.sin(t * .6) * .18 * q, Math.sin(t * .45) * .1 + sn * V * .04); giro(B.capuz, V * Math.abs(cs) * .08 - S * .15, 0, -sn * V * .08 + Math.sin(t * 1.1) * .03);
      for (const [l, k] of [['_e', 1], ['_d', -1]]) { const p = sn * k, d = Math.max(0, cs * k); giro(B['coxa' + l], -p * V * .4 - d * V * .1 - S * .45 * (k > 0 ? 1.4 : -.4), 0, 0); giro(B['canela' + l], d * V * .6 + S * (k > 0 ? .6 : .4)); giro(B['pe' + l], p * V * .2 - d * V * .2); }
      // braço direito arrasta o machado; no golpe ele sobe por cima da cabeça e desce no chão
      giro(B.braco_d, -E * 2.25 - S * .95 + sn * V * .06 * q, 0, -E * .15); giro(B.antebraco_d, -E * .85 + S * .35 - .1, 0, 0); giro(B.mao_d, .55 * q - E * .1 + S * .7 + V * Math.abs(cs) * .05 * q, 0, 0);
      giro(B.braco_e, sn * V * .35 * q - E * .25 - S * .2, 0, (.04 + ar * .01) * q); giro(B.antebraco_e, -.2 * q - V * .15 * q - E * .5 - S * .3, 0, 0); giro(B.mao_e, -.1 * L);
      giro(B.avental, -Math.abs(sn) * V * .18 + .02 - S * .3, 0, sn * V * .04);
    } }, 13);
  },
  bruxa() {
    const v = MODELOS.cria('bruxa2', { luz: 1.45 }), B = v.B, root = v.root, r = v.raiz; let S = 0, V = 0, R = 0, M = 0, qy = 0;
    const notes = part(root, (b, g) => { g.k = 2; for (let i = 0; i < 3; i++) { const x = -.5 + i * .5, y = 2.1 + (i % 2) * .25; g.sph(.05, '#c8ff7a', x, y, 0, 1.2, .8, .4); g.box(.015, .22, .015, '#c8ff7a', x + .05, y + .11, 0); g.box(.08, .03, .015, '#c8ff7a', x + .08, y + .21, 0, 0, 0, -.4); } });
    // a vassoura da bruxa antiga, presa embaixo do quadril: ela vai sentada, com a palha para trás
    const vs = MODELOS.d.vassoura2 ? MODELOS.cria('vassoura2', { luz: 1.1 }) : null; if (vs) { r.add(vs.root); vs.root.position.set(0, .47, .05); vs.malha.frustumCulled = false; }
    return fluido({ root, h: 2.0, r: .45, anim(dt, m) {
      const t = m.t, o = Math.sin(t * 2), k2 = Math.sin(t * 3.2); S = damp(S, m.sing ? 1 : 0, 5, dt); V = damp(V, m.moving ? 1 : 0, 4, dt); R = damp(R, m.ras ? 1 : 0, 7, dt); M = damp(M, m.mira ? 1 : 0, 5, dt); const N = 1 - S;
      r.position.y = .28 + o * .08 + M * .5 + R * .35; r.rotation.set(V * .12 + R * .7 - M * .25, Math.sin(t * .7) * .05, S * k2 * .1 + Math.sin(t * 1.3) * .03); if (vs) giro(vs.root, V * .05 + o * .03, 0, Math.sin(t * 1.3) * .04);
      giro(B.quadril, 0, S * k2 * .08, 0); giro(B.coluna, .04 - S * .1 + o * .02, S * k2 * .1, 0); giro(B.peito, .06 - S * .15 + Math.sin(t * 2 + 1) * .025, S * k2 * .1, 0); giro(B.pescoco, -.04 - S * .1, S * k2 * .12, 0);
      qy = damp(qy, m.sing ? k2 * .25 : Math.sin(t * .8) * .25, 6, dt); giro(B.cabeca, -.12 - V * .1 - S * .1, qy, Math.sin(t * 1.1) * .06); giro(B.chapeu, -V * .15 + Math.sin(t * 2 - .6) * .05, 0, S * -k2 * .15 + Math.sin(t * 1.4) * .05);
      for (const [l, k] of [['_e', 1], ['_d', -1]]) { const p = k2 * k; giro(B['braco' + l], N * (-.35 + Math.sin(t * 1.9 + k) * .08) - S * (.9 + p * .4), 0, k * (.08 + S * .45)); giro(B['antebraco' + l], N * -.5 - S * (.6 + p * .25), 0, 0); giro(B['mao' + l], N * (.3 + Math.sin(t * 2.3 + k) * .12) + S * p * .4, 0, 0);
        giro(B['coxa' + l], -.75 - V * .15 + Math.sin(t * 2 + k * 1.2) * .05, 0, k * .14); giro(B['canela' + l], 1.0 + V * .15 + Math.sin(t * 2 + k * 1.2 - .8) * .08); }
      notes.visible = !!m.sing; notes.position.y = (t * .4) % .5; notes.rotation.y = t;
    } }, 11);
  },
  gorgona() {
    const v = MODELOS.cria('gorgona2', { luz: 1.15 }), B = v.B, r = v.raiz, ph = fase(); let C = 0, V = 0;
    return fluido({ root: v.root, h: 1.9, r: .55, anim(dt, m) {
      const t = m.t; C = damp(C, m.hunt ? 1 : 0, 5, dt); V = damp(V, m.moving ? 1 : 0, 4, dt); const w = ph(dt, lerp(2.2, 3.4, V)), sw = Math.sin(w) * lerp(.35, 1, V), s2 = Math.sin(w - .7) * lerp(.35, 1, V);
      r.position.set(sw * .06, Math.sin(t * 2) * .015, 0); r.rotation.y = Math.sin(t * 1.6) * .06 * V;
      giro(B.base, 0, 0, -sw * .08); giro(B.quadril, C * .05, s2 * .05, sw * .12); giro(B.coluna, C * .08, -s2 * .07, -s2 * .06); giro(B.peito, Math.sin(t * 2) * .02 + C * .1, -s2 * .05, -s2 * .04); giro(B.pescoco, -C * .12, s2 * .05, s2 * .04);
      giro(B.cabeca, -C * .14 + Math.sin(t * 1.3) * .03, (1 - C) * Math.sin(t * .8) * .35, Math.sin(t * 1.1) * .06); giro(B.cabelo, Math.sin(t * 3.7) * .06, Math.sin(t * 2.9) * .08, Math.sin(t * 3.3) * .06);
      for (let i = 1; i <= 5; i++) giro(B['cauda' + i], 0, Math.sin(w * .8 - i * .8) * .07 * (1 + V), 0);
      for (const [l, k] of [['_e', 1], ['_d', -1]]) { const o = Math.sin(t * 3 + k); giro(B['braco' + l], lerp(.05 + Math.sin(t * 1.6 + k) * .05, -.8 + o * .1, C), 0, k * lerp(-.05, .25, C)); giro(B['antebraco' + l], lerp(-.1, -.45, C), 0, 0); }
    } }, 12);
  },
  lobisomem() {
    const v = MODELOS.cria('lobisomem2', { luz: 1.1 }), B = v.B, r = v.raiz, ph = fase(); let R = 0, C = 0, F = 0, A = 0;
    return fluido({ root: v.root, h: 2.05, r: .5, anim(dt, m) {
      const s = m.speed || 0, run = s > 5, t = m.t; R = damp(R, run ? 1 : 0, 4, dt); C = damp(C, m.hunt ? 1 : 0, 6, dt); F = damp(F, m.sniff ? 1 : 0, 5, dt); A = damp(A, run ? .8 : s > .3 ? .38 : .03, 5, dt); const w = ph(dt, lerp(6, 13, R)), sn = Math.sin(w), cs = Math.cos(w), ar = Math.sin(t * 2.1);
      r.position.set(0, lerp(Math.abs(cs) * A * .06, Math.abs(sn) * .12 - .08, R) - F * .06, 0); giro(B.quadril, R * .25 + F * .1, sn * A * .1, 0); giro(B.coluna, R * .18 + F * .18 + ar * .012, -sn * A * .14, 0); giro(B.peito, R * .06 + F * .14 + ar * .02, -sn * A * .1, cs * A * .04);
      const inc = B.quadril.rotation.x + B.coluna.rotation.x + B.peito.rotation.x; giro(B.pescoco, -inc * .45 + F * .3, 0, 0); giro(B.cabeca, -inc * .4 + C * .14 + F * (.22 + Math.sin(t * 12) * .06) + ar * .02, F * Math.sin(t * 1.6) * .5 + (1 - C) * (1 - F) * Math.sin(t * .7) * .25, Math.sin(t * .9) * .05);
      giro(B.mandibula, lerp(.02, .25, C) + C * Math.sin(t * 10) * .05 + Math.max(0, Math.sin(t * .9)) * .06);
      for (const [l, k] of [['_e', 1], ['_d', -1]]) { const p = sn * k, q = cs * k; giro(B['braco' + l], p * A * .9 - C * .45 - inc * .5, 0, k * (.04 + C * .14)); giro(B['antebraco' + l], -.15 - C * .45 - A * .3 - Math.max(0, -p) * A * .35, 0, 0); giro(B['mao' + l], .1 + C * .3 + Math.sin(t * 3 + k) * .05, 0, 0);
        const c = -p * A - B.quadril.rotation.x * .9, d = Math.max(0, q) * A * 1.1; giro(B['coxa' + l], c - d * .3); giro(B['canela' + l], d); giro(B['pe' + l], -(c + d * .1) * .6); }
    } }, 14);
  }
};
for (const k in MESHY2) { const velho = MON[k]; MON[k] = () => MODELOS.d[k + '2'] ? MESHY2[k]() : velho(); }
// os do folclore feitos no Meshy também ganham o movimento fluido
for (const k of ['saci', 'curupira', 'iara', 'boitata', 'mula']) { const f = MON[k]; MON[k] = () => { const v = f(); return MODELOS.d[k] ? fluido(v, 13) : v; }; }
// os rostos de susto na cara foram feitos para os modelos antigos: osso que o modelo novo não tem vira um osso de mentira, sem quebrar o susto
{ const FALSOS = new WeakMap(), falso = () => { const v = () => { const o = new THREE.Vector3(); return o; }, o = { rotation: new THREE.Euler(), position: v(), scale: new THREE.Vector3(1, 1, 1), userData: { p0: v() } }; o.scale.setScalar = function (s) { return this.set(s, s, s); }; return o; };
  for (const k of Object.keys(PAVOR.POSE)) { const f = PAVOR.POSE[k]; PAVOR.POSE[k] = function (B, a, F) { let fs = FALSOS.get(B); if (!fs) FALSOS.set(B, fs = {}); const S = new Proxy(B, { get: (t, n) => (n in t || typeof n !== 'string' ? t[n] : fs[n] || (fs[n] = falso())) }); try { return f.call(this, S, a, F); } catch (e) { } }; } }
