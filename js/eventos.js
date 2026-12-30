'use strict';
/* ===== Sem tempo de coleta: o relógio agora marca o próximo EVENTO =====
   De tempos em tempos acontece algo na fase. Pode ser ruim (a barca vai embora, apagão, fúria, neblina)
   ou bom (amigos voltam, imunidade, uma carta a mais para cada um). Caronte também revive quem caiu. */
const EVS = {
  barca: { n: 'A barca saiu', bom: 0, d: [80, 120], aviso: 12 },
  apagao: { n: 'Apagão', bom: 0, d: [40, 55] },
  furia: { n: 'Monstros furiosos', bom: 0, d: [45, 60] },
  neblina: { n: 'Neblina do Estige', bom: 0, d: [55, 75] },
  reviver: { n: 'Os mortos voltam', bom: 1, d: [4, 4] },
  imune: { n: 'Imunidade', bom: 1, d: [20, 20] },
  carta: { n: 'Carta extra', bom: 1, d: [20, 20] }
};
const EVK = Object.keys(EVS);
const FALAS = {
  barca: ['Vou ali buscar uma pizza no outro lado do rio. Desce todo mundo da barca!', 'Hora do meu intervalo. Sindicato dos barqueiros. Já volto.', 'Esqueci o gás ligado no submundo. Volto rapidinho.', 'Vou dar uma voltinha. Ninguém mexe na minha arca. Eu contei tudo.'],
  volta: ['Voltei! A pizza era de alma penada. Sem recheio.', 'Cheguei. Alguém morreu enquanto eu não estava? Ótimo, mais clientes.', 'De volta. Pode guardar as relíquias. Eu juro que não cobro taxa. Muito.'],
  apagao: ['Alguém esqueceu de pagar a conta de luz do além.', 'As velas fizeram greve. Lanterna na mão!'],
  furia: ['Os monstros comeram açúcar. Muito açúcar.', 'Alguém falou mal da mãe do lobisomem. Corre.'],
  neblina: ['O Estige subiu. Não dá para ver nem o próprio pé.', 'Neblina grátis! A única coisa grátis por aqui.'],
  reviver: ['Promoção relâmpago do submundo: quem morreu volta de graça!', 'Hades se distraiu. Os mortos fugiram de volta.'],
  imune: ['Hermes passou e deixou uma bênção. Ninguém machuca vocês por 20 segundos!', 'Escudo dourado ativado. Aproveita para fazer bobagem.'],
  carta: ['Os deuses estão generosos. Cada um escolhe mais uma carta!', 'Rodada bônus! Uma bênção nova para cada um.']
};
const CARONTE = ['Dívida não morre. Pergunte ao último devedor. Ele está ali, no rio.', 'Relíquia quebrada eu pago quebrado.', 'Eu era pirata. Aí o RH do submundo me contratou.', 'Aceito ouro, prata e boletos assombrados.', 'Se ouvir cascos, apague a lanterna. De nada.',
  'Não, eu não dou recibo. Recibo é coisa de vivo.', 'Já levei Aquiles. Reclamou do calcanhar a viagem inteira.', 'Meu remo tem mais idade que a sua árvore genealógica.', 'Sabe por que eu não tenho olhos? Para não ver o seu saldo.', 'Cobro um óbolo por alma. Por você, cobro dois. Cara de encrenca.',
  'Uma vez um cliente tentou pagar com Pix. Está no fundo do rio até hoje.', 'Se você morrer, eu revivo. Se tiver dinheiro. Ou cérebro. Ou sorte.', 'Atrás de quadro sempre tem alguma coisa. Nem que seja aranha.', 'Abre os armários. Os monstros também guardam coisa lá. Tipo outros monstros.', 'Baú fechado é baú com segredo. Baú aberto é baú com saudade.',
  'Já reparou que porta que range é porta que mente?', 'Quer um conselho? Não. Quer uma dica? Também não. Tchau.', 'Meu sonho era ser gondoleiro em Veneza. Olha onde eu vim parar.', 'Essa barca tem seguro. O seguro não tem você.', 'Leva o estilingue. De longe todo monstro é valente. De perto, você é que não.',
  'Cérbero mandou um abraço. Três abraços, na verdade.', 'Eu fico aqui. Você corre. Divisão justa de tarefas.', 'Cada andar desse lugar tem um cheiro. O de cima cheira a medo.', 'Quebrou um vaso? Ótimo. Vaso bom é vaso que tinha relíquia dentro.', 'Já perdi as contas de quantos devedores eu levei. Mentira. Foram 4.087.392.'];
