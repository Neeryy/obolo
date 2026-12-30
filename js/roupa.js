/* ----- provador: roupas só de enfeite (capacete, elmo, armadura, chinelo, fantasias) ----- */
const ROUPA = {
  cores: [['Vermelho', '#c4402f', '#6d1f2c'], ['Verde-água', '#1f8a80', '#114a48'], ['Dourado', '#c98a18', '#7a4c0e'], ['Roxo', '#7a4ab0', '#46286a'], ['Azul', '#3a6ac4', '#1c2f6a'], ['Rosa', '#d0508a', '#6a1f45'], ['Preto', '#3a3a44', '#18181e']],
  cab: {
    grupo: { n: 'Chapéu do grupo' }, nada: { n: 'Sem nada' }, mineiro: { n: 'Capacete de mineiro' }, elmo: { n: 'Elmo de cavaleiro' }, viking: { n: 'Elmo viking' },
    coroa: { n: 'Coroa' }, pirata: { n: 'Chapéu de pirata' }, bruxa: { n: 'Chapéu de bruxa' }, abobora: { n: 'Cabeça de abóbora' }
  },
  corpo: {
    manto: { n: 'Manto de devedor' }, armadura: { n: 'Armadura de enfeite' }, marinheiro: { n: 'Roupa de marinheiro' },
    fantasma: { n: 'Fantasia de fantasma' }, esqueleto: { n: 'Fantasia de esqueleto' }, abobora: { n: 'Fantasia de abóbora' }
  },
  pes: { botas: { n: 'Botas' }, chinelo: { n: 'Chinelo' }, descalco: { n: 'Descalço' }, palhaco: { n: 'Sapato de palhaço' }, ferro: { n: 'Botas de ferro' } },
  CAT: [['cab', 'Cabeça'], ['corpo', 'Roupa'], ['pes', 'Pés'], ['cor', 'Cor']],
  // a roupa de alguém, sempre válida (vem da rede, então nada de confiar)
  de(r) { r = r && typeof r === 'object' ? r : {}; const ok = (c, v, d) => Object.prototype.hasOwnProperty.call(this[c], v) ? v : d; return { cab: ok('cab', r.cab, 'grupo'), corpo: ok('corpo', r.corpo, 'manto'), pes: ok('pes', r.pes, 'botas'), cor: Number.isInteger(r.cor) && r.cor >= -1 && r.cor < this.cores.length ? r.cor : -1 }; },
  minha() { if (!this.r) { let v = null; try { v = JSON.parse(localStorage.getItem('obolo1roupa') || localStorage.getItem('obolo1r')); } catch (e) { } this.r = this.de(v); } return this.r; },
  guarda() { try { localStorage.setItem('obolo1roupa', JSON.stringify(this.r)); } catch (e) { } },
  cor(r, i) { const c = this.cores[r.cor >= 0 ? r.cor : i]; return [c[1], c[2]]; },
  // as mangas que aparecem na sua mão (primeira pessoa) e no boneco
  manga(r, C, B) { return { manto: [B, C], armadura: ['#8d939e', '#b8bec8'], marinheiro: ['#ece6d8', '#2a3f7a'], fantasma: ['#efeae0', '#dcd4c4'], esqueleto: ['#1c1a22', '#e8e2d0'], abobora: ['#3f7a2a', '#5a9a3c'] }[r.corpo] || [B, C]; },

  /* ---------- desenhos ---------- */
  // cada pedaço de roupa é uma peça de modelos/pecas.json; 'pano' recebe a cor clara do grupo e 'couro' a escura
  tons(C, C2) { return { pano: new THREE.Color(C).multiplyScalar(1.25), couro: new THREE.Color(C2).multiplyScalar(1.5) }; },
  perna(b, r, s = 1) { const p = r.pes, calca = { armadura: '#5a5f6a', marinheiro: '#2a3f7a', fantasma: '#efeae0', esqueleto: '#1c1a22', abobora: '#3f7a2a' }[r.corpo] || '#3b3148', bare = p === 'chinelo' || p === 'descalco', P = (n, o) => b.peca(n, 0, 0, 0, 0, 0, 0, [s, 1, 1], { jit: 0, ...o });
    P(bare ? 'bo_calca_curta' : 'bo_calca', { tinta: new THREE.Color(calca).multiplyScalar(1.3) }); if (r.corpo === 'esqueleto') P('bo_calca_osso'); P({ botas: 'bo_bota', ferro: 'bo_ferro', palhaco: 'bo_palhaco' }[p] || 'bo_pe'); if (p === 'chinelo') P('bo_chinelo');
  },
  corpoD(b, g, r, C, C2) { const c = r.corpo, P = (n, o) => b.peca(n, 0, 0, 0, 0, 0, 0, 1, { g, jit: 0, ...o }), tintas = this.tons(C, C2);
    if (c === 'manto') { P('bo_camisa', { tintas: { ...tintas, papel: '#d8ccb2' } }); P('bo_cinto'); P('bo_capa', { tintas }); }
    else if (c === 'armadura') { P('bo_armadura'); P('bo_arm_pano', { tintas }); } else P('bo_' + c);
  },
  braco(b, r, s, C, B) { const [M1, M2] = this.manga(r, C, B), P = (n, o) => b.peca(n, 0, 0, 0, 0, 0, 0, [s, 1, 1], { jit: 0, ...o }); if (r.corpo === 'armadura') P('bo_manga_ferro'); else P('bo_manga', { tintas: { papel: new THREE.Color(M1).multiplyScalar(1.05), pano: new THREE.Color(M2).multiplyScalar(1.05) } }); b.peca(s < 0 ? 'bo_mao_l' : 'bo_mao_r', 0, 0, 0, 0, 0, 0, 1, { jit: 0 }); },
  cabD(b, g, r, i, C, C2) { const h = r.cab, P = (n, y = 0, z = 0, e = 1, o) => b.peca(n, 0, y, z, 0, 0, 0, e, { g, jit: 0, ...o }), tintas = this.tons(C, C2);
    if (h === 'grupo') P('bo_ch' + (i & 3), 0, 0, 1, { tintas }); else if (h === 'elmo') P('bo_h_elmo', 0, 0, 1, { tintas }); else if (h === 'coroa') P('coroa', .345, 0, 1.24); else if (h === 'abobora') { if (!BOCA.tem()) P('abobora', -.075, .0, 1.5); } else if (h !== 'nada') P('bo_h_' + h);
  },
  // o boneco tem cabeça sem chapéu quando o capacete cobre tudo
  rosto(r) { return r.cab !== 'abobora' && r.cab !== 'elmo'; },

  /* ---------- tela do provador ---------- */
  abre(volta) { this.volta = volta || null; this.minha(); this.sel = 0; for (const k in KEY) KEY[k] = false; this.jogo = G.state === 'noite' && !!document.pointerLockElement; G.unlock(); $('#provador').hidden = false; this.on = 1; this.draw(); SND.ui(); },
  fecha() { if (!this.on) return; this.on = 0; $('#provador').hidden = true; this.guarda(); NET.roupa && NET.roupa(); if (G.p && G.vm) G.view(); SND.ui(); if (this.jogo && G.state === 'noite') G.lock(); if (this.volta) { const f = this.volta; this.volta = null; f(); } },
  nome(c) { const r = this.r; if (c === 'cor') return r.cor < 0 ? 'Cor do grupo' : this.cores[r.cor][0]; return this[c][r[c]].n; },
  muda(c, d) { const r = this.r; if (c === 'cor') { const n = this.cores.length + 1; r.cor = ((r.cor + 1 + d) % n + n) % n - 1; } else { const K = Object.keys(this[c]); r[c] = K[(K.indexOf(r[c]) + d + K.length) % K.length]; } SND.pick && SND.pick(1); this.draw(); },
  draw() { const e = $('#provador'), i = NET.on ? NET.i || 0 : 0;
    e.innerHTML = `<div class="prov"><h2>Provador da Madame Atadura</h2><p>"Só enfeite, querido. Não protege de nada. Mas morre com estilo."</p><div class="pv"><img alt="Seu boneco com a roupa escolhida" src="${this.foto(i)}"><ul>${this.CAT.map(([c, n], k) => `<li class="${k === this.sel ? 'sel' : ''}" data-c="${c}"><span>${n}</span><button data-d="-1" aria-label="Anterior">‹</button><b>${esc(this.nome(c))}</b><button data-d="1" aria-label="Próximo">›</button></li>`).join('')}</ul></div><p class="nota"><kbd>W</kbd><kbd>S</kbd> escolher linha · <kbd>A</kbd><kbd>D</kbd> trocar · <kbd>E</kbd> pronto</p><button class="forte" data-ok>Pronto</button></div>`;
    e.onclick = ev => { const t = ev.target.closest('button'); if (!t) return; if (t.dataset.ok !== undefined) return this.fecha(); const li = t.closest('li'); if (li) { this.sel = this.CAT.findIndex(x => x[0] === li.dataset.c); this.muda(li.dataset.c, +t.dataset.d); } };
  },
  tecla(c) { if (!this.on) return false; const n = this.CAT.length; if (c === 'KeyW' || c === 'ArrowUp') { this.sel = (this.sel + n - 1) % n; this.draw(); } else if (c === 'KeyS' || c === 'ArrowDown') { this.sel = (this.sel + 1) % n; this.draw(); } else if (c === 'KeyA' || c === 'ArrowLeft') this.muda(this.CAT[this.sel][0], -1); else if (c === 'KeyD' || c === 'ArrowRight') this.muda(this.CAT[this.sel][0], 1); else if (c === 'KeyE' || c === 'Escape' || c === 'Enter') this.fecha(); return true; },
  foto(i) { const v = boneco(i, this.r); v.root.rotation.y = 0; return GFX.thumb(v.root, 260, .55); }
};
