// NÚCLEO de Hermenia. Contrato común para todos los módulos (ver hermenia/CONTRATO.md).
// Scripts clásicos sobre el espacio de nombres H; three.js r160 global.
var H = {
  tex: {}, pedidas: {}, alConstruir: [], alActualizar: [], alTocar: [],
  s: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }, bloqueado: false,
  suelos: [], muros: [], npcs: [], sitios: {},
  luz: { ambiente: [.42, .4, .46], sol: { dir: [.4, .8, .45], color: [.75, .68, .55] }, focos: [] },
  niebla: { color: [.62, .66, .68], cerca: 6, lejos: 60 },
  post: { corto: 300, niveles: 28,   // paleta de 16 tintas: toda la imagen se imprime con ellas (dos más cercanas, tramadas en damero)
    paleta: ['#05030a', '#17102e', '#2e1b5c', '#5b2a8c', '#b23aa8', '#ff66c4', '#6e1034', '#e2383f', '#ff9a3c', '#ffe27a', '#efe6cf', '#9a8f88', '#474257', '#1e6f6c', '#3ce0c8', '#a8ff3c'] }, t: 0
};
H.pedir = function () { for (var i = 0; i < arguments.length; i++) H.pedidas[arguments[i]] = 1; };       // texturas tex/NOMBRE.png
H.construir = function (fn) { H.alConstruir.push(fn); };                                                 // fn(escena), tras cargar texturas
H.cada = function (fn) { H.alActualizar.push(fn); };                                                     // fn(dt, t) por fotograma
H.toque = function (fn) { H.alTocar.push(fn); };                                                         // fn() al tocar la pantalla sin arrastrar
H.uni = { res: { value: new THREE.Vector2(300, 300) }, nColor: { value: new THREE.Vector3() }, nCerca: { value: 6 }, nLejos: { value: 60 }, t: { value: 0 } };

