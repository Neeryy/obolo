'use strict';
/* ===== Diversões: Zombeteiro, sustos de ambiente, encomendas, equipamentos da barca, mapa e álbum ===== */
Object.assign(SND, {
  boo() { this.noise(.55, 2600, .4, .4, { to: 500 }); [233, 247, 349, 370, 523, 554].forEach(f => this.tone(f * 2, .75, 'sawtooth', .06, { a: .004, to: f * 2.25, vib: 14, vibD: .03 })); this.tone(70, .7, 'sine', .35, { to: 28 }); },
  kkk() { for (let i = 0; i < 11; i++) { const f = 520 - (i % 4) * 46 + (i > 6 ? -60 : 0); this.tone(f, .09, 'square', .11, { delay: i * .105, to: f * .72 }); this.noise(.05, 1700, 2, .12, { delay: i * .105 }); } },
  psiu(at) { this.noise(.18, 6200, 1.4, .34, { at, reach: 5 }); this.noise(.34, 4200, 1.2, .3, { at, reach: 5, delay: .2, to: 2600, a: .05 }); },
  whisper(at) { for (let i = 0; i < 7; i++) this.noise(.11, 1800 + Math.random() * 2600, 3, .22, { at, reach: 5, delay: i * .13, a: .02 }); },
  creak(at) { this.tone(190, .55, 'sawtooth', .07, { to: 330, vib: 27, vibD: .16, at, reach: 9 }); this.noise(.4, 700, 4, .12, { at, reach: 9, to: 1100 }); }, slam(at) { this.noise(.2, 260, .7, .9, { at, reach: 16 }); this.tone(74, .3, 'sine', .7, { at, reach: 16, to: 36 }); this.noise(.06, 2400, 1, .4, { at, reach: 16 }); },
  bats(at) { for (let i = 0; i < 14; i++) { this.noise(.05, 900 + Math.random() * 600, 2, .3, { at, reach: 9, delay: i * .05 }); if (i % 3 === 0) this.tone(3200 + Math.random() * 900, .07, 'sine', .07, { at, delay: i * .06, to: 4200 }); } },
  cannon() { this.noise(1.3, 420, .5, .55, { to: 60 }); this.tone(95, 1.1, 'sine', .45, { to: 24 }); this.noise(.12, 3000, .5, .25); }, chicken(at) { this.tone(700, .13, 'square', .2, { to: 1300, at, reach: 13 }); this.tone(1250, .34, 'square', .2, { delay: .13, to: 560, vib: 18, vibD: .09, at, reach: 13 }); }, croak() { this.tone(150, .13, 'square', .15, { to: 105, vib: 42, vibD: .5 }); this.tone(135, .2, 'square', .15, { delay: .16, to: 88, vib: 38, vibD: .5 }); },
  frog(at) { [900, 700, 520, 300].forEach((f, i) => this.tone(f, .16, 'triangle', .2, { delay: i * .07, to: f * 1.3, at, reach: 20 })); this.noise(.4, 1600, 1, .3, { to: 300 }); }, sing(at, i) { const M = [0, 3, 7, 8, 7, 3, 5, 2], f = 440 * Math.pow(2, M[i % 8] / 12); this.tone(f, .34, 'triangle', .3, { a: .04, vib: 6, vibD: .02, at, reach: 12 }); this.tone(f * 2.01, .3, 'sine', .08, { a: .04, vib: 6, vibD: .02, at, reach: 12 }); }, sob(at) { for (let i = 0; i < 3; i++) this.tone(620 - i * 70, .42, 'sine', .15, { delay: i * .4, a: .12, to: 480 - i * 60, vib: 7, vibD: .03, at, reach: 10 }); }, knock(at) { for (let i = 0; i < 3; i++) { this.noise(.05, 420, 1.2, .8, { at, reach: 13, delay: i * .24 }); this.tone(150, .07, 'sine', .4, { at, reach: 13, delay: i * .24, to: 90 }); } }, key() { [1200, 1500, 1900].forEach((f, i) => this.tone(f, .2, 'triangle', .13, { delay: i * .07 })); }, squeak(at) { this.tone(900 + Math.random() * 200, .09, 'sine', .04, { to: 1250, at }); }
});

