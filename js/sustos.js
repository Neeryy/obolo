'use strict';
/* ===== Sustos a noite inteira =====
   O Zombeteiro não tem mais limite de vezes e ganhou entradas novas (de cabeça para baixo, espiando pelo lado, chegando
   pelo corredor). Também há sustos que não são dele: visagens, mãos, olhos no escuro, vulto que corre em você.
   Este arquivo decide QUAL susto e QUANDO; os antigos (fun.js) continuam sendo usados por dentro. */
Object.assign(SND, {
  urro(at, v = .5, f = 70) { this.tone(f, 1.3, 'sawtooth', v, { to: f * .45, vib: 29, vibD: .3, at, reach: 16 }); this.tone(f * 1.51, 1.1, 'square', v * .4, { to: f * .6, vib: 37, vibD: .2, at, reach: 16 }); this.noise(1.2, 520, .8, v * 1.1, { to: 140, at, reach: 16 }); },
  guincho(at, v = .3, f = 900) { [1, 1.06, 1.42, 1.5].forEach((k, i) => this.tone(f * k, .8, 'sawtooth', v * .4, { a: .01, to: f * k * (i % 2 ? 1.5 : .7), vib: 31, vibD: .06, at, reach: 18 })); this.noise(.7, 3800, .8, v, { to: 1500, at, reach: 18 }); },
  respira(at, v = .35) { this.noise(1.1, 700, 1.4, v, { a: .5, to: 1500, at, reach: 5 }); this.noise(1.3, 1300, 1.2, v * .9, { a: .3, delay: 1.25, to: 380, at, reach: 5 }); },
  estalo(at, v = .5) { this.noise(.05, 2400, 1.5, v, { at, reach: 12 }); this.noise(.14, 900, 2, v * .8, { delay: .05, at, reach: 12 }); this.tone(190, .08, 'square', v * .3, { to: 60, at, reach: 12 }); },
  pancada(at, v = .9) { this.noise(.35, 170, .7, v, { at, reach: 20 }); this.tone(58, .5, 'sine', v, { to: 26, at, reach: 20 }); },
  vento(at, v = .4) { this.noise(1.6, 380, .9, v, { a: .35, to: 1500, at, reach: 16 }); }
});

/* ----- fumaça macia: bolas de fumo que crescem e somem (morcego, visagem, poção) ----- */
const FUMO = {
  A: [], i: 0, T: { breu: ['#07050a', '#120c16', .85, 0], cinza: ['#2a2632', '#17141c', .6, 0], verde: ['#2f8a2a', '#8aff4a', .34, 1], roxo: ['#5a1a8a', '#b04cff', .3, 1], sangue: ['#4a0408', '#8a0c12', .7, 0], terra: ['#2a1c10', '#0f0906', .9, 0], teia: ['#5a5a62', '#8a8a92', .4, 0] },
  monta() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 12 : 0, X = 32 + Math.cos(a) * r, Y = 32 + Math.sin(a) * r, R = i ? 17 : 26, g = x.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); } const tx = new THREE.CanvasTexture(c); for (let i = 0; i < 84; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); s.visible = false; GFX.scene.add(s); this.A.push({ s, l: 0 }); } },
  solta(x, y, z, k = 'cinza', n = 12, r = .5, sobe = .5) { if (!this.A.length) this.monta(); const T = this.T[k] || this.T.cinza; for (let i = 0; i < n; i++) { const q = this.A[this.i = (this.i + 1) % this.A.length], a = RND() * TAU, d = Math.sqrt(RND()) * r; q.s.position.set(x + Math.cos(a) * d, y + RND.range(-r, r) * .8, z + Math.sin(a) * d); q.vx = Math.cos(a) * RND.range(.1, .9); q.vz = Math.sin(a) * RND.range(.1, .9); q.vy = sobe * RND.range(.4, 1.5); q.l = q.L = RND.range(.7, 1.5); q.r = RND.range(.35, .75); q.o = T[2]; const m = q.s.material; m.color.set(T[RND() < .6 ? 0 : 1]); m.blending = T[3] ? THREE.AdditiveBlending : THREE.NormalBlending; m.rotation = a; q.g = RND.range(-1, 1); q.s.visible = true; } },
  step(dt) { for (const q of this.A) { if (q.l <= 0) continue; q.l -= dt; if (q.l <= 0) { q.s.visible = false; continue; } const k = 1 - q.l / q.L, p = q.s.position; p.x += q.vx * dt; p.y += q.vy * dt; p.z += q.vz * dt; q.vx *= 1 - dt; q.vz *= 1 - dt; q.s.scale.setScalar(q.r * (1 + k * 2.2)); q.s.material.rotation += q.g * dt; q.s.material.opacity = q.o * smooth(0, .12, k) * (1 - smooth(.45, 1, k)); } }
};
SND.fumo = (...a) => FUMO.solta(...a); // passa pela mesma fila dos sons: no grupo, a fumaça de um monstro aparece para todos
{ const f = G.fx; G.fx = function (dt) { f.call(this, dt); FUMO.step(dt); }; }
// os sons novos também tocam no computador dos amigos quando saem de um monstro
for (const n of ['urro', 'guincho', 'respira', 'estalo', 'pancada', 'vento', 'fumo', 'bats', 'whisper']) { SONS.push(n); const f = SND[n]; SND[n] = function (...a) { if (!NET.host || !NET.mon) return f.apply(this, a); NET.eco(n, a); const m = NET.mon; NET.mon = null; try { return f.apply(this, a); } finally { NET.mon = m; } }; }

