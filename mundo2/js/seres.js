// SERES: recortes de las fotos que miran siempre al jugador. Qué son lo dice lore.js.
O.seres = {
  lista: [],
  sprite: function (t) { return new THREE.Sprite(new THREE.SpriteMaterial({ map: t, alphaTest: .5, transparent: true })); },
  hacer: function (escena) {
    var S = this, C = O.CELDA;
    O.lore.seres.forEach(function (d) {
      var t = O.tex[d.imagen]; if (!t) return;
      var w = d.alto * t.image.width / t.image.height, x = (d.col + .5) * C, z = (d.fil + .5) * C;
      if (d.tipo === 'serpiente') {                 // cadena de recortes que ondula
        var tr = [], i;
        for (i = 0; i < 18; i++) { var p = S.sprite(t), k = 1 - i / 26; p.scale.set(w * k, d.alto * k, 1); escena.add(p); tr.push(p); }
        S.lista.push({ d: d, sp: tr[4], tramos: tr, x: x, z: z }); return;
      }
      var sp = S.sprite(t); sp.scale.set(w, d.alto, 1);
      sp.position.set(x, (d.base || 0) + d.alto / 2 + .12, z); sp.center.set(.5, .5);
      escena.add(sp); S.lista.push({ d: d, sp: sp, y: sp.position.y, w: w, f: Math.random() * 6 });
    });
  },
  adornar: function (escena) {                     // recortes sin ficha, plantados en el suelo
    var C = O.CELDA, t = O.tex.corazon, S = this;
    (O.adornos || []).forEach(function (a, i) {
      var h = .5 + (i * 37 % 10) / 14, sp = S.sprite(t);
      sp.scale.set(h * t.image.width / t.image.height, h, 1); sp.position.set(a[0] * C, h / 2, a[1] * C); escena.add(sp);
    });
  },
  mover: function (t) {
    this.lista.forEach(function (s) {
      if (s.tramos) {                               // la cabeza va y viene; el cuerpo copia la onda con retraso
        s.tramos.forEach(function (p, i) {
          var u = t * .35 - i * .09, z = s.z + Math.sin(u) * 6.5;
          p.position.set(s.x + Math.sin(u * 5.3) * 1.8, .55 + Math.sin(u * 9) * .16, z);
        });
        return;
      }
      var r = Math.sin(t * .9 + s.f), b = s.d.balanceo || 0;
      s.sp.position.y = s.y + r * .03; s.sp.scale.x = s.w * (1 + r * .04);
      s.sp.material.rotation = Math.sin(t * 1.7 + s.f * 2) * b + Math.sin(t * 4.1 + s.f) * b * .4;   // equilibrio: los viejos casi nada, los jóvenes tropiezan
    });
  },
  cerca: function (x, z, r) {                      // el ser más próximo dentro de r metros
    var m = null, md = r * r;
    this.lista.forEach(function (s) {
      var dx = s.sp.position.x - x, dz = s.sp.position.z - z, q = dx * dx + dz * dz;
      if (q < md) { md = q; m = s; }
    });
    return m;
  }
};
