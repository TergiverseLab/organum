/* Motor de sonido: contexto, buses, catedral sintética, resonador de metal
   y "viento" (una presión global que desafina el mundo entero). */
O.audio = {
  ctx: null, ready: false,

  async init() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: O.touch ? 'balanced' : 'interactive' });
    c.resume();
    const g = (v, to) => { const n = c.createGain(); n.gain.value = v; if (to) n.connect(to); return n; };
    this.gain = g;

    // salida
    this.out = g(0, c.destination);
    const clip = c.createWaveShaper(); clip.curve = this.tanh(1.15); clip.connect(g(.72, this.out));
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -11; comp.ratio.value = 3; comp.knee.value = 14;
    comp.attack.value = .012; comp.release.value = .3; comp.connect(clip);
    this.master = g(.66, comp);
    this.scope = c.createAnalyser(); this.scope.fftSize = 512; this.master.connect(this.scope);
    this.wave = new Uint8Array(256);

    // espacios
    this.noise = this.makeNoise(c, 4);
    const big = c.createConvolver(); big.buffer = this.irChurch(c, O.touch ? 3.8 : 7.5);
    big.connect(g(.8, this.master)); this.verb = g(1, big);
    const met = c.createConvolver(); met.buffer = this.irMetal(c, O.touch ? 1.6 : 2.6);
    const metOut = g(.8, this.master); met.connect(metOut); met.connect(g(.5, this.verb)); this.metal = g(1, met);

    // buses
    this.organBus = g(.85, this.master); this.organBus.connect(g(.75, this.verb));
    this.kidBus = g(.62, this.master); this.kidBus.connect(g(.5, this.verb));
    this.hole = g(1);                                   // aquí tu silencio abre agujeros
    this.canonBus = g(.55, this.hole);
    this.life = g(.8, this.master); this.life.connect(g(1.1, this.verb)); this.life.connect(g(.12, this.metal)); // todo lo pequeño
    this.hole.connect(this.master); this.hole.connect(g(.75, this.verb));

    // viento: cents que se suman a TODOS los tubos vivos
    this.wind = c.createConstantSource(); this.wind.offset.value = 0; this.wind.start();
    this.ready = true;
  },

  tanh(k, crush) {
    const n = 2048, a = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let x = i / (n - 1) * 2 - 1;
      if (crush) x = Math.round(x * crush) / crush;
      a[i] = Math.tanh(x * k) / Math.tanh(k);
    }
    return a;
  },
  makeNoise(c, s) {
    const b = c.createBuffer(1, c.sampleRate * s, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  },
  // Catedral de hormigón: ecos entre pilares y una cola que se oscurece mientras cae
  irChurch(c, s) {
    const sr = c.sampleRate, n = sr * s | 0, b = c.createBuffer(2, n, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let lp = 0, lp2 = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr, k = .5 * Math.exp(-t * 1.15) + .035;
        lp += ((Math.random() * 2 - 1) - lp) * k; lp2 += (lp - lp2) * (k + .25);
        d[i] = i & 1 && t > .05 ? d[i - 1] : lp2 * Math.exp(-t * 6.2 / s) * Math.min(1, t * 22) / Math.sqrt(k);
      }
      for (let e = 1; e < 11; e++) {
        const at = (e * .0467 + (ch ? .009 : 0) + Math.random() * .006) * sr | 0;
        for (let j = 0; j < 90; j++) d[at + j] += (Math.random() - .5) * 1.6 * Math.pow(.74, e) * (1 - j / 90);
      }
    }
    return b;
  },
  // Chapa, turbina, depósito vacío: modos inarmónicos
  irMetal(c, s) {
    const sr = c.sampleRate, n = sr * s | 0, b = c.createBuffer(2, n, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let m = 0; m < 34; m++) {
        const f = 71 * Math.pow(m + 1, 1.31) * (1 + (Math.random() - .5) * .05);
        if (f > 7000) break;
        const w = 2 * Math.PI * f / sr, cw = 2 * Math.cos(w), dec = Math.exp(-(1.6 + m * .16) / sr), a = 1 / Math.sqrt(m + 1);
        let y1 = Math.sin(-w), y2 = Math.sin(-2 * w), env = a;
        for (let i = 0; i < n; i++) { const y = cw * y1 - y2; y2 = y1; y1 = y; d[i] += y * env; env *= dec; }
      }
    }
    return b;
  },

  panner(x, y, z, ref = 8, roll = .7, cheap) {
    const p = this.ctx.createPanner();
    p.panningModel = cheap && O.touch ? 'equalpower' : 'HRTF';
    p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = roll;
    this.place(p, x, y, z); return p;
  },
  place(p, x, y, z) {
    if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z);
  },
  listen(pos, f) {
    const l = this.ctx.listener;
    if (l.positionX) {
      const t = this.ctx.currentTime, k = .03;
      l.positionX.setTargetAtTime(pos.x, t, k); l.positionY.setTargetAtTime(pos.y, t, k); l.positionZ.setTargetAtTime(pos.z, t, k);
      l.forwardX.setTargetAtTime(f.x, t, k); l.forwardY.setTargetAtTime(f.y, t, k); l.forwardZ.setTargetAtTime(f.z, t, k);
    } else { l.setPosition(pos.x, pos.y, pos.z); l.setOrientation(f.x, f.y, f.z, 0, 1, 0); }
  },
  to(param, v, k = .2) { // no molesta al hilo de audio si nada ha cambiado
    const p = param._v; if (p !== undefined && Math.abs(p - v) <= Math.abs(v) * .004 + 1e-5) return; param._v = v; param.setTargetAtTime(v, this.ctx.currentTime, k); },
  get now() { return this.ctx ? this.ctx.currentTime : 0; },
  read() { this.scope.getByteTimeDomainData(this.wave); let m = 0; for (const v of this.wave) m = Math.max(m, Math.abs(v - 128)); return m / 128; }
};
