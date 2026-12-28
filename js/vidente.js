'use strict';
/* ===== Cabine da vidente na barca, bola de cristal e assombrações =====
   A velha Sibila mostra pela bola o que os amigos (e os monstros) estão vendo.
   Dali dá para puxar alguém de volta para a barca, mandar uma bênção ou aprontar um susto.
   Quem morre em grupo vira assombração: possui quadros, portas e objetos para assustar os vivos. */

SHOP.vidente = { n: 'Cabine da vidente', d: 'No porão da barca, a velha Sibila mostra na bola de cristal o que os amigos e os monstros veem. Dali você puxa alguém de volta para a barca, ajuda ou apronta', p: 140, max: 1, q: 'barca' };
GOODS.vidente = (b, g) => b.peca('g_cristal', 0, 0, 0, 0, 0, 0, 1, { g });

const VELHA = (c = {}) => { // Sibila: corcunda, xale roxo, coque grisalho e um nariz que entra na sala antes dela
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const cor = (h, k) => new THREE.Color(h).multiplyScalar(k), XA = { tinta: cor(c.xa || '#4a2060', 2) }, XA2 = { tinta: cor(c.xa2 || '#6a3090', 1.15) }, CA = { tinta: cor(c.ca || '#cfc8c0', 1.1) };
  peca3(body, 'velha_corpo'); peca3(body, 'velha_xale', 0, 0, 0, XA);
  const head = peca3(body, 'velha_cabeca', 0, 1.38, .1); peca3(head, 'velha_cabelo', 0, 0, 0, CA); head.rotation.x = .35;
  const mao = []; for (const s of [-1, 1]) { const l = s > 0 ? 'e' : 'd', m = peca3(body, 'velha_mao_' + l, s * .26, 1.08, .05); peca3(m, 'velha_manga_' + l, 0, 0, 0, XA2); mao.push(m); }
  return { root, anim(dt, t, fala) { body.position.y = Math.sin(t * 1.3) * .012; head.rotation.y = Math.sin(t * .6) * .3; head.rotation.z = Math.sin(t * .9) * .06; head.rotation.x = .35 + (fala ? Math.sin(t * 11) * .06 : 0); mao.forEach((m, i) => { m.rotation.z = Math.sin(t * 1.7 + i * Math.PI) * .18; m.rotation.x = Math.cos(t * 1.7 + i * Math.PI) * .12; }); } };
};

