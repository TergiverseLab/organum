// SERES: recortes de las fotos que miran siempre al jugador. Qué son lo dice lore.js.
O.seres = {
  lista: [],
  hacer: function (escena) {
    var S = this, C = O.CELDA;
    O.lore.seres.forEach(function (d) {
      var t = O.tex[d.imagen]; if (!t) return;
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, alphaTest: .5, transparent: true }));
      var w = d.alto * t.image.width / t.image.height;
      sp.scale.set(w, d.alto, 1);
      sp.position.set((d.col + .5) * C, d.alto / 2 + .15, (d.fil + .5) * C);
      escena.add(sp); S.lista.push({ d: d, sp: sp, y: sp.position.y, f: Math.random() * 6 });
    });
  },
  mover: function (t) {
    this.lista.forEach(function (s) { s.sp.position.y = s.y + Math.sin(t * .9 + s.f) * .05; });
  },
  cerca: function (x, z, r) {                    // el ser más próximo dentro de r metros
    var m = null, md = r * r;
    this.lista.forEach(function (s) {
      var dx = s.sp.position.x - x, dz = s.sp.position.z - z, q = dx * dx + dz * dz;
      if (q < md) { md = q; m = s; }
    });
    return m;
  }
};
