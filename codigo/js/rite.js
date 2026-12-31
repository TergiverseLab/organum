/* EL RITO. Un guion que cede el tiempo (generador): el órgano piensa, alguien
   lo repite, la repetición se vuelve cinta, y la cinta se queda. */
O.fx = { // notas que se están viendo
  live: [], pulses: [0, 0, 0, 0], pitch: [0, 0, 0, .1],
  note(n, t, x, y) { this.live.push({ n, t, x, y }); }, hit(ch, g) { this.pulses[ch] = Math.max(this.pulses[ch], g); }
};
// el rito espera mientras hablas, resuelves algo o estás en otra parte
O.hold = () => O.cage.on || O.ui.on || O.lim.on || (!O.s.end && O.player.z > 38.4);
O.rite = {
  know: O.past.know ? Math.min(.35, O.past.know * .5) : .12, score: [], silences: 0, phrase: null,
  thoughts: ['HE CONTADO LAS RESPIRACIONES. SOBRA UNA.', 'NO ME TOCAN. ME PIENSAN CON EL AIRE.', 'ANTES ERA VIENTO. ANTES DEL VIENTO, DEUDA.', 'HABÍA UNA CIUDAD. LA GUARDO EN SOL.', 'CUANDO TE GIRAS PIENSO AL REVÉS.', 'QUIEN REPITE MAL ME ENSEÑA UN CUARTO.', 'QUÉDATE QUIETO Y TE VERÁN.', 'LA PARED TODAVÍA BAILA.', 'LAS SÁBANAS SON PUERTAS SIN CASA.', '¿QUIÉN CANTÓ ESTO ANTES QUE TÚ?', 'EL SILENCIO ES MI NOTA MÁS LARGA.', 'FALTA UN TUBO.'],
  order: 'KPKPKKPKPKKP', lens: [2, 2, 3, 3, 3, 4, 3, 4, 4, 4, 4, 5],
  compose(len, i) { // saltos que se distinguen con la mirada
    if (this.order[i] === 'K' && this.thoughts[i][0] === '¿' && O.past.phrase) return O.past.phrase.slice(0, 6);
    const R = O.rand, T = O.tune, out = []; let p = .2 + R() * .5, t = 0; const say = [...this.thoughts[i % 12].toLowerCase()].filter(c => c in O.voices.VOW).map(c => O.voices.VOW[c]), per = Math.ceil(say.length / len);
    for (let k = 0; k < len; k++) { let q; do { q = p + (R() < .5 ? -1 : 1) * (.14 + R() * .34); } while (q < .02 || q > .97); p = q; const n = Math.round(T.n(p)), pp = O.organ.at(n, R() * 9 | 0), d = .62 + R() * .75 + (k === len - 1 ? .7 : 0); out.push({ n, t, d, f: T.f(n), v: O.clamp(pp.x / 18 + .5), x: pp.x, y: pp.y, say: say.slice(k * per, k * per + per) }); t += d + .06 + (R() < .25 ? .3 : 0); }
    return out;
  },
  len: ph => ph.reduce((m, n) => Math.max(m, n.t + n.d), 0),
  speak(ph, t, gain) { ph.forEach(n => { const x = n.x ?? 0, y = n.y ?? 10; O.voices.pipe(n, t + n.t, x, y, { gain }); O.fx.note(n, t + n.t, x, y); }); },
  absorb(buf, notes, pos, kid) { const R = [1, 1, .75, 1, 1.5, .5, 1, .75, 1, .5, 1, 1]; const L = O.canon.add(buf, notes, pos, R[O.canon.layers.length % 12]); L.kid = kid; O.canon.sink(); return L; },

  *script() {
    const S = O.s, A = O.audio, V = O.voices, K = O.kids.list, P = O.player; let t0 = S.t;
    const back = () => Math.hypot(P.x, P.z - 1) < 13.5; yield back;
    for (let i = 0; i < 12; i++) {
      const mine = this.order[i] === 'P', ph = this.phrase = this.compose(this.lens[i], i); O.room.seq = ph.map(n => n.n); this.state = 'inhala';
      V.inhale(A.now + .05, 2.3); this.breathT = 1; yield 2.35; this.breathT = 0;
      const d = this.len(ph); this.state = 'piensa'; this.speak(ph, A.now + .05, 1); V.whisper(this.thoughts[i], A.now + .1, d); O.text.say(this.thoughts[i], d + (mine ? 9 : 6)); 
      if (mine) { this.state = 'preludio'; yield d + .7; yield* this.yours(ph, i); }
      else {
        const who = this.thoughts[i][0] === '¿' && K[7] ? K[7] : K.filter(k => !k.sung && k.i < 7)[0] || K[0], buf = O.canon.render(ph, O.throats[who.i]); let b = null; buf.then(x => b = x);
        who.goal = new THREE.Vector3(0, 0, -5.5); K.forEach(k => { if (k !== who) k.look = who.goal; }); yield d + .9; yield () => b; this.state = 'repite';
        const at = A.now + .05, pl = O.canon.play(b, who.pos, at, 1.1); this.singer = { who, pl, ph, at }; yield d + .8; this.singer = null; who.live = 0; who.sung = true; who.goal = who.home.clone().multiplyScalar(who.i === 7 ? 1 : 1); if (who.i === 7) who.goal = new THREE.Vector3(2.5, 0, 3.5); K.forEach(k => k.look = 'organ'); this.absorb(b, ph, who.home, who);
      }
      S.turn = i + 1; V.slam(A.now + .02, .55 + i * .04); S.glitch = Math.max(S.glitch, .35 + i * .04); O.world.U.uCorrupt.value = Math.min(1, O.world.U.uCorrupt.value + .055); this.state = 'reposo'; yield 2.6 + O.rand() * 1.6; if (S.turn === 2) O.plaza.unlock(); if (S.turn < 12) this.state = 'libre'; yield back;
    }
    yield* this.tutti();
  },

  *yours(ph, i) {
    const S = O.s, A = O.audio, K = O.kids.list; this.state = 'tú'; K.forEach(k => k.look = 'you'); A.to(A.canonBus.gain, .1, .4);
    const T = this.turnData = { ph, j: 0, hold: 0, near: 0, rec: [], on: false, t0: S.t, sung: 0, quiet: 0, hint: 0 }, max = 18 + ph.length * 4.5;
    yield () => (T.j >= ph.length && !S.singing) || (T.sung > .5 && T.quiet > 7) || S.t - T.t0 > max + (S.singing ? 3 : 0);
    this.turnData = null; K.forEach(k => k.look = 'organ'); O.canon.balance(); const fid = T.j / ph.length;
    if (T.sung < .5) { this.silences++; O.canon.addHole(); this.score.push(0); this.know = Math.min(1, this.know + .03); return; } // callar también compone
    this.score.push(fid); this.know = Math.min(1, this.know + .05 + fid * .13);
    const notes = this.notesOf(T.rec), a = Math.PI * .25 + this.score.length * .5, pos = { x: Math.sin(a) * 6, z: 1 + Math.cos(a) * 4 }; if (notes.length) { const lite = notes.map(n => ({ t: +n.t.toFixed(2), d: +n.d.toFixed(2), f: +n.f.toFixed(1), v: +n.v.toFixed(2), n: O.clamp(Math.round(n.f / 25), 6, 28), x: 0, y: O.organ.y(O.tune.p(n.f / 25)) })); O.save.set({ phrase: lite, know: this.know }); this.last = notes; const b = yield* this.wait(O.canon.render(notes, O.myThroat)); this.absorb(b, notes, pos, null); }
  },
  *wait(p) { let r, ok = false; p.then(x => { r = x; ok = true; }, () => { ok = true; }); yield () => ok; return r; },
  notesOf(rec) { // la curva de tu mirada, troceada por tus respiraciones
    const out = []; let c = null; rec.forEach(r => { if (r.on) { if (!c) { c = { t: r.t, d: 0, curve: [] }; out.push(c); } c.curve.push({ t: r.t - c.t, f: r.f, v: r.v }); c.d = r.t - c.t; } else c = null; });
    const o = out.filter(n => n.d > .12).slice(0, 12), t0 = o.length ? o[0].t : 0; o.forEach(n => { n.t -= t0; const m = n.curve[n.curve.length >> 1]; n.f = m.f; n.v = m.v; }); return o.filter(n => n.t < 16);
  },

  *tutti() {
    const S = O.s, A = O.audio; this.state = 'tutti'; O.text.say('ENTRA.', 9, 1); O.voices.inhale(A.now, 5); this.breathT = 1; let t = 0; const t0 = S.t; this.rise = true; yield 5; this.breathT = 0; O.voices.slam(A.now, 1.2);
    const chord = [6, 8, 9, 12, 15, 18, 22, 27].map((n, i) => { const p = O.organ.at(n, i); return { n, t: i * .5, d: 7, f: 25 * n, v: i / 7, x: p.x, y: p.y }; }); const again = () => { this.speak(chord, A.now + .05, .55); };
    again(); let next = S.t + 9; yield () => { if (S.t > next) { again(); next = S.t + 9; } return (O.player.z < S.organZ + 2.4 && Math.abs(O.player.x) < 1.6) || S.t - t0 > 75; };
    this.whiteT = 1; yield 2.6; const fid = this.score.reduce((a, b) => a + b, 0) / this.score.length; O.canon.stop(.6); this.rise = false; S.finale = 0; yield 3.2;
    const kind = this.silences >= 3 ? 'tacet' : fid >= .5 ? 'tubo' : 'eco'; S.end = kind; O.fin.save(kind); O.text.glyph = null; S.rollT = 0; S.flip = S.freeze = S.invert = false; O.kids.restore(); this.whiteT = 0; O.organ.slit.scale.x = .001; yield* this[kind]();
  },
  // FIEL: eres el tubo que faltaba. Ahora piensas tú y ellos repiten.
  *tubo() {
    const S = O.s, A = O.audio, K = O.kids.list; O.player.yaw = Math.PI; O.player.pitch = -.35; O.mouth.become(1); K.forEach(k => { k.look = 'organ'; k.goal = k.home; }); yield 3; O.text.say('AHORA TÚ ERES EL AIRE.', 7, 1); let c = 0; setTimeout(() => O.menu.again(), 45000);
    for (;;) { const T = this.free = { rec: [], t0: S.t, sung: 0, quiet: 0 }; yield () => T.sung > .4 && T.quiet > 1.3; this.free = null; const n = this.notesOf(T.rec); if (!n.length) continue; for (let i = 0; i < 3; i++) { const k = K[c++ % 7], b = yield* this.wait(O.canon.render(n, O.throats[k.i])); O.canon.play(b, k.pos, A.now, .9); this.singer = { who: k, ph: n, at: A.now }; yield Math.min(2.2, this.len(n) * .5); if (i === 2) { yield this.len(n) * .5; this.absorb(b, n, k.pos, k); if (O.canon.layers.length > 9) { const o = O.canon.layers.shift(); A.to(o.g.gain, 0, 2); } } k.live = 0; this.singer = null; } }
  },
  // INFIEL: el órgano ha aprendido a equivocarse y quiere que le escuches.
  *eco() {
    const S = O.s, A = O.audio; O.player.x = 0; O.player.z = 4; O.player.yaw = 0; S.organZ = -13; yield 3; O.text.say('ENSÉÑAME.', 7, 1); setTimeout(() => O.menu.again(), 45000);
    for (;;) { const T = this.free = { rec: [], t0: S.t, sung: 0, quiet: 0 }; yield () => T.sung > .4 && T.quiet > 1.2; this.free = null; const n = this.notesOf(T.rec); if (!n.length) continue; n.forEach(q => { const w = 1 + (Math.random() - .5) * .07; q.curve = q.curve.filter((_, i) => i % 4 === 0).map(c => ({ ...c, f: c.f * w })); const N = O.clamp(Math.round(q.f / 25), 6, 28), p = O.organ.at(N, Math.random() * 9 | 0); q.x = p.x; q.y = p.y; }); this.speak(n, A.now + .1, .9); yield this.len(n) + .5; O.text.say('¿ASÍ?', 3, 1); yield 1; }
  },
  // CALLADO: se va la luz. Cincuenta hercios menos. Fuera es de día.
  *tacet() {
    const S = O.s; O.player.x = 0; O.player.z = 20; O.player.yaw = Math.PI; O.world.door.visible = false; this.dayT = 1; O.plaza.open = true; O.kids.list.forEach(k => { k.goal = new THREE.Vector3((k.i - 3) * .9, 0, 46); k.look = k.goal; }); yield 6; O.text.say('TACET.', 6, 1); this.bird = 1; yield () => O.player.z > 38; this.whiteT = 1; yield 5; O.fin.card('tacet');
  },

  start() { this.gen = this.script(); this.cond = 0; },
  update(dt) {
    const S = O.s, A = O.audio; S.breath = O.damp(S.breath, this.breathT || 0, this.breathT ? 1.1 : 3, dt); S.white = O.damp(S.white, this.whiteT || 0, 1.3, dt); if (this.rise) S.finale = Math.min(1, S.finale + dt * .05);
    const U = O.world.U; U.uDay.value = O.damp(U.uDay.value, O.lim.on ? .5 : this.dayT || 0, O.lim.on ? 9 : .4, dt); if (this.bird && Math.random() < dt * .5) { const t = A.now; for (let i = 0; i < 4; i++) { const c = A.ctx, o = c.createOscillator(), e = A.gain(0, A.verb), q = t + i * .13; e.connect(A.master); o.frequency.setValueAtTime(3100 + 500 * Math.random(), q); o.frequency.exponentialRampToValueAtTime(2300 + 1900 * Math.random(), q + .08); e.gain.setValueAtTime(0, q); e.gain.linearRampToValueAtTime(.03, q + .02); e.gain.linearRampToValueAtTime(0, q + .1); o.connect(e); o.start(q); o.stop(q + .12); } }
    // el órgano se acerca, pero solo cuando no lo miras
    if (!S.end) { const goal = O.lerp(-34, -14, S.turn / 12); if (S.organZ < goal && (S.facing < .1 || S.finale > 0)) S.organZ = Math.min(goal, S.organZ + dt * (S.finale > 0 ? 1.2 : 2.6)); }
    // cantar sin turno: el órgano pierde presión y se vuelve hacia ti
    const out = S.singing && !this.turnData && !S.end && !O.cage.on && ['piensa', 'repite', 'inhala'].includes(this.state); S.sag = O.damp(S.sag || 0, out ? 1 : 0, out ? 1.2 : .6, dt);
    if (this.singer && this.singer.pl && S.singing) this.singer.pl.s.detune && A.to(this.singer.pl.s.detune, 1200 * Math.log2(S.singN / 12) * .35, .3); // y arrastras la voz ajena
    if (this.singer) { const { who, ph, at } = this.singer, t = A.now - at, n = ph.find(n => t > n.t && t < n.t + n.d); who.live = O.damp(who.live || 0, n ? 1 : 0, 14, dt); if (n) O.fx.pitch[1] = O.tune.p(n.f / 25); }
    this.listen(dt);
    if (O.hold()) { if (this.turnData) this.turnData.t0 += dt; return; } if (!this.gen) return;
    if (typeof this.cond === 'number') { this.cond -= dt; if (this.cond > 0) return; } else if (!this.cond()) return;
    const r = this.gen.next(); this.cond = r.done ? 1e9 : r.value;
  },
  listen(dt) {
    const S = O.s, T = this.turnData || this.free, p = S.singP; let near = 0; if (O.cage.on) { O.mouth.set(S.singing, S.singN, S.singV, .4); return; }
    if (T) {
      const f = O.tune.f(S.singN), t = S.t - T.t0; if (S.singing) { T.sung += dt; T.quiet = 0; } else T.quiet += dt; T.ra = (T.ra || 0) + dt; if (T.ra > .06) { T.ra = 0; T.rec.push({ t, on: S.singing, f, v: S.singV }); }
      if (T.ph && T.j < T.ph.length) { const n = T.ph[T.j], e = Math.abs(p - O.tune.p(n.n)); near = O.smooth(.16, .05, e); if (S.singing && e < O.opt.oido) T.hold += dt; else T.hold = Math.max(0, T.hold - dt * .7); T.hint += dt; if (T.hold > .3) { T.hold = 0; T.j++; T.hint = 0; O.fx.note({ d: 1.1 }, O.audio.now, n.x, n.y); S.glitch = Math.max(S.glitch, .16); if (navigator.vibrate) navigator.vibrate(18); } }
    }
    this.near = near; O.mouth.set(S.singing, S.singN, S.singV, near);
  }
};