QUIPS.quebra.push('Quebrou! O lobisomem mandou dizer que ouviu.', 'Isso foi caro. Pena que não era seu.', 'Destruição artística!');
QUIPS.inicio.push('Hoje as relíquias estão escondidas. Abram tudo, até o que não deve.', 'Dica do patrocinador: atrás do quadro pode ter coisa. Ou alguém.');
QUIPS.zoeira.push('Tinha um susto morando no armário!', 'A porta era falsa. O grito foi verdadeiro.', 'Era uma pegadinha! Acena para a câmera!');

const EVT = {
  next: 150, ativo: null, fora: 0, off: 0, alvo: 0,
  reset() { const u = G.run.up; this.next = 150 + (G.velaN || 0) * 60 + (G.has('nix') ? 75 : 0); this.ativo = null; this.aviso = null; this.fora = 0; this.off = 0; this.alvo = 0; this.ult = null; this.fogK = 1; },
  nome() { return this.ativo ? EVS[this.ativo.k].n : this.aviso ? 'A barca vai sair' : 'Próximo evento'; },
  // o capitão (ou quem joga sozinho) sorteia; os outros só recebem
  step(dt) {
    if (G.port || !G.L || G.state === 'menu') return; const dono = !NET.cli; this.barco(dt); if (GFX.scene.fog) GFX.scene.fog.density = damp(GFX.scene.fog.density, G.L.B.dens * 1.22 * this.fogK, 1.2, dt);
    if (this.ativo) { this.ativo.t -= dt; if (this.ativo.t <= 0 && dono) this.acaba(); return; }
    if (this.aviso) { this.aviso.t -= dt; if (this.aviso.t <= 0 && dono) { const a = this.aviso; this.aviso = null; this.comeca(a.k, a.d); } return; }
    if (!dono) { this.next = G.time; return; } this.next -= dt; G.time = this.next; if (this.next > 0) return;
    const mortos = NET.on && Object.keys(G.run.mortos || {}).length, cartas = Object.keys(BLESS).some(k => !G.run.bless[k]), P = [['barca', this.ult === 'barca' ? 0 : 3], ['apagao', 2], ['furia', 2], ['neblina', 2], ['imune', 2.2], ['carta', cartas ? 1.6 : 0], ['reviver', mortos ? 3 : 0]].filter(e => e[1] > 0 && e[0] !== this.ult), S = P.reduce((a, e) => a + e[1], 0); let x = RND() * S, k = P[0][0]; for (const e of P) { x -= e[1]; if (x <= 0) { k = e[0]; break; } }
    const E = EVS[k], d = Math.round(RND.range(...E.d) * (k === 'barca' && G.run.up.velame ? .6 : 1)); this.ult = k; this.next = RND.range(120, 175) + (G.has('nix') ? 30 : 0); G.time = this.next;
    if (E.aviso) { this.avisa(k, d); NET.tell('ea', k, d); } else { this.comeca(k, d); }
  },
  avisa(k, d) { this.aviso = { k, d, t: EVS[k].aviso }; SND.bell(); G.say(RND.pick(FALAS[k]) + ` Volto em ${Math.round(d / 10) * 10} segundos.`, 6, 'Caronte'); },
  comeca(k, d) { if (!NET.cli) NET.tell('ev', k, d); this.ativo = { k, t: d, d }; const E = EVS[k], p = G.p; SND[E.bom ? 'jackpot' : 'sting'](); GFX.fx.flash = E.bom ? .35 : .15; UI.card(E.n, E.bom ? 'Evento bom!' : 'Evento ruim!'); if (k !== 'barca') G.say(RND.pick(FALAS[k]), 5, 'Caronte');
    if (k === 'barca') { this.sai(); } else if (k === 'apagao') { GFX.blackout = d; G.flick = 1.2; } else if (k === 'furia') { G.rage = (G.rage0 || 1) * 1.38; for (const m of G.mons) { m.cd = Math.min(m.cd, 0); } SND.howl(null); } else if (k === 'neblina') { this.fogK = 2.4; } else if (k === 'imune') { if (!G.dead) { p.inv = Math.max(p.inv, d); G.puff(p.pos.x, p.Y + 1, p.pos.z, '#ffc23d', 30, 1); } } else if (k === 'reviver') { if (!NET.cli) for (const id of Object.keys(G.run.mortos || {})) REV.volta(id, 'evento'); } else if (k === 'carta') { CARTA.abre(); }
  },
  acaba() { const a = this.ativo; if (!a) return; this.ativo = null; if (!NET.cli) NET.tell('ef', a.k); const k = a.k; if (k === 'barca') this.volta(); else if (k === 'apagao') GFX.blackout = 0; else if (k === 'furia') G.rage = G.rage0 || 1; else if (k === 'neblina') this.fogK = 1; else if (k === 'carta') CARTA.fecha(); },
  // a barca sai de verdade: navega para longe e volta depois
  sai() { const L = G.L, p = G.p; this.fora = 1; this.alvo = 1; for (const it of G.items) if (it.st === 'barca' && it.mesh.parent !== L.boatG) L.boatG.attach(it.mesh); for (const o of G.inter) if (['arca', 'sino', 'caronte', 'canhao'].includes(o.type)) { o.on0 = o.on0 ?? o.on; o.on = false; } this.agua(true); if (!G.dead && G.aboard) { p.pos.set(L.boat.x + RND.range(-2, 2), 0, L.boat.z - 6.6); p.Y = L.floor(p.pos.x, p.pos.z); p.vel.set(0, 0, -3); G.pop('Caronte te expulsou da barca!', '#ff6a5a'); } SND.noise(2.5, 300, .6, .4, { to: 120 }); G.say(RND.pick(['Tchau! Não quebrem nada. Quebrem, sim.', 'Fui! Se alguém morrer, guarda o corpo para mim.']), 4, 'Caronte'); },
  volta() { this.alvo = 0; this.fora = 2; SND.bell(); G.say(RND.pick(FALAS.volta), 5, 'Caronte'); },
  agua(on) { const L = G.L; for (let i = 0; i < L.N; i++) if (on ? L.t[i] === BOAT : L.bt && L.bt[i]) { if (on) { (L.bt || (L.bt = new Uint8Array(L.N)))[i] = 1; L.t[i] = WATER; } else { L.t[i] = BOAT; L.bt[i] = 0; } } },
  barco(dt) { const L = G.L; if (!L.boatG || (!this.fora && !this.off)) return; this.off = this.alvo ? Math.min(1, this.off + dt / 7) : Math.max(0, this.off - dt / 7); const k = smooth(0, 1, this.off), z = k * 70, x = Math.sin(k * 2.4) * 6; L.boatG.position.set(x, -k * .3, z); L.boatG.rotation.set(Math.sin(TIME.value * .8) * .02 * k, Math.sin(k * 3) * .3, Math.sin(TIME.value * .6) * .03 * k); for (const l of L.lamps) if (l.barco) { l.x0 = l.x0 ?? l.x; l.x = l.x0 + x; l.z = l.z0 + z; l.on = k < .7; } if (!this.alvo && this.off <= 0) { this.fora = 0; L.boatG.position.set(0, 0, 0); L.boatG.rotation.set(0, 0, 0); for (const l of L.lamps) if (l.barco) { l.z = l.z0; if (l.x0 !== undefined) l.x = l.x0; l.on = true; } this.agua(false); for (const o of G.inter) if (o.on0 !== undefined) { o.on = o.on0; delete o.on0; } } }
};

