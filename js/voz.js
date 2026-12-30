'use strict';
/* ===== Conversa por voz no grupo =====
   Cada navegador fala direto com cada um dos outros (WebRTC, chamada do PeerJS), pelos mesmos caminhos da sala:
   direto quando dá, pelo servidor reserva quando não dá. O som de cada amigo passa pelo jogo, então fica mais baixo
   com a distância, vem do lado certo e sai abafado atrás de parede e porta fechada.
   Regras: vivo escuta vivo. Quem morreu escuta todo mundo e fala com quem morreu. Alma que possui um objeto (alma.js)
   fala por ele, com voz do além, e aí os vivos perto escutam.
   Nada daqui pode parar o jogo: microfone negado, ausente ou arrancado no meio vira só um aviso. */
const VOZ = (() => {
  const CHAVE = 'obolo1voz', LONGE = 30, PERTO = 2.5, agora = () => performance.now(), C = new Map(), PEND = new Map();
  const op = { modo: 'aberto', vol: 1, mic: '' }; // modo: aberto, segura (N) ou off
  let quer = false, pedindo = false, mic = null, faixa = null, mudo = false, seg = false, falta = '', surdina = null, bus = null, anEu = null, srcEu = null, falando = 0, nivel = 0, tl = 0, tm = 0, vezMic = 0, erros = 0;
  try { const o = JSON.parse(localStorage.getItem(CHAVE) || '{}'); if (['aberto', 'segura', 'off'].includes(o.modo)) op.modo = o.modo; if (typeof o.vol === 'number' && isFinite(o.vol)) op.vol = clamp(o.vol, 0, 1.5); if (typeof o.mic === 'string') op.mic = o.mic.slice(0, 200); } catch (e) { }
  const grava = () => { try { localStorage.setItem(CHAVE, JSON.stringify(op)); } catch (e) { } };
  const seguro = f => (...a) => { try { return f(...a); } catch (e) { if (erros++ < 5) console.warn('voz:', e && e.message); } };
  const ctx = () => { if (!SND.ctx) SND.init(); return SND.ctx; };

  // ---------- o seu microfone ----------
  const FALTA = {
    negado: 'O navegador bloqueou o microfone. Clique no desenho ao lado do endereço do site, em cima, e permita o microfone.',
    nenhum: 'Não achei nenhum microfone neste computador.', ocupado: 'Outro programa está usando o microfone. Feche ele e tente de novo.', naotem: 'Este navegador não deixa usar o microfone aqui.', caiu: 'Seu microfone foi desligado.'
  };
  const viva = () => faixa && faixa.readyState !== 'ended' ? faixa : null, passa = () => !!viva() && (op.modo === 'aberto' ? !mudo : op.modo === 'segura' && seg);
  const aplica = () => { if (faixa) faixa.enabled = passa(); }; // desligado, o navegador manda só silêncio
  // faixa muda: mantém a ligação aberta para quem não tem microfone poder ouvir
  const silencio = () => { if (surdina && surdina.readyState !== 'ended') return surdina; const c = ctx(); if (!c || !c.createMediaStreamDestination) return null; const d = c.createMediaStreamDestination(), g = c.createGain(), o = c.createOscillator(); g.gain.value = 0; o.connect(g); g.connect(d); o.start(); return surdina = d.stream.getAudioTracks()[0] || null; };
  const trilha = () => viva() || silencio();
  const troca = e => { const pc = e.c && e.c.peerConnection, t = trilha(); if (!pc || !t || !pc.getSenders) return; const s = pc.getSenders().find(x => x.track ? x.track.kind === 'audio' : true); if (s && s.track !== t) { const p = s.replaceTrack(t); if (p && p.catch) p.catch(() => { }); } };
  const limpaMic = () => { if (srcEu) try { srcEu.disconnect(); } catch (e) { } srcEu = anEu = null; nivel = 0; if (mic) for (const t of mic.getTracks()) { t.onended = null; try { t.stop(); } catch (e) { } } mic = faixa = null; };
  const usa = s => {
    const t = s.getAudioTracks()[0]; if (!t) { falta = 'nenhum'; return; } limpaMic(); mic = s; faixa = t; falta = ''; aplica(); for (const e of C.values()) seguro(troca)(e);
    t.onended = () => { if (faixa !== t) return; limpaMic(); for (const e of C.values()) seguro(troca)(e); falta = 'caiu'; pinta(); setTimeout(() => { if (quer && !viva() && falta === 'caiu') pede(true); }, 1200); };
    seguro(() => { const c = ctx(); if (!c || !c.createMediaStreamSource) return; srcEu = c.createMediaStreamSource(s); anEu = c.createAnalyser(); anEu.fftSize = 512; srcEu.connect(anEu); })(); lista();
  };
  async function pede(quieto) { // chamado sempre por um clique da pessoa; o navegador é quem pergunta
    if (op.modo === 'off' || pedindo || viva()) return pinta(); const md = navigator.mediaDevices, v = ++vezMic; if (!md || !md.getUserMedia) { falta = 'naotem'; return pinta(); }
    pedindo = true; falta = ''; pinta(); let s = null;
    try { const a = { echoCancellation: true, noiseSuppression: true, autoGainControl: true }; if (op.mic) a.deviceId = { ideal: op.mic }; s = await md.getUserMedia({ audio: a, video: false }); if (v !== vezMic || !quer || op.modo === 'off') { for (const t of s.getTracks()) t.stop(); } else usa(s); }
    catch (e) { if (v === vezMic) { const n = e && e.name; falta = n === 'NotAllowedError' || n === 'SecurityError' ? 'negado' : n === 'NotFoundError' || n === 'OverconstrainedError' ? 'nenhum' : n === 'NotReadableError' || n === 'AbortError' ? 'ocupado' : 'naotem'; if (!quieto && (NET.faz || NET.est !== 'fora')) UI.toast(FALTA[falta] + ' Você continua ouvindo o grupo.'); } }
    if (v === vezMic) pedindo = false; pinta();
  }
  const solta = () => { vezMic++; pedindo = false; limpaMic(); falta = ''; for (const e of C.values()) seguro(troca)(e); pinta(); };
  let aparelhos = []; const lista = async () => { try { const L = await navigator.mediaDevices.enumerateDevices(); aparelhos = L.filter(d => d.kind === 'audioinput' && d.deviceId); pinta(true); } catch (e) { } };
  // a pessoa liberou o microfone no navegador depois: liga sozinho, sem sair da sala
  try { const q = navigator.permissions && navigator.permissions.query({ name: 'microphone' }); if (q && q.then) q.then(p => { p.onchange = () => { if (p.state === 'granted' && quer && !viva()) pede(true); }; }, () => { }); } catch (e) { }
  const estado = () => op.modo === 'off' || !viva() ? 0 : passa() ? 1 : 2; // o que os outros veem: sem microfone, ligado, mudo

  // ---------- ligar para os outros ----------
  const conhecidos = () => { const V = SALA.voz(); return NET.on ? V.filter(o => NET.A.has(o.id)) : V; }; // quem está de fora da partida não entra na conversa
  const corta = e => { const c = e.c; e.c = null; e.ok = false; e.ruim = 0; e.fala = 0; if (e.el) { try { e.el.pause(); e.el.srcObject = null; } catch (x) { } e.el = null; } for (const n of e.nos || []) try { n.disconnect(); if (n.stop) n.stop(); } catch (x) { } e.nos = null; e.g = e.gx = e.an = null; if (c) try { c.close(); } catch (x) { } };
  const cuida = (e, c) => {
    if (e.c && e.c !== c) corta(e); e.c = c; e.t0 = agora(); e.ok = false; e.ruim = 0; const meu = f => seguro((...a) => { if (e.c === c) f(...a); });
    c.on('stream', meu(s => { if (e.ok) return; e.ok = true; e.tent = 0; toca(e, s); troca(e); limite(c); })); c.on('error', meu(() => falhou(e))); c.on('close', meu(() => falhou(e)));
    c.on('iceStateChanged', meu(s => { if (s === 'failed' || s === 'closed') falhou(e); else if (s === 'disconnected') e.ruim = agora(); else e.ruim = 0; }));
  };
  const falhou = e => { corta(e); e.prox = agora() + Math.min(15000, 1500 * 2 ** Math.min(4, e.tent++)); };
  const limite = c => { try { const s = c.peerConnection.getSenders()[0], p = s.getParameters(); if (!p.encodings || !p.encodings.length) p.encodings = [{}]; p.encodings[0].maxBitrate = 40000; const r = s.setParameters(p); if (r && r.catch) r.catch(() => { }); } catch (e) { } };
  const liga = () => {
    const eu = SALA.z, t = agora(), V = eu ? conhecidos() : [], ids = new Set();
    for (const { id, z } of V) {
      ids.add(id); let e = C.get(id); if (e && e.z !== z) { corta(e); e = null; } if (!e) C.set(id, e = { id, z, c: null, ok: false, tent: 0, prox: 0, ruim: 0, sumiu: 0, fala: 0 }); e.sumiu = 0;
      const p = PEND.get(z); if (p) { PEND.delete(z); const f = trilha(); if (f) { cuida(e, p.c); p.c.answer(new MediaStream([f])); continue; } }
      if (e.c && !e.ok && t - e.t0 > 15000) falhou(e); if (e.c && e.ruim && t - e.ruim > 6000) falhou(e);
      if (!e.c && eu < z && t > e.prox) { const f = trilha(), c = f && SALA.chama(z, new MediaStream([f])); if (c) cuida(e, c); else e.prox = t + 2000; } // dos dois, liga quem vem antes no alfabeto
    }
    for (const [id, e] of C) if (!ids.has(id)) { if (!e.sumiu) e.sumiu = t; else if (t - e.sumiu > 9000) { corta(e); C.delete(id); } }
    for (const [z, p] of PEND) if (t - p.t > 20000) { PEND.delete(z); try { p.c.close(); } catch (e) { } }
  };
  SALA.onVoz(seguro(c => { const a = PEND.get(c.peer); if (a) try { a.c.close(); } catch (e) { } if (PEND.size > 8 || c.type !== 'media') return c.close(); PEND.set(c.peer, { c, t: agora() }); tl = 9; })); // só é atendida quando a sala confirma quem é

  // ---------- o som de cada amigo ----------
  const saida = c => { if (bus && bus.context === c) return bus; bus = c.createGain(); bus.gain.value = op.vol * 1.35; const k = c.createDynamicsCompressor(); bus.connect(k); k.connect(c.destination); return bus; };
  const suave = (p, v) => { const c = SND.ctx; if (p.setTargetAtTime) p.setTargetAtTime(v, c.currentTime, .06); else p.value = v; };
  const toca = (e, s) => {
    const a = e.el = new Audio(); a.srcObject = s; const c = ctx(); if (!c || !c.createMediaStreamSource) { a.volume = clamp(op.vol); const p = a.play(); if (p && p.catch) p.catch(() => { }); return; }
    a.muted = true; { const p = a.play(); if (p && p.catch) p.catch(() => { }); } // o Chrome só entrega a voz ao jogo se ela também estiver num tocador, que fica mudo
    const f = c.createMediaStreamSource(s), an = c.createAnalyser(), lp = c.createBiquadFilter(), g = c.createGain(), N = [f, an, lp, g]; an.fftSize = 512; lp.type = 'lowpass'; lp.frequency.value = 16000; lp.Q.value = .4; g.gain.value = 0; f.connect(an); f.connect(lp); lp.connect(g); let u = g; if (c.createStereoPanner) { const p = e.pan = c.createStereoPanner(); g.connect(p); u = p; N.push(p); } else e.pan = null; u.connect(saida(c));
    Object.assign(e, { f, an, lp, g, sai: u, gx: null, nos: N, bf: new Uint8Array(an.fftSize) });
  };
  // voz do além: mais grossa (duas linhas de atraso que esticam o som, uma cobrindo a emenda da outra), tremida e com eco
  let bufs = null; const alem = e => {
    const c = SND.ctx, T = .1, F = .05, K = .26; if (!bufs || bufs.c !== c) { const sr = c.sampleRate, n1 = Math.round(T * sr), n2 = Math.round((T - 2 * F) * sr), nf = Math.round(F * sr), n = n1 + Math.max(n2, 0), A = c.createBuffer(1, n, sr), B = c.createBuffer(1, n, sr), a = A.getChannelData(0), b = B.getChannelData(0); for (let i = 0; i < n1; i++) { a[i] = i / n1; b[i] = i < nf ? Math.sqrt(i / nf) : i >= n1 - nf ? Math.sqrt(Math.max(0, 1 - (i - (n1 - nf)) / nf)) : 1; } bufs = { c, A, B }; }
    const gx = c.createGain(), N = e.nos, t = c.currentTime + .03, novo = n => (N.push(n), n); gx.gain.value = 0; novo(gx); const mix = novo(c.createGain()); mix.gain.value = 1.5;
    for (const k of [0, 1]) { const d = novo(c.createDelay(1)), m = novo(c.createBufferSource()), mg = novo(c.createGain()), v = novo(c.createBufferSource()), w = novo(c.createGain()), t0 = t + k * (T - F); d.delayTime.value = 0; m.buffer = bufs.A; m.loop = true; mg.gain.value = K * T; m.connect(mg); mg.connect(d.delayTime); w.gain.value = 0; v.buffer = bufs.B; v.loop = true; v.connect(w.gain); e.f.connect(d); d.connect(w); w.connect(mix); m.start(t0); v.start(t0); }
    const lp = novo(c.createBiquadFilter()); lp.type = 'lowpass'; lp.frequency.value = 2600; mix.connect(lp); lp.connect(gx); const tr = novo(c.createOscillator()), tg = novo(c.createGain()); tr.frequency.value = 5.5; tg.gain.value = .35; tr.connect(tg); tg.connect(mix.gain); tr.start();
    gx.connect(e.pan || bus); if (SND.rev) { const r = novo(c.createGain()); r.gain.value = .9; gx.connect(r); r.connect(SND.rev); } e.gx = gx;
  };
  // de onde vem e como chega: devolve volume, lado (-1 a 1), abafado e se é voz do além
  const escuta = id => {
    const a = NET.A.get(id); if (!NET.on || !a || !G.L || !(G.state === 'noite' || G.state === 'mini') || document.body.classList.contains('demonio')) return { v: 1, l: 0, ab: 0, al: 0 };
    let p = a.pos, al = 0, alcance = LONGE; if (a.morto && !G.port) { const o = typeof ALMA === 'object' && ALMA.onde ? ALMA.onde(a) : null; if (G.dead) return { v: .85, l: 0, ab: 0, al: 0 }; if (!o || !o.poss) return { v: 0, l: 0, ab: 0, al: 0 }; p = o; al = 1; alcance = 20; }
    p = PORTAL.ouve(p, alcance); const E = SND.ear, dx = p.x - E.x, dz = p.z - E.z, d = Math.hypot(dx, dz); let v = clamp(1 - (d - PERTO) / (alcance - PERTO)) ** 2, ab = 0; if (v > 0 && !(p.pt ? p.livre : G.L.los(E.x, E.z, p.x, p.z))) { ab = 1; v *= .6; } if (G.port) { v = Math.max(.6, v); ab = 0; }
    return { v, l: clamp(Math.sin(Math.atan2(dx, -dz) + E.yaw) * Math.min(1, d / 2.5), -1, 1) * .8, ab, al };
  };
  const forca = (an, b) => { an.getByteTimeDomainData(b); let s = 0; for (let i = 0; i < b.length; i++) { const v = (b[i] - 128) / 128; s += v * v; } return Math.sqrt(s / b.length); };
  const mistura = () => {
    const t = agora(); for (const e of C.values()) { if (!e.g) continue; const o = e.o = escuta(e.id); if (o.al && e.gx === null) try { alem(e); } catch (x) { e.gx = false; console.warn('voz:', x && x.message); } suave(e.g.gain, o.al && e.gx ? 0 : o.v); if (e.gx) suave(e.gx.gain, o.al ? o.v * 1.25 : 0); suave(e.lp.frequency, o.ab ? 750 : 16000); if (e.pan) suave(e.pan.pan, o.l); const q = forca(e.an, e.bf); e.niv = q; if (q > .018) e.fala = t + 350; }
    if (anEu) { nivel = forca(anEu, bfEu); if (nivel > .018 && passa()) falando = t + 350; } else nivel = 0;
  };
  const bfEu = new Uint8Array(512);

  // ---------- tela ----------
  const pillo = document.createElement('li'); pillo.className = 'eu-voz'; pillo.innerHTML = '<i class="mic"></i><small></small><kbd>N</kbd>'; let P = [];
  const texto = () => op.modo === 'off' ? 'Só ouvindo' : pedindo ? 'Permita o microfone' : !viva() ? 'Sem microfone' : op.modo === 'segura' ? (seg ? 'Falando' : 'Segure para falar') : mudo ? 'Microfone desligado' : 'Microfone ligado';
  const tela = () => { const T = $('#turma'); if (!T || !NET.on) return; const t = agora(), A = [...NET.A.values()], est = (li, m, f) => { if (!li || li === pillo) return; li.classList.toggle('v-fala', f); li.classList.toggle('v-mudo', m === 2); li.classList.toggle('v-sem', m === 0); };
    est(T.children[0], estado(), falando > t); A.forEach((a, i) => { const e = C.get(a.id), f = !!(e && e.fala > t && e.o && e.o.v > .02); est(T.children[i + 1], a.vz | 0, f); if (a.tag) a.tag.classList.toggle('v-fala', f); });
    if (T.lastChild !== pillo) T.append(pillo); const s = texto(); if (pillo.children[1].textContent !== s) pillo.children[1].textContent = s; pillo.classList.toggle('sem', !passa()); };
  // o mesmo quadro de opções na tela do grupo e na pausa
  const painel = (onde, cheio) => {
    const d = document.createElement('div'); d.className = 'voz'; d.innerHTML = `<label>Conversa por voz</label><select class="vModo" aria-label="Conversa por voz"><option value="aberto">Microfone sempre ligado</option><option value="segura">Só enquanto eu segurar N</option><option value="off">Só ouvir, sem microfone</option></select><select class="vMic" aria-label="Qual microfone" hidden></select><div class="vTeste"><button type="button" class="vLiga">Testar microfone</button><div class="barra"><i></i></div></div>${cheio ? '<label>Volume das vozes</label><input class="vVol" type="range" min="0" max="1.5" step=".05" aria-label="Volume das vozes">' : ''}<small role="status"></small>`;
    const q = s => d.querySelector(s); q('.vModo').onchange = e => { op.modo = e.target.value; seg = false; grava(); if (op.modo === 'off') solta(); else if (quer || onde === '#pausa') { quer = true; pede(); } aplica(); pinta(); }; q('.vMic').onchange = e => { op.mic = e.target.value; grava(); limpaMic(); for (const x of C.values()) seguro(troca)(x); quer = true; pede(); };
    q('.vLiga').onclick = () => { SND.ui(); quer = true; if (op.modo === 'off') { op.modo = 'aberto'; grava(); } mudo = false; pede(); aplica(); pinta(); }; if (cheio) { q('.vVol').value = op.vol; q('.vVol').oninput = e => { op.vol = +e.target.value; grava(); if (bus) suave(bus.gain, op.vol * 1.35); }; } P.push({ d, q }); return d;
  };
  let pt = ''; const pinta = seguro(forca => { for (const { q } of P) { const s = q('.vModo'); if (s.value !== op.modo) s.value = op.modo; q('.vTeste').hidden = op.modo === 'off'; q('.vLiga').hidden = !!viva(); q('.vLiga').disabled = pedindo; q('.vLiga').textContent = falta ? 'Tentar de novo' : 'Testar microfone'; q('.vTeste .barra').hidden = !viva(); const m = q('.vMic'); m.hidden = op.modo === 'off' || !viva() || aparelhos.length < 2; const k = aparelhos.map(a => a.deviceId).join(); if (forca || m.dataset.k !== k) { m.dataset.k = k; m.textContent = ''; for (const a of aparelhos) { const o = document.createElement('option'); o.value = a.deviceId; o.textContent = a.label || 'Microfone'; m.append(o); } const at = viva() && faixa.getSettings ? faixa.getSettings().deviceId : op.mic; if (at) m.value = at; }
      const t = op.modo === 'off' ? 'Você ouve o grupo, mas ninguém te ouve.' : pedindo ? 'O navegador está perguntando se o jogo pode usar o microfone. Clique em Permitir.' : falta ? FALTA[falta] : viva() ? 'Fale: a barra tem que mexer. No jogo, N desliga e liga o microfone.' : 'O navegador vai pedir o microfone. Clique em Permitir.', e = q('small'); if (e.textContent !== t) e.textContent = t; } });
  const barra = () => { if (!anEu) return; const w = Math.round(clamp(nivel * 6) * 50) * 2 + '%'; if (w === pt) return; pt = w; for (const { q } of P) q('.barra i').style.width = w; };

  // ---------- tecla N ----------
  const emCampo = e => e.target && e.target.closest && e.target.closest('input,textarea,select');
  addEventListener('keydown', seguro(e => { if (e.code !== 'KeyN' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || emCampo(e) || !(NET.on || NET.est === 'pedindo')) return; if (!viva()) { SND.no(); return UI.toast(falta ? FALTA[falta] : pedindo ? 'O navegador está perguntando se o jogo pode usar o microfone. Clique em Permitir.' : 'Seu microfone está desligado. Aperte P e escolha em “Conversa por voz”.'); } if (op.modo === 'segura') seg = true; else { mudo = !mudo; SND.click(mudo ? 0 : 3); } aplica(); tela(); }));
  addEventListener('keyup', seguro(e => { if (e.code === 'KeyN' && seg) { seg = false; aplica(); tela(); } })); addEventListener('blur', seguro(() => { if (seg) { seg = false; aplica(); } }));

  return {
    C, op, get mudo() { return mudo; }, get falando() { return falando > agora() && passa(); }, get estado() { return estado(); }, get falta() { return falta; }, escuta, painel, pinta,
    entra() { quer = true; mudo = false; ctx(); pede(); }, // criou ou entrou numa sala
    para() { quer = false; for (const e of C.values()) corta(e); C.clear(); for (const p of PEND.values()) try { p.c.close(); } catch (e) { } PEND.clear(); seg = false; solta(); },
    nivel: id => { const e = C.get(id); return e && e.fala > agora() ? e.niv || 0 : 0; }, // de 0 a mais ou menos .3: mexe a boca do boneco
    fala: id => { const e = C.get(id); return !!(e && e.fala > agora()); },
    passo: seguro(dt => { if ((tl += dt) > .4) { tl = 0; if (NET.est !== 'fora' || NET.faz || C.size) liga(); } if ((tm += dt) > .07) { tm = 0; mistura(); barra(); tela(); } })
  };
})();

