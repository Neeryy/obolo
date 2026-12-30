'use strict';
/* ===== Monstros: cada um obedece a UMA regra de luz, olhar ou barulho ===== */
const LORE = {
  anjo: { n: 'Anjo de Pedra', sent: 'Olhar', regra: 'Só anda quando ninguém está olhando, e só vai atrás de quem ele vê.', dica: 'Saia de ré e suma da vista dele. Porta fechada ele não abre.', morte: 'O anjo só queria um abraço. Um abraço de oitocentos quilos.' },
  vampiro: { n: 'Conde Purpurina', sent: 'Luz', regra: 'Com luz na cara, ele brilha e faz pose.', dica: 'Mire a lanterna nele até ele sumir de vergonha.', morte: 'O Conde tomou você de canudinho.' },
  cavaleiro: { n: 'Cavaleiro Sem Cabeça', sent: 'Luz', regra: 'Enxerga a sua lanterna de muito longe.', dica: 'Ouviu casco de cavalo? Apague a luz (F).', morte: 'Ele finalmente achou uma cabeça. A sua.' },
  lobisomem: { n: 'Lobisomem', sent: 'Barulho', regra: 'Enxerga mal, mas escuta tudo.', dica: 'Agache (C) e ande devagar. Falou no microfone perto dele? Ele pula em você.', morte: 'Você virou petisco. Da próxima, tire o sapato.' },
  gorgona: { n: 'Górgona', sent: 'Olhar', regra: 'Quem olha para ela vira pedra.', dica: 'Olhe para o chão e siga o som do chiado.', morte: 'Você agora é decoração de jardim.' },
  esqueleto: { n: 'Pirata Mão-Leve', sent: 'Barulho', regra: 'Rouba o carrinho e sai correndo com ele.', dica: 'Grite (Q) ou acerte ele: ele larga o carrinho onde estiver. Depois é procurar.', morte: 'Como você conseguiu morrer para um ladrão de galinha?' },
  bruxa: { n: 'Bruxa Desafinada', sent: 'Movimento', regra: 'Ande só enquanto ela canta.', dica: 'Parou a música? Fique imóvel ou vire sapo.', morte: 'Você morreu de unhada de bruxa. Nem foi o feitiço.' },
  noiva: { n: 'Noiva Educada', sent: 'Porta', regra: 'Persegue você, mas não abre porta de ninguém.', dica: 'Entre num cômodo e feche a porta (E).', morte: 'Até que a morte os separe. Separou rápido.' },
  zombeteiro: { n: 'Zombeteiro', sent: 'Susto', regra: 'Não machuca. Só assusta, ri e vai embora.', dica: 'Fez "psiu" atrás de você? Não olhe.', morte: '' }
};
// quem os monstros enxergam: você e, no jogo em grupo, os seus amigos (classe Amigo, em rede.js)
const EU = {
  eu: 1, get pos() { return G.p.pos; }, get fwd() { return G.fwd; }, get cam() { return GFX.cam; }, get lan() { return G.lan; }, get shine() { return G.shine; }, get nz() { return G.p.nz; }, get real() { return G.real; },
  get safe() { return G.safe || (NET.on && G.state === 'mini' && !MINI.live); }, get rico() { return [...G.p.bag, G.p.big].some(i => i && !i.d.obj); }, get mald() { return [...G.p.bag, G.p.big].some(i => i && i.mald); }
};
class Mon {
  constructor(k, p) {
    this.k = k; this.v = MON[k](); this.pos = new V3(p.x, 0, p.z); this.yaw = RND() * TAU; this.t = RND() * 9; this.stun = 0; this.cd = 2; this.speed = 0; this.moving = false; this.path = null; this.pt = 0; this.st = 'ronda'; this.snd = RND() * 3; this.reset = 1; this.lt = 0; this.mem = 0; this.y0 = G.L.floor(p.x, p.z); this.T = EU; this.f = 0;
    GFX.scene.add(this.v.root); if (this.v.extra) GFX.scene.add(this.v.extra);
  }
  remove() { GFX.scene.remove(this.v.root); if (this.v.extra) GFX.scene.remove(this.v.extra); }
  dist(o = this.T.pos) { return Math.hypot(o.x - this.pos.x, o.z - this.pos.z); }
  see(T = this.T) { const p = T.pos; return G.L.los(this.pos.x, this.pos.z, p.x, p.z); }
  // está na tela do jogador?
  seen(m = 1.06, T = this.T) {
    const c = T.cam, d = this.dist(T.pos); if (d > 34) return false; const v = Mon.v; let ok = false; for (const y of [.35, .9]) { v.set(this.pos.x, this.y0 + this.v.h * y, this.pos.z).project(c); if (v.z < 1 && Math.abs(v.x) < m + .35 / d && Math.abs(v.y) < m + .2) ok = true; } if (!ok) return false;
    const p = T.pos, nx = (this.pos.z - p.z) / d * .4, nz = -(this.pos.x - p.x) / d * .4; return G.L.los(p.x, p.z, this.pos.x, this.pos.z) || G.L.los(p.x, p.z, this.pos.x + nx, this.pos.z + nz) || G.L.los(p.x, p.z, this.pos.x - nx, this.pos.z - nz);
  }
  aim(T = this.T) { const f = T.fwd, p = T.pos, d = this.dist(p) || 1; return Math.acos(clamp(((this.pos.x - p.x) * f.x + (this.pos.z - p.z) * f.z) / d / (Math.hypot(f.x, f.z) || 1), -1, 1)); }
  go(x, z, sp, dt) {
    const L = G.L, q = this.pos, nod = this.k === 'noiva' || this.k === 'anjo' || this.largou > 12 || !!(this.viu && this.viu.t); this.pt -= dt; if (this.pt <= 0 || !this.path) { this.pt = .35 + RND() * .25; this.path = L.clear(q.x, q.z, x, z, nod) ? Object.assign([[x, z]], { ok: true }) : L.path(q.x, q.z, x, z, nod); }
    const P = this.path; if (!P || !P.length) { this.moving = false; this.speed = 0; return this.dist({ x, z }); }
    let [a, b] = P[0], d = Math.hypot(a - q.x, b - q.z); if (d < .35 && P.length > 1) { P.shift();[a, b] = P[0]; d = Math.hypot(a - q.x, b - q.z); }
    if (L.dm.size && d > .1) { const X = L.gx(q.x), Z = L.gz(q.z), A = L.gx(q.x + (a - q.x) / d * 1.1), B = L.gz(q.z + (b - q.z) / d * 1.1); if ((A !== X || B !== Z) && L.in(X, Z)) { const e = L.door(X, Z, A > X ? 1 : A < X ? 3 : B > Z ? 2 : 0); if (e && e.o < .5) { if (nod) this.path = null; else if (!e.w && !e.lock) G.openDoor(e, 'monstro'); this.moving = false; this.speed = 0; return Math.hypot(x - q.x, z - q.z); } } }
    if (d > .02) { const s = Math.min(d, sp * dt); q.x += (a - q.x) / d * s; q.z += (b - q.z) / d * s; L.collide(q, Math.min(.6, this.v.r), 'm'); this.yaw += angD(this.yaw, Math.atan2(a - q.x, b - q.z)) * (1 - Math.exp(-9 * dt)); }
    this.moving = sp > 0; this.speed = sp; return Math.hypot(x - q.x, z - q.z);
  }
  face(dt, k = 8) { const p = this.T.pos; this.yaw += angD(this.yaw, Math.atan2(p.x - this.pos.x, p.z - this.pos.z)) * (1 - Math.exp(-k * dt)); }
  stop() { this.moving = false; this.speed = 0; }
  // quem ele enxerga agora: mesmo andar, até r metros, sem parede nem porta fechada no meio
  enxerga(r) { let b = null; for (const T of NET.gente()) { const d = this.dist(T.pos); if (!T.safe && d < r && G.L.andar(T.pos.x) === G.L.andar(this.pos.x) && this.see(T)) { r = d; b = T; } } return b; }
  // anjo e carrasco só perseguem quem veem. Perdeu de vista, vão até onde a pessoa estava por no máximo t segundos; sem achar ninguém, desistem.
  // Devolve o ponto para onde ir, ou null quando não há ninguém para perseguir
  rastro(dt, r, t) { const V = this.enxerga(this.viu ? r + 6 : r), q = this.viu; if (V) { this.T = V; this.pt = q && q.t ? 0 : this.pt; return this.viu = { x: V.pos.x, z: V.pos.z, t: 0 }; } if (!q) return null; q.t += dt; const P = this.path; if (q.t > t || this.dist(q) < 1.2 || P && P.ok === false && q.t > .5) { this.perde(); return null; } return q; }
  perde() { this.viu = null; this.path = null; this.goal = null; this.largou = 25; this.stop(); }
  roam(sp, dt, min = 9) { if (!this.goal || this.go(this.goal.x, this.goal.z, sp, dt) < 1.2 || (this.gt -= dt) < 0) { const V = RND() < .4 && G.t > 22 ? G.items.filter(i => i.st === 'mundo' && !i.v && !i.d.obj && (i.rar === 2 || i.d.big) && G.L.andar(i.pos.x) === G.L.andar(this.pos.x)) : [], o = V.length && RND.pick(V); this.goal = o ? G.L.rnd(0, o.pos.x, o.pos.z, 6) : G.L.rnd(min, this.pos.x, this.pos.z); this.gt = 25; this.path = null; } }
  flee(min = 24) { this.fl = 1; const p = G.L.rnd(min, this.T.pos.x, this.T.pos.z); this.pos.set(p.x, 0, p.z); this.path = null; this.goal = null; this.reset = 1; }
  hear(x, z, r) { if (this.sum || this.st === 'recua') return; if (this.k === 'lobisomem' && this.stun <= 0 && Math.hypot(x - this.pos.x, z - this.pos.z) < r && G.L.andar(x) === G.L.andar(this.pos.x)) { if (this.st !== 'caça' && this.lt <= 0) { SND.growl(this.pos); this.lt = 3; } this.goal = { x, z }; this.gt = 9; this.mem = 2.2; this.st = 'investiga'; this.path = null; } }
  hit(dir, k = 1, cor = '#8fe8ff') { NET.mon = this; this.stun = (this.k === 'cavaleiro' ? 2.6 : this.k === 'esqueleto' ? 6 : 4) * k; this.pos.x += dir.x * 1.6 * Math.min(1.3, k); this.pos.z += dir.z * 1.6 * Math.min(1.3, k); G.L.collide(this.pos, .5, 'm'); this.drop(); G.puff(this.pos.x, this.y0 + 1.3, this.pos.z, cor, 18); SND.thud(this.pos, .5); if (this.k === 'anjo') this.awake = 0, this.nap = 9; G.aud(8 * Math.min(1, k)); NET.mon = null; }
  drop() { if (this.loot) { const it = this.loot; this.loot = null; it.st = 'mundo'; GFX.scene.add(it.mesh); it.pos.set(this.pos.x, this.y0 + 1.2, this.pos.z); it.vel.set(RND() * 2 - 1, 2, RND() * 2 - 1); it.rest = false; it.nofrag = 1; it.mesh.scale.setScalar(1); G.aud(10); NET.soltou(it); } }
  // com mais gente em jogo, cada monstro escolhe quem combina com a regra dele
  pick() {
    const C = NET.gente(); if (C.length < 2) return C[0]; let b = C[0], s = 1e9; for (const T of C) { let q = this.dist(T.pos) - (T.mald ? 12 : 0) + (T.safe ? 500 : 0) - (T === this.T ? 2.5 : 0) + (G.L.andar(T.pos.x) !== G.L.andar(this.pos.x) ? 800 : 0); if (this.k === 'cavaleiro' && !T.shine) q += 14; else if (this.k === 'lobisomem') q -= T.nz * 9; else if (this.k === 'esqueleto' && !T.rico) q += 300; if (q < s) { s = q; b = T; } } return b;
  }
  // o que o jogador DESTE computador sente: medo e a regra do monstro na primeira vez
  sente() { if (G.dead) return; const d = this.dist(G.p.pos); if (d < 9 && !G.safe) G.fear = Math.max(G.fear, 1 - d / 9); if (d < 8 && !G.safe && !G.run.met[this.k] && this.seen(1.06, EU)) { G.run.met[this.k] = 1; ALBUM.mon(this.k); const q = NET.mon; NET.mon = null; G.say(`${LORE[this.k].n}: ${LORE[this.k].regra}`, 5.5); SND.sting(); NET.mon = q; } }
  encara() { if (this.dist(G.p.pos) < 22 && !G.safe && !G.dead && this.seen(.82, EU)) G.gaze = Math.max(G.gaze, (this.dist(G.p.pos) < 7 ? .62 : .42) * G.petr); }
  // no computador de um amigo: só copia o que o capitão mandou
  follow(dt) {
    this.t += dt; const a = this.alvo, q = this.pos; if (!a) { this.v.root.visible = false; return; } this.v.root.visible = true; const f = this.f = a.f; if (f & 2048) { this.v.root.visible = false; if (this.v.extra) this.v.extra.visible = false; this.sum = true; q.set(9999, 0, 9999); return; } if (this.sum) { this.sum = false; q.set(a.x, 0, a.z); this.fl = 1; this.reset = 1; if (this.v.extra) this.v.extra.visible = true; } this.moving = !!(f & 1); this.hunt = !!(f & 2); this.near = !!(f & 4); this.lit = !!(f & 8); this.sing = !!(f & 16); this.sniff = !!(f & 32); this.knock = !!(f & 64); this.stun = f & 128 ? 1 : 0; this.speed = a.s; this.rear = damp(this.rear || 0, f & 512 ? 1 : 0, 8, dt);
    const far = Math.hypot(a.x - q.x, a.z - q.z), hold = this.k === 'anjo' && far < 3 && this.seen(1.06, EU); if (far > 7) { q.x = a.x; q.z = a.z; this.fl = 1; this.yaw = a.y; this.reset = 1; } else if (!hold) { q.x = damp(q.x, a.x, 11, dt); q.z = damp(q.z, a.z, 11, dt); this.yaw += angD(this.yaw, a.y) * (1 - Math.exp(-11 * dt)); } if (hold) this.moving = false; if (f & 256 || hold) this.v.freeze = 1;
    this.sente(); if (f & 1024) this.encara(); this.pinta(dt);
  }
  bits() { return (this.moving ? 1 : 0) | (this.hunt ? 2 : 0) | (this.near ? 4 : 0) | (this.lit ? 8 : 0) | (this.sing ? 16 : 0) | (this.sniff ? 32 : 0) | (this.knock ? 64 : 0) | (this.stun > 0 ? 128 : 0) | (this.parado ? 256 : 0) | (this.st === 'empina' ? 512 : 0) | (this.viva ? 1024 : 0) | (this.sum ? 2048 : 0); }
  // os monstros vêm e vão: somem por um tempo quando ninguém está olhando e voltam em outro canto do mapa
  ciclo(dt) { if (this.vida === undefined) return false; this.vida -= dt;
    if (this.sum) { if (this.vida <= 0) this.volta(); else { this.v.root.visible = false; if (this.v.extra) this.v.extra.visible = false; return true; } return false; }
    if (this.vida > 0) return false; const P = NET.gente(), perto = P.some(T => this.dist(T.pos) < 15 && (!G.L.nf || G.L.andar(T.pos.x) === G.L.andar(this.pos.x))), visto = P.some(T => this.dist(T.pos) < 32 && this.seen(1.15, T));
    if (this.hunt || perto || visto || this.loot || this.stun > 0) { this.vida = 5; return false; } const fora = G.mons.filter(m => m.sum && !m.morto).length; if (fora >= Math.max(1, Math.floor(G.mons.length / 3))) { this.vida = 20; return false; } this.some(); return true; }
  some() { this.sum = true; this.vida = RND.range(8, 18); this.stop(); this.path = this.goal = null; this.hunt = this.near = this.lit = false; this.pos.set(9999, 0, 9999); this.v.root.visible = false; if (this.v.extra) this.v.extra.visible = false; }
  volta(T = RND.pick(NET.gente())) { const P = NET.gente(); let p = null; for (let k = 0; k < 10; k++) { const f = G.L.nf > 1 && RND() < .15 ? RND.int(0, G.L.nf - 1) : G.L.andar(T.pos.x); const q = f === G.L.andar(T.pos.x) ? G.L.rnd(14, T.pos.x, T.pos.z, 26 + k * 4, f) : G.L.rnd(18, T.pos.x, T.pos.z, 1e9, f); p = q; if (!P.some(t => Math.hypot(t.pos.x - q.x, t.pos.z - q.z) < 34 && G.L.los(q.x, q.z, t.pos.x, t.pos.z))) break; }
    this.sum = false; this.vida = RND.range(150, 240); this.pos.set(p.x, 0, p.z); this.y0 = G.L.floor(p.x, p.z); this.fl = 1; this.reset = 1; this.cd = 3; this.st = 'ronda'; this.v.root.visible = true; if (this.v.extra) this.v.extra.visible = true;
    NET.mon = this; SND.chega(this.pos); NET.mon = null; }
  update(dt) {
    if (this.ciclo(dt)) return;
    this.T = this.pick(); NET.mon = this; this.viva = this.parado = false; this.t += dt; this.cd -= dt; this.snd -= dt; this.lt -= dt; if (this.largou > 0) this.largou -= dt; const d = this.dist(); this.hunt = false; const outro = G.L.nf > 1 && G.L.andar(this.T.pos.x) !== G.L.andar(this.pos.x);
    if (this.stun > 0) { this.stun -= dt; this.stop(); this.lit = false; } else if (outro) { this.viu = null; this.near = this.lit = false; this.sing = true; if (this.k === 'anjo') this.stop(); else this.roam(2, dt); } else if (G.lure && !this.loot && d > 3 && ['vampiro', 'bruxa', 'esqueleto', 'lobisomem', 'gorgona', 'noiva', 'cavaleiro'].includes(this.k) && this.dist(G.lure) < 24) { this.near = this.lit = this.sing = false; if (this.go(G.lure.x, G.lure.z, 4.4, dt) < 1.3) this.stop(); } else if (G.t < 9 && d > 9) { this.near = false; this.roam(this.k === 'cavaleiro' ? 4.5 : this.k === 'anjo' ? 0 : 2, dt); } else this[this.k](dt, d, G.rage);
    this.sente(); NET.mon = null; this.pinta(dt);
  }
  pinta(dt) {
    const root = this.v.root; this.v.anim(dt, this); const fy = G.L.floor(this.pos.x, this.pos.z); this.y0 = this.fl ? fy : damp(this.y0, fy, 9, dt); this.fl = 0; root.position.set(this.pos.x, this.y0, this.pos.z); if (this.v.extra) this.v.extra.position.y = this.y0; root.rotation.y = this.yaw; if (this.stun > 0) root.rotation.z = Math.sin(this.t * 22) * .05; else root.rotation.z = 0;
  }
  attack(dmg) { const T = this.T, p = T.pos, d = this.dist() || 1, x = (p.x - this.pos.x) / d, z = (p.z - this.pos.z) / d; if (T.eu) return G.hurt(dmg, this.k, { x, z }); NET.tell('dn', T.id, dmg, this.k, R2(x), R2(z)); return true; }

