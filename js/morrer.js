'use strict';
/* ===== Dá para matar os monstros =====
   Cada um aguenta uma quantidade de vida (HP). Tiro e objeto arremessado tiram vida; quem morre se desfaz na frente de todo mundo
   e deixa um item que só ele tem. Depois de uns minutos, outro igual aparece, mas o item é um só por noite.
   Quem decide é o capitão: ele avisa os amigos com 'vm' (levou tiro) e 'mt' (morreu). */
const UNICO = { // o item de cada um: nome, valor, peso e quanto quebra
  anjo: { n: 'Auréola Rachada', v: [34, 44], kg: 2, frag: .6 }, vampiro: { n: 'Dentadura do Conde', v: [22, 30], kg: .5, frag: .5, tr: 'brilha' }, cavaleiro: { n: 'Ferradura Fantasma', v: [30, 38], kg: 1.5, frag: .3 },
  lobisomem: { n: 'Coleira do Rex', v: [28, 36], kg: 1, frag: .3 }, gorgona: { n: 'Cacho da Górgona', v: [26, 34], kg: 1, frag: .3 }, esqueleto: { n: 'Perna de Pau', v: [16, 22], kg: 2, frag: .4 },
  bruxa: { n: 'Pote de Verrugas', v: [20, 26], kg: 1.5, frag: 1.5 }, noiva: { n: 'Buquê Murcho', v: [22, 30], kg: .5, frag: .4 }, carrasco: { n: 'Capuz do Carrasco', v: [30, 38], kg: 1, frag: .3 },
  sopravela: { n: 'Vela que Nunca Apaga', v: [16, 22], kg: 1, frag: .6, tr: 'brilha' }, sosia: { n: 'Máscara do Sósia', v: [20, 26], kg: 1, frag: 1.3 }, tecela: { n: 'Carretel de Seda', v: [24, 32], kg: 1, frag: .4 }
};
for (const k in UNICO) { const n = 'un_' + k; ITEMS[n] = Object.assign({ p: 1, un: 1 }, UNICO[k]); ITEMS[n].draw = (b, g) => b.peca(n, 0, 0, 0, 0, 0, 0, 1, { g }); }