/* ----- Zombeteiro: aparece na sua cara, ri e some. Não machuca. ----- */
const ZOMB = {
  v: null, st: null, t: 0, next: 0, n: 0,
  reset() { this.end(); this.next = 75 + RND() * 70; this.n = 0; this.wait = null; },
  mesh() { if (!this.v) { this.v = MON.zombeteiro(); swapMat(this.v.root, true); if (this.v.perto) this.v.perto(); } return this.v; },
  end() { if (this.v && this.v.root.parent) this.v.root.parent.remove(this.v.root); this.st = null; if (G.vm) G.vm.visible = true; },
  calm() { return !G.mons.some(m => m.hunt && m.dist(G.p.pos) < 13) && G.state === 'noite' && !G.dead && !G.frog; },
  scare(why = 'cara') { if (this.st || !G.opt.susto) return false; this.why = why; this.st = 'bu'; this.t = 0; this.n++; this.next = 110 + RND() * 90; this.wait = null; const v = this.mesh(); GFX.cam.add(v.root); v.root.scale.setScalar(.5); if (G.vm) G.vm.visible = false; SND.boo(); G.shake(1); GFX.fx.flash = CALM ? 0 : .3; $('#bu').className = 'on'; ALBUM.mon('zombeteiro'); return true; },
  step(dt) {
    if (!this.st) { // prepara o terreno
      if (!G.opt.susto || G.port) return; if (this.wait) { const w = this.wait; w.t -= dt; if (w.k === 'tras') { const a = Math.abs(angD(w.yaw, G.p.yaw)); if (a > 1.9) this.scare('tras'); else if (w.t < 0) { this.wait = null; this.next = 40; G.say('Ele fez "psiu" e você nem olhou. Ficou magoado.', 3.4); } } else if (w.t < 0) { this.wait = null; if (this.calm()) this.scare(); else this.next = 15; } return; }
      if ((this.next -= dt) < 0) { if (!this.calm() || this.n >= 3) { this.next = 12; return; } const p = G.p, b = { x: p.pos.x + Math.sin(p.yaw) * 2.4, z: p.pos.z + Math.cos(p.yaw) * 2.4 }; if (RND() < .5) { SND.psiu(b); this.wait = { k: 'tras', t: 6, yaw: p.yaw }; } else { G.flick = 1.5; GFX.blackout = 1.6; SND.whisper(b); this.wait = { k: 'cara', t: 1.7 }; } } return;
    }
    this.t += dt; const v = this.v, r = v.root, t = this.t, m = this.m = this.m || { t: 0 }; m.t += dt; m.bu = this.st === 'bu'; m.laugh = this.st === 'ri';
    if (this.st === 'bu') { const k = smooth(0, .11, t), j = CALM ? 0 : .016; r.position.set((RND() - .5) * j, lerp(-2.2, -.87, k) + (RND() - .5) * j, lerp(-1.8, -.66, k)); r.rotation.set(0, 0, (RND() - .5) * j * 3); if (t > .85) { this.st = 'ri'; this.t = 0; SND.kkk(); $('#bu').className = ''; G.quip('zoeira'); G.aud(26); G.puff(G.p.pos.x + G.fwd.x * 1.4, 1.6 + G.p.Y, G.p.pos.z + G.fwd.z * 1.4, '#ffc23d', 26); if (RND() < .4 && !G.port) { G.q.push({ t: 1.6, f: () => { G.spawn('ficha', G.p.pos.x + G.fwd.x, G.p.Y + .02, G.p.pos.z + G.fwd.z, RND.int(12, 30)); G.pop('Ele deixou uma ficha. Foi mal aí!', '#ffc23d'); } }); } } }
    else { const k = smooth(0, .3, t), g = smooth(1.35, 1.9, t); r.position.set(Math.sin(t * 7) * .06 + g * 2.2, lerp(-.87, -1.0, k) + g * 1.8, lerp(-.66, -1.5, k) - g * 5); r.rotation.set(0, g * 9, 0); r.scale.setScalar(.5 * (1 - g * .7)); if (t > 1.9) { G.puff(G.p.pos.x + G.fwd.x * 3, 2 + G.p.Y, G.p.pos.z + G.fwd.z * 3, '#e9e2d8', 16, 1); SND.noise(.3, 900, 1, .3, { to: 2600 }); this.end(); return; } }
    v.anim(dt, m);
  }
};
/* ----- sustos de ambiente ----- */
const CLIMA = {
  next: 0, vulto: null, reset() { this.next = 28 + RND() * 25; if (this.vulto) { GFX.scene.remove(this.vulto.m); this.vulto = null; } GFX.blackout = 0; },
  step(dt) {
    GFX.blackout = Math.max(0, (GFX.blackout || 0) - dt); G.flick = Math.max(0, (G.flick || 0) - dt); const v = this.vulto; if (v) { v.t += dt; v.m.position.x += v.dx * dt * 7; v.m.position.z += v.dz * dt * 7; if (v.t > 1.5) { GFX.scene.remove(v.m); this.vulto = null; } }
    if (G.port || !G.opt.susto || (this.next -= dt) > 0) return; this.next = 34 + RND() * 40; if (ZOMB.st || ZOMB.wait || G.mons.some(m => m.hunt && m.dist(G.p.pos) < 12)) return; const p = G.p, L = G.L, back = { x: p.pos.x + Math.sin(p.yaw) * 3, z: p.pos.z + Math.cos(p.yaw) * 3 }, o = RND.pick(['luz', 'porta', 'porta', 'morcego', 'passos', 'sussurro', 'vulto', 'vulto']);
    if (o === 'luz') { GFX.blackout = 2.4; G.flick = 2.4; SND.noise(.5, 500, .8, .3, { to: 120 }); if (RND() < .5) SND.laugh(back, 300); } else if (o === 'porta') { const d = !NET.cli && L.doors.filter(d => !d.lock && Math.hypot(d.X - p.pos.x, d.Z - p.pos.z) < 15 && Math.hypot(d.X - p.pos.x, d.Z - p.pos.z) > 2.5).sort(() => RND() - .5)[0]; if (d) { if (d.w) { d.w = 0; SND.slam({ x: d.X, z: d.Z }); G.shake(.15); } else { d.w = 1; d.fast = 0; SND.creak({ x: d.X, z: d.Z }); } } } else if (o === 'morcego') { const x = p.pos.x + G.fwd.x * 4, z = p.pos.z + G.fwd.z * 4; SND.bats({ x, z }); for (let i = 0; i < 5; i++) G.puff(x + RND.range(-1, 1), p.Y + 2, z + RND.range(-1, 1), '#0c0810', 7, 1); G.shake(.12); } else if (o === 'passos') for (let i = 0; i < 5; i++) G.q.push({ t: i * .42, f: () => SND.noise(.1, 330, .8, .5, { at: { x: G.p.pos.x + Math.sin(G.p.yaw) * (3.4 - i * .4), z: G.p.pos.z + Math.cos(G.p.yaw) * (3.4 - i * .4) } }) }); else if (o === 'sussurro') SND.whisper(back);
    else { const f = 11, x = p.pos.x + G.fwd.x * f, z = p.pos.z + G.fwd.z * f; if (L.at(x, z) === FLOOR && L.los(p.pos.x, p.pos.z, x, z)) { const m = make(b => b.peca('z_vulto')), s = RND() < .5 ? 1 : -1, dx = -G.fwd.z * s, dz = G.fwd.x * s; m.position.set(x - dx * 4, L.floor(x, z), z - dz * 4); GFX.scene.add(m); this.vulto = { m, dx, dz, t: 0 }; SND.noise(.9, 700, 1, .3, { at: { x, z }, to: 1700, a: .3 }); } }
  }
};

