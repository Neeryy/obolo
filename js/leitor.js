'use strict';
/* ===== Chat lido em voz alta =====
   O que os amigos escrevem no chat sai falado (speechSynthesis do navegador), cada um com o seu tom de voz, e a boca do boneco mexe junto.
   Quanto mais longe o amigo, mais baixo. Dá para desligar na pausa ("Ler o chat em voz alta"). O que você mesmo escreve não é lido. */
const LEITOR = {
  CHAVE: 'obolo.leitor', on: true, voz: null,
  pode() { return typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined'; },
  // tom e ritmo de cada um: sai sempre igual para o mesmo jogador
  jeito(id) { let h = 2166136261; for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h = Math.imul(h ^ h >>> 15, 2246822507) >>> 0; return { pitch: .55 + (h % 1000) / 1000 * 1.1, rate: .92 + (h >> 10) % 100 / 100 * .3 }; },
  escolhe() { if (this.voz || !this.pode()) return this.voz; const V = speechSynthesis.getVoices(); this.voz = V.find(v => /^pt[-_]BR/i.test(v.lang)) || V.find(v => /^pt/i.test(v.lang)) || null; return this.voz; },
  le(id, t) {
    if (!this.on || !this.pode() || id === NET.me || !t) return; const a = NET.A.get(id); if (!a) return;
    try {
      if (speechSynthesis.pending && speechSynthesis.speaking) speechSynthesis.cancel(); // não deixa a fila crescer: lê só a mais nova
      const u = new SpeechSynthesisUtterance(t.replace(/https?:\S+/g, 'link').replace(/(.)\1{3,}/g, '$1$1$1')), j = this.jeito(id), v = this.escolhe();
      u.lang = v ? v.lang : 'pt-BR'; if (v) u.voice = v; u.pitch = j.pitch; u.rate = j.rate;
      const d = G.p && a.pos ? Math.hypot(a.pos.x - G.p.pos.x, a.pos.z - G.p.pos.z) : 0, perto = G.state !== 'noite' || a.morto || G.dead ? 1 : clamp(1.15 - d / 30, .25, 1); u.volume = clamp((G.opt && G.opt.vol != null ? G.opt.vol : .8) * perto * 1.1);
      u.onstart = () => { a.lendo = true; }; u.onend = u.onerror = () => { a.lendo = false; }; u.onboundary = () => { a.bate = performance.now(); };
      speechSynthesis.speak(u);
    } catch (e) { a.lendo = false; }
  },
  liga(on) { this.on = !!on; try { localStorage.setItem(this.CHAVE, on ? '1' : '0'); } catch (e) { } if (!on && this.pode()) speechSynthesis.cancel(); }
};
try { LEITOR.on = localStorage.getItem(LEITOR.CHAVE) !== '0'; } catch (e) { }
if (LEITOR.pode() && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', () => { LEITOR.voz = null; LEITOR.escolhe(); });
{ const f0 = NET.fala; NET.fala = function (id, t) { const r = f0.call(this, id, t); LEITOR.le(id, limpa(t, 90).replace(/‹/g, '<')); return r; }; }
// a boca mexe enquanto o navegador lê; cada palavra dá uma batida mais forte
{ const v0 = Amigo.prototype.voz; Amigo.prototype.voz = function () { const b = v0.call(this); if (!this.lendo) return b; const n = performance.now(), bat = this.bate && n - this.bate < 140 ? 1 - (n - this.bate) / 140 : 0; return Math.max(b, BOCA.abre(.035 + .03 * Math.abs(Math.sin(n / 65)) + .03 * bat)); }; }
{ const c = $('#oLer'); if (c) { c.checked = LEITOR.on; c.disabled = !LEITOR.pode(); c.addEventListener('change', () => LEITOR.liga(c.checked)); } }
{ const s0 = NET.sair; NET.sair = function () { if (LEITOR.pode()) speechSynthesis.cancel(); return s0.call(this); }; }