const ABATE = {
  HP: { esqueleto: 14, sopravela: 14, bruxa: 18, sosia: 18, vampiro: 21, noiva: 21, gorgona: 24, tecela: 24, lobisomem: 28, cavaleiro: 32, carrasco: 32, anjo: 36 },
  dano: k => k < .4 ? .9 : k * 4, // varinha 4, flecha 3,4, pedrinha 0,9, objeto de 1,8 a 5,6 conforme o peso
  VOLTA: [200, 260], // segundos até aparecer outro
  // jeito de morrer: [pose, cor da brasa, fumaça, cor do estouro]
  JEITO: {
    anjo: ['pedra', '#ffd98a', 'cinza', '#c9ccd0'], vampiro: ['cai', '#ff5fb8', 'rosa', '#ff9ad0'], cavaleiro: ['lado', '#5ac8ff', 'breu', '#7ad8ff'], lobisomem: ['cai', '#ff8a2a', 'breu', '#ffb04a'],
    gorgona: ['pedra', '#8aff6a', 'cinza', '#a8a598'], esqueleto: ['desmonta', '#ffe0a0', 'cinza', '#e8dcc0'], bruxa: ['derrete', '#8aff4a', 'verde', '#8aff4a'], noiva: ['sobe', '#8ab4ff', 'cinza', '#b8d0ff'],
    carrasco: ['frente', '#ff4a1a', 'breu', '#ff7a3a'], sopravela: ['derrete', '#ffb04a', 'cinza', '#ffd98a'], sosia: ['cai', '#5aff7a', 'verde', '#8affa0'], tecela: ['vira', '#c8a8ff', 'teia', '#e8e2fa']
  },
  A: [], M: new Map(), foi: {},

  /* ---------- quem decide (capitão ou quem joga sozinho) ---------- */
  max(m) { return this.HP[m.k] * (1 + .06 * ((G.run.nivel || 1) - 1)) * (1 + .3 * (NET.on ? NET.A.size : 0)); },
  fere(m, d) { if (m.sg === undefined) m.sg = m.sgM = this.max(m); m.sg -= d; if (m.sg <= .01) return this.mata(m); NET.tell('vm', m.i ?? G.mons.indexOf(m), 1); this.quente(m); },
  mata(m) {
    const i = m.i ?? G.mons.indexOf(m), x = R2(m.pos.x), z = R2(m.pos.z), yaw = R2(m.yaw), y = m.y0; if (m.preso) { const T = m.preso.T; m.solta(true); m.manda(T, m.k === 'sopravela' ? 'descara' : 'solta'); }
    m.drop(); m.ras = m.mira = m.morde = m.guar = m.viu = null; m.esp = m.lento = m.foge = m.bote = 0; NET.tell('mt', i, x, z, yaw); this.cena(m, x, z, yaw); m.morto = 1; m.res = 0; m.some(); m.vida = RND.range(...this.VOLTA); this.deixa(m.k, x, y, z);
  },
  deixa(k, x, y, z) { // o item salta do corpo quando ele termina de cair
    if (this.foi[k] || !UNICO[k]) return; this.foi[k] = 1; const L = G.L, v = UNICO[k].v; G.q.push({ t: 1.5, f: () => { if (G.L !== L) return; const it = G.spawn('un_' + k, x, y + .7, z, Math.round(RND.range(v[0], v[1]) * L.B.mult * (1 + G.run.tier * .22))); it.rest = false; it.nofrag = 1; const a = RND() * TAU; it.vel.set(Math.cos(a) * .7, 3.4, Math.sin(a) * .7); } });
  },

  /* ---------- a morte na tela de cada um ---------- */
  // cópia do material que sabe se desfazer em brasa, de ponto em ponto
  mat(m, cor) {
    const k = m.uuid + (VIS.real ? 'r' : ''); let n = this.M.get(k); if (n) { n.userData.q.uMc.value.set(cor).multiplyScalar(2.2); return n; } const u = m.userData; m.userData = {}; try { n = m.clone(); } finally { m.userData = u; } const q = { uM: { value: 0 }, uMc: { value: new THREE.Color(cor).multiplyScalar(2.2) }, uMg: { value: 0 } }; n.userData = Object.assign({}, u, { q });
    const fim = (s, t) => { const i = s.lastIndexOf('}'); return s.slice(0, i) + t + s.slice(i); }; n.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); Object.assign(s.uniforms, q); s.vertexShader = 'varying vec3 vMo;\n' + fim(s.vertexShader, `vMo = ${/attribute vec4 fA/.test(s.vertexShader) ? 'fA.xyz' : 'position'};\n`);
      s.fragmentShader = `varying vec3 vMo;uniform float uM,uMg;uniform vec3 uMc;float hM(vec3 p){p=fract(p*.3183+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float nM(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hM(i),hM(i+vec3(1,0,0)),f.x),mix(hM(i+vec3(0,1,0)),hM(i+vec3(1,1,0)),f.x),f.y),mix(mix(hM(i+vec3(0,0,1)),hM(i+vec3(1,0,1)),f.x),mix(hM(i+vec3(0,1,1)),hM(i+vec3(1,1,1)),f.x),f.y),f.z);}\n` +
        fim(s.fragmentShader, 'if(uMg>0.){float g_=dot(gl_FragColor.rgb,vec3(.33,.5,.17));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(g_*1.25,g_*1.22,g_*1.12),uMg);}if(uM>0.){float d_=nM(vMo*7.+3.)*.62+nM(vMo*19.)*.28+nM(vMo*47.)*.1,e_=d_-uM*1.04+.02;if(e_<0.)discard;gl_FragColor.rgb=mix(gl_FragColor.rgb,uMc,smoothstep(.075,.0,e_));}\n'); }; n.customProgramCacheKey = () => m.customProgramCacheKey() + '|morre'; this.M.set(k, n); return n;
  },
  veste(m, cor) { const S = []; m.v.root.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material) && (o.material.isMeshStandardMaterial || o.material.isMeshLambertMaterial || o.material.isMeshBasicMaterial)) S.push([o, o.material, this.mat(o.material, cor), o.castShadow]); }); return S; },
  // no primeiro tiro já deixa a morte dele pronta na placa de vídeo, para não engasgar na hora
  quente(m) { if (m.prn || !GFX.R.compileAsync) return; m.prn = 1; const S = this.veste(m, this.JEITO[m.k][1]); for (const s of S) s[0].material = s[2]; try { GFX.R.compileAsync(m.v.root, GFX.cam, GFX.scene).catch(() => { }); } catch (e) { } for (const s of S) s[0].material = s[1]; },
  cena(m, x, z, yaw) {
    const J = this.JEITO[m.k]; if (!J || this.A.some(c => c.m === m)) return; const f = Object.create(m), y = G.L.floor(x, z); Object.assign(f, { pos: new V3(x, 0, z), y0: y, yaw, stun: 1, moving: false, hunt: false, near: false, lit: false, sing: false, sum: false, morde: false, ras: false, mira: false, speed: 0, ato: 0, loot: null, parado: false });
    const c = { m, f, J, x, y, z, yaw, t: 0, S: this.veste(m, J[1]), l: { x, y: y + .9, z, c: new THREE.Color(J[1]), k: 0, steady: 1 } }; for (const s of c.S) s[0].material = s[2]; G.L.lamps.push(c.l); this.A.push(c); const at = { x, z };
    SND.pancada(at, .7); if (['pedra', 'desmonta'].includes(J[0])) SND.racha && SND.racha(.9); if (m.k === 'esqueleto') SND.bones(at); else if (m.k === 'cavaleiro') { SND.neigh(at); SND.urro(at, .4, 80); } else if (m.k === 'lobisomem' || m.k === 'carrasco') SND.urro(at, .6, m.k === 'carrasco' ? 58 : 88); else SND.guincho(at, .38, { vampiro: 620, bruxa: 1050, noiva: 860, gorgona: 760, anjo: 380, sopravela: 1400, sosia: 700, tecela: 1200 }[m.k] || 800);
    G.puff(x, y + m.v.h * .55, z, J[3], 26); if (NET.perto(at, 22)) { G.shake(.25); GFX.fx.flash = Math.max(GFX.fx.flash || 0, .2); const u = UNICO[m.k]; G.say(`${LORE[m.k].n} já era!${this.foi[m.k] ? '' : ` Pegue o item dele: ${u.n}.`}`, 4.2); if (NET.cli) this.foi[m.k] = 1; G.aud(16); }
  },
  passo(dt) {
    for (const c of this.A.slice()) {
      const { m, f, J } = c, r = m.v.root, t = c.t += dt, h = m.v.h, F = smooth(.05, .85, t), M = smooth(.7, 2.5, t); if (t > 2.6) { this.tira(c); continue; } if (t > .7) { f.moving = false; } f.t = (f.t || 0) + dt; if (J[0] !== 'pedra' || t < .1) { f.stun = J[0] === 'desmonta' ? 1 : t < .9 ? 1 : 0; m.v.anim(dt * (t > .9 ? .25 : 1), f); } r.visible = true; r.rotation.set(0, c.yaw, 0, 'YXZ'); r.scale.setScalar(1); let y = c.y; const q = F * F, ba = t > .6 && t < 1 ? Math.sin((t - .6) / .4 * Math.PI) * .07 : 0;
      if (J[0] === 'cai') { r.rotation.x = -1.42 * q + ba; y += .16 * q; } else if (J[0] === 'frente') { r.rotation.x = 1.42 * q - ba; y += .2 * q; } else if (J[0] === 'lado') { r.rotation.z = 1.4 * q - ba; y += .35 * q; } else if (J[0] === 'vira') { r.rotation.z = Math.PI * q; y += h * .62 * q + Math.sin(F * Math.PI) * .5; } else if (J[0] === 'derrete') { const k = smooth(.1, 2.1, t); r.scale.set(1 + k * .5, Math.max(.04, 1 - k * .96), 1 + k * .5); r.rotation.y += Math.sin(t * 9) * .12 * (1 - k); } else if (J[0] === 'sobe') { y += smooth(.2, 2.6, t) * 1.5; r.rotation.y += smooth(.2, 2.6, t) * 2.2; r.rotation.x = -.18 * F; } else if (J[0] === 'pedra') { const k = 1 - M; r.rotation.z = Math.sin(t * 46) * .018 * k; y -= smooth(1.2, 2.5, t) * h * .3; } else y -= .1 * M;
      r.position.set(c.x, y, c.z); for (const s of c.S) { s[2].userData.q.uM.value = M; s[2].userData.q.uMg.value = J[0] === 'pedra' ? smooth(0, .5, t) : 0; if (t > .9) s[0].castShadow = false; } c.l.k = 7 * smooth(.4, 1.1, t) * (1 - smooth(1.7, 2.5, t)); if (!c.ch && t > .72) { c.ch = 1; SND.thud({ x: c.x, z: c.z }, .6); SND.fumo(c.x, c.y + .3, c.z, J[2], 14, .6); SND.noise(1.5, 2600, .7, .22, { a: .2, to: 500, at: { x: c.x, z: c.z }, reach: 14 }); if (J[0] === 'pedra') SND.crash({ x: c.x, z: c.z }); if (m.k === 'vampiro') { SND.bats({ x: c.x, z: c.z }); SND.revoada(c.x, c.y + .6, c.z, c.x + 3, c.z - 3, 10); } }
      if (t > .6 && t < 2.3 && RND() < dt * 26) { const d = J[0] === 'pedra' || J[0] === 'sobe' || J[0] === 'desmonta' ? 0 : F * h * .5 * (J[0] === 'derrete' || J[0] === 'vira' ? 0 : 1), s = J[0] === 'frente' ? 1 : -1, l = J[0] === 'lado'; G.puff(c.x + (l ? -Math.cos(c.yaw) : s * Math.sin(c.yaw)) * d + (RND() - .5) * .7, y + (d ? .3 : h * .5 * r.scale.y) + (RND() - .5) * .5, c.z + (l ? Math.sin(c.yaw) : s * Math.cos(c.yaw)) * d + (RND() - .5) * .7, RND() < .5 ? J[1] : J[3], 2, RND() < .4); }
    }
  },
  tira(c) { const i = this.A.indexOf(c); if (i >= 0) this.A.splice(i, 1); for (const s of c.S) { s[0].material = s[1]; s[0].castShadow = s[3]; s[2].userData.q.uM.value = 0; } const r = c.m.v.root; r.visible = !c.m.sum; r.scale.setScalar(1); r.rotation.set(0, 0, 0, 'XYZ'); if (G.L) { const l = G.L.lamps.indexOf(c.l); if (l >= 0) G.L.lamps.splice(l, 1); } },
  limpa() { for (const c of this.A.slice()) this.tira(c); for (const m of this.M.values()) m.dispose(); this.M.clear(); this.foi = {}; }
};
AVISOS.vm = i => { const m = G.mons[i]; if (m) ABATE.quente(m); };
AVISOS.mt = (i, x, z, yaw) => { const m = G.mons[i]; if (m && [x, z, yaw].every(Number.isFinite)) ABATE.cena(m, x, z, yaw); };

// todo golpe agora tira vida. Golpe atrás de golpe atordoa cada vez menos: não dá para prender um monstro no lugar só com pedrinha
{ const h0 = Mon.prototype.hit; Mon.prototype.hit = function (dir, k = 1, cor) { if (this.morto || this.sum) return; const r = this.res || 0; h0.call(this, dir, k, cor); this.stun = Math.max(.35, this.stun / (1 + r * .5)); this.res = r + 1; if (this.k in ABATE.HP) ABATE.fere(this, ABATE.dano(k)); }; }
{ const u0 = Mon.prototype.update; Mon.prototype.update = function (dt) { if (this.res > 0) this.res = Math.max(0, this.res - dt * .12); return u0.call(this, dt); }; }
{ const v0 = Mon.prototype.volta; Mon.prototype.volta = function (...a) { if (this.morto) { if (this.vida > 0) return; this.morto = 0; this.sg = undefined; this.res = 0; } return v0.apply(this, a); }; }
{ const w0 = G.world; G.world = function (dt) { const r = w0.call(this, dt); ABATE.passo(dt); return r; }; }
{ const c0 = G.clear; G.clear = function () { ABATE.limpa(); return c0.apply(this, arguments); }; }
