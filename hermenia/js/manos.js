// MANOS de Nahl en primera persona (H.manos). Sprites de tinta (4 tintas, trama, sin contorno) de tools_manos.py, pegados a la cámara.
// Cada mano lleva encima su capa emisiva (mn_*_luz): las franjas de neón del guantelete no se tiñen con la luz del lugar.
// Un téxel = un píxel del render bajo (H.uni.res), sin giros ni escalas: solo se desplazan, a 10 poses por segundo.
//   H.manos.pose('quieta'|'senala'|'abierta')  fija la mano derecha; H.manos.pose('auto') (o sin argumento) la deja sola:
//                                              señala si H.cercano(2.6) devuelve a alguien, quieta si no.
//   H.manos.gesto('empujar'|'tirar')           animación breve con la palma; devuelve su duración en segundos.
//   H.manos.ver(bool)                          muestra u oculta las dos manos.
//   H.manos.hora()                             lo que marca ahora el antirreloj, como texto ('14,23356').
(function () {
  // tamaño y ancla (px desde arriba a la izquierda) de cada sprite, y esfera del reloj: copiados de la salida de tools_manos.py
  var SPR = { mn_der_abierta: [200, 232, 92, 104], mn_der_quieta: [176, 232, 74, 110], mn_der_senala: [176, 232, 74, 116], mn_izq_reloj: [208, 232, 106, 118], mn_izq_tapa: [208, 232, 106, 118] };
  var RELOJ = { cx: 146, cy: 90, r: 27 }, LADO = 64, PASO = .1, DIST = .1;
  var NEGRO = [11, 16, 13], MUSGO = [51, 71, 58], HUESO = [216, 207, 174];
  H.pedir('mn_izq_reloj', 'mn_izq_tapa', 'mn_izq_luz', 'mn_der_quieta', 'mn_der_senala', 'mn_der_abierta', 'mn_der_quieta_luz', 'mn_der_senala_luz', 'mn_der_abierta_luz');

  var M = H.manos = { visible: true, fija: null, actual: 'quieta' };
  var raiz, izq, der, mallas = {}, mats = [], agujas, datos;
  var acum = 0, n = 0, px0 = null, pz0 = 0, yaw0 = 0, pit0 = 0, fase = 0, marcha = 0, giroX = 0, giroY = 0, baja = 0;
  var cambio = 0, destino = 'quieta', gesto = null, gi = 0, a1 = 1.1, a2 = 4.2, l1 = 14, l2 = 9;
  // gestos: desplazamientos (px, hacia el centro y hacia arriba) por pose de 1/10 s, siempre con la palma abierta
  var GESTOS = {
    empujar: [[4, -46], [0, -10], [-8, 18], [-14, 34], [-15, 37], [-15, 36], [-10, 22], [-4, 4], [2, -30]],
    tirar: [[10, -52], [8, -30], [0, 4], [-10, 30], [-20, 46], [-22, 40], [-18, 24], [-10, 6], [0, -24]]
  };

  function plano(nombre, padre, orden, tex, emite) {
    var s = SPR[nombre], g = new THREE.PlaneGeometry(s[0], s[1]); g.translate(s[0] / 2 - s[2], s[3] - s[1] / 2, 0);
    return hoja(tex || nombre, g, s[0], s[1], padre, orden, emite);
  }
  function hoja(nombre, g, w, h, padre, orden, emite) {
    var u = g.attributes.uv, i; for (i = 0; i < u.count; i++) u.setXY(i, u.getX(i) + .25 / w, u.getY(i) + .25 / h);   // el muestreo cae siempre dentro del téxel
    var t = H.tex[nombre]; if (t) { t.magFilter = t.minFilter = THREE.NearestFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; }
    var m = H.mat(nombre, { corte: .5, sinNiebla: true, plano: !!emite }); m.depthTest = false; m.depthWrite = false; if (!emite) mats.push(m);
    var o = H.malla(g, m, padre); o.renderOrder = orden; o.frustumCulled = false; return o;
  }
  function punto(x, y, c) { if (x < 0 || y < 0 || x >= LADO || y >= LADO) return; var k = ((LADO - 1 - y) * LADO + x) * 4; datos[k] = c[0]; datos[k + 1] = c[1]; datos[k + 2] = c[2]; datos[k + 3] = 255; }
  function linea(x0, y0, x1, y1, c, gordo) {
    var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx - dy, e2;
    for (;;) { punto(x0, y0, c); if (gordo) { punto(x0 + 1, y0, c); punto(x0, y0 + 1, c); punto(x0 + 1, y0 + 1, c); } if (x0 === x1 && y0 === y1) break; e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; } }
  }
  // Antirreloj: dos agujas que avanzan a tirones desiguales (a veces reculan) y cambian de largo con periodos
  // inconmensurables, así que la pareja ángulo-largo no se repite.
  function relojear() {
    var q = n * .6180339887; q -= Math.floor(q);
    if (n % 3 === 0) a1 += q < .13 ? -.21 - q : .05 + .34 * q * q;
    if (n % 7 === 0) a2 += .019 + .05 * Math.abs(Math.sin(n * .0137));
    l1 = 7 + 16 * (.5 + .5 * Math.sin(n * .0437 + 2.1 * Math.sin(n * .00713)));
    l2 = 4 + 11 * (.5 + .5 * Math.sin(n * .0291 + 1.3 + 1.7 * Math.sin(n * .0101)));
    datos.fill(0); var c = LADO / 2, x, y;
    x = Math.round(c + Math.sin(a2) * l2); y = Math.round(c - Math.cos(a2) * l2); linea(c - 1, c - 1, x - 1, y - 1, MUSGO, true);
    x = Math.round(c + Math.sin(a1) * l1); y = Math.round(c - Math.cos(a1) * l1); linea(c, c, x, y, NEGRO, false);
    linea(c, c, Math.round(c - Math.sin(a1) * 4), Math.round(c + Math.cos(a1) * 4), NEGRO, false);                 // contrapeso
    for (x = -2; x <= 2; x++) for (y = -2; y <= 2; y++) if (Math.abs(x) + Math.abs(y) < 4) punto(c + x, c + y, NEGRO);
    punto(c - 1, c - 1, HUESO);
    agujas.needsUpdate = true;
  }
  M.hora = function () { var h = ((a2 / (Math.PI * 2)) % 1 + 1) % 1 * 14.23356 + l1 / 23; return h.toFixed(5).replace('.', ','); };
  M.pose = function (p) { M.fija = (p === 'quieta' || p === 'senala' || p === 'abierta') ? p : null; return M; };
  M.gesto = function (g) { if (!GESTOS[g]) return 0; gesto = GESTOS[g]; gi = 0; return gesto.length * PASO; };
  M.ver = function (v) { M.visible = !!v; if (raiz) raiz.visible = M.visible; return M; };

  function poner(p) { M.actual = p; mallas.quieta.visible = p === 'quieta'; mallas.senala.visible = p === 'senala'; mallas.abierta.visible = p === 'abierta'; }

  H.construir(function (escena) {
    if (!H.camara.parent) escena.add(H.camara);
    raiz = new THREE.Group(); H.camara.add(raiz); izq = new THREE.Group(); der = new THREE.Group(); raiz.add(izq); raiz.add(der); raiz.visible = M.visible;
    plano('mn_izq_reloj', izq, 9000);
    datos = new Uint8Array(LADO * LADO * 4); agujas = new THREE.DataTexture(datos, LADO, LADO, THREE.RGBAFormat); agujas.magFilter = agujas.minFilter = THREE.NearestFilter; H.tex.mn__agujas = agujas;
    var s = SPR.mn_izq_reloj, g = new THREE.PlaneGeometry(LADO, LADO); g.translate(RELOJ.cx - s[2], s[3] - RELOJ.cy, 0); hoja('mn__agujas', g, LADO, LADO, izq, 9001);
    plano('mn_izq_tapa', izq, 9002); plano('mn_izq_reloj', izq, 9003, 'mn_izq_luz', true);
    ['quieta', 'senala', 'abierta'].forEach(function (p) { mallas[p] = plano('mn_der_' + p, der, 9004); plano('mn_der_' + p, mallas[p], 9005, 'mn_der_' + p + '_luz', true).position.set(0, 0, 0); });
    poner('quieta'); relojear(); colocar(0, 0);
  });

  function colocar(dt, t) {
    var W = H.uni.res.value.x, A = H.uni.res.value.y, S = H.s, k = 2 * DIST * Math.tan(H.camara.fov * Math.PI / 360) / A;
    raiz.scale.set(k, k, k); raiz.position.set(0, 0, -DIST);
    var cx = Math.floor(W / 2), cy = Math.floor(A / 2), u = Math.max(0, Math.min(1, (W - 300) / 233));               // 0 vertical .. 1 apaisado
    var mx = Math.round(46 + 86 * u), yI = Math.round(84 - 56 * u), yD = Math.round(80 - 56 * u);
    var b = Math.sin(fase / 2), c = Math.cos(fase), resp = (1 - marcha) * 1.7;
    // izquierda: sostiene el reloj con cuidado (menos vaivén); derecha: braceo entero
    var ix = mx + Math.round(marcha * 3 * b + giroX * .7), iy = yI + Math.round(marcha * (2.5 * c - 2) + resp * Math.sin(t * 1.55) + giroY * .7 - baja);
    var dxp = W - mx + Math.round(-marcha * 6 * b + giroX), dy = yD + Math.round(marcha * (4 * c - 3) + resp * Math.sin(t * 1.55 + .9) + giroY - baja);
    if (M.actual === 'senala') { dxp -= Math.round(16 + 16 * u); dy += 22; }
    if (M.actual === 'abierta') { dxp -= Math.round(8 + 10 * u); dy += 4; }
    if (cambio > 0) dy -= [0, 10, 30, 58, 30][cambio] || 0;
    if (gesto) { var q = gesto[Math.min(gi, gesto.length - 1)]; dxp += q[0]; dy += q[1]; }
    izq.position.set(ix - cx, iy - cy, 0); der.position.set(dxp - cx, dy - cy, 0);
    // luz del lugar: tiñe sin borrar la paleta (a saltos, como todo lo demás)
    var l = H.luzEn(S.x, S.y + 1.3, S.z), m = Math.max(l[0], l[1], l[2], .001), f = Math.min(1.08, m) / m, i, j, v = [0, 0, 0];
    for (j = 0; j < 3; j++) v[j] = Math.round((.34 + .66 * l[j] * f) * 12) / 12;
    for (i = 0; i < mats.length; i++) mats[i].uniforms.viva.value.set(v[0], v[1], v[2]);
  }

  H.cada(function (dt, t) {
    if (!raiz) return; var S = H.s;
    if (px0 === null) { px0 = S.x; pz0 = S.z; yaw0 = S.yaw; pit0 = S.pitch; }
    var d = Math.hypot(S.x - px0, S.z - pz0); if (d > 2) d = 0;                                                    // un salto de sitio no es andar
    var dy = S.yaw - yaw0, dp = S.pitch - pit0; if (Math.abs(dy) > 1) dy = 0;
    px0 = S.x; pz0 = S.z; yaw0 = S.yaw; pit0 = S.pitch; fase += d * 3;
    var e = Math.min(1, dt * 7), vel = dt > 0 ? d / dt / 3.1 : 0;
    marcha += (Math.min(1, vel) - marcha) * e;
    giroX += (Math.max(-16, Math.min(16, (dt > 0 ? dy / dt : 0) * 9)) - giroX) * Math.min(1, dt * 5);              // al girar, las manos se quedan atrás
    giroY += (Math.max(-12, Math.min(12, (dt > 0 ? dp / dt : 0) * -8)) - giroY) * Math.min(1, dt * 5);
    acum += dt; if (acum < PASO) return; acum = Math.min(acum - PASO, PASO); n++;
    // --- a partir de aquí, una pose cada décima de segundo ---
    baja += ((H.bloqueado ? 38 : 0) - baja) * .5; if (Math.abs(baja) < .5) baja = 0;
    if (gesto) { if (gi === 0 && M.actual !== 'abierta') poner('abierta'); gi++; if (gi >= gesto.length) { gesto = null; cambio = 0; poner(destino === 'abierta' ? 'abierta' : destino); cambio = 2; } }
    else {
      destino = M.fija || (H.cercano(2.6) ? 'senala' : 'quieta');
      if (cambio > 0) { cambio--; }
      else if (destino !== M.actual) cambio = 4;
      if (cambio === 3 && destino !== M.actual) poner(destino);
    }
    relojear(); colocar(PASO, n * PASO);
  });
})();
