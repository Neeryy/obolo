'use strict';
/* ===== Folclore: Saci, Curupira, Iara, Boitatá e Mula sem Cabeça =====
   Cada um tem uma regra só, que dá para entender na primeira vez que se vê:
   - Saci: some num redemoinho e rouba o item de quem está andando sozinho. Acertou ele, ele larga.
   - Curupira: os pés são virados. As pegadas apontam para onde ele NÃO foi. Quem ele pega fica com as pernas trocadas.
   - Iara: de tempos em tempos ela canta. Quem corre, grita ou fala no microfone é puxado para ela. Agachar tapa os ouvidos.
   - Boitatá: cobra de fogo que enxerga lanterna acesa de longe. Apagou (F), ele perde você.
   - Mula sem Cabeça: bate o casco, mira e corre em linha reta. Sai da frente. O que estiver no chão no caminho quebra.
   Esculpidos com o próprio construtor (sem modelo para baixar). m.ato viaja nos bits 15 a 17 (js/elenco.js):
   Saci 1 redemoinho. Iara 1 cantando. Mula 1 mirando, 2 correndo. Boitatá 1 caçando. Curupira 1 caçando. */
const FOLCLORE = ['saci', 'curupira', 'iara', 'boitata', 'mula'];
Object.assign(LORE, {
  saci: { n: 'Saci', foto: [.7, .62], sent: 'Sozinho', regra: 'Vira redemoinho e rouba o item de quem anda sozinho.', dica: 'Ande junto com alguém. Se ele levar seu item, acerte ele e ele larga.', morte: 'Ele nem tem as duas pernas e mesmo assim te passou a perna.' },
  curupira: { n: 'Curupira', foto: [.7, .6], sent: 'Pegada', regra: 'Os pés dele são virados para trás. As pegadas mentem.', dica: 'Os dedos das pegadas verdes apontam para onde ele veio. Se ele te pegar, suas pernas trocam.', morte: 'Você seguiu as pegadas. Elas seguiram você de volta.' },
  iara: { n: 'Iara', foto: [.72, .6], sent: 'Canto', regra: 'Quando ela canta, puxa quem corre, grita ou fala no microfone.', dica: 'Ouviu o canto? Agache (C) e fique quieto até acabar.', morte: 'Você foi atrás da voz mais bonita do mundo. Era a última.' },
  boitata: { n: 'Boitatá', foto: [.5, .62], sent: 'Luz', regra: 'Enxerga lanterna acesa de muito longe.', dica: 'Viu uma cobra de fogo? Apague a lanterna (F) e saia do caminho.', morte: 'Você iluminou o caminho. O dele.' },
  mula: { n: 'Mula sem Cabeça', foto: [.62, .6], sent: 'Linha', regra: 'Bate o casco, mira e corre em linha reta.', dica: 'Viu o fogo crescer no pescoço? Saia da linha dela. O que estiver no chão no caminho quebra.', morte: 'Ela não tinha cabeça. Você também não teve.' }
});
Object.assign(CHAVE, { saci: 2, curupira: 3, boitata: 3, iara: 4, mula: 4 });
Object.assign(ARM.VEL, { saci: 6, curupira: 4.5, iara: 2, boitata: 5.6, mula: 7 });
Object.assign(ABATE.HP, { saci: 14, curupira: 20, iara: 22, boitata: 26, mula: 32 });
Object.assign(ABATE.JEITO, { saci: ['vira', '#ff4a3a', 'cinza', '#ff6a5a'], curupira: ['cai', '#ff8a2a', 'verde', '#8aff6a'], iara: ['derrete', '#5ad8ff', 'cinza', '#9fe8ff'], boitata: ['derrete', '#ff9a30', 'breu', '#ffb04a'], mula: ['lado', '#ff5a1a', 'breu', '#ff8a3a'] });

