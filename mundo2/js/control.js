// CONTROL: pulgar izquierdo anda, pulgar derecho mira. Teclado y ratón en portátil.
O.control = {
  mov: { x: 0, y: 0 }, teclas: {}, dedos: {}, alTocar: null,
  iniciar: function (el) {
    var K = this;
    function mirar(dx, dy) {
      O.s.yaw -= dx * .0055;
      O.s.pitch = Math.max(-1.2, Math.min(1.2, O.s.pitch - dy * .0055));
    }
    el.addEventListener('touchstart', function (e) {
      e.preventDefault();
      for (var i = 0; i < e.changedTouches.length; i++) {
        var t = e.changedTouches[i];
        K.dedos[t.identifier] = { x0: t.clientX, y0: t.clientY, x: t.clientX, y: t.clientY, t: Date.now(), rec: 0, izq: t.clientX < innerWidth / 2 };
      }
    }, { passive: false });
    el.addEventListener('touchmove', function (e) {
      e.preventDefault();
      for (var i = 0; i < e.changedTouches.length; i++) {
        var t = e.changedTouches[i], d = K.dedos[t.identifier]; if (!d) continue;
        var dx = t.clientX - d.x, dy = t.clientY - d.y; d.x = t.clientX; d.y = t.clientY; d.rec += Math.abs(dx) + Math.abs(dy);
        if (d.izq) {
          var mx = (d.x - d.x0) / 55, my = (d.y0 - d.y) / 55, l = Math.hypot(mx, my);
          if (l > 1) { mx /= l; my /= l; } K.mov.x = mx; K.mov.y = my;
        } else mirar(dx, dy);
      }
    }, { passive: false });
    function fin(e) {
      for (var i = 0; i < e.changedTouches.length; i++) {
        var t = e.changedTouches[i], d = K.dedos[t.identifier]; if (!d) continue;
        if (d.izq) { K.mov.x = 0; K.mov.y = 0; }
        if (d.rec < 12 && Date.now() - d.t < 350 && K.alTocar) K.alTocar();
        delete K.dedos[t.identifier];
      }
    }
    el.addEventListener('touchend', fin); el.addEventListener('touchcancel', fin);
    var raton = null;
    el.addEventListener('mousedown', function (e) { raton = { x: e.clientX, y: e.clientY, rec: 0 }; });
    addEventListener('mousemove', function (e) {
      if (!raton) return; var dx = e.clientX - raton.x, dy = e.clientY - raton.y;
      raton.x = e.clientX; raton.y = e.clientY; raton.rec += Math.abs(dx) + Math.abs(dy); mirar(dx, dy);
    });
    addEventListener('mouseup', function () { if (raton && raton.rec < 6 && K.alTocar) K.alTocar(); raton = null; });
    addEventListener('keydown', function (e) { K.teclas[e.code] = 1; if ((e.code === 'Space' || e.code === 'Enter') && K.alTocar) K.alTocar(); });
    addEventListener('keyup', function (e) { K.teclas[e.code] = 0; });
  },
  paso: function (dt) {
    var T = this.teclas, S = O.s;
    var mx = this.mov.x + (T.KeyD || T.ArrowRight ? 1 : 0) - (T.KeyA || T.ArrowLeft ? 1 : 0);
    var my = this.mov.y + (T.KeyW || T.ArrowUp ? 1 : 0) - (T.KeyS || T.ArrowDown ? 1 : 0);
    var sn = Math.sin(S.yaw), cs = Math.cos(S.yaw), v = 2.6 * dt;
    var dx = (-sn * my + cs * mx) * v, dz = (-cs * my - sn * mx) * v;
    if (this.libre(S.x + dx, S.z)) S.x += dx;
    if (this.libre(S.x, S.z + dz)) S.z += dz;
  },
  libre: function (x, z) {
    var r = .34, C = O.CELDA, i, j;
    for (i = -1; i <= 1; i += 2) for (j = -1; j <= 1; j += 2)
      if (!O.abierta(Math.floor((x + i * r) / C), Math.floor((z + j * r) / C))) return false;
    return true;
  }
};
