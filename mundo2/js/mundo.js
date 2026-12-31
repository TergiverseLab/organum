// MUNDO: levanta la geometría a partir del mapa. Un lote de caras por textura.
O.mundo = {
  lotes: {},
  amb: 1,
  cara: function (k, p, uv, luz) {              // p: 4 esquinas [x,y,z], uv: 4 pares
    var L = this.lotes[k] || (this.lotes[k] = { p: [], u: [], c: [] }), a = luz * this.amb, C = O.CELDA;
    [0, 1, 2, 0, 2, 3].forEach(function (i) {
      var v = p[i], r = a, g = a, b = a;
      O.luces.forEach(function (l) {             // luz por vértice, como en los juegos de los noventa
        var d = Math.hypot(v[0] - l.col * C, v[1] - l.y, v[2] - l.fil * C), f = Math.max(0, 1 - d / l.r); f = f * f * luz;
        r += l.color[0] * f; g += l.color[1] * f; b += l.color[2] * f;
      });
      L.p.push(v[0], v[1], v[2]); L.u.push(uv[i][0], uv[i][1]); L.c.push(r, g, b);
    });
  },
  muro: function (k, x0, z0, x1, z1, luz, esc, h) { // de (x0,z0) a (x1,z1), del suelo a h, en dos tramos de altura
    var a = (x0 === x1 ? z0 : x0) / esc, b = (x0 === x1 ? z1 : x1) / esc, m = h / 2;
    this.cara(k, [[x0, 0, z0], [x1, 0, z1], [x1, m, z1], [x0, m, z0]], [[a, 0], [b, 0], [b, m / esc], [a, m / esc]], luz);
    this.cara(k, [[x0, m, z0], [x1, m, z1], [x1, h, z1], [x0, h, z0]], [[a, m / esc], [b, m / esc], [b, h / esc], [a, h / esc]], luz);
  },
  hacer: function (escena) {
    var C = O.CELDA, M = this, f, c;
    for (f = 0; f < O.mapa.length; f++) for (c = 0; c < O.mapa[f].length; c++) {
      var k = O.celda(c, f), x = c * C, z = f * C;
      if (k === 'p') {                             // tapa del pilar bajo
        M.amb = O.penumbra.patio;
        M.cara('ladrillo2', [[x, 1.3, z], [x + C, 1.3, z], [x + C, 1.3, z + C], [x, 1.3, z + C]], [[0, 0], [.7, 0], [.7, .9], [0, .9]], 1.05);
      }
      if (!(O.abierta(c, f) || k === 'T')) continue;
      var zona = O.zonaDe(c, f), H = O.ALTOS[zona];
      M.amb = O.penumbra[zona];
      if (k === 'T') M.mesa(x + C / 2, z + C / 2);
      // suelo: las fotos estiradas de más, para que se deshagan
      if (zona === 'casa') M.suelo('losa', x, z, 0, 3.4, 1);
      else if (zona === 'patio') M.suelo('trama', x, z, 0, 2.6, .95);
      else M.cara('niebla', [[x, 0, z], [x + C, 0, z], [x + C, 0, z + C], [x, 0, z + C]],
        [[x / 5, .02], [(x + C) / 5, .02], [(x + C) / 5, .2], [x / 5, .2]], .9);
      // techo solo en la casa
      if (zona === 'casa') M.suelo('techo', x, z, H, 5, .9);
      // muros hacia las cuatro vecinas
      [[0, -1, x, z, x + C, z, .78], [0, 1, x + C, z + C, x, z + C, .78],
       [-1, 0, x, z + C, x, z, 1], [1, 0, x + C, z, x + C, z + C, 1]].forEach(function (d) {
        var v = O.celda(c + d[0], f + d[1]), t = null, h = H;
        if (v === '#') t = zona === 'casa' ? 'gotele' : 'ladrillo';
        else if (v === 'B') t = 'ladrillo'; else if (v === 'b') t = 'ladrillo2';
        else if (v === 'p') { t = 'ladrillo2'; h = 1.3; }
        if (t) M.muro(t, d[2], d[3], d[4], d[5], d[6], t === 'gotele' ? 6 : 4.5, h);
      });
    }
    Object.keys(M.lotes).forEach(function (k) {
      var L = M.lotes[k], g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(L.p, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(L.u, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(L.c, 3));
      escena.add(new THREE.Mesh(g, O.post.material(O.tex[k])));
    });
    M.fondos(escena);
  },
  suelo: function (k, x, z, y, esc, luz) {
    var C = O.CELDA;
    this.cara(k, [[x, y, z], [x + C, y, z], [x + C, y, z + C], [x, y, z + C]],
      [[x / esc, z / esc], [(x + C) / esc, z / esc], [(x + C) / esc, (z + C) / esc], [x / esc, (z + C) / esc]], luz);
  },
  mesa: function (cx, cz) {                      // el mantel de la foto, tal cual, como tablero
    var a = .6, b = .75, y = .78, M = this;
    M.cara('mantel', [[cx - a, y, cz - b], [cx + a, y, cz - b], [cx + a, y, cz + b], [cx - a, y, cz + b]], [[0, 1], [1, 1], [1, 0], [0, 0]], 1);
    [[-a, -b, a, -b], [a, -b, a, b], [a, b, -a, b], [-a, b, -a, -b]].forEach(function (s, i) {
      M.cara('trama', [[cx + s[0], 0, cz + s[1]], [cx + s[2], 0, cz + s[3]], [cx + s[2], y, cz + s[3]], [cx + s[0], y, cz + s[1]]],
        [[0, 0], [1, 0], [1, .6], [0, .6]], i % 2 ? .5 : .38);
    });
  },
  fondos: function (escena) {                    // las dos fotos de horizonte, sin niebla encima
    var C = O.CELDA, f, c, n = [], r = [];
    for (f = 0; f < O.mapa.length; f++) for (c = 0; c < O.mapa[f].length; c++) {
      if (O.celda(c, f) === 'N') n.push([c, f]); if (O.celda(c, f) === 'C') r.push([c, f]);
    }
    function plano(k, w, h, x, y, z, ry, v0, v1) {
      var g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv, i;
      for (i = 0; i < u.count; i++) u.setY(i, v0 + u.getY(i) * (v1 - v0));
      var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: O.tex[k], fog: false, side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.rotation.y = ry; escena.add(m);
    }
    if (n.length) plano('niebla', 20, 15, n[0][0] * C + 3, 4.2, (n[0][1] + n.length / 2) * C, -Math.PI / 2, .1, .95);
    if (r.length) plano('carretera', 13, 9.75, (r[0][0] + r.length / 2) * C, 3.4, r[0][1] * C + 1, Math.PI, 0, 1);
  }
};
// Aire de cada lugar: color y distancias de la niebla.
O.aire = {
  casa:      { color: [.10, .03, .03], cerca: 1, lejos: 13 },
  patio:     { color: [.62, .72, .70], cerca: 1, lejos: 15 },
  carretera: { color: [.02, .02, .03], cerca: 1, lejos: 13 }
};
