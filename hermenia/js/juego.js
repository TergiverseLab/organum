// ARRANQUE y reglas de partida: portada, sonido, pasos, antirreloj como objeto que se recoge, rótulos de lugar, viaje a Organum.
(function () {
  var D = H.dialogo, A = H.audio, portada = document.getElementById('portada'), dentro = false;
  H.viajar = function (a) { if (a === 'organum') location.href = '../juego.html'; };
  H.bloqueado = true;
  function entrar() { if (dentro) { try { A.iniciar(); } catch (e) { } return; } dentro = true; portada.remove(); H.bloqueado = false; try { A.iniciar(); A.vol(1); } catch (e) { } D.lugar('HERMENIA', 'Donde los abismos tienen pomo.', 5); }
  ['click', 'touchend'].forEach(function (e) { portada.addEventListener(e, entrar); });
  ['touchend', 'click', 'keydown'].forEach(function (e) { addEventListener(e, function () { if (dentro) try { A.iniciar(); } catch (x) { } }, true); });
  // el habla marca el compás de las bocas: cada sílaba cantada deja la hora en H.silabaT
  var cantor0 = A.cantor; A.cantor = function (p) { var K = cantor0.call(A, p); if (K && K.silaba) { var s0 = K.silaba; K.silaba = function () { H.silabaT = performance.now(); return s0.apply(K, arguments); }; } return K; };
  // antirreloj: no se lleva de salida. Está en su peana; al acabar de hablar con él, Nahl lo coge
  D.ranura('antirreloj', null); D.ranura('corona', null);
  var abierto0 = false, npc0 = null, x0 = 0, z0 = 0, andado = 0, zona = '';
  var ZONAS = [['SALA DEL DADO', 'Nada se repite dos veces aquí.', function (s) { return s.x > 28; }], ['ATRIO DEL CRUASILO', 'La mecanoiglesia respira detrás.', function (s) { return s.x < -28; }], ['CAVERNA MUTABLE', 'Cambia sus galerías como una garganta.', function (s) { return s.z < -44 && Math.abs(s.x) < 27; }], ['HERMENIA', 'Donde los abismos tienen pomo.', function () { return true; }]];
  H.cada(function (dt) {
    document.body.classList.toggle('hablando', !!D.abierto);
    if (abierto0 && !D.abierto && npc0 && npc0.id === 'antirreloj' && !H.manos.tieneReloj) { H.manos.gesto('coger'); setTimeout(function () { H.manos.reloj(true); D.ranura('antirreloj', 'Antirreloj'); A.efecto('abrir'); D.lugar('ANTIRRELOJ', 'Marca ' + H.manos.hora() + '. Ya no llegarás a la hora.', 5); if (npc0.alCoger) npc0.alCoger(); }, 450); }
    if (D.abierto) npc0 = D.npc; abierto0 = D.abierto;
    var S = H.s, d = Math.hypot(S.x - x0, S.z - z0); x0 = S.x; z0 = S.z; andado += d; if (andado > 1.5) { andado = 0; A.efecto('paso'); }
    for (var i = 0; i < ZONAS.length; i++) if (ZONAS[i][2](S)) { if (zona !== ZONAS[i][0]) { if (zona && dentro) D.lugar(ZONAS[i][0], ZONAS[i][1], 4); zona = ZONAS[i][0]; } break; }
  });
  // LORE DENTRO DEL JUEGO: cada ficha del archivo es un exvoto que flota en el mundo. Se lee allí mismo, con el diálogo, y se guarda.
  var SITIOS = [[4, 31], [-9, 20], [9.5, 4], [-16, -4], [16, -12], [0, -20], [-9, -34], [9, -46], [40, -7], [54, 8], [60, -20], [-34, -20], [-52, 2], [-60, -18], [-20, 10], [20, 30]], hojas = [], leidas = 0;
  H.pedir('lb_obj_tarjeta_vga', 'lb_obj_placa_vga');
  H.construir(function (esc) {
    var F = (H.lore && H.lore.fichas) || {}, k, i = 0;
    for (k in F) { if (k === 'antirreloj' || i >= SITIOS.length) continue; (function (k, f, p) {
      var n1 = [f.que, f.habitat].filter(Boolean).join(' '), n2 = (f.costumbres || []).join(' '), n3 = (f.ignora || []).length ? 'Se ignora: ' + f.ignora.join(' ') : '';
      var nodos = { a: { t: n1 || f.nombre, op: [[n2 ? 'Seguir leyendo' : 'Guardarlo', n2 ? 'b' : null]] } }; if (n2) nodos.b = { t: n2, op: [[n3 ? 'Dar la vuelta al exvoto' : 'Guardarlo', n3 ? 'c' : null]] }; if (n3) nodos.c = { t: n3, op: [['Guardarlo', null]] };
      H.lore.arboles['hoja_' + k] = { inicio: 'a', voz: { tono: 300 + i * 40, tipo: 'relicario', rareza: .5 }, nodos: nodos };
      var m = H.malla(new THREE.PlaneGeometry(.55, .75), H.mat(i % 2 ? 'lb_obj_tarjeta_vga' : 'lb_obj_placa_vga', { plano: true, corte: .4, sinNiebla: true, brillo: 1.5 })); m.position.set(p[0], 1.3, p[1]);
      var n = H.npc({ id: 'hoja_' + k, arbol: 'hoja_' + k, nombre: 'Exvoto: ' + (f.nombre || k), pos: [p[0], 0, p[1]], radio: .7 }); hojas.push({ m: m, n: n, f: i });
    })(k, F[k], SITIOS[i]); i++; }
  });
  H.cada(function (dt, t) { for (var i = hojas.length - 1; i >= 0; i--) { var h = hojas[i]; h.m.rotation.y = t * 1.5 + h.f; h.m.position.y = 1.3 + Math.sin(t * 2 + h.f) * .15;
    if (h.leyendo && !D.abierto) { H.escena.remove(h.m); H.npcs = H.npcs.filter(function (n) { return n !== h.n; }); hojas.splice(i, 1); leidas++; D.ranura('hojas', 'Exvotos leídos', leidas); A.efecto('cerrar'); H.manos.gesto('coger'); } else if (D.abierto && D.npc === h.n) h.leyendo = true; } });
  H.Criaturas.alMorir = function () { D.ranura('caza', 'Criaturas deshechas', H.Criaturas.muertos); };
  H.arrancar(document.getElementById('c'), function () { D.maquetar(true); });
})();
