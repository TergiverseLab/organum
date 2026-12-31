// NIVEL de Hermenia, primera zona del mundo: terraza al borde del abismo, escalinata y mirador de los ancianos con su trampolín,
// puente sin barandilla hasta la isla del CRUASILO (mecanoglesia = Organum: tubos de órgano, motor, vidriera, nubes, jardines
// laterales, relicario de exvotos) y, junto a ella, el POMO DE ABISMO. Umbrales cerrados a Delmiria, la Caverna mutable y Rocaroma.
// Texturas nv_*: SOLO recortes de las seis fotos de Mario (ver /home/claude/test/n/nv_tex.sh, que llama a tools_mktex.py);
// tintes y giros se hacen aquí, con color de vértice y UV. Los rótulos se pintan al cargar sobre la foto del gotelé.
// Gama: piedra y grises + un óxido (ladrillo, latón, brasa) + UN color reservado a lo vivo o mágico (verde: croma, vidriera, pomo).
// Ejes: +X este, +Z sur. El abismo queda al norte (-Z). La salida mira al norte.
(function () {
  'use strict';
  var NOMBRES = ['losa', 'corazon', 'piedra', 'sillar', 'torre', 'ladrillo', 'cegado', 'yeso', 'moho', 'croma', 'agua', 'ciudad', 'ciudad2', 'cielo', 'estrato', 'roca',
    'tela', 'brasa', 'copa', 'dado', 'estandarte', 'palida', 'metal', 'faro', 'noche', 'hierro', 'sombra', 'viaducto', 'lienzo', 'anim_ojo', 'anim_via'];
  H.pedir.apply(H, NOMBRES.map(function (n) { return 'nv_' + n; }));
  // metros por repetición de cada textura (densidad constante)
  var DM = { losa: 2, piedra: 3.2, sillar: 2.2, torre: 3, ladrillo: 2.6, cegado: 2.2, yeso: 3, moho: 2.4, croma: 1.6, roca: 7, estrato: 14, tela: 1.2, lienzo: 1, metal: 1.6, hierro: .8,
    sombra: 3, estandarte: 2, palida: 2, brasa: 1.6, copa: 1, dado: .6, corazon: .5, faro: .7, noche: 3, agua: 3, ciudad: 40, ciudad2: 40, viaducto: 12, cielo: 4 };
  // carteles de atrezo (recortes lb_* de la biblioteca común): se juntan en un atlas al cargar para que sean UNA sola malla.
  // 'R:' = retrato dentro de marco; 'V:' = ventana suelta (vidriera en marco)
  var ATL = ['obj_jaula', 'obj_campana', 'obj_candelero', 'obj_calavera', 'obj_corazon', 'obj_reloj', 'obj_reloj_tripas', 'obj_rosa', 'obj_volante', 'obj_yunque', 'obj_zapato', 'obj_buho', 'obj_brazo', 'obj_aldaba',
    'obj_cerradura', 'obj_cuentas', 'obj_dado', 'obj_dentadura', 'obj_esfera', 'obj_ojo_cera', 'obj_peto', 'obj_piscis', 'obj_relicario', 'cara_busto', 'cara_terracota', 'cara_messerschmidt', 'cara_maniqui_a', 'cara_rey',
    'cara_fayum_joven', 'cara_momia', 'ojo_fayum', 'ojo_maniqui', 'mano_rey', 'mano_relicario', 'R:cara_dag_viejo', 'R:cara_cdv', 'R:cara_maniqui_c', 'R:cara_fayum_anciana', 'V:vid_azul', 'V:vid_santos', 'V:vid_piscis', 'V:vid_rey'];
  H.pedir.apply(H, ATL.map(function (n) { return 'lb_' + n.replace(/^.:/, ''); }).concat(['lb_marco_laton', 'lb_cielo']));
  var PI = Math.PI, SAT = .5;                                           // SAT: cuánto color conservan los tintes (gama corta)
  var ROTULOS = [['CRUASILO', 'MECANOGLESIA · ORGANUM'], ['DELMIRIA', 'DECLARE SU ENAMORAMIENTO'], ['CAVERNA MUTABLE', 'QUIEREN · HIEREN · HUELEN · MIENTEN'], ['ROCAROMA', 'TÓMBOLA DE EXVOTOS'], ['ESCLUSA CRONOLÓGICA', 'MEDIANOCHE DE LA MAÑANA'], ['TÓMBOLA', 'EXVOTOS · VÍRGENES · PELOTAS']];

  H.construir(function (esc) {
    var t0 = Date.now(), i;
    // ================= LUZ Y NIEBLA: tormenta al anochecer, negro denso con un óxido y un verde =================
    H.niebla = { color: [.42, .72, .86], cerca: 22, lejos: 300 };
    H.post = { corto: 300, niveles: 6 };                               // pocos niveles + trama ordenada del núcleo = color de VGA en toda la pantalla
    H.luz.ambiente = [.5, .5, .5];                                     // luz clara y plana, neutra: el color lo pone la paleta de cada zona al cocer
    H.luz.sol = { dir: [-.55, .62, -.3], color: [.62, .62, .62] };
    var F = H.luz.focos = [], TIEMBLA = [];
    function foco(x, y, z, c, r, tiembla) { var f = { pos: [x, y, z], color: c, radio: r }; F.push(f); if (tiembla) { f.fase = F.length * 1.7; f.vel = tiembla; TIEMBLA.push(f); } return f; }
    var CALIDO = [1.0, .45, .05], ROJO = [1.0, .1, .25], VERDE = [.1, .45, 1.3], FRIO = [.2, .5, .9], ORO = [.95, .7, .1];

    // rótulos: una sola textura pintada al cargar (foto del gotelé oscurecida + capitales claras con halo negro)
    (function () { var c = document.createElement('canvas'), n = ROTULOS.length, k = c.getContext('2d'), im = H.tex.nv_yeso && H.tex.nv_yeso.image; c.width = 256; c.height = 64 * n;
      ROTULOS.forEach(function (r, j) { var y = j * 64; if (im) k.drawImage(im, 0, y, 256, 64); k.fillStyle = 'rgba(24,14,12,.72)'; k.fillRect(0, y, 256, 64);
        k.strokeStyle = '#b9772e'; k.lineWidth = 2; k.strokeRect(4, y + 4, 248, 56);
        k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round'; var s = 31; do { k.font = 'bold ' + s + 'px Georgia, "Times New Roman", serif'; s--; } while (k.measureText(r[0]).width > 226);
        k.shadowColor = '#000'; k.shadowBlur = 7; k.strokeStyle = '#000'; k.lineWidth = 6; k.strokeText(r[0], 128, y + 26); k.shadowBlur = 0; k.fillStyle = '#efe2c4'; k.fillText(r[0], 128, y + 26);
        k.font = 'bold 10px Georgia, "Times New Roman", serif'; k.lineWidth = 3; k.strokeText(r[1], 128, y + 48); k.fillStyle = '#d9a25a'; k.fillText(r[1], 128, y + 48); });
      var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; H.tex.nv_rotulos = t; })();

    // ---- píxel de VGA: cada textura se reduce, se cuantiza a pocos niveles con trama en damero y se muestra sin filtrar
    function lienzo(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    function tramar(c, niv, sat, con) { var k = c.getContext('2d'), d = k.getImageData(0, 0, c.width, c.height), p = d.data, x, y, q, n1 = niv - 1;
      for (y = 0; y < c.height; y++) for (x = 0; x < c.width; x++) { var i = (y * c.width + x) * 4, r = p[i] / 255, g = p[i + 1] / 255, b = p[i + 2] / 255, m = (r + g + b) / 3, th = ((x + y) & 1) ? .75 : .25, v = [r, g, b];
        for (q = 0; q < 3; q++) { var e = (m + (v[q] - m) * sat - .5) * con + .5; e = e < 0 ? 0 : e > 1 ? 1 : e; p[i + q] = Math.floor(e * n1 + th) / n1 * 255; } p[i + 3] = p[i + 3] < 110 ? 0 : 255; }
      k.putImageData(d, 0, 0); return c; }
    function aTextura(c) { var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
    function pixela(n, tam, niv, sat, con) { var t = H.tex[n]; if (!t || !t.image) return; var im = t.image, w = tam, h = Math.max(4, Math.round(tam * im.height / im.width)), c = lienzo(w, h); c.getContext('2d').drawImage(im, 0, 0, w, h); H.tex[n] = aTextura(tramar(c, niv, sat, con || 1.15)); }
    // superficies: casi sin color propio (lo pone la zona); acentos: color entero
    ['piedra', 'sillar', 'torre', 'ladrillo', 'cegado', 'yeso', 'moho', 'roca', 'estrato', 'palida', 'lienzo', 'metal', 'agua', 'viaducto', 'ciudad', 'hierro', 'sombra', 'noche', 'tela'].forEach(function (n) { pixela('nv_' + n, n === 'ciudad' ? 24 : 32, 4, .32, 1.3); });
    ['losa', 'ciudad2', 'dado'].forEach(function (n) { pixela('nv_' + n, 48, 3, .5, 1.5); });
    ['brasa', 'copa', 'estandarte', 'faro', 'croma', 'corazon', 'cielo'].forEach(function (n) { pixela('nv_' + n, 32, 4, 1.25, 1.2); }); pixela('nv_anim_ojo', 48, 4, 1.3, 1.2); pixela('nv_anim_via', 64, 4, 1.3, 1.3);
    // damero: la trama de la piedra a dos tonos, en cuadros
    (function () { var c = lienzo(16, 16), k = c.getContext('2d'), x, y; if (H.tex.nv_piedra) k.drawImage(H.tex.nv_piedra.image, 0, 0, 16, 16); var d = k.getImageData(0, 0, 16, 16), p = d.data; for (y = 0; y < 16; y++) for (x = 0; x < 16; x++) { var i = (y * 16 + x) * 4, a = ((x >> 2) + (y >> 2)) & 1, v = (a ? 150 : 255) * (.8 + .2 * p[i] / 255); p[i] = p[i + 1] = p[i + 2] = v; p[i + 3] = 255; } k.putImageData(d, 0, 0); H.tex.nv_damero = aTextura(c); })();
    // atlas de carteles
    var ACOL = 7, AFIL = Math.ceil(ATL.length / ACOL), ACEL = 48;
    (function () { var c = lienzo(ACOL * ACEL, AFIL * ACEL), k = c.getContext('2d'), marco = H.tex.lb_marco_laton && H.tex.lb_marco_laton.image; k.imageSmoothingEnabled = true;
      ATL.forEach(function (n, j) { var t = H.tex['lb_' + n.replace(/^.:/, '')], x = (j % ACOL) * ACEL, y = Math.floor(j / ACOL) * ACEL, e = ACEL - 2; if (!t || !t.image) return; var im = t.image, a = im.width / im.height, w = a > 1 ? e : e * a, h = a > 1 ? e / a : e;
        if (n[1] === ':') { k.fillStyle = n[0] === 'V' ? '#102060' : '#2a1820'; k.fillRect(x + 6, y + 6, ACEL - 12, ACEL - 12); k.drawImage(im, x + 8, y + 8, ACEL - 16, ACEL - 16); if (marco) k.drawImage(marco, x + 1, y + 1, e, e); else { k.strokeStyle = '#c80'; k.lineWidth = 4; k.strokeRect(x + 4, y + 4, ACEL - 8, ACEL - 8); } }
        else k.drawImage(im, x + 1 + (e - w) / 2, y + 1 + (e - h), w, h); });
      H.tex.nv_atlas = aTextura(tramar(c, 5, 1.35, 1.15)); })();
    // cielo de aventura gráfica: degradado tramado de ultramar a verde agua, con nubes en bandas de píxel (la mancha sale de la foto de nubes)
    (function () { var W = 64, Hh = 96, c = lienzo(W, Hh), k = c.getContext('2d'), nub = lienzo(W, 8), kn = nub.getContext('2d'), y, x, im = (H.tex.lb_cielo || H.tex.nv_cielo), g = k.createLinearGradient(0, 0, 0, Hh);
      g.addColorStop(0, '#1a2a9c'); g.addColorStop(.36, '#2f7fd8'); g.addColorStop(.62, '#6bd0e0'); g.addColorStop(.66, '#52b8d0'); g.addColorStop(.82, '#2440a8'); g.addColorStop(1, '#3a1870'); k.fillStyle = g; k.fillRect(0, 0, W, Hh);
      if (im && im.image) [[6, 9, 1], [18, 8, .95], [29, 7, .9], [39, 6, .85], [47, 5, .8], [54, 4, .75], [59, 3, .7]].forEach(function (b, q) { kn.clearRect(0, 0, W, 8); kn.drawImage(im.image, (q * 37) % 40, q * 5 % 20, im.image.width * .6, im.image.height * .4, 0, 0, W, 8); var d = kn.getImageData(0, 0, W, 8).data;
        for (x = 0; x < W; x++) for (y = 0; y < b[1]; y++) { var i = (Math.floor(y * 8 / b[1]) * W + x) * 4, l = (d[i] + d[i + 1] + d[i + 2]) / 765, alto = (.5 + .5 * Math.sin(x * .7 + q * 2) * Math.sin(x * .23 + q)) * b[1]; if (b[1] - y < alto * (.55 + l)) { k.fillStyle = y > b[1] - 2 ? '#e890c8' : (y < 2 ? '#ffffff' : '#d8f0ff'); k.globalAlpha = b[2]; k.fillRect(x, b[0] + y, 1, 1); } } });
      k.globalAlpha = 1; H.tex.nv_cielo_px = aTextura(tramar(c, 5, 1.1, 1.05)); })();

    // ================= UTILIDADES =================
    var B = {}, OC = [], OA = [], CERCA = true, SEG = 1.25, sem = 7;
    function rnd() { sem = (sem * 16807) % 2147483647; return (sem & 0xffff) / 65536; }
    function rr(a, b) { return a + (b - a) * rnd(); }
    // tinta: color de vértice previo a la cocción. Salvo `puro`, el tinte se acerca al gris (gama corta).
    function tinta(g, t, puro) { var n = g.attributes.position.count, c = new Float32Array(n * 3), i, m = (t[0] + t[1] + t[2]) / 3, s = puro ? 1 : SAT, r = m + (t[0] - m) * s, v = m + (t[1] - m) * s, b = m + (t[2] - m) * s; for (i = 0; i < n; i++) { c[i * 3] = r; c[i * 3 + 1] = v; c[i * 3 + 2] = b; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }
    function faceta(g) { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('normal'); g.computeVertexNormals(); return g; }
    // prep: deja lista una geometría (no indexada, con UV de mundo y tinte). pon: además la mete en el cubo de su textura.
    function prep(k, g, m, t, puro) { g = g.index ? g.toNonIndexed() : g; if (!g.attributes.normal) g.computeVertexNormals(); if (m === undefined) m = DM[k] || 2; if (m) H.uvMundo(g, m); if (t) tinta(g, t, puro); return g; }
    function pon(k, g, m, t, puro) { g = prep(k, g, m, t, puro); g.userData.lejos = !CERCA; (B[k] = B[k] || []).push(g); return g; }
    function caja(k, x0, y0, z0, x1, y1, z1, o) {
      o = o || {}; var w = x1 - x0, h = y1 - y0, d = z1 - z0, s = o.seg || SEG;
      var g = new THREE.BoxGeometry(w, h, d, Math.max(1, Math.ceil(w / s)), Math.max(1, Math.ceil(h / s)), Math.max(1, Math.ceil(d / s))); g.translate(x0 + w / 2, y0 + h / 2, z0 + d / 2);
      if (CERCA && o.sombra !== false) { OC.push([x0, y0, z0, x1, y1, z1]); OA.push([x0, y0, z0, x1, y1, z1]); }
      if (o.muro) H.muro(x0, z0, x1, z1);
      return pon(k, g, o.m, o.t, o.puro);
    }
    function cajaE(k, eje, u0, u1, c0, c1, y0, y1, o) { return eje === 'x' ? caja(k, u0, y0, c0, u1, y1, c1, o) : caja(k, c0, y0, u0, c1, y1, u1, o); }
    function cajaR(k, x, y, z, w, h, d, rx, ry, rz, o) { o = o || {}; return pon(k, H.xf(new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz), o.m, o.t); }
    function piso(k, x0, z0, x1, z1, y, o) {                            // plano horizontal teselado (recibe luz y sombra con detalle)
      o = o || {}; var w = x1 - x0, d = z1 - z0, s = o.seg || .7, g = new THREE.PlaneGeometry(w, d, Math.max(1, Math.ceil(w / s)), Math.max(1, Math.ceil(d / s)));
      g.rotateX(-PI / 2); g.translate(x0 + w / 2, y, z0 + d / 2); OA.push([x0, y - 1, z0, x1, y, z1]); return pon(k, g, o.m, o.t);
    }
    function barraG(a, b, gr, lados) { var A = new THREE.Vector3().fromArray(a), Bv = new THREE.Vector3().fromArray(b), d = Bv.clone().sub(A), l = d.length(), g = (lados ? new THREE.CylinderGeometry(gr, gr, l, lados, 1) : new THREE.BoxGeometry(gr, l, gr)).toNonIndexed();
      g.applyMatrix4(new THREE.Matrix4().compose(A.add(Bv).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1))); return g; }
    function barra(k, a, b, gr, o) { o = o || {}; return pon(k, barraG(a, b, gr, o.cil), o.m, o.t); }          // barra fina de a a b (tubos, hierros)
    function cadena(a, b, comba, gr, k, t) { var S = 9, j, p = function (u) { return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - comba * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; }; for (j = 0; j < S; j++) barra(k || 'hierro', p(j / S), p((j + 1) / S), gr || .07, { t: t }); return p; }
    function cil(k, x, y0, z, r0, r1, h, lados, o) { o = o || {}; var g = faceta(new THREE.CylinderGeometry(r1, r0, h, lados || 8, o.hs || 1)); g.translate(x, y0 + h / 2, z); if (CERCA && o.sombra !== false && r0 > .2) { var r = Math.max(r0, r1) * .8; OC.push([x - r, y0, z - r, x + r, y0 + h, z + r]); OA.push([x - r, y0, z - r, x + r, y0 + h, z + r]); } if (o.muro) H.muro(x - r0 * .8, z - r0 * .8, x + r0 * .8, z + r0 * .8); return pon(k, g, o.m, o.t); }
    function bolaG(r, det, s) { var g = faceta(new THREE.IcosahedronGeometry(r, det || 0)); if (s) g.scale(s[0], s[1], s[2]); return g; }
    function bola(k, x, y, z, r, det, o) { o = o || {}; var g = bolaG(r, det, o.s); g.translate(x, y, z); return pon(k, g, o.m, o.t); }
    // marco local pegado a una cara de muro. cara: hacia dónde mira ('z+','z-','x+','x-'). Local: x a lo ancho, y arriba, z hacia fuera.
    function marco(cara, u, c, y) { var ry = cara === 'z+' ? 0 : cara === 'z-' ? PI : cara === 'x+' ? PI / 2 : -PI / 2, tx = cara[0] === 'z' ? u : c, tz = cara[0] === 'z' ? c : u, sn = Math.sin(ry), cs = Math.cos(ry);
      var M = { x: function (geo) { return H.xf(geo, tx, y, tz, 0, ry, 0); }, g: function (k, geo, m, t, puro) { return pon(k, M.x(geo), m, t, puro); },
        b: function (k, x0, y0, z0, x1, y1, z1, m, t) { var G = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); G.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return M.g(k, G, m, t); },
        p: function (x, yy, z) { return [tx + x * cs + z * sn, y + yy, tz - x * sn + z * cs]; },
        muro: function (x0, z0, x1, z1) { var a = M.p(x0, 0, z0), b = M.p(x1, 0, z1); H.muro(a[0], a[2], b[0], b[2]); } }; return M; }
    function rotulo(M, fila, x, y, z, w, h) { var g = new THREE.PlaneGeometry(w, h).toNonIndexed(), u = g.attributes.uv, n = ROTULOS.length, j; for (j = 0; j < u.count; j++) u.setY(j, 1 - (fila + 1 - u.getY(j)) / n); g.translate(x, y, z + .07); M.g('rotulo', g, 0, [2.2, 2.1, 2.0]);
      M.b('hierro', x - w / 2 - .09, y - h / 2 - .09, z, x + w / 2 + .09, y + h / 2 + .09, z + .05); }
    function arcoS(w, hs) { var S = new THREE.Shape(); S.moveTo(-w, 0); S.lineTo(-w, hs); S.absarc(0, hs, w, PI, 0, true); S.lineTo(w, 0); S.lineTo(-w, 0); return S; }
    function arquivoltaS(w, hs, e) { var S = new THREE.Shape(); S.moveTo(-w - e, 0); S.lineTo(-w - e, hs); S.absarc(0, hs, w + e, PI, 0, true); S.lineTo(w + e, 0); S.lineTo(w, 0); S.lineTo(w, hs); S.absarc(0, hs, w, 0, PI, false); S.lineTo(-w, 0); S.lineTo(-w - e, 0); return S; }
    // puerta de dos hojas en arco, cerrada: arquivolta, hojas, herrajes y dos pomos pequeños de croma
    function puerta(cara, u, c, y, w, hs, o) { var M = marco(cara, u, c, y), e = o.e || .4, pr = o.prof || .45, f = o.fondo || .08, j;
      M.g(o.k || 'sillar', new THREE.ExtrudeGeometry(arquivoltaS(w, hs, e), { depth: pr, bevelEnabled: false, curveSegments: 8 }), 1.6, o.t);
      M.g(o.hoja, new THREE.ShapeGeometry(arcoS(w, hs), 8).translate(0, 0, f), o.mh || 1.5, o.th);
      M.b('hierro', -.035, 0, f, .035, hs + w, f + .05); [.45, hs * .55, hs].forEach(function (yb) { M.b('hierro', -w, yb, f, w, yb + .11, f + .04); for (j = 0; j < 6; j++) M.b('copa', -w + (j + .5) * w / 3 - .04, yb + .015, f + .04, -w + (j + .5) * w / 3 + .04, yb + .095, f + .07, .5, [1.4, 1.1, .5]); });
      [-1, 1].forEach(function (s) { M.g('croma', bolaG(.085).translate(s * .22, 1.15, f + .13), .5, [1.9, 1.8, 2]); M.b('hierro', s * .22 - .02, 1.13, f, s * .22 + .02, 1.17, f + .1);
        M.b('piedra', s * (w + e / 2) - e / 2 - .07, 0, 0, s * (w + e / 2) + e / 2 + .07, .34, pr + .07); M.b('piedra', s * (w + e / 2) - e / 2 - .05, hs - .2, 0, s * (w + e / 2) + e / 2 + .05, hs, pr + .05); });
      M.b('piedra', -.22, hs + w + e - .25, 0, .22, hs + w + e + .3, pr + .08);
      return M; }

    // arcada: muro con n arcos de medio punto, con zócalos, impostas, claves y cornisa. eje 'x' (de a0 a a1 en z=c) o 'z' (en x=c).
    function arcada(k, eje, a0, a1, c, y0, o) {
      var n = o.n, pil = o.pilar, g = o.g || .8, L = a1 - a0, vano = (L - (n + 1) * pil) / n, r = vano / 2, hs = o.hs, ht = o.ht, S = new THREE.Shape(), i, x0, k2 = o.k2 || 'piedra', s = o.esc || 1;
      S.moveTo(0, 0); S.lineTo(0, ht); S.lineTo(L, ht); S.lineTo(L, 0);
      for (i = n - 1; i >= 0; i--) { x0 = pil + i * (vano + pil); S.lineTo(x0 + vano, 0); S.lineTo(x0 + vano, hs); S.absarc(x0 + r, hs, r, 0, PI, false); S.lineTo(x0, 0); }
      S.lineTo(0, 0);
      var G = new THREE.ExtrudeGeometry(S, { depth: g, bevelEnabled: false, curveSegments: o.cs || 7 });
      G = eje === 'x' ? H.xf(G, a0, y0, c - g / 2) : H.xf(G, c + g / 2, y0, a0, 0, -PI / 2, 0);
      pon(k, G, o.m, o.t);
      var oc = { sombra: false, t: o.t2, seg: o.seg, m: o.m2 };
      for (i = 0; i <= n; i++) {
        var u0 = a0 + i * (vano + pil), u1 = u0 + pil;
        if (CERCA) { var b = eje === 'x' ? [u0, y0, c - g / 2, u1, y0 + ht, c + g / 2] : [c - g / 2, y0, u0, c + g / 2, y0 + ht, u1]; OC.push(b); OA.push(b); }
        if (o.muro) { if (eje === 'x') H.muro(u0, c - g / 2, u1, c + g / 2); else H.muro(c - g / 2, u0, c + g / 2, u1); }
        cajaE(k2, eje, u0 - .12 * s, u1 + .12 * s, c - g / 2 - .12 * s, c + g / 2 + .12 * s, y0, y0 + .38 * s, oc);                 // zócalo
        cajaE(k2, eje, u0 - .1 * s, u1 + .1 * s, c - g / 2 - .1 * s, c + g / 2 + .1 * s, y0 + hs - .28 * s, y0 + hs, oc);          // imposta
        if (i < n && !o.sinClave) cajaE(k2, eje, u1 + r - .22 * s, u1 + r + .22 * s, c - g / 2 - .08 * s, c + g / 2 + .08 * s, y0 + hs + r - .12 * s, y0 + hs + r + .5 * s, oc);   // clave
      }
      if (CERCA) { var bt = eje === 'x' ? [a0, y0 + hs + r * .85, c - g / 2, a1, y0 + ht, c + g / 2] : [c - g / 2, y0 + hs + r * .85, a0, c + g / 2, y0 + ht, a1]; OC.push(bt); }
      cajaE(k2, eje, a0 - .2 * s, a1 + .2 * s, c - g / 2 - .2 * s, c + g / 2 + .2 * s, y0 + ht, y0 + ht + .26 * s, oc);            // cornisa
      cajaE(k2, eje, a0 - .1 * s, a1 + .1 * s, c - g / 2 - .1 * s, c + g / 2 + .1 * s, y0 + ht - .22 * s, y0 + ht, oc);
      return { vano: vano, r: r, centro: function (j) { return a0 + pil + j * (vano + pil) + r; } };
    }
    // almenas / remates repetidos sobre un muro
    function remates(k, eje, a0, a1, c, y, n, w, h, g, t) { var i, p = (a1 - a0 - w) / (n - 1); for (i = 0; i < n; i++) { var u = a0 + i * p; cajaE(k, eje, u, u + w, c - g / 2, c + g / 2, y, y + h, { sombra: false, t: t }); cajaE(k, eje, u - .06, u + w + .06, c - g / 2 - .06, c + g / 2 + .06, y + h, y + h + .1, { sombra: false, t: t }); } }
    // ventana: hoja oscura o encendida, jambas, alféizar, dintel y reja, sobre una cara de muro
    function ventana(cara, u, y, c, w, h, enc, arco) { var M = marco(cara, u, c, y);
      M.b(enc ? 'faro' : 'noche', -w / 2, 0, 0, w / 2, h, .06, enc ? Math.max(w, h) * 1.3 : 3, enc ? [5, 3.6, 2.0] : [.8, .85, 1.3]);
      M.b('piedra', -w / 2 - .16, -.1, 0, -w / 2, h + .1, .2); M.b('piedra', w / 2, -.1, 0, w / 2 + .16, h + .1, .2); M.b('piedra', -w / 2 - .26, -.26, 0, w / 2 + .26, -.1, .32); M.b('piedra', -w / 2 - .22, h + .1, 0, w / 2 + .22, h + .3, .2);
      if (arco) M.g('piedra', H.xf(faceta(new THREE.CylinderGeometry(w / 2 + .16, w / 2 + .16, .2, 8, 1, false, 0, PI)), 0, h + .3, .1, PI / 2, PI / 2, 0));
      M.b('hierro', -.03, 0, .06, .03, h, .1); M.b('hierro', -w / 2, h * .55, .06, w / 2, h * .55 + .05, .1); }
    // linternas y llamas (malla aparte, con brillo que tiembla)
    var LLAMAS = [];
    function chispa(x, y, z, r, col) { LLAMAS.push(tinta(H.xf(new THREE.OctahedronGeometry(r), x, y, z, 0, 0, 0, .8, 1.6, .8), col, true)); }
    function linterna(x, y, z, col, r, s) { s = s || 1; var c = [col[0] * 1.6 + .3, col[1] * 1.6 + .3, col[2] * 1.6 + .3];
      LLAMAS.push(tinta(H.xf(new THREE.BoxGeometry(.3 * s, .42 * s, .3 * s), x, y, z), c, true));
      caja('hierro', x - .2 * s, y + .21 * s, z - .2 * s, x + .2 * s, y + .27 * s, z + .2 * s, { sombra: false }); pon('hierro', H.xf(new THREE.ConeGeometry(.26 * s, .26 * s, 4), x, y + .4 * s, z, 0, PI / 4, 0));
      caja('hierro', x - .18 * s, y - .27 * s, z - .18 * s, x + .18 * s, y - .21 * s, z + .18 * s, { sombra: false });
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { caja('hierro', x + q[0] * .15 * s - .02, y - .21 * s, z + q[1] * .15 * s - .02, x + q[0] * .15 * s + .02, y + .21 * s, z + q[1] * .15 * s + .02, { sombra: false }); });
      if (r) foco(x, y, z, col, r, 9 + rnd() * 5); }
    function farol(x, y, z, col, r, alto) { alto = alto || 2.9;
      cil('sillar', x, y, z, .3, .24, .4, 6, { sombra: false }); cil('hierro', x, y + .4, z, .09, .06, alto - .4, 5, { sombra: false }); cil('hierro', x, y + alto * .55, z, .13, .13, .1, 5, { sombra: false });
      linterna(x, y + alto + .28, z, col, r); H.muro(x - .12, z - .12, x + .12, z + .12); }
    function vela(x, y, z, h, col, r) { cil('yeso', x, y, z, .05, .045, h, 5, { sombra: false, t: [1.5, 1.4, 1.2] }); chispa(x, y + h + .08, z, .06, [2.2, 1.6, .7]); if (r) foco(x, y + h + .2, z, col, r, 12 + rnd() * 6); }
    // maceta con planta de bulto (sin recortes): tiesto y mata facetada
    function maceta(x, y, z, s, tipo) { s = s || 1; var tt = tipo === 2 ? [.9, .75, .7] : tipo === 3 ? [.6, .9, .85] : [.55, .95, .55];
      cil('cegado', x, y, z, .26 * s, .4 * s, .55 * s, 7, { sombra: false, m: 1.2 }); cil('cegado', x, y + .55 * s, z, .44 * s, .44 * s, .09 * s, 7, { sombra: false, m: 1.2, t: [1.15, 1.05, 1] });
      if (tipo === 4) { for (var i = 0; i < 5; i++) { var a = i * 1.26 + rnd(); pon('moho', H.xf(new THREE.ConeGeometry(.09 * s, rr(.9, 1.5) * s, 4), x + Math.cos(a) * .14 * s, y + 1.1 * s, z + Math.sin(a) * .14 * s, Math.sin(a) * .3, 0, -Math.cos(a) * .3), 1.2, [.5, 1.0, .55]); } }
      else { bola('moho', x, y + .95 * s, z, .46 * s, 1, { s: [1, .9, 1], t: tt, m: 1.4 }); bola('moho', x + .12 * s, y + 1.5 * s, z - .05 * s, .3 * s, 0, { t: [tt[0] * 1.15, tt[1] * 1.15, tt[2] * 1.15], m: 1.4 }); if (tipo === 2) bola('brasa', x - .2 * s, y + 1.25 * s, z + .2 * s, .13 * s, 0, { t: [1.6, 1.2, 1.2] }); }
      H.muro(x - .3 * s, z - .3 * s, x + .3 * s, z + .3 * s); }
    // flor de los jardines laterales del Cruasilo: le han amputado las espinas (se ven los muñones claros)
    function flor(x, y, z, h, col) { barra('moho', [x, y, z], [x + rr(-.08, .08), y + h, z + rr(-.08, .08)], .045, { t: [.5, .9, .5] });
      for (var j = 0; j < 4; j++) { var a = j * 1.7 + x, yy = y + h * (.25 + j * .17); barra('palida', [x, yy, z], [x + Math.cos(a) * .09, yy + .02, z + Math.sin(a) * .09], .035, { t: [1.9, 1.8, 1.6] }); }
      bola('brasa', x, y + h + .08, z, .15, 0, { s: [1, .7, 1], t: col, m: .5 }); bola('copa', x, y + h + .16, z, .06, 0, { t: [1.6, 1.4, .6], m: .3 }); }
    function banco(x, y, z, largo, eje) { var a = eje === 'x'; cajaE('piedra', a ? 'x' : 'z', (a ? x : z) - largo / 2, (a ? x : z) + largo / 2, (a ? z : x) - .28, (a ? z : x) + .28, y + .42, y + .54, { sombra: false, m: 1.6, t: [1.1, 1.05, 1] });
      [-1, 1].forEach(function (q) { var u = (a ? x : z) + q * (largo / 2 - .3); cajaE('sillar', a ? 'x' : 'z', u - .12, u + .12, (a ? z : x) - .22, (a ? z : x) + .22, y, y + .42, { m: 1.2 }); });
      if (a) H.muro(x - largo / 2, z - .28, x + largo / 2, z + .28); else H.muro(x - .28, z - largo / 2, x + .28, z + largo / 2); }
    // randomizador suelto: dado de veinte caras con su aro
    function dado(x, y, z, r, rot) { pon('dado', H.xf(faceta(new THREE.IcosahedronGeometry(r, 0)), x, y + r * .8, z, rot, rot * 2.3, rot * .7), 0, [1.5, 1.45, 1.4]);
      pon('metal', H.xf(new THREE.TorusGeometry(r * 1.5, r * .05, 4, 14), x, y + r * .8, z, 1.2 + rot * .2, rot, 0), .6, [1.5, 1.3, .9]);
      bola('metal', x + r * 1.5 * Math.cos(rot), y + r * .8 + r * .5, z + r * 1.4 * Math.sin(rot), r * .16, 0, { t: [1.6, 1.5, 1.2] }); }
    function charco(x, y, z, rx, rz, rot) { var g = new THREE.CircleGeometry(1, 9).toNonIndexed(); g = H.xf(g, 0, 0, 0, -PI / 2, 0, 0); g = H.xf(g, x, y + .014, z, 0, rot || 0, 0, rx, 1, rz); pon('charco', g, 2.2, [1.1, 1.3, 1.7]); }
    function escombro(x, y, z, n, rad, k) { for (var i = 0; i < n; i++) { var s = rr(.15, .5); cajaR(k || (rnd() < .5 ? 'sillar' : 'piedra'), x + rr(-rad, rad), y + s * .3, z + rr(-rad, rad), s * rr(.8, 1.6), s * .7, s, rr(-.3, .3), rr(0, 3), rr(-.3, .3), { m: 1.2 }); } }
    // paño sin patrón: retales de todas las texturas, sin repetir color ni dibujo (aquí sí se permite todo el color)
    var KP = ['lienzo', 'tela', 'brasa', 'corazon', 'losa', 'moho', 'estandarte', 'yeso', 'croma', 'copa', 'cegado', 'dado'];
    function pano(O, U, V, nx, ny, nrm, onda) { var P = [], a, b, j;
      for (a = 0; a <= nx; a++) { P.push([]); for (b = 0; b <= ny; b++) { var ju = (a > 0 && a < nx ? rr(-.3, .3) : 0), jv = (b > 0 && b < ny ? rr(-.3, .3) : (b === ny ? rr(-.25, .1) : 0)), u = (a + ju) / nx, v = (b + jv) / ny, w = (onda || 0) * Math.sin(a * 1.9 + b * 1.3); P[a].push([O[0] + U[0] * u + V[0] * v + nrm[0] * w, O[1] + U[1] * u + V[1] * v + nrm[1] * w, O[2] + U[2] * u + V[2] * v + nrm[2] * w]); } }
      for (a = 0; a < nx; a++) for (b = 0; b < ny; b++) { var q = [P[a][b], P[a + 1][b], P[a + 1][b + 1], P[a][b], P[a + 1][b + 1], P[a][b + 1]], g = new THREE.BufferGeometry(), pp = [], nn = [], uu = [], u0 = rnd(), v0 = rnd(), su = rr(.15, .5), sv = rr(.15, .5), UV = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]];
        for (j = 0; j < 6; j++) { pp.push(q[j][0], q[j][1], q[j][2]); nn.push(nrm[0], nrm[1], nrm[2]); uu.push(u0 + UV[j][0] * su, v0 + UV[j][1] * sv); }
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pp), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nn), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uu), 2));
        pon(KP[Math.floor(rnd() * KP.length)], g, 0, [rr(.9, 2.2), rr(.9, 2.2), rr(.9, 2.2)], true); } }
    // cascada: lámina de agua en tres facetas que cae de yT a yB. cara: hacia dónde mira ('z-','x-','x+','z+')
    var AGUA = [];
    function cascada(cara, u, c, w, yT, yB, vuelo) {
      var seg = 8, P = [], U = [], C = [], i, j, s = cara[1] === '+' ? 1 : -1, ex = cara[0] === 'x', perfil = [[-w / 2, 0], [-w / 4, .35], [w / 4, .35], [w / 2, 0]];
      function v(a, f, y, ua, br) { var out = (f + (vuelo || 0)) * s, X = ex ? c + out : u + a, Z = ex ? u + a : c + out; P.push(X, y, Z); U.push(-y / 9, ua); C.push(br * .75 + .12, br * 1.15 + .2, br * 1.2 + .45); }
      for (i = 0; i < seg; i++) { var ta = i / seg, tb = (i + 1) / seg, ya = yT + (yB - yT) * ta * ta, yb = yT + (yB - yT) * tb * tb, ba = .95 - ta * .8, bb = .95 - tb * .8, ea = 1 + ta * .5, eb = 1 + tb * .5;
        for (j = 0; j < 3; j++) { var p = perfil[j], q = perfil[j + 1], ua = j / 3 * w / 4, ub = (j + 1) / 3 * w / 4;
          v(p[0] * ea, p[1] + ta * 1.5, ya, ua, ba); v(q[0] * ea, q[1] + ta * 1.5, ya, ub, ba); v(q[0] * eb, q[1] + tb * 1.5, yb, ub, bb);
          v(p[0] * ea, p[1] + ta * 1.5, ya, ua, ba); v(q[0] * eb, q[1] + tb * 1.5, yb, ub, bb); v(p[0] * eb, p[1] + tb * 1.5, yb, ua, bb); } }
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3)); g.computeVertexNormals(); AGUA.push(g);
    }
    var TRIM = { sombra: false, m: 1.2, t: [1.2, 1.0, .9] };
    function poste(x, z, h, k, y) { y = y || 0; caja('sillar', x - .3, y, z - .3, x + .3, y + h, z + .3, { muro: true, m: 1.4 }); caja('piedra', x - .38, y + h, z - .38, x + .38, y + h + .16, z + .38, { sombra: false, m: 1.4 }); caja('piedra', x - .36, y, z - .36, x + .36, y + .2, z + .36, { sombra: false, m: 1.4 }); if (k !== 0) bola(k || 'piedra', x, y + h + .46, z, .3, 0, { t: [1.2, 1.2, 1.2], m: .9 }); }

    // bombillas en hilera: malla emisiva aparte; la textura corre por sus UV y las enciende en secuencia, sin coste por fotograma
    var BOMB = [], nb = 0;
    function bombilla(x, y, z, col, r) { var g = new THREE.OctahedronGeometry(r || .07).toNonIndexed(), u = g.attributes.uv, j; nb += .13; for (j = 0; j < u.count; j++) u.setXY(j, nb, .42); g.translate(x, y, z); BOMB.push(tinta(g, col || [3, 1.9, .6], true)); }
    function ristra(a, b, comba, n, col) { var p = cadena(a, b, comba, .025), j; for (j = 0; j < n; j++) { var q = p((j + .5) / n); bombilla(q[0], q[1] - .09, q[2], col); } }
    // pantallas con imagen en bucle (rejilla 2x2 de fotogramas, la UV salta de celda)
    var ANIMG = { ojo: [], via: [] };
    function pantalla(M, k, x, y, z, w, h) { var g = new THREE.PlaneGeometry(w, h).toNonIndexed(), u = g.attributes.uv, j; for (j = 0; j < u.count; j++) u.setXY(j, .012 + u.getX(j) * .476, .012 + u.getY(j) * .476); g.translate(x, y, z + .06); ANIMG[k].push(tinta(M.x(g), [1.5, 1.5, 1.5], true)); M.b('hierro', x - w / 2 - .08, y - h / 2 - .08, z, x + w / 2 + .08, y + h / 2 + .08, z + .05); }
    // columna salomónica: hélice de bloques
    function salomonica(k, x, y, z, r, h, t) { var n = Math.round(h / (r * .75)), j; for (j = 0; j < n; j++) { var a = j * .7; pon(k, H.xf(new THREE.BoxGeometry(r * 1.5, h / n * 1.04, r * 1.5), x + Math.cos(a) * r * .34, y + (j + .5) * h / n, z + Math.sin(a) * r * .34, 0, -a, 0), 1.2, t); }
      caja('piedra', x - r * 1.2, y + h, z - r * 1.2, x + r * 1.2, y + h + r * .5, z + r * 1.2, { sombra: false, m: 1 }); caja('piedra', x - r * 1.2, y, z - r * 1.2, x + r * 1.2, y + r * .45, z + r * 1.2, { sombra: false, m: 1 }); pon('copa', H.xf(bolaG(r * .6), x, y + h + r * 1.0, z), .5, [1.7, 1.3, .5]); }
    // pináculo de pináculos: aguja con cuatro agujas menores, que a su vez llevan las suyas
    function pinaculo(k, x, y, z, w, n, t) { caja(k, x - w / 2, y, z - w / 2, x + w / 2, y + w * 1.2, z + w / 2, { sombra: false, m: Math.max(1, w * 1.2), t: t }); pon('cegado', H.xf(faceta(new THREE.ConeGeometry(w * .62, w * 2.4, 4)), x, y + w * 2.4, z, 0, PI / 4, 0), Math.max(1, w * 1.5), [.6, .55, .62]); pon('copa', H.xf(bolaG(w * .2), x, y + w * 3.7, z), .5, [1.7, 1.3, .5]);
      if (n > 0) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { pinaculo(k, x + q[0] * w * .74, y, z + q[1] * w * .74, w * .42, n - 1, t); }); }

    // ================= 1. TERRAZA =================
    piso('piedra', -13, 2, 21, 6, 0); piso('piedra', -13, 6, -9, 20.5, 0); piso('piedra', 9, 6, 13, 20.5, 0); piso('piedra', -13, 20.5, 13, 24, 0);
    piso('losa', -9, 6, 9, 20.5, 0, { t: [1.12, 1.05, 1.0] });
    piso('piedra', 13, 6, 21, 6.6, 0);
    H.suelo(-13, 2, 13, 24, 0); H.suelo(13, 2, 21, 6.6, 0);
    caja('sillar', -9.25, 0, 5.75, 9.25, .03, 6, TRIM); caja('sillar', -9.25, 0, 20.5, 9.25, .03, 20.75, TRIM); caja('sillar', -9.25, 0, 6, -9, .03, 20.5, TRIM); caja('sillar', 9, 0, 6, 9.25, .03, 20.5, TRIM);
    // masa de la terraza: cornisa, muro de contención con arcos ciegos y roca hacia el fondo
    caja('piedra', -13.5, -.5, 1.5, 21.2, -.03, 24, { sombra: false, seg: 3 });
    caja('sillar', -13.2, -10, 1.8, 21, -.5, 24, { sombra: false, seg: 4 });
    caja('piedra', -13.4, -10.5, 1.6, 21.1, -10, 24, { sombra: false, seg: 6 });
    arcada('sillar', 'x', -13, 21, 1.6, -9.6, { n: 9, pilar: 1.2, g: .5, hs: 5, ht: 8.8, t: [.95, .9, .9], esc: 1.2 });
    caja('sombra', -12.9, -9.6, 1.74, 20.9, -1, 1.8, { sombra: false, seg: 5 });
    caja('roca', -12.5, -60, 2.4, 20.5, -10.5, 24, { sombra: false, seg: 12 }); caja('estrato', -11, -170, 4, 19, -60, 24, { sombra: false, seg: 40 });
    for (i = 0; i < 16; i++) { var rs = rr(2, 6); cajaR(i % 2 ? 'roca' : 'estrato', rr(-13, 19), rr(-70, -12), 2.6 + rr(-.6, .4), rs * 1.4, rs * 2.2, rs, rr(-.2, .2), rr(-.5, .5), rr(-.25, .25)); }
    // pretil norte, roto por tramos
    function pretil(x0, x1) { caja('sillar', x0, 0, 2.05, x1, .72, 2.45, { muro: true, m: 1.6 }); caja('piedra', x0 - .06, .72, 1.95, x1 + .06, .9, 2.55, { sombra: false, m: 1.6, t: [1.1, 1.05, 1] }); caja('piedra', x0 - .04, 0, 2, x1 + .04, .14, 2.5, { sombra: false, m: 1.6 }); for (var xf = x0 + .5; xf < x1 - .2; xf += 1.05) { chispa(xf, 1.04, 2.25, .09, [3, 1.5, .3]); caja('hierro', xf - .06, .9, 2.19, xf + .06, .95, 2.31, { sombra: false }); } }
    pretil(-12.7, -7); pretil(-3.5, 3.2); pretil(9.2, 17.4); pretil(18.6, 21);
    poste(-12.9, 2.25, 1.25); poste(-6.7, 2.25, 1.5, 0); poste(-3.9, 2.25, 1.5, 0); poste(3.4, 2.25, 1.25); poste(9, 2.25, 1.25); poste(17.6, 2.25, 1.1, 0); poste(18.4, 2.25, 1.1, 0);
    linterna(-6.7, 1.95, 2.25, CALIDO, 7.5); linterna(-3.9, 1.95, 2.25, CALIDO, 7.5);
    escombro(4.1, 0, 2.6, 4, .35); escombro(8.3, 0, 2.6, 4, .35);
    charco(10.4, 0, 4.6, 1.3, .8, .4); charco(-1.5, 0, 17.6, 1.2, .8, 1.1); charco(-10.6, 0, 9.6, 1.0, 1.5, .2); charco(10.8, 0, 12.5, .8, 1.2, 2);
    // pedestal del randomizador mayor (el dado gira, ver piezas animadas)
    cil('sillar', 2.6, 0, 13.6, .62, .5, .3, 8, { m: 1.4 }); cil('piedra', 2.6, .3, 13.6, .38, .32, .75, 8, { m: 1.4 }); cil('sillar', 2.6, 1.05, 13.6, .5, .56, .14, 8, { m: 1.4 }); H.muro(2.15, 13.15, 3.05, 14.05);
    foco(2.6, 2.6, 13.6, [.9, .75, .5], 6); pon('metal', H.xf(new THREE.TorusGeometry(.78, .03, 4, 18), 2.6, 2.05, 13.6, .5, .4, 0), .6, [1.6, 1.4, .9]); pon('metal', H.xf(new THREE.TorusGeometry(.7, .025, 4, 18), 2.6, 2.05, 13.6, 1.4, 1.2, 0), .6, [1.6, 1.4, .9]);
    dado(-2.4, 0, 12.9, .2, .3); dado(4.6, 0, 9.0, .17, 1.4); dado(6.6, 0, 17.5, .22, 2.2); dado(-6.3, 0, 16.4, .15, 3.1); dado(0.4, 0, 7.4, .13, .8); dado(11.2, 0, 18.6, .18, 4.4); dado(-11, 0, 4.2, .16, 5);
    banco(-2.03, 0, 22.6, 2.4, 'x'); banco(2.03, 0, 22.6, 2.4, 'x');
    maceta(-9.9, 0, 22.9, 1.1, 1); maceta(6.1, 0, 22.9, 1.0, 4); maceta(-12.2, 0, 9.9, 1.0, 2); maceta(-12.2, 0, 16.5, 1.1, 4); maceta(12.2, 0, 3.4, 1.0, 1);
    farol(-9, 0, 20.7, CALIDO, 7.5); farol(9, 0, 20.7, CALIDO, 7);
    // mástiles de las guirnaldas
    [[-1.2, 0, 4.2, 7.2], [6.2, 0, 19.6, 6.6]].forEach(function (q) { cil('sillar', q[0], q[1], q[2], .36, .28, .5, 6, { sombra: false }); cil('hierro', q[0], q[1] + .5, q[2], .1, .05, q[3] - .5, 5, { sombra: false }); bola('piedra', q[0], q[1] + q[3] + .16, q[2], .2, 0); H.muro(q[0] - .2, q[2] - .2, q[0] + .2, q[2] + .2); });
    // --- ESCLUSA CRONOLÓGICA: tapa de registro con volante entre dos relojes que no se ponen de acuerdo
    (function () { var x = 1.6, z = 4.5, j;
      cil('sillar', x, 0, z, 1.4, 1.3, .24, 10, { m: 1.4 }); cil('metal', x, .24, z, 1.12, 1.08, .1, 10, { sombra: false, t: [1.2, 1.1, 1] }); cil('hierro', x, .34, z, .14, .1, .42, 6, { sombra: false });
      pon('copa', H.xf(new THREE.TorusGeometry(.48, .05, 5, 12), x, .78, z, PI / 2, 0, 0), .6, [1.5, 1.2, .5]); for (j = 0; j < 3; j++) barra('copa', [x - Math.cos(j * 1.05) * .48, .78, z - Math.sin(j * 1.05) * .48], [x + Math.cos(j * 1.05) * .48, .78, z + Math.sin(j * 1.05) * .48], .05, { t: [1.5, 1.2, .5] });
      for (j = 0; j < 8; j++) bola('hierro', x + Math.cos(j * PI / 4) * .95, .37, z + Math.sin(j * PI / 4) * .95, .07, 0);
      H.muro(x - 1.2, z - 1.2, x + 1.2, z + 1.2);
      [[-1.75, 2.3, .6], [1.75, 5.1, 3.9]].forEach(function (q) { var M = marco('z+', x + q[0], z + .5, 0); M.b('hierro', -.05, 0, -.05, .05, 1.25, .05); M.b('sillar', -.16, 0, -.16, .16, .16, .16, 1); M.g('copa', new THREE.CircleGeometry(.3, 12).translate(0, 1.5, .03), 0, [1.5, 1.3, 1.0]); M.g('hierro', new THREE.TorusGeometry(.31, .035, 4, 12).translate(0, 1.5, .02));
        M.g('hierro', H.xf(new THREE.BoxGeometry(.03, .24, .02), Math.sin(q[1]) * .12, 1.5 + Math.cos(q[1]) * .12, .06, 0, 0, -q[1])); M.g('hierro', H.xf(new THREE.BoxGeometry(.03, .16, .02), Math.sin(q[2]) * .08, 1.5 + Math.cos(q[2]) * .08, .06, 0, 0, -q[2])); M.muro(-.14, -.14, .14, .14); });
      var R = marco('z+', x, z + 1.75, 0); R.b('hierro', -.62, 0, -.03, -.56, .5, .03); R.b('hierro', .56, 0, -.03, .62, .5, .03); rotulo(R, 4, 0, .72, -.03, 1.5, .42); R.muro(-.75, -.1, .75, .1);
      foco(x, 1.5, z + .6, FRIO, 4.5, 2.2); })();
    // --- ANTIRRELOJ de pie: sus agujas se alargan y se acortan (ver piezas animadas); lleva liado un paño sin patrón
    cil('sillar', 4.4, 0, 5.6, .32, .26, .36, 6, { sombra: false }); cil('hierro', 4.4, .36, 5.6, .09, .07, 1.7, 6, { sombra: false }); H.muro(4.15, 5.35, 4.65, 5.85);
    pon('copa', H.xf(new THREE.CylinderGeometry(.56, .56, .12, 14), 4.4, 2.6, 5.6, PI / 2, 0, 0), 0, [1.5, 1.35, 1.1]); pon('hierro', H.xf(new THREE.TorusGeometry(.57, .05, 5, 14), 4.4, 2.6, 5.67)); pon('hierro', H.xf(new THREE.TorusGeometry(.57, .05, 5, 14), 4.4, 2.6, 5.53));
    for (i = 0; i < 7; i++) bola('hierro', 4.4 + Math.sin(i * .9 + .3) * .46, 2.6 + Math.cos(i * .9 + .3) * .46, 5.67, .03 + (i % 3) * .012, 0);
    pano([4.25, 1.5, 5.78], [.34, 0, 0], [0, -.95, .04], 3, 5, [0, .2, 1], .03); pano([4.59, 1.5, 5.78], [0, 0, -.34], [.04, -.8, 0], 2, 4, [1, .2, 0], .03);
    foco(4.4, 2.6, 6.5, [.9, .8, .5], 3.6);
    // --- paño sin patrón tendido sobre un banco, con el CUBILETE MAMÍFERO y sus hiperdados
    pano([1.05, .555, 22.36], [1.5, 0, 0], [0, 0, .52], 5, 3, [0, 1, 0], .0); pano([1.05, .555, 22.36], [1.5, 0, 0], [0, -.36, -.06], 5, 2, [0, .3, -1], .02);
    (function () { var x = 1.5, y = .57, z = 22.62, g = faceta(new THREE.CylinderGeometry(.17, .12, .32, 8, 1, true)); pon('palida', H.xf(g, x, y + .13, z, 0, .4, 1.25), .5, [1.8, 1.1, 1.1], true); pon('copa', H.xf(new THREE.TorusGeometry(.17, .02, 4, 10), x + .15, y + .18, z - .06, 0, PI / 2 - .4, .32), .4, [1.5, 1.2, .5]);
      for (var j = 0; j < 5; j++) bola('brasa', x - .1 + j * .05, y + .27 - Math.abs(j - 2) * .025, z + .02 + (j % 2) * .05, .028, 0, { t: [1.8, 1.2, 1.2] });
      cajaR('palida', x + .5, y + .06, z + .05, .11, .11, .11, .2, .5, .1, { t: [1.9, 1.3, 1.3], m: .4 }); cajaR('sombra', x + .5, y + .125, z + .05, .05, .01, .04, .2, .5, .1, { t: [2, 1, 3] });      // dado de piel, con su moratón
      cajaR('yeso', x + .72, y + .055, z - .1, .1, .1, .1, 0, 1.1, 0, { t: [2.1, 2.1, 2.1], m: .4 });                                                                               // dado blanco sin marcas
      bola('moho', x + .88, y + .07, z + .1, .075, 0, { t: [.6, 1.4, .5], m: .3 }); barra('moho', [x + .88, y + .12, z + .1], [x + .92, y + .26, z + .12], .02, { t: [.5, 1.3, .5] });                // dado de semillas, brotando
      cajaR('metal', x + 1.02, y + .05, z - .06, .09, .09, .09, .5, .3, .4, { t: [1.5, 1.3, 1], m: .4 }); })();                                                                     // dado cargado

    // ================= 2. MUROS, EDIFICIOS Y UMBRALES QUE CIERRAN LA TERRAZA =================
    // --- fachada sur (z=24): arcada ciega con paños de yeso; en el segundo arco, el umbral de DELMIRIA
    caja('ladrillo', -14.2, 0, 24, 13, 7.6, 25.2, { muro: true, t: [.8, .78, .82] });
    caja('sillar', -13, 0, 23.88, 13, 1.0, 24, { sombra: false }); caja('piedra', -13, 1.0, 23.84, 13, 1.14, 24, { sombra: false });
    var as = arcada('sillar', 'x', -12.6, 12.6, 23.74, 1.14, { n: 6, pilar: .9, g: .5, hs: 3.1, ht: 5.6, t: [1.05, 1, .95] });
    var PANOS = [[1.2, .9, .85], [.7, .8, .95], [1.1, 1.05, .9], [1.15, .9, .9], [.85, .95, 1.05], [1.2, 1.0, .85]];
    for (i = 0; i < 6; i++) { var cx = as.centro(i); caja('yeso', cx - as.r - .02, 1.14, 23.93, cx + as.r + .02, 1.14 + 3.1 + as.r, 23.99, { sombra: false, t: PANOS[i] });
      if (i === 2 || i === 4) ventana('z-', cx, 2.5, 23.93, 1.1, 1.7, i === 2, true);
      if (i === 3) { pantalla(marco('z-', cx, 23.9, 0), 'ojo', 0, 3.5, 0, 1.7, 2.6); } if (i === 0 || i === 5) { caja('estandarte', cx - .6, 2.1, 23.9, cx + .6, 4.9, 23.93, { sombra: false, m: 0, t: [1.3, 1.2, 1.2] }); caja('copa', cx - .7, 4.9, 23.86, cx + .7, 5.0, 23.95, { sombra: false, t: [1.3, 1.1, .5] }); } }
    caja('piedra', -13, 7.6, 23.7, 13, 7.95, 25.3, { sombra: false }); caja('yeso', -13, 7.95, 24, 13, 9.3, 25.2, { t: [1.05, 1.0, .95] }); caja('piedra', -13, 9.3, 23.8, 13, 9.5, 25.3, { sombra: false });
    remates('piedra', 'x', -12.8, 12.8, 24.5, 9.5, 12, .9, .7, .7);
    for (i = 0; i < 5; i++) ventana('z-', -10.4 + i * 5.2, 8.1, 24, .7, .85, i === 1 || i === 3);
    [-4.05, 4.05].forEach(function (x) { linterna(x, 5.3, 23.2, CALIDO, 0); barra('hierro', [x, 5.9, 23.9], [x, 5.9, 23.2], .05); barra('hierro', [x, 5.9, 23.2], [x, 5.6, 23.2], .04); });
    foco(4.05, 5.0, 22.6, CALIDO, 7, 10);
    (function () { var cx = as.centro(1), M = puerta('z-', cx, 23.86, 0, 1.2, 2.6, { hoja: 'tela', th: [.5, .55, .7] }), s, j;
      caja('piedra', cx - 1.85, 0, 22.95, cx + 1.85, .16, 23.41, { sombra: false, m: 1.6 }); H.muro(cx - 1.75, 23.25, cx + 1.75, 24);
      // dos serpientes (corrientes reencarnadas) trepan por las jambas y se cruzan sobre la clave: lo vivo va en verde
      [-1, 1].forEach(function (s) { var pts = []; for (j = 0; j <= 14; j++) { var u = j / 14, k = u < .72 ? 1 : 1 - (u - .72) / .28 * 1.25; pts.push(new THREE.Vector3(s * (1.78 * k) + .2 * Math.sin(u * 13 + s), .1 + u * 4.5 + (u > .8 ? -(u - .8) * 2.2 : 0), .62 + .16 * Math.cos(u * 13 + s))); }
        M.g('croma', faceta(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, .15, 6)), .7, s < 0 ? [1.5, 1.5, 1.5] : [1.1, 1.1, 1.1]);
        var c = pts[14]; M.g('croma', bolaG(.22, 1, [1.25, .75, 1.5]).translate(c.x, c.y, c.z + .12), .7, [1.7, 1.7, 1.7]);
        var e1 = M.p(c.x - .1, c.y + .08, c.z + .38), e2 = M.p(c.x + .1, c.y + .08, c.z + .38); chispa(e1[0], e1[1], e1[2], .05, [.6, 2.6, 1.2]); chispa(e2[0], e2[1], e2[2], .05, [2.4, 1.4, .3]); });                   // ojo izquierdo: insomnio; derecho: hipnótico
      // corrientes: tres ondas de latón sobre las hojas
      for (s = 0; s < 3; s++) for (j = 0; j < 8; j++) { var a = M.p(-1.1 + j * .275, 1.5 + s * .55 + Math.sin(j * 1.5 + s) * .12, .14), b = M.p(-1.1 + (j + 1) * .275, 1.5 + s * .55 + Math.sin((j + 1) * 1.5 + s) * .12, .14); barra('copa', a, b, .035, { t: [1.5, 1.3, .6] }); }
      rotulo(M, 1, 0, 4.72, .22, 2.3, .58); foco(cx, 2.6, 22.5, FRIO, 6.5, 1.7); })();
    // --- muro oeste (x=-13): ladrillo en sombra con contrafuertes; en medio, la boca de la CAVERNA MUTABLE
    caja('ladrillo', -14.2, 0, 1.6, -13, 8, 5.7, { muro: true, t: [.8, .76, .82] }); caja('ladrillo', -14.2, 0, 7.9, -13, 8, 24, { muro: true, t: [.8, .76, .82] }); caja('ladrillo', -14.2, 2.9, 5.7, -13, 8, 7.9, { t: [.8, .76, .82] });
    caja('sillar', -13, 0, 2, -12.88, 1.2, 5.7, { sombra: false }); caja('piedra', -13, 1.2, 2, -12.84, 1.34, 5.7, { sombra: false }); caja('sillar', -13, 0, 7.9, -12.88, 1.2, 24, { sombra: false }); caja('piedra', -13, 1.2, 7.9, -12.84, 1.34, 24, { sombra: false });
    // paso a la explanada de la tómbola
    piso('piedra', -14.2, 5.7, -13, 7.9, 0); H.suelo(-14.3, 5.7, -12.9, 7.9, 0); caja('piedra', -14.2, 2.9, 5.6, -12.76, 3.22, 8.0, { sombra: false });
    (function () { var M = marco('x+', 6.8, -13, 0), j; rotulo(M, 5, 0, 3.85, .1, 2.3, .6); for (j = 0; j < 9; j++) { var q = M.p(-1.2 + j * .3, 3.42, .22); bombilla(q[0], q[1], q[2]); } pantalla(M, 'via', 0, 5.3, 0, 1.9, 1.4); })();
    [2, 5.2, 8.4, 17.6, 20.8, 23.6].forEach(function (z) { caja('sillar', -13, 0, z - .45, -12.45, 6.6, z + .45, { muro: true }); cajaR('piedra', -12.78, 6.95, z, .78, .9, .9, 0, 0, -.5, { m: 1.6 }); caja('piedra', -13, 0, z - .52, -12.38, .3, z + .52, { sombra: false }); });
    caja('piedra', -14.3, 8, 1.5, -12.8, 8.3, 24, { sombra: false }); remates('piedra', 'z', 1.7, 23.6, -13.6, 8.3, 15, .8, .7, .8);
    [[19.2, 'lienzo', [1.5, .5, .4]]].forEach(function (q) { caja(q[1], -12.97, 2.2, q[0] - .6, -12.93, 6.2, q[0] + .6, { sombra: false, m: 1, t: q[2], puro: true }); barra('copa', [-12.92, 6.26, q[0] - .75], [-12.92, 6.26, q[0] + .75], .07, { t: [1.3, 1.1, .5] }); });
    (function () { var M = marco('x+', 13, -13, 0), j, a;
      M.g('noche', new THREE.ShapeGeometry(arcoS(1.7, 1.9), 8).translate(0, 0, .04), 2, [.5, .45, .7]);
      for (j = 0; j <= 10; j++) { a = j / 10 * PI; var s = rr(.8, 1.25); M.g(j % 2 ? 'roca' : 'estrato', H.xf(new THREE.BoxGeometry(s, s * 1.1, 1.1), Math.cos(a) * 2.05, 1.7 + Math.sin(a) * 2.15, .5, rr(-.3, .3), rr(-.3, .3), a + rr(-.3, .3)), 2.5, [1.3, 1.3, 1.35]); }
      [-1, 1].forEach(function (s) { M.g('roca', H.xf(new THREE.BoxGeometry(1.0, 1.9, 1.2), s * 2.1, .9, .55, 0, s * .2, s * .08), 2.5, [1.3, 1.3, 1.35]); });
      for (j = 0; j <= 7; j++) { a = j / 7 * PI; M.g('estrato', H.xf(new THREE.BoxGeometry(.55, .6, .5), Math.cos(a) * 1.45, 1.6 + Math.sin(a) * 1.5, .28, rr(-.3, .3), 0, a), 1.5, [1.5, 1.4, 1.6]); }
      for (j = 0; j < 6; j++) M.g('roca', H.xf(new THREE.ConeGeometry(.13, rr(.4, .9), 4), -1.0 + j * .4, 3.0 - Math.abs(j - 2.5) * .22, .5, PI, 0, 0), 1.5, [1.4, 1.4, 1.5]);
      // tapón: disco de material reflectante de los ecoicos, tranca de hierro y pomo; trompas de escucha alrededor
      M.g('copa', H.xf(new THREE.CylinderGeometry(1.15, 1.15, .12, 14), 0, 1.3, .36, PI / 2, 0, 0), 0, [1.35, 1.2, 1.0]); M.g('hierro', new THREE.TorusGeometry(1.16, .07, 5, 14).translate(0, 1.3, .42));
      M.b('hierro', -1.5, 1.24, .42, 1.5, 1.38, .52); M.g('croma', bolaG(.12).translate(0, 1.31, .6), .5, [1.9, 1.8, 2]);
      [[-2.3, 3.3, .5], [2.3, 3.3, -.5], [0, 4.5, 0]].forEach(function (q) { M.g('copa', H.xf(faceta(new THREE.ConeGeometry(.42, .9, 7, 1, true)), q[0], q[1], 1.2, -PI / 2 + .25, q[2], 0), .8, [1.4, 1.1, .5]); M.g('hierro', H.xf(new THREE.CylinderGeometry(.05, .05, .7, 5), q[0], q[1] - .1, .7, PI / 2 - .25, q[2], 0)); });
      rotulo(M, 2, 0, 5.55, .12, 2.9, .72); M.muro(-2.7, 0, 2.7, 1.25); foco(-11.3, 1.5, 13, FRIO, 7, 1.4); })();
    // --- torre sureste (x 13..21.6, z 15.4..25.2), con cabeza de ingeniería decapilante y el umbral de ROCAROMA
    caja('ladrillo', 13, 0, 15.4, 21.6, 15, 25.2, { muro: true, t: [1, .95, 1], seg: 1.6 });
    caja('sillar', 12.86, 0, 15.26, 21.6, 1.5, 24, { sombra: false }); caja('piedra', 12.8, 1.5, 15.2, 21.6, 1.7, 24, { sombra: false });
    for (i = 0; i < 9; i++) { var a2 = i % 2 ? .5 : .8; caja('sillar', 12.92, 1.7 + i * 1.45, 15.32, 13 + a2, 2.4 + i * 1.45, 15.4 + a2, { sombra: false, m: 1.6, t: [1.1, 1.05, 1] }); caja('sillar', 21.6 - a2, 1.7 + i * 1.45, 15.32, 21.68, 2.4 + i * 1.45, 15.4, { sombra: false, m: 1.6 }); }
    caja('piedra', 12.7, 15, 15.1, 21.9, 15.4, 25.3, { sombra: false }); caja('yeso', 13.3, 15.4, 15.7, 21.3, 17.6, 24.9, { t: [.9, .85, .85], seg: 3 }); caja('piedra', 13.1, 17.6, 15.5, 21.5, 17.85, 25.1, { sombra: false });
    pon('cegado', H.xf(faceta(new THREE.ConeGeometry(5.6, 4.5, 4)), 17.3, 20.1, 20.3, 0, PI / 4, 0), 2.2, [.7, .6, .65]); bola('piedra', 17.3, 22.7, 20.3, .5, 0); cil('hierro', 17.3, 22.3, 20.3, .05, .05, 2.2, 4, { sombra: false });
    ventana('x-', 16.9, 5.4, 13, 1.1, 1.9, true, true); ventana('x-', 19.6, 9.6, 13, 1.1, 1.9, false, true); ventana('x-', 21.5, 12.4, 13, .8, 1.2, true);
    ventana('z-', 17.3, 7.6, 15.4, 1.2, 2, false, true); ventana('z-', 17.3, 11.6, 15.4, 1.2, 1.6, true, true); ventana('z-', 15, 15.9, 15.7, .7, 1.1, false); ventana('z-', 19.6, 15.9, 15.7, .7, 1.1, true);
    ventana('x-', 17.4, 15.9, 13.3, .7, 1.1, false); ventana('x-', 22.4, 15.9, 13.3, .7, 1.1, true);
    // INGENIERÍA DECAPILANTE: cabeza metálica clavada con su aureola en la base de la torre
    (function () { var hx = 12.62, hy = .98, hz = 17.0;
      bola('metal', hx, hy, hz, .62, 1, { s: [.85, 1.15, .9], t: [1.5, 1.4, 1.2], m: 1.0 }); cajaR('metal', hx - .52, hy - .05, hz, .22, .34, .16, 0, 0, .15, { t: [1.6, 1.5, 1.2] }); cajaR('hierro', hx - .43, hy - .4, hz, .16, .06, .3, 0, 0, 0);
      bola('noche', hx - .43, hy + .16, hz - .2, .09, 0, { t: [.6, .6, 1] }); bola('noche', hx - .43, hy + .16, hz + .2, .09, 0, { t: [.6, .6, 1] }); cil('metal', hx, hy - .95, hz, .3, .26, .4, 7, { sombra: false, t: [1.1, 1, .9] });
      pon('copa', H.xf(new THREE.TorusGeometry(1.0, .07, 5, 18), 12.82, hy + .1, hz, 0, PI / 2, 0), .8, [1.6, 1.3, .5]); pon('copa', H.xf(new THREE.TorusGeometry(.8, .03, 4, 18), 12.84, hy + .1, hz, 0, PI / 2, 0), .8, [1.6, 1.3, .5]);
      for (var j = 0; j < 8; j++) { var a = j * PI / 4 + .2; barra('hierro', [12.9, hy + .1 + Math.sin(a) * 1.0, hz + Math.cos(a) * 1.0], [12.55, hy + .1 + Math.sin(a) * 1.05, hz + Math.cos(a) * 1.05], .07); }
      barra('hierro', [12.0, hy + 1.5, hz - .3], [12.95, hy + .6, hz - .1], .09); H.muro(11.9, hz - .8, 13, hz + .8); foco(12.0, 1.3, hz, ORO, 4.2, 6); })();
    farol(12.3, 0, 15.9, CALIDO, 8);
    (function () { var M = puerta('x-', 21, 13, 0, 1.1, 2.3, { hoja: 'brasa', th: [1.5, 1.1, 1.1], mh: 2.2 }), j, k;
      M.b('piedra', -1.7, 0, .45, 1.7, .16, .9, 1.6); M.muro(-1.6, 0, 1.6, .75);
      // toldo de tómbola a franjas, con bombillas
      for (j = 0; j < 7; j++) { var g = new THREE.BufferGeometry(), x0 = -1.9 + j * 3.8 / 7, x1 = x0 + 3.8 / 7; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([x0, 4.35, .1, x1, 4.35, .1, x1, 3.75, 1.75, x0, 4.35, .1, x1, 3.75, 1.75, x0, 3.75, 1.75, x0, 3.75, 1.75, x1, 3.75, 1.75, (x0 + x1) / 2, 3.45, 1.75]), 3)); g.computeVertexNormals(); M.g('lienzo', g, 1, j % 2 ? [1.7, .4, .3] : [1.6, 1.5, 1.3], true);
        var p = M.p((x0 + x1) / 2, 3.38, 1.75); chispa(p[0], p[1], p[2], .055, j % 3 ? [2.4, 1.5, .5] : [2.4, .7, .3]); }
      [-1.88, 1.88].forEach(function (x) { M.b('hierro', x - .03, 0, 1.7, x + .03, 3.78, 1.76); M.muro(x - .1, 1.6, x + .1, 1.86); });
      // tablero de la tómbola: pelotas con exvotos dentro
      M.b('tela', -2.95, .95, .14, -1.75, 2.8, .2, 1.2, [.5, .3, .35]); for (j = 0; j < 3; j++) { M.b('piedra', -2.95, 1.05 + j * .58, .2, -1.75, 1.1 + j * .58, .42, 1); for (k = 0; k < 3; k++) { M.g('yeso', bolaG(.13, 1).translate(-2.72 + k * .37, 1.24 + j * .58, .32), .4, [[1.9, .6, .4], [1.8, 1.7, 1.5], [1.9, 1.3, .5]][(j + k * 2) % 3], true); M.g('palida', new THREE.BoxGeometry(.035, .1, .035).translate(-2.72 + k * .37, 1.24 + j * .58, .455), .3, [1.7, 1.3, 1.2]); } }
      // cristo frutal de Samaniego en su tiesto, con dos drones luminosos
      var c = M.p(2.2, 0, .85); cil('cegado', c[0], 0, c[2], .3, .42, .5, 7, { sombra: false, m: 1.2 }); M.b('tela', 2.14, .5, .79, 2.26, 2.9, .91, 1.2, [.45, .3, .25]); M.b('tela', 1.5, 2.1, .8, 2.9, 2.22, .9, 1.2, [.45, .3, .25]);
      [[1.55, 1.92, 0], [1.85, 1.95, 1], [2.55, 1.95, 2], [2.85, 1.9, 0], [2.2, 3.0, 1], [2.05, 1.5, 2], [2.35, 1.2, 0], [2.2, 2.45, 3]].forEach(function (q) { M.g(q[2] === 2 ? 'moho' : 'brasa', bolaG(q[2] === 3 ? .2 : .13, 1).translate(q[0], q[1], .98), .5, [[1.8, 1.2, 1.2], [1.9, 1.6, .7], [.8, 1.5, .5], [1.6, 1.1, 1.3]][q[2]], true); });
      M.g('copa', H.xf(new THREE.TorusGeometry(.26, .025, 4, 12), 2.2, 3.3, .85, PI / 2 - .3, 0, 0), .5, [1.6, 1.3, .5]); M.muro(1.85, .5, 2.55, 1.2);
      [[1.6, 3.5, 1.3], [2.9, 2.9, 1.5]].forEach(function (q) { var p = M.p(q[0], q[1], q[2]); chispa(p[0], p[1], p[2], .07, [.7, 2.6, 1.2]); bola('hierro', p[0], p[1] + .12, p[2], .06, 0); });
      rotulo(M, 3, 0, 4.85, .1, 2.4, .6); foco(11.2, 3.2, 21, ORO, 7, 8); })();

    // ================= 3. ESCALINATA Y MIRADOR DE LOS ANCIANOS =================
    for (i = 0; i < 16; i++) { caja('sillar', 13 + i * .5, 0, 7, 13.5 + i * .5, .25 * (i + 1) - .05, 15, { sombra: i > 3, m: 2, seg: 1.4 }); caja('piedra', 12.96 + i * .5, .25 * (i + 1) - .05, 7, 13.5 + i * .5, .25 * (i + 1), 15, { sombra: false, m: 2, seg: .8, t: i % 2 ? [1.08, 1.02, 1] : [1, 1, 1.05] }); }
    H.suelo(13, 7, 21, 15, 0, 4, 'x');
    [[6.6, 7], [15, 15.4]].forEach(function (q) { for (var j = 0; j < 4; j++) { caja('sillar', 13 + j * 2, 0, q[0], 15 + j * 2, (j + 1) * 1 + .85, q[1], { muro: true, m: 1.8 }); caja('piedra', 12.94 + j * 2, (j + 1) * 1 + .85, q[0] - .07, 15.06 + j * 2, (j + 1) * 1 + 1.02, q[1] + .07, { sombra: false, m: 1.8 }); } });
    poste(12.7, 6.8, 1.5); poste(12.7, 15.2, 1.5, 0); linterna(12.7, 1.95, 15.2, CALIDO, 0);
    // masa del mirador (x 21..34, z 2..24, y=4)
    caja('sillar', 21, -10, 1.8, 34.2, 3.5, 24.2, { seg: 2.2, t: [1.08, 1, .95] }); caja('piedra', 20.8, 3.5, 1.6, 34.4, 3.97, 24.4, { sombra: false, seg: 2.5 });
    caja('piedra', 20.86, 0, 2, 21, .5, 6.6, { sombra: false }); caja('piedra', 20.9, 1.9, 2, 21, 2.05, 7, { sombra: false });
    caja('roca', 21.5, -70, 2.6, 33.6, -10, 24, { sombra: false, seg: 14 }); caja('estrato', 23, -170, 4, 32.5, -70, 24, { sombra: false, seg: 40 });
    arcada('sillar', 'x', 21, 34.2, 1.6, -9.6, { n: 3, pilar: 1.4, g: .5, hs: 6, ht: 10.2, t: [.95, .9, .9], esc: 1.2 }); caja('sombra', 21.1, -9.6, 1.74, 34.1, -1, 1.8, { sombra: false, seg: 5 });
    arcada('sillar', 'z', 2, 24, 34.4, -9.6, { n: 5, pilar: 1.4, g: .5, hs: 6, ht: 10.2, t: [.95, .9, .9], esc: 1.2 }); caja('sombra', 34.2, -9.6, 2.1, 34.26, -1, 23.9, { sombra: false, seg: 5 });
    for (i = 0; i < 12; i++) { var q0 = rnd() < .5; cajaR(i % 2 ? 'roca' : 'estrato', q0 ? rr(22, 33) : 34 + rr(-.5, .4), rr(-70, -12), q0 ? 2.6 + rr(-.5, .4) : rr(4, 22), rr(3, 7), rr(5, 12), rr(3, 6), rr(-.2, .2), rr(-.5, .5), rr(-.2, .2)); }
    piso('piedra', 21, 2, 34, 5, 4); piso('piedra', 21, 5, 23, 21, 4); piso('piedra', 31.5, 5, 34, 21, 4); piso('piedra', 21, 21, 34, 24, 4);
    piso('losa', 23, 5, 31.5, 21, 4, { t: [1.25, 1.0, .85] });
    caja('sillar', 22.8, 4, 4.8, 31.7, 4.03, 5, TRIM); caja('sillar', 22.8, 4, 21, 31.7, 4.03, 21.2, TRIM); caja('sillar', 22.8, 4, 5, 23, 4.03, 21, TRIM); caja('sillar', 31.5, 4, 5, 31.7, 4.03, 21, TRIM);
    H.suelo(21, 2, 34, 24, 4);
    function balaustrada(z0, z1) { caja('piedra', 21, 4, z0, 21.45, 4.16, z1, { sombra: false, m: 1.6 }); for (var z = z0 + .3; z < z1 - .1; z += .55) cil('yeso', 21.22, 4.16, z, .1, .07, .62, 5, { sombra: false, t: [1.25, 1.15, 1.05] }); caja('piedra', 20.96, 4.78, z0, 21.5, 4.95, z1, { sombra: false, m: 1.6 }); H.muro(21, z0, 21.45, z1); OC.push([21, 4, z0, 21.45, 4.9, z1]); }
    balaustrada(2, 6.4); balaustrada(15.6, 24);
    caja('sillar', 20.9, 4, 6.4, 21.6, 5.5, 7.1, { muro: true, m: 1.4 }); caja('sillar', 20.9, 4, 14.9, 21.6, 5.5, 15.6, { muro: true, m: 1.4 }); caja('piedra', 20.82, 5.5, 6.32, 21.68, 5.68, 7.18, { sombra: false }); caja('piedra', 20.82, 5.5, 14.82, 21.68, 5.68, 15.68, { sombra: false });
    linterna(21.25, 6.14, 6.75, CALIDO, 8); linterna(21.25, 6.14, 15.25, CALIDO, 8);
    // arcadas del mirador: norte (el arco central da paso al trampolín) y este
    arcada('sillar', 'x', 21, 34, 2.5, 4, { n: 3, pilar: 1, g: .9, hs: 3, ht: 5.7, muro: true, t: [1.12, 1.02, .95] });
    arcada('sillar', 'z', 2, 24, 33.5, 4, { n: 5, pilar: 1, g: .9, hs: 3, ht: 5.7, muro: true, t: [1.12, 1.02, .95] });
    remates('piedra', 'x', 21.2, 33.8, 2.5, 9.96, 9, .7, .55, .7); remates('piedra', 'z', 2.2, 23.8, 33.5, 9.96, 14, .7, .55, .7);
    [[22, 25], [30, 33]].forEach(function (q) { caja('sillar', q[0], 4, 2.3, q[1], 4.8, 2.7, { muro: true, m: 1.6 }); caja('piedra', q[0], 4.8, 2.22, q[1], 4.94, 2.78, { sombra: false, m: 1.6 }); });
    for (i = 0; i < 5; i++) { var zc = 2 + 1 + i * 4.2 + 1.6; caja('sillar', 33.3, 4, zc - 1.6, 33.7, 4.8, zc + 1.6, { muro: true, m: 1.6 }); caja('piedra', 33.22, 4.8, zc - 1.6, 33.78, 4.94, zc + 1.6, { sombra: false, m: 1.6 }); }
    H.muro(33.05, 2, 34, 24);
    // casa de los ancianos al fondo del mirador (z=24)
    caja('yeso', 21.6, 4, 24, 34.6, 10.5, 25.2, { muro: true, t: [.95, .85, .85] }); caja('sillar', 21.6, 4, 23.88, 34, 4.9, 24, { sombra: false }); caja('piedra', 21.5, 10.5, 23.8, 34.7, 10.8, 25.3, { sombra: false });
    (function () { var M = puerta('z-', 27.5, 24, 4, .75, 2.0, { hoja: 'tela', th: [.5, .6, .8], e: .3, prof: .3 }); M.muro(-1.1, 0, 1.1, .4); })();
    ventana('z-', 23.9, 5.6, 24, 1.1, 1.8, true, true); ventana('z-', 31.1, 5.6, 24, 1.1, 1.8, true, true); ventana('z-', 27.5, 8.4, 24, .9, 1.2, false);
    remates('piedra', 'x', 21.8, 34.4, 24.6, 10.8, 7, .9, .7, .8);
    // toldo de tela a franjas sobre el rincón de los ancianos
    (function () { var x0 = 28.6, x1 = 33, z0 = 13.5, z1 = 20, n = 6, j;
      for (j = 0; j < n; j++) { var a = x0 + (x1 - x0) * j / n, b = x0 + (x1 - x0) * (j + 1) / n, g = new THREE.PlaneGeometry(b - a, z1 - z0, 1, 6); g.rotateX(-PI / 2); var p = g.attributes.position, q; for (q = 0; q < p.count; q++) { var tz = (p.getZ(q)) / (z1 - z0) + .5; p.setY(q, 7.5 - Math.sin(tz * PI) * .55 - (j + (p.getX(q) > 0 ? 1 : 0)) * .12); } g.translate((a + b) / 2, 0, (z0 + z1) / 2); g.computeVertexNormals(); pon('lienzo', g, 1, j % 2 ? [1.5, .4, .3] : [1.4, 1.3, 1.15], true); }
      OC.push([x0, 7, z0, x1, 7.1, z1]);
      [[x0, z0], [x0, z1]].forEach(function (q) { cil('hierro', q[0], 4, q[1], .07, .06, 3.6, 5, { sombra: false }); cil('sillar', q[0], 4, q[1], .22, .18, .3, 6, { sombra: false }); H.muro(q[0] - .1, q[1] - .1, q[0] + .1, q[1] + .1); }); barra('hierro', [x0, 7.55, z0], [x0, 7.55, z1], .05); barra('hierro', [x1, 6.85, z0], [x1, 6.85, z1], .05); })();
    // brasero, bancos, mesa con velas, macetas
    cil('metal', 27.3, 4, 12.2, .28, .5, .7, 7, { t: [1.1, .9, .8] }); cil('metal', 27.3, 4.7, 12.2, .62, .7, .16, 7, { sombra: false, t: [1.2, 1, .8] }); bola('brasa', 27.3, 4.86, 12.2, .5, 1, { s: [1, .35, 1], t: [3, 2.2, 1.8], m: .8 }); H.muro(26.75, 11.65, 27.85, 12.75);
    foco(27.3, 5.6, 12.2, [1.5, .6, .12], 10, 7); chispa(27.3, 5.15, 12.2, .22, [2.2, 1.3, .5]); chispa(27.5, 5.08, 12.05, .14, [2.2, .9, .4]);
    banco(30.9, 4, 16, 2.6, 'z'); banco(29.5, 4, 19.6, 2.4, 'x'); banco(24.2, 4, 21.9, 2.4, 'x');
    caja('piedra', 29.4, 4.62, 15.3, 30.2, 4.72, 16.7, { sombra: false, m: 1.4 }); cil('sillar', 29.8, 4, 16, .2, .16, .62, 6, { sombra: false }); H.muro(29.4, 15.3, 30.2, 16.7); vela(29.7, 4.72, 15.7, .26, ORO, 4.5); vela(29.9, 4.72, 16.2, .16, ORO, 0); dado(29.75, 4.72, 16.45, .09, 2);
    maceta(22.2, 4, 22.9, 1.2, 3); maceta(32.2, 4, 22.6, 1.1, 2); maceta(32.4, 4, 5.6, 1.0, 4); maceta(22.3, 4, 12.9, .9, 1); maceta(25.6, 4, 23.1, .9, 4);
    farol(31.9, 4, 10.2, CALIDO, 7, 2.7); dado(25.2, 4, 8.3, .18, 1.1); charco(24.6, 4, 17.4, 1.1, .8, .5);
    // fuente: caño en el muro del mirador, pila y rebose al abismo
    caja('sillar', 18.9, 0, 3.0, 20.86, .62, 3.3, { m: 1.4 }); caja('sillar', 18.9, 0, 5.2, 20.86, .62, 5.5, { m: 1.4 }); caja('sillar', 18.9, 0, 3.3, 19.2, .62, 5.2, { m: 1.4 }); caja('piedra', 18.82, .62, 2.94, 20.86, .74, 3.36, { sombra: false }); caja('piedra', 18.82, .62, 5.14, 20.86, .74, 5.56, { sombra: false }); caja('piedra', 18.82, .62, 3.36, 19.26, .74, 5.14, { sombra: false });
    H.muro(18.9, 3.0, 21, 5.5);
    (function () { var g = new THREE.PlaneGeometry(1.66, 1.9, 2, 2); g.rotateX(-PI / 2); g.translate(20.03, .5, 4.25); pon('charco', g, 2.2, [1.1, 1.3, 1.7]); })();
    bola('metal', 20.82, 2.5, 4.25, .34, 1, { s: [.7, 1, 1], t: [1.5, 1.4, 1.1] }); caja('piedra', 20.8, 2.0, 3.75, 20.9, 3.1, 4.75, { sombra: false, m: 1.4 }); cascada('x-', 4.25, 20.7, .5, 2.4, .5, .05);
    caja('sombra', 19.75, 0, 2.03, 20.25, .4, 2.47, { sombra: false }); cascada('z-', 20, 1.5, 1.1, -.4, -130, .05); cascada('z-', 1.2, 1.3, 2.6, -4.6, -130, .05); cascada('z-', -10.4, 1.3, 2.6, -4.6, -130, .05);
    foco(19.6, 1.6, 4.3, FRIO, 5.5);
    // ================= 4. TRAMPOLÍN DE LOS ANCIANOS =================
    caja('piedra', 26.6, 3.72, -9, 28.4, 4, 2, { sombra: false, m: 2, seg: .9 }); caja('sillar', 26.75, 3.4, -5, 28.25, 3.72, 2, { sombra: false, m: 2 });
    H.suelo(26.6, -9, 28.4, 2.2, 4);
    [[27.5, 1.2, 3.2], [27.5, -1.2, 2.2]].forEach(function (q) { cajaR('sillar', q[0], 2.6, q[1], 1.2, q[2], .5, -.75, 0, 0, { m: 1.6 }); });
    caja('croma', 26.6, 4, -9, 28.4, 4.02, -8.2, { sombra: false, t: [1.8, 1.8, 1.8] });                                           // la punta, forrada de piel de croma
    [[26.72, -8.9], [28.28, -8.9], [26.72, 1.4], [28.28, 1.4]].forEach(function (q, j) { cil('hierro', q[0], 4, q[1], .05, .04, j < 2 ? 3.4 : 2.6, 5, { sombra: false }); });
    linterna(26.72, 6.9, 1.4, CALIDO, 7); linterna(28.28, 6.9, 1.4, CALIDO, 0);
    foco(27.5, 5.2, -8.4, [.1, .6, .8], 6.5);

    // ================= 5. PUENTE SIN BARANDILLA =================
    (function () { var ang = Math.atan2(.8, 9), L = Math.hypot(.8, 9);
      cajaR('piedra', -5.3, .4 - .16, -2.5, 1.6, .32, L + .05, ang, 0, 0, { m: 2 }); cajaR('piedra', -5.3, .4 - .16, -11.5, 1.6, .32, L + .05, -ang, 0, 0, { m: 2 });
      cajaR('losa', -5.3, .4 + .012, -2.5, 1.0, .02, L - .3, ang, 0, 0, { m: 1, t: [1.2, 1.05, 1] }); cajaR('losa', -5.3, .4 + .012, -11.5, 1.0, .02, L - .3, -ang, 0, 0, { m: 1, t: [1.2, 1.05, 1] });
      H.suelo(-6.1, 2, -4.5, -7, 0, .8, 'z'); H.suelo(-6.1, -7, -4.5, -16, .8, 0, 'z');
      arcada('sillar', 'z', -16, 2, -5.3, -26, { n: 2, pilar: 1.6, g: 1.3, hs: 19.5, ht: 26, sinClave: true, t: [1, .95, .95], esc: 1.5, seg: 6 });
      cajaR('sillar', -5.3, .25, -7, 1.5, 1.1, 1.2, 0, 0, 0, { m: 1.6 });
      [-15.2, -7, 1.2].forEach(function (z) { caja('roca', -6.3, -150, z - 1.1, -4.3, -26, z + 1.1, { sombra: false, seg: 30 }); caja('piedra', -6.5, -26.4, z - 1.3, -4.1, -26, z + 1.3, { sombra: false }); });
      escombro(-5.3, .15, .3, 4, .5); dado(-4.9, .62, -5.2, .16, 2.6);
    })();

    // ================= 6. ISLA DEL CRUASILO (x -20..2, z -30..-16) Y PROMONTORIO DEL POMO (x -4..2, z -35..-30) =================
    piso('piedra', -20, -30, 2, -16, 0); piso('piedra', -4, -35, 2, -30, 0); piso('losa', -16.5, -28.6, -7.5, -18.4, .03, { t: [1.2, 1.05, 1.1] });
    caja('sillar', -16.7, 0, -28.8, -7.3, .028, -18.2, TRIM);
    H.suelo(-20, -30, 2, -16, 0); H.suelo(-4, -35, 2, -30, 0);
    caja('piedra', -20.3, -.5, -30, 2.3, -.03, -15.7, { sombra: false, seg: 3 }); caja('piedra', -4.3, -.5, -35.3, 2.3, -.03, -30, { sombra: false, seg: 3 });
    caja('sillar', -20, -9, -30, 2, -.5, -16, { sombra: false, seg: 4 }); caja('sillar', -4, -9, -35, 2, -.5, -30, { sombra: false, seg: 4 }); caja('piedra', -20.2, -9.5, -35.2, 2.2, -9, -15.8, { sombra: false, seg: 6 });
    arcada('sillar', 'x', -20, 2, -15.8, -8.6, { n: 6, pilar: 1.2, g: .5, hs: 4.6, ht: 7.8, t: [.95, .9, .9], esc: 1.2 }); caja('sombra', -19.9, -8.6, -15.98, 1.9, -1, -15.94, { sombra: false, seg: 5 });
    arcada('sillar', 'z', -35, -16, 2.2, -8.6, { n: 5, pilar: 1.2, g: .5, hs: 4.6, ht: 7.8, t: [.95, .9, .9], esc: 1.2 }); caja('sombra', 2.02, -8.6, -34.9, 2.06, -1, -16.1, { sombra: false, seg: 5 });
    pon('roca', H.xf(faceta(new THREE.CylinderGeometry(15.5, 8, 70, 8, 4)), -9, -44.5, -25, 0, .3, 0)); pon('estrato', H.xf(faceta(new THREE.CylinderGeometry(8.5, 5, 110, 7, 2)), -9, -130, -27, 0, .1, 0));
    caja('roca', -19.5, -90, -62, -4.5, -1, -30, { sombra: false, seg: 16 }); caja('estrato', -17, -180, -58, -7, -90, -32, { sombra: false, seg: 40 });
    cascada('z+', -14, -15.6, 2.2, -4, -130, .05); cascada('z+', 0, -15.6, 1.6, -4, -130, .05);
    poste(-6.7, -16.35, 1.5, 0); poste(-3.9, -16.35, 1.5, 0); linterna(-6.7, 1.95, -16.35, CALIDO, 7.5); linterna(-3.9, 1.95, -16.35, CALIDO, 7.5);
    poste(-19.6, -16.4, 1.3); poste(1.6, -16.4, 1.3);
    // --- EL CRUASILO: fachada de iglesia-máquina (z=-30, mira al sur). Tubos de órgano entre contrafuertes, vidriera, motor, cadenas.
    var TUBOS = [], NUBES_EN = [];
    function tubo(x, y0, z, r, h, tin) { var g = faceta(new THREE.CylinderGeometry(r, r, h, 8, 3)); g.translate(x, y0 + h / 2, z); TUBOS.push(prep('metal', g, 2.2, tin)); TUBOS.push(prep('metal', faceta(new THREE.CylinderGeometry(r, r * .35, r * 2.2, 8)).translate(x, y0 - r * 1.1, z), 2.2, tin));
      TUBOS.push(prep('metal', new THREE.BoxGeometry(r * 1.3, r * .7, .12).translate(x, y0 + r * 2.2, z + r * .93), 1, [.05, .05, .08])); TUBOS.push(prep('metal', new THREE.BoxGeometry(r * 1.5, r * .22, .2).translate(x, y0 + r * 2.75, z + r * .93), 1, [1.6, 1.4, 1]));
      TUBOS.push(prep('metal', new THREE.TorusGeometry(r * 1.04, r * .12, 4, 8).rotateX(PI / 2).translate(x, y0 + h - r * .3, z), 1, [1.5, 1.3, .9])); }
    (function () { var M = marco('z+', -12, -30, 0), LAD = [.92, .86, .98], j;
      // muro oscuro: dos paños, dintel, hastial y torres-contrafuerte
      caja('ladrillo', -17.5, 0, -31.6, -13.5, 15, -30, { muro: true, t: LAD, seg: 1.6 }); caja('ladrillo', -10.5, 0, -31.6, -6.5, 15, -30, { muro: true, t: LAD, seg: 1.6 }); caja('ladrillo', -13.5, 4.9, -31.6, -10.5, 15, -30, { t: LAD, seg: 1.6 });
      caja('sombra', -13.5, 3.3, -31.55, -10.5, 4.9, -31.46, { sombra: false });
      (function () { var S = new THREE.Shape(); S.moveTo(-5.5, 0); S.lineTo(5.5, 0); S.lineTo(0, 5.6); S.lineTo(-5.5, 0); M.g('ladrillo', new THREE.ExtrudeGeometry(S, { depth: 1.6, bevelEnabled: false }).translate(0, 15, -1.6), 2.6, LAD); OC.push([-15, 15, -31.6, -9, 18, -30]); })();
      barra('piedra', M.p(-5.9, 14.9, .1), M.p(0, 20.9, .1), .42, { m: 1.6, t: [.8, .8, .85] }); barra('piedra', M.p(5.9, 14.9, .1), M.p(0, 20.9, .1), .42, { m: 1.6, t: [.8, .8, .85] }); M.g('croma', bolaG(.6).translate(0, 21.6, 0), 1, [1.9, 1.9, 1.9]); M.b('hierro', -.06, 21.8, -.06, .06, 24.6, .06); M.b('hierro', -.7, 23.4, -.05, .7, 23.52, .05);
      M.b('sillar', -5.5, 0, 0, -1.5, 1.6, .16, 2.2, [.8, .78, .82]); M.b('sillar', 1.5, 0, 0, 5.5, 1.6, .16, 2.2, [.8, .78, .82]); M.b('piedra', -5.5, 1.6, 0, -1.5, 1.78, .2); M.b('piedra', 1.5, 1.6, 0, 5.5, 1.78, .2); M.b('piedra', -5.5, 14.6, 0, 5.5, 15, .25);
      [-1, 1].forEach(function (s) { var x0 = -12 + s * 6.75 - 1.25, x1 = x0 + 2.5;
        caja('torre', x0, 0, -32, x1, 19, -29.2, { muro: true, t: [.95, .88, 1.0], seg: 1.6 }); caja('sillar', x0 - .1, 0, -32, x1 + .1, 2, -29.1, { sombra: false, t: [.8, .78, .82] }); caja('piedra', x0 - .16, 2, -32, x1 + .16, 2.22, -29.04, { sombra: false });
        [7, 12, 16.6].forEach(function (y) { caja('piedra', x0 - .12, y, -32, x1 + .12, y + .28, -29.08, { sombra: false, t: [.8, .8, .85] }); }); caja('piedra', x0 - .25, 19, -32.2, x1 + .25, 19.4, -28.95, { sombra: false });
        ventana('z+', x0 + 1.25, 8.3, -29.2, .7, 2.2, s > 0, true); ventana('z+', x0 + 1.25, 13.2, -29.2, .7, 1.9, s < 0, true);
        // tubos mayores coronando cada torre
        tubo(x0 + .55, 20.2, -30.3, .5, 8.5, [1.5, 1.3, 1.0]); tubo(x0 + 1.25, 20.6, -30.7, .66, 12.5, [1.6, 1.4, 1.0]); tubo(x0 + 1.95, 20.2, -30.3, .5, 6.5, [1.5, 1.3, 1.0]); caja('hierro', x0 + .1, 19.4, -31.3, x1 - .1, 19.75, -29.7, { sombra: false });
        // tubos de fachada: escalera de cinco por lado, entre la vidriera y la torre
        M.b('piedra', s * 2.55 - (s > 0 ? 0 : 3.0), 5.85, 0, s * 2.55 + (s > 0 ? 3.0 : 0), 6.2, .95); M.b('sillar', s * 4.05 - .9, 5.2, 0, s * 4.05 + .9, 5.85, .55, 1.6);
        for (j = 0; j < 5; j++) tubo(-12 + s * (2.95 + j * .58), 6.95, -29.5, .25, 6.6 + j * 2.7, j % 2 ? [1.6, 1.35, .9] : [1.35, 1.25, 1.2]);
        M.b('hierro', s * 2.7 - (s > 0 ? 0 : 2.7), 10.2, .28, s * 2.7 + (s > 0 ? 2.7 : 0), 10.38, .36); M.b('hierro', s * 3.9 - (s > 0 ? 0 : 1.5), 14.6, .28, s * 3.9 + (s > 0 ? 1.5 : 0), 14.78, .36);
      });
      // vidriera cibermedieval: la flor de la losa encendida en verde, con tracería de hierro y pistas de latón
      (function () { var g = new THREE.CircleGeometry(2.25, 20).toNonIndexed(), p = g.attributes.position, c = new Float32Array(p.count * 3); for (j = 0; j < p.count; j++) { var r = Math.hypot(p.getX(j), p.getY(j)) / 2.25, a = Math.atan2(p.getY(j), p.getX(j)); c[j * 3] = r < .1 ? 2.2 : 1.3 + 1.0 * Math.cos(a * 3); c[j * 3 + 1] = r < .1 ? 2.0 : .5 + .3 * Math.cos(a * 3 + 2); c[j * 3 + 2] = r < .1 ? 2.3 : 1.9 + .4 * Math.cos(a * 3 + 4); }
        g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.translate(0, 10.4, .1); (B.vidrio = B.vidrio || []).push(M.x(g)); })();
      M.g('piedra', new THREE.TorusGeometry(2.42, .22, 5, 20).translate(0, 10.4, .12), 1.2); M.g('hierro', new THREE.TorusGeometry(1.15, .06, 4, 16).translate(0, 10.4, .16));
      for (j = 0; j < 6; j++) { var a = j * PI / 3; barra('hierro', M.p(Math.cos(a) * 1.15, 10.4 + Math.sin(a) * 1.15, .16), M.p(Math.cos(a) * 2.3, 10.4 + Math.sin(a) * 2.3, .16), .06); }
      [[-2.3, 13.3, -.6, 13.3], [-.6, 13.3, -.6, 14.2], [.5, 13.0, 2.2, 13.0], [.5, 13.0, .5, 14.3], [-2.1, 7.4, -2.1, 6.6], [-2.1, 7.4, -1.0, 7.4], [1.0, 7.6, 2.3, 7.6], [1.0, 7.6, 1.0, 6.7], [-1.0, 5.75, 1.0, 5.75]].forEach(function (q) { barra('copa', M.p(q[0], q[1], .05), M.p(q[2], q[3], .05), .07, { t: [1.5, 1.2, .5] }); M.b('copa', q[2] - .1, q[3] - .1, 0, q[2] + .1, q[3] + .1, .1, .5, [1.7, 1.4, .6]); });
      // portada: única puerta que se abre (destino: Organum). El umbral se pisa hasta la hoja.
      M.g('sillar', new THREE.ExtrudeGeometry(arquivoltaS(1.5, 3.4, .55), { depth: .5, bevelEnabled: false, curveSegments: 9 }), 1.6, [1.0, .95, 1.0]); OC.push([-14.1, 0, -30, -13.5, 5.4, -29.5]); OC.push([-10.5, 0, -30, -9.9, 5.4, -29.5]);
      M.g('metal', new THREE.ShapeGeometry(arcoS(1.5, 3.4), 9).translate(0, 0, -1.4), 1.6, [1.15, .95, .8]); M.b('hierro', -.04, 0, -1.4, .04, 4.9, -1.34);
      [.5, 1.9, 3.3].forEach(function (y) { M.b('hierro', -1.5, y, -1.4, 1.5, y + .12, -1.35); for (j = 0; j < 8; j++) M.b('copa', -1.4 + j * .4 - .05, y + .01, -1.36, -1.4 + j * .4 + .05, y + .11, -1.31, .5, [1.5, 1.2, .5]); });
      M.g('croma', bolaG(.13).translate(.3, 1.2, -1.22), .5, [1.9, 1.9, 1.9]); M.b('hierro', .28, 1.18, -1.4, .32, 1.22, -1.25); M.g('hierro', new THREE.TorusGeometry(.2, .03, 4, 10).translate(-.35, 1.3, -1.3));
      [-1, 1].forEach(function (s) { M.b('piedra', s * 1.78 - .36, 0, 0, s * 1.78 + .36, .4, .58); M.b('piedra', s * 1.78 - .33, 3.15, 0, s * 1.78 + .33, 3.4, .56); });
      piso('piedra', -13.5, -31.4, -10.5, -30, 0, { t: [1.25, 1.1, .9] }); H.suelo(-13.5, -31.42, -10.5, -29.9, 0); H.muro(-13.5, -32, -10.5, -31.4);
      M.g('piedra', new THREE.ExtrudeGeometry(arquivoltaS(2.05, 3.4, .3), { depth: .32, bevelEnabled: false, curveSegments: 9 }), 1.6, [.9, .9, .95]); M.g('sillar', new THREE.ExtrudeGeometry(arquivoltaS(2.35, 3.4, .26), { depth: .18, bevelEnabled: false, curveSegments: 9 }), 1.6, [.8, .78, .85]);
      M.g('piedra', new THREE.ExtrudeGeometry(arquivoltaS(1.2, 3.4, .14), { depth: .12, bevelEnabled: false, curveSegments: 9 }).translate(0, 0, -.7), 1.6); M.g('piedra', new THREE.ExtrudeGeometry(arquivoltaS(.95, 3.4, .1), { depth: .1, bevelEnabled: false, curveSegments: 9 }).translate(0, 0, -1.2), 1.6);
      [-1, 1].forEach(function (s) { var x0 = -12 + s * 6.75;
        salomonica('sillar', x0 - .95, 2.22, -28.9, .26, 4.5, [1.0, .95, 1.0]); salomonica('sillar', x0 + .95, 2.22, -28.9, .26, 4.5, [1.0, .95, 1.0]); H.muro(x0 - 1.3, -29.3, x0 + 1.3, -28.55);
        M.g('piedra', H.xf(new THREE.TorusGeometry(.75, .16, 5, 10, PI * 1.5), s * 5.0, 15.75, .25, 0, 0, s > 0 ? PI : -PI / 2), 1.2); M.g('piedra', H.xf(new THREE.TorusGeometry(.36, .1, 4, 8, PI * 1.6), s * 4.25, 15.4, .25, 0, 0, s > 0 ? 0 : PI / 2), 1);
        [[-1.05, -31.75], [1.05, -31.75], [-1.05, -29.45], [1.05, -29.45]].forEach(function (q) { pinaculo('torre', x0 + q[0], 19.4, q[1], .46, 1, [1, .95, 1.05]); });
        pinaculo('torre', -12 + s * 5.2, 15, -30.8, .6, 1, [1, .95, 1.05]);
        for (j = 0; j < 9; j++) { var q = M.p(s * 5.42, 2.6 + j * 1.75, .85); bombilla(q[0], q[1], q[2], [3, 1.8, .5], .08); } });
      for (j = 0; j < 16; j++) { var qa = j / 16 * PI * 2, qb = M.p(Math.sin(qa) * 2.78, 10.4 + Math.cos(qa) * 2.78, .28); bombilla(qb[0], qb[1], qb[2], [.8, 1.6, 3.4], .075); }
      for (j = 0; j < 15; j++) { var qc = M.p(-4.9 + j * .7, 15.12, .3); bombilla(qc[0], qc[1], qc[2], [3, 1.8, .5], .07); }
      rotulo(M, 0, 0, 6.6, .22, 3.4, .85);
      foco(-12, 1.6, -30.6, [1.3, .7, .2], 6, 1.3); foco(-12, 10.4, -27, [.1, .4, 1.2], 12.5, 1.05);
      // MOTOR a la vista, a la derecha de la portada: bloque, culatas, escapes que suben a los tubos; el volante gira
      M.b('sillar', 2.0, 0, .16, 4.7, .42, 1.5, 1.4); M.muro(1.9, 0, 4.8, 1.6);
      M.b('metal', 2.15, .42, .2, 4.55, 1.85, 1.3, 1.3, [1.15, 1.05, 1.1]); M.b('hierro', 2.2, 1.85, .28, 4.5, 2.0, 1.22);
      for (j = 0; j < 4; j++) { var x = 2.55 + j * .55; M.g('metal', faceta(new THREE.CylinderGeometry(.2, .23, .6, 6)).translate(x, 2.3, .75), 1, [1.5, 1.35, 1.1]); M.g('hierro', new THREE.CylinderGeometry(.09, .11, .16, 5).translate(x, 2.68, .75));
        barra('copa', M.p(x, 2.76, .75), M.p(x, 3.4 + j * .14, .42), .11, { t: [1.5, 1.1, .5] }); barra('copa', M.p(x, 3.4 + j * .14, .42), M.p(2.95 + j * .58, 5.85, .42), .11, { t: [1.5, 1.1, .5] }); }
      M.b('faro', 3.75, .7, 1.3, 4.45, 1.5, 1.36, 1.2, [5, 2.6, 1.0]); [3.9, 4.1, 4.3].forEach(function (x) { M.b('hierro', x - .04, .66, 1.36, x + .04, 1.54, 1.4); });
      M.g('metal', faceta(new THREE.CylinderGeometry(.14, .14, 3.6, 6)).translate(4.62, 2.2, 1.0), 1.2, [1.3, 1.2, 1]); M.g('hierro', new THREE.CylinderGeometry(.22, .17, .3, 6).translate(4.62, 4.1, 1.0));
      foco(-8.4, 1.4, -27.6, [1.3, .5, .12], 7.5, 17);
      // cadenas: de las torres a los postes del atrio, y una gran cadena con lámpara ante la vidriera
      [-1, 1].forEach(function (s) { poste(-12 + s * 7.3, -22.5, 1.4); cadena([-12 + s * 6.75, 17.5, -29.1], [-12 + s * 7.3, 1.75, -22.5], 2.2, .09); cadena([-12 + s * 6.75, 12.2, -29.1], [-12 + s * 2.6, 5.9, -29.3], 1.2, .07); });
      var pc = cadena([-17.4, 18.2, -29.1], [-6.6, 18.2, -29.1], 3.0, .1), mid = pc(.5); barra('hierro', mid, [mid[0], mid[1] - 1.2, mid[2]], .05); linterna(mid[0], mid[1] - 1.5, mid[2], VERDE, 0, 1.6);
      // nave detrás, con contrafuertes, tubos de flanco, cubierta y cimborrio-chimenea
      caja('ladrillo', -18.5, 0, -58, -5.5, 14, -31.6, { sombra: false, t: [.9, .85, .95], seg: 4 }); caja('piedra', -18.8, 14, -58.2, -5.2, 14.4, -31.6, { sombra: false, seg: 6, t: [.8, .8, .85] });
      pon('cegado', H.xf(faceta(new THREE.CylinderGeometry(7.6, 7.6, 26.4, 3, 1)), -12, 14.4 + 3.6, -44.8, PI / 2, 0, -PI / 2), 3, [.5, .45, .5]);
      for (j = 0; j < 5; j++) { var z = -35 - j * 4.8; [-1, 1].forEach(function (s) { caja('sillar', -12 + s * 6.5 - .6, 0, z - .5, -12 + s * 6.5 + .6, 11.5, z + .5, { sombra: false, seg: 3, t: [.7, .68, .75] }); cajaR('piedra', -12 + s * 6.9, 11.9, z, 1.4, 1.2, 1, 0, 0, s * .5, { m: 1.6 }); if (j < 4) tubo(-12 + s * 7.1, 2.4, z - 2.4, .42, 13 + ((j * 3 + (s > 0 ? 1 : 0)) % 4) * 2.4, [1.4, 1.25, 1.05]); }); if (j < 4) ventana('x+', z - 2.4, 6.2, -5.5, .9, 3.2, j % 2 === 0, true); }
      caja('torre', -15.5, 14, -57, -8.5, 25, -50, { sombra: false, t: [.95, .88, 1.0], seg: 4 }); caja('piedra', -15.8, 25, -57.3, -8.2, 25.5, -49.7, { sombra: false, seg: 8 }); pon('cegado', H.xf(faceta(new THREE.ConeGeometry(4.6, 7, 4)), -12, 29, -53.5, 0, PI / 4, 0), 3, [.5, .45, .5]);
      tubo(-14.2, 26, -50.6, .7, 9, [1.4, 1.25, 1.0]); tubo(-9.8, 26, -50.6, .7, 11.5, [1.4, 1.25, 1.0]);
      NUBES_EN.push([-12, 21, -33.5], [-18.2, 31, -30.7], [-5.3, 33, -30.7]);
    })();
    // --- jardines laterales: arriates con flores de espinas amputadas, bancos, macetas
    caja('ladrillo', -21.2, 0, -30, -20, 6.2, -16.6, { muro: true, t: [.7, .66, .74] }); caja('sillar', -20, 0, -29.2, -19.88, 1.1, -16.6, { sombra: false }); caja('piedra', -21.3, 6.2, -30, -19.9, 6.46, -16.5, { sombra: false }); remates('piedra', 'z', -29.8, -16.8, -20.6, 6.46, 8, .8, .6, .8);
    function arriate(x0, z0, x1, z1, n) { caja('sillar', x0, 0, z0, x1, .46, z1, { muro: true, m: 1.4 }); caja('piedra', x0 - .05, .46, z0 - .05, x1 + .05, .54, z1 + .05, { sombra: false, m: 1.4 }); caja('moho', x0 + .12, .54, z0 + .12, x1 - .12, .6, z1 - .12, { sombra: false, t: [.45, .6, .35], m: 1.2 });
      for (var j = 0; j < n; j++) flor(rr(x0 + .25, x1 - .25), .58, rr(z0 + .25, z1 - .25), rr(.5, 1.15), [[2.4, 1.4, 1.3], [2.2, 2.0, 1.8], [2.6, 1.2, 1.0]][j % 3]); }
    arriate(-19.86, -21.4, -18.7, -16.9, 9); arriate(-3.2, -29.4, 1.5, -28.2, 8); arriate(-.2, -21.6, 1.6, -17.2, 9);
    banco(-17.9, 0, -19.2, 2.4, 'z'); maceta(-6.9, 0, -29.2, 1.1, 2); maceta(-17.1, 0, -29.2, 1.1, 4); dado(-15.2, .03, -20.4, .2, .5); dado(-3.3, 0, -24.4, .15, 2.9); charco(-6.2, 0, -19.6, 1.2, .8, .6); escombro(-1.6, 0, -16.6, 4, .5);
    farol(-2.4, 0, -22.2, CALIDO, 7.5);
    // --- RELICARIO DE EXVOTOS (muro oeste del jardín): hornacina dorada, repisa y velas; las piezas colgadas se mecen
    var RELI = marco('x+', -25.6, -20, 0);
    (function () { var M = RELI, w = 1.7, hs = 2.3, e = .45;
      M.g('copa', new THREE.ExtrudeGeometry(arquivoltaS(w, hs, e), { depth: .7, bevelEnabled: false, curveSegments: 9 }).translate(0, 1.5, 0), .9, [1.5, 1.2, .55], true);
      M.g('brasa', new THREE.ShapeGeometry(arcoS(w, hs), 9).translate(0, 1.5, .05), 1.8, [1.6, 1.1, 1.1], true);
      M.b('sillar', -2.5, 0, 0, 2.5, 1.3, .9, 1.4); M.b('piedra', -2.65, 1.3, 0, 2.65, 1.5, 1.05); M.b('piedra', -2.7, 0, 0, 2.7, .2, 1.1); M.muro(-2.7, 0, 2.7, 1.1);
      [-1, 1].forEach(function (s) { var q = M.p(s * 2.3, 1.5, .78); salomonica('copa', q[0], q[1], q[2], .2, 3.4, [1.5, 1.2, .55]); });
      M.b('corazon', -.9, .5, .9, .9, 1.15, .95, .65); M.g('piedra', bolaG(.36).translate(0, 6.75, .35), .9); M.b('copa', -.5, 6.2, .1, .5, 6.42, .6, .9, [1.5, 1.2, .55]);
      [[-1.5, .3], [-1.1, .18], [-.6, .34], [.5, .22], [1.0, .36], [1.45, .2], [-.2, .15], [.15, .28]].forEach(function (q, j) { var p = M.p(q[0], 1.5, .55 - (j % 3) * .12); vela(p[0], p[1], p[2], q[1], ROJO, 0); });
      var f = M.p(0, 3.1, 1.1); foco(f[0], f[1], f[2], ROJO, 7.5, 8); f = M.p(0, 1.9, .8); foco(f[0], f[1], f[2], ORO, 3.6, 13);
      var a = M.p(-3.3, 0, .8), b = M.p(3.3, 0, .8); maceta(a[0], 0, a[2], 1.1, 2); maceta(b[0], 0, b[2], 1.1, 4); })();
    // --- promontorio: del borde al pomo hay un palmo. Velas de exvoto al pomo, farol verde, punta forrada de croma
    caja('croma', -4, 0, -35, 2, .02, -34.2, { sombra: false, t: [1.8, 1.8, 1.8] });
    poste(-3.7, -34.7, 1.9, 0); linterna(-3.7, 2.35, -34.7, VERDE, 8); poste(-3.7, -30.3, 1.3);
    [-2.6, -1.9, -1.1, -.2, .6, 1.2].forEach(function (x, j) { vela(x, .02, -34.75 + (j % 2) * .15, .14 + (j % 3) * .1, ORO, j === 2 ? 4 : 0); });
    banco(-2.9, 0, -32.4, 2.2, 'z');

    // ================= 7. EL POMO DE ABISMO =================
    (function () {
      var perfil = [[0, 0], [10, 0], [10.6, .5], [9.7, 1.1], [8.3, 1.3], [7.7, 2.1], [5.2, 2.5], [3.2, 3.3], [2.4, 4.6], [2.4, 6.2], [3.1, 7.2], [5.1, 7.9], [6.7, 9.4], [7.3, 11.2], [6.7, 13], [5.1, 14.4], [2.5, 15.3], [0, 15.6]];
      var RY = -1.15, O = [19.7, 5.2, -43.4], g = faceta(new THREE.LatheGeometry(perfil.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 16));
      g = H.xf(g, 0, 0, 0, PI / 2, 0, 0); g = H.xf(g, O[0], O[1], O[2], -.07, RY, 0); H.uvMundo(g, 9);
      // facetas: cada una con su brillo, entre gris perla y verde (la textura ya va teñida de croma en el material)
      var n = g.attributes.position.count, c = new Float32Array(n * 3), j; for (j = 0; j < n; j++) { var cara = Math.floor(j / 6), h = cara * 2.399 + Math.sin(cara * .37) * 2, v = 1.5 + .16 * Math.sin(cara * 12.9), w = Math.pow(.5 + .5 * Math.cos(h), 6) * .5; c[j * 3] = v * (1.0 - .6 * w); c[j * 3 + 1] = v * (.98 + .2 * w); c[j * 3 + 2] = v * (.95 - .4 * w); }
      g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.userData.lejos = true; (B.pomo = B.pomo || []).push(g);
      var PM = [[0, 0], [10, 0], [10.6, .6], [7.7, 2.1], [3, 3.3], [2.4, 6.2], [5.1, 7.9], [7.3, 11.2], [5.1, 14.4], [0, 15.6]].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
      function mini(a, rad, esc_, lados) { var m = faceta(new THREE.LatheGeometry(PM, lados)); m = H.xf(m, 0, 0, 0, PI / 2, 0, 0, esc_); m = H.xf(m, Math.cos(a) * rad, Math.sin(a) * rad, 1.25); m = H.xf(m, O[0], O[1], O[2], -.07, RY, 0); H.uvMundo(m, 3); tinta(m, [1.45, 1.42, 1.38]); m.userData.lejos = true; B.pomo.push(m); }
      for (j = 0; j < 6; j++) mini(j * PI / 3 + .52, 8.75, .15, 8); for (j = 0; j < 12; j++) mini(j * PI / 6, 6.4, .06, 6);
      var lej = CERCA; CERCA = false;
      var ax = [Math.sin(RY), .07, Math.cos(RY)]; function en(a, arriba) { return [O[0] + ax[0] * a, O[1] + ax[1] * a + (arriba || 0), O[2] + ax[2] * a]; }
      [3.5, 6.9].forEach(function (a) { var t = H.xf(new THREE.TorusGeometry(a < 5 ? 3.3 : 3.2, .28, 5, 12), 0, 0, 0, 0, RY, 0), p = en(a); t.translate(p[0], p[1], p[2]); pon('metal', t, 2.5, [1.6, 1.4, 1.0]); });
      barra('metal', en(5.4, 2.3), en(5.4, 3.5), .45, { cil: 6, t: [1.6, 1.4, 1.0], m: 1.5 });
      CERCA = lej;
      foco(15, 15, -30, [.1, .5, .45], 24); foco(10, -9, -36, [.1, .2, .7], 26); foco(3, 8, -33, [.5, .3, .1], 16);
    })();

    // ================= 7b. PLANTACIÓN DE CRISTOS FRUTALES DE SAMANIEGO (bancal bajo la terraza, por la rampa del pretil roto) =================
    (function () { var Y = -2.5, L = Math.hypot(5, 2.5), ang = Math.atan2(2.5, 5), j, r;
      cajaR('piedra', 6.2, -1.25 - .16, -.5, 3.2, .32, L + .1, -ang, 0, 0, { m: 2 }); cajaR('sillar', 4.72, -1.25 + .05, -.5, .24, .5, L + .1, -ang, 0, 0, { m: 1.6 }); cajaR('sillar', 7.68, -1.25 + .05, -.5, .24, .5, L + .1, -ang, 0, 0, { m: 1.6 });
      for (j = 0; j < 9; j++) cajaR('sillar', 6.2, -.14 - j * .28 + .02, 1.72 - j * .56, 2.7, .05, .12, -ang, 0, 0, { m: 1.2, t: [1.2, 1.1, 1] });
      caja('sillar', 4.9, -2.6, -1.1, 7.5, -1.66, -.1, { sombra: false, m: 1.6 });
      H.suelo(4.6, 2, 7.8, -3, 0, Y, 'z'); H.suelo(3, -11, 17, -3, Y); OA.push([3, Y - 1, -11, 17, Y, -3]);
      caja('piedra', 2.8, -3, -11.2, 17.2, -2.53, 1.6, { sombra: false, seg: 3 }); caja('sillar', 3, -9.4, -11, 17, -3, 1.6, { sombra: false, seg: 4 }); caja('piedra', 2.8, -9.8, -11.2, 17.2, -9.4, 1.6, { sombra: false, seg: 6 });
      arcada('sillar', 'x', 3, 17, -11.2, -9.2, { n: 4, pilar: 1.2, g: .5, hs: 3.4, ht: 6.2, t: [.95, .9, .9], esc: 1.1 }); caja('sombra', 3.1, -9.2, -11.02, 16.9, -3.2, -10.98, { sombra: false, seg: 5 });
      caja('roca', 4, -75, -10, 16, -9.8, 2, { sombra: false, seg: 16 }); caja('estrato', 6, -170, -8, 14, -75, 2, { sombra: false, seg: 40 });
      // seto oscuro entre el muro y el bancal (no se pisa)
      caja('moho', 3.1, -2.56, -2.9, 4.5, -1.7, 1.5, { t: [.35, .5, .35], m: 1.6 }); caja('moho', 7.9, -2.56, -2.9, 16.9, -1.9, 1.5, { t: [.35, .5, .35], m: 1.6 }); caja('moho', 4.5, -2.56, -2.9, 7.9, -2.5, 1.5, { t: [.3, .4, .3], m: 1.6, sombra: false });
      caja('sillar', 3, Y, -11, 17, Y + .22, -10.76, { sombra: false, m: 1.4 }); caja('sillar', 3, Y, -10.76, 3.24, Y + .22, -3, { sombra: false, m: 1.4 }); caja('sillar', 16.76, Y, -10.76, 17, Y + .22, -3, { sombra: false, m: 1.4 });
      // espalderas: postes, dos alambres y los cristos colgando como fruta, cada uno con su hoja y su aureola
      [-4.7, -6.6, -8.5, -10.2].forEach(function (z, f) { var x0 = f === 0 ? 9.4 : 3.8, x1 = 13.8, x;
        for (x = x0; x <= x1 + .01; x += (x1 - x0) / Math.round((x1 - x0) / 2.2)) { cil('hierro', x, Y, z, .05, .04, 1.95, 4, { sombra: false }); caja('sillar', x - .1, Y, z - .1, x + .1, Y + .12, z + .1, { sombra: false, m: 1 }); }
        barra('hierro', [x0, Y + 1.85, z], [x1, Y + 1.85, z], .025); barra('hierro', [x0, Y + 1.1, z], [x1, Y + 1.1, z], .025);
        caja('moho', x0 - .1, Y, z - .16, x1 + .1, Y + .1, z + .16, { sombra: false, t: [.4, .55, .35], m: 1.2 }); H.muro(x0, z - .1, x1, z + .1);
        for (x = x0 + .45; x < x1 - .2; x += .8) { var s = rr(.75, 1.45), yw = Y + (rnd() < .3 ? 1.1 : 1.85), yt = yw - .1 - rr(0, .08), T = [2.1, 1.95, 1.75];
          barra('moho', [x, yw, z], [x, yt, z], .02, { t: [.5, .8, .4] }); bola('moho', x + .06, yw - .04, z, .05, 0, { s: [1.4, .5, .8], t: [.5, .9, .45], m: .3 });
          bola('palida', x, yt - .04 * s, z, .04 * s, 0, { t: T, m: .3 }); caja('palida', x - .028 * s, yt - .36 * s, z - .022 * s, x + .028 * s, yt - .08 * s, z + .022 * s, { sombra: false, t: T, m: .4 }); caja('palida', x - .13 * s, yt - .15 * s, z - .018 * s, x + .13 * s, yt - .105 * s, z + .018 * s, { sombra: false, t: T, m: .4 });
          pon('copa', H.xf(new THREE.TorusGeometry(.065 * s, .012 * s, 3, 7), x, yt - .04 * s, z - .03), .3, [1.7, 1.3, .5]); } });
      banco(15.6, Y, -9.6, 2.0, 'x'); cil('cegado', 4.2, Y, -4.2, .22, .3, .5, 7, { sombra: false, m: 1.2 }); cil('cegado', 4.9, Y, -4.5, .16, .22, .36, 7, { sombra: false, m: 1.2 }); H.muro(3.9, -4.8, 5.2, -3.9);
      for (j = 0; j < 11; j++) pon('copa', H.xf(faceta(new THREE.ConeGeometry(.3, .62, 4)), 3.7 + j * 1.26, Y + .53, -10.88, 0, PI / 4, 0), .6, [1.6, 1.3, .5]);
      foco(9, Y + 3, -7.4, [.9, .2, .6], 8.5);
    })();

    // ================= 7c. EXPLANADA DE LA TÓMBOLA (al oeste, tras el muro) Y GRAN ESPONJA FRACTAL TRANSITABLE =================
    (function () { var j, C = [-28.5, 12], OS = [.62, .58, .66];
      H.suelo(-42, 0, -14.2, 24, 0); H.suelo(-37, -11, -23, 0, 0); OA.push([-42, -1, 0, -14.2, 0, 24]);
      piso('piedra', -37, -11, -23, 0, 0, { seg: 1 }); caja('piedra', -37.3, -.5, -11.3, -22.7, -.03, 0, { sombra: false, seg: 4 }); caja('sillar', -37, -9, -11, -23, -.5, 1, { sombra: false, seg: 4 }); caja('roca', -36, -130, -10, -24, -9, 1.6, { sombra: false, seg: 30 });
      caja('piedra', -42.2, -.5, -.3, -14.2, -.03, 24, { sombra: false, seg: 6 });
      caja('ladrillo', -43.2, 0, -.4, -42, 7, 25.2, { t: OS, seg: 2 }); caja('ladrillo', -42, 0, 24, -14.2, 7, 25.2, { t: OS, seg: 2 }); caja('piedra', -43.3, 7, -.5, -41.9, 7.3, 25.3, { sombra: false, seg: 6 }); caja('piedra', -42, 7, 23.9, -14.2, 7.3, 25.3, { sombra: false, seg: 6 });
      remates('piedra', 'z', 0, 24, -42.6, 7.3, 13, .8, .7, .8); remates('piedra', 'x', -41.6, -14.6, 24.6, 7.3, 14, .8, .7, .8);
      [[-42, -37], [-23, -14.2]].forEach(function (q) { caja('sillar', q[0], 0, -.4, q[1], .8, 0, { m: 1.6 }); caja('piedra', q[0], .8, -.46, q[1], .95, .06, { sombra: false, m: 1.6 }); H.muro(q[0], -.4, q[1], .1); });
      var tops = []; for (j = 0; j < 8; j++) { var a = (j + .5) * PI / 4, x = C[0] + Math.cos(a) * 11.7, z = C[1] + Math.sin(a) * 11.7; cil('sillar', x, 0, z, .3, .24, .4, 6, { sombra: false }); cil('hierro', x, .4, z, .09, .05, 4.9, 5, { sombra: false }); bola('copa', x, 5.45, z, .16, 0, { t: [1.7, 1.3, .5] }); H.muro(x - .13, z - .13, x + .13, z + .13); tops.push([x, 5.25, z]); }
      for (j = 0; j < 8; j++) ristra(tops[j], tops[(j + 1) % 8], 1.0, 9);
      // BARRACA: el camión de tómbola, con su mostrador de pelotas, exvotos y pequeñas vírgenes
      var M = marco('x+', 12, -39, 0), k;
      caja('cegado', -41.8, .9, 8, -39, 3.7, 16, { t: [.62, .5, .5] }); caja('hierro', -41.7, .5, 7.6, -39.1, .9, 18.3, { sombra: false }); caja('cegado', -41.7, .9, 16.1, -39.1, 3.0, 18.2, { t: [.75, .6, .58] }); caja('noche', -41.4, 1.9, 18.2, -39.4, 2.8, 18.26, { sombra: false }); chispa(-41.3, 1.3, 18.3, .1, [3, 2.4, 1.2]); chispa(-39.5, 1.3, 18.3, .1, [3, 2.4, 1.2]);
      [9.2, 10.6, 17.1].forEach(function (z) { pon('hierro', H.xf(new THREE.CylinderGeometry(.55, .55, .34, 10), -39.2, .55, z, 0, 0, PI / 2)); pon('copa', H.xf(new THREE.CylinderGeometry(.22, .22, .38, 8), -39.2, .55, z, 0, 0, PI / 2), .5, [1.4, 1.1, .6]); });
      M.b('noche', -3.6, 1.45, 0, 3.6, 3.35, .04, 3, [.45, .4, .55]); M.b('piedra', -3.8, 1.28, 0, 3.8, 1.45, .62, 1.6); M.b('lienzo', -3.8, .5, 0, 3.8, 1.28, .05, 1, [1.2, .5, .4]);
      for (k = 0; k < 3; k++) { M.b('piedra', -3.5, 1.85 + k * .5, .04, 3.5, 1.9 + k * .5, .34, 1); for (j = 0; j < 12; j++) { var x = -3.2 + j * .58 + (k % 2) * .2, y = 1.9 + k * .5, t = (j + k) % 3;
        if (t === 0) M.g('yeso', bolaG(.13, 1).translate(x, y + .13, .2), .4, (j + k) % 2 ? [1.9, .7, .5] : [1.8, 1.7, 1.5], true);
        else if (t === 1) { M.g('palida', faceta(new THREE.ConeGeometry(.1, .3, 6)).translate(x, y + .15, .2), .4, [1.9, 1.8, 1.65]); M.g('palida', bolaG(.04).translate(x, y + .32, .2), .3, [1.9, 1.7, 1.6]); M.g('copa', new THREE.TorusGeometry(.065, .012, 3, 7).translate(x, y + .33, .17), .3, [1.7, 1.3, .5]); }
        else M.g('palida', H.xf(new THREE.BoxGeometry(.06, .26, .06), x, y + .13, .2, 0, 0, (j % 2 ? .3 : -.3)), .3, [1.8, 1.4, 1.3]); } }
      for (j = 0; j < 12; j++) { var g = new THREE.BufferGeometry(), x0 = -4 + j * 8 / 12, x1 = x0 + 8 / 12; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([x0, 3.75, .05, x1, 3.75, .05, x1, 3.2, 1.8, x0, 3.75, .05, x1, 3.2, 1.8, x0, 3.2, 1.8, x0, 3.2, 1.8, x1, 3.2, 1.8, (x0 + x1) / 2, 2.92, 1.8]), 3)); g.computeVertexNormals(); M.g('lienzo', g, 1, j % 2 ? [1.7, .4, .3] : [1.6, 1.5, 1.3], true); var q = M.p((x0 + x1) / 2, 2.86, 1.8); bombilla(q[0], q[1], q[2]); }
      for (j = 0; j < 13; j++) { var q2 = M.p(-3.6 + j * .6, 1.52, .64); bombilla(q2[0], q2[1], q2[2], [3, 1.9, .6], .055); }
      rotulo(M, 5, 0, 4.5, .3, 3.6, .9); M.b('hierro', -1.6, 3.7, .3, -1.5, 4.05, .4); M.b('hierro', 1.5, 3.7, .3, 1.6, 4.05, .4); pantalla(M, 'ojo', -3.0, 4.5, .3, 1.3, 1.3); pantalla(M, 'via', 3.1, 4.45, .3, 1.7, 1.25);
      H.muro(-41.9, 7.5, -38.3, 18.4); foco(-37.2, 3.0, 12, [1.4, .65, .2], 9, 9);
      [[-16.2, 22.4], [-17.4, 22.9], [-16.4, 21.4]].forEach(function (q, j) { cajaR('tela', q[0], .4, q[1], .8, .8, .8, 0, j * .5, 0, { t: [.5, .4, .4] }); }); cajaR('tela', -16.5, 1.15, 22.5, .7, .7, .7, 0, .3, 0, { t: [.6, .45, .4] }); H.muro(-18, 20.9, -15.8, 23.4);
      banco(-39.6, 0, 22.4, 2.4, 'x'); banco(-16, 0, 1.4, 2.4, 'x'); farol(-40.6, 0, 1.2, CALIDO, 8); maceta(-41.1, 0, 20.4, 1.2, 4); dado(-19.4, 0, 3.4, .2, 1.2);
      function cortina(cara, a0, a1, c, y0, y1, col) { var n = Math.max(2, Math.round((a1 - a0) / .45)), g = new THREE.PlaneGeometry(a1 - a0, y1 - y0, n, 2), p = g.attributes.position, q; for (q = 0; q < p.count; q++) { var ix = q % (n + 1); p.setZ(q, (ix % 2 ? .26 : .04) + (Math.floor(q / (n + 1)) === 2 ? .06 * (ix % 3) : 0)); } g = faceta(g); pon('lienzo', cara === 'z-' ? H.xf(g, (a0 + a1) / 2, (y0 + y1) / 2, c, 0, PI, 0) : H.xf(g, c, (y0 + y1) / 2, (a0 + a1) / 2, 0, PI / 2, 0), 1, col, true); }
      var CC = [[2.0, .25, 1.4], [.25, .55, 2.0], [.2, 1.7, 1.5], [2.0, 1.6, .3]];
      for (j = 0; j < 9; j++) cortina('z-', -41.6 + j * 3.02, -41.6 + j * 3.02 + 2.9, 23.94, .2, 6.5, CC[j % 4]); caja('lienzo', -41.8, 6.3, 23.6, -14.4, 6.95, 23.98, { sombra: false, t: [2.1, 1.7, .3], puro: true });
      [[.2, 3.4, 0], [3.5, 7.2, 1], [18.8, 21.2, 2], [21.3, 23.7, 3]].forEach(function (q) { cortina('x+', q[0], q[1], -41.94, .2, 6.5, CC[q[2]]); }); caja('lienzo', -41.98, 6.3, .1, -41.6, 6.95, 23.8, { sombra: false, t: [2.1, 1.7, .3], puro: true });
      foco(C[0], 7, C[1], [.35, .4, .55], 15);
      // ESPONJA: un cubo que se repite dentro de sí (dos niveles); hundida un tercio, su túnel en cruz se atraviesa andando
      var s = 6 / 9, X0 = -33, Z0 = -8, a, b, c; function hueco(i, j, k) { return ((i % 3 === 1) + (j % 3 === 1) + (k % 3 === 1) >= 2) || ((Math.floor(i / 3) === 1) + (Math.floor(j / 3) === 1) + (Math.floor(k / 3) === 1) >= 2); }
      for (a = 0; a < 9; a++) for (b = 3; b < 9; b++) for (c = 0; c < 9; c++) { if (hueco(a, b, c)) continue; var g2 = new THREE.BoxGeometry(s, s, s); g2.translate(X0 + (a + .5) * s, -2 + (b + .5) * s, Z0 + (c + .5) * s); pon('losa', g2, 1.3333, (a + b + c) % 2 ? [1.05, 1.0, 1.0] : [.78, .78, .86]); }
      for (a = 0; a < 3; a++) for (b = 0; b < 3; b++) for (c = 0; c < 3; c++) { if ((a === 1) + (b === 1) + (c === 1) >= 2) continue; var g3 = new THREE.BoxGeometry(s, s, s); g3.translate(-31 + (a + .5) * s, 4 + (b + .5) * s, -6 + (c + .5) * s); pon('copa', g3, 1.3333, [1.4, 1.15, .6]); }
      caja('croma', -30.22, 6, -5.22, -29.78, 6.44, -4.78, { sombra: false, t: [1.9, 1.9, 1.9], m: .6 });
      [[-33, -8], [-29, -8], [-33, -4], [-29, -4]].forEach(function (q) { H.muro(q[0], q[1], q[0] + 2, q[1] + 2); OC.push([q[0], 0, q[1], q[0] + 2, 2, q[1] + 2]); OA.push([q[0], 0, q[1], q[0] + 2, 2, q[1] + 2]); }); OC.push([-33, 2, -8, -27, 4, -2]);
      foco(-30, 1.2, -5, [.9, .2, 1.0], 5.5, 1.3); farol(-36.2, 0, -10.2, CALIDO, 7); farol(-23.8, 0, -10.2, CALIDO, 7); banco(-30, 0, -10.3, 2.4, 'x');
    })();

    // ================= 8. LA CIUDAD LEJANA, EL ABISMO Y LAS CAÍDAS (sin sombras, teselado grueso) =================
    CERCA = false; SEG = 1e9;
    var OSC = [.95, .92, 1.0];
    function casa(x, y, z, w, h, d, k) { var g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y + h / 2, z); pon(k || 'ciudad', g, 0, OSC);
      for (var j = 0; j < 3; j++) { var s = rnd() < .5 ? -1 : 1, e = rnd() < .5, a = rr(-.35, .35), yy = y + h * rr(.25, .8), ww = Math.max(.7, Math.min(w, d) * .09); if (e) caja('faro', x + a * w - ww / 2, yy, z + s * (d / 2 + .06) - .05, x + a * w + ww / 2, yy + ww * 1.5, z + s * (d / 2 + .06) + .05, { m: 3, t: [7, 4.6, 2.2] }); else caja('faro', x + s * (w / 2 + .06) - .05, yy, z + a * d - ww / 2, x + s * (w / 2 + .06) + .05, yy + ww * 1.5, z + a * d + ww / 2, { m: 3, t: [7, 4.6, 2.2] }); } }
    function torreL(x, z, yb, h, w, remate) { var t = OSC;
      caja('torre', x - w / 2, yb, z - w / 2, x + w / 2, yb + h, z + w / 2, { m: w * .9, t: t }); caja('piedra', x - w / 2 - .5, yb + h, z - w / 2 - .5, x + w / 2 + .5, yb + h + .8, z + w / 2 + .5, { m: 6, t: [.7, .7, .75] });
      caja('torre', x - w * .36, yb + h + .8, z - w * .36, x + w * .36, yb + h + .8 + w * .9, z + w * .36, { m: w * .7, t: t });
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (q, j) { caja(j % 2 ? 'faro' : 'noche', x + q[0] * w * .365 - (q[0] ? .1 : w * .12), yb + h + .8 + w * .25, z + q[1] * w * .365 - (q[1] ? .1 : w * .12), x + q[0] * w * .365 + (q[0] ? .1 : w * .12), yb + h + .8 + w * .7, z + q[1] * w * .365 + (q[1] ? .1 : w * .12), { m: 4, t: j % 2 ? [7, 4.6, 2.2] : [.7, .75, 1.3] }); });
      torreF(x, yb + h + .8 + w * .9, z, w * .56, w >= 10 ? 2 : 1, remate);
    }
    // remate autosimilar: cuerpo con cuatro torrecillas en las esquinas y otro cuerpo igual, menor, encima
    function torreF(x, y, z, w, n, remate) { var h = w * 1.2;
      caja('torre', x - w / 2, y, z - w / 2, x + w / 2, y + h, z + w / 2, { m: w * .9, t: OSC }); caja('piedra', x - w * .58, y + h, z - w * .58, x + w * .58, y + h + w * .08, z + w * .58, { m: 6, t: [.7, .7, .75] });
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { var cx = x + q[0] * w * .62, cz = z + q[1] * w * .62, cw = w * .26; caja('torre', cx - cw / 2, y - h * .25, cz - cw / 2, cx + cw / 2, y + h * .8, cz + cw / 2, { m: w * .5, t: OSC }); pon('cegado', H.xf(faceta(new THREE.ConeGeometry(cw * .66, cw * 2.4, 4)), cx, y + h * .8 + cw * 1.2, cz, 0, PI / 4, 0), w * .5, [.5, .5, .6]); });
      if (n > 0) torreF(x, y + h + w * .08, z, w * .6, n - 1, remate);
      else if (remate === 'cupula') { var g = faceta(new THREE.SphereGeometry(w * .46, 8, 4, 0, PI * 2, 0, PI / 2)); g.scale(1, 1.3, 1); g.translate(x, y + h + w * .08, z); pon('cegado', g, w * .6, [.6, .5, .55]); bola('copa', x, y + h + w * .8, z, w * .1, 0, { t: [1.7, 1.3, .5] }); }
      else { pon('cegado', H.xf(faceta(new THREE.ConeGeometry(w * .5, w * 1.9, 4)), x, y + h + w * 1.03, z, 0, PI / 4, 0), w * .6, [.5, .5, .6]); bola('copa', x, y + h + w * 2.05, z, w * .08, 0, { t: [1.7, 1.3, .5] }); }
    }
    function risco(x0, z0, x1, z1, yt) { caja('roca', x0, yt - 26, z0, x1, yt, z1, { m: 22 }); caja('estrato', x0 + 2, -190, z0 + 2, x1 - 2, yt - 26, z1 - 2, { m: 60 }); caja('piedra', x0 - .6, yt, z0 - .6, x1 + .6, yt + 1.2, z1 + .6, { m: 9, t: [.7, .7, .75] }); }
    // --- gran viaducto de dos órdenes al norte, tras el Cruasilo y el pomo
    arcada('viaducto', 'x', -83.6, 136.4, -84, -130, { n: 4, pilar: 9, g: 7, hs: 139, ht: 168, sinClave: true, m: 14, m2: 9, esc: 7, cs: 10, t: [.95, .9, 1], t2: [.7, .7, .75] });
    arcada('viaducto', 'x', -83.6, 136.4, -84, 39.8, { n: 16, pilar: 2.6, g: 5.4, hs: 6, ht: 13.5, sinClave: true, m: 9, m2: 9, esc: 3, cs: 6, t: [1, .95, 1], t2: [.7, .7, .75] });
    [-79, -26.4, 26.4, 79.2, 132].forEach(function (x, j) { torreL(x, -84, 55, 8 + (j % 2) * 7, 6.5, j % 2 ? 'aguja' : 'cupula'); });
    for (i = 0; i < 9; i++) casa(-62 + i * 21 + rr(-4, 4), 55.1, -84, rr(5, 9), rr(3, 7), 5, i % 2 ? 'ciudad' : 'ciudad2');
    cascada('z+', 52.8, -80.3, 9, 9, -150, 0); cascada('z+', -53, -80.3, 6, 9, -150, 0);
    // --- riscos del este (frente al mirador), con ciudad en gradas y cascadas
    risco(60, -100, 150, 46, 7); risco(72, -80, 150, 30, 17); risco(88, -60, 150, 10, 28);
    for (i = 0; i < 16; i++) { var gz = -90 + i * 8.4; casa(64 + rr(0, 3), 8.2, gz, rr(5, 8), rr(4, 10), rr(5, 8), i % 3 ? 'ciudad' : 'ciudad2'); if (i % 2) casa(76 + rr(0, 4), 18.2, gz * .8, rr(6, 9), rr(5, 12), rr(6, 9), i % 4 === 1 ? 'ciudad2' : 'ciudad'); if (i % 3 === 0) casa(92 + rr(0, 4), 29.2, gz * .5 - 20, rr(7, 10), rr(8, 16), rr(7, 10), 'ciudad'); }
    arcada('viaducto', 'z', -52, 4, 61.5, 8.2, { n: 7, pilar: 1.8, g: 2.4, hs: 5.5, ht: 10, sinClave: true, m: 8, m2: 6, esc: 2.4, t: [1, .95, 1], t2: [.7, .7, .75] });
    torreL(66, 20, 8.2, 24, 8, 'cupula'); torreL(70, -66, 8.2, 30, 7, 'aguja'); torreL(84, -18, 18.2, 22, 9, 'cupula'); torreL(100, -44, 29, 26, 8, 'aguja');
    cascada('x-', -22, 59.8, 7, 7.6, -150, 0); cascada('x-', 31, 59.8, 4.5, 7.6, -150, 0); cascada('x-', -72, 59.8, 10, 7.6, -150, 0);
    caja('sombra', 59.9, 1, -27, 60.05, 7.2, -17, { m: 6 }); caja('sombra', 59.9, 2.5, 28, 60.05, 7.2, 34, { m: 6 });
    for (i = 0; i < 12; i++) pon('copa', H.xf(faceta(new THREE.ConeGeometry(4.2, 8, 4)), 62.5, 12.2, -96 + i * 12.4, 0, PI / 4, 0), 6, [1.5, 1.25, .6]);
    // --- riscos del oeste y torre exenta que sale del abismo
    risco(-150, -110, -58, 60, 12); risco(-150, -70, -74, 40, 24);
    for (i = 0; i < 14; i++) { var gz2 = -100 + i * 11; casa(-62 - rr(0, 3), 13.2, gz2, rr(5, 8), rr(5, 13), rr(6, 9), i % 2 ? 'ciudad' : 'ciudad2'); if (i % 2) casa(-80 - rr(0, 5), 25.2, gz2 * .6 - 10, rr(7, 10), rr(6, 14), rr(7, 10), 'ciudad'); }
    torreL(-64, -34, 13.2, 26, 8, 'cupula'); torreL(-70, 12, 13.2, 18, 7, 'aguja'); torreL(-90, -52, 25, 30, 9, 'aguja');
    cascada('x+', -64, -57.8, 8, 12.6, -150, 0); cascada('x+', -8, -57.8, 5, 12.6, -150, 0);
    pon('roca', H.xf(faceta(new THREE.CylinderGeometry(6, 4, 180, 7, 3)), -40, -92, -4, 0, .2, 0), 14); torreL(-40, -4, -2, 20, 7.5, 'cupula');
    arcada('viaducto', 'x', -57.8, -43, -4, -12, { n: 1, pilar: 1.6, g: 2.2, hs: 14, ht: 22.6, sinClave: true, m: 8, m2: 6, esc: 2, t: [1, .95, 1], t2: [.7, .7, .75] });
    // --- telón del norte, tras el viaducto
    risco(-190, -190, 190, -128, 22);
    for (i = 0; i < 18; i++) casa(-170 + i * 20 + rr(-3, 3), 23.2, -130 - rr(0, 4), rr(14, 20), rr(10, 26), rr(8, 12), i % 2 ? 'ciudad' : 'ciudad2');
    torreL(60, -140, 23, 44, 16, 'cupula'); torreL(-70, -138, 23, 36, 11, 'aguja'); torreL(10, -150, 23, 30, 12, 'cupula'); torreL(120, -136, 23, 30, 10, 'aguja');
    cascada('z+', 92, -127.8, 16, 22.6, -150, 0); cascada('z+', -110, -127.8, 12, 22.6, -150, 0);
    // --- tejados y torres al sur y al oeste, para que no haya vacío al girarse
    casa(-6, 0, 33, 14, 15, 12, 'ciudad'); casa(8, 0, 36, 11, 20, 12, 'ciudad2'); casa(-20, 0, 36, 12, 18, 14, 'ciudad2'); casa(27, 4, 32, 13, 12, 12, 'ciudad');
    torreL(-2, 40, 0, 26, 7, 'aguja'); torreL(-50, 30, 0, 21, 7, 'cupula'); torreL(30, 40, 0, 24, 8, 'cupula'); torreL(-49, 4, 0, 17, 6, 'aguja');
    caja('roca', -40, -190, 24, 46, -.5, 60, { m: 22 }); caja('roca', -58, -190, 1.6, -14.2, -.5, 60, { m: 22 }); casa(-50, 0, 16, 10, 12, 14, 'ciudad'); casa(-30, 0, 32, 14, 13, 10, 'ciudad2');

    // ================= 8b. ATREZO EN CARTELES: abarrotado, flotante y sin lógica de escala (se orientan a la cámara; una sola malla) =================
    var CARTELES = [];
    function cartel(n, x, y, z, s, flota) { var j = ATL.indexOf(n); if (j < 0) j = ATL.indexOf('R:' + n); if (j < 0) return; CARTELES.push({ j: j, x: x, y: y, z: z, s: s, f: flota || 0, fase: CARTELES.length * 1.3 }); }
    function monton(n, x0, x1, y0, y1, z0, z1, s0, s1, lista) { for (var q = 0; q < n; q++) { var k = lista ? lista[Math.floor(rnd() * lista.length)] : ATL[Math.floor(rnd() * ATL.length)], s = s0 + (s1 - s0) * rnd() * rnd(); cartel(k, rr(x0, x1), rr(y0, y1), rr(z0, z1), s, .12 + rnd() * .25); } }
    var COLG = ['obj_jaula', 'obj_campana', 'obj_candelero', 'obj_esfera', 'obj_corazon', 'obj_cuentas', 'V:vid_azul', 'V:vid_santos', 'V:vid_piscis', 'V:vid_rey', 'R:cara_dag_viejo', 'R:cara_cdv', 'R:cara_maniqui_c', 'R:cara_fayum_anciana', 'obj_reloj', 'ojo_fayum', 'ojo_maniqui', 'obj_piscis'];
    var ESTAT = ['cara_busto', 'cara_terracota', 'cara_messerschmidt', 'cara_rey', 'cara_momia', 'cara_maniqui_a'];
    monton(22, -19, -5, 3.2, 23, -29, -23.5, .8, 3.6, COLG); cartel('cara_busto', -16.2, 0, -27.6, 2.8); cartel('cara_terracota', -18.6, 0, -24.2, 1.6); cartel('obj_rosa', -15.2, .55, -29.3, 1.3); cartel('obj_yunque', -6.3, 0, -26.4, 1.1);
    monton(14, -3, 15, 2.5, 17, -41, -31, .9, 4.2, COLG.concat(['obj_cerradura', 'obj_aldaba', 'obj_cerradura'])); cartel('obj_cerradura', 1.2, 0, -31.2, 1.5);
    monton(12, -11, 11, 4.6, 9.5, 4, 20, .7, 2.3, COLG); [-10.1, -2, 2, 6.1, 10.1].forEach(function (x, q) { cartel(ATL[34 + q % 4], x, 6.0, 23.5, 1.25); }); cartel('cara_messerschmidt', -11.6, 0, 22.7, 2.2); cartel('obj_buho', 12.2, 1.6, 6.9, .8); cartel('obj_zapato', 3.6, 0, 16.2, .5); cartel('obj_reloj_tripas', 4.4, 3.3, 5.6, 1.0, .1);
    for (i = 0; i < 34; i++) { var tx = rr(-41, -15), tz = rr(1, 23), ty = rr(2.6, 9.5); if (Math.hypot(tx + 28.5, tz - 12) < 10.5 && ty < 4.6) ty += 3.2; var tn = COLG.concat(ESTAT, ['obj_dentadura', 'obj_ojo_cera', 'obj_brazo', 'mano_rey', 'mano_relicario', 'obj_dado', 'obj_peto'])[Math.floor(rnd() * 31)]; cartel(tn, tx, ty, tz, .7 + 2.6 * rnd() * rnd(), .15 + rnd() * .3); }
    cartel('cara_rey', -40.4, 0, 3.2, 3.2); cartel('cara_maniqui_a', -15.6, 0, 19.2, 2.4); cartel('obj_rosa', -40.6, 0, 22.9, 1.8); cartel('cara_momia', -15.4, 0, 3.6, 1.8);
    monton(6, -36, -24, 4.4, 9, -10, -1, .8, 2.2, COLG); monton(10, 22, 33, 6.6, 10.5, 4, 22, .6, 1.9, COLG); cartel('cara_terracota', 32.6, 4, 21.4, 1.9); cartel('obj_buho', 21.3, 5.7, 14.2, .7);
    monton(8, -19.75, -19.7, 1.6, 5.8, -29.2, -17.4, .5, 1.1, ['mano_rey', 'mano_relicario', 'obj_brazo', 'obj_corazon', 'ojo_fayum', 'obj_dentadura', 'obj_ojo_cera', 'obj_relicario']);
    monton(6, 14.2, 16.6, -.6, 3.5, -10.4, -3.6, .6, 1.5, COLG); cartel('obj_rosa', 4.5, -1.95, -4.3, 1.1);
    for (i = 0; i < 14; i++) cartel(ESTAT[i % 3], -72 + i * 14.6, 53.3, -84, 7.5);                                                                  // hilera de estatuas en el horizonte, sobre el viaducto
    H.nivelAtrezo = CARTELES.map(function (c) { return { pos: [c.x, c.y, c.z], tam: c.s, tex: 'lb_' + ATL[c.j].replace(/^.:/, ''), flota: c.f }; });

    // ================= 9. COCCIÓN: luz de vértice + sombras del sol + oclusión de contacto + hundimiento del abismo =================
    var sd = H.luz.sol.dir, sl = Math.hypot(sd[0], sd[1], sd[2]), dx = sd[0] / sl, dy = sd[1] / sl, dz = sd[2] / sl, sc = H.luz.sol.color, ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    var OCG = OC.filter(function (b) { return (b[3] - b[0]) * (b[4] - b[1]) + (b[5] - b[2]) * (b[4] - b[1]) > .25; });
    function tapado(x, y, z) { for (var i = 0; i < OCG.length; i++) { var b = OCG[i], a = (b[0] - x) * ix, c = (b[3] - x) * ix, q, tn = a < c ? a : c, tf = a < c ? c : a; a = (b[1] - y) * iy; c = (b[4] - y) * iy; if (a > c) { q = a; a = c; c = q; } if (a > tn) tn = a; if (c < tf) tf = c; if (tn > tf) continue;
      a = (b[2] - z) * iz; c = (b[5] - z) * iz; if (a > c) { q = a; a = c; c = q; } if (a > tn) tn = a; if (c < tf) tf = c; if (tf > tn && tf > .03) return true; } return false; }
    var CEL = 3, GX0 = -30, GZ0 = -66, GW = 24, GH = 32, REJ = []; for (i = 0; i < GW * GH; i++) REJ.push([]);
    OA.forEach(function (b) { var a0 = Math.max(0, Math.floor((b[0] - .5 - GX0) / CEL)), a1 = Math.min(GW - 1, Math.floor((b[3] + .5 - GX0) / CEL)), c0 = Math.max(0, Math.floor((b[2] - .5 - GZ0) / CEL)), c1 = Math.min(GH - 1, Math.floor((b[5] + .5 - GZ0) / CEL)), a, c; for (a = a0; a <= a1; a++) for (c = c0; c <= c1; c++) REJ[c * GW + a].push(b); });
    function contacto(x, y, z) { var a = Math.floor((x - GX0) / CEL), c = Math.floor((z - GZ0) / CEL); if (a < 0 || c < 0 || a >= GW || c >= GH) return 1; var L = REJ[c * GW + a], m = .4, i; for (i = 0; i < L.length; i++) { var b = L[i], ex = Math.max(b[0] - x, 0, x - b[3]), ey = Math.max(b[1] - y, 0, y - b[4]), ez = Math.max(b[2] - z, 0, z - b[5]), d = Math.sqrt(ex * ex + ey * ey + ez * ez); if (d < m) m = d; } return m >= .38 ? 1 : .32 + .68 * m / .38; }
    // paleta por zona: [sombra, luz]. Las sombras son colores oscuros, no negro; la trama la pone la pantalla.
    var AMB = .5, SOLK = .62, ABI = [.07, .11, .42];
    var ZONAS = { ter: [[.2, .3, .56], [1.25, 1.15, .88]], cru: [[.32, .1, .5], [1.25, .55, 1.05]], abi: [[.08, .16, .5], [.6, 1.2, 1.05]], pla: [[.1, .4, .2], [.95, 1.3, .35]], mir: [[.45, .2, .36], [1.3, 1.05, .75]] }, ZT = [[[.25, .15, .7], [1.3, .4, 1.1]], [[.05, .4, .45], [.5, 1.3, 1.1]], [[.6, .1, .15], [1.35, 1.15, .3]], [[.35, .1, .5], [1.3, .7, .9]]];
    function zona(x, y, z) { if (y > -1.5 && x < -14.15 && x > -44 && z > -11.6 && z < 25.5) return ZT[((Math.floor((x + 60) / 5) + Math.floor((z + 60) / 5)) % 4 + 4) % 4];
      if (x > -21.6 && x < 3 && z < -15.6 && z > -63 && y > -12) return ZONAS.cru; if (x > 2.5 && x < 17.5 && z > -11.6 && z < 1.99 && y < -.6 && y > -11) return ZONAS.pla;
      if (x > 20.7 && x < 35.5 && z > -9.6 && z < 25.6 && y > -11) return ZONAS.mir; if (x > -14.4 && x < 21.8 && z > -16.5 && z < 25.6 && y > -11) return ZONAS.ter; return ZONAS.abi; }
    function cuece(g, cerca) {
      var tin = g.attributes.color.array.slice(); H.cocer(g);
      var p = g.attributes.position.array, n = g.attributes.normal.array, c = g.attributes.color.array, N = p.length / 3, i, j;
      for (i = 0; i < N; i++) { j = i * 3; var x = p[j], y = p[j + 1], z = p[j + 2], nx = n[j], ny = n[j + 1], nz = n[j + 2], nd = nx * dx + ny * dy + nz * dz; if (nd < 0) nd = 0;
        var base = AMB + SOLK * nd, fr = c[j] - base * tin[j], fg = c[j + 1] - base * tin[j + 1], fb = c[j + 2] - base * tin[j + 2], L = base, k = 1;
        if (cerca) { if (nd > .01 && tapado(x + nx * .07 + dx * .05, y + ny * .07 + dy * .05, z + nz * .07 + dz * .05)) L = AMB + SOLK * nd * .06; k = contacto(x + nx * .4, y + ny * .4, z + nz * .4); L *= k; }
        var Z = zona(x, y, z), u = (L - .28) / .84; u = u < 0 ? 0 : u > 1.12 ? 1.12 : u;
        var r = (Z[0][0] + (Z[1][0] - Z[0][0]) * u) * tin[j] + fr * k, v = (Z[0][1] + (Z[1][1] - Z[0][1]) * u) * tin[j + 1] + fg * k, bb = (Z[0][2] + (Z[1][2] - Z[0][2]) * u) * tin[j + 2] + fb * k;
        if (y < -1.5) { var f = Math.max(0, 1 + (y + 1.5) / 80), m = (tin[j] + tin[j + 1] + tin[j + 2]) / 3; r = ABI[0] * m + (r - ABI[0] * m) * f; v = ABI[1] * m + (v - ABI[1] * m) * f; bb = ABI[2] * m + (bb - ABI[2] * m) * f; }
        c[j] = r; c[j + 1] = v; c[j + 2] = bb;
      }
      return tin;
    }
    // luces que tiemblan: cada malla guarda, por vértice afectado, lo que aporta cada foco tembloroso
    var TEMBLORES = [];
    function tiemblan(g, tin, N) {
      var p = g.attributes.position.array, n = g.attributes.normal.array, col = g.attributes.color, idx = [], cu = [], fo = [], i, j, q;
      for (q = 0; q < TIEMBLA.length; q++) { var f = TIEMBLA[q], R = f.radio, fx = f.pos[0], fy = f.pos[1], fz = f.pos[2];
        for (i = 0; i < N; i++) { j = i * 3; var ex = fx - p[j], ey = fy - p[j + 1], ez = fz - p[j + 2]; if (ex > R || ex < -R || ez > R || ez < -R || ey > R || ey < -R) continue; var dd = Math.sqrt(ex * ex + ey * ey + ez * ez), a = 1 - dd / R; if (a <= .06) continue; a *= a; a *= .35 + .65 * Math.max(0, (n[j] * ex + n[j + 1] * ey + n[j + 2] * ez) / (dd || 1)); if (a < .03) continue;
          idx.push(i); fo.push(q); cu.push(f.color[0] * a * tin[j], f.color[1] * a * tin[j + 1], f.color[2] * a * tin[j + 2]); } }
      if (idx.length) TEMBLORES.push({ col: col, base: col.array.slice(), idx: new Uint32Array(idx), fo: new Uint8Array(fo), cu: new Float32Array(cu) });
    }
    var MATS = {}, OPC = { croma: { brillo: 1.5, tinte: [.5, 1.3, 1.25] }, pomo: { tex: 'nv_palida', brillo: 1.1 }, vidrio: { tex: 'nv_dado', plano: false, brillo: 1.3 }, charco: { tex: 'nv_agua', mover: [.012, .02], brillo: 1.3 }, brasa: { brillo: 1.2 }, faro: { brillo: 1.25 }, hierro: { brillo: 5 }, sombra: { brillo: 3.2 }, noche: { brillo: 1.5 },
      rotulo: { tex: 'nv_rotulos', brillo: 1.2 }, estrato: { brillo: 1.4 }, roca: { brillo: 1.3 }, metal: { brillo: 1.25 }, dado: { brillo: 1.15 } };
    var nM = 0, nT = 0;
    function cuenta(m) { nM++; nT += m.geometry.attributes.position.count / 3; return m; }
    Object.keys(B).forEach(function (k) {
      var o = OPC[k] || {}, cer = B[k].filter(function (g) { return !g.userData.lejos; }), lej = B[k].filter(function (g) { return g.userData.lejos; }), partes = [], tin = null, N = 0;
      if (k === 'vidrio') partes = B[k]; else { if (cer.length) { var gc = H.fundir(cer); tin = cuece(gc, true); N = gc.attributes.position.count; partes.push(gc); } if (lej.length) { var gl = H.fundir(lej); cuece(gl, false); partes.push(gl); } }
      var g = partes.length === 1 && k !== 'vidrio' ? partes[0] : H.fundir(partes), m = H.mat(o.tex || 'nv_' + k, o); if (k === 'charco') { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; }
      cuenta(H.malla(g, m)); MATS[k] = m; if (tin) tiemblan(g, tin, N);
    });
    // agua de las cascadas: color a mano (clara arriba, negra abajo), textura que cae
    cuenta(H.malla(H.fundir(AGUA), H.mat('nv_agua', { mover: [-.5, 0], brillo: 1.5 })));
    // linternas y llamas: brillo que tiembla
    var mLlama = H.mat('nv_faro', { brillo: 1.2 }); cuenta(H.malla(H.fundir(LLAMAS.map(function (x) { return H.uvMundo(x, .5); })), mLlama));

    // ================= 10. PIEZAS ANIMADAS =================
    function suelta(lista, mat, pivote) { var g = H.fundir(lista); cuece(g, false); g.translate(-pivote[0], -pivote[1], -pivote[2]); var m = cuenta(H.malla(g, mat)); m.position.fromArray(pivote); return m; }
    // --- tubos del órgano del Cruasilo: malla aparte que tiembla y late
    var mTubo = H.mat('nv_metal', { brillo: 1.3 }), TUB = (function () { var g = H.fundir(TUBOS); cuece(g, false); return cuenta(H.malla(g, mTubo)); })();
    // --- nubes que salen de dentro del Cruasilo: bultos facetados que suben, engordan y se deshacen
    var NUBES = NUBES_EN.map(function (o, q) { var gs = [], j; for (j = 0; j < 7; j++) { var b = bolaG(rr(.7, 1.5), 1, [1.5, .55, 1.2]); b.translate(rr(-1.8, 1.8), rr(-.4, .4), rr(-1.2, 1.2)); gs.push(b); }
      var g = H.fundir(gs), p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3), u = g.attributes.uv; for (j = 0; j < p.count; j++) { var l = .2 + .22 * Math.max(0, n.getY(j)) + .5 * Math.max(0, n.getX(j) * dx + n.getY(j) * dy + n.getZ(j) * dz), v = .2 * Math.max(0, -n.getY(j)); c[j * 3] = .75 + l * .75 + v * .4; c[j * 3 + 1] = .6 + l * .8; c[j * 3 + 2] = .9 + l * .7; u.setXY(j, p.getX(j) * .12, .8 + p.getY(j) * .03); }
      g.setAttribute('color', new THREE.BufferAttribute(c, 3)); var m = cuenta(H.malla(g, H.mat('nv_cielo', { brillo: 1 }))); return { m: m, o: o, fase: q * .37 }; });
    // --- randomizador mayor: dado de veinte caras que flota y gira dentro de su aro
    var RD = (function () { var c = [2.6, 2.05, 13.6], d = tinta(H.xf(faceta(new THREE.IcosahedronGeometry(.46, 0)), c[0], c[1], c[2]), [1.5, 1.45, 1.45]);
      return { dado: suelta([d], H.mat('nv_dado', { brillo: 1.3 }), c) }; })();
    // --- volante del motor del Cruasilo
    var VOL = (function () { var c = [-9.3, 1.15, -28.56], g = H.xf(new THREE.CylinderGeometry(.66, .66, .14, 12), c[0], c[1], c[2], PI / 2, 0, 0), u = g.attributes.uv, p = g.attributes.position, j; for (j = 0; j < u.count; j++) u.setXY(j, .5 + (p.getX(j) - c[0]) / 1.42, .47 + (p.getY(j) - c[1]) / 1.42);
      var eje = prep('copa', H.xf(new THREE.CylinderGeometry(.08, .08, .5, 6), c[0], c[1], c[2] - .2, PI / 2, 0, 0), .5, [.6, .6, .7]); return suelta([tinta(g, [1.5, 1.25, .8]), eje], H.mat('nv_copa', { brillo: 1.1 }), c); })();
    // --- agujas del antirreloj
    var AGU = (function () { var mk = function (w, col) { var g = new THREE.BoxGeometry(w, 1, .02).toNonIndexed(); g.translate(0, .5, 0); H.uvMundo(g, .5); tinta(g, col, true); var m = cuenta(H.malla(g, H.mat('nv_hierro', { brillo: 3 }))); m.position.set(4.4, 2.6, 5.685); return m; }; return [mk(.05, [1, 1, 1.3]), mk(.035, [3, .8, .5])]; })();
    // --- exvotos colgados del relicario: corazones, miembros diminutos, aureolas
    var EXV = (function () { var M = RELI, G = new THREE.Group(), cz = .3, cor = [], met = [], j, piv = M.p(0, 5.75, cz); esc.add(G); G.position.fromArray(piv);
      for (j = 0; j < 13; j++) { var x = -1.45 + j * .24 + (j % 2) * .03, top = 3.8 + Math.sqrt(Math.max(0, 1.7 * 1.7 - x * x)) - .08, l = .7 + ((j * 7) % 5) * .32, y = top - l, z = cz + ((j * 3) % 4 - 1.5) * .09, tipo = j % 4;
        met.push(prep('palida', M.x(new THREE.BoxGeometry(.012, l, .012).translate(x, top - l / 2, z)), .5, [.5, .4, .4]));
        if (tipo === 0 || tipo === 2) { var g = new THREE.PlaneGeometry(.26, .26).toNonIndexed(), u = g.attributes.uv, q; for (q = 0; q < u.count; q++) { u.setXY(q, .04 + u.getX(q) * .36, .62 + u.getY(q) * .36); g.attributes.normal.setXYZ(q, 0, .5, .86); } g.rotateZ(PI / 4); g.translate(x, y - .12, z); met.push(tinta(M.x(g), [2.6, .5, .35], true)); }
        else if (tipo === 1) { met.push(prep('palida', M.x(H.xf(new THREE.BoxGeometry(.07, .3, .07), x, y - .15, z, 0, j, .15)), .5, [1.5, 1.2, 1.1])); met.push(prep('palida', M.x(H.xf(new THREE.BoxGeometry(.09, .06, .14), x, y - .32, z + .03, 0, j, 0)), .5, [1.5, 1.2, 1.1])); }
        else { met.push(prep('palida', M.x(new THREE.TorusGeometry(.09, .018, 4, 10).translate(x, y - .09, z)), .4, [1.9, 1.5, .5], true)); met.push(prep('palida', M.x(H.xf(new THREE.BoxGeometry(.06, .22, .06), x, y - .28, z, .2, j, 0)), .3, [1.5, 1.15, 1.05])); }
      }
      var b = H.fundir(met); cuece(b, false); b.translate(-piv[0], -piv[1], -piv[2]);
      cuenta(H.malla(b, H.mat('nv_palida', { brillo: 1.2 }), G)); return G; })();
    // --- bancal de los cristos: suelo en malla aparte, que recibe la luz de los drones que rondan la cosecha
    var BAN = (function () { var g = new THREE.PlaneGeometry(14, 8, 20, 12); g.rotateX(-PI / 2); g.translate(10, -2.5, -7); g = prep('ladrillo', g, 2.6, [.75, .72, .78]); cuece(g, true); cuenta(H.malla(g, H.mat('nv_ladrillo'))); return { col: g.attributes.color, base: g.attributes.color.array.slice(), pos: g.attributes.position.array }; })();
    function pinta(g, t, emis) { g = g.index ? g.toNonIndexed() : g; if (!g.attributes.normal) g.computeVertexNormals(); H.uvMundo(g, .8); var n = g.attributes.normal, c = new Float32Array(n.count * 3), j; for (j = 0; j < n.count; j++) { var l = emis ? 1 : .3 + .25 * Math.max(0, n.getY(j)) + .75 * Math.max(0, n.getX(j) * dx + n.getY(j) * dy + n.getZ(j) * dz); c[j * 3] = t[0] * l * (emis ? 1 : 1.1); c[j * 3 + 1] = t[1] * l; c[j * 3 + 2] = t[2] * l * (emis ? 1 : 1.05); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }
    function dronG(x, y, z, s, luz) { var gs = [], N = [.22, .22, .26], q; gs.push(pinta(new THREE.BoxGeometry(.5 * s, .12 * s, .34 * s).translate(x, y, z), N));
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { gs.push(pinta(barraG([x, y, z], [x + q[0] * .42 * s, y + .05 * s, z + q[1] * .36 * s], .035 * s), N)); gs.push(pinta(new THREE.CylinderGeometry(.2 * s, .2 * s, .012, 7).translate(x + q[0] * .42 * s, y + .1 * s, z + q[1] * .36 * s), [.5, .5, .55])); });
      gs.push(pinta(new THREE.OctahedronGeometry(.075 * s).translate(x, y - .11 * s, z), luz, true)); return gs; }
    // virgen colgada de su dron: manto cónico pálido, cabeza, aureola de latón. Imagen solemne.
    function virgenDronG(x, y, z, s) { var gs = dronG(x, y, z, s, [.5, 3.2, 1.4]), P = [1.25, 1.18, 1.08];
      gs.push(pinta(barraG([x - .1 * s, y, z], [x - .04 * s, y - .62 * s, z], .012 * s), [.3, .3, .3])); gs.push(pinta(barraG([x + .1 * s, y, z], [x + .04 * s, y - .62 * s, z], .012 * s), [.3, .3, .3]));
      gs.push(pinta(faceta(new THREE.ConeGeometry(.34 * s, .95 * s, 7, 2)).translate(x, y - 1.28 * s, z), P)); gs.push(pinta(bolaG(.1 * s, 1).translate(x, y - .78 * s, z), [1.3, 1.15, 1.05]));
      gs.push(pinta(faceta(new THREE.ConeGeometry(.2 * s, .3 * s, 7)).translate(x, y - .8 * s, z - .02 * s), [.75, .72, .8])); gs.push(pinta(new THREE.TorusGeometry(.2 * s, .022 * s, 4, 12).translate(x, y - .76 * s, z - .06 * s), [1.9, 1.3, .45])); gs.push(pinta(new THREE.CylinderGeometry(.36 * s, .38 * s, .05 * s, 7).translate(x, y - 1.78 * s, z), [1.5, 1.05, .4]));
      return gs; }
    var mDron = H.mat('nv_palida', { brillo: 1.15 });
    // drones luminosos que rondan la cosecha: una sola malla que gira despacio; su luz se pinta en el suelo del bancal
    var DRC = [[3.2, 0, 1.9], [5.6, 1.3, 2.6], [4.4, 2.6, 1.5], [6.2, 3.9, 2.2], [2.2, 5.1, 2.9]], DRM = (function () { var gs = []; DRC.forEach(function (d) { gs = gs.concat(dronG(Math.cos(d[1]) * d[0], d[2], Math.sin(d[1]) * d[0] * .55, .7, [3.2, 2.2, .8])); }); var m = cuenta(H.malla(H.fundir(gs), mDron)); m.position.set(9.5, -2.5, -7.2); return m; })();
    // procesiones de vírgenes transportadas por drones, a dos alturas: mallas que avanzan y se repiten sin costura
    var PROC = [[-50, 16, 36, 8, 1.9, .8], [-8.5, 12.6, 44, 6, 1.5, -.6]].map(function (q) { var gs = [], j; for (j = 0; j < q[3]; j++) gs = gs.concat(virgenDronG((j - q[3] / 2) * q[2], (j % 3) * 1.4, ((j * 7) % 5 - 2) * 1.6, q[4])); var m = cuenta(H.malla(H.fundir(gs), mDron)); m.position.set(0, q[1], q[0]); m.frustumCulled = false; return { m: m, d: q[2], v: q[5], y: q[1] }; });
    // dron con virgen a baja altura en el bancal (H.sitios.dron_virgen): se puede hablar con él
    var DRV = (function () { var m = cuenta(H.malla(H.fundir(virgenDronG(0, 0, 0, 1.0)), mDron)); m.position.set(15.4, -2.5 + 2.3, -6.2); m.rotation.y = -1.1; return m; })();
    var CART = (function () { var n = CARTELES.length, g = new THREE.BufferGeometry(), P = new Float32Array(n * 18), U = new Float32Array(n * 12), C = new Float32Array(n * 18).fill(1.12), q, e = .5 / ACEL;
      CARTELES.forEach(function (c, i) { var u0 = (c.j % ACOL) / ACOL + e / ACOL * 2, u1 = (c.j % ACOL + 1) / ACOL - e / ACOL * 2, v1 = 1 - Math.floor(c.j / ACOL) / AFIL - e / AFIL * 2, v0 = 1 - (Math.floor(c.j / ACOL) + 1) / AFIL + e / AFIL * 2; U.set([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1], i * 12); });
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 18), 3));
      var m = cuenta(H.malla(g, H.mat('nv_atlas', { corte: .5 }))); m.frustumCulled = false; return g.attributes.position; })();
    var mBomb = H.mat('nv_faro', { mover: [.45, 0], brillo: 1.7 }); cuenta(H.malla(H.fundir(BOMB), mBomb));
    var PANT = ['ojo', 'via'].map(function (k) { var m = H.mat('nv_anim_' + k, { brillo: 1.25 }); cuenta(H.malla(H.fundir(ANIMG[k]), m)); return m; });
    var TOM = (function () { var g = new THREE.PlaneGeometry(27.8, 24, 28, 24); g.rotateX(-PI / 2); g.translate(-28.1, 0, 12); g = prep('damero', g, 2); cuece(g, true); cuenta(H.malla(g, H.mat('nv_damero'))); return { col: g.attributes.color, base: g.attributes.color.array.slice(), pos: g.attributes.position.array }; })();
    // --- cuerdas tendidas con banderolas: cada guirnalda se mece entera alrededor de su cuerda
    var COLB = [[1.6, .45, .3], [1.35, 1.3, 1.2], [.55, .55, .6], [1.6, .45, .3], [1.2, 1.15, 1.0], [.9, .45, .3]], mTela = H.mat('nv_lienzo', { brillo: 1.15 }), GUIR = [];
    function guirnalda(P, Q, comba, n, fase) {
      var gs = [], S = 12, i; function pt(t) { return [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t - comba * 4 * t * (1 - t), P[2] + (Q[2] - P[2]) * t]; }
      for (i = 0; i < S; i++) gs.push(prep('lienzo', barraG(pt(i / S), pt((i + 1) / S), .045), 1, [.3, .25, .25]));
      for (i = 0; i < n; i++) { var t = (i + .7) / (n + .4), a = pt(t - .32 / n), b = pt(t + .32 / n), m = pt(t), h = .62 + (i % 3) * .12, g = new THREE.BufferGeometry();
        var V = i % 2 ? [a[0], a[1], a[2], b[0], b[1], b[2], m[0], m[1] - h, m[2]] : [a[0], a[1], a[2], b[0], b[1], b[2], b[0], b[1] - h, b[2], a[0], a[1], a[2], b[0], b[1] - h, b[2], a[0], a[1] - h, a[2], a[0], a[1] - h, a[2], m[0], m[1] - h * .72, m[2], a[0], a[1] - h * 1.3, a[2], b[0], b[1] - h, b[2], b[0], b[1] - h * 1.3, b[2], m[0], m[1] - h * .72, m[2]];
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(V), 3)); var nn = new Float32Array(V.length), q; for (q = 0; q < nn.length; q += 3) { nn[q] = -.2; nn[q + 1] = .9; nn[q + 2] = -.2; } g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); gs.push(tinta(H.uvMundo(g, .9), COLB[(i + Math.floor(fase)) % COLB.length], true)); }
      var G = H.fundir(gs); cuece(G, false); G.translate(-P[0], -P[1], -P[2]); var M = cuenta(H.malla(G, mTela)); M.position.fromArray(P); GUIR.push({ m: M, eje: new THREE.Vector3(Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]).normalize(), fase: fase });
    }
    guirnalda([-13, 7.4, 6.5], [-1.2, 7.1, 4.2], 1.3, 9, 0); guirnalda([-1.2, 7.1, 4.2], [6.2, 6.5, 19.6], 1.5, 11, 2.3); guirnalda([21.5, 9.6, 2.9], [21.6, 10.2, 23.8], 1.6, 13, 1.2);
    // --- las Caídas: presencias verticales, pálidas y altísimas, que salen del fondo del abismo y se mecen apenas
    var CAIDAS = [];
    function caida(x, z, yTop, e, fase, tono) {
      var yb = -175, hh = yTop - yb, pf = [[.4, 0], [.8, hh * .5], [1.0, hh - 26], [1.2, hh - 14], [1.5, hh - 10], [1.3, hh - 8.6], [.42, hh - 7.4], [.3, hh - 5.2], [.55, hh - 4.4], [.78, hh - 3], [.7, hh - 1.2], [.34, hh - .15], [0, hh]];
      var g = faceta(new THREE.LatheGeometry(pf.map(function (p) { return new THREE.Vector2(p[0] * e, p[1]); }), 7)), gs = [g], j;
      [-1, 1].forEach(function (s) { var b = faceta(new THREE.CylinderGeometry(.34 * e, .16 * e, 46, 5, 3)); b.scale(.7, 1, .7); b.translate(s * 1.62 * e, hh - 9.6 - 23, 0); gs.push(b); var m = bolaG(.3 * e, 0, [.8, 3.4, .8]); m.translate(s * 1.62 * e, hh - 9.6 - 47, 0); gs.push(m); });
      var G = H.fundir(gs), p = G.attributes.position, u = G.attributes.uv, n = G.attributes.normal, c = new Float32Array(p.count * 3);
      for (j = 0; j < p.count; j++) { u.setXY(j, Math.atan2(p.getZ(j), p.getX(j)) / PI * 2, p.getY(j) / 9); var y = p.getY(j) + yb, l = .55 + .5 * Math.max(0, n.getX(j) * dx + n.getY(j) * dy + n.getZ(j) * dz) + .12 * Math.max(0, -n.getX(j)), f = Math.max(0, Math.min(1, 1 + (y + 2) / 70)); c[j * 3] = .1 + (tono[0] * l - .1) * f; c[j * 3 + 1] = .2 + (tono[1] * l - .2) * f; c[j * 3 + 2] = .7 + (tono[2] * (l + .08) - .7) * f; }
      G.setAttribute('color', new THREE.BufferAttribute(c, 3)); var m = cuenta(H.malla(G, H.mat('nv_palida', { brillo: 1.25 }))); m.position.set(x, yb, z); m.rotation.y = fase; CAIDAS.push({ m: m, fase: fase });
    }
    caida(-1.5, -74, 46, 1.7, .4, [1.5, 1.4, 1.5]); caida(-44, -56, 31, 1.6, 2.1, [1.5, 1.35, 1.45]); caida(44, -66, 26, 1.5, 4.0, [1.45, 1.4, 1.55]);
    // --- cielo de tormenta: los estratos borrosos de la foto del tren, estirados como nubarrones; raja de óxido hacia el sol; sin niebla encima
    var CIELO = (function () { var g = new THREE.SphereGeometry(340, 24, 16).toNonIndexed(), p = g.attributes.position, u = g.attributes.uv, j;
      for (j = 0; j < p.count; j++) { var e = p.getY(j) / 340, fila = e >= 0 ? 60 * (1 - Math.pow(e, .75)) : 61 + 35 * Math.min(1, -e * 1.5); u.setXY(j, u.getX(j) * 6, 1 - fila / 96); }
      var m = cuenta(H.malla(g, H.mat('nv_cielo_px', { sinNiebla: true, plano: true }))); m.frustumCulled = false; m.renderOrder = -1; return m; })();

    // ================= 11. ANIMACIÓN =================
    var cont = 0;
    H.cada(function (dt, t) {
      var i, q;
      CIELO.position.set(H.s.x, 0, H.s.z);
      var cp_ = CART.array, crx = Math.cos(H.s.yaw), crz = -Math.sin(H.s.yaw), ci; for (ci = 0; ci < CARTELES.length; ci++) { var cc = CARTELES[ci], cw = cc.s * .5, cy = cc.y + (cc.f ? Math.sin(t * .8 + cc.fase) * cc.f : 0), x0 = cc.x - crx * cw, z0 = cc.z - crz * cw, x1 = cc.x + crx * cw, z1 = cc.z + crz * cw, o = ci * 18;
        cp_[o] = x0; cp_[o + 1] = cy; cp_[o + 2] = z0; cp_[o + 3] = x1; cp_[o + 4] = cy; cp_[o + 5] = z1; cp_[o + 6] = x1; cp_[o + 7] = cy + cc.s; cp_[o + 8] = z1; cp_[o + 9] = x0; cp_[o + 10] = cy; cp_[o + 11] = z0; cp_[o + 12] = x1; cp_[o + 13] = cy + cc.s; cp_[o + 14] = z1; cp_[o + 15] = x0; cp_[o + 16] = cy + cc.s; cp_[o + 17] = z0; }
      CART.needsUpdate = true;
      RD.dado.rotation.set(t * .7, t * 1.1, 0); RD.dado.position.y = 2.05 + Math.sin(t * 1.3) * .07;
      VOL.rotation.z = -t * 5.5; VOL.position.y = 1.15 + Math.sin(t * 31) * .006;
      EXV.rotation.x = Math.sin(t * .9) * .035; EXV.rotation.z = Math.sin(t * 1.3 + 1) * .06;
      for (i = 0; i < GUIR.length; i++) { var G = GUIR[i]; G.m.quaternion.setFromAxisAngle(G.eje, Math.sin(t * 1.1 + G.fase) * .16 + Math.sin(t * 2.7 + G.fase * 2) * .06 + .08); }
      for (i = 0; i < CAIDAS.length; i++) { var C = CAIDAS[i]; C.m.rotation.z = Math.sin(t * .23 + C.fase) * .006; C.m.rotation.x = Math.sin(t * .17 + C.fase * 2) * .005; }
      // el órgano: pulso lento (nota tenida) y temblor fino de los tubos; la vidriera late con él
      var pulso = .5 + .5 * Math.sin(t * 1.05), nota = Math.pow(pulso, 3);
      TUB.position.set(Math.sin(t * 47) * .012 * nota, Math.sin(t * 61) * .008 * nota, 0); mTubo.uniforms.brillo.value = 1.1 + .45 * nota;
      if (MATS.vidrio) MATS.vidrio.uniforms.brillo.value = .85 + .8 * pulso + Math.sin(t * 9) * .04;
      for (i = 0; i < NUBES.length; i++) { var Nb = NUBES[i], u = (t * .05 + Nb.fase) % 1, s = Math.pow(Math.sin(u * PI), .6) * (.45 + u * 1.3); Nb.m.position.set(Nb.o[0] + Math.sin(u * 5 + i) * 1.5 - u * 7, Nb.o[1] + u * 15, Nb.o[2] + u * 3); Nb.m.scale.setScalar(Math.max(.001, s)); Nb.m.rotation.y = u * 1.5 + i; }
      // antirreloj: las agujas se alargan y se acortan, nunca dos veces igual
      AGU[0].rotation.z = -t * .13 + Math.sin(t * .31) * .8; AGU[0].scale.y = .2 + .26 * (.5 + .5 * Math.sin(t * .83 + Math.sin(t * .37) * 2));
      AGU[1].rotation.z = -t * .71 + Math.sin(t * .53) * 1.3; AGU[1].scale.y = .14 + .34 * (.5 + .5 * Math.sin(t * 1.37 + Math.sin(t * .61) * 3));
      // drones de la cosecha y su luz sobre el bancal; procesiones de vírgenes; dron posado
      DRM.rotation.y = t * .22; DRM.position.y = -2.5 + Math.sin(t * .9) * .12;
      if ((cont & 1) === 0) { var ca = BAN.col.array, cb = BAN.base, cp = BAN.pos, sn = Math.sin(-DRM.rotation.y), cs = Math.cos(-DRM.rotation.y), D = [], v3;
        for (q = 0; q < DRC.length; q++) { var d = DRC[q], lx = Math.cos(d[1]) * d[0], lz = Math.sin(d[1]) * d[0] * .55; D.push(9.5 + lx * cs - lz * sn, DRM.position.y + d[2], -7.2 + lx * sn + lz * cs); }
        for (v3 = 0; v3 < ca.length; v3 += 3) { var r = 0; for (q = 0; q < D.length; q += 3) { var ex = D[q] - cp[v3], ey = D[q + 1] - cp[v3 + 1], ez = D[q + 2] - cp[v3 + 2], a = 1 - Math.sqrt(ex * ex + ey * ey + ez * ez) / 4.2; if (a > 0) r += a * a; } ca[v3] = cb[v3] + r * 1.5; ca[v3 + 1] = cb[v3 + 1] + r * .95; ca[v3 + 2] = cb[v3 + 2] + r * .3; }
        BAN.col.needsUpdate = true; }
      if ((cont & 1) === 1) { var ta = TOM.col.array, tb = TOM.base, tp = TOM.pos, L1x = -28.5 + Math.cos(t * .5) * 6.5, L1z = 12 + Math.sin(t * .5) * 6.5, L2x = -28.5 + Math.cos(-t * .37 + 2) * 8.5, L2z = 12 + Math.sin(-t * .37 + 2) * 8.5, w3;
        for (w3 = 0; w3 < ta.length; w3 += 3) { var e1 = Math.hypot(tp[w3] - L1x, tp[w3 + 2] - L1z), e2 = Math.hypot(tp[w3] - L2x, tp[w3 + 2] - L2z), a1 = e1 < 4.6 ? (1 - e1 / 4.6) : 0, a2 = e2 < 3.8 ? (1 - e2 / 3.8) : 0; a1 *= a1; a2 *= a2; ta[w3] = tb[w3] + a1 * 1.25 + a2 * .08; ta[w3 + 1] = tb[w3 + 1] + a1 * .55 + a2 * .95; ta[w3 + 2] = tb[w3 + 2] + a1 * .14 + a2 * .38; }
        TOM.col.needsUpdate = true; }
      var fr = Math.floor(t * 5) % 4, fr2 = Math.floor(t * 7) % 4, it = 1 / Math.max(t, .001); PANT[0].uniforms.mover.value.set((fr % 2) * .5 * it, (fr > 1 ? .5 : 0) * it); PANT[1].uniforms.mover.value.set((fr2 % 2) * .5 * it, (fr2 > 1 ? .5 : 0) * it);
      for (i = 0; i < PROC.length; i++) { var Pr = PROC[i]; Pr.m.position.x = ((t * Pr.v) % Pr.d + Pr.d) % Pr.d; Pr.m.position.y = Pr.y + Math.sin(t * .4 + i) * .5; }
      DRV.position.y = -2.5 + 2.3 + Math.sin(t * 1.1) * .08; DRV.rotation.y = -1.1 + Math.sin(t * .35) * .25;
      mLlama.uniforms.brillo.value = 1.2 + Math.sin(t * 13) * .1 + Math.sin(t * 7.3) * .08;
      if ((cont++ % 3) === 0) {                                          // focos que tiemblan o laten: reescribe solo los vértices a su alcance
        var fl = []; for (q = 0; q < TIEMBLA.length; q++) { var f = TIEMBLA[q]; fl.push(f.vel < 3 ? .45 * Math.sin(t * f.vel) : .17 * Math.sin(t * f.vel + f.fase) * Math.sin(t * f.vel * .43 + f.fase * 2) + .08 * Math.sin(t * f.vel * 2.3 + f.fase)); }
        for (q = 0; q < TEMBLORES.length; q++) { var T = TEMBLORES[q], a = T.col.array, b = T.base, id = T.idx, n = id.length, j, v;
          for (j = 0; j < n; j++) { v = id[j] * 3; a[v] = b[v]; a[v + 1] = b[v + 1]; a[v + 2] = b[v + 2]; }
          for (j = 0; j < n; j++) { v = id[j] * 3; var k = fl[T.fo[j]]; a[v] += T.cu[j * 3] * k; a[v + 1] += T.cu[j * 3 + 1] * k; a[v + 2] += T.cu[j * 3 + 2] * k; }
          T.col.needsUpdate = true; }
      }
    });

    // ================= 12. SALIDA Y SITIOS =================
    H.s.x = 1; H.s.z = 20.4; H.s.y = 0; H.s.yaw = .06; H.s.pitch = .12;
    // yaw (0 = norte/-Z, PI/2 = oeste, PI = sur, -PI/2 = este). En personajes: hacia dónde mira. En puertas (puerta_*): punto ante el umbral, mirando a la hoja.
    H.sitios = {
      salida: { pos: [1, 0, 20.4], yaw: .06 },
      joven1: { pos: [-3.6, 0, 11.6], yaw: 2.7 }, joven2: { pos: [5.2, 0, 10.4], yaw: -2.6 }, joven3: { pos: [7.4, 0, 16.4], yaw: -2.2 },
      anciano1: { pos: [25.2, 4, 9.2], yaw: 1.2 }, anciano2: { pos: [29.4, 4, 17.6], yaw: 1.9 }, anciano3: { pos: [27.5, 4, -7.4], yaw: 0 },
      relicario: { pos: [-17.6, 0, -25.6], yaw: PI / 2 }, puente: { pos: [-5.3, .8, -7], yaw: PI }, pomo: { pos: [-.6, 0, -32.6], yaw: -1.02 },
      puerta_cruasilo: { pos: [-12, 0, -30.6], yaw: 0, destino: 'organum' }, puerta_delmiria: { pos: [as.centro(1), 0, 21.8], yaw: PI }, puerta_caverna: { pos: [-10.6, 0, 13], yaw: PI / 2 }, puerta_rocaroma: { pos: [10.9, 0, 21], yaw: -PI / 2 },
      ecoico: { pos: [-9.4, 0, 15.8], yaw: -2.0 }, serpiente: { pos: [-6.1, 0, 18.6], yaw: 0 }, ultronico: { pos: [15.4, 0, 4.4], yaw: 2.4 }, corona: { pos: [-17.4, 0, -22.4], yaw: 2.4 }, antirreloj: { pos: [.2, 0, 8.4], yaw: PI },
      tombola: { pos: [-28.5, 0, 12], yaw: PI / 2, radio: 10 }, barraca: { pos: [-37, 0, 12], yaw: PI / 2 }, esponja: { pos: [-30, 0, -5], yaw: 0 }, puerta_tombola: { pos: [-12, 0, 6.8], yaw: PI / 2 },
      cristos: { pos: [7, -2.5, -5.6], yaw: -PI / 2 }, dron_virgen: { pos: [15.4, -2.5, -6.2], yaw: PI / 2, altura: 2.3 },
      atrio: { pos: [-12, 0, -23.5], yaw: PI }, mirador: { pos: [27.4, 4, 15.4], yaw: 2.6 }, trampolin: { pos: [27.5, 4, .2], yaw: PI }, fuente: { pos: [17.6, 0, 4.4], yaw: 1.9 }, randomizador: { pos: [2.6, 0, 13.6], yaw: PI }, esclusa: { pos: [1.6, 0, 7.4], yaw: 0 }
    };
    H.nivelInfo = { mallas: nM, triangulos: Math.round(nT), ms: Date.now() - t0, focos: F.length, tiemblan: TEMBLORES.reduce(function (a, T) { return a + T.idx.length; }, 0) };
  });
})();
