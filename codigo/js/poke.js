/* AVERÍAS. Todas las teclas hacen algo y ninguna lo explica. En el móvil, a veces
   un signo se queda colgado en la imagen: tocarlo es pulsar su tecla. */
O.poke = {
  wait: 26, timers: {},
  hold(k, on, off, s) { clearTimeout(this.timers[k]); on(); this.timers[k] = setTimeout(off, s * 1000); },
  key(code) {
    const c = code.replace(/Key|Digit/, ''), v = c.charCodeAt(0), S = O.s, A = O.audio; if (S.end || O.lim.on) return; O.memory.poke(v * 7 % 64, v * 13 % 64, v * 9 & 255, 5); S.glitch = Math.max(S.glitch, .45); O.cage.bell(1 + v % 5, A.now, .1);
    if (O.cage.on) { O.cage.poke(v); return; }
    const P = O.player, F = {
      Q: () => this.hold('i', () => S.invert = true, () => S.invert = false, 2.5), Z: () => this.hold('f', () => S.freeze = true, () => S.freeze = false, 5), R: () => this.hold('r', () => S.rollT = Math.PI, () => S.rollT = 0, 9),
      T: () => { P.yaw += Math.PI; }, Y: () => this.hold('p', () => S.flip = true, () => S.flip = false, 14), U: () => this.hold('c', () => S.crush = 2.4, () => S.crush = 1, 8), I: () => { S.still = 1; O.input.idle = 9; }, O: () => { O.canon.sink(); O.voices.slam(A.now, .4); },
      F: () => { O.sheets.list.forEach(s => s.v.y += 2.4); }, G: () => { P.x = 0; P.z = 4; S.glitch = 1; }, H: () => { P.x = (Math.random() < .5 ? -1 : 1) * 12.6; P.z = -20 + Math.random() * 50; S.glitch = 1; }, J: () => this.hold('z', () => S.fovT = 30, () => S.fovT = 0, 6), K: () => { O.kids.list.forEach(k => k.look = 'you'); setTimeout(() => O.kids.list.forEach(k => k.look = 'organ'), 6000); }, L: () => { S.sag = 1; }
    };
    if (F[c]) F[c](); else { O.world.U.uCorrupt.value = Math.min(1, O.world.U.uCorrupt.value + .06); if (/\d/.test(c)) { P.z = O.clamp(34 - c * 5.5, S.organZ + 5, 34); S.glitch = 1; } }
  },
  touch(x, y) { const g = O.text.glyph; if (!g || Math.hypot((x - g.x) * innerWidth, (y - g.y) * innerHeight) > 44) return false; O.text.glyph = null; this.key('Key' + g.c); return true; },
  update(dt) { const S = O.s; S.roll = O.damp(S.roll || 0, S.rollT || 0, 1.4, dt); if (!S.playing || S.end || O.cage.on || O.ui.on || O.lim.on) return; this.wait -= dt; if (this.wait < 0) { if (O.text.glyph) { O.text.glyph = null; this.wait = 18 + Math.random() * 26; } else { O.text.glyph = { c: 'QZRYUIOFGHJKL'[Math.random() * 13 | 0], x: .15 + Math.random() * .7, y: .16 + Math.random() * .34 }; this.wait = 7; } } }
};
