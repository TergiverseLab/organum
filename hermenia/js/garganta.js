// NIVEL de Hermenia. Arquitectura simétrica y fractal hecha de bloques. La garganta de Mario (gg_*) es solo el fondo: la caverna mutable.
// Eje de simetría: x = 0. El jugador entra por z = 34 y avanza hacia -z por la lengua hasta la boca mayor (la caverna mutable).
// Sitios: H.sitios.{inicio, joven, ancianos, caverna, puerta_cruasilo, plantacion, tombola, drones}
(function () {
  var B = THREE.BoxGeometry, OBJ = ['calavera', 'corazon', 'campana', 'jaula', 'copa_oro', 'llama', 'rosa', 'langosta', 'buho', 'globo', 'reloj', 'dentadura'];
  H.pedir('gg_mucosa', 'gg_velo', 'gg_lengua', 'gg_lengua_v', 'gg_dientes', 'gg_uvula', 'gg_boca', 'gg_boca_v', 'gg_boca_c',
    'lb_brutalista_vga', 'lb_losa_vga', 'lb_sillar_vga', 'lb_oxido_vga', 'lb_esmalte_vga', 'lb_vid_rey_vga', 'lb_vid_azul_vga', 'lb_vid_piscis_vga', 'lb_gr_cielo_vga', 'lb_fondo_traceria_vga', 'lb_organo_vga', 'lb_brillo_holo_vga', 'lb_brillo_purpurina_vga', 'lb_circuito_vga', 'lb_vid_santos_vga', 'lb_encaje_arana_vga',
    'lb_cara_mascarilla_vga', 'lb_cara_fayum_joven_vga', 'lb_cara_cera_vga', 'lb_terciopelo_vga', 'lb_obj_tubos_vga', 'lb_mano_relicario_vga', 'lb_ojo_fayum_vga');
  OBJ.forEach(function (o) { H.pedir('lb_obj_' + o + '_vga'); });
  function caja(w, h, d, x, y, z) { return H.xf(new B(w, h, d), x, y, z); }
  function azar(s) { return function () { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; }; }

  // ---- arco fractal: dos pilares y un dintel; encima, dos arcos de la mitad. eje 'x' (cruza la nave) o 'z' (corre a lo largo) ----
  function arco(L, cx, y, cz, w, h, g, eje, n) {
    var px = eje === 'x' ? w / 2 : 0, pz = eje === 'x' ? 0 : w / 2, i;
    for (i = -1; i <= 1; i += 2) L.push(caja(g, h, g, cx + px * i, y + h / 2, cz + pz * i));
    L.push(caja(eje === 'x' ? w + g * 1.6 : g * 1.3, g * .7, eje === 'x' ? g * 1.3 : w + g * 1.6, cx, y + h + g * .35, cz));
    if (n > 0) for (i = -1; i <= 1; i += 2) arco(L, cx + px * i * .5, y + h + g * .7, cz + pz * i * .5, w / 2, h * .62, g * .6, eje, n - 1);
  }
  // ---- torre de cruces: un cubo con cubos de un tercio pegados a sus caras, y así hacia dentro ----
  function cruz(L, x, y, z, s, n) {
    L.push(caja(s, s, s, x, y, z)); if (!n) return; var d = s * .5 + s * .19, t = s * .38, k, D = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]];
    for (k = 0; k < 5; k++) cruz(L, x + D[k][0] * d, y + D[k][1] * d, z + D[k][2] * d, t, n - 1);
  }
  // ---- plano con una boca (UV propias), mirando a +z ----
  function boca(x, y, z, w, ry) { var g = new THREE.PlaneGeometry(w, w * 1.5).toNonIndexed(); return H.xf(g, x, y, z, 0, ry || 0, 0); }

  var luces = [], sprites = [], uvulas = [], drones = [];
  H.construir(function (esc) {
    H.post.corto = 250; H.post.niveles = 9;
    H.luz.ambiente = [.30, .26, .34]; H.luz.sol = { dir: [.25, .9, .35], color: [.55, .42, .5] }; H.luz.focos = [];
    H.niebla = { color: [.07, .03, .16], cerca: 10, lejos: 80 };
    var COL = [[1.5, .15, .9], [.1, 1.3, 1.5], [.55, 1.6, .15], [1.6, 1.0, .1]], i, k, s;
    // sistema de luces: faroles por parejas simétricas a lo largo de la nave, color en secuencia
    for (i = 0; i < 12; i++) { var z = 28 - i * 7.5, c = COL[i % 4]; for (s = -1; s <= 1; s += 2) { H.luz.focos.push({ pos: [s * 7, 3.2, z], color: c, radio: 9 }); luces.push({ p: [s * 7, 3.2, z], c: c, f: i }); } }
    H.luz.focos.push({ pos: [0, 9, -52], color: [1.8, .5, .3], radio: 26 }, { pos: [-22, 4, -20], color: [.2, 1.2, 1.4], radio: 14 }, { pos: [22, 4, -20], color: [1.4, .2, 1.2], radio: 16 }, { pos: [18, 3, 22], color: [.6, 1.5, .3], radio: 14 }, { pos: [-18, 3, 22], color: [1.5, 1.1, .2], radio: 14 });

    // ---- suelos ----
    H.suelo(-27, -60, 27, 37, 0);
    H.malla(H.cocer(H.uvMundo(caja(9, .3, 97, 0, -.1, -11.5), 9)), H.mat('gg_lengua_v', { tinte: [.8, .75, .9] }));
    var lat = [caja(22.5, .3, 97, -15.75, -.15, -11.5), caja(22.5, .3, 97, 15.75, -.15, -11.5)];
    H.malla(H.cocer(H.uvMundo(H.fundir(lat), 7)), H.mat('lb_losa_vga', { tinte: [.95, .9, 1.1] }));
    // paladar: techo lejano que se mueve despacio
    H.malla(H.blanco(H.uvMundo(caja(70, .2, 110, 0, 30, -11.5), 26)), H.mat('lb_gr_cielo_vga', { plano: true, mover: [.004, .007], tinte: [.5, .42, .75] }));

    // ---- dientes: dos hileras a los lados de la lengua, con huecos bajo cada arco ----
    var D = [], E = [], r = azar(7);
    for (i = 0; i < 60; i++) { var zz = 35 - i * 1.6, h = .8 + r() * .7, w = 1.0 + r() * .35; if (Math.abs(((zz + 200) % 15) - 7) < 1.7) continue;
      for (s = -1; s <= 1; s += 2) { (zz < -24 ? D : E).push(caja(w, h, 1.35, s * 5.2, h / 2, zz), caja(w * .7, h * .35, 1.0, s * 5.2, h + h * .15, zz)); H.muro(s * 5.2 - .5, zz - .7, s * 5.2 + .5, zz + .7); } }
    H.malla(H.cocer(H.uvMundo(H.fundir(D), 1.4), { oclusion: 1.2 }), H.mat('gg_dientes', { tinte: [1.25, 1.2, 1.05] }));
    H.malla(H.cocer(H.uvMundo(H.fundir(E), 1.4), { oclusion: 1.2 }), H.mat('lb_esmalte_vga'));

    // ---- arcadas fractales: tres pórticos que cruzan la nave y dos galerías a lo largo ----
    var A = [], G = [];
    [22, 7, -8, -23, -38].forEach(function (z, j) { arco(j % 2 ? G : A, 0, 0, z, 14, 6.5 + j, 1.5, 'x', 4); H.muro(-7.8, z - .8, -6.2, z + .8); H.muro(6.2, z - .8, 7.8, z + .8); });
    for (i = 0; i < 5; i++) for (s = -1; s <= 1; s += 2) { arco(i % 2 ? A : G, s * 12, 0, 14.5 - i * 15, 9, 4.2, 1.1, 'z', 3); H.muro(s * 12 - .6, 14.5 - i * 15 - 5.1, s * 12 + .6, 14.5 - i * 15 - 3.9); H.muro(s * 12 - .6, 14.5 - i * 15 + 3.9, s * 12 + .6, 14.5 - i * 15 + 5.1); }
    H.malla(H.cocer(H.uvMundo(H.fundir(A), 3.2), { oclusion: 5 }), H.mat('lb_sillar_vga', { tinte: [1.15, 1.05, 1.1] }));
    H.malla(H.cocer(H.uvMundo(H.fundir(G), 3), { oclusion: 5 }), H.mat('lb_brutalista_vga', { tinte: [1.1, .95, 1.15] }));

    // ---- torres de cruces, cuatro en simetría, y un enjambre de cruces menores colgado sobre la nave ----
    var T = [], Tc = [];
    [[19, 5], [19, -38]].forEach(function (p) { for (s = -1; s <= 1; s += 2) { cruz(T, s * p[0], 3.2, p[1], 6.4, 3); cruz(Tc, s * p[0], 11.5, p[1], 3.6, 3); cruz(T, s * p[0], 17, p[1], 2, 2); H.muro(s * p[0] - 3.3, p[1] - 3.3, s * p[0] + 3.3, p[1] + 3.3); } });
    for (i = 0; i < 6; i++) cruz(Tc, 0, 17 + (i % 2) * 3, 30 - i * 15, 2.2, 2);
    H.malla(H.cocer(H.uvMundo(H.fundir(T), 3.2), { oclusion: 6 }), H.mat('lb_oxido_vga', { tinte: [1.2, 1.1, 1.1] }));
    H.malla(H.cocer(H.uvMundo(H.fundir(Tc), 1.6)), H.mat('lb_circuito_vga', { tinte: [1.2, 1.3, 1.1] }));

    // ---- la boca mayor y su fachada fractal de bocas (caverna mutable) ----
    var F = [boca(0, 15, -59.5, 20)], F2 = [], F3 = [];
    (function rec(L, x, y, w, n) { for (var a = -1; a <= 1; a += 2) for (var b = -1; b <= 1; b += 2) { var X = x + a * w * .78, Y = y + b * w * .86; (n === 2 ? F2 : F3).push(boca(X, Y, -59.4 + n * .1, w * .5)); if (n > 0 && Y > 6) rec(L, X, Y, w * .5, n - 1); } })(F, 0, 15, 20, 2);
    H.malla(H.blanco(H.fundir(F)), H.mat('gg_boca', { plano: true, brillo: 1.15 })); H.malla(H.blanco(H.fundir(F2)), H.mat('gg_boca_v', { plano: true })); H.malla(H.blanco(H.fundir(F3)), H.mat('gg_boca_c', { plano: true, brillo: .9 }));
    H.malla(H.cocer(H.uvMundo(caja(70, 34, 1, 0, 15, -60.2), 8)), H.mat('gg_mucosa', { tinte: [.5, .3, .4] })); H.muro(-27, -60.5, 27, -58.6);
    // muros laterales y de entrada: bocas repetidas en hilera
    var M = [], Mv = [];
    for (i = 0; i < 9; i++) for (s = -1; s <= 1; s += 2) { (i % 2 ? M : Mv).push(boca(s * 27, 6, 31 - i * 11, 8, -s * Math.PI / 2)); }
    for (i = -2; i <= 2; i++) if (i) M.push(boca(i * 10, 6, 37, 8, Math.PI));
    H.malla(H.blanco(H.fundir(M)), H.mat('lb_vid_rey_vga', { plano: true, brillo: 1.1 })); H.malla(H.blanco(H.fundir(Mv)), H.mat('lb_vid_azul_vga', { plano: true, brillo: 1.1 }));
    H.muro(-28, -61, -26.6, 38); H.muro(26.6, -61, 28, 38); H.muro(-28, 36.6, 28, 38);

    // ---- campanillas: úvulas de tres bolas, la mayor en la boca mayor y una bajo cada pórtico ----
    function uvula(x, y, z, e) { var g = new THREE.Group(), m = H.mat('gg_uvula', { viva: false, tinte: [1.3, .9, .9] }), j;
      for (j = 0; j < 4; j++) { var q = new THREE.SphereGeometry(e * (.5 + j * .12), 7, 5).toNonIndexed(); H.malla(H.cocer(H.xf(q, 0, -e * j * .85, 0, 0, 0, 0, 1, 1.5, 1), { base: .9 }), m, g); }
      g.position.set(x, y, z); esc.add(g); uvulas.push({ g: g, f: x + z }); }
    uvula(0, 13.5, -57.5, 2.2); [22, 7, -8, -23, -38].forEach(function (z, j) { uvula(0, 6.2 + j, z, .45); });

    // ---- faroles (cubos de brillo que parpadean en secuencia) ----
    for (k = 0; k < 4; k++) { var Lg = []; luces.forEach(function (l) { if (l.f % 4 === k) { Lg.push(caja(.5, .5, .5, l.p[0], l.p[1], l.p[2]), caja(.12, 3.2, .12, l.p[0], 1.6, l.p[2])); } });
      var mm = H.mat('lb_brillo_holo_vga', { plano: true, sinNiebla: true, tinte: COL[k] }); H.malla(H.blanco(H.uvMundo(H.fundir(Lg), .6)), mm); luces['m' + k] = mm; }

    // ---- collage flotante: el mismo objeto repetido en hilera, en espejo a ambos lados ----
    function cartel(tex, x, y, z, alto, ancho, fase, quieto) { var m = H.malla(new THREE.PlaneGeometry(ancho, alto), H.mat(tex, { plano: true, corte: .5 })); m.position.set(x, y, z); sprites.push({ m: m, y: y, f: fase, q: quieto }); return m; }
    OBJ.forEach(function (o, j) { var z = 30 - j * 7.4; for (i = 0; i < 4; i++) for (s = -1; s <= 1; s += 2) cartel('lb_obj_' + o + '_vga', s * (8.6 + i * 1.5), 1.2 + i * 1.5 + (j % 3) * .5, z - i * .9, 1.5, 1.1, j + i * .7); });
    for (i = 0; i < 14; i++) for (s = -1; s <= 1; s += 2) cartel('lb_ojo_fayum_vga', s * (2 + (i % 3) * 1.2), 9 + (i % 4) * 1.6, 30 - i * 6.3, .9, 1.4, i * 1.3);

    // ---- plantación de cristos cultivados (izquierda, cerca de la entrada) ----
    var P = [], Pv = [], pr = azar(3);
    for (i = 0; i < 4; i++) for (k = 0; k < 4; k++) { var x = -23.5 + i * 2.6, z2 = 31 - k * 3, hh = 1.6 + pr() * 1.6;
      P.push(caja(.16, hh, .16, x, hh / 2, z2), caja(1.1, .16, .16, x, hh * .8, z2)); Pv.push(caja(.7, .5, .7, x, .25, z2));
      cartel('lb_cara_mascarilla_vga', x, hh * .8 + .15, z2 + .12, .62, .47, i + k, true); cartel('lb_mano_relicario_vga', x - .55, hh * .8, z2 + .1, .5, .25, 0, true); cartel('lb_mano_relicario_vga', x + .55, hh * .8, z2 + .1, .5, .25, 0, true); }
    H.malla(H.cocer(H.uvMundo(H.fundir(P), 1)), H.mat('lb_vid_santos_vga')); H.malla(H.cocer(H.uvMundo(H.fundir(Pv), 1)), H.mat('gg_lengua_v'));

    // ---- puerta del Cruasilo (fachada de tubos de órgano, a la izquierda) ----
    var O = []; for (i = 0; i < 13; i++) { var a = Math.abs(i - 6); O.push(H.xf(new THREE.CylinderGeometry(.28, .28, 11 - a * 1.3, 6).toNonIndexed(), -25.6, (11 - a * 1.3) / 2, -20 + (i - 6) * .62)); }
    H.malla(H.cocer(H.uvMundo(H.fundir(O), 2.2), { oclusion: 3 }), H.mat('lb_organo_vga', { tinte: [1.2, 1.25, 1.3] }));
    H.malla(H.cocer(H.uvMundo(caja(.4, 3.2, 2, -25.2, 1.6, -20), 2)), H.mat('lb_encaje_arana_vga', { tinte: [.3, .3, .35] }));

    // ---- drones que transportan vírgenes: dos órbitas en espejo ----
    function dron(sig) { var g = new THREE.Group(), cu = H.mat('lb_circuito_vga', { plano: true, tinte: [.9, 1.2, 1] }), he = [];
      H.malla(H.blanco(H.uvMundo(new B(1.3, .22, 1.3).toNonIndexed(), 1)), cu, g).position.y = 2.9;
      for (var j = 0; j < 4; j++) { var hm = H.malla(H.blanco(new B(1.1, .03, .12).toNonIndexed()), H.mat(null, { plano: true, tinte: [.1, 1, .5] }), g); hm.position.set(j < 2 ? -.8 : .8, 3.1, j % 2 ? -.8 : .8); he.push(hm); }
      H.malla(H.blanco(H.uvMundo(new THREE.ConeGeometry(.75, 2.3, 7).toNonIndexed(), .8)), H.mat('lb_terciopelo_vga', { plano: true, tinte: [.5, .7, 1.5] }), g).position.y = 1.15;
      var cara = H.malla(new THREE.PlaneGeometry(.6, .8), H.mat('lb_cara_fayum_joven_vga', { plano: true, corte: .5 }), g); cara.position.y = 2.25;
      var halo = H.malla(H.blanco(new THREE.TorusGeometry(.55, .05, 4, 12).toNonIndexed()), H.mat('lb_brillo_purpurina_vga', { plano: true, tinte: [1.6, 1.3, .3] }), g); halo.position.y = 2.3;
      esc.add(g); var n = H.npc({ id: 'dron_virgen' + (sig > 0 ? 1 : 2), arbol: 'dron_virgen', nombre: 'Virgen transportada', pos: [0, 0, 0], radio: .8 }); drones.push({ g: g, he: he, cara: cara, halo: halo, s: sig, n: n }); }
    dron(1); dron(-1);

    // ---- seres y sitios ----
    H.sitios = { inicio: [0, 0, 33], joven: [0, 0, 24], ancianos: [-2.6, 0, 16], caverna: [0, 0, -55], puerta_cruasilo: [-24.2, 0, -20], plantacion: [-19, 0, 26], tombola: [17, 0, -18], drones: [0, 0, -15] };
    if (H.Seres) {
      var jv = H.Seres.joven({ pos: [1.6, 0, 24], yaw: -1.2, semilla: 4 }); H.npc({ id: 'joven', nombre: 'Trapezoide joven', pos: [1.6, 0, 24], radio: .6, obj: jv, retrato: 'rt_joven' });
      var an = H.Seres.anciano({ pos: [-2.6, 0, 15], yaw: 1, cual: 'a' }); H.npc({ id: 'anciano', nombre: 'Trapezoide anciano', pos: [-2.6, 0, 15], radio: .6, obj: an, retrato: 'rt_anciano' });
      H.Seres.anciano({ pos: [2.8, 0, 1], yaw: -1, cual: 'b' }); H.Seres.dado({ pos: [-1.5, 0, 20] });
    }
    H.npc({ id: 'caverna', nombre: 'Caverna mutable', pos: [0, 0, -56.5], radio: 2.5 });
    H.npc({ id: 'puerta', nombre: 'Puerta del Cruasilo', pos: [-24.6, 0, -20], radio: 1, destino: 'cruasilo' });
    H.npc({ id: 'cristo', nombre: 'Cristo cultivado', pos: [-18.3, 0, 28], radio: .8 });
    H.npc({ id: 'relicario', nombre: 'Relicario de exvotos', pos: [9.2, 0, 30], radio: .8 });
    if (H.Criaturas) { var K = H.Criaturas;
      K.ser('ecoico', 'Ecoico', [9.5, 0, 12], 11, { cara: 'cara_fayum_joven', talla: 1.5 }); K.ser('ultronico', 'Ultrónico', [-9.5, 0, -2], 23, { cara: 'cara_maniqui_a', piel: 'lb_oxido_vga', talla: 1.9 });
      K.ser('serpiente', 'Serpiente de enamorado', [9.5, 0, -30], 37, { cara: 'cara_cera', piel: 'lb_brillo_lentejuelas_vga', talla: 2.2 }); K.ser('corona', 'Corona de antidudas', [-9.5, 0, -44], 41, { cara: 'cara_rey', talla: 1.3, flota: true });
      K.ser('pomo', 'Pomo de abismo', [0, 0, -30], 53, { cara: 'obj_buho', piel: 'lb_brillo_holo_vga', talla: 1.6, flota: true }); K.ser('saltador', 'Saltador', [3, 0, -46], 67, { cara: 'cara_momia', talla: 1.7 });
      K.tombola(13, -32, 25.5, -8, 7); }
    H.s.x = 0; H.s.z = 33; H.s.yaw = 0;
  });

  var paso = 0;
  H.cada(function (dt, t) {
    paso += dt; if (paso < 1 / 24) return; paso = 0;                    // todo lo animado del nivel va a 24 poses por segundo
    var cy = H.s.yaw, i;
    for (i = 0; i < sprites.length; i++) { var s = sprites[i]; s.m.rotation.y = cy; if (!s.q) s.m.position.y = s.y + Math.sin(t * 1.3 + s.f) * .25; }
    for (i = 0; i < uvulas.length; i++) { var u = uvulas[i]; u.g.rotation.z = Math.sin(t * 1.7 + u.f) * .22; u.g.rotation.x = Math.sin(t * 1.1 + u.f) * .12; u.g.scale.y = 1 + Math.sin(t * 2.3 + u.f) * .08; }
    for (i = 0; i < 4; i++) if (luces['m' + i]) luces['m' + i].uniforms.brillo.value = (Math.floor(t * 3) % 4 === i) ? 2.2 : .7;
    for (i = 0; i < drones.length; i++) { var d = drones[i], a = t * .22 * d.s + (d.s > 0 ? 0 : Math.PI), x = Math.sin(a) * 3.4 * d.s, z = -15 + Math.cos(a) * 22;
      d.g.position.set(x, .9 + Math.sin(t * 2 + i) * .25, z); d.g.rotation.z = Math.sin(t * 1.4 + i) * .07; d.cara.rotation.y = cy; d.halo.rotation.y = cy;
      for (var j = 0; j < 4; j++) d.he[j].rotation.y = t * 40 + j; d.n.pos[0] = x; d.n.pos[2] = z; }
  });
})();
