'use strict';
/* ===== Se esconder no armário =====
   X entra, X (ou E) sai. Lá dentro você espia pela fresta das portas e nenhum monstro acha você: quem vinha atrás
   chega na porta, procura e vai embora. Cabe uma pessoa em cada armário. No grupo, o que viaja é só o número do
   armário em que cada um está ('ar'), então quem cai da sala libera o lugar sozinho. */
const ARM = {
  o: null, i: -1, f: 0, t: 0, alvo: null, tx: '', ua: '', S: {}, // f: 0 fora, 1 dentro, 2 saindo
  FRESTA: .37, LADO: .8, CIMA: .5, BAIXO: -.6, R: .25, H: 1.56, LUZ: .1,

  /* ---------- quem está em qual armário ---------- */
  tem(T) { return T.eu ? this.f === 1 : T.arm >= 0; },
  movel(T) { return T.eu ? this.o : G.L && G.L.inter[T.arm]; },
  dono(o) { const i = G.L.inter.indexOf(o); for (const a of NET.A.values()) if (a.arm === i && !a.morto && !a.sumiu) return a; return null; },
  preso() { return FEITICO.mord || FEITICO.voo || FEITICO.cara || FEITICO.teia; },
  // o armário que está perto e à sua frente, aberto ou fechado
  perto() {
    const p = G.p, L = G.L, fl = Math.hypot(G.fwd.x, G.fwd.z) || 1; let b = null, s = 1.05; for (const o of L.hides) { if (o.kind !== 'armario' || Math.abs(o.y - p.Y) > .9) continue; const dx = o.X - p.pos.x, dz = o.Z - p.pos.z, d = Math.hypot(dx, dz); if (d > 2.4 || -dx * Math.sin(o.ry) - dz * Math.cos(o.ry) < .35 || !L.los(p.pos.x, p.pos.z, o.x, o.z)) continue; const a = Math.acos(clamp((dx * G.fwd.x + dz * G.fwd.z) / (d || 1) / fl, -1, 1)); if (a < s) { s = a; b = o; } } return b;
  },

  /* ---------- portas: abrem para passar e voltam para o lugar ---------- */
  bate(o, ate, seg = .3) { o.forca = 1; o.vel = 1.9; o.pulso = { t: seg, ate }; const at = { x: o.X, z: o.Z }; SND.creak(at); SND.noise(.16, 900, 2, .16, { at }); },
  portas(dt) { if (G.L) for (const o of G.L.hides) if (o.pulso && (o.pulso.t -= dt) < 0) { const a = o.pulso.ate; o.pulso = null; if (a == null) { delete o.forca; delete o.vel; } else { o.forca = a; o.vel = 1.4; SND.thud({ x: o.X, z: o.Z }, .22); } } },

  /* ---------- entrar e sair ---------- */
  entra(o) {
    const p = G.p, L = G.L, a = this.dono(o); if (G.frog > 0) return SND.croak(); if (a) { SND.no(); return G.pop(`${a.n} já está aí dentro`, '#c9b98a'); } if (this.preso()) return SND.no();
    if (p.big) this.deixa(p.big, o); if (BARCA.cart && BARCA.cart.held) BARCA.cart.held = false; if (MAPA.on) MAPA.toggle(); G.grab = null; UI.ring(0); FEITICO.hip = null; SUSTO.fim(); ZOMB.wait = null; if (ZOMB.st) ZOMB.end();
    const c = GFX.cam; this.o = o; this.L = L; this.i = L.inter.indexOf(o); this.f = 1; this.t = 0; this.de = { x: c.position.x, y: c.position.y, z: c.position.z, yaw: p.yaw, pitch: p.pitch }; this.yaw = p.yaw + angD(p.yaw, o.ry + Math.PI); this.lan = G.lan; if (G.lan) { G.lan = false; SND.click(0); } G.view(); UI.slots();
    p.pos.set(o.x, 0, o.z); p.Y = L.floor(o.x, o.z); p.y = p.vy = 0; p.vel.set(0, 0, 0); p.cr = false; G.oculto = G.safe = true; this.bate(o, this.FRESTA, .34); document.body.classList.add('no-armario'); if (!G.run.dicaAr) { G.run.dicaAr = 1; G.pop('Nenhum monstro acha você aqui dentro', '#7fe08a'); }
  },
  sai(t) { if (this.f !== 1) return; this.f = 2; this.t = 0; G.oculto = false; this.bate(this.o, null, .5); if (t) G.pop(t, '#c9b98a'); if (this.lan) { G.lan = true; SND.click(3); } G.view(); UI.slots(); document.body.classList.remove('no-armario'); },
  // relíquia de duas mãos não cabe: fica no chão, do lado do armário, sem quebrar
  deixa(it, o) { const L = G.L, s = Math.sin(o.ry), c = Math.cos(o.ry); let P = { x: o.x + s * .5, z: o.z + c * .5 }; for (const k of [1.15, -1.15]) { const x = o.x + c * k, z = o.z - s * k; if (L.at(x, z) === FLOOR && L.los(o.x, o.z, x, z) && Math.abs(L.floor(x, z) - o.y) < .3) { P = { x, z }; break; } } it.nofrag = 1; G.pousa(it, P.x, L.floor(P.x, P.z) + .15, P.z, 0, 0, 0, o.ry); it.halo.visible = true; NET.soltou(it); G.pop(`${it.d.n} ficou do lado de fora`, '#c9b98a'); },
  // desfaz tudo na hora: morreu, foi puxado para a barca, a noite acabou
  limpa() { if (!this.f) return; const o = this.o; this.luz(); if (o) { delete o.forca; delete o.vel; o.pulso = null; } if (this.f === 1 && this.lan && G.p && !G.dead) G.lan = true; this.f = 0; this.o = null; this.i = -1; G.oculto = false; document.body.classList.remove('no-armario'); if (G.vm && !G.dead) { if (this.lan) G.view(); G.vm.visible = !ZOMB.st; } },
  luz() { GFX.near.position.set(-.3, -.1, -.35); }, // o lugar dela em gfx.js
  vale() { return G.state === 'noite' && !G.dead && !G.port && G.L === this.L && G.p && Math.hypot(G.p.pos.x - this.o.x, G.p.pos.z - this.o.z) < 1.1; },

  /* ---------- a cada passo ---------- */
  antes(dt) {
    if (!this.f) return; if (!this.vale()) return this.limpa(); const p = G.p, S = this.S = {}; for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ShiftLeft', 'KeyE']) { S[k] = KEY[k]; KEY[k] = false; } p.vel.set(0, 0, 0); this.olhar();
  },
  olhar() { const p = G.p; if (this.f !== 1 || this.t < .6) return; p.yaw = clamp(p.yaw, this.yaw - this.LADO, this.yaw + this.LADO); p.pitch = clamp(p.pitch, this.BAIXO, this.CIMA); },
  // o olho fica atrás da fresta e gira em volta dela, então dá para espiar para os dois lados
  olho(yaw, pitch) { const o = this.o, d = .87, R = this.R; return { x: o.X0 + Math.sin(o.ry) * d + Math.sin(yaw) * R * Math.cos(pitch), y: o.y + this.H - Math.sin(pitch) * R * .6 + Math.sin(TIME.value * 1.5) * .007, z: o.Z0 + Math.cos(o.ry) * d + Math.cos(yaw) * R * Math.cos(pitch) }; },
  depois(dt) {
    if (this.f) { for (const k in this.S) KEY[k] = this.S[k]; this.S = {}; } this.portas(dt); if (!this.f) return; if (!this.vale()) return this.limpa();
    const p = G.p, o = this.o, c = GFX.cam; this.t += dt; const t = this.t; if (this.f === 1) { p.pos.x = o.x; p.pos.z = o.z; const a = this.dono(o); if (a && a.i < NET.i) return this.sai(`${a.n} entrou primeiro. Não cabem dois.`); }
    if (G.vm) G.vm.visible = this.f === 2 && t > .2 && !ZOMB.st; let k, E;
    if (this.f === 1) { k = smooth(.08, .6, t); if (t < .6) { p.yaw = lerp(this.de.yaw, this.yaw, k); p.pitch = lerp(this.de.pitch, 0, k); } E = this.olho(p.yaw, p.pitch); if (k < 1) E = { x: lerp(this.de.x, E.x, k), y: lerp(this.de.y, E.y, k), z: lerp(this.de.z, E.z, k) }; }
    else { k = 1 - smooth(0, .32, t); const D = c.position; E = this.olho(p.yaw, p.pitch); E = { x: lerp(D.x, E.x, k), y: lerp(D.y, E.y, k), z: lerp(D.z, E.z, k) }; if (t > .34) { this.f = 0; this.o = null; this.i = -1; } }
    c.position.set(E.x, E.y, E.z); c.rotation.set(p.pitch, p.yaw, this.f === 1 && !CALM ? Math.sin(TIME.value * .9) * .004 : 0); c.fov = lerp(72, 62, k); c.updateProjectionMatrix(); c.updateMatrixWorld(true); c.getWorldDirection(G.fwd); if (this.f === 1) { GFX.near.position.set(0, -.02, .1); GFX.near.intensity = Math.max(GFX.near.intensity * (1 - k), this.LUZ * k); } else this.luz(); // um fio de luz só para a madeira aparecer
  },
  tecla(c) { // devolve true quando a tecla já foi usada aqui
    if (this.f === 1) { if (c === 'KeyX' || c === 'KeyE') { if (this.t > .35) this.sai(); return true; } if (c === 'KeyF') { SND.click(0); G.pop('A luz entregaria você. Ela volta quando você sair', '#c9b98a'); return true; } return !['KeyQ', 'KeyH', 'Enter', 'Tab', 'KeyM', 'KeyP'].includes(c); }
    if (this.f === 2) return ['KeyX', 'KeyE', 'KeyF', 'Space'].includes(c); if (c === 'KeyX' && this.alvo) { this.entra(this.alvo); return true; } return false;
  },
  // o aviso embaixo da mira: vem junto do que já estava escrito, sem apagar
  texto() {
    const livre = !this.f && G.state === 'noite' && !G.dead && !G.port && G.L && !(G.frog > 0) && !this.preso() && !(BARCA.cart && BARCA.cart.held && G.tg && G.tg.o && G.tg.o.c); this.alvo = livre ? this.perto() : null; const A = $('#alvo'), a = this.alvo && this.dono(this.alvo), s = this.f === 1 ? (this.t > .5 ? '<span class="arm"><kbd>X</kbd> Sair do armário</span>' : '') : this.alvo ? `<span class="arm">${a ? `${esc(a.n)} está aí dentro` : '<kbd>X</kbd> Se esconder no armário'}</span>` : '', b = UI._alvo || '';
    if (this.tx === s && this.ua === b && (!s || A.lastElementChild && A.lastElementChild.className === 'arm')) return; this.tx = s; this.ua = b; A.innerHTML = b + s; $('#mira').className = b || s ? 'on' : '';
  },

  /* ---------- o amigo: entra no armário, some e volta ---------- */
  amigo(a, dt) {
    const L = G.L, r = a.v.root, i = a.arm ?? -1; if (i !== (a.armV ?? -1)) { a.armV = i; if (i >= 0) { a.armO = L.inter[i]; a.armT = 0; if (a.armO) this.bate(a.armO, 0, .34); } else if (a.armO) { a.armT = -.36; this.bate(a.armO, null, .5); } }
    const o = a.armO; if (!o) return; if (!L.inter.includes(o)) { a.armO = null; return; } a.armT += dt; const k = i >= 0 ? smooth(.1, .42, a.armT) : 1 - smooth(-.3, 0, a.armT); if (i < 0 && a.armT >= 0) { a.armO = null; return; } if (a.morto) return; if (k >= 1 && i >= 0) { r.visible = false; return; }
    const x = o.X0 + Math.sin(o.ry) * .42, z = o.Z0 + Math.cos(o.ry) * .42; r.position.x = lerp(a.pos.x, x, k); r.position.z = lerp(a.pos.z, z, k);
  },

  /* ---------- os monstros perdem quem se escondeu ---------- */
  VEL: { anjo: 4.4, carrasco: 1.85, cavaleiro: 6, lobisomem: 5.4, vampiro: 4, bruxa: 2.8, gorgona: 2.6, noiva: 3.2, esqueleto: 4, tecela: 3.6, sopravela: 3.9, sosia: 4.4 },
  VOZ: { carrasco: [.95, m => { SND.arrasta(m.pos); SND.thud(m.pos, .34); }], cavaleiro: [.21, m => SND.hoof(m.pos, .9 + RND() * .3)], lobisomem: [1.1, m => SND.growl(m.pos, .3)], vampiro: [2.4, m => SND.laugh(m.pos, 190)], bruxa: [.42, m => SND.sing(m.pos, m.nt = (m.nt || 0) + 1)], gorgona: [1.7, m => SND.hiss(m.pos)], noiva: [2.6, m => SND.sob(m.pos)], esqueleto: [.6, m => SND.bones(m.pos)], tecela: [.6, m => SND.pinca(m.pos, .6)], sopravela: [1.6, m => SND.laugh(m.pos, 700)], sosia: [.7, m => SND.pinca(m.pos, .8)] },
  // devolve true quando o monstro está ocupado procurando na porta do armário
  guarda(m, dt) {
    let g = m.guar; if (!g) { const C = m.cT; if (!C || G.t - m.cA > 1.6 || !this.tem(C) || !NET.gente().includes(C) || m.dist(C.pos) > 32) return false; const o = this.movel(C); if (!o) return false; g = m.guar = { T: C, o, x: o.x, z: o.z, f: 0, t: 0 }; m.path = null; }
    const fora = () => { m.guar = m.cT = null; return false; }; if (!this.tem(g.T) || this.movel(g.T) !== g.o || G.L.andar(m.pos.x) !== G.L.andar(g.x)) return fora(); if (m.T !== g.T && !m.T.safe && m.dist(m.T.pos) < 14 && m.see(m.T)) return fora();
    if (m.preso || m.ras || m.mira || m.esp > 0 || m.loot || m.foge > 0 || (m.k === 'sosia' ? m.ato === 2 : m.ato)) return false; // termina o golpe que já tinha começado
    if (m.k === 'anjo') return this.estatua(m, g, dt); const [cada, som] = this.VOZ[m.k] || [9, () => { }]; g.t += dt; m.near = m.lit = false;
    if (g.f === 0) { m.hunt = true; const d = m.go(g.x, g.z, (this.VEL[m.k] || 3) * G.rage, dt), P = m.path; if (m.snd < 0) { m.snd = cada; som(m); } if (d < 1.2 || g.t > 7 || g.t > 1.2 && !m.moving || P && P.ok === false && P.length < 2 && d < 3.4) { g.f = 1; g.t = 0; m.stop(); } return true; }
    if (g.f === 1) { // na porta: encara o armário, olha para os lados e desiste
      m.stop(); const a = Math.atan2(g.o.X - m.pos.x, g.o.Z - m.pos.z) + (g.t > 1.1 ? Math.sin((g.t - 1.1) * 2.6) * 1.15 : 0); m.yaw += angD(m.yaw, a) * (1 - Math.exp(-6 * dt)); m.sniff = m.k === 'lobisomem'; m.knock = m.k === 'noiva' && g.t < 2.2;
      if (!g.s) { g.s = 1; if (m.k === 'noiva') { SND.knock(m.pos); if (RND() < .6) G.say(RND.pick(['"Com licença? Tem alguém aí?"', '"Posso entrar? Eu trouxe bolo."']), 3, 'Noiva'); } else SND.respira(m.pos, .5); } if (m.sniff && m.snd < 0) { m.snd = .4; SND.fareja(m.pos); } if (g.t < 3.4) return true;
    }
    m.guar = m.cT = m.viu = null; m.sniff = m.knock = false; m.mem = m.voz = 0; if (m.k === 'cavaleiro' || m.k === 'lobisomem') m.st = 'ronda'; m.cd = Math.max(m.cd, 5); m.largou = Math.max(m.largou || 0, 12); m.goal = G.L.rnd(22, g.x, g.z, 60); m.gt = 30; m.path = null; return false;
  },
  // o Anjo continua com a regra dele: olhou, parou. Mas ele não monta guarda: a luz falha e ele some da porta
  estatua(m, g, dt) {
    const C = NET.gente(); if (C.some(T => !this.tem(T) && m.seen(1.06, T))) { m.guar = m.cT = null; return false; } const V = C.filter(T => this.tem(T) && m.seen(.5, T)); g.t += dt; m.near = false; const perto = m.dist(g) < 1.3; if (perto) g.p = (g.p || 0) + dt;
    if (g.fim === undefined && (g.t > 8 || g.p > 2.8)) { g.fim = V.length ? .22 : 0; for (const T of V) m.manda(T, 'pisca'); } if (g.fim !== undefined && (g.fim -= dt) <= 0) { m.guar = m.cT = m.viu = null; m.awake = 0; m.nap = 14; m.some(); m.vida = RND.range(16, 26); return true; }
    if (V.length || g.fim !== undefined || perto) { if (m.moving) SND.thud(m.pos, .3); m.stop(); m.v.freeze = 1; m.parado = true; return true; } m.hunt = true; m.go(g.x, g.z, this.VEL.anjo * G.rage, dt); if (m.moving && m.snd < 0) { SND.scrape(m.pos); m.snd = .26; } return true;
  },

  /* ---------- armários em todo lugar: completa o mapa até nenhum canto ficar longe de um ---------- */
  LONGE: 5, MAX: 18,
  completa(L) {
    const r0 = L.r, r = L.r = RNG((L.seed ^ 0x5a17) >>> 0), novos = new Set(), fora = ['cofre', 'labirinto', 'milharal', 'cais'];
    for (let f = 0; f < L.nf; f++) {
      let C = []; const cabe = s => { const i = L.i(s.x, s.z), id = s.x + ',' + s.z; return L.bandX(s.x) === f && !L.nav[i] && !L.fy[i] && L.rdir[i] < 0 && L.kind[i] !== 3 && !L.used.has(id) && !L.used.has(id + 'w' + s.k); };
      for (const R of [...L.rooms.slice(1), ...L.inner]) if (!(fora.includes(R.tag) || !f && R.tag === 'escadaria')) C.push(...L.wallSpots(R).filter(cabe));
      // corredor de dentro de casa: só onde não vai ter tocha, retrato nem teia
      if (L.indoor || f) for (let z = 1; z < L.H - 4; z++) for (let x = 1; x < L.W - 1; x++) { const i = L.i(x, z); if (L.t[i] !== FLOOR || L.rid[i] >= 0 || L.kind[i] || (x * 7 + z * 13) % 5 === 0 || (x * 5 + z * 11) % 9 === 0 || [0, 1, 2, 3].some(k => L.door(x, z, k))) continue; for (let k = 0; k < 4; k++) if (L.c(x + DIRS[k][0], z + DIRS[k][1]) === SOLID) { const s = { x, z, k, X: L.wx(x) + DIRS[k][0] * C2_, Z: L.wz(z) + DIRS[k][1] * C2_, ry: RY[k] }; if (cabe(s)) C.push(s); } }
      for (let n = 0; n < this.MAX && C.length; n++) {
        const A = L.hides.filter(o => o.kind === 'armario' && L.andar(o.X0) === f).map(o => [L.gx(o.x), L.gz(o.z)]), d = A.length ? L.floodS(A) : null, D = s => { const v = d ? d[L.i(s.x, s.z)] : 50; return v < 0 ? 0 : v; }; let b = null, bd = this.LONGE; for (const s of C) if (D(s) > bd) { bd = D(s); b = s; } if (!b) break;
        C = C.filter(s => s !== b); if (!L.block(b.x, b.z)) { n--; continue; } const id = b.x + ',' + b.z; L.used.add(id); L.used.add(id + 'w' + b.k); C = C.filter(s => s.x !== b.x || s.z !== b.z); L.hideAt('armario', b); novos.add(L.i(b.x, b.z));
      }
    }
    const livre = o => !novos.has(L.i(L.gx(o.x), L.gz(o.z))); L.osp = L.osp.filter(livre); L.spots = L.spots.filter(livre); L.r = r0;
  }
};

