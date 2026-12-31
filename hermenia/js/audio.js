// VOZ Y SONIDO de Hermenia. Todo sintetizado con WebAudio, sin archivos.
// H.audio.iniciar()            -> crea el contexto (llamar en el primer toque; se puede llamar las veces que haga falta).
// H.audio.voz(perfil)          -> devuelve silaba(letra?) para el tecleo. perfil = { tono:Hz, tipo:'joven'|'anciano'|'caida'|'relicario'|'eco'|'sibilante'|'hojalata'|'tic', rareza:0..1 }
// H.audio.cantor(perfil)       -> habla musical: { modo, motivo, tempo, silaba(letra, grado, cuando, alarga, fuerza), frase(), acorde(), opcion(i, cierra), bordon(si), pulso(i), reinicia() }
//                                 tipos: los de voz y además 'pito'. Modos y motivos de serie en MODOS; el perfil puede traer los suyos.
// H.audio.coro(nivel 0..5)     -> consejeros susurrando: ángel por la izquierda, demonio por la derecha; cada generación más aguda y más floja.
// H.audio.efecto(nombre)       -> 'dado' | 'tropiezo' | 'paso' | 'abrir' | 'cerrar'
// H.audio.vol(0..1)            -> volumen general (por defecto .5)
// Junto a H.sitios.puerta_cruasilo el zumbido sube y gana un registro de órgano (H.audio.estado.organo).
// El ambiente (zumbido de parciales de 25 Hz que baten, viento de abismo, cascadas) se oscurece cerca del borde y del pomo.
(function () {
  var A = H.audio = { ctx: null, nivelCoro: 0, volumen: .5, _desfase: 0, _prueba: false };
  var c = null, maestro, bAmb, bVoz, bFx, bCoro, bMus, blanco, marron, amb = null;
  var coro = { voces: [], reloj: null, fuente: null };

  function R(a, b) { return a + Math.random() * (b - a); }
  function ahora() { return c.currentTime + A._desfase; }
  function vivo() { return c && (A._prueba || c.state === 'running'); }
  function G(v, a) { var g = c.createGain(); g.gain.value = v; if (a) g.connect(a); return g; }
  function F(tipo, f, q, a) { var b = c.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q || .7; if (a) b.connect(a); return b; }
  function O(tipo, f, a, t0) { var o = c.createOscillator(); o.type = tipo; o.frequency.value = f; if (a) o.connect(a); o.start(t0 || 0); return o; }
  function P(v, a) { var p; if (c.createStereoPanner) { p = c.createStereoPanner(); p.pan.value = v; } else p = c.createGain(); if (a) p.connect(a); return p; }
  // envolvente sin clics: sube en at, se sostiene y cae exponencial; devuelve el instante en que ya es inaudible
  function env(par, t, at, sost, caida, pico) { par.setValueAtTime(0, t); par.linearRampToValueAtTime(pico, t + at); par.setTargetAtTime(0, t + at + sost, caida / 4); return t + at + sost + caida * 1.7; }

  function bufRuido(seg, pardo) {                                    // ruido blanco o pardo, con la costura del bucle fundida
    var sr = c.sampleRate, n = Math.floor(sr * seg), k = Math.floor(sr * .08), b = c.createBuffer(1, n, sr), d = b.getChannelData(0), x = new Float32Array(n + k), u = 0, i;
    for (i = 0; i < n + k; i++) { var w = Math.random() * 2 - 1; if (pardo) { u = (u + .02 * w) / 1.02; x[i] = u * 3.2; } else x[i] = w * .5; }
    for (i = 0; i < n; i++) d[i] = x[i];
    for (i = 0; i < k; i++) { var f = i / k; d[i] = x[i] * f + x[n + i] * (1 - f); }
    return b;
  }
  function ruido(buf, a) { var s = c.createBufferSource(); s.buffer = buf; s.loop = true; if (a) s.connect(a); return s; }

  function despertar() { if (!c || A._prueba || c.state !== 'suspended' || !c.resume) return; var p = c.resume(); if (p && p.catch) p.catch(function () {}); }
  A.iniciar = function (ctxDePrueba) {
    if (c) { despertar(); return A; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return A;
    if (ctxDePrueba && ctxDePrueba.createGain && ctxDePrueba.destination) { c = ctxDePrueba; A._prueba = true; }
    else { try { c = new AC(); } catch (e) { c = null; return A; } }
    A.ctx = c;
    var lim = c.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 12; lim.ratio.value = 3; lim.attack.value = .02; lim.release.value = .3; lim.connect(c.destination);
    var grave = F('highpass', 115, .5, lim), agudo = F('lowpass', 7000, .5, grave);   // un altavoz de móvil no da los graves de 25 Hz: los rompe. Se cortan antes de salir
    maestro = G(0, agudo); maestro.gain.setValueAtTime(0, c.currentTime); maestro.gain.linearRampToValueAtTime(A.volumen, c.currentTime + (A._prueba ? .05 : 1.5));
    bAmb = G(.3, maestro); bVoz = G(.5, maestro); bFx = G(.4, maestro); bCoro = G(0, maestro); bMus = G(.4, maestro);
    A._buses = { amb: bAmb, voz: bVoz, fx: bFx, coro: bCoro, mus: bMus };
    blanco = bufRuido(3, false); marron = bufRuido(5, true);
    ambiente();
    if (A.nivelCoro) A.coro(A.nivelCoro);
    despertar();
    return A;
  };
  A.vol = function (v) { A.volumen = Math.max(0, Math.min(1, v)); if (c) maestro.gain.setTargetAtTime(A.volumen, c.currentTime, .1); };
  document.addEventListener('visibilitychange', function () { if (!c || A._prueba) return; if (document.hidden) { if (c.suspend && c.state === 'running') c.suspend(); } else despertar(); });

  // ---------------- ambiente ----------------
  function ambiente() {
    var i, m = amb = { osc: [] };
    // zumbido: parejas de parciales de 25 Hz separadas por décimas de hercio, que baten cada una a su paso
    m.zf = F('lowpass', 430, .5); m.zg = G(.38, bAmb); m.zf.connect(m.zg);
    var par = [[1, .05, .07], [2, .06, .11], [3, .055, .17], [4, .042, .23], [5, .03, .31], [7, .022, .13], [9, .014, .43], [12, .009, .29], [16, .006, .37]];
    for (i = 0; i < par.length; i++) { var p = par[i], g = G(p[1], m.zf); m.osc.push(O('sine', 25 * p[0], g), O('sine', 25 * p[0] + p[2], g)); }
    m.sub = G(0, bAmb); var sf = F('lowpass', 160, .6, m.sub); m.osc.push(O('triangle', 37.5, sf), O('triangle', 37.5 + .09, sf));   // quinta torcida que solo asoma junto al vacío
    // registro de órgano: parciales altos de 25 Hz que solo entran junto a la puerta del Cruasilo (H.sitios.puerta_cruasilo)
    m.org = G(0, bAmb); var of = F('lowpass', 1400, .5, m.org), org = [[6, .034, .19], [8, .03, .27], [10, .022, .33], [14, .015, .41], [20, .009, .23], [24, .006, .53], [32, .004, .31]];
    for (i = 0; i < org.length; i++) { var q = G(org[i][1], of); O('sine', 25 * org[i][0], q); O('sine', 25 * org[i][0] + org[i][2], q); O('sine', .05 + i * .017, G(org[i][1] * .6, q.gain)); }
    // viento de abismo: ruido pardo por un pasabanda que respira
    m.vf = F('bandpass', 360, .8); m.vg = G(.05, bAmb); m.vf.connect(m.vg); ruido(marron, m.vf).start(0, 1.3);
    O('sine', .071, G(.028, m.vg.gain)); O('sine', .113, G(.012, m.vg.gain)); O('sine', .031, G(150, m.vf.frequency));
    // silbo fino por encima
    m.sf = F('bandpass', 1150, 11); m.sg = G(.01, bAmb); m.sf.connect(m.sg); ruido(blanco, m.sf).start(0, .4);
    O('sine', .087, G(320, m.sf.frequency)); O('sine', .053, G(.007, m.sg.gain));
    // cascadas lejanas
    m.cp = P(0, bAmb); m.cg = G(.016, m.cp); var cl = F('lowpass', 3600, .5, m.cg), ch = F('highpass', 650, .5, cl); ruido(blanco, ch).start(0, 2.1);
    O('sine', .37, G(.004, m.cg.gain)); O('sine', .21, G(500, cl.frequency));
  }
  function punto(s) { return Array.isArray(s) ? s : s && s.pos ? s.pos : s && typeof s.x === 'number' ? [s.x, s.y || 0, s.z] : null; }
  function sitio(re) {                                                // sitio más cercano cuyo nombre case: {d, dx, dz}
    var m = null, k; for (k in H.sitios) { if (!re.test(k)) continue; var p = punto(H.sitios[k]); if (!p) continue; var dx = p[0] - H.s.x, dz = p[2] - H.s.z, d = Math.hypot(dx, dz, (p[1] - H.s.y) * .5); if (!m || d < m.d) m = { d: d, dx: dx, dz: dz }; } return m;
  }
  function borde() {                                                  // 0..1: cuánto vacío hay alrededor del jugador
    if (!H.suelos.length) return 0; var n = 0, i, a;
    for (i = 0; i < 8; i++) { a = i * Math.PI / 4; if (H.altura(H.s.x + Math.cos(a) * 1.6, H.s.z + Math.sin(a) * 1.6, H.s.y + .3) === null) n += 1.5; if (H.altura(H.s.x + Math.cos(a) * 3.4, H.s.z + Math.sin(a) * 3.4, H.s.y + .3) === null) n += 1; }
    return Math.min(1, n / 9);
  }
  var cuenta = 0;
  A.estado = { borde: 0, pomo: 0, cascada: 0, organo: 0 };
  H.cada(function (dt) {
    if (!c || !amb) return; cuenta -= dt; if (cuenta > 0) return; cuenta = .2;
    var t = c.currentTime, m = amb, b = borde(), sb = sitio(/borde|abismo|trampol|vac[ií]o|precipicio/i), sp = sitio(/pomo/i), sc = sitio(/cascada|agua|fuente|catarata/i), so = sitio(/^puerta_cruasilo$/i), o = so ? Math.max(0, Math.min(1, 1 - so.d / 11)) : 0, i;
    if (sb) b = Math.max(b, 1 - sb.d / 7); b = Math.max(0, Math.min(1, b));
    var p = sp ? Math.max(0, Math.min(1, 1 - sp.d / 8)) : 0, g = Math.max(b, p), k = sc ? Math.max(0, 1 - sc.d / 16) : .3;
    A.estado.borde = b; A.estado.pomo = p; A.estado.cascada = k; A.estado.organo = o;
    m.zf.frequency.setTargetAtTime(430 - 270 * g + 380 * o, t, .7); m.zg.gain.setTargetAtTime(.38 + .32 * g + .22 * o, t, .7); m.org.gain.setTargetAtTime(.75 * o * o, t, .9); m.sub.gain.setTargetAtTime(.1 * g, t, .9);
    for (i = 0; i < m.osc.length; i++) m.osc[i].detune.setTargetAtTime(-210 * p, t, 1.2);     // junto al pomo el zumbido entero se hunde
    m.vf.frequency.setTargetAtTime(360 - 170 * b, t, .8); m.vg.gain.setTargetAtTime(.05 + .035 * b, t, .8);
    m.cg.gain.setTargetAtTime(.01 + .03 * k * k, t, .6);
    if (sc && m.cp.pan) { var cs = Math.cos(H.s.yaw), sn = Math.sin(H.s.yaw), l = Math.hypot(sc.dx, sc.dz) || 1; m.cp.pan.setTargetAtTime(Math.max(-.8, Math.min(.8, (sc.dx * cs - sc.dz * sn) / l)), t, .3); }
  });

  // ---------------- voces ----------------
  var VOC = { a: [800, 1250, 2600], e: [460, 1900, 2550], i: [300, 2300, 3000], o: [480, 900, 2500], u: [330, 760, 2300] }, LLANA = { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u' };
  var TONO = { joven: 245, anciano: 96, caida: 68, relicario: 190, eco: 205, sibilante: 140, hojalata: 310, tic: 900, pito: 1320 },
    FS = { joven: 1.18, anciano: .9, caida: .78, relicario: 1.3, eco: 1.05, sibilante: 1.5, hojalata: 1.4, tic: 1.6, pito: 1.7 },
    DUR = { joven: .07, anciano: .13, caida: .2, relicario: .2, eco: .09, sibilante: .13, hojalata: .08, tic: .03, pito: .05 };
  function bp(k) { return Math.pow(3, k / 13); }                    // escalón de Bohlen-Pierce: ningún intervalo cae en una octava ni en una quinta limpias
  // una sílaba: o = { tipo, f, f0 (de dónde viene la altura), letra, t, dz (alarga), rar, rnd, amp, mus (habla musical), eco (segundos de retardo) }
  function emite(o) {
    var tipo = o.tipo, f = o.f, t = o.t, rar = o.rar, rnd = o.rnd, letra = String(o.letra || '').toLowerCase(), dz = o.dz || 1, amp = o.amp === undefined ? 1 : o.amp, f0 = o.f0 || f;
    letra = LLANA[letra] || letra;
    var v = VOC[letra] || VOC['aeiou'.charAt(Math.floor(rnd() * 5))], dur = DUR[tipo] * dz, pico, fin, i;
    var e = G(0, P((rnd() - .5) * .3, bVoz)), suma = G(1), pre = G(1), seco, anillo, mod, fs = FS[tipo];
    var fo = [], gan = [1, .6, .22]; for (i = 0; i < 3; i++) { var b = F('bandpass', v[i] * fs, 7 + i * 2, G(gan[i], e)); suma.connect(b); fo.push(b); }
    suma.connect(F('lowpass', 500, .5, G(.12, e)));               // un poco de cuerpo sin filtrar
    function anillar(fm, hondo) { seco = G(1 - hondo * .7, suma); pre.connect(seco); anillo = G(0, suma); pre.connect(anillo); mod = O('sine', fm, G(hondo, anillo.gain), t); }
    function desliza(osc, a, z, seg) { osc.frequency.setValueAtTime(a, t); osc.frequency.exponentialRampToValueAtTime(z, t + seg); }
    var os = [];
    if (tipo === 'joven') {                                         // sierra corta; cantando, entra por debajo de la nota y se recupera, como quien pierde el pie
      pico = .6; anillar(f * 2.76, rar * (o.mus ? .25 : .5));
      var o1 = O('sawtooth', f, G(.5, pre), t); if (o.mus) desliza(o1, f * (f > f0 * 1.2 ? .88 : .97), f, dur * .7); else desliza(o1, f, f * (1.08 + rnd() * .14), dur); os.push(o1);
      fin = env(e.gain, t, .008, dur * .5, dur, pico * amp);
    } else if (tipo === 'anciano') {                                // grave, trémula, con aliento, y cae un poco
      pico = .6; anillar(29 + rnd() * 8, rar * (o.mus ? .35 : .6));
      var o2 = O('sawtooth', f, G(.5, pre), t); desliza(o2, f, f * (o.mus ? .985 : .92), dur * 1.5); os.push(o2);
      os.push(O('sine', 6.6 + rnd() * 1.5, G(f * .028 * (1 + rar) * (o.mus ? .5 : 1), o2.frequency), t));
      os.push(O('square', f * .5 * (o.mus ? 1 : bp(1)), G(.12, pre), t));
      var al = ruido(blanco, G(.5, suma)); al.start(t, rnd() * 2); os.push(al);
      fin = env(e.gain, t, .016, dur * .6, dur, pico * amp);
    } else if (tipo === 'caida') {                                  // dos voces a un tritono torcido que se desploman juntas
      pico = .5; anillar(f * .51, rar * .8);
      var o3 = O('sawtooth', f * 2, G(.4, pre), t), o4 = O('triangle', f * 2 * bp(4), G(.45, pre), t);
      desliza(o3, f * 2, f * .9, dur * 1.4); desliza(o4, f * 2 * bp(4), f * .9 * bp(3), dur * 1.4);
      for (i = 0; i < 3; i++) { fo[i].frequency.setValueAtTime(v[i] * fs * 1.25, t); fo[i].frequency.exponentialRampToValueAtTime(v[i] * fs * .7, t + dur * 1.4); }
      os.push(o3, o4); fin = env(e.gain, t, .02, dur * .5, dur, pico * amp);
    } else if (tipo === 'eco') {                                    // ecoicos y caverna: cada sílaba vuelve, más sorda, varias veces
      pico = .4; anillar(f * 1.5 * bp(1), rar * .3);
      var o5 = O('triangle', f, G(.7, pre), t); desliza(o5, f, f * .96, dur); os.push(o5);
      fin = env(e.gain, t, .01, dur * .5, dur, pico * amp);
      var dl = c.createDelay(1), fb = G(.42), sal = F('lowpass', 1700, .5, G(.6, bVoz)); dl.delayTime.value = o.eco || (.13 + rnd() * .04); e.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(sal);
    } else if (tipo === 'sibilante') {                              // serpiente: siseo que baja, con un hilo de voz que llega resbalando desde la nota anterior
      pico = .5; anillar(f * .5, rar * .3);
      var o7 = O('sawtooth', f, G(o.mus ? .32 : .15, pre), t); if (o.mus) desliza(o7, f0, f, dur * .8); os.push(o7);
      var hb = F('bandpass', 5200 + rnd() * 1800, 2.5, G(.5, e)), hs = ruido(blanco, hb); hb.frequency.setValueAtTime(hb.frequency.value, t); hb.frequency.exponentialRampToValueAtTime(3600, t + dur * 1.5); hs.start(t, rnd() * 2); os.push(hs);
      fin = env(e.gain, t, .03, dur * .5, dur, pico * amp);
    } else if (tipo === 'hojalata') {                               // ultrónico: lata golpeada y diente de manivela
      pico = .4; anillar(23 + rnd() * 6, rar * .7);
      os.push(O('square', f, G(.3, pre), t));
      var lz = [1, 2.32, 3.9], lg = [.2, .12, .07]; for (i = 0; i < 3; i++) os.push(O('sine', f * 2.1 * lz[i], G(lg[i], e), t));
      var lk = ruido(blanco, F('bandpass', 3600, 8, G(.5, e))); lk.start(t, rnd() * 2); lk.stop(t + .01);
      fin = env(e.gain, t, .003, .015, dur, pico * amp);
    } else if (tipo === 'tic') {                                    // antirreloj: tics que nunca caen a compás ni a la misma altura
      if (!o.mus) t += rnd() * .035; pico = .5; anillar(f * bp(Math.floor(rnd() * 5)), rar * .4);
      var o6 = O('sine', f * 2, G(.5, pre), t); desliza(o6, f * 2, f, dur); os.push(o6);
      var tq = ruido(blanco, F('bandpass', 4200, 6, G(.5, e))); tq.start(t, rnd() * 2); tq.stop(t + .012);
      fin = env(e.gain, t, .002, .004, dur, pico * amp);
    } else if (tipo === 'pito') {                                   // corona: pito agudo que insiste dos veces
      pico = .16; anillar(f * .5, rar * .25);
      var o8 = O('sine', f, G(.6, e), t), o9 = O('square', f, G(.12, pre), t); os.push(o8, o9);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(pico * amp, t + .004); e.gain.setTargetAtTime(0, t + dur * .5, .008); e.gain.setTargetAtTime(pico * amp * .7, t + dur * 1.1, .004); e.gain.setTargetAtTime(0, t + dur * 1.6, .01); fin = t + dur * 2.4;
    } else {                                                        // relicario: madera y campanilla, parciales que no son de nadie
      pico = .4; anillar(37 + rnd() * 9, rar * .55);
      var rz = [1, 2.76, 5.4, 8.93], rg = [.5, .3, .16, .08];
      for (i = 0; i < 4; i++) os.push(O('sine', f * rz[i], G(rg[i], i < 2 ? pre : e), t));
      var tk = ruido(blanco, F('bandpass', 2800 + rnd() * 900, 5, G(.5, e))); tk.start(t, rnd() * 2); tk.stop(t + .012);
      fin = env(e.gain, t, .004, .01, dur, pico * amp);
    }
    os.push(mod); for (i = 0; i < os.length; i++) os[i].stop(fin);
  }
  function azar(tono, tipo) { var sem = (Math.floor(tono * 977) ^ (tipo.length * 2654435761)) >>> 0; return function () { sem = (sem * 1664525 + 1013904223) >>> 0; return sem / 4294967296; }; }
  function perf(p) { p = p || {}; var tipo = TONO[p.tipo] ? p.tipo : 'joven'; return { tipo: tipo, tono: p.tono || TONO[tipo], rar: p.rareza === undefined ? .5 : Math.max(0, Math.min(1, p.rareza)) }; }
  A.voz = function (perfil) {                                       // tecleo sin melodía (se conserva; el diálogo usa A.cantor)
    var q = perf(perfil), rnd = azar(q.tono, q.tipo), esc = 0, ult = -1;
    return function silaba(letra) {
      if (!vivo()) return; var t = ahora() + .004; if (t - ult < .05) return; ult = t;
      var salto = [-2, -1, -1, 1, 1, 2, 3][Math.floor(rnd() * 7)]; if (rnd() < q.rar * .22) salto *= 3; esc += salto; if (esc > 6) esc = 6 - (esc - 6); if (esc < -4) esc = -4 + (-4 - esc);
      emite({ tipo: q.tipo, f: q.tono * bp(esc), letra: letra, t: t, rar: q.rar, rnd: rnd });
    };
  };

  // ---------------- habla musical ----------------
  // Cada ser canta-habla en su MODO (cents sobre la tónica, 5 a 7 notas) y con su MOTIVO (grados del modo que recorre), a su TEMPO (segundos por pulso).
  // perfil = { tono, tipo, rareza, modo:[cents], motivo:[grados], tempo:seg, deriva:cents por frase, canon:true, irracional:true }
  var MODOS = {
    joven:     { modo: [0, 204, 498, 702, 906],            motivo: [0, 3, 2, 3, 0, 3, 1, 4],  tempo: .17 },   // pentáfona de quintas: salta a la quinta, casi se cae, vuelve
    anciano:   { modo: [0, 204, 294, 498, 702, 996],       motivo: [0, 0, 1, 0, 2, 0],        tempo: .25 },   // hexáfona menor sobre bordón: notas largas que apenas se apartan de la tónica
    caida:     { modo: [0, 112, 498, 610, 996],            motivo: [4, 3, 2, 1, 0],           tempo: .3 },    // cinco notas que solo saben bajar
    relicario: { modo: [0, 386, 702, 884, 1088],           motivo: [0, 2, 4, 2, 3, 1],        tempo: .2 },    // campanillas: tercera y séptima mayores
    eco:       { modo: [0, 231, 498, 702, 933],            motivo: [0, 1, 3, 2, 4],           tempo: .21 },   // pentáfona septimal; la cola vuelve en canon
    sibilante: { modo: [0, 133, 386, 631, 884, 1018],      motivo: [0, 2, 1, 3, 5, 4],        tempo: .24 },   // seis notas a pasos desiguales unidas por glissando
    hojalata:  { modo: [0, 267, 498, 765, 996],            motivo: [0, 0, 2, 0, 3, 0, 2],     tempo: .18 },   // manivela: vuelve siempre a la misma nota
    tic:       { modo: [0, 151, 347, 498, 649, 853, 1049], motivo: [0, 4, 1, 5, 2, 6, 3],     tempo: .15 },   // siete notas casi iguales, saltando de cuatro en cuatro
    pito:      { modo: [0, 100, 600, 700, 1100],           motivo: [0, 0, 0, 1, 0, 0, 3, 0],  tempo: .16 }    // insiste en la tónica; el semitono y el tritono como espinas
  };
  var AUREO = .6180339887;
  A.cantor = function (perfil) {
    perfil = perfil || {}; var q = perf(perfil), M = MODOS[q.tipo], rnd = azar(q.tono, q.tipo), corr = 0, n = 0, prev = q.tono, cola = [], bor = null;
    var K = { tipo: q.tipo, tono: q.tono, modo: perfil.modo || M.modo, motivo: perfil.motivo || M.motivo, tempo: perfil.tempo || M.tempo };
    function hz(g) { var N = K.modo.length, o = Math.floor(g / N), k = ((g % N) + N) % N; return q.tono * Math.pow(2, o + (K.modo[k] + corr) / 1200); }
    function tono1(f, t, dur, pico, pan) {                           // nota limpia para acordes y opciones
      var g = G(0, P(pan || 0, bMus)), lp = F('lowpass', Math.min(5000, f * 5), .6, g), a = O('triangle', f, G(.6, lp), t), b = O('sine', f * 2.005, G(.22, lp), t), fin = env(g.gain, t, .012, dur * .3, dur, pico); a.stop(fin); b.stop(fin);
    }
    K.hz = hz;
    K.pulso = function (i) { return perfil.irracional ? .55 + ((i * AUREO) % 1) * .95 : 1; };               // el antirreloj reparte duraciones por la razón áurea: no vuelve a caer igual
    K.silaba = function (letra, grado, cuando, seg, fuerza) {                 // seg: segundos que debe ocupar la nota
      if (!vivo()) return; var dz = seg ? Math.max(.6, Math.min(3, seg / (DUR[q.tipo] * 1.7))) : 1, f = hz(grado), t = ahora() + .01 + (cuando || 0), o = { tipo: q.tipo, f: f, f0: prev, letra: letra, t: t, dz: dz || 1, rar: q.rar, rnd: rnd, mus: true, amp: (fuerza || 1) * .9, eco: perfil.canon ? K.tempo * 2 : 0 };
      emite(o); prev = f; n++; cola.push([letra, grado, dz || 1]); if (cola.length > 3) cola.shift();
    };
    K.frase = function () {                                           // fin de frase: el ecoico repite la cola en canon; la caverna baja y tuerce la afinación un paso
      if (vivo() && perfil.canon && cola.length) { var t = K.tempo * 2.5, i; for (i = 0; i < cola.length; i++) emite({ tipo: q.tipo, f: hz(cola[i][1]), f0: prev, letra: cola[i][0], t: ahora() + t + i * K.tempo * .8, dz: cola[i][2], rar: q.rar, rnd: rnd, mus: true, amp: .4, eco: K.tempo * 2 }); }
      cola = []; if (perfil.deriva) corr += perfil.deriva + (rnd() - .5) * Math.abs(perfil.deriva) * .6;
    };
    K.reinicia = function () { corr = 0; n = 0; prev = q.tono; cola = []; };
    K.acorde = function () { if (!vivo()) return; var t = ahora() + .02, N = K.modo.length, o = q.tono > 500 ? -1 : q.tono < 120 ? 1 : 0, i, g = [0, 2, N > 5 ? 4 : 3]; for (i = 0; i < 3; i++) tono1(hz(g[i] + o * N), t + i * .07, .7, .05, (i - 1) * .4); };
    K.opcion = function (i, cierra) {
      if (!vivo()) return; var t = ahora() + .01, N = K.modo.length, o = q.tono > 500 ? -1 : q.tono < 120 ? 1 : 0;
      if (cierra) { tono1(hz((o - 1) * N), t, .9, .07, -.2); tono1(hz(o * N), t + .09, .9, .06, .2); } else tono1(hz(o * N + 1 + (i % (N - 1))), t, .32, .08, 0);
    };
    K.bordon = function (si) {                                        // fondo mínimo mientras se habla: tónica y quinta del modo, batiendo
      if (!c) return; var t = c.currentTime, f = q.tono, i, quinta = 702, d = 1e9;
      if (!si) { if (bor) { bor.g.gain.setTargetAtTime(0, t, .25); var b = bor; bor = null; setTimeout(function () { b.os.forEach(function (x) { try { x.stop(); } catch (e) {} }); }, A._prueba ? 0 : 1800); } return; }
      if (bor || !vivo()) return; while (f > 130) f /= 2; while (f < 60) f *= 2;
      for (i = 0; i < K.modo.length; i++) if (Math.abs(K.modo[i] - 702) < d) { d = Math.abs(K.modo[i] - 702); quinta = K.modo[i]; }
      var g = G(0, bMus), lp = F('lowpass', 700, .5, g), f5 = f * Math.pow(2, quinta / 1200); bor = { g: g, os: [O('sine', f, G(.5, lp)), O('sine', f + .37, G(.5, lp)), O('triangle', f5, G(.22, lp)), O('sine', f5 * 2 + .51, G(.08, lp))] };
      g.gain.setTargetAtTime(.04, t, .6);
    };
    return K;
  };

  // ---------------- coro de consejeros ----------------
  function vozCoro(i) {
    var gen = (i >> 1) + 1, angel = i % 2 === 0, v = { gen: gen, angel: angel, activa: false, sig: 0 };
    v.vol = .22 * Math.pow(.7, gen - 1); v.F = (angel ? 1500 : 820) * Math.pow(1.28, gen - 1); v.ft = (angel ? 494 : 185) * bp(4 * (gen - 1));
    v.env = G(0, P((angel ? -1 : 1) * (.94 - .09 * (gen - 1)), bCoro));
    v.b1 = F('bandpass', v.F, 5, v.env); v.b2 = F('bandpass', v.F * 2.3, 7, G(.45, v.env)); coro.fuente.connect(v.b1); coro.fuente.connect(v.b2);
    v.tg = G(angel ? .1 : .07, v.env); v.osc = O(angel ? 'sine' : 'triangle', v.ft, v.tg);
    if (!angel) O('sine', 41 + gen * 6, G(.06, v.tg.gain));        // el demonio raspa
    return v;
  }
  function pulso() {
    if (!vivo()) return; var t = ahora(), i;
    for (i = 0; i < coro.voces.length; i++) { var v = coro.voces[i]; if (!v.activa || t < v.sig) continue;
      var dur = R(.07, .18) / (1 + .18 * (v.gen - 1)), voc = [.55, .8, 1, 1.3, 1.7][Math.floor(Math.random() * 5)];
      v.b1.frequency.setTargetAtTime(v.F * voc, t, .012); v.osc.frequency.setTargetAtTime(v.ft * bp(Math.floor(R(-2, 3))), t, .02);
      v.env.gain.setTargetAtTime(v.vol * R(.45, 1), t, .014); v.env.gain.setTargetAtTime(0, t + dur, .035);
      v.sig = t + dur + R(.05, .42) / (1 + .3 * (v.gen - 1)); }
  }
  A._pulso = pulso;
  A.coro = function (nivel) {
    nivel = Math.max(0, Math.min(5, Math.round(nivel) || 0)); A.nivelCoro = nivel; if (!c) return;
    var t = ahora(), i;
    if (!coro.fuente) { coro.fuente = ruido(blanco); coro.fuente.start(0, .9); }
    while (coro.voces.length < nivel * 2) coro.voces.push(vozCoro(coro.voces.length));
    for (i = 0; i < coro.voces.length; i++) { var v = coro.voces[i]; v.activa = (i >> 1) < nivel; if (!v.activa) v.env.gain.setTargetAtTime(0, t, .12); else if (v.sig < t) v.sig = t + R(0, .5); }
    bCoro.gain.setTargetAtTime(nivel ? 1 : 0, t, nivel ? .2 : .35);
    if (nivel && !coro.reloj && !A._prueba) coro.reloj = setInterval(pulso, 90);
    if (!nivel && coro.reloj) { clearInterval(coro.reloj); coro.reloj = null; }
  };

  // ---------------- efectos ----------------
  function golpe(t, f, q, dur, pico, f1) {                            // ruido por un pasabanda (que puede barrer hasta f1)
    var g = G(0, bFx), b = F('bandpass', f, q, g), s = ruido(blanco, b), fin = env(g.gain, t, Math.min(.02, dur * .25), f1 ? dur * .5 : 0, dur, pico);
    if (f1) { b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur); }
    s.start(t, Math.random() * 2); s.stop(fin);
  }
  function tono(t, tipo, f0, f1, dur, pico, at) {
    var g = G(0, bFx), o = O(tipo, f0, g, t), fin = env(g.gain, t, at || .006, 0, dur, pico);
    o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur); o.stop(fin);
  }
  var FX = {
    dado: function (t) { var i, k = 1; for (i = 0; i < 7; i++) { golpe(t, R(1700, 3200), 8, .035, .55 * k); tono(t, 'triangle', R(650, 1150), 380, .045, .2 * k); t += .17 * Math.pow(.7, i) * R(.55, 1.6); k *= .8; } },   // rebota sin compás
    tropiezo: function (t) { tono(t, 'sine', 135, 46, .22, .24); golpe(t, 320, 1, .12, .22); golpe(t + .03, 1100, 2, .26, .1, 280); tono(t + R(.19, .25), 'sine', 105, 55, .1, .16); golpe(t + R(.36, .47), 210, 1.2, .08, .16); },
    paso: function (t) { golpe(t, R(150, 250), 1.2, .07, .3); tono(t, 'sine', R(82, 98), 58, .06, .16); },
    abrir: function (t) { tono(t, 'triangle', 1500, 950, .02, .05, .002); golpe(t + .02, 170, 3, .5, .16, 1500); tono(t + .02, 'sine', 50, 50, .6, .12, .18); tono(t + .02, 'sine', 75.4, 75.4, .6, .09, .22); tono(t + .02, 'sine', 225.7, 225.7, .5, .03, .25); },
    cerrar: function (t) { golpe(t, 1300, 3, .34, .14, 160); tono(t + .3, 'sine', 112, 48, .16, .26); golpe(t + .3, 240, 1, .06, .14); tono(t + .31, 'triangle', 980, 1400, .02, .04, .002); }
  };
  A.efecto = function (nombre) { if (!vivo() || !FX[nombre]) return; FX[nombre](ahora() + .006); };
})();
