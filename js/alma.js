'use strict';
/* ===== Modo alma: quem morre em grupo continua no mapa =====
   Depois da câmera da morte, você vira alma sozinho: voa, atravessa portas e móveis, passa pelas escadas e entra nas
   coisas para assustar os vivos. F troca entre alma e assistir. O vidente.js já tinha uma versão pequena (FANT):
   aqui ela vira uma possessão de verdade, com a mesma tecla.
   Os vivos não veem a alma, só o que ela mexe. As almas se veem. Falar de dentro de um objeto leva a sua voz até os
   vivos (voz.js). Onde cada alma está viaja no campo "al"; o que ela faz passa pelo capitão (pedido "fp"). */
const ALMA = {
  TIPO: ['', 'r', 'q', 'p', 'i', 'l'], f: 1, alt: 1.5, poss: null, vol: new V3(), hc: {}, luzes: [], assustou: 0,
  NOME: { r: 'o retrato', q: 'o quadro', p: 'a porta', l: 'a luz' },

  // ---------- entrar e sair do modo ----------
  liga() {
    if (FANT.on || !G.dead || !NET.on || !G.L) return; const p = G.p, c = this.corpo; FANT.on = true; this.poss = null; this.f = 1; this.alt = 1.5; this.vol.set(0, 0, 0); this.mt = 0; this.lista = [];
    if (c && c.L === G.L && !this.voltou) { p.pos.set(c.x, 0, c.z); p.Y = c.Y; } this.afasta(p); p.Y = G.L.floor(p.pos.x, p.pos.z); p.pitch = 0; this.voltou = 1; document.body.classList.add('fantasma', 'assiste'); this.olho(true); SND.tone(300, .9, 'sine', .15, { to: 140, vib: 9 });
    if (!G.run.dicaF) { G.run.dicaF = 1; UI.card('Você virou uma alma', 'Entre nas coisas e assuste quem ficou vivo'); G.say('Os vivos não veem você, só o que você mexe. O barulho atrai os monstros. Para voltar, alguém precisa falar com Caronte.', 7, 'Caronte'); }
  },
  // quem assistia estava no lugar do amigo: a alma começa uns passos atrás dele, não dentro da cabeça
  afasta(p) { const V = NET.vivos(), a = V.find(a => Math.hypot(a.pos.x - p.pos.x, a.pos.z - p.pos.z) < 1.2); if (!a) return; const X = a.pos.x, Z = a.pos.z; for (let i = 0; i < 12; i++) { const g = p.yaw + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .52, x = X + Math.sin(g) * 2, z = Z + Math.cos(g) * 2; if (G.L.at(x, z) === SOLID || !G.L.los(X, Z, x, z) || V.some(b => Math.hypot(b.pos.x - x, b.pos.z - z) < 1.1)) continue; p.pos.set(x, 0, z); this.bate(p); this.alt = 1.8; return; } },
  desliga() { if (!FANT.on) return; this.sai(true); FANT.on = false; document.body.classList.remove('fantasma'); this.olho(false); for (const s of this.brilhos || []) s.visible = false; },
  // a alma enxerga no escuro: azulado e um pouco mais claro, sem mudar nada para os vivos
  olho(on) {
    const U = GFX.post.m.uniforms, H = GFX.hemi; if (on === !!this.g0) return;
    if (on) { this.g0 = { h: H.intensity, c: H.color.clone(), g: H.groundColor.clone(), e: U.expo.value, gr: U.grade.value.clone() }; H.intensity = Math.max(H.intensity, .34); H.color.set('#7fa8ff'); H.groundColor.set('#1c2c50'); U.expo.value *= 1.12; U.grade.value.set(.78, .96, 1.22); this.lume = { x: 0, y: 0, z: 0, c: new THREE.Color('#6f9cff'), k: 4.5, steady: 1 }; G.L.lamps.push(this.lume); }
    else { const a = this.g0; H.intensity = a.h; H.color.copy(a.c); H.groundColor.copy(a.g); U.expo.value = a.e; U.grade.value.copy(a.gr); this.g0 = null; if (G.L) { const i = G.L.lamps.indexOf(this.lume); if (i >= 0) G.L.lamps.splice(i, 1); } }
  },

  // ---------- o que dá para possuir ----------
  idLuz: l => Math.round(l.x * 10) * 1e5 + Math.round(l.z * 10), // pelo lugar, porque cada computador pode ter luzes a mais
  luz(i) { return this.luzes.find(l => this.idLuz(l) === i); },
  alvos() { if (G.port) return []; const A = FANT.alvos(); for (const l of this.luzes) if (l.y < 5) A.push({ k: 'l', i: this.idLuz(l), x: l.x, y: l.y, z: l.z, n: 'a luz' }); return A; },
  ocupado(k, i) { for (const a of NET.A.values()) if (a.alma && a.alma.k === k && a.alma.i === i) return a; return null; },
  // lugar de uma coisa agora; devolve null se ela sumiu ou não dá mais para ficar nela
  lugar(k, i) {
    if (k === 'l') { const l = this.luz(i); return l && { x: l.x, y: l.y, z: l.z, l }; }
    if (k === 'i') { const it = NET.item(i); if (!it || !it.d.obj || (it.st !== 'mundo' && it.st !== 'mao')) return null; if (it.st === 'mao') { const a = it.own === NET.me ? G.p : NET.A.get(it.own); return a ? { x: a.pos.x, y: a.Y + 1.1, z: a.pos.z, it, mao: it.own } : null; } return { x: it.pos.x, y: it.pos.y + (it.d.big ? .45 : .2), z: it.pos.z, it }; }
    return FANT.ponto(k, i);
  },
  // onde está a alma de um amigo (para a voz): poss diz se ela fala por um objeto
  onde(a) { const s = a.alma; if (!s) return null; if (!s.k) return { x: s.x, z: s.z, poss: false }; const P = this.lugar(s.k, s.i); return P ? { x: P.x, z: P.z, poss: true } : { x: s.x, z: s.z, poss: false }; },

  entra(m) {
    if (!m) return SND.no(); if (this.f < .2) { SND.no(); return G.pop('Sem força. Espere um pouco.', '#9ab8ff'); } const o = this.ocupado(m.k, m.i); if (o) { SND.no(); return G.pop(`${o.n} já está aí dentro`, '#9ab8ff'); }
    if (!this.lugar(m.k, m.i)) return SND.no(); this.poss = { k: m.k, i: m.i, n: m.n, t: 0 }; this.f -= .1; this.prox = 0; if (m.k === 'r' || m.k === 'q') { const P = this.lugar(m.k, m.i), q = P.m && P.m.getWorldQuaternion(new THREE.Quaternion()); if (q) { const n = new V3(0, 0, 1).applyQuaternion(q); this.poss.nor = n; G.p.yaw = Math.atan2(-n.x, -n.z); G.p.pitch = -.1; } }
    SND.tone(500, .35, 'sine', .16, { to: 170 }); SND.noise(.3, 900, 1, .1, { to: 300 }); G.puff(m.x, m.y, m.z, '#9ab8ff', 8);
  },
  sai(quieto) { const o = this.poss; if (!o) return; this.poss = null; const P = this.lugar(o.k, o.i), L = G.L, p = G.p; if (P && L) { const n = o.nor; p.pos.set(P.x + (n ? n.x * .7 : 0), 0, P.z + (n ? n.z * .7 : 0)); this.bate(p); p.Y = L.floor(p.pos.x, p.pos.z); this.alt = clamp(P.y - p.Y + .4, .6, 2); } if (!quieto) SND.tone(200, .3, 'sine', .14, { to: 520 }); },

  // ---------- assustar: a alma pede, o capitão confere e espalha ----------
  golpe() { // clique dentro de uma coisa
    const o = this.poss; if (!o || this.prox > 0) return; if (this.f < .22) { SND.no(); return G.pop('Sem força. Saia e descanse.', '#9ab8ff'); } this.f -= .22; this.prox = o.k === 'p' ? .7 : 1.3; const f = G.fwd, l = Math.hypot(f.x, f.z) || 1; this.manda(o.k, o.i, 1, f.x / l, f.z / l);
    const P = this.lugar(o.k, o.i), V = P ? NET.vivos().filter(a => !a.aboard && Math.hypot(a.pos.x - P.x, a.pos.z - P.z) < 7 && Math.abs(a.Y - (P.y - 1.2)) < 3 && G.L.los(P.x, P.z, a.pos.x, a.pos.z)) : []; if (V.length) { this.assustou += V.length; this.f = Math.min(1, this.f + .3); G.q.push({ t: .5, f: () => G.dead && G.pop(`Você assustou ${lista(V.map(a => a.n))}!`, '#ff8a8a') }); }
  },
  pulo(dx, dz) { const o = this.poss; if (this.prox > 0 || this.f < .05) return; const P = this.lugar('i', o.i); if (!P || P.mao || !P.it.rest) return; this.f -= .035; this.prox = .38; this.manda('i', o.i, 0, dx, dz); },
  manda(k, i, ac, dx, dz) { if (G.port) return; const v = [k, i, ac, R2(dx || 0), R2(dz || 0)]; if (NET.cli) NET.ask('fp', ...v); else this.faz(NET.me, ...v); },
  faz(quem, k, i, ac, dx, dz) { // só no capitão
    if (!this.TIPO.includes(k) || !k || !nums([i, ac, dx, dz])) return; const h = quem + (ac ? 'g' : 'p'); if ((this.hc[h] || 0) > G.t) return; this.hc[h] = G.t + (ac ? .5 : .3); const P = this.lugar(k, i); if (!P) return; const l = Math.hypot(dx, dz); if (l > 1) { dx /= l; dz /= l; }
    if (k === 'i') {
      const it = P.it; if (it.st === 'mao') { if (!ac) return; if (it.own === NET.me) this.morde(it); else NET.tell('fm2', it.own, it.id); G.noise(P.x, P.z, 10); } // mordeu a mão de quem segura
      else { if (!ac && !it.rest) return; it.rest = false; it.nofrag = ac ? 0 : 1; it.pos.y += .06; it.vel.set(dx * (ac ? 7.5 : 2.3), ac ? 3.4 : 2.5, dz * (ac ? 7.5 : 2.3)); NET.tell('sl', it.id, 'fantasma', ...NET.vet(it)); G.noise(P.x, P.z, ac ? 14 : 5); }
    } else if (k === 'p') { const d = G.L.doors[i]; if (!d || d.lock) return; G.openDoor(d, 'monstro'); G.noise(d.X, d.Z, 12); } else G.noise(P.x, P.z, k === 'l' ? 6 : 12);
    NET.tell('fp', quem, k, i, ac); this.efeito(quem, k, i, ac);
  },
  morde(it) { if (G.dead) return; const n = it.d.n; if (G.p.big === it || G.p.bag.includes(it)) { G.larga(it); G.release(it, false); } SND.sting(); G.shake(.4); GFX.fx.hurt = .3; G.pop(`${n} mordeu a sua mão!`, '#ff8a8a'); },
  // o que cada um vê e ouve
  efeito(quem, k, i, ac) {
    const P = this.lugar(k, i); if (!P) return; const at = { x: P.x, z: P.z }, E = SND.ear, d = Math.hypot(P.x - E.x, P.z - E.z), vivo = !G.dead && G.L.los(E.x, E.z, P.x, P.z), perto = vivo && d < 7;
    if (!ac) return SND.thud(at, .22); const a = NET.A.get(quem), cor = CORES[(a ? a.i : NET.i) & 3];
    if (k === 'r' || k === 'q') { FANT.olhos(P, k); SND.laugh(at, 130 + RND() * 50); SND.tone(620, .8, 'sawtooth', .3, { to: 240, vib: 13, vibD: .08, at, reach: 10 }); if (perto) { const f = G.fwd, l = Math.hypot(f.x, f.z) || 1, olha = ((P.x - E.x) * f.x + (P.z - E.z) * f.z) / l / (d || 1); this.assombra(P, olha > .45 && d < 5.5, cor); } }
    else if (k === 'p') { SND.knock(at); if (perto) { G.shake(.25); SND.whisper(at); } }
    else if (k === 'l') { this.apaga(P.l); SND.noise(.5, 2400, .8, .35, { to: 200, at, reach: 9 }); SND.whisper(at); if (vivo && d < 9) G.flick = Math.max(G.flick || 0, 1.1); }
    else { SND.scrape(at); SND.whisper(at); if (perto) { SND.sting(); G.shake(.3); G.flick = Math.max(G.flick || 0, .7); if (P.mao !== NET.me) G.pop(`${P.it.d.n} se mexeu sem ninguém encostar!`, '#9ab8ff'); } }
    if (perto) { G.fear = 1; SND.heart(.7); G.q.push({ t: .45, f: () => SND.heart(.6) }); G.aud(8); }
  },
  // a alma pula para fora do quadro na cara de quem estava olhando
  assombra(P, cara, cor) {
    SND.sting(); G.shake(cara ? .8 : .35); G.flick = Math.max(G.flick || 0, 1.2); G.pop(RND.pick(['O quadro está olhando para você.', 'Tem alguém dentro desse quadro.', 'Ele piscou. Você viu.']), '#ff8a8a'); if (!cara || !(NET.on ? NET.susto !== false : G.opt.susto) || !G.opt.susto || CALM) return;
    SND.scream(); const m = this.cara(); m.scale.setScalar(.9); GFX.scene.add(m); const c = GFX.cam, de = new V3(P.x, P.y - .9, P.z), v = new V3(), D = .95; let fim = 0;
    FANT.fx.push({ t: D, f: q => { const k = smooth(0, .42, D - q.t); v.copy(c.position).addScaledVector(G.fwd, .84); const s = .9 + k * .25; v.y -= .76 * s * (1 + k * .15); m.position.lerpVectors(de, v, k); m.position.x += (RND() - .5) * .05; m.rotation.y = Math.atan2(c.position.x - m.position.x, c.position.z - m.position.z); m.rotation.z = Math.sin(q.t * 40) * .06; m.scale.set(s, s * (1 + k * .15), s); if (q.t < .16) m.position.y += (.16 - q.t) * 9; if (q.t <= 0 && !fim) { fim = 1; GFX.scene.remove(m); } } });
  },
  // a alma que as outras almas veem: transparente, só o contorno aceso, com o lenço da cor da pessoa
  vulto(cor) {
    const m = make(b => { b.jit = 0; b.peca('bo_fantasma', 0, 0, 0, 0, 0, 0, 1, { tinta: '#cfe4ff' }); b.peca('dm_lenco', 0, 0, 0, 0, 0, 0, 1, { tinta: new THREE.Color(cor).multiplyScalar(2.4) }); });
    for (const c of [...m.children]) { const v = c.clone(); v.onBeforeRender = c.onBeforeRender; v.onBeforeShadow = c.onBeforeShadow; c.material = MAT.vulto; v.material = MAT.vultoZ; c.renderOrder = 3; v.renderOrder = 2; c.castShadow = v.castShadow = c.receiveShadow = v.receiveShadow = false; m.add(v); } return m;
  },
  // a cara do susto: olhos e boca esticados, pano encardido e brasa no fundo dos olhos
  cara() {
    const m = make(b => { b.jit = 0; b.peca('bo_fantasma', 0, 0, 0, 0, 0, 0, 1, { tinta: '#b9c4bd' }); }), g = m.children[0].geometry, p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = c.getX(i), v = c.getY(i), b = c.getZ(i); if (r + v + b < .12) { c.setXYZ(i, 0, 0, 0); g.attributes.normal.setXYZ(i, 0, 0, -1); if (y > .75) { const s = Math.sign(x); p.setXYZ(i, s * .092 + (x - s * .086) * 1.15 - s * (y - .823) * .35, .835 + (y - .823) * 1.55, z + .006); } else p.setXYZ(i, x * 1.7, .6 + (y - .695) * 4.4, z + .03 - Math.abs(y - .695) * .5); } else { const h = Math.hypot(x / .3, (y - .74) / .26), k = (.16 + .7 * smooth(.3, 1.1, y)) * (.45 + .55 * smooth(.55, 1.25, h)) * (.82 + .18 * Math.sin(y * 31 + Math.sin(x * 19) * 2)); c.setXYZ(i, r * k, v * k * 1.03, b * k * 1.1); } } p.needsUpdate = c.needsUpdate = g.attributes.normal.needsUpdate = true;
    if (!FANT.tx) { const cv = document.createElement('canvas'); cv.width = cv.height = 32; const x = cv.getContext('2d'), q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(.2, '#ffd0d0'); q.addColorStop(.35, '#ff2020'); q.addColorStop(.7, 'rgba(200,0,0,.5)'); q.addColorStop(1, 'rgba(255,0,0,0)'); x.fillStyle = q; x.fillRect(0, 0, 32, 32); FANT.tx = new THREE.CanvasTexture(cv); }
    for (const s of [-1, 1]) { const e = new THREE.Sprite(new THREE.SpriteMaterial({ map: FANT.tx, color: '#ff3a20', transparent: true, depthWrite: false, fog: false })); e.position.set(s * .088, .825, .37); e.scale.setScalar(.055); e.renderOrder = 7; m.add(e); } return m;
  },
  apaga(l) { if (l.fim) return void (l.fim = G.t + 7); l.fim = G.t + 7; l.on = false; this.chamas(l, false); this.apagadas = this.apagadas || []; this.apagadas.push(l); },
  // some com as chamas e os halos em volta de uma luz apagada
  chamas(l, on) { const M = G.L.root.children.find(m => m.geometry && m.geometry.attributes.o && m.geometry.isInstancedBufferGeometry); if (!M) return; const o = M.geometry.attributes.o; if (!on) l.ch = []; if (on) { for (const [i, w] of l.ch || []) o.array[i * 4 + 3] = w; l.ch = null; } else for (let i = 0; i < o.count; i++) if (Math.hypot(o.array[i * 4] - l.x, o.array[i * 4 + 2] - l.z) < 1.1 && Math.abs(o.array[i * 4 + 1] - l.y) < 1.6 && o.array[i * 4 + 3] > 0) { l.ch.push([i, o.array[i * 4 + 3]]); o.array[i * 4 + 3] = 0; } o.needsUpdate = true; },

  // ---------- voar ----------
  bate(p) { const L = G.L; let barca = false; for (const [a, b] of [[0, 0], [.7, 0], [-.7, 0], [0, .7], [0, -.7]]) if (L.at(p.pos.x + a, p.pos.z + b) === BOAT) barca = true; return L.collide(p.pos, .28, barca ? 'p' : 'm', barca ? p.Y : p.Y + 1); }, // atravessa porta e móvel, não parede
  anda(dt) {
    const p = G.p, L = G.L, c = GFX.cam, o = this.poss, K = k => KEY[k], mz = (K('KeyW') || K('ArrowUp') ? 1 : 0) - (K('KeyS') || K('ArrowDown') ? 1 : 0), mx = (K('KeyD') || K('ArrowRight') ? 1 : 0) - (K('KeyA') || K('ArrowLeft') ? 1 : 0), my = (K('Space') ? 1 : 0) - (K('KeyC') || K('ControlLeft') ? 1 : 0), s = Math.sin(p.yaw), q = Math.cos(p.yaw), l = Math.hypot(mx, mz) || 1, dx = (-s * mz + q * mx) / l, dz = (-q * mz - s * mx) / l, t = TIME.value;
    this.prox = Math.max(0, (this.prox || 0) - dt); let x, y, z, fov = 74;
    if (o) { // dentro de uma coisa
      o.t += dt; const P = this.lugar(o.k, o.i); this.f = Math.max(0, this.f - dt * .035); if (!P) { this.poss = null; this.sumiu(o); } else if (this.f <= 0) { this.sai(); G.pop('Sua força acabou', '#9ab8ff'); } else {
        p.pos.set(P.x, 0, P.z); if (o.nor) { p.pos.x += o.nor.x * .4; p.pos.z += o.nor.z * .4; } p.Y = L.floor(p.pos.x, p.pos.z); this.alt = P.y - p.Y; if (o.k === 'i' && (mx || mz || my > 0) && P.it.st === 'mundo') this.pulo(mx || mz ? dx : 0, mx || mz ? dz : 0);
        const cp = Math.cos(p.pitch), fx = -s * cp, fy = Math.sin(p.pitch), fz = -q * cp; if (o.nor) { const b = Math.atan2(-o.nor.x, -o.nor.z); p.yaw = b + clamp(angD(b, p.yaw), -1.2, 1.2); x = P.x + o.nor.x * .16; y = P.y + .05; z = P.z + o.nor.z * .16; }
        else { let D = o.k === 'p' ? 2.6 : o.k === 'l' ? 2.2 : P.it && P.it.d.big ? 3 : 2.3; const X = P.x, Z = P.z; while (D > .3 && !L.los(X, Z, X - fx * (D + .25), Z - fz * (D + .25))) D -= .2; x = X - fx * D; z = Z - fz * D; y = Math.max(p.Y + .25, P.y + (o.k === 'l' ? -.2 : .45) - fy * D); } fov = 70;
      }
    }
    if (!this.poss) { // solta
      this.f = Math.min(1, this.f + dt * .11); const v = this.vol, sp = K('ShiftLeft') ? 7.4 : 4.4; v.x = damp(v.x, mx || mz ? dx * sp : 0, 5, dt); v.z = damp(v.z, mx || mz ? dz * sp : 0, 5, dt); v.y = damp(v.y, my * 2.2, 6, dt); p.pos.x += v.x * dt; p.pos.z += v.z * dt; if (this.bate(p)) { v.x *= .9; v.z *= .9; }
      const fl = L.floor(p.pos.x, p.pos.z), i = L.i(L.gx(p.pos.x), L.gz(p.pos.z)), teto = clamp((L.h && L.h[i] || 3.6) - .5, 1.7, 4.2); p.Y = damp(p.Y, fl, 9, dt); this.alt = clamp(this.alt + v.y * dt, .5, teto); x = p.pos.x; y = p.Y + this.alt + Math.sin(t * 1.7) * .05; z = p.pos.z;
      p.vel.set(v.x, 0, v.z); c.position.set(x, y, z); if (this.passa(dt)) { x = p.pos.x; z = p.pos.z; y = p.Y + this.alt; v.x = p.vel.x; v.z = p.vel.z; }
    }
    c.position.set(x, y, z); c.rotation.set(p.pitch, p.yaw, Math.sin(t * .9) * .03 * (this.poss ? 0 : 1)); this.trem = Math.max(0, (this.trem || 0) - dt); c.fov = damp(c.fov, fov, 6, dt); c.updateProjectionMatrix(); c.updateMatrixWorld(true); c.getWorldDirection(G.fwd); Object.assign(SND.ear, { x, z, yaw: p.yaw }); const u = this.lume; if (u) { u.x = x; u.y = y + .3; u.z = z; }
    if ((this.mt = (this.mt || 0) - dt) <= 0) { this.mt = .12; if (!this.poss) { const A = this.alvos(); this.lista = A.map(a => [Math.hypot(a.x - x, a.y - y, a.z - z), a]).filter(a => a[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, 14).map(a => a[1]).filter(a => L.los(x, z, lerp(a.x, x, .06), lerp(a.z, z, .06))); } else this.lista = []; } if (!this.poss) { this.mira = this.escolhe(); FANT.mira = this.mira; } this.pinta(t);
  },
  sumiu(o) { SND.crash(null); G.pop(o.k === 'i' ? 'O objeto se foi. Você ficou.' : 'Você foi jogado para fora', '#9ab8ff'); },
  escolhe() { const c = GFX.cam.position, f = G.fwd; let best = null, bs = 1e9; for (const a of this.lista) { const dx = a.x - c.x, dy = a.y - c.y, dz = a.z - c.z, d = Math.hypot(dx, dy, dz); if (d > 5 || d < .15) continue; const k = (dx * f.x + dy * f.y + dz * f.z) / d; if (k < .88) continue; const s = d * .2 + (1 - k) * 12; if (s < bs) { bs = s; best = a; } } return best; },
  // escadas e saídas abertas servem para a alma também
  passa(dt) { if ((this.cp = (this.cp || 0) - dt) > 0) return false; const L = G.L, p = G.p, c = GFX.cam.position, E = []; const o = L.stairCell && L.stairCell.get(L.i(L.gx(p.pos.x), L.gz(p.pos.z))); if (o && o.pt) E.push([o.pt, .72]); for (const s of L.saidas || []) if (s.pt && s.pt.on && s.pt.to && s.pt.to.on) E.push([s.pt, .55]);
    for (const [e, w] of E) { const z = PORTAL.frente(e, c); if (z > .12 || z < -.6 || Math.abs(PORTAL.lado(e, p.pos)) > w || p.vel.x * e.n.x + p.vel.z * e.n.z > -.05) continue; PORTAL.passa(e, p); this.cp = .4; return true; }
    const A = PORAO.pa && L.por && PORAO.A, B = A && PORAO.B, vai = (q, X, Z, Y, alt) => { if (Math.hypot(p.pos.x - q.X, p.pos.z - q.Z) > .75) return false; p.pos.set(X, 0, Z); p.Y = Y; this.alt = alt; this.cp = .5; SND.creak(p.pos); return true; }; // alçapão: descer no convés, subir no porão
    if (A && KEY.KeyC && this.alt < .55 && !PORAO.dentro() && vai(A, B.X, B.Z, 0, 2)) return true; if (A && KEY.Space && this.alt > 2.3 && PORAO.dentro() && vai(B, A.X, A.Z, A.Y, .7)) return true; return false; },
  // brilho azul no que dá para possuir; mais forte no que está na mira
  pinta(t) { const B = this.brilhos || (this.brilhos = []); if (!this.mat) this.mat = [.34, .95].map(o => new THREE.SpriteMaterial({ map: DEM.halo(), color: '#7ab4ff', transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false })); const A = this.poss ? [] : this.lista; while (B.length < A.length) { const s = new THREE.Sprite(this.mat[0]); s.renderOrder = 6; B.push(s); } B.forEach((s, i) => { const a = A[i]; if (s.parent !== GFX.scene) GFX.scene.add(s); s.visible = !!a; if (!a) return; const m = this.mira && this.mira.k === a.k && this.mira.i === a.i; s.material = this.mat[m ? 1 : 0]; s.position.set(a.x, a.y, a.z); s.scale.setScalar(m ? .85 + Math.sin(t * 6) * .12 : .3); }); },

  // ---------- um passo quando você está morto ----------
  passo(dt) {
    GFX.blackout = Math.max(0, (GFX.blackout || 0) - dt); G.flick = Math.max(0, (G.flick || 0) - dt); G.tg = null; G.gaze = G.fear = 0; G.lan = false; if (G.vm) G.vm.visible = false; G.relogio(dt); if (G.state !== 'noite' || !G.dead) return;
    this.anda(dt); G.world(dt); BARCA.step(dt); G.fx(dt); GFX.fx.fade = damp(GFX.fx.fade, 0, 3, dt); GFX.fx.hurt = GFX.fx.stone = GFX.fx.frog = 0; UI.tick(dt); this.texto();
    if (NET.host && !G.port && G.deadT > 4.5 && !NET.vivos().length && ![...NET.A.values()].some(a => a.sumiu && !a.morto)) NET.fim('morto');
  },
  texto() {
    const e = $('#assiste'), o = this.poss, K = k => `<kbd>${k}</kbd>`; let t; if (o) t = `${{ i: `${K('W')}${K('A')}${K('S')}${K('D')} pular, ${K('Clique')} se jogar`, r: `${K('Clique')} assustar`, q: `${K('Clique')} assustar`, p: `${K('Clique')} bater a porta`, l: `${K('Clique')} apagar a luz` }[o.k]}, ${K('E')} sair${VOZ.estado === 1 ? '. Os vivos perto ouvem a sua voz' : ''}`;
    else t = this.mira ? `${K('E')} entrar n${this.mira.n.startsWith('a ') || this.mira.n.startsWith('o ') ? esc(this.mira.n.replace(' (bater)', '').replace(' (escancarar)', '')) : 'esta coisa: ' + esc(this.mira.n)}, ${K('F')} assistir` : `Você é uma alma. ${K('W')}${K('A')}${K('S')}${K('D')} voar, ${K('Espaço')} e ${K('C')} subir e descer. ${G.port ? 'Peça para alguém falar com Caronte.' : 'Chegue perto do que brilha.'} ${K('F')} assistir`;
    if (e.hidden) e.hidden = false; if (this.tt !== t || !e.querySelector('.forca')) { this.tt = t; e.innerHTML = `<span class="forca"><i></i></span>${t}`; } const b = e.querySelector('.forca i'), w = Math.round(this.f * 100) + '%'; if (b.style.width !== w) b.style.width = w; e.classList.toggle('fraca', this.f < .22);
  },

  // ---------- todo mundo: o que as almas estão mexendo e o vulto das outras almas ----------
  mundo(dt) {
    const L = G.L; if (!L) return; for (const l of (this.apagadas || []).slice()) if (G.t > l.fim) { l.fim = 0; delete l.on; this.chamas(l, true); this.apagadas.splice(this.apagadas.indexOf(l), 1); }
    const t = TIME.value, S = []; for (const a of NET.A.values()) { const s = a.morto ? a.alma : null, vejo = !!(s && G.dead && !s.k && !a.sumiu && G.state === 'noite'); if (vejo && !a.vulto) { a.vulto = this.vulto(CORES[a.i]); GFX.scene.add(a.vulto); a.vp = new V3(s.x, s.y, s.z); } if (a.vulto) { a.vulto.visible = vejo; if (vejo) { const v = a.vp; if (Math.hypot(v.x - s.x, v.z - s.z) > 5) v.set(s.x, s.y, s.z); v.x = damp(v.x, s.x, 10, dt); v.y = damp(v.y, s.y, 10, dt); v.z = damp(v.z, s.z, 10, dt); a.vulto.position.set(v.x, v.y - .95 + Math.sin(t * 2 + a.i) * .05, v.z); a.vulto.rotation.y = s.yaw + Math.PI; } } if (s && s.k) S.push(s); }
    if (this.poss) S.push(this.poss);
    for (const s of S) { const P = this.lugar(s.k, s.i); if (!P) continue; const tr = Math.sin(t * .9 + s.i) > .35 || G.dead ? 1 : 0; if (s.k === 'i' && P.it.st === 'mundo' && P.it.rest) { P.it.mesh.rotation.z = Math.sin(t * 39) * .055 * tr; P.it.mesh.position.x = P.it.pos.x + Math.sin(t * 47) * .006 * tr; P.it.treme = 1; } else if ((s.k === 'r' || s.k === 'q') && P.m) { const h = P.h || P.m; if (h.userData.rz === undefined) h.userData.rz = h.rotation.z; if (!FANT.fx.length) h.rotation.z = h.userData.rz + Math.sin(t * 31) * .006 * tr; } else if (s.k === 'l' && !P.l.fim) { P.l.on = Math.sin(t * 23) + Math.sin(t * 37.3) < .9; P.l.pis = 1; } }
    // o que a alma largou volta ao normal
    for (const it of G.items) if (it.treme && !S.some(s => s.k === 'i' && s.i === it.id)) { it.treme = 0; if (it.st === 'mundo') it.mesh.rotation.z = 0; } for (const l of this.luzes) if (l.pis && !S.some(s => s.k === 'l' && s.i === this.idLuz(l))) { l.pis = 0; if (!l.fim) delete l.on; }
  },
  limpa() { this.desliga(); for (const a of NET.A.values()) if (a.vulto) { GFX.scene.remove(a.vulto); a.vulto = null; } this.apagadas = []; this.hc = {}; this.corpo = null; this.voltou = 0; this.lista = []; for (const s of this.brilhos || []) if (s.parent) s.parent.remove(s); this.brilhos = []; },
  // o que vai para os outros: lugar, altura, para onde olha, tipo e número da coisa
  estado() { if (!FANT.on || !G.dead) return null; const p = G.p, o = this.poss; return [I2(p.pos.x), I2(p.Y + this.alt), I2(p.pos.z), I2(p.yaw % TAU), o ? this.TIPO.indexOf(o.k) : 0, o ? o.i : 0, NET.fase]; },
  le(v) { if (!nums(v) || v.length < 7 || v[6] !== NET.fase) return null; return { x: v[0] / 100, y: v[1] / 100, z: v[2] / 100, yaw: v[3] / 100, k: this.TIPO[v[4]] || '', i: v[5] }; }
};

