/* ORGANUM · núcleo: utilidades, estado compartido y afinación.
   Todo cuelga de un único espacio de nombres: O */
window.O = {
  touch: matchMedia('(pointer:coarse)').matches,
  calm: matchMedia('(prefers-reduced-motion:reduce)').matches,
  // estado que leen todos los módulos
  s: {
    t: 0, dt: 0, playing: false,
    turn: 0, turns: 12,      // avance del ritual
    facing: 1,               // 1 = miras al órgano, 0 = le das la espalda
    still: 0,                // quietud acumulada
    wall: 0,                 // cercanía a la pared
    singing: false, singP: 0, singV: .5, singAmp: 0,
    breath: 0, loud: 0, organAmp: 0, sag: 0, glitch: 0, white: 0, finale: 0, end: null,
    organZ: -34
  }
};
O.clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
O.lerp = (a, b, k) => a + (b - a) * k;
O.damp = (a, b, r, dt) => O.lerp(a, b, 1 - Math.exp(-r * dt));
O.smooth = (a, b, x) => { x = O.clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
O.rng = seed => () => {
  seed |= 0; seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};

/* AFINACIÓN. La fundamental es el zumbido de la red eléctrica europea:
   50 Hz y su suboctava, 25 Hz. Todas las notas del juego son
   parciales 6..28 de esos 25 Hz: el órgano piensa en un solo espectro. */
O.tune = {
  base: 25, lo: 6, hi: 28,
  f: n => 25 * n,
  p: n => Math.log(n / 6) / Math.log(28 / 6),       // parcial -> altura 0..1
  n: p => 6 * Math.pow(28 / 6, p),                  // altura 0..1 -> parcial continuo
  magnet(p) {                                       // imán suave hacia el parcial cercano
    const n = this.n(p), r = Math.round(n), k = O.clamp(1 - Math.abs(n - r) * 1.6);
    return O.lerp(n, r, .55 + .45 * k);
  }
};

/* MEMORIA. Lo último que cantaste vuelve en la siguiente visita
   en boca de otra persona. */
O.save = {
  key: 'organum.v1',
  get() { try { return JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { return {}; } },
  set(o) { try { localStorage.setItem(this.key, JSON.stringify({ ...this.get(), ...o })); } catch (e) {} }
};
O.past = O.save.get();
O.rand = O.rng((Date.now() / 1000 | 0) ^ 0x50);
