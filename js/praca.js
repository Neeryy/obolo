'use strict';
/* ===== Praça: banca de armas do Capitão Ossada, banca da vidente Cassandra, estaleiro do Louro e roupas pagas =====
   Roupas e enfeites da barca são seus para sempre (ficam guardados neste aparelho). Paga-se com os óbolos da partida. */

/* ----- quem atende as bancas novas ----- */
FOLK.ossada = () => { const v = MON.esqueleto(); const m = { t: 0, moving: false, speed: 0, stun: 0 }; return { root: v.root, anim(dt, t, talk) { m.t = t; v.anim(dt, m); } }; };
FOLK.cassandra = () => { const v = VELHA({ xa: '#1f5a6a', xa2: '#2f8a8a', ca: '#3a2a24' }); return { root: v.root, anim(dt, t, talk) { v.anim(dt, t, talk); } }; };
FOLK.louro = () => { const root = new THREE.Group(), p = FOLK.papagaio(); peca3(root, 'poleiro_louro'); p.root.position.y = 1.27; p.root.scale.setScalar(1.6); root.add(p.root); return { root, anim(dt, t, talk) { p.root.rotation.y = Math.sin(t * .8) * .4; p.root.position.y = 1.27 + (talk ? Math.abs(Math.sin(t * 14)) * .04 : 0); p.anim(dt, t); } }; };
Object.assign(TALK, {
  ossada: { n: 'Capitão Ossada', oi: ['Arma boa é arma que volta inteira. Você, nem sempre.', 'Essa frigideira já desmaiou um lobisomem. Dois, se contar o primo.', 'Não aceito devolução. Ninguém volta para devolver.', 'A besta atira de longe. Longe é o lugar certo para ficar.'], sim: ['Bom negócio. Para mim.', 'Cuide bem dela. Ela vai cuidar de você. Talvez.', 'Já está na sua mão, marujo.'], nao: ['Sem óbolo, sem aço.', 'Volte com a bolsa mais pesada.'] },
  cassandra: { n: 'Madame Cassandra', oi: ['Eu vejo a próxima noite. Ela não é bonita.', 'A minha prima Sibila mora na barca. Eu prefiro terra firme.', 'Pague e eu conto. Não pague e descubra sozinho.', 'As cartas não mentem. Eu, às vezes.'], sim: ['As névoas se abrem...', 'Está escrito. Em letra feia, mas está.'], nao: ['O futuro é caro, querido.', 'Sem óbolo a bola fica embaçada.'] },
  louro: { n: 'Louro', oi: ['Rrrá! Pintura nova, barca nova!', 'Casco preto assusta até o Caronte. Rrrá!', 'Enfeite não afunda. Quase nunca.', 'Quer bandeira? Louro tem bandeira!'], sim: ['Rrrá! Ficou linda!', 'Louro aprova! Louro aprova!'], nao: ['Sem óbolo, sem tinta! Rrrá!', 'Louro não trabalha de graça.'] }
});

/* ----- pagamento com o dinheiro da partida; no grupo quem cobra é o capitão ----- */
const PAGA = {
  n: 0, espera: {},
  preco(tag) { if (typeof tag !== 'string') return null; const [c, k, v] = tag.split(':'); if (c === 'roupa') return ROUPA.preco(k, v); if (c === 'navio') return NAVIO.preco(k, v); if (c === 'vidente') return PREV.preco(); return null; },
  pede(tag, cb) { const p = this.preco(tag); if (p == null) return cb(false); if (G.run.wallet < p) { SND.no(); G.pop(`Faltam ${p - G.run.wallet} óbolos`, '#ff6a5a'); return cb(false); }
    if (NET.cli) { const id = ++this.n; this.espera[id] = cb; NET.ask('pc', tag, id); setTimeout(() => { if (this.espera[id]) { delete this.espera[id]; G.pop('O capitão não respondeu. Tente de novo.', '#c9b98a'); cb(false); } }, 7000); return; }
    G.run.wallet -= p; if (tag === 'vidente') PREV.destino(); SND.buy(); UI.bump = 1; HUB.save(); if (NET.host) NET.tell('rn', NET.conta()); cb(true); }
};
PEDIDOS.pc = (a, tag, id) => { const p = G.port ? PAGA.preco(tag) : null, ok = p != null && G.run.wallet >= p; if (ok) { G.run.wallet -= p; if (tag === 'vidente') PREV.destino(); HUB.save(); NET.tell('rn', NET.conta()); } NET.tell('pc', a.id, id, ok ? 1 : 0); };
AVISOS.pc = (quem, id, ok) => { if (quem !== NET.me) return; const cb = PAGA.espera[id]; if (!cb) return; delete PAGA.espera[id]; if (ok) { SND.buy(); UI.bump = 1; } else SND.no(); cb(!!ok); };

