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
      escena.add(sp); S.lista.push({ d: d, sp: sp, y: sp.position.y, w: w, f: Math.random() * 6 });
    });
  },
  adornar: function (escena) {                   // recortes sin ficha, plantados en el suelo
    var C = O.CELDA, t = O.tex.corazon;
    (O.adornos || []).forEach(function (a, i) {
      var h = .5 + (i * 37 % 10) / 14, sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, alphaTest: .5, transparent: true }));
      sp.scale.set(h * t.image.width / t.image.height, h, 1); sp.position.set(a[0] * C, h / 2, a[1] * C); escena.add(sp);
    });
  },
  mover: function (t) {                          // respiran: suben, bajan y se ensanchan
    this.lista.forEach(function (s) {
      var r = Math.sin(t * .9 + s.f);
      s.sp.position.y = s.y + r * .06; s.sp.scale.x = s.w * (1 + r * .07);
    });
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
