// AUDIO: el zumbido de Organum (parciales de 25 Hz, la mitad de la red eléctrica europea),
// todo sintetizado. Cada lugar abre o cierra el filtro. Arranca con el primer toque.
O.audio = {
  ctx: null,
  filtros: { casa: 420, patio: 1500, carretera: 240 },
  iniciar: function () {
    if (this.ctx) return; var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    var c = this.ctx = new AC(), sal = c.createGain(); sal.gain.value = 0; sal.connect(c.destination);
    sal.gain.linearRampToValueAtTime(.5, c.currentTime + 4);
    var f = this.f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400; f.Q.value = .7; f.connect(sal);
    [[6, .05], [7, .035], [9, .03], [12, .018], [17, .008]].forEach(function (p, i) {
      [-1, 1].forEach(function (d) {                  // dos osciladores casi iguales: baten despacio
        var o = c.createOscillator(), g = c.createGain(); o.type = i < 2 ? 'sawtooth' : 'sine';
        o.frequency.value = 25 * p[0] + d * (.11 + i * .07); g.gain.value = p[1]; o.connect(g); g.connect(f); o.start();
      });
    });
    var n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0), i, v = 0;
    for (i = 0; i < d.length; i++) { v = v * .985 + (Math.random() * 2 - 1) * .015; d[i] = v * 6; }   // aire grave
    var s = c.createBufferSource(), g2 = c.createGain(); s.buffer = n; s.loop = true; g2.gain.value = .25; s.connect(g2); g2.connect(f); s.start();
  },
  lugar: function (zona) {
    if (!this.ctx) return; this.f.frequency.setTargetAtTime(this.filtros[zona] || 400, this.ctx.currentTime, 1.2);
  }
};