/* ----- encomendas do Caronte: três pedidos por noite ----- */
const ENC = {
  list: [],
  roll() {
    const L = G.L, r = RNG(L.seed + 5), M = G.mons.map(m => m.k), P = [], A = (k, t, n, v) => P.push({ k, t, n, v, c: 0 }); const it = r.pick(G.items.filter(i => i.val > 24 && !i.v && !i.fake) || []); if (it) P.push({ k: 'item', it: it.k, t: `Traga: ${it.d.n}`, n: 1, v: 25 + Math.round(it.val * .5), c: 0 });
    A('bau', 'Arrombe 2 baús', 2, 45); A('quadro', 'Pegue 20 moedas dentro do quadro', 20, 45); A('fliper', 'Pegue 12 moedas no fliperama', 12, 40); A('ileso', 'Volte sem levar nenhum golpe', 1, 70); A('grande', 'Leve 3 relíquias grandes', 3, 60); A('sala', 'Visite 10 lugares diferentes', 10, 40); if (L.vault) A('cofre', 'Abra o Cofre de Hades', 1, 80); if (M.includes('vampiro')) A('conde', 'Ilumine o Conde até ele sumir', 1, 45); if (M.includes('esqueleto')) A('grito', 'Desmonte o Mão-Leve no grito', 1, 45); if (M.includes('anjo')) A('anjo', 'Encare o Anjo por 10 segundos', 10, 45); if (M.includes('bruxa')) A('sapo', 'Vire sapo uma vez', 1, 40); if (M.includes('noiva')) A('noiva', 'Feche a porta na cara da Noiva', 1, 50);
    this.list = r.shuffle(P).slice(0, 3); const first = P.find(p => p.k === 'item'); if (first && !this.list.includes(first)) this.list[0] = first; this.bonus = 0; this.draw();
  },
  ev(k, n = 1, x) { if (NET.cli) { if (!NET.ap && this.list.some(e => !e.ok && e.k === k)) NET.ask('ec', k, R2(n), x); return; } const q = NET.mon; NET.mon = null; this.soma(k, n, x); NET.mon = q; },
  soma(k, n, x) { for (const e of this.list) { if (e.ok || e.k !== k || (k === 'item' && e.it !== x)) continue; e.c = Math.min(e.n, e.c + n); if (e.c >= e.n - 1e-6) { e.ok = 1; this.bonus += e.v; SND.jackpot(); G.pop(`Encomenda cumprida: +${e.v}`, '#5fe0cc'); } const s = Math.floor(e.c) + (e.ok ? 100 : 0); if (NET.host && s !== e.nk) { e.nk = s; NET.tell('en', this.list.indexOf(e), R2(e.c), e.ok ? 1 : 0); } this.draw(); } },
  set(k, v) { if (NET.cli) { if (!NET.ap && this.list.some(e => !e.ok && e.k === k && v > e.c)) NET.ask('es', k, v); return; } for (const e of this.list) if (!e.ok && e.k === k && v > e.c) { e.c = v - .001; this.ev(k, .001); } },
  draw() { $('#encs').innerHTML = this.list.length ? '<b>Encomendas</b>' + this.list.map(e => `<li class="${e.ok ? 'ok' : ''}"><span>${esc(e.t)}${e.n > 1 && !e.ok ? ` <i>${Math.floor(e.c)}/${e.n}</i>` : ''}</span><strong>+${e.v}</strong></li>`).join('') : ''; }
};

