'use strict';
/* ===== Ritmo dos monstros, truques novos da bruxa e do vampiro =====
   Quem manda nos monstros é o capitão (ou quem joga sozinho). O que acontece com o corpo de alguém (feitiço, mordida,
   hipnose) roda no computador dessa pessoa: FEITICO. O recado viaja em 'fz' (capitão para amigo) e 'ms' (amigo para capitão). */

/* ---------- ritmo: mais monstros, mais cedo, e ninguém fica muito tempo sem ver um ---------- */
Object.assign(CHAVE, { anjo: 1, lobisomem: 1, esqueleto: 1, bruxa: 2, gorgona: 2, cavaleiro: 3, noiva: 3, vampiro: 4 });
NIVEL.raiva = n => Math.min(1.2, .84 + (n - 1) * .04);
NIVEL.qtd = n => Math.min(11, [4, 5, 5, 6, 7, 7, 8, 8, 9, 9][n - 1] || 10);
const RITMO = {
  s: new Map(), x: new Map(),
  // segundos que alguém pode ficar sem ver monstro antes de um vir procurar
  limite() { return Math.max(15, 32 - 2.2 * ((G.run.nivel || 1) - 1)); },
  comeca() { // já nascem por perto, em vez de do outro lado do mapa
    this.s.clear(); this.x.clear(); if (NET.cli) return; const L = G.L, b = L.boat; G.mons.forEach((m, i) => { if (i < 2) { const p = L.rnd(17, b.x, b.z, 34, 0); m.pos.set(p.x, 0, p.z); m.fl = m.reset = 1; m.vida = RND.range(150, 220); } else { if (!m.sum) m.some(); m.vida = 12 + (i - 2) * Math.max(6, 16 - G.run.nivel) + RND.range(0, 6); } });
  },
  step(dt) {
    if (NET.cli || !G.L || G.port || G.state !== 'noite' && G.state !== 'mini' || G.t < 8) return; const L = G.L;
    for (const T of NET.gente()) { const id = T.eu ? 'eu' : T.id, f = L.andar(T.pos.x); if (T.safe) { this.s.set(id, 6); continue; } const cola = G.mons.some(m => !m.sum && L.andar(m.pos.x) === f && m.dist(T.pos) < 15 && (m.hunt || m.see(T))); let s = cola ? 0 : (this.s.get(id) || 0) + dt, x = clamp((this.x.get(id) || 0) + (cola ? dt : -dt * 1.5), 0, 99); if (x > 30 + G.run.nivel * 2 && this.respiro(T, f)) { x = 0; s = this.limite() * .4; } this.x.set(id, x); if (s > this.limite()) { this.chama(T, f); s *= .45; } this.s.set(id, s); }
  },
  // muito tempo com monstro colado cansa em vez de assustar: quem não está caçando vai embora, e o silêncio volta a dar medo
  respiro(T, f) { const L = G.L, P = G.mons.filter(m => !m.sum && L.andar(m.pos.x) === f && m.dist(T.pos) < 18); if (P.some(m => m.hunt && m.dist(T.pos) < 9)) return false; for (const m of P) { if (m.loot || m.stun > 0) continue; if (!NET.gente().some(q => m.dist(q.pos) < 32 && m.seen(1.15, q))) { m.some(); m.vida = RND.range(22, 40); continue; } m.goal = L.rnd(26, T.pos.x, T.pos.z); m.gt = 30; m.path = null; m.cd = Math.max(m.cd, 9); if (m.k === 'anjo') { m.awake = 0; m.nap = 22; m.near = false; } } return true; },
  // manda o melhor candidato para perto da pessoa: um do mesmo andar vai andando; se não houver, um que estava fora chega de surpresa
  chama(T, f) {
    const L = G.L, livre = m => !m.loot && !m.hunt && m.stun <= 0 && !(m.largou > 0), C = G.mons.filter(m => !m.sum && livre(m) && L.andar(m.pos.x) === f).sort((a, b) => a.dist(T.pos) - b.dist(T.pos)), m = C.find(m => m.k !== 'anjo' && m.dist(T.pos) < 48);
    if (m) { m.goal = L.rnd(0, T.pos.x, T.pos.z, 6); m.gt = 22; m.path = null; m.isca = 8; return; }
    const V = NET.gente(), o = G.mons.filter(m => m.sum).sort((a, b) => a.vida - b.vida)[0] || RND.pick(G.mons.filter(m => livre(m) && !V.some(q => m.dist(q.pos) < 20))); if (o) o.volta(T);
  }
};
{ const s0 = G.startNight; G.startNight = function (...a) { const r = s0.apply(this, a); RITMO.comeca(); return r; }; }
{ const w0 = G.world; G.world = function (dt) { RITMO.step(dt); return w0.call(this, dt); }; }