/* ---------- o item de cada um ---------- */
{
  const D = {
    saci: [{ n: 'Gorro do Saci', v: [24, 32], kg: .3, frag: .2 }, (b, g) => { b.cone(.11, .3, '#c4202e', 0, .17, 0, .25, 0, 0, 10); b.tor(.1, .025, '#8a1018', 0, .04, 0, 1.57, 0, 0, TAU, 4, 12); b.sph(.035, '#e8e0d0', 0, .32, .04); }],
    curupira: [{ n: 'Mecha de Fogo do Curupira', v: [24, 32], kg: .2, frag: .3, tr: 'brilha' }, (b, g) => { b.cyl(.03, .04, .08, '#5a3a22', 0, .04, 0); g.k = 3; for (let i = 0; i < 5; i++) { const a = i * 1.26; g.cone(.045, .2 + (i % 2) * .06, i % 2 ? '#ff6a1a' : '#ffb03a', Math.sin(a) * .03, .17, Math.cos(a) * .03, Math.cos(a) * .3, 0, -Math.sin(a) * .3, 5); } }],
    iara: [{ n: 'Pente de Pérola da Iara', v: [26, 34], kg: .4, frag: .8 }, (b, g) => { b.box(.26, .05, .02, '#d8c8a8', 0, .14, 0); for (let i = 0; i < 9; i++) b.box(.012, .11, .015, '#c8b890', -.11 + i * .0275, .06, 0); g.k = 1.2; for (const x of [-.08, 0, .08]) g.sph(.022, '#e8f4ff', x, .18, .01); }],
    boitata: [{ n: 'Olho do Boitatá', v: [30, 38], kg: 1, frag: 1.2, tr: 'brilha' }, (b, g) => { b.sph(.12, '#3a1a0a', 0, .12, 0, 1, .9, 1); g.k = 4; g.sph(.1, '#ffb03a', 0, .13, .03, 1, .85, .8); b.box(.025, .14, .02, '#1a0a04', 0, .13, .11); }],
    mula: [{ n: 'Freio de Ferro da Mula', v: [30, 38], kg: 2, frag: .2 }, (b, g) => { b.cyl(.012, .012, .24, '#5a5a62', 0, .04, 0, 0, 0, 1.57); for (const s of [-1, 1]) b.tor(.06, .012, '#6a6a72', s * .13, .07, 0, 0, 1.57, 0, TAU, 4, 12); for (let i = 0; i < 4; i++) b.tor(.02, .007, '#4a4a52', .19 + i * .03, .02, 0, 1.57, 0, 0, TAU, 3, 8); }]
  };
  for (const k in D) { UNICO[k] = D[k][0]; ITEMS['un_' + k] = Object.assign({ p: 1, un: 1 }, D[k][0], { draw: D[k][1] }); }
}

