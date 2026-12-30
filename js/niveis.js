'use strict';
/* ===== Níveis: cada noite que a barca volta com alguém, o nível sobe. Mais monstros, monstros de outros lugares e mais raiva ===== */
// a partir de que nível cada monstro pode aparecer fora da sua casa (na casa dele ele aparece desde o nível 1)
const CHAVE = { anjo: 2, lobisomem: 2, bruxa: 3, esqueleto: 3, cavaleiro: 4, gorgona: 4, noiva: 5, vampiro: 6 };
const NIVEL = {
  qtd(n) { return Math.min(10, [2, 3, 4, 5, 5, 6, 6, 7, 7, 8][n - 1] || 8 + Math.floor((n - 10) / 2)); },
  raiva(n) { return Math.min(1.2, .88 + (n - 1) * .035); },
  // a noiva só faz sentido onde tem porta para fechar
  // os 4 lugares têm portas de sobra (24 a 58), então a noiva cabe em todos
  cabe(k) { return k !== 'zombeteiro'; },
  // a mesma semente do lugar: a vidente consegue prever a lista antes de zarpar
  seed(run, bio) { return (run.seed + run.tier * 977 + run.night * 131 + bio.length * 7) >>> 0; },
  monstros(bio, n, seed) {
    const B = BIOMES[bio], r = RNG(seed + 99), casa = B.mon.filter(k => this.cabe(k)), fora = r.shuffle(Object.keys(MON).filter(k => !B.mon.includes(k) && this.cabe(k) && CHAVE[k] <= n)), N = this.qtd(n), list = [...casa];
    for (const k of fora) if (list.length < N) list.push(k);
    while (list.length < N) list.push(r.pick([...casa, ...fora])); return list;
  },
  // quem carrega peso faz mais barulho: até 1,8 vez com 30 kg ou mais
  pesoK() { return 1 + Math.min(1, (G.kg || 0) / 30) * .8; },
  // a cada evento o lugar fica mais bravo
  evento() { if (NET.cli || !G.L || G.port) return; G.perigo = (G.perigo || 0) + 1; G.rage0 = Math.min(1.6, (G.rage0 || 1) * 1.07); if (!(EVT.ativo && EVT.ativo.k === 'furia')) G.rage = G.rage0; const dorme = G.mons.filter(m => m.sum && !m.morto).sort((a, b) => a.vida - b.vida)[0]; if (dorme) dorme.vida = Math.min(dorme.vida, 4); G.q.push({ t: 2.5, f: () => G.pop('O lugar ficou mais bravo', '#c79aff') }); }
};
{ const c0 = EVT.comeca.bind(EVT); EVT.comeca = function (k, d) { const r = c0(k, d); NIVEL.evento(); return r; }; }
// Amigo (jogo em grupo): o capitão sabe quem carrega a relíquia amaldiçoada
Object.defineProperty(Amigo.prototype, 'mald', { get() { return G.items.some(i => i.mald && i.st === 'mao' && i.own === this.id); } });

