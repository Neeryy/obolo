'use strict';
/* ===== Monstro também usa escada =====
   - Se ele estava atrás de alguém e a pessoa fugiu por uma escada, ele vai até a escada e aparece no outro andar logo depois.
   - De vez em quando, mesmo sem caçar ninguém, ele troca de andar (mais para o andar onde tem gente).
   - Quem fica sozinho num andar vazio por muito tempo acaba indo para onde estão os jogadores.
   Não sobem: o Anjo (estátua), o Zombeteiro e a Iara (presa à água), e o esqueleto com o carrinho na mão.
   Só o capitão (ou quem joga sozinho) decide; os outros veem o monstro sumir na escada e aparecer no outro andar. */
const MONESC = {
  FORA: ['anjo', 'zombeteiro', 'iara'],
  pode(m) { const L = G.L; return L && L.nf > 1 && L.stairs && !this.FORA.includes(m.k) && !m.sum && !(m.cartS > 0) && !m.morto && !G.port; },
  // a escada deste andar que leva um andar mais perto de g
  escada(m, g) { const L = G.L, f = L.andar(m.pos.x); if (f === g) return null; const to = f + Math.sign(g - f); return L.stairs.find(o => o.f === f && o.to === to && o.on && o.dest && o.dest.on) || null; },
  vai(m, g, caca) { const o = this.escada(m, g); if (!o) return false; m.esc = { o, g, caca, t: 0 }; m.path = null; m.goal = null; return true; },
  // andando até a escada; ao chegar, aparece do outro lado
  anda(m, dt) {
    const e = m.esc, L = G.L; if (!e || !this.pode(m) || L.andar(m.pos.x) !== e.o.f) { m.esc = null; return false; }
    if (m.stun > 0) { m.stun -= dt; m.stop(); return true; }
    e.t += dt; if (e.t > 40) { m.esc = null; m.escCd = 15; return false; } // não achou caminho: desiste
    const sp = (e.caca ? 4.4 + G.run.tier * .3 : 2.4) * (e.caca ? G.rage || 1 : 1), r = m.go(e.o.x, e.o.z, sp, dt); m.hunt = !!e.caca; m.near = false;
    if (m.snd < 0 && m.moving) { m.snd = e.caca ? .5 : 1; SND.thud(m.pos, e.caca ? .16 : .1); }
    if (r < 1.05) this.passa(m);
    return true;
  },
  passa(m) {
    const e = m.esc, d = e.o.dest, a = Math.sin(d.yaw), c = Math.cos(d.yaw); m.pos.set(d.x - a * .5, 0, d.z - c * .5); m.yaw = d.yaw + Math.PI; m.path = null; m.goal = null; m.fl = 1; m.reset = 1;
    m.escCd = e.caca ? 6 : 25; if (G.L.andar(m.pos.x) === e.g) m.esc = null; else this.vai(m, e.g, e.caca);
    // quem está no andar onde ele chegou ouve a escada ranger
    const P = G.p, perto = P && !G.dead && G.L.andar(P.pos.x) === G.L.andar(m.pos.x) && Math.hypot(P.pos.x - m.pos.x, P.pos.z - m.pos.z) < 22;
    SND.scrape(m.pos); SND.thud(m.pos, .35); if (perto) { G.pop(e.caca ? 'Ele subiu a escada atrás de você!' : 'Passos na escada...', '#ff6a5a'); if (e.caca && SND.sting) SND.sting(); }
    if (NET.on) NET.tell('ru', R2(m.pos.x), R2(m.pos.z), 10);
  },
  // depois do passo normal: lembra de quem caçava e decide se troca de andar
  decide(m, dt) {
    if (!this.pode(m) || m.esc) return; const L = G.L, f = L.andar(m.pos.x); m.escCd = (m.escCd ?? 8) - dt;
    if (m.hunt && m.T) m.caca = { t: G.t, T: m.T };
    const C = m.caca, gente = NET.gente().filter(T => !T.safe);
    if (C && G.t - C.t < 7 && C.T && C.T.pos && m.escCd < 0) { const g = L.andar(C.T.pos.x); if (g !== f && this.vai(m, g, true)) { m.caca = null; return; } }
    if (m.hunt) { m.sozinho = 0; return; }
    const outros = gente.filter(T => L.andar(T.pos.x) !== f); m.sozinho = outros.length === gente.length && gente.length ? (m.sozinho || 0) + dt : 0;
    if (m.escRoam === undefined) m.escRoam = 50 + RND() * 70; m.escRoam -= dt;
    if (m.escCd < 0 && (m.sozinho > 45 || m.escRoam < 0)) { m.escRoam = 60 + RND() * 80; const alvo = outros.length && (m.sozinho > 45 || RND() < .6) ? L.andar(RND.pick(outros).pos.x) : clamp(f + (RND() < .5 ? -1 : 1), 0, L.nf - 1); if (alvo !== f) { this.vai(m, alvo, false); m.sozinho = 0; } }
  }
};
{ const u0 = Mon.prototype.update; Mon.prototype.update = function (dt) {
  if (!MONESC.pode(this)) { this.esc = null; return u0.call(this, dt); }
  if (this.esc) { if (this.ciclo && this.ciclo(dt)) return; this.T = this.pick(); this.t += dt; this.snd -= dt; this.cd -= dt; if (MONESC.anda(this, dt)) { NET.mon = this; this.sente(); NET.mon = null; this.pinta(dt); return; } }
  const r = u0.call(this, dt); MONESC.decide(this, dt); return r;
}; }
// a dica da escada muda: agora eles sobem
{ const p0 = ESCADA.passa; ESCADA.passa = function (o) { const d = G.run.dicaAndar; G.run.dicaAndar = 1; const r = p0.call(this, o); if (!d && !G.run.dicaAndar2) { G.run.dicaAndar2 = 1; G.q.push({ t: 1.2, f: () => G.say('Monstro também sobe escada. Fugir para outro andar só ganha tempo.', 4.5) }); } return r; }; }
