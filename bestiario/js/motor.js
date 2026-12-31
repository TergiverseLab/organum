// MOTOR del bestiario: un personaje en escena, con el acabado de Organum
// (blanco y negro, vértices a saltos, estela de fósforo, trama de Bayer, grano).
// Cada personaje nuevo es un archivo aparte que usa este motor, voz.js y dialogo.js.
var B = { t: 0, tex: {}, alTocar: null, actualizar: null,
  cam: { yaw: .3, pitch: .05, dist: 5.4, obj: new THREE.Vector3(0, 1.42, 0), d: 5.4, o: new THREE.Vector3(0, 1.42, 0) } };
B.uni = { res: { value: new THREE.Vector2(200, 200) }, lejos: { value: 26 }, t: { value: 0 } };
B.material = function (gris, tex, plano, color, iris) {   // gris 0..1; tex = foto propia; plano = sin luz ni niebla; color [r,g,b]; iris = facetas irisadas
  return new THREE.ShaderMaterial({
    uniforms: { gris: { value: gris }, map: { value: tex || null }, conMap: { value: tex ? 1 : 0 }, plano: { value: plano ? 1 : 0 }, tinte: { value: new THREE.Vector3().fromArray(color || [1, 1, 1]) }, iris: { value: iris || 0 }, res: B.uni.res, lejos: B.uni.lejos },
    side: THREE.DoubleSide,
    vertexShader: 'uniform vec2 res; varying vec3 vP; varying vec2 vU; varying float vD;\nvoid main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); vP = mv.xyz; vU = uv; vD = -mv.z; vec4 p = projectionMatrix * mv; vec2 g = res * .5; p.xy = floor(p.xy / p.w * g + .5) / g * p.w; gl_Position = p; }',
    fragmentShader: 'uniform float gris, conMap, plano, lejos, iris; uniform vec3 tinte; uniform sampler2D map; varying vec3 vP; varying vec2 vU; varying float vD;\nvoid main(){ vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); float l = .25 + .75 * abs(dot(n, normalize(vec3(.35, .75, .55)))); vec3 c = gris * tinte;\n if (iris > 0.) c = mix(c, gris * (.8 + .2 * cos(6.2832 * (n.x * 1.7 + n.y * 1.1 + n.z * .6 + vec3(0., .33, .67)))), iris);\n if (conMap > .5) c *= dot(texture2D(map, vU).rgb, vec3(.34)) * 1.5;\n if (plano < .5) c *= l * (1. - smoothstep(4., lejos, vD));\n gl_FragColor = vec4(c, 1.); }'
  });
};
B.malla = function (geo, gris, x, y, z, tex, color, iris) { var m = new THREE.Mesh(geo, B.material(gris, tex, false, color, iris)); m.position.set(x || 0, y || 0, z || 0); return m; };
B.iniciar = function (lienzo, texturas, hacer) {
  var R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'low-power' });
  R.outputColorSpace = THREE.LinearSRGBColorSpace;
  var esc = B.escena = new THREE.Scene(), cam = B.camara = new THREE.PerspectiveCamera(50, 1, .004, 80);
  esc.background = new THREE.Color(0);
  var oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), pe = new THREE.Scene(), cuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); pe.add(cuad);
  var vs = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  var mFos = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null } }, vertexShader: vs,
    fragmentShader: 'uniform sampler2D a, b; varying vec2 v; void main(){ vec3 s = texture2D(a, v).rgb, p = texture2D(b, v).rgb; gl_FragColor = vec4(max(s, p * .78 - .012), 1.); }' });
  var mFin = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, t: B.uni.t }, vertexShader: vs,
    fragmentShader: ['uniform sampler2D a; uniform float t; varying vec2 v;',
      'float bayer(vec2 p){ vec2 q = floor(mod(p, 4.)); float i = q.x + q.y * 4., m = 5.;',
      ' if(i<.5)m=0.;else if(i<1.5)m=8.;else if(i<2.5)m=2.;else if(i<3.5)m=10.;else if(i<4.5)m=12.;else if(i<5.5)m=4.;else if(i<6.5)m=14.;else if(i<7.5)m=6.;',
      ' else if(i<8.5)m=3.;else if(i<9.5)m=11.;else if(i<10.5)m=1.;else if(i<11.5)m=9.;else if(i<12.5)m=15.;else if(i<13.5)m=7.;else if(i<14.5)m=13.; return (m + .5) / 16.; }',
      'float az(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + t * 7.) * 43758.5453); }',
      'void main(){ vec3 k = texture2D(a, v + vec2((az(vec2(floor(gl_FragCoord.y / 3.), 1.)) - .5) * .004, 0.)).rgb;',
      ' float c = max(k.r, max(k.g, k.b)); vec3 cro = c > .001 ? k / c : vec3(1.);',                // el color se guarda aparte: la trama solo toca la luz
      ' c += (az(gl_FragCoord.xy) - .5) * .06; c = pow(clamp(c, 0., 1.), .85) * 1.15; c = floor(c * 3. + bayer(gl_FragCoord.xy)) / 3.;',
      ' gl_FragColor = vec4(c * mix(vec3(1.), cro, .85) * vec3(.97, .95, .9), 1.); }'].join('\n') });
  var rE, rA, rB;
  function talla() {
    var w = innerWidth, h = innerHeight, k = 236 / Math.min(w, h), W = Math.round(w * k), H = Math.round(h * k), o = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
    R.setPixelRatio(1); R.setSize(W, H, false); cam.aspect = w / h; cam.fov = w < h ? 62 : 46; B.vertical = w < h; cam.setViewOffset(W, H, 0, B.vertical ? Math.round(H * .17) : 0, W, H); cam.updateProjectionMatrix();
    [rE, rA, rB].forEach(function (r) { if (r) r.dispose(); });
    rE = new THREE.WebGLRenderTarget(W, H, o); rA = new THREE.WebGLRenderTarget(W, H, o); rB = new THREE.WebGLRenderTarget(W, H, o); B.uni.res.value.set(W, H);
  }
  addEventListener('resize', talla); talla();
  // arrastrar gira alrededor del personaje; un toque corto es un toque
  var p = null;
  lienzo.addEventListener('pointerdown', function (e) { p = { x: e.clientX, y: e.clientY, rec: 0, t: Date.now() }; });
  addEventListener('pointermove', function (e) {
    if (!p) return; var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; p.rec += Math.abs(dx) + Math.abs(dy);
    B.cam.yaw -= dx * .008; B.cam.pitch = Math.max(-.5, Math.min(.9, B.cam.pitch + dy * .006));
  });
  addEventListener('pointerup', function (e) { if (p && p.rec < 10 && Date.now() - p.t < 400 && B.alTocar) B.alTocar(e.clientX / innerWidth * 2 - 1); p = null; });
  var n = texturas.length, L = new THREE.TextureLoader(), antes = 0;
  function listo() { hacer(esc); B.listo = true; requestAnimationFrame(bucle); }
  if (!n) listo();
  texturas.forEach(function (k) { L.load('tex/' + k + '.png', function (t) { t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; B.tex[k] = t; if (--n === 0) listo(); }); });
  function bucle(ms) {
    requestAnimationFrame(bucle);
    var t = ms / 1000, dt = Math.min(.05, t - antes), C = B.cam; antes = t; B.t = t; B.uni.t.value = t;
    if (B.actualizar) B.actualizar(t, dt);
    var k = Math.min(1, dt * 2.2); C.d += (C.dist - C.d) * k; C.o.lerp(C.obj, k);
    cam.position.set(C.o.x + Math.sin(C.yaw) * Math.cos(C.pitch) * C.d, C.o.y + Math.sin(C.pitch) * C.d, C.o.z + Math.cos(C.yaw) * Math.cos(C.pitch) * C.d);
    cam.lookAt(C.o);
    R.setRenderTarget(rE); R.render(esc, cam);
    cuad.material = mFos; mFos.uniforms.a.value = rE.texture; mFos.uniforms.b.value = rA.texture; R.setRenderTarget(rB); R.render(pe, oc);
    cuad.material = mFin; mFin.uniforms.a.value = rB.texture; R.setRenderTarget(null); R.render(pe, oc);
    var x = rA; rA = rB; rB = x;
  }
};