// com mais monstros, cada golpe das primeiras noites tira um pouco menos
{ const h0 = G.hurt; G.hurt = function (n, k, d) { return h0.call(this, Math.round(n * [.84, .92][this.run.tier] || n), k, d); }; }

/* ---------- avisos entre computadores ---------- */
Object.assign(Mon.prototype, {
  manda(T, k, n = 0) { if (!T.eu) return NET.tell('fz', T.id, k, this.i, n); const q = NET.mon; NET.mon = null; FEITICO.pega(k, this.i, n); NET.mon = q; },
  sozinho(f) { const q = NET.mon; NET.mon = null; try { return f(); } finally { NET.mon = q; } }
});
{ const b0 = Mon.prototype.bits; Mon.prototype.bits = function () { return b0.call(this) | (this.ras ? 4096 : 0) | (this.morde ? 8192 : 0) | (this.mira ? 16384 : 0); }; }
{ const f0 = Mon.prototype.follow; Mon.prototype.follow = function (dt) { const f = this.alvo ? this.alvo.f : 0; this.ras = !!(f & 4096); this.morde = !!(f & 8192); this.mira = !!(f & 16384); return f0.call(this, dt); }; }
AVISOS.fz = (id, k, i, n) => { if (id === NET.me && !G.dead && typeof k === 'string') FEITICO.pega(k, i | 0, +n || 0); };
AVISOS.bp = (...v) => { if (nums(v) && v.length > 4) POCAO.joga(...v); };
PEDIDOS.ms = (a, i, ok) => { const m = G.mons[i]; if (m && m.preso && m.preso.T === a) m.solta(!!ok); };

/* ---------- morcegos: um bando que passa voando por cima de você ---------- */
const MORCEGO = {
  A: [], tx: null,
  pinta() { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.scale(4, 4); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(32, 12); x.lineTo(35, 7); x.lineTo(37, 13); x.quadraticCurveTo(48, 2, 63, 8); x.quadraticCurveTo(56, 12, 55, 19); x.quadraticCurveTo(49, 14, 45, 21); x.quadraticCurveTo(40, 17, 37, 23); x.lineTo(32, 28); x.lineTo(27, 23); x.quadraticCurveTo(24, 17, 19, 21); x.quadraticCurveTo(15, 14, 9, 19); x.quadraticCurveTo(8, 12, 1, 8); x.quadraticCurveTo(16, 2, 27, 13); x.lineTo(29, 7); x.closePath(); x.fill(); this.tx = new THREE.CanvasTexture(c); },
  solta(x, y, z, tx, tz, n = 16) { if (!this.tx) this.pinta(); const d = Math.hypot(tx - x, tz - z) || 1; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tx, color: '#0b070f', transparent: true, depthWrite: false })); s.position.set(x + RND.range(-.5, .5), y + RND.range(-.5, .8), z + RND.range(-.5, .5)); GFX.scene.add(s); const v = RND.range(5, 8.5); this.A.push({ s, vx: (tx - x) / d * v + RND.range(-1.6, 1.6), vy: RND.range(-.1, 1.1), vz: (tz - z) / d * v + RND.range(-1.6, 1.6), l: RND.range(1.3, 2.3), f: RND() * 9, k: RND.range(.3, .55) }); } },
  step(dt) { for (const q of this.A.slice()) { q.l -= dt; q.f += dt * 26; const p = q.s.position; p.x += q.vx * dt; p.y += (q.vy + Math.sin(q.f * .3) * .9) * dt; p.z += q.vz * dt; q.s.scale.set(q.k, q.k * (.28 + .32 * Math.abs(Math.sin(q.f))), 1); q.s.material.opacity = clamp(q.l * 2.5); if (q.l <= 0) { GFX.scene.remove(q.s); q.s.material.dispose(); this.A.splice(this.A.indexOf(q), 1); } } }
};
SND.revoada = function (...a) { MORCEGO.solta(...a); };
SONS.push('revoada'); { const f = SND.revoada; SND.revoada = function (...a) { if (NET.host && NET.mon) NET.eco('revoada', a); return f.apply(this, a); }; }