/* ----- roupas pagas na Madame Atadura ----- */
Object.assign(ROUPA, {
  PRECO: { cab: { mineiro: 80, elmo: 140, viking: 160, coroa: 220, pirata: 100, bruxa: 90, abobora: 120 }, corpo: { armadura: 200, marinheiro: 120, fantasma: 90, esqueleto: 110, abobora: 130 }, pes: { chinelo: 30, palhaco: 70, ferro: 110 }, cor: 40 },
  preco(c, v) { if (c === 'cor') return +v < 0 ? 0 : this.PRECO.cor; const t = this.PRECO[c]; return t && Object.prototype.hasOwnProperty.call(this[c] || {}, v) ? t[v] || 0 : null; },
  // o que já é seu: o que vem de graça e o que você já vestia antes das roupas serem pagas
  posse() { if (!this.T) { let t = null; try { t = JSON.parse(localStorage.getItem('obolo1rt')); } catch (e) { } if (!t || typeof t !== 'object') { t = {}; const r = this.minha(); for (const c of ['cab', 'corpo', 'pes', 'cor']) t[c + ':' + r[c]] = 1; } this.T = t; this.salvaPosse(); } return this.T; },
  salvaPosse() { try { localStorage.setItem('obolo1rt', JSON.stringify(this.T)); } catch (e) { } },
  tem(c, v) { return this.preco(c, v) === 0 || !!this.posse()[c + ':' + v]; },
  compra() { const c = this.CAT[this.sel][0], v = this.r[c]; if (this.tem(c, v) || this.paga) return; this.paga = 1; PAGA.pede(`roupa:${c}:${v}`, ok => { this.paga = 0; if (ok) { this.posse()[c + ':' + v] = 1; this.salvaPosse(); this.ult = { ...this.r }; PORTO.talk('mumia', 'sim'); } this.draw(); }); }
});
{ const a0 = ROUPA.abre.bind(ROUPA); ROUPA.abre = function (...a) { this.minha(); this.posse(); this.ult = { ...this.r }; return a0(...a); }; }
// ao sair, o que não foi comprado volta para a última roupa sua
{ const f0 = ROUPA.fecha.bind(ROUPA); ROUPA.fecha = function () { if (!this.on) return; const u = this.ult || {}; for (const [c] of this.CAT) if (!this.tem(c, this.r[c])) this.r[c] = this.tem(c, u[c]) ? u[c] : ({ cab: 'grupo', corpo: 'manto', pes: 'botas', cor: -1 })[c]; return f0(); }; }
{ const t0 = ROUPA.tecla.bind(ROUPA); ROUPA.tecla = function (c) { if (this.on && c === 'KeyC') { this.compra(); return true; } return t0(c); }; }
{ const d0 = ROUPA.draw.bind(ROUPA); ROUPA.draw = function () { d0(); const e = $('#provador'); e.querySelector('h2').nextElementSibling.textContent = `"Prove de graça. Para levar, paga. Morre com estilo." Você tem ${G.run ? G.run.wallet : 0} óbolos.`;
  e.querySelectorAll('li').forEach(li => { const c = li.dataset.c, v = this.r[c], p = this.preco(c, v), tem = this.tem(c, v), x = document.createElement('i'); x.className = tem ? 'sua' : 'preco'; x.innerHTML = tem ? 'É sua' : `<button data-buy aria-label="Comprar por ${p} óbolos">Comprar ${p}</button>`; li.append(x); });
  e.querySelector('.nota').innerHTML = '<kbd>W</kbd><kbd>S</kbd> escolher linha · <kbd>A</kbd><kbd>D</kbd> provar · <kbd>C</kbd> comprar · <kbd>E</kbd> pronto';
  const o0 = e.onclick; e.onclick = ev => { const b = ev.target.closest('button[data-buy]'); if (b) { this.sel = this.CAT.findIndex(x => x[0] === b.closest('li').dataset.c); return this.compra(); } return o0(ev); }; }; }

