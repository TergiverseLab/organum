// MUNDO: levanta la geometría a partir del mapa. Un lote de caras por textura.
O.mundo = {
  lotes: {},
  cara: function (k, p, uv, luz) {              // p: 4 esquinas [x,y,z], uv: 4 pares
    var L = this.lotes[k] || (this.lotes[k] = { p: [], u: [], c: [] });
    [0, 1, 2, 0, 2, 3].forEach(function (i) {
      L.p.push(p[i][0], p[i][1], p[i][2]); L.u.push(uv[i][0], uv[i][1]); L.c.push(luz, luz, luz);
    });
  },
  muro: function (k, x0, z0, x1, z1, luz, esc) { // de (x0,z0) a (x1,z1), del suelo a ALTO
    var h = O.ALTO, a = (x0 === x1 ? z0 : x0) / esc, b = (x0 === x1 ? z1 : x1) / esc;
    this.cara(k, [[x0, 0, z0], [x1, 0, z1], [x1, h, z1], [x0, h, z0]], [[a, 0], [b, 0], [b, h / esc], [a, h / esc]], luz);
  },
  hacer: function (escena) {
    var C = O.CELDA, M = this, f, c;
    for (f = 0; f < O.mapa.length; f++) for (c = 0; c < O.mapa[f].length; c++) {
      var k = O.celda(c, f), x = c * C, z = f * C;
      if (k === 'T') M.mesa(x + C / 2, z + C / 2);
      if (!(O.abierta(c, f) || k === 'T')) continue;
      var zona = O.zonaDe(c, f);
      // suelo
      if (zona === 'casa') M.suelo('losa', x, z, 0, 2, 1);
      else if (zona === 'patio') M.suelo('trama', x, z, 0, 1.5, .95);
      else M.cara('niebla', [[x, 0, z], [x + C, 0, z], [x + C, 0, z + C], [x, 0, z + C]],
        [[x / 5, .02], [(x + C) / 5, .02], [(x + C) / 5, .2], [x / 5, .2]], .42);
      // techo solo en la casa
      if (zona === 'casa') M.suelo('techo', x, z, O.ALTO, 4, .92);
      // muros hacia las cuatro vecinas
      [[0, -1, x, z, x + C, z, .8], [0, 1, x + C, z + C, x, z + C, .8],
       [-1, 0, x, z + C, x, z, 1], [1, 0, x + C, z, x + C, z + C, 1]].forEach(function (d) {
        var v = O.celda(c + d[0], f + d[1]), t = null;
        if (v === '#') t = zona === 'casa' ? 'gotele' : 'ladrillo';
        else if (v === 'B') t = 'ladrillo'; else if (v === 'b') t = 'ladrillo2';
        if (t) M.muro(t, d[2], d[3], d[4], d[5], d[6], 3);
      });
    }
    Object.keys(M.lotes).forEach(function (k) {
      var L = M.lotes[k], g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(L.p, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(L.u, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(L.c, 3));
      escena.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: O.tex[k], vertexColors: true, side: THREE.DoubleSide })));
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
  casa:      { color: [.72, .68, .64], cerca: 5, lejos: 20 },
  patio:     { color: [.79, .83, .84], cerca: 2, lejos: 17 },
  carretera: { color: [.02, .02, .025], cerca: 1, lejos: 12 }
};
