/* CUERPOS: chicos, congregación y sábanas. */
{
  const { Bag, at, boxG: box, cyl, beam } = O, V3 = THREE.Vector3;
  const ball = new THREE.SphereGeometry(1, 7, 5), cone = (n = 10) => new THREE.ConeGeometry(1, 1, n);

  O.kids = {
    list: [],
    build(i) {
      const R = O.rng(900 + i * 7), B = new Bag(), h = .92 + R() * .16, f = (g, m, k = 5, a = .5, b = 0) => B.add(g, m, k, a, b), dark = .28, pale = .95;
      const coat = [.18, .85, .22, .6, .12, .9, .35, .5][i % 8], hood = i % 3 === 0 || i === 7, twin = i % 3 === 1, bob = i % 3 === 2;
      for (const s of [-1, 1]) { // botas de plataforma y piernas
        const l = s > 0 ? 1 : 2, a = s > 0 ? 3 : 4; f(box, at(s * .12, .07, .03, 0, s * .1, 0, .15, .14, .3), 5, .2, l); f(box, at(s * .12, .17, .02, 0, s * .1, 0, .13, .1, .24), 5, .5, l); f(cyl(.052, .06, 5), at(s * .115, .43, 0, 0, 0, 0, 1, .5, 1), 5, i % 2 ? .9 : .2, l); if (i % 2) f(cyl(.066, .066, 5), at(s * .115, .6, 0, 0, 0, 0, 1, .05, 1), 5, .1, l);
        f(beamCyl([s * .2, 1.2, -.01], [s * .27, .98, .12], .062), at(0, 0, 0), 5, coat, a); f(beamCyl([s * .27, .98, .12], [s * .06, 1.02, .34], .055), at(0, 0, 0), 5, coat, a); f(ball, at(s * .055, 1.02, .35, 0, 0, 0, .035, .035, .04), 5, .6, a);
      }
      const prof = twin ? [[.34, .56], [.25, .78], [.15, .92], [.17, 1.1], [.2, 1.24], [.07, 1.31]] : [[.27, .5], [.28, .7], [.25, .95], [.23, 1.15], [.19, 1.27], [.07, 1.32]];
      f(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), 8), at(0, 0, 0, 0, 0, 0, 1, 1, .74), 5, coat); if (twin) f(new THREE.TorusGeometry(.32, .025, 5, 16), at(0, .57, 0, Math.PI / 2, 0, 0, 1, .76, 1), 5, 1);
      f(box, at(0, 1.02, .37, -.5, 0, 0, .085, .16, .012), 5, .1, 3); f(new THREE.PlaneGeometry(.075, .14), at(0, 1.025, .362, -.5 + Math.PI, 0, 0), 7, 1.9, 3);
      // cabeza inclinada: no hay cara, hay hueco
      const head = at(0, 1.46, .045, .32); const H = (g, m, k, a, b = 5) => f(g, head.clone().multiply(m), k, a, b);
      H(ball, at(0, 0, 0, 0, 0, 0, .118, .145, .125), 5, pale); H(ball, at(-.043, .005, .112, 0, 0, 0, .023, .017, .012), 6); H(ball, at(.043, .005, .112, 0, 0, 0, .023, .017, .012), 6); H(ball, at(0, -.07, .108, 0, 0, 0, .017, .022, .012), 6, 0, 9);
      if (hood) { H(new THREE.SphereGeometry(1, 9, 6, .75 + Math.PI / 2 - .0, 4.8), at(0, .015, -.012, 0, 0, 0, .165, .195, .175), 5, coat); H(new THREE.TorusGeometry(.13, .03, 6, 16), at(0, .0, .085, 0, 0, 0, 1, 1.25, 1), 5, coat * .8); if (i === 0) for (const s of [-1, 1]) H(cone(8), at(s * .1, .21, -.02, 0, 0, -s * .4, .05, .13, .03), 5, coat); }
      else { H(new THREE.SphereGeometry(1, 9, 5, 0, 6.3, 0, 1.7), at(0, .02, -.02, -.2, 0, 0, .145, .16, .15), 5, dark * .6); for (let k = -3; k <= 3; k++) H(box, at(k * .03, .075, .118 - Math.abs(k) * .006, .12, -k * .1, 0, .026, .09, .012), 5, .12);
        if (twin) for (const s of [-1, 1]) { H(cone(5), at(s * .19, -.17, -.03, Math.PI, 0, s * .22, .06, .5, .055), 5, .14, s > 0 ? 6 : 7); H(cone(4), at(s * .13, .1, -.03, 0, 0, s * 1.2, .055, .1, .025), 5, 1); H(cone(4), at(s * .2, .12, -.03, 0, 0, -s * 1.9, .055, .1, .025), 5, 1); }
        if (bob) H(new THREE.CylinderGeometry(.148, .175, .24, 14, 1, true, .65, 4.98), at(0, -.06, -.015), 5, .16); }
      // mochila con peluche: orejas largas
      f(box, at(0, 1.05, -.24, .05, 0, 0, .27, .33, .13), 5, .3); f(ball, at(.09, .98, -.33, 0, 0, 0, .06, .07, .05), 5, 1); f(ball, at(.09, 1.08, -.33, 0, 0, 0, .055, .05, .05), 5, 1); for (const s of [-1, 1]) f(ball, at(.09 + s * .03, 1.17, -.33, 0, 0, s * -.2, .016, .07, .012), 5, 1);
      // cable de la nuca
      f(beamCyl([0, 1.42, -.08], [0, 1.3, -.42], .014), at(0, 0, 0), 1, .9); f(beamCyl([0, 1.3, -.42], [.1, .02, -.7], .014), at(0, 0, 0), 1, .9, 8);
      const m = new THREE.Mesh(B.geo(), O.world.mat({ uPose: { value: new THREE.Vector4() }, uHead: { value: new THREE.Vector4() } }, null, { KID: 1 })); m.scale.setScalar(h); return m;
    },
    buildPipe(h) { // lo que queda de quien ha cantado
      const B = new Bag(), r = .15; B.add(cyl(r, r, 14), at(0, .55 + h / 2, 0, 0, 0, 0, 1, h, 1), 4, .95, 90, 90).add(cyl(r, .04, 12), at(0, .28, 0, 0, 0, 0, 1, .55, 1), 4, .7, 90, 90).add(box, at(0, .66, r * .95, 0, 0, 0, .2, .1, .03), 6).add(box, at(0, .83, r * .98, -.15, 0, 0, .2, .26, .02), 4, 1.4, 90, 90).add(box, at(0, .02, 0, 0, .3, 0, .5, .05, .5), 1, .8);
      return new THREE.Mesh(B.geo(), O.world.mat());
    },
    init(scene) {
      const n = O.past.phrase ? 8 : 7;
      for (let i = 0; i < n; i++) {
        const a = Math.PI + (i - 3) * .62, r = 6.6, k = { i, mesh: this.build(i), pipe: this.buildPipe(1 + .22 * i), amp: 0, sung: false, isPipe: false, look: 'organ' };
        k.pose = m => 0; k.step = 0; k.walk = 0; k.sing = 0; k.hy = k.hp = k.hz = 0; k.gest = 0; k.gt = 2 + i; k.home = i === 7 ? new V3(-4.5, 0, 27) : new V3(Math.sin(a) * r, 0, -2 + Math.cos(a) * r * .8); k.pos = k.home.clone(); k.goal = k.home; k.tick = 0; k.pipe.visible = false;
        k.mesh.position.copy(k.pos); k.mesh.rotation.y = Math.PI; scene.add(k.mesh, k.pipe); this.list.push(k);
      }
      // congregación: doscientas figuras que solo salen en la foto si no te mueves
      const G = new Bag(); G.add(new THREE.LatheGeometry([[.17, 0], [.21, .4], [.2, .85], [.27, 1.18], [.2, 1.3], [.075, 1.38]].map(p => new THREE.Vector2(...p)), 8), at(0, 0, 0, 0, 0, 0, 1, 1, .7), 8).add(ball, at(0, 1.5, .03, .4, 0, 0, .13, .16, .14), 8);
      const N = 210, I = this.ghosts = new THREE.InstancedMesh(G.geo(), O.world.mat(), N), R = O.rng(210); I.frustumCulled = false;
      for (let i = 0; i < N; i++) { let x, z; do { x = (R() - .5) * 28; z = -20 + R() * 55; } while (Math.hypot(x, z) < 9.5); const s = .85 + R() * .3; I.setMatrixAt(i, at(x, 0, z, 0, Math.PI + (R() - .5) * .3, 0, s, s, s)); }
      scene.add(I);
    },
    seen(p) { const c = O.cam, d = new V3(p.x, 1.2, p.z).sub(c.position), l = d.length(); return d.normalize().dot(O.fwd) > (l < 3 ? .1 : .42); },
    update(dt) {
      const S = O.s, cam = O.cam.position; this.ghosts.visible = S.still > .05;
      this.list.forEach((k, i) => {
        k.tick += dt; if (k.tick > .13) { // se mueven a saltos, como un vídeo que no carga
          k.tick = 0; this.pose(k, S); const d = k.goal.clone().sub(k.pos), l = d.length(); if (l > .05) k.pos.add(d.multiplyScalar(Math.min(1, .2 / l))); k.moving = l > .05;
          const tx = k.look === 'you' ? cam.x : k.look === 'organ' ? 0 : k.look.x, tz = k.look === 'you' ? cam.z : k.look === 'organ' ? S.organZ : k.look.z;
          let a = Math.atan2(tx - k.pos.x, tz - k.pos.z) - k.mesh.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); k.mesh.rotation.y += O.clamp(a, -.5, .5);
          k.mesh.rotation.z = (Math.random() - .5) * k.amp * .035;
        }
        const L = O.canon.layers.find(l => l.kid === k), lv = L ? L.level : 0; k.amp = O.damp(k.amp, Math.max(k.live || 0, lv * .55), 12, dt);
        k.mesh.position.copy(k.pos); k.pipe.position.copy(k.pos); k.mesh.material.uniforms.uAmp.value = k.amp * .7; k.pipe.material.uniforms.uAmp.value = k.amp;
        // la sustitución ocurre siempre a tu espalda
        if (k.sung && !k.isPipe && k.pos.distanceTo(k.goal) < .3 && !this.seen(k.pos)) { k.isPipe = true; k.mesh.visible = false; k.pipe.visible = true; }
        O.world.U.uKid.value[i].set(k.pos.x, k.isPipe ? -99 : 1, k.pos.z);
      });
    },
    restore() { this.list.forEach(k => { k.isPipe = false; k.sung = false; k.mesh.visible = true; k.pipe.visible = false; k.pos.copy(k.home); k.goal = k.home; }); }
  };
  /* Animación a doce poses por segundo, sin interpolar. Cada cual tiene sus manías. */
  O.kids.pose = function (k, S) {
    const T = S.t, P = k.mesh.material.uniforms, m = P.uPose.value, h = P.uHead.value, L = O.lerp, r = Math.random;
    k.walk = L(k.walk, k.moving ? 1 : 0, .6); k.step += .95; k.sing = L(k.sing, k.live || 0, .55);
    if ((k.gt -= .13) < 0) { k.gest = r() * 6 | 0; k.gt = 1.5 + r() * 5; }
    const you = k.look === 'you', beat = Math.pow(Math.abs(Math.sin(T * Math.PI * 1.05)), 3);
    let y = 0, p = .1, z = 0, w = 0;
    if (you) { z = (k.i % 2 ? 1 : -1) * .38; p = -.08; } // todos ladean la cabeza a la vez
    else if (!k.moving && k.sing < .1) switch (k.gest) {
      case 1: y = .7 * Math.sin(k.i * 9); break; case 2: p = .1 + beat * .28; break; case 3: w = Math.sin(T * 1.6 + k.i) * .09; z = -w; break; case 4: z = .3 * Math.sin(k.i * 5); p = .3; break; case 5: { const d = Math.atan2(O.cam.position.x - k.pos.x, O.cam.position.z - k.pos.z) - k.mesh.rotation.y; y = O.clamp(Math.atan2(Math.sin(d), Math.cos(d)), -1.25, 1.25); p = 0; } }
    if (k.sing > .1) { z = (r() - .5) * .16 * k.sing; w = (r() - .5) * .03; }
    k.hy = L(k.hy, y, .35); k.hp = L(k.hp, p, .4); k.hz = L(k.hz, z, .45); k.sw = L(k.sw || 0, w, .4);
    m.set(k.step, k.walk, k.sing, T * 1.5 + k.i * 2); h.set(k.hy, k.hp, k.hz, k.sw);
  };
  function beamCyl(a, b, r) { const g = new THREE.CylinderGeometry(r, r * 1.05, 1, 7), A = new V3(...a), C = new V3(...b), d = C.clone().sub(A); g.applyMatrix4(new THREE.Matrix4().compose(A.clone().add(C).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize()), new V3(1, d.length(), 1))); return g; }

  /* SÁBANAS. Medusas de algodón. Se impulsan con la campana, caen, vuelven.
     Zumban como copas de cristal. Atravesar una es salir de la iglesia por dentro. */
  O.sheets = {
    list: [],
    init(scene) {
      const g = new THREE.PlaneGeometry(2.7, 2.7, 24, 24); g.setAttribute('aA', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4));
      [[-3.6, 20, 1.1], [5, 11, 1.3], [-8, -3, 1.5], [8.2, -6, 1.2], [3, 27, 1.7], [-6, 15, 2.1], [6, -13, 1.9], [-1, 2, 2.4]].forEach(([x, z, s], i) => {
        const own = { uPh: { value: i }, uFall: { value: 0 }, uBed: { value: 0 } }, m = new THREE.Mesh(g, O.world.mat(own, O.glsl.sheetVert)); m.frustumCulled = false; m.scale.setScalar(s);
        const high = i > 3; m.position.set(x, high ? 6 + i * .7 : 2.35, z); scene.add(m); this.list.push({ m, i, high, home: m.position.clone(), v: new V3(), ph: i * 1.7, used: false, u: m.material.uniforms, amp: 0 });
      });
    },
    sound() {
      const A = O.audio, c = A.ctx, { G, osc } = O.synth; this.list.forEach(s => {
        s.pan = A.panner(s.home.x, s.home.y, s.home.z, 1.8, 1.5, true); s.pan.connect(A.master); s.pan.connect(G(c, .8, A.verb)); s.g = G(c, 0, s.pan); const f = 25 * [38, 45, 51, 34, 57, 64, 42, 30][s.i];
        s.o = [f, f * 1.0035, f * 2.76].map((q, j) => { const o = c.createOscillator(); o.frequency.value = q; o.connect(G(c, [.05, .05, .012][j], s.g)); o.start(); return o; });
        const n = c.createBufferSource(); n.buffer = A.noise; n.loop = true; n.playbackRate.value = .22; s.r = G(c, 0, s.pan); n.connect(s.r); n.start();
      });
    },
    update(dt) {
      const S = O.s, c = O.cam.position;
      this.list.forEach(s => {
        if (s.used) { s.u.uFall.value = Math.min(1, s.u.uFall.value + dt * .5); return; }
        const p = s.m.position, w = 1.5 + S.loud * 2.2 + (s.i % 3) * .2; s.ph += dt * w; s.u.uPh.value = s.ph; const pulse = Math.max(0, Math.cos(s.ph));
        s.v.y += (pulse * pulse * .62 - .17 - (p.y - s.home.y) * .22) * dt;
        const t = S.t * .09 + s.i * 2; s.v.x += ((s.home.x + Math.sin(t) * 3) - p.x) * .05 * dt; s.v.z += ((s.home.z + Math.cos(t * .8) * 4) - p.z) * .05 * dt;
        const dx = c.x - p.x, dz = c.z - p.z, d = Math.hypot(dx, dz); if (S.playing && !S.end && S.still > .4 && d < 14 && !s.high && !O.pz.atBed) { s.v.x += dx / d * .3 * dt; s.v.z += dz / d * .3 * dt; } // se acercan a lo que no se mueve
        s.v.multiplyScalar(Math.exp(-dt * .9)); p.addScaledVector(s.v, dt); s.m.rotation.y += dt * .07; s.m.rotation.x = s.v.z * .4; s.m.rotation.z = -s.v.x * .4;
        s.amp = O.damp(s.amp, d < 5 ? 1 - d / 5 : 0, 3, dt); s.u.uAmp.value = s.amp;
        if (s.pan) { const A = O.audio; A.place(s.pan, p.x, p.y, p.z); A.to(s.g.gain, S.end ? 0 : (.5 + pulse) * (1 + s.amp * 2), .1); A.to(s.r.gain, S.end ? 0 : .02 + s.amp * .12 * (1 - pulse), .1); }
        if (S.playing && !S.end && !O.cage.on && O.cage.cool <= 0 && !O.pz.atBed && !O.ui.on && d < 1.05 * s.m.scale.x && !s.high) O.cage.enter(s);
      });
    }
  };
}
