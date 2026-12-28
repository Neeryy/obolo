/* ===== Quando o time inteiro cai: GAME OVER vermelho, a tela treme, as mãos do demônio agarram o letreiro,
   o rosto aparece, abre a boca e suga. Os fantasmas fogem e possuem coisas para escapar.
   Quem resiste por último ganha a medalha "A alma mais corajosa". ===== */

/* ---------- a medalha: fica guardada neste computador e passa para quem ganhar depois ---------- */
const MEDALHA = {
  le() { try { const v = JSON.parse(localStorage.getItem('obolo1m') || 'null'); if (v && typeof v === 'object') return { tem: !!v.tem, vezes: Math.max(0, Math.min(99, v.vezes | 0)) }; } catch (e) { } return { tem: false, vezes: 0 }; },
  grava(v) { try { localStorage.setItem('obolo1m', JSON.stringify(v)); } catch (e) { } this.v = v; },
  get tem() { return (this.v || (this.v = this.le())).tem; },
  get vezes() { return (this.v || (this.v = this.le())).vezes; },
  ganha() { const v = this.le(); this.grava({ tem: true, vezes: Math.min(99, v.vezes + 1) }); this.hud(); },
  perde() { const v = this.le(); if (v.tem) this.grava({ tem: false, vezes: v.vezes }); this.hud(); },
  hud() { const e = $('#medalhaHud'); if (!e) return; e.hidden = !this.tem || NET.on; e.lastChild.textContent = this.vezes > 1 ? `A alma mais corajosa ×${this.vezes}` : 'A alma mais corajosa'; },
  // a medalha no peito do boneco
  peito(b, g) { b.peca('medalha', 0, 1.02, .262, 0, 0, 0, 1, { g, jit: 0 }); }
};
{ const de = ROUPA.de; ROUPA.de = function (r) { const o = de.call(this, r); o.med = r && Number.isInteger(r.med) ? Math.max(0, Math.min(99, r.med)) : 0; return o; }; const mi = ROUPA.minha; ROUPA.minha = function () { const r = mi.call(this); return Object.assign({}, r, { med: MEDALHA.tem ? Math.max(1, MEDALHA.vezes) : 0 }); }; }
{ const bo = boneco; boneco = function (i, rr) { const v = bo(i, rr), r = ROUPA.de(rr); if (r.med) { const body = v.root.children[0], m = make((b, g) => MEDALHA.peito(b, g)); (body || v.root).add(m); } return v; }; }
{ const rc = Amigo.prototype.recebe; Amigo.prototype.recebe = function (d) { rc.call(this, d); if (d && d.r && typeof d.r === 'object') this.med = Number.isInteger(d.r.med) && d.r.med > 0 ? 1 : 0; }; }
{ const te = NET.tela; NET.tela = function (dt) { te.call(this, dt); const mh = $('#medalhaHud'); if (mh && mh.hidden !== (!MEDALHA.tem || this.on)) MEDALHA.hud(); for (const a of this.A.values()) if (a.tag) a.tag.classList.toggle('medalha', !!a.med); const T = $('#turma'); if (T && T.children.length) { const A = [...this.A.values()]; [...T.children].forEach((li, i) => li.classList.toggle('medalha', i === 0 ? MEDALHA.tem : !!(A[i - 1] && A[i - 1].med))); } }; }

