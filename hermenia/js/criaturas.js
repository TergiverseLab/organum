// CRIATURAS de cadáver exquisito: esqueleto 3D recursivo y simétrico (bloques, conos, bolas) con caras y miembros de recorte.
// La cara es media imagen duplicada en espejo (mancha de Rorschach), a veces repetida en cruz. Todo se mueve a 24 poses por segundo.
//   H.Criaturas.crear({semilla, pos:[x,y,z], talla, cara, piel, flota}) -> { g, r (radio), viva, morir() }
//   H.Criaturas.tombola(x0,z0,x1,z1,n)   zona de criaturas al azar que se destruyen a disparos (tocar con la criatura en el centro)
//   Seres del lore con cuerpo de criatura y diálogo: se colocan desde el nivel con H.Criaturas.ser(id, nombre, pos, semilla, opciones)
(function () {
  var C = H.Criaturas = { lista: [], muertos: 0 };
  var CARAS = ['cara_mascarilla', 'cara_fayum_joven', 'cara_cera', 'cara_maniqui_a', 'cara_momia', 'cara_terracota', 'cara_busto', 'cara_rey', 'obj_calavera', 'obj_buho'],
    PIEL = ['lb_brillo_holo_vga', 'lb_brillo_purpurina_vga', 'lb_circuito_vga', 'gg_uvula', 'lb_terciopelo_vga', 'lb_oxido_vga', 'gg_velo', 'lb_malla_vga', 'lb_brillo_lentejuelas_vga'],
    PUNTA = ['mano_relicario', 'mano_momia', 'ojo_fayum', 'obj_llama', 'obj_rosa', 'obj_corazon', 'obj_campana'];
  var BOCAS = ['boca_fayum', 'boca_maniqui', 'boca_mascarilla'], OJOS = ['ojo_fayum', 'ojo_maniqui', 'ojo_momia', 'ojo_cartujo'];
  BOCAS.concat(OJOS).forEach(function (n) { H.pedir('lb_' + n + '_vga'); });
  CARAS.concat(PUNTA).forEach(function (n) { H.pedir('lb_' + n + '_vga'); }); PIEL.forEach(function (n) { H.pedir(n); });
  function azar(s) { s = s * 7919 + 13; return function () { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; }; }
  function rors(w, h) {                                                // dos mitades con la misma media textura
    var g = new THREE.BufferGeometry(), x = w / 2, y = h / 2;
    g.setAttribute('position', new THREE.Float32BufferAttribute([-x, -y, 0, 0, -y, 0, 0, y, 0, -x, -y, 0, 0, y, 0, -x, y, 0, 0, -y, 0, x, -y, 0, x, y, 0, 0, -y, 0, x, y, 0, 0, y, 0], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, .5, 0, .5, 1, 0, 0, .5, 1, 0, 1, .5, 0, 0, 0, 0, 1, .5, 0, 0, 1, .5, 1], 2));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(36).fill(0).map(function (v, i) { return i % 3 === 2 ? 1 : 0; }), 3)); return g; }
  function pieza(tipo, s, r) { return tipo === 0 ? new THREE.BoxGeometry(s * .5, s, s * .5) : tipo === 1 ? new THREE.ConeGeometry(s * .32, s, 5) : tipo === 2 ? new THREE.OctahedronGeometry(s * .5) : new THREE.CylinderGeometry(s * .12, s * .26, s, 6); }
  C.crear = function (o) {
    var r = azar(o.semilla || 1), g = new THREE.Group(), T = o.talla || 1.5, huesos = [], caras = [], mats = [];
    var piel = H.mat(o.piel || PIEL[Math.floor(r() * PIEL.length)], { plano: true, tinte: [.7 + r() * .8, .7 + r() * .8, .7 + r() * .8], mover: [r() * .12 - .06, r() * .12] }), piel2 = H.mat(PIEL[Math.floor(r() * PIEL.length)], { plano: true, mover: [.05, -.09] });
    mats.push(piel, piel2);
    function m3(geo, mat, padre) { return H.malla(H.blanco(H.uvMundo(geo.toNonIndexed ? (geo.index ? geo.toNonIndexed() : geo) : geo, .7)), mat, padre); }
    var tipo = Math.floor(r() * 4), torso = m3(pieza(tipo, T * .8, r), piel, g); torso.position.y = o.flota ? T * 1.3 : T * .95;
    // miembros: cadenas recursivas, siempre por parejas en espejo; cada eslabón más pequeño y con dos hijos a veces
    var nm = 2 + Math.floor(r() * 3);
    function cadena(padre, lado, larg, n, ang, fase) {
      var p = new THREE.Group(); padre.add(p); var t = Math.floor(r() * 4), e = m3(pieza(t, larg, r), n % 2 ? piel2 : piel, p); e.position.y = -larg / 2; p.rotation.z = ang * lado;
      huesos.push({ p: p, a: ang * lado, v: .8 + r() * 1.6, am: (.25 + r() * .5) * lado, f: fase });
      var fin = new THREE.Group(); fin.position.y = -larg; p.add(fin);
      if (n > 0) { cadena(fin, lado, larg * .68, n - 1, .5 + r() * .8, fase + .7); if (r() < .35) cadena(fin, -lado, larg * .5, n - 1, .9, fase + 1.4); }
      else { var pt = PUNTA[Math.floor(o.punta !== undefined ? o.punta : r() * PUNTA.length)], c = H.malla(new THREE.PlaneGeometry(larg * .9, larg * 1.3), H.mat('lb_' + pt + '_vga', { plano: true, corte: .5 }), fin); c.position.y = -larg * .5; caras.push(c); }
    }
    for (var i = 0; i < nm; i++) { var y = (i / nm - .3) * T * .7, larg = T * (.45 + r() * .35), ang = .7 + r() * 1.3, n = 1 + Math.floor(r() * 3), fa = r() * 6, sem = r();
      for (var l = -1; l <= 1; l += 2) { var rr = azar(Math.floor(sem * 9999) + 1), r0 = r; r = rr; var raiz = new THREE.Group(); raiz.position.set(l * T * .22, y, 0); torso.add(raiz); cadena(raiz, l, larg, n, ang, fa); r = r0; } }
    // cara de Rorschach, y a veces la misma repetida en cruz alrededor
    var ct = 'lb_' + (o.cara || CARAS[Math.floor(r() * CARAS.length)]) + '_vga', cm = H.mat(ct, { plano: true, corte: .5 }), cab = new THREE.Group(); cab.position.y = T * .62; torso.add(cab);
    var cara = H.malla(rors(T * .7, T * .9), cm, cab); caras.push(cab); var rep = r() < .5 ? 4 : 0;
    var alt = [H.tex[ct]], na = 1 + Math.floor(r() * 2); while (na--) alt.push(H.tex['lb_' + CARAS[Math.floor(r() * CARAS.length)] + '_vga']);
    var boca = H.malla(rors(T * .3, T * .16), H.mat('lb_' + BOCAS[Math.floor(r() * 3)] + '_vga', { plano: true, corte: .4 }), cab); boca.position.set(0, -T * .2, .02);
    var ojt = H.mat('lb_' + OJOS[Math.floor(r() * 4)] + '_vga', { plano: true, corte: .4 }), ojos = [], no = 1 + Math.floor(r() * 3);
    for (i = 0; i < no; i++) for (var lo = -1; lo <= 1; lo += 2) { var oj = H.malla(new THREE.PlaneGeometry(T * .2, T * .13), ojt, cab); oj.position.set(lo * T * (.13 + i * .1), T * (.1 + i * .13), .03 + i * .01); oj.scale.x = lo; ojos.push(oj); }
    if (!o.mini && r() < .75) for (var lm = -1; lm <= 1; lm += 2) { var hijo = C.crear({ semilla: (o.semilla || 1) + 5, pos: [0, 0, 0], talla: T * .3, mini: true, cara: o.cara }); H.escena.remove(hijo.g); C.lista.pop(); hijo.g.position.set(lm * T * .75, T * .5, 0); torso.add(hijo.g); huesos.push({ p: hijo.g, a: 0, v: 1.4, am: .5 * lm, f: lm }); hijo.huesos.forEach(function (h) { huesos.push(h); }); }
    for (i = 0; i < rep; i++) { var q = H.malla(rors(T * .32, T * .42), cm, cab), a = i / rep * 6.283 + .785; q.position.set(Math.cos(a) * T * .62, Math.sin(a) * T * .62, -.02); q.rotation.z = a - 1.57; }
    if (r() < .6) { var halo = m3(new THREE.TorusGeometry(T * .55, T * .04, 4, 10), piel2, cab); halo.position.z = -.05; huesos.push({ p: halo, a: 0, v: .6, am: 3.1, f: 0, gira: true }); }
    g.position.set(o.pos[0], o.pos[1], o.pos[2]); H.escena.add(g);
    var k = { g: g, torso: torso, r: T * .9, viva: true, huesos: huesos, caras: caras, y0: torso.position.y, f: r() * 6, flota: !!o.flota, T: T, muere: 0, cab: cab, cm: cm, alt: alt, boca: boca, ojos: ojos, parp: r() * 3,
      morir: function () { if (!k.viva) return; k.viva = false; k.muere = 1; C.muertos++; if (H.audio && H.audio.efecto) try { H.audio.efecto('tropiezo'); } catch (e) { } if (C.alMorir) C.alMorir(k); } };
    C.lista.push(k); return k;
  };
  C.ser = function (id, nombre, pos, semilla, o) { o = o || {}; o.semilla = semilla; o.pos = pos; var k = C.crear(o); k.fijo = true; H.npc({ id: id, nombre: nombre, pos: pos, radio: .9, obj: k }); return k; };
  var zona = null;
  C.tombola = function (x0, z0, x1, z1, n) { zona = { x0: x0, z0: z0, x1: x1, z1: z1, n: n, s: 100 }; for (var i = 0; i < n; i++) nace(); };
  function nace() { var r = azar(zona.s++), k = C.crear({ semilla: zona.s * 31, pos: [zona.x0 + r() * (zona.x1 - zona.x0), 0, zona.z0 + r() * (zona.z1 - zona.z0)], talla: .9 + r() * 1.4, flota: r() < .4 }); k.vx = r() - .5; k.vz = r() - .5; k.g.scale.setScalar(.01); k.nace = 0; }
  // disparo: toque con una criatura suelta cerca del centro de la pantalla
  var v = new THREE.Vector3();
  H.toque(function () {
    if (H.bloqueado || (H.dialogo && H.dialogo.abierto) || !H.camara) return; var mejor = null, md = 1e9;
    C.lista.forEach(function (k) { if (!k.viva || k.fijo) return; v.set(0, k.y0, 0).add(k.g.position).project(H.camara); var d = Math.hypot(v.x, v.y * .6), dist = k.g.position.distanceTo(H.camara.position);
      if (v.z < 1 && d < .28 + k.r / dist && dist < 40 && d < md) { md = d; mejor = k; } });
    if (H.cercano && H.cercano(2.6)) return; if (H.manos && H.manos.gesto) H.manos.gesto('disparo'); if (H.audio && H.audio.efecto) H.audio.efecto('dado'); C.destello = .12; if (mejor) mejor.morir();
  });
  var paso = 0;
  H.cada(function (dt, t) {
    paso += dt; if (paso < 1 / 24) return; var d = paso; paso = 0; var cy = H.s.yaw;
    for (var i = C.lista.length - 1; i >= 0; i--) { var k = C.lista[i], j;
      if (k.muere) { k.muere -= d * 1.6; var e = 1 - k.muere; for (j = 0; j < k.huesos.length; j++) { var h = k.huesos[j]; h.p.rotation.z += h.am * d * 14; h.p.position.x += h.am * d * 6; h.p.position.y += d * 3 * (j % 3); } k.g.scale.setScalar(Math.max(.01, 1 + e * .6)); k.g.scale.y = Math.max(.01, k.muere);
        if (k.muere <= 0) { H.escena.remove(k.g); C.lista.splice(i, 1); if (zona) nace(); } continue; }
      if (k.nace !== undefined && k.nace < 1) { k.nace = Math.min(1, k.nace + d * 1.5); k.g.scale.setScalar(k.nace); }
      for (j = 0; j < k.huesos.length; j++) { var b = k.huesos[j]; if (b.gira) b.p.rotation.z = t * b.v; else b.p.rotation.z = b.a + Math.sin(t * b.v + b.f) * b.am; }
      var habla = H.dialogo && H.dialogo.abierto && H.dialogo.npc && H.dialogo.npc.obj === k, sil = habla && performance.now() - (H.silabaT || 0) < 140;
      if (k.boca) { k.boca.scale.y = sil ? 2.6 : habla ? 1 : .8 + Math.sin(t * 2 + k.f) * .2; k.boca.scale.x = sil ? .8 : 1; }
      k.parp -= d; var cerr = k.parp < 0; if (k.parp < -.12) k.parp = .6 + ((k.f * 7 + t) % 3); for (j = 0; j < k.ojos.length; j++) k.ojos[j].scale.y = cerr ? .1 : 1;
      if (k.alt.length > 1) { var fr = Math.floor(t * (habla ? 9 : 2.5) + k.f) % (habla ? k.alt.length : k.alt.length * 4); k.cm.uniforms.map.value = k.alt[fr < k.alt.length ? fr : 0]; }
      if (sil) k.cab.position.z = .06; else k.cab.position.z = 0;
      k.torso.position.y = k.y0 + Math.sin(t * 1.5 + k.f) * (k.flota ? .3 : .06); k.g.rotation.y = cy + Math.sin(t * .7 + k.f) * .25; k.cab.rotation.z = Math.sin(t * 1.1 + k.f) * .12;
      if (!k.fijo && zona) { k.g.position.x += k.vx * d * 1.4; k.g.position.z += k.vz * d * 1.4; if (k.g.position.x < zona.x0 || k.g.position.x > zona.x1) k.vx *= -1; if (k.g.position.z < zona.z0 || k.g.position.z > zona.z1) k.vz *= -1; } }
  });
})();
