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
// lambida de fogo: um cano que afina e entorta, em vez de um cone reto
const CHAMA = (g, x, y, z, r, h, cor, k = 1, tor = .3) => g.tube([[x, y, z], [x + k * r * .5, y + h * .35, z - h * tor * .4], [x - k * r * .4, y + h * .7, z - h * tor * .8], [x + k * r * .2, y + h, z - h * tor]], r, r * .06, cor, 5);
// mão com palma e dedos, apontando para baixo (k: lado, -1 esquerda, 1 direita); fecha: 0 aberta, 1 fechada
const MAO = (b, x, y, z, s, col, k = 1, fecha = .3) => { b.sph(.045 * s, col, x, y, z, .9, 1, .55); for (let i = 0; i < 4; i++) { const a = (i - 1.5) * .022 * s, c = fecha * .05 * s; b.limb(x + a, y - .03 * s, z + .005 * s, x + a * 1.2, y - .085 * s + c * .3, z + .01 * s + c, .012 * s, .009 * s, col, 5); } b.limb(x - k * .035 * s, y - .005 * s, z + .015 * s, x - k * .055 * s, y - .045 * s, z + .04 * s, .013 * s, .01 * s, col, 5); };
// olho: branco, íris que brilha e a pupila
const OLHO = (b, g, x, y, z, r, cor, k = 3) => { b.sph(r, '#f0e8dc', x, y, z, 1, .9, .7); g.k = k; g.sph(r * .62, cor, x, y, z + r * .42, 1, 1, .5); b.sph(r * .28, '#0a0606', x, y, z + r * .68, 1, 1.2, .4); };
Object.assign(MON, {
  saci() {
    const root = new THREE.Group(), body = grupo(root), P = '#5a3424', P2 = '#46281a', V = '#b81c26';
    part(body, b => {
      b.em('pele'); b.lathe([[0, .52], [.12, .54], [.155, .62], [.165, .74], [.15, .86], [.12, .94], [.07, .99], [0, 1.0]], P, 0, 0, 0, 14); b.sph(.012, P2, 0, .7, .155); // tronco e umbigo
      b.limb(.05, .5, 0, .045, .28, .02, .075, .06, P); b.sph(.055, P, .045, .28, .02); b.limb(.045, .28, .02, .035, .07, 0, .055, .042, P); // a única perna, com joelho
      b.sph(.06, P2, .035, .04, .05, 1, .55, 1.6); for (let i = 0; i < 5; i++) b.sph(.017 - i * .002, P2, .005 + i * .016, .03, .135 - Math.abs(i - 1.5) * .008); // pé
      b.em('pano'); b.lathe([[.13, .44], [.165, .47], [.175, .55], [.16, .63], [0, .63]], V, 0, 0, 0, 14); b.box(.18, .04, .03, '#7a1418', 0, .6, .155); b.cyl(.075, .085, .06, V, .05, .44, 0, 0, 0, 0, 10); b.cyl(.05, .05, .02, '#2a1208', -.06, .45, 0, 0, 0, 0, 8); // calção, com a perna que falta costurada
    });
    const head = grupo(body, 0, 1.05, .01);
    part(head, (b, g) => {
      b.em('pele'); b.cyl(.05, .06, .08, P, 0, -.04, 0); b.sph(.145, P, 0, .1, 0, .96, 1.02, .98); b.sph(.1, P, 0, .03, .04, 1.05, .8, .95); for (const s of [-1, 1]) { b.sph(.042, P, s * .145, .1, -.01, .45, 1, .8); b.sph(.03, '#6a3e2a', s * .07, .05, .11, 1, .8, .6); } // cabeça, queixo, orelhas e bochechas
      b.sph(.032, P2, 0, .085, .145, 1.35, .9, .9); for (const s of [-1, 1]) b.sph(.01, '#1a0a04', s * .016, .075, .17); // nariz largo
      b.em('liso'); b.tube([[-.07, .03, .118], [-.03, .005, .135], [.03, .005, .135], [.07, .03, .118]], .02, .02, '#2a0a08', 6); for (let i = 0; i < 6; i++) b.box(.016, .016, .008, '#f4ecd8', -.04 + i * .016, .026 - Math.abs(i - 2.5) * .004, .138); // sorriso de dentes
      for (const s of [-1, 1]) { OLHO(b, g, s * .052, .12, .118, .034, '#ffd23a', 3.4); b.em('pelo'); b.box(.06, .014, .02, '#1a0a04', s * .052, .165, .12, 0, 0, -s * .3); b.em('liso'); }
      b.em('pano'); b.tube([[0, .19, -.01], [0, .28, -.05], [.03, .33, -.15], [.08, .31, -.25], [.13, .24, -.31]], .15, .035, V, 12); b.tor(.142, .03, '#8a1018', 0, .2, -.015, 1.5, 0, 0, TAU, 5, 16); b.sph(.035, '#e8e0d0', .14, .22, -.33); // gorro mole caindo para trás
    });
    const arm = s => { const g = grupo(body, s * .155, .92, 0), f = grupo(g, s * .07, -.2, .02); part(g, b => { b.em('pele'); b.sph(.05, P, 0, 0, 0); b.limb(0, 0, 0, s * .07, -.2, .02, .048, .04, P); }); part(f, b => { b.em('pele'); b.sph(.04, P, 0, 0, 0); b.limb(0, 0, 0, s * .01, -.19, .06, .04, .032, P); MAO(b, s * .012, -.22, .07, 1.1, P, s, .6); }); return [g, f]; };
    const [L, Lf] = arm(-1), [R, Rf] = arm(1);
    part(Rf, (b, g) => { b.em('madeira'); b.tube([[.012, -.24, .1], [.02, -.22, .2], [.04, -.18, .25]], .011, .009, '#4a2a14'); b.cyl(.028, .022, .06, '#3a1e0e', .045, -.15, .25); g.k = 4; g.sph(.02, '#ff7a1a', .045, -.12, .25); g.k = 1; for (let i = 0; i < 4; i++) g.sph(.014 + i * .006, '#8a8090', .05 + i * .015, -.08 + i * .06, .25 - i * .01); }); // cachimbo e fumaça
    const whirl = grupo(root), wm = VULTO(); part(whirl, b => { for (let i = 0; i < 8; i++) b.tor(.16 + i * .1, .045 + i * .012, i % 2 ? '#c8b08a' : '#8a7a5a', 0, .12 + i * .22, 0, 1.57, 0, 0, TAU * .8, 4, 18); for (let i = 0; i < 18; i++) { const a = i * 1.9, r = .2 + (i % 6) * .14; b.plate([[0, 0], [.04, .05], [0, .11], [-.04, .05]], .01, i % 3 ? '#8a5a1c' : '#6a7a2a', Math.sin(a) * r, .2 + i * .09, Math.cos(a) * r, i, a, i * .7); } }, 0, 0, 0, wm); whirl.visible = false;
    let W = 0;
    return { root, h: 1.38, r: .35, anim(dt, m) {
      const t = m.t, hop = m.moving ? Math.abs(Math.sin(t * 9)) : 0; W = damp(W, m.ato === 1 ? 1 : 0, 6, dt); whirl.visible = W > .05; wm.opacity = .4 * W;
      whirl.rotation.y += dt * (8 + 16 * W); whirl.scale.setScalar(.6 + W * .5); body.rotation.y = W > .3 ? body.rotation.y + dt * 22 * W : damp(body.rotation.y, 0, 9, dt);
      body.position.y = hop * .2 + W * .25 + (m.moving ? 0 : Math.sin(t * 2.4) * .012); body.rotation.x = m.moving ? .12 : 0; head.rotation.set(Math.sin(t * 1.7) * .08 - (m.hunt ? .1 : 0), Math.sin(t * .9) * .3, Math.sin(t * 2.1) * .08);
      L.rotation.set(m.moving ? -.6 - hop * .3 : .15 + Math.sin(t * 1.4) * .1, 0, -.2 - W * 1.2); Lf.rotation.x = -.3 - hop * .4; R.rotation.set(m.hunt ? -.9 : -.35 + Math.sin(t * 2) * .06, 0, .12 + W * 1.2); Rf.rotation.x = -1.1; if (m.stun > 0) body.rotation.z = Math.sin(t * 20) * .15;
    } };
  },
  curupira() {
    const root = new THREE.Group(), body = grupo(root), P = '#8a5634', P2 = '#5e3820', T = '#3a6a2a';
    part(body, (b, g) => {
      b.em('pele'); b.lathe([[0, .55], [.13, .57], [.15, .66], [.165, .8], [.15, .92], [.11, 1.03], [.06, 1.08], [0, 1.09]], P, 0, 0, 0, 14); for (const s of [-1, 1]) b.sph(.06, P, s * .06, .86, .1, 1, .8, .6);
      g.k = 1.1; for (let i = 0; i < 3; i++) { g.tube([[-.13, .76 + i * .06, .07], [0, .74 + i * .06, .165], [.13, .76 + i * .06, .07]], .006, .006, '#7aff4a', 4); } // pintura que brilha no peito
      b.em('folhas'); b.robe([[.2, .5], [.17, .62], [.155, .68]], T, { seg: 18, amp: .16, n: 11, rag: .3, in: '#24401a' }); for (let i = 0; i < 9; i++) { const a = i * .7; b.plate([[0, 0], [.05, -.1], [0, -.2], [-.05, -.1]], .01, i % 2 ? '#4a7a2a' : '#2f5a1c', Math.sin(a) * .19, .52, Math.cos(a) * .17, .25, a, 0); }
      b.em('couro'); b.tor(.16, .018, '#4a3020', 0, .66, 0, 1.57, 0, 0, TAU, 4, 16); b.em('osso'); b.cone(.02, .07, '#e8dcc0', .1, .62, .12, 2.9, 0, .2, 5); b.cone(.02, .06, '#e8dcc0', -.08, .62, .13, 2.9, 0, -.2, 5); // cinto com dentes
    });
    const leg = s => { const g = grupo(body, s * .085, .54, 0); part(g, b => { b.em('pele'); b.sph(.06, P, 0, 0, 0); b.limb(0, 0, 0, 0, -.25, .02, .065, .05, P); b.sph(.048, P, 0, -.25, .02); b.limb(0, -.25, .02, 0, -.48, 0, .048, .038, P);
      b.sph(.05, P2, 0, -.5, -.05, 1, .55, 1.5); for (let i = 0; i < 5; i++) b.sph(.016, P2, -.03 + i * .015, -.51, -.13 - Math.abs(i - 2) * .006); b.sph(.035, P2, 0, -.5, .04, 1, .7, 1); }); return g; }; // pé virado: dedos para trás, calcanhar na frente
    const LL = leg(-1), LR = leg(1);
    const head = grupo(body, 0, 1.15, .02);
    part(head, (b, g) => {
      b.em('pele'); b.cyl(.045, .055, .08, P, 0, -.05, 0); b.sph(.14, P, 0, .08, 0, .92, 1.05, 1); b.sph(.09, P, 0, .01, .05, 1, .75, .9); for (const s of [-1, 1]) b.cone(.045, .17, P, s * .15, .12, -.01, 0, 0, -s * 1.15, 6); // cabeça e orelhas pontudas
      b.cone(.03, .08, P2, 0, .065, .16, 1.4, 0, 0, 6); b.em('liso'); b.tube([[-.06, .005, .118], [0, -.01, .132], [.06, .005, .118]], .016, .016, '#2a0a08', 6); for (const x of [-.03, .03]) b.cone(.011, .03, '#f4ecd8', x, .0, .13, 3.14, 0, 0, 4); // nariz, boca e presas
      for (const s of [-1, 1]) { OLHO(b, g, s * .05, .11, .112, .03, '#8aff3a', 3.4); b.em('pelo'); b.box(.06, .014, .02, '#5a2a0a', s * .05, .15, .12, 0, 0, s * .35); b.em('liso'); }
      g.k = 1.4; for (const s of [-1, 1]) g.tube([[s * .09, .03, .1], [s * .12, .07, .07]], .006, .004, '#7aff4a', 3); // pintura no rosto
    });
    const hair = part(head, (b, g) => { g.k = 2.6; for (let i = 0; i < 14; i++) { const a = -1.5 + i * .23; g.cone(.055, .2 + Math.sin(i * 2.1) * .08, i % 3 ? '#ff6a1a' : '#ffc03a', Math.sin(a) * .1, .2, Math.cos(a) * .08 - .05, -.45 + Math.cos(a) * .1, 0, -a * .4, 5); } g.k = 4; for (let i = 0; i < 5; i++) { const a = -1 + i * .5; g.cone(.03, .12, '#fff0a0', Math.sin(a) * .07, .2, Math.cos(a) * .05 - .04, -.4, 0, -a * .3, 4); } });
    const arm = s => { const g = grupo(body, s * .17, 1.0, 0), f = grupo(g, s * .05, -.22, .03); part(g, b => { b.em('pele'); b.sph(.05, P, 0, 0, 0); b.limb(0, 0, 0, s * .05, -.22, .03, .05, .04, P); }); part(f, b => { b.em('pele'); b.sph(.04, P, 0, 0, 0); b.limb(0, 0, 0, 0, -.2, .05, .04, .032, P); MAO(b, 0, -.23, .06, 1.15, P, s, .2); for (let i = 0; i < 4; i++) b.cone(.006, .025, '#2a1a0a', (i - 1.5) * .025, -.33, .07, 3.1, 0, 0, 4); }); return [g, f]; };
    const [AL, ALf] = arm(-1), [AR, ARf] = arm(1);
    return { root, h: 1.5, r: .35, anim(dt, m) {
      const t = m.t, w = t * (m.hunt ? 11 : 7), sn = Math.sin(w), V = m.moving ? 1 : 0; LL.rotation.x = sn * .7 * V; LR.rotation.x = -sn * .7 * V; AL.rotation.set(-sn * .6 * V - (m.hunt ? .7 : 0), 0, -.15); AR.rotation.set(sn * .6 * V - (m.hunt ? .7 : 0), 0, .15); ALf.rotation.x = ARf.rotation.x = m.hunt ? -.9 : -.25;
      body.position.y = Math.abs(Math.cos(w)) * .05 * V; body.rotation.x = m.hunt ? .25 : .05; head.rotation.set(m.hunt ? -.2 : 0, Math.sin(t * .8) * .4 * (1 - V), Math.sin(t * 1.3) * .05); hair.scale.y = 1 + Math.sin(t * 13) * .08 + (m.hunt ? .15 : 0);
    } };
  },
  iara() {
    const root = new THREE.Group(), body = grupo(root), P = '#d8a888', C = '#14201c', T = '#2a8a84', T2 = '#1a6a66';
    part(body, (b, g) => {
      b.em('escama'); b.tube([[0, .86, 0], [0, .62, -.02], [.03, .38, -.14], [0, .18, -.42], [-.05, .12, -.72], [-.08, .2, -.95]], .165, .05, T, 12); for (let i = 0; i < 9; i++) b.tor(.15 - i * .012, .01, T2, 0, .8 - i * .075, -.02 - i * .035, 1.4 + i * .06, 0, 0, TAU, 3, 14);
      b.plate([[0, 0], [.22, .14], [.32, .02], [.2, -.03], [.06, -.02], [0, -.08], [-.06, -.02], [-.2, -.03], [-.32, .02], [-.22, .14]], .012, '#3ab0a8', -.08, .22, -1.02, -.6, 0, 0); g.k = .6; for (let i = 0; i < 12; i++) g.sph(.012, '#7af0e8', Math.sin(i) * .1, .75 - i * .055, .05 + Math.cos(i * 1.3) * .03 - i * .03);
      b.em('pele'); b.lathe([[0, .84], [.14, .86], [.12, .96], [.11, 1.04], [.15, 1.16], [.16, 1.26], [.12, 1.34], [.06, 1.38], [0, 1.39]], P, 0, 0, 0, 16); b.sph(.012, '#a87858', 0, .95, .118); // tronco com cintura
      b.em('ceramica'); for (const s of [-1, 1]) { b.sph(.085, '#f4d8e4', s * .068, 1.2, .1, 1.05, .95, .6); for (let i = 0; i < 6; i++) { const a = -1.1 + i * .44; b.limb(s * .068, 1.15, .15, s * .068 + Math.sin(a) * .075, 1.15 + Math.cos(a) * .075, .145, .007, .004, '#c890a8', 3); } } b.tube([[-.15, 1.28, -.02], [-.07, 1.25, .13], [0, 1.22, .14], [.07, 1.25, .13], [.15, 1.28, -.02]], .008, .008, '#e8c0d0', 4); // conchas e a alça
      g.k = 1.6; for (let i = 0; i < 13; i++) { const a = -1.1 + i * .18; g.sph(.014, '#f0f8ff', Math.sin(a) * .1, 1.33 - Math.cos(a) * .06, Math.cos(a) * .085); } // colar de pérolas
    });
    const head = grupo(body, 0, 1.42, .005);
    part(head, (b, g) => {
      b.em('pele'); b.cyl(.038, .046, .1, P, 0, -.04, 0); b.sph(.11, P, 0, .1, 0, .86, 1.12, .95); b.sph(.075, P, 0, .03, .03, .9, .8, .9); b.cone(.018, .05, '#c89878', 0, .09, .108, 1.5, 0, 0, 5);
      b.em('liso'); b.sph(.018, '#b85a6a', 0, .035, .1, 1.5, .55, .6); for (const s of [-1, 1]) { b.sph(.03, '#f0e8dc', s * .042, .115, .085, 1.15, .7, .5); g.k = 2.6; g.sph(.017, '#5af0ff', s * .042, .115, .1, 1, 1, .5); b.box(.045, .008, .012, '#1a1410', s * .042, .14, .095, 0, 0, -s * .15); }
      b.em('pelo'); b.sph(.12, C, 0, .15, -.03, 1, .95, 1); for (let i = 0; i < 16; i++) { const a = 1.7 + i * .19, fr = i < 2 || i > 13; b.tube([[Math.sin(a) * .1, .2, Math.cos(a) * .09 - .03], [Math.sin(a) * .15, .02, Math.cos(a) * .13 - .06], [Math.sin(a) * (fr ? .16 : .14), -.35, Math.cos(a) * (fr ? .14 : .1) - .1], [Math.sin(a) * .1, -.7 - (i % 3) * .08, -.18]], .03, .01, i % 2 ? C : '#1e2e28', 6); }
      b.em('ceramica'); for (let i = 0; i < 3; i++) b.cone(.025, .05, '#f0d8c8', .08 + i * .02, .2 + i * .015, -.02 - i * .02, 0, 0, -.6, 5); g.k = 1.2; g.sph(.02, '#ff9ac8', .1, .22, -.01); // concha e flor no cabelo
    });
    const arm = s => { const g = grupo(body, s * .15, 1.3, 0), f = grupo(g, s * .04, -.26, .02); part(g, b => { b.em('pele'); b.sph(.042, P, 0, 0, 0); b.limb(0, 0, 0, s * .04, -.26, .02, .04, .032, P); }); part(f, b => { b.em('pele'); b.limb(0, 0, 0, s * .01, -.22, .07, .032, .026, P); MAO(b, s * .012, -.245, .08, 1, P, s, .15); g_brac(b, s); }); return [g, f]; };
    const g_brac = (b, s) => { b.em('ouro'); b.tor(.032, .006, '#c8a040', s * .008, -.17, .055, 1.4, 0, 0, TAU, 3, 12); };
    const [AL, ALf] = arm(-1), [AR, ARf] = arm(1); let S = 0;
    return { root, h: 1.65, r: .4, anim(dt, m) {
      const t = m.t; S = damp(S, m.ato === 1 || m.sing ? 1 : 0, 3, dt); body.position.y = .08 + Math.sin(t * 1.6) * .05; body.rotation.z = Math.sin(t * 1.1) * .05; body.rotation.x = m.moving ? .18 : -.06 * S;
      head.rotation.set(-.35 * S + Math.sin(t * .7) * .05, Math.sin(t * .5) * .2 * (1 - S), Math.sin(t * 2) * .1 * S); AL.rotation.set(-.2 - S * 1.3, 0, -.15 - S * .7 + Math.sin(t * 2.2) * .1 * S); AR.rotation.set(-.2 - S * 1.3, 0, .15 + S * .7 - Math.sin(t * 2.2) * .1 * S); ALf.rotation.x = ARf.rotation.x = -.4 - S * .3;
    } };
  },
  boitata() {
    const root = new THREE.Group(), N = 16, seg = [];
    const head = grupo(root, 0, .55, 0), jaw = grupo(head, 0, -.06, .1);
    part(head, (b, g) => {
      b.em('escama'); b.sph(.3, '#4a1408', 0, 0, .05, 1, .62, 1.25); b.sph(.22, '#3a1006', 0, -.02, .38, .9, .5, 1.1); for (const s of [-1, 1]) b.cone(.06, .22, '#2a0a04', s * .16, .14, -.12, -.9, 0, s * .4, 5); // crânio, focinho e chifres de brasa
      g.k = 2.2; for (let i = 0; i < 7; i++) g.tube([[-.25 + i * .08, .16, -.1], [-.2 + i * .07, .19, .2], [-.12 + i * .04, .1, .48]], .008, .004, '#ff7a1a', 3); // rachaduras de fogo
      for (const s of [-1, 1]) { b.sph(.13, '#1a0602', s * .18, .13, .25, 1, 1, .8); g.k = 9; g.sph(.12, '#fff0a0', s * .18, .13, .3, 1, 1.05, .72); b.box(.025, .17, .02, '#1a0602', s * .18, .13, .385); } // os olhões
      g.k = 4; for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3; CHAMA(g, Math.sin(a) * .15, .14, -.05 - Math.cos(a) * .05, .05, .24 + (i % 2) * .12, i % 2 ? '#ff6a1a' : '#ffb030', i % 2 ? 1 : -1, .6); } // crista de fogo
    });
    part(jaw, (b, g) => { b.em('escama'); b.sph(.2, '#3a1006', 0, -.04, .25, .85, .3, 1.1); b.em('osso'); for (const s of [-1, 1]) { b.cone(.022, .1, '#f0e4c8', s * .1, .07, .44, 3.14, 0, 0, 5); b.cone(.014, .06, '#f0e4c8', s * .06, .04, .5, 3.14, 0, 0, 4); } g.k = 3; g.sph(.12, '#ff3a0a', 0, 0, .24, .8, .25, 1); g.plate([[0, 0], [.02, .2], [.05, .3], [0, .24], [-.05, .3], [-.02, .2]], .01, '#ff4a1a', 0, -.01, .3, 1.5, 0, 0); });
    for (let i = 0; i < N; i++) { const r = .27 * (1 - i / N * .78), o = part(root, (b, g) => { b.em('escama'); b.sph(r, i % 2 ? '#3a1006' : '#4a1408', 0, r * .12, 0, .95, .7, 1.3); g.k = 3.2; g.sph(r * .9, '#ff6a1a', 0, -r * .2, 0, 1.08, .62, 1.35); g.k = 2.2; for (const s of [-1, 1]) for (const q of [-.5, .5]) g.tube([[s * r * .85, r * .15, r * (q - .45)], [s * r * .62, r * .62, r * q], [s * r * .85, r * .15, r * (q + .45)]], .007, .007, '#ffa03a', 3);
      g.k = 3.4 + (i % 3) * .6; CHAMA(g, 0, r * .4, 0, r * .42, r * 2.4, i % 2 ? '#ff5a1a' : '#ff7a1a', i % 2 ? 1 : -1, .45); if (i % 2 === 0) for (const s of [-1, 1]) CHAMA(g, s * r * .4, r * .35, r * .2, r * .26, r * 1.5, '#ffa030', s, .3); g.k = 6; CHAMA(g, 0, r * .5, r * .1, r * .2, r * 1.4, '#fff0a0', -1, .35); }); seg.push(o); }
    const fag = part(root, (b, g) => { g.k = 3; for (let i = 0; i < 14; i++) g.sph(.03 + (i % 3) * .015, i % 2 ? '#ffd23a' : '#ff7a1a', Math.sin(i * 2.3) * .5, .6 + (i % 4) * .3, -i * .4); });
    return { root, h: .95, r: .5, anim(dt, m) {
      const t = m.t, sp = m.moving ? (m.hunt ? 9 : 5) : 2, A = m.moving ? .32 : .12; head.position.y = .55 + Math.sin(t * 3) * .05 + (m.hunt ? .14 : 0); head.rotation.y = Math.sin(t * sp * .5) * .18; head.rotation.x = m.hunt ? -.12 : .04; jaw.rotation.x = (m.hunt ? .45 : .12) + Math.sin(t * 7) * .05;
      for (let i = 0; i < N; i++) { const z = -.36 - i * .3, ph = t * sp - i * .5, o = seg[i]; o.position.set(Math.sin(ph) * A * Math.min(1, (i + 2) / 5), .42 - i * .016 + Math.sin(ph * .5) * .04, z); o.rotation.y = Math.cos(ph) * A * .8; const s = 1 + Math.sin(t * 17 + i) * .05; o.scale.set(s, 1, s); }
      fag.position.y = (t * 1.5) % 1; fag.rotation.y = Math.sin(t) * .3;
    } };
  },
  mula() {
    const root = new THREE.Group(), body = grupo(root), M = '#4a2e1e', M2 = '#2e1c12';
    part(body, b => {
      b.em('pelo'); b.sph(.44, M, 0, 1.22, 0, .85, .82, 1.5); b.sph(.39, M, 0, 1.28, .52, .9, .95, .85); b.sph(.4, M, 0, 1.3, -.5, .95, .95, .9); b.sph(.3, M2, 0, 1.02, 0, .8, .5, 1.3); // barriga, peito e garupa
      b.tube([[0, 1.42, .62], [0, 1.66, .82], [0, 1.86, .94]], .24, .17, M, 10); b.em('pele'); b.cyl(.17, .18, .05, '#5a1a10', 0, 1.88, .95, -.45, 0, 0, 12); b.em('pelo');
      for (let i = 0; i < 9; i++) b.tube([[(i - 4) * .012, 1.48, -.82], [(i - 4) * .03, 1.2, -1.02 - (i % 3) * .03], [(i - 4) * .05, .85 - (i % 2) * .1, -1.04]], .025, .008, i % 2 ? '#140a06' : '#24140c', 4); // rabo
      b.em('couro'); b.box(.52, .08, .48, '#4a2414', 0, 1.6, 0); b.box(.6, .3, .5, '#6a1a1a', 0, 1.45, 0); b.box(.62, .04, .52, '#c89a3a', 0, 1.31, 0); // sela e manta
      b.em('ferro'); for (const s of [-1, 1]) { b.limb(s * .27, 1.6, 0, s * .3, 1.08, 0, .008, .008, '#7a7a82'); b.tor(.05, .012, '#8a8a92', s * .3, 1.04, 0, 0, 1.57, 0, TAU, 3, 10); }
      for (let i = 0; i < 6; i++) b.tor(.035, .01, '#5a5a62', (i % 2 ? .02 : -.02), 1.8 - i * .09, .86 - i * .05, i % 2 ? 0 : 1.57, 0, 0, TAU, 3, 8); // corrente do freio pendurada
    });
    const fogo = part(body, (b, g) => { g.k = 2.6; for (let i = 0; i < 14; i++) { const a = i * .45, d = .11 + (i % 2) * .03, h = .3 + (i % 5) * .08; CHAMA(g, Math.sin(a) * d, 0, Math.cos(a) * d, .055 + (i % 3) * .012, h, i % 3 ? '#ff4a1a' : '#e8301a', i % 2 ? 1 : -1, .35); } g.k = 4; for (let i = 0; i < 8; i++) { const a = i * .8 + .3; CHAMA(g, Math.sin(a) * .05, .02, Math.cos(a) * .05, .05, .38 + (i % 3) * .1, '#ff9a2a', i % 2 ? -1 : 1, .3); } g.k = 7; for (let i = 0; i < 4; i++) CHAMA(g, Math.sin(i * 1.6) * .03, .02, Math.cos(i * 1.6) * .03, .035, .26, '#ffe080', i % 2 ? 1 : -1, .2); g.k = 9; g.sph(.11, '#fff0a0', 0, .04, 0, 1, .5, 1); }, 0, 1.88, .95);
    const brasa = part(body, (b, g) => { g.k = 3; for (let i = 0; i < 8; i++) g.sph(.02, '#ffb030', Math.sin(i * 2.4) * .2, .5 + i * .12, Math.cos(i * 2.4) * .15); }, 0, 1.88, .95);
    const leg = (x, z, tras) => { const g = grupo(body, x, 1.12, z); part(g, b => { b.em('pelo'); if (tras) { b.limb(0, .05, 0, 0, -.38, -.12, .17, .1, M); b.sph(.085, M2, 0, -.4, -.12); b.limb(0, -.4, -.12, 0, -.9, -.04, .068, .055, M2); } else { b.limb(0, .05, 0, 0, -.42, .04, .15, .09, M); b.sph(.08, M2, 0, -.44, .04); b.limb(0, -.44, .04, 0, -.9, .02, .062, .055, M2); } b.sph(.055, M2, 0, -.92, .02); b.em('ferro'); b.cyl(.07, .085, .1, '#1a1a1e', 0, -1.02, .03, 0, 0, 0, 10); b.tor(.075, .012, '#9a9aa2', 0, -1.07, .03, 1.57, 0, 0, TAU * .8, 3, 10); }); return g; };
    const L = [leg(-.2, .5), leg(.2, .5), leg(-.2, -.5, 1), leg(.2, -.5, 1)]; let A = 0, C = 0;
    return { root, h: 1.9, r: .6, anim(dt, m) {
      const t = m.t; A = damp(A, m.ato === 1 ? 1 : 0, 8, dt); C = damp(C, m.ato === 2 ? 1 : 0, 10, dt); const V = m.moving ? 1 : 0, w = t * (7 + C * 9), sn = Math.sin(w);
      L[0].rotation.x = sn * .6 * V - A * (Math.sin(t * 14) > 0 ? 1.1 : .2); L[1].rotation.x = -sn * .6 * V; L[2].rotation.x = -sn * .6 * V * (1 - C) + Math.sin(w + 1) * .7 * C; L[3].rotation.x = sn * .6 * V * (1 - C) + Math.sin(w + 1.3) * .7 * C;
      body.position.y = Math.abs(Math.cos(w)) * (.06 + C * .12) * V + A * .08; body.rotation.x = -A * .18 + C * .1 + sn * .03 * V; const f = 1 + A * .6 + C * .3 + Math.sin(t * 23) * .1; fogo.scale.set(1 + A * .3, f, 1 + A * .3); brasa.position.y = 1.88 + (t * 1.2) % .8; brasa.rotation.y = t;
    } };
  }
});