/* ---------- ligações com o resto do jogo ---------- */
{ const s0 = Level.prototype.segredos; Level.prototype.segredos = function () { s0.call(this); ARM.completa(this); }; }
{ const s0 = G.step; G.step = function (dt) { ARM.antes(dt); s0.call(this, dt); ARM.depois(dt); }; }
{ const k0 = G.key; G.key = function (e) { if (this.state === 'noite' && !this.dead && !this.port && !this.congela && !CARTA.on && !REV.on && !VID.on && !DEM.on && ARM.tecla(e.code)) return; return k0.call(this, e); }; }
{ const t0 = G.target; G.target = function () { return ARM.f ? null : t0.call(this); }; }
for (const k of ['ataca', 'arremessa']) { const f = G[k]; G[k] = function (...a) { if (!ARM.f) return f.apply(this, a); }; }
{ const t0 = UI.tick; UI.tick = function (dt) { t0.call(this, dt); ARM.texto(); }; }
{ const c0 = G.clear; G.clear = function () { ARM.limpa(); return c0.call(this); }; const d0 = G.die; G.die = function (k) { ARM.limpa(); return d0.call(this, k); }; const f0 = HUB.result; HUB.result = function (...a) { ARM.limpa(); return f0.apply(this, a); }; }
// lá dentro nada encosta em você
{ const h0 = G.hurt; G.hurt = function (...a) { return ARM.f === 1 ? false : h0.apply(this, a); }; }
{ const p0 = FEITICO.pega; FEITICO.pega = function (k, i, n) { if (k === 'pisca') { SND.click(0); return SUSTO.apaga(.6); } if (ARM.f !== 1 || k === 'solta' || k === 'descara') return p0.call(this, k, i, n); if (k === 'mord' || k === 'cara') this.larga(i, true); }; }
{ const s0 = POCAO.step; POCAO.step = function (dt) { const a = G.aboard; if (ARM.f === 1) G.aboard = true; s0.call(this, dt); G.aboard = a; }; }
{ const c0 = SUSTO.calma; SUSTO.calma = function (r) { return !ARM.f && c0.call(this, r); }; const s0 = ZOMB.scare; ZOMB.scare = function (w) { return ARM.f ? false : s0.call(this, w); }; }
// monstros: quem estava caçando e perdeu você vai até a porta, procura e vai embora
{ const u0 = Mon.prototype.update; Mon.prototype.update = function (dt) { u0.call(this, dt); if (this.sum || this.stun > 0) this.guar = null; else if (!this.guar && this.T && !ARM.tem(this.T) && (this.hunt || this.k === 'anjo' && this.awake && this.viu || this.k === 'esqueleto' && this.cd <= 0 && this.T.rico && !this.T.safe && this.dist() < 9)) { this.cT = this.T; this.cA = G.t; } }; }
for (const k of Object.keys(LORE)) if (typeof Mon.prototype[k] === 'function') { const f = Mon.prototype[k]; Mon.prototype[k] = function (dt, ...a) { return ARM.guarda(this, dt) ? undefined : f.call(this, dt, ...a); }; }
// grupo
{ const p0 = NET.pres; NET.pres = function (o) { if (o && 'q' in o && o.q) o.ar = ARM.f === 1 && !G.dead ? [ARM.i, NET.fase] : null; return p0.call(this, o); }; }
{ const r0 = Amigo.prototype.recebe; Amigo.prototype.recebe = function (d) { r0.call(this, d); const A = d.ar, o = nums(A) && A[1] === NET.fase && G.L && G.L.inter[A[0]]; this.arm = o && o.kind === 'armario' && !this.morto ? A[0] : -1; }; }
{ const s0 = Amigo.prototype.step; Amigo.prototype.step = function (dt) { s0.call(this, dt); if (this.a && G.L) ARM.amigo(this, dt); }; const e0 = Amigo.prototype.entra; Amigo.prototype.entra = function () { this.arm = this.armV = -1; this.armO = null; return e0.call(this); }; }
{ const s0 = Amigo.prototype.sai; Amigo.prototype.sai = function () { const o = this.armO; if (o && G.L && G.L.inter.includes(o) && ARM.o !== o) { delete o.forca; delete o.vel; o.pulso = null; } this.arm = this.armV = -1; this.armO = null; return s0.call(this); }; }
{ const t0 = NET.tela; NET.tela = function (dt) { t0.call(this, dt); if (!FANT.on) for (const a of this.A.values()) if (a.arm >= 0 && a.tag) a.tag.hidden = true; }; }