/* ----- relíquia amaldiçoada: vale o triplo, mas sussurra e chama os monstros para quem a carrega ----- */
const MALD = {
  marca() { const L = G.L; if (!L || G.port || (G.run.nivel || 1) < 2) return; const r = RNG(L.seed + 77), D = i => L.dist[L.i(L.gx(i.pos.x), L.gz(i.pos.z))] || 0, A = G.items.filter(i => !i.d.obj && !i.d.big && !i.fake && i.k !== 'chave' && !i.v && D(i) > 14).sort((a, b) => b.val - a.val || a.id - b.id); if (!A.length) return; const it = r.pick(A.slice(0, Math.max(3, Math.ceil(A.length / 4)))); it.mald = 1; it.val = it.max = Math.round(it.val * 3); it.rar = 2; this.brilho(it); },
  brilho(it) { const m = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 8), new THREE.MeshBasicMaterial({ color: '#b04cff', transparent: true, opacity: .35, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.y = .12; m.renderOrder = 3; it.mesh.add(m); it.aura = m; },
  t: 0,
  step(dt) { if (!G.L || G.port || G.state !== 'noite') return; const k = Math.sin(TIME.value * 3) * .5 + .5; const P = G.p, meu = it => P && (P.big === it || P.bag.includes(it)); for (const it of G.items) if (it.aura) { const m = meu(it); it.aura.material.opacity = (m ? .1 : .18) + k * (m ? .15 : .3); it.aura.scale.setScalar((.9 + k * .35) * (m ? .45 : 1)); }
    const p = G.p; if (G.dead || !p || ![...p.bag, p.big].some(i => i && i.mald)) { this.t = 2; return; } this.t -= dt; if (this.t > 0) return; this.t = 6.5 + RND() * 2; SND.laugh(null, 150); SND.noise(.5, 300, .8, .12); p.nz = 1; G.noise(p.pos.x, p.pos.z, 22); G.flick = Math.max(G.flick || 0, .35); if (!this.disse) { this.disse = 1; G.pop('Ela sussurra. Os monstros escutam.', '#c79aff'); } },
  pegou(it) { if (!it || !it.mald) return; this.t = 1.5; SND.sting(); G.pop('Relíquia amaldiçoada! Vale o triplo, mas chama os monstros', '#c79aff'); }
};
{ const s0 = G.startNight.bind(G); G.startNight = function (bio, ...a) { MALD.disse = 0; const r = s0(bio, ...a); MALD.marca(); return r; }; }
{ const g0 = G.guarda.bind(G); G.guarda = function (it, ...a) { const r = g0(it, ...a); MALD.pegou(it); return r; }; }
{ const st0 = G.step.bind(G); G.step = function (dt, ...a) { const r = st0(dt, ...a); MALD.step(dt); return r; }; }

/* ----- trato com Caronte: traga mais um tanto antes de zarpar e ganhe 40% a mais por tudo; falhou, ele fica com 25% ----- */
const TRATO = {
  o: null, sure: 0, prop: 0,
  reset() { this.o = null; this.sure = 0; this.prop = 0; },
  carga() { return G.cargo.reduce((a, i) => a + i.val, 0); },
  extra() { return Math.round((140 + 40 * (G.run.nivel || 1)) * (G.L ? G.L.B.mult : 1) / 10) * 10; },
  fala() { if (G.port || (G.run.nivel || 1) < 2) return false; const c = this.carga();
    if (this.o) { const f = this.o.alvo - c; G.say(f > 0 ? `Faltam ${f} óbolos para o nosso trato.` : 'Trato cumprido. Pode zarpar quando quiser.', 4, 'Caronte'); return true; }
    if (NET.cli) { G.say(`Trato eu só faço com o capitão. Chame ${NET.nome(NET.cap)}.`, 3.6, 'Caronte'); return true; }
    if (!this.sure || G.t > this.sure) { const e = this.extra(); this.prop = c + e; this.sure = G.t + 12; G.say(`Trato? Traga mais ${e} óbolos antes de zarpar e eu pago 40% a mais por tudo. Se faltar, fico com 25%. Fale de novo para aceitar.`, 8, 'Caronte'); return true; }
    this.sure = 0; this.aceita(this.prop); if (NET.on && !NET.cli) NET.tell('tt', this.prop); return true; },
  aceita(alvo) { this.o = { alvo }; SND.bell(); G.say('Fechado. Não me decepcione.', 4, 'Caronte'); ENC.draw(); },
  // o que o trato soma (ou tira) na conta da noite
  fecha(sum) { const o = this.o; this.o = null; if (!o) return 0; return sum >= o.alvo ? Math.round(sum * .4) : (-Math.round(sum * .25) || 0); }
};
AVISOS.tt = alvo => { if (typeof alvo === 'number') TRATO.aceita(alvo); };
{ const d0 = ENC.draw.bind(ENC); ENC.draw = function () { d0(); const o = TRATO.o; if (!o) return; const c = TRATO.carga(), e = $('#encs'); if (!e.innerHTML) e.innerHTML = '<b>Encomendas</b>'; e.insertAdjacentHTML('beforeend', `<li class="${c >= o.alvo ? 'ok' : ''}"><span>Trato com Caronte <i>${Math.min(c, o.alvo)}/${o.alvo}</i></span><strong>+40%</strong></li>`); }; }
{ const s0 = G.stash.bind(G); G.stash = function (...a) { const r = s0(...a); if (TRATO.o) ENC.draw(); return r; }; }