/* ----- estaleiro do Louro: pintura e enfeites da barca ----- */
const NAVIO = {
  casco: [['Madeira escura', '#3b2519', '#54331f'], ['Ébano', '#1e1a22', '#2e2833'], ['Verde-musgo', '#23362a', '#33503d'], ['Azul-noite', '#1e2a40', '#2c3d5c'], ['Osso', '#8a7f6a', '#a89c84'], ['Vinho', '#4a1a22', '#652530']],
  faixa: [['Vermelha', '#7a2a26'], ['Dourada', '#a8761f'], ['Verde-água', '#1f6a62'], ['Roxa', '#5a2a7a'], ['Branca', '#c9bfa8'], ['Preta', '#16121a']],
  vela: [['Vermelha rasgada', '#8a2a30', '#701f28'], ['Preta', '#24202a', '#1a161e'], ['Branca suja', '#c9bfa8', '#a89e88'], ['Verde', '#2f6a4a', '#235238'], ['Roxa', '#5a2a7a', '#46206a'], ['Listrada', '#e8dcc0', '#8c1c2e']],
  PR: { casco: 120, faixa: 60, vela: 100 },
  ENF: { bandeira: ['Bandeira pirata', 90], guirlanda: ['Cordão de luzes', 140], escudos: ['Escudos no casco', 160], carranca: ['Carranca dourada', 220] },
  LIN: [['casco', 'Casco'], ['faixa', 'Faixa'], ['vela', 'Vela'], ['bandeira', 'Bandeira'], ['guirlanda', 'Luzes'], ['escudos', 'Escudos'], ['carranca', 'Carranca']],
  de(u) { u = u && typeof u === 'object' ? u : {}; const o = {}; for (const k of ['casco', 'faixa', 'vela']) o[k] = Number.isInteger(u[k]) && u[k] >= 0 && u[k] < this[k].length ? u[k] : 0; for (const k in this.ENF) o[k] = u[k] ? 1 : 0; return o; },
  meu() { if (!this.M) { let v = null; try { v = JSON.parse(localStorage.getItem('obolo1n')); } catch (e) { } v = v && typeof v === 'object' ? v : {}; this.M = { usa: this.de(v.usa), tem: v.tem && typeof v.tem === 'object' ? v.tem : {} }; } return this.M; },
  salva() { try { localStorage.setItem('obolo1n', JSON.stringify(this.M)); } catch (e) { } },
  // no grupo aparece a barca do capitão
  atual() { if (this.prova) return this.prova; if (NET.on && NET.cli) return this.de(G.run && G.run.navio); return this.meu().usa; },
  cores() { const u = this.atual(); return { casco: this.casco[u.casco].slice(1), faixa: this.faixa[u.faixa][1], vela: this.vela[u.vela].slice(1), carranca: !!u.carranca }; },
  preco(k, v) { v = +v; if (this.PR[k] !== undefined) return Number.isInteger(v) && v >= 0 && v < this[k].length ? (v ? this.PR[k] : 0) : null; if (this.ENF[k]) return v ? this.ENF[k][1] : 0; return null; },
  tem(k, v) { return this.preco(k, v) === 0 || !!this.meu().tem[k + ':' + (+v)]; },
  nome(k, v) { return this.PR[k] !== undefined ? this[k][v][0] : v ? 'Com ' + this.ENF[k][0].toLowerCase() : 'Sem'; },
  // repinta a barca que está no porto, sem refazer o resto
  refaz() { const L = G.L; if (!L || !L.boatG) return; for (const q of [...L.boatG.children]) if (q.userData.casco || q.userData.enfeite) { L.boatG.remove(q); if (q.geometry) q.geometry.dispose(); } poeBarca(L.boatG, L.boat.x, L.boat.z); this.enfeita(); },
  enfeita() { const L = G.L; if (!L || !L.boatG) return; for (const q of [...L.boatG.children]) if (q.userData.enfeite) L.boatG.remove(q); const u = this.atual(); if (!u.bandeira && !u.guirlanda && !u.escudos) return; const m = make((b, g) => this.desenha(b, g, u)); m.position.set(L.boat.x, 0, L.boat.z); m.userData.enfeite = 1; L.boatG.add(m); },
  desenha(b, g, u) {
    if (u.bandeira) b.peca('b_pirata', -4.2 * BS, 10.95, 1.9 * BS);
    if (u.guirlanda) { const C = ['#ffb450', '#5fe0cc', '#ff6a5a', '#ffd86a'], topo = [-4.2 * BS, 10.6, 1.9 * BS], pontas = [[17.2 + (BS - 1) * 13.4, 4.0, 0], [-10.4 * BS, 3.2, 2.6 * BS], [-10.4 * BS, 3.2, -2.6 * BS], [8.4 * BS, 2.2, -2.9 * BS]]; let k = 0;
      for (const P of pontas) { let p0 = null; const n = 14; for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(topo[0], P[0], t), z = lerp(topo[2], P[2], t), y = lerp(topo[1], P[1], t) - Math.sin(t * Math.PI) * .7; if (p0) b.limb(...p0, x, y, z, .012, .012, '#1a1214', 3); p0 = [x, y, z]; if (i && i < n && i % 2) { b.peca('lampadinha', x, y - .06, z, 0, 0, 0, 1.5, { g, tinta: C[k++ % 4], so: 'vidro', k: 1.4 }); } } } }
    if (u.escudos) { const C = ['#8c1c2e', '#c98a18', '#1f6a62', '#3a6ac4']; let k = 0; for (const s of [-1, 1]) for (let x = -3.4; x <= 6.6; x += 1.25) { const X = x * BS, w = hullW(X) + .16, c = C[k++ % 4]; if (s < 0 && X > -3 && X < 3.6) continue; b.peca('b_escudo', X, .78, s * w, 0, s < 0 ? Math.PI : 0, 0, 1, { tinta: new THREE.Color(c).multiplyScalar(1.7), so: 'madeira', jit: 0 }); } }
  }
};
{ const o0 = BARCA.outfit.bind(BARCA); BARCA.outfit = function (...a) { const r = o0(...a); NAVIO.enfeita(); return r; }; }
// no grupo o capitão manda a barca dele; quem entra repinta quando chega
{ const c0 = NET.conta.bind(NET); NET.conta = function () { const o = c0(); o.navio = NAVIO.meu().usa; o.sorteio = G.run.sorteio || null; o.caca = G.run.caca || {}; return o; }; }
{ const r0 = AVISOS.rn; AVISOS.rn = function (run, ...a) { const antes = JSON.stringify(G.run && G.run.navio); const r = r0.call(this, run, ...a); if (G.port && JSON.stringify(G.run.navio) !== antes) NAVIO.refaz(); return r; }; }

