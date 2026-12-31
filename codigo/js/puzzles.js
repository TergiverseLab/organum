/* TRES ENCARGOS PARA QUE AMANEZCA. Luz: igualar dos zumbidos. Sello: contestar a
   la pared en sus huecos. Sueño: ser colchón. */
O.pz = {
  luz: false, sello: false, sueno: false, bed: new THREE.Vector3(-12.7, 0, 20), box: new THREE.Vector3(-14.6, 0, 4), wall: new THREE.Vector3(14.6, 0, 4), asked: false,
  name() { return this.nm || (this.nm = O.lines.names[Math.random() * O.lines.names.length | 0]); },
  count() { return this.luz + this.sello + this.sueno; },
  falta() { const f = [this.luz || 'la luz a cincuenta', this.sueno || 'una sábana dormida', this.sello || 'el sello de la pared'].filter(x => x !== true); return 'Falta ' + f.join(' y ') + '.'; },
  fx(k) { if (k === 'encargo') this.asked = true; if (k === 'tira') { O.cage.bell(3, O.audio.now, .3); O.s.glitch = .4; } const D = { seis: 'seis', girar: 'tira', acostar: 'cama', subir: 'persiana' }[k]; if (D) this.go6 = [1.2, D]; },
  got(k, t) { this[k] = true; O.voices.slam(O.audio.now, .9); O.s.glitch = .8; O.text.say(t, 5, 1); O.rite.know = Math.min(1, O.rite.know + .1); },
  init(scene) {
    const { Bag, at, boxG: box, cyl } = O, B = new Bag(), b = this.bed, bx = (x, y, z, w, h, d, k = 1, a = .8) => B.add(box, at(x, y, z, 0, 0, 0, w, h, d), k, a);
    for (const s of [-1, 1]) { bx(b.x + s * .62, .45, b.z - 1.1, .07, .9, .07); bx(b.x + s * .62, .65, b.z + 1.1, .07, 1.3, .07); bx(b.x + s * .6, .42, b.z, .06, .08, 2.2); } bx(b.x, .52, b.z, 1.15, .2, 2.1, 0, .9); bx(b.x, .68, b.z + .8, .8, .16, .42, 0, 1.5); for (let i = 0; i < 5; i++) bx(b.x - .46 + i * .23, .95, b.z + 1.1, .03, .6, .03); bx(b.x, 1.28, b.z + 1.1, 1.3, .05, .05);
    const q = this.box; bx(q.x - .5, 1.6, q.z, .3, 1.5, 1.1, 1, .7); bx(q.x - .33, 1.6, q.z, .04, 1.3, .9, 6); B.add(new THREE.PlaneGeometry(.6, .4), at(q.x - .3, 1.85, q.z, 0, Math.PI / 2, 0), 7, 2.4); for (let i = 0; i < 3; i++) B.add(cyl(.07, .07, 7), at(q.x - .28, 1.35, q.z - .25 + i * .25, 0, 0, Math.PI / 2, 1, .08, 1), 1, 1.4); for (let i = 0; i < 4; i++) B.add(box, at(q.x - .5, 4, q.z - .4 + i * .26, 0, 0, 0, .07, 3.4, .07), 1, .5);
    const w = this.wall; B.add(new THREE.TorusGeometry(.75, .1, 5, 12), at(w.x + .55, 1.6, w.z, 0, -Math.PI / 2, 0), 1, 1.3); B.add(new THREE.CircleGeometry(.7, 10), at(w.x + .56, 1.6, w.z, 0, -Math.PI / 2, 0), 6); for (let i = 0; i < 9; i++) B.add(box, at(w.x + .5, 1.6, w.z - .6 + i * .15, 0, 0, 0, .03, 1.2 * Math.sin((i + 1) / 10 * 3.14), .03), 1, 1);
    const M = this.mesh = new THREE.Mesh(B.geo(), O.world.mat()); scene.add(M);
    O.ui.add({ pos: this.box, r: 2.7, label: () => 'abrir el cuadro eléctrico', use: () => this.openLuz(), if: () => !this.luz }); O.ui.add({ pos: this.wall, r: 2.7, label: () => 'llamar a la pared', use: () => this.openWall(), if: () => !this.sello });
    for (const k of O.kids.list) O.ui.add({ pos: k.pos, r: 1.9, label: () => k.isPipe ? 'acercar la oreja' : 'hablar con ' + (k.i === 7 ? 'quien fuiste' : O.lines.kids[k.i].name.split(' ')[0]), use: () => { k.look = 'you'; const L = k.isPipe ? O.lines.pipe[k.i % 3] : O.lines.kids[k.i]; O.ui.talk(L, L, O.throats[k.i], k.pos); O.ui.end = () => { k.look = 'organ'; }; }, if: () => !O.rite.singer || O.rite.singer.who !== k });
    O.lines.vLilu = { crush: 10, up: 2, gain: .7 }; O.lines.vR1 = { crush: 8, up: 1.7, gain: .8 }; O.lines.vR2 = { crush: 8, up: 1.35, phone: 1, gain: .9 }; O.lines.vPeti = { oct: .5, breath: .35, dbl: .5, gain: 1, size: .72 };
  },
  panel(title, help, html) { const $ = O.ui.$; O.ui.open(); $('say').hidden = true; $('panel').hidden = false; $('ptitle').textContent = title; $('phelp').textContent = help; $('pbody').innerHTML = html; },
  leave(f) { const U = O.ui; U.end = () => { U.tick = U.pkey = null; f && f(); }; },
  /* LUZ. La figura gira tan deprisa como la diferencia entre tu dial y la red. */
  openLuz() {
    this.panel('El cuadro', 'Mueve el dial hasta que la figura se quede quieta y el zumbido deje de latir.', '<canvas id="lis" width="150" height="150"></canvas><input id="dial" type="range" min="46.5" max="53.5" step="0.02" value="' + (Math.random() < .5 ? 47.3 : 52.6) + '" aria-label="Dial">');
    const A = O.audio, c = A.ctx, { G } = O.synth, g = G(c, .0, A.master), o = [100, 100].map((f, i) => { const x = c.createOscillator(); x.type = i ? 'triangle' : 'sine'; x.frequency.value = f; x.connect(G(c, .5, g)); x.start(); return x; }), dial = document.getElementById('dial'), x = document.getElementById('lis').getContext('2d'); A.to(g.gain, .34, .1); let ph = 0, ok = 0; dial.focus();
    this.leave(() => { A.to(g.gain, 0, .05); o.forEach(q => q.stop(c.currentTime + .4)); });
    O.ui.pkey = k => { if (k === 'KeyA' || k === 'KeyD') { dial.value = +dial.value + (k === 'KeyD' ? .06 : -.06); } if (k === 'KeyE') O.ui.close(); };
    O.ui.tick = dt => { const f = +dial.value, d = f - 50; A.to(o[1].frequency, 2 * f, .03); ph += d * dt * 5; ok = Math.abs(d) < .07 ? ok + dt : 0; x.fillStyle = '#050505'; x.fillRect(0, 0, 150, 150); x.fillStyle = '#eceee9'; for (let i = 0; i < 700; i++) { const a = i / 700 * 6.2832; x.fillRect(75 + 64 * Math.sin(2 * a + ph) | 0, 75 + 64 * Math.sin(3 * a) | 0, 2, 2); } if (ok > 1.1) { O.ui.close(); this.got('luz', 'CINCUENTA JUSTOS. YA NO DUELE.'); } };
  },
  /* SELLO. Ocho pasos; ella golpea en unos, tú solo en los otros. Dos vueltas limpias. */
  openWall() {
    this.panel('La pared', 'Escucha la vuelta. Golpea solo donde ella se calla.', '<div id="steps">' + '<i></i>'.repeat(8) + '</div><button id="hit">golpear</button><p id="res"></p>');
    const A = O.audio, st = .34, pat = ['11011010', '10110110', '11010110'][Math.random() * 3 | 0], el = [...document.getElementById('steps').children], res = document.getElementById('res'); let t0 = A.now + .5, next = 0, hits = new Set(), clean = 0, bar = 0; const need = [...pat].map((c, i) => c === '0' ? i : -1).filter(i => i >= 0);
    const hit = () => { const q = Math.round((A.now - t0) / st - .12), i = ((q % 8) + 8) % 8; if (q < 0) return; hits.add(i); O.cage.bell(pat[i] === '0' ? 2 : 5, A.now, pat[i] === '0' ? .3 : .12); el[i].classList.add(pat[i] === '0' ? 'ok' : 'no'); if (navigator.vibrate) navigator.vibrate(20); };
    const b = document.getElementById('hit'); b.onpointerdown = e => { e.preventDefault(); hit(); }; b.focus(); this.muted = true; this.leave(() => { this.muted = false; }); O.ui.pkey = k => { if (k === 'Space' || k === 'Enter') hit(); else if (k === 'KeyE') O.ui.close(); };
    O.ui.tick = () => { while (t0 + next * st < A.now + .15) { const i = next % 8, t = t0 + next * st; if (pat[i] === '1') { const c = A.ctx, { G } = O.synth, o = c.createOscillator(), e = G(c, 0, A.master); e.connect(G(c, .3, A.verb)); o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(46, t + .1); e.gain.setValueAtTime(.8, t); e.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(e); o.start(t); o.stop(t + .32); } next++; }
      const q = Math.floor((A.now - t0) / st); if (q < 0) return; el.forEach((e, i) => e.classList.toggle('at', i === q % 8)); const bb = Math.floor(((A.now - t0) / st - .62) / 8); if (bb > bar) { bar = bb; const good = need.every(i => hits.has(i)) && hits.size === need.length; clean = good ? clean + 1 : 0; res.textContent = good ? (clean === 1 ? 'Otra vez igual.' : '') : hits.size ? 'No. Escúchala otra vez.' : ''; hits = new Set(); el.forEach(e => e.classList.remove('ok', 'no')); if (clean >= 2) { O.ui.close(); this.got('sello', 'LA PARED TE HA SELLADO LA MUÑECA.'); } } };
  },
  /* SUEÑO */
  sleep(dt) {
    if (this.sueno) return; const P = O.player, S = O.s, b = this.bed, d = Math.hypot(P.x - b.x, P.z - b.z); this.atBed = d < 3; if (!this.atBed || O.cage.on) { this.cand = null; return; }
    if (S.still < .35) return; const L = O.sheets.list; if (!this.cand || this.cand.used) this.cand = L.filter(s => !s.used && !s.high).sort((a, c) => a.m.position.distanceTo(b) - c.m.position.distanceTo(b))[0] || L.find(s => !s.used); const s = this.cand; if (!s) return;
    const p = s.m.position, dx = b.x - p.x, dz = b.z - p.z, l = Math.hypot(dx, dz) || 1, k = Math.min(1, dt * 2.3 / l); p.x += dx * k; p.z += dz * k; p.y += (1.9 - p.y) * dt * .8; s.v.set(0, 0, 0); if (l < .25 && p.y < 2.6) { s.used = true; s.u.uBed.value = .68; s.m.rotation.set(0, 0, 0); if (s.g) { O.audio.to(s.g.gain, 0, 1.5); O.audio.to(s.r.gain, 0, 1.5); } this.got('sueno', 'SE HA DORMIDO. NO RESPIRES.'); }
  },
  update(dt) { this.sleep(dt); if (this.go6) { this.go6[0] -= dt; if (this.go6[0] <= 0) { const k = this.go6[1]; this.go6 = null; O.ui.on && O.ui.close(); O.fin.start(k); if (k === 'seis') { O.rite.dayT = .42; O.rite.bird = 1; } } } }
};
