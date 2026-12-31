// Núcleo: espacio de nombres y carga de texturas (las fotos de Mario, degradadas).
var O = { tex:{}, s:{ x:0, z:0, yaw:0, pitch:0, zona:'' } };
O.CELDA = 2;      // metros por casilla del mapa
O.ALTO = 3;       // altura de los muros
O.cargar = function (nombres, fin) {
  var L = new THREE.TextureLoader(), n = nombres.length;
  nombres.forEach(function (k) {
    L.load('tex/' + k + '.png', function (t) {
      t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
      t.generateMipmaps = false;
      t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
      t.colorSpace = THREE.SRGBColorSpace;
      O.tex[k] = t; if (--n === 0) fin();
    });
  });
};
