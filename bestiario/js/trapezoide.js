// TRAPEZOIDE. Lore de Mario (Virreina y Delmiria, corpus 01 a 04). Aquí está todo lo del personaje:
// ficha, cuerpo, animación y diálogo. Para cambiar lo que dice, tocar solo FICHA y ARBOL.
(function () {
  var T = B.trap = { th: 0, w: 0, nivel: 0, lado: 1, tropiezo: 0, hijos: { 1: [], '-1': [] } };

  B.ficha = {
    nombre: 'Trapezoide',
    que: 'Ser consagrado al equilibrio, el del cuerpo y el de la moral. Una ciudad se sostiene en sus equilibrios.',
    habitat: 'Hermenia, la ciudad donde los abismos tienen pomo. Se le encuentra también en el Cruasilo.',
    costumbres: [
      'Lleva toda la vida una retención de todas las caídas y tropiezos posibles.',
      'De joven saborea el tropiezo que le provoca un randomizador.',
      'De anciano se viste con el material de un pomo de abismo y se lanza a una caída sin fondo. Su cuerpo no debe tocar suelo: eso es cosa de posasuelos.',
      'En sus hombreras viven un ángel y un demonio. Cuando duda, al ángel le nace un microdemonio y al demonio un microángel, y así al infinito.'
    ]
  };

  // ---------- cuerpo ----------
  function figura(tipo, s, prof) {                 // tipo 1 ángel, -1 demonio; cada uno carga en su hombro al contrario, más pequeño
    var g = new THREE.Group(), gris = tipo > 0 ? 1 : .34;
    g.add(B.malla(new THREE.ConeGeometry(s * .26, s * .7, 4), gris, 0, s * .35, 0));
    g.add(B.malla(new THREE.OctahedronGeometry(s * .15), gris, 0, s * .84, 0));
    [-1, 1].forEach(function (k) {
      if (tipo > 0) { var a = B.malla(new THREE.ConeGeometry(s * .2, s * .62, 3), .8, k * s * .3, s * .6, -s * .08); a.scale.z = .12; a.rotation.z = -k * .75; g.add(a); }
      else { var c = B.malla(new THREE.ConeGeometry(s * .05, s * .24, 3), .5, k * s * .1, s * 1.02, 0); c.rotation.z = -k * .35; g.add(c); }
    });
    if (prof < 7) {
      var h = figura(-tipo, s * .42, prof + 1); h.position.set(tipo * s * .3, s * .64, 0); h.scale.setScalar(.0001); h.userData.prof = prof + 1;
      g.add(h); T.hijos[T.construyendo].push(h);
    }
    return g;
  }
  T.hacer = function (esc) {
    var e = T.eje = new THREE.Group(); esc.add(e);
    esc.add(B.malla(new THREE.BoxGeometry(40, .025, .025), .85, 0, -.012, 0));               // la cuerda
    var f = new THREE.Mesh(new THREE.PlaneGeometry(30, 40), B.material(.1, B.tex.niebla, true)); f.position.set(0, 2, -16); esc.add(f);   // foto de Mario al fondo
    // piernas que acaban en un solo punto
    [-1, 1].forEach(function (k) { var p = B.malla(new THREE.CylinderGeometry(.035, .012, 1.05, 4), .7, k * .07, .52, 0); p.rotation.z = -k * .13; e.add(p); });
    // torso: trapecio invertido
    var tg = new THREE.BoxGeometry(1, 1, 1), ps = tg.attributes.position, i;
    for (i = 0; i < ps.count; i++) if (ps.getY(i) < 0) ps.setX(i, ps.getX(i) * .2);
    var torso = B.malla(tg, .82, 0, 1.42, 0); torso.scale.set(1.15, .8, .26); e.add(torso);
    // hombreras, con la losa de Mario encima
    T.hombro = {};
    [-1, 1].forEach(function (k) {
      var h = B.malla(new THREE.BoxGeometry(.62, .05, .46), 1, k * .78, 1.85, 0, B.tex.losa); e.add(h);
      var b = T.brazo = new THREE.Group(); b.position.set(k * .6, 1.78, 0); b.add(B.malla(new THREE.CylinderGeometry(.02, .03, 1.05, 4), .6, 0, -.52, 0)); e.add(b); T.hombro[k] = { brazo: b };
      T.construyendo = k; var fg = figura(k, .36, 0); fg.position.set(k * .82, 1.875, 0); e.add(fg); T.hombro[k].fig = fg;
    });
    // cuello y cabeza
    e.add(B.malla(new THREE.CylinderGeometry(.03, .04, .16, 4), .6, 0, 1.9, 0));
    T.cabeza = B.malla(new THREE.OctahedronGeometry(.13), .9, 0, 2.08, 0); T.cabeza.scale.y = 1.3; e.add(T.cabeza);
  };

  // ---------- animación: péndulo que siempre se recupera ----------
  var v3 = new THREE.Vector3();
  B.actualizar = function (t, dt) {
    var blando = T.tropiezo > 0 ? .35 : 1;
    if (T.tropiezo > 0) { T.tropiezo -= dt; if (Math.random() < dt * 5) T.w += (Math.random() - .5) * 2.6; }
    T.w += (-5.5 * blando * T.th - 1.1 * T.w + (Math.random() - .5) * 1.4) * dt; T.th += T.w * dt;
    T.th = Math.max(-.6, Math.min(.6, T.th));
    T.eje.rotation.z = T.th; T.eje.position.y = T.tropiezo > 0 ? Math.abs(Math.sin(t * 9)) * .05 : 0;
    [-1, 1].forEach(function (k) { T.hombro[k].brazo.rotation.z = k * (.55 + Math.sin(t * .7 + k) * .08) - T.th * 2.4; });   // los brazos compensan
    T.cabeza.rotation.y = Math.sin(t * .5) * .5; T.cabeza.rotation.z = -T.th * .8;
    // los consejeros brotan según la duda
    [-1, 1].forEach(function (k) { T.hijos[k].forEach(function (h) {
      var o = h.userData.prof <= T.nivel ? 1 : .0001, s = h.scale.x + (o - h.scale.x) * Math.min(1, dt * 2.5); h.scale.setScalar(s); h.rotation.y = Math.sin(t * 1.3 + h.userData.prof) * .5;
    }); });
    // la cámara baja al hombro y se acerca: lo más pequeño coincide con lo más lejano
    if (T.nivel > 0) {
      var h = T.hijos[T.lado][Math.min(T.nivel, T.hijos[T.lado].length) - 1]; h.getWorldPosition(v3);
      var s = .36 * Math.pow(.42, T.nivel); v3.y += s * .5; B.cam.obj.copy(v3); B.cam.dist = Math.max(.03, s * 5.5);
    } else { B.cam.obj.set(0, 1.3, 0); B.cam.dist = 4.6; }
  };
  T.empujar = function (lado) { T.w += (lado >= 0 ? -1 : 1) * 1.5; B.voz.golpe(55, .5); };
  T.coro = function () {                            // cada generación, una octava más aguda y más floja, ángel a un oído y demonio al otro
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
    inicio: { t: 'No me empujes con preguntas. Llevo toda una vida reteniendo caídas.', op: [
      ['¿Qué eres?', 'que'], ['¿Por qué no pisas el suelo?', 'suelo'], ['¿Qué llevas en los hombros?', 'hombros'],
      ['Empujarlo', function () { T.empujar(Math.random() - .5); B.dialogo.ir('empuje'); }],
      ['Tirarle un randomizador', function () { T.tropiezo = 3.2; B.voz.golpe(70, .4); B.dialogo.ir('dado'); }]] },
    que: { t: 'Trapezoide. Guardo el equilibrio: el de mi cuerpo, el de mi moral y, por eso mismo, el de la ciudad. Una ciudad se sostiene en sus equilibrios.', op: [['Seguir', 'inicio']] },
    suelo: { t: 'Tocar suelo es cosa de posasuelos. Cuando sea anciano me vestiré con el material de un pomo de abismo y me lanzaré. La muerte tendrá que interceptarme en plena caída. Dicen que entonces las caídas te hablan.', op: [['Seguir', 'inicio']] },
    hombros: { t: 'Un hombre es hombre debido a sus hombreras. En las mías viven el ángel y el demonio. Están tan equilibrados que no se atreven a aconsejarme. Ponme delante una decisión dudosa y verás.', op: function () { return PREGUNTAS.concat([['Volver', 'inicio']]); } },
    duda: { t: function () { return DUDAS[T.nivel - 1]; }, op: function () {
      var o = T.nivel < DUDAS.length ? PREGUNTAS.slice() : [['¿Quién viene a cazarlos?', 'caza']];
      o.push(['Mirar el otro hombro', function () { T.lado = -T.lado; }], ['Retirar la pregunta', function () { T.nivel = 0; B.dialogo.ir('neutro'); }]); return o; } },
    caza: { t: 'Los de la ingeniería decapilante. A veces nos decapitan y ponen en nuestro lugar una cabeza metálica, clavada a través de una aureola en la base del edificio que se necesita equilibrar. Y lo equilibra: recibe la duda de miles de ángeles y demonios.', op: [['Retirar la pregunta', function () { T.nivel = 0; B.dialogo.ir('neutro'); }]] },
    neutro: { t: 'Se recogen. Vuelvo a la neutralidad de la duda, que es lo más equilibrado que hay.', op: [['Seguir', 'inicio']] },
    empuje: { t: 'No es un tropiezo lo que guardo. Es una caída.', op: [['Seguir', 'inicio']] },
    dado: { t: 'Un randomizador. De joven esto era un placer: saborear el tropiezo sin llegar a caer.', op: [['Seguir', 'inicio']] }
  };
})();
