// TRAPEZOIDE JOVEN. Lore de Mario (Virreina y Delmiria, corpus 01 a 04) y su lámina de referencia:
// muchacho larguirucho con ropa de facetas irisadas, correas y botas en punta, ángeles blancos y demonios rojos
// saliéndole de los hombros, un randomizador rodando, Hermenia y sus abismos detrás, los ancianos mirando.
// Para cambiar lo que dice, tocar solo FICHA y ARBOL.
(function () {
  var T = B.trap = { th: 0, w: 0, nivel: 0, lado: 1, tropiezo: 0, p: 0, cad: { 1: [], '-1': [] } };

  B.ficha = {
    nombre: 'Trapezoide',
    que: 'Ser consagrado al equilibrio, el del cuerpo y el de la moral. Una ciudad se sostiene en sus equilibrios.',
    habitat: 'Hermenia, la ciudad donde los abismos tienen pomo. Se le encuentra también en el Cruasilo.',
    costumbres: [
      'De joven saborea el tropiezo que le provoca un randomizador.',
      'Lleva toda la vida una retención de todas las caídas y tropiezos posibles.',
      'De anciano se viste con el material de un pomo de abismo y se lanza a una caída sin fondo. Su cuerpo no debe tocar suelo: eso es cosa de posasuelos.',
      'En sus hombreras viven un ángel y un demonio. Cuando duda, al ángel le nace un microdemonio y al demonio un microángel, y así al infinito.'
    ]
  };

  // ---------- piezas ----------
  var UP = new THREE.Vector3(0, 1, 0), bola = new THREE.SphereGeometry(1, 7, 5), ico = new THREE.IcosahedronGeometry(1, 0), tetra = new THREE.TetrahedronGeometry(1, 0);
  var PIEL = [1, .9, .84], ROJO = [1, .16, .12], PIEDRA = [.95, .92, .86];
  function pon(padre, geo, gris, x, y, z, sx, sy, sz, color, iris, tex) { var m = B.malla(geo, gris, x, y, z, tex, color, iris); if (sx !== undefined) m.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz); padre.add(m); return m; }
  function hueso(padre, l, r1, r2, gris, color) { return pon(padre, new THREE.CylinderGeometry(r1, r2, l, 5), gris, 0, -l / 2, 0, 1, 1, 1, color); }   // cuelga de su articulación
  function grupo(padre, x, y, z) { var g = new THREE.Group(); g.position.set(x, y, z); padre.add(g); return g; }
  function faceta(padre, x, y, z, sx, sy, sz, g) { var m = pon(padre, ico, g || .95, x, y, z, sx, sy, sz, null, .75); m.rotation.set(x * 7, y * 5, z * 3); return m; }

  function consejero(tipo, s) {                    // tipo 1 ángel blanco, -1 demonio rojo
    var g = new THREE.Group(), col = tipo > 0 ? [1, .98, .92] : ROJO, gr = tipo > 0 ? 1 : .85;
    pon(g, new THREE.ConeGeometry(s * .2, s * .55, 5), gr, 0, s * .3, 0, 1, 1, 1, col); pon(g, bola, gr, 0, s * .68, 0, s * .15, s * .16, s * .15, col);
    pon(g, bola, 0, -s * .05, s * .7, s * .13, s * .03); pon(g, bola, 0, s * .05, s * .7, s * .13, s * .03);
    [-1, 1].forEach(function (k) {
      var b = grupo(g, k * s * .15, s * .5, 0); b.rotation.z = k * (1.9 + Math.random() * .8); hueso(b, s * .36, s * .03, s * .02, gr, col);                 // bracitos al aire
      var p = grupo(g, k * s * .08, s * .08, 0); p.rotation.set(-.5 + Math.random(), 0, k * .4); hueso(p, s * .36, s * .04, s * .025, gr, col);             // piernas pataleando
      if (tipo > 0) { var a = pon(g, new THREE.ConeGeometry(s * .22, s * .75, 3), 1, k * s * .34, s * .56, -s * .12); a.scale.z = .1; a.rotation.z = -k * .9; g.userData['ala' + k] = a; }
      else { var c = pon(g, new THREE.ConeGeometry(s * .045, s * .22, 4), .6, k * s * .09, s * .86, 0, 1, 1, 1, ROJO); c.rotation.z = -k * .5; }
    });
    if (tipo > 0) pon(g, new THREE.TorusGeometry(s * .14, s * .02, 4, 10), 1, 0, s * .95, 0, 1, 1, 1, [1, .95, .6]).rotation.x = 1.4;
    else { var r = grupo(g, 0, s * .12, -s * .12); r.rotation.x = 2.2; hueso(r, s * .5, s * .025, s * .01, .8, ROJO); }
    return g;
  }

  // un cuerpo de trapezoide; anciano = más alto, quieto, envuelto en facetas
  function cuerpo(anciano) {
    var R = {}, e = R.eje = new THREE.Group(), tor = R.torso = grupo(e, 0, 1.1, 0), gPiel = anciano ? .8 : .96;
    R.pierna = {}; R.brazo = {};
    [-1, 1].forEach(function (k) {
      var c = grupo(e, k * .1, 1.1, 0), r = grupo(c, 0, -.52, 0), L = { cadera: c, rodilla: r };
      hueso(c, .52, .05, .04, gPiel, PIEL); hueso(r, .5, .04, .03, gPiel, PIEL);
      faceta(c, 0, -.14, 0, .15, .17, .15);                                                        // bombacho de facetas
      pon(c, new THREE.TorusGeometry(.06, .012, 4, 8), .25, 0, -.36, 0).rotation.x = 1.57; pon(r, new THREE.TorusGeometry(.05, .012, 4, 8), .25, 0, -.12, 0).rotation.x = 1.57; pon(r, new THREE.TorusGeometry(.045, .012, 4, 8), .25, 0, -.3, 0).rotation.x = 1.57;   // correas
      var bota = pon(r, new THREE.ConeGeometry(.07, .34, 4), .95, 0, -.5, .1, 1, 1, 1, null, .7); bota.rotation.x = 1.45;                                   // bota en punta
      R.pierna[k] = L;
    });
    faceta(tor, 0, 0, 0, .25, .2, .2);                                                             // cadera
    pon(tor, new THREE.CylinderGeometry(.13, .09, .45, 6), gPiel, 0, .26, 0, 1, 1, .6, PIEL);       // tronco flaco
    pon(tor, new THREE.TorusGeometry(.1, .012, 4, 8), .25, 0, .2, 0, 1, 1, .7).rotation.x = 1.57; pon(tor, new THREE.BoxGeometry(.02, .36, .02), .25, .07, .32, .09).rotation.z = .25; pon(tor, new THREE.BoxGeometry(.02, .36, .02), .25, -.07, .32, .09).rotation.z = -.25;   // arnés
    // hombreras: racimos de facetas
    [-1, 1].forEach(function (k) {
      faceta(tor, k * .25, .52, 0, .2, .15, .19); faceta(tor, k * .38, .46, -.03, .13, .12, .13); faceta(tor, k * .14, .46, .1, .1, .12, .08); pon(tor, tetra, .95, k * .3, .62, -.04, .1, .1, .1, null, .75);
      var h = grupo(tor, k * .24, .46, 0), co = grupo(h, 0, -.44, 0), B_ = { hombro: h, codo: co };
      hueso(h, .44, .034, .028, gPiel, PIEL); hueso(co, .44, .028, .022, gPiel, PIEL);
      var m = grupo(co, 0, -.45, 0); pon(m, new THREE.BoxGeometry(.07, .08, .025), gPiel, 0, -.03, 0, 1, 1, 1, PIEL);
      for (var i = 0; i < 4; i++) { var d = grupo(m, (i - 1.5) * .022, -.07, 0); d.rotation.z = (i - 1.5) * .16; hueso(d, .13, .01, .007, gPiel, PIEL); }
      var pu = grupo(m, k * .04, -.02, 0); pu.rotation.z = k * 1.1; hueso(pu, .08, .011, .008, gPiel, PIEL);
      R.brazo[k] = B_;
    });
    if (anciano) { faceta(tor, 0, .2, 0, .32, .42, .26, .8); faceta(tor, 0, -.3, 0, .26, .4, .22, .75); }      // el anciano ya va vestido de pomo de abismo
    pon(tor, new THREE.CylinderGeometry(.035, .045, .18, 5), gPiel, 0, .6, 0, 1, 1, 1, PIEL);
    var c = R.cabeza = grupo(tor, 0, .78, .01);
    pon(c, bola, gPiel, 0, 0, 0, .1, .13, .11, PIEL);
    [-1, 1].forEach(function (k) { pon(c, bola, 1, k * .042, .015, .09, .028, .03, .02); pon(c, bola, .02, k * .042, .015, .107, .012, .013, .008); });            // ojos muy abiertos
    R.boca = pon(c, bola, .02, 0, -.065, .095, .022, .03, .015); pon(c, new THREE.ConeGeometry(.012, .04, 3), gPiel * .9, 0, -.015, .115, 1, 1, 1, PIEL);
    if (anciano) pon(c, bola, .3, 0, .09, -.03, .09, .07, .1);
    else for (var i = 0; i < 12; i++) { var a = i * 2.4, r = .05 + (i % 3) * .035; pon(c, ico, .13, Math.cos(a) * r * 1.5, .08 + (i % 4) * .025, -.02 + Math.sin(a) * r * 1.3, .045 + (i % 2) * .015); }   // rizos
    return R;
  }

  // ---------- escena ----------
  T.hacer = function (esc) {
    var R = T.R = cuerpo(false); esc.add(R.eje);
    // el filo donde pisa y el abismo
    pon(esc, new THREE.BoxGeometry(9, .6, 5), .62, -1.5, -.3, -.4, 1, 1, 1, PIEDRA); pon(esc, new THREE.BoxGeometry(2.4, 1.2, 1.4), .5, 2.2, -.35, -2.6, 1, 1, 1, PIEDRA).rotation.y = .4;
    // escalones y muro, con el ladrillo de Mario; dos ancianos mirando
    [0, 1, 2, 3].forEach(function (i) { pon(esc, new THREE.BoxGeometry(3.2, .28, .7), .55 + i * .05, -3.6, .14 + i * .28, -1.2 - i * .7, 1, 1, 1, PIEDRA); });
    var mu = pon(esc, new THREE.BoxGeometry(3.4, 6, .4), .6, -3.7, 3, -4.2, 1, 1, 1, null, 0, B.tex.ladrillo);
    T.viejos = [[-3.9, .84, -2.6, .5], [-3.1, 1.12, -3.3, .2]].map(function (q, i) { var V = cuerpo(true); V.eje.position.set(q[0], q[1], q[2]); V.eje.rotation.y = q[3]; V.eje.scale.setScalar(1.22); V.brazo[1].hombro.rotation.z = .12; V.brazo[-1].hombro.rotation.z = -.12; esc.add(V.eje); return V; });
    // Hermenia al fondo: arcos, torres, cascadas y la foto de la niebla
    var f = new THREE.Mesh(new THREE.PlaneGeometry(60, 80), B.material(.16, B.tex.niebla, true)); f.position.set(6, 6, -30); esc.add(f);
    function arco(x, y, z, w, h, g) { pon(esc, new THREE.BoxGeometry(w * .16, h, 1.2), g, x - w / 2, y + h / 2, z, 1, 1, 1, PIEDRA); pon(esc, new THREE.BoxGeometry(w * .16, h, 1.2), g, x + w / 2, y + h / 2, z, 1, 1, 1, PIEDRA); var a = pon(esc, new THREE.TorusGeometry(w / 2, w * .09, 4, 10, Math.PI), g, x, y + h, z, 1, 1, 2, PIEDRA); pon(esc, new THREE.BoxGeometry(w * 1.5, w * .12, 1.3), g, x, y + h + w * .58, z, 1, 1, 1, PIEDRA); }
    arco(4, -6, -9, 5, 9, .5); arco(9, -8, -15, 7, 12, .42); arco(-1, -9, -20, 9, 16, .36);
    [[6.5, -12], [2, -18], [11, -22]].forEach(function (q, i) { pon(esc, new THREE.CylinderGeometry(.5, .7, 9 + i * 3, 6), .4, q[0], 2 + i, q[1], 1, 1, 1, PIEDRA); pon(esc, new THREE.ConeGeometry(.75, 2.2, 6), .45, q[0], 7.6 + i * 2.5, q[1], 1, 1, 1, PIEDRA); });
    T.agua = [[6.4, -10.2], [10.5, -16]].map(function (q) { return pon(esc, new THREE.PlaneGeometry(.9, 16), .95, q[0], -5, q[1], 1, 1, 1, [.85, .92, 1]); });
    // los consejeros: de cada hombro sale una hilera que se aleja y mengua, alternando ángel y demonio
    [-1, 1].forEach(function (k) {
      var raiz = grupo(R.torso, k * .27, .64, 0), d = 0, s = .3, i;
      for (i = 0; i < 12; i++) {
        var c = consejero(i % 2 ? -k : k, s); c.userData.base = new THREE.Vector3(k * (d * .95), d * .9 - d * d * .22, -d * .75 - (i ? .05 : 0)); c.userData.s = s; c.userData.f = i * 1.7 + k; c.position.copy(c.userData.base);
        c.rotation.y = -k * .5; c.scale.setScalar(i ? .0001 : 1); raiz.add(c); T.cad[k].push(c); d += s * 1.25; s *= .74;
      }
    });
    // el randomizador: un dado de veinte caras agujereado, dentro de sus aros
    var rz = T.dado = grupo(esc, 1.25, .34, .9); T.dadoIn = grupo(rz, 0, 0, 0);
    pon(T.dadoIn, ico, .9, 0, 0, 0, .2, .2, .2, [1, .93, .75]); ico.attributes.position.array.length; for (var i = 0; i < 12; i++) { var q = ico.attributes.position, v = new THREE.Vector3(q.getX(i * 5 % q.count), q.getY(i * 5 % q.count), q.getZ(i * 5 % q.count)).multiplyScalar(.15); pon(T.dadoIn, bola, .02, v.x, v.y, v.z, .05); }
    T.aros = [0, 1].map(function (i) { var a = grupo(rz, 0, 0, 0); pon(a, new THREE.TorusGeometry(.31, .012, 4, 18), .8, 0, 0, 0, 1, 1, 1, [1, .9, .7]); pon(a, bola, .85, .31, 0, 0, .04); pon(a, bola, .85, -.31, 0, 0, .04); a.rotation.x = i * 1.57; return a; });
  };

  // ---------- animación: péndulo que siempre se recupera; el cuerpo se mueve a saltos, como un vídeo que no carga ----------
  var v3 = new THREE.Vector3(), tic = 0, ojo = 3;
  B.actualizar = function (t, dt) {
    var R = T.R, blando = T.tropiezo > 0 ? .4 : 1;
    if (T.tropiezo > 0) { T.tropiezo -= dt; if (Math.random() < dt * 4) T.w += (Math.random() - .5) * 2.2; }
    T.w += (-5.5 * blando * T.th - 1.1 * T.w + (Math.random() - .5) * 1.6) * dt; T.th += T.w * dt; T.th = Math.max(-.5, Math.min(.5, T.th));
    var meta = T.tropiezo > 0 ? Math.min(1, T.tropiezo * 1.4) * Math.min(1, (3.4 - T.tropiezo) * 3) : 0; T.p += (meta - T.p) * Math.min(1, dt * 5);
    // el dado gira en sus aros; cuando se tira, cruza por delante de los pies
    var u = T.tropiezo > 0 ? 1 - T.tropiezo / 3.4 : 0; T.dado.position.set(1.25 - u * 2.6 * (u < 1 ? 1 : 0), .34 + Math.abs(Math.sin(u * 9)) * .25 * (1 - u), .9 - Math.sin(u * 3.14) * .5);
    T.dadoIn.rotation.set(t * (.4 + u * 9), t * .7, t * .3); T.aros[0].rotation.y = t * 1.3; T.aros[1].rotation.z = t * .9;
    T.agua.forEach(function (a, i) { a.material.uniforms.gris.value = .75 + .25 * Math.sin(t * 9 + i * 2); });
    tic += dt; ojo -= dt;
    if (tic > .1) {
      tic = 0; var th = T.th, p = T.p, k;
      R.eje.rotation.z = th * .5; R.eje.position.z = p * .25;
      R.torso.rotation.set(.1 + p * 1.05, Math.sin(t * .6) * .1, th * .6);
      for (k = -1; k <= 1; k += 2) {
        var Br = R.brazo[k], L = R.pierna[k];
        Br.hombro.rotation.set(-p * (k > 0 ? 1.5 : .5), 0, k * (1.25 - p * (k > 0 ? 1.0 : -.2) - k * th * 1.6 + Math.sin(t * 1.1 + k) * .1));   // los brazos compensan; en el tropiezo una mano va al suelo
        Br.codo.rotation.set(-p * .3, 0, k * (.35 + Math.sin(t * .9 + k * 2) * .12) * (1 - p));
        L.cadera.rotation.set(k > 0 ? -p * .75 - .05 : p * 1.0 + .05, 0, k * .06 - th * .3); L.rodilla.rotation.x = k > 0 ? p * .5 + .06 : p * 1.3 + .06;
      }
      var cy = Math.atan2(Math.sin(B.cam.yaw), Math.cos(B.cam.yaw)); cy = Math.max(-1.1, Math.min(1.1, cy));
      R.cabeza.rotation.set(-.1 - p * .75, cy, -th * .5); R.boca.scale.set(.022 + p * .012, .03 + p * .03 + (ojo < .3 ? .01 : 0), .015); if (ojo < 0) ojo = 2 + Math.random() * 3;
      T.viejos.forEach(function (V, i) { V.cabeza.rotation.set(.1, .4 + Math.sin(t * .3 + i * 2) * .25, Math.sin(t * .5 + i) * .08); V.torso.rotation.x = .06 + Math.max(0, Math.sin(t * .7 + i * 3)) * .05 + p * .12; });   // los ancianos miran y se ríen un poco
      // consejeros: aletean; brotan según la duda (dos más por cada nivel)
      [-1, 1].forEach(function (s) { T.cad[s].forEach(function (c, i) {
        var o = i <= T.nivel * 2 ? 1 : .0001, e = c.scale.x + (o - c.scale.x) * .35, b = c.userData.base, z = c.userData.s; c.scale.setScalar(e);
        c.position.set(b.x + Math.sin(t * 2 + c.userData.f) * z * .25, b.y + Math.sin(t * 3.1 + c.userData.f * 2) * z * .3, b.z);
        c.rotation.z = Math.sin(t * 2.4 + c.userData.f) * .35; [-1, 1].forEach(function (q) { var a = c.userData['ala' + q]; if (a) a.rotation.z = -q * (.9 + Math.sin(t * 14 + i) * .5); });
      }); });
    }
    // la cámara sigue al último que ha brotado: lo más pequeño coincide con lo más lejano
    if (T.nivel > 0) { var c = T.cad[T.lado][Math.min(11, T.nivel * 2)]; c.getWorldPosition(v3); v3.y += c.userData.s * .5; B.cam.obj.copy(v3); B.cam.dist = Math.max(.25, c.userData.s * 11); }
    else { B.cam.obj.set(0, 1.25 - T.p * .35, T.p * .3); B.cam.dist = B.vertical ? 4.3 : 3.6; }
  };
  T.empujar = function (lado) { T.w += (lado >= 0 ? -1 : 1) * 1.5; B.voz.golpe(55, .5); };
  T.coro = function () {                            // cada generación más aguda y más floja, por un oído y por el otro
    for (var d = 1; d <= T.nivel; d++) { B.voz.silaba(110 * Math.pow(2, d) * 1.06, .8, .32 / d, .16, d * .13); B.voz.silaba(110 * Math.pow(2, d) * .94, -.8, .32 / d, .16, d * .13 + .06); }
  };

  // ---------- diálogo ----------
  var DUDAS = [
    'Dudo. Aconsejar hacia el bien sería desequilibrar la cuestión hacia la bondad, y hacia el mal, hacia la malignidad. Al ángel le ha nacido un microdemonio. Al demonio, un microángel.',
    'El microángel necesita su microdemonio para que el equilibrio se siga dando. Ya asoman el nanoángel y el nanodemonio.',
    'Ahora dudan de sus propios consejos. Es la duda de la duda.',
    'La duda de la duda de la duda. Mis hombros los paren sin descanso.',
    'Ya son tan microscópicos que están más allá del más allá: en ese punto donde lo más pequeño coincide con lo más lejano. Ahí es donde vienen a cazarlos.'
  ];
  function dudar() { T.nivel = Math.min(DUDAS.length, T.nivel + 1); T.coro(); B.dialogo.ir('duda'); }
  var PREGUNTAS = [['¿Devuelvo el antirreloj a los ecoicos?', dudar], ['¿Me dejo puesta la corona que me ha nacido?', dudar], ['¿Es sacrílego jugar con los exvotos?', dudar]];
  B.dialogo.tono = 88;
  B.dialogo.arbol = {
    inicio: { t: 'No me empujes con preguntas. Todavía soy joven: puedo saborear un tropiezo, pero no caerme.', op: [
      ['¿Qué eres?', 'que'], ['¿Y cuando seas anciano?', 'suelo'], ['¿Qué llevas en los hombros?', 'hombros'],
      ['Empujarlo', function () { T.empujar(Math.random() - .5); B.dialogo.ir('empuje'); }],
      ['Tirarle un randomizador', function () { T.tropiezo = 3.4; B.voz.golpe(70, .4); B.dialogo.ir('dado'); }]] },
    que: { t: 'Trapezoide. Guardo el equilibrio: el de mi cuerpo, el de mi moral y, por eso mismo, el de la ciudad. Una ciudad se sostiene en sus equilibrios.', op: [['Seguir', 'inicio']] },
    suelo: { t: 'Me vestiré con el material de un pomo de abismo, como esos dos de ahí, y me lanzaré. La muerte tendrá que interceptarme en plena caída: el cuerpo no debe tocar suelo, eso es cosa de posasuelos. Dicen que entonces las caídas te hablan.', op: [['Seguir', 'inicio']] },
    hombros: { t: 'Un hombre es hombre debido a sus hombreras. En las mías viven el ángel y el demonio. Están tan equilibrados que no se atreven a aconsejarme. Ponme delante una decisión dudosa y verás.', op: function () { return PREGUNTAS.concat([['Volver', 'inicio']]); } },
    duda: { t: function () { return DUDAS[T.nivel - 1]; }, op: function () {
      var o = T.nivel < DUDAS.length ? PREGUNTAS.slice() : [['¿Quién viene a cazarlos?', 'caza']];
      o.push(['Mirar el otro hombro', function () { T.lado = -T.lado; }], ['Retirar la pregunta', function () { T.nivel = 0; B.dialogo.ir('neutro'); }]); return o; } },
    caza: { t: 'Los de la ingeniería decapilante. A veces nos decapitan y ponen en nuestro lugar una cabeza metálica, clavada a través de una aureola en la base del edificio que se necesita equilibrar. Y lo equilibra: recibe la duda de miles de ángeles y demonios.', op: [['Retirar la pregunta', function () { T.nivel = 0; B.dialogo.ir('neutro'); }]] },
    neutro: { t: 'Se recogen. Vuelvo a la neutralidad de la duda, que es lo más equilibrado que hay.', op: [['Seguir', 'inicio']] },
    empuje: { t: 'Eso no es un tropiezo. Para tropezar hace falta un randomizador.', op: [['Seguir', 'inicio']] },
    dado: { t: '¡Un randomizador! Esto es lo que los ancianos ya no se permiten: saborear el tropiezo sin llegar a caer.', op: [['Seguir', 'inicio']] }
  };
})();
