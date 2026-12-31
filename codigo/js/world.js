/* MUNDO: materiales, geometría acumulada, iglesia, órgano. */
{
  const M4 = THREE.Matrix4, V3 = THREE.Vector3;
  // ruido con el corte z+1 guardado en el segundo canal
  const noiseTex = () => { const n = 256, d = new Uint8Array(n * n * 4), R = O.rng(4), b = new Uint8Array(n * n); for (let i = 0; i < b.length; i++) b[i] = R() * 256; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; d[i * 4] = b[i]; d[i * 4 + 1] = b[((y + 17) & 255) * n + ((x + 37) & 255)]; } const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  class Bag { // junta miles de piezas en una sola malla
    constructor() { this.p = []; this.n = []; this.a = []; }
    add(geo, m, kind, alb = .7, ex = 0, ey = 0) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m);
      const P = g.attributes.position.array, N = g.attributes.normal.array;
      for (let i = 0; i < P.length; i++) { this.p.push(P[i]); this.n.push(N[i]); }
      for (let i = 0; i < P.length / 3; i++) this.a.push(kind, alb, ex, ey);
      return this;
    }
    // trocea por profundidad: lo que queda a tu espalda no se dibuja y lo cercano tapa a lo lejano
    meshes(mat, step) {
      const m = new Map(); for (let i = 0; i < this.p.length; i += 9) { const k = Math.floor((this.p[i + 2] + this.p[i + 5] + this.p[i + 8]) / 3 / step); let b = m.get(k); if (!b) m.set(k, b = new Bag()); for (let j = 0; j < 9; j++) { b.p.push(this.p[i + j] - (j % 3 === 2 ? k * step : 0)); b.n.push(this.n[i + j]); } const q = i / 3 * 4; for (let j = 0; j < 12; j++) b.a.push(this.a[q + j]); }
      return [...m].map(([k, b]) => { const o = new THREE.Mesh(b.geo(), mat); o.position.z = k * step; return o; });
    }
    geo() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(this.a, 4)); return g;
    }
  }
  const at = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new M4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(sx, sy, sz));
  const box = new THREE.BoxGeometry(1, 1, 1), cyl = (a, b, n = 8, open) => new THREE.CylinderGeometry(a, b, 1, n, 1, !!open);
  const beam = (x0, y0, z0, x1, y1, z1, w, d = w) => { // viga entre dos puntos
    const a = new V3(x0, y0, z0), b = new V3(x1, y1, z1), l = a.distanceTo(b), m = new M4();
    const up = Math.abs(b.y - a.y) / l > .99 ? new V3(1, 0, 0) : new V3(0, 1, 0);
    m.lookAt(a, b, up); m.setPosition(a.add(b).multiplyScalar(.5)); return m.multiply(new M4().makeScale(w, d, l));
  };
  Object.assign(O, { Bag, at, boxG: box, cyl, beam });

  O.world = {
    scene: new THREE.Scene(), U: null,
    init() {
      const hist = new THREE.DataTexture(new Uint8Array(256 * 4 * 4), 256, 4); hist.magFilter = hist.minFilter = THREE.NearestFilter; hist.wrapS = THREE.RepeatWrapping;
      this.hist = hist; const v = (x, y, z) => new V3(x, y, z), val = value => ({ value });
      this.U = { uT: val(0), uCam: val(v(0, 1.6, 0)), uHist: val(hist), uSrc: val([v(0, 10, -34), v(0, 1.4, -5), v(0, 1.5, 0), v(14, 3, 0)]), uBreath: val(0), uStill: val(0), uCorrupt: val(0), uDay: val(0), uLoud: val(0), uAura: val(.35), uMem: val(O.memory.tex), uNoise: val(noiseTex()), uSnap: val(new THREE.Vector2(160, 120)),
        uNote: val([...Array(8)].map(() => new THREE.Vector4(0, -99, 0, 0))), uGaze: val(new THREE.Vector4(0, -99, 0, 0)), uMode: val(new THREE.Vector4(2, 3, 2, 3)), uDust: val(new THREE.Vector2()), uKid: val([...Array(8)].map(() => v(0, -99, 0))) };
      this.church(); O.organ.init(this.scene); this.dust();
    },
    mat(own = {}, vert, defines = {}) {
      return new THREE.ShaderMaterial({ defines, uniforms: { ...this.U, uAmp: { value: 0 }, uFall: { value: 0 }, ...own }, vertexShader: vert || O.glsl.vert, fragmentShader: O.glsl.common + O.glsl.frag, side: THREE.DoubleSide });
    },
    church() {
      const R = O.rng(50), B = new Bag(), up = (...a) => B.add(box, at(...a), 0);
      const bx = (x, y, z, w, h, d, k = 0, al = .75, ry = 0, rz = 0) => B.add(box, at(x, y, z, 0, ry, rz, w, h, d), k, al);
      // suelo y cielo muerto
      const fl = new THREE.Mesh(new Bag().add(new THREE.PlaneGeometry(36, 100, 6, 16), at(0, 0, -4, -Math.PI / 2), 3, .55).geo(), this.mat()); fl.renderOrder = 8; this.scene.add(fl);
      const sky = this.sky = new THREE.Mesh(new Bag().add(new THREE.CylinderGeometry(70, 70, 120, 24, 1, true), at(0, 30, 0), 2, .75).add(new THREE.CircleGeometry(70, 24), at(0, 62, 0, Math.PI / 2), 2, .4).geo(), this.mat()); sky.renderOrder = 9; this.scene.add(sky);
      const mainM = this.mat();
      for (let z = -44; z <= 36; z += 8) for (const s of [-1, 1]) {
        // haz de pilares: hormigón central y tubería adosada
        bx(s * 10, 9, z, 1.5, 18, 1.5); bx(s * 10, 9, z, 2.1, 18, .5); bx(s * 10, .6, z, 2.6, 1.2, 2.6); bx(s * 10, 17.6, z, 2.4, .5, 2.4);
        for (const [dx, dz] of [[-.85, .85], [.85, .85], [.85, -.85], [-.85, -.85]]) B.add(cyl(.11, .11, 6), at(s * 10 + dx, 9, z + dz, 0, 0, 0, 1, 18, 1), 1, .8);
        for (let i = 0; i < 3; i++) B.add(new THREE.TorusGeometry(1.35, .06, 4, 10), at(s * 10, 3 + i * 4.7 + R(), z, Math.PI / 2), 1, .9);
        // costillas ojivales de acero contra la estática
        const arc = i => { const a = i / 9 * 1.12; return [s * (10 - 17.6 * (1 - Math.cos(a))), 18 + 17.6 * Math.sin(a) * .62]; };
        const broken = R() < .22 ? 5 : 9;
        for (let i = 0; i < broken; i++) { const a = arc(i), b = arc(i + 1); B.add(box, beam(a[0], a[1], z, b[0], b[1], z, .42, .6), 0, .6);
          if (z < 36) B.add(box, beam(a[0], a[1], z + 8 * i / 18, b[0], b[1], z + 8 * (i + 1) / 18, .16), 1, .7), B.add(box, beam(a[0], a[1], z + 8 - 8 * i / 18, b[0], b[1], z + 8 - 8 * (i + 1) / 18, .16), 1, .7); }
        // muro lateral con lanceta
        if (z < 36) {
          const sh = new THREE.Shape(), top = 15 + R() * 7; sh.moveTo(-4, 0); sh.lineTo(4, 0); sh.lineTo(4, top + R() * 3);
          for (let i = 3; i > -4; i--) sh.lineTo(i + R() * .5, top + (R() - .5) * 3.2); sh.lineTo(-4, top);
          const h = new THREE.Path(); h.moveTo(-1.5, 4); h.lineTo(-1.5, 10); h.quadraticCurveTo(-1.4, 12.4, 0, 13.6); h.quadraticCurveTo(1.4, 12.4, 1.5, 10); h.lineTo(1.5, 4); h.lineTo(-1.5, 4); sh.holes.push(h);
          B.add(new THREE.ExtrudeGeometry(sh, { depth: .8, bevelEnabled: false, curveSegments: 5 }), at(s * 16, 0, z + 4, 0, -s * Math.PI / 2), 0, .7);
          bx(s * 16, 8.4, z + 4, .16, 9, .16, 1, .5); for (let i = 0; i < 4; i++) bx(s * 16, 5 + i * 2, z + 4, .1, .1, 3, 1, .5);
          B.add(box, beam(s * 10, 12.5, z, s * 16, 15, z, .5, .8), 0, .6); B.add(box, beam(s * 10, 12.5, z, s * 10, 12.5, z + 8, .5, 1), 0, .65);
          // conducto, turbinas y muro de sonido en las naves laterales
          B.add(cyl(.55, .55, 10), at(s * 14.7, 3.2 + (z & 8 ? .0 : .0), z + 4, Math.PI / 2, 0, 0, 1, 8, 1), 1, .7); B.add(new THREE.TorusGeometry(.62, .08, 5, 12), at(s * 14.7, 3.2, z + 1), 1, 1);
          const q = R(); if (q < .3) { B.add(cyl(1.5, 1.7, 14), at(s * 13, 1.5, z + 4, 0, 0, 0, 1, 3, 1), 1, .8); B.add(cyl(.3, 1.4, 14), at(s * 13, 3.5, z + 4), 1, .9); }
          else if (q < .62) for (let i = 0; i < 6; i++) { const X = s * 13.6 + (i % 2 - .5) * 1.5, Y = .75 + (i / 2 | 0) * 1.45; bx(X, Y, z + 4, 1.4, 1.35, 1.2, 1, .28); for (const f of [-1, 1]) { B.add(cyl(.52, .3, 12), at(X, Y, z + 4 + f * .62, Math.PI / 2, 0, 0, 1, .06, 1), 1, .9); B.add(cyl(.16, .16, 8), at(X, Y, z + 4 + f * .66, Math.PI / 2, 0, 0, 1, .06, 1), 6); } }
        }
      }
      // cadenas y bocinas colgadas
      for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (3.4 + R() * 5), z = -26 + R() * 58, y = 5 + R() * 9; for (let j = 0; j < 14; j++) B.add(box, at(x, y + j * (26 - y) / 14, z, 0, j * .8, 0, .07, (26 - y) / 15, .07), 1, .9);
        const q = R(); if (q < .4) { B.add(cyl(.08, .6, 10, 1), at(x, y - .4, z, R() * .6), 1, 1); } else if (q < .65) { bx(x, y - .5, z, 1, .8, .8, 1, .3); B.add(new THREE.PlaneGeometry(.8, .6), at(x, y - .5, z + .42), 7, .9); } }
      // escombro
      for (let i = 0; i < 150; i++) { const s = R() < .5 ? -1 : 1, x = s * (8.5 + R() * 7), z = -40 + R() * 78, k = .1 + R() * R() * 1.3; B.add(box, at(x, k * .3, z, R(), R() * 3, R(), k, k * .7, k * 1.3), 0, .7); }
      // cables: todos van al órgano
      for (let i = 0; i < 26; i++) { const a = -2.6 + i / 25 * 5.2, x0 = Math.sin(a) * 6.5, z0 = -2 + Math.cos(a) * 6.5; let p = [x0, .03, z0]; for (let j = 1; j <= 9; j++) { const u = j / 9, n = [O.lerp(x0, (R() - .5) * 7, u) + Math.sin(u * 9 + i) * .7 * (1 - u), .03 + .02 * (j % 2), O.lerp(z0, -38, u)]; B.add(box, beam(...p, ...n, .05 + .05 * (i % 3 === 0)), 1, .45); p = n; } }
      // muro de entrada con rosetón-ventilador
      const w = new THREE.Shape(); w.moveTo(-16.5, 0); w.lineTo(-1.6, 0); w.lineTo(-1.6, 4.5); w.lineTo(0, 6.4); w.lineTo(1.6, 4.5); w.lineTo(1.6, 0); w.lineTo(16.5, 0); w.lineTo(16.5, 17); w.lineTo(0, 31); w.lineTo(-16.5, 17); const ro = new THREE.Path(); ro.absarc(0, 16, 5, 0, 6.2832); w.holes.push(ro);
      B.add(new THREE.ExtrudeGeometry(w, { depth: 1, bevelEnabled: false, curveSegments: 20 }), at(0, 0, 38), 0, .65); B.add(new THREE.TorusGeometry(5, .35, 6, 36), at(0, 16, 38), 1, .8);
      this.scene.add(...B.meshes(mainM, 12));
      const F = new Bag(); for (let i = 0; i < 7; i++) F.add(box, at(0, 0, 0, 0, 0, i / 7 * 6.2832).multiply(at(0, 2.6, 0, 0, .5, 0, 1.5, 4.6, .1)), 1, .5); F.add(cyl(.8, .8, 12), at(0, 0, 0, Math.PI / 2), 1, .9);
      this.fan = new THREE.Mesh(F.geo(), mainM); this.fan.position.set(0, 16, 38.5); this.scene.add(this.fan);
      this.door = new THREE.Mesh(new Bag().add(new THREE.PlaneGeometry(3.3, 6.5), at(0, 3.2, 0), 1, .35).geo(), mainM); this.door.position.z = 38.3; this.scene.add(this.door);
    },
    // polvo en suspensión: con volumen se ordena en los nodos de la onda, como en levitación acústica
    dust() {
      const n = O.touch ? 700 : 1400, p = new Float32Array(n * 3), R = O.rng(9); for (let i = 0; i < n; i++) p.set([(R() - .5) * 26, R() * 15, (R() - .5) * 66], i * 3);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      const m = new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: `uniform float uT,uLoud;uniform vec4 uMode;uniform vec3 uCam;varying float vB;void main(){vec3 p=position;float s=p.x*3.+p.z;p+=vec3(sin(uT*.13+s),sin(uT*.17+s*2.)*.6,cos(uT*.11+s))*1.1;
          float L=3.2/uMode.x;p.y=mix(p.y,(floor(p.y/L)+.5)*L,smoothstep(.12,.7,uLoud)*.93);vec4 v=viewMatrix*vec4(p,1.);float d=-v.z;vB=smoothstep(34.,2.,d)*(.25+uLoud*1.1)*smoothstep(.3,1.5,d);gl_PointSize=clamp(9./d,1.,3.);gl_Position=projectionMatrix*v;}`,
        fragmentShader: 'varying float vB;void main(){gl_FragColor=vec4(vB,0.,0.,1.);}' });
      const pts = new THREE.Points(g, m); pts.frustumCulled = false; this.scene.add(pts);
    }
  };

  O.organ = {
    Y0: 3, YH: 17, pipes: {},
    y(p) { return this.Y0 + O.clamp(p) * this.YH; }, p(y) { return O.clamp((y - this.Y0) / this.YH); },
    init(scene) {
      const B = new Bag(), R = O.rng(1361), C = 47; this.group = new THREE.Group(); scene.add(this.group);
      const c12 = cyl(1, 1, 7), foot = cyl(1, .25, 6), cap = cyl(.25, 1, 6);
      for (let tier = 0; tier < 3; tier++) for (let i = 0; i < C; i++) {
        const u = i / (C - 1) * 2 - 1, x = u * 9.3, tw = Math.pow(Math.abs(Math.cos(u * Math.PI * 2.5)), 3); // cinco torres
        let n = Math.round(6 + tier * 6.5 + (1 - tw) * 5 + R() * 3.4); n = Math.min(28, Math.max(6, n));
        const p = O.tune.p(n), y = this.y(p); if (Math.abs(x) < 3 && y > 6.6 && y < 14.6) continue; if (Math.abs(x) < 1.75 && y < 7) continue;
        const r = O.lerp(.27, .085, p), len = O.lerp(17, 3.5, Math.sqrt(p)) * (.82 + .25 * tw + R() * .12), z = tw * 1.3 - tier * .75 + (i % 2) * .16, ft = tier ? 1.5 + R() : Math.max(1, y - 1.1);
        B.add(c12, at(x, y + len / 2, z, 0, 0, 0, r, len, r), 4, .85, x, y); B.add(foot, at(x, y - ft / 2, z, 0, 0, 0, r, ft, r), 4, .6, x, y);
        // boca: labio, sombra, aliento
        B.add(box, at(x, y + r * .5, z + r * .93, 0, 0, 0, r * 1.25, r * .75, r * .2), 6); B.add(box, at(x, y + r * 1.7, z + r * .98, -.18, 0, 0, r * 1.2, r * 1.6, .03), 4, 1.3, x, y);
        if (tw > .8 && tier === 0) B.add(cap, at(x, y + len + .4, z, 0, 0, 0, r, .8, r), 4, .9, x, y);
        (this.pipes[n] || (this.pipes[n] = [])).push({ x, y });
      }
      for (let n = 6; n <= 28; n++) if (!this.pipes[n]) this.pipes[n] = [{ x: (R() - .5) * 14, y: this.y(O.tune.p(n)) }];
      // caja: costillar industrial
      const bx = (x, y, z, w, h, d, k = 1, al = .4, rz = 0) => B.add(box, at(x, y, z, 0, 0, rz, w, h, d), k, al);
      bx(0, 12, -3.6, 20, 26, .3, 0, .22); for (const s of [-1, 1]) { bx(s * 1.75, 3, .7, .3, 6, .7, 0, .7); bx(s * 5.6, .9, .4, 7.4, 1.8, 1.6, 0, .55); for (let i = 0; i < 6; i++) bx(s * (3 + i * 1.15), 1.9, 1.3, .1, .1, 1, 1, .9); }
      B.add(box, beam(-1.9, 6, .7, 0, 8, .7, .3, .7), 0, .7); B.add(box, beam(1.9, 6, .7, 0, 8, .7, .3, .7), 0, .7); for (let i = 0; i < 5; i++) bx(0, 2.6 + i * 4.6, -1.9, 19.5, .22, .22, 1, .6);
      bx(0, 3.2, -1.6, 3.4, 6.4, .1, 6, 0);
      // trompetería horizontal
      for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1, x = s * (3.3 + (i >> 1) * .4), y = 8.2 + Math.sin(i * .7) * .25, L = 1.8 + .9 * Math.cos(i * .21); B.add(cyl(.2, .035, 9, 1), at(x, y, 1 + L / 2, Math.PI / 2, 0, 0, 1, L, 1), 4, 1.1, x, y); }
      this.mesh = new THREE.Mesh(B.geo(), O.world.mat()); this.group.add(this.mesh);
      // fuelles
      this.bellows = [-1, 1].map(s => { const b = new Bag(); for (let i = 0; i < 8; i++) { b.add(box, at(0, i * .42, 0, 0, 0, 0, 2.2 - (i % 2) * .35, .12, 2.4), 1, .7); b.add(box, at(0, i * .42 + .2, 0, 0, 0, 0, 1.8, .3, 2), 0, .3); } const m = new THREE.Mesh(b.geo(), O.world.mat()); m.position.set(s * 11.4, 0, 2.5); this.group.add(m); return m; });
      // ojo compuesto: bocas de tubo en filotaxis. No mira; escucha en tu dirección.
      const E = new Bag(); for (let i = 1; i < 58; i++) { const a = i * 2.39996, r = .335 * Math.sqrt(i), rr = .12 + .0016 * i, x = Math.cos(a) * r, y = Math.sin(a) * r, z = -r * r * .12, L = 1.6 + .5 * Math.sin(i); E.add(cyl(rr, rr, 9, 1), at(x, y, z - L / 2, Math.PI / 2, 0, 0, 1, L, 1), 4, 1.2, 0, 50 + i * .1); E.add(new THREE.CircleGeometry(rr * .93, 9), at(x, y, z - .12), 6); E.add(new THREE.TorusGeometry(rr, .034, 3, 7), at(x, y, z), 4, 4.5, 0, 50 + i * .1); }
      E.add(new THREE.TorusGeometry(2.62, .16, 6, 40), at(0, 0, -.9), 1, .9); E.add(new THREE.CircleGeometry(2.7, 24), at(0, 0, -1.3), 6);
      this.eyeM = O.world.mat(); this.eye = new THREE.Mesh(E.geo(), this.eyeM); this.eye.position.set(0, 10.8, 1.5); this.group.add(this.eye);
      // la rendija del final
      this.slit = new THREE.Mesh(new Bag().add(new THREE.PlaneGeometry(1, 7), at(0, 3.5, 0), 7, 2.6).geo(), O.world.mat()); this.slit.position.z = -1.2; this.slit.scale.x = .001; this.group.add(this.slit);
    },
    at(n, seed) { const l = this.pipes[n]; return l[(seed || 0) % l.length]; },
    update(dt) {
      const S = O.s, g = this.group; g.position.z = S.organZ;
      const d = O.cam.position.clone().sub(new V3(0, 10.8, S.organZ + 1.5)), yaw = Math.atan2(d.x, d.z), pit = -Math.atan2(d.y, Math.hypot(d.x, d.z));
      this.eye.rotation.y = O.damp(this.eye.rotation.y, yaw * .8, 1.6, dt); this.eye.rotation.x = O.damp(this.eye.rotation.x, pit * .8, 1.6, dt); this.eye.rotation.z += dt * (.02 + S.loud * .2);
      this.eyeM.uniforms.uAmp.value = O.damp(this.eyeM.uniforms.uAmp.value, S.organAmp * .5 + (S.sag || 0) * .7, 10, dt); this.eye.scale.setScalar(1 + S.organAmp * .05);
      this.bellows.forEach(b => b.scale.y = .35 + .75 * S.breath + .1 * Math.sin(S.t * .8)); this.slit.scale.x = O.damp(this.slit.scale.x, S.finale > .4 ? .001 + S.finale * 2.4 : .001, 1.2, dt);
    }
  };
}
