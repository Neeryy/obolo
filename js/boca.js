'use strict';
/* ===== BOCA: o boneco abre a boca junto com a voz do amigo =====
   A cabeça vem cortada na linha dos lábios (modelos/bocas.json, feito em /home/claude/pecas/bocas.py): cada ponto diz quanto acompanha
   a queixada, e por dentro há céu da boca, dentes tortos e língua. Quanto mais alto a pessoa fala, mais a boca abre e a cabeça joga
   para trás. No elmo quem abre é a chapa da frente; na abóbora, a tampa de cima. */
const BOCA = {
  tem() { return !!(PECAS.d.bo_cara && PECAS.d.bo_cara.b && PECAS.d.bo_cara.b.W); },
  EIXO: [.105, .01], ANG: .62, // onde a queixada gira (altura, profundidade) e quanto abre no máximo
  abre: v => clamp((v - .012) * 7.5) ** .7 // do volume da voz para a abertura
};
class Boca {
  constructor(head, r, i) {
    this.head = head;    this.k = this.kv = 0; this.t = i * 1.7; this.tomba = 0; const esp = [i % 2 ? -1 : 1, 1, 1], ab = r.cab === 'abobora', tem = BOCA.tem(), O = g => ({ g, jit: 0 });
    if (!ab) { const m = part(head, (b, g) => b.peca('bo_cara', 0, 0, 0, 0, 0, 0, esp, O(g))); if (tem) { this.D = PECAS.d.bo_cara.b; this.g = m.children[0].geometry; this.P = this.g.attributes.position.array.slice(); this.N = this.g.attributes.normal.array.slice(); const L = []; for (let j = 0; j < this.D.n; j++) if (this.D.W[j]) L.push(j); this.L = L; } }
    if (!tem) return; const gira = (y, z, f) => { const G3 = new THREE.Group(); G3.position.set(0, y, z); head.add(G3); part(G3, (b, g) => { for (const q of [b, g]) q.push(0, -y, -z); f(b, g); b.pop(); g.pop(); }); return G3; };
    if (r.cab === 'elmo') this.chapa = gira(.2, -.02, (b, g) => b.peca('bo_elmo_q', 0, 0, 0, 0, 0, 0, 1, O(g)));
    if (ab) { part(head, (b, g) => b.peca('abo_baixo', 0, -.075, 0, 0, 0, 0, 1.5, O(g))); this.tampa = gira(-.075 + .098 * 1.5, -.27, (b, g) => b.peca('abo_cima', 0, -.075, 0, 0, 0, 0, 1.5, O(g))); }
  }
  fala(dt, nv) { // nv: 0 calado, 1 gritando
    this.t += dt; const alvo = nv > .02 ? nv * (.82 + .18 * Math.sin(this.t * 31)) : 0; this.k = damp(this.k, alvo, alvo > this.k ? 34 : 15, dt); if (this.k < .004) this.k = 0; const k = this.k; this.tomba = k * (this.tampa ? .06 : .3); this.head.position.y = 1.26 + k * (this.tampa ? 0 : .035);
    if (Math.abs(k - this.kv) < .006 && !(k === 0 && this.kv)) return; this.kv = k; if (this.chapa) this.chapa.rotation.x = k * .55; if (this.tampa) this.tampa.rotation.x = -k * .5; if (this.g) this.dobra(k * BOCA.ANG);
  }
  dobra(a) {
    const g = this.g, p = g.attributes.position, n = g.attributes.normal, P = p.array, N = n.array, P0 = this.P, N0 = this.N, W = this.D.W, [ey, ez] = BOCA.EIXO; for (const i of this.L) { const w = W[i] / 255 * a, c = Math.cos(w), s = Math.sin(w), j = i * 3, m = i * 4, y = P0[j + 1] - ey, z = P0[j + 2] - ez, ny = N0[m + 1], nz = N0[m + 2]; P[j + 1] = ey + y * c - z * s; P[j + 2] = ez + y * s + z * c; N[m + 1] = ny * c - nz * s; N[m + 2] = ny * s + nz * c; } p.needsUpdate = n.needsUpdate = true;
  }
}
Amigo.prototype.voz = function () { return VOZ.nivel ? BOCA.abre(VOZ.nivel(this.id)) : 0; };