// ---- materiales: textura borrosa x color de vértice (luz cocida) x tinte, con niebla y vértices a saltos ----
// o: { tinte:[r,g,b], plano:true (sin luz de vértice), sinNiebla:true, corte:.5 (alfa), dosCaras:false, mover:[u,v] (desplazar textura por segundo), brillo:1, viva:true (luz dinámica: usar m.userData.luz) }
H.mat = function (nombre, o) {
  o = o || {};
  var m = new THREE.ShaderMaterial({
    uniforms: { map: { value: nombre ? H.tex[nombre] || null : null }, con: { value: nombre && H.tex[nombre] ? 1 : 0 }, tinte: { value: new THREE.Vector3().fromArray(o.tinte || [1, 1, 1]) },
      plano: { value: o.plano ? 1 : 0 }, sinN: { value: o.sinNiebla ? 1 : 0 }, corte: { value: o.corte || 0 }, mover: { value: new THREE.Vector2().fromArray(o.mover || [0, 0]) }, brillo: { value: o.brillo === undefined ? 1 : o.brillo },
      viva: { value: new THREE.Vector3(1, 1, 1) }, res: H.uni.res, nColor: H.uni.nColor, nCerca: H.uni.nCerca, nLejos: H.uni.nLejos, t: H.uni.t },
    vertexColors: true, side: o.dosCaras === false ? THREE.FrontSide : THREE.DoubleSide, transparent: false,
    vertexShader: 'uniform vec2 res; varying vec3 vC; varying vec2 vU; varying float vD;\nvoid main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); vec4 p = projectionMatrix * mv; vec2 g = res * .5; p.xy = floor(p.xy / p.w * g + .5) / g * p.w; vU = uv; vC = color; vD = -mv.z; gl_Position = p; }',
    fragmentShader: 'uniform sampler2D map; uniform float con, plano, sinN, corte, brillo, nCerca, nLejos, t; uniform vec3 tinte, viva, nColor; uniform vec2 mover; varying vec3 vC; varying vec2 vU; varying float vD;\nvoid main(){ vec4 k = con > .5 ? texture2D(map, vU + mover * t) : vec4(1.); if (k.a < corte) discard; vec3 c = k.rgb * tinte * brillo; if (plano < .5) c *= vC * viva;\n if (sinN < .5) c = mix(c, nColor, smoothstep(nCerca, nLejos, vD)); gl_FragColor = vec4(c, 1.); }'
  });
  m.userData.viva = !!o.viva; return m;
};
// ---- geometría: utilidades ----
H.xf = function (geo, x, y, z, rx, ry, rz, sx, sy, sz) {            // copia transformada (no indexada), lista para fundir
  var g = geo.index ? geo.toNonIndexed() : geo.clone(), M = new THREE.Matrix4();
  M.compose(new THREE.Vector3(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx === undefined ? 1 : sx, sy === undefined ? (sx === undefined ? 1 : sx) : sy, sz === undefined ? (sx === undefined ? 1 : sx) : sz));
  g.applyMatrix4(M); return g;
};
H.fundir = function (lista) {                                       // une geometrías no indexadas (posición, normal, uv, color)
  var n = 0, i, P, N, U, C, o = 0;
  lista = lista.map(function (g) { g = g.index ? g.toNonIndexed() : g; if (!g.attributes.normal) g.computeVertexNormals(); return g; });
  lista.forEach(function (g) { n += g.attributes.position.count; }); P = new Float32Array(n * 3); N = new Float32Array(n * 3); U = new Float32Array(n * 2); C = new Float32Array(n * 3).fill(1);
  lista.forEach(function (g) { var a = g.attributes, c = a.position.count; P.set(a.position.array, o * 3); N.set(a.normal.array, o * 3); if (a.uv) U.set(a.uv.array, o * 2); if (a.color) C.set(a.color.array.subarray(0, c * 3), o * 3); o += c; });
  var G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.BufferAttribute(U, 2)); G.setAttribute('color', new THREE.BufferAttribute(C, 3)); return G;
};
H.uvMundo = function (geo, metros) {                                 // UV por caja según la normal: densidad de textura constante (metros por repetición)
  var g = geo.index ? geo.toNonIndexed() : geo; if (!g.attributes.normal) g.computeVertexNormals();
  var p = g.attributes.position, n = g.attributes.normal, u = new Float32Array(p.count * 2), i, s = 1 / (metros || 2);
  for (i = 0; i < p.count; i++) { var ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay >= ax && ay >= az) { u[i * 2] = p.getX(i) * s; u[i * 2 + 1] = p.getZ(i) * s; } else if (ax >= az) { u[i * 2] = p.getZ(i) * s; u[i * 2 + 1] = p.getY(i) * s; } else { u[i * 2] = p.getX(i) * s; u[i * 2 + 1] = p.getY(i) * s; } }
  g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g;
};
H.luzEn = function (x, y, z, nx, ny, nz) {                           // luz en un punto (y normal opcional): ambiente + sol + focos
  var L = H.luz, r = L.ambiente[0], g = L.ambiente[1], b = L.ambiente[2], s = L.sol, d = s.dir, dl = Math.hypot(d[0], d[1], d[2]), k = nx === undefined ? .6 : Math.max(0, (nx * d[0] + ny * d[1] + nz * d[2]) / dl), i;
  r += s.color[0] * k; g += s.color[1] * k; b += s.color[2] * k;
  for (i = 0; i < L.focos.length; i++) { var f = L.focos[i], dx = f.pos[0] - x, dy = f.pos[1] - y, dz = f.pos[2] - z, dd = Math.hypot(dx, dy, dz), a = Math.max(0, 1 - dd / f.radio); if (a <= 0) continue; a *= a;
    if (nx !== undefined) a *= .35 + .65 * Math.max(0, (nx * dx + ny * dy + nz * dz) / (dd || 1)); r += f.color[0] * a; g += f.color[1] * a; b += f.color[2] * a; }
  return [r, g, b];
};
H.cocer = function (geo, o) {                                        // cuece la luz en el color de vértice (geometría en coordenadas de mundo). o.oclusion: oscurece hacia y baja (metros)
  var g = geo.index ? geo.toNonIndexed() : geo; if (!g.attributes.normal) g.computeVertexNormals(); o = o || {};
  var p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3), i, prev = g.attributes.color;
  for (i = 0; i < p.count; i++) { var l = H.luzEn(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)), k = 1; if (o.oclusion) k = .55 + .45 * Math.min(1, Math.max(0, (p.getY(i) - (o.base || 0)) / o.oclusion));
    c[i * 3] = l[0] * k * (prev ? prev.getX(i) : 1); c[i * 3 + 1] = l[1] * k * (prev ? prev.getY(i) : 1); c[i * 3 + 2] = l[2] * k * (prev ? prev.getZ(i) : 1); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
};
H.blanco = function (geo) { if (!geo.attributes.color) geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3)); return geo; };
H.malla = function (geo, mat, padre) { var m = new THREE.Mesh(H.blanco(geo), mat); (padre || H.escena).add(m); return m; };
// ---- por dónde se anda ----
// suelo plano: {x0,z0,x1,z1,y}. rampa/escalera: además y1 y eje:'x'|'z' (sube de y en x0/z0 a y1 en x1/z1).
H.suelo = function (x0, z0, x1, z1, y, y1, eje) { H.suelos.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), y: y, y1: y1 === undefined ? y : y1, eje: eje, ax: x0, az: z0, bx: x1, bz: z1 }); };
H.muro = function (x0, z0, x1, z1) { H.muros.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) }); };
H.altura = function (x, z, ya) {                                     // suelo más alto alcanzable desde la altura ya (sube escalones de hasta .55 m); null = vacío
  var m = null, i; for (i = 0; i < H.suelos.length; i++) { var s = H.suelos[i]; if (x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1) continue;
    var y = s.y; if (s.eje) { var k = s.eje === 'x' ? (x - s.ax) / (s.bx - s.ax) : (z - s.az) / (s.bz - s.az); y = s.y + (s.y1 - s.y) * Math.max(0, Math.min(1, k)); }
    if (y <= ya + .55 && (m === null || y > m)) m = y; } return m;
};
H.libre = function (x, z, ya) { var r = .32, i; for (i = 0; i < H.muros.length; i++) { var w = H.muros[i]; if (x > w.x0 - r && x < w.x1 + r && z > w.z0 - r && z < w.z1 + r) return false; }
  for (i = 0; i < H.npcs.length; i++) { var n = H.npcs[i]; if (Math.hypot(x - n.pos[0], z - n.pos[2]) < (n.radio || .5) && Math.abs(n.pos[1] - ya) < 2) return false; }
  return H.altura(x, z, ya) !== null; };
