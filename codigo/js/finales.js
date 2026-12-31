/* SIETE FINALES. Se guardan los que has visto. */
O.fin = {
  all: { tubo: ['El tubo que faltaba', 'Repetiste bien. Ahora piensas tú y ellos te dan la razón.'], eco: ['¿Así?', 'Repetiste mal. El órgano aprendió a equivocarse y ya no quiere otra cosa.'], tacet: ['Tacet', 'No cantaste. La nota más larga era la tuya.'],
    seis: ['Las seis', 'La noche facturó. Ha abierto la panadería. Dagmara va la primera.'], tira: ['Una con todo', 'Sigues girando. Los viernes suenas en sol.'], cama: ['Hikikomorante', 'Cinco minutos. Van 1.204 días. Tu madre ha dejado croquetas.'], persiana: ['La persiana', ''] },
  seen() { return O.save.get().ends || {}; }, count() { return Object.keys(this.seen()).filter(k => this.all[k]).length; },
  save(k) { O.save.set({ ends: { ...this.seen(), [k]: 1 } }); },
  start(k) { this.save(k); O.s.end = k; O.rite.gen = null; O.rite.turnData = null; O.text.glyph = null; O.s.rollT = 0; this.k = k; this.t = 0; O.canon.bend(.5); },
  card(k) {
    const [a, b] = this.all[k], $ = id => document.getElementById(id), d = new Date(), h = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); $('fin').hidden = false; $('fnum').textContent = `Final ${Object.keys(this.all).indexOf(k) + 1} de 7`; $('fname').textContent = a;
    $('ftxt').textContent = (k === 'persiana' ? `Son las ${h}, de las de verdad. Fuera hay gente y el pan existe. Puedes cerrar esto y salir un rato.` : b) + (O.pz.nm ? ` Adiós, ${O.pz.nm}.` : ''); $('fall').innerHTML = Object.keys(this.all).map(x => `<li class="${this.seen()[x] ? 'ok' : ''}">${this.seen()[x] ? this.all[x][0] : '· · ·'}</li>`).join(''); document.exitPointerLock && document.exitPointerLock(); O.input.had = false;
  },
  update(dt) {
    if (!this.k) return; const S = O.s, P = O.player, A = O.audio; this.t += dt; const t = this.t, at = (x, f) => { if (t >= x && t - dt < x) f(); };
    if (this.k === 'tira') { P.x = -5.2; P.z = 55; P.yaw += dt * (1 + t * .25); P.pitch = .02; if (Math.floor(t / .7) !== Math.floor((t - dt) / .7) && t < 9) { S.glitch = 1; O.cage.bell(1 + (t / .7 | 0) % 5, A.now, .3); O.voices.cut(A.now); } at(8, () => { O.rite.whiteT = 1; }); at(11, () => this.card('tira')); }
    if (this.k === 'cama') { P.x = O.lim.X + 3.2; P.z = 2.6; P.pitch = O.damp(P.pitch, 1.3, 1, dt); S.dark = O.smooth(3, 9, t); at(3, () => O.text.say('SOLO CINCO MINUTOS.', 5, 1)); at(10, () => this.card('cama')); }
    if (this.k === 'persiana') { O.rite.whiteT = O.smooth(1, 6, t); O.rite.bird = 1; at(7, () => this.card('persiana')); }
    if (this.k === 'seis') { at(1.5, () => O.text.say('06:00', 6, 1)); at(4, () => { O.plaza.trainT = 0; O.life.tren(A.now); }); at(20, () => this.card('seis')); }
  }
};