/* ---------- poção da bruxa: garrafa que quebra e solta uma nuvem verde ---------- */
const POCAO = {
  A: [], R: 2.4, dentro: 0,
  joga(x, y, z, tx, tz) { const L = G.L; if (!L) return; const m = make((b, g) => { b.peca('o_garrafa', 0, -.12, 0, 0, 0, 0, 1.15, { g }); g.k = 2.2; g.sph(.075, '#8aff4a', 0, 0, 0); }); GFX.scene.add(m); this.A.push({ m, x, y, z, tx, tz, ty: L.floor(tx, tz), t: 0, l: 7.5, s: 0 }); SND.garrafa({ x, z }); },
  limpa() { for (const q of this.A) this.apaga(q); this.A = []; this.dentro = 0; },
  apaga(q) { if (q.m && q.m.parent) q.m.parent.remove(q.m); if (q.luz && G.L) { const i = G.L.lamps.indexOf(q.luz); if (i >= 0) G.L.lamps.splice(i, 1); } },
  step(dt) { this.dentro = 0; const p = G.p; for (const q of this.A.slice()) { q.t += dt; const V = .85; if (q.m) { const k = Math.min(1, q.t / V); q.m.position.set(lerp(q.x, q.tx, k), lerp(q.y, q.ty + .15, k) + Math.sin(k * Math.PI) * 1.5, lerp(q.z, q.tz, k)); q.m.rotation.set(q.t * 11, 0, q.t * 7); if (k < 1) continue; const at = { x: q.tx, z: q.tz }; GFX.scene.remove(q.m); q.m = null; SND.crash(at); SND.fervura(at); G.puff(q.tx, q.ty + .3, q.tz, '#bfffc0', 12); q.luz = { x: q.tx, y: q.ty + .9, z: q.tz, c: new THREE.Color('#7cff4a'), k: 7, steady: 1 }; G.L.lamps.push(q.luz); }
      q.l -= dt; if ((q.s -= dt) < 0) { q.s = .16; FUMO.solta(q.tx, q.ty + .7, q.tz, 'verde', q.l > 1 ? 4 : 1, this.R * .85, .22); } if (q.luz) q.luz.k = 7 * clamp(q.l); if (q.l > .6 && !G.dead && Math.hypot(p.pos.x - q.tx, p.pos.z - q.tz) < this.R && Math.abs(p.Y - q.ty) < 1.6 && !G.aboard) this.dentro = 1; if (q.l <= 0) { this.apaga(q); this.A.splice(this.A.indexOf(q), 1); } }
    if (this.dentro && !(G.frog > 0)) { GFX.fx.frog = Math.max(GFX.fx.frog || 0, .55); if ((this.tosse = (this.tosse || 0) - dt) < 0) { this.tosse = 1.3; SND.tosse(); p.hp = Math.max(1, p.hp - 2); p.nz = Math.max(p.nz, .85); G.noise(p.pos.x, p.pos.z, 13); if (!G.run.dicaPo) { G.run.dicaPo = 1; G.pop('Saia da nuvem! A tosse chama os monstros', '#8aff6a'); } } }
  }
};

