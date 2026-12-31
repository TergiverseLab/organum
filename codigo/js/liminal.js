/* EL AIRE QUE NO SUENA. Un órgano es sobre todo aire callado, y ese aire ha hecho
   pasillos. Cada corredor es un tubo por dentro y tiene su nota. Del techo cae una;
   si sales por el corredor que la repite, avanzas. Si no, vuelves a la misma sala. */
O.lim = {
  on: false, X: 300, idx: 0, need: 4, door: new THREE.Vector3(14.6, 0, 28),
  init() {
    const { Bag, at, boxG: box, cyl } = O, sc = this.scene = new THREE.Scene(), X = this.X, H = 2.9; this.rooms = [];
    const shell = (B, kw, kf) => { const w = (x, z, sx, sz, y = H / 2, h = H) => B.add(box, at(X + x, y, z, 0, 0, 0, sx, h, sz), kw, .8), f = (x, z, sx, sz) => { B.add(new THREE.PlaneGeometry(sx, sz, 2, 2), at(X + x, 0, z, -Math.PI / 2), kf, .7); B.add(new THREE.PlaneGeometry(sx, sz, 2, 2), at(X + x, H, z, Math.PI / 2), 13, .8); }, lamp = (x, z, a) => B.add(box, at(X + x, H - .02, z, 0, a, 0, .32, .05, 1.5), 7, 2.6);
      f(0, 0, 10, 10); for (const [dx, dz] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) { const c = 9, a = dx ? Math.PI / 2 : 0; f(dx * c, dz * c, dx ? 8 : 2.2, dx ? 2.2 : 8); for (const s of [-1, 1]) { if (dx) { w(dx * 5.1, s * 3.05, .2, 3.9); w(dx * c, s * 1.2, 8, .2); } else { w(s * 3.05, dz * 5.1, 3.9, .2); w(s * 1.2, dz * c, .2, 8); } } w(dx * 5.1, dz * 5.1, dx ? .2 : 2.2, dx ? 2.2 : .2, 2.6, .6); if (dz === 1) w(0, 13, 2.4, .2); lamp(dx * 7, dz * 7, a); lamp(dx * 11, dz * 11, a); }
      for (const x of [-2.6, 2.6]) for (const z of [-2.4, 2.4]) lamp(x, z, 0); };
    const mk = (kw, kf, extra) => { const B = new Bag(); shell(B, kw, kf); extra(B, (g, x, y, z, k, a, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => B.add(g, at(X + x, y, z, rx, ry, rz, sx, sy, sz), k, a)); const m = new THREE.Mesh(B.geo(), O.world.mat()); m.visible = false; sc.add(m); this.rooms.push(m); }, R = O.rng(31);
    mk(10, 12, (B, p) => { for (const [x, z] of [[-3.4, -3.4], [3.4, -3.4], [3.4, 3.2]]) { p(box, x, .74, z, 1, .7, 0, 0, 0, 1.6, .06, .8); for (const s of [-1, 1]) p(box, x + s * .7, .37, z, 1, .5, 0, 0, 0, .06, .74, .7); p(box, x, 1.05, z, 1, .3, 0, .3, 0, .5, .42, .08); p(new THREE.PlaneGeometry(.42, .34), x + .02, 1.05, z + .05, 7, 1.4, 0, .3); } p(box, -4.2, .45, 3.6, 1, .6, 0, 0, 0, .6, .1, .6); p(box, -4.2, .8, 3.88, 1, .6, 0, 0, 0, .6, .7, .06); });
    mk(11, 11, (B, p) => { p(new THREE.PlaneGeometry(6, 6), 0, .03, 0, 14, 1, -Math.PI / 2); for (const s of [-1, 1]) { p(box, s * 3.1, .12, 0, 11, 1, 0, 0, 0, .25, .24, 6.4); p(box, 0, .12, s * 3.1, 11, 1, 0, 0, 0, 6.4, .24, .25); } for (const s of [-1, 1]) for (const t of [-1, 1]) p(cyl(.32, .32, 9), s * 3.8, 1.45, t * 3.8, 11, 1, 0, 0, 0, 1, 2.9, 1); });
    mk(10, 12, (B, p) => { for (const s of [-1, 1]) for (const z of [-3, 3]) { p(box, s * 4.95, 1.05, z, 1, .45, 0, 0, 0, .1, 2.1, .95); p(new THREE.SphereGeometry(.05, 6, 5), s * 4.85, 1, z + .35, 1, 1.6); p(box, s * 4.88, .02, z, 7, 1.6, 0, 0, 0, .06, .03, .9); } p(box, 0, .22, 3.6, 0, 1.1, 0, .4, 0, .5, .44, .5); for (let i = 0; i < 3; i++) p(new THREE.SphereGeometry(.12, 7, 5), -.1 + i * .1, .5, 3.6, 5, 1.2); });
    mk(10, 12, (B, p) => { p(box, 3.2, .32, 2.6, 0, 1, 0, 0, 0, 1.5, .44, 2.6); p(box, 3.2, .6, 3.5, 0, 1.6, 0, 0, 0, 1, .16, .5); p(box, 3.2, .57, 2.1, 0, 1.3, .03, 0, .02, 1.55, .08, 1.7); p(box, -3.6, .7, -3.6, 1, .5, 0, .5, 0, 1.6, .06, .8); p(box, -3.6, 1.1, -3.7, 1, .3, 0, .5, 0, .8, .6, .07); p(new THREE.PlaneGeometry(.72, .52), -3.57, 1.1, -3.65, 7, 2.2, 0, .5); for (let i = 0; i < 16; i++) p(box, (R() - .5) * 8, .06, (R() - .5) * 8, 1, .5 + R(), R(), R() * 3, 0, .1, .2, .1); p(box, -4.93, 1.5, 3, 7, 3, 0, 0, 0, .04, 1.5, 1.9); for (let i = 0; i < 13; i++) p(box, -4.88, .82 + i * .115, 3, 1, .8, 0, 0, .35, .05, .085, 1.95); });
    O.ui.add({ pos: this.door, r: 2.4, label: () => 'abrir la puerta de la limpieza', use: () => this.enter(), if: () => !this.on });
    const V = (x, z) => new THREE.Vector3(X + x, 0, z); O.ui.add({ pos: V(3.2, 2.2), r: 2.4, label: () => 'mirar la cama', use: () => O.ui.talk(O.lines.cama, O.lines.cama, null, { x: X, z: 0 }), if: () => this.on && this.v === 3 }); O.ui.add({ pos: V(-4.7, 3), r: 2.2, label: () => 'tocar la persiana', use: () => O.ui.talk(O.lines.persiana, O.lines.persiana, null, { x: X, z: 0 }), if: () => this.on && this.v === 3 });
    // la puerta, en la iglesia
    const D = new Bag(), q = this.door; D.add(new THREE.PlaneGeometry(1.05, 2.1), at(q.x + .5, 1.05, q.z, 0, -Math.PI / 2, 0), 7, 2.8); for (const s of [-1, 1]) D.add(box, at(q.x + .48, 1.05, q.z + s * .58, 0, 0, 0, .12, 2.2, .1), 1, 1); D.add(box, at(q.x + .48, 2.18, q.z, 0, 0, 0, .12, .1, 1.26), 1, 1); D.add(box, at(q.x + .3, .35, q.z - 1.1, 0, .3, 0, .4, .5, .4), 1, .9); D.add(box, at(q.x + .3, 1, q.z - 1.1, .15, 0, .1, .04, 1.4, .04), 1, 1); O.world.scene.add(new THREE.Mesh(D.geo(), O.world.mat()));
  },
  enter() {
    const P = O.player, A = O.audio, c = A.ctx, { G, osc } = O.synth; this.back = [P.x, P.z, P.yaw]; this.on = true; this.idx = 0; this.v = 0; P.x = this.X; P.z = 8; P.yaw = 0; O.s.glitch = 1; O.voices.slam(A.now, .5); this.song = [...(O.rite.phrase || [])].map(n => n.n); while (this.song.length < this.need) this.song.push(6 + Math.random() * 18 | 0);
    if (!this.ex) { this.ex = [[0, -9], [-9, 0], [9, 0]].map(([x, z]) => { const p = A.panner(this.X + x, 1.5, z, 2.2, 1.5), g = G(c, 0, p); p.connect(A.master); p.connect(G(c, .25, A.verb)); return { g, o: [['flauta', 1, .8], ['principal', 1, .3]].map(([w, r, v]) => osc(c, w, 100, G(c, v, g), c.currentTime)) }; }); this.tubeG = G(c, 0, A.master); osc(c, 'red', 100, this.tubeG, c.currentTime); osc(c, 'red', 100.4, G(c, .7, this.tubeG), c.currentTime); }
    A.to(this.tubeG.gain, .02, .5); this.set();
  },
  set() { // sala nueva: tres notas, una buena
    const last = this.idx >= this.need; this.v = last ? 3 : this.idx % 3; this.rooms.forEach((m, i) => m.visible = i === this.v); this.ok = Math.random() * 3 | 0; const n = this.song[this.idx % this.song.length]; this.n = n; const used = [n];
    this.ex.forEach((e, i) => { let k = n; if (i !== this.ok) { do k = 6 + Math.random() * 22 | 0; while (used.some(u => Math.abs(O.tune.p(u) - O.tune.p(k)) < .16)); used.push(k); } e.o.forEach(o => O.audio.to(o.frequency, 25 * k, .02)); O.audio.to(e.g.gain, last ? 0 : .17, .3); }); this.call = .8;
  },
  leave(home = true) { const A = O.audio; this.on = false; this.ex.forEach(e => A.to(e.g.gain, 0, .1)); A.to(this.tubeG.gain, 0, .2); O.s.glitch = 1; if (home) { [O.player.x, O.player.z, O.player.yaw] = this.back; O.player.yaw += Math.PI; O.player.x -= 1.2; } },
  // cuerpo dentro de la cruz de pasillos
  inside(x, z) { const m = .32; return (Math.abs(x) < 5 - m && Math.abs(z) < 5 - m) || (Math.abs(x) < 1.1 - m && z > -13.5 && z < 12.6) || (Math.abs(z) < 1.1 - m && Math.abs(x) < 13.5); },
  clamp(P, ox, oz) {
    let x = P.x - this.X, z = P.z; ox -= this.X; if (!this.inside(x, z)) { if (this.inside(x, oz)) z = oz; else if (this.inside(ox, z)) x = ox; else { x = ox; z = oz; } } P.x = x + this.X; P.z = z;
    const e = z < -12 ? 0 : x < -12 ? 1 : x > 12 ? 2 : -1; if (e < 0) return; if (this.v === 3) { this.leave(); return; }
    P.yaw += e === 1 ? -Math.PI / 2 : e === 2 ? Math.PI / 2 : 0; P.x = this.X; P.z = 11.6; const good = e === this.ok; O.voices.slam(O.audio.now, good ? .35 : .12); O.s.glitch = good ? .5 : .2; if (good) this.idx++; this.miss = !good; this.set();
  },
  update(dt) { if (!this.on || O.ui.on) return; this.call -= dt; if (this.call < 0 && this.v !== 3) { this.call = 5.5; O.voices.pipe({ d: 1.5, f: 25 * this.n, v: .4 }, O.audio.now + .05, this.X, 3, { gain: .5, z: O.player.z - 1 }); } }
};
