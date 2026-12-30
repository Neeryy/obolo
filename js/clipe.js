'use strict';
/* ===== Clipe da morte: os últimos segundos antes de morrer, com som, prontos para mandar aos amigos =====
   Dois gravadores do navegador (MediaRecorder) filmam a tela e o som da noite, um começando 8 s depois do outro, e cada um
   recomeça a cada 16 s. Quando você morre, o mais antigo continua até a câmera da morte acabar e vira o clipe (de 12 a 20 s).
   O clipe fica no botão "Compartilhar clipe da morte", na pausa e na tela do fim da noite. Dá para desligar na pausa. */
const CLIPE = {
  CHAVE: 'obolo.clipe', on: true, SEG: 16, FIM: 3.8,
  R: [], blob: null, tipo: '', fluxo: null, som: null, t: 0, esperando: false,
  pode() { return typeof MediaRecorder !== 'undefined' && !!(GFX.R && GFX.R.domElement && GFX.R.domElement.captureStream); },
  formato() { if (this.tipo) return this.tipo; for (const t of ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']) if (!MediaRecorder.isTypeSupported || MediaRecorder.isTypeSupported(t)) return this.tipo = t; return this.tipo = ''; },
  // a tela e o som da noite num fluxo só (o som sai do mesmo lugar que vai para as caixas)
  prepara() {
    if (this.fluxo) return this.fluxo; const s = GFX.R.domElement.captureStream(24);
    try { if (SND.ctx && SND.master) { if (!this.som) { this.som = SND.ctx.createMediaStreamDestination(); SND.master.connect(this.som); } for (const t of this.som.stream.getAudioTracks()) s.addTrack(t); } } catch (e) { }
    return this.fluxo = s;
  },
  novo(i) {
    const R = this.R[i] = { i, t0: performance.now(), p: [], rec: null };
    try { R.rec = new MediaRecorder(this.prepara(), { mimeType: this.formato() || undefined, videoBitsPerSecond: 2.5e6, audioBitsPerSecond: 96e3 }); } catch (e) { this.R[i] = null; return null; }
    R.rec.ondataavailable = e => { if (e.data && e.data.size) R.p.push(e.data); }; R.rec.onstop = () => { if (R.fim) R.fim(R); }; try { R.rec.start(); } catch (e) { this.R[i] = null; } return R;
  },
  para(R, fim) { if (!R || !R.rec) return; R.fim = fim || null; try { if (R.rec.state !== 'inactive') R.rec.stop(); else if (fim) fim(R); } catch (e) { } },
  comeca() { this.larga(); if (!this.on || !this.pode() || G.port) return; this.blob = null; this.mostra(); this.t = 0; this.esperando = false; this.novo(0); },
  larga() { for (const R of this.R) this.para(R); this.R = []; this.esperando = false; },
  step(dt) {
    if (!this.R.length || this.esperando) return; this.t += dt;
    if (!this.R[1] && this.t >= this.SEG / 2) this.novo(1); // o segundo começa no meio do primeiro
    for (let i = 0; i < 2; i++) { const R = this.R[i]; if (R && (performance.now() - R.t0) / 1000 > this.SEG) { this.para(R); this.novo(i); } }
  },
  // morreu: espera a câmera da morte e fica com o gravador que está ligado há mais tempo
  morreu() {
    if (!this.R.length || this.esperando) return; this.esperando = true; const A = this.R.filter(Boolean).sort((a, b) => a.t0 - b.t0), velho = A[0];
    setTimeout(() => {
      for (const R of A.slice(1)) this.para(R); this.R = [];
      this.para(velho, R => { if (!R.p.length) return; this.blob = new Blob(R.p, { type: (this.formato() || 'video/webm').split(';')[0] }); this.seg = Math.round((performance.now() - R.t0) / 1000); this.mostra(); if (G.state === 'noite' && G.dead) G.pop('Clipe da sua morte pronto. Ele fica na pausa', '#ffd23a'); });
    }, this.FIM * 1000);
  },
  nome() { const d = new Date(), z = n => String(n).padStart(2, '0'); return `obolo-morte-${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}.${/mp4/.test(this.blob.type) ? 'mp4' : 'webm'}`; },
  async manda() {
    if (!this.blob) return; const f = new File([this.blob], this.nome(), { type: this.blob.type });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Óbolo', text: 'Olha como eu morri no Óbolo' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); G.pop && G.pop('Clipe salvo nos downloads', '#7fe08a');
  },
  mostra() { for (const id of ['#pClipe', '#rClipe']) { const b = $(id); if (b) { b.hidden = !this.blob; if (this.blob) b.textContent = `Compartilhar clipe da morte (${this.seg || 15} s)`; } } },
  liga(on) { this.on = !!on; try { localStorage.setItem(this.CHAVE, on ? '1' : '0'); } catch (e) { } if (!on) this.larga(); else if (G.state === 'noite' && !G.dead) this.comeca(); }
};
try { CLIPE.on = localStorage.getItem(CLIPE.CHAVE) !== '0'; } catch (e) { }

/* ---------- ligações ---------- */
{ const s0 = G.startNight; G.startNight = function (...a) { const r = s0.apply(this, a); CLIPE.comeca(); return r; }; }
{ const s0 = G.startPort; if (s0) G.startPort = function (...a) { CLIPE.larga(); return s0.apply(this, a); }; }
{ const d0 = G.die; G.die = function (k) { const antes = this.dead, r = d0.call(this, k); if (this.dead && !antes && this.dead !== 'tempo') CLIPE.morreu(); return r; }; }
{ const s0 = G.step; G.step = function (dt) { if (this.state === 'noite' || this.state === 'mini') CLIPE.step(dt); return s0.call(this, dt); }; }
{ const e0 = G.endNight; if (e0) G.endNight = function (...a) { if (!CLIPE.esperando) CLIPE.larga(); return e0.apply(this, a); }; }
for (const [id, onde] of [['pClipe', '#pSala'], ['rClipe', '#rGo']]) { const b = document.createElement('button'); b.id = id; b.hidden = true; b.className = 'clipe'; b.onclick = () => CLIPE.manda(); const o = $(onde); if (o && o.parentNode) o.parentNode.insertBefore(b, o); }
{ const c = $('#oClipe'); if (c) { c.checked = CLIPE.on; c.disabled = typeof MediaRecorder === 'undefined'; c.addEventListener('change', () => CLIPE.liga(c.checked)); } }