/* ---------- desenhos do demônio ---------- */
const DPECA = (n, o) => make((b, g) => b.peca(n, 0, 0, 0, 0, 0, 0, 1, Object.assign({ g, jit: 0 }, o)));
function maoDemonio(s) {
  // pulso na origem, dedos para baixo (-y), palma virada para +z; a outra mão é o espelho desta
  const root = new THREE.Group(), lado = [s, 1, 1], pc = (n, sy = 1) => make((b, g) => b.peca(n, 0, 0, 0, 0, 0, 0, [s, sy, 1], { g, jit: 0 })); root.add(make((b, g) => b.peca('dm_palma', 0, 0, 0, 0, 0, 0, lado, { g, jit: 0 })));
  const dedos = [], L = [[.42, .33, .26], [.48, .38, .29], [.46, .36, .28], [.39, .3, .24]], L0 = [.44, .34, .27];
  for (let i = 0; i < 4; i++) { const f = [], g0 = new THREE.Group(); g0.position.set((i - 1.5) * .26, -1.02, 0); root.add(g0); let pai = g0;
    for (let k = 0; k < 3; k++) { const l = L[i][k], gr = new THREE.Group(); gr.add(pc('dm_dedo' + k, l / L0[k])); pai.add(gr); f.push(gr); const nx = new THREE.Group(); nx.position.y = -l; gr.add(nx); pai = nx; }
    dedos.push(f); }
  const pol = new THREE.Group(); pol.position.set(s * .5, -.5, .1); root.add(pol); pol.rotation.z = s * -.7; pol.add(pc('dm_polegar'));
  return { root, dedos, pol, curva(a) { dedos.forEach((f, i) => { const v = 1 + (i - 1.5) * .04; f[0].rotation.x = -a * v; f[0].rotation.z = (i - 1.5) * .13 * Math.min(1, Math.abs(a)); f[1].rotation.x = -a * .2 * v; f[2].rotation.x = -a * .08; }); pol.rotation.x = -a * .6; } };
}
function rostoDemonio() {
  const root = new THREE.Group(), boca = DPECA('dm_boca'), queixo = new THREE.Group(), giro = new THREE.Group(); root.add(DPECA('dm_rosto'), boca, queixo, giro);
  queixo.position.set(0, -.05, -.3); queixo.add(DPECA('dm_queixo')); giro.position.set(0, -.55, .5); giro.add(DPECA('dm_giro')); // redemoinho de brasa dentro da boca
  return { root, queixo, giro, boca };
}
function fantasmaDemonio(cor) {
  return make((b, g) => { g.peca('bo_fantasma', 0, 0, 0, 0, 0, 0, 1, { tinta: '#cfeaff', k: .2, jit: 0 }); g.peca('dm_lenco', 0, 0, 0, 0, 0, 0, 1, { tinta: cor, k: .3, jit: 0 }); }); // aceso por dentro, para se ver no escuro
}
// coisas que dá para possuir
const COISAS = {
  caixao: b => { b.peca('dm_caixao'); },
  lapide: b => { b.peca('dm_lapide'); },
  barril: b => { b.peca('o_barril', 0, -.58, 0, 0, 0, 0, [1.26, 1.387, 1.26]); },
  ancora: b => { b.peca('ancora', 0, -1.17, .36, 0, 0, 0, 2.35); },
  lanterna: (b, g) => { b.peca('caronte_lampada', 0, -.55, 0, 0, 0, 0, 1.1 / .4, { g }); }
};
// uma letra do GAME OVER, vermelha, com escorrido
function letraDemonio(ch) {
  const c = document.createElement('canvas'); c.width = 192; c.height = 256; const x = c.getContext('2d');
  x.font = 'bold 210px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = '#ff1a08'; x.shadowBlur = 26; const gr = x.createLinearGradient(0, 30, 0, 230); gr.addColorStop(0, '#ff3a26'); gr.addColorStop(.55, '#c40c0c'); gr.addColorStop(1, '#5e0202'); x.fillStyle = gr; x.fillText(ch, 96, 128); x.shadowBlur = 0; x.lineWidth = 5; x.strokeStyle = '#2a0000'; x.strokeText(ch, 96, 128);
  const r = RNG(ch.charCodeAt(0) * 7); x.fillStyle = '#a00808'; for (let i = 0; i < 4; i++) { const px = 40 + r() * 112, L = 20 + r() * 50; x.fillRect(px, 196, 6, L); x.beginPath(); x.arc(px + 3, 196 + L, 6, 0, TAU); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); m.renderOrder = 5; return m;
}

