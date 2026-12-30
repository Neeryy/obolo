'use strict';
/* ===== Regra da noite: toda noite sorteia uma regra que muda o jogo =====
   O sorteio sai da semente da fase, então o grupo inteiro recebe a mesma regra sem precisar avisar pela rede.
   A primeira noite do contrato não tem regra, para quem está aprendendo. Cada regra mexe só no que é dela:
   gravidade e pavio rodam em cada computador; estrago, grito das relíquias e raiva dos monstros, no capitão. */
const REGRA = {
  L: {
    lua: { n: 'Gravidade de lua', d: 'Tudo cai devagar e o pulo vai longe. Relíquia jogada voa mais.' },
    pavio: { n: 'Pavio fraco', d: 'A lanterna gasta o pavio duas vezes mais rápido. Lembre da bancada da barca.' },
    grito: { n: 'Relíquias que gritam', d: 'Cada relíquia grita quando alguém pega. Os monstros escutam de longe.' },
    neblina: { n: 'Neblina grossa', d: 'Não dá para ver quase nada. Eles também não.' },
    vidro: { n: 'Noite de vidro', d: 'Tudo quebra com mais facilidade. Carrinho cheio é perigo.' },
    pressa: { n: 'Monstros com pressa', d: 'Os monstros andam mais rápido hoje.' },
    sorte: { n: 'Noite da sorte', d: 'A plateia está generosa: manda presentes com mais frequência.' }
  },
  k: null,
  sorteia(L) { const r = G.run; if (!L || L.bio === 'porto' || (!(r.tier || 0) && (r.night || 1) <= 1)) return null; const K = Object.keys(this.L); return K[Math.floor(RNG((L.seed ^ 0x5EC7A) >>> 0)() * K.length)]; },
  tem(k) { return this.k === k && !!G.L && !G.port; }
};
{ const s0 = G.startNight; G.startNight = function (...a) { const v = s0.apply(this, a); const k = REGRA.k = REGRA.sorteia(this.L); if (k) { const R = REGRA.L[k]; if (k === 'pressa') { this.rage0 *= 1.15; this.rage = this.rage0; } if (k === 'neblina' && GFX.scene.fog) GFX.scene.fog.density *= 1.7; this.q.push({ t: 12, f: () => { this.say(`Regra da noite: ${R.n}. ${R.d}`, 6.5, 'Caronte'); this.pop(R.n, '#c79aff'); } }); } return v; }; }
{ const p0 = G.startPort; G.startPort = function (...a) { REGRA.k = null; return p0.apply(this, a); }; }
// gravidade de lua: metade da força para baixo, para você e para as relíquias soltas
{ const s0 = G.step; G.step = function (dt) { const r = s0.call(this, dt); if (REGRA.tem('lua') && this.p && this.state === 'noite' && (this.p.vy || this.p.y > 0)) this.p.vy += 12.5 * dt * .55; return r; }; }
{ const w0 = G.world; G.world = function (dt) { const r = w0.call(this, dt); if (REGRA.tem('lua')) for (const it of this.items) if (it.st === 'mundo' && !it.rest) it.vel.y += 13 * dt * .55; return r; }; }
// pavio fraco
{ const p0 = PAVIO.step; PAVIO.step = function (dt) { return p0.call(this, REGRA.tem('pavio') ? dt * 2 : dt); }; }
// relíquias que gritam: na primeira vez que alguém pega
{ const g0 = G.guarda; G.guarda = function (it) { const novo = it && it.new && this.valioso(it); const r = g0.call(this, it); if (novo && REGRA.tem('grito')) { const p = this.p.pos; SND.scream(); this.noise(p.x, p.z, 26); this.p.nz = 1; this.shake(.1); } return r; }; }
// neblina grossa (mexe só uma vez, na chegada; o evento de neblina continua por cima)
// noite de vidro: estrago 60% maior
{ const d0 = G.damage; G.damage = function (it, f, ...a) { return d0.call(this, it, REGRA.tem('vidro') ? f * 1.6 : f, ...a); }; }
// noite da sorte: a plateia enche mais rápido
{ const a0 = G.aud; G.aud = function (v) { return a0.call(this, REGRA.tem('sorte') ? v * 1.7 : v); }; }