/* ---------- os bonecos ---------- */
const VULTO = () => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide });
const grupo = (par, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); par.add(g); return g; };
Object.assign(MON, {
  saci() {
    const root = new THREE.Group(), body = grupo(root), P = '#5a3424', P2 = '#46281a', V = '#c4202e';
    part(body, b => {
      b.sph(.19, P, 0, .78, 0, .95, 1.15, .8); b.cyl(.17, .2, .2, V, 0, .55, 0, 0, 0, 0, 10); b.box(.18, .05, .05, '#7a1418', 0, .66, .14);
      b.limb(.05, .5, 0, .03, .1, .04, .065, .05, P); b.box(.1, .06, .2, P2, .03, .03, .07); for (let i = 0; i < 4; i++) b.sph(.022, P2, -.01 + i * .026, .03, .17);
    });
    const head = grupo(body, 0, 1.04, .02);
    part(head, (b, g) => {
      b.sph(.15, P, 0, .08, 0, .95, 1.05, 1); for (const s of [-1, 1]) b.sph(.045, P, s * .15, .09, -.01, .5, 1, .8); b.box(.1, .025, .02, '#f2e6d0', 0, .01, .14); b.box(.12, .012, .02, '#2a1208', 0, .028, .145);
      b.sph(.03, P2, 0, .07, .15, 1, .8, 1); b.cone(.14, .34, V, .02, .32, -.04, -.35, 0, -.18, 10); b.tor(.13, .028, '#8a1018', 0, .18, -.01, 1.37, 0, -.1, TAU, 4, 14); b.sph(.035, '#e8e0d0', .1, .44, -.18);
      g.k = 3.4; for (const s of [-1, 1]) g.sph(.026, '#ffd23a', s * .055, .1, .135);
    });
    const arm = s => { const g = grupo(body, s * .19, .93, 0); part(g, b => { b.limb(0, 0, 0, s * .1, -.24, .08, .05, .042, P); b.sph(.042, P2, s * .11, -.27, .1); }); return g; };
    const L = arm(-1), R = arm(1);
    part(R, (b, g) => { b.tube([[.11, -.27, .12], [.12, -.22, .26], [.15, -.18, .3]], .014, .012, '#4a2a14'); b.cyl(.03, .025, .06, '#3a1e0e', .15, -.15, .3); g.k = 4; g.sph(.022, '#ff7a1a', .15, -.12, .3); });
    const whirl = grupo(root), wm = VULTO(); part(whirl, b => { for (let i = 0; i < 7; i++) b.tor(.18 + i * .1, .05 + i * .012, i % 2 ? '#c8b08a' : '#8a7a5a', 0, .15 + i * .24, 0, 1.57, 0, 0, TAU * .8, 4, 18); }, 0, 0, 0, wm); whirl.visible = false;
    let W = 0;
    return { root, h: 1.38, r: .35, anim(dt, m) {
      const t = m.t, hop = m.moving ? Math.abs(Math.sin(t * 9)) : 0; W = damp(W, m.ato === 1 ? 1 : 0, 6, dt); whirl.visible = W > .05; wm.opacity = .32 * W;
      whirl.rotation.y += dt * (8 + 16 * W); whirl.scale.set(.6 + W * .5, .6 + W * .5, .6 + W * .5); body.rotation.y = W > .3 ? body.rotation.y + dt * 22 * W : damp(body.rotation.y, 0, 9, dt);
      body.position.y = hop * .2 + W * .25 + (m.moving ? 0 : Math.sin(t * 2.4) * .015); body.rotation.x = m.moving ? .12 : 0; head.rotation.set(Math.sin(t * 1.7) * .08, Math.sin(t * .9) * .3, Math.sin(t * 2.1) * .06);
      L.rotation.set(m.moving ? -.6 - hop * .3 : Math.sin(t * 1.4) * .1, 0, -.15 - W * 1.2); R.rotation.set(m.hunt ? -.9 : -.45 + Math.sin(t * 2) * .08, 0, .1 + W * 1.2); if (m.stun > 0) body.rotation.z = Math.sin(t * 20) * .15;
    } };
  },
  curupira() {
    const root = new THREE.Group(), body = grupo(root), P = '#7a4a2c', P2 = '#5e3820', F = '#3a5a24';
    part(body, b => {
      b.sph(.2, P, 0, .86, 0, .9, 1.12, .78); b.robe([[.3, .48], [.26, .66], [.2, .78]], F, { seg: 16, amp: .1, n: 9, rag: .25, in: '#2a3a18' });
      for (let i = 0; i < 6; i++) { const a = i * 1.05; b.plate([[0, 0], [.05, -.12], [0, -.2], [-.05, -.12]], .012, i % 2 ? '#4a7a2a' : '#2f5a1c', Math.sin(a) * .27, .54, Math.cos(a) * .24, .2, a, 0); }
    });
    const leg = s => { const g = grupo(body, s * .1, .5, 0); part(g, b => { b.limb(0, 0, 0, 0, -.44, 0, .06, .05, P); b.box(.1, .06, .22, P2, 0, -.47, -.07); for (let i = 0; i < 4; i++) b.sph(.022, P2, -.035 + i * .024, -.47, -.18); b.sph(.035, P2, 0, -.46, .05); }); return g; };
    const LL = leg(-1), LR = leg(1);
    const head = grupo(body, 0, 1.14, .02);
    part(head, (b, g) => {
      b.sph(.15, P, 0, .07, 0, .92, 1.05, .98); b.cone(.03, .07, P2, 0, .06, .16, 1.57, 0, 0, 5); b.box(.08, .015, .02, '#2a1208', 0, -.01, .14); for (const s of [-1, 1]) b.cone(.05, .14, P, s * .15, .1, 0, 0, 0, -s * 1.2, 5);
      g.k = 3; for (const s of [-1, 1]) g.sph(.024, '#8aff3a', s * .055, .1, .13);
    });
    const hair = part(head, (b, g) => { g.k = 2.6; for (let i = 0; i < 11; i++) { const a = -1.3 + i * .26; g.cone(.06, .22 + Math.sin(i * 2.1) * .07, i % 3 ? '#ff6a1a' : '#ffc03a', Math.sin(a) * .1, .22, Math.cos(a) * .08 - .04, -.35 + Math.cos(a) * .1, 0, -a * .35, 5); }
    });
    const arm = s => { const g = grupo(body, s * .2, 1.0, 0); part(g, b => { b.limb(0, 0, 0, s * .06, -.3, .06, .05, .04, P); for (let i = 0; i < 3; i++) b.limb(s * .06, -.3, .06, s * (.05 + i * .02), -.38, .1 + i * .015, .012, .008, P2); }); return g; };
    const AL = arm(-1), AR = arm(1);
    return { root, h: 1.5, r: .35, anim(dt, m) {
      const t = m.t, w = t * (m.hunt ? 11 : 7), sn = Math.sin(w), V = m.moving ? 1 : 0; LL.rotation.x = sn * .7 * V; LR.rotation.x = -sn * .7 * V; AL.rotation.x = -sn * .6 * V - (m.hunt ? .5 : 0); AR.rotation.x = sn * .6 * V - (m.hunt ? .5 : 0);
      body.position.y = Math.abs(Math.cos(w)) * .05 * V; body.rotation.x = m.hunt ? .22 : .05; head.rotation.set(m.hunt ? -.15 : 0, Math.sin(t * .8) * .4 * (1 - V), Math.sin(t * 1.3) * .05); if (hair) hair.scale.y = 1 + Math.sin(t * 13) * .08 + (m.hunt ? .15 : 0);
    } };
  },
  iara() {
    const root = new THREE.Group(), body = grupo(root), P = '#c89a7a', C = '#1a1410', T = '#2a8a8a', T2 = '#1a6a70';
    part(body, b => {
      b.tube([[0, .95, 0], [0, .62, -.04], [.04, .32, -.2], [.0, .14, -.5], [-.06, .1, -.85]], .17, .05, T, 10); for (let i = 0; i < 10; i++) b.tor(.15 - i * .01, .012, T2, 0, .85 - i * .07, -.03 - i * .03, 1.4 + i * .05, 0, 0, TAU, 3, 12);
      b.plate([[0, 0], [.24, .1], [.3, -.06], [.12, -.04], [0, -.14], [-.12, -.04], [-.3, -.06], [-.24, .1]], .015, '#3ab0a8', -.06, .1, -.92, -.1, 0, 0);
      b.sph(.17, P, 0, 1.12, 0, .9, 1.15, .7); for (const s of [-1, 1]) b.sph(.06, '#3ab0a8', s * .07, 1.2, .1, 1, .8, .5); b.tor(.15, .02, '#e8f4ff', 0, 1.36, .01, 1.45, 0, 0, TAU, 3, 14);
    });
    const head = grupo(body, 0, 1.42, .01);
    part(head, (b, g) => {
      b.cyl(.04, .05, .1, P, 0, -.04, 0); b.sph(.12, P, 0, .1, 0, .88, 1.12, .95); b.sph(.13, C, 0, .15, -.03, 1, .95, 1); for (let i = 0; i < 12; i++) { const a = 2 + i * .2; b.tube([[Math.sin(a) * .1, .18, Math.cos(a) * .1 - .03], [Math.sin(a) * .16, -.1, Math.cos(a) * .15 - .08], [Math.sin(a) * .14, -.5, Math.cos(a) * .12 - .16], [Math.sin(a) * .1, -.8, -.22]], .03, .012, C, 5); }
      b.box(.05, .012, .015, '#8a3a3a', 0, .03, .11); g.k = 2.4; for (const s of [-1, 1]) g.sph(.016, '#7af0ff', s * .045, .11, .105); g.k = 1.4; for (let i = 0; i < 5; i++) g.sph(.02, '#e8f4ff', -.08 + i * .04, .24, .05 - Math.abs(i - 2) * .02);
    });
    const arm = s => { const g = grupo(body, s * .17, 1.3, 0); part(g, b => { b.limb(0, 0, 0, s * .05, -.28, .04, .045, .035, P); b.limb(s * .05, -.28, .04, s * .03, -.5, .12, .035, .028, P); b.sph(.03, P, s * .03, -.53, .13); }); return g; };
    const AL = arm(-1), AR = arm(1); let S = 0;
    return { root, h: 1.65, r: .4, anim(dt, m) {
      const t = m.t; S = damp(S, m.ato === 1 || m.sing ? 1 : 0, 3, dt); body.position.y = .08 + Math.sin(t * 1.6) * .05; body.rotation.z = Math.sin(t * 1.1) * .05; body.rotation.x = m.moving ? .18 : -.05 * S;
      head.rotation.set(-.4 * S + Math.sin(t * .7) * .05, Math.sin(t * .5) * .2 * (1 - S), Math.sin(t * 2) * .1 * S); AL.rotation.set(-.3 - S * 1.6, 0, -.2 - S * .6 + Math.sin(t * 2.2) * .1 * S); AR.rotation.set(-.3 - S * 1.6, 0, .2 + S * .6 - Math.sin(t * 2.2) * .1 * S);
    } };
  },
  boitata() {
    const root = new THREE.Group(), N = 15, seg = [];
    const head = grupo(root, 0, .5, 0);
    part(head, (b, g) => { b.sph(.3, '#5a1a06', 0, 0, .05, 1, .7, 1.3); b.cone(.2, .4, '#3a1004', 0, -.04, .38, 1.57, 0, 0, 8); g.k = 3.4; g.sph(.29, '#ff6a1a', 0, .02, 0, 1.05, .72, 1.25); g.k = 9; for (const s of [-1, 1]) g.sph(.12, '#fff0a0', s * .17, .12, .24, 1, 1.1, .9); g.k = 2; g.cone(.05, .2, '#ffd23a', 0, -.02, .62, 1.57, 0, 0, 5); });
    for (let i = 0; i < N; i++) { const r = .27 * (1 - i / N * .8), o = part(root, (b, g) => { g.k = 2.4 + (i % 3) * .5; g.sph(r, i % 2 ? '#ff7a1a' : '#ffa030', 0, 0, 0, 1, .8, 1); g.k = 1.4; g.sph(r * .7, '#ff3a0a', 0, r * .35, 0, 1, .6, 1); }); seg.push(o); }
    const fag = part(root, (b, g) => { g.k = 3; for (let i = 0; i < 10; i++) g.sph(.04 + (i % 3) * .015, '#ffd23a', Math.sin(i * 2.3) * .5, .5 + (i % 4) * .3, -i * .4); });
    return { root, h: .9, r: .5, anim(dt, m) {
      const t = m.t, sp = m.moving ? (m.hunt ? 9 : 5) : 2, A = m.moving ? .32 : .12; head.position.y = .5 + Math.sin(t * 3) * .06 + (m.hunt ? .12 : 0); head.rotation.y = Math.sin(t * sp * .5) * .2; head.rotation.x = m.hunt ? -.15 : 0;
      for (let i = 0; i < N; i++) { const z = -.35 - i * .36, ph = t * sp - i * .55, o = seg[i]; o.position.set(Math.sin(ph) * A * Math.min(1, (i + 2) / 5), .42 - i * .018 + Math.sin(ph * .5) * .05, z); const s = 1 + Math.sin(t * 17 + i) * .07; o.scale.set(s, s, s); }
      fag.position.y = (t * 1.5) % 1; fag.rotation.y = Math.sin(t) * .3;
    } };
  },
  mula() {
    const root = new THREE.Group(), body = grupo(root), M = '#3a2418', M2 = '#24160e';
    part(body, b => {
      b.sph(.45, M, 0, 1.25, 0, .85, .8, 1.6); b.sph(.32, M2, 0, 1.3, -.5, 1, .9, 1); b.tube([[0, 1.3, .55], [0, 1.6, .78], [0, 1.78, .88]], .22, .17, M, 8); b.cyl(.18, .19, .06, '#5a2010', 0, 1.82, .9, -.4, 0, 0, 10);
      b.tube([[0, 1.4, -.78], [0, 1.1, -1.0], [0, .75, -1.05]], .06, .02, M2, 5); for (let i = 0; i < 6; i++) b.tube([[0, 1.0 - i * .04, -1.02], [Math.sin(i) * .06, .6 - i * .03, -1.08]], .02, .008, '#140a06', 3);
      b.box(.5, .1, .4, '#5a2a1a', 0, 1.62, 0); b.box(.52, .04, .42, '#c89a3a', 0, 1.56, 0); for (const s of [-1, 1]) { b.limb(s * .25, 1.56, 0, s * .28, 1.15, 0, .012, .012, '#8a8a92'); b.tor(.05, .012, '#9a9aa2', s * .28, 1.1, 0, 0, 1.57, 0, TAU, 3, 10); }
      for (let i = 0; i < 4; i++) b.tor(.04, .012, '#6a6a72', 0, 1.74 - i * .1, .8 - i * .06, .5, 0, 0, TAU, 3, 8);
    });
    const fogo = part(body, (b, g) => { g.k = 4; for (let i = 0; i < 9; i++) { const a = i * .7; g.cone(.1 + (i % 3) * .03, .45 + (i % 4) * .12, i % 2 ? '#ff5a1a' : '#ffb030', Math.sin(a) * .08, .22, Math.cos(a) * .08, Math.cos(a) * .3, 0, -Math.sin(a) * .3, 5); } g.k = 8; g.sph(.12, '#fff0a0', 0, .06, 0); }, 0, 1.82, .9);
    const leg = (x, z) => { const g = grupo(body, x, 1.05, z); part(g, b => { b.limb(0, 0, 0, 0, -.5, .03, .11, .07, M); b.limb(0, -.5, .03, 0, -.95, 0, .06, .055, M2); b.cyl(.075, .085, .1, '#1a1a1e', 0, -1.0, .01, 0, 0, 0, 8); }); return g; };
    const L = [leg(-.22, .5), leg(.22, .5), leg(-.22, -.5), leg(.22, -.5)]; let A = 0, C = 0;
    return { root, h: 1.9, r: .6, anim(dt, m) {
      const t = m.t; A = damp(A, m.ato === 1 ? 1 : 0, 8, dt); C = damp(C, m.ato === 2 ? 1 : 0, 10, dt); const V = m.moving ? 1 : 0, w = t * (7 + C * 9), sn = Math.sin(w);
      L[0].rotation.x = sn * .6 * V - A * (Math.sin(t * 14) > 0 ? 1.1 : .2); L[1].rotation.x = -sn * .6 * V; L[2].rotation.x = -sn * .6 * V * (1 - C) + Math.sin(w + 1) * .7 * C; L[3].rotation.x = sn * .6 * V * (1 - C) + Math.sin(w + 1.3) * .7 * C;
      body.position.y = Math.abs(Math.cos(w)) * (.06 + C * .12) * V + A * .08; body.rotation.x = -A * .18 + C * .1 + sn * .03 * V; const f = 1 + A * .7 + C * .4 + Math.sin(t * 23) * .12; fogo.scale.set(1 + A * .3, f, 1 + A * .3);
    } };
  }
});

