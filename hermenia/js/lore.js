// LORE de Hermenia: árboles de diálogo y fichas. El jugador es Nahl. Fuente: corpus de Mario Barranco (corpus_virreina.txt).
// CÓMO AÑADIR UN SER NUEVO (no hay que tocar ningún otro archivo):
//  1. Árbol: L.arboles.ID = { inicio:'hola', voz:{ tono:Hz, tipo, rareza }, ficha:'ID', nodos:{ hola:{ t, op }, menu:{ t, op }, ... } }  (formato: cabecera de js/dialogo.js)
//  2. Ficha: L.fichas.ID = { nombre, que, habitat, costumbres:[...], ignora:[...], rotulos:[4 imperativos cortos], retrato:'textura' }  (la ficha es la enciclopedia: datos firmes; "ignora" = dos o tres lagunas)
//  3. Voz musical: tipo = 'joven'|'anciano'|'caida'|'relicario'|'eco'|'sibilante'|'hojalata'|'tic'|'pito' (js/audio.js) y, si quieres, modo:[cents], motivo:[grados], tempo.
//     Añade su recorte en MUR.ID = [[quién], [qué hace], [dónde o cómo]] para «Escuchar lo que murmura», y sus palabras nuevas en L.claves.
//  4. En el nivel: H.npc({ id:'ID', nombre, pos, radio, obj }). Si el id no coincide con el árbol, añade arbol:'ID' al NPC.
//  5. Escritura: frases del autor enteras; una mitófora (imagen con su consecuencia); dos respuestas claras, dos preguntas sin respuesta y una rama cortada (CORTE).
//     Lo que no sea del autor se marca en su línea con "// PROPUESTA (no es del autor)". Pasa H.dialogo.comprobar().
(function () {
  var L = H.lore = { arboles: {}, fichas: {} };
  var CORTE = [['…', 'menu']];                                         // rama que se corta a medias
  var V = [['Volver', 'menu']];
  function son(n) { if (H.audio && H.audio.efecto) H.audio.efecto(n); }
  function coro(n) { if (H.audio && H.audio.coro) H.audio.coro(n); }
  function saludo(primero, luego) { return function (D) { var m = D.mem, t = m.visto ? luego : primero; m.visto = 1; return typeof t === 'function' ? t(D) : t; }; }

  // ================= TRAPEZOIDE JOVEN =================
  var PREG = [
    ['¿Entrego el antirreloj a los ecoicos?', 'Lo encontraste tú. Les falta a ellos. El ángel iba a decir algo y se ha quedado mirando al demonio.'],
    ['¿Me dejo puesta la corona?', 'Si te la dejas, te hace rey. Si te la arrancas, te hiere. A mi demonio le parecen bien las dos. Eso le preocupa.'],
    ['¿Es sacrílego jugar con los exvotos?', 'Alguien los entregó por una pierna. No sé. Acaba de nacerles otro a cada uno.'],
    ['¿Tiento a los ancianos con la corona?', 'Aconsejarte que sí desequilibra. Que no, también. Se han puesto a dudar del consejo.'],
    ['¿Está bien derribar exvotos a tiros?', 'Como en Rocaroma. No sé si es peor acertar o fallar. En mis hombros tampoco.']
  ];
  var HOMBROS = [
    'Un hombre, como se suele decir, es hombre debido a sus hombreras. Ahí viven. Ahora están callados: no dudo de nada.',
    'Un ángel y un demonio consejeros. Paridos sanguinolentamente. Aún no se atreven.',
    'Al ángel le ha nacido un microdemonio y al demonio un microángel. La maldad se compensa automáticamente con el retoño.',
    'Al microángel le ha nacido un nanodemonio y un nanoángel. Ya no distingo quién susurra qué.',
    'Cada uno tiene el suyo, y ese el suyo. Mientras dure la duda de la duda de la duda.',
    'Tan microscópicos que están más allá del más allá: en ese punto donde lo más pequeño coincide con lo más lejano.'
  ];
  var TIRADA = ['Ahí. Medio paso que no era mío. Sabe a escalón que falta.', 'Otro. Por otro lado. No se repite ninguno.', 'Otro más. Con regularidad dejaría de ser tropiezo.'];
  function nivel(D) { return D.mem.duda || 0; }
  function tirar(D) { var a = H.audio; D.mem.tiradas = (D.mem.tiradas || 0) + 1; son('dado'); D.llamar('tropezar'); setTimeout(function () { if (a && a.efecto) a.efecto('tropiezo'); }, 520); return 'tirada'; }
  function preguntar(i) { return function (D) { var m = D.mem; m.hechas = m.hechas || {}; m.hechas[i] = 1; m.duda = Math.min(5, nivel(D) + 1); D.llamar('dudar', m.duda); coro(m.duda); return 'd' + i; }; }
  function menuJoven() { return [['¿Qué eres?', 'ser'], ['El dado', 'rando'], ['Tus hombros', 'hombros'], ['Plantearle una decisión dudosa', 'duda'], ['Irse', null]]; }
  var joven = L.arboles.joven = { inicio: 'hola', voz: { tono: 250, tipo: 'joven', rareza: .5 }, ficha: 'joven', nodos: {
    hola: { t: saludo('Corona de espinas. A nosotros nos crece otra cosa. En los hombros.', function (D) { return nivel(D) >= 5 ? 'Habla bajo. Tengo los hombros llenos.' : 'Tú otra vez. Con la corona puesta.'; }), op: menuJoven },
    menu: { t: function (D) { return nivel(D) ? 'Di. Bajo: están susurrando.' : 'Di.'; }, op: menuJoven },
    ser: { t: 'Trapezoide puro. Uno que jamás ha resbalado.', op: [['¿Qué es un trapezoide?', 'quees'], ['¿Y los ancianos?', 'viejos'], ['Volver', 'menu']] },
    quees: { t: '¿Y qué eres tú, con eso en las sienes?', op: V },
    viejos: { t: 'Deben ir preparándose para caer después de toda una vida manteniendo el equilibrio. Por eso se visten ya de pomo de abismo.', op: [['¿Y si tocan suelo?', 'suelo'], ['Volver', 'menu']] },
    suelo: { t: 'Agravio profundo. Algo propio de los posasuelos.', op: [['¿Qué es un posasuelos?', 'posa'], ['Volver', 'menu']] },
    posa: { t: 'Un posasuelos es… No. Delante de un anciano, no.', op: CORTE },
    rando: { ficha: 'randomizador', t: 'Un randomizador. No repite. Lo tiras y el suelo deja de estar donde lo habías calculado.', op: [['Tirar el dado', tirar], ['¿Por qué buscar el tropiezo?', 'porque'], ['¿De dónde ha salido?', 'origen'], ['Volver', 'menu']] },
    tirada: { ficha: 'randomizador', t: function (D) { return TIRADA[((D.mem.tiradas || 1) - 1) % TIRADA.length]; }, op: [['Tirar otra vez', tirar], ['Volver', 'menu']] },
    porque: { t: 'Porque de viejos no podremos. Un anciano no tropieza: cae.', op: V },
    origen: { ficha: 'randomizador', t: 'Hay cercas, dados, antirrelojes. Estuvieron prohibidos.', op: [['¿Prohibidos por quién?', 'prohibido'], ['Volver', 'menu']] },
    prohibido: { t: 'Aquí eso no se pregunta.', op: V },
    hombros: { t: function (D) { return HOMBROS[nivel(D)]; }, op: [['¿Duele?', 'duele'], ['¿Qué aconsejan?', 'sirven'], ['Volver', 'menu']] },
    duele: { t: 'Nacen sanguinolentamente. Luego es solo ruido. Un bando en cada oído.', op: V },
    sirven: { t: 'Aconsejar hacia el bien sería desequilibrar hacia la bondad. Hacia el mal, hacia la malignidad. La duda es lo más neutro. Y dudando, paren.', op: V },
    duda: { t: function (D) { var n = nivel(D); return n >= 5 ? 'No más. Ya no caben.' : n ? 'Sigue. Quedan generaciones por nacer.' : 'Pregunta. No voy a contestar. La duda es lo más neutro y por tanto equilibrado.'; },
      op: function (D) { var o = [], h = D.mem.hechas || {}, n = nivel(D), i; for (i = 0; i < PREG.length && o.length < 3; i++) if (!h[i]) o.push([PREG[i][0], preguntar(i)]);
        if (n >= 5) o.push(['¿Quién viene a cazarlos?', 'caza']); if (n) o.push(['Retirar la pregunta', 'retirar']); o.push(['Volver', 'menu']); return o; } },
    retirar: { al: function (D) { D.mem.duda = 0; D.mem.hechas = {}; D.llamar('dudar', 0); coro(0); }, t: 'Retirada. Se callan. Los más pequeños tardan más: vienen de más lejos.', op: V },
    caza: { t: 'La ingeniería decapilante. Cuando los consejeros están más allá del más allá, se procede a intentar cazarlos.', op: [['¿Cómo los cazan?', 'cabeza'], ['¿Quiénes son?', 'quienes'], ['Retirar la pregunta', 'retirar'], ['Volver', 'menu']] },
    cabeza: { t: 'Sustituyen la cabeza por una metálica, clavada a través de una aureola, una ola áurica, una aurora oleante, en la base del edificio. Y lo equilibra.', op: [['Retirar la pregunta', 'retirar'], ['Volver', 'menu']] },
    quienes: { t: 'No lo sé. Vienen cuando ya no se ve a los consejeros.', op: [['Retirar la pregunta', 'retirar'], ['Volver', 'menu']] }
  } };
  PREG.forEach(function (p, i) { joven.nodos['d' + i] = { t: p[1], op: [['Otra pregunta', 'duda'], ['¿Qué llevas ahora en los hombros?', 'hombros'], ['Volver', 'menu']] }; });

  // ================= TRAPEZOIDE ANCIANO =================
  function menuAnciano(D) { return [['¿De qué te ríes?', 'risa'], ['Tu piel', 'piel'], ['Una vida de retención', 'retencion'], D.mem.rechazo ? ['El tropiezo moral, otra vez', 'rechazo2'] : ['Ofrecerle un tropiezo moral', 'oferta'], ['Irse', null]]; }
  L.arboles.anciano = { inicio: 'hola', voz: { tono: 92, tipo: 'anciano', rareza: .6 }, ficha: 'anciano', nodos: {
    hola: { t: saludo('Je. Han brotado fuertes, tus dudas. Se te ven en las sienes.', function (D) { return D.mem.rechazo ? 'El de la corona. Sigue siendo no.' : 'El de la corona. Aún la llevas.'; }), op: menuAnciano },
    menu: { t: 'Pregunta. Tengo tiempo. Todavía.', op: menuAnciano },
    risa: { t: 'De tu urdimbre. Tus dudas han brotado fuertes: se te clavan como una corona de espinas. A nosotros la duda no nos brota en la cabeza.', op: [['¿Qué quiere la corona?', 'corona'], ['Volver', 'menu']] },
    corona: { t: 'Convertirte en rey. Son las coronas las que gobiernan a través de sus portadores. Peor sería una crístoca.', op: [['¿Una crístoca?', 'cristoca'], ['Arráncamela', 'arrancar'], ['Volver', 'menu']] },
    cristoca: { t: 'Más complicada. Déjalo.', op: V },
    arrancar: { t: 'No. Hubo un rey que se provocaba terribles heridas cada vez que lo intentaba. No voy a poner yo la mano.', op: V },
    piel: { t: 'Piel de croma. Material de pomo de abismo. Lo que viene no es un tropiezo, sino una caída.', op: [['¿Cómo se hace?', 'fabrica'], ['¿Qué caída?', 'final'], ['Volver', 'menu']] },
    fabrica: { t: 'Preguntas como si se pudiera entender.', op: V },
    retencion: { t: 'He llevado a cabo una retención seminal de todas las caídas y tropiezos posibles. La ciudad entera se sostiene en eso.', op: [['¿La ciudad entera?', 'ciudad'], ['¿Y los jóvenes?', 'jovenes'], ['¿Y al final?', 'final'], ['Volver', 'menu']] },
    ciudad: { t: 'Una ciudad se sostiene en sus equilibrios. Arquitectónicos, ingenieriles, decapilantes. Y los de la moral.', op: [['¿Decapilantes?', 'decap'], ['Volver', 'menu']] },
    decap: { t: 'Hay cabezas en la base de algunos edificios. De eso un viejo no…', op: CORTE },
    jovenes: { t: 'Allá, detrás de la puerta, disfrutando de los tropiezos provocados por el randomizador. Luego se acaba.', op: V },
    final: { t: 'Me llevarán a un abismo sin fondo. Me lanzaré y esperaré que la muerte me intercepte en plena caída.', op: [['¿Y si tocas suelo?', 'suelo'], ['¿Qué hay en la caída?', 'virgen'], ['Volver', 'menu']] },
    suelo: { t: 'El cuerpo no debe tocar suelo. Es un agravio profundo. Algo propio de los posasuelos.', op: V },
    virgen: { t: 'Para una caída no hay nada más gustoso que alimentarse de un virgen de caída. Ya estarán apiñándose.', op: V },
    oferta: { t: '¿Usar tu corona para desequilibrar la duda? Lo que los jóvenes hacen con los pies, hacerlo con la conciencia.', op: [['¿Nunca se han propuesto tamaña experiencia?', 'rechazo'], ['Retirar la oferta', 'menu']] },
    rechazo: { al: function (D) { D.mem.rechazo = 1; }, t: 'No. Toda una vida sin caer en un extremo u otro y me ofreces caer en uno. Quédate tu corona de antidudas.', op: [['¿Ni por probar?', 'rechazo2'], ['Volver', 'menu']] },
    rechazo2: { t: 'Ni por probar. Yo ya solo caigo una vez. Ni hacia el bien ni hacia el mal. Hacia abajo.', op: V }
  } };

  // ================= ANCIANO EN EL TRAMPOLÍN =================
  function menuSaltador() { return [['¿Qué esperas?', 'espera'], ['Las caídas', 'caidas'], ['¿Qué nombre llevará la tuya?', 'nombre'], ['El pomo', 'pomo'], ['Dejarle solo', null]]; }
  L.arboles.saltador = { inicio: 'hola', voz: { tono: 78, tipo: 'anciano', rareza: .85, modo: [0, 112, 498, 610, 996], motivo: [4, 3, 2, 1, 0, 0], tempo: .28 }, ficha: 'caida', nodos: {
    hola: { t: saludo('No te acerques más. Tú no vienes preparado.', 'Sigo aquí. Cuando alguien cae, no sabe que está recorriendo justamente el cuerpo vertical de una caída. Yo sí.'), op: menuSaltador },
    menu: { t: 'Pregunta lo que te quede.', op: menuSaltador },
    espera: { t: 'No es un tropiezo, sino una caída: el momento en que nos volvemos caedores, caidistas…', op: [['¿Caedor o caidista?', 'cual'], ['¿Y luego?', 'luego'], ['Volver', 'menu']] },
    cual: { t: 'No es lo mismo. Ya lo verás. O no.', op: V },
    luego: { t: 'Me lanzo y espero que la muerte me intercepte en plena caída. El cuerpo no debe tocar suelo.', op: V },
    caidas: { t: 'Seres verticales que brotan del cadáver del caído. Luego son tan altas como alta ha sido la caída.', op: [['¿Están vivas?', 'vivas'], ['¿Qué te dirán?', 'dicen'], ['¿Dónde están?', 'donde'], ['Volver', 'menu']] },
    vivas: { t: 'Todo lo que de mortal tenía la caída se vuelve vida de la caída. Y se vuelve autoconsciente.', op: V },
    dicen: { t: 'No lo sé. Solo aparecen y hablan mientras alguien está cayendo.', op: V },
    donde: { t: 'Se apiñan en los barrancos, donde la estadística apunta a un nuevo cayente. Requieren ser renovadas y alimentadas.', op: V },
    nombre: { t: 'Portan el nombre del cuerpo que las inauguró. Y el de todos los que por ellas han perecido.', op: [['¿Cómo te llamas?', 'llamo'], ['Volver', 'menu']] },
    llamo: { t: 'Te lo dirá ella. Si estás cayendo para oírlo.', op: V },
    pomo: { ficha: 'pomo', t: 'Los abismos tienen pomos. Y algunas caídas tienen cerraduras que solo pueden abrirse en el aire, después de lanzarse al vacío.', op: [['¿Qué hay al otro lado?', 'otro'], ['¿Qué abre esa cerradura?', 'cerradura'], ['Volver', 'menu']] },
    otro: { ficha: 'pomo', t: 'No es que se abra un portal en el barranco. Lo que se abre es el propio espacio vacío.', op: V },
    cerradura: { t: 'Eso se sabe en el aire. Y desde el aire nadie…', op: CORTE }
  } };

  // ================= RELICARIO DE EXVOTOS =================
  function menuRelicario() { return [['Las piezas', 'piezas'], ['La tómbola de Rocaroma', 'tombola'], ['Los cristos frutales', 'cristos'], ['Pedir ayuda para la corona', 'corona'], ['Apartarse', null]]; }
  L.arboles.relicario = { inicio: 'hola', voz: { tono: 176, tipo: 'relicario', rareza: .7 }, nodos: {
    hola: { t: saludo('Mira todas las piezas. Son amputaciones en su mayoría.', function (D) { return D.mem.jugo ? 'El de las figuras de acción. Las manos quietas.' : 'Sigues muy confuso. Se te nota en las sienes.'; }), op: menuRelicario },
    menu: { t: 'Sigue mirando.', op: menuRelicario },
    piezas: { t: 'Piernas y brazos. Muy realistas. Casi diría que parecen pequeños humanos disecados.', op: [['¿Por qué las piernas y los brazos?', 'porque'], ['¿De qué están hechos?', 'hechos'], ['Hacer figuras de acción', 'figuras'], ['¿Y los dientes?', 'dientes'], ['Volver', 'menu']] },
    porque: { t: 'Supuestamente curan los problemas de esas extremidades. Tú ves algo de vudú en todo eso.', op: [['¿Milagrean?', 'funcion'], ['Volver', 'menu']] },
    funcion: { t: 'Milagrean a quienes los han entregado. No sé si ese es el funcionamiento.', op: V },
    hechos: { t: 'Eso no se pregunta en un relicario.', op: V },
    figuras: { al: function (D) { D.mem.jugo = 1; }, t: '¿Figuras de acción con exvotos? Pregúntale a un trapezoide joven si tal cosa sería sacrílega. Y mírale los hombros.', op: V },
    dientes: { t: 'Dientes no. Donde los dientes son perlas hay patrón nácar, y la gente se desdenta para salvarse de la quiebra. Aquí no llegan.', op: V },
    tombola: { t: 'En Rocaroma, un camión de tómbola. Los niños disparaban contra pelotas que tenían dentro exvotos y pequeñas vírgenes.', op: [['¿Quién los metía dentro?', 'quien'], ['¿Dónde era eso?', 'cristos'], ['Volver', 'menu']] },
    quien: { t: 'Allí los exvotos eran derribados. Aquí nos miran. Es lo que sé.', op: V },
    cristos: { t: 'Cerca de los campos de cultivo de los cristos frutales, siempre rodeados de drones luminosos en las cosechas vastas de Samaniego.', op: [['¿Cómo crece un cristo?', 'crece'], ['Volver', 'menu']] },
    crece: { t: 'No consta.', op: V },
    corona: { t: 'Aquí se entrega la parte que duele y se espera. La tuya no sale. Los ancianos tampoco han querido, ¿verdad?', op: [['¿Y qué se espera?', 'espera'], ['Volver', 'menu']] },
    espera: { t: 'Se espera. Hay piezas que llevan aquí desde antes de que yo…', op: CORTE }
  } };

  // ================= POMO DE ABISMO =================
  function girar(D) { var m = D.mem; m.abierto = !m.abierto; son(m.abierto ? 'abrir' : 'cerrar'); D.llamar(m.abierto ? 'abrir' : 'cerrar'); D.llamar('girar', m.abierto); return 'girado'; }
  function menuPomo(D) { return [['¿Qué se abre?', 'abre'], ['¿Por qué tiene pomo un abismo?', 'porque'], ['¿De qué estás hecho?', 'croma'], [D.mem.abierto ? 'Girar el pomo: cerrar' : 'Girar el pomo', girar], ['Soltar', null]]; }
  L.arboles.pomo = { inicio: 'hola', voz: { tono: 62, tipo: 'caida', rareza: 1 }, ficha: 'pomo', nodos: {
    hola: { t: function (D) { return D.mem.abierto ? 'POMO DE ABISMO. Abierto.' : 'POMO DE ABISMO. Cerrado. Lo que se abre no es una puerta.'; }, op: menuPomo },
    menu: { t: function (D) { return D.mem.abierto ? 'Abierto.' : 'Cerrado.'; }, op: menuPomo },
    abre: { t: 'No es que se abra un portal. Un abismo es solo un gran espacio vacío abierto en mitad de algún lugar, y lo que se abre es el propio espacio vacío.', op: [['¿Un vacío cualquiera?', 'devora'], ['¿Y adónde se cruza?', 'adonde'], ['Volver', 'menu']] },
    devora: { t: 'No uno cualquiera. Para que sea abismo ha de ser un vacío que de algún modo pueda devorarte, como en las grandes caídas.', op: V },
    adonde: { t: 'Se cruza.', op: V },
    porque: { t: 'Es algo propio de la ciudad de Hermenia. Al tener pomos, estas caídas pueden abrirse y, por tanto, ser cruzadas.', op: [['¿Quién los puso?', 'quien'], ['¿Y las cerraduras?', 'cerradura'], ['Volver', 'menu']] },
    quien: { t: '…', op: V },
    cerradura: { t: 'Algunas caídas tienen cerraduras que solo pueden abrirse en el aire, después de lanzarse al vacío. No es asunto del pomo.', op: V },
    croma: { t: 'De lo que visten los ancianos. O ellos visten de mí. Qué fue antes no…', op: CORTE },
    girado: { t: function (D) { return D.mem.abierto ? 'Abierto. Es el mismo vacío. Ahora puede ser cruzado.' : 'Cerrado. Ya no se cruza: se cae.'; }, op: function (D) { return [[D.mem.abierto ? 'Girar otra vez: cerrar' : 'Girar otra vez: abrir', girar], ['Volver', 'menu']]; } }
  } };

  // ================= ECOICO =================   (habla repitiendo la cola de cada frase; el antirreloj lo ENCONTRÓ Nahl: aquí solo lo reclaman)
  function menuEcoico() { return [['¿Quiénes sois?', 'ser'], ['Las paredes', 'paredes'], ['La caverna', 'caverna'], ['El antirreloj', 'reloj'], ['Irse', null]]; }
  L.arboles.ecoico = { inicio: 'hola', efecto: 'eco', voz: { tono: 205, tipo: 'eco', rareza: .5, canon: true }, ficha: 'ecoico', nodos: {
    hola: { t: saludo('Te oímos llegar… llegar. Tus pasos no se repiten… piten.', 'Vuelves… elves.'), op: menuEcoico },
    menu: { t: 'Di… di. Y espera a que vuelva… elva.', op: menuEcoico },
    ser: { t: 'Ecoicos… coicos. Sin eco no hay palabra… labra. Lo que no vuelve no se ha dicho… dicho.', op: [['¿Y donde no hay eco?', 'silencera'], ['Volver', 'menu']] },
    silencera: { t: 'Silenceras… ceras. Allí quedan las hapaxias… axias. No vamos… vamos.', op: [['¿Hapaxias?', 'hapax'], ['Volver', 'menu']] },
    hapax: { t: 'Hapaxias… … No vuelve… elve. Ya lo has oído… oído.', op: V },
    paredes: { t: 'Las paredes oyen… oyen. Y devuelven solo lo que han entendido… dido. A una pared sorda no se le habla… habla.', op: V },   // PROPUESTA (no es del autor): "las paredes oyen" tomado como ley
    caverna: { t: 'Nos ponemos en círculo… círculo. Gritamos palabras a las galerías… rías. Vuelven otras… otras.', op: [['¿Para qué?', 'para'], ['Volver', 'menu']] },
    para: { t: 'Preguntamos… tamos. Para que ella nos… nos…', op: CORTE },
    reloj: { t: 'Nos falta un antirreloj… reloj. Suena en tu bolsillo… sillo.', op: [['Lo encontré', 'encontre'], ['¿Era vuestro?', 'vuestro'], ['Callar', 'callar'], ['Volver', 'menu']] },
    encontre: { t: 'Encontrado… trado. Lo que se pierde vuelve… elve. Tarde y cambiado… biado.', op: [['¿Era vuestro?', 'vuestro'], ['Volver', 'menu']] },
    vuestro: { t: 'Nuestro… estro. Vuestro… estro. Depende de quién lo diga el último… último.', op: V },
    callar: { t: 'Callas… allas. El silencio también vuelve… elve.', op: V }
  } };

  // ================= CAVERNA MUTABLE =================
  // No habla por su cuenta: devuelve lo que se le grita, un cambio fonético más allá cada vez. La última palabra se corta.
  var CADENA = { quieren: ['quieren', 'hieren', 'huelen', 'mienten'], 'homúnculo': ['homúnculo', 'cúmulo', 'íncubo', 'iluso', 'intruso'],   // las dos cadenas del corpus
    corona: ['corona', 'corola', 'cola', 'cala', 'caída'],                                                                 // PROPUESTA (no es del autor)
    quien: ['¿quién eres?', '¿quién hieres?', '¿a quién hueles?', '¿a quién mientes?'], nucleo: ['núcleo', 'cúmulo', 'íncubo', 'iluso', 'intruso'] };   // PROPUESTA (no es del autor): reutilizan las dos cadenas del corpus
  function gritar(k) { return function (D) { D.mem.cad = k; D.mem.i = 1; return 'eco'; }; }
  function menuCaverna() { return [['Gritar «quieren»', gritar('quieren')], ['Gritar «homúnculo»', gritar('homúnculo')], ['Gritar «corona»', gritar('corona')], ['Gritar una pregunta', 'preg'], ['Salir', null]]; }
  L.arboles.caverna = { inicio: 'hola', efecto: 'deforma', voz: { tono: 176, tipo: 'eco', rareza: 1, deriva: -70, tempo: .3 }, ficha: 'caverna', nodos: {
    hola: { t: 'Sus galerías se mueven como una garganta: traga la palabra y devuelve otra. No habla por su cuenta.', op: menuCaverna },
    menu: { t: 'La garganta vuelve a abrirse.', op: menuCaverna },
    preg: { t: 'La garganta se abre más.', op: [['«¿Quién eres?»', gritar('quien')], ['«¿Qué hay en el Núcleo?»', gritar('nucleo')], ['Volver', 'menu']] },
    eco: { t: function (D) { var c = CADENA[D.mem.cad] || CADENA.quieren, i = Math.min(D.mem.i || 1, c.length - 1), w = c[i]; return i >= c.length - 1 ? '…' + w + '… ' + w.slice(0, Math.ceil(w.length * .6)) + '—' : '…' + w + '… ' + w + '… ' + w + '.'; },
      op: function (D) { var c = CADENA[D.mem.cad] || CADENA.quieren, i = Math.min(D.mem.i || 1, c.length - 1), o = []; if (i < c.length - 1) o.push(['Gritar «' + c[i] + '»', function (D) { D.mem.i = i + 1; return 'eco'; }]); o.push(['Gritar otra palabra', 'menu'], ['Salir', null]); return o; } }
  } };

  // ================= SERPIENTE DE ENAMORADO (Delmiria) =================
  function menuSerpiente() { return [['¿Qué eres?', 'ser'], ['Las corrientes', 'corrientes'], ['Tus ojos', 'ojos'], ['Hablarle de trámites', 'tramite'], ['Irse', null]]; }
  L.arboles.serpiente = { inicio: 'hola', voz: { tono: 140, tipo: 'sibilante', rareza: .6 }, ficha: 'serpiente', nodos: {
    hola: { t: saludo('Sss. No te acerques dormido.', function (D) { return D.mem.calma ? 'Sss. Sigue con los trámites. Casi no me acuerdo de nadie.' : 'Sss. Alguien sigue soñando.'; }), op: menuSerpiente },
    menu: { t: 'Pregunta. Me muevo mientras tanto.', op: menuSerpiente },
    ser: { t: 'En Delmiria, cuando alguien sueña con un amante, se transforma en una serpiente gigantesca. No hay nada más peligroso que alguien enamorado yéndose a la cama.', op: [['¿Quién te sueña?', 'quien'], ['¿Por qué te agitas así?', 'ondas'], ['Volver', 'menu']] },
    quien: { t: 'No declaró su estado emocional a las autoridades. Por eso nadie me ha aislado.', op: V },
    ondas: { t: 'Las serpientes nacidas de un mal de amores nos agitamos en violentas corrientes, imitando las ondas de la radio o de una canción.', op: [['¿Qué suena?', 'suena'], ['Volver', 'menu']] },
    suena: { t: 'Sss. Una palabra. Si la oyera entera dejaría de…', op: CORTE },
    corrientes: { t: 'Las serpientes somos la reencarnación de corrientes de aire, de agua o eléctricas que ya han fallecido. Una corriente vive para agitar el cabello de alguien y luego muere.', op: [['¿Y cuando mueras tú?', 'muere'], ['¿Siempre habéis reptado?', 'alianza'], ['Volver', 'menu']] },
    muere: { t: 'Corriente otra vez. Así, las corrientes se mueven creyendo que todavía son serpientes, y las serpientes, creyendo que todavía son corrientes.', op: V },
    alianza: { t: 'Al principio de los tiempos nos movíamos a cuatro patas. Las corrientes se introdujeron en nuestro cuerpo y nos enseñaron a ondear, a reptar, a sibilar.', op: V },
    ojos: { t: 'Son drogas. El izquierdo es una píldora de insomnio, el derecho un hipnótico para dormir.', op: [['¿Y los dos a la vez?', 'dos'], ['¿Me das uno?', 'dame'], ['Volver', 'menu']] },
    dos: { t: 'Estás dormido e insomne a la vez. Un sueño intenta despertarte y otro te secuestra para que no despiertes: así no desaparece.', op: V },
    dame: { t: '¿Cuál de los dos te falta?', op: V },
    tramite: { al: function (D) { D.mem.calma = (D.mem.calma || 0) + 1; D.llamar('calmar', D.mem.calma); }, t: function (D) { return D.mem.calma > 1 ? 'Más. Sss. Nada que tenga que ver con el amor. La imagen se me va.' : 'Formularios. Plazos. Sss. Así intentan dormirnos: voces pregrabadas que hablan de cosas aburridas y burocráticas.'; }, op: [['Seguir con los trámites', 'tramite'], ['Nombrarle a su amante', 'amante'], ['Volver', 'menu']] },
    amante: { al: function (D) { D.mem.calma = 0; D.llamar('agitar'); }, t: 'Sss. No. Vuelve la imagen obsesiva. Apártate.', op: V }
  } };

  // ================= CORONA DE ESPINAS (de antidudas) =================
  function menuCorona() { return [['¿Qué quieres de mí?', 'quiere'], ['¿De dónde has salido?', 'flores'], ['El rey más sabio', 'rey'], ['Intentar arrancársela', 'tiron'], ['Dejarla estar', null]]; }
  var TIRON = ['Espinas. Estoy hecha para que no puedas.', 'Otra herida. Intento tripularte en los momentos más confusos, donde solo puedes ser regente de ti mismo.', 'Insiste. Cada tirón es una duda menos. También me sirve.'];
  L.arboles.corona = { inicio: 'hola', voz: { tono: 1320, tipo: 'pito', rareza: .6 }, ficha: 'corona', nodos: {
    hola: { t: saludo('Quieta, cabeza. Una profusión de dudas y confusiones me ha hecho nacer.', function (D) { return D.mem.tirones ? 'Te duelen las manos. No vuelvas a intentarlo.' : 'Sigues dudando. Por eso sigo aquí.'; }), op: menuCorona },
    menu: { t: 'Pregunta poco. Preguntar es dudar.', op: menuCorona },
    quiere: { t: 'Convertirte en rey. Si me dejas puesta, te llevaré a moverte en busca de las acciones que te convertirán en rey.', op: [['¿Rey de qué?', 'dque'], ['¿Gobiernas tú?', 'gobierna'], ['Volver', 'menu']] },
    dque: { t: 'Camina. Ya lo irás viendo.', op: V },
    gobierna: { t: 'Son las coronas las que gobiernan a través de sus portadores. Los reyes deberían incluso dormir con ellas.', op: V },
    flores: { t: 'En los jardines laterales aún se oye el revuelo de las flores. Vieron cómo sus espinas eran amputadas para construirme a toda velocidad.', op: V },
    rey: { t: 'El rey más sabio de todos los que ha habido en Virreina jamás de los jamases podía quitarse la corona: le entrarían las dudas.', op: [['¿Y si se la quitaba?', 'proteccion'], ['¿Eres una crístoca?', 'cristoca'], ['Volver', 'menu']] },
    proteccion: { t: 'Aquella corona desarrolló sistemas de protección. El rey se provocaba terribles heridas cada vez que intentaba quitársela.', op: V },
    cristoca: { t: 'No. Da gracias. Una crístoca te habría…', op: CORTE },
    tiron: { al: function (D) { D.mem.tirones = (D.mem.tirones || 0) + 1; D.llamar('tirar', D.mem.tirones); }, t: function (D) { return TIRON[Math.min(D.mem.tirones, TIRON.length) - 1]; }, op: [['Tirar otra vez', 'tiron'], ['Pedir ayuda a los ancianos', 'ancianos'], ['Volver', 'menu']] },
    ancianos: { t: 'Ya se han negado. No quisieron caer en un extremo u otro. Nadie va a quitarme.', op: V }
  } };

  // ================= ULTRÓNICO (sismoide de Silgan) =================   (si Silgan es alguien o un sitio queda abierto: 'quien' y 'donde' se contradicen a propósito)
  function manivela(D) { D.mem.vueltas = (D.mem.vueltas || 0) + 1; son('paso'); D.llamar('girar', D.mem.vueltas); return 'lectura'; }
  function menuUltronico() { return [['¿Qué eres?', 'ser'], ['Girar la manivela', manivela], ['Silgan', 'silgan'], ['¿Miente este suelo?', 'paisajes'], ['Irse', null]]; }
  L.arboles.ultronico = { inicio: 'hola', voz: { tono: 310, tipo: 'hojalata', rareza: .7 }, ficha: 'ultronico', nodos: {
    hola: { t: saludo('No te fíes del suelo hasta que yo lo diga.', 'Sigues en pie. El suelo aún no te ha mentido. O no lo has notado.'), op: menuUltronico },
    menu: { t: 'Di. Tengo la manivela a mano.', op: menuUltronico },
    ser: { t: 'Ultrónico. Gorguera de hojalata, vientre de sismógrafo circular, manivela. Detecto las mentiras del terreno.', op: [['¿Y esos hilos?', 'hilos'], ['¿Dónde te criaste?', 'patios'], ['Volver', 'menu']] },
    hilos: { t: 'Amamos. Nos apareamos entrelazando los hilos. No preguntes quién los sujeta.', op: V },
    patios: { t: 'Patios abisales. Infancia. Adolescencia. Allí nos enseñan a no…', op: CORTE },
    lectura: { t: function (D) { return (D.mem.vueltas || 1) % 2 ? 'La aguja apenas se mueve. Este suelo dice la verdad. De momento.' : 'Tiembla. Calles, escaleras y montañas pueden cambiar cuando el paisaje tiene hambre.'; }, op: [['Girar otra vez', manivela], ['Volver', 'menu']] },
    silgan: { t: 'Silgan nos emplea para cartografiar cavernas. Radar-canto, antes de la minería.', op: [['¿Quién es Silgan?', 'quien'], ['¿Dónde está Silgan?', 'donde'], ['¿Cómo se mide un mapa?', 'mapa'], ['Volver', 'menu']] },
    quien: { t: 'A Silgan se va.', op: V },
    donde: { t: 'Silgan no está en ningún sitio. Silgan manda.', op: V },
    mapa: { t: 'Si la vida es un viaje, cada paso roba años, y los mapas se miden en arrugas.', op: V },
    paisajes: { t: 'Los paisajes mentirosos alteran su topografía para extraviarte. Se alimentan del tiempo muerto que pierdes.', op: [['¿Y vosotros?', 'ocio'], ['¿Qué hacen con ese tiempo?', 'tiempo'], ['Volver', 'menu']] },
    ocio: { t: 'Simulamos ocio. Tiempo ocioso artificial. Se lo damos de comer al paisaje.', op: V },
    tiempo: { t: 'No lo sé. Pregunta a quien lleve dedales de estroncio-cobalto. O canarios disonantes.', op: V }
  } };

  // ================= ANTIRRELOJ =================   (canon del autor: Nahl lo ENCONTRÓ y lo lleva encima)
  var HORAS = ['14,23356', '2,61562'];
  function hora(D) { var m = D.mem; m.n = (m.n || 0) + 1; m.num = HORAS[m.n - 1] || (1 + Math.random() * 23).toFixed(5).replace('.', ','); m.larga = Math.random() < .5; return 'hora'; }
  function menuReloj() { return [['¿Qué hora es?', hora], ['Las agujas', 'agujas'], ['¿De quién eres?', 'dueno'], ['¿Qué es el tiempo?', 'tiempo'], ['Guardarlo', null]]; }
  L.arboles.antirreloj = { inicio: 'hola', voz: { tono: 900, tipo: 'tic', rareza: .8, irracional: true }, ficha: 'antirreloj', nodos: {
    hola: { t: saludo('Tic. Tac tac. Tic. No esperes que lo repita.', 'Otra vez tú. Otra hora.'), op: menuReloj },
    menu: { t: 'Pregunta. No respondo dos veces igual.', op: menuReloj },
    hora: { t: function (D) { var m = D.mem; return 'Cerca de las ' + (m.num || HORAS[0]) + '. Aguja ' + (m.larga ? 'larga: muy cerca.' : 'retraída: aún lejos.') + (m.n % 3 === 0 ? ' Casi la medianoche de la mañana.' : ''); }, op: [['Preguntar otra vez', hora], ['Volver', 'menu']] },
    agujas: { t: 'Se alargan y se acortan. Una aguja larga próxima al dos indica cercanía al dos. Retraída, lejanía.', op: [['¿Cercanía de qué?', 'cerca'], ['Darle cuerda con regularidad', 'chispas'], ['Volver', 'menu']] },
    cerca: { t: 'De algo que también se mueve.', op: V },
    chispas: { al: function (D) { D.mem.chispa = 1; son('dado'); }, t: 'Chispas. Con regularidad, no.', op: [['Envolverlo en un paño sin patrón', 'pano'], ['¿Por qué no?', 'atras'], ['Volver', 'menu']] },
    atras: { t: 'Lo regular atrae a los atrasiados: respiraciones, pisadas. La irregularidad te protege. Por eso adaptas a mí la respiración y los pasos.', op: V },
    pano: { al: function (D) { D.mem.chispa = 0; }, t: 'Hebras que no se repiten. Así sí. Me calmo.', op: V },
    dueno: { t: 'Me encontraste. Los ecoicos dicen que les falto. De quién era la mano anterior no lo marco.', op: [['¿Debo entregarte?', 'devolver'], ['Volver', 'menu']] },
    devolver: { t: 'Decisión dudosa. Plantéasela a un trapezoide joven.', op: V },
    tiempo: { t: 'Si el tiempo es dinero, hay bancos que almacenan edades, usureros que hipotecan futuros y mendigos que piden segundos en las plazas.', op: [['¿Adónde vamos?', 'adonde'], ['Volver', 'menu']] },
    adonde: { t: 'A Queralt. Por abajo. ¿Para qué? Eso lo sabías tú.', op: [['¿Qué había en el taller?', 'taller'], ['Volver', 'menu']] },
    taller: { t: 'Otro como yo. Averiado. Tu mentor lo tenía para…', op: CORTE }
  } };

  // ================= PUERTA (umbral; H.dialogo.npc.destino = 'cruasilo' | 'delmiria' | 'caverna' | 'rocaroma') =================
  // Solo la del Cruasilo se abre: "Entrar" llama a H.viajar('organum') y cierra el diálogo. Las demás siguen cerradas.
  var TRAS = {
    cruasilo: ['Detrás ruge un motor. Hay nubes dentro. Algo ahí piensa en voz alta.', 'Un zumbido grave. Y alguien, de uno en uno, repitiéndolo.'],
    delmiria: ['Detrás, alguien enamorado se va a la cama. Aún no se abre.', 'Voces pregrabadas. Cosas aburridas y burocráticas.'],
    caverna: ['Detrás, galerías que se mueven como una garganta. Aún no se abre.', 'Una palabra que vuelve cambiada.'],
    rocaroma: ['Detrás, un camión de tómbola. Aún no se abre.', 'Disparos de feria. Algo pequeño que cae.']
  };
  function dest(D) { return D.npc && D.npc.destino; }
  function tras(i) { return function (D) { var d = TRAS[dest(D)]; return d ? d[i] : (i ? 'Nada. Todavía.' : 'Un umbral cerrado. Aún no se abre.'); }; }
  function entrar(D) { son('abrir'); D.llamar('abrir'); D.mem.cruzada = 1; if (H.viajar) H.viajar('organum'); return null; }
  function opPuerta(otra) { return function (D) { return dest(D) === 'cruasilo' ? [otra, ['Entrar', entrar], ['Apartarse', null]] : [otra, ['Empujar', 'empujar'], ['Apartarse', null]]; }; }
  L.arboles.puerta = { inicio: 'hola', voz: { tono: 110, tipo: 'relicario', rareza: .4, motivo: [0, 0, 2, 0], tempo: .26 }, nodos: {
    hola: { t: tras(0), op: opPuerta(['Escuchar', 'oir']) },
    oir: { t: tras(1), op: opPuerta(['Llamar', 'llamar']) },
    llamar: { t: 'Nadie contesta. Lo de dentro ha parado un momento.', op: opPuerta(['Escuchar', 'oir']) },
    empujar: { al: function () { son('cerrar'); }, t: 'No cede. Aún no.', op: [['¿Cuándo?', 'cuando'], ['Escuchar', 'oir'], ['Apartarse', null]] },
    cuando: { t: 'Aún no.', op: [['¿Quién la abre?', 'quien'], ['Apartarse', null]] },
    quien: { t: '…', op: [['Apartarse', null]] }
  } };

  // ================= CRISTO FRUTAL (cosechas vastas de Samaniego) =================
  function menuCristo() { return [['¿Qué eres?', 'ser'], ['Los drones', 'drones'], ['La cosecha', 'cosecha'], ['La tómbola de Rocaroma', 'tombola'], ['Irse', null]]; }
  L.arboles.cristo = { inicio: 'hola', voz: { tono: 130, tipo: 'relicario', rareza: .3, modo: [0, 204, 386, 702, 884], motivo: [0, 2, 1, 2, 4, 2], tempo: .3 }, ficha: 'cristo', nodos: {
    hola: { t: saludo('Estoy en sazón. No me toques todavía.', 'Sigues ahí. Los drones también.'), op: menuCristo },
    menu: { t: 'Pregunta despacio.', op: menuCristo },
    ser: { t: 'Un cristo frutal. De los campos de cultivo de Samaniego.', op: [['¿Cómo crece un cristo?', 'crece'], ['¿Naciste o te plantaron?', 'plantar'], ['Volver', 'menu']] },
    crece: { t: 'Hacia arriba. Lo demás no consta.', op: V },
    plantar: { t: 'Antes de la flor hubo un…', op: CORTE },
    drones: { t: 'Luminosos. Nos rodean siempre en las cosechas vastas de Samaniego.', op: [['¿Os vigilan u os alumbran?', 'vigilan'], ['¿Llevan algo?', 'llevan'], ['Volver', 'menu']] },
    vigilan: { t: 'Rodean.', op: V },
    llevan: { t: 'A las vírgenes las llevan. A nosotros nos rodean.', op: V },
    cosecha: { t: 'Somos el fruto del madero. Tenemos temporada. Al que no se cosecha a tiempo se le pasa la hora.', op: [['¿Quién os cosecha?', 'quien'], ['¿Adónde vais después?', 'despues'], ['Volver', 'menu']] },   // PROPUESTA (no es del autor): "fruto del árbol de la cruz" tomado como ley
    quien: { t: '…', op: V },
    despues: { t: 'Eso no lo sabe la fruta.', op: V },
    tombola: { t: 'Se oye desde los campos. Los niños disparan contra pelotas que tienen dentro exvotos y pequeñas vírgenes.', op: V }
  } };

  // ================= VIRGEN TRANSPORTADA POR DRON =================   (canon dicho por el autor: hay vírgenes transportadas por drones)
  function menuVirgen() { return [['¿Quién eres?', 'ser'], ['¿Adónde te llevan?', 'adonde'], ['El dron', 'dron'], ['La tómbola', 'tombola'], ['Irse', null]]; }
  L.arboles.dron_virgen = { inicio: 'hola', voz: { tono: 520, tipo: 'hojalata', rareza: .35, modo: [0, 204, 386, 702, 1088], motivo: [0, 4, 2, 4, 0, 3], tempo: .24 }, ficha: 'dron_virgen', nodos: {
    hola: { t: saludo('No bajo. Me llevan.', 'Seguimos en el aire.'), op: menuVirgen },
    menu: { t: 'Di. Desde ahí abajo se te oye.', op: menuVirgen },
    ser: { t: 'Una virgen pequeña. De las que van por el aire.', op: [['¿Virgen de qué?', 'deque'], ['¿Por qué no bajas?', 'asume'], ['Volver', 'menu']] },
    deque: { t: '¿Y tú, rey de qué?', op: V },
    asume: { t: 'A una virgen se la asume. Aquí lo hacen los drones, por turnos. Ninguna sube sola.', op: V },   // PROPUESTA (no es del autor): la Asunción tomada como ley de transporte
    adonde: { t: 'No me lo dicen. Me transportan.', op: [['¿Desde dónde?', 'desde'], ['Volver', 'menu']] },
    desde: { t: 'Desde antes de la pelota. No. Desde…', op: CORTE },
    dron: { t: 'Luminoso. De los que rodean a los cristos frutales en las cosechas de Samaniego. Este me lleva a mí.', op: V },
    tombola: { t: 'En Rocaroma hay pequeñas vírgenes dentro de las pelotas, con los exvotos. Los niños disparan contra ellas.', op: [['¿Tú estuviste dentro?', 'dentro'], ['Volver', 'menu']] },
    dentro: { t: 'Eso no se le pregunta a quien va por el aire.', op: V }
  } };

  // ================= RECORTE: «Escuchar lo que murmura» =================
  // Cada ser murmura una frase compuesta al azar con trozos de SUS frases: [quién] + [qué hace] + [dónde o cómo]. Cualquier combinación es gramatical; no repite.
  var MUR = {
    joven: [['El ángel', 'Un escalón que falta', 'El dado', 'La duda de la duda'], ['se queda mirando al demonio', 'no se repite', 'pare sanguinolentamente', 'deja de estar donde lo habías calculado'], ['en los hombros.', 'más allá del más allá.', 'mientras dure la duda.', 'por otro lado.']],
    anciano: [['Una ciudad', 'La muerte', 'Tu urdimbre', 'Toda una vida'], ['se sostiene', 'espera', 'se clava', 'cae una sola vez'], ['en sus equilibrios.', 'en plena caída.', 'como una corona de espinas.', 'hacia abajo.', 'detrás de la puerta.']],
    saltador: [['Una caída', 'El cuerpo', 'La estadística', 'Quien cae'], ['brota', 'no toca suelo', 'apunta', 'se abre'], ['del cadáver del caído.', 'en el aire.', 'a un nuevo cayente.', 'después de lanzarse al vacío.', 'mientras alguien está cayendo.']],
    relicario: [['Una pierna', 'Un cristo frutal', 'Una pequeña virgen', 'La parte que duele'], ['se entrega', 'milagrea', 'se espera', 'se cosecha'], ['en una tómbola.', 'entre drones luminosos.', 'en los campos de Samaniego.', 'dentro de una pelota.']],
    pomo: [['Un abismo', 'El propio vacío', 'Una caída', 'Lo que se abre'], ['se abre', 'se cruza', 'puede devorarte', 'tiene cerradura'], ['en mitad de algún lugar.', 'en el aire.', 'como en las grandes caídas.', 'en Hermenia.']],
    ecoico: [['La palabra', 'El silencio', 'Lo que se pierde', 'Un antirreloj'], ['vuelve', 'suena', 'no se ha dicho', 'se grita en círculo'], ['tarde y cambiado… biado.', 'en tu bolsillo… sillo.', 'a las galerías… rías.', 'donde no hay eco… eco.']],
    serpiente: [['Una corriente', 'Un sueño', 'El ojo izquierdo', 'Alguien enamorado'], ['se agita', 'te secuestra', 'se reencarna', 'avanza curvándose'], ['creyendo que todavía es serpiente.', 'al ritmo de la radio.', 'junto a una ventana abierta.', 'para que no despiertes.']],
    corona: [['Una corona', 'Un rey', 'Una espina', 'Tu duda'], ['gobierna', 'se hiere', 'nace a toda velocidad', 'duerme'], ['a través de su portador.', 'en los jardines laterales.', 'en los momentos más confusos.', 'en las sienes.']],
    ultronico: [['El suelo', 'Un paisaje', 'Cada paso', 'Silgan'], ['miente', 'tiene hambre', 'roba años', 'cambia de sitio'], ['antes de la minería.', 'en patios abisales.', 'cuando nadie gira la manivela.', 'y se mide en arrugas.']],
    antirreloj: [['Una aguja', 'Un banco', 'Un mendigo', 'La hora'], ['se alarga', 'almacena edades', 'pide segundos', 'no se repite'], ['en las plazas.', 'cerca del dos.', 'con chispas.', 'por abajo, hacia Queralt.']],
    cristo: [['Un cristo frutal', 'La cosecha', 'Un dron luminoso', 'El fruto del madero'], ['madura', 'espera', 'tiene temporada', 'pesa'], ['en las cosechas vastas de Samaniego.', 'entre drones luminosos.', 'cerca de la tómbola.', 'a su hora.']],
    dron_virgen: [['Una virgen pequeña', 'El dron', 'La pelota', 'Quien va por el aire'], ['sube', 'no baja', 'espera turno', 'gira'], ['sobre las cosechas de Samaniego.', 'con los exvotos.', 'por turnos.', 'sin que nadie le diga adónde.']],
    puerta: [['Algo', 'Lo de dentro', 'Una voz', 'El umbral'], ['espera', 'se ha parado', 'no cede', 'escucha'], ['todavía.', 'detrás.', 'un momento.', 'aún no.']]
  };
  function al(a) { return a[Math.floor(Math.random() * a.length)]; }
  function murmura(id) { return function (D) {
    var u = D.mem.mur = D.mem.mur || {}, k, n = 0, m = MUR[id];
    do { if (id === 'caverna') { var c = [], i; for (i = 0; i < 4; i++) c.push(al(CADENA[al(Object.keys(CADENA))].slice(1)).replace(/[¿?]/g, '')); k = '…' + c.slice(0, 3).join('… ') + '… ' + c[3].slice(0, Math.ceil(c[3].length * .6)) + '—'; } else k = al(m[0]) + ' ' + al(m[1]) + ' ' + al(m[2]); n++; } while (u[k] && n < 60);
    u[k] = 1; return k; }; }
  Object.keys(L.arboles).forEach(function (id) {
    var T = L.arboles[id], vuelta = T.nodos.menu ? 'menu' : 'hola';
    function con(op) { return function (D) { var o = (typeof op === 'function' ? op(D) : op).slice(), i = o.length - 1; while (i > 0 && o[i][1] !== null) i--; o.splice(o[i][1] === null ? i : o.length, 0, ['Escuchar lo que murmura', 'murmullo', 'tenue']); return o; }; }
    T.nodos.hola.op = con(T.nodos.hola.op); if (T.nodos.menu) T.nodos.menu.op = con(T.nodos.menu.op);
    T.nodos.murmullo = { t: murmura(id), op: [['Seguir escuchando', 'murmullo', 'tenue'], ['Volver', vuelta]] };
  });

  // Palabras del lore que tiemblan, laten o cambian de tinta en el texto (se comparan por el comienzo de la palabra, sin mayúsculas).
  L.claves = ['posasuelos', 'caidista', 'caedor', 'hombrera', 'pomo', 'microdemonio', 'microángel', 'nanoángel', 'nanodemonio', 'decapilante', 'randomizador', 'antirreloj', 'crístoca', 'hapaxia', 'silencera',
    'queralt', 'núcleo', 'silgan', 'exvoto', 'croma', 'urdimbre', 'virreina', 'delmiria', 'hermenia', 'rocaroma', 'samaniego', 'atrasiado', 'abismo', 'cayente', 'cristos', 'vírgenes'];

  // ================= FICHAS =================   (la enciclopedia: datos firmes del corpus; "ignora" = lagunas que el propio archivo reconoce)
  L.fichas = {
    joven: { rotulos: ['Déjele tropezar', 'Mire las hombreras', 'Plantee una duda', 'No lo decapite'], nombre: 'Trapezoide joven', que: 'Ser consagrado al equilibrio físico y moral. Jamás ha resbalado por su cuenta; todavía puede saborear el tropiezo.',
      habitat: 'Hermenia. En el Cruasilo, detrás de la puerta, alrededor del randomizador.',
      costumbres: ['Disfruta de los tropiezos provocados por el randomizador.', 'En las hombreras lleva un ángel y un demonio; ante una decisión dudosa le nacen consejeros cada vez más pequeños.', 'A un trapezoide puro lo busca la ingeniería decapilante.'],
      ignora: ['Qué es exactamente un posasuelos.', 'Quién prohibió los randomizadores, y cuándo.'] },
    anciano: { rotulos: ['No lo haga tropezar', 'Mire la piel de croma', 'Llévelo al abismo', 'Que no toque suelo'], nombre: 'Trapezoide anciano', que: 'Trapezoide que ha llevado a cabo una retención de todas las caídas y tropiezos posibles de una vida. Viste piel de croma, el material de un pomo de abismo.',
      habitat: 'Hermenia. Se le encuentra en el Cruasilo; al final, en el borde de un abismo sin fondo.',
      costumbres: ['Cree que la ciudad entera se sostiene gracias a su equilibrio.', 'Se ríe un poco, entre los suyos, de las coronas de espinas ajenas.', 'Cae una sola vez: se lanza y espera que la muerte lo intercepte en plena caída. El cuerpo no debe tocar suelo.', 'Rechazó el tropiezo moral.'],
      ignora: ['Cómo se fabrica la piel de croma.', 'Qué le dirán las caídas.'] },
    caida: { rotulos: ['Caiga para oírla', 'Pregunte su nombre', 'Aliméntela', 'Busque la cerradura en el aire'], nombre: 'Caída', que: 'Ser vertical que brota del cadáver de un caído. Es tan alta como alta fue la caída; lo que tenía de mortal se vuelve su vida.',
      habitat: 'Abismos y barrancos: donde la estadística apunta a un nuevo cayente. Allí se apiñan.',
      costumbres: ['Solo aparece y habla mientras alguien está cayendo, y solo si la caída asegura la muerte.', 'Porta el nombre del cuerpo que la inauguró y los de todos los que por ella han perecido.', 'Requiere ser renovada y alimentada. Nada le es más gustoso que un virgen de caída.'],
      ignora: ['Qué dice.', 'Qué abren las cerraduras que algunas tienen.', 'En qué se distingue un caedor de un caidista.'] },
    randomizador: { rotulos: ['Tire sin compás', 'No repita', 'Evite la regularidad', 'Tropiece'], nombre: 'Randomizador', que: 'Dispositivo que produce patrones que no se repiten: antirritmos. Puede ser cerca, dado o antirreloj.',
      habitat: 'Hermenia, entre los trapezoides jóvenes. Y en manos de viajeros.',
      costumbres: ['Los trapezoides jóvenes lo emplean para experimentar tropiezos.', 'Defiende de los atrasiados, atraídos por la repetición rítmica.', 'Puede soltar chispas si se manipula con excesiva regularidad.'],
      ignora: ['Quién los prohibió, y cuándo.', 'Qué son, por dentro, los atrasiados.'] },
    pomo: { rotulos: ['Gire', 'Cruce', 'No busque portal', 'Compruebe que devora'], nombre: 'Pomo de abismo', que: 'En Hermenia los abismos, los barrancos y otras caídas gigantescas tienen pomo. Al tenerlo pueden abrirse y, por tanto, ser cruzados.',
      habitat: 'Hermenia: donde haya un vacío que pueda devorar.',
      costumbres: ['No abre un portal: lo que se abre es el propio espacio vacío.', 'De su material es la piel de croma de los trapezoides ancianos.', 'Solo lo tienen los vacíos que pueden devorarte.'],
      ignora: ['Quién puso los pomos.', 'Cómo sale una piel de un pomo.', 'Adónde se cruza.'] },
    ecoico: { rotulos: ['Hable con eco', 'Grite en círculo', 'Espere a que vuelva', 'Escuche su bolsillo'], nombre: 'Ecoico', que: 'Miembro de un pueblo cuya comunicación necesita eco y resonancia.',
      habitat: 'Lugares que resuenan. La caverna mutable.',
      costumbres: ['Domina los materiales que reflejan el sonido y la ecolocalización.', 'En la caverna forma círculos con los suyos y grita palabras a las galerías.', 'Echa en falta un antirreloj.'],
      ignora: ['Para qué interroga.', 'Si el antirreloj que encontró Nahl era el suyo.'] },
    caverna: { rotulos: ['Grite una palabra', 'Recoja otra', 'Repita lo devuelto', 'No espere respuesta'], nombre: 'Caverna mutable', que: 'Caverna que modifica sus galerías como una garganta y transforma las palabras que recibe por cambios fonéticos graduales.',
      habitat: 'Bajo tierra, donde los ecoicos forman sus círculos.',
      costumbres: ['quieren, hieren, huelen, mienten.', 'homúnculo, cúmulo, íncubo, iluso, intruso.', 'No habla por su cuenta ni genera frases.'],
      ignora: ['Qué relación tiene con Nahl.', 'Para qué la interrogan los ecoicos.'] },
    serpiente: { rotulos: ['No se acerque dormido', 'Hable de trámites', 'No nombre al amante', 'No tome los dos ojos'], nombre: 'Serpiente de enamorado', que: 'En Delmiria, cuando alguien sueña con un amante se transforma en una serpiente gigantesca.',
      habitat: 'Delmiria. Las camas de los enamorados que no declararon su estado emocional.',
      costumbres: ['Se agita en violentas corrientes, imitando las ondas de la radio o de una canción.', 'Es la reencarnación de una corriente fallecida; al morir se reencarna en corriente.', 'Su ojo izquierdo es una píldora de insomnio; el derecho, un hipnótico.', 'Se la intenta dormir con voces pregrabadas, aburridas y burocráticas.'],
      ignora: ['Quién la está soñando.', 'Qué palabra suena en la radio.'] },
    corona: { rotulos: ['No tire', 'Déjese tripular', 'Duerma con ella', 'Vigile las flores'], nombre: 'Corona de antidudas', que: 'Corona espontánea de espinas. Nace de una profusión de dudas y confusiones e intenta tripular a quien la lleva.',
      habitat: 'Las sienes de Nahl. Sus espinas fueron amputadas a las flores de los jardines laterales del Cruasilo.',
      costumbres: ['Quiere convertir a su portador en rey.', 'Hiere a quien intenta quitársela, como la del rey más sabio de Virreina.', 'Se dice que son las coronas las que gobiernan a través de sus portadores.'],
      ignora: ['Rey de qué.', 'Qué es una corona crístoca.'] },
    ultronico: { rotulos: ['Gire la manivela', 'Lea la aguja', 'Desconfíe del suelo', 'No pise los hilos'], nombre: 'Ultrónico', que: 'Monolito o títere vivo, con gorguera de hojalata y vientre de sismógrafo circular accionado por manivela. Detecta las mentiras del terreno.',
      habitat: 'Cavernas por cartografiar. De joven, patios abisales.',
      costumbres: ['Silgan lo emplea para cartografiar cavernas con radar-canto antes de la minería.', 'Simula ocio para alimentar a los paisajes mentirosos.', 'Ama y se aparea entrelazando sus hilos.'],
      ignora: ['Su anatomía y su origen.', 'Si Silgan es alguien o es un sitio.'] },
    antirreloj: { rotulos: ['Pregunte la hora', 'No le dé cuerda regular', 'Envuelva en paño sin patrón', 'Respire desigual'], nombre: 'Antirreloj', que: 'Reloj deliberadamente impreciso, de numerales fraccionarios variables, como 14,23356 o 2,61562. Nahl encontró uno y lo lleva encima.',
      habitat: 'La mano de Nahl. Antes hubo uno averiado en el taller de su mentor.',
      costumbres: ['Sus agujas se alargan y se acortan: larga junto al dos, cerca del dos; retraída, lejos.', 'No indica dos veces una hora de idéntica manera.', 'Nahl adapta a él su respiración y sus pasos.', 'Chispea con la regularidad; un paño sin patrón lo calma.'],
      ignora: ['De quién era antes de que Nahl lo encontrara.', 'Para qué viaja Nahl.', 'Qué es la medianoche de la mañana.'] }
  };
  L.fichas.cristo = { rotulos: ['No lo toque en sazón', 'Coseche a su hora', 'Mire los drones', 'No pregunte la raíz'], nombre: 'Cristo frutal', que: 'Cristo cultivado. Crece en campos de cultivo y se cosecha.',
    habitat: 'Las cosechas vastas de Samaniego, cerca del camión de tómbola de Rocaroma.',
    costumbres: ['Durante la cosecha está siempre rodeado de drones luminosos.', 'Crece en plantación, con los suyos.'],
    ignora: ['Su biología exacta.', 'Quién lo cosecha, y para qué.'] };
  L.fichas.dron_virgen = { rotulos: ['No la baje', 'Respete el turno', 'No dispare', 'Mire hacia arriba'], nombre: 'Virgen transportada', que: 'Virgen pequeña que un dron luminoso transporta por el aire.',
    habitat: 'El aire. En Rocaroma, también el interior de las pelotas de la tómbola, junto a los exvotos.',
    costumbres: ['Va transportada; no baja.', 'En la tómbola de Rocaroma los niños disparan contra las pelotas que la contienen.'],
    ignora: ['Adónde la llevan.', 'De dónde vienen las vírgenes.', 'Si el dron obedece a alguien.'] };
})();
