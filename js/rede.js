'use strict';
/* ===== Jogo em grupo: 2 a 4 pessoas com a mesma página aberta e o código da sala (js/sala.js) =====
   O computador de quem cria a sala (o capitão) comanda monstros, relíquias, portas e tempo.
   Os outros mandam pedidos (ask) e copiam o resultado (tell). Tudo viaja no "estado" de cada pessoa:
   uma lista numerada de avisos (q) que só anda quando o outro lado confirma, então nada se perde. */
const R2 = v => Math.round(v * 100) / 100 || 0, I2 = v => Math.round(v * 100) || 0;
const CORES = ['#ff7a66', '#5fe0cc', '#ffc23d', '#c79aff'], META = [1, 1, 1.6, 2.2, 2.8], LIMITE = 4, VER = 6;
const limpa = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '').trim().slice(0, n).replace(/[\ud800-\udbff]$/, '');
const nums = a => Array.isArray(a) && a.every(v => typeof v === 'number' && isFinite(v));
const lista = A => A.length < 2 ? A[0] || '' : A.slice(0, -1).join(', ') + ' e ' + A[A.length - 1];

/* ----- o boneco que os outros veem ----- */
function boneco(i, rr) {
  const r = ROUPA.de(rr), root = new THREE.Group(), body = new THREE.Group(), [C, C2] = ROUPA.cor(r, i), B = '#efe3cb'; root.add(body);
  const leg = s => { const g = new THREE.Group(); g.position.set(s * .11, .6, 0); body.add(g); part(g, b => ROUPA.perna(b, r, s)); return g; }, lL = leg(-1), lR = leg(1);
  part(body, (b, g) => ROUPA.corpoD(b, g, r, C, C2));
  const head = new THREE.Group(); head.position.set(0, 1.26, .01); body.add(head);
  part(head, (b, g) => { b.peca(r.cab === 'abobora' ? 'bo_pescoco' : 'bo_cara', 0, 0, 0, 0, 0, 0, [i % 2 ? -1 : 1, 1, 1], { g, jit: 0 }); ROUPA.cabD(b, g, r, i, C, C2); });
  const arm = s => { const g = new THREE.Group(); g.position.set(s * .25, 1.13, 0); body.add(g); part(g, b => ROUPA.braco(b, r, s, C, B)); return g; }, aL = arm(-1), aR = arm(1);
  const luz = new THREE.Group(); luz.position.set(-.03, -.5, .15); aL.add(luz); peca3(luz, 'bo_lanterna');
  const fogo = peca3(luz, 'bo_chama'), hand = new THREE.Group(); hand.position.set(.03, -.5, .18); aR.add(hand); let wand = part(hand, (b, g) => { }), colo = new THREE.Group(); colo.position.set(0, .78, .5); body.add(colo);
  const frog = new THREE.Group(); root.add(frog); frog.visible = false; peca3(frog, 'bo_sapo');
  let w = 0, k = 0; const B_ = {
    root, hand, colo, get wand() { return wand; }, arma(k) { hand.remove(wand); wand = part(hand, (b, g) => { const P = (GRIP[k] || GRIP.varinha).p; for (const q of [b, g]) { q.push(0, 0, 0, Math.PI); q.push(-P[0], -P[1], -P[2]); } (ARTE[k] || ARTE.varinha)(b, g, 1); b.pop(); b.pop(); g.pop(); g.pop(); }); }, anim(dt, s) { // s: velocidade, agachado, olhar, sapo, morto, mãos
      frog.visible = !!s.frog; body.visible = !s.frog; w += s.real * dt * 2.1; k = damp(k, Math.min(1, s.real / 3), 9, dt); const c = s.cr ? 1 : 0, q = Math.sin(w * 1.75) * k; if (s.frog) { frog.position.y = Math.abs(Math.sin(w * 1.3)) * .22 * k; return; }
      if (s.morto) { root.rotation.order = 'YXZ'; root.rotation.x = damp(root.rotation.x, -1.5, 5, dt); body.position.y = -.05; lL.rotation.x = .2; lR.rotation.x = -.15; aL.rotation.set(-2.6, 0, .4); aR.rotation.set(-2.9, 0, -.5); head.rotation.set(0, .5, 0); return; } root.rotation.x = 0;
      body.position.y = damp(body.position.y, -c * .24 + Math.abs(Math.cos(w * 1.75)) * .045 * k + (s.ar ? .06 : 0), 14, dt); body.rotation.x = damp(body.rotation.x, c * .34 + k * .07, 10, dt); lL.rotation.x = q * .85 - c * .55; lR.rotation.x = -q * .85 - c * .55; lL.position.y = lR.position.y = .6; head.rotation.x = clamp(-s.pitch, -.7, .7) - body.rotation.x * .8; head.rotation.z = Math.sin(w * .9) * .05 * k;
      aL.rotation.x = damp(aL.rotation.x, s.big ? -1.15 : s.lan ? -1.0 - s.pitch * .3 + q * .1 : q * .7, 11, dt); aR.rotation.x = damp(aR.rotation.x, s.big ? -1.15 : s.item ? -1.05 : s.grito ? -2.6 : s.golpe ? -2.3 : -.55 - q * .5, s.golpe ? 30 : 11, dt); aL.rotation.z = s.big ? .12 : 0; aR.rotation.z = s.big ? -.12 : 0; luz.rotation.x = -aL.rotation.x - body.rotation.x; luz.visible = !s.big; fogo.visible = !!s.lan; wand.visible = !s.item && !s.big;
    }
  };
  B_.arma('varinha'); return B_;
}

