/* LA PLAZA. Fuera también es dentro: bloques con todas las ventanas despiertas,
   un puesto que gira, un reloj clavado en las 05:59 y Lilupeti esperando el tren. */
{
  const { Bag, at, boxG: box, cyl, beam } = O, V3 = THREE.Vector3;
  const F = { D: '110101101101110', U: '101101101101111', R: '110101110101101', M: '101111111101101', '0': '111101101101111', '5': '111100111001111', '9': '111101111001111', '6': '111100111101111', ':': '000010000010000' };
  const word = (B, s, x, y, z, k, alb = 2.2) => [...s].forEach((c, i) => [...F[c]].forEach((b, j) => b === '1' && B.add(box, at(x + (s.length / 2 - i - .5) * k * 4 - ((j % 3) - 1) * k, y + (2 - (j / 3 | 0)) * k, z, 0, 0, 0, k * .92, k * .92, .1), 7, alb)));
  O.plaza = {
    open: false, lilu: { pos: new V3(3.5, 0, 63), met: false, amp: 0 },
    init(scene) {
      const B = new Bag(), R = O.rng(559), bx = (x, y, z, w, h, d, k = 0, al = .6, ry = 0) => B.add(box, at(x, y, z, 0, ry, 0, w, h, d), k, al), G = this.g = new THREE.Group(); scene.add(G); G.visible = false;
      B.add(new THREE.PlaneGeometry(44, 40, 8, 8), at(0, -.02, 59, -Math.PI / 2), 0, .55);
      for (const [x, z, w, h, d, ry] of [[-18, 50, 6, 17, 20, 0], [18, 49, 6, 21, 18, 0], [-11, 73, 16, 14, 5, 0], [13, 74, 14, 19, 5, 0]]) { bx(x, h / 2, z, w, h, d, 0, .5, ry); // ventanas despiertas
        const side = Math.abs(x) > 15, n = side ? d / 2.4 | 0 : w / 2.4 | 0; for (let j = 0; j < h / 2.5 - 1; j++) for (let i = 0; i < n; i++) { const q = R(), u = (i - (n - 1) / 2) * 2.3, Y = 1.8 + j * 2.5, e = q < .55 ? 2.4 : .5; if (q > .9) continue; const m = side ? at(x - Math.sign(x) * (w / 2 + .03), Y, z + u, 0, -Math.sign(x) * Math.PI / 2, 0) : at(x + u, Y, z - d / 2 - .03, 0, Math.PI, 0); B.add(new THREE.PlaneGeometry(1.1, 1.3), m, 7, e); if (q < .3) B.add(box, m.clone().multiply(at(0, .35 - R() * .3, .04, 0, 0, 0, 1.12, .5, .03)), 1, .5); if (q < .1) B.add(new THREE.SphereGeometry(.2, 6, 5), m.clone().multiply(at(.1, -.35, .06)), 6); } }
      // viaducto
      for (let x = -20; x <= 20; x += 8) bx(x, 4, 69, 1, 8, 1.4); bx(0, 8.3, 69, 46, .6, 3.4, 0, .5); for (const z of [67.5, 70.5]) bx(0, 9.1, z, 46, .08, .08, 1, .9);
      // farola y banco
      B.add(cyl(.07, .1, 6), at(5, 2.6, 60, 0, 0, 0, 1, 5.2, 1), 1, .9); B.add(box, beam(5, 5.2, 60, 3.7, 5.5, 60, .08), 1, .9); B.add(new THREE.SphereGeometry(.28, 7, 5), at(3.6, 5.35, 60), 7, 3); bx(1.2, .5, 61.4, 2.4, .1, .6, 1, .7); bx(1.2, .25, 61.4, 2, .5, .1, 1, .5);
      // el puesto: abierto de noche, y de día también es de noche
      bx(-6, .6, 54, 4, 1.2, .3, 1, .8); bx(-6, 1.6, 56.4, 4.4, 3.2, .2, 0, .5); for (const s of [-1, 1]) bx(-6 + s * 2.1, 1.6, 55.2, .2, 3.2, 2.6, 0, .5); B.add(box, at(-6, 3.35, 54.7, .12, 0, 0, 4.9, .14, 4), 1, .8); bx(-6, 1.26, 54, 4.3, .1, .7, 1, 1.1); bx(-6, 2.2, 56.2, 3.4, .5, .05, 7, 2.6); word(B, 'DURUM', -6, 4.1, 53.6, .16, 3);
      G.add(...B.meshes(O.world.mat(), 9));
      const D = new Bag(); D.add(new THREE.LatheGeometry([[.05, 0], [.24, .05], [.34, .4], [.46, .8], [.5, 1.05], [.4, 1.2], [.05, 1.25]].map(p => new THREE.Vector2(...p)), 9), at(0, 0, 0), 0, 1.5).add(cyl(.02, .02, 5), at(0, .6, 0, 0, 0, 0, 1, 1.7, 1), 1, 1.2); for (let i = 0; i < 26; i++) { const a = R() * 6.3, y = .1 + R() * .95, r = .3 + y * .2; D.add(box, at(Math.cos(a) * r, y, Math.sin(a) * r, 0, -a, R(), .07, .1, .24), 0, 1.1 + R()); }
      this.doner = new THREE.Mesh(D.geo(), O.world.mat()); this.doner.position.set(-5.2, 1.35, 55); G.add(this.doner);
      // reloj: dos juegos de cifras, uno de ellos sin estrenar
      const C = new Bag(); C.add(box, at(0, 11.4, 69.6, 0, 0, 0, 6.6, 2.6, .5), 6); this.c0 = new Bag(); word(this.c0, '05:59', 0, 11.4, 69.25, .3, 3); this.c1 = new Bag(); word(this.c1, '06:00', 0, 11.4, 69.25, .3, 3); this.c0 = new THREE.Mesh(this.c0.geo(), O.world.mat()); this.c1 = new THREE.Mesh(this.c1.geo(), O.world.mat()); this.c1.visible = false; G.add(new THREE.Mesh(C.geo(), O.world.mat()), this.c0, this.c1);
      // tren
      const T = new Bag(); for (let c = 0; c < 3; c++) { T.add(box, at(c * 9, 10, 69, 0, 0, 0, 8.6, 2.6, 2.4), 1, .6); for (let i = 0; i < 6; i++) T.add(new THREE.PlaneGeometry(1, .9), at(c * 9 - 3.3 + i * 1.3, 10.3, 67.78, 0, Math.PI, 0), 7, 2.4); } this.train = new THREE.Mesh(T.geo(), O.world.mat()); this.train.position.x = -80; this.trainT = 99; G.add(this.train);
      // sol a rodajas, guardado bajo el horizonte
      const s = new Bag(); for (let i = 0; i < 13; i++) { const y = -11 + i * 1.8, h = .5 + 1.2 * i / 12, w = 2 * Math.sqrt(Math.max(0, 121 - (y + h / 2) ** 2)); s.add(new THREE.PlaneGeometry(w, h), at(0, y, 0, 0, Math.PI, 0), 7, 4); } this.sun = new THREE.Mesh(s.geo(), O.world.mat()); this.sun.position.set(0, -14, 82); G.add(this.sun);
      this.body(G);
      O.ui.add({ pos: this.lilu.pos, r: 4.4, label: () => this.lilu.met ? 'hablar con Lilupeti' : 'saludar', use: () => { const k = O.pz.count(), L = O.lines.lilu, l = this.lilu; O.ui.talk(k === 3 ? L.all : l.met ? L.some(k) : L.first, { name: 'Lilupeti' }, null, l.pos); l.met = true; }, if: () => this.lilu.near });
      O.ui.add({ pos: new V3(-6, 0, 54), r: 3.4, label: () => 'pedir en el puesto', use: () => O.ui.talk(O.lines.puesto, { name: 'El puesto' }, null, { x: -6, z: 54 }) });
      // dos ratas; la cola es de cuchilla
      this.rats = [-1, 1].map(k => { const r = new Bag(), f = (g, m, q = 5, a = .5) => r.add(g, m, q, a), ball = new THREE.SphereGeometry(1, 7, 5);
        f(ball, at(0, .3, 0, .5, 0, 0, .17, .27, .19), 5, k > 0 ? .75 : .3); f(new THREE.ConeGeometry(.12, .34, 6), at(0, .6, .2, 1.45, 0, 0), 5, k > 0 ? .75 : .3); f(ball, at(0, .59, .05, 0, 0, 0, .12, .12, .13), 5, k > 0 ? .75 : .3); f(ball, at(0, .585, .37, 0, 0, 0, .025, .025, .025), 6);
        for (const s of [-1, 1]) { f(ball, at(s * .11, .73, .02, 0, 0, 0, .085, .09, .02), 5, 1); f(ball, at(s * .06, .63, .17, 0, 0, 0, .02, .022, .015), 7, 3); f(box, at(s * .13, .4, .17, .9, 0, 0, .05, .22, .05), 5, .6); f(box, at(s * .11, .05, .06, 0, 0, 0, .08, .08, .24), 5, .6); }
        f(box, at(0, .35, .16, -.2, 0, 0, .22, .3, .02), 5, 1.2); let p = [0, .12, -.15]; for (let i = 1; i < 7; i++) { const q = [Math.sin(i * .9) * .05, .12 + i * i * .022, -.15 - i * .13]; f(box, beam(...p, ...q, .035), 1, 1.2); p = q; }
        f(box, at(p[0], p[1] + .12, p[2] - .22, .55, 0, 0, .014, .24, .6), 1, 3.4); f(box, at(p[0], p[1] + .02, p[2] - .17, .55, 0, 0, .01, .03, .62), 7, 3);
        const m = new THREE.Mesh(r.geo(), O.world.mat({ uAmp: { value: .8 } })); m.position.set(-5.2 + k * 1.25, 1.31, 55); this.g.add(m); return m; });
    },
    /* Lilupeti: usa los mismos huesos que los chicos, a otra escala. Peti es lo alto. Lilu asoma del bolsillo. */
    body(G) {
      const B = new Bag(), f = (g, m, k = 5, a = .5, b = 0) => B.add(g, m, k, a, b), ball = new THREE.SphereGeometry(1, 8, 6), tube = (a, b, r) => beam(...a, ...b, r);
      for (const s of [-1, 1]) { const l = s > 0 ? 1 : 2, a = s > 0 ? 3 : 4; f(box, at(s * .09, .03, .05, 0, s * .2, 0, .1, .06, .26), 5, .25, l); f(box, tube([s * .08, .72, 0], [s * .09, .05, 0], .075), 5, .85, l); f(box, at(s * .09, .1, 0, 0, 0, 0, .1, .04, .1), 5, .3, l);
        f(box, tube([s * .13, 1.2, 0], [s * .2, .7, .03], .045), 5, .28, a); f(box, tube([s * .2, .7, .03], [s * .17, .16, .1], .038), 5, .28, a); for (let i = -1; i < 2; i++) f(box, tube([s * .17, .17, .1], [s * .17 + i * .035, .05, .13], .014), 5, 1, a); }
      f(cyl(.12, .15, 7), at(0, .82, 0, 0, 0, 0, 1, .34, .8), 5, .9); f(cyl(.1, .12, 7), at(0, 1.09, 0, 0, 0, 0, 1, .26, .8), 5, .28); // cuerpo y peto
      f(box, at(0, 1.04, .095, -.06, 0, 0, .19, .2, .02), 5, .95); for (const s of [-1, 1]) { f(box, tube([s * .08, 1.13, .1], [s * .07, 1.24, 0], .025), 5, .95); f(box, tube([s * .07, 1.24, 0], [s * .06, .95, -.12], .025), 5, .95); f(ball, at(s * .08, 1.12, .112, 0, 0, 0, .014, .014, .01), 6); }
      f(box, at(0, .99, .125, -.06, 0, 0, .13, .1, .03), 5, .7); // bolsillo con inquilina
      f(ball, at(0, 1.065, .13, 0, 0, 0, .05, .045, .04), 5, 1.2); for (const s of [-1, 1]) { f(ball, at(s * .018, 1.07, .168, 0, 0, 0, .009, .013, .006), 6); f(box, at(s * .035, 1.02, .15, 0, 0, 0, .016, .03, .02), 5, 1.2); f(new THREE.ConeGeometry(1, 1, 5), at(s * .035, 1.115, .125, 0, 0, -s * .3, .012, .06, .01), 5, 1.1); }
      f(cyl(.025, .035, 6), at(0, 1.29, .01, 0, 0, 0, 1, .18, 1), 5, 1, 0); // cabeza de Peti: luna larga, dos puntos y una raya que no acaba
      f(ball, at(0, 1.47, .02, .1, 0, 0, .115, .17, .1), 5, 1.1, 5); for (const s of [-1, 1]) f(ball, at(s * .045, 1.5, .112, 0, 0, 0, .017, .02, .014), 6, 0, 5); f(box, at(0, 1.4, .108, .2, 0, 0, .13, .012, .024), 6, 0, 5); f(box, tube([.02, 1.63, 0], [.1, 1.74, -.03], .012), 5, 1, 5); f(ball, at(.1, 1.75, -.03, 0, 0, 0, .022, .022, .022), 7, 3, 5);
      const m = this.lilu.mesh = new THREE.Mesh(B.geo(), O.world.mat({ uPose: { value: new THREE.Vector4() }, uHead: { value: new THREE.Vector4() } }, null, { KID: 1 })); m.scale.setScalar(2.05); m.position.copy(this.lilu.pos); m.rotation.y = Math.PI; G.add(m); this.lilu.step = 0;
    },
    unlock() { if (this.open) return; this.open = true; O.world.door.visible = false; O.life.porton(O.audio.now + .05); O.text.say('SE HA ABIERTO LO DE ATRÁS.', 5, 1); },
    update(dt) {
      const S = O.s, P = O.player, L = this.lilu, out = P.z > 38.4, A = O.audio; S.out = O.damp(S.out || 0, out ? 1 : 0, 2.5, dt); this.g.visible = this.open || S.end === 'tacet'; if (O.lim.on) this.g.visible = false; if (!this.g.visible) return;
      this.doner.rotation.y += dt * 1.1; const T0 = Math.floor(S.t * 12) / 12; this.rats.forEach((r, i) => { const c = Math.sin(T0 * 3.4 + i * 3.14); r.rotation.y = (i ? -1.57 : 1.57) + Math.PI + c * .75; r.position.y = 1.31 + Math.abs(c) * .05; if (c > .97 && !r.hit) { r.hit = 1; if (out) O.voices.cut(A.now, .12, -5.2, 55); } if (c < 0) r.hit = 0; }); this.trainT += dt; this.train.position.x = this.trainT < 13 ? -62 + this.trainT * 9.5 : -80;
      if (!O.cage.on && !S.end) { const k = 1 - S.out * .72; A.to(A.organBus.gain, .85 * k, .3); A.to(A.kidBus.gain, .62 * k, .3); }
      // se acerca cuando no miras y se detiene a distancia de conversación
      const m = L.mesh, d = Math.hypot(P.x - L.pos.x, P.z - L.pos.z), seen = O.kids.seen(L.pos); L.near = d < 4.4 && out; if (S.end !== 'seis' && out && !seen && d > 3.4) { L.pos.x += (P.x - L.pos.x) / d * dt * 2.6; L.pos.z = Math.max(44, L.pos.z + (P.z - L.pos.z) / d * dt * 2.6); L.mv = 1; } else L.mv = 0;
      L.tick = (L.tick || 0) + dt; if (L.tick > .11) { L.tick = 0; const u = m.material.uniforms; if (L.mv) L.step += .8; const tk = O.ui.on && L.near ? 1 : 0, T = S.t; let a = Math.atan2(P.x - L.pos.x, P.z - L.pos.z) - m.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); m.rotation.y += O.clamp(a, -.25, .25); u.uPose.value.set(L.step, L.mv, tk * .12 * Math.random(), T * 1.1); u.uHead.value.set(O.clamp(a, -.8, .8), .12 + .06 * Math.sin(T * .7), .32 * Math.sin(T * .23), Math.sin(T * .8) * .035); m.position.copy(L.pos); u.uAmp.value = .3 + tk * .25; }
      if (S.end === 'seis') { this.c0.visible = false; this.c1.visible = true; } if (S.end === 'seis') this.sun.position.y = O.damp(this.sun.position.y, 13, .22, dt);
    }
  };
}
