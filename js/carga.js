'use strict';
/* ===== Carga: o menu abre antes, os monstros chegam depois, e da segunda vez vem tudo do próprio navegador =====
   - main.js espera só as peças do cenário (pecas.json e materiais). Os 17 monstros (uns 50 MB) chegam enquanto a pessoa está no menu.
   - Antes de zarpar e antes de entrar na sala de um amigo, o jogo espera os monstros, mostrando quanto falta.
   - sw.js guarda modelos/ e sons/ no navegador: da segunda vez em diante o jogo abre quase na hora. */
const CARGA = {
  p: 0, ok: false,
  comeca() {
    if (this.pronto) return this.pronto;
    this.pronto = MODELOS.carrega(p => { this.p = p; this.mostra(); }).catch(e => console.warn('modelos', e)).then(() => { this.ok = true; this.p = 1; this.mostra(); });
    return this.pronto;
  },
  texto() { return this.ok ? '' : `Acordando os monstros… ${Math.round(this.p * 100)}%`; },
  mostra() { let e = $('#tCarga'); if (!e) { const n = $('#titulo .nota'); if (!n) return; e = document.createElement('p'); e.id = 'tCarga'; e.className = 'nota'; n.after(e); } e.textContent = this.texto(); e.hidden = this.ok; const g = $('#gS'); if (g && this.espera) g.textContent = this.texto(); },
  regras() { $('#regras').innerHTML = Object.keys(LORE).map(k => `<li><img alt="" src="${G.faces[k]}"><div><b>${LORE[k].n}</b> <i>${LORE[k].sent}</i><p>${LORE[k].regra} ${LORE[k].dica}</p></div></li>`).join(''); },
  // roda f só depois que os monstros chegaram; enquanto isso, mostra a tela de carga da barca com a porcentagem
  depois(f, tela = true) {
    if (this.ok) return f(); if (this.esperando) return; this.esperando = tela ? 'tela' : 'sala'; if (tela) ZARPA.show(1e9);
    this.pronto.then(() => { this.esperando = false; if (tela) ZARPA.show(2600); f(); }); // a tela da barca segue mais um pouco, enquanto a noite monta
  }
};
// a tela da barca mostra a porcentagem no lugar de "Carregando"
{ const d0 = ZARPA.draw; ZARPA.draw = function (...a) { const r = d0.apply(this, a); if (CARGA.esperando === 'tela') this.el.querySelector('b').textContent = CARGA.texto(); return r; }; }
// zarpar: só com os monstros prontos
{ const g0 = HUB.go; HUB.go = function (...a) { return CARGA.depois(() => g0.apply(this, a)); }; }
// entrar na sala de um amigo: o capitão pode trazer qualquer monstro, então espera todos
{ const e0 = NET.entraSala; NET.entraSala = function (...a) { if (CARGA.ok) return e0.apply(this, a); CARGA.espera = true; CARGA.mostra(); return CARGA.depois(() => { CARGA.espera = false; e0.apply(this, a); }, false); }; }
// guardar no navegador (só funciona em https ou no próprio computador)
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('sw', e)));