/* ---------- como cada um age (roda no capitão ou em quem joga sozinho) ---------- */
const sozinho = T => NET.gente().every(o => o === T || o.safe || Math.hypot(o.pos.x - T.pos.x, o.pos.z - T.pos.z) > 11);
Object.assign(Mon.prototype, {
  saci(dt, d, rage) {
    const T = this.T;
    if (this.loot) { this.ato = 0; this.hunt = false; this.w = (this.w || 0) + dt; if (this.w > 22 || this.go(this.goal.x, this.goal.z, 3, dt) < 1.2) { this.drop(); this.w = 0; this.cd = 20; SND.laugh(this.pos, 640); } return; }
    const pode = this.cd < 0 && !T.safe && T.rico && d < 24 && sozinho(T) && G.L.andar(T.pos.x) === G.L.andar(this.pos.x);
    if (!pode) { if (this.ato === 1) { this.ato = 0; SND.fumo(this.pos.x, this.y0 + .5, this.pos.z, 'cinza', 12, .5); } this.roam(3.2, dt); if (this.snd < 0 && d < 22) { this.snd = 3 + RND() * 3; SND.laugh(this.pos, 660); } return; }
    if (this.ato !== 1) { if (!this.see()) return this.roam(3.2, dt); this.ato = 1; SND.vento(this.pos, .4); }
    this.hunt = true; this.go(T.pos.x, T.pos.z, 7 * rage, dt); if (this.snd < 0) { this.snd = .8; SND.vento(this.pos, .25); }
    if (d < 1.2) {
      const it = T.eu ? G.steal() : NET.furta(T); this.ato = 0;
      if (it) { this.agarra(it); NET.tell('rb', it.id, this.i, NET.quem(T)); this.manda(T, 'saci'); SND.laugh(this.pos, 640); SND.fumo(this.pos.x, this.y0 + .6, this.pos.z, 'cinza', 20, .6); this.flee(26); this.goal = G.L.rnd(18, this.pos.x, this.pos.z, 40); this.path = null; this.w = 0; }
      else this.cd = 6;
    }
  },
  curupira(dt, d, rage) {
    const A = this.rastro(dt, 15, 4); this.ato = A ? 1 : 0;
    if (!A || this.cd > 0) { this.roam(2.8, dt); if (this.snd < 0 && d < 24) { this.snd = 4 + RND() * 3; SND.guincho(this.pos, .18, 2300); } return; }
    if (this.T.safe) { this.perde(); return; } d = this.dist(); this.hunt = true; this.go(A.x, A.z, 4.6 * rage, dt); if (this.snd < 0) { this.snd = 1.8; SND.guincho(this.pos, .26, 2500); }
    if (d < 1.3 && !A.t) { this.attack(26); this.manda(this.T, 'pernas'); SND.laugh(this.pos, 700); this.cd = 14; this.perde(); this.goal = G.L.rnd(16, this.pos.x, this.pos.z, 34); this.gt = 14; }
  },
  boitata(dt, d, rage) {
    // quem ele vê: lanterna acesa de até 32 m, ou quem chega muito perto
    let V = null, best = 1e9; for (const o of NET.gente()) { if (o.safe || G.L.andar(o.pos.x) !== G.L.andar(this.pos.x)) continue; const q = this.dist(o.pos); if ((o.lan && q < 32 || q < 3.2) && q < best && this.see(o)) { best = q; V = o; } }
    if (V && this.cd < 0) { this.T = V; this.viu = { x: V.pos.x, z: V.pos.z, t: 0 }; d = best; }
    else if (this.viu && this.cd < 0) { this.viu.t += dt; if (this.viu.t > 5 || this.dist(this.viu) < 1.2) { this.viu = null; this.path = null; SND.hiss(this.pos); } }
    const A = this.cd < 0 ? this.viu : null; this.ato = A ? 1 : 0;
    if (!A) { this.roam(3, dt); if (this.snd < 0 && d < 26) { this.snd = 2.5 + RND() * 2; SND.hiss(this.pos); } return; }
    this.hunt = true; this.go(A.x, A.z, 5.7 * rage, dt); if (this.snd < 0) { this.snd = 1.1; SND.hiss(this.pos); SND.noise(.4, 300, .8, .25, { to: 120, at: this.pos }); }
    if (V && d < 1.4) { this.attack(32); this.manda(V, 'apaga', 4); SND.fumo(V.pos.x, this.y0 + 1, V.pos.z, 'breu', 16, .5); this.cd = 12; this.viu = null; this.goal = G.L.rnd(18, this.pos.x, this.pos.z, 36); this.gt = 12; this.path = null; }
  },
  iara(dt, d, rage) {
    const P = this.puxa || (this.puxa = new Map());
    if (this.ato === 1) {
      this.stop(); this.sing = true; this.hunt = true; this.face(dt, 2); this.w -= dt; this.ct = (this.ct || 0) - dt; if (this.snd < 0) { this.snd = 2.6; SND.sing(this.pos, this.nc = (this.nc || 0) + 1); }
      if (this.ct < 0) { this.ct = .25; for (const o of NET.gente()) { if (o.safe || P.has(o) || G.L.andar(o.pos.x) !== G.L.andar(this.pos.x) || this.dist(o.pos) > 18) continue; if (o.falando || o.nz > .5) { P.set(o, 0); this.manda(o, 'canto', 6); } } }
      for (const [o, t] of P) { const tt = t + dt; P.set(o, tt); if (tt > 6.5 || !NET.gente().includes(o)) { P.delete(o); continue; } if (this.dist(o.pos) < 1.4) { const t0 = this.T; this.T = o; this.attack(42); this.T = t0; P.delete(o); SND.fumo(o.pos.x, this.y0 + .8, o.pos.z, 'cinza', 14, .4); } }
      if (this.w < 0) { this.ato = 0; this.sing = false; this.cc = RND.range(11, 17); P.clear(); }
      return;
    }
    this.sing = false; this.cc = (this.cc ?? RND.range(6, 10)) - dt; this.roam(1.8, dt, 6);
    if (this.cc < 0 && this.stun <= 0 && d < 20 && !this.T.safe) { this.ato = 1; this.w = 6.5; this.ct = .8; this.snd = 0; SND.whisper && SND.whisper(this.pos); }
  },
  mula(dt, d, rage) {
    const T = this.T, L = G.L;
    if (this.ato === 1) { this.stop(); this.hunt = true; this.w -= dt; if (this.w > .35) this.face(dt, 6); if (this.snd < 0) { this.snd = .28; SND.hoof(this.pos, .7); } if (this.w < 0) { this.ato = 2; this.w = 2.6; this.dir = { x: Math.sin(this.yaw), z: Math.cos(this.yaw) }; this.bateu = new Set(); SND.urro(this.pos, .5, 48); SND.fumo(this.pos.x, this.y0 + 1.9, this.pos.z, 'breu', 14, .5); } return; }
    if (this.ato === 2) {
      this.hunt = true; this.w -= dt; const q = this.pos, x0 = q.x, z0 = q.z, s = 10.5 * rage * dt; q.x += this.dir.x * s; q.z += this.dir.z * s; L.collide(q, .55, 'm'); this.moving = true; this.speed = 10.5; this.path = null;
      if (this.snd < 0) { this.snd = .14; SND.hoof(q, 1.1); }
      for (const o of NET.gente()) { if (o.safe || this.bateu.has(o)) continue; const x = o.pos.x - q.x, z = o.pos.z - q.z; if (Math.hypot(x, z) < 1.5) { this.bateu.add(o); const t0 = this.T; this.T = o; this.attack(44); this.T = t0; G.shake && o.eu && G.shake(.7); } }
      for (const it of G.items) { if (it.st !== 'mundo' || it.v || this.bateu.has(it) || Math.hypot(it.pos.x - q.x, it.pos.z - q.z) > 1.4) continue; this.bateu.add(it); it.vel.set(this.dir.x * 5 + RND() - .5, 3, this.dir.z * 5 + RND() - .5); it.rest = false; G.damage(it, 2.4, it.pos); }
      const foi = Math.hypot(q.x - x0, q.z - z0); if (this.w < 0 || foi < s * .35) { this.ato = 0; this.cd = 5; this.stop(); if (foi < s * .35) { SND.pancada(q, 1); SND.crash(q); SND.fumo(q.x + this.dir.x, this.y0 + .8, q.z + this.dir.z, 'cinza', 16, .5); this.stun = 1.6; G.aud(10); } }
      return;
    }
    if (this.cd < 0 && !T.safe && d < 24 && d > 2.5 && this.see() && L.andar(T.pos.x) === L.andar(this.pos.x)) { this.ato = 1; this.w = 1.15; this.stop(); SND.pancada(this.pos, .6); return; }
    if (d < 1.4 && this.cd < 0 && !T.safe) { this.attack(30); this.cd = 6; }
    this.roam(3.6, dt, 12); if (this.moving && this.snd < 0) { this.snd = .45; SND.hoof(this.pos, .8); }
  }
});
{ const v0 = Mon.prototype.volta; Mon.prototype.volta = function (...a) { if (this.puxa) this.puxa.clear(); this.sing = false; this.dir = null; return v0.apply(this, a); }; }
// atordoado: a mula para de correr e a Iara para de cantar
{ const h0 = Mon.prototype.hit; Mon.prototype.hit = function (...a) { const r = h0.apply(this, a); if (this.k === 'mula' || this.k === 'iara' || this.k === 'saci') { this.ato = 0; this.sing = false; if (this.puxa) this.puxa.clear(); } return r; }; }

