/* LO QUE SUENA CUANDO NADIE SUENA: red eléctrica, intemperie, la congregación
   que solo existe si te quedas quieto, y la fiesta emparedada. */
O.room = {
  beat: 0, next: 0, seq: [6, 9, 7, 12],
  init() {
    const A = O.audio, c = A.ctx, { osc, G, BQ } = O.synth, t = c.currentTime;
    // 50 Hz
    this.hum = G(c, .02, A.master); const h = osc(c, 'red', 50, this.hum, t); osc(c, 'red', 50.13, G(c, .6, this.hum), t);
    // intemperie: ruido por una hilera de tubos de escape
    this.air = G(c, .5, A.master); this.air.connect(G(c, .5, A.verb));
    const s = c.createBufferSource(); s.buffer = A.noise; s.loop = true; s.start();
    [61, 147, 233, 419, 811].forEach((f, i) => {
      const g = G(c, .16 / (i + 1), this.air), b = BQ(c, 'bandpass', f, 9 + i * 5, g); s.connect(b);
      const l = c.createOscillator(); l.frequency.value = .031 * (i * 1.7 + 1); l.connect(G(c, .1 / (i + 1), g.gain)); l.connect(G(c, f * .06, b.frequency)); l.start();
    });
    // la congregación
    this.choir = G(c, 0); this.choir.connect(A.verb); this.choir.connect(G(c, .35, A.master));
    const src = G(c, 1); [6, 7, 8, 9, 11, 12, 14].forEach((n, i) => {
      const o = osc(c, 'glotis', 25 * n, G(c, .14, src), t); const l = c.createOscillator(); l.frequency.value = .11 + i * .067; l.connect(G(c, 24, o.detune)); l.start(); A.wind.connect(o.detune);
    });
    [430, 1000, 2900].forEach((f, i) => { const b = BQ(c, 'bandpass', f, 6, G(c, [1.6, .9, .3][i], this.choir)); src.connect(b); const l = c.createOscillator(); l.frequency.value = .07 + i * .05; l.connect(G(c, f * .28, b.frequency)); l.start(); });
    // la pared: un club que nadie ha apagado
    this.wallG = G(c, 0, A.master); this.wallG.connect(G(c, .12, A.verb));
    this.wallF = BQ(c, 'lowpass', 90, 3, this.wallG);
    const d = c.createWaveShaper(); d.curve = A.tanh(4); d.connect(this.wallF); this.wallIn = G(c, .9, d);
    // Risset: caída infinita, solo al final
    this.fallG = G(c, 0, A.master); this.fallG.connect(G(c, .6, A.verb));
    this.fall = [...Array(8)].map((_, i) => { const g = G(c, 0, this.fallG); return { o: osc(c, 'principal', 50, g, t), g, k: i / 8 }; });
    this.next = c.currentTime + 1; this.groanAt = c.currentTime + 6; this.lifeAt = c.currentTime + 2; this.trainAt = c.currentTime + 38;
  },
  kick(t, g) {
    const c = O.audio.ctx, { G } = O.synth, o = c.createOscillator(), e = G(c, 0, this.wallIn);
    o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(48, t + .09);
    e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(.001, t + .34); o.connect(e); o.start(t); o.stop(t + .36);
  },
  hat(t, g, d) {
    const A = O.audio, c = A.ctx, { G, BQ } = O.synth, s = c.createBufferSource(); s.buffer = A.noise;
    const e = G(c, 0, this.wallF), b = BQ(c, 'highpass', 5200, 1, e); s.connect(b); e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(.001, t + d); s.start(t, Math.random() * 3); s.stop(t + d);
  },
  bass(t, n) { // el último pensamiento, convertido en línea de bajo
    const c = O.audio.ctx, { G, BQ } = O.synth, o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 25 * n / 2;
    const e = G(c, 0, this.wallIn), f = BQ(c, 'lowpass', 300, 9, e); f.frequency.setValueAtTime(1400, t); f.frequency.exponentialRampToValueAtTime(160, t + .1);
    e.gain.setValueAtTime(.22, t); e.gain.exponentialRampToValueAtTime(.001, t + .13); o.connect(f); o.start(t); o.stop(t + .14);
  },
  groan(t) {
    const A = O.audio, c = A.ctx, { G } = O.synth, o = c.createOscillator(), m = c.createOscillator(), mg = G(c, 90, o.frequency), e = G(c, 0, A.metal);
    const f = 31 + Math.random() * 40, d = 2 + Math.random() * 3; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * .7, t + d); m.frequency.setValueAtTime(f * 1.41, t); m.frequency.linearRampToValueAtTime(f * 2.3, t + d);
    m.connect(mg); o.connect(e); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.06, t + d * .4); e.gain.linearRampToValueAtTime(0, t + d); o.start(t); m.start(t); o.stop(t + d); m.stop(t + d);
  },
  update(dt) {
    const A = O.audio, S = O.s, now = A.now, k = S.turn / S.turns, F = S.finale, dead = S.end === 'tacet';
    // proximidad a la pared abre el filtro
    const w = Math.max(S.wall, F * .85), base = dead ? 0 : O.smooth(.05, .3, k) * .5 + w * .5;
    A.to(this.wallG.gain, S.end ? 0 : base * (.1 + .16 * w) * (O.rite.state === 'tú' ? .25 : 1) * (O.pz.muted ? 0 : 1), .25);
    A.to(this.wallF.frequency, 85 + Math.pow(w, 2.4) * 7500, .2);
    const six = 60 / 126 / 4;
    if (this.next < now - .5) this.next = now + .05;
    while (this.next < now + .2) {
      const b = this.beat++ % 16, t = this.next;
      if (b % 4 === 0) { this.kick(t, .95); if (w > .3 && O.fx) O.fx.hit(3, .5 * w); }
      if (b % 4 === 2) this.hat(t, .3, .13); if (b % 2) this.hat(t, .08, .04);
      if (b % 4) this.bass(t, this.seq[b % this.seq.length]);
      this.next += six;
    }
    A.to(this.choir.gain, dead ? 0 : S.still * S.still * .3 + F * .12, .5);
    A.to(this.hum.gain, dead ? 0 : O.pz.luz ? .006 : .016 + .012 * k, .6); A.to(this.air.gain, S.end ? 1.5 : 3 + 1.5 * k, 1);
    // viento: cae al dar la espalda y cuando cantas sin que te toque
    A.to(A.wind.offset, -(1 - S.facing) * 70 - (S.sag || 0) * 180 + Math.sin(S.t * .7) * 6 * (1 + k), .3);
    A.to(this.fallG.gain, S.end ? 0 : F * .12, 1);
    if (F > .01) this.fall.forEach(v => { v.k = (v.k + dt * .021) % 1; const t = 1 - v.k; A.to(v.o.frequency, 27 * Math.pow(2, t * 7), .03); A.to(v.g.gain, Math.pow(Math.sin(Math.PI * v.k), 2) * .5, .03); });
    if (now > this.lifeAt && !dead && !O.cage.on && !O.lim.on) { const L = O.life, bag = this.bag && this.bag.length ? this.bag : (this.bag = Object.keys(L).filter(x => x !== 'at' && x !== 'tren').flatMap(x => [x, x]).sort(() => Math.random() - .5)); L[bag.pop()](now + .05); const mine = O.rite.state === 'tú'; this.lifeAt = now + (mine ? 3.5 : .7) + Math.random() * Math.random() * 6; }
    if (now > this.trainAt && !S.end) { O.life.tren(now); O.plaza.trainT = 0; this.trainAt = now + 70 + Math.random() * 50; }
    if (now > this.groanAt && !dead) { this.groan(now); this.groanAt = now + 7 + Math.random() * 14 * (1 - k * .6); }
  }
};