/* ---------- esculpidos no Blender (modelos/saci.json e texturas): quando o arquivo chega, substituem os de cima ---------- */
MODELOS.LISTA.push('saci', 'curupira', 'iara', 'boitata', 'mula');
const FOLK3D = {
  saci() {
    const v = MODELOS.cria('saci', { luz: 1.35 }), B = v.B, r = v.raiz, whirl = grupo(v.root), wm = VULTO();
    part(whirl, b => { for (let i = 0; i < 8; i++) b.tor(.16 + i * .1, .045 + i * .012, i % 2 ? '#c8b08a' : '#8a7a5a', 0, .12 + i * .22, 0, 1.57, 0, 0, TAU * .8, 4, 18); for (let i = 0; i < 18; i++) { const a = i * 1.9, R = .2 + (i % 6) * .14; b.plate([[0, 0], [.04, .05], [0, .11], [-.04, .05]], .01, i % 3 ? '#8a5a1c' : '#6a7a2a', Math.sin(a) * R, .2 + i * .09, Math.cos(a) * R, i, a, i * .7); } }, 0, 0, 0, wm); whirl.visible = false;
    let W = 0, gira = 0;
    return { root: v.root, h: 1.38, r: .35, anim(dt, m) {
      const t = m.t, hop = m.moving ? Math.abs(Math.sin(t * 9)) : 0, pousa = m.moving ? Math.max(0, -Math.cos(t * 18)) : 0; W = damp(W, m.ato === 1 ? 1 : 0, 6, dt); whirl.visible = W > .05; wm.opacity = .4 * W;
      whirl.rotation.y += dt * (8 + 16 * W); whirl.scale.setScalar(.6 + W * .5); gira = W > .3 ? gira + dt * 22 * W : damp(gira, 0, 9, dt);
      r.position.y = hop * .18 + W * .25 + (m.moving ? 0 : Math.sin(t * 2.4) * .01); r.rotation.y = gira; r.rotation.z = m.stun > 0 ? Math.sin(t * 20) * .15 : 0;
      giro(B.quadril, m.moving ? .1 : 0, 0, Math.sin(t * 1.3) * .03); giro(B.coluna, .04 + pousa * .08, 0, 0); giro(B.peito, -pousa * .05, Math.sin(t * 1.1) * .06, 0);
      giro(B.coxa, -.25 * hop - .1 * pousa, 0, 0); giro(B.canela, .45 * hop + .35 * pousa, 0, 0); giro(B.pe, -.2 * hop, 0, 0);
      giro(B.cabeca, Math.sin(t * 1.7) * .08 - (m.hunt ? .12 : 0), Math.sin(t * .9) * .3, Math.sin(t * 2.1) * .08); giro(B.pescoco, .04, 0, 0);
      giro(B.braco_e, m.moving ? -.5 - hop * .3 : .1 + Math.sin(t * 1.4) * .08, 0, .15 + W * 1.2); giro(B.antebraco_e, -.35 - hop * .4, 0, 0);
      giro(B.braco_d, m.hunt ? -.9 : m.moving ? -.4 + hop * .3 : .1 - Math.sin(t * 1.4) * .08, 0, -.15 - W * 1.2); giro(B.antebraco_d, m.hunt ? -.6 : -.3, 0, 0);
    } };
  },
  curupira() {
    const v = MODELOS.cria('curupira', { luz: 1.3 }), B = v.B, r = v.raiz;
    return { root: v.root, h: 1.45, r: .35, anim(dt, m) {
      const t = m.t, w = t * (m.hunt ? 11 : 7), sn = Math.sin(w), V = m.moving ? 1 : 0;
      r.position.y = Math.abs(Math.cos(w)) * .04 * V + (V ? 0 : Math.sin(t * 2) * .008); r.rotation.z = m.stun > 0 ? Math.sin(t * 20) * .15 : 0;
      giro(B.quadril, m.hunt ? .12 : .03, Math.sin(w) * .08 * V, 0); giro(B.peito, m.hunt ? .1 : 0, -Math.sin(w) * .1 * V, 0);
      giro(B.coxa_e, -sn * .6 * V, 0, 0); giro(B.coxa_d, sn * .6 * V, 0, 0); giro(B.canela_e, Math.max(0, sn) * .7 * V, 0, 0); giro(B.canela_d, Math.max(0, -sn) * .7 * V, 0, 0);
      giro(B.braco_e, sn * .5 * V - (m.hunt ? .8 : 0), 0, .1); giro(B.braco_d, -sn * .5 * V - (m.hunt ? .8 : 0), 0, -.1); giro(B.antebraco_e, m.hunt ? -.7 : -.2, 0, 0); giro(B.antebraco_d, m.hunt ? -.7 : -.2, 0, 0);
      giro(B.cabeca, m.hunt ? -.15 : Math.sin(t * 1.3) * .05, Math.sin(t * .8) * .4 * (1 - V), Math.sin(t * 1.1) * .05);
    } };
  },
  iara() {
    const v = MODELOS.cria('iara', { luz: 1.3 }), B = v.B, r = v.raiz; let S = 0;
    return { root: v.root, h: 1.65, r: .4, anim(dt, m) {
      const t = m.t; S = damp(S, m.ato === 1 || m.sing ? 1 : 0, 3, dt);
      r.position.y = .05 + Math.sin(t * 1.6) * .04; r.rotation.z = Math.sin(t * 1.1) * .03;
      giro(B.quadril, m.moving ? .08 : 0, Math.sin(t * 1.4) * .08, 0); giro(B.coluna, -.05 * S, 0, Math.sin(t * 1.2) * .04); giro(B.peito, -.08 * S, Math.sin(t * .9) * .06, 0);
      for (let i = 1; i <= 5; i++) giro(B['cauda' + i], 0, Math.sin(t * 2.2 - i * .7) * .08 * (m.moving ? 1.6 : 1), Math.sin(t * 1.8 - i * .6) * .05);
      giro(B.cabeca, -.3 * S + Math.sin(t * .7) * .05, Math.sin(t * .5) * .2 * (1 - S), Math.sin(t * 2) * .08 * S);
      giro(B.braco_e, -S * .35, 0, S * .12 + Math.sin(t * 2.2) * .04 * S); giro(B.braco_d, -S * .35, 0, -S * .12 - Math.sin(t * 2.2) * .04 * S); giro(B.antebraco_e, -.6 * S, 0, 0); giro(B.antebraco_d, -.6 * S, 0, 0);
    } };
  },
  boitata() {
    const v = MODELOS.cria('boitata', { luz: 1.5 }), B = v.B, r = v.raiz;
    return { root: v.root, h: 1.6, r: .55, anim(dt, m) {
      const t = m.t, sp = m.moving ? (m.hunt ? 8 : 4.5) : 1.8, A = m.moving ? 1 : .4;
      r.rotation.y = Math.sin(t * sp * .5) * .08 * A; r.position.y = Math.sin(t * sp) * .02;
      giro(B.corpo, 0, Math.sin(t * sp * .5 + 1) * .05 * A, 0);
      giro(B.pescoco1, (m.hunt ? -.1 : 0) + Math.sin(t * 1.5) * .03, Math.sin(t * sp * .5 - .5) * .12 * A, 0);
      giro(B.pescoco2, Math.sin(t * 1.5 - .6) * .04, Math.sin(t * sp * .5 - 1) * .12 * A, 0);
      giro(B.pescoco3, (m.hunt ? .15 : 0) + Math.sin(t * 1.5 - 1.2) * .05, Math.sin(t * sp * .5 - 1.5) * .1 * A, 0);
      giro(B.cabeca, (m.hunt ? -.1 : .03) + Math.sin(t * 3) * .03, Math.sin(t * .7) * .15, Math.sin(t * 1.1) * .05);
    } };
  },
  mula() {
    const v = MODELOS.cria('mula', { luz: 1.5 }), B = v.B, r = v.raiz; let A = 0, C = 0;
    return { root: v.root, h: 2.3, r: .6, anim(dt, m) {
      const t = m.t; A = damp(A, m.ato === 1 ? 1 : 0, 8, dt); C = damp(C, m.ato === 2 ? 1 : 0, 10, dt); const V = m.moving ? 1 : 0, w = t * (7 + C * 9), sn = Math.sin(w), s2 = Math.sin(w + 1.2);
      r.position.y = Math.abs(Math.cos(w)) * (.05 + C * .1) * V + A * .06; r.rotation.z = m.stun > 0 ? Math.sin(t * 20) * .1 : 0;
      giro(B.corpo, -A * .15 + C * .06 + sn * .03 * V, 0, 0);
      giro(B.coxa_fe, sn * .5 * V - A * (Math.sin(t * 14) > 0 ? .9 : .2), 0, 0); giro(B.coxa_fd, -sn * .5 * V, 0, 0); giro(B.canela_fe, Math.max(0, -sn) * .6 * V + A * .5, 0, 0); giro(B.canela_fd, Math.max(0, sn) * .6 * V, 0, 0);
      giro(B.coxa_te, -s2 * .5 * V, 0, 0); giro(B.coxa_td, s2 * .5 * V, 0, 0); giro(B.canela_te, -Math.max(0, s2) * .5 * V, 0, 0); giro(B.canela_td, -Math.max(0, -s2) * .5 * V, 0, 0);
      giro(B.pescoco, -.1 * A + sn * .05 * V, Math.sin(t * .8) * .1, 0); giro(B.cauda, Math.sin(t * 3) * .1, Math.sin(t * 2.3) * .3, 0);
      const f = 1 + A * .35 + C * .2 + Math.sin(t * 23) * .06; B.fogo.scale.set(1 + A * .15, f, 1 + A * .15); giro(B.fogo, Math.sin(t * 9) * .06, 0, Math.sin(t * 11) * .06);
    } };
  }
};
for (const k in FOLK3D) { const velho = MON[k]; MON[k] = () => MODELOS.d[k] ? FOLK3D[k]() : velho(); }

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