/* ----- a assombração antiga passa a usar o modo alma ----- */
Object.assign(FANT, {
  liga() { if (this.on) { ALMA.desliga(); ALMA.quis = 1; SND.tone(600, .6, 'sine', .15, { to: 900, vib: 9 }); } else ALMA.liga(); },
  reset() { ALMA.desliga(); this.on = false; this.cd = 0; for (const q of this.fx) { q.t = 0; try { q.f(q, 0); } catch (e) { } } this.fx = []; this.hc = {}; this.mira = null; document.body.classList.remove('fantasma'); },
  usa() { if (ALMA.poss) ALMA.golpe(); else ALMA.entra(ALMA.mira); },
  tecla(c) { if (c === 'KeyF') { this.liga(); return true; } if (this.on && c === 'KeyE') { if (ALMA.poss) ALMA.sai(); else ALMA.entra(ALMA.mira); return true; } return false; },
  step(dt) { for (const q of this.fx.slice()) { q.t -= dt; q.f(q, dt); if (q.t <= 0) { q.t = 0; q.f(q, dt); this.fx.splice(this.fx.indexOf(q), 1); } } if (this.on && (!G.dead || !NET.on)) ALMA.desliga(); ALMA.mundo(dt); }
});
{ const mo = NET.morto; NET.morto = function (dt) { if (FANT.on && G.state === 'noite') return ALMA.passo(dt); mo.call(this, dt); GFX.blackout = Math.max(0, (GFX.blackout || 0) - dt); if (this.vendo && G.dead && !FANT.on) { if (!ALMA.quis && this.vivos().length) return ALMA.liga(); const e = $('#assiste'); if (!e.hidden && !e.textContent.includes('alma')) e.textContent = e.textContent.replace(' F: virar assombração.', '') + ' F: voltar a ser alma.'; } }; }
{ const fe = NET.fecha; NET.fecha = function (L) { ALMA.desliga(); return fe.call(this, L); }; }
// na virada da noite, quem está vivo pode demorar uns instantes para chegar: sem isto o capitão morto achava que todos tinham caído
{ const fi = NET.fim; NET.fim = function (how) { if (how === 'morto' && this.host && [...this.A.values()].some(a => !a.morto)) return; return fi.call(this, how); }; }
{ const mr = NET.morreu; NET.morreu = function (k) { ALMA.corpo = { x: G.p.pos.x, z: G.p.pos.z, Y: G.p.Y, L: G.L }; ALMA.voltou = ALMA.quis = 0; return mr.call(this, k); }; }
{ const cl = G.clear; G.clear = function () { ALMA.limpa(); FANT.reset(); return cl.call(this); }; const en = G.enter; G.enter = function (L, port) { const r = en.call(this, L, port); ALMA.quis = 0; ALMA.luzes = port ? [] : L.lamps.filter(l => !l.barco && l.k >= 3 && l !== ALMA.lume && ![...NET.A.values()].some(a => a.lamp === l)); return r; }; }
{ const p0 = NET.pres; NET.pres = function (o) { if (o && 'q' in o && o.q) o.al = ALMA.estado(); return p0.call(this, o); }; const r0 = Amigo.prototype.recebe; Amigo.prototype.recebe = function (d) { r0.call(this, d); this.alma = ALMA.le(d.al); }; const s0 = Amigo.prototype.sai; Amigo.prototype.sai = function () { if (this.vulto) { GFX.scene.remove(this.vulto); this.vulto = null; } return s0.call(this); }; }
// a alma sente os vivos: o nome deles aparece através das paredes; o das outras almas anda junto com o vulto
{ const te = NET.tela; NET.tela = function (dt) { te.call(this, dt); if (!FANT.on || G.state !== 'noite') return; const c = GFX.cam, v = this.vv, W = innerWidth, H = innerHeight; for (const a of this.A.values()) { const t = a.tag, s = a.morto ? a.alma : null; if (!t || !a.a || (a.morto && !s)) continue; const P = s ? { x: s.x, y: s.y + .55, z: s.z } : { x: a.pos.x, y: a.Y + 2.05, z: a.pos.z }, d = Math.hypot(P.x - c.position.x, P.z - c.position.z); v.set(P.x, P.y, P.z).project(c); const on = v.z < 1 && d < 45 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1; t.hidden = !on; if (!on) continue; if (t.firstChild.nextSibling.textContent !== a.n) t.lastChild.textContent = a.n; t.style.transform = `translate(-50%,-100%) translate(${Math.round((v.x * .5 + .5) * W)}px,${Math.round((.5 - v.y * .5) * H)}px) scale(${clamp(1.15 - d / 34, .5, 1.05).toFixed(2)})`; } }; }
PEDIDOS.fp = (a, k, i, ac, dx, dz) => { if (a.morto && G.L && !G.port) ALMA.faz(a.id, k, i, ac ? 1 : 0, dx, dz); };
AVISOS.fp = (quem, k, i, ac) => { if (G.L && ALMA.TIPO.includes(k) && k) ALMA.efeito(quem, k, i, ac); };
AVISOS.fm2 = (id, n) => { const it = NET.item(n); if (id === NET.me && it) ALMA.morde(it); };