// ---- personajes con los que se habla: {id, nombre, pos:[x,y,z], radio, obj} ----
H.npc = function (n) { H.npcs.push(n); return n; };
H.cercano = function (r) { var m = null, md = r, i; for (i = 0; i < H.npcs.length; i++) { var n = H.npcs[i], d = Math.hypot(n.pos[0] - H.s.x, n.pos[2] - H.s.z); if (d < md && Math.abs(n.pos[1] - H.s.y) < 2.5) { md = d; m = n; } } return m; };

H.arrancar = function (lienzo, hecho) {
  var R = H.R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'low-power' }); R.outputColorSpace = THREE.LinearSRGBColorSpace;
  var esc = H.escena = new THREE.Scene(), cam = H.camara = new THREE.PerspectiveCamera(66, 1, .06, 400); cam.rotation.order = 'YXZ'; esc.background = new THREE.Color(0);
  var oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), pe = new THREE.Scene(), rt;
  var fin = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, niv: { value: 28 }, t: H.uni.t, pal: { value: H.post.paleta.map(function (h) { var n = parseInt(h.slice(1), 16); return new THREE.Vector3((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); }) }, usaPal: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: ['uniform sampler2D a; uniform float niv, t, usaPal; uniform vec3 pal[16]; varying vec2 v;',
      'float bayer(vec2 p){ vec2 q = floor(mod(p, 4.)); float i = q.x + q.y * 4., m = 5.;',
      ' if(i<.5)m=0.;else if(i<1.5)m=8.;else if(i<2.5)m=2.;else if(i<3.5)m=10.;else if(i<4.5)m=12.;else if(i<5.5)m=4.;else if(i<6.5)m=14.;else if(i<7.5)m=6.;',
      ' else if(i<8.5)m=3.;else if(i<9.5)m=11.;else if(i<10.5)m=1.;else if(i<11.5)m=9.;else if(i<12.5)m=15.;else if(i<13.5)m=7.;else if(i<14.5)m=13.; return (m + .5) / 16.; }',
      'void main(){ vec3 c = texture2D(a, v).rgb; vec2 d = v - .5; c *= 1. - dot(d, d) * .55; float by = bayer(gl_FragCoord.xy);',
      ' if (usaPal > .5) { float d1 = 9., d2 = 9.; vec3 p1 = pal[0], p2 = pal[0]; for (int i = 0; i < 16; i++) { vec3 q = c - pal[i]; float dd = dot(q * vec3(.9, 1.2, .8), q); if (dd < d1) { d2 = d1; p2 = p1; d1 = dd; p1 = pal[i]; } else if (dd < d2) { d2 = dd; p2 = pal[i]; } }',
      '  float f = sqrt(d1) / (sqrt(d1) + sqrt(d2) + 1e-5); c = by < f * 1.05 ? p2 : p1; } else c = floor(c * niv + by) / niv; gl_FragColor = vec4(c, 1.); }'].join('\n') });
  pe.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fin));
  function talla() { var w = innerWidth, h = innerHeight, k = H.post.corto / Math.min(w, h), W = Math.round(w * k), Hh = Math.round(h * k); R.setPixelRatio(1); R.setSize(W, Hh, false); cam.aspect = w / h; cam.fov = w < h ? 74 : 62; cam.updateProjectionMatrix();
    if (rt) rt.dispose(); rt = new THREE.WebGLRenderTarget(W, Hh, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); H.uni.res.value.set(W, Hh); }
  addEventListener('resize', talla); talla();
  // control: pulgar izquierdo anda, derecho mira; WASD y ratón
  var mov = { x: 0, y: 0 }, teclas = {}, dedos = {}, raton = null;
  function mirar(dx, dy) { if (H.bloqueado) return; H.s.yaw -= dx * .0055; H.s.pitch = Math.max(-1.25, Math.min(1.25, H.s.pitch - dy * .0055)); }
  function tocar() { H.alTocar.forEach(function (f) { f(); }); }
  lienzo.addEventListener('touchstart', function (e) { e.preventDefault(); for (var i = 0; i < e.changedTouches.length; i++) { var t = e.changedTouches[i]; dedos[t.identifier] = { x0: t.clientX, y0: t.clientY, x: t.clientX, y: t.clientY, t: Date.now(), rec: 0, izq: t.clientX < innerWidth / 2 }; } }, { passive: false });
  lienzo.addEventListener('touchmove', function (e) { e.preventDefault(); for (var i = 0; i < e.changedTouches.length; i++) { var t = e.changedTouches[i], d = dedos[t.identifier]; if (!d) continue; var dx = t.clientX - d.x, dy = t.clientY - d.y; d.x = t.clientX; d.y = t.clientY; d.rec += Math.abs(dx) + Math.abs(dy);
    if (d.izq) { var mx = (d.x - d.x0) / 55, my = (d.y0 - d.y) / 55, l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; } mov.x = mx; mov.y = my; } else mirar(dx, dy); } }, { passive: false });
  function finD(e) { for (var i = 0; i < e.changedTouches.length; i++) { var t = e.changedTouches[i], d = dedos[t.identifier]; if (!d) continue; if (d.izq) { mov.x = 0; mov.y = 0; } if (d.rec < 12 && Date.now() - d.t < 350) tocar(); delete dedos[t.identifier]; } }
  lienzo.addEventListener('touchend', finD); lienzo.addEventListener('touchcancel', finD);
  lienzo.addEventListener('mousedown', function (e) { raton = { x: e.clientX, y: e.clientY, rec: 0 }; });
  addEventListener('mousemove', function (e) { if (!raton) return; var dx = e.clientX - raton.x, dy = e.clientY - raton.y; raton.x = e.clientX; raton.y = e.clientY; raton.rec += Math.abs(dx) + Math.abs(dy); mirar(dx, dy); });
  addEventListener('mouseup', function () { if (raton && raton.rec < 6) tocar(); raton = null; });
  addEventListener('keydown', function (e) { teclas[e.code] = 1; if (e.code === 'Space' || e.code === 'Enter') tocar(); }); addEventListener('keyup', function (e) { teclas[e.code] = 0; });
  var nombres = Object.keys(H.pedidas), falta = nombres.length, L = new THREE.TextureLoader(), antes = 0, bob = 0;
  function listo() { H.alConstruir.forEach(function (f) { f(esc); }); var y = H.altura(H.s.x, H.s.z, H.s.y + 50); if (y !== null) H.s.y = y; H.listo = true; if (hecho) hecho(); requestAnimationFrame(bucle); }
  function una() { if (--falta <= 0) listo(); }
  if (!falta) listo();
  nombres.forEach(function (k) { L.load('tex/' + k + '.png', function (t) { t.colorSpace = THREE.NoColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; H.tex[k] = t; una(); }, undefined, function () { console.warn('falta la textura ' + k); una(); }); });
  function bucle(ms) {
    requestAnimationFrame(bucle); var t = ms / 1000, dt = Math.min(.05, t - antes), S = H.s; antes = t; H.t = t; H.uni.t.value = t;
    if (!H.bloqueado) { var mx = mov.x + (teclas.KeyD || teclas.ArrowRight ? 1 : 0) - (teclas.KeyA || teclas.ArrowLeft ? 1 : 0), my = mov.y + (teclas.KeyW || teclas.ArrowUp ? 1 : 0) - (teclas.KeyS || teclas.ArrowDown ? 1 : 0);
      var sn = Math.sin(S.yaw), cs = Math.cos(S.yaw), v = 3.1 * dt, dx = (-sn * my + cs * mx) * v, dz = (-cs * my - sn * mx) * v, x0 = S.x, z0 = S.z;
      if (H.libre(S.x + dx, S.z, S.y)) S.x += dx; if (H.libre(S.x, S.z + dz, S.y)) S.z += dz; bob += Math.hypot(S.x - x0, S.z - z0) * 3; }
    var ys = H.altura(S.x, S.z, S.y); if (ys !== null) S.y += (ys - S.y) * Math.min(1, dt * 12);
    H.alActualizar.forEach(function (f) { f(dt, t); });
    var N = H.niebla; H.uni.nColor.value.set(N.color[0], N.color[1], N.color[2]); H.uni.nCerca.value = N.cerca; H.uni.nLejos.value = N.lejos; esc.background.setRGB(N.color[0], N.color[1], N.color[2], THREE.LinearSRGBColorSpace);
    cam.position.set(S.x, S.y + 1.6 + Math.sin(bob) * .03, S.z); cam.rotation.set(S.pitch, S.yaw, 0);
    fin.uniforms.a.value = rt.texture; fin.uniforms.niv.value = H.post.niveles; R.setRenderTarget(rt); R.render(esc, cam); R.setRenderTarget(null); R.render(pe, oc);
  }
};