/* ----- equipamentos comprados para a barca ----- */
const BARCA = {
  cart: null, chick: null,
  outfit() { // o que você comprou aparece no convés
    const L = G.L, u = G.run.up, b = L.boat, add = (fn, x, z, ry = 0) => { const m = make(fn); m.position.set(b.x + x, .02, b.z + z); m.rotation.y = ry; L.boatG.add(m); return m; }; this.cart = null; this.cd = 0; this.shot = false;
    if (u.canhao) { add((b, g) => GOODS.canhao(b, g), -2.2 * BS, -2.3 * BS, Math.PI); L.addCol({ x: b.x - 2.2 * BS, z: b.z - 2.2 * BS, r: .5 }); G.inter.push({ type: 'canhao', x: b.x - 2.2 * BS, z: b.z - 2.3 * BS + .9, X: b.x - 2.2 * BS, Z: b.z - 2.3 * BS, on: true }); }
    if (u.papagaio) { add(b => b.peca('g_poleiro'), 1.4 * BS, 2.2 * BS); const pg = FOLK.papagaio(); pg.root.position.set(b.x + 1.4 * BS, 1.34, b.z + 2.2 * BS); pg.root.rotation.y = Math.PI; L.boatG.add(pg.root); L.anim.push((t, dt) => pg.anim(dt || 0, t)); L.addCol({ x: b.x + 1.4 * BS, z: b.z + 2.2 * BS, r: .25 }); }
    if (u.cozinha) { add((b, g) => GOODS.cozinha(b, g), -1.4 * BS, 2.5 * BS, Math.PI); L.addCol({ x: b.x - 1.4 * BS, z: b.z + 2.5 * BS, r: .5 }); } if (u.carta) { add((b, g) => GOODS.carta(b, g), 3.4 * BS, 2.4 * BS, Math.PI); L.addCol({ x: b.x + 3.4 * BS, z: b.z + 2.4 * BS, r: .45 }); }
    if (u.velame) add(b => b.peca('b_foque'), -4 * BS, 1.9 * BS, -.2);
    if (u.carro) { const m = make((b, g) => GOODS.carro(b, g)); GFX.scene.add(m); this.cart = { m, pos: new V3(b.x - .8, 0, b.z - 6.6), yaw: 0, held: false, by: null, items: [], roll: 0 }; const o = { type: 'carro', on: true, c: this.cart }; Object.defineProperties(o, { x: { get: () => this.cart.pos.x }, z: { get: () => this.cart.pos.z } }); G.inter.push(o); }
  },
  clear() { if (this.cart) { GFX.scene.remove(this.cart.m); this.cart = null; } if (this.chick) { GFX.scene.remove(this.chick.m); this.chick = null; } G.lure = null; },
  useCart() { const c = this.cart, p = G.p; if (c.held) { c.held = false; SND.thud(c.pos, .15); return; } if (c.by) { SND.no(); return G.pop(`${NET.nome(c.by)} está empurrando`, '#c9b98a'); } const it = G.mao(); if (it) return this.load(it); if (NET.cli) return NET.ask('cc', 1); NET.tell('cc', NET.me); this.pega(); },
  pega() { const c = this.cart; c.held = true; SND.click(1); if (!G.run.dicaC) { G.run.dicaC = 1; G.say('Empurrando o carrinho. Aperte E para soltar.', 3.5); } },
  room() { return this.cart.items.reduce((a, i) => a + (i.d.big ? 2 : 1), 0); },
  load(it) { const c = this.cart, p = G.p; if (it.d.obj) { SND.no(); return G.pop('Isso não vale nada. O carrinho é para relíquias', '#c9b98a'); } if (this.room() + (it.d.big ? 2 : 1) > 12) { SND.no(); return G.pop('Carrinho cheio!', '#ff6a5a'); } if (NET.cli) return NET.ask('cg', it.id); NET.tell('cg', it.id); G.arranca(it); this.poe(it); },
  poe(it) { const c = this.cart; it.st = 'carro'; c.items.push(it); c.m.add(it.mesh); this.arrange(); it.mesh.scale.setScalar(it.s * .8); SND.thud(c.pos, .2); SND.coin(c.items.length, c.pos); },
  arrange() { const c = this.cart; let n = 0; for (const i of c.items) { i.mesh.position.set((n % 2 ? .22 : -.22), .42 + Math.floor(n / 6) * .3, -.42 + (Math.floor(n / 2) % 3) * .42); i.mesh.rotation.set(0, n * 1.3, 0); n += i.d.big ? 2 : 1; if (n % 2) n = n; } },
  unload(it) { const c = this.cart; c.items.splice(c.items.indexOf(it), 1); c.m.remove(it.mesh); this.arrange(); },
  parrot() { const p = G.p; if (!G.run.up.papagaio) return; if (this.cd > 0) { SND.no(); return G.pop(`O papagaio volta em ${Math.ceil(this.cd)} s`, '#c9b98a'); } const it = G.mao(); if (!it || it.d.obj) { SND.no(); return G.pop('Segure uma relíquia para o papagaio levar', '#c9b98a'); } if (NET.cli) return NET.ask('pp', it.id); this.manda(it); },
  manda(it, a) { NET.tell('pp', it.id); const p = G.p, w = NET.on && (a || NET.A.get(it.own)), at = w ? w.frente : { x: p.pos.x + G.fwd.x, y: p.Y + 1, z: p.pos.z + G.fwd.z }; G.arranca(it); it.st = 'indo'; this.cd = 40; SND.bats(at); SND.tone(1400, .3, 'square', .1, { to: 900, vib: 20, vibD: .1, at, reach: 12 }); G.puff(at.x, at.y + .6, at.z, '#c42a34', 14); if (NET.perto(at)) G.say('"Encomenda! Encomenda!"', 2.4, 'Papagaio'); if (!NET.cli) G.q.push({ t: 4, f: () => G.deposit(it, 0) }); },
  cannon(o) { if (this.shot) { SND.no(); return G.say('Só tinha uma bala. Orçamento apertado.', 3, 'Caronte'); } if (NET.cli && !NET.ap) return NET.ask('cn'); NET.tell('cn'); this.shot = true; o.on = false; SND.cannon(); G.shake(1); GFX.fx.flash = .6; const b = G.L.boat; for (let i = 0; i < 4; i++) G.puff(b.x - 2.2 * BS, 1.2, b.z - 4.3 - i * .5, i % 2 ? '#ffb040' : '#4a4450', 20, 1); if (!NET.cli) for (const m of G.mons) { m.stun = 10; m.drop(); m.st = 'ronda'; m.path = null; } G.say('BUM! Todos os monstros ficaram tontos por 10 segundos. Corre!', 4.5, 'Caronte'); G.aud(25); },
  throwChick() { const u = G.run.up, p = G.p; if (!u.galinha) return; if (this.chick) return SND.no(); u.galinha--; const w = [p.pos.x + G.fwd.x * .5, p.Y + 1.4, p.pos.z + G.fwd.z * .5, G.fwd.x * 9, 3 + G.fwd.y * 6, G.fwd.z * 9].map(R2); this.solta(...w); NET.ask('gl', ...w); if (NET.host) { NET.tell('gl', NET.me, ...w); NET.gasta(); } UI.slots(); },
  solta(x, y, z, vx, vy, vz) { if (this.chick) GFX.scene.remove(this.chick.m); const m = make((b, g) => GOODS.galinha(b, g)); m.scale.setScalar(1.2); GFX.scene.add(m); this.chick = { m, pos: new V3(x, y, z), v: new V3(vx, vy, vz), t: 11, s: .7 }; SND.chicken({ x, z }); },
  step(dt) {
    this.cd = Math.max(0, (this.cd || 0) - dt); const c = this.cart, L = G.L, p = G.p; if (c) { if (c.held) { const tx = p.pos.x + G.fwd.x / (Math.hypot(G.fwd.x, G.fwd.z) || 1) * 1.35, tz = p.pos.z + G.fwd.z / (Math.hypot(G.fwd.x, G.fwd.z) || 1) * 1.35, ox = c.pos.x, oz = c.pos.z; c.pos.x = damp(c.pos.x, tx, 14, dt); c.pos.z = damp(c.pos.z, tz, 14, dt); c.pos.y = p.Y; L.collide(c.pos, .55, 'p', L.floor(p.pos.x, p.pos.z)); const q = Math.hypot(c.pos.x - ox, c.pos.z - oz); c.roll += q; if (c.roll > 1.6) { c.roll = 0; SND.squeak(c.pos); G.noise(c.pos.x, c.pos.z, 7); p.nz = Math.max(p.nz, .34); } c.yaw += angD(c.yaw, p.yaw) * (1 - Math.exp(-10 * dt)); if (Math.hypot(tx - c.pos.x, tz - c.pos.z) > 1.5 || p.big || G.frog > 0) { c.held = false; } } else if (c.by) { const a = NET.A.get(c.by), q = a && a.c; if (q) { c.pos.x = damp(c.pos.x, q[0], 14, dt); c.pos.z = damp(c.pos.z, q[1], 14, dt); c.yaw += angD(c.yaw, q[2]) * (1 - Math.exp(-12 * dt)); } } c.m.position.set(c.pos.x, L.floor(c.pos.x, c.pos.z), c.pos.z); c.m.rotation.y = c.yaw + Math.PI; for (const i of c.items) i.pos.set(c.pos.x, c.m.position.y + .5, c.pos.z); }
    const k = this.chick; if (k) { k.t -= dt; const P = k.pos, fl = L.floor(P.x, P.z); k.v.y -= 13 * dt; P.addScaledVector(k.v, dt); if (L.collide(P, .2, 'i', P.y)) { k.v.x *= -.4; k.v.z *= -.4; } if (P.y < fl) { P.y = fl; k.v.y = k.v.y < -1.5 ? -k.v.y * .5 : 0; k.v.x *= .6; k.v.z *= .6; } k.m.position.copy(P); k.m.rotation.y += dt * 7; k.m.position.y += Math.abs(Math.sin(k.t * 9)) * .12; if ((k.s -= dt) < 0) { k.s = .75; SND.chicken(P); if (!NET.cli) G.noise(P.x, P.z, 30); } G.lure = { x: P.x, z: P.z }; if (k.t < 0) { G.puff(P.x, P.y + .3, P.z, '#ffd23a', 20); SND.noise(.2, 800, 1, .4, { at: P }); GFX.scene.remove(k.m); this.chick = null; G.lure = null; } }
  }
};

