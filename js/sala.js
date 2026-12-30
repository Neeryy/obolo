'use strict';
/* ===== Sala por código: liga os navegadores uns nos outros =====
   Quem cria a sala fica no centro. Cada amigo abre uma conexão direta com ele (WebRTC, pela biblioteca PeerJS),
   e ele repassa a posição de um para os outros. O servidor público do PeerJS só apresenta os dois lados no começo.
   Para o rede.js isto tem três coisas: peers() (quem está na sala e o estado de cada um), presence() (o meu estado)
   e onPeers() (avisa quando muda). Tudo que chega é tratado como texto de um desconhecido: tamanho, ritmo e
   formato são conferidos antes de usar, e quem dá o nome interno de cada amigo é o capitão, nunca o próprio amigo. */
const SALA = (() => {
  const LETRAS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', TAM = 8, PRE = 'obolo-barca-'; // sem 0, O, 1, I e L, que se confundem
  const MAX_AMIGO = 16384, MAX_CAP = 131072, MAX_LIG = 8, RITMO = 45, FOLGA = 160, VOLTA = 8000; // bytes por aviso, ligações, avisos por segundo, rajada, ms para voltar com o mesmo lugar
  const agora = () => performance.now(), avisa = [];
  let vez = 0, papel = null, peer = null, codigo = '', nome = '', publica = false, eu = null, cap = null, mim = {}, arr = [], seq = 0, atende = null;
  let L = new Set(), casa = new Map(), n = 0;      // capitão: ligações abertas e quem é quem
  let g = null, chave = '', outros = [], volta = 0; // amigo: a ligação com o capitão

  const sorteia = (q = TAM) => { let s = ''; const b = new Uint8Array(1); while (s.length < q) { crypto.getRandomValues(b); if (b[0] < 248) s += LETRAS[b[0] % 31]; } return s; };
  const erro = t => Object.assign(new Error(t), { motivo: t });
  const monta = () => {
    const e = (id, p) => ({ peer: id, sameTab: false, kind: 'viewer', presence: p }); arr = papel ? [{ peer: eu, sameTab: true, kind: 'viewer', presence: mim }] : [];
    if (papel === 'capitao') { for (const q of L) if (q.id && q.vivo && q.pres) arr.push(e(q.id, q.pres)); } else if (papel === 'amigo' && g && g.vivo) for (const [id, p] of outros) if (id !== eu) arr.push(e(id, p));
    for (const f of avisa) try { f(); } catch (x) { console.error('sala', x); }
  };

  // ---------- nada do que chega é de confiança ----------
  const FORA = new Set(['__proto__', 'constructor', 'prototype']);
  const limpo = (v, k = 0) => {
    if (typeof v === 'number') return isFinite(v) ? v : 0; if (typeof v === 'string') return v.slice(0, 300).replace(/</g, '‹'); if (v === null || typeof v === 'boolean') return v; if (typeof v !== 'object' || k > 7) return null;
    if (Array.isArray(v)) return v.slice(0, 600).map(x => limpo(x, k + 1)); const o = {}; let c = 0; for (const x of Object.keys(v)) { if (FORA.has(x) || x.length > 40) continue; if (++c > 120) break; o[x] = limpo(v[x], k + 1); } return o;
  };
  const le = (q, d) => {
    const t = agora(); q.bal = Math.min(FOLGA, q.bal + (t - q.tb) / 1000 * RITMO); q.tb = t; if (q.bal < 1) return null; q.bal--;
    let m = null; if (typeof d === 'string' && d.length <= (papel === 'capitao' ? MAX_AMIGO : MAX_CAP)) try { m = JSON.parse(d); } catch (e) { } if (m && typeof m === 'object' && !Array.isArray(m)) return m; if (++q.ruim > 8) fechaLig(q); return null;
  };
  const obj = v => v && typeof v === 'object' && !Array.isArray(v);
  const morre = q => { if (q.vivo) { q.vivo = false; q.caiu = agora(); } };
  const fechaLig = q => { morre(q); try { q.c.close(); } catch (e) { } };
  const manda = (q, s) => { const c = q.c; if (!c.open) return; const d = c.dataChannel; if (d && d.bufferedAmount > 262144) return; try { c.send(s); } catch (e) { } };
  const estado = (q, s) => { const era = q.vivo; if (s === 'disconnected' || s === 'failed' || s === 'closed') morre(q); else if (s === 'connected' || s === 'completed') q.vivo = true; if (era !== q.vivo) monta(); };
  const nova = c => ({ c, id: null, vivo: true, caiu: 0, pres: null, ult: 0, bal: FOLGA, tb: agora(), ruim: 0 });

  // ---------- por onde a ligação passa ----------
  // o navegador tenta primeiro direto; se não der, usa o caminho reserva do reserva.js, quando ele estiver preenchido
  const caminhos = () => {
    const s = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }], R = typeof RESERVA === 'object' && RESERVA || {}, t = v => typeof v === 'string' ? v.trim() : '', u = [];
    for (const x of t(R.servidor).split(/[\s,;]+/)) { const m = /^(?:(turns?):)?([a-z0-9][a-z0-9.-]*)(?::(\d{1,5}))?(?:\?transport=(udp|tcp))?$/i.exec(x); if (!m || +m[3] > 65535) continue; const seg = /^turns$/i.test(m[1] || ''), b = `${seg ? 'turns' : 'turn'}:${m[2]}:${m[3] || (seg ? 443 : 3478)}?transport=`; for (const k of seg ? ['tcp'] : m[4] ? [m[4].toLowerCase()] : ['udp', 'tcp']) if (!u.includes(b + k)) u.push(b + k); }
    if (u.length && t(R.usuario) && t(R.senha)) s.push({ urls: u.slice(0, 4), username: t(R.usuario), credential: t(R.senha) }); return s;
  };

  // ---------- falar com o servidor que apresenta os dois lados ----------
  const liga = (id, v, espera = 20000) => new Promise((ok, nao) => {
    const p = new Peer(id, { debug: 0, config: { iceServers: caminhos(), sdpSemantics: 'unified-plan' } }); let fim = false; const t = setTimeout(() => sai('semservidor'), espera);
    const sai = m => { if (fim) return; fim = true; clearTimeout(t); try { p.destroy(); } catch (e) { } nao(erro(m)); };
    p.on('open', () => { if (fim) return; fim = true; clearTimeout(t); ok(p); }); p.on('error', e => sai(e && e.type === 'unavailable-id' ? 'ocupado' : e && e.type === 'browser-incompatible' ? 'navegador' : 'semservidor'));
    p.on('call', c => { if (atende && v === vez) return atende(c); try { c.close(); } catch (e) { } }); // chamada de voz: quem decide é o voz.js
    // caiu a conversa com o servidor: quem já está jogando continua, mas é preciso voltar para outros poderem entrar
    p.on('disconnected', () => { const de = () => { if (v !== vez || p.destroyed) return; if (p.disconnected) try { p.reconnect(); } catch (e) { } }; if (fim) setTimeout(de, 2000 + Math.random() * 1500); });
  });

  // ---------- capitão ----------
  const resumo = p => ({ v: VER, n: limpa(p.n, 14), sala: limpa(p.sala, 24), p: nums(p.p) ? p.p.slice(0, 16) : null, r: ROUPA.de(p.r), c: nums(p.c) ? p.c.slice(0, 3) : null, vz: p.vz | 0, al: nums(p.al) ? p.al.slice(0, 8) : null, ar: nums(p.ar) ? p.ar.slice(0, 2) : null, lv: nums(p.lv) ? p.lv.slice(0, 4) : null, la: typeof p.la === 'string' ? limpa(p.la, 24) : null }); // lv/la: o que a varinha dessa pessoa está levantando (js/varinha.js) // o que um amigo sabe do outro: posição, roupa, carrinho, microfone, alma e armário
  const pacote = () => JSON.stringify({ e: ++seq, g: [[eu, mim], ...[...L].filter(q => q.id && q.vivo && q.pres).map(q => [q.id, { ...resumo(q.pres), z: q.c.peer }])] }); // z: por onde chamar aquele amigo para conversar
  const solta = q => { if (!L.delete(q)) return; const h = q.k && casa.get(q.k); if (h && h.q === q) { h.q = null; h.t = q.caiu || agora(); } monta(); };
  const recebe = (c, v) => {
    if (v !== vez || L.size >= MAX_LIG) { try { c.close(); } catch (e) { } if (v === vez) setTimeout(() => { try { c.close(); } catch (e) { } }, 3000); return; } const q = nova(c); L.add(q);
    setTimeout(() => { if (!q.id && L.has(q)) { fechaLig(q); solta(q); } }, 25000); c.on('error', () => { }); c.on('close', () => { morre(q); solta(q); });
    c.on('iceStateChanged', s => { if (!L.has(q)) return; estado(q, s); });
    c.on('data', d => {
      if (v !== vez || !L.has(q)) return; const m = le(q, d); if (!m) return;
      if (!q.id) { if (m.oi !== 1 || typeof m.k !== 'string' || !/^[2-9A-Z]{20}$/.test(m.k)) return fechaLig(q); if (m.v !== VER) { manda(q, '{"nao":"versao"}'); return setTimeout(() => fechaLig(q), 1500); }
        const h = casa.get(m.k); q.k = m.k; if (h && (h.q ? h.q.vivo || agora() - h.q.caiu < VOLTA : agora() - h.t < VOLTA)) { const a = h.q; q.id = h.id; h.q = q; if (a && a !== q) { L.delete(a); q.pres = a.pres; fechaLig(a); } } else { q.id = 'j' + ++n + sorteia(5).toLowerCase(); casa.set(m.k, { id: q.id, q, t: 0 }); if (casa.size > 400) casa.delete(casa.keys().next().value); }
        manda(q, JSON.stringify({ ei: q.id, cap: eu })); manda(q, pacote()); return; }
      if (typeof m.e !== 'number' || !(m.e > q.ult) || !obj(m.d)) return; q.ult = m.e; q.pres = limpo(m.d); monta();
    });
  };
  const tira = id => { for (const q of [...L]) if (q.id === id) { casa.delete(q.k); fechaLig(q); solta(q); } }; // parou de responder: solta para não segurar o grupo
  // sala com nome: o endereço da sala sai do próprio nome, então quem escreve o mesmo nome chega nela (js/lista.js mostra as abertas)
  const abre = async (txt, lista = true) => {
    const s = txt && String(txt).trim() ? nomeDe(txt) : null; if (s === '') throw erro('nome');
    fecha(); const v = ++vez; for (let i = 0; ; i++) { const c = s ? 'n-' + s : sorteia(); let p; try { p = await liga(PRE + c, v); } catch (e) { if (e.motivo === 'ocupado' && s) throw erro('nomeusado'); if (e.motivo === 'ocupado' && i < 4 && v === vez) continue; throw e; }
      if (v !== vez) { p.destroy(); throw erro('desistiu'); } peer = p; papel = 'capitao'; codigo = c; nome = s ? limpaNome(txt) : ''; publica = !!(s && lista); eu = 'cap' + sorteia(5).toLowerCase(); cap = eu; p.on('connection', c => recebe(c, v)); monta(); return s ? nome : bonito(c); }
  };

  // o capitão caiu: um dos amigos pega o mesmo endereço da sala e vira o capitão (js/heranca.js). O endereço do antigo
  // pode demorar um pouco para ser solto pelo servidor, então tenta de novo por até "ate" ms enquanto vier "ocupado"
  const assume = async (c, nm, pub, ate = 45000) => {
    if (typeof c !== 'string' || !/^(n-[a-z0-9-]{1,24}|[2-9A-Z]{8})$/.test(c)) throw erro('codigo'); fecha(); const v = ++vez, fim = agora() + ate;
    for (;;) { let p; try { p = await liga(PRE + c, v, 9000); } catch (e) { if (v !== vez) throw erro('desistiu'); if (e.motivo === 'ocupado' && agora() < fim) { await new Promise(r => setTimeout(r, 2500)); if (v !== vez) throw erro('desistiu'); continue; } throw e; }
      if (v !== vez) { p.destroy(); throw erro('desistiu'); } peer = p; papel = 'capitao'; codigo = c; nome = c.startsWith('n-') ? limpaNome(nm || c.slice(2)) : ''; publica = !!(c.startsWith('n-') && pub); eu = 'cap' + sorteia(5).toLowerCase(); cap = eu; p.on('connection', q => recebe(q, v)); monta(); return c; }
  };

  // ---------- amigo ----------
  const conecta = (v, p, espera = 22000) => new Promise((ok, nao) => {
    let fim = false; const c = p.connect(PRE + codigo, { reliable: false, serialization: 'raw' }), q = nova(c); q.bal = 1e4;
    const sai = m => { if (fim) return; fim = true; clearTimeout(t); p.off('error', er); fechaLig(q); nao(erro(m)); }, er = e => { if (e && e.type === 'peer-unavailable') sai('semsala'); }, t = setTimeout(() => sai('naoabriu'), espera);
    p.on('error', er); c.on('error', () => sai('naoabriu')); c.on('open', () => manda(q, JSON.stringify({ oi: 1, v: VER, k: chave }))); c.on('close', () => { sai('naoabriu'); perdeu(q, v); });
    c.on('iceStateChanged', s => { if (g !== q) return; const era = q.vivo; estado(q, s); if (era && !q.vivo) setTimeout(() => { if (g === q && !q.vivo) perdeu(q, v); }, 3000); });
    c.on('data', d => {
      if (v !== vez) return; q.bal = 1e4; const m = le(q, d); if (!m) return;
      if (!fim) { if (m.nao === 'versao') return sai('versao'); if (typeof m.ei !== 'string' || typeof m.cap !== 'string' || !/^\w{4,24}$/.test(m.ei) || !/^\w{4,24}$/.test(m.cap)) return; fim = true; clearTimeout(t); p.off('error', er); eu = m.ei; cap = m.cap; g = q; return ok(cap); }
      if (g !== q || typeof m.e !== 'number' || !(m.e > q.ult) || !Array.isArray(m.g)) return; q.ult = m.e; outros = m.g.slice(0, MAX_LIG + 1).filter(x => Array.isArray(x) && typeof x[0] === 'string' && /^\w{4,24}$/.test(x[0]) && obj(x[1])).map(x => [x[0], limpo(x[1])]); monta();
    });
  });
  // a conexão caiu no meio do jogo: tenta voltar sozinho para o mesmo lugar, até o rede.js desistir
  const perdeu = async (q, v) => {
    if (v !== vez || g !== q || papel !== 'amigo') return; q.vivo = false; fechaLig(q); monta(); const k = ++volta;
    while (v === vez && k === volta) { try { const p = await liga(PRE + 'g-' + sorteia(16), v, 5000); if (v !== vez || k !== volta) return p.destroy(); const a = peer; peer = p; if (a) a.destroy(); await conecta(v, p, 6000); if (v === vez) { monta(); presence({}); } return; } catch (e) { } await new Promise(r => setTimeout(r, 700)); }
  };
  const entra = async txt => {
    const k = codigoDe(txt), s = k ? '' : nomeDe(txt), c = k || (s && 'n-' + s); if (!c) throw erro('codigo'); fecha(); nome = s ? limpaNome(txt) : ''; const v = ++vez; const p = await liga(PRE + 'g-' + sorteia(16), v); if (v !== vez) { p.destroy(); throw erro('desistiu'); } peer = p; codigo = c; papel = 'amigo'; chave = sorteia(20);
    p.on('connection', c => { try { c.close(); } catch (e) { } }); try { const id = await conecta(v, p); if (v !== vez) throw erro('desistiu'); monta(); return id; } catch (e) { if (v === vez) fecha(); throw e; }
  };

  // ---------- conversa por voz (voz.js): cada um fala direto com cada um, pelos mesmos caminhos ----------
  const AMIGO = new RegExp('^' + PRE + 'g-[' + LETRAS + ']{16}$');
  const voz = () => {
    if (papel === 'capitao') return [...L].filter(q => q.id && q.vivo && q.pres).map(q => ({ id: q.id, z: q.c.peer }));
    if (papel !== 'amigo' || !g || !g.vivo) return []; const V = [{ id: cap, z: PRE + codigo }]; for (const [id, p] of outros) if (id !== eu && id !== cap && typeof p.z === 'string' && AMIGO.test(p.z)) V.push({ id, z: p.z }); return V;
  };
  const chama = (z, som) => peer && !peer.destroyed && !peer.disconnected ? peer.call(z, som) || null : null;

  // ---------- o que o rede.js usa ----------
  function presence(o) {
    mim = { ...mim, ...JSON.parse(JSON.stringify(o)) }; for (const k in mim) if (mim[k] === null) delete mim[k]; if (!papel) return;
    if (papel === 'capitao') { if (L.size) { const s = pacote(); for (const q of L) if (q.id) manda(q, s); } } else if (g && g.vivo) manda(g, JSON.stringify({ e: ++seq, d: mim })); monta();
  }
  function fecha() { vez++; volta++; const p = peer; peer = null; papel = null; codigo = nome = ''; publica = false; eu = cap = g = null; mim = {}; outros = []; L = new Set(); casa = new Map(); arr = []; seq = 0; if (p) setTimeout(() => { try { p.destroy(); } catch (e) { } }, 700); } // espera um instante para o "saí" chegar nos outros
  const codigoDe = t => { const s = String(t == null ? '' : t).toUpperCase().replace(/[^0-9A-Z]/g, ''); return s.length === TAM && [...s].every(x => LETRAS.includes(x)) ? s : ''; };
  const bonito = c => c.slice(0, 4) + '-' + c.slice(4);
  // nome da sala -> pedaço do endereço: sem acento, minúsculo, letras e números ligados por traço (o PeerJS só aceita isso)
  const nomeDe = t => { const s = limpaNome(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24).replace(/-+$/, ''); return s.replace(/-/g, '').length >= 3 ? s : ''; };
  const limpaNome = t => String(t == null ? '' : t).replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);
  addEventListener('pagehide', () => { if (peer) try { peer.destroy(); } catch (e) { } }); // fechou a página: solta a ligação na hora
  addEventListener('online', () => { if (papel === 'capitao' && peer && !peer.destroyed && !peer.disconnected) peer.disconnect(); }); // a internet voltou: refaz a conversa com o servidor
  return { assume, tira, pode: () => typeof Peer === 'function' && typeof RTCPeerConnection === 'function', abre, entra, fecha, presence, peers: () => arr, onPeers(f) { avisa.push(f); }, voz, chama, onVoz(f) { atende = f; }, codigoDe, nomeDe, limpaNome, caminhos, get codigo() { return codigo && (codigo.startsWith('n-') ? nome || codigo.slice(2) : bonito(codigo)); }, get eu() { return eu; },
    get nome() { return codigo.startsWith('n-') ? nome || codigo.slice(2) : ''; }, get z() { return peer && !peer.destroyed ? peer.id : ''; }, get sufixo() { return codigo; }, get papel() { return papel; }, get publica() { return publica && papel === 'capitao'; }, set publica(v) { publica = !!v && codigo.startsWith('n-'); },
    conecta(id) { return peer && !peer.destroyed && !peer.disconnected ? peer.connect(id, { serialization: 'raw', reliable: true }) : null; }, get peer() { return peer; } };
})();
