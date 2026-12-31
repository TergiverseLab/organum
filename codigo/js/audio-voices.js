/* VOCES. El tubo que habla, las gargantas de los chicos y tu propia voz. */
{
  // Formantes infantiles medidos (Peterson y Barney, 1952), en el orden u·o·a·e·i
  const FORM = [[430, 1170, 3260], [680, 1060, 3180], [1030, 1370, 3170], [690, 2610, 3570], [370, 3200, 3730]];
  const form = (v, i) => {
    v = O.clamp(v) * 4; const a = Math.min(3, v | 0);
    return O.lerp(FORM[a][i], FORM[a + 1][i], v - a);
  };
  const VOW = { u: 0, o: .25, a: .5, e: .75, i: 1, ú: 0, ó: .25, á: .5, é: .75, í: 1 };
  const waves = new WeakMap();
  const wave = (c, name) => {
    let m = waves.get(c); if (!m) waves.set(c, m = {});
    if (m[name]) return m[name];
    const amp = {
      flauta: n => [0, 1, .12, .3, .04, .08][n] || 0,
      principal: n => n < 14 ? 1 / Math.pow(n, 1.15) : 0,
      lleno: n => ({ 1: .3, 2: .5, 3: .55, 4: .5, 5: .22, 6: .5, 8: .5, 10: .16, 12: .36, 16: .3, 20: .1, 24: .16 })[n] || 0,
      lengua: n => n < 40 ? (n % 2 ? 1 : .8) / Math.pow(n, .62) : 0,
      glotis: n => n < 48 ? 1 / Math.pow(n, .92) : 0,
      red: n => ({ 1: .5, 2: 1, 3: .5, 4: .35, 6: .3, 7: .16, 11: .1, 13: .07 })[n] || 0
    }[name];
    const re = new Float32Array(50), im = new Float32Array(50);
    for (let i = 1; i < 50; i++) im[i] = amp(i) * (name === 'lleno' && i % 3 === 0 ? -1 : 1);
    return m[name] = c.createPeriodicWave(re, im);
  };
  const osc = (c, name, f, to, t, end) => {
    const o = c.createOscillator(); o.setPeriodicWave(wave(c, name)); o.frequency.value = f; o.connect(to);
    o.start(t); if (end) o.stop(end); return o;
  };
  const G = (c, v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const BQ = (c, type, f, q, to) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (to) b.connect(to); return b; };

  const curveOf = n => n.curve || [{ t: 0, f: n.f, v: n.v }];
  const ride = (param, n, t, fn) => {
    const cv = curveOf(n); param.setValueAtTime(fn(cv[0]), t);
    for (let i = 1; i < cv.length; i++) param.linearRampToValueAtTime(fn(cv[i]), t + cv[i].t);
  };

  O.voices = {
    form, VOW,

    /* Garganta. notes: [{t,d,f,v,curve?}]. Funciona en vivo o en render offline. */
    child(c, out, notes, T, t0 = 0) {
      const bus = G(c, T.gain || 1);
      let tail = bus;
      if (T.crush) { const w = c.createWaveShaper(); w.curve = O.audio.tanh(2.2, T.crush); tail.connect(w); tail = w; }
      if (T.phone) { const h = BQ(c, 'highpass', 620, .8), l = BQ(c, 'lowpass', 2900, 1.4); tail.connect(h); h.connect(l); tail = l; }
      tail.connect(out);
      const nz = O.audio.noise;
      notes.forEach((n, ni) => {
        const t = t0 + n.t, end = t + n.d + .5, env = G(c, 0, bus);
        const mul = T.oct || 1, fr = p => {
          let f = p.f * mul; if (T.step) f = 25 * Math.round(f / 25); return f;
        };
        const a = T.att || .07;
        env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(.5, t + a);
        env.gain.setTargetAtTime(.4, t + a, .3); env.gain.setTargetAtTime(0, t + n.d, T.rel || .12);
        const src = G(c, 1);
        // portamento de quien busca la nota
        const o = osc(c, 'glotis', 200, G(c, 1 - (T.breath || 0) * .75, src), t, end);
        ride(o.frequency, n, t, fr);
        if (!n.curve) { o.frequency.cancelScheduledValues(t); o.frequency.setValueAtTime(fr(n) * (1 + (T.miss || .05) * (ni % 2 ? 1 : -1)), t); o.frequency.exponentialRampToValueAtTime(fr(n), t + (T.port || .16)); }
        if (T.dbl) { const o2 = osc(c, 'glotis', 200, G(c, .5, src), t, end); ride(o2.frequency, n, t, p => fr(p) * T.dbl); }
        const vib = c.createOscillator(), vg = G(c, 0, o.detune); vib.frequency.value = T.vr || 5.4;
        vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(T.vd ?? 28, t + Math.min(n.d, .7)); vib.connect(vg); vib.start(t); vib.stop(end);
        const br = c.createBufferSource(); br.buffer = nz; br.loop = true; br.connect(G(c, .1 + (T.breath || 0) * .9, src)); br.start(t, (ni * .37) % 3); br.stop(end);
        [1, .55, .22].forEach((g, i) => {
          const b = BQ(c, 'bandpass', 800, [7, 10, 11][i], G(c, g * 3.2, env)); src.connect(b);
          ride(b.frequency, n, t, p => form(p.v, i) * (T.size || 1));
        });
        if (T.throat) { // canto de armónicos: un silbido que recorre el espectro propio
          const b = BQ(c, 'bandpass', 900, 38, G(c, 7, env)); src.connect(b);
          for (let k = 0; k <= 8; k++) b.frequency.linearRampToValueAtTime(fr(n) * (4 + Math.abs(((k * 3 + ni) % 9) - 1)), t + n.d * (k + 1) / 9);
        }
        if (T.stut) { // garganta con mala cobertura
          const m = c.createOscillator(); m.type = 'square'; m.frequency.setValueAtTime(T.stut, t); m.frequency.linearRampToValueAtTime(T.stut * 3, t + n.d);
          const mg = G(c, .22, env.gain); m.connect(mg); m.start(t); m.stop(t + n.d);
        }
        G(c, .12, src);
      });
    },

    /* Tubo. Cuatro registros más una lengüeta que pasa por una boca humana. */
    pipe(n, t, x, y, opt = {}) {
      const A = O.audio, c = A.ctx, end = t + n.d + 1.3, st = O.s.turn / O.s.turns;
      const pan = A.panner(x, y, opt.z ?? O.s.organZ, 14, .55, true); pan.connect(A.organBus);
      const env = G(c, 0, pan), f0 = curveOf(n)[0].f, a = .05 + .1 * Math.random();
      const L = (opt.gain || 1) * .42;
      env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(L * 1.15, t + a); env.gain.setTargetAtTime(L, t + a, .15);
      env.gain.setTargetAtTime(0, t + n.d, .22);
      const add = (w, r, g, det = 0) => { const o = osc(c, w, f0 * r, G(c, g, env), t, end); o.detune.value = det; A.wind.connect(o.detune); ride(o.frequency, n, t, p => p.f * r); return o; };
      add('flauta', .5, .75, -4); add('principal', 1, .5, 3); add('lleno', 1, .3 + st * .25, -7); add('flauta', .25, .5 + st * .4);
      // lengüeta -> vocales del pensamiento
      const reed = G(c, 1), rg = G(c, .9 + st * .9, env);
      const o = osc(c, 'lengua', f0 * .5, reed, t, end); A.wind.connect(o.detune); ride(o.frequency, n, t, p => p.f * .5);
      [1, .7, .3].forEach((g, i) => {
        const b = BQ(c, 'bandpass', form(n.v, i) * .8, 8, G(c, g * 1.6, rg)); reed.connect(b);
        const vs = n.say && n.say.length ? n.say : [n.v];
        vs.forEach((v, k) => b.frequency.setTargetAtTime(form(v, i) * .8, t + n.d * k / vs.length, .06));
      });
      // el escupitajo de aire con que empieza a hablar un tubo
      const ch = c.createBufferSource(); ch.buffer = A.noise; const cb = BQ(c, 'bandpass', f0 * 3, 5, G(c, 1, pan)); const cg = G(c, 0, cb);
      cg.gain.setValueAtTime(.5 * L * 2, t); cg.gain.exponentialRampToValueAtTime(.002, t + .16); ch.connect(cg); ch.start(t, Math.random() * 3); ch.stop(t + .2);
      setTimeout(() => pan.disconnect(), (end - c.currentTime + .5) * 1000);
    },

    /* Las vocales y las sibilantes del texto, susurradas por el fuelle. */
    whisper(text, t, dur) {
      const A = O.audio, c = A.ctx, pan = A.panner(0, 9, O.s.organZ + 1, 12, .5); pan.connect(A.organBus);
      const s = c.createBufferSource(); s.buffer = A.noise; s.loop = true; s.start(t); s.stop(t + dur + .5);
      const v = G(c, 0, pan), h = G(c, 0, pan), hp = BQ(c, 'highpass', 4200, .8, h); s.connect(hp);
      const B = [0, 1, 2].map(i => { const b = BQ(c, 'bandpass', 500, 9, G(c, [2.4, 1.6, .8][i], v)); s.connect(b); return b; });
      const L = text.toLowerCase(), dt = dur / L.length;
      [...L].forEach((k, i) => {
        const at = t + i * dt;
        if (k in VOW) { B.forEach((b, j) => b.frequency.setTargetAtTime(form(VOW[k], j) * .72, at, .02)); v.gain.setTargetAtTime(.8, at, .02); v.gain.setTargetAtTime(.05, at + dt * .8, .03); }
        else if ('sczñjf'.includes(k)) { h.gain.setTargetAtTime(.09, at, .01); h.gain.setTargetAtTime(0, at + dt * .7, .02); }
      });
    },

    /* El órgano coge aire: toda la nave se vacía hacia él. */
    inhale(t, d) {
      const A = O.audio, c = A.ctx, pan = A.panner(0, 8, O.s.organZ, 16, .4); pan.connect(A.organBus);
      const s = c.createBufferSource(); s.buffer = A.noise; s.loop = true;
      const b = BQ(c, 'bandpass', 160, 1.6), g = G(c, 0, pan); s.connect(b); b.connect(g);
      b.frequency.setValueAtTime(160, t); b.frequency.exponentialRampToValueAtTime(1900, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.55, t + d * .94); g.gain.linearRampToValueAtTime(0, t + d);
      s.start(t); s.stop(t + d);
      // fuelle viejo: crujidos
      for (let i = 0; i < 9; i++) this.creak(t + d * Math.random(), .12);
    },
    creak(t, g) {
      const A = O.audio, c = A.ctx, o = c.createOscillator(), e = G(c, 0, A.metal); o.type = 'sawtooth';
      const f = 38 + Math.random() * 90; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (.6 + Math.random()), t + .22);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g * .3, t + .03); e.gain.linearRampToValueAtTime(0, t + .22);
      o.connect(e); o.start(t); o.stop(t + .25);
    },
    /* Portazo de fábrica: sella cada ofrenda. */
    // cola de cuchilla contra la noche
    cut(t, g = .3, x, z) {
      const A = O.audio, c = A.ctx, s = c.createBufferSource(), e = G(c, 0), b = BQ(c, 'bandpass', 2600, 2.2, e); s.buffer = A.noise; s.connect(b); if (x !== undefined) { const p = A.panner(x, 1.6, z, 3, 1, true); e.connect(p); p.connect(A.life); g *= 3; } else { e.connect(A.master); e.connect(A.metal); }
      b.frequency.setValueAtTime(1500, t); b.frequency.exponentialRampToValueAtTime(7200, t + .16); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + .05); e.gain.exponentialRampToValueAtTime(.001, t + .22); s.start(t, Math.random() * 3); s.stop(t + .25);
    },
    slam(t, g = 1) {
      const A = O.audio, c = A.ctx, s = c.createBufferSource(); s.buffer = A.noise;
      const e = G(c, 0), l = BQ(c, 'lowpass', 900, 1, e); s.connect(l); e.connect(A.metal); e.connect(A.verb);
      e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(.001, t + .14); s.start(t); s.stop(t + .2);
      const o = c.createOscillator(), oe = G(c, 0, A.master); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(26, t + 1.1);
      oe.gain.setValueAtTime(g * .7, t); oe.gain.exponentialRampToValueAtTime(.001, t + 1.5); o.connect(oe); o.start(t); o.stop(t + 1.6);
      O.fx && O.fx.hit(3, g);
    },
    step() { // suela, grano, y a veces lo que hay en el suelo
      const A = O.audio, c = A.ctx, t = c.currentTime + .005, P = O.player, foot = this.foot = -(this.foot || 1), out = G(c, 1, A.master); out.connect(G(c, .7, A.verb));
      const hit = (at, d, g, type, f, q) => { const s = c.createBufferSource(), e = G(c, 0, out), b = BQ(c, type, f, q, e); s.buffer = A.noise; s.connect(b); e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(g, at + .003); e.gain.exponentialRampToValueAtTime(.0006, at + d); s.start(at, Math.random() * 3); s.stop(at + d + .02); };
      const w = .85 + Math.random() * .3, wet = Math.sin(P.x * 1.3) + Math.sin(P.z * .9) > 1.05;
      hit(t, .055, .2 * w, 'lowpass', 300 + foot * 40, 1.4); hit(t + .008, .03, .06 * w, 'bandpass', 1500 + foot * 220, 1.2); hit(t + .085 * w, .06, .075 * w, 'bandpass', 760, .9);
      for (let i = 0; i < 3 + Math.random() * 6; i++) hit(t + .02 + Math.random() * .13, .012, .035 * Math.random(), 'bandpass', 2400 + Math.random() * 3600, 4);
      if (wet) { hit(t, .13, .11, 'bandpass', 1300, 1.1); hit(t + .05, .1, .05, 'highpass', 3600, 1); } else if (Math.random() < .09) O.life && O.life.grava(t + .05);
    }
  };

  /* TU VOZ. Siempre encendida, con la boca cerrada: solo se abre. */
  O.mouth = {
    init() {
      const A = O.audio, c = A.ctx, t = c.currentTime;
      this.env = G(c, 0); this.env.connect(A.master); this.env.connect(G(c, .9, A.verb));
      this.kid = G(c, .55, this.env); this.big = G(c, 0, this.env);
      const src = G(c, 1);
      this.o = [osc(c, 'glotis', 200, G(c, .6, src), t), osc(c, 'glotis', 200, G(c, .28, src), t)]; this.o[1].detune.value = 9;
      const br = c.createBufferSource(); br.buffer = A.noise; br.loop = true; br.connect(G(c, .16, src)); br.start();
      this.vib = c.createOscillator(); this.vib.frequency.value = 5.1; this.vg = G(c, 0); this.vib.connect(this.vg); this.o.forEach(o => this.vg.connect(o.detune)); this.vib.start();
      this.b = [1, .55, .22].map((g, i) => { const b = BQ(c, 'bandpass', 800, [6, 9, 10][i], G(c, g * 2.6, this.kid)); src.connect(b); return b; });
      this.org = [['flauta', .5, .8], ['principal', 1, .5], ['lleno', 1, .5], ['flauta', .25, .8], ['lengua', .5, .16]].map(([w, r, g]) => ({ r, o: osc(c, w, 100, G(c, g * .5, this.big), t) }));
      // simpatía: el edificio responde cuando rozas lo que el órgano pensó
      this.symG = G(c, 0, A.verb); this.sym = osc(c, 'lleno', 100, this.symG, t); this.sub = osc(c, 'flauta', 100, this.symG, t);
    },
    set(on, n, v, near) {
      const A = O.audio, f = n * 25, to = (p, x, k) => A.to(p, x, k);
      this.o.forEach(o => to(o.frequency, f, .035)); this.org.forEach(o => to(o.o.frequency, f * o.r, .05));
      this.b.forEach((b, i) => to(b.frequency, form(v, i), .05));
      to(this.env.gain, on ? .62 : 0, on ? .05 : .12); to(this.vg.gain, on ? 26 : 0, on ? .8 : .1);
      to(this.sym.frequency, f * .5, .05); to(this.sub.frequency, f * .25, .05); to(this.symG.gain, on ? near * .5 : 0, .1);
    },
    become(k) { O.audio.to(this.big.gain, k, 1); O.audio.to(this.kid.gain, .55 * (1 - k), 1); }
  };

  O.synth = { osc, G, BQ };

  // Siete gargantas. Ninguna es la misma máquina.
  O.throats = [
    { step: 1, port: .03, miss: 0, vd: 0, crush: 9, gain: .8 },                     // vocaloid
    { breath: .92, vd: 10, port: .3, gain: 1.5, rel: .3 },                          // susurro
    { phone: 1, crush: 14, vd: 40, gain: 1.3 },                                     // altavoz de móvil
    { throat: 1, oct: .5, vd: 6, dbl: .5, gain: .9, size: .82 },                    // armónicos
    { vd: 46, vr: 6.1, port: .22, miss: .12, gain: .95 },                           // soprano que duda
    { stut: 7, crush: 11, gain: .9, vd: 0 },                                        // mala cobertura
    { dbl: 1.012, breath: .3, oct: 2, vd: 18, gain: .55, att: .3, rel: .5 },        // demasiado aguda
    { dbl: .5, breath: .45, phone: 1, gain: 1.4, port: .4, att: .2, rel: .5 }       // quien vino antes
  ];
  O.myThroat = { breath: .15, vd: 24, dbl: 1.006, gain: .9 };
}
