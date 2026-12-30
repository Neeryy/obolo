'use strict';
/* ===== O capitão caiu: outro amigo vira o capitão e o grupo continua =====
   Antes, quando o capitão fechava o jogo ou perdia a internet, a sala acabava para todo mundo. Agora:
   - cada amigo guarda a ordem em que o grupo entrou (a lista "ac" que o capitão manda) e o endereço da sala;
   - o capitão sumiu por 12 s: o primeiro da lista pega o mesmo endereço da sala (sala.js: assume) e abre o porto com a
     campanha como estava (meta, dinheiro, nível, noite). A noite que estava no meio recomeça;
   - os outros voltam sozinhos para a mesma sala, como quem entra de novo. Se o primeiro da lista também sumiu, o segundo
     assume depois de 20 s, e assim por diante.
   O capitão que fecha a sala de propósito continua fechando para todos. */
const HERDA = {
  cod: '', nome: '', pub: false, ordem: [], nomes: {}, vez: 0,
  guarda() {
    if (!NET.cli || NET.est !== 'dentro' || !NET.room) return; const c = SALA.sufixo; if (c) { this.cod = c; this.nome = SALA.nome; this.pub = c.startsWith('n-'); }
    const d = SALA.peers().find(p => p.peer === NET.cap); if (d && d.presence && Array.isArray(d.presence.ac)) this.ordem = d.presence.ac.filter(Array.isArray).map(q => q[0]).filter(x => typeof x === 'string');
    for (const a of NET.A.values()) this.nomes[a.id] = a.n;
  },
  pode() { return NET.cli && NET.est === 'dentro' && !!this.cod && this.ordem.includes(NET.me); },
  comeca() {
    const k = this.ordem.indexOf(NET.me), A = { cod: this.cod, nome: this.nome, pub: this.pub, k, run: G.run ? JSON.parse(JSON.stringify(G.run)) : null, t0: performance.now(), v: ++this.vez, quem: this.nomes[this.ordem[0]] || 'Outro amigo' };
    this.cod = ''; this.ordem = []; NET.sair(); if (G.state === 'mini') MINI.close(); G.unlock();
    if (k === 0 && A.run) return this.assume(A);
    TITLE.start(); UI.toast(`O capitão caiu. ${A.quem} vai assumir a sala, e o grupo volta para o porto.`); this.espera(A);
  },
  async assume(A) {
    UI.toast('O capitão caiu. Agora você é o capitão, e o grupo volta para o porto.'); SND.bell && SND.bell();
    try { await SALA.assume(A.cod, A.nome, A.pub, A.k ? 8000 : 45000); } catch (e) { if (A.v !== this.vez) return; if (A.k && e && e.motivo === 'ocupado') return this.espera(A, true); TITLE.start(); UI.toast('Não deu para manter a sala aberta. Crie outra em Jogar em grupo.'); return; }
    if (A.v !== this.vez) return SALA.fecha(); NET.me = SALA.eu; NET.pres({ v: VER, n: NET.nick || 'Devedor', cap: 1, sala: NET.me, st: 'noite', qt: 1 }); NET.cria(A.run); if (typeof VOZ === 'object' && VOZ.entra) VOZ.entra();
  },
  // quem não é o primeiro da lista: tenta voltar para a sala a cada 4 s; se ninguém assumir na sua vez, assume
  espera(A, ja) {
    const alvo = A.cod.startsWith('n-') ? A.cod.slice(2) : A.cod, minha = 20 + A.k * 20;
    const passo = () => {
      if (A.v !== this.vez || NET.est !== 'fora' || G.L && !G.port && G.state === 'noite') { if (A.v === this.vez) this.volta = false; return; } this.volta = true; const s = (performance.now() - A.t0) / 1000;
      if (!ja && A.run && A.k > 0 && s > minha) { ja = true; return this.assume(A); }
      if (s > minha + 60) { this.volta = false; UI.toast('O grupo não voltou. Crie ou procure uma sala em Jogar em grupo.'); return; }
      if (!NET.faz) NET.entraSala(alvo); setTimeout(passo, 4000);
    };
    setTimeout(passo, ja ? 1000 : 3000);
  }
};
{ const l0 = NET.le; NET.le = function () { const r = l0.call(this); HERDA.guarda(); return r; }; }
{ const c0 = NET.cai; NET.cai = function (t) { if (t === 'O capitão saiu. A sala fechou.' && HERDA.pode()) return HERDA.comeca(); return c0.call(this, t); }; }
// saiu de propósito (botão Sair): ninguém fica tentando voltar
{ const s0 = NET.sair; NET.sair = function () { if (!HERDA.saindo && !(this.est === 'pedindo' && HERDA.volta)) HERDA.vez++; return s0.call(this); }; }
{ const c0 = HERDA.comeca; HERDA.comeca = function () { this.saindo = true; try { return c0.call(this); } finally { this.saindo = false; } }; }