class Amigo {
  constructor(id, i, n) { this.id = id; this.i = i; this.n = n; this.pos = new V3(); this.fwd = new V3(0, 0, -1); this.cam = new THREE.PerspectiveCamera(72, 1.78, .1, 100); this.cam.rotation.order = 'YXZ'; this.v = boneco(i); this.yaw = this.pitch = this.Y = 0; this.f = 4; this.nz = this.real = 0; this.hp = 100; this.held = null; this.h = 0; this.novo = true; this.passo = 0; this.lamp = { x: 0, y: 0, z: 0, c: new THREE.Color('#ffb868'), k: 3.6, on: false }; this.rx = 0; this.ack = 0; }
  get lan() { return !!(this.f & 1); } get shine() { return !!(this.f & 2); } get safe() { return !!(this.f & 68) || this.morto || !!this.sumiu; } get frog() { return !!(this.f & 16); } get aboard() { return !!(this.f & 128); } get rico() { return G.items.some(i => i.own === this.id && i.st === 'mao' && !i.d.obj); } get frente() { return { x: this.pos.x + this.fwd.x * .7, y: this.Y + 1, z: this.pos.z + this.fwd.z * .7 }; }
  recebe(d) {
    const n = limpa(d.n, 14); if (n) this.n = n; const p = d.p; if (nums(p) && p.length > 9 && p[10] === NET.fase) { const a = this.a = this.a || {}; a.x = p[0] / 100; a.z = p[1] / 100; a.Y = p[2] / 100; a.yaw = p[3] / 100; a.pitch = clamp(p[4] / 100, -1.5, 1.5); this.f = p[5]; this.hp = clamp(p[6], 0, 100); this.nz = p[7] / 100; this.h = p[8]; this.real = clamp(p[9] / 10, 0, 9); if (p[11] > 0) this.cam.aspect = clamp(p[11] / 100, .4, 4); this.ak = p[12] | 0; }
    if (d.r && typeof d.r === 'object') { const k = JSON.stringify(ROUPA.de(d.r)); if (k !== this.rk) { this.rk = k; this.veste(JSON.parse(k)); } }
    this.c = nums(d.c) && d.c.length === 3 ? d.c : null;
  }
  veste(r) { const o = this.v, dentro = !!o.root.parent; if (this.held && this.held.mesh.parent) this.held.mesh.parent.remove(this.held.mesh); this.held = null; if (dentro) GFX.scene.remove(o.root); this.v = boneco(this.i, r); this.akV = null; this.v.root.visible = o.root.visible; this.v.root.rotation.x = o.root.rotation.x; if (dentro) GFX.scene.add(this.v.root); }
  entra() { this.a = null; this.novo = true; this.morto = !!(G.run && G.run.mortos && this.id in G.run.mortos); this.held = null; this.h = 0; this.f = 4; this.v.root.rotation.x = 0; GFX.scene.add(this.v.root); this.v.root.visible = false; G.L.lamps.push(this.lamp); }
  sai() { GFX.scene.remove(this.v.root); if (this.tag) this.tag.remove(); this.tag = null; if (G.L) { const i = G.L.lamps.indexOf(this.lamp); if (i >= 0) G.L.lamps.splice(i, 1); } }
  step(dt) {
    const a = this.a, r = this.v.root; if (!a || !G.L) return; if (this.novo || Math.hypot(a.x - this.pos.x, a.z - this.pos.z) > 6) { this.pos.set(a.x, 0, a.z); this.Y = a.Y; this.yaw = a.yaw; this.pitch = a.pitch; this.novo = false; } else if (!this.morto) { this.pos.x = damp(this.pos.x, a.x, 15, dt); this.pos.z = damp(this.pos.z, a.z, 15, dt); this.Y = damp(this.Y, a.Y, 15, dt); this.yaw += angD(this.yaw, a.yaw) * (1 - Math.exp(-16 * dt)); this.pitch = damp(this.pitch, a.pitch, 16, dt); }
    const fora = !!(this.f & 64); r.visible = !fora; r.position.set(this.pos.x, this.Y, this.pos.z); r.rotation.y = this.yaw + Math.PI; const c = this.cam; c.position.set(this.pos.x, this.Y + (this.f & 8 ? .95 : 1.62), this.pos.z); c.rotation.set(this.pitch, this.yaw, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(true); c.getWorldDirection(this.fwd);
    const it = this.h ? NET.item(this.h) : null, w = it && it.st === 'mao' && it.own === this.id && !this.frog ? it : null; if (w !== this.held) { const o = this.held; if (o && o.st === 'mao' && o.mesh.parent) o.mesh.parent.remove(o.mesh); this.held = w; } if (w && !w.mesh.parent) { (w.d.big ? this.v.colo : this.v.hand).add(w.mesh); w.mesh.position.set(0, w.d.big ? 0 : -.06, w.d.big ? 0 : .06); w.mesh.rotation.set(0, 0, 0); w.mesh.scale.setScalar(w.d.big ? w.s * .85 : w.s * .7); w.halo.visible = false; if (w.beam) w.beam.visible = false; }
    const ak = ARMAK[this.ak] || 'varinha'; if (ak !== this.akV) { this.akV = ak; this.v.arma(ak); } this.v.anim(dt, { golpe: this.f & 4096, real: this.real, cr: this.f & 8, pitch: this.pitch, frog: this.frog, morto: this.morto, lan: this.lan, big: (w && w.d.big) || this.f & 2048, item: w, grito: this.f & 512, ar: this.f & 1024 });
    const l = this.lamp; l.on = this.lan && !fora && !this.morto && !this.frog; l.x = this.pos.x + this.fwd.x * 1.7; l.z = this.pos.z + this.fwd.z * 1.7; l.y = this.Y + 1.7;
    if (this.real > .6 && !(this.f & 1096) && !this.morto) { this.passo += this.real * dt; if (this.passo > (this.real > 5 ? 2.3 : 1.75)) { this.passo = 0; const at = { x: this.pos.x, z: this.pos.z }; SND.passoDe(at, this.real > 5); } }
  }
}

const NET = {
  room: undefined, faz: null, run0: null, recado: '', me: null, on: false, host: false, cli: false, ap: false, mon: null, A: new Map(), est: 'fora', nick: '', i: 0, fase: 0, j: 0, sq: 0, out: [], ecos: [], sn: 0, fundo: 0, rel: 0,

  // ---------- conexão ----------
  liga() {
    try { this.nick = limpa(localStorage.getItem('obolo1apelido'), 14); } catch (e) { } this.room = SALA.pode() ? SALA : null; if (this.room) SALA.onPeers(() => this.menu()); this.menu();
  },
  // capitão: abre a sala, mostra o código e só depois vai para o porto
  async abreSala(run) { if (!this.room || this.faz) return; const m = this.faz = { k: 'abrindo' }; this.recado = ''; this.menu(); try { await SALA.abre(); if (this.faz !== m) return; m.k = 'aberta'; this.run0 = run; this.me = SALA.eu; this.pres({ v: VER, n: this.nick || 'Devedor', cap: 1, sala: this.me, st: 'noite', qt: 1 }); } catch (e) { if (this.faz !== m) return; this.faz = null; this.recado = RECADO[e && e.motivo] || RECADO.semservidor; } this.menu(); if (m.k === 'aberta') $('#gAberta .copia').focus(); },
  vaiPorto() { if (!this.faz || this.faz.k !== 'aberta') return; const r = this.run0; this.faz = this.run0 = null; this.cria(r); },
  // amigo: acha a sala pelo código e pede para entrar
  async entraSala(cod) { if (!this.room || this.faz) return; const m = this.faz = { k: 'entrando' }; this.recado = ''; this.menu(); try { const cap = await SALA.entra(cod); if (this.faz !== m) return; this.faz = null; this.me = SALA.eu; return this.entra(cap); } catch (e) { if (this.faz !== m) return; this.faz = null; this.recado = RECADO[e && e.motivo] || RECADO.naoabriu; } this.menu(); },
  gente() { if (!this.host) return SOLO; const C = []; if (!G.dead) C.push(EU); for (const a of this.A.values()) if (!a.morto && a.a) C.push(a); return C.length ? C : SOLO; }, quem(T) { return T.eu ? this.me : T.id; }, vivos() { return [...this.A.values()].filter(a => !a.morto && a.a && !a.sumiu); },
  item(id) { for (const i of G.items) if (i.id === id) return i; return null; }, perto(p, r = 22) { return !this.on || Math.hypot(p.x - G.p.pos.x, p.z - G.p.pos.z) < r; }, nome(id) { if (id === this.me) return 'Você'; const a = this.A.get(id); return a ? a.n : 'Alguém'; }, cor(id) { const a = this.A.get(id); return CORES[a ? a.i : this.i]; },
  setNick(s) { this.nick = limpa(s, 14); try { localStorage.setItem('obolo1apelido', this.nick); } catch (e) { } },
  pres(o) { if (this.room) try { const q = this.room.presence(o); if (q && q.catch) q.catch(e => { if (e && e.code === 'invalid_argument') console.warn('rede:', e.message); }); } catch (e) { } },
  zera() { for (const a of this.A.values()) a.sai(); this.A.clear(); this.out = []; this.ecos = []; this.sq = 0; this.P0 = null; this.mon = null; this.fundo = 0; this.segura = false; this.n = 1; this.somem = 0; this.vendo = false; document.body.classList.remove('assiste', 'em-grupo'); $('#turma').textContent = $('#conversa').textContent = ''; },
  cria(run) { this.zera(); this.on = this.host = true; this.cli = false; this.est = 'dentro'; this.i = 0; this.cap = this.me; this.susto = G.opt.susto; TITLE.stop(); G.clear(); document.body.classList.add('em-grupo'); if (run) { G.run = run; this.meta(); HUB.hub(); } else { HUB.wipe(); G.newRun(); this.meta(); HUB.bless(true); } },
  entra(id) { this.zera(); this.cap = id; this.est = 'pedindo'; this.j = Math.floor(Math.random() * 1e6); this.rx = 0; this.manda(); this.menu(); },
  sair() { const e = this.on; this.recado = ''; if (this.faz) { this.faz = this.run0 = null; SALA.fecha(); } if (this.est === 'fora') return; this.zera(); this.on = this.host = this.cli = false; this.est = 'fora'; this.fase = 0; this.pres({ sala: null, cap: null, st: null, qt: null, ac: null, a: null, q: null, m: null, w: null, s: null, p: null, c: null, j: null }); SALA.fecha(); return e; },
  cai(t) { const e = this.sair(); if (G.state === 'mini') MINI.close(); if (e) { G.unlock(); TITLE.start(); } else this.recado = t; UI.toast(t); this.menu(); },
  meta() { if (this.host) G.run.quota = Math.round(QUOTA(G.run.tier) * META[this.A.size + 1] / 50) * 50; },
  conta() { const r = G.run; return { tier: r.tier, nivel: r.nivel || 1, ultimo: r.ultimo || '', night: r.night, wallet: r.wallet, quota: r.quota, bless: r.bless, up: r.up, seed: r.seed, total: r.total, mortos: r.mortos || {} }; },
  aberta() { return G.port && (G.state === 'noite' || G.state === 'menu') && G.L; },

  // ---------- avisos confiáveis ----------
  tell(...e) { if (!this.host || !this.A.size) return; this.poe(e); }, ask(...e) { if (this.cli) this.poe(e); }, poe(e) { this.out.push(JSON.parse(JSON.stringify([++this.sq, ...e]))); },
  fila() { const Q = []; let n = 0; for (const e of this.out) { const b = JSON.stringify(e).length + 1; if (n + b > 2000 && Q.length) break; n += b; Q.push(e); } return Q; },
  manda() {
    if (!this.room || this.est === 'fora') return; const o = { v: VER, n: this.nick || 'Devedor', sala: this.host ? this.me : this.cap, q: this.fila(), p: this.eu(), c: null, r: ROUPA.minha() }, c = BARCA.cart; if (c && c.held) o.c = [R2(c.pos.x), R2(c.pos.z), R2(c.yaw)];
    if (this.host) { const ac = [...this.A.values()].map(f => [f.id, f.ini, f.i, f.j, f.rx]); const now = performance.now(); this.ecos = this.ecos.filter(e => now - e.t < 1500); let n = 0; const s = []; for (let i = this.ecos.length - 1; i >= 0 && n < 700; i--) { const e = this.ecos[i].e; n += JSON.stringify(e).length; s.unshift(e); } Object.assign(o, { cap: 1, st: this.aberta() ? 'porto' : 'noite', qt: this.A.size + 1, ac, s, w: [this.fase, R2(G.time || 0)], m: G.mons.map(m => [I2(m.pos.x), I2(m.pos.z), I2(m.yaw % TAU), m.bits(), Math.round(m.speed * 10)]) }); } else Object.assign(o, { j: this.j, a: this.rx });
    this.pres(o);
  },
  eu() { // o que os outros sabem de você
    const p = G.p; if (!this.on || !p || !G.L) return null; if (G.dead) { if (this.pp) this.pp[5] = 32; return this.pp; } const h = G.mao(), fora = G.state === 'mini' && !MINI.live; return this.pp = [I2(p.pos.x), I2(p.pos.z), I2(p.Y), I2(p.yaw % TAU), I2(p.pitch), (G.lan ? 1 : 0) | (G.shine ? 2 : 0) | (G.safe ? 4 : 0) | (p.crouch > .5 ? 8 : 0) | (G.frog > 0 ? 16 : 0) | (fora ? 64 : 0) | (G.aboard ? 128 : 0) | (p.scream > 3 ? 512 : 0) | (p.y > .05 ? 1024 : 0) | (BARCA.cart && BARCA.cart.held ? 2048 : 0) | (p.swing > 0 ? 4096 : 0), Math.round(clamp(p.hp / p.max) * 100), I2(p.nz), h ? h.id || 0 : 0, Math.round((G.real || 0) * 10), this.fase, I2(innerWidth / innerHeight), Math.max(0, ARMAK.indexOf(G.armaK()))];
  },
  // ---------- um passo da rede (roda antes do jogo) ----------
  tick(dt) {
    if (this.est === 'fora' || !this.room) return; this.le(); if (this.est === 'fora') return; const now = performance.now();
    if (this.host) { for (const a of [...this.A.values()]) if (a.sumiu && now - a.sumiu > 9000) this.saiu(a, 'caiu'); else if (a.ack >= this.sq || a.ack !== a.ackV) { a.ackV = a.ack; a.ackT = now; } else if (now - a.ackT > 30000) { SALA.tira(a.id); this.saiu(a, 'caiu'); } const m = Math.min(...[...this.A.values()].map(a => a.ack)); if (this.A.size) while (this.out.length && this.out[0][0] <= m) this.out.shift(); else this.out = []; } else if (this.somem && now - this.somem > (this.est === 'pedindo' ? 4000 : 12000)) return this.cai('O capitão saiu. A sala fechou.');
    if (this.on && G.L) { this.diferencas(); for (const a of this.A.values()) a.step(dt); this.tela(dt); } if ((this.rel += dt) > .062) { this.rel = 0; this.manda(); }
  },
  le() {
    const P = this.room.peers(); if (P === this.P0) return; this.P0 = P; const V = new Map(), now = performance.now(); for (const p of P) { if (p.sameTab) this.me = p.peer; else if (p.kind === 'viewer' && p.presence && p.presence.v === VER) V.set(p.peer, p.presence); }
    if (this.host) {
      this.cap = this.me; for (const [id, d] of V) { let a = this.A.get(id); if (a && (d.sala !== this.me || d.j !== a.j)) { this.saiu(a); a = null; } if (!a) { if (d.sala !== this.me || !this.aberta() || this.A.size >= LIMITE - 1) continue; a = this.aceita(id, d); } a.sumiu = 0; a.recebe(d); a.ack = Math.max(a.ack, d.a | 0); this.ouve(d.q, a, e => this.trata(PEDIDOS, a, e)); }
      for (const a of this.A.values()) if (!V.has(a.id) && !a.sumiu) a.sumiu = now; return;
    }
    const d = V.get(this.cap); if (!d) { if (!this.somem) this.somem = now; const a = this.A.get(this.cap); if (a && !a.sumiu) a.sumiu = now; return; } this.somem = 0; if (!d.cap) return this.cai('O capitão fechou a sala.'); const G4 = Array.isArray(d.ac) ? d.ac.filter(Array.isArray) : [], ac = G4.find(c => c[0] === this.me); this.espera = d.st === 'porto' ? (d.qt >= LIMITE ? 'cheia' : 'entrando') : 'noite';
    if (this.est === 'pedindo') { if (!ac || ac[3] !== this.j) return this.menu(); this.est = 'dentro'; this.on = this.cli = true; this.rx = ac[1] - 1; this.i = ac[2] & 3; this.sq = 0; this.out = []; document.body.classList.add('em-grupo'); } else if (!ac || ac[3] !== this.j) return this.cai('Você saiu da sala.');
    const ids = new Set([this.cap, ...G4.map(c => c[0])]); ids.delete(this.me); for (const id of ids) { let a = this.A.get(id); const q = V.get(id); if (!a) { if (!q) continue; a = new Amigo(id, id === this.cap ? 0 : G4.find(c => c[0] === id)[2] & 3, limpa(q.n, 14) || 'Devedor'); this.A.set(id, a); if (G.L && G.p) a.entra(); } if (q) { a.recebe(q); a.sumiu = 0; } else if (!a.sumiu) a.sumiu = now; } for (const a of [...this.A.values()]) if (!ids.has(a.id)) { a.sai(); this.A.delete(a.id); }
    const k = ac[4] | 0; while (this.out.length && this.out[0][0] <= k) this.out.shift(); this.ouve(d.q, this, e => this.trata(AVISOS, null, e)); if (this.est !== 'dentro' || !this.on) return;
    const w = d.w; if (nums(w) && w[0] === this.fase && G.L && !G.port) { if (Math.abs(G.time - w[1]) > .6) G.time = w[1]; if (Array.isArray(d.m)) d.m.forEach((m, i) => { const M = G.mons[i]; if (M && nums(m) && m.length > 4) M.alvo = { x: m[0] / 100, z: m[1] / 100, y: m[2] / 100, f: m[3], s: m[4] / 10 }; }); if (Array.isArray(d.s)) for (const e of d.s) if (Array.isArray(e) && e[0] > this.fundo) { this.fundo = e[0]; try { this.toca(e); } catch (x) { console.error('rede som', e[1], x); } } }
  },
  ouve(q, o, fn) { if (Array.isArray(q)) for (const e of q) if (Array.isArray(e) && e[0] === o.rx + 1) { o.rx++; fn(e); } },
  trata(T, a, e) { const f = Object.prototype.hasOwnProperty.call(T, e[1]) && T[e[1]]; if (!f) return; if (!a) { const c = CONTAS[e[1]]; if (c !== undefined) { e = e.slice(); e[c + 2] = contaDe(e[c + 2]); if (e[1] === 'fi') e[2] = lucroDe(e[2]); } } const q = this.ap; this.ap = true; try { a ? f(a, ...e.slice(2)) : f(...e.slice(2)); } catch (x) { console.error('rede', e[1], x); } this.ap = q; },
  aceita(id, d) { const us = [...this.A.values()].map(a => a.i), a = new Amigo(id, [1, 2, 3].find(i => !us.includes(i)), limpa(d.n, 14) || 'Devedor'); a.j = d.j; a.ini = this.sq + 1; a.ack = this.sq; this.A.set(id, a); this.meta(); a.entra(); this.tell('bv', id, this.conta(), this.fase); if (this.A.size > 1) this.tell('rn', this.conta()); UI.toast(`${a.n} entrou no grupo.`); SND.pick(1); HUB.save(); UI._m = null; if (G.L && G.L.goods) G.L.tags(); return a; },
  saiu(a, k) { for (const it of G.items) if (it.own === a.id && it.st === 'mao') { G.pousa(it, a.pos.x, a.Y + .8, a.pos.z, 0, 1, 0, 0); this.tell('sl', it.id, a.id, ...this.vet(it)); } const c = BARCA.cart; if (c && c.by === a.id) { c.by = null; this.tell('cc', 0, R2(c.pos.x), R2(c.pos.z), R2(c.yaw)); } if (G.L) G.L.inter.forEach((o, i) => { if (o.oc === a.id) { o.oc = null; this.tell('oc', i, 0); } }); a.sai(); this.A.delete(a.id); if (G.port) { this.meta(); UI._m = null; } this.tell('sa', a.n); this.tell('rn', this.conta()); UI.toast(k ? `${a.n} perdeu a conexão.` : `${a.n} saiu do grupo.`); },
  vet(it) { return [R2(it.pos.x), R2(it.pos.y), R2(it.pos.z), R2(it.vel.x), R2(it.vel.y), R2(it.vel.z), R2(it.mesh.rotation.y)]; },
  // portas, baús e carrinho: avisa o que mudou desde a última vez
  diferencas() {
    const L = G.L, c = BARCA.cart; if (this.host) for (const it of G.items) if (it.anun) { it.anun = 0; this.tell('sw', it.id, it.k, R2(it.pos.x), R2(it.pos.y), R2(it.pos.z), it.val, R2(it.vel.x), R2(it.vel.y), R2(it.vel.z), it.rest ? 1 : 0); } if (this.host) L.doors.forEach((d, i) => { const k = (d.w ? 1 : 0) | (d.lock ? 2 : 0) | (d.dir < 0 ? 4 : 0) | (d.fast ? 8 : 0); if (d.nk !== undefined && d.nk !== k && ((d.nk ^ k) & 3)) this.tell('pt', i, k); d.nk = k; }); L.inter.forEach((o, i) => { const k = o.on ? 1 : 0; if (o.nk !== undefined && o.nk !== k) { this.tell('in', i, k); this.ask('in', i, k); } o.nk = k; });
    if (c) { if (this.segura && !c.held) { const v = [R2(c.pos.x), R2(c.pos.z), R2(c.yaw)]; this.tell('cc', 0, ...v); this.ask('cc', 0, ...v); } this.segura = c.held; }
  },
  entrou() { if (!this.on) return; for (const a of this.A.values()) { a.sai(); a.entra(); } this.pp = null; this.vendo = false; this.segura = false; this.certo = 0; this.nr = 0; document.body.classList.remove('assiste'); $('#assiste').hidden = true; },
  // quem caiu na noite volta vivo e de graça quando o grupo chega ao porto, então toda fase começa com todos de pé
  abreFase(k, ...x) { if (!this.on) return; if (this.host) { G.run.mortos = {}; this.fase++; this.tell(k, this.fase, this.conta(), ...x); } },
  hash() { const K = Object.keys(ITEMS); let h = G.L.doors.length * 7 + G.L.inter.length * 131 + G.mons.length * 17; for (const i of G.items) h = (h * 33 + K.indexOf(i.k) * 7 + Math.round(i.pos.x * 4) + Math.round(i.pos.z * 4) * 3 + i.val) % 2147483647; return h; },

  // ---------- relíquias ----------
  soltou(it) { if (!this.on) return; it.own = null; if (this.ap && this.cli) return; const v = this.vet(it); this.tell('sl', it.id, this.me, ...v); this.ask('sl', it.id, ...v); },
  furta(a) { let b = null; for (const i of G.items) if (i.own === a.id && i.st === 'mao' && !i.d.obj && (!b || i.d.big || (!b.d.big && i.val > b.val))) b = i; return b; },
  pede(it) { if (it.ped > performance.now()) return; it.ped = performance.now() + 1500; this.ask('pg', it.id); },
  nasce(k, x, y, z, val) { const it = { k, d: ITEMS[k], val, pos: new V3(x, y, z), vel: new V3(), rest: true, mesh: new THREE.Object3D() }; setTimeout(() => this.ask('sw', k, R2(x), R2(y), R2(z), val, R2(it.vel.x), R2(it.vel.y), R2(it.vel.z), it.rest ? 1 : 0), 0); return it; },
  ruido(x, z, r) { if (G.port || (r < 12 && G.t < this.nr)) return; if (!G.mons.some(m => m.k === 'lobisomem' && Math.hypot(m.pos.x - x, m.pos.z - z) < r + 2)) return; this.nr = G.t + .3; this.ask('ru', R2(x), R2(z), Math.round(r)); },
  gasta(k) { this.ask('gs', k); if (this.host) this.tell('rn', this.conta()); },
  ocupa(o, v) { if (!this.on || !o) return; const i = G.L.inter.indexOf(o); if (i < 0) return; o.oc = v ? this.me : null; this.tell('oc', i, v ? this.me : 0); this.ask('oc', i, v); },
  morreu(k) { if (!this.on) return; const p = G.p, A = [...p.bag, p.big].filter(Boolean); p.big = null; p.bag = p.bag.map(() => null); A.forEach((it, i) => { swapMat(it.mesh, false); const a = i * 2.4; G.pousa(it, p.pos.x, p.Y + .8, p.pos.z, Math.sin(a) * 1.6, 2, Math.cos(a) * 1.6, a); this.soltou(it); }); G.view(); UI.slots(); if (this.pp) this.pp[5] = 32; this.tell('mo', this.me, k); this.ask('mo', k); if (this.host) { (G.run.mortos = G.run.mortos || {})[this.me] = 0; this.tell('rn', this.conta()); } this.vendo = false; }, // sem avisar a lista, ninguém conseguia reviver o capitão
  caiuAmigo(id, k) { const a = this.A.get(id); if (!a) return; a.morto = true; const L = LORE[k]; G.say(k === 'tempo' ? `${a.n} ficou para trás.` : `${a.n} já era. Obra de: ${L ? L.n : 'azar'}.`, 4.5); SND.fimMedo(.6); },

  // ---------- fim da noite ----------
  sino() { if (this.cli) return this.ask('si'); this.bate(); },
  bate() { const v = G.cargo.reduce((a, i) => a + i.val, 0), F = this.vivos().filter(a => !a.aboard).map(a => a.n); if (!G.dead && !G.aboard) F.push(this.nick || 'O capitão'); SND.bell(); this.tell('be'); if (this.certo > G.t) return this.fim('partiu'); this.certo = G.t + 7; this.anuncia(`${v} óbolos a bordo. ${F.length ? lista(F) + (F.length > 1 ? ' ainda estão lá fora. ' : ' ainda está lá fora. ') : ''}Toque de novo para zarpar.`); },
  anuncia(t) { G.say(t, 5, 'Caronte'); this.tell('dz', t); },
  amanhece() { this.fim((!G.dead && G.aboard) || this.vivos().some(a => a.aboard) ? 'partiu' : 'tempo'); },
  fim(how) { // só o capitão fecha a conta
    if (!this.host || G.state === 'fim' || G.state === 'menu') return; const run = G.run; if (how === 'partiu' && !G.stats.sustos && G.cargo.length) ENC.ev('ileso'); const sum = G.cargo.reduce((a, i) => a + i.val, 0), fee = how === 'partiu' ? 0 : Math.round(sum * .2), bonus = ENC.bonus || 0, trato = TRATO.fecha(sum), net = Math.max(0, sum - fee + bonus + trato), fora = []; if (G.dead || !G.aboard) fora.push(this.nick || 'O capitão'); for (const a of this.A.values()) if (a.morto || !a.aboard) fora.push(a.n); run.wallet += net; run.total += net;
    if (!this.vivos().length && (G.dead || !G.aboard)) G.run.mortos = {}; const L = { how, sum, fee, bonus, trato, net, nivel: run.nivel || 1, bio: G.bio, night: run.night, fora: how === 'partiu' ? fora : [], list: G.cargo.slice(-100).map(i => [i.k, i.val]) }; if (how === 'partiu') run.nivel = (run.nivel || 1) + 1; run.night++; this.tell('fi', L, this.conta()); this.fecha(L);
  },
  fecha(L) { if (G.state === 'mini') MINI.close(); G.state = 'fim'; ZOMB.end(); ALBUM.d.tot += L.net; ALBUM.save(); G.run.last = { ...L, cause: L.how === 'tempo' ? 'tempo' : 'grupo', list: L.list.map(([k, v]) => ({ k, v, n: ITEMS[k].n })) }; document.body.classList.remove('assiste'); $('#assiste').hidden = true; G.unlock(); HUB.result(); },

  // ---------- quem morreu assiste ----------
  morto(dt) {
    const c = GFX.cam, p = G.p; if (this.host) { G.relogio(dt); if (G.state !== 'noite') return; } else G.relogio(dt); G.tg = null; G.gaze = G.fear = 0; const V = this.vivos();
    if (G.deadT < 4) { c.position.y = damp(c.position.y, p.Y + .25, 5, dt); c.rotation.z = damp(c.rotation.z, 1.25, 4, dt); GFX.fx.fade = smooth(1.6, 3.6, G.deadT); if (G.dead === 'gorgona') GFX.fx.stone = 1; }
    else { if (!this.vendo) { this.vendo = true; $('#morte').hidden = true; document.body.classList.add('assiste'); if (G.vm) G.vm.visible = false; G.lan = false; GFX.fx.stone = GFX.fx.frog = 0; p.pitch = -.25; } GFX.fx.fade = damp(GFX.fx.fade, 0, 3, dt); const T = V.find(a => a.id === this.ver) || V[0]; $('#assiste').hidden = false; $('#assiste').textContent = T ? `Você assiste ${T.n}. ${V.length > 1 ? 'Clique para trocar. ' : ''}Peça para alguém falar com Caronte, ou espere a volta ao porto.` : 'Todo mundo caiu.';
      if (T) { this.ver = T.id; p.pos.copy(T.pos); p.Y = T.Y; const fx = -Math.sin(p.yaw) * Math.cos(p.pitch), fz = -Math.cos(p.yaw) * Math.cos(p.pitch); let D = 2.9; while (D > .5 && !G.L.los(T.pos.x, T.pos.z, T.pos.x - fx * (D + .3), T.pos.z - fz * (D + .3))) D -= .25; c.position.set(T.pos.x - fx * D, T.Y + 1.65 - Math.sin(p.pitch) * D, T.pos.z - fz * D); c.rotation.set(p.pitch, p.yaw, 0); c.fov = 66; c.updateProjectionMatrix(); c.updateMatrixWorld(true); c.getWorldDirection(G.fwd); Object.assign(SND.ear, { x: c.position.x, z: c.position.z, yaw: p.yaw }); } }
    G.world(dt); BARCA.step(dt); G.fx(dt); UI.tick(dt); if (this.host && !G.port && G.deadT > 4.5 && !V.length && ![...this.A.values()].some(a => a.sumiu && !a.morto)) this.fim('morto');
  },
  troca() { const V = this.vivos(); if (!this.vendo || V.length < 2) return; this.ver = V[(V.findIndex(a => a.id === this.ver) + 1) % V.length].id; SND.click(1); },
  // dentro do quadro ou do fliperama: o mundo dos outros continua
  atras(dt) { G.t += dt; G.fila(dt); G.relogio(dt); if (G.state !== 'mini' && G.state !== 'noite') return; G.gaze = G.fear = 0; G.world(dt); BARCA.step(dt); G.fx(dt); UI.tick(dt); },

  // ---------- sons e falas dos monstros ----------
  // barulho sem lugar é só de quem está neste computador (o capitão levando dano, por exemplo): não vai para os outros
  eco(n, a) { if (n === 'noise' && !(a[4] && 'at' in a[4])) return; const m = this.mon, f = v => v === m.pos ? '@' : v && typeof v === 'object' ? ('at' in v ? { ...v, at: f(v.at) } : 'x' in v ? { x: R2(v.x), z: R2(v.z) } : null) : typeof v === 'number' ? R2(v) : v; this.ecos.push({ t: performance.now(), e: [++this.sn, n, m.i, ...a.map(f)] }); if (this.ecos.length > 40) this.ecos.shift(); },
  toca(e) {
    const m = G.mons[e[2]], n = e[1]; if (!m || !m.alvo) return; const at = { x: m.alvo.x, z: m.alvo.z }, f = v => v === '@' ? at : v && typeof v === 'object' ? ('at' in v ? { ...v, at: f(v.at) } : v) : v, a = e.slice(3).map(f); if (n === 'say') { if (this.perto(at)) G.say(limpa(a[0], 160), clamp(+a[1] || 3, 1, 8), limpa(a[2] || 'Locutor do além', 30)); } else if (n === 'pop') { if (this.perto(at)) UI.pop(limpa(a[0], 90), /^#[0-9a-f]{6}$/i.test(a[1]) ? a[1] : undefined); } else if (n === 'puff') { if (nums(a.slice(0, 3)) && this.perto(at, 40)) G.puff(a[0], a[1], a[2], /^#[0-9a-f]{6}$/i.test(a[3]) ? a[3] : '#ffffff', clamp(a[4] | 0, 1, 40), a[5]); } else if (SONS.includes(n) && (n !== 'sting' || this.perto(at))) SND[n](...a);
  },

  // ---------- tela: nomes, grupo e conversa ----------
  tela(dt) {
    const c = GFX.cam, W = innerWidth, Hh = innerHeight, v = this.vv || (this.vv = new V3()), jogo = G.state === 'noite'; for (const a of this.A.values()) { if (!a.tag) { a.tag = document.createElement('div'); a.tag.innerHTML = '<q></q><b></b>'; a.tag.style.setProperty('--c', CORES[a.i]); $('#nomes').append(a.tag); } const t = a.tag, d = Math.hypot(a.pos.x - c.position.x, a.pos.z - c.position.z); v.set(a.pos.x, a.Y + (a.morto ? .7 : a.frog ? .75 : a.f & 8 ? 1.75 : 2.05), a.pos.z).project(c); const on = jogo && a.a && !(a.f & 64) && v.z < 1 && d < 30 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 && G.L.los(c.position.x, c.position.z, a.pos.x, a.pos.z); t.hidden = !on; if (!on) continue; t.style.transform = `translate(-50%,-100%) translate(${Math.round((v.x * .5 + .5) * W)}px,${Math.round((.5 - v.y * .5) * Hh)}px) scale(${clamp(1.15 - d / 34, .5, 1.05).toFixed(2)})`; const q = t.firstChild, b = t.lastChild; if (b.textContent !== a.n) b.textContent = a.n; const f = a.fala && a.fala.ate > performance.now() ? a.fala.t : ''; if (q.textContent !== f) q.textContent = f; }
    if ((this.tt = (this.tt || 0) - dt) > 0) return; this.tt = .25; const L = [{ n: this.nick || 'Você', i: this.i, hp: G.dead ? 0 : Math.round(clamp(G.p.hp / G.p.max) * 100), s: G.dead ? 'caiu' : '' }, ...[...this.A.values()].map(a => ({ n: a.n, i: a.i, hp: a.morto ? 0 : a.hp, s: a.sumiu ? 'sem sinal' : a.morto ? 'caiu' : a.frog ? 'virou sapo' : a.f & 64 ? 'no quadro' : a.arm >= 0 ? 'no armário' : !G.port && a.aboard ? 'na barca' : '' }))], k = JSON.stringify(L) + G.port + G.state; if (k === this.tk) return; this.tk = k; const T = $('#turma'); T.textContent = ''; for (const o of L) { const li = document.createElement('li'); li.style.setProperty('--c', CORES[o.i]); if (o.s === 'caiu') li.className = 'caiu'; const b = document.createElement('b'), s = document.createElement('span'), h = document.createElement('i'); b.textContent = o.n; s.textContent = o.s; h.style.width = o.hp + '%'; li.append(b, s, h); T.append(li); } if (G.port && this.host && this.A.size < LIMITE - 1) { const li = document.createElement('li'); li.className = 'nota'; li.textContent = this.A.size ? `Ainda cabe gente. Código da sala: ${SALA.codigo}. Dá para entrar enquanto vocês estão no porto.` : `Código da sala: ${SALA.codigo}. Seus amigos entram por “Jogar em grupo”, enquanto você está no porto.`; T.append(li); }
  },
  abrePapo() { const i = $('#papo'); i.hidden = false; i.value = ''; for (const k in KEY) KEY[k] = false; i.focus(); }, fechaPapo(m) { const i = $('#papo'), t = limpa(i.value, 90); i.hidden = true; i.blur(); if (m && t) { this.fala(this.me, t); this.tell('ch', this.me, t); this.ask('ch', t); } },
  fala(id, t) { t = limpa(t, 90).replace(/‹/g, '<'); if (!t) return; const a = this.A.get(id); if (a) a.fala = { t, ate: performance.now() + 6000 }; const li = document.createElement('li'), b = document.createElement('b'), P = $('#conversa'); b.textContent = a ? a.n : this.nick || 'Você'; b.style.color = this.cor(id); li.append(b, ' ' + t); P.append(li); while (P.children.length > 5) P.firstChild.remove(); setTimeout(() => li.remove(), 12000); SND.click(a ? 2 : 0); },

  // ---------- tela do grupo: criar sala, mostrar o código, entrar com código ----------
  abre() { UI.show('grupo'); this.recado = ''; $('#gNick').value = this.nick; this.menu(); },
  menu() {
    if ($('#grupo').hidden) return; const r = this.room, f = this.faz && this.faz.k, ped = this.est === 'pedindo', ocupado = !!f || ped, sv = HUB.load('obolo1c'), T = (q, t) => { const e = $(q); if (e.textContent !== t) e.textContent = t; };
    $('#gIni').hidden = f === 'aberta'; $('#gAberta').hidden = f !== 'aberta'; $('#gCria').disabled = $('#gEntra').disabled = $('#gCont').disabled = !r || ocupado; $('#gNick').disabled = $('#gCod').disabled = ocupado; $('#gCont').hidden = !sv; if (sv) T('#gCont', `Continuar o contrato do grupo (noite ${Math.min(sv.night, NIGHTS)}, ${sv.wallet} óbolos)`); T('#gVolta', ocupado ? 'Cancelar' : 'Voltar');
    if (f === 'aberta') { const c = $('#gMeu'); if (c.value !== SALA.codigo) c.value = SALA.codigo; const e = SALA.peers().length - 1; return T('#gS', e > 0 ? `${e > 1 ? e + ' amigos já estão esperando' : '1 amigo já está esperando'}. Vá para o porto e ${e > 1 ? 'eles entram' : 'ele entra'}.` : 'A sala está aberta. Mande o código e vá para o porto.'); }
    T('#gS', !r ? RECADO.navegador : f === 'abrindo' ? 'Abrindo a sala…' : f === 'entrando' ? 'Procurando a sala…' : ped ? (this.espera === 'noite' ? 'O grupo ainda não está no porto. Você entra sozinho assim que eles chegarem lá.' : this.espera === 'cheia' ? 'A sala está cheia. Você entra se alguém sair.' : 'Entrando…') : this.recado);
  },
  copia(b) {
    const t = SALA.codigo, x = b.dataset.t || (b.dataset.t = b.textContent), diz = v => { b.textContent = v; clearTimeout(this.cpT); this.cpT = setTimeout(() => b.textContent = x, 2200); }; let ok = false; if (!t) return;
    // dentro da página do itch.io o jeito novo de copiar é bloqueado, então vai primeiro pelo jeito antigo
    const a = document.createElement('textarea'); a.value = t; a.readOnly = true; a.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch (e) { } a.remove(); b.focus();
    if (ok) return diz('Copiado'); const nao = () => diz('Copie à mão'); try { navigator.clipboard.writeText(t).then(() => diz('Copiado'), nao); } catch (e) { nao(); }
  }
};
const RECADO = {
  codigo: 'O código tem 8 letras e números, assim: ABCD-2345. Confira e tente de novo.',
  semsala: 'Não achei essa sala. Confira o código com quem criou. Cada sala nova tem um código novo.',
  semservidor: 'Não consegui falar com o servidor que junta os jogadores. Confira a internet e tente de novo.',
  naoabriu: 'A conexão direta entre os dois computadores não abriu. Tente de novo ou use outra internet, como a do celular.',
  versao: 'Vocês estão com versões diferentes do jogo. Atualizem a página, os dois.',
  navegador: 'Este navegador não abre conexão direta com outros jogadores. Tente no Chrome, no Edge ou no Firefox.'
};
/* ----- o contrato que o capitão manda, sempre conferido: vem da rede, então nada de confiar ----- */
const CONTAS = { bv: 1, po: 1, nt: 1, rn: 0, fi: 1, fg: 0 }, temK = (o, k) => Object.prototype.hasOwnProperty.call(o, k), deNum = (v, a, b, d = a) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d, deObj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const contaDe = r => {
  r = deObj(r); const o = { tier: deNum(r.tier, 0, 9999), nivel: deNum(r.nivel, 1, 9999), ultimo: typeof r.ultimo === 'string' && temK(BIOMES, r.ultimo) ? r.ultimo : '', night: deNum(r.night, 1, 99), wallet: deNum(r.wallet, -1e9, 1e9, 0), quota: deNum(r.quota, 0, 1e9), bless: {}, up: G.ups(deObj(r.up)), seed: deNum(r.seed, 0, 4294967295), total: deNum(r.total, 0, 1e9), mortos: {}, navio: NAVIO.de(r.navio), sorteio: null, caca: {} };
  const b = deObj(r.bless), m = deObj(r.mortos), c = deObj(r.caca), s = deObj(r.sorteio); for (const k in BLESS) if (temK(b, k) && b[k]) o.bless[k] = deNum(b[k], 1, 99); for (const k of Object.keys(m).slice(0, 12)) o.mortos[k] = deNum(m[k], 0, 99); for (const k of Object.keys(c).slice(0, 12)) o.caca[k] = deNum(c[k], 0, 1e6); if (typeof s.k === 'string' && temK(BIOMES, s.k)) o.sorteio = { n: deNum(s.n, 0, 99), k: s.k }; return o;
};
const lucroDe = L => { L = deObj(L); const n = k => deNum(L[k], -1e9, 1e9, 0); return { how: ['partiu', 'tempo', 'morto'].includes(L.how) ? L.how : 'morto', sum: n('sum'), fee: n('fee'), bonus: n('bonus'), trato: n('trato'), net: n('net'), nivel: deNum(L.nivel, 1, 9999), bio: typeof L.bio === 'string' && temK(BIOMES, L.bio) ? L.bio : G.bio, night: deNum(L.night, 1, 99), fora: (Array.isArray(L.fora) ? L.fora : []).slice(0, 4).map(v => limpa(v, 14)).filter(Boolean), list: (Array.isArray(L.list) ? L.list : []).slice(0, 100).filter(x => Array.isArray(x) && typeof x[0] === 'string' && temK(ITEMS, x[0])).map(x => [x[0], deNum(x[1], 0, 1e6)]) }; };
const SOLO = [EU];

/* ----- pedidos que chegam ao capitão (a: quem pediu) ----- */
const PEDIDOS = {
  pg(a, id) { const it = NET.item(id); if (!it || a.morto || !['mundo', 'barca', 'carro'].includes(it.st)) return NET.tell('ng', a.id, id); if (it.fake) { G.kill(it); return NET.tell('mi', a.id); } NET.tell('pg', id, a.id); G.entrega(it, a.id); },
  sl(a, id, ...v) { const it = NET.item(id); if (!it || it.own !== a.id || !nums(v) || v.length < 7) return; G.pousa(it, ...v); NET.tell('sl', id, a.id, ...v); }, av(a, id, f) { const it = NET.item(id); if (it && it.own === a.id && f > 0) G.damage(it, clamp(f, 0, 3), a.frente); },
  sw(a, k, x, y, z, val, vx, vy, vz, r) { if (!Object.prototype.hasOwnProperty.call(ITEMS, k) || !nums([x, y, z, val, vx, vy, vz])) return; const it = G.spawn(k, x, y, z, clamp(Math.round(val), 1, 400)); if (!r) { it.rest = false; it.vel.set(vx, vy, vz); it.nofrag = 1; } },
  ar(a) { G.stash(a); }, pt(a, i) { const d = G.L.doors[i]; if (d) G.openDoor(d, 'eu', a); }, in(a, i, v) { const o = G.L.inter[i]; if (o) { o.on = !!v; } }, oc(a, i, v) { const o = G.L.inter[i]; if (!o || (o.oc && o.oc !== a.id)) return; o.oc = v ? a.id : null; NET.tell('oc', i, v ? a.id : 0); },
  ec(a, k, n, x) { ENC.ev(k, clamp(+n || 0, 0, 40), x); }, es(a, k, v) { ENC.set(k, clamp(+v || 0, 0, 99)); }, ru(a, x, z, r) { if (nums([x, z, r])) G.noise(x, z, clamp(r, 0, 40)); }, gr(a) { G.berro(a); }, ht(a, i, x, z, k) { const m = G.mons[i]; if (m && nums([x, z])) m.hit({ x, z }, clamp(+k || 1, .2, 2)); },
  fe(a, ...v) { if (!nums(v) || v.length < 6) return; NET.tell('fe', a.id, ...v); G.faisca(...v); }, gl(a, ...v) { if (!nums(v) || v.length < 6 || !G.run.up.galinha || BARCA.chick) return; G.run.up.galinha--; NET.tell('gl', a.id, ...v); NET.gasta(); BARCA.solta(...v); },
  cn(a) { const o = G.inter.find(o => o.type === 'canhao'); if (o) BARCA.cannon(o); }, pp(a, id) { const it = NET.item(id); if (it && it.own === a.id && !(BARCA.cd > 0) && G.run.up.papagaio) BARCA.manda(it, a); }, cg(a, id) { const it = NET.item(id), c = BARCA.cart; if (!it || !c || it.own !== a.id || BARCA.room() + (it.d.big ? 2 : 1) > 12) return; NET.tell('cg', id); G.arranca(it); BARCA.poe(it); },
  cc(a, v, ...p) { const c = BARCA.cart; if (!c) return; if (v) { if (c.by || c.held) return; c.by = a.id; NET.tell('cc', a.id); } else if (c.by === a.id) { c.by = null; if (nums(p) && p.length > 2) { c.pos.x = p[0]; c.pos.z = p[1]; c.yaw = p[2]; } NET.tell('cc', 0, R2(c.pos.x), R2(c.pos.z), R2(c.yaw)); } },
  si() { if (!G.port) NET.bate(); }, cm(a, k) { if (G.port && Object.prototype.hasOwnProperty.call(SHOP, k)) PORTO.amigo(k, a); }, gs(a, k) { const u = G.run.up; if (['ambrosia', 'moeda'].includes(k) && u[k] > 0) { u[k]--; NET.gasta(); UI.slots(); } }, tp(a, s) { EVT.next += clamp(+s || 0, 0, 45); }, fr() { G.stats.sustos++; },
  mo(a, k) { if (a.morto || G.port) return; NET.tell('mo', a.id, k); NET.caiuAmigo(a.id, k); (G.run.mortos = G.run.mortos || {})[a.id] = 0; NET.tell('rn', NET.conta()); }, rv(a, id, k, v) { if (typeof id === 'string' && typeof k === 'string') REV.paga(id, k, +v, a); }, bn(a, k) { if (Object.prototype.hasOwnProperty.call(BLESS, k) && !G.run.bless[k]) { G.run.bless[k] = 1; NET.tell('rn', NET.conta()); } }, ch(a, t) { t = limpa(t, 90); NET.fala(a.id, t); NET.tell('ch', a.id, t); }, hs(a, f, h) { if (f === NET.fase && h !== NET.conf) NET.tell('mm', a.id); }
};
/* ----- avisos que chegam aos amigos ----- */
const AVISOS = {
  bv(id, run, fase) { if (id !== NET.me) return SND.pick(1); G.run = { ...run, up: G.ups(run.up), met: {} }; NET.fase = fase; TITLE.stop(); G.dead = null; G.startPort(false); UI.toast('Você entrou no grupo. Tudo que alguém compra vale para todos.'); }, po(f, run, first) { NET.fase = f; G.run = { ...run, up: G.ups(run.up), met: G.run ? G.run.met : {} }; G.startPort(!!first); },
  nt(f, run, bio, susto, n) { NET.n = clamp(n | 0, 1, LIMITE); NET.fase = f; NET.fundo = 0; NET.susto = susto; G.run = { ...run, up: G.ups(run.up), met: G.run.met }; if (!BIOMES[bio]) return; SND.bell(); G.startNight(bio); NET.ask('hs', f, NET.conf); }, mm(id) { if (id === NET.me) NET.cai('Seu navegador montou um mapa diferente do capitão. Usem todos o Chrome ou todos o Edge.'); },
  rn(run) { const m = G.run.met, l = G.run.last; G.run = { ...run, up: G.ups(run.up), met: m, last: l }; UI._m = null; UI.slots(); if (G.L && G.L.goods) G.L.tags(); }, pg(id, who) { const it = NET.item(id); if (!it) return; it.ped = 0; if (who === NET.me) { it.own = who; G.guarda(it); } else G.entrega(it, who); }, ng(id, n) { if (id !== NET.me) return; const it = NET.item(n); if (it) it.ped = 0; SND.no(); }, mi(id) { if (id === NET.me) ZOMB.scare('mimico') || G.pop('Era de mentira!', '#c9b98a'); },
  sl(id, who, ...v) { const it = NET.item(id); if (it && who !== NET.me && nums(v)) G.pousa(it, ...v); }, ps(id, x, y, z) { const it = NET.item(id); if (!it || it.st !== 'mundo') return; it.pos.set(x, y, z); it.vel.set(0, 0, 0); it.rest = true; it.mesh.rotation.x = 0; }, vl(id, val, x, y, z) { const it = NET.item(id); if (!it) return; const d = it.val - val; it.val = val; SND.crash({ x, z }); G.puff(x, y + .3, z, '#efe2c0', 9); if (NET.perto({ x, z }, 9)) G.pop(`−${d}`, '#ff6a5a'); UI.slots(); },
  fm(id, q) { const it = NET.item(id); if (!it) return; if (q) { SND.crash(it.pos); G.puff(it.pos.x, it.pos.y + .3, it.pos.z, '#efe2c0', 9); if (it.own === NET.me || NET.perto(it.pos, 9)) G.pop(`${it.d.n} virou caco!`, '#ff6a5a'); } G.kill(it); }, sw(id, k, x, y, z, val, vx, vy, vz, r) { const it = G.spawn(k, x, y, z, val); it.id = id; if (!r) { it.rest = false; it.vel.set(vx, vy, vz); } },
  ida(ids) { for (const id of ids) { const it = NET.item(id); if (it) { G.arranca(it); it.st = 'indo'; } } }, dp(id, i, last) { const it = NET.item(id); if (it) G.deposit(it, i, !!last); }, bd(id, x, y, z) { const it = NET.item(id); if (!it) return; it.pos.set(x, y, z); it.vel.set(0, 0, 0); G.pousouNaBarca(it); it.mesh.position.copy(it.pos); },
  pt(i, k) { const d = G.L.doors[i]; if (!d) return; const w = k & 1, L = !!(k & 2), at = { x: d.X, z: d.Z }, era = d.w; if (d.lock && !L) { SND.jackpot(); SND.bell(); G.quip('cofre'); GFX.fx.flash = .4; } d.lock = L; d.dir = k & 4 ? -1 : 1; d.fast = !!(k & 8); d.w = w; if (era !== w) w && !d.fast ? SND.creak(at) : SND.slam(at); }, in(i, v) { const o = G.L.inter[i]; if (o) o.on = !!v, o.nk = v; }, oc(i, w) { const o = G.L.inter[i]; if (o) o.oc = w || null; },
  en(i, c, ok) { const e = ENC.list[i]; if (!e) return; e.c = c; if (ok && !e.ok) { e.ok = 1; ENC.bonus += e.v; SND.jackpot(); G.pop(`Encomenda cumprida: +${e.v}`, '#5fe0cc'); } ENC.draw(); }, rb(id, i, who) { const it = NET.item(id), m = G.mons[i]; if (!it || !m) return; G.arranca(it); m.agarra(it); }, dn(id, n, k, x, z) { if (id === NET.me) G.hurt(n, k, { x, z }); }, sp(id) { if (id === NET.me && !G.dead && !G.frog) G.toad(); },
  gr(id) { const a = NET.A.get(id); if (a) G.berro(a); }, fe(id, ...v) { if (id !== NET.me && nums(v)) G.faisca(...v); }, gl(id, ...v) { if (id !== NET.me && nums(v)) BARCA.solta(...v); }, cn() { const o = G.inter.find(o => o.type === 'canhao'); if (o) BARCA.cannon(o); }, pp(id) { const it = NET.item(id); if (it) BARCA.manda(it); }, cg(id) { const it = NET.item(id); if (it && BARCA.cart) { G.arranca(it); BARCA.poe(it); } },
  cc(w, ...p) { const c = BARCA.cart; if (!c) return; if (w === NET.me) { c.by = null; BARCA.pega(); } else if (w) { c.by = w; c.held = false; } else { c.by = null; if (nums(p) && p.length > 2 && !c.held) { c.pos.x = p[0]; c.pos.z = p[1]; c.yaw = p[2]; } } }, be() { SND.bell(); }, dz(t) { G.say(limpa(t, 160), 5, 'Caronte'); },
  cm(k, who, R) { const o = G.L && G.L.goods && G.L.goods.find(g => g.k === k); if (o) PORTO.comprou(o.o, R, who === NET.me); }, mo(id, k) { if (id !== NET.me) NET.caiuAmigo(id, k); }, ev(k, d) { if (EVS[k]) { EVT.aviso = null; EVT.comeca(k, clamp(+d || 30, 1, 200)); } }, ea(k, d) { if (EVS[k]) EVT.avisa(k, clamp(+d || 30, 1, 200)); }, ef(k) { if (EVT.ativo && EVT.ativo.k === k) EVT.acaba(); }, vv(id, k) { REV.voltou(id, k); }, fi(L, run) { G.run = { ...run, up: G.ups(run.up), met: G.run.met }; NET.fecha(L); }, fg(run) { G.run = { ...run, up: G.ups(run.up), met: {} }; HUB.over(); }, ch(id, t) { if (id !== NET.me) NET.fala(id, t); }, sa(n) { UI.toast(`${limpa(n, 14)} saiu do grupo.`); }
};
/* ----- o que os monstros "tocam" no capitão também toca nos amigos ----- */
const SONS = ['growl', 'howl', 'scrape', 'hiss', 'bones', 'laugh', 'violin', 'sing', 'sob', 'knock', 'hoof', 'neigh', 'thud', 'sting', 'noise', 'crash'];
{ let fundo = 0; for (const n of SONS) { const f = SND[n]; SND[n] = function (...a) { if (!NET.host || !NET.mon) return f.apply(this, a); if (!fundo) NET.eco(n, a); fundo++; try { return f.apply(this, a); } finally { fundo--; } }; } }
/* ----- na pausa, o capitão vê o código da sala para chamar mais alguém ----- */
{ const p0 = UI.pause.bind(UI); UI.pause = function (on, quiet) { if (on) { const m = NET.on && NET.host && !!SALA.codigo; $('#pSala').hidden = !m; if (m) $('#pCod').textContent = SALA.codigo; } return p0(on, quiet); }; }