const VID = {
  on: false, alvo: 0, cd: {}, hc: {}, CD: { tp: 40, cura: 30, susto: 10 },
  monta() { // chamado pelo BARCA.outfit quando a cabine foi comprada: a Sibila mora no quartinho do porão
    const L = G.L; this.on = false; this.cd = {}; this.hc = {}; this.esconde(null); if (!L.por) return; const C = PORAO.P(L, 15.6, 2.0), X = C.x, Z = C.z;
    const v = VELHA(); v.root.position.set(X, .02, Z - .95); L.root.add(v.root); this.velha = v; L.anim.push((t, dt) => v.anim(dt || .016, t, this.fala > 0)); this.cab = v.root;
    const bola = this.bola = make((bb, gg) => { bb.cyl(.07, .12, .08, GOLD, 0, -.21, 0, 0, 0, 0, 10); bb.tor(.11, .022, GOLD, 0, -.16, 0, 1.57, 0, 0, TAU, 4, 14); gg.k = 1.4; gg.sph(.16, '#a77cff', 0, 0, 0); gg.k = 2.6; gg.sph(.06, '#f0e4ff', .03, .04, .05); }); bola.position.set(X, 1.06, Z); L.root.add(bola); L.anim.push(t => { const s = 1 + Math.sin(t * 2.3) * .04 + (this.on ? .12 : 0); bola.scale.setScalar(s); bola.rotation.y = t * .7; });
    this.ix = { x: X, z: Z + 1.5 }; G.inter.push({ type: 'vidente', x: X, z: Z + 1.5, X, Z, on: true }); this.fala = 0;
  },
  // ---------- quem a bola pode mostrar ----------
  visoes() { const V = NET.on ? NET.vivos().filter(a => a.a).map(a => ({ k: 'a', a, n: a.n })) : []; G.mons.forEach((m, i) => { if (m.sum || m.pos.x > 9000 || !m.v || !(m.v.root.visible || this.oculto === m.v.root)) return; V.push({ k: 'm', m, i, n: (LORE[m.k] && LORE[m.k].n) || 'Um monstro' }); }); return V; },
  abre() { if (G.frog > 0) return SND.croak(); this.on = true; this.alvo = 0; this.fala = 2.5; SND.tone(240, 1.2, 'sine', .25, { to: 760, vib: 6 }); G.say(RND.pick(['Sente aí, querido. A bola mostra, mas não devolve troco.', 'Hum... vejo gente correndo. Sempre vejo gente correndo.', 'Toque na bola não. Ela morde. Brincadeira. Ou não.']), 4, 'Sibila'); document.body.classList.add('cristal'); this.draw(); },
  fecha() { if (!this.on) return; this.on = false; this.esconde(null); document.body.classList.remove('cristal'); $('#vidente').hidden = true; if (G.vm) G.vm.visible = true; GFX.cam.fov = 72; GFX.cam.updateProjectionMatrix(); },
  atual() { const V = this.visoes(); if (!V.length) return null; this.alvo = ((this.alvo % V.length) + V.length) % V.length; return V[this.alvo]; },
  draw() { const e = $('#vidente'), T = this.atual(), cd = k => this.cd[k] > 0 ? ` <i>${Math.ceil(this.cd[k])} s</i>` : '', amigo = T && T.k === 'a', nV = this.visoes().length;
    const op = (n, k, t, ok) => `<li class="${ok ? '' : 'off'}"><kbd>${n}</kbd> <b>${t}</b>${cd(k)}</li>`;
    e.innerHTML = `<h2>A bola de cristal</h2><p>${T ? `Você vê pelos olhos de <b>${esc(T.n)}</b>.` : NET.on ? 'A bola está nublada. Ninguém lá fora agora.' : 'A bola está nublada. Os monstros estão escondidos.'}${nV > 1 ? ' <kbd>A</kbd><kbd>D</kbd> troca a visão.' : ''}</p>` + (NET.on ? `<ol>${op(1, 'tp', 'Puxar para a barca', amigo)}${op(2, 'cura', 'Bênção: cura 30 de vida', amigo)}${op(3, 'susto', 'Travessura: um susto sem dano', amigo)}</ol>` : '<p class="nota">Em grupo, daqui você também puxa amigos de volta, cura ou dá sustos.</p>') + '<p class="nota"><kbd>E</kbd> sair</p>'; e.hidden = false; this.dk = this.chave(); },
  chave() { const T = this.atual(); return [T && T.n, this.visoes().length, ...['tp', 'cura', 'susto'].map(k => Math.ceil(this.cd[k] || 0))].join('|'); },
  tecla(c) { if (!this.on) return false; if (c === 'KeyE' || c === 'Escape' || c === 'KeyQ') { this.fecha(); SND.ui(); return true; } if (c === 'KeyA' || c === 'ArrowLeft' || c === 'KeyD' || c === 'ArrowRight') { this.alvo += c === 'KeyA' || c === 'ArrowLeft' ? -1 : 1; SND.click(2); this.draw(); return true; }
    const i = { Digit1: 'tp', Digit2: 'cura', Digit3: 'susto' }[c]; if (i) this.acao(i); return true; },
  acao(k) { const T = this.atual(); if (!NET.on || !T || T.k !== 'a') { SND.no(); return G.pop('Isso só funciona com um amigo na bola', '#c9b98a'); } if (this.cd[k] > 0) { SND.no(); return G.pop(`A bola descansa mais ${Math.ceil(this.cd[k])} s`, '#c9b98a'); } if (k === 'tp' && T.a.f & 128) { SND.no(); return G.pop(`${T.a.n} já está na barca`, '#c9b98a'); }
    this.fala = 2; if (NET.cli) NET.ask('vd', T.a.id, k); else this.faz(NET.me, T.a.id, k); },
  faz(quem, alvo, k) { // só o capitão decide; depois avisa todo mundo
    if (!this.CD[k] || this.hc[k] > 0) return; if (alvo !== NET.me && !NET.A.has(alvo)) return; const a = NET.A.get(alvo); if (a && a.morto) return; this.hc[k] = this.CD[k] - .5; NET.tell('vd', quem, alvo, k); this.efeito(quem, alvo, k); },
  efeito(quem, alvo, k) {
    this.cd[k] = this.CD[k]; const eu = alvo === NET.me, a = NET.A.get(alvo), P = eu ? { x: G.p.pos.x, y: G.p.Y, z: G.p.pos.z } : a ? { x: a.pos.x, y: a.Y, z: a.pos.z } : null, nq = NET.nome(quem), na = NET.nome(alvo);
    if (P) G.puff(P.x, P.y + 1, P.z, k === 'cura' ? '#7fe08a' : '#b78cff', 18);
    if (quem === NET.me) { this.fala = 2.4; G.say({ tp: `Pronto. ${na} vem voando. De nada.`, cura: `Mandei um chazinho espiritual para ${na}.`, susto: `Hihihi. ${na} vai precisar trocar de roupa.` }[k], 3.4, 'Sibila'); }
    if (!eu) { if (this.on) this.draw(); return; }
    if (k === 'tp') this.puxa(nq); else if (k === 'cura') { const p = G.p; p.hp = Math.min(p.max, p.hp + 30); SND.pick(1); SND.tone(520, .8, 'sine', .15, { to: 1040 }); this.pop(`${nq} mandou uma bênção pela bola de cristal: +30 de vida`, '#7fe08a'); }
    else { const p = G.p, at = { x: p.pos.x - G.fwd.x * 1.4, z: p.pos.z - G.fwd.z * 1.4 }; SND.laugh(at, 190); SND.whisper(at); G.flick = 1.6; G.shake(.25); GFX.fx.hurt = .25; this.pop(`${nq} te deu um susto pela bola de cristal. Sem dano, só vergonha.`, '#b78cff'); }
  },
  pop(t, c) { G.pop(t, c); },
  puxa(quem) { const p = G.p, b = G.L.boat; if (G.state === 'mini') MINI.close(); if (BARCA.cart) BARCA.cart.held = false; if (MAPA.on) MAPA.toggle(); G.grab = null; UI.ring(0); p.pos.set(b.x + 7.3, 0, b.z - 1.6 + RND.range(-.6, .6)); p.Y = p.vy = 0; p.vel.set(0, 0, 0); p.yaw = -Math.PI / 2; p.pitch = 0; p.inv = Math.max(p.inv || 0, 2); MAPA.cur = null; GFX.fx.fade = 1; GFX.fx.flash = .5; SND.bell(); SND.tone(900, .9, 'sine', .2, { to: 180 }); G.say(`${quem} te puxou pela bola de cristal. Bem-vindo de volta à barca!`, 4, 'Sibila'); },
  esconde(o) { if (this.oculto && this.oculto !== o) this.oculto.visible = true; this.oculto = o; if (o) o.visible = false; },
  step(dt) {
    for (const k in this.cd) this.cd[k] = Math.max(0, this.cd[k] - dt); for (const k in this.hc) this.hc[k] = Math.max(0, this.hc[k] - dt); this.fala = Math.max(0, (this.fala || 0) - dt);
    if (!this.on) return; if (G.state !== 'noite' || G.dead || !this.ix || Math.hypot(G.p.pos.x - this.ix.x, G.p.pos.z - this.ix.z) > 3) return this.fecha();
    const T = this.atual(), c = GFX.cam; if (this.chave() !== this.dk) this.draw(); if (!T) { this.esconde(null); if (G.vm) G.vm.visible = true; return; } if (G.vm) G.vm.visible = false;
    let x, y, z, yaw, pitch; if (T.k === 'a') { const a = T.a; this.esconde(a.v.root); x = a.pos.x; z = a.pos.z; y = a.Y + (a.f & 8 ? 1.05 : 1.62); yaw = a.yaw; pitch = a.pitch; } else { const m = T.m, r = m.v.root; this.esconde(r); if (!m.olho) { const bx = new THREE.Box3().setFromObject(r); m.olho = Math.max(.6, (bx.max.y - bx.min.y) * .86); r.visible = false; } x = m.pos.x; z = m.pos.z; y = (m.pos.y || G.L.floor(x, z)) + m.olho; yaw = m.yaw + Math.PI; pitch = -.08; }
    c.position.set(x, y, z); c.rotation.set(pitch, yaw, Math.sin(TIME.value * .8) * .03); c.fov = 78; c.updateProjectionMatrix(); c.updateMatrixWorld(true);
  }
};

