// ARRANQUE y reglas de partida: portada, sonido, pasos, antirreloj como objeto que se recoge, rótulos de lugar, viaje a Organum.
(function () {
  var D = H.dialogo, A = H.audio, portada = document.getElementById('portada'), dentro = false;
  H.viajar = function (a) { if (a === 'organum') location.href = '../juego.html'; };
  H.bloqueado = true;
  function entrar() { if (dentro) { try { A.iniciar(); } catch (e) { } return; } dentro = true; portada.remove(); H.bloqueado = false; try { A.iniciar(); A.vol(.7); } catch (e) { } D.lugar('HERMENIA', 'Donde los abismos tienen pomo.', 5); }
  ['click', 'touchend'].forEach(function (e) { portada.addEventListener(e, entrar); });
  ['touchend', 'click', 'keydown'].forEach(function (e) { addEventListener(e, function () { if (dentro) try { A.iniciar(); } catch (x) { } }, true); });
  // el habla marca el compás de las bocas: cada sílaba cantada deja la hora en H.silabaT
  var cantor0 = A.cantor; A.cantor = function (p) { var K = cantor0.call(A, p); if (K && K.silaba) { var s0 = K.silaba; K.silaba = function () { H.silabaT = performance.now(); return s0.apply(K, arguments); }; } return K; };
  // antirreloj: no se lleva de salida. Está en su peana; al acabar de hablar con él, Nahl lo coge
  D.ranura('antirreloj', null); D.ranura('corona', null);
  var abierto0 = false, npc0 = null, x0 = 0, z0 = 0, andado = 0, zona = '';
  var ZONAS = [['RECUERDO DE ROCAROMA', 'La tómbola y las cosechas de Samaniego.', function (s) { return s.x > 28; }], ['RELICARIO DEL CRUASILO', 'Exvotos. Detrás ruge el motor.', function (s) { return s.x < -28; }], ['CAVERNA MUTABLE', 'Cambia sus galerías como una garganta.', function (s) { return s.z < -44 && Math.abs(s.x) < 27; }], ['CRUASILO', 'Mecanoiglesia de Hermenia.', function () { return true; }]];
  H.cada(function (dt) {
    document.body.classList.toggle('hablando', !!D.abierto);
    if (abierto0 && !D.abierto && npc0 && npc0.id === 'antirreloj' && !H.manos.tieneReloj) { H.manos.gesto('coger'); setTimeout(function () { H.manos.reloj(true); D.ranura('antirreloj', 'Antirreloj'); A.efecto('abrir'); D.lugar('ANTIRRELOJ', 'Marca ' + H.manos.hora() + '. Ya no llegarás a la hora.', 5); if (npc0.alCoger) npc0.alCoger(); }, 450); }
    if (D.abierto) npc0 = D.npc; abierto0 = D.abierto;
    var S = H.s, d = Math.hypot(S.x - x0, S.z - z0); x0 = S.x; z0 = S.z; andado += d; if (andado > 2.2) { andado = 0; A.efecto('paso'); }
    for (var i = 0; i < ZONAS.length; i++) if (ZONAS[i][2](S)) { if (zona !== ZONAS[i][0]) { if (zona && dentro) D.lugar(ZONAS[i][0], ZONAS[i][1], 4); zona = ZONAS[i][0]; } break; }
  });
  // HOJAS DEL ARCHIVO que flotan por el mundo: se leen allí mismo y se guardan.
  var SITIOS = [[4, 31], [-9, 20], [9.5, 4], [-16, -4], [16, -12], [-3, -20], [-9, -42], [9, -46], [40, -7], [54, 8], [60, -20], [-34, -20], [-52, 2]], hojas = [], leidas = 0;
  H.pedir('lb_obj_tarjeta_vga', 'lb_obj_placa_vga');
  H.construir(function (esc) {
    (H.lore.hojas || []).forEach(function (h, i) { var p = SITIOS[i]; if (!p) return;
      var m = H.malla(new THREE.PlaneGeometry(.55, .75), H.mat('lb_obj_tarjeta_vga', { plano: true, corte: .4, sinNiebla: true, brillo: 1.5 })); m.position.set(p[0], 1.3, p[1]);
      var n = H.npc({ id: 'hoja_' + i, arbol: 'hoja_' + i, nombre: 'Hoja del archivo: ' + h[0], pos: [p[0], 0, p[1]], radio: .7 }); hojas.push({ m: m, n: n, f: i }); });
    // corona de espinas: asoma por arriba de la vista cuando brota
    corona = new THREE.Group(); for (var i = 0; i < 11; i++) { var c = H.malla(H.blanco(new THREE.ConeGeometry(.012, .09 + (i % 3) * .03, 4).toNonIndexed()), H.mat(null, { plano: true, sinNiebla: true, tinte: i % 2 ? [.18, .06, .1] : [.42, .25, .12] }), corona); c.position.set((i - 5) * .035, 0, 0); c.rotation.z = Math.PI + (i - 5) * .12; }
    corona.visible = false; H.camara.add(corona);
    // PNJ que se mueven: cada uno pasea alrededor de su sitio y se para cuando te acercas o le hablas
    H.npcs.forEach(function (n) { var o = n.obj; if (!o || /^hoja|pomo|antirreloj/.test(n.id)) return; if (o.mover || o.g) paseo.push({ n: n, o: o, cx: n.pos[0], cz: n.pos[2], tx: n.pos[0], tz: n.pos[2], espera: Math.random() * 3, r: n.id === 'saltador' ? .6 : o.corro !== undefined ? 0 : 3.2 }); });
  });
  var corona, paseo = [];
  H.cada(function (dt, t) { for (var i = hojas.length - 1; i >= 0; i--) { var h = hojas[i]; h.m.rotation.y = t * 1.5 + h.f; h.m.position.y = 1.3 + Math.sin(t * 2 + h.f) * .15;
    if (h.leyendo && !D.abierto) { H.escena.remove(h.m); H.npcs = H.npcs.filter(function (n) { return n !== h.n; }); hojas.splice(i, 1); leidas++; D.ranura('hojas', 'Hojas del archivo', leidas); A.efecto('cerrar'); H.manos.gesto('coger'); } else if (D.abierto && D.npc === h.n) h.leyendo = true; }
    if (corona) { if (H.rel.corona && !corona.visible) { corona.visible = true; D.ranura('corona', 'Corona de espinas'); D.lugar('CORONA DE ESPINAS', 'Te ha nacido de tanta duda.', 4); } var hh = Math.tan(H.camara.fov * Math.PI / 360) * .5; corona.position.set(0, hh * .97 + Math.sin(t * 1.3) * .004, -.5); corona.scale.setScalar(Math.min(1, H.camara.aspect * 1.6)); }
    for (i = 0; i < paseo.length; i++) { var p = paseo[i], n = p.n, x = n.pos[0], z = n.pos[2], dj = Math.hypot(H.s.x - x, H.s.z - z);
      if (p.o.corro !== undefined) { var a = p.o.corro + t * .25; x = Math.cos(a) * 4.5; z = -50 + Math.sin(a) * 3; }
      else { if (D.abierto && D.npc === n || dj < 2.8) continue; p.espera -= dt; if (p.espera > 0) continue; var dx = p.tx - x, dz = p.tz - z, d = Math.hypot(dx, dz);
        if (d < .15) { var an = Math.random() * 6.283, rr = Math.random() * p.r; p.tx = p.cx + Math.cos(an) * rr; p.tz = p.cz + Math.sin(an) * rr; p.espera = 1 + Math.random() * 4; if (!H.libre(p.tx, p.tz, 0)) { p.tx = p.cx; p.tz = p.cz; } continue; }
        var v = (p.o.g ? 1.1 : .55) * dt; x += dx / d * v; z += dz / d * v; if (!H.libre(x, z, 0)) { p.tx = p.cx; p.tz = p.cz; continue; } }
      n.pos[0] = x; n.pos[2] = z; if (p.o.mover) p.o.mover(x, n.pos[1], z); else p.o.g.position.set(x, 0, z); }
    var ob = document.getElementById('objetivo'), tx = D.abierto ? '' : H.rel.objetivo(); if (ob && ob.textContent !== tx) ob.textContent = tx;
  });
  H.Criaturas.alMorir = function () { D.ranura('caza', 'Criaturas deshechas', H.Criaturas.muertos); };
  H.arrancar(document.getElementById('c'), function () { D.maquetar(true); });
})();