/* ---------- a cena e a fuga ---------- */
const DEM = {
  on: false, SOLO_META: 40, M: new V3(0, -5.3, 11),
  comeca(seed, fim) {
    if (this.on || !G.L) return; this.on = true; this.fim = fim; this.limpa(); this.bateu = this.urrou = this.sugou = 0; this.olha = null; this.vz = this.bat = 0; this.pc = this.pl = null; this.tf = this.t0 = 0; this.t = 0; this.fase = 'go'; this.r = RNG(seed >>> 0); this.seed = seed; this.fx = { sh: 0 }; this.ok = false; this.venc = null; this.feito = false;
    FANT.reset(); VID.fecha(); if (MAPA.on) MAPA.toggle(); document.body.classList.add('cinema', 'demonio'); $('#morte').hidden = true; $('#assiste').hidden = true; SND.play(null);
    const L = G.L, b = L.boat; this.O = new V3(b.x, 80, b.z); const A = this.A = new THREE.Group(); A.position.copy(this.O); GFX.scene.add(A);
    this.esc = []; for (const o of GFX.scene.children) if (o !== A && !o.isLight && !o.isCamera && o.visible) { o.visible = false; this.esc.push(o); } if (G.vm) G.vm.visible = false;
    this.lampas = L.lamps.splice(0); this.amb = { fog: GFX.scene.fog, h: GFX.hemi.intensity, hc: GFX.hemi.color.clone(), hg: GFX.hemi.groundColor.clone(), mo: GFX.moon.intensity, sp: GFX.spot.intensity }; GFX.scene.fog = new THREE.FogExp2(new THREE.Color('#1c0303'), .011); const U = GFX.post.m.uniforms; this.amb.mc = U.mc.value.clone(); this.amb.gr = U.grade.value.clone(); this.amb.ex = U.expo.value; U.mc.value.set('#000000'); U.grade.value.set(1.12, .86, .8); U.expo.value = 1.45; GFX.hemi.color.set('#5a1010'); GFX.hemi.groundColor.set('#200202'); GFX.hemi.intensity = .32; GFX.moon.intensity = .05;
    const P = (x, y, z, c, k) => { const l = { x: this.O.x + x, y: this.O.y + y, z: this.O.z + z, c: new THREE.Color(c), k, steady: 1 }; L.lamps.push(l); return l; };
    this.lBoca = P(0, -2, 10, '#ff3a10', 0); this.lFundo = P(0, -18, 22, '#ff2a10', 30); P(-22, -10, 26, '#ff4a12', 18); P(22, -10, 26, '#ff4a12', 18); this.lMao = P(0, 7, 39, '#ff6a3a', 16); this.lRosto = P(0, -6, 24, '#ff5a2a', 0); this.rim = [P(-17, 13, -3, '#ff4012', 0), P(17, 13, -3, '#ff4012', 0)];
    // o fundo: chão de brasas, pedras flutuando e faíscas
    A.add(new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2).translate(0, -24, 0), new THREE.MeshBasicMaterial({ color: '#3d0603' })));
    A.add(make((bb, gg) => { const r = RNG(9); for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 30 + r() * 40, x = Math.cos(a) * d, z = 20 + Math.sin(a) * d * .8, y = -12 + r() * 30, s = .8 + r() * 2.6; bb.peca('dm_pedra', x, y, z, 0, i * 2.3, 0, s, { g: gg }); } for (let i = 0; i < 14; i++) { const x = (r() - .5) * 120, z = -20 + r() * 90, l = 2 + r() * 3, h = 10 + r() * 16; bb.peca('dm_estaca', x, -24 + h * .5, z, 0, i * 1.7, 0, [l * 2, h, l * 2], { g: gg }); } }));
    { const n = 260, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 90; p[i * 3 + 1] = -15 + Math.random() * 35; p[i * 3 + 2] = Math.random() * 60; } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); this.vento = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ff8a4a', size: .22, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); A.add(this.vento); }
    // GAME OVER, mãos e rosto
    this.letras = [...'GAME OVER'].map((ch, i) => { if (ch === ' ') return null; const m = letraDemonio(ch); m.position.set((i - 4) * 1.45, 1.8, 35); m.scale.setScalar(.01); A.add(m); return { m, x0: (i - 4) * 1.45, i, voa: 0 }; }).filter(Boolean);
    this.maos = [-1, 1].map(s => { const h = maoDemonio(s); h.root.position.set(s * 3.2, 15, 34.25); h.root.scale.setScalar(1.5); h.root.rotation.set(-1.05, Math.PI, s * .06); A.add(h.root); return h; });
    this.cara = rostoDemonio(); this.cara.root.scale.setScalar(10); this.cara.root.position.set(0, -70, 0); A.add(this.cara.root);
    // os fantasmas
    const ids = [NET.on ? NET.me : 'eu', ...[...NET.A.values()].filter(a => !a.sumiu).map(a => a.id)]; this.F = new Map();
    ids.forEach((id, k) => { const a = NET.A.get(id), cor = CORES[(a ? a.i : NET.i || 0) & 3], m = fantasmaDemonio(cor); m.visible = false; A.add(m); const tag = document.createElement('div'); tag.className = 'demNome'; tag.textContent = a ? a.n : (NET.nick || 'Você'); tag.hidden = true; $('#dem').append(tag); const x = (k - (ids.length - 1) / 2) * 2.6;
      this.F.set(id, { id, n: a ? a.n : (NET.nick || 'Você'), m, tag, p: new V3(x, .5, 34), v: new V3(), alvo: new V3(x, .5, 34), poss: -1, fora: false, eu: id === ids[0], quando: 0, dash: 0 }); });
    this.eu = this.F.get(ids[0]); this.vivos0 = ids.length; this.coisas = []; this.prox = 0; this.envia = 0; this.ordem = [];
    const p = G.p; p.yaw = 0; p.pitch = 0; G.dead = G.dead || 'demonio';
    $('#dem').hidden = false; $('#demHud').hidden = true; $('#demMed').hidden = true; $('#demTxt').textContent = '';
    SND.tone(55, 4, 'sawtooth', .16, { to: 38 }); SND.noise(2.5, 120, .6, .15);
  },
  limpa() { const d = $('#dem'); d.classList.remove('med', 'fim'); $('#demAviso').className = ''; $('#demTxt').textContent = ''; $('#demMed').hidden = true; $('#demHud').hidden = true; },
  acaba() {
    if (!this.on) return; this.on = false; this.limpa(); document.body.classList.remove('cinema', 'demonio'); $('#dem').hidden = true; for (const f of this.F.values()) f.tag.remove();
    if (this.A) GFX.scene.remove(this.A); for (const o of this.esc || []) o.visible = true; this.esc = []; const L = G.L; if (L) { L.lamps.length = 0; L.lamps.push(...this.lampas); }
    const a = this.amb; if (a) { GFX.scene.fog = a.fog; GFX.hemi.intensity = a.h; GFX.hemi.color.copy(a.hc); GFX.hemi.groundColor.copy(a.hg); GFX.moon.intensity = a.mo; const U = GFX.post.m.uniforms; U.mc.value.copy(a.mc); U.grade.value.copy(a.gr); U.expo.value = a.ex; } GFX.fx.fade = 0;
    const f = this.fim; this.fim = null; if (f) f();
  },
  // uma coisa nova entra no salão, flutuando
  nasce(i) { const r = this.r, tipos = Object.keys(COISAS), k = tipos[Math.floor(r() * tipos.length)], m = make(COISAS[k]); m.scale.setScalar(1.6); const x = (r() - .5) * 56, y = -6 + r() * 16, z = 22 + r() * 26; m.position.set(x, y, z); this.A.add(m);
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.halo(), color: '#7af0ff', transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); h.scale.setScalar(4); m.add(h);
    this.coisas.push({ i, k, m, h, p: new V3(x, y, z), v: new V3((r() - .5) * 2, (r() - .5), 0), rot: new V3(r() - .5, r() - .5, r() - .5), vida: 5.5, dono: null, foi: false }); },
  halo() { if (this.hx) return this.hx; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.35, 'rgba(160,230,255,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return this.hx = new THREE.CanvasTexture(c); },
  forca(t) { return 1.2 + .16 * Math.max(0, t); },
  puxa(p, k, dt, t) { const M = this.M, dx = M.x - p.x, dy = M.y - p.y, dz = M.z - p.z, d = Math.hypot(dx, dy, dz) || 1, F = this.forca(t) * (1 + 30 / (d + 6)) * k; return [dx / d * F * dt, dy / d * F * dt, dz / d * F * dt, d]; },
  tecla(c) {
    if (this.fase !== 'jogo') return true; const f = this.eu;
    if (c === 'KeyE' && f && !f.fora) { if (f.poss >= 0) return this.solta(f, true), true; let best = null, bd = 3.2; for (const o of this.coisas) if (!o.foi && !o.dono) { const d = o.p.distanceTo(f.p); if (d < bd) { bd = d; best = o; } } if (best) { best.dono = f.id; f.poss = best.i; f.m.visible = false; SND.tone(300, .25, 'triangle', .15, { to: 600 }); this.diz('Você possuiu ' + this.nome(best.k)); } else SND.click(1); return true; }
    if ((c === 'ShiftLeft' || c === 'ShiftRight') && f && !f.fora && f.dash <= 0 && f.poss < 0) { const p = G.p, fw = this.frente(p.yaw, p.pitch); f.v.addScaledVector(fw, 11); f.dash = 3.5; SND.noise(.3, 900, 1, .15); return true; }
    return true;
  },
  diz(t) { if (this.fase === 'medalha') return; const e = $('#demAviso'); e.textContent = t; e.className = ''; void e.offsetWidth; e.className = 'on'; },
  nome(k) { return { caixao: 'um caixão', lapide: 'uma lápide', barril: 'um barril', ancora: 'uma âncora', lanterna: 'uma lanterna' }[k] || 'uma coisa'; },
  solta(f, empurra) { const o = this.coisas.find(o => o.i === f.poss); f.poss = -1; f.m.visible = !f.fora; if (o) { o.dono = null; if (empurra && f.eu) { const p = G.p; f.v.addScaledVector(this.frente(p.yaw, p.pitch), 6); } } },
  frente(yaw, pitch) { return new V3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)); },
  engole(f) { if (f.fora) return; f.fora = true; f.quando = this.t; this.ordem.push(f.id); if (f.poss >= 0) { const o = this.coisas.find(o => o.i === f.poss); if (o) o.foi = true; f.poss = -1; } f.m.visible = false; f.tag.hidden = true; SND.scream(); SND.crash(null); this.fx.sh = 1;
    if (f.eu) { this.diz('Você foi engolido!'); if (NET.cli) NET.ask('dg'); } else if (NET.host) NET.tell('dg', f.id); if (f.eu && NET.host) NET.tell('dg', f.id); this.confere(); },
  confere() {
    if (this.venc || this.fase !== 'jogo') return; const V = [...this.F.values()].filter(f => !f.fora);
    if (!NET.on) { if (V.length === 0) return this.final(null); if (this.t - this.t0 >= this.SOLO_META) return this.final(this.eu.id); return; }
    if (!NET.host) return; if (this.vivos0 >= 2 && V.length <= 1) { const id = V.length ? V[0].id : this.ordem[this.ordem.length - 1]; NET.tell('dm', id); this.final(id); } else if (this.vivos0 < 2 && V.length === 0) { const id = this.ordem[this.ordem.length - 1]; NET.tell('dm', id); this.final(id); }
  },
  final(id) { if (this.venc !== null && this.venc !== undefined && this.fase === 'medalha') return; this.venc = id || ''; this.fase = 'medalha'; this.tf = this.t; $('#dem').classList.add('fim'); if (id) $('#dem').classList.add('med'); $('#demAviso').className = ''; const f = id && this.F.get(id);
    if (f) { if (f.eu) MEDALHA.ganha(); else if (NET.on) MEDALHA.perde(); $('#demMed').hidden = false; $('#demMed b').textContent = f.eu ? 'Você' : f.n; $('#demMed span').textContent = !NET.on ? `Resistiu ${this.SOLO_META} segundos à boca do demônio` : f.fora ? 'Foi o último a ser engolido' : 'Foi a última alma que o demônio não engoliu'; SND.jackpot(); SND.bell(); }
    else { $('#demTxt').textContent = 'Engolido. Ninguém escapou da boca do demônio.'; SND.growl(null, .5); }
    $('#demHud').hidden = true; },
  step(dt) {
    if (!this.on) return; if (G.state !== 'noite' || !G.L) return this.acaba(); this.t += dt; const t = this.t, A = this.A, c = GFX.cam, C = this.cara, eu = this.eu;
    $('#morte').hidden = true; $('#assiste').hidden = true; GFX.fx.hurt = 0; GFX.fx.stone = 0; GFX.spot.intensity = 0; if (G.vm) G.vm.visible = false;
    // GAME OVER aparece letra por letra e a tela começa a tremer
    { const ap = smooth(2.9, 3.05, t) * (1 - smooth(6.6, 7.0, t)); for (const l of this.letras) { if (l.voa) continue; const k = smooth(l.i * .09, l.i * .09 + .35, t); l.m.scale.setScalar(Math.max(.01, k * (1 + Math.sin(t * 13 + l.i) * .015))); const hx = l.x0 < 0 ? -3.2 : 3.2, pe = clamp(1 - Math.abs(l.x0 - hx) / 2.2) * ap; l.m.position.y = 1.8 - pe * .22 + Math.sin(t * 30 + l.i) * .02 * ap; l.m.rotation.z = (l.x0 - hx) * .06 * pe; } }
    let sh = smooth(.8, 2.4, t) * .25 + this.fx.sh; this.fx.sh = Math.max(0, this.fx.sh - dt * 1.8);
    // as duas mãos descem e agarram o letreiro por cima
    const mh = smooth(2.0, 3.0, t), solta = smooth(6.6, 8.4, t); this.maos.forEach((h, j) => { const s = j ? 1 : -1, pr = h.root.position; pr.set(lerp(s * 3.2, s * 17, solta), lerp(lerp(15, 3.72, mh), -9, solta), lerp(34.25, 14, solta)); h.root.scale.setScalar(lerp(1.5, 5.6, solta)); h.root.rotation.set(lerp(-1.05, -1.35, solta) + Math.sin(t * 2.3 + j) * .03 * solta, Math.PI + s * lerp(.06, .35, solta), s * lerp(.06, .2, solta)); h.curva(t < 2.9 ? -.2 : t < 6.4 ? -.2 + smooth(2.85, 3.15, t) * 1.27 + Math.sin(t * 14 + j) * .02 : lerp(1.07, .45, smooth(6.4, 7, t)) + Math.sin(t * 3 + j) * .08 * solta); });
    if (t > 3.0 && !this.bateu) { this.bateu = 1; this.fx.sh = 1.2; SND.thud(null, .9); SND.tone(40, 1.2, 'square', .2, { to: 30 }); GFX.fx.flash = .25; }
    // o rosto sobe por trás e os olhos acendem
    const sobe = smooth(3.6, 5.6, t); this.lRosto.k = sobe * 36; for (const r of this.rim) r.k = sobe * 30; this.lMao.k = 16 * (1 - smooth(7, 9, t)); C.root.position.set(0, lerp(-80, 1, sobe), lerp(-10, -1, sobe)); C.root.rotation.set(Math.sin(t * .7) * .03, Math.sin(t * .5) * .05, 0); if (t > 5.0 && !this.urrou) { this.urrou = 1; SND.growl(null, .8); SND.tone(70, 2, 'sawtooth', .18, { to: 45, vib: 6 }); this.fx.sh = .8; }
    // a boca abre e começa a sugar
    const abre = smooth(6.0, 7.2, t) * (this.fase === 'medalha' && this.venc ? 1 - smooth(this.tf + .4, this.tf + 1.4, t) : 1); C.queixo.rotation.x = abre * .95 + Math.sin(t * 9) * .02 * abre; C.giro.rotation.z -= dt * (2 + abre * 6); C.giro.scale.setScalar(.6 + abre * .5); this.lBoca.k = abre * 34; this.M.set(0, -5.3 - abre * 2.6, 11);
    if (abre > .3) sh += .12 * abre; if (t > 6.2 && !this.sugou) { this.sugou = 1; SND.howl(null); this.vz = 0; }
    if (abre > .2 && this.fase !== 'medalha') { if ((this.vz -= dt) <= 0) { this.vz = .45; SND.noise(.6, 180 + abre * 120, .7, .05 + abre * .07); } }
    // as letras são arrancadas e engolidas
    for (const l of this.letras) { if (t > 6.9 + l.i * .12) l.voa = l.voa || 1; if (!l.voa) continue; const m = l.m, M = this.M, d = m.position.distanceTo(M); m.position.lerp(M, clamp(dt * (1.4 + l.voa * 2.2) / Math.max(1, d * .05))); l.voa += dt; m.rotation.z += dt * (3 + l.i); m.scale.setScalar(Math.max(.01, Math.min(1, d / 14))); if (d < 1.5) m.visible = false; }
    // vento de faíscas indo para a boca
    { const P = this.vento.geometry.attributes.position, a = P.array, M = this.M, k = abre; for (let i = 0; i < a.length; i += 3) { const dx = M.x - a[i], dy = M.y - a[i + 1], dz = M.z - a[i + 2], d = Math.hypot(dx, dy, dz) || 1; const v = (2 + 40 * k / (d * .15 + 1)) * dt; a[i] += dx / d * v; a[i + 1] += dy / d * v + dt * .6; a[i + 2] += dz / d * v; if (d < 3 || a[i + 2] < 4) { a[i] = (Math.random() - .5) * 90; a[i + 1] = -15 + Math.random() * 35; a[i + 2] = 30 + Math.random() * 30; } } P.needsUpdate = true; }
    if (t > 8.6 && this.fase === 'go') { this.fase = 'jogo'; this.t0 = t; for (const f of this.F.values()) { f.m.visible = true; f.tag.hidden = false; } $('#demHud').hidden = false; this.diz('FUJA DA BOCA!'); SND.sting(); }
    if (this.fase === 'jogo' || this.fase === 'medalha') this.joga(dt, t, abre);
    // câmera: primeiro a cena, depois atrás do seu fantasma (ou de quem ainda resiste)
    const O = this.O; let cx, cy, cz, lx, ly, lz;
    if (this.fase === 'go') { const k = smooth(4.2, 7.0, t); cx = 0; cy = lerp(2.2, 5, k); cz = lerp(43.5, 49, k); lx = 0; ly = lerp(2.2, 0, k); lz = lerp(30, 0, k); }
    else { let f = eu; if (f.fora) { const V = [...this.F.values()].filter(q => !q.fora); this.olha = V.includes(this.olha) ? this.olha : V[0]; f = this.olha || eu; } const p = G.p, fw = this.frente(p.yaw, p.pitch), q = f.poss >= 0 ? (this.coisas.find(o => o.i === f.poss) || f).p : f.p;
      if (this.fase === 'medalha' || (eu.fora && !this.olha)) { cx = 0; cy = 6; cz = 50; lx = 0; ly = 0; lz = 0; } else { cx = q.x - fw.x * 5; cy = q.y - fw.y * 5 + 1.6; cz = q.z - fw.z * 5; lx = q.x + fw.x * 6; ly = q.y + fw.y * 6 + .8; lz = q.z + fw.z * 6; } }
    const pc = this.pc || (this.pc = new V3(cx, cy, cz)), pl = this.pl || (this.pl = new V3(lx, ly, lz)); const kk = this.fase === 'go' ? 1 : clamp(dt * 8); pc.lerp(new V3(cx, cy, cz), kk); pl.lerp(new V3(lx, ly, lz), kk);
    const j = sh * sh * .9; c.position.set(O.x + pc.x + (Math.random() - .5) * j, O.y + pc.y + (Math.random() - .5) * j, O.z + pc.z); c.lookAt(O.x + pl.x, O.y + pl.y, O.z + pl.z); c.rotation.z += (Math.random() - .5) * j * .06; c.fov = 70; c.updateProjectionMatrix(); c.updateMatrixWorld(true);
    
    G.p.pos.set(c.position.x, 0, c.position.z); G.p.Y = c.position.y - 1.6;
    GFX.fx.fade = t < .5 ? 1 - t * 2 : this.fase === 'medalha' ? smooth(this.tf + 4.2, this.tf + 5.2, t) : 0;
    // nomes por cima dos fantasmas
    const W = innerWidth, H = innerHeight, v = this.vv || (this.vv = new V3()); for (const f of this.F.values()) { if (f.eu || f.fora || f.poss >= 0 || this.fase === 'go') { f.tag.hidden = true; continue; } v.set(O.x + f.p.x, O.y + f.p.y + 2, O.z + f.p.z).project(c); f.tag.hidden = v.z > 1; f.tag.style.transform = `translate(-50%,-100%) translate(${Math.round((v.x * .5 + .5) * W)}px,${Math.round((.5 - v.y * .5) * H)}px)`; }
    if (this.fase === 'medalha' && t > this.tf + 5.4) this.acaba();
  },
  joga(dt, t, abre) {
    const tj = t - this.t0, eu = this.eu, p = G.p, A = this.A;
    // coisas novas entram de tempos em tempos (a mesma sequência em todos os computadores)
    while (this.fase === 'jogo' && tj >= this.prox) { this.nasce(this.coisas.length); this.prox += this.coisas.length < 6 ? .4 : 2.2; }
    for (const o of this.coisas) { if (o.foi) continue; const dono = o.dono && this.F.get(o.dono);
      if (dono && !dono.fora) { o.p.lerp(dono.p, clamp(dt * 12)); o.m.rotation.x = Math.sin(t * 20) * .12; o.m.rotation.z = Math.sin(t * 17) * .12; o.h.material.color.set('#ff4a3a'); if (dono.eu) { const [, , , d] = this.puxa(o.p, 1, dt, tj); o.vida -= dt * (1 + 10 / (d + 5)); if (o.vida <= 0) { o.foi = true; SND.crash(null); this.diz(this.nome(o.k)[0].toUpperCase() + this.nome(o.k).slice(1) + ' se despedaçou!'); this.solta(dono, false); if (NET.cli) NET.ask('db', o.i); else if (NET.host) NET.tell('db', o.i); } } }
      else { o.dono = null; o.h.material.color.set('#7af0ff'); const [ax, ay, az, d] = this.puxa(o.p, .45, dt, tj); o.v.x += ax; o.v.y += ay; o.v.z += az; o.v.multiplyScalar(Math.exp(-.6 * dt)); o.p.addScaledVector(o.v, dt); o.m.rotation.x += o.rot.x * dt; o.m.rotation.y += o.rot.y * dt; o.m.rotation.z += o.rot.z * dt; if (d < 5) { o.foi = true; SND.crash(null); } }
      o.m.position.copy(o.p); if (o.foi) o.m.visible = false; o.h.visible = this.fase !== 'medalha'; o.h.material.opacity = .4 + Math.sin(t * 5 + o.i) * .15; }
    // o seu fantasma
    if (!eu.fora && this.fase === 'jogo') { const f = eu, fw = this.frente(p.yaw, p.pitch), rt = new V3(Math.cos(p.yaw), 0, -Math.sin(p.yaw)), a = new V3(); if (KEY.KeyW || KEY.ArrowUp) a.add(fw); if (KEY.KeyS || KEY.ArrowDown) a.sub(fw); if (KEY.KeyD || KEY.ArrowRight) a.add(rt); if (KEY.KeyA || KEY.ArrowLeft) a.sub(rt); if (KEY.Space) a.y += 1; if (KEY.KeyC || KEY.ControlLeft) a.y -= 1; if (a.lengthSq() > 1) a.normalize();
      const poss = f.poss >= 0; f.v.addScaledVector(a, (poss ? 6 : 9.2) * dt); const [ax, ay, az, d] = this.puxa(f.p, poss ? .3 : 1, dt, tj); f.v.x += ax; f.v.y += ay; f.v.z += az; f.v.multiplyScalar(Math.exp(-1.3 * dt));
      // a escuridão em volta não deixa ninguém fugir para longe
      const q = f.p; if (q.z > 54) f.v.z -= (q.z - 54) * 6 * dt; if (Math.abs(q.x) > 34) f.v.x -= Math.sign(q.x) * (Math.abs(q.x) - 34) * 6 * dt; if (q.y > 16) f.v.y -= (q.y - 16) * 6 * dt; if (q.y < -14) f.v.y += (-14 - q.y) * 6 * dt; if (q.z < 14 && Math.abs(q.x) > 6) f.v.z += (14 - q.z) * 4 * dt;
      q.addScaledVector(f.v, dt); f.dash = Math.max(0, f.dash - dt); if (d < 7.2) this.engole(f);
      if ((this.envia -= dt) <= 0) { this.envia = .1; const m = [Math.round(q.x * 10), Math.round(q.y * 10), Math.round(q.z * 10), f.poss]; if (NET.cli) NET.ask('dx', ...m); else if (NET.host) NET.tell('dx', f.id, ...m); }
      $('#demBar').style.width = poss ? clamp((this.coisas.find(o => o.i === f.poss) || { vida: 0 }).vida / 5.5) * 100 + '%' : '0%'; $('#demBar').parentNode.hidden = !poss;
      let perto = null; if (!poss) for (const o of this.coisas) if (!o.foi && !o.dono && o.p.distanceTo(q) < 3.2) { perto = o; break; } $('#demDica').textContent = poss ? 'E: sair e dar um impulso' : perto ? 'E: possuir ' + this.nome(perto.k) : f.dash > 0 ? '' : 'Shift: arranco';
      const pe = clamp(1 - (d - 7) / 16); GFX.fx.hurt = pe * .6; if (pe > .5 && (this.bat = (this.bat || 0) - dt) <= 0) { this.bat = .5; SND.heart(.4); } }
    // os outros fantasmas
    for (const f of this.F.values()) { if (!f.eu) { f.p.lerp(f.alvo, clamp(dt * 10)); if (NET.host && !f.fora && this.fase === 'jogo' && f.p.distanceTo(this.M) < 5.5 && this.t - (f.visto || 0) > 2) { /* o próprio dono avisa quando é engolido */ } } f.m.position.copy(f.p); f.m.rotation.y = Math.atan2(this.M.x - f.p.x, this.M.z - f.p.z) + Math.PI; f.m.rotation.z = Math.sin(t * 3 + f.p.x) * .1; f.m.visible = !f.fora && f.poss < 0 && !(f.eu && this.fase === 'medalha'); }
    if (this.fase === 'jogo') { const V = [...this.F.values()].filter(f => !f.fora), rest = !NET.on ? Math.max(0, this.SOLO_META - tj) : 0; $('#demTempo').textContent = !NET.on ? (eu.fora ? '' : `Resista mais ${Math.ceil(rest)} s para ganhar a medalha`) : eu.fora ? `Você foi engolido. Restam ${V.length}.` : `Ainda resistem ${V.length} de ${this.vivos0}`; this.confere(); if (NET.host && tj > 120 && !this.venc) { const id = V.sort((a, b) => b.p.distanceTo(this.M) - a.p.distanceTo(this.M))[0]; NET.tell('dm', id ? id.id : ''); this.final(id ? id.id : null); } if (!NET.on && eu.fora && !this.venc) this.final(null); }
  }
};

