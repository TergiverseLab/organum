// VOZ: todo sintetizado. Un zumbido de fondo (parciales de 25 Hz, como en Organum)
// y voces hechas de sílabas: diente de sierra pasado por dos formantes de vocal al azar.
B.voz = {
  ctx: null,
  vocales: [[730, 1090], [530, 1840], [270, 2290], [570, 840], [300, 870]],   // a e i o u
  iniciar: function () {
    if (this.ctx) return; var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    var c = this.ctx = new AC(), s = this.sal = c.createGain(); s.gain.value = .9; s.connect(c.destination);
    var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 300; var g = c.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(.5, c.currentTime + 5); f.connect(g); g.connect(s);
    [[4, .05], [6, .04], [7, .03], [9, .02]].forEach(function (p, i) { [-1, 1].forEach(function (d) {
      var o = c.createOscillator(), a = c.createGain(); o.type = i < 2 ? 'sawtooth' : 'sine'; o.frequency.value = 25 * p[0] + d * (.09 + i * .06); a.gain.value = p[1]; o.connect(a); a.connect(f); o.start(); }); });
  },
  // una sílaba: f0 en Hz, pan -1..1, vol, dur en s, cuándo (s desde ahora)
  silaba: function (f0, pan, vol, dur, cuando) {
    var c = this.ctx; if (!c) return; var t = c.currentTime + (cuando || 0), v = this.vocales[Math.floor(Math.random() * 5)];
    var o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), pn = c.createStereoPanner ? c.createStereoPanner() : null;
    o.type = 'sawtooth'; o2.type = 'square'; o.frequency.setValueAtTime(f0 * (1 + (Math.random() - .5) * .12), t); o.frequency.linearRampToValueAtTime(f0 * (.92 + Math.random() * .2), t + dur);
    o2.frequency.value = f0 * 1.507;                                             // una quinta torcida: la rareza
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    v.forEach(function (fr, i) { var b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fr * (f0 > 400 ? 1.5 : 1); b.Q.value = 9; o.connect(b); if (!i) o2.connect(b); b.connect(g); });
    if (pn) { pn.pan.value = pan || 0; g.connect(pn); pn.connect(this.sal); } else g.connect(this.sal);
    o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + dur + .05);
  },
  golpe: function (f, vol) {                         // cuerda tensa: un tañido grave
    var c = this.ctx; if (!c) return; var t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle';
    o.frequency.setValueAtTime(f * 1.6, t); o.frequency.exponentialRampToValueAtTime(f, t + .25); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + 1.4);
    o.connect(g); g.connect(this.sal); o.start(t); o.stop(t + 1.5);
  }
};
