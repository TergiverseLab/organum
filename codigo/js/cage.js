/* RETÍCULO. Un dungeon crawler sin colisiones: aquí las paredes se atraviesan,
   y atravesarlas es jugar. Cada muro es un átomo con su nota; al cruzarlo te lo
   llevas puesto. La fórmula que hay que montar es el último pensamiento del órgano.
   El siguiente átomo late y SUENA desde donde está: se navega de oído. */
O.cage = {
  on: false, notes: [6, 9, 11, 14, 17], mix: 0, cool: 0, bleed: 0, visits: 0, n: 32, wrong: 0, hit: 0, bonds: [],
  init() {
    const n = this.n; this.d = new Uint8Array(n * n * 4); this.tex = new THREE.DataTexture(this.d, n, n); this.tex.wrapS = this.tex.wrapT = THREE.RepeatWrapping;
    this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const U = O.world.U, v = value => ({ value });
    this.u = { ...U, uRes: v(new THREE.Vector2()), uPos: v(new THREE.Vector3(1.5, 1.45, 1.5)), uDir: v(new THREE.Vector2(0, 1)), uFov: v(.85), uNext: v(1), uHit: v(0), uRot: v(0), uMap: v(this.tex) };
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: O.post.vs, fragmentShader: O.glsl.common + O.glsl.cage, depthTest: false })); q.frustumCulled = false; this.scene.add(q); this.make();
  },
  i(x, y) { const n = this.n; return (((y % n) + n) % n * n + ((x % n) + n) % n) * 4; },
  make() { // laberinto toroidal; el tipo de átomo cristaliza por regiones
    const n = this.n, d = this.d, R = O.rand; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = this.i(x, y); d[k] = 1; d[k + 1] = 235; d[k + 2] = 0; d[k + 3] = 255; }
    const seeds = [...Array(26)].map((_, i) => [R() * n, R() * n, 1 + i % 5]); const tor = (a, b) => { const q = Math.abs(a - b); return Math.min(q, n - q); };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let b = 99, t = 1; for (const s of seeds) { const q = tor(x, s[0]) + tor(y, s[1]); if (q < b) { b = q; t = s[2]; } } d[this.i(x, y)] = Math.round(t * 255 / 8); }
    const st = [[1, 1]], done = new Set(['1,1']), open = (x, y) => { d[this.i(x, y)] = 0; }; open(1, 1);
    while (st.length) { const [x, y] = st[st.length - 1], o = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(q => [(x + q[0] + n) % n, (y + q[1] + n) % n, q]).filter(q => !done.has(q[0] + ',' + q[1])); if (!o.length) { st.pop(); continue; } const [a, b, q] = o[R() * o.length | 0]; open(x + q[0] / 2, y + q[1] / 2); open(a, b); done.add(a + ',' + b); st.push([a, b]); }
    for (let i = 0; i < 40; i++) open(R() * n | 0, R() * n | 0); this.tex.needsUpdate = true;
  },
  type(x, y) { return Math.round(this.d[this.i(x, y)] / 255 * 8); },
  enter(sheet) {
    this.on = true; this.sheet = sheet; this.visits++; this.wrong = 0; this.bonds = []; this.idx = 0; this.make(); this.x = this.y = 1; this.dir = 0; this.px = this.py = 1.5; this.a = 0; this.busy = 0; this.time = 0; this.spin = 0;
    // fórmula: notas del último pensamiento -> tipos de átomo
    const ph = O.rite.phrase || [{ n: 6 }, { n: 9 }, { n: 12 }]; this.notes = [6, 9, 11, 14, 17].map(n => n); const len = Math.min(5, 2 + this.visits); this.goal = []; for (let i = 0; i < len; i++) { let t = 1 + Math.round(ph[i % ph.length].n) % 5; if (t === this.goal[i - 1]) t = 1 + t % 5; this.goal.push(t); }
    const A = O.audio, c = A.ctx, { G, BQ, osc } = O.synth; O.s.glitch = 1; O.s.freeze = true; setTimeout(() => O.s.freeze = false, 700); O.voices.slam(c.currentTime, .8); O.canon.bend(.5);
    // el universo de al lado: todo lo de fuera pasa por un agujero
    if (!this.lp) { this.pan = A.panner(0, 1, 0, 1.6, 1.3); this.pan.connect(A.master); this.pan.connect(G(c, .5, A.metal)); this.pg = G(c, 0, this.pan); this.po = osc(c, 'lleno', 100, this.pg, c.currentTime); this.po2 = osc(c, 'glotis', 50, G(c, .3, this.pg), c.currentTime); const l = this.trem = c.createOscillator(); l.type = 'square'; l.frequency.value = 4; this.tg = G(c, 0, this.pg.gain); l.connect(this.tg); l.start(); this.lp = 1; }
    A.to(A.organBus.gain, .12, .3); A.to(A.kidBus.gain, .12, .3); A.to(A.canonBus.gain, .12, .3);
  },
  leave(ok) {
    this.on = false; this.cool = 6; this.hit = 0; const A = O.audio, s = this.sheet; s.used = true; O.s.glitch = 1; A.to(this.pg.gain, 0, .1); A.to(this.tg.gain, 0, .1); if (s.g) { A.to(s.g.gain, 0, .3); A.to(s.r.gain, 0, .3); }
    A.to(A.organBus.gain, .85, .6); A.to(A.kidBus.gain, .62, .6); O.canon.bend(1); O.canon.balance(); O.voices.slam(A.now, 1);
    if (ok) { // la molécula montada pasa a formar parte de la composición
      this.bleed = Math.min(.07, this.bleed + .018); O.rite.know += .12; const notes = this.goal.map((t, i) => ({ t: i * .32, d: .26, f: 25 * this.notes[t - 1] * 2, v: i / this.goal.length }));
      O.canon.render(notes, { crush: 7, vd: 0, step: 1, att: .01, rel: .05, port: .01, miss: 0 }, 3.3).then(b => { const p = s.m.position; O.canon.add(b, notes, { x: p.x, z: p.z }, 1); });
      O.text.say(['HAS SALIDO POR DONDE NO ENTRASTE.', 'ALGO DE ALLÍ SE HA QUEDADO EN LA PARED.', 'LA SÁBANA ERA LA PIEL DE UNA NOTA.', 'AHORA TAMBIÉN TE FALTA UN ÁTOMO.'][(this.visits - 1) % 4], 5, 1);
    } else { const R = Math.random; O.player.x = (R() - .5) * 14; O.player.z = 6 + R() * 24; O.player.yaw = R() * 6.28; } // te escupe en cualquier parte
  },
  bell(type, t, g = .3, far) {
    const A = O.audio, c = A.ctx, { G } = O.synth, f = 25 * this.notes[type - 1], e = G(c, 0, A.master); e.connect(G(c, .8, A.verb)); e.connect(G(c, .5, A.metal));
    [[1, 1.41, 3], [2, 3.53, 1.2]].forEach(([r, m, I], i) => { const o = c.createOscillator(), q = c.createOscillator(), qg = G(c, 0, o.frequency); o.frequency.value = f * r; q.frequency.value = f * r * m; qg.gain.setValueAtTime(f * I, t); qg.gain.exponentialRampToValueAtTime(1, t + .9); q.connect(qg); o.connect(G(c, i ? .4 : 1, e)); o.start(t); q.start(t); o.stop(t + 2); q.stop(t + 2); });
    e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(.001, t + 1.8);
  },
  blip(f, t, g) { const c = O.audio.ctx, { G } = O.synth, o = c.createOscillator(), e = G(c, 0, O.audio.metal); o.type = 'square'; o.frequency.value = f; e.gain.setValueAtTime(g, t); e.gain.linearRampToValueAtTime(0, t + .025); o.connect(e); o.start(t); o.stop(t + .03); },
  poke(v) { // avería local: reescribe la celda que tienes delante
    const dx = [0, 1, 0, -1][this.dir], dy = [1, 0, -1, 0][this.dir], x = this.x + dx, y = this.y + dy, k = this.i(x, y); const t = (v | 0) % 6; this.d[k] = Math.round(t * 255 / 8); this.d[k + 2] = 255; this.tex.needsUpdate = true; if (t) this.bell(t, O.audio.now, .12); O.s.glitch = Math.max(O.s.glitch, .3); O.memory.poke(x * 2, y * 2, v * 9 & 255);
  },
  scramble(r) { const n = this.n; for (let k = 0; k < r * 14; k++) { const x = this.x + (Math.random() * 14 - 7 | 0), y = this.y + (Math.random() * 14 - 7 | 0), a = this.i(x, y), b = this.i(x + 1 + (Math.random() * 3 | 0), y); [this.d[a], this.d[b]] = [this.d[b], this.d[a]]; this.d[a + 2] = 255; } this.tex.needsUpdate = true; },
  move(fw, turn) {
    if (this.busy > 0) return; if (turn) { this.dir = (this.dir + turn + 4) % 4; this.a += turn * Math.PI / 2; this.busy = .24; this.blip(90 + this.dir * 40, O.audio.now, .1); return; }
    const dx = [0, 1, 0, -1][this.dir] * fw, dy = [1, 0, -1, 0][this.dir] * fw; this.x += dx; this.y += dy; this.busy = .3; const t = this.type(this.x, this.y), now = O.audio.now; O.voices.step();
    if (!t) return; this.hit = .001; const ok = t === this.goal[this.idx]; this.bell(t, now + .12, ok ? .42 : .2);
    if (ok) { this.bonds.push(t); this.idx++; const k = this.i(this.x, this.y); this.d[k] = 0; this.tex.needsUpdate = true; O.s.glitch = .55; if (navigator.vibrate) navigator.vibrate(30); if (this.idx === this.goal.length) { this.done = 1.6; this.goal.forEach((g, i) => this.bell(g, now + .35 + i * .13, .35)); } }
    else { this.wrong++; if (this.bonds.length) { this.bonds.pop(); this.idx--; } this.scramble(3 + this.wrong); O.s.glitch = 1; this.spin += (Math.random() < .5 ? -1 : 1) * Math.PI / 2 * (this.wrong % 2); if (this.wrong > 8) this.done = -.8; }
  },
  update(dt) {
    this.cool -= dt; this.mix = O.damp(this.mix, this.on ? 1 : 0, this.on ? 2.2 : 3.5, dt); if (!this.on) return;
    const S = O.s, u = this.u, I = O.input; this.busy -= dt; this.time += dt;
    if (this.done) { const s = Math.sign(this.done); this.done -= s * dt; S.glitch = Math.max(S.glitch, .8); u.uFov.value += dt * 1.4; if (this.done * s <= 0) { this.done = 0; u.uFov.value = .85; this.leave(s > 0); return; } }
    else { const m = I.move(); if (Math.abs(m.y) > .45) this.move(Math.sign(m.y), 0); else if (Math.abs(m.x) > .45) this.move(0, -Math.sign(m.x)); const t = I.turn(); if (t) this.move(0, -t); }
    if (this.hit) { this.hit += dt * .8; if (this.hit > 1) this.hit = 0; }
    this.px = O.damp(this.px, this.x + .5, 11, dt); this.py = O.damp(this.py, this.y + .5, 11, dt); this.aa = O.damp(this.aa ?? 0, this.a, 11, dt); u.uRot.value = O.damp(u.uRot.value, this.spin, 3, dt);
    u.uPos.value.set(this.px, 1.45 + .05 * Math.sin(S.t * 1.3), this.py); u.uDir.value.set(Math.sin(this.aa), Math.cos(this.aa)); u.uNext.value = this.goal[this.idx] || 9;
    for (let i = 2; i < this.d.length; i += 4) if (this.d[i]) this.d[i] = Math.max(0, this.d[i] - dt * 200); this.tex.needsUpdate = true;
    if (S.singing && (this.sg = (this.sg || 0) + dt) > .28) { this.sg = 0; this.poke(1 + Math.floor(S.singP * 5.99)); } // cantar aquí es escribir materia
    // el átomo que falta llama desde el muro más cercano de su especie
    let best = 1e9, bx = 0, by = 0; for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (this.type(this.x + x, this.y + y) === this.goal[this.idx]) { const q = x * x + y * y; if (q < best) { best = q; bx = x; by = y; } }
    this.near = null; const A = O.audio, f = 25 * this.notes[(this.goal[this.idx] || 1) - 1], far = Math.min(8, Math.sqrt(best)); A.to(this.po.frequency, f, .05); A.to(this.po2.frequency, f / 2, .05); const g = best < 1e8 ? .16 : 0; A.to(this.pg.gain, g, .1); A.to(this.tg.gain, g * .9, .1); A.to(this.trem.frequency, 9 - far, .1);
    const c = Math.cos(this.aa), s = Math.sin(this.aa), side = -(bx * c - by * s), fw = bx * s + by * c, F = O.fwd, p = O.cam.position, _ = this.near = best < 1e8 ? { side, fw } : null, h = Math.hypot(F.x, F.z) || 1; A.place(this.pan, p.x + (F.x * fw - F.z * side) / h * .7, 1.5, p.z + (F.z * fw + F.x * side) / h * .7);
    if (Math.random() < dt * 9) this.blip(25 * this.notes[Math.random() * 5 | 0] * (2 + (Math.random() * 6 | 0)), A.now, .05 + .05 * this.wrong);
  }
};
