/* LA MEGACOMPOSICIÓN. Canon mensural: cada ofrenda se graba, se vuelve cinta
   y gira a su propia velocidad, como en Ockeghem, hasta que nadie la reconoce.
   Si das la espalda, todas las cintas corren al revés. */
O.canon = {
  layers: [], holes: [], nextHole: 0,

  async render(notes, throat, pad = 2.5) {
    const c = O.audio.ctx, len = Math.max(1, notes.reduce((m, n) => Math.max(m, n.t + n.d), 0)) + pad;
    const off = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, Math.ceil(len * c.sampleRate), c.sampleRate);
    O.voices.child(off, off.destination, notes, throat);
    const buf = await off.startRendering();
    const d = buf.getChannelData(0); let m = .001; for (let i = 0; i < d.length; i += 3) m = Math.max(m, Math.abs(d[i]));
    const k = .7 / m; for (let i = 0; i < d.length; i++) d[i] *= k;
    return buf;
  },
  // una vez, en el sitio de quien canta
  play(buf, pos, t, gain = 1) {
    const A = O.audio, s = A.ctx.createBufferSource(), p = A.panner(pos.x, 1.4, pos.z, 6, .7), g = A.gain(gain, p);
    s.buffer = buf; s.connect(g); p.connect(A.kidBus); s.start(t);
    return { s, p };
  },
  // y luego para siempre
  add(buf, notes, pos, ratio) {
    const A = O.audio, c = A.ctx, t = c.currentTime + .05;
    const rev = c.createBuffer(1, buf.length, buf.sampleRate); rev.getChannelData(0).set(Float32Array.from(buf.getChannelData(0)).reverse());
    const p = A.panner(pos.x, 1.6, pos.z, 5, .55, true); p.connect(A.canonBus);
    const g = A.gain(0, p), L = { notes, pos, g, dur: buf.duration, rate: ratio, t0: t, phase: 0, src: [], born: O.s.turn };
    const mk = (b, r, v) => { const s = c.createBufferSource(), q = A.gain(v, g); s.buffer = b; s.loop = true; s.playbackRate.value = r; s.connect(q); s.start(t); L.src.push({ s, q, r }); };
    mk(buf, ratio, 1); mk(rev, ratio, 0); mk(buf, ratio / 2, .55);
    A.to(g.gain, 1, 1.5); this.layers.push(L); this.balance(); return L;
  },
  // tu silencio no es ausencia: es una capa que recorta a las demás
  addHole() { this.holes.push({ every: 7 + this.holes.length * 4, next: O.audio.now + 3 }); },
  balance() { const n = this.layers.length; O.audio.to(O.audio.canonBus.gain, .52 / Math.sqrt(Math.max(1, n * .7)), 2); },
  // una cinta vieja se hunde
  sink() {
    const old = this.layers.filter(l => l.rate > .3); if (old.length < 2) return;
    const l = old[Math.random() * (old.length - 1) | 0], k = [2 / 3, .5, .75][Math.random() * 3 | 0], A = O.audio;
    l.src.forEach(s => { s.r *= k; s.s.playbackRate.setTargetAtTime(s.r, A.now, 2.5); }); l.rate *= k;
  },
  bend(k) { this.layers.forEach(l => l.src.forEach(s => O.audio.to(s.s.playbackRate, s.r * k, 1.5))); },
  update(dt) {
    const A = O.audio, back = 1 - O.s.facing;
    this.layers.forEach(l => {
      A.to(l.src[0].q.gain, 1 - back, .15); A.to(l.src[1].q.gain, back, .15);
      l.phase = (l.phase + dt * l.rate * (back > .5 ? -1 : 1) + l.dur) % l.dur;
      l.level = 0; for (const n of l.notes) if (l.phase > n.t && l.phase < n.t + n.d + .2) l.level = Math.min(1, (l.phase - n.t) * 8, (n.t + n.d + .2 - l.phase) * 5);
    });
    for (const h of this.holes) if (A.now > h.next - .1) {
      const t = h.next; A.hole.gain.setTargetAtTime(0, t, .008); A.hole.gain.setTargetAtTime(1, t + 1.3, .02);
      h.next = t + h.every; O.s.glitch = Math.max(O.s.glitch, .5);
    }
  },
  stop(k = 2) { this.layers.forEach(l => { O.audio.to(l.g.gain, 0, k); l.src.forEach(s => s.s.stop(O.audio.now + k * 6)); }); this.layers = []; this.holes = []; }
};
