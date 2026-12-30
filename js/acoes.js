'use strict';
/* ===== Ações novas: escadas, esconderijos, quebrar objetos ===== */
Object.assign(G, {
  mao() { const p = this.p; return p.big || (p.arma ? null : p.bag[p.sel]); },
  quebra(it, meu) { const P = it.pos.clone(); if (meu) { this.pop(`${it.d.n} quebrou!`, '#efe2c0'); if (RND() < .18) this.quip('quebra'); } this.puff(P.x, P.y + .3, P.z, it.d.frag > 1.5 ? '#c9d4dc' : '#8a6a4a', 16, 1); this.shake(.06); it.caco = 1; this.kill(it); if (it.hid) { const h = this.spawn(it.hid.k, P.x, P.y + .35, P.z, it.hid.v); h.rest = false; h.vel.set(RND.range(-1, 1), 3.2, RND.range(-1, 1)); h.nofrag = 1; SND.pick(1); if (meu) this.pop('Tinha uma relíquia escondida dentro!', '#ffc23d'); this.aud(8); } UI.slots(); },
  abre(o) { if (!o.on) return; if (this.frog > 0) return SND.croak(); if (o.lock) { if (o.oc && o.oc !== NET.me) { SND.no(); return this.pop(`${NET.nome(o.oc)} está mexendo nele`, '#c9b98a'); } if (this.p.big) { SND.no(); return this.pop('Largue o que está nas mãos primeiro (G)', '#ff6a5a'); } return MINI.start(o, o.lock); } o.on = false; if (o.kind === 'porta') SND.creak({ x: o.X, z: o.Z }); else { SND.creak({ x: o.X, z: o.Z }); SND.noise(.25, 900, 2, .2, { at: { x: o.X, z: o.Z } }); } this.noise(o.X, o.Z, 4); this.aud(2); if (!NET.cli) this.abriu(o, null); else if (!o.its.length && !o.fake) this.vazio(); },
  vazio() { this.pop(RND.pick(['Vazio. Só tinha poeira.', 'Nada aqui. Nem uma meia.', 'Vazio! Alguém chegou antes.', 'Só uma traça. Ela pediu licença.', 'Nada. Só um bilhete: "volte mais tarde".', 'Vazio. Mas cheira a queijo.']), '#c9b98a'); },
  abriu(o, a) { // quem manda (capitão ou sozinho) solta o que estava escondido
    // o que estava escondido fica no lugar dele, à mostra, para a pessoa pegar (a gaveta da cômoda traz o item junto)
    const f = new V3(Math.sin(o.ry), 0, Math.cos(o.ry)), puxa = o.kind === 'comoda' ? .38 : 0; let n = 0;
    for (const id of o.its) { const it = this.items.find(i => i.id === id); if (!it || it.st !== 'dentro') continue; this.q.push({ t: o.kind === 'comoda' ? .32 : .2, f: () => { if (it.st !== 'dentro' || !this.items.includes(it)) return; const P = it.pos; this.pousa(it, P.x + f.x * puxa, P.y + .02, P.z + f.z * puxa, 0, 0, 0, it.mesh.rotation.y); it.vel.set(0, 0, 0); it.rest = true; it.nofrag = 1; if (NET.on) { NET.tell('sl', it.id, NET.me, ...NET.vet(it)); NET.tell('ps', it.id, it.pos.x, it.pos.y, it.pos.z); } } }); n++; }
    o.its = [];
    if (o.fake) { if (a) NET.tell('mi', a.id); else this.q.push({ t: .28, f: () => ZOMB.scare(o.kind === 'porta' ? 'porta' : 'bau') || this.pop('Era só uma pegadinha!', '#c9b98a') }); }
    else if (!n && !a) this.vazio();
  },
  // venceu o cofre ou as runas: destranca para todos, abre e o capitão solta um prêmio a mais
  destranca(o) { if (!o || !o.lock) return; o.lock = null; if (o.cad) o.cad.visible = false; const i = this.L.inter.indexOf(o); if (NET.cli) NET.ask('dt', i); else this.premio(o); NET.tell('dt', i); this.abre(o); },
  premio(o) { const f = new V3(Math.sin(o.ry), 0, Math.cos(o.ry)), S = Object.keys(ITEMS).filter(k => !ITEMS[k].big && !ITEMS[k].off && !ITEMS[k].un && !ITEMS[k].obj && ITEMS[k].v[1] >= 40), k = RND.pick(S), v = ITEMS[k].v, P = o.ins; this.q.push({ t: .45, f: () => { const it = this.spawn(k, P.x + f.x * .25, P.y + .15, P.z + f.z * .25, Math.round(RND.range(v[0], v[1]) * this.L.B.mult * (1 + this.run.tier * .22))); it.rest = false; it.vel.set(f.x * 1.2, 2.2, f.z * 1.2); it.nofrag = 1; SND.pick(2); } }); this.aud(10); },
  sobe(o) {
    const d = o.dest, p = this.p; if (!d) { SND.no(); return this.pop('A escada desabou. Ache outra.', '#c9b98a'); } if (BARCA.cart && BARCA.cart.held) { BARCA.cart.held = false; this.pop('O carrinho não sobe escada', '#c9b98a'); }
    this.grab = null; UI.ring(0); GFX.fx.fade = 1; p.pos.set(d.x, 0, d.z); p.Y = this.L.floor(d.x, d.z); p.vy = 0; p.vel.set(0, 0, 0); p.yaw = d.yaw; p.pitch = 0; for (let i = 0; i < 5; i++) this.q.push({ t: i * .13, f: () => SND.step(false) });
    MAPA.cur = null; UI.card(andarNome(d.f), o.up ? `Você subiu. Esta casa tem ${this.L.nf} andares` : 'Você desceu a escada'); if (!this.run['dicaAndar']) { this.run.dicaAndar = 1; this.q.push({ t: 1.2, f: () => this.say('Monstro não sobe escada. Mas cada andar tem os seus.', 4.2) }); }
  }
});
// pedidos novos que chegam ao capitão
PEDIDOS.dt = (a, i) => { const o = G.L && G.L.inter[i]; if (!o || !o.lock) return; o.lock = null; if (o.cad) o.cad.visible = false; NET.tell('dt', i); G.premio(o); };
AVISOS.dt = i => { const o = G.L && G.L.inter[i]; if (o) { o.lock = null; if (o.cad) o.cad.visible = false; } };
{ const pin = PEDIDOS.in; PEDIDOS.in = function (a, i, v) { const o = G.L && G.L.inter[i]; const era = o && o.on; pin(a, i, v); if (o && o.type === 'esconde' && era && !v) G.abriu(o, a); }; const afm = AVISOS.fm; AVISOS.fm = function (id, q) { const it = NET.item(id); if (it && it.d.obj && q) { SND.crash(it.pos); G.puff(it.pos.x, it.pos.y + .3, it.pos.z, '#8a6a4a', 14, 1); if (NET.perto(it.pos, 9)) UI.pop(`${it.d.n} quebrou!`, '#efe2c0'); return G.kill(it); } afm(id, q); }; }

// escada sem carregamento (andares.js)
{ const st = G.step; G.step = function (dt) { st.call(this, dt); ESCADA.step(dt); }; }
{ const st2 = G.step; G.step = function (dt) { st2.call(this, dt); if ((this._cvT = (this._cvT || 0) - dt) < 0) { this._cvT = .25; CARTAV.hud(); if (MAPA.on && CARTAV.ate && this.t > CARTAV.ate - .3 && this.t < CARTAV.ate + .5) MAPA.draw(); } }; }
// tela de zarpar (hub.js) também aparece para quem entra pelo grupo
{ const sn = G.startNight; G.startNight = function (bio) { const vem = this.port || this.state === 'menu' || this.state === 'fim'; if (vem && !(ZARPA.on)) ZARPA.show(); const r = sn.call(this, bio); if (ZARPA.on) ZARPA.ate = Math.max(ZARPA.ate, performance.now() + 700); return r; }; }