/* ----- previsão da Madame Cassandra: tudo sai das regras da próxima noite, sem dizer o lugar ----- */
const PREV = {
  preco() { return 30 + 10 * ((G.run && G.run.nivel) || 1); },
  // o lugar da próxima noite já fica sorteado quando ela olha (o zarpar usa o mesmo)
  destino() { const r = G.run; if (NET.cli) return r.sorteio; const ok0 = LUGARES.filter(k => !(BIOMES[k].trava > r.tier)), ok = ok0.filter(k => k !== r.ultimo).length ? ok0.filter(k => k !== r.ultimo) : ok0; if (!r.sorteio || r.sorteio.n !== r.night || !ok.includes(r.sorteio.k)) r.sorteio = { n: r.night, k: RND.pick(ok.length ? ok : ['academia']) }; return r.sorteio; },
  calc() {
    const r = G.run, s = r.sorteio; if (!s || s.n !== r.night) return null; const bio = s.k, nv = r.nivel || 1, seed = NIVEL.seed(r, bio), mons = NIVEL.monstros(bio, nv, seed), nf = andares(seed), raiva = NIVEL.raiva(nv), u = r.up, gente = NET.on ? NET.A.size + 1 : 1;
    // chance de morrer: curva ajustada a 55 noites do robô de teste depois da chegada dos monstros novos (níveis 1 a 8, 4 mapas), pela metade, porque o robô não corre, não grita e não se esconde.
    // u junta o que pesa nessas noites: quantos monstros, quanta raiva e quantos andares. Ambrosia, moeda, fogão, pantufas, óculos e amigos baixam.
    const u0 = mons.length * raiva * (1 + .06 * (nf - 1)), D = 1 + .12 * Math.min(3, u.ambrosia || 0) + (u.moeda ? .35 : 0) + (u.cozinha ? .2 : 0) + (u.botas && mons.some(k => LORE[k].sent === 'Barulho') ? .12 : 0) + (u.oculos && mons.includes('gorgona') ? .15 : 0) + (gente - 1) * .12,
      morte = clamp(.5 / (1 + Math.exp(-(u0 - 6.2) / 4.4)) / D, .02, .9),
      // ganho: a média que vocês mesmos trouxeram por noite neste jogo; sem noite jogada ainda, metade do que o robô trouxe nesse tipo de lugar
      jog = (r.tier * NIGHTS + r.night - 1), media = jog > 0 && r.total > 0 ? r.total / jog : 0, base = media || 700 * BIOMES[bio].mult * (1 + r.tier * .2) * Math.pow(gente, .7) * .5, ganho = base * (1 - morte * .5),
      noites = Math.max(1, NIGHTS - r.night + 1), falta = Math.max(0, r.quota - r.wallet), pede = Math.ceil(falta / noites / 10) * 10,
      sucesso = pede <= 0 ? 1 : clamp(1 / (1 + Math.exp(-2.5 * (ganho / pede - 1))), .03, .97), fonte = media ? 'a sua média' : 'o robô de teste',
      dif = morte < .1 ? 'Tranquila' : morte < .21 ? 'Média' : morte < .32 ? 'Difícil' : 'Mortal', sent = {}; for (const k of mons) sent[LORE[k].sent] = (sent[LORE[k].sent] || 0) + 1;
    const cc = r.caca || {}, quem = Object.keys(cc).sort((a, b) => cc[b] - cc[a])[0], alvo = !NET.on ? 'Você. Está sozinho, então todos vêm atrás de você' : quem ? `${quem === NET.me ? 'Você' : NET.nome(quem)}. Foi quem os monstros mais perseguiram na última noite` : 'Ainda não sei. Preciso ver vocês numa noite primeiro';
    return { nv, dif, morte, sucesso, pede, fonte, n: mons.length, sent, nf, mald: nv >= 2, trato: nv >= 2, alvo };
  }
};