const SUSTO = {
  ex: 1, // claridade da cena inteira (só o susto dos olhos mexe): 1 é o normal
  grande: 0, pequeno: 0, breu: 0, ult: [], cena: null, W: {},
  reset() { this.fim(); this.grande = 38 + RND() * 24; this.pequeno = 14 + RND() * 12; this.breu = 0; this.ex = 1; this.ult = []; },
  on() { return G.opt.susto && G.L && !G.port && G.state === 'noite' && !G.dead; },
  // hora ruim para susto grande: monstro em cima, sapo, na barca, com tela aberta ou no meio de outro susto
  calma(r = 7) { return this.on() && !ZOMB.st && !ZOMB.wait && !this.cena && !(G.frog > 0) && !G.aboard && !G.presa && !(typeof VID !== 'undefined' && VID.on) && !CARTA.on && !REV.on && !G.mons.some(m => m.hunt && m.dist(G.p.pos) < r); },
  // ponto à frente do jogador, livre e com visão até lá
  frente(d, desvio = 0) { const p = G.p, L = G.L, a = p.yaw + desvio, x = p.pos.x - Math.sin(a) * d, z = p.pos.z - Math.cos(a) * d; return L.at(x, z) === FLOOR && L.los(p.pos.x, p.pos.z, x, z) && Math.abs(L.floor(x, z) - p.Y) < .9 ? { x, z, y: L.floor(x, z) } : null; },
  atras(d) { const p = G.p; return { x: p.pos.x + Math.sin(p.yaw) * d, z: p.pos.z + Math.cos(p.yaw) * d }; },
  // boneco de um monstro solto no mundo, só para o susto (não é o monstro de verdade)
  figura(k) { const c = this.W[k] || (this.W[k] = MON[k]()); return c; },
  poe(v, P, yaw) { v.root.position.set(P.x, P.y, P.z); v.root.rotation.set(0, yaw, 0); v.root.scale.setScalar(1); v.root.visible = true; if (!v.root.parent) GFX.scene.add(v.root); if (v.extra) { v.extra.visible = true; v.extra.position.y = P.y; if (!v.extra.parent) GFX.scene.add(v.extra); } },
  tira(v) { if (!v) return; if (v.root.parent) v.root.parent.remove(v.root); if (v.extra && v.extra.parent) v.extra.parent.remove(v.extra); },
  fim() { const c = this.cena; this.cena = null; if (c && c.fim) c.fim(); },
  apaga(s) { this.breu = Math.max(this.breu, s); GFX.blackout = Math.max(GFX.blackout || 0, s); },

  /* ---------- sustos grandes ---------- */
  GRANDES: {
    // os dois de antes: luz falha e ele aparece; ou "psiu" nas costas
    cara() { const b = SUSTO.atras(2.4); G.flick = 1.5; GFX.blackout = 1.6; SND.whisper(b); ZOMB.modo = 'baixo'; ZOMB.wait = { k: 'cara', t: 1.1 + RND() * .9 }; return true; },
    tras() { SND.psiu(SUSTO.atras(2.4)); ZOMB.modo = 'baixo'; ZOMB.wait = { k: 'tras', t: 6, yaw: G.p.yaw }; return true; },
    // despenca do teto, de cabeça para baixo
    teto() { SND.creak(SUSTO.atras(1)); const p = G.p; for (let i = 0; i < 3; i++) G.q.push({ t: .25 + i * .3, f: () => G.puff(p.pos.x + G.fwd.x, p.Y + 2.6, p.pos.z + G.fwd.z, '#8a7f6a', 5) }); ZOMB.modo = 'teto'; ZOMB.wait = { k: 'cara', t: 1.25 }; return true; },
    // a cabeça vai entrando devagar pelo canto da tela, sem som nenhum
    espia() { ZOMB.modo = 'lado'; ZOMB.lado = RND() < .5 ? 1 : -1; const v = ZOMB.mesh(), r = v.root, m = { t: 0 }; let t = 0, riu = 0; GFX.cam.add(r); r.scale.setScalar(.5); SUSTO.cena = { passo(dt) { t += dt; m.t += dt; m.bu = false; m.laugh = false; const k = smooth(.2, 2.1, t), s = ZOMB.lado; r.position.set(s * lerp(1.75, .86, k), -.93, -.92); r.rotation.set(0, -s * .62 * k, s * lerp(.05, .3, k)); v.anim(dt, m); if (t > 1.5 && !riu) { riu = 1; SND.tone(480, .12, 'square', .05, { to: 360 }); SND.tone(430, .12, 'square', .05, { delay: .16, to: 320 }); } if (t > 2.25) { SUSTO.cena = null; ZOMB.scare('espia'); } }, fim() { SUSTO.tira(v); } }; return true; },
    // parado no fundo do corredor. A luz pisca, ele está mais perto. Pisca de novo...
    longe() {
      let P = null, D = 0; for (const d of [13, 11.5, 10, 8.5]) if ((P = SUSTO.frente(d, RND() * .16 - .08))) { D = d; break; } if (!P) return false;
      const v = SUSTO.figura('zombeteiro'), p = G.p, m = { t: RND() * 9 }, O = { x: P.x - p.pos.x, z: P.z - p.pos.z }, h = Math.hypot(O.x, O.z); O.x /= h; O.z /= h; let f = 0, t = 0; const poe = d => { let x = p.pos.x + O.x * d, z = p.pos.z + O.z * d; if (!G.L.los(p.pos.x, p.pos.z, x, z)) { x = p.pos.x + O.x * d * .5; z = p.pos.z + O.z * d * .5; } SUSTO.poe(v, { x, z, y: G.L.floor(x, z) }, Math.atan2(p.pos.x - x, p.pos.z - z)); }; poe(D);
      SUSTO.cena = { passo(dt) { t += dt; m.t += dt * .25; m.bu = f > 1; v.anim(dt, m); const q = v.root.position, dx = q.x - p.pos.x, dz = q.z - p.pos.z, d = Math.hypot(dx, dz) || 1, ve = Math.acos(clamp((dx * G.fwd.x + dz * G.fwd.z) / d / (Math.hypot(G.fwd.x, G.fwd.z) || 1), -1, 1)) < .5; v.root.rotation.y = Math.atan2(-dx, -dz);
        if (f === 0) { if ((ve && t > 1.1) || d < 5) { f = 1; t = 0; SUSTO.apaga(.4); SND.click(0); SND.tone(62, 1.2, 'sine', .5, { to: 40 }); G.q.push({ t: .2, f: () => SUSTO.cena && poe(Math.min(d * .55, 6)) }); } else if (t > 7) SUSTO.fim(); }
        else if (f === 1 && t > 1.25) { f = 2; t = 0; SUSTO.apaga(.34); SND.click(0); SND.tone(62, 1, 'sine', .6, { to: 38 }); G.q.push({ t: .17, f: () => SUSTO.cena && poe(2.3) }); }
        else if (f === 2 && t > .85) { SUSTO.apaga(.16); SUSTO.fim(); ZOMB.modo = 'baixo'; ZOMB.scare('longe'); } }, fim() { SUSTO.tira(v); } }; return true;
    },
    // um dos monstros da casa surge gritando e vira fumaça: era só uma visagem
    visagem() {
      const P = SUSTO.frente(3.4) && SUSTO.frente(2.3); if (!P) return false; const K = [...new Set(G.mons.map(m => m.k))].filter(k => !['cavaleiro', 'zombeteiro', 'sopravela'].includes(k)); if (!K.length) return false; const k = RND.pick(K), v = SUSTO.figura(k), p = G.p, m = { t: 1, pos: new V3(P.x, 0, P.z), yaw: 0, moving: true, hunt: true, near: true, speed: 4, stun: 0, sing: false, reset: 1 }; let t = -.42, foi = 0; SUSTO.apaga(.42); SND.click(0); SND.vento(null, .25); const O = { x: P.x - p.pos.x, z: P.z - p.pos.z }, h = Math.hypot(O.x, O.z); O.x /= h; O.z /= h;
      SUSTO.cena = { passo(dt) { t += dt; if (t < 0) return; const d = lerp(2.3, k === 'gorgona' ? 1.25 : 1.02, smooth(.05, .3, t)), x = p.pos.x + O.x * d, z = p.pos.z + O.z * d, y = G.L.floor(x, z); m.pos.set(x, 0, z); m.yaw = Math.atan2(-O.x, -O.z); m.t += dt * 1.6; SUSTO.poe(v, { x, y, z }, m.yaw); v.anim(dt, m); GFX.spot.intensity *= .22; GFX.near.intensity *= .4; if (!foi) { foi = 1; if (G.vm) G.vm.visible = false; GRITO[k] ? GRITO[k]() : SND.urro(null); G.shake(.9); GFX.fx.flash = CALM ? 0 : .22; G.aud(18); }
        if (t > .95) { FUMO.solta(x, y + .7, z, 'breu', 12, .45); FUMO.solta(x, y + 1.4, z, 'cinza', 12, .4); SND.noise(.6, 700, .8, .35, { to: 2400 }); SUSTO.fim(); if (RND() < .5) G.quip('visagem'); } }, fim() { SUSTO.tira(v); if (G.vm) G.vm.visible = !G.dead; } }; return true;
    },
    // vulto que corre do fundo e atravessa você
    investida() {
      const P = SUSTO.frente(12) || SUSTO.frente(10) || SUSTO.frente(8); if (!P) return false; const m = SUSTO.vul || (SUSTO.vul = make((b, g) => { b.peca('z_vulto'); g.k = 5; for (const s of [-1, 1]) g.sph(.03, '#f4f8ff', s * .075, 1.62, .2, 1.2, .8, .6); })), p = G.p; GFX.scene.add(m); let t = 0, d = Math.hypot(P.x - p.pos.x, P.z - p.pos.z), g = 0; const O = { x: (P.x - p.pos.x) / d, z: (P.z - p.pos.z) / d }; SND.noise(.7, 900, 1.4, .25, { at: P, a: .3 });
      SUSTO.cena = { passo(dt) { t += dt; if (t > .75) { d -= dt * lerp(5, 17, smooth(.75, 1.5, t)); if (!g) { g = 1; SND.guincho({ x: m.position.x, z: m.position.z }, .5, 620); } } const x = p.pos.x + O.x * d, z = p.pos.z + O.z * d; m.position.set(x, G.L.floor(x, z) + Math.abs(Math.sin(t * 16)) * .07 * (t > .75 ? 1 : 0), z); m.rotation.y = Math.atan2(-O.x, -O.z); m.rotation.x = t > .75 ? .22 : 0; if (d < .5) { G.shake(.8); GFX.fx.fade = .75; GFX.fx.hurt = Math.max(GFX.fx.hurt, .35); SND.pancada(null, .6); SND.vento(null, .5); G.aud(12); SUSTO.fim(); } }, fim() { GFX.scene.remove(m); } }; return true;
    },
    // a luz acaba e olhos se abrem em volta de você, cada vez mais perto
    olhos() {
      const p = G.p, E = SUSTO.gOlhos || (SUSTO.gOlhos = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, '#ffb0a0'); gr.addColorStop(.55, 'rgba(255,40,20,.8)'); gr.addColorStop(1, 'rgba(255,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); const tx = new THREE.CanvasTexture(c), A = []; for (let i = 0; i < 18; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, color: new THREE.Color(34, 5, 3), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); s.renderOrder = 6; A.push(s); } return A; })());
      const A = []; for (let i = 0; i < 9; i++) { const a = p.yaw + (i - 4) * .33 + RND.range(-.1, .1), d = RND.range(4.2, 7.5); A.push({ a, d, h: RND.range(.5, 2.1), w: RND.range(.1, .17), t0: .7 + RND() * 1.3, pi: RND() * 5 }); } for (const e of E) GFX.scene.add(e); let t = 0, fim = 0; GFX.blackout = 3.7; SND.click(0); SND.tone(48, 3.6, 'sine', .5, { a: 1.5, to: 60 }); for (let i = 0; i < 4; i++) G.q.push({ t: .8 + i * .65, f: () => SND.whisper(SUSTO.atras(RND.range(-2, 2))) });
      SUSTO.cena = { passo(dt) { t += dt; SUSTO.ex = lerp(1, .035, smooth(0, .25, t)); GFX.spot.intensity = GFX.near.intensity = 0; A.forEach((o, i) => { const v = smooth(o.t0, o.t0 + .12, t) * (Math.sin(t * 1.7 + o.pi) > -.93 ? 1 : 0), d = lerp(o.d, 1.5 + i % 3 * .35, smooth(1.8, 3.6, t)), x = p.pos.x - Math.sin(o.a) * d, z = p.pos.z - Math.cos(o.a) * d; for (const s of [0, 1]) { const q = E[i * 2 + s]; q.position.set(x + Math.cos(o.a) * o.w * (s ? .5 : -.5), p.Y + o.h, z - Math.sin(o.a) * o.w * (s ? .5 : -.5)); q.scale.setScalar(Math.max(.001, v * .1 * (1 + .25 * Math.sin(t * 20 + i)))); } }); if (t > 3.55 && !fim) { fim = 1; SND.guincho(null, .4, 520); SND.pancada(null, .8); G.shake(1); GFX.fx.flash = CALM ? 0 : .25; G.aud(16); } if (t > 3.68) SUSTO.fim(); }, fim() { SUSTO.ex = 1; for (const e of E) GFX.scene.remove(e); } }; return true;
    }
  },

  /* ---------- sustos pequenos: não aparece ninguém, mas ninguém relaxa ---------- */
  PEQUENOS: {
    luz() { GFX.blackout = 2.4; G.flick = 2.4; SND.noise(.5, 500, .8, .3, { to: 120 }); if (RND() < .5) SND.laugh(SUSTO.atras(3), 300); return true; },
    porta() { if (NET.cli) return false; const p = G.p, d = RND.shuffle(G.L.doors.filter(d => { const q = Math.hypot(d.X - p.pos.x, d.Z - p.pos.z); return !d.lock && q < 15 && q > 2.5; }))[0]; if (!d) return false; if (d.w) { d.w = 0; SND.slam({ x: d.X, z: d.Z }); G.shake(.15); } else { d.w = 1; d.fast = 0; SND.creak({ x: d.X, z: d.Z }); } return true; },
    // todas as portas de perto batem, uma atrás da outra
    portas() { if (NET.cli) return false; const p = G.p, D = G.L.doors.filter(d => !d.lock && Math.hypot(d.X - p.pos.x, d.Z - p.pos.z) < 17).slice(0, 5); if (D.length < 2) return false; D.forEach((d, i) => G.q.push({ t: .2 + i * .34, f: () => { d.w = d.w ? 0 : 1; d.fast = 1; SND.slam({ x: d.X, z: d.Z }); G.shake(.12); } })); return true; },
    morcego() { const p = G.p, x = p.pos.x + G.fwd.x * 4, z = p.pos.z + G.fwd.z * 4; SND.bats({ x, z }); for (let i = 0; i < 5; i++) G.puff(x + RND.range(-1, 1), p.Y + 2, z + RND.range(-1, 1), '#0c0810', 7, 1); G.shake(.12); return true; },
    passos() { for (let i = 0; i < 6; i++) G.q.push({ t: i * lerp(.46, .3, i / 5), f: () => SND.noise(.1, 330, .8, .55, { at: SUSTO.atras(3.8 - i * .5) }) }); return true; },
    sussurro() { SND.whisper(SUSTO.atras(1.2)); return true; },
    respira() { SND.respira(SUSTO.atras(.5), .55); return true; },
    batida() { const a = RND() * TAU, at = { x: G.p.pos.x + Math.sin(a) * 4, z: G.p.pos.z + Math.cos(a) * 4 }; SND.pancada(at, 1); G.q.push({ t: .5, f: () => SND.pancada(at, .8) }, { t: .85, f: () => SND.pancada(at, 1) }); G.shake(.18); return true; },
    grito() { const a = RND() * TAU, at = { x: G.p.pos.x + Math.sin(a) * 16, z: G.p.pos.z + Math.cos(a) * 16 }; SND.tone(520, 1.5, 'sawtooth', .5, { to: 300, vib: 8, vibD: .07, a: .05, at, reach: 14 }); SND.noise(1.2, 1700, 1.4, .3, { at, reach: 14 }); return true; },
    vulto() { return SUSTO.vulto(); },
    // um objeto de verdade sai voando na sua direção (faz barulho e chama monstro)
    objeto() { if (NET.cli) return false; const p = G.p, A = G.items.filter(i => i.d.obj && !i.d.big && i.st === 'mundo' && Math.hypot(i.pos.x - p.pos.x, i.pos.z - p.pos.z) < 7 && G.L.los(p.pos.x, p.pos.z, i.pos.x, i.pos.z)); if (!A.length) return false; FANT.faz('casa', 'i', RND.pick(A).id); return true; },
    // o retrato que você está vendo acende os olhos e ri
    retrato() { const p = G.p, R = (G.L.retratos || []).map((r, i) => ({ i, m: r.m, d: Math.hypot(r.m.position.x - p.pos.x, r.m.position.z - p.pos.z) })).filter(o => o.d < 6 && G.L.los(p.pos.x, p.pos.z, o.m.position.x - (o.m.position.x - p.pos.x) / o.d * .4, o.m.position.z - (o.m.position.z - p.pos.z) / o.d * .4)).sort((a, b) => a.d - b.d)[0]; if (!R) return false; FANT.efeito('casa', 'r', R.i); return true; }
  },
  vulto() { const p = G.p, L = G.L, f = 11, x = p.pos.x + G.fwd.x * f, z = p.pos.z + G.fwd.z * f; if (CLIMA.vulto || L.at(x, z) !== FLOOR || !L.los(p.pos.x, p.pos.z, x, z)) return false; const m = make(b => b.peca('z_vulto')), s = RND() < .5 ? 1 : -1, dx = -G.fwd.z * s, dz = G.fwd.x * s; m.position.set(x - dx * 4, L.floor(x, z), z - dz * 4); GFX.scene.add(m); CLIMA.vulto = { m, dx, dz, t: 0 }; SND.noise(.9, 700, 1, .3, { at: { x, z }, to: 1700, a: .3 }); return true; },

  solta(k) { const G_ = this.GRANDES[k]; if (!G_ || G_() === false) return false; this.ult.push(k); if (this.ult.length > 5) this.ult.shift(); return true; },
  // quanto mais a noite dura, menos tempo entre um susto e outro
  espera() { return RND.range(40, 78) * lerp(1, .68, clamp(G.t / 420)); },
  step(dt) {
    if (this.breu > 0) { this.breu -= dt; GFX.spot.intensity = GFX.near.intensity = 0; GFX.fx.fade = Math.max(GFX.fx.fade, this.breu > .03 ? .93 : .5); }
    if (this.cena) { if (!this.on()) this.fim(); else this.cena.passo(dt); return; }
    if (!this.on()) return; this.grande -= dt; this.pequeno -= dt; if (ZOMB.st || ZOMB.wait) { this.pequeno = Math.max(this.pequeno, 9); return; }
    if (this.grande < 0) { if (!this.calma()) { this.grande = 5; return; } const K = RND.shuffle(Object.keys(this.GRANDES).filter(k => !this.ult.includes(k))); for (const k of K) if (this.solta(k)) { this.grande = this.espera(); this.pequeno = Math.max(this.pequeno, 12); return; } this.ult.shift(); this.grande = 5; }
    else if (this.pequeno < 0) { this.pequeno = 15 + RND() * 17; if (this.grande < 4 || !this.calma(9)) return; const K = RND.shuffle(Object.keys(this.PEQUENOS).filter(k => k !== this.up1 && k !== this.up2)); for (const k of K) if (this.PEQUENOS[k]() !== false) { this.up2 = this.up1; this.up1 = k; break; } }
  }
};
// grito de cada monstro de perto: usado na visagem e na câmera da morte
const GRITO = {
  anjo() { SND.pancada(null, .9); SND.noise(.9, 380, 2.4, .8, { to: 140 }); SND.guincho(null, .22, 380); }, vampiro() { SND.guincho(null, .34, 520); SND.noise(.8, 4200, .8, .3); }, cavaleiro() { SND.urro(null, .5, 88); SND.neigh(G.p.pos); }, lobisomem() { SND.urro(null, .6, 74); SND.noise(.5, 1200, 1, .4); },
  gorgona() { SND.noise(1.3, 5200, .7, .6, { a: .03 }); SND.guincho(null, .3, 780); }, esqueleto() { SND.bones(G.p.pos); SND.laugh(null, 150); SND.guincho(null, .15, 340); }, bruxa() { SND.guincho(null, .36, 1050); SND.laugh(null, 520); }, noiva() { SND.guincho(null, .4, 860); SND.tone(233, 1.2, 'sine', .3, { vib: 6, vibD: .05 }); }
};
QUIPS.visagem = ['Não era de verdade. Ou era?', 'Sua cabeça está inventando monstro. Já não bastam os daqui?', 'Visagem! A plateia adora uma visagem.', 'Era só fumaça. O xixi é de verdade.'];

{ const r0 = GFX.render; GFX.render = function () { const E = this.post.m.uniforms.expo, e = E.value; E.value = e * SUSTO.ex * (SUSTO.exM ?? 1); r0.call(this); E.value = e; }; }

/* ----- o Zombeteiro dentro do novo ritmo ----- */
{ const r0 = ZOMB.reset; ZOMB.reset = function () { r0.call(this); this.next = 1e9; this.modo = 'baixo'; SUSTO.reset(); }; }
{ const e0 = ZOMB.end; ZOMB.end = function () { if (typeof SUSTO !== 'undefined') SUSTO.fim(); return e0.call(this); }; }
{ const s0 = ZOMB.scare; ZOMB.scare = function (why) { const r = s0.call(this, why); this.next = 1e9; this.n = 0; if (why === 'mimico' || why === 'bau' || why === 'porta') { this.modo = RND() < .4 ? 'teto' : 'baixo'; if (r) SUSTO.grande = Math.max(SUSTO.grande, 22); } return r; }; }
{ const p0 = ZOMB.step; ZOMB.step = function (dt) { if (this.wait) this.next = 1e9; p0.call(this, dt); if (this.next < 1e8) this.next = 1e9;
  // de onde ele entra: por baixo (como sempre), despencando do teto ou pelo lado
  if (this.st === 'bu' && this.modo !== 'baixo') { const r = this.v.root, k = smooth(0, .11, this.t), j = CALM ? 0 : .016; if (this.modo === 'teto') { r.position.set((RND() - .5) * j, lerp(2.4, .87, k) + (RND() - .5) * j, lerp(-1.4, -.66, k)); r.rotation.set(0, 0, Math.PI + (RND() - .5) * j * 3 + Math.sin(this.t * 7) * .05); } else { const s = this.lado || 1; r.position.set(s * lerp(.86, .1, k) + (RND() - .5) * j, lerp(-.93, -.87, k), lerp(-.92, -.62, k)); r.rotation.set(0, -s * .62 * (1 - k), s * lerp(.3, .1, k) + (RND() - .5) * j * 3); } } else if (!this.st && !this.wait && !SUSTO.cena) this.modo = 'baixo'; SUSTO.step(dt); }; }
// os sustos de ambiente agora saem daqui; do antigo fica só o que anima a luz e o vulto
{ const c0 = CLIMA.step; CLIMA.step = function (dt) { this.next = 1e9; c0.call(this, dt); }; }
// abrir porta às vezes tem alguém do outro lado, a noite toda
{ const o0 = G.openDoor; G.openDoor = function (d, who, a) { this.zp = 1; const era = d.w, r = o0.call(this, d, who, a); if (who === 'eu' && !a && !era && (d.w || NET.cli) && !this.port && SUSTO.grande < 55 && SUSTO.calma() && RND() < .07) this.q.push({ t: .35, f: () => ZOMB.scare('porta') }); return r; }; }
