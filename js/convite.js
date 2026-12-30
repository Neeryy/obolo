'use strict';
/* ===== Link de convite: o amigo clica no link e cai na tela do grupo com o código já preenchido =====
   O link é o endereço desta página com #sala=ABCD-2345 no fim. O que vem depois do # não vai para o servidor.
   Quem abre o link escolhe o apelido e clica em "Entrar na sala". O código ainda passa pela conferência do sala.js,
   e aqui ele só entra na página como texto (value/textContent), nunca como HTML. */
const CONVITE = {
  CODIGO: /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{8}$/, // as mesmas letras do sala.js, sem 0, O, 1, I e L
  TEXTO: 'Bora jogar Óbolo comigo? Clica no link e entra na minha sala:',

  // sala que veio no endereço: #sala=ABCD-2345 ou #sala=Barca%20do%20Biel (ou ?sala=..., para quem montar o link à mão)
  le() {
    let v = '';
    try { v = new URLSearchParams(location.hash.replace(/^#/, '')).get('sala') || new URLSearchParams(location.search).get('sala') || ''; } catch (e) { }
    const s = String(v).toUpperCase().replace(/[^0-9A-Z]/g, '');
    if (this.CODIGO.test(s)) return s.slice(0, 4) + '-' + s.slice(4);
    const n = SALA.limpaNome(v); return SALA.nomeDe(n) ? n : ''; // sala com nome (js/lista.js)
  },
  // endereço desta página sem convite nenhum
  base() { const u = new URL(location.href); u.hash = ''; u.searchParams.delete('sala'); return u.href.replace(/#$/, ''); },
  // tira o código do endereço, para que atualizar a página não tente a mesma sala de novo
  limpa() { try { if (location.hash || location.search) history.replaceState(null, '', this.base()); } catch (e) { } },
  link(cod = SALA.codigo) { return cod ? this.base() + '#sala=' + encodeURIComponent(cod) : ''; },

  // ---------- quem criou a sala: copiar, compartilhar, mandar no WhatsApp ----------
  diz(b, v) { const x = b.dataset.t || (b.dataset.t = b.textContent); b.textContent = v; clearTimeout(b.cpT); b.cpT = setTimeout(() => b.textContent = x, 2200); },
  copia(b) {
    const t = this.link(); if (!t) return; let ok = false;
    // dentro da página do itch.io o jeito novo de copiar é bloqueado, então vai primeiro pelo jeito antigo (como em rede.js)
    const a = document.createElement('textarea'); a.value = t; a.readOnly = true; a.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch (e) { } a.remove(); b.focus();
    if (ok) return this.diz(b, 'Link copiado');
    const nao = () => { this.diz(b, 'Copie à mão'); const c = $('#gMeu'); if (c && !c.closest('[hidden]')) { c.value = t; c.select(); } };
    try { navigator.clipboard.writeText(t).then(() => this.diz(b, 'Link copiado'), nao); } catch (e) { nao(); }
  },
  compartilha(b) { const url = this.link(); if (!url || !navigator.share) return; navigator.share({ title: 'Óbolo', text: this.TEXTO, url }).catch(() => { }); b.focus(); },
  zap() { const url = this.link(); if (!url) return; window.open('https://wa.me/?text=' + encodeURIComponent(this.TEXTO + ' ' + url), '_blank', 'noopener'); },

  // ---------- quem recebeu o link ----------
  pronto() { return $('#carga').hidden && !!$('#gEntra').onclick; }, // main.js só liga os botões depois de carregar os monstros
  livre() { return NET.est === 'fora' && !NET.faz && !NET.on && ['titulo', 'grupo'].includes(document.body.dataset.tela); },
  chega(cod) {
    if (!this.livre()) return UI.toast(`Um amigo te chamou para a sala ${cod}. Saia da partida e entre por “Jogar em grupo”.`);
    NET.abre(); $('#gCod').value = cod; const b = $('#gEntra'); b.textContent = 'Entrar na sala'; b.classList.add('forte');
    NET.recado = `Um amigo te chamou para a sala ${cod}. Escolha seu apelido e clique em “Entrar na sala”.`; NET.menu();
    (NET.nick ? b : $('#gNick')).focus();
  },
  espera(cod) {
    if (!cod) return; this.limpa(); clearInterval(this.t);
    const c = $('#carga'); if (c && !c.hidden && !$('#cConvite')) { const p = document.createElement('p'); p.id = 'cConvite'; p.textContent = `Um amigo te chamou para a sala ${cod}. Você vai para ela assim que o jogo carregar.`; c.append(p); }
    if (this.pronto()) return this.chega(cod);
    this.t = setInterval(() => { if (!this.pronto()) return; clearInterval(this.t); this.chega(cod); }, 250);
  },

  liga() {
    $('#gLink').onclick = e => { SND.ui(); this.copia(e.currentTarget); }; $('#pLink').onclick = e => this.copia(e.currentTarget);
    $('#gZap').onclick = () => { SND.ui(); this.zap(); };
    const s = $('#gShare'); s.hidden = !navigator.share; s.onclick = e => { SND.ui(); this.compartilha(e.currentTarget); };
    addEventListener('hashchange', () => this.espera(this.le())); // colou o link nesta mesma aba
    this.espera(this.le());
  }
};
CONVITE.liga();
