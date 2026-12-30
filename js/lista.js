'use strict';
/* ===== Lista de salas: quem cria uma sala com nome aparece numa lista que todo mundo pode procurar =====
   Não tem servidor nosso. O servidor público do PeerJS só apresenta os navegadores; ele não lista ninguém. Então o primeiro
   navegador que precisar da lista pega um endereço fixo ("obolo-barca-lista-1") e vira o QUADRO DE AVISOS:
   - cada capitão de sala com nome avisa o quadro a cada 8 s, de dentro da própria sala. O quadro confere que quem avisa é
     mesmo aquela sala (o endereço de quem liga tem que ser o da sala), então ninguém anuncia a sala dos outros;
   - quem está na tela "Jogar em grupo" pergunta ao quadro a cada 4 s e filtra pelo que escreveu;
   - sala que para de avisar some em 25 s. Se quem segura o quadro fechar o jogo, o próximo que perguntar pega o endereço,
     e em uns 8 s os capitães enchem a lista de novo.
   O quadro pode ser o navegador de um desconhecido: o que ele devolve é conferido (nome, tamanho, quantidade) e vai para a
   tela só como texto. Entrar numa sala continua passando pelo sala.js, como antes. */
const LISTA = (() => {
  const PRE = 'obolo-barca-', QUADRO = PRE + 'lista-1', VIDA = 25000, MAX = 80, MAX_LIG = 200, ANUNCIA = 8000, PERGUNTA = 4000;
  const ZOK = /^n-[a-z0-9]+(?:-[a-z0-9]+)*$/, agora = () => Date.now(), letras = () => { let s = ''; const b = new Uint8Array(14); crypto.getRandomValues(b); for (const x of b) s += 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]; return s; };
  let quadro = null, pegando = null, salas = new Map(), ligs = 0;  // quando o quadro sou eu
  let busca = null, ult = [], viu = 0, tA = 0, tB = 0, pedindo = false, avisando = false; // quem procura e quem anuncia

  const cfg = () => ({ debug: 0, config: { iceServers: SALA.caminhos(), sdpSemantics: 'unified-plan' } });
  const le = d => { let m = null; if (typeof d === 'string' && d.length < 8000) try { m = JSON.parse(d); } catch (e) { } return m && typeof m === 'object' && !Array.isArray(m) ? m : null; };
  const confere = o => { if (!o || typeof o !== 'object') return null; const z = String(o.z || ''), n = SALA.limpaNome(o.n); if (!ZOK.test(z) || z.length > 26 || !n || 'n-' + SALA.nomeDe(n) !== z) return null; return { z, n, g: clamp(o.g | 0, 1, 4), port: !!o.port }; };

  /* ---------- o quadro, quando sou eu ---------- */
  const poe = (z, o) => { const s = confere({ ...o, z }); if (!s || !salas.has(z) && salas.size >= MAX) return; salas.set(z, { ...s, t: agora() }); };
  const todas = () => { const t = agora(); for (const [z, s] of salas) if (t - s.t > VIDA) salas.delete(z); return [...salas.values()].map(({ z, n, g, port }) => ({ z, n, g, port })); };
  const atende = c => {
    if (ligs >= MAX_LIG) return setTimeout(() => { try { c.close(); } catch (e) { } }, 50); ligs++; let bal = 12, tb = agora(), uso = agora(); const fim = () => { clearInterval(ve); ligs--; };
    const ve = setInterval(() => { if (agora() - uso > 60000) try { c.close(); } catch (e) { } }, 15000); c.on('close', fim); c.on('error', () => { });
    c.on('data', d => {
      const t = agora(); bal = Math.min(12, bal + (t - tb) / 1000 * 2); tb = t; if (bal < 1) return; bal--; uso = t; const m = le(d); if (!m) return;
      if (m.poe) { const z = c.peer.slice(PRE.length); if (c.peer.startsWith(PRE) && ZOK.test(z)) poe(z, m.poe); } // só a própria sala anuncia a si mesma
      else if (m.tira) salas.delete(c.peer.slice(PRE.length));
      else if (m.lista) try { c.send(JSON.stringify({ salas: todas() })); } catch (e) { }
    });
  };
  // tenta ser o quadro; devolve true se conseguiu (ou se já era)
  const pega = () => quadro && !quadro.destroyed ? Promise.resolve(true) : pegando || (pegando = new Promise(ok => {
    if (typeof Peer !== 'function') return ok(false); const p = new Peer(QUADRO, cfg()); let fim = false;
    const sai = v => { if (fim) return; fim = true; clearTimeout(t); pegando = null; if (v) { quadro = p; salas = new Map(); } else try { p.destroy(); } catch (e) { } ok(v); }, t = setTimeout(() => sai(false), 10000);
    p.on('open', () => sai(true)); p.on('error', () => sai(false)); p.on('connection', atende);
    p.on('disconnected', () => setTimeout(() => { if (quadro === p && !p.destroyed && p.disconnected) try { p.reconnect(); } catch (e) { } }, 2500));
    p.on('close', () => { if (quadro === p) quadro = null; });
  }));

  /* ---------- falar com o quadro de outro navegador: uma ligação por peer, reaproveitada ---------- */
  const canal = (p, liga) => new Promise(ok => {
    if (!p || p.destroyed) return ok(null); if (p._quadro && p._quadro.open) return ok(p._quadro);
    const c = liga(); if (!c) return ok(null); let fim = false; const sai = v => { if (fim) return; fim = true; clearTimeout(t); p.off('error', er); if (v === null || v === 'sem') try { c.close(); } catch (e) { } ok(v); };
    const er = e => { if (e && e.type === 'peer-unavailable' && String(e.message || '').includes(QUADRO)) sai('sem'); }, t = setTimeout(() => sai(null), 9000);
    p.on('error', er); c.on('error', () => sai(null));
    c.on('open', () => { p._quadro = c; c.on('close', () => { if (p._quadro === c) p._quadro = null; }); c.on('data', d => { const m = le(d); if (m && Array.isArray(m.salas)) recebe(m.salas); }); sai(c); });
  });

  /* ---------- capitão: avisa o quadro enquanto a sala estiver na lista ---------- */
  const anuncia = async () => {
    if (avisando || !SALA.publica || !SALA.nome) return; avisando = true;
    try {
      const o = { z: SALA.sufixo, n: SALA.nome, g: SALA.peers().length || 1, port: !G.L || !!G.port };
      if (quadro && !quadro.destroyed) return poe(o.z, o);
      const p = SALA.peer, c = await canal(p, () => SALA.conecta(QUADRO));
      if (c === 'sem') { if (await pega()) poe(o.z, o); } else if (c && c.open) try { c.send(JSON.stringify({ poe: o })); } catch (e) { }
    } finally { avisando = false; }
  };

  /* ---------- quem procura ---------- */
  const recebe = arr => { ult = arr.slice(0, MAX).map(confere).filter(Boolean); viu = agora(); desenha(); };
  const pergunta = async () => {
    if (pedindo) return; pedindo = true;
    try {
      if (quadro && !quadro.destroyed) return recebe(todas());
      if (!busca || busca.destroyed) { busca = new Peer(PRE + 'b-' + letras(), cfg()); busca.on('error', () => { }); await new Promise(ok => { busca.on('open', ok); setTimeout(ok, 8000); }); }
      if (!busca || busca.destroyed || !busca.open) return;
      const b = busca, c = await canal(b, () => b.connect(QUADRO, { serialization: 'raw', reliable: true }));
      if (c === 'sem') { if (await pega()) recebe(todas()); } else if (c && c.open) try { c.send('{"lista":1}'); } catch (e) { }
    } finally { pedindo = false; }
  };
  const solta = () => { if (busca) { const b = busca; busca = null; try { b.destroy(); } catch (e) { } } };

  // a lista na tela, filtrada pelo que a pessoa escreveu
  const desenha = () => {
    const ul = $('#gLista'), s = $('#gListaS'); if (!ul || $('#grupo').hidden || !$('#gIni') || $('#gIni').hidden) return;
    const q = SALA.nomeDe($('#gCod').value) || '', cod = SALA.codigoDe($('#gCod').value), meu = SALA.sufixo;
    const V = ult.filter(x => x.z !== meu && (!q || x.z.includes(q) || x.z.replace(/-/g, '').includes(q.replace(/-/g, '')))).sort((a, b) => (b.port - a.port) || (a.g - b.g) || a.n.localeCompare(b.n)).slice(0, 12);
    ul.replaceChildren(...V.map(x => {
      const li = document.createElement('li'), t = document.createElement('div'), n = document.createElement('b'), i = document.createElement('span'), b = document.createElement('button');
      n.textContent = x.n; i.textContent = `${x.g} de 4 · ${x.g >= 4 ? 'cheia' : x.port ? 'no porto, dá para entrar' : 'na noite, você entra quando voltarem'}`; t.append(n, i);
      b.textContent = 'Entrar'; b.disabled = x.g >= 4 || !!NET.faz || NET.est === 'pedindo'; b.onclick = () => { NET.setNick($('#gNick').value); SND.ui(); NET.entraSala(x.n); };
      li.append(t, b); return li;
    }));
    const T = v => { if (s.textContent !== v) s.textContent = v; };
    if (!viu) return T('Procurando salas abertas…');
    if (V.length) return T(q ? '' : 'Salas abertas agora:');
    if (cod) return T('Isso é um código. Clique em “Entrar”.');
    T(q ? 'Nenhuma sala na lista com esse nome. Clique em “Entrar” para tentar o nome exato.' : 'Nenhuma sala na lista agora. Crie uma com nome e espere a turma chegar.');
  };

  // relógio: anuncia (capitão) e pergunta (tela do grupo aberta)
  setInterval(() => {
    const t = agora(), tela = !$('#grupo').hidden && !$('#gIni').hidden;
    if (SALA.publica && t - tA > ANUNCIA) { tA = t; anuncia(); }
    if (tela && t - tB > PERGUNTA) { tB = t; pergunta(); } else if (!tela && busca && t - tB > 20000) solta();
  }, 500);
  addEventListener('pagehide', () => { solta(); if (quadro) try { quadro.destroy(); } catch (e) { } });
  return { desenha, agora: () => { tB = 0; }, get salas() { return ult; }, get souQuadro() { return !!quadro; } };
})();
{ const c = $('#gCod'); if (c) c.addEventListener('input', () => LISTA.desenha()); }