  anjo(dt, d, rage) { // despistou, ele vira estátua de novo e só acorda se vir alguém
    this.nap = (this.nap || 0) - dt; if (!this.awake) { this.stop(); this.near = false; this.viu = null; const V = this.nap < 0 && this.enxerga(20); if (V) { this.T = V; this.awake = 1; this.tire = 45; } return; }
    const v = NET.gente().some(T => this.seen(1.06, T)), A = this.rastro(v ? 0 : dt, 26, 3); if (!A) { this.awake = 0; this.nap = 1.5; this.near = false; return; } d = this.dist();
    if (v && d < 16) ENC.ev('anjo', dt); if (v) { if (this.moving) SND.thud(this.pos, .3); this.stop(); this.v.freeze = 1; this.parado = true; return; }
    this.tire -= dt; if (this.tire < 0) { this.awake = 0; this.nap = 14; } this.near = d < 7 && !A.t; this.go(A.x, A.z, (4.6 + G.run.tier * .35) * rage, dt); this.hunt = true; if (this.moving && this.snd < 0) { SND.scrape(this.pos); this.snd = .26; }
    if (d < 1.15 && !A.t) { this.attack(45); this.flee(); this.near = false; this.awake = 0; this.nap = 10; }
  }
  // vampiro e bruxa: js/truques.js
  cavaleiro(dt, d, rage) {
    this.rear = damp(this.rear || 0, this.st === 'empina' ? 1 : 0, 8, dt); const T = this.T, vis = !T.safe && this.see() && (T.shine ? d < 34 : d < 4.2);
    if (this.st === 'ronda' || this.st === 'procura') { if (vis && this.cd < 0) { this.st = 'empina'; this.w = .95; this.stop(); SND.neigh(this.pos); SND.sting(); if (T.eu) G.shake(.25); return; } if (this.st === 'procura') { this.stop(); this.yaw += dt * 1.6; if ((this.w -= dt) < 0) this.st = 'ronda'; return; } this.roam(5.2, dt, 14); }
    else if (this.st === 'empina') { this.hunt = true; this.face(dt); if ((this.w -= dt) < 0) { this.st = 'carga'; this.last = { x: T.pos.x, z: T.pos.z }; this.path = null; } }
    else if (this.st === 'carga') { this.hunt = true; if (vis) this.last = { x: T.pos.x, z: T.pos.z }; if (this.go(this.last.x, this.last.z, 10.2 * rage, dt) < .8 && !vis) { this.st = 'procura'; this.w = 2.4; this.cd = 1; G.aud(10); } if (d < 1.7) { this.attack(50); this.st = 'ronda'; this.cd = 10; this.goal = G.L.rnd(18, this.pos.x, this.pos.z); this.gt = 12; this.path = null; } }
    if (this.moving && this.snd < 0) { SND.hoof(this.pos, .9 + RND() * .3); this.snd = this.speed > 8 ? .12 : .21; }
  }
  // quem está falando no microfone perto dele: até 12 m à vista, 8 m atrás de parede. Um estalo solto não conta, só fala
  ouve(dt) { let b = null, r = 99; const O = this.ouvidos || (this.ouvidos = new Map()); for (const T of NET.gente()) { const d = this.dist(T.pos), t = T.falando && !T.safe ? (O.get(T) || 0) + dt : 0; O.set(T, t); if (t > .4 && d < r && (d < 8 || d < 12 && this.see(T))) { r = d; b = T; } } return b; }
  lobisomem(dt, d, rage) {
    const V = this.ouve(dt); this.voz = (this.voz || 0) - dt; if (V && this.st !== 'recua') { if (this.voz <= 0 || this.st !== 'caça') { SND.growl(this.pos, .6); SND.sting(); G.pop('O Lobisomem ouviu uma voz!', '#ff6a5a'); } this.quem = V; this.voz = 1.6; this.st = 'caça'; this.mem = 1.7; } if (this.voz > 0 && this.st === 'caça' && NET.gente().includes(this.quem)) { this.T = this.quem; d = this.dist(); }
    this.sniff = false; this.mem -= dt; this.hw = (this.hw ?? 12 + RND() * 20) - dt; if (this.hw < 0) { this.hw = 40 + RND() * 25; SND.howl(this.pos); }
    const T = this.T, loud = !T.safe && ((d < 9 && T.nz > .3) || (d < 4.5 && T.nz > .08) || d < 1.7); if (loud && this.cd < 0) { if (this.st !== 'caça') { SND.growl(this.pos, .5); SND.sting(); } this.st = 'caça'; this.mem = 1.7; }
    if (this.st === 'caça') { if (this.mem < 0 || this.T.safe) { this.st = 'fareja'; this.w = 3; G.aud(10); return; } this.hunt = true; this.go(this.T.pos.x, this.T.pos.z, (this.voz > 0 ? 9.4 : 6.5 + G.run.tier * .2) * rage, dt); if (this.snd < 0) { SND.growl(this.pos, .22); this.snd = 1.1; } if (d < 1.35) { this.attack(38); this.cd = 9; this.st = 'recua'; this.w = 6; this.goal = G.L.rnd(15, this.pos.x, this.pos.z, 30); this.path = null; } }
    // mordeu, recua para o escuro e uiva: é a sua chance de ficar quieto
    else if (this.st === 'recua') { if (this.go(this.goal.x, this.goal.z, 6.2, dt) < 1.4 || (this.w -= dt) < 0) { SND.howl(this.pos); this.st = 'fareja'; this.w = 2.4; } }
    else if (this.st === 'investiga') { this.hunt = true; if (this.go(this.goal.x, this.goal.z, 5.8 * rage, dt) < 1.4 || (this.gt -= dt) < 0) { this.st = 'fareja'; this.w = 3.4; } }
    else if (this.st === 'fareja') { this.stop(); this.sniff = true; if (this.snd < 0) { SND.fareja(this.pos); this.snd = .4; } if ((this.w -= dt) < 0) { this.st = 'ronda'; this.goal = null; } }
    else { this.roam(2.5, dt); if (RND() < dt * .08) { this.st = 'fareja'; this.w = 2.4; } }
  }
  gorgona(dt, d, rage) {
    if (this.snd < 0) { SND.hiss(this.pos); this.snd = 1.7 + RND(); } this.viva = true; this.encara(); if (NET.gente().some(T => this.dist(T.pos) < 22 && !T.safe && this.seen(.82, T))) this.hunt = true;
    if (this.cd > 0 || this.T.safe) return this.roam(2, dt); if (d < 1.25) { this.attack(30); this.flee(20); this.cd = 9; return; } if (d < 40) { this.hunt = d < 12; this.go(this.T.pos.x, this.T.pos.z, (d > 16 ? 3 : 2.35 + G.run.tier * .15) * rage, dt); } else this.roam(2.4, dt);
  }
  esqueleto(dt, d) {
    if (this.snd < 0 && this.moving) { SND.bones(this.pos); this.snd = this.loot ? .5 : 1; }
    if (this.loot) { this.hunt = true; if (!this.goal || this.go(this.goal.x, this.goal.z, 6 , dt) < 1.4) { if (d > 15 || (this.w = (this.w || 0) + dt) > 14) { this.drop(); this.cd = 16; this.w = 0; } else this.goal = G.L.rnd(14, this.T.pos.x, this.T.pos.z); this.path = null; } return; }
    const rich = this.T.rico; if (this.cd > 0 || this.T.safe || !rich || d > 24) return this.roam(2.8, dt); this.go(this.T.pos.x, this.T.pos.z, d < 6 ? 4.7 : 3.6, dt); if (d < 1.25) { const it = this.T.eu ? G.steal() : NET.furta(this.T); if (it) { this.agarra(it); NET.tell('rb', it.id, this.i, NET.quem(this.T)); SND.laugh(this.pos, 340); this.goal = G.L.rnd(22, this.T.pos.x, this.T.pos.z); this.path = null; G.quip('roubo'); G.pop(`${it.d.n} roubada! Grite (Q)!`, '#ff6a5a'); } }
  }
  agarra(it) { this.loot = it; it.st = 'ladrao'; it.own = null; if (it.mesh.parent) it.mesh.parent.remove(it.mesh); it.mesh.position.set(0, 2.05, .1); it.mesh.rotation.set(0, 0, 0); this.v.root.add(it.mesh); }
  scare(p = G.p.pos) { if (this.k !== 'esqueleto' || this.dist(p) > 14 || this.stun > 0) return; NET.mon = this; this.stun = 6; this.cd = 12; SND.bones(this.pos); SND.crash(this.pos); this.drop(); G.quip('susto'); G.aud(14); ENC.ev('grito'); NET.mon = null; }
  noiva(dt, d) { // não abre porta fechada: fica batendo. De longe é uma moça bonita; só mostra a cara de verdade quando chega perto para matar
    this.knock = false; this.near = false; if (this.snd < 0 && d < 24) { SND.sob(this.pos); this.snd = 3.2 + RND() * 2; } if (this.cd > 0 || this.T.safe || d > 30) return this.roam(2.1, dt); this.hunt = true; const r = this.go(this.T.pos.x, this.T.pos.z, (3.35 + G.run.tier * .12) * G.rage, dt), perto = this.near = d < 5.2, stuck = this.path && this.path.ok === false && this.path.length < 2 && d > 1.6;
    if (stuck) { this.hunt = d < 9; this.stop(); this.knock = true; this.face(dt); this.kn = (this.kn || 0) - dt; if (this.kn < 0) { this.kn = 3.4; SND.knock(this.pos); if (d < 9 && RND() < .5) G.say(RND.pick(['"Com licença? Tem alguém aí?"', '"Eu volto outra hora... mentira."', '"O senhor é casado?"', '"Posso entrar? Eu trouxe bolo."']), 3, 'Noiva'); } this.tired = (this.tired || 0) + dt; if (this.tired > 14) { this.tired = 0; this.cd = 14; this.goal = null; } }
    if (d < 1.2 && r < 1.6) { this.attack(34); this.flee(); this.cd = 14; }
  }
}
Mon.v = new V3();