/* ----- carta extra: cada um escolhe uma bênção nova ----- */
const CARTA = {
  abre() { if (G.dead || !G.run) return; const A = RND.shuffle(Object.keys(BLESS).filter(k => !G.run.bless[k])).slice(0, 3); if (!A.length) return; this.A = A; const e = $('#cartaEv'); e.innerHTML = `<h2>Escolha uma carta</h2><div>${A.map((k, i) => `<button data-k="${k}"><kbd>${i + 1}</kbd><svg viewBox="0 0 100 100" aria-hidden="true">${EMBLEM[k]}</svg><b>${BLESS[k][0]}</b><span>${BLESS[k][1]}</span></button>`).join('')}</div><p>Aperte 1, 2 ou 3. Se demorar, a primeira fica sua.</p>`; e.hidden = false; e.onclick = ev => { const b = ev.target.closest('button'); if (b) this.pega(b.dataset.k); }; this.on = 1; if (!NET.on) G.congela = 1; },
  tecla(c) { if (!this.on) return false; const i = { Digit1: 0, Digit2: 1, Digit3: 2 }[c]; if (i !== undefined && this.A[i]) this.pega(this.A[i]); return true; },
  pega(k) { if (!this.on) return; this.on = 0; G.congela = 0; $('#cartaEv').hidden = true; SND.jackpot(); G.pop(`${BLESS[k][0]}: ${BLESS[k][1]}`, '#ffc23d'); if (NET.cli) NET.ask('bn', k); else { G.run.bless[k] = 1; if (NET.host) NET.tell('rn', NET.conta()); HUB.save(); } G.aplica(k); },
  fecha() { if (this.on) this.pega(this.A[0]); }
};
// bênção pega no meio da noite já vale na hora
G.aplica = function (k) { const p = this.p, u = this.run.up; if (k === 'hecate') p.wand += 2; else if (k === 'hades') this.hades = true; else if (k === 'apolo') this.lum = 1.35; else if (k === 'atena') this.quiet = .6 * (u.botas ? .5 : 1); else if (k === 'perseu') this.petr = .5 * (u.oculos ? .45 : 1) * (this.run.tier ? 1 : .82); else if (k === 'nix') EVT.next += 75; UI.slots(); };

