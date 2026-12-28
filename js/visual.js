'use strict';
/* ===== Visual: o quanto o jogo é escuro (vale para as duas versões do gráfico) =====
   A lanterna, os lampiões e as velas ficam com a mesma força: só cai a luz que vem do nada (céu, lua e neblina). */
const VIS = {
  real: null, // a versão realista se liga aqui (js/realista.js)
  ESC: { dentro: { amb: .7, lua: .72, nev: .62, ceu: .55, agua: .6 }, fora: { amb: .62, lua: .66, nev: .54, ceu: .48, agua: .55 }, porto: { amb: .8, lua: .8, nev: .76, ceu: .74, agua: .8 } },
  k(B) { return !B.risco ? this.ESC.porto : B.risco === 2 || B.risco === 3 ? this.ESC.fora : this.ESC.dentro; },
  tons(cs, k) { return cs.map(c => new THREE.Color(c).multiplyScalar(k)); }
};
{ const f = GFX.biome; GFX.biome = function (B) { f.call(this, B); const k = VIS.k(B); this.hemi.intensity *= k.amb; this.moon.intensity *= k.lua; this.scene.fog.color.multiplyScalar(k.nev); this.post.m.uniforms.mc.value.multiplyScalar(k.lua); }; }
{ const f = makeSky; makeSky = B => { const k = VIS.k(B); return f({ ...B, sky: VIS.tons(B.sky, k.ceu), moon: [new THREE.Color(B.moon[0]).multiplyScalar(k.lua), B.moon[1]] }); }; }
{ const f = makeWater; makeWater = (B, y) => { const k = VIS.k(B); return f({ ...B, water: VIS.tons(B.water, k.agua), fog: VIS.tons([B.fog], k.nev)[0], moon: [new THREE.Color(B.moon[0]).multiplyScalar(k.lua), B.moon[1]] }, y); }; }
{ const f = makeMist; makeMist = (B, ...a) => { const k = VIS.k(B); return f({ ...B, fog: VIS.tons([B.fog], k.nev)[0], moon: [new THREE.Color(B.moon[0]).multiplyScalar(k.nev), B.moon[1]] }, ...a); }; }
{ const f = Shafts.prototype.mesh; Shafts.prototype.mesh = function (c) { return f.call(this, new THREE.Color(c).multiplyScalar(.8)); }; }
// quem desenha é a versão escolhida; o resto do jogo chama GFX como sempre
for (const k of ['size', 'biome', 'lights', 'render']) { const f = GFX[k]; GFX[k] = function (...a) { const V = VIS.real; if (k === 'render' && V) return V.render(); const r = f.apply(this, a); if (V) V[k](...a); return r; }; }