/* ---------- o que cada um sente na própria pele ---------- */
{ const p0 = FEITICO.pega; FEITICO.pega = function (k, i, n) {
  if (k !== 'saci' && k !== 'canto') return p0.call(this, k, i, n); if (G.dead || G.port || G.state !== 'noite' && G.state !== 'mini' || G.frog > 0) return; if (G.state === 'mini') MINI.close();
  if (k === 'saci') { G.shake(.4); SND.vento(null, .5); G.pop('O Saci levou o seu item! Acerte ele para ele largar', '#ff6a5a'); G.quip && G.quip('roubo'); return; }
  if (this.canto || G.p.crouch > .5) return; this.canto = { i, t: n || 6 }; SND.whisper && SND.whisper(null); G.pop('A Iara está te chamando. Agache (C)!', '#7af0ff');
}; }
{ const l0 = FEITICO.limpa; FEITICO.limpa = function () { this.canto = null; return l0.call(this); }; }
{ const a0 = FEITICO.antes; FEITICO.antes = function (dt) {
  a0.call(this, dt); const C = this.canto; if (!C) return; const p = G.p, L = G.L, m = G.mons[C.i]; C.t -= dt;
  if (!m || m.sum || m.k !== 'iara' || m.ato !== 1 || C.t <= 0 || G.safe || m.dist(p.pos) > 22) { this.canto = null; return; }
  if (p.crouch > .5) { this.canto = null; SND.calou && SND.calou(null); G.pop('Você tapou os ouvidos', '#7fe08a'); return; }
  G.presa = true; for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ShiftLeft']) if (KEY[k]) { this.K[k] = this.K[k] ?? true; KEY[k] = false; }
  const dx = m.pos.x - p.pos.x, dz = m.pos.z - p.pos.z, d = Math.hypot(dx, dz) || 1; p.yaw += angD(p.yaw, Math.atan2(-dx, -dz)) * (1 - Math.exp(-2.4 * dt)); p.pitch = damp(p.pitch, Math.atan2(m.y0 + 1.4 - (p.Y + 1.62), d), 2.4, dt);
  if (d > 1) { p.pos.x += dx / d * 1.8 * dt; p.pos.z += dz / d * 1.8 * dt; L.collide(p.pos, .36, 'p', p.Y); } G.fear = 1;
}; }
{ const d0 = FEITICO.depois; FEITICO.depois = function (dt) { d0.call(this, dt); if (this.canto && !CALM) GFX.cam.rotation.z += Math.sin(performance.now() / 600) * .06; }; }
{ const h0 = FEITICO.hud; FEITICO.hud = function (t) { return h0.call(this, this.canto ? 'A Iara está cantando. Agache <kbd>C</kbd> para tapar os ouvidos' : t); }; }