/* ----- assombração: quem morreu possui quadros, portas e objetos ----- */
const FANT = {
  on: false, pos: new V3(), Y: 0, cd: 0, fx: [], hc: {},
  liga() { const p = G.p, c = GFX.cam; this.on = !this.on; SND.tone(this.on ? 300 : 600, .6, 'sine', .15, { to: this.on ? 140 : 900, vib: 9 }); if (this.on) { this.pos.set(c.position.x, 0, c.position.z); this.Y = p.Y; const L = G.L; if (L.collide(this.pos, .3, 'p', this.Y)) this.pos.set(p.pos.x, 0, p.pos.z); if (!G.run.dicaF) { G.run.dicaF = 1; G.say('Você virou assombração. Mire num quadro, numa porta ou num objeto e aperte E. Isso assusta os vivos e faz barulho, que atrai os monstros. Use para atrapalhar ou para ajudar.', 7); } } document.body.classList.toggle('fantasma', this.on); },
  reset() { this.on = false; this.cd = 0; this.fx = []; this.hc = {}; this.mira = null; document.body.classList.remove('fantasma'); },
  tecla(c) { if (c === 'KeyF') { this.liga(); return true; } if (this.on && c === 'KeyE') { this.usa(); return true; } return false; },
  // o que a assombração pode possuir: retratos, quadros com cofre, portas e objetos sem valor
  alvos() { const L = G.L, A = []; (L.retratos || []).forEach((r, i) => A.push({ k: 'r', i, x: r.m.position.x, y: r.m.position.y, z: r.m.position.z, n: 'o retrato' })); L.inter.forEach((o, i) => { if (o.type === 'esconde' && o.kind === 'quadro') { const w = o.parts[0].m.getWorldPosition(new V3()); A.push({ k: 'q', i, x: w.x, y: w.y, z: w.z, n: 'o quadro' }); } }); L.doors.forEach((d, i) => { if (!d.lock) A.push({ k: 'p', i, x: d.X, y: (d.y || 0) + 1.2, z: d.Z, n: d.w ? 'a porta (bater)' : 'a porta (escancarar)' }); }); for (const it of G.items) if (it.d.obj && it.st === 'mundo') A.push({ k: 'i', i: it.id, x: it.pos.x, y: it.pos.y + .2, z: it.pos.z, n: it.d.n.toLowerCase() }); return A; },
  escolhe() { const c = GFX.cam.position, f = G.fwd; let best = null, bs = 1e9; for (const a of this.alvos()) { const dx = a.x - c.x, dy = a.y - c.y, dz = a.z - c.z, d = Math.hypot(dx, dy, dz); if (d > 5 || d < .2) continue; const k = (dx * f.x + dy * f.y + dz * f.z) / d; if (k < .9) continue; const s = d * .2 + (1 - k) * 12; if (s < bs && G.L.los(c.x, c.z, a.x - dx / d * .3, a.z - dz / d * .3)) { bs = s; best = a; } } return best; },
  usa() { const a = this.mira; if (!a) { SND.no(); return; } if (this.cd > 0) { SND.no(); return G.pop(`Suas forças voltam em ${Math.ceil(this.cd)} s`, '#9ab8ff'); } this.cd = 5; if (NET.cli) NET.ask('fa', a.k, a.i); else this.faz(NET.me, a.k, a.i); },
  faz(quem, k, i) { // capitão: confere e espalha
    if (!['r', 'q', 'p', 'i'].includes(k) || (this.hc[quem] || 0) > G.t) return; this.hc[quem] = G.t + 3.5; const L = G.L;
    if (k === 'p') { const d = L.doors[i]; if (!d || d.lock) return; G.openDoor(d, 'monstro'); G.noise(d.X, d.Z, 12); }
    else if (k === 'i') { const it = NET.item(i) || G.items.find(o => o.id === i); if (!it || !it.d.obj || it.st !== 'mundo') return; const V = [...(G.dead ? [] : [{ x: G.p.pos.x, z: G.p.pos.z }]), ...NET.vivos().map(a => a.pos)].sort((A, B) => Math.hypot(A.x - it.pos.x, A.z - it.pos.z) - Math.hypot(B.x - it.pos.x, B.z - it.pos.z))[0]; let dx = RND.range(-1, 1), dz = RND.range(-1, 1); if (V && Math.hypot(V.x - it.pos.x, V.z - it.pos.z) < 9) { dx = V.x - it.pos.x; dz = V.z - it.pos.z; } const l = Math.hypot(dx, dz) || 1; it.rest = false; it.nofrag = 1; it.vel.set(dx / l * 5.5, 3.6, dz / l * 5.5); it.pos.y += .3; if (NET.on) NET.tell('sl', it.id, 'fantasma', ...NET.vet(it)); G.noise(it.pos.x, it.pos.z, 14); }
    else { const P = this.ponto(k, i); if (!P) return; G.noise(P.x, P.z, 10); }
    NET.tell('fa', quem, k, i); this.efeito(quem, k, i);
  },
  ponto(k, i) { const L = G.L; if (k === 'r') { const r = L.retratos && L.retratos[i]; return r && { x: r.m.position.x, y: r.m.position.y, z: r.m.position.z, m: r.m }; } if (k === 'q') { const o = L.inter[i]; if (!o || !o.parts) return null; const w = o.parts[0].m.getWorldPosition(new V3()); return { x: w.x, y: w.y, z: w.z, m: o.parts[0].m.children.find(c => c.isMesh && c.geometry.type === 'PlaneGeometry'), h: o.parts[0].m }; } if (k === 'p') { const d = L.doors[i]; return d && { x: d.X, y: (d.y || 0) + 1.2, z: d.Z }; } const it = NET.item(i) || G.items.find(o => o.id === i); return it && { x: it.pos.x, y: it.pos.y + .2, z: it.pos.z, it }; },
  efeito(quem, k, i) {
    const P = this.ponto(k, i); if (!P) return; const at = { x: P.x, z: P.z }, perto = NET.perto(at, 11) && !G.dead; G.puff(P.x, P.y, P.z, '#9ab8ff', 10);
    if (k === 'r' || k === 'q') { SND.laugh(at, 150 + RND() * 60); SND.whisper(at); this.olhos(P, k); if (perto) { G.shake(.14); G.pop(RND.pick(['O quadro está olhando para você.', 'Os olhos do quadro acenderam.', 'Tem alguém dentro desse quadro.']), '#ff8a8a'); } }
    else if (k === 'p') { SND.knock(at); if (perto) G.shake(.1); }
    else { SND.scrape(at); SND.whisper(at); if (perto) G.pop(`${P.it.d.n} voou sozinho!`, '#9ab8ff'); }
    if (quem === NET.me && G.dead) G.pop({ r: 'Você possuiu o retrato', q: 'Você possuiu o quadro', p: 'Você bateu a porta', i: 'Você arremessou o objeto' }[k], '#9ab8ff');
  },
  // olhos vermelhos e o quadro tremendo por 2,6 s
  olhos(P, k) { const m = P.m; if (!m) return; if (!m.userData.olhos) { const E = []; for (const s of [-1, 1]) { if (!this.tx) { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(.2, '#ffd0d0'); gr.addColorStop(.35, '#ff2020'); gr.addColorStop(.7, 'rgba(200,0,0,.5)'); gr.addColorStop(1, 'rgba(255,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); this.tx = new THREE.CanvasTexture(c); } const e = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tx, color: '#ff3030', depthWrite: false, fog: false, transparent: true })); const w = k === 'q' ? .95 : 1.1, h = k === 'q' ? 1.32 : 1.45; e.position.set(s * .083 * w, .055 * h, .03); e.renderOrder = 5; e.scale.setScalar(.12); e.visible = false; m.add(e); E.push(e); } m.userData.olhos = E; m.userData.c0 = m.material.color.clone(); }
    const E = m.userData.olhos, H = P.h || m, r0 = H.rotation.z; this.fx.push({ t: 2.6, f: (q, dt) => { const v = q.t > .05; E.forEach(e => { e.visible = v; e.scale.setScalar(.17 + Math.random() * .05); }); m.material.color.copy(m.userData.c0).lerp(new THREE.Color('#ff4040'), v ? .35 + Math.sin(q.t * 30) * .15 : 0); H.rotation.z = v ? r0 + Math.sin(q.t * 47) * .035 * q.t : r0; } });
  },
  step(dt) {
    this.cd = Math.max(0, this.cd - dt); for (const q of this.fx.slice()) { q.t -= dt; q.f(q, dt); if (q.t <= 0) { q.t = 0; q.f(q, dt); this.fx.splice(this.fx.indexOf(q), 1); } }
    if (!this.on) return; if (!G.dead || !NET.on) return this.reset(); const p = G.p, L = G.L, c = GFX.cam, s = 3.6 * dt, fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw), mx = (KEY.KeyW || KEY.ArrowUp ? 1 : 0) - (KEY.KeyS || KEY.ArrowDown ? 1 : 0), my = (KEY.KeyD || KEY.ArrowRight ? 1 : 0) - (KEY.KeyA || KEY.ArrowLeft ? 1 : 0);
    if (mx || my) { this.pos.x += (fx * mx - fz * my) * s; this.pos.z += (fz * mx + fx * my) * s; L.collide(this.pos, .28, 'p', this.Y); }
    c.position.set(this.pos.x, this.Y + 1.5 + Math.sin(TIME.value * 1.7) * .06, this.pos.z); c.rotation.set(p.pitch, p.yaw, Math.sin(TIME.value * .9) * .04); c.fov = 74; c.updateProjectionMatrix(); c.updateMatrixWorld(true); c.getWorldDirection(G.fwd); Object.assign(SND.ear, { x: c.position.x, z: c.position.z, yaw: p.yaw });
    this.mira = this.escolhe(); const t = this.mira ? `Assombração: <kbd>E</kbd> possuir ${esc(this.mira.n)}${this.cd > 0 ? ` (${Math.ceil(this.cd)} s)` : ''}. <kbd>F</kbd> volta a assistir.` : `Assombração: <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> flutuar. Mire num quadro, porta ou objeto. <kbd>F</kbd> volta a assistir.`; const e = $('#assiste'); if (t !== this.tt || !e.textContent.startsWith('Assombração')) { this.tt = t; e.innerHTML = t; }
  }
};


/* ----- a barca mais caprichada: leme, cordões de luzinhas, cordas, caixotes, remos e rede (só enfeite, nenhuma luz nova) ----- */
const ENFEITE = (b, g) => {
  const P = (n, x = 0, y = 0, z = 0, ry = 0, s = 1) => b.peca(n, x, y, z, 0, ry, 0, s, { g });
  // cesto da gávea, flâmula, enxárcias, grade da borda, remos e rede
  for (const n of ['b_gavea', 'b_flamula', 'b_enxarcia', 'b_grade', 'b_remos']) P(n);
  // cordas enroladas, caixotes e o barril de peixe
  for (const [x, z] of [[2.2, 2.95], [4.4, -2.95], [-.6, 2.9]]) P('b_rolo', x * BS, 0, z * BS, x * 2, .72);
  P('o_caixote', 6.2 * BS, 0, 2.85 * BS, .2, [.86, .72, .72]); P('o_caixote', 6.2 * BS, .51, 2.85 * BS, -.3, [.64, .56, .56]); P('o_barril', .6 * BS, 0, 2.85 * BS, 0, [.72, .7, .72]); P('b_peixes', .6 * BS, .437, 2.85 * BS);
  b.pushS(BS, 1, BS); g.pushS(BS, 1, BS);
  // cordões de luzinhas do mastro até a proa e até a popa
  const cord = (A, B, n, sag) => { let q = A; for (let i = 1; i <= n; i++) { const t = i / n, P = [lerp(A[0], B[0], t), lerp(A[1], B[1], t) - Math.sin(t * Math.PI) * sag, lerp(A[2], B[2], t)]; b.limb(...q, ...P, .008, .008, '#2a2420', 3); q = P; if (i < n) { b.peca('lampadinha', P[0], P[1] - .06, P[2], 0, 0, 0, [.9 / BS, .9, .9 / BS], { g, tinta: i % 2 ? '#ffb45a' : '#4dffd8', so: 'vidro' }); } } };
  cord([-4.2, 9.3, 1.9], [12.2, 2.3, 0], 18, 1.1); cord([-4.2, 9.3, 1.9], [-9.4, POPA.QH + 4.4, 0], 6, .3); cord([-4.2, 7.2, 1.9], [7.6, 1.5, -3.3], 12, .8); b.pop(); g.pop();
};
{ const o2 = BARCA.outfit; BARCA.outfit = function () { o2.call(this); const L = G.L, b = L.boat, m = make((bb, gg) => ENFEITE(bb, gg)); m.position.set(b.x, .02, b.z); L.boatG.add(m); for (const [x, z, r] of [[6.2, 2.85, .4], [.6, 2.85, .3]]) L.addCol({ x: b.x + x * BS, z: b.z + z * BS, r }); }; }

/* ----- ligações com o resto do jogo ----- */
{ const out = BARCA.outfit; BARCA.outfit = function () { out.call(this); if (G.run.up.vidente) VID.monta(); else VID.cab = null; FANT.reset(); }; }
{ const st = G.step; G.step = function (dt) { if (VID.on) for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft']) KEY[k] = false; st.call(this, dt); if (this.state === 'noite' || this.state === 'mini') { VID.step(dt); FANT.step(dt); } }; }
{ const ky = G.key; G.key = function (e) { const c = e.code; if (this.state === 'noite' && this.dead && NET.on && NET.vendo && FANT.tecla(c)) return; if (this.state === 'noite' && VID.on && VID.tecla(c)) return; return ky.call(this, e); }; }
{ const us = G.use; G.use = function () { const T = this.tg; if (T && T.o && T.o.type === 'vidente' && !this.port) return VID.abre(); return us.call(this); }; }
{ const tr = NET.troca; NET.troca = function () { if (FANT.on) return FANT.usa(); return tr.call(this); }; }
{ const mo = NET.morto; NET.morto = function (dt) { mo.call(this, dt); if (this.vendo && !FANT.on) { const e = $('#assiste'); if (!e.textContent.includes('assombra')) e.append(' F: virar assombração.'); } }; }
{ const pr = Level.prototype.portrait; Level.prototype.portrait = function (s) { pr.call(this, s); const m = this.root.children[this.root.children.length - 1]; (this.retratos = this.retratos || []).push({ m }); }; }
PEDIDOS.vd = (a, alvo, k) => { if (a.morto || !G.run.up.vidente || typeof alvo !== 'string' || !VID.CD[k]) return; VID.faz(a.id, alvo, k); };
AVISOS.vd = (quem, alvo, k) => { if (typeof alvo === 'string' && VID.CD[k]) VID.efeito(quem, alvo, k); };
PEDIDOS.fa = (a, k, i) => { if (!a.morto) return; FANT.faz(a.id, k, i); };
AVISOS.fa = (quem, k, i) => FANT.efeito(quem, k, i);