/* ---------- ligações ---------- */
{ const en = G.endNight; G.endNight = function (how) { if (DEM.on) return; if (how === 'morto' && !NET.on && !DEM.feito && G.state === 'noite' && G.L) { DEM.comeca((Math.random() * 1e9) | 0, () => { DEM.feito = 1; en.call(G, 'morto'); DEM.feito = 0; }); return; } return en.call(this, how); }; }
{ const nf = NET.fim; NET.fim = function (how) { if (DEM.on && !DEM.feito) return; if (how === 'morto' && this.host && !DEM.feito && G.state === 'noite' && G.L) { const s = (Math.random() * 1e9) | 0; this.tell('dv', s); DEM.comeca(s, () => { DEM.feito = 1; NET.fim('morto'); DEM.feito = 0; }); return; } return nf.call(this, how); }; }
{ const st = G.step; G.step = function (dt) { st.call(this, dt); DEM.step(dt); }; }
{ const ky = G.key; G.key = function (e) { if (DEM.on && this.state === 'noite') { if (e.code === 'Escape') return ky.call(this, e); DEM.tecla(e.code); return; } return ky.call(this, e); }; }
{ const lk = G.look; G.look = function (dx, dy) { if (DEM.on) { const p = this.p, s = .0021 * this.opt.sens; p.yaw -= dx * s; p.pitch = clamp(p.pitch - dy * s, -1.3, 1.3); return; } return lk.call(this, dx, dy); }; }
{ const tr = NET.troca; NET.troca = function () { if (DEM.on) { const V = [...DEM.F.values()].filter(f => !f.fora && !f.eu); if (V.length) DEM.olha = V[(V.indexOf(DEM.olha) + 1) % V.length]; return; } return tr.call(this); }; }
{ const cp = UI.caption; UI.caption = function (t, s, who) { if (DEM.on) return; return cp.call(this, t, s, who); }; }
{ const o4 = BARCA.outfit; BARCA.outfit = function () { o4.call(this); if (DEM.on) DEM.acaba(); MEDALHA.hud(); }; }
AVISOS.dv = s => { if (Number.isInteger(s)) DEM.comeca(s, null); };
AVISOS.dx = (id, x, y, z, poss) => { const f = DEM.on && DEM.F.get(id); if (!f || f.eu || !nums([x, y, z, poss])) return; f.alvo.set(x / 10, y / 10, z / 10); const era = f.poss; f.poss = poss | 0; if (era !== f.poss) { const o = DEM.coisas.find(o => o.i === era); if (o && o.dono === id) o.dono = null; const n = DEM.coisas.find(o => o.i === f.poss); if (n && !n.foi) n.dono = id; } };
PEDIDOS.dx = (a, x, y, z, poss) => { if (!DEM.on || !nums([x, y, z, poss])) return; AVISOS.dx(a.id, x, y, z, poss); NET.tell('dx', a.id, x, y, z, poss); };
AVISOS.dg = id => { const f = DEM.on && DEM.F.get(id); if (f && !f.fora) DEM.engole(f); };
PEDIDOS.dg = a => { const f = DEM.on && DEM.F.get(a.id); if (f && !f.fora) DEM.engole(f); };
AVISOS.db = i => { const o = DEM.on && DEM.coisas.find(o => o.i === i); if (o) { o.foi = true; o.m.visible = false; } };
PEDIDOS.db = (a, i) => { AVISOS.db(i); NET.tell('db', i); };
AVISOS.dm = id => { if (DEM.on && typeof id === 'string') DEM.final(id || null); };
addEventListener('load', () => MEDALHA.hud());
{ const sh = UI.show; UI.show = function (k) { if (DEM.on) { DEM.fim = null; DEM.acaba(); } return sh.apply(this, arguments); }; const cl = G.clear; G.clear = function () { if (DEM.on) { DEM.fim = null; DEM.acaba(); } return cl.apply(this, arguments); }; }