/* ---------- o que acontece com o SEU corpo ---------- */
const FEITICO = {
  pernas: 0, apagada: 0, voo: null, hip: null, mord: null,
  // luzinha no rosto do Conde: no escuro, só ele aparece
  acende(m, cor, k) { const L = G.L; if (!L) return; if (!this.luz) this.luz = { x: 0, y: 0, z: 0, c: new THREE.Color(), k: 0, steady: 1 }; const l = this.luz, i = L.lamps.indexOf(l); if (!m) { if (i >= 0) L.lamps.splice(i, 1); return; } if (i < 0) L.lamps.push(l); const p = G.p.pos, d = m.dist(p) || 1; l.c.set(cor); l.k = k; const f = Math.min(.55, d * .5); l.x = m.pos.x + (p.x - m.pos.x) / d * f; l.z = m.pos.z + (p.z - m.pos.z) / d * f; l.y = m.y0 + 1.35; },
  limpa() { this.acende(); this.pernas = this.apagada = 0; this.voo = this.hip = this.mord = null; G.presa = false; document.body.classList.remove('hipno', 'mordida'); this.hud(''); },
  pega(k, i, n) {
    if (G.dead || G.port || (G.state !== 'noite' && G.state !== 'mini')) return; const p = G.p; if (G.state === 'mini') MINI.close();
    if (k === 'sapo') return G.toad(); if (G.frog > 0) return;
    if (k === 'pernas') { this.pernas = 9; SND.frog(p.pos); FUMO.solta(p.pos.x, p.Y + .5, p.pos.z, 'roxo', 16, .5); G.pop('Pernas trocadas! Frente virou trás', '#c79aff'); G.quip('pernas'); G.aud(14); }
    else if (k === 'voa') { if (p.big) { const it = p.big; p.big = null; G.release(it, false); } this.voo = { t: 0, cai: false }; SND.sobe(); G.pop('Você está voando! Isso não vai acabar bem', '#c79aff'); G.quip('voa'); G.aud(16); }
    else if (k === 'apaga') { if (!G.lan) return; G.lan = false; this.apagada = n || 1.5; SND.vento(null, .5); SND.click(0); G.view(); UI.slots(); G.pop('A sua lanterna apagou! Acenda de novo (F)', '#ffb04a'); }
    else if (k === 'hip') { this.hip = { i, t: 4.2 }; SND.hipnose(); }
    else if (k === 'mord') { if (p.inv > 0) return this.larga(i, true); this.hip = null; this.mord = { i, t: 0, k: 0, n: 0 }; GRITO.vampiro(); G.shake(.7); if (MAPA.on) MAPA.toggle(); if (BARCA.cart) BARCA.cart.held = false; }
    else if (k === 'solta') { if (this.mord && this.mord.i === i) { this.mord = null; p.inv = Math.max(p.inv, 1.2); } }
  },
  larga(i, ok) { this.mord = null; const m = G.mons[i]; if (NET.cli) return NET.ask('ms', i, ok ? 1 : 0); if (m && m.preso) m.solta(ok); },
  // dano aos poucos, sem empurrão
  dreno(n, k) { const p = G.p; p.hp -= G.run.tier ? n : Math.round(n * .8); GFX.fx.hurt = 1; this.dr = k; G.stats.sustos++; NET.ask('fr'); SND.heart(1); SND.noise(.3, 500, 1.4, .4, { to: 200 }); if (p.hp <= 0) G.die(k); UI.slots(); },
  tecla(c) { // devolve true quando a tecla já foi usada aqui
    if (this.mord) { if (c === 'KeyE') { this.mord.k += .125; SND.thud(null, .25); G.shake(.12); } return true; }
    if (c === 'KeyF' && this.apagada > 0 && !G.lan) { SND.click(0); SND.noise(.1, 2600, 2, .15); return true; }
    if (this.voo && (c === 'Space' || c === 'KeyC')) return true; return false;
  },
  // antes do passo: mexe nas teclas e na câmera
  antes(dt) {
    const p = G.p, L = G.L, s = this.K = {}; this.apagada = Math.max(0, this.apagada - dt); G.presa = !!(this.mord || this.voo || this.hip); this.bx = p.pos.x; this.bz = p.pos.z; const some = () => { for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ShiftLeft']) if (KEY[k]) { s[k] = true; KEY[k] = false; } };
    if (this.pernas > 0) { this.pernas -= dt; for (const [a, b] of [['KeyW', 'KeyS'], ['KeyA', 'KeyD'], ['ArrowUp', 'ArrowDown']]) { const x = KEY[a], y = KEY[b]; s[a] = x; s[b] = y; KEY[a] = y; KEY[b] = x; } if (this.pernas <= 0) { SND.frog(p.pos); G.pop('Suas pernas voltaram ao normal', '#8aff6a'); } }
    if (this.voo) { some(); const v = this.voo, fl = L.floor(p.pos.x, p.pos.z), i = L.i(L.gx(p.pos.x), L.gz(p.pos.z)), teto = (L.indoor || L.ub[i]) && !L.sky_[i] ? L.h[i] : 9, H = clamp(teto - 2.1, .7, 2.3); v.t += dt; p.vel.x = p.vel.z = 0; if (!v.cai) { p.vy = clamp((H + Math.sin(v.t * 3) * .12 - (p.Y - fl)) * 3.5, -1.5, 2.6) + 12.5 * dt; if (p.Y <= fl) p.Y = fl + .01; if (v.t > 2.7) { v.cai = true; p.vy = -.5; SND.desce(); } } else if (p.Y <= fl + .02 && v.t > 2.8) { this.voo = null; G.presa = false; SND.pancada(null, .6); G.hurt(14, 'bruxa', { x: 0, z: 0 }); } }
    const olha = (m, k, alt) => { const dx = m.pos.x - p.pos.x, dz = m.pos.z - p.pos.z, d = Math.hypot(dx, dz) || 1; p.yaw += angD(p.yaw, Math.atan2(-dx, -dz)) * (1 - Math.exp(-k * dt)); p.pitch = damp(p.pitch, Math.atan2(m.y0 + alt - (p.Y + 1.62 - p.crouch * .72), d), k, dt); return [dx / d, dz / d, d]; };
    if (this.hip) { const h = this.hip, m = G.mons[h.i]; h.t -= dt; if (!m || m.sum || G.lan || p.scream > 3 || h.t <= 0 || m.stun > 0 || G.safe || m.dist(p.pos) > 16 || !L.los(p.pos.x, p.pos.z, m.pos.x, m.pos.z)) { this.hip = null; if (G.lan || p.scream > 3) G.pop('Você saiu do transe', '#7fe08a'); } else { some(); const [x, z, d] = olha(m, 2.6, 1.7); if (d > 1.1) { p.pos.x += x * 1.5 * dt; p.pos.z += z * 1.5 * dt; L.collide(p.pos, .36, 'p', p.Y); } G.fear = 1; } }
    if (this.mord) { const o = this.mord, m = G.mons[o.i]; some(); p.vel.x = p.vel.z = 0; o.t += dt; o.k = Math.max(0, o.k - dt * .22); if (!m || m.sum) this.mord = null; else { const R = MORTE.rosto(this.cz && this.cz.v === m.v ? this.cz : (this.cz = { v: m.v, m, y: m.y0 }), .06); olha(m, 9, R.y - m.y0); if (o.t > o.n * .68) { o.n++; this.dreno(8, 'vampiro'); } if (this.mord && !G.dead) { if (o.k >= 1) { G.pop('Você se soltou!', '#7fe08a'); SND.thud(null, .5); p.inv = 1.5; G.aud(18); this.larga(o.i, true); } else if (o.t > 3) { p.inv = 1.8; this.larga(o.i, false); } } } }
  },
  depois(dt) {
    for (const k in this.K) KEY[k] = this.K[k]; const p = G.p; if (!p || !G.L) return; if (POCAO.dentro && !G.dead) { p.pos.x = lerp(this.bx, p.pos.x, .55); p.pos.z = lerp(this.bz, p.pos.z, .55); }
    if (this.voo && !CALM) GFX.cam.rotation.z += Math.sin(this.voo.t * 2.4) * .16; if (this.pernas > 0 && !CALM) GFX.cam.rotation.z += Math.sin(this.pernas * 2.1) * .05; if (this.mord) { GFX.cam.fov = damp(GFX.cam.fov, 58, 9, dt); GFX.cam.updateProjectionMatrix(); GFX.fx.hurt = Math.max(GFX.fx.hurt, .55); }
    { const a = this.mord || this.hip, m = a && G.mons[a.i]; this.acende(m && !m.sum ? m : null, this.mord ? '#ff9a8a' : '#ff2438', this.mord ? 2.2 : 5); }
    const c = document.body.classList; c.toggle('hipno', !!this.hip); c.toggle('mordida', !!this.mord); this.hud(this.mord ? `Aperte <kbd>E</kbd> sem parar!<div class="barra"><i style="width:${Math.round(clamp(this.mord.k) * 100)}%"></i></div>` : this.hip ? 'Ele está te chamando. Acenda a lanterna <kbd>F</kbd> ou grite <kbd>Q</kbd>' : this.pernas > 0 ? `Pernas trocadas <b>${Math.ceil(this.pernas)}</b>` : '');
  },
  hud(t) { if (this.ht === t) return; this.ht = t; const e = this.el || (this.el = Object.assign(document.createElement('div'), { id: 'feitico' })); if (!e.parentNode) $('#hud').append(e); e.innerHTML = t; e.hidden = !t; }
};
{ const k0 = G.key; G.key = function (e) { if (this.state === 'noite' && !this.dead && !this.port && FEITICO.tecla(e.code)) return; return k0.call(this, e); }; }
{ const s0 = G.step; G.step = function (dt) { const on = this.state === 'noite' && !this.port && !this.dead && this.L && this.p && !this.congela; if (on) FEITICO.antes(dt); s0.call(this, dt); if (on && this.L) FEITICO.depois(dt); if (this.dead && FEITICO.ht) FEITICO.limpa(); if (this.L && !this.port && this.p) { POCAO.step(dt); MORCEGO.step(dt); } }; }
{ const c0 = G.clear; G.clear = function () { POCAO.limpa(); FEITICO.limpa(); return c0.call(this); }; }
QUIPS.pernas = ['Direita, esquerda... não, a outra direita!', 'Ele está dançando? Isso é uma dança?', 'Quem manda nessas pernas? Ninguém.']; QUIPS.voa = ['Subiu! Agora a parte engraçada é descer.', 'Voo sem escalas para o chão.', 'Asas ele não tem. Coragem também não.']; QUIPS.mordida = ['Reserva de mesa para um! O prato é você.', 'Ele disse que você tem gosto de medo.', 'Tipo O negativo. O Conde deu cinco estrelas.'];

/* ---------- Bruxa Desafinada ----------
   Continua cantando e parando. Agora sorteia o feitiço de quem se mexe no silêncio (sapo, pernas trocadas, voo),
   joga poção de longe e dá rasante na vassoura (agachar escapa). */
Object.assign(LORE.bruxa, { regra: 'Ande só enquanto ela canta.', dica: 'Parou a música? Fique imóvel. Rasante na vassoura? Agache (C).' });
Object.assign(Mon.prototype, {
  bruxa(dt, d) {
    const T = this.T, L = G.L, near = this.cd < 0 && !T.safe && (d < 11 || (d < 20 && this.see())); this.ph = (this.ph ?? 5) - dt; this.nt = this.nt || 0; if (this.sing === undefined) this.sing = true; this.pc = (this.pc ?? 6) - dt; this.rc = (this.rc ?? 14) - dt; const canta = v => { if (this.snd < 0) { SND.sing(this.pos, this.nt++); this.snd = v; } };
    if (this.ras) return this.voaBaixo(dt);
    if (this.mira) { this.stop(); this.face(dt, 9); this.hunt = true; if ((this.w -= dt) < 0) { this.mira = false; if (T.safe || !this.see()) return; const x = T.pos.x - this.pos.x, z = T.pos.z - this.pos.z, h = Math.hypot(x, z) || 1; this.ras = { x: x / h, z: z / h, d: h + 7, foi: new Set() }; SND.vento(this.pos, .8); SND.guincho(this.pos, .3, 1100); } return; }
    if (!near) { this.sing = true; canta(.42); if (this.ph < 0) this.ph = 5; return this.roam(2.1, dt); }
    const vis = this.see();
    if (this.sing && vis && d > 7 && d < 18 && this.rc < 0) { this.rc = RND.range(18, 28); this.mira = true; this.w = .95; SND.laugh(this.pos, 470); this.manda(T, 'nada'); G.pop('Ela montou na vassoura. Agache (C)!', '#c8ff7a'); return; }
    if (vis && d > 4.2 && d < 15 && this.pc < 0) { this.pc = RND.range(10, 16); const v = [this.pos.x, this.y0 + 1.5, this.pos.z, T.pos.x + RND.range(-.6, .6), T.pos.z + RND.range(-.6, .6)].map(R2); if (L.at(v[3], v[4]) === FLOOR) { NET.tell('bp', ...v); this.sozinho(() => POCAO.joga(...v)); SND.laugh(this.pos, 430); } }
    if (this.sing) {
      canta(.36); this.hunt = d < 5; if (d > 3.4) this.go(T.pos.x, T.pos.z, 2.3 * G.rage, dt); else { this.stop(); this.face(dt); } if (d < 1.3) { this.attack(20); this.flee(); this.cd = 12; return; }
      if (this.ph < 0) { this.sing = false; this.ph = 2.7; this.cy = (this.cy || 0) + 1; this.stop(); SND.calou(this.pos); G.pop('Silêncio. Não se mexa!', '#c8ff7a'); }
    } else {
      this.hunt = true; this.stop(); this.face(dt, 14); const V = this.ph < 2.05 ? NET.gente().filter(T => !T.safe && T.real > .55 && this.dist(T.pos) < 19 && this.see(T)) : [];
      if (V.length) { if (!this.saco || !this.saco.length) this.saco = RND.shuffle(['sapo', 'pernas', 'voa']); const f = this.saco.pop(); for (const T of V) this.manda(T, f); SND.laugh(this.pos, 420); SND.fumo(this.pos.x, this.y0 + 1.2, this.pos.z, 'verde', 18, .6); this.sing = true; this.ph = 6; this.cd = 13; this.cy = 0; this.flee(18); return; }
      if (this.ph < 0) { this.sing = true; this.ph = 4 + RND() * 3.5; G.aud(7); if (this.cy >= 3) { this.cy = 0; this.cd = 12; this.goal = null; } }
    }
  },
  voaBaixo(dt) { // rasante em linha reta: quem está em pé leva
    const r = this.ras, L = G.L, s = 12.5 * dt, q = this.pos, x = q.x + r.x * s, z = q.z + r.z * s; this.hunt = this.moving = true; this.speed = 12; r.d -= s; const acaba = () => { this.ras = false; this.stop(); this.path = null; this.goal = null; this.cd = 2.5; this.sing = true; this.ph = 4; };
    if (r.d <= 0 || L.at(x, z) !== FLOOR || !L.los(q.x, q.z, x, z)) return acaba(); q.x = x; q.z = z; this.yaw = Math.atan2(r.x, r.z); if (RND() < dt * 14) SND.fumo(q.x, this.y0 + .8, q.z, 'verde', 2, .3);
    for (const T of NET.gente()) if (!T.safe && !r.foi.has(T) && this.dist(T.pos) < 1.35) { r.foi.add(T); if (T.eu ? G.p.crouch > .5 : T.f & 8) { this.sozinho(() => T.eu && G.pop('Passou por cima!', '#7fe08a')); continue; } const t0 = this.T; this.T = T; this.attack(16); this.manda(T, 'apaga', 2); this.T = t0; }
  },

  /* ---------- Conde Purpurina ----------
     Na luz ele faz um ensaio de fotos inteiro (js/conde.js) e vai embora em revoada. Se a luz sai no meio, ele sopra a lanterna. Também hipnotiza quem fica no escuro,
     a virar morcego e voltar pelas costas. E a mordida agora segura: dá para se soltar. */
  vampiro(dt, d, rage) {
    const C = NET.gente(); this.ap = (this.ap ?? 4) - dt; this.hp = (this.hp ?? 0) - dt;
    if (this.preso) { const P = this.preso, T = P.T; P.t += dt; this.stop(); this.hunt = true; const outro = C.some(o => o !== T && o.lan && this.dist(o.pos) < 12 && this.aim(o) < .4 && this.see(o)); if (P.t > 3.8 || T.safe || !C.includes(T) || outro) { this.manda(T, 'solta'); return this.solta(outro); } const h = Math.hypot(this.pos.x - T.pos.x, this.pos.z - T.pos.z) || 1; this.pos.x = damp(this.pos.x, T.pos.x + (this.pos.x - T.pos.x) / h * .8, 12, dt); this.pos.z = damp(this.pos.z, T.pos.z + (this.pos.z - T.pos.z) / h * .8, 12, dt); this.T = T; this.face(dt, 14); return; }
    if (this.esp > 0) { this.esp -= dt; this.stop(); this.face(dt); this.hunt = true; if (this.esp <= 0) { SND.laugh(this.pos, 190); SND.respira(this.pos, .5); } return; }
    const L = C.find(T => T.lan && this.dist(T.pos) < Math.min(20, 14 * G.lum) && this.see(T) && this.aim(T) < .4); if (L) this.T = L; const T = this.T, los = this.dist() < 20 && this.see(); this.lit = !!L;
    if (this.lit) {
      this.stop(); this.face(dt); this.lum = (this.lum || 0) + dt; if (this.snd < 0) { SND.violin(this.pos); this.snd = 2.2; if (RND() < .5) G.quip('vampiro'); }
      this.sem = 0; if (this.lum > (G.lum > 1 ? CONDE.T2 : CONDE.T)) { G.aud(12); ENC.ev('conde'); if ((this.rev = !this.rev)) return this.revoada(T); this.poof(); G.say('Fim do ensaio. O Conde saiu numa revoada cor-de-rosa.', 3); } return;
    }
    // tirou a luz dele no meio das poses: ele se ofende e sopra a lanterna de quem está perto
    if (this.lum > 1 && this.ap < 0 && (this.sem = (this.sem || 0) + dt) > .5 && los) { this.ap = RND.range(17, 26); this.lum = 0; this.cd = Math.min(this.cd, 0); SND.vento(this.pos, .7); SND.laugh(this.pos, 210); G.pop('Você estragou a foto dele!', '#ff8ac8'); for (const o of C) if (this.dist(o.pos) < 15) this.manda(o, 'apaga', 1.4); this.hp = .7; return; }
    this.lum = Math.max(0, (this.lum || 0) - dt * .4); if (this.cd > 0 || T.safe || !(d < 9 || (d < 18 && los))) return this.roam(2.6, dt); this.hunt = true;
    // no escuro, quem encara os olhos dele vai andando sozinho até a boca
    if (this.hp < 0 && !T.lan && los && d > 2 && d < 12 && this.aim(T) < .55) { this.hp = 9; this.manda(T, 'hip'); this.lento = 3.4; }
    if (this.lento > 0) { this.lento -= dt; if (T.lan) this.lento = 0; } this.go(T.pos.x, T.pos.z, (this.lento > 0 ? 1.1 : 4 + G.run.tier * .25) * rage, dt); if (this.snd < 0) { SND.laugh(this.pos, 190); this.snd = 5; }
    if (d < 1.2) { this.preso = { T, t: 0 }; this.morde = true; this.lento = 0; this.manda(T, 'mord'); if (T.eu) this.sozinho(() => G.quip('mordida')); }
  },
  solta(ok) { this.preso = null; this.morde = false; if (ok) { this.stun = 1.6; this.cd = 5; SND.guincho(this.pos, .3, 600); G.q.push({ t: 1.5, f: () => { if (!this.sum && this.stun <= .3 && G.mons.includes(this)) { NET.mon = this; this.poof(); NET.mon = null; } } }); } else this.poof(); },
  revoada(T) { // vira morcego, passa por cima de você e reaparece atrás
    const L = G.L, a = this.pos; SND.fumo(a.x, this.y0 + 1.1, a.z, 'rosa', 20, .5); SND.bats(this.pos); SND.revoada(R2(a.x), R2(this.y0 + 1.3), R2(a.z), R2(T.pos.x), R2(T.pos.z), 20); let p = null; for (let k = 0; k < 24; k++) { const q = L.rnd(6, T.pos.x, T.pos.z, 11 + k * .3), dx = q.x - T.pos.x, dz = q.z - T.pos.z, h = Math.hypot(dx, dz) || 1; if ((dx * T.fwd.x + dz * T.fwd.z) / h < -.15) { p = q; break; } }
    if (!p) return this.poof(); this.pos.set(p.x, 0, p.z); this.fl = 1; this.path = this.goal = null; this.lum = 0; this.lit = false; this.esp = 1.7; this.cd = 0; this.ap = 8; this.hp = 1.5; },
  poof() { SND.fumo(this.pos.x, this.y0 + 1.1, this.pos.z, 'rosa', 18, .5); SND.bats(this.pos); SND.revoada(R2(this.pos.x), R2(this.y0 + 1.4), R2(this.pos.z), R2(this.pos.x + RND.range(-4, 4)), R2(this.pos.z + RND.range(-4, 4)), 10); SND.noise(.5, 900, .8, .3, { at: this.pos, to: 3000 }); this.flee(); this.cd = 11; this.lum = 0; this.lit = false; }
});
Object.assign(LORE.vampiro, { regra: 'Com luz na cara, ele brilha e faz pose.', dica: 'Segure a luz nele até ele ir embora: se tirar no meio das poses, ele sopra a lanterna. Mordeu? Aperte E sem parar.' });
// bruxa montada: deita na vassoura no rasante, e a mira levanta voo
{ const f = MON.bruxa; MON.bruxa = () => { const v = f(), an = v.anim, r = v.root.children[0]; let R = 0, M = 0; v.anim = (dt, m) => { an(dt, m); R = damp(R, m.ras ? 1 : 0, 9, dt); M = damp(M, m.mira ? 1 : 0, 6, dt); if (r) { r.position.y += M * .5 + R * .35; r.rotation.x += R * .75 - M * .25; } }; return v; }; }
// vampiro mordendo: boca aberta e corpo jogado para a frente
{ const f = MON.vampiro; MON.vampiro = () => { const v = f(), an = v.anim, B = {}; v.root.traverse(o => { if (o.isBone && !B.n) B[o.userData.n || ''] = o; }); let M = 0; v.anim = (dt, m) => { an(dt, m); M = damp(M, m.morde ? 1 : 0, 10, dt); v.root.children[0].rotation.x = M * .12; v.root.children[0].position.z = M * .1; }; return v; }; }