/* ---------- o que todo mundo vê: pegadas viradas do Curupira e a luz do Boitatá ---------- */
const PEGADA = {
  A: [], molde: null,
  forma() { return this.molde || (this.molde = make((b, g) => { g.k = .9; g.box(.1, .012, .16, '#5aff4a', 0, 0, 0); g.sph(.045, '#5aff4a', 0, 0, -.08, 1, .25, 1); for (let i = 0; i < 4; i++) g.sph(.02, '#5aff4a', -.036 + i * .024, 0, .11, 1, .4, 1); })); },
  poe(x, z, yaw, lado) { const L = G.L; if (!L) return; const o = this.forma().clone(), c = Math.cos(yaw), s = Math.sin(yaw); o.position.set(x + c * lado * .11, L.floor(x, z) + .02, z - s * lado * .11); o.rotation.y = yaw + Math.PI; GFX.scene.add(o); this.A.push({ o, t: 38 }); if (this.A.length > 70) this.tira(0); },
  tira(i) { const q = this.A[i]; GFX.scene.remove(q.o); this.A.splice(i, 1); },
  step(dt) { for (let i = this.A.length - 1; i >= 0; i--) { const q = this.A[i]; q.t -= dt; if (q.t < 3) q.o.scale.setScalar(Math.max(.01, q.t / 3)); if (q.t <= 0) this.tira(i); } },
  limpa() { while (this.A.length) this.tira(0); }
};
{ const p0 = Mon.prototype.pinta; Mon.prototype.pinta = function (dt) {
  p0.call(this, dt); const q = this.pos;
  if (this.k === 'curupira' && !this.sum && this.moving) { const u = this.pg || (this.pg = { x: q.x, z: q.z, l: 1 }), d = Math.hypot(q.x - u.x, q.z - u.z); if (d > 7) { u.x = q.x; u.z = q.z; } else if (d > .62) { u.x = q.x; u.z = q.z; u.l = -u.l; PEGADA.poe(q.x, q.z, this.yaw, u.l); } }
  if (this.k === 'boitata' && G.L) { const L = G.L, l = this.lume || (this.lume = { x: 0, y: 0, z: 0, c: new THREE.Color('#ff8a2a'), k: 0 }); if (!L.lamps.includes(l)) L.lamps.push(l); l.x = q.x; l.z = q.z; l.y = this.y0 + .9; l.k = this.sum ? 0 : 3.4 + Math.sin(this.t * 13) * .5; }
}; }
{ const s0 = Mon.prototype.some; Mon.prototype.some = function () { const r = s0.call(this); if (this.lume) this.lume.k = 0; this.sing = false; if (this.puxa) this.puxa.clear(); return r; }; }
{ const r0 = Mon.prototype.remove; Mon.prototype.remove = function () { if (this.lume && G.L) { const i = G.L.lamps.indexOf(this.lume); if (i >= 0) G.L.lamps.splice(i, 1); } return r0.call(this); }; }
{ const w0 = G.world; G.world = function (dt) { PEGADA.step(dt); return w0.call(this, dt); }; }
{ const c0 = G.clear; G.clear = function () { PEGADA.limpa(); return c0.call(this); }; }
// no computador de um amigo o monstro sumido não passa por pinta: a luz do Boitatá apaga junto
{ const f0 = Mon.prototype.follow; Mon.prototype.follow = function (dt) { const r = f0.call(this, dt); if (this.lume && this.sum) this.lume.k = 0; return r; }; }
