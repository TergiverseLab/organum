// Núcleo: espacio de nombres y carga de texturas (las fotos de Mario, degradadas).
var O = { tex:{}, s:{ x:0, z:0, yaw:0, pitch:0, zona:'' } };
O.CELDA = 2;      // metros por casilla del mapa
O.ALTOS = { casa: 2.5, patio: 4.8, carretera: 4.8 };   // altura de los muros según el lugar
O.cargar = function (nombres, fin) {
  var L = new THREE.TextureLoader(), n = nombres.length;
  nombres.forEach(function (k) {
    L.load('tex/' + k + '.png', function (t) {
      t.magFilter = /mancha|rojo|corazon|trap/.test(k) ? THREE.NearestFilter : THREE.LinearFilter; t.minFilter = THREE.LinearFilter;   // superficies borrosas, recortes duros
      t.generateMipmaps = false;
      t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
      t.colorSpace = THREE.NoColorSpace;   // color en crudo, sin conversiones
      O.tex[k] = t; if (--n === 0) fin();
    });
  });
};