/* ----- ligações com o resto do jogo ----- */
{ const a0 = NET.abreSala; NET.abreSala = function (r) { if (this.room && !this.faz) VOZ.entra(); return a0.call(this, r); }; const e0 = NET.entraSala; NET.entraSala = function (c) { if (this.room && !this.faz && SALA.codigoDe(c)) VOZ.entra(); return e0.call(this, c); }; }
{ const s0 = NET.sair; NET.sair = function () { const r = s0.call(this); VOZ.para(); return r; }; const t0 = NET.tick; NET.tick = function (dt) { t0.call(this, dt); VOZ.passo(dt); }; }
{ const p0 = NET.pres; NET.pres = function (o) { if (o && 'q' in o && o.q) o.vz = VOZ.estado; return p0.call(this, o); }; const r0 = Amigo.prototype.recebe; Amigo.prototype.recebe = function (d) { r0.call(this, d); this.vz = d.vz === 1 || d.vz === 2 ? d.vz : 0; }; }
{ const sh = UI.show; UI.show = function (n) { if (n === 'titulo' && NET.est === 'fora' && !NET.faz) VOZ.para(); return sh.call(this, n); }; const pa = UI.pause; UI.pause = function (on, q) { const v = $('#pausa .voz'); if (v && on) { v.hidden = !NET.on; VOZ.pinta(); } return pa.call(this, on, q); }; }
{ const n = $('#gS'); if (n) n.before(VOZ.painel('#grupo', false)); const s = $('#pSala'); if (s) s.before(VOZ.painel('#pausa', true)); VOZ.pinta(); }
// "estou falando agora": só este sim ou não viaja junto com a posição, para o Lobisomem saber quem ele ouviu (monsters.js)
{ const e0 = NET.eu; NET.eu = function () { const p = e0.call(this); if (p && !G.dead && VOZ.falando) p[5] |= 8192; return p; }; }
Object.defineProperty(Amigo.prototype, 'falando', { get() { return !!(this.f & 8192) && !this.morto; } }); Object.defineProperty(EU, 'falando', { configurable: true, get() { return NET.on && VOZ.falando; } });
