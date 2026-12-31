// MANOS de Nahl en primera persona, MODELADAS EN 3D y articuladas (sustituye a manos.js, misma API y más).
// Guantelete cibermedieval: antebrazo de malla con anillos de neón, puño acampanado con remaches, dorso de tres launas,
// cinco dedos de tres falanges con nudilleras de púa y garras. Cada falange gira en su nudillo. Todo se mueve a 24 poses por segundo.
// La luz del lugar tiñe las manos (H.luzEn en la posición del jugador); el neón no se tiñe.
//   H.manos.pose('quieta'|'senala'|'abierta'|'puno'|'auto')   H.manos.gesto('empujar'|'tirar'|'disparo'|'coger')
//   H.manos.ver(bool)   H.manos.reloj(bool) pone o quita el antirreloj en la izquierda   H.manos.tieneReloj   H.manos.hora()
(function () {
  H.pedir('lb_peto_vga', 'lb_malla_vga', 'lb_remaches_vga', 'lb_brillo_holo_vga', 'lb_herraje_vga', 'lb_oxido_vga');
  var M = H.manos = { visible: true, fija: null, actual: 'quieta', tieneReloj: false };
  var raiz, manos = [], neon, viva = [], LUZ = new THREE.Vector3(-.45, .7, .55).normalize();
  // curvatura de cada dedo (0 recto .. 1.5 cerrado) por pose: [pulgar, índice, corazón, anular, meñique] y apertura lateral
  var POSES = { quieta: [[.35, .32, .42, .5, .58], .06], abierta: [[0, 0, 0, .03, .06], .2], senala: [[.75, .02, 1.35, 1.42, 1.48], .02], puno: [[.8, 1.4, 1.45, 1.48, 1.5], 0], reloj: [[.55, .75, .8, .85, .9], .1], garra: [[.5, .7, .7, .7, .7], .22] };
  function sombrear(g, base) {                                          // luz fija de mano: da volumen aunque el lugar esté a oscuras
    g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); var n = g.attributes.normal, c = new Float32Array(n.count * 3), i;
    for (i = 0; i < n.count; i++) { var d = Math.max(0, n.getX(i) * LUZ.x + n.getY(i) * LUZ.y + n.getZ(i) * LUZ.z), k = (base || 1) * (.28 + .9 * d * d + .12 * Math.max(0, -n.getY(i))); c[i * 3] = k; c[i * 3 + 1] = k; c[i * 3 + 2] = k * 1.06; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
  }
  function pz(geo, mat, padre, x, y, z) { var m = new THREE.Mesh(sombrear(H.uvMundo(geo.index ? geo.toNonIndexed() : geo, .55)), mat); m.position.set(x || 0, y || 0, z || 0); padre.add(m); return m; }
  function tronco(r0, r1, h, lados) { var g = new THREE.CylinderGeometry(r1, r0, h, lados || 6); g.translate(0, h / 2, 0); return g; }
  function mano(lado) {
    var metal = H.mat('lb_peto_vga', { sinNiebla: true, tinte: [1.15, 1.1, 1.2] }), malla = H.mat('lb_malla_vga', { sinNiebla: true, tinte: [.8, .8, .95] }), rem = H.mat('lb_remaches_vga', { sinNiebla: true, tinte: [1.1, 1, .9] }), osc = H.mat('lb_oxido_vga', { sinNiebla: true, tinte: [.5, .45, .6] });
    viva.push(metal, malla, rem, osc);
    var g = new THREE.Group(), mu = new THREE.Group(), dedos = [], i, j; g.add(mu);
    // antebrazo y anillos de neón
    pz(tronco(.44, .36, 2.6, 8), malla, g, 0, -2.75, 0);
    for (i = 0; i < 4; i++) { var an = new THREE.Mesh(H.blanco(new THREE.TorusGeometry(.43 - i * .017, .045, 4, 10).toNonIndexed()), neon); an.rotation.x = Math.PI / 2; an.position.y = -2.4 + i * .42; g.add(an); }
    pz(tronco(.38, .62, .55, 8), rem, g, 0, -.55, 0); pz(tronco(.62, .66, .1, 8), metal, g, 0, 0 - .03, 0);
    // palma (muñeca articulada) y dorso de launas solapadas
    pz(new THREE.BoxGeometry(.92, 1.0, .3), osc, mu, 0, .5, 0);
    for (i = 0; i < 3; i++) { var l = pz(new THREE.BoxGeometry(.98 - i * .05, .4, .1), metal, mu, 0, .2 + i * .31, -.17 - i * .02); l.rotation.x = .12; }
    for (i = 0; i < 3; i++) { var fr = new THREE.Mesh(H.blanco(new THREE.BoxGeometry(.8 - i * .1, .05, .03).toNonIndexed()), neon); fr.position.set(0, .12 + i * .31, -.235 - i * .02); mu.add(fr); }
    var gema = new THREE.Mesh(H.blanco(new THREE.OctahedronGeometry(.13).toNonIndexed()), neon); gema.position.set(0, .52, -.27); mu.add(gema);
    // dedos
    var X = [-.36, -.12, .12, .36], LARG = [.98, 1.1, 1.0, .8];
    for (i = 0; i < 4; i++) { var f = { art: [], lado: (i - 1.5) / 1.5 }, padre = mu, base = new THREE.Group(); base.position.set(X[i], 1.02, 0); mu.add(base); f.base = base; padre = base;
      for (j = 0; j < 3; j++) { var L = [.44, .3, .26][j] * LARG[i], a = new THREE.Group(); padre.add(a); f.art.push(a);
        pz(tronco(.1 - j * .012, .082 - j * .014, L, 6), j === 2 ? osc : metal, a); pz(new THREE.BoxGeometry(.15 - j * .02, L * .55, .06), j % 2 ? rem : metal, a, 0, L * .5, -.09);
        if (j === 0) { var pua = pz(new THREE.ConeGeometry(.07, .2, 4), rem, a, 0, .03, -.15); pua.rotation.x = -1.2; }
        if (j === 2) { var garra = pz(new THREE.ConeGeometry(.06, .26, 4), metal, a, 0, L + .08, .01); garra.rotation.x = .25; var luz = new THREE.Mesh(H.blanco(new THREE.BoxGeometry(.06, .06, .03).toNonIndexed()), neon); luz.position.set(0, L * .6, -.12); a.add(luz); }
        var sig = new THREE.Group(); sig.position.y = L; a.add(sig); padre = sig; }
      dedos.push(f); }
    var p = { art: [], lado: 0, pulgar: true }, pb = new THREE.Group(); pb.position.set(-.5, .3, .08); pb.rotation.z = .85; pb.rotation.y = -.5; mu.add(pb); p.base = pb; var pp = pb;
    for (j = 0; j < 2; j++) { var Lp = [.46, .36][j], ap = new THREE.Group(); pp.add(ap); p.art.push(ap); pz(tronco(.14 - j * .02, .12 - j * .02, Lp, 5), j ? osc : metal, ap); pz(new THREE.BoxGeometry(.22, Lp * .6, .09), rem, ap, 0, Lp * .5, -.1);
      if (j) { var gp = pz(new THREE.ConeGeometry(.07, .26, 4), metal, ap, 0, Lp + .08, 0); } var sp = new THREE.Group(); sp.position.y = Lp; ap.add(sp); pp = sp; }
    dedos.unshift(p);
    g.scale.set(lado, 1, 1); raiz.add(g);
    return { g: g, mu: mu, dedos: dedos, lado: lado, cur: [.35, .32, .42, .5, .58], abre: .06, f: lado > 0 ? 0 : 1.7 };
  }
  // ---- antirreloj: caja de latón, esfera de numerales fraccionarios pintada en un lienzo, dos agujas que no se ponen de acuerdo ----
  var reloj = null;
  function esfera() { var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d'), i; x.fillStyle = '#efe6cf'; x.beginPath(); x.arc(64, 64, 63, 0, 7); x.fill(); x.strokeStyle = '#05030a'; x.lineWidth = 3; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.stroke();
    x.fillStyle = '#05030a'; x.font = 'bold 13px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; var N = ['14,2', '2,61', '0,71', '9,4', '11,0', '3,3', '7,77', '5,05', '12,9'];
    for (i = 0; i < 9; i++) { var a = i / 9 * 6.283 + i * i * .07; x.fillText(N[i], 64 + Math.sin(a) * 43, 64 - Math.cos(a) * 43); } for (i = 0; i < 31; i++) { var b = i * i * .41; x.fillRect(64 + Math.sin(b) * 55, 64 - Math.cos(b) * 55, 2, 2); }
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; }
  M.hacerReloj = function (escala) {                                    // lo usa también el nivel para el antirreloj que se recoge
    var g = new THREE.Group(), laton = H.mat('lb_herraje_vga', { sinNiebla: true, tinte: [1.5, 1.15, .5] }); viva.push(laton); H.tex.mn_esfera = H.tex.mn_esfera || esfera();
    var caja = new THREE.CylinderGeometry(.5, .5, .16, 12); caja.rotateX(Math.PI / 2); pz(caja, laton, g);
    var cara = new THREE.Mesh(H.blanco(new THREE.CircleGeometry(.45, 12).toNonIndexed()), H.mat('mn_esfera', { plano: true, sinNiebla: true })); cara.position.z = .085; g.add(cara);
    var corona = pz(tronco(.08, .1, .18, 6), laton, g, 0, .5, 0), anilla = new THREE.Mesh(H.blanco(new THREE.TorusGeometry(.12, .025, 4, 8).toNonIndexed()), laton); anilla.position.y = .78; g.add(anilla);
    var ag = [], k; for (k = 0; k < 2; k++) { var p = new THREE.Group(); p.position.z = .1 + k * .01; var m = new THREE.Mesh(H.blanco(new THREE.BoxGeometry(.035, k ? .26 : .38, .01).toNonIndexed()), H.mat(null, { plano: true, sinNiebla: true, tinte: k ? [.02, .01, .04] : [.9, .2, .3] })); m.position.y = (k ? .13 : .19); p.add(m); g.add(p); ag.push(p); }
    g.scale.setScalar(escala || 1); return { g: g, ag: ag };
  };
  M.hora = function () { var t = H.t || 0; return (((Math.sin(t * .37) * 7 + Math.sin(t * .113) * 9 + 16) % 24)).toFixed(5).replace('.', ','); };
  M.pose = function (p) { M.fija = !p || p === 'auto' ? null : p; };
  M.ver = function (v) { M.visible = !!v; if (raiz) raiz.visible = M.visible; };
  M.reloj = function (v) { M.tieneReloj = !!v; if (reloj) reloj.g.visible = M.tieneReloj; };
  var gesto = null, gt = 0, DUR = { empujar: .5, tirar: .6, disparo: .28, coger: .9 };
  M.gesto = function (n) { if (!DUR[n]) return 0; gesto = n; gt = 0; return DUR[n]; };

  H.construir(function (esc) {
    esc.add(H.camara); raiz = new THREE.Group(); H.camara.add(raiz);
    neon = H.mat('lb_brillo_holo_vga', { plano: true, sinNiebla: true, tinte: [.55, 1.6, .2] });
    manos.push(mano(1), mano(-1));
    reloj = M.hacerReloj(.95); reloj.g.position.set(0, .62, .34); reloj.g.rotation.set(-.25, 0, 0); manos[1].mu.add(reloj.g); reloj.g.visible = M.tieneReloj;
  });
  var paso = 0, yaw0 = 0, pit0 = 0, x0 = 0, z0 = 0, fase = 0, marcha = 0, gx = 0, gy = 0, retro = 0, luzT = [1, 1, 1];
  H.cada(function (dt, t) {
    if (!raiz) return; paso += dt; if (paso < 1 / 24) return; var d = paso; paso = 0;
    var S = H.s, cam = H.camara, hh = Math.tan(cam.fov * Math.PI / 360) * .5, hw = hh * cam.aspect, esc = Math.min(hw * .36, hh * .25), i, j;
    var v = Math.hypot(S.x - x0, S.z - z0) / d; x0 = S.x; z0 = S.z; marcha += (Math.min(1, v / 2.5) - marcha) * .3; fase += v * d * 2.4;
    gx += ((S.yaw - yaw0) / d * .02 - gx) * .35; gy += ((S.pitch - pit0) / d * .02 - gy) * .35; yaw0 = S.yaw; pit0 = S.pitch; gx = Math.max(-.25, Math.min(.25, gx)); gy = Math.max(-.2, Math.min(.2, gy));
    var cerca = H.cercano && H.cercano(2.6), hab = H.dialogo && H.dialogo.abierto, pd = M.fija || (hab ? 'abierta' : cerca ? 'senala' : 'quieta'); M.actual = pd;
    // la luz del lugar tiñe el metal
    var L = H.luzEn(S.x, S.y + 1.4, S.z); for (i = 0; i < 3; i++) luzT[i] += (Math.min(2.4, .7 + L[i] * 1.5) - luzT[i]) * .25; for (i = 0; i < viva.length; i++) viva[i].uniforms.tinte && viva[i].uniforms.viva.value.set(luzT[0], luzT[1], luzT[2]);
    neon.uniforms.brillo.value = 1.1 + Math.sin(t * 5) * .25 + retro * 3;
    if (gesto) { gt += d; if (gt >= DUR[gesto]) gesto = null; } retro *= .6;
    for (i = 0; i < 2; i++) { var m = manos[i], der = m.lado > 0, P = POSES[der ? pd : (M.tieneReloj ? 'reloj' : (hab ? 'garra' : 'quieta'))], k = gesto ? gt / DUR[gesto] : 0, sube = 0, ade = 0, giro = 0;
      if (der && gesto === 'disparo') { P = POSES.senala; var e = Math.sin(Math.min(1, k * 1.6) * Math.PI); sube = e * .5; giro = -e * .5; if (k < .2) retro = 1; }
      if (der && gesto === 'empujar') { P = POSES.abierta; ade = Math.sin(k * Math.PI) * 1.6; sube = ade * .35; }
      if (der && gesto === 'tirar') { P = POSES.puno; ade = -Math.sin(k * Math.PI) * .8; }
      if (gesto === 'coger' && !der) { P = k < .5 ? POSES.abierta : POSES.reloj; ade = Math.sin(k * Math.PI) * 1.4; sube = ade * .5; }
      for (j = 0; j < 5; j++) m.cur[j] += (P[0][j] - m.cur[j]) * .38; m.abre += (P[1] - m.abre) * .3;
      for (j = 0; j < 5; j++) { var f = m.dedos[j], c = m.cur[j] + Math.sin(t * 1.9 + j * .9 + m.f) * .05 + (marcha * Math.sin(fase + j) * .05), q;
        if (f.pulgar) { f.art[0].rotation.x = c * .5; f.art[1].rotation.x = c * .9; f.base.rotation.z = .85 + m.abre * 1.2 - c * .25; }
        else { for (q = 0; q < 3; q++) f.art[q].rotation.x = c * [.95, 1.1, .8][q]; f.base.rotation.z = -f.lado * (m.abre + .03); } }
      var bx = Math.sin(fase + (der ? 0 : Math.PI)) * marcha, by = Math.abs(Math.cos(fase + (der ? 0 : Math.PI))) * marcha, resp = Math.sin(t * 1.3 + m.f);
      m.g.scale.set(m.lado * esc, esc, esc);
      m.g.position.set(m.lado * hw * .6 + bx * esc * .25 - gx * esc * 2.2, -hh * .8 + by * esc * .3 + resp * esc * .06 + gy * esc * 2 + sube * esc, -.5 - ade * esc);
      m.g.rotation.set(-.55 + gy * .5 + giro + resp * .015, -m.lado * .28 - gx * .6, -m.lado * (.2 + bx * .05));
      m.mu.rotation.set(.18 + Math.sin(t * 1.1 + m.f) * .04 + (der && pd === 'senala' ? -.25 : 0), 0, Math.sin(t * .8 + m.f) * .04 * m.lado);
      if (!der && M.tieneReloj) { m.mu.rotation.x = -.15; m.g.rotation.y = .5; m.g.rotation.x = -.35; } }
    if (reloj) { reloj.ag[0].rotation.z = -(t * 2.1 + Math.sin(t * 3.3) * 1.2); reloj.ag[1].rotation.z = t * .37 + Math.floor(t * 1.7) * .9; }
  });
})();