/* ----- mapa de papel (Tab) ----- */
const MAPA = {
  on: false, reset() { this.ex = new Uint8Array(G.L.N); this.rooms = new Set(); this.on = false; this.t = 0; this.cur = null; $('#mapaV').hidden = true; document.body.classList.remove('em-mapa'); },
  see() { // o que você enxerga vira tinta no mapa
    const L = G.L, p = G.p.pos, X = L.gx(p.x), Z = L.gz(p.z); for (let z = Z - 5; z <= Z + 5; z++) for (let x = X - 5; x <= X + 5; x++) { if (!L.in(x, z)) continue; const i = L.i(x, z); if (this.ex[i] || L.c(x, z) === SOLID) continue; if (Math.hypot(x - X, z - Z) < 5.4 && L.los(p.x, p.z, L.wx(x), L.wz(z))) this.ex[i] = 1; }
    const R = L.roomAt(p.x, p.z); if (R && R !== this.cur) { this.cur = R; const id = R.tag + R.x + ',' + R.z; if (!this.rooms.has(id) && R.tag !== 'cais') { this.rooms.add(id); if (SALAS[R.tag]) UI.room(SALAS[R.tag]); ENC.set('sala', this.rooms.size); } } else if (!R) this.cur = null;
  },
  toggle() { this.on = !this.on; $('#mapaV').hidden = !this.on; document.body.classList.toggle('em-mapa', this.on); SND.noise(.2, 3000, .7, .12); if (this.on) this.draw(); },
  step(dt) { if ((this.t -= dt) < 0) { this.t = .22; this.see(); if (this.on) this.draw(); } },
  // faixa de colunas do andar onde você está (o porão também conta como um andar)
  faixa() { const L = G.L, P = G.p.pos; if (L.noPorao && L.noPorao(P.x, P.z)) return [L.por.x0 - 1, L.W]; const f = L.nf > 1 ? L.andar(P.x) : 0; return f ? [L.bx(f) - 1, L.bx(f) + BAND_W + 1] : [0, L.W0]; },
  draw() {
    const c = $('#mapaV'), L = G.L, S = 16, [x0, x1] = this.faixa(), WW = x1 - x0; if (c.width !== WW * S || c.height !== L.H * S) { c.width = WW * S; c.height = L.H * S; } const x = c.getContext('2d'), P = (X, Z) => [(X / CELL + L.W / 2 - x0) * S, (Z / CELL + L.H / 2) * S]; x.fillStyle = '#e6d6b4'; x.fillRect(0, 0, c.width, c.height); const r = RNG(3); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(110,60,40,${r() * .07})`; x.fillRect(r() * c.width, r() * c.height, 20 + r() * 60, 6 + r() * 24); }
    x.fillStyle = 'rgba(40,90,96,.35)'; x.fillRect(0, (L.H - 3) * S, c.width, 3 * S);
    // só o desenho do lugar: chão visto e paredes. Sem portas, sem barca, sem pessoas, sem coisas e sem monstros
    for (let z = 0; z < L.H; z++) for (let i = x0; i < x1; i++) { const q = L.i(i, z); if (!this.ex[q] || L.t[q] !== FLOOR) continue; const X = (i - x0) * S; x.fillStyle = L.kind[q] === 3 ? '#e0a83a' : L.kind[q] === 2 ? '#c79a6a' : L.rdir[q] >= 0 ? '#a08a78' : L.fy[q] ? '#c9b18f' : '#d8c39c'; x.fillRect(X, z * S, S, S); x.fillStyle = '#3a1a24'; for (let k = 0; k < 4; k++) { const a = i + DIRS[k][0], b = z + DIRS[k][1]; if ((L.c(a, b) === SOLID || (L.ew[q] & (1 << k))) && !L.door(i, z, k)) x.fillRect(X + (k === 1 ? S - 1 : -1), z * S + (k === 2 ? S - 1 : -1), k % 2 ? 2.4 : S + 2, k % 2 ? S + 2 : 2.4); } }
    x.textAlign = 'center'; x.font = '700 15px "Grenze Gotisch",serif'; for (const R of [...L.rooms, ...L.inner]) if (R.x + R.w > x0 && R.x < x1 && this.rooms.has(R.tag + R.x + ',' + R.z) && SALAS[R.tag]) { x.fillStyle = '#3a1a24'; x.lineWidth = 3; x.strokeStyle = '#e6d6b4'; const X = (R.x - x0 + R.w / 2) * S, Y = (R.z + R.d / 2) * S + 5; x.strokeText(SALAS[R.tag], X, Y); x.fillText(SALAS[R.tag], X, Y); }
    if (!CARTAV.vendo()) return;
    // Carta viva em uso: mostra os monstros e as pessoas deste andar
    const ok = (X, Z) => { const g = L.gx(X); return g >= x0 && g < x1; };
    for (const m of G.mons) { if (m.sum || !ok(m.pos.x, m.pos.z)) continue; const [a, b] = P(m.pos.x, m.pos.z); x.fillStyle = '#c4202e'; x.beginPath(); x.arc(a, b, 5, 0, 7); x.fill(); x.font = '600 13px "Grenze",serif'; x.fillText(LORE[m.k].n, a, b - 8); }
    const seta = (X, Z, yaw, cor, morto) => { const [a, b] = P(X, Z); x.save(); x.translate(a, b); x.fillStyle = cor; x.strokeStyle = '#2a1018'; x.lineWidth = 2.5; x.beginPath(); if (morto) { x.moveTo(-6, -6); x.lineTo(6, 6); x.moveTo(6, -6); x.lineTo(-6, 6); x.stroke(); } else { x.rotate(-yaw); x.moveTo(0, -11); x.lineTo(7, 8); x.lineTo(0, 4); x.lineTo(-7, 8); x.closePath(); x.stroke(); x.fill(); } x.restore(); };
    for (const f of NET.A.values()) if (f.a && ok(f.pos.x, f.pos.z)) { seta(f.pos.x, f.pos.z, f.yaw, CORES[f.i], f.morto); const [a, b] = P(f.pos.x, f.pos.z); x.font = '600 14px "Grenze",serif'; x.fillStyle = '#2a1018'; x.fillText(f.n, a, b + 22); }
    if (!NET.vendo) seta(G.p.pos.x, G.p.pos.z, G.p.yaw, '#c4202e');
  }
};

/* ----- Carta viva: comprada na banca, mostra no mapa os monstros e as pessoas. 3 usos; depois ela descansa 5 minutos e volta ----- */
const CARTAV = { USOS: 3, DESCANSO: 300, DURA: 12, usos: 3, volta: 0, ate: 0,
  tem() { return !!(G.run && G.run.up.carta); },
  vendo() { return this.tem() && G.t < this.ate; },
  usa() { if (!this.tem()) return false; if (this.volta > G.t) { SND.no(); G.pop(`A Carta viva está descansando. Volta em ${this.falta()}`, '#c9b98a'); return true; } if (this.vendo()) return true; this.usos--; this.ate = G.t + this.DURA; if (this.usos <= 0) { this.usos = this.USOS; this.volta = G.t + this.DURA + this.DESCANSO; } SND.tone(220, .6, 'sine', .15, { to: 660 }); if (!MAPA.on) MAPA.toggle(); else MAPA.draw(); this.hud(); return true; },
  falta() { const s = Math.max(0, Math.ceil(this.volta - G.t)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; },
  hud() { const e = $('#cartaV'); if (!e) return; const on = this.tem() && G.state === 'noite' && !G.port; e.hidden = !on; if (!on) return; e.textContent = this.vendo() ? `Carta viva: mostrando por ${Math.ceil(this.ate - G.t)} s` : this.volta > G.t ? `Carta viva volta em ${this.falta()}` : `Carta viva: ${this.usos} de ${this.USOS} usos (B)`; },
  reset() { this.ate = 0; if (this.volta && G.t !== undefined && this.volta < 0) this.volta = 0; }
};

/* ----- álbum: o que você já achou em todas as partidas ----- */
const ALBUM = {
  d: { it: {}, mo: {}, tot: 0 }, load() { try { const d = JSON.parse(localStorage.getItem('obolo1a') || 'null'); if (d && d.it && d.mo) this.d = d; } catch (e) { } }, save() { try { localStorage.setItem('obolo1a', JSON.stringify(this.d)); } catch (e) { } },
  item(k) { const n = !this.d.it[k]; this.d.it[k] = (this.d.it[k] || 0) + 1; this.save(); return n; }, mon(k) { if (!this.d.mo[k]) { this.d.mo[k] = 1; this.save(); } }, rank() { const t = this.d.tot; return t > 12000 ? 'Lenda do Estige' : t > 6000 ? 'Saqueador de Deuses' : t > 2500 ? 'Pirata Juramentado' : t > 800 ? 'Ladrão de Túmulos' : 'Devedor Novato'; },
  open() { const K = Object.keys(ITEMS).filter(k => !ITEMS[k].off), n = K.filter(k => this.d.it[k]).length, M = Object.keys(LORE), m = M.filter(k => this.d.mo[k]).length; $('#aS').textContent = `${this.rank()}. ${this.d.tot} óbolos em relíquias entregues na vida toda.`; $('#aM').innerHTML = `<h3>Monstros: ${m} de ${M.length}</h3><ul>` + M.map(k => `<li class="${this.d.mo[k] ? '' : 'nao'}"><img alt="" src="${G.faces[k]}"><b>${this.d.mo[k] ? LORE[k].n : 'Desconhecido'}</b><span>${this.d.mo[k] ? LORE[k].regra : 'Você ainda não encontrou.'}</span></li>`).join('') + '</ul>'; $('#aI').innerHTML = `<h3>Relíquias: ${n} de ${K.length}</h3><ul>` + K.map(k => `<li class="${this.d.it[k] ? '' : 'nao'}"><img alt="" src="${G.icons[k]}"><b>${this.d.it[k] ? esc(ITEMS[k].n) : '???'}</b>${this.d.it[k] ? `<span>×${this.d.it[k]}</span>` : ''}</li>`).join('') + '</ul>'; $('#album').showModal(); }
};