/* ----- Caronte revive quem caiu: o preço muda sempre ----- */
const QUIZ = [
  ['Quem leva as almas pelo rio Estige?', ['Caronte', 'Hermes', 'Poseidon']], ['Quantas cabeças tem Cérbero, o cão de Hades?', ['Três', 'Duas', 'Sete']], ['Quem olha nos olhos da Górgona vira o quê?', ['Pedra', 'Sapo', 'Fumaça']], ['Qual herói cortou a cabeça da Medusa?', ['Perseu', 'Hércules', 'Aquiles']],
  ['Qual deus grego tem sandálias com asas?', ['Hermes', 'Apolo', 'Ares']], ['Vampiro de lenda tem medo de quê?', ['Alho', 'Pipoca', 'Chuva']], ['Lobisomem vira bicho em noite de quê?', ['Lua cheia', 'Lua nova', 'Eclipse']], ['Na lenda de Sleepy Hollow, o cavaleiro não tem o quê?', ['Cabeça', 'Cavalo', 'Espada']],
  ['Quanto custa a passagem de Caronte?', ['Uma moeda', 'Um dente', 'Uma ovelha']], ['Quem roubou o fogo dos deuses para dar aos humanos?', ['Prometeu', 'Ícaro', 'Narciso']], ['Ícaro caiu porque voou perto demais do quê?', ['Do Sol', 'Do mar', 'Da Lua']], ['Qual rei transformava em ouro tudo o que tocava?', ['Midas', 'Minos', 'Leônidas']],
  ['O Minotauro tinha cabeça de quê?', ['Touro', 'Bode', 'Cavalo']], ['Bruxa de história voa em quê?', ['Vassoura', 'Tapete', 'Guarda-chuva']], ['Que ave fica no ombro de pirata?', ['Papagaio', 'Galinha', 'Pombo']], ['Qual monstro só anda quando ninguém está olhando?', ['Anjo de Pedra', 'Lobisomem', 'Bruxa']],
  ['Qual monstro não abre porta de ninguém?', ['Noiva Educada', 'Górgona', 'Conde']], ['O que desmonta o Pirata Mão-Leve?', ['Um grito', 'Uma música', 'Um espirro']], ['Quem usa um tridente?', ['Poseidon', 'Zeus', 'Atena']], ['Zeus joga o quê quando fica bravo?', ['Raios', 'Sapatos', 'Bolo']],
  ['Aquiles tinha um ponto fraco onde?', ['No calcanhar', 'Na orelha', 'No umbigo']], ['O Conde Purpurina tem horror a quê?', ['Luz na cara', 'Barulho', 'Gatos']], ['Pandora abriu o quê, segundo os gregos antigos?', ['Uma jarra', 'Um baú', 'Uma porta']], ['Quem é o deus do vinho e da festa?', ['Dioniso', 'Hefesto', 'Hades']]
];
const REV = {
  hash(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; },
  // o preço de cada morto: sorteado pelo nome, pela tela e por quantas telas ele já ficou caído
  preco(id) { const telas = (G.run.mortos || {})[id] | 0, h = this.hash(id + ':' + NET.fase + ':' + telas), noite = !G.port, K = noite ? ['quiz', 'vida', 'tesouro', 'moedas'] : ['quiz', 'moedas', 'tesouro'], tier = G.run.tier, cargo = G.cargo.reduce((a, i) => a + i.val, 0); let k = K[h % K.length]; if (k === 'tesouro' && noite && cargo < 20) k = 'moedas';
    if (k === 'quiz') { const q = QUIZ[(h >>> 4) % QUIZ.length], ord = RNG(h)['shuffle']([0, 1, 2]); return { k, telas, q: q[0], r: ord.map(i => q[1][i]), certa: ord.indexOf(0), errou: (this.erros || {})[id + ':' + NET.fase] }; }
    if (k === 'vida') return { k, telas, v: Math.ceil(G.p.hp / 2) };
    if (k === 'tesouro') { const base = noite ? Math.round(cargo * .35) : Math.round(G.run.wallet * .25); return { k, telas, v: Math.max(10, base - telas * 10), noite }; }
    return { k, telas, v: Math.max(10, 100 + tier * 20 - telas * 10) };
  },
  txt(o, a) { const t = o.telas ? ` (desconto de ${o.telas * 10} por ${o.telas} ${o.telas > 1 ? 'telas' : 'tela'})` : ''; return o.k === 'quiz' ? (o.errou ? 'Errou o quiz. Agora, só na volta ao porto' : 'Responder um quiz') : o.k === 'vida' ? `Metade da sua vida (${o.v})` : o.k === 'tesouro' ? (o.noite ? `${o.v} óbolos do tesouro da arca` : `${o.v} óbolos da carteira`) + t : `${o.v} óbolos da carteira${t}`; },
  mortos() { return Object.keys(G.run.mortos || {}).filter(id => id !== NET.me && NET.A.has(id)); },
  // menu do barqueiro (teclas 1 a 4, E ou Esc fecha)
  abre() { const M = this.mortos(); if (!NET.on || !M.length) return false; this.on = 1; this.quiz = null; this.draw(); SND.ui(); return true; },
  draw() { const M = this.mortos(), e = $('#barqueiro'); if (this.quiz) { const { id, o } = this.quiz; e.innerHTML = `<h2>Caronte pergunta</h2><p class="q">${esc(o.q)}</p><ol>${o.r.map((r, i) => `<li><kbd>${i + 1}</kbd> ${esc(r)}</li>`).join('')}</ol><p class="nota">Acertou, ${esc(NET.nome(id))} volta de graça. Errou, só na volta ao porto.</p>`; e.hidden = false; return; } this.ops = M.map(id => ({ id, o: this.preco(id) })); e.innerHTML = `<h2>Reviver com Caronte</h2><p>"Eu devolvo almas. Mas nada é de graça. Quase nada."</p><ol>${this.ops.map((x, i) => `<li><kbd>${i + 1}</kbd> <b>${esc(NET.nome(x.id))}</b> <span>${esc(this.txt(x.o))}</span></li>`).join('')}${G.port && NET.host ? `<li><kbd>${this.ops.length + 1}</kbd> <b>Escolher o destino</b></li>` : ''}</ol><p class="nota"><kbd>E</kbd> fechar</p>`; e.hidden = false; },
  fecha() { this.on = 0; this.quiz = null; $('#barqueiro').hidden = true; },
  tecla(c) { if (!this.on) return false; if (c === 'KeyE' || c === 'Escape' || c === 'KeyQ') { this.fecha(); return true; } const i = +(c.match(/^Digit([1-9])$/) || [])[1] - 1; if (!(i >= 0)) return true;
    if (this.quiz) { const { id, o } = this.quiz; this.quiz = null; if (i === o.certa) { SND.jackpot(); G.say(RND.pick(['Acertou! Que pena. Digo, parabéns.', 'Correto. Leve sua alma e não me encha.', 'Certo! Você estudou ou chutou? Tanto faz.']), 4, 'Caronte'); this.pede(id, 'quiz', i); this.fecha(); } else { SND.no(); (this.erros || (this.erros = {}))[id + ':' + NET.fase] = 1; G.say(RND.pick(['Errou! A resposta era ' + o.r[o.certa] + '. Agora, só na volta ao porto.', 'Erradíssimo. Era ' + o.r[o.certa] + '. Sua cultura também morreu.']), 5, 'Caronte'); this.draw(); } return true; }
    if (G.port && NET.host && i === this.ops.length) { this.fecha(); HUB.mapa(); return true; } const x = this.ops[i]; if (!x) return true; const o = x.o, r = G.run;
    if (o.k === 'quiz') { if (o.errou) { SND.no(); return true; } this.quiz = x; this.draw(); return true; }
    if (o.k === 'vida') { if (G.p.hp <= o.v + 1) { SND.no(); G.pop('Vida demais para gastar. Você morreria junto.', '#ff6a5a'); return true; } G.p.hp -= o.v; GFX.fx.hurt = .8; SND.hurt(); }
    else if (o.k === 'tesouro' && o.noite) { if (G.cargo.reduce((a, i) => a + i.val, 0) < o.v) { SND.no(); G.pop('Não tem tesouro suficiente na arca', '#ff6a5a'); return true; } }
    else if (r.wallet < o.v) { SND.no(); G.pop('Faltam óbolos', '#ff6a5a'); return true; }
    this.pede(x.id, o.k, o.v); this.fecha(); return true; },
  pede(id, k, v) { if (NET.cli) return NET.ask('rv', id, k, v); this.paga(id, k, v, null); },
  paga(id, k, v, a) { // só o capitão cobra e revive
    const r = G.run; if (!(id in (r.mortos || {}))) return; const o = this.preco(id);
    if (k !== o.k) return; if (k === 'quiz' && v !== o.certa) return; if (k === 'moedas' || (k === 'tesouro' && G.port)) { if (r.wallet < o.v) return; r.wallet -= o.v; }
    if (k === 'tesouro' && !G.port) { let f = o.v; const C = G.cargo.slice().sort((a, b) => a.val - b.val); for (const it of C) { if (f <= 0) break; if (it.val <= f) { f -= it.val; NET.tell('fm', it.id, 0); G.cargo.splice(G.cargo.indexOf(it), 1); G.puff(it.pos.x, it.pos.y + .3, it.pos.z, '#ffc23d', 8); it.mesh.parent && it.mesh.parent.remove(it.mesh); G.items.splice(G.items.indexOf(it), 1); } else { it.val -= f; it.max = Math.max(it.val, it.max - f); f = 0; } } UI._m = null; }
    this.volta(id, k, a);
  },
  volta(id, k, a) { const r = G.run; if (!(id in (r.mortos || {}))) return; delete r.mortos[id]; NET.tell('vv', id, k); NET.tell('rn', NET.conta()); HUB.save(); this.voltou(id, k); },
  voltou(id, k) { SND.bell(); GFX.fx.flash = .4; const n = NET.nome(id); if (id === NET.me) return this.eu(); const f = NET.A.get(id); if (f) { f.morto = false; f.v.root.rotation.x = 0; } G.say(k === 'evento' ? `${n} voltou do além. Foi a promoção.` : `Caronte devolveu ${n}. Cobrou caro, claro.`, 4, 'Caronte'); },
  eu() { const p = G.p, L = G.L; G.dead = null; G.deadT = 0; NET.vendo = false; document.body.classList.remove('assiste'); $('#assiste').hidden = true; $('#morte').hidden = true; p.hp = Math.round(p.max * .6); p.inv = 3; p.pos.set(L.boat.x + 1.6, 0, L.boat.z + (EVT.fora ? -6.6 : -.4)); p.Y = L.floor(p.pos.x, p.pos.z); p.vy = 0; p.vel.set(0, 0, 0); p.pitch = 0; GFX.fx.fade = 1; GFX.fx.stone = GFX.fx.frog = 0; GFX.cam.rotation.z = 0; G.stone = 0; G.lan = true; G.view(); if (G.vm) G.vm.visible = true; UI.slots(); G.say('Você voltou! Caronte mandou dizer que a conta chega depois.', 4.5, 'Caronte'); if (!G.port) SND.play(G.bio); else SND.play('menu'); }
};
