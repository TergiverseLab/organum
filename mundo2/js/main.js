// MAIN: arranque y bucle. Se pinta a muy poca resolución y se amplía sin suavizar.
(function () {
  var lienzo = document.getElementById('c');
  var R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'low-power' });
  var escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(68, 1, .05, 80);
  escena.fog = new THREE.Fog(0x000000, 1, 10); escena.background = new THREE.Color(0);
  cam.rotation.order = 'YXZ';
  function talla() {
    var w = innerWidth, h = innerHeight, k = 200 / Math.min(w, h);
    R.setPixelRatio(1); R.setSize(Math.round(w * k), Math.round(h * k), false); O.post.talla(Math.round(w * k), Math.round(h * k));
    cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  R.outputColorSpace = THREE.LinearSRGBColorSpace; O.post.iniciar(R);
  addEventListener('resize', talla); talla();
  var aire = { c: [0, 0, 0], cerca: 1, lejos: 10 }, antes = 0, bob = 0;
  O.cargar(['losa', 'niebla', 'ladrillo', 'ladrillo2', 'mantel', 'trama', 'gotele', 'techo', 'carretera', 'mancha', 'rojo', 'corazon', 'trapA', 'trapJ'], function () {
    O.mundo.hacer(escena); O.seres.hacer(escena); O.seres.adornar(escena);
    O.s.x = (O.inicio.col + .5) * O.CELDA; O.s.z = (O.inicio.fil + .5) * O.CELDA; O.s.yaw = O.inicio.yaw;
    O.control.iniciar(lienzo); O.control.alTocar = function () { O.voz.toque(); };
    if (O.lore.titulo) document.title = O.lore.titulo;
    var ini = document.getElementById('ini');
    function entrar() { ini.style.display = 'none'; O.audio.iniciar(); O.audio.lugar(O.s.zona); }
    ini.addEventListener('touchend', function (e) { e.preventDefault(); entrar(); }); ini.addEventListener('click', entrar);
    O.listo = true; requestAnimationFrame(bucle);
  });
  function bucle(ms) {
    requestAnimationFrame(bucle);
    var t = ms / 1000, dt = Math.min(.05, t - antes); antes = t;
    var x0 = O.s.x, z0 = O.s.z; O.control.paso(dt);
    bob += Math.hypot(O.s.x - x0, O.s.z - z0) * 3.2;
    var zona = O.zonaDe(Math.floor(O.s.x / O.CELDA), Math.floor(O.s.z / O.CELDA)) || O.s.zona;
    if (zona !== O.s.zona) { O.s.zona = zona; O.voz.lugar(zona); O.audio.lugar(zona); }
    var A = O.aire[zona] || O.aire.casa, k = Math.min(1, dt * 1.6), i;
    for (i = 0; i < 3; i++) aire.c[i] += (A.color[i] - aire.c[i]) * k;
    aire.cerca += (A.cerca - aire.cerca) * k; aire.lejos += (A.lejos - aire.lejos) * k;
    escena.fog.color.setRGB(aire.c[0], aire.c[1], aire.c[2], THREE.LinearSRGBColorSpace); escena.background.copy(escena.fog.color);
    O.post.uni.nieblaColor.value.copy(escena.fog.color); O.post.uni.cerca.value = aire.cerca; O.post.uni.lejos.value = aire.lejos;
    escena.fog.near = aire.cerca; escena.fog.far = aire.lejos;
    cam.position.set(O.s.x, 1.55 + Math.sin(bob) * .025, O.s.z);
    cam.rotation.set(O.s.pitch, O.s.yaw, 0);
    O.seres.mover(t); O.voz.mirar(O.seres.cerca(O.s.x, O.s.z, 2.6));
    O.post.pintar(escena, cam, t);
  }
})();