/* ----- painel das bancas novas (vidente e estaleiro), no mesmo jeito do provador ----- */
const BANCA = {
  on: 0, k: null, sel: 0,
  papo(npc) { if (npc === 'cassandra') this.abre('vidente'); else if (npc === 'louro') this.abre('navio'); },
  abre(k) { this.k = k; this.sel = 0; for (const q in KEY) KEY[q] = false; G.unlock(); if (k === 'navio') { this.ult = { ...NAVIO.meu().usa }; NAVIO.prova = { ...this.ult }; } const e = this.el || (this.el = Object.assign(document.createElement('div'), { id: 'banca' })); if (!e.parentNode) document.body.append(e); e.hidden = false; this.on = 1; this.draw(); SND.ui(); },
  fecha() { if (!this.on) return; this.on = 0; this.el.hidden = true; if (this.k === 'navio') { const P = NAVIO.prova, M = NAVIO.meu(); for (const [c] of NAVIO.LIN) M.usa[c] = NAVIO.tem(c, P[c]) ? P[c] : this.ult[c]; NAVIO.prova = null; NAVIO.salva(); NAVIO.refaz(); if (NET.host) NET.tell('rn', NET.conta()); } SND.ui(); },
  tecla(c) { if (!this.on) return false; if (c === 'KeyE' || c === 'Escape' || c === 'Enter') return this.fecha(), true; if (this.k === 'vidente') { if (c === 'KeyC') this.consulta(); return true; } const n = NAVIO.LIN.length; if (c === 'KeyW' || c === 'ArrowUp') { this.sel = (this.sel + n - 1) % n; this.draw(); } else if (c === 'KeyS' || c === 'ArrowDown') { this.sel = (this.sel + 1) % n; this.draw(); } else if (c === 'KeyA' || c === 'ArrowLeft') this.muda(NAVIO.LIN[this.sel][0], -1); else if (c === 'KeyD' || c === 'ArrowRight') this.muda(NAVIO.LIN[this.sel][0], 1); else if (c === 'KeyC') this.compra(); return true; },
  muda(c, d) { const P = NAVIO.prova, n = NAVIO.PR[c] !== undefined ? NAVIO[c].length : 2; P[c] = ((P[c] + d) % n + n) % n; SND.pick && SND.pick(1); NAVIO.refaz(); this.draw(); },
  compra() { const c = NAVIO.LIN[this.sel][0], v = NAVIO.prova[c]; if (NAVIO.tem(c, v) || this.paga) return; this.paga = 1; PAGA.pede(`navio:${c}:${v}`, ok => { this.paga = 0; if (ok) { NAVIO.meu().tem[c + ':' + v] = 1; this.ult[c] = v; NAVIO.salva(); PORTO.talk('louro', 'sim'); } this.draw(); }); },
  consulta() { if (this.paga) return; const r = G.run; if (r.prev === r.night + ':' + r.nivel) return; this.paga = 1; PAGA.pede('vidente', ok => { this.paga = 0; if (ok) { r.prev = r.night + ':' + r.nivel; PORTO.talk('cassandra', 'sim'); } this.draw(); }); },
  draw() { const e = this.el, r = G.run, W = r ? r.wallet : 0; let h;
    if (this.k === 'vidente') { const pago = r.prev === r.night + ':' + r.nivel, P = pago ? PREV.calc() : null, pc = n => Math.round(n * 100) + '%';
      h = `<div class="prov vid"><h2>Madame Cassandra</h2><p>"Pague e eu leio a próxima noite. O lugar eu não conto: isso é surpresa." Você tem ${W} óbolos.</p>` + (P ? `<ul class="prev"><li><span>Nível</span><b>${P.nv}</b></li><li><span>Dificuldade</span><b>${P.dif}</b></li><li><span>Chance de morrer</span><b>${pc(P.morte)}</b></li>${P.pede > 0 ? `<li><span>Chance de trazer ${P.pede} óbolos</span><b>${pc(P.sucesso)} <small>(conta feita com ${P.fonte})</small></b></li>` : '<li><span>Meta</span><b>Meta já batida</b></li>'}<li><span>Monstros</span><b>${P.n}: ${Object.entries(P.sent).map(([k, n]) => `${n} de ${k.toLowerCase()}`).join(', ')}</b></li><li><span>Andares</span><b>${P.nf}</b></li><li><span>Mais perseguido</span><b>${esc(P.alvo)}</b></li>${P.mald ? '<li><span>Aviso</span><b>Uma relíquia amaldiçoada espera por vocês, e Caronte vai propor um trato</b></li>' : ''}</ul>` : `<p class="nota">A leitura vale para a próxima noite inteira.</p><button class="forte" data-c>Ler a próxima noite por ${PREV.preco()} óbolos</button>`) + `<p class="nota">${P ? '' : '<kbd>C</kbd> pagar · '}<kbd>E</kbd> sair</p><button data-ok>Sair</button></div>`; }
    else { const P = NAVIO.prova; h = `<div class="prov nav"><h2>Estaleiro do Louro</h2><p>"Prove na barca ali atrás. Gostou? Paga e é sua para sempre." Você tem ${W} óbolos.${NET.on && NET.cli ? ' No grupo aparece a barca do capitão.' : ''}</p><ul>${NAVIO.LIN.map(([c, n], k) => { const v = P[c], tem = NAVIO.tem(c, v), p = NAVIO.preco(c, v); return `<li class="${k === this.sel ? 'sel' : ''}" data-c="${c}"><span>${n}</span><button data-d="-1" aria-label="Anterior">‹</button><b>${esc(NAVIO.nome(c, v))}</b><button data-d="1" aria-label="Próximo">›</button><i class="${tem ? 'sua' : 'preco'}">${tem ? 'É sua' : `<button data-buy aria-label="Comprar por ${p} óbolos">Comprar ${p}</button>`}</i></li>`; }).join('')}</ul><p class="nota"><kbd>W</kbd><kbd>S</kbd> escolher linha · <kbd>A</kbd><kbd>D</kbd> provar · <kbd>C</kbd> comprar · <kbd>E</kbd> pronto</p><button class="forte" data-ok>Pronto</button></div>`; }
    e.innerHTML = h;
    e.onclick = ev => { const t = ev.target.closest('button'); if (!t) return; if (t.dataset.ok !== undefined) return this.fecha(); if (t.dataset.c !== undefined) return this.consulta(); const li = t.closest('li'); if (!li) return; this.sel = NAVIO.LIN.findIndex(x => x[0] === li.dataset.c); if (t.dataset.buy !== undefined) return this.compra(); this.muda(li.dataset.c, +t.dataset.d); };
  },
  // enfeites dos balcões
  decVidente(b, g) { const X = -1.25; b.peca('pr_bola', X, 1.38, 0, 0, 0, 0, 1, { g }); b.peca('pr_cartas', .26, 1.022, 0); for (const s of [-1, 1]) b.peca('pr_velinha', s * 1.4, 1.02, 0, 0, s, 0, 1, { g }); },
  decNavio(b, g) { b.push(-.3, 1.12, -.05, .3, 0, 0, .06); g.push(-.3, 1.12, -.05, .3, 0, 0, .06); b.leve = g.leve = true; drawBoat(b, g); b.leve = g.leve = false; b.pop(); g.pop(); b.box(1.5, .06, .5, '#3a2317', -.3, 1.04, -.05); for (let i = 0; i < 4; i++) { const c = NAVIO.casco[i + 1][1], x = 1.1 + i * .28; b.peca('g_lata', x, 1.03, .15, 0, i * 1.7, 0, 1, { tinta: new THREE.Color(c).multiplyScalar(1.8), so: 'couro', jit: 0 }); } b.peca('g_pincel', -1.45, 1.05, .16, 0, .3, .06); }
};
{ const e0 = PORTO.talk; } // (as falas novas já estão em TALK)
// enquanto um painel está aberto, ninguém anda
{ const st0 = G.step.bind(G); G.step = function (dt, ...a) { if (BANCA.on) for (const q of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) KEY[q] = false; return st0(dt, ...a); }; }

/* ----- quem os monstros mais perseguem, para a vidente contar ----- */
{ const st0 = G.step.bind(G); G.step = function (dt, ...a) { const r = st0(dt, ...a); if (!NET.cli && G.state === 'noite' && !G.port && G.mons) { const c = G.cacaN || (G.cacaN = {}); for (const m of G.mons) if (m.hunt && m.T) { const id = m.T.eu ? (NET.me || 'eu') : m.T.id; c[id] = (c[id] || 0) + dt; } } return r; }; }
{ const s0 = G.startNight.bind(G); G.startNight = function (...a) { if (G.cacaN && Object.keys(G.cacaN).length) G.run.caca = G.cacaN; G.cacaN = {}; return s0(...a); }; }
{ const e0 = G.endNight.bind(G); G.endNight = function (...a) { if (G.cacaN) G.run.caca = { ...G.cacaN }; return e0(...a); }; }
