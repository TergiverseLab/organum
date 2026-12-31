// ESPACIOS laterales del crucero (se entra por los huecos de z = -17..2 en los muros de la nave) y la peana del antirreloj.
//   Este (x 27..67): SALA DEL DADO. Esponja de Menger girando en el aire, pirámides de Sierpinski, tómbola de criaturas al azar.
//   Oeste (x -67..-27): ATRIO DEL CRUASILO. Árbol fractal de tubos de órgano, muro de exvotos, relicario y la puerta que lleva a Organum.
(function () {
  var B = THREE.BoxGeometry; function caja(w, h, d, x, y, z) { return H.xf(new B(w, h, d), x, y, z); }
  H.pedir('lb_exvoto_muro_vga', 'lb_exvoto_tabla_vga', 'lb_gr_engranajes_vga', 'lb_vid_piscis_vga', 'lb_engranajes_vga', 'lb_fondo_piramides_vga', 'lb_gr_esqueleto_vga', 'lb_obj_relicario_vga', 'lb_obj_exvoto_vga', 'lb_obj_dado_vga', 'lb_tubos_vga', 'lb_gr_rueda_libros_vga', 'lb_cara_mascarilla_vga', 'lb_vid_santos_vga');
  var giran = [], faros = [], item = null;
  function menger(L, x, y, z, s, n) { if (!n) { L.push(caja(s, s, s, x, y, z)); return; } var t = s / 3, a, b, c; for (a = -1; a <= 1; a++) for (b = -1; b <= 1; b++) for (c = -1; c <= 1; c++) if ((a === 0) + (b === 0) + (c === 0) < 2) menger(L, x + a * t, y + b * t, z + c * t, t, n - 1); }
  function sierp(L, x, y, z, s, n) { if (!n) { L.push(H.xf(new THREE.ConeGeometry(s * .62, s * .82, 4).toNonIndexed(), x, y + s * .41, z, 0, .785, 0)); return; } var h = s / 2, q = h / 2; sierp(L, x - q, y, z - q, h, n - 1); sierp(L, x + q, y, z - q, h, n - 1); sierp(L, x - q, y, z + q, h, n - 1); sierp(L, x + q, y, z + q, h, n - 1); sierp(L, x, y + h * .82, z, h, n - 1); }
  function rama(L, N, x, y, z, ax, az, l, r, n) {                       // árbol de tubos: cada tubo se abre en dos en espejo y en uno central
    var g = new THREE.CylinderGeometry(r * .8, r, l, 6).toNonIndexed(); g.translate(0, l / 2, 0); L.push(H.xf(g, x, y, z, ax, 0, az));
    var e = new THREE.Euler(ax, 0, az), v = new THREE.Vector3(0, l, 0).applyEuler(e), X = x + v.x, Y = y + v.y, Z = z + v.z; N.push(caja(r * 2.6, r * .5, r * 2.6, X, Y, Z));
    if (n > 0) { rama(L, N, X, Y, Z, ax + .55, az + .5, l * .68, r * .7, n - 1); rama(L, N, X, Y, Z, ax + .55, az - .5, l * .68, r * .7, n - 1); rama(L, N, X, Y, Z, ax - .75, az, l * .6, r * .66, n - 1); } }
  function panel(L, x, y, z, w, h, ry) { L.push(H.xf(new THREE.PlaneGeometry(w, h).toNonIndexed(), x, y, z, 0, ry, 0)); }
  H.construir(function (esc) {
    var COL = [[1.5, .15, .9], [.1, 1.3, 1.5], [.55, 1.6, .15], [1.6, 1.0, .1]], i, s;
    // luces de las dos salas: anillos de focos
    for (s = -1; s <= 1; s += 2) for (i = 0; i < 8; i++) { var a = i / 8 * 6.283; H.luz.focos.push({ pos: [s * 47 + Math.cos(a) * 15, 3, -7.5 + Math.sin(a) * 15], color: COL[(i + (s > 0 ? 0 : 2)) % 4], radio: 11 }); faros.push([s * 47 + Math.cos(a) * 15, -7.5 + Math.sin(a) * 15, i % 4]); }
    H.luz.focos.push({ pos: [47, 12, -7.5], color: [1.8, .4, 1.4], radio: 22 }, { pos: [-47, 9, -7.5], color: [.3, 1.5, 1.4], radio: 22 }, { pos: [-2.2, 2.2, 28.5], color: [1.6, 1.3, .3], radio: 6 });
    // suelos, techos y muros (paneles repetidos)
    var S = [caja(41, .3, 41, 47, -.15, -7.5), caja(41, .3, 41, -47, -.15, -7.5)];
    H.malla(H.cocer(H.uvMundo(S[0], 5)), H.mat('lb_esmalte_vga', { tinte: [.9, .85, 1.1] })); H.malla(H.cocer(H.uvMundo(S[1], 6)), H.mat('lb_gr_engranajes_vga', { tinte: [.9, .95, 1.2] }));
    var Pe = [], Po = [], Px = [];
    for (i = 0; i < 5; i++) { var q = -24 + i * 8.25; panel(Pe, 27.5 + 4 + i * 8, 6, -27.9, 8, 12, 0); panel(Pe, 27.5 + 4 + i * 8, 6, 12.9, 8, 12, Math.PI); panel(Pe, 67.4, 6, q, 8.25, 12, -Math.PI / 2);
      panel(i % 2 ? Px : Po, -27.5 - 4 - i * 8, 6, -27.9, 8, 12, 0); panel(i % 2 ? Po : Px, -27.5 - 4 - i * 8, 6, 12.9, 8, 12, Math.PI); if (i !== 2) panel(Px, -67.4, 6, q, 8.25, 12, Math.PI / 2); }
    H.malla(H.blanco(H.fundir(Pe)), H.mat('lb_fondo_piramides_vga', { plano: true })); H.malla(H.blanco(H.fundir(Po)), H.mat('lb_exvoto_muro_vga', { plano: true })); H.malla(H.blanco(H.fundir(Px)), H.mat('lb_gr_esqueleto_vga', { plano: true, tinte: [1, .8, 1.2] }));
    H.muro(27, -29, 68, -27.6); H.muro(27, 12.6, 68, 14); H.muro(67.2, -29, 69, 14); H.muro(-68, -29, -27, -27.6); H.muro(-68, 12.6, -27, 14); H.muro(-69, -29, -67.2, 14);
    // marcos fractales de los dos pasos del crucero
    var F = []; for (s = -1; s <= 1; s += 2) for (i = 0; i < 4; i++) { var k = 1 - i * .2; F.push(caja(1.2 * k, 12 * k, 1.2 * k, s * (27 + i * 1.6), 6 * k, -17 - i * .4), caja(1.2 * k, 12 * k, 1.2 * k, s * (27 + i * 1.6), 6 * k, 2 + i * .4), caja(1.2 * k, 1.2 * k, 21 + i * .8, s * (27 + i * 1.6), 12 * k + .6 * k, -7.5)); }
    H.malla(H.cocer(H.uvMundo(H.fundir(F), 2.5), { oclusion: 5 }), H.mat('lb_sillar_vga', { tinte: [1.2, 1.1, 1.2] }));

    // ---- SALA DEL DADO ----
    var Mg = []; menger(Mg, 0, 0, 0, 13.5, 3); var mm = H.malla(H.cocer(H.uvMundo(H.fundir(Mg), 2.2), { base: .75 }), H.mat('lb_circuito_vga', { tinte: [1.3, 1.1, 1.5], plano: false })); mm.position.set(47, 13.5, -7.5); giran.push({ m: mm, v: [.11, .17, .07] });
    var Mi = []; menger(Mi, 0, 0, 0, 3.2, 2); var mi = H.malla(H.cocer(H.uvMundo(H.fundir(Mi), 1), { base: 1 }), H.mat('lb_brillo_holo_vga', { plano: true, tinte: [1.5, .5, 1.3], mover: [.05, .08] })); mi.position.set(47, 13.5, -7.5); giran.push({ m: mi, v: [-.5, -.3, .4] });
    var Sp = []; [[33, -22], [61, -22], [33, 7], [61, 7]].forEach(function (p) { sierp(Sp, p[0], 0, p[1], 9, 4); H.muro(p[0] - 4.2, p[1] - 4.2, p[0] + 4.2, p[1] + 4.2); });
    H.malla(H.cocer(H.uvMundo(H.fundir(Sp), 1.5), { oclusion: 3 }), H.mat('lb_vid_piscis_vga', { tinte: [1.1, 1.1, 1.1] }));
    if (H.Criaturas) H.Criaturas.tombola(38, -20, 58, 5, 11);

    // cristos frutales de Samaniego: cosecha en hileras junto al muro del fondo
    var Cr = []; for (i = 0; i < 9; i++) for (s = 0; s < 2; s++) { var cx = 38 + i * 2.2, cz = -25.5 + s * 2.4, ch = 1.8 + ((i * 7 + s * 3) % 5) * .3; Cr.push(caja(.16, ch, .16, cx, ch / 2, cz), caja(1.1, .16, .16, cx, ch * .8, cz));
      var cc = H.malla(new THREE.PlaneGeometry(.47, .62), H.mat('lb_cara_mascarilla_vga', { plano: true, corte: .5 })); cc.position.set(cx, ch * .8 + .15, cz + .12); giran.push({ m: cc, cartel: true }); }
    H.malla(H.cocer(H.uvMundo(H.fundir(Cr), 1)), H.mat('lb_vid_santos_vga')); H.muro(37, -26.5, 57, -22.3); H.npc({ id: 'cristo', nombre: 'Cristos frutales', pos: [47, 0, -21.6], radio: 1.6 });
    H.npc({ id: 'tombola', nombre: 'Camión de tómbola', pos: [29.5, 0, -7.5], radio: 1.6 });

    // ---- ATRIO DEL CRUASILO ----
    var Tu = [], Nu = []; rama(Tu, Nu, -47, 0, -7.5, 0, 0, 6.5, .75, 5); for (s = -1; s <= 1; s += 2) { rama(Tu, Nu, -58, 0, -7.5 + s * 12, 0, 0, 3.6, .4, 4); rama(Tu, Nu, -36, 0, -7.5 + s * 12, 0, 0, 3.6, .4, 4); H.muro(-58.5, -8 + s * 12, -57.5, -7 + s * 12); H.muro(-36.5, -8 + s * 12, -35.5, -7 + s * 12); } H.muro(-47.9, -8.4, -46.1, -6.6);
    H.malla(H.cocer(H.uvMundo(H.fundir(Tu), 1.6), { oclusion: 3 }), H.mat('lb_organo_vga', { tinte: [1.3, 1.3, 1.4] })); H.malla(H.cocer(H.uvMundo(H.fundir(Nu), .8)), H.mat('lb_brillo_holo_vga', { plano: true, tinte: [.5, 1.5, 1.3] }));
    // puerta: fachada de tubos en abanico alrededor de un hueco negro
    var O = [], hueco; for (i = 0; i < 25; i++) { var d = Math.abs(i - 12), hh = 15 - d * 1.0; if (d < 3) continue; O.push(H.xf(new THREE.CylinderGeometry(.3, .3, hh, 6).toNonIndexed(), -66.8, hh / 2, -7.5 + (i - 12) * .66)); }
    for (i = 0; i < 7; i++) O.push(H.xf(new THREE.CylinderGeometry(.3, .3, 9 - Math.abs(i - 3) * 1.4, 6).toNonIndexed(), -66.8, 4.6 + (9 - Math.abs(i - 3) * 1.4) / 2 + 2, -7.5 + (i - 3) * .66));
    H.malla(H.cocer(H.uvMundo(H.fundir(O), 2.2), { oclusion: 3 }), H.mat('lb_tubos_vga', { tinte: [1.3, 1.25, 1.2] }));
    H.malla(H.blanco(caja(.2, 4.4, 3.6, -67.1, 2.2, -7.5)), H.mat(null, { plano: true, tinte: [0, 0, 0] }));
    H.npc({ id: 'puerta', nombre: 'Motor del Cruasilo', pos: [-65.6, 0, -7.5], radio: 1.4, destino: 'cruasilo' });
    var rl = H.malla(new THREE.PlaneGeometry(1.6, 2.2), H.mat('lb_obj_relicario_vga', { plano: true, corte: .5 })); rl.position.set(-40, 1.3, 6); giran.push({ m: rl, cartel: true }); H.npc({ id: 'relicario', nombre: 'Relicario de exvotos', pos: [-40, 0, 6], radio: .9 });
    for (i = 0; i < 30; i++) { var ex = H.malla(new THREE.PlaneGeometry(.5, .9), H.mat(i % 2 ? 'lb_obj_exvoto_vga' : 'lb_obj_corazon_vga', { plano: true, corte: .5 })); ex.position.set(-40 + Math.cos(i * 2.4) * (1.2 + i * .09), .6 + i * .22, 6 + Math.sin(i * 2.4) * (1.2 + i * .09)); giran.push({ m: ex, cartel: true, y: ex.position.y, f: i }); }

    // ---- ABISMO CON POMO: corta la nave de lado a lado. Al girar el pomo se abre el propio vacío y puede cruzarse ----
    var ab = { hojas: [], abierto: 0, va: 0 }; H.abismo = ab;
    for (s = -1; s <= 1; s += 2) { var hj = new THREE.Group(); hj.position.set(s * 26.6, .1, -33); var pl = H.malla(H.blanco(H.xf(new THREE.PlaneGeometry(26.6, 6).toNonIndexed(), -s * 13.3, 0, 0, -Math.PI / 2, 0, 0)), H.mat(null, { plano: true, sinNiebla: true, tinte: [0, 0, 0] }), hj); esc.add(hj); ab.hojas.push({ g: hj, s: s }); }
    var Bo = []; for (i = -13; i <= 13; i++) { if (Math.abs(i) < 2) continue; Bo.push(caja(1.6, .5, .4, i * 2, .25, -29.9), caja(1.6, .5, .4, i * 2, .25, -36.1)); } H.malla(H.cocer(H.uvMundo(H.fundir(Bo), 1.2)), H.mat('lb_sillar_vga'));
    ab.muro = { x0: -27, z0: -36, x1: 27, z1: -30 }; H.muros.push(ab.muro);
    var pomo = new THREE.Group(), lat = H.mat('lb_herraje_vga', { plano: true, sinNiebla: true, tinte: [1.7, 1.3, .5] });
    H.malla(H.blanco(H.uvMundo(new THREE.SphereGeometry(.4, 9, 7).toNonIndexed(), .8)), lat, pomo).position.y = 1.35; H.malla(H.blanco(H.uvMundo(new THREE.CylinderGeometry(.14, .2, 1.1, 7).toNonIndexed(), .8)), lat, pomo).position.y = .55; H.malla(H.blanco(H.uvMundo(new THREE.CylinderGeometry(.6, .6, .12, 9).toNonIndexed(), .8)), lat, pomo).position.y = .06;
    pomo.position.set(0, 0, -29.4); esc.add(pomo); ab.pomo = pomo; H.luz.focos.push({ pos: [0, 2.5, -28.5], color: [1.6, 1.2, .3], radio: 7 });
    H.npc({ id: 'pomo', nombre: 'Pomo del abismo', pos: [0, 0, -29.2], radio: 1.3, obj: { girar: function () { ab.va = 1; var k = H.muros.indexOf(ab.muro); if (k >= 0) H.muros.splice(k, 1); } } });

    // ---- peana del antirreloj, a la entrada ----
    var Pn = []; for (i = 0; i < 5; i++) Pn.push(caja(1.4 - i * .25, .26, 1.4 - i * .25, -2.2, .13 + i * .26, 28.5)); H.malla(H.cocer(H.uvMundo(H.fundir(Pn), 1)), H.mat('lb_sillar_vga')); H.muro(-2.8, 27.9, -1.6, 29.1);
    if (H.manos && H.manos.hacerReloj) { item = H.manos.hacerReloj(.55); item.g.position.set(-2.2, 1.85, 28.5); esc.add(item.g);
      H.npc({ id: 'antirreloj', nombre: 'Antirreloj', pos: [-2.2, 0, 28.5], radio: 1.1, alCoger: function () { esc.remove(item.g); item = null; H.npcs = H.npcs.filter(function (n) { return n.id !== 'antirreloj'; }); } }); }
    // faroles de las salas
    for (i = 0; i < 4; i++) { var Lg = []; faros.forEach(function (f) { if (f[2] === i) Lg.push(caja(.6, .6, .6, f[0], 3, f[1]), caja(.14, 3, .14, f[0], 1.5, f[1])); }); var m = H.mat('lb_brillo_holo_vga', { plano: true, sinNiebla: true, tinte: COL[i] }); H.malla(H.blanco(H.uvMundo(H.fundir(Lg), .6)), m); faros['m' + i] = m; }
  });
  var paso = 0;
  H.cada(function (dt, t) {
    paso += dt; if (paso < 1 / 24) return; var d = paso, i; paso = 0;
    for (i = 0; i < giran.length; i++) { var g = giran[i]; if (g.cartel) { g.m.rotation.y = H.s.yaw; if (g.y) g.m.position.y = g.y + Math.sin(t * 1.2 + g.f) * .2; } else { g.m.rotation.x += g.v[0] * d; g.m.rotation.y += g.v[1] * d; g.m.rotation.z += g.v[2] * d; } }
    for (i = 0; i < 4; i++) if (faros['m' + i]) faros['m' + i].uniforms.brillo.value = (Math.floor(t * 4) % 4 === i) ? 2.4 : .6;
    var ab = H.abismo; if (ab) { ab.abierto += (ab.va - ab.abierto) * .08; ab.hojas[0].g.rotation.z = ab.abierto * 1.45; ab.hojas[1].g.rotation.z = -ab.abierto * 1.45; ab.pomo.rotation.y = ab.abierto * 9; ab.pomo.position.y = Math.sin(t * 1.6) * .05; }
    if (item) { item.g.rotation.y = t * 1.3; item.g.position.y = 1.85 + Math.sin(t * 2) * .12; item.ag[0].rotation.z = -t * 3; item.ag[1].rotation.z = t * .4 + Math.floor(t * 1.7) * .9; }
  });
})();
