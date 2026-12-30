'use strict';
/* ===== Os monstros novos em movimento: quem mexe os ossos de cada um =====
   Cada função devolve o mesmo que a versão antiga: { root, h, r, anim(dt, m) }. O jeito de agir continua em monsters.js. */
const giro = (o, x = 0, y = 0, z = 0) => o.rotation.set(x, y, z);
// solta um osso do corpo e leva até um ponto do chão (posição e giro medidos a partir do monstro); f de 0 a 1
const SOLTO = { a: new THREE.Matrix4(), b: new THREE.Matrix4(), p: new V3(), q: new THREE.Quaternion(), s: new V3(), e: new THREE.Euler() };
function solta(raiz, o, f, x, y, z, rx, ry, rz) { if (f < .002) return; const S = SOLTO; S.a.identity(); for (let n = o.parent; n && n !== raiz; n = n.parent) { n.updateMatrix(); S.a.premultiply(n.matrix); } S.b.compose(S.p.set(x, y, z), S.q.setFromEuler(S.e.set(rx, ry, rz)), S.s.set(1, 1, 1)); S.b.premultiply(S.a.invert()); S.b.decompose(S.p, S.q, S.s); o.position.lerp(S.p, f); o.quaternion.slerp(S.q, f); }
// vira um osso até a parte seguinte dele apontar para (x, y, z), direção medida no corpo do monstro; f de 0 a 1 mistura com a pose que já está
const RUMO = { q: new THREE.Quaternion(), g: new THREE.Quaternion(), a: new V3(), b: new V3() };
function aponta(raiz, o, filho, f, x, y, z, rol = 0) { if (f < .002) return; const S = RUMO; S.q.identity(); for (let n = o.parent; n && n !== raiz; n = n.parent) S.q.premultiply(n.quaternion); S.b.set(x, y, z).normalize().applyQuaternion(S.q.invert()); S.g.setFromUnitVectors(S.a.copy(filho.userData.p0).normalize(), S.b); if (rol) S.g.multiply(S.q.setFromAxisAngle(S.a, rol)); o.quaternion.slerp(S.g, f); }
// brasa nos olhos: um ponto de luz por cima do olho esculpido, para brilhar de longe no escuro
const olhos = (osso, x, y, z, cor, r, k = 3) => part(osso, (b, g) => { g.k = k; for (const s of [-1, 1]) g.sph(r, cor, s * x, y, z, 1.25, .8, .5); });
const NOVOS = {
  lobisomem() {
    const v = MODELOS.cria('lobisomem'), B = v.B; v.raiz.scale.setScalar(1.1); let R = 0, C = 0, F = 0;
    return { root: v.root, h: 1.9, r: .5, anim(dt, m) {
      const s = m.speed || 0, run = s > 5, w = m.t * (run ? 13 : 6), A = run ? .8 : s > .3 ? .38 : .03, t = m.t; R = damp(R, run ? 1 : 0, 6, dt); C = damp(C, m.hunt ? 1 : 0, 7, dt); F = damp(F, m.sniff ? 1 : 0, 6, dt); const sn = Math.sin(w), cs = Math.cos(w), ar = Math.sin(t * 2.1);
      v.raiz.position.set(0, (run ? Math.abs(sn) * .13 - .1 : Math.abs(cs) * A * .06) - F * .06, 0); giro(B.quadril, R * .32 + F * .12, sn * A * .12, 0); giro(B.coluna, R * .22 + F * .2 + ar * .012, -sn * A * .16, 0); giro(B.peito, R * .08 + F * .16 + ar * .02, -sn * A * .12, cs * A * .05);
      const inc = B.quadril.rotation.x + B.coluna.rotation.x + B.peito.rotation.x; giro(B.pescoco, -inc * .45 + F * .35, 0, 0); giro(B.cabeca, -inc * .45 + C * .16 + F * (.25 + Math.sin(t * 12) * .07) + ar * .02, F * Math.sin(t * 1.6) * .6 + (1 - C) * (1 - F) * Math.sin(t * .7) * .25, Math.sin(t * .9) * .05); giro(B.mandibula, lerp(-.19, .1, C) + C * Math.sin(t * 10) * .06 - F * .1);
      for (const [l, k] of [['_e', 1], ['_d', -1]]) { const p = sn * k, q = cs * k; giro(B['braco' + l], p * A * 1.05 - C * .5 - R * .1 - inc * .6, 0, k * (.05 + C * .16)); giro(B['antebraco' + l], -.18 - C * .5 - A * .35 - Math.max(0, -p) * A * .4, 0, 0); giro(B['mao' + l], .1 + C * .35, 0, 0); giro(B['dedos' + l], C * -.25 + Math.sin(t * 3 + k) * .06); giro(B['pontas' + l], .1 + C * .2);
        const c = -p * A - B.quadril.rotation.x * .9, d = Math.max(0, q) * A * 1.15; giro(B['coxa' + l], c - d * .35); giro(B['canela' + l], d); giro(B['tarso' + l], -d * .55 + Math.max(0, -p) * A * .2); giro(B['pe' + l], -(c + d * .1) * .7); }
      giro(B.cauda1, .15 + R * -.5, Math.sin(t * 4) * .28, 0); giro(B.cauda2, .1 - R * .2, Math.sin(t * 4 - .7) * .3, 0); giro(B.cauda3, .1, Math.sin(t * 4 - 1.4) * .35, 0);
    } };
  },
  vampiro() {
    const v = MODELOS.cria('vampiro', { luz: 1.1 }), B = v.B, root = v.root; let P = 0, C = 0, V = 0;
    const N = 70, pg = new THREE.BufferGeometry(), pp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = RND() * TAU; pp[i * 3] = Math.sin(a) * (.3 + RND() * .3); pp[i * 3 + 1] = RND() * 1.9; pp[i * 3 + 2] = Math.cos(a) * (.3 + RND() * .3); } pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    const spark = new THREE.Points(pg, new THREE.PointsMaterial({ color: new THREE.Color(2.3, 1.9, 2.4), size: .05, transparent: true })); root.add(spark); spark.visible = false;
    return { root, h: 1.95, r: .4, anim(dt, m) {
      const t = m.t; P = damp(P, m.lit ? 1 : 0, 9, dt); C = damp(C, m.hunt && !m.lit ? 1 : 0, 7, dt); V = damp(V, m.moving ? 1 : 0, 6, dt); spark.visible = P > .4; spark.rotation.y += dt * 1.4; spark.material.size = .03 + Math.abs(Math.sin(t * 9)) * .05;
      const w = t * 5, s = Math.sin(w) * V, c = Math.cos(w) * V, ar = Math.sin(t * 1.5), Q = (1 - P); v.raiz.position.y = V * (.05 + Math.sin(t * 10) * .012);
      giro(B.quadril, C * .1, s * .06, 0); giro(B.coluna, C * .12 + ar * .01 - P * .12, P * .25, P * -.1); giro(B.peito, C * .06 + ar * .014 - P * .1, -s * .08 + P * .2, P * -.06); giro(B.pescoco, -C * .1 - P * .1, P * .2, P * .08); giro(B.cabeca, lerp(-C * .16 + ar * .015, -.35, P), lerp((1 - C) * Math.sin(t * .6) * .3, .45, P), lerp(Math.sin(t * .9) * .03, .22, P)); giro(B.mandibula, -.1 + C * .12 + C * Math.abs(Math.sin(t * 6)) * .05);
      giro(B.braco_e, lerp(-s * .3 - C * 1.35, -2.45, P), lerp(-C * .12, 0, P), lerp(-.3 + C * .12, .3, P)); giro(B.antebraco_e, lerp(-.12 - C * .2, -.5, P), 0, lerp(0, 1.5, P)); giro(B.mao_e, lerp(C * -.5, .3, P), 0, 0); giro(B.dedos_e, lerp(C * .55 + Math.sin(t * 4) * .1 * C, .2, P)); giro(B.pontas_e, C * .5);
      giro(B.braco_d, lerp(s * .3 - C * 1.45, -.35, P), lerp(C * .12, 0, P), lerp(.3 - C * .12, -.75, P)); giro(B.antebraco_d, lerp(-.12 - C * .2, -.3, P), 0, lerp(0, -.35, P)); giro(B.mao_d, lerp(C * -.5, 0, P), 0, lerp(0, .5, P)); giro(B.dedos_d, lerp(C * .55 + Math.sin(t * 4 + 2) * .1 * C, -.2, P)); giro(B.pontas_d, C * .5);
      for (const [l, k] of [['_e', 1], ['_d', -1]]) { const p = s * k, q = c * k; giro(B['coxa' + l], -p * .45 - C * .1, 0, k * .02); giro(B['canela' + l], Math.max(0, q) * .75 + V * .05); giro(B['pe' + l], p * .2 + C * .05); giro(B['capaL1' + l], V * .16 + C * .12, 0, k * (P * .75 + C * .1)); giro(B['capaL2' + l], V * .14 + Math.sin(t * 3 + k) * .05, 0, k * P * .25); giro(B['capaL3' + l], V * .16 + Math.sin(t * 3 - 1 + k) * .08); }
      giro(B.capa1, V * .2 + C * .15 + P * .1); giro(B.capa2, V * .16 + Math.sin(t * 3.3) * .05); giro(B.capa3, V * .2 + Math.sin(t * 3.3 - 1) * .09);
    } };
  },
  esqueleto() {
    const v = MODELOS.cria('esqueleto'), B = v.B, K = Object.values(B); let Q = 0, L = 0, V = 0, C = 0, P = 0; // C: empurrando o carrinho; P: abaixado agarrando o carrinho
    return { root: v.root, h: 1.75, r: .4, anim(dt, m) {
      const t = m.t, sp = m.speed || 0, cor = sp > 4, w = t * (cor ? 15 : 8), A = m.moving ? (cor ? .95 : .5) : 0; Q = damp(Q, m.stun > 0 ? 1 : 0, m.stun > 0 ? 9 : 5, dt); L = damp(L, m.loot ? 1 : 0, 9, dt); V = damp(V, A, 8, dt); C = damp(C, m.cartS === 3 ? 1 : 0, 8, dt); P = damp(P, m.cartS === 2 ? 1 : 0, 10, dt); const sn = Math.sin(w), cs = Math.cos(w); for (const b of K) b.position.copy(b.userData.p0);
      v.raiz.position.y = Math.abs(cs) * V * .07; giro(B.quadril, V * .14, sn * V * .16, sn * V * .05); giro(B.coluna, V * .1, -sn * V * .18, 0); giro(B.peito, V * .06 - L * .12, -sn * V * .14, 0); giro(B.pescoco, -V * .15); giro(B.cabeca, -V * .1 - L * .1, Math.sin(t * 3) * .22 * (1 - V * .5), Math.sin(t * 7) * .06); giro(B.mandibula, .06 + Math.max(0, Math.sin(t * 9)) * (.1 + L * .14)); giro(B.saco, Math.sin(w * 2) * V * .1, 0, sn * V * .12);
      for (const [l, k] of [['_e', 1], ['_d', -1]]) { const p = sn * k, q = cs * k; giro(B['braco' + l], lerp(p * V * .8 - .28, -2.75, L), 0, k * lerp(-.22, -.12, L)); giro(B['antebraco' + l], lerp(-.55 - V * .4, -.18, L), 0, k * L * .35); giro(B['mao' + l], lerp(.1, -.7, L), 0, 0); giro(B['dedos' + l], lerp(-.1 + Math.sin(t * 5 + k) * .15, -.25, L)); giro(B['pontas' + l], .1);
        giro(B['coxa' + l], -p * V); giro(B['canela' + l], Math.max(0, q) * V * (k > 0 ? .55 : 1.1)); giro(B['aba' + l], V * .35 + Math.max(0, p) * V * .3, 0, k * V * .1); }
      if (C > .002 || P > .002) { // carrinho: corre curvado com os dois braços esticados no cabo, rindo; antes, abaixa e agarra
        const H = Math.max(C, P), rir = Math.max(0, Math.sin(t * 13)); v.raiz.position.y -= P * .22; giro(B.quadril, B.quadril.rotation.x + C * .18 + P * .45, B.quadril.rotation.y * (1 - H), B.quadril.rotation.z);
        giro(B.coluna, B.coluna.rotation.x + C * .32 + P * .4, B.coluna.rotation.y * (1 - C * .6), 0); giro(B.peito, B.peito.rotation.x + C * .18 + P * .2, B.peito.rotation.y * (1 - C * .6), 0); giro(B.pescoco, B.pescoco.rotation.x - C * .32 - P * .2); giro(B.cabeca, B.cabeca.rotation.x - C * .28 - P * .15 + rir * .08 * C, Math.sin(t * 9) * .12 * C, Math.sin(t * 11) * .05 * C); giro(B.mandibula, .1 + (.22 + rir * .2) * H);
        for (const [l, k] of [['_e', 1], ['_d', -1]]) { const b = B['braco' + l], a = B['antebraco' + l], h = B['mao' + l], q = Math.sin(w + k) * .05 * C; giro(b, lerp(b.rotation.x, -1.32 + q - P * .35, H), 0, k * lerp(b.rotation.z, -.08, H)); giro(a, lerp(a.rotation.x, -.32 - P * .3, H), 0, 0); giro(h, lerp(h.rotation.x, -.25, H), 0, k * .2 * H); giro(B['dedos' + l], lerp(B['dedos' + l].rotation.x, -.9, H)); if (P > .002) { giro(B['coxa' + l], B['coxa' + l].rotation.x - P * .9); giro(B['canela' + l], B['canela' + l].rotation.x + P * 1.2); } }
      }
      if (Q > .002) { // desmonta de susto: cada pedaço cai para um lado
        const f = Q, r = v.raiz, j = Math.sin(t * 24) * .03 * (1 - f); r.position.y *= 1 - f; B.quadril.position.lerp(SOLTO.s.set(0, .2, -.1), f); B.quadril.rotation.x = lerp(B.quadril.rotation.x, 1.32, f); B.coluna.rotation.x = lerp(B.coluna.rotation.x, .1, f); giro(B.saco, -f * .5, 0, f * .5);
        solta(r, B.cabeca, f, .42, .13, .62, .25 + j, -.6, 1.35); solta(r, B.braco_e, f, .62, .06, .1, 1.45, .4, .9); solta(r, B.braco_d, f, -.55, .06, .32, -1.3, .9, -1.2); solta(r, B.coxa_e, f, .3, .08, -.35, 1.5, .55, .1); solta(r, B.coxa_d, f, -.34, .09, -.3, 1.45, -.75, -.1); }
    } };
  },
  bruxa() {
    const v = MODELOS.cria('bruxa'), B = v.B, root = v.root; v.raiz.scale.setScalar(1.06); let S = 0, V = 0, qy = 0;
    const notes = part(root, (b, g) => { g.k = 2; for (let i = 0; i < 3; i++) { const x = -.5 + i * .5, y = 2.4 + (i % 2) * .25; g.sph(.05, '#c8ff7a', x, y, 0, 1.2, .8, .4); g.box(.015, .22, .015, '#c8ff7a', x + .05, y + .11, 0); g.box(.08, .03, .015, '#c8ff7a', x + .08, y + .21, 0, 0, 0, -.4); } });
    return { root, h: 2.1, r: .45, anim(dt, m) {
      const t = m.t, o = Math.sin(t * 2), k2 = Math.sin(t * 3.2); S = damp(S, m.sing ? 1 : 0, 7, dt); V = damp(V, m.moving ? 1 : 0, 5, dt); const N = 1 - S;
      v.raiz.position.y = .3 + o * .09; v.raiz.rotation.set(V * .14, 0, S * k2 * .12); giro(B.vassoura, V * .06 + o * .03, 0, Math.sin(t * 1.3) * .04);
      giro(B.quadril, 0, S * k2 * .1, 0); giro(B.coluna, .04 - S * .1 + o * .02, S * k2 * .1, 0); giro(B.peito, .06 - S * .16 + Math.sin(t * 2 + 1) * .025, S * k2 * .12, 0); giro(B.pescoco, -.04 - S * .12, S * k2 * .15, 0); qy = damp(qy, m.sing ? k2 * .25 : Math.sin(t * .8) * .22, 9, dt); giro(B.cabeca, -.2 - V * .16 - S * .06, qy, Math.sin(t * 1.1) * .06 + N * Math.sin(t * 30) * .006); giro(B.mandibula, -.17 + S * (.10 + Math.abs(Math.sin(t * 8)) * .26) + N * Math.max(0, Math.sin(t * 5)) * .05); giro(B.lingua1, -.12 + Math.sin(t * 2.3) * .06, Math.sin(t * 1.7) * .12, 0); giro(B.lingua2, Math.sin(t * 2.3 - .8) * .12 - S * .3, Math.sin(t * 1.7 - .7) * .22 + S * Math.sin(t * 14) * .3, 0);
      for (const [l, k] of [['_e', 1], ['_d', -1]]) { const p = k2 * k; giro(B['braco' + l], N * (-.42 + Math.sin(t * 1.9 + k) * .08) - S * (.5 + p * .45), 0, k * (.1 + S * .35)); giro(B['antebraco' + l], N * -.55 - S * (.5 + p * .25), 0, 0); giro(B['mao' + l], N * (.45 + Math.sin(t * 2.3 + k) * .1) + S * p * .4, 0, k * -.1); giro(B['dedos' + l], -.12 + Math.sin(t * 3.7 + k * 1.3) * .2); giro(B['pontas' + l], .05 + Math.sin(t * 3.7 + k * 1.3 - .6) * .18);
        giro(B['perna' + l], V * .55 + Math.sin(t * 2 + k * 1.2) * .1); giro(B['bota' + l], .12 + V * .2 + Math.sin(t * 2 + k * 1.2 - .8) * .14); giro(B['saia1' + l], V * .16, 0, k * (.03 + S * p * .1)); giro(B['saia2' + l], V * .2, 0, k * (.02 + Math.sin(t * 2.6 + k) * .07)); }
      giro(B.saiaF1, V * .2 + Math.sin(t * 2.2) * .03); giro(B.saiaF2, V * .28 + Math.sin(t * 2.2 - .8) * .07); giro(B.saiaT1, V * .28 + Math.sin(t * 2.2 + 2) * .03); giro(B.saiaT2, V * .3 + Math.sin(t * 2.2 + 1.2) * .08); giro(B.chapeu1, -V * .1 + Math.sin(t * 2 - .6) * .04, 0, S * -k2 * .12); giro(B.chapeu2, -V * .25 + Math.sin(t * 2 - 1.2) * .1, 0, S * -k2 * .25 + Math.sin(t * 1.4) * .08);
      notes.visible = !!m.sing; notes.position.y = (t * .4) % .5; notes.rotation.y = t;
    } };
  },
  noiva() {
    const v = MODELOS.cria('noiva', { vidro: .93, alma: '#2c5580', luz: 1.05 }), B = v.B, root = v.root, r = v.raiz, u = MODELOS.d.noiva_veu ? MODELOS.cria('noiva_veu', { vidro: .34, veu: 1, alma: '#3a6a9a' }) : null, W = u ? u.B : null; let C = 0, K = 0, V = 0, X = 0; if (u) { B.cabeca.add(u.root); u.malha.castShadow = false; u.malha.renderOrder = 2; }
    const tears = part(root, (b, g) => { g.k = .8; for (let i = 0; i < 7; i++) g.sph(.016, '#9fd8ff', Math.sin(i * 2.4) * .5, .4 + i * .2, Math.cos(i * 2.4) * .5, 1, 1.5, 1); });
    return { root, h: 1.95, r: .4, anim(dt, m) {
      const t = m.t, ar = Math.sin(t * 1.5), bat = Math.sin(t * 14); C = damp(C, m.near ? 1 : 0, 6, dt); K = damp(K, m.knock ? 1 : 0, 8, dt); V = damp(V, m.moving ? 1 : 0, 4, dt); const I = 1 - C, tr = C > .03 && C < .97 ? Math.sin(t * 61) : 0;
      X = C > .42 ? 1 : 0; B.rostoA.scale.setScalar(X ? .001 : 1); B.rostoB.scale.setScalar(X ? 1 : .001); // dois rostos: o bonito e o de verdade
      r.position.set(0, .12 + Math.sin(t * 1.7) * .06, K * bat * .03); r.rotation.x = .02 + C * .1; giro(B.quadril, C * .05, 0, 0); giro(B.coluna, .03 + C * .06 + ar * .012, 0, Math.sin(t * .8) * .02); giro(B.peito, .05 * I + C * .04 + ar * .016, 0, Math.sin(t * .8 - .5) * .02);
      giro(B.pescoco, .12 * I - C * .12, 0, 0); giro(B.cabeca, lerp(.2, -.14, C) - K * .06, I * Math.sin(t * .5) * .14, Math.sin(t * 1.1) * .1 + K * .2 + C * .08 + tr * .16); giro(B.mandibula, -.16 + C * .16 + Math.sin(t * 7) * .04);
      for (const [l, k] of [['_e', 1], ['_d', -1]]) { const o = Math.sin(t * 2.6 + k); giro(B['braco' + l], ar * .02); giro(B['antebraco' + l]); giro(B['mao' + l]); giro(B['dedos' + l]); giro(B['pontas' + l]); giro(B['dedao' + l]);
        if (C > .002) { aponta(r, B['braco' + l], B['antebraco' + l], C, k * .28, -.18 + o * .05, 1); aponta(r, B['antebraco' + l], B['mao' + l], C, k * -.1, .16 + o * .07, 1); aponta(r, B['mao' + l], B['dedos' + l], C, k * .05, .28, 1); giro(B['dedos' + l], C * (.2 + o * .16), 0, 0); giro(B['pontas' + l], C * (.3 + o * .2), 0, 0); }
        giro(B['mecha' + l], -(B.cabeca.rotation.x + B.pescoco.rotation.x) * .7 + V * .12, 0, -B.cabeca.rotation.z * .6 + Math.sin(t * 1.9 + k) * .02); giro(B['saia1' + l], V * .1, 0, k * Math.sin(t * 1.7 + k) * .02); giro(B['saia2' + l], V * .18, 0, k * Math.sin(t * 1.7 + k - .9) * .05); }
      if (K > .002) { aponta(r, B.braco_d, B.antebraco_d, K, -.35, -.3, 1); aponta(r, B.antebraco_d, B.mao_d, K, .12, .75 + bat * .3, 1); }
      const f = Math.max(.001, 1 - C * 1.3); B.buque.scale.setScalar(f); giro(B.cab1, -(B.cabeca.rotation.x + B.pescoco.rotation.x) * .6 + V * .1, 0, -B.cabeca.rotation.z * .6); giro(B.cab2, V * .16 + Math.sin(t * 2) * .03);
      giro(B.saiaF1, V * .08 + Math.sin(t * 1.7) * .015); giro(B.saiaF2, V * .16 + Math.sin(t * 1.7 - .9) * .04); giro(B.saiaT1, V * .14 + Math.sin(t * 1.7 + 2) * .015); giro(B.saiaT2, V * .24 + Math.sin(t * 1.7 + 1.1) * .05);
      if (u) { const cx = r.rotation.x + B.pescoco.rotation.x + B.cabeca.rotation.x + B.peito.rotation.x + B.coluna.rotation.x + B.quadril.rotation.x; giro(W.v1, -cx * .4 + V * .1, 0, -B.cabeca.rotation.z * .5); giro(W.v2, -cx * .3 + V * .12 + Math.sin(t * 2.3) * .03, 0, -B.cabeca.rotation.z * .3); giro(W.v3, V * .14 + Math.sin(t * 2.3 - .9) * .06); for (const [l, k] of [['_e', 1], ['_d', -1]]) { giro(W['l1' + l], -cx * .4 + V * .1, 0, -B.cabeca.rotation.z * .5); giro(W['l2' + l], -cx * .3 + V * .12, 0, k * Math.sin(t * 2.1 + k) * .03 - B.cabeca.rotation.z * .3); giro(W['l3' + l], V * .14, 0, k * Math.sin(t * 2.1 + k - .9) * .06); } }
      tears.position.y = -(t * .5) % .3; tears.rotation.y = t * .5;
    } };
  },
  gorgona() {
    const v = MODELOS.cria('gorgona'), B = v.B, root = v.root, r = v.raiz, u = MODELOS.cria('gorgona_cauda'), T = Object.values(u.B), N = T.length, trail = []; let C = 0, V = 0, rab = 0, ry = 0; u.malha.frustumCulled = false;
    const passo = 2.8 / N, C_ = []; for (let i = 0; B['c' + i + 'a']; i++) C_.push([B['c' + i + 'a'], B['c' + i + 'b'], B['c' + i + 'c'], i]);
    return { root, extra: u.root, h: 1.9, r: .5, anim(dt, m) {
      const t = m.t, p = m.pos, yaw = m.yaw, cy = Math.cos(yaw), sy = Math.sin(yaw); C = damp(C, m.hunt ? 1 : 0, 6, dt); V = damp(V, m.moving ? 1 : 0, 5, dt);
      if (!trail.length || m.reset) { trail.length = 0; for (let i = 0; i < 80; i++) trail.push([p.x - sy * i * .06, p.z - cy * i * .06]); m.reset = 0; }
      const sway = Math.sin(t * 3.2) * .16 * lerp(.4, 1, V), hx = p.x + cy * sway, hz = p.z - sy * sway; if (Math.hypot(hx - trail[0][0], hz - trail[0][1]) > .06) { trail.unshift([hx, hz]); if (trail.length > 90) trail.pop(); }
      // a cauda segue o rastro do corpo: um ponto do rastro para cada osso
      let k = 0, ax = hx, az = hz, bx = trail[0][0], bz = trail[0][1], seg = Math.hypot(bx - ax, bz - az), falta = .13, px = hx, pz = hz;
      for (let i = 0; i < N; i++) { while (falta > seg && k < trail.length - 1) { falta -= seg; ax = bx; az = bz; k++; bx = trail[k][0]; bz = trail[k][1]; seg = Math.hypot(bx - ax, bz - az); } const f = seg > 1e-5 ? Math.min(1.5, falta / seg) : 0, x = lerp(ax, bx, f), z = lerp(az, bz, f), b = T[i]; b.position.set(x, b.userData.p0.y, z); if (Math.hypot(px - x, pz - z) > .001) b.rotation.y = Math.atan2(px - x, pz - z); px = x; pz = z; falta += passo; }
      T[N - 1].rotation.x = Math.sin(t * 34) * .05 * C - .12;
      // o tronco se inclina e a base gira para encontrar a cauda
      let d = T[1].rotation.y - yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); ry = damp(ry, clamp(d, -1.3, 1.3), 14, dt); r.position.set(sway, Math.sin(t * 2) * .012, 0); giro(B.base, 0, 0, 0); giro(B.rabo, 0, ry, 0);
      const s2 = Math.sin(t * 3.2 - .7) * lerp(.4, 1, V); giro(B.serp1, .02, 0, -sway * .35); giro(B.serp2, -.05 + C * .1, 0, sway * .2); giro(B.quadril, C * .06, s2 * .06, sway * .55); giro(B.coluna, C * .08, -s2 * .08, -s2 * .05); giro(B.peito, Math.sin(t * 2) * .02 + C * .08, -s2 * .06, -s2 * .04); giro(B.pescoco, -C * .12, s2 * .05, s2 * .05); giro(B.cabeca, -C * .14, (1 - C) * Math.sin(t * .8) * .25, s2 * .05); giro(B.mandibula, lerp(-.2 + Math.sin(t * 1.3) * .03, .04 + Math.sin(t * 6) * .06, C));
      for (const [l, q] of [['_e', 1], ['_d', -1]]) { const o = Math.sin(t * 3 + q); giro(B['braco' + l], lerp(.12 + Math.sin(t * 1.6 + q) * .05, -.75 + o * .1, C), 0, q * lerp(-.18, .12, C)); giro(B['antebraco' + l], lerp(.18, -.35, C), q * lerp(0, .15, C), 0); giro(B['mao' + l], lerp(.25, -.35 + o * .1, C), 0, 0); giro(B['dedos' + l], lerp(.1 + Math.sin(t * 2.2 + q) * .1, -.1 + o * .2, C)); giro(B['pontas' + l], lerp(.1, .35, C)); }
      { const f = Math.pow(Math.max(0, Math.sin(t * 1.9)), 6) * (.6 + C * .4), g = Math.sin(t * 31) * f; giro(B.lingua1, -.35 * f + g * .22, Math.sin(t * 2.3) * .12, 0); giro(B.lingua2, -.5 * f + g * .5, Math.sin(t * 2.3 - .8) * .2, 0); } // a língua sai, treme e volta
      for (const [a, b, c, i] of C_) { const f = t * (2.1 + (i % 4) * .23) * (1 + C * .5) + i * 1.7, w = .13 + C * .06; giro(a, Math.sin(f) * w, Math.sin(f * .8 + 1) * w, Math.cos(f * .9) * w); giro(b, Math.sin(f - .9) * w * 1.5, 0, Math.cos(f * .9 - .9) * w * 1.6); giro(c, Math.sin(f - 1.8) * w * 2.2, Math.sin(f * .7) * .25, Math.cos(f * .9 - 1.8) * w * 1.8); }
    } };
  },
  anjo() {
    const v = MODELOS.cria('anjo', { luz: 1.02 }), B = v.B, r = v.raiz; let era = null;
    return { root: v.root, h: 2.3, r: .5, anim(dt, m) { // estátua: a pose muda de uma vez, nunca em movimento
      const near = !!(m.near && !m.stun), t = m.t, treme = m.moving ? Math.sin(t * 30) * .02 : 0; r.rotation.z = treme; if (near === era) return; era = near; const E = near ? 1 : 0;
      B.rostoA.scale.setScalar(near ? .001 : 1); B.rostoB.scale.setScalar(near ? 1 : .001); giro(B.quadril, E * .1); giro(B.peito, E * .1 + (1 - E) * .05); giro(B.pescoco, near ? -.02 : .2); giro(B.cabeca, near ? -.1 : .24, 0, near ? .1 : 0); giro(B.mandB, -.12);
      for (const [l, k] of [['_e', 1], ['_d', -1]]) { giro(B['braco' + l], 0, 0, k * -.062); for (const o of ['antebraco', 'mao', 'dedos', 'pontas', 'dedao']) giro(B[o + l]);
        if (near) { aponta(r, B['braco' + l], B['antebraco' + l], 1, k * .42, -.06 + k * .1, 1); aponta(r, B['antebraco' + l], B['mao' + l], 1, k * -.18, .22 + k * .06, 1); aponta(r, B['mao' + l], B['dedos' + l], 1, k * -.02, .42, 1, k * 1.25); giro(B['dedos' + l], 0, 0, k * -.42); giro(B['pontas' + l], 0, 0, k * -.75); giro(B['dedao' + l], .35); }
        giro(B['asa' + l], near ? -.12 : .06, near ? k * -.3 : 0, near ? k * .2 : k * -.05); giro(B['asa2' + l], 0, near ? k * -.25 : 0, near ? k * .16 : 0); }
    } };
  },
  cavaleiro() {
    const v = MODELOS.cria('cavaleiro', { brilho: 1.45 }), B = v.B, r = v.raiz; let G_ = 0, V = 0, E = 0, C = 0;
    // pata: osso de cima, dobra e pé; a fase é a mesma do passo antigo
    const PT = [['_d', 0, 0], ['_e', .7, 0], ['_d', 3.4, 1], ['_e', 4.1, 1]];
    return { root: v.root, h: 2.6, r: .8, anim(dt, m) {
      const t = m.t, sp = m.speed || 0, gal = sp > 8, w = t * (gal ? 15 : sp > .5 ? 9 : 0); V = damp(V, gal ? .95 : sp > .5 ? .55 : 0, 7, dt); G_ = damp(G_, gal ? 1 : 0, 5, dt); C = damp(C, m.hunt ? 1 : 0, 6, dt); E = damp(E, m.rear || 0, 9, dt); const A = V * (1 - E), sn = Math.sin(w), ar = Math.sin(t * 1.4), th = sn * A * .08 - E * .55;
      r.rotation.x = th; r.position.set(0, Math.abs(Math.sin(w * .5)) * A * .2 + E * .7 * -Math.sin(th) + ar * .006, E * -.7 * (1 - Math.cos(th)));
      const nd = Math.sin(w + .6) * A; giro(B.pesc1, nd * .1 + G_ * .22 + E * .12 + ar * .015, 0, 0); giro(B.pesc2, nd * .08 + G_ * .12 - E * .1, Math.sin(t * .6) * .1 * (1 - G_), 0); giro(B.cab, -nd * .12 - G_ * .2 + E * .3 + Math.sin(t * 1.1) * .04, Math.sin(t * .6 - .4) * .1 * (1 - G_), 0); giro(B.boca, -.07 + Math.max(E, C * .5) * (.30 + Math.sin(t * 13) * .05) + Math.max(0, Math.sin(t * .7)) * .03);
      for (const [l, f, tras] of PT) { const p = w + f, s = Math.sin(p) * A, d = Math.max(0, Math.cos(p)) * A, k = l === '_e' ? 1 : -1;
        if (tras) { giro(B['ptA' + l], s * .8 - d * .25 - th * .8); giro(B['ptB' + l], d * .75 - E * .12); giro(B['ptC' + l], -d * .85 + E * .1); giro(B['ptD' + l], d * .55 + Math.max(0, s) * .25); giro(B['ptE' + l], d * .6 + Math.max(0, s) * .35); }
        else { const q = Math.sin(t * 7 + k) * .22; giro(B['pfA' + l], s - d * .35 - E * (.75 + q)); giro(B['pfB' + l], d * 1.45 + E * (1.35 + q)); giro(B['pfC' + l], d * .75 + Math.max(0, s) * .3 + E * .5); giro(B['pfD' + l], d * .5 + E * .3); } }
      // o cavaleiro acompanha o galope; a abóbora aponta a caça
      giro(B.cintura, -th * .55 + A * .06, 0, 0); giro(B.torso, -th * .3 + G_ * .14 + Math.sin(w - .8) * A * .05 + ar * .015, ar * .03, 0); giro(B.gola, Math.sin(t * 11) * .05, 0, Math.sin(t * 8.3) * .06); B.gola.scale.set(1, 1, 1);
      giro(B.braco_e, -C * .38 + ar * .03 + Math.sin(w - 1.2) * A * .06, 0, -.05 + Math.sin(t * 1.1) * .03); giro(B.ante_e, -C * .12, 0, 0); giro(B.mao_e, C * .3, 0, 0); giro(B.abobora, C * .14 + Math.sin(t * 1.7) * .03, Math.sin(t * .9) * .22 * (1 - C), Math.sin(t * 1.3) * .04);
      giro(B.braco_d, -C * .28 + Math.sin(w - 1) * A * .1 - E * .5, 0, -C * .12 - E * .35); giro(B.ante_d, -C * .1 - E * .3, 0, 0); giro(B.mao_d, ar * .03 - E * .2, 0, 0); giro(B.espada);
      const vt = .5 + V * .5; giro(B.capa1, V * .16 - (1 - V) * .06 + Math.sin(t * 5.1) * .03 * vt - E * .15, 0, Math.sin(t * 2.3) * .02); giro(B.capa2, V * .22 + Math.sin(t * 5.1 - .9) * .07 * vt - E * .1, 0, Math.sin(t * 2.3 - .6) * .04); giro(B.capa3, V * .12 + Math.sin(t * 5.1 - 1.9) * .16 * vt, Math.sin(t * 3.1) * .05, Math.sin(t * 3.7) * .08);
      // fogo: língua que cresce, encolhe e deita com o vento
      const fg = (b, q, a, inc) => { const s1 = 1 + Math.sin(t * 19 + q) * .07 + Math.sin(t * 31 + q * 2) * .05; b.scale.set(1 + Math.sin(t * 23 + q) * .05, s1 * a, s1); giro(b, -V * inc + Math.sin(t * 9 + q) * .06, Math.sin(t * 7 + q) * .05, Math.sin(t * 11 + q) * .07); };
      fg(B.crina1, 0, 1, .22); fg(B.crina2, 2, 1, .28); fg(B.gola, 4, 1.05, .25); giro(B.cauda1, V * .5 + Math.sin(t * 6) * .06, Math.sin(t * 2.7) * .16, 0); giro(B.cauda2, V * .55 + Math.sin(t * 6 - 1) * .12, Math.sin(t * 2.7 - .8) * .22, 0); const c2 = 1 + Math.sin(t * 17) * .09; B.cauda2.scale.set(c2, 2 - c2, c2);
    } };
  },
  zombeteiro() { // o palhaço do além: só assusta, ri e vai embora
    const v = MODELOS.cria('zombeteiro'), B = v.B, r = v.raiz; let O = 0, L = 0;
    return { root: v.root, h: 2, r: .4, head: B.cabeca, perto() { v.malha.material = MODELOS.material(MODELOS.d.zombeteiro, { perto: 1 }); v.malha.castShadow = v.malha.receiveShadow = false; v.malha.frustumCulled = false; }, anim(dt, m) {
      const t = m.t, ri = m.laugh, bu = m.bu; O = damp(O, bu ? 1 : 0, bu ? 26 : 9, dt); L = damp(L, ri ? 1 : 0, 12, dt); const ha = Math.abs(Math.sin(t * 13)), q = Math.sin(t * 14);
      r.position.y = .1 + Math.sin(t * 5) * .05; giro(B.corpo, O * -.06, L * Math.sin(t * 7) * .3, 0); giro(B.peito, L * (ha * .1 - .04) + O * .1, 0, Math.sin(t * 2.2) * .03); giro(B.gola, 0, 0, 0);
      giro(B.cabeca, -L * (.12 + ha * .1) + O * .08, 0, L * Math.sin(t * 9) * .25 + O * Math.sin(t * 60) * .05 + (1 - L) * (1 - O) * Math.sin(t * 1.6) * .1); B.cabeca.scale.setScalar(1 + O * .12);
      const ab = O + L * ha * .5; giro(B.mandibula, -.14 + ab * .34 + Math.sin(t * 3) * .015); B.mandibula.position.copy(B.mandibula.userData.p0); B.mandibula.position.y -= ab * .03;
      const lg = Math.max(.001, L); B.lingua1.scale.setScalar(lg); giro(B.lingua1, -.05 * ha, q * .12, 0); giro(B.lingua2, Math.sin(t * 13 + 1) * .15, q * .2, Math.sin(t * 16) * .15); giro(B.lingua3, Math.sin(t * 13) * .25, 0, Math.sin(t * 16 - .8) * .35);
      for (const [l, k] of [['_e', 1], ['_d', -1]]) { const h = Math.sin(t * 9 + k), f = Math.sin(t * 6 + k * 2); giro(B['chifre1' + l], O * -.12, 0, h * .1 + k * O * .22); giro(B['chifre2' + l], 0, 0, Math.sin(t * 9 + k - .7) * .16 + k * O * .2); giro(B['chifre3' + l], 0, 0, Math.sin(t * 9 + k - 1.4) * .22); giro(B['guizo' + l], 0, 0, Math.sin(t * 9 + k - 2) * .4);
        giro(B['braco' + l], O * -.35, 0, k * (L * q * .22 - O * .16)); giro(B['antebraco' + l], O * .3 + Math.sin(t * 5 + k) * .05, 0, k * (L * q * .4 - O * .12) + f * .05); giro(B['mao' + l], O * .3, 0, k * (L * q * .3) + f * .12); giro(B['dedos' + l], .1 + O * .35 + f * .12 * (1 - O)); giro(B['pontas' + l], .12 + O * .55 + f * .1 * (1 - O)); giro(B['dedao' + l], 0, 0, k * O * .3); }
      giro(B.fiapo1, Math.sin(t * 4) * .1, 0, Math.sin(t * 3.1) * .12); giro(B.fiapo2, Math.sin(t * 4 - .9) * .2, 0, Math.sin(t * 3.1 - .9) * .2);
    } };
  }
};
for (const k in NOVOS) { const velho = MON[k]; MON[k] = () => { if (!MODELOS.d[k]) return velho(); const v = NOVOS[k](), an = v.anim, M = []; for (const o of [v.root, v.extra]) if (o) o.traverse(n => { if (n.isSkinnedMesh) M.push(n); }); v.anim = (dt, m) => { an(dt, m); if (m.pos) { const c = GFX.cam.position, d = Math.hypot(m.pos.x - c.x, m.pos.z - c.z); for (const n of M) MODELOS.troca(n, d); } }; return v; }; } // se um modelo não carregar, fica o antigo
// o Conde quando o holofote apaga: só aparece na cara do susto e na cena de morte dele (js/holofote.js). Fica fora da lista para nunca ser sorteado no mapa
Object.defineProperty(MON, 'condefera', { enumerable: false, writable: true, configurable: true, value: () => {
  const v = MODELOS.cria('condefera', { luz: 1.05 }), B = v.B; return { root: v.root, h: 1.95, r: .4, anim(dt, m) { const t = m.t; giro(B.peito, .05 + Math.sin(t * 2.2) * .02); giro(B.pescoco, Math.sin(t * 2.2 - .6) * .03, 0, Math.sin(t * 1.3) * .05); giro(B.cabeca, .02, 0, Math.sin(t * .9) * .08); giro(B.mandibula, -.22); giro(B.lingua1); giro(B.lingua2); for (const [l, k] of [['_e', 1], ['_d', -1]]) { giro(B['mao' + l], Math.sin(t * 5 + k) * .05, 0, Math.sin(t * 4 + k * 2) * .04); giro(B['dedos' + l], Math.sin(t * 9 + k) * .14); } } };
} });
