'use strict';
/* ===== Matemática, sorteio e entrada ===== */
const TAU = Math.PI * 2, V3 = THREE.Vector3;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const angD = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Sorteio com semente: a mesma semente gera o mesmo mapa (é o que o multiplayer vai usar depois).
function RNG(seed) {
  let s = seed >>> 0;
  const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.range = (a, b) => a + (b - a) * r();
  r.int = (a, b) => Math.floor(a + (b - a + 1) * r());
  r.pick = a => a[Math.floor(r() * a.length)];
  r.chance = p => r() < p;
  r.shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return r;
}
const RND = RNG((Date.now() ^ 0x9E3779B9) >>> 0);

const KEY = {};
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ===== Som: tudo sintetizado na hora, sem arquivos ===== */
const SND = {
  ctx: null, vol: .8, ear: { x: 0, z: 0, yaw: 0 },
  init() {
    if (this.ctx) { this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try {
      const c = this.ctx = new A();
      this.master = c.createGain(); this.master.gain.value = this.vol;
      const comp = c.createDynamicsCompressor(); this.master.connect(comp); comp.connect(c.destination);
      this.sfx = c.createGain(); this.sfx.gain.value = 1.7; this.sfx.connect(this.master);
      this.mus = c.createGain(); this.mus.gain.value = .9; this.mus.connect(this.master);
      // eco simples de caverna
      const n = c.sampleRate * 2, buf = c.createBuffer(2, n, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
      this.rev = c.createConvolver(); this.rev.buffer = buf; const rg = c.createGain(); rg.gain.value = .22;
      this.rev.connect(rg); rg.connect(this.master); this.sfx.connect(this.rev); this.mus.connect(this.rev);
      const nb = this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    } catch (e) { this.ctx = null; }
  },
  out(o, dest) {
    const c = this.ctx, g = c.createGain(); let last = g, v = 1;
    if (o.at) {
      const dx = o.at.x - this.ear.x, dz = o.at.z - this.ear.z, d = Math.hypot(dx, dz), reach = o.reach || 7;
      v = 1 / Math.pow(1 + d / reach, 2);
      const a = Math.atan2(dx, -dz) + this.ear.yaw;
      if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(Math.sin(a) * Math.min(1, d / 2), -1, 1) * .85; g.connect(p); last = p; }
    }
    last.connect(dest || this.sfx); return [g, v];
  },
  tone(f, dur = .2, type = 'sine', vol = .2, o = {}) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + (o.delay || 0);
    const os = c.createOscillator(), [g, v] = this.out(o, o.dest); os.type = type; os.frequency.setValueAtTime(f, t);
    if (o.to) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + dur);
    if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib; lg.gain.value = f * (o.vibD || .03); l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + dur + .1); }
    const a = o.a || .005; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol * v), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    os.connect(g); os.start(t); os.stop(t + dur + .05);
  },
  noise(dur = .2, f = 1000, q = 1, vol = .2, o = {}) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + (o.delay || 0);
    const s = c.createBufferSource(); s.buffer = this.nb; s.loop = true; const b = c.createBiquadFilter(); b.type = o.type || 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t);
    if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    const [g, v] = this.out(o, o.dest), a = o.a || .004; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol * v), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(b); b.connect(g); s.start(t, Math.random()); s.stop(t + dur + .05);
  },
  // --- efeitos nomeados ---
  step(run, soft) { this.noise(.09, soft ? 260 : 420 + Math.random() * 160, .8, run ? .2 : .1); this.tone(70, .07, 'sine', run ? .16 : .08, { to: 40 }); },
  coin(i = 0, at) { const f = 880 * Math.pow(1.0595, Math.min(i, 24)); this.tone(f, .09, 'square', .08, { at }); this.tone(f * 1.5, .28, 'square', .08, { delay: .07, at }); },
  pick(rar = 0) { [0, 4, 7, 12, 16, 19].slice(0, 2 + rar * 2).forEach((n, i) => this.tone(520 * Math.pow(2, n / 12), .22, 'triangle', .13, { delay: i * .06 })); if (rar > 1) for (let i = 0; i < 8; i++) this.tone(1500 + Math.random() * 1800, .3, 'sine', .04, { delay: .3 + i * .05 }); },
  crash(at) { this.noise(.4, 3200, .6, .4, { to: 900, at }); for (let i = 0; i < 6; i++) this.tone(1800 + Math.random() * 2600, .18, 'triangle', .07, { delay: Math.random() * .12, at }); },
  thud(at, v = .3) { this.tone(110, .16, 'sine', v, { to: 45, at }); this.noise(.1, 300, .7, v * .6, { at }); },
  ui() { this.tone(660, .06, 'triangle', .1); }, no() { this.tone(180, .16, 'sawtooth', .07, { to: 120 }); },
  buy() { this.coin(2); this.coin(7); this.tone(1320, .3, 'triangle', .08, { delay: .16 }); },
  hurt() { this.noise(.25, 700, .7, .5, { to: 180 }); this.tone(160, .35, 'sawtooth', .22, { to: 50 }); },
  sting() { [196, 207, 277, 294].forEach(f => this.tone(f * 2, .9, 'sawtooth', .07, { a: .01 })); this.noise(.5, 2500, .5, .12, { to: 400 }); },
  scream() { this.tone(420, .75, 'sawtooth', .2, { to: 620, vib: 9, vibD: .06 }); this.tone(840, .7, 'square', .05, { to: 1200, vib: 9, vibD: .06 }); this.noise(.6, 1800, 1.5, .16); },
  wand() { this.tone(300, .4, 'sawtooth', .13, { to: 1800 }); this.noise(.35, 1200, 1, .25, { to: 5200 }); this.tone(90, .3, 'sine', .3, { to: 40 }); },
  bell(at) { [420, 841, 1187, 1680].forEach((f, i) => this.tone(f, 2.4 - i * .4, 'sine', .16 / (i + 1), { at, reach: 26 })); },
  growl(at, v = .3) { this.tone(78, .9, 'sawtooth', v, { to: 52, vib: 23, vibD: .22, at, reach: 11 }); this.noise(.8, 340, 1.2, v * .7, { at, reach: 11 }); },
  howl(at) { this.tone(300, 2.3, 'triangle', .4, { to: 520, a: .5, vib: 5, vibD: .015, at, reach: 28 }); this.tone(302, 2.3, 'sawtooth', .06, { to: 516, a: .5, at, reach: 28 }); },
  hoof(at, f = 1) { this.tone(150 * f, .06, 'square', .32, { to: 70, at, reach: 15 }); this.noise(.05, 900, 1, .32, { at, reach: 15 }); },
  neigh(at) { this.tone(900, .9, 'sawtooth', .2, { to: 330, vib: 17, vibD: .12, at, reach: 24 }); this.noise(.8, 1500, 1, .16, { at, reach: 24 }); },
  scrape(at) { this.noise(.24, 420 + Math.random() * 280, 3, .75, { at, reach: 9 }); },
  hiss(at) { this.noise(1.1, 5200, .7, .3, { a: .2, at, reach: 9 }); },
  bones(at) { for (let i = 0; i < 5; i++) this.tone(700 + Math.random() * 900, .05, 'square', .12, { delay: i * .05, at, reach: 9 }); },
  laugh(at, f = 260) { for (let i = 0; i < 6; i++) this.tone(f * (1.25 - i * .05), .11, 'sawtooth', .13, { delay: i * .14, to: f * .8, at, reach: 12 }); },
  violin(at) { [440, 523, 659, 622].forEach((f, i) => this.tone(f, .45, 'sawtooth', .07, { delay: i * .26, a: .1, vib: 6, vibD: .012, at, reach: 11 })); },
  jackpot() { [0, 4, 7, 12, 7, 12, 16, 19, 24].forEach((n, i) => this.tone(392 * Math.pow(2, n / 12), .25, 'square', .07, { delay: i * .075 })); },
  heart(v) { this.tone(62, .12, 'sine', .5 * v, { to: 40 }); this.tone(56, .14, 'sine', .4 * v, { to: 36, delay: .17 }); },
  click(i) { this.tone(900 + i * 160, .05, 'square', .1); },

  // --- música: valsinha de caixinha de música (menus) e zumbido (fases) ---
  song: null, beat: 0, next: 0,
  play(name) {
    if (this.song === name) return; this.song = name; this.beat = 0; this.next = 0;
    if (!this.timer) this.timer = setInterval(() => this.tick(), 90);
  },
  tick() {
    const c = this.ctx; if (!c || !this.song) return; if (!this.next || this.next < c.currentTime) this.next = c.currentTime + .05;
    const N = n => 293.66 * Math.pow(2, n / 12), d = this.mus;
    while (this.next < c.currentTime + .3) {
      const dl = this.next - c.currentTime, b = this.beat++;
      if (this.song === 'menu') {
        const mel = [12, 0, 8, 7, 0, 3, 5, 7, 5, 3, 0, 0, 10, 0, 7, 8, 0, 5, 3, 5, 7, 0, 0, 0, 12, 0, 15, 14, 0, 10, 12, 8, 7, 5, 0, 0, 8, 7, 5, 3, 0, -2, -1, 2, 5, 0, 0, 0];
        const bass = [0, -4, -7, -5, 0, -7, -5, 0, 0, -4, -7, -5, -4, -7, -5, 0], m = mel[b % 48], bar = Math.floor(b / 3) % 16;
        if (b % 48 === 0 || m) { this.tone(N(m || 12), .9, 'triangle', .13, { delay: dl, dest: d }); this.tone(N(m || 12) * 2, .5, 'sine', .05, { delay: dl, dest: d }); }
        if (b % 3 === 0) this.tone(N(bass[bar] - 24), .8, 'triangle', .22, { delay: dl, dest: d });
        else this.tone(N(bass[bar] - 12 + (b % 3 === 1 ? 3 : 7)), .25, 'triangle', .07, { delay: dl, dest: d });
        this.next += .3;
      } else {
        const S = { academia: [0, 3, 6, 7, 11], vale: [0, 1, 5, 7, 8], ilha: [0, 2, 3, 7, 8] }[this.song] || [0, 3, 7];
        if (b % 4 === 0) { this.tone(N(-24 + (b % 16 ? 0 : -2)), 5.4, 'sawtooth', .035, { delay: dl, a: 1.8, dest: d }); this.tone(N(-17), 5.4, 'sine', .06, { delay: dl, a: 2, dest: d }); }
        if (Math.random() < .36) this.tone(N(S[Math.floor(Math.random() * S.length)] + (Math.random() < .4 ? 12 : 0)), 2.6, 'sine', .07, { delay: dl, a: .02, dest: d });
        if (Math.random() < .5) this.noise(3, 300 + Math.random() * 400, 2, .05, { a: 1.2, delay: dl, dest: d });
        this.next += 1.25;
      }
    }
  }
};
