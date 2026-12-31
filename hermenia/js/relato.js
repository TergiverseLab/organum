// RELATO de Hermenia. Sustituye los árboles de diálogo por una historia que se puede seguir, pegada al Archivo mitofísico de Mario:
// casi todas las frases son suyas (corpus I) o de su enciclopedia (II), con la ortografía corregida. N = lo que piensa o dice Nahl.
// Orden: antirreloj -> trapezoide joven (tropiezo) -> ancianos (piel de croma, corona, moral fractal, tropiezo moral rechazado) -> relicario -> recuerdo de Rocaroma.
// H.rel guarda por dónde va la historia; H.rel.objetivo() devuelve la frase de "ahora".
(function () {
  var L = H.lore = H.lore || { arboles: {}, fichas: {} }, A = L.arboles, R = H.rel = { reloj: 0, joven: 0, anciano: 0, corona: 0, propuesta: 0, relicario: 0, pomo: 0 }, N = 'Nahl';
  function son(n) { if (H.audio && H.audio.efecto) H.audio.efecto(n); }
  function cad(voz, lista, fin) {                                       // cadena lineal: [[texto, etiqueta de seguir, quién, al]]
    var nodos = {}, i; for (i = 0; i < lista.length; i++) (function (i, x) { var ult = i === lista.length - 1; nodos['n' + i] = { t: x[0], n: x[2] || undefined, al: x[3], op: [[x[1] || (ult ? 'Seguir camino' : 'Seguir'), ult ? (fin || null) : 'n' + (i + 1)]] }; })(i, lista[i]);
    return { inicio: 'n0', voz: voz, nodos: nodos }; }
  R.objetivo = function () {
    return !H.manos.tieneReloj ? 'Coge el antirreloj de la peana.' : !R.joven ? 'Habla con el trapezoide joven.' : !R.anciano ? 'Pregunta al anciano por la piel de croma.' : !R.propuesta ? 'La corona quiere hacerte rey. Propón algo al anciano.' : !R.relicario ? 'Busca ayuda en el relicario, al oeste del crucero.' : !R.pomo ? 'Gira el pomo del abismo y cruza hacia la caverna.' : 'Recorre el recuerdo de Rocaroma, al este.'; };

  A.antirreloj = cad({ tono: 900, tipo: 'tic', rareza: .8, irracional: true }, [
    ['Un reloj que nadie ha puesto en hora. Sus numerales son fraccionarios y cambian: 14,23356. 2,61562.', 'Mirarlo de cerca', N],
    ['Sus agujas se alargan y se acortan. Una aguja larga cerca del dos dice que el dos está cerca; retraída, que está lejos. Nunca marca dos veces una hora de la misma manera.', '¿Para qué sirve?', N],
    ['Es un randomizador: produce antirritmos, patrones que no se repiten. A los atrasiados los atrae lo regular, una respiración, unas pisadas. La irregularidad protege al viajero.', 'Cogerlo', N],
    ['Lo cojo. Adapto a él mi respiración y mis pasos.', 'Seguir camino', N]]);

  A.joven = { inicio: function () { return !H.manos.tieneReloj ? 'a' : R.joven ? 'otra' : 'pide'; }, voz: { tono: 250, tipo: 'joven', rareza: .5 }, nodos: {
    a: { t: 'Somos trapezoides. Vivimos consagrados al equilibrio, el del cuerpo y el de la moral. Yo no he tropezado nunca.', op: [['¿Y no lo echas de menos?', 'b']] },
    b: { t: 'Los jóvenes podemos saborear un tropiezo si nos lo provoca un randomizador. En la peana de la entrada hay un antirreloj. Tráelo.', op: [['Ir a por él', null]] },
    pide: { t: 'Eso que llevas no marca dos veces la misma hora. Déjamelo un momento. Quiero tropezar.', op: [['Prestarle el antirreloj', 'cae']] },
    cae: { al: function (D) { R.joven = 1; son('dado'); D.llamar('tropezar'); setTimeout(function () { son('tropiezo'); }, 520); }, t: '¡Ah! Qué sabor. El suelo ha estado a punto de tocarme. Tocar suelo es un agravio profundo: cosa de posasuelos.', op: [['¿Y los ancianos?', 'anc']] },
    anc: { t: 'Ellos no tropiezan. Llevan toda la vida reteniendo cada caída y cada tropiezo posibles. Creen que la ciudad entera se sostiene gracias a ese equilibrio.', op: [['Seguir', 'anc2']] },
    anc2: { t: 'Pregúntale al anciano de la nave por su piel de croma. Y devuélveme luego el reloj.', op: [['Ir a ver al anciano', null]] },
    otra: { t: 'Otra vez. Préstamelo otra vez.', op: [['Prestárselo', 'cae2'], ['Ahora no', null]] },
    cae2: { al: function (D) { son('dado'); D.llamar('tropezar'); }, t: 'Casi. Casi toco suelo.', op: [['Recuperar el antirreloj', null]] } } };

  A.anciano = { inicio: function () { return !R.anciano ? 'a0' : !R.propuesta ? 'c0' : 'fin'; }, voz: { tono: 92, tipo: 'anciano', rareza: .6 }, nodos: {
    a0: { n: N, t: 'Me acerco a los trapezoides ancianos y les pregunto por la piel hecha de croma.', op: [['Escuchar', 'a1']] },
    a1: { t: 'Es el material de un pomo de abismo. Nos vestimos ya con él porque debemos ir preparándonos para caer, después de toda una vida manteniendo el equilibrio.', op: [['¿Caer?', 'a2']] },
    a2: { t: 'No es un tropiezo, sino una caída: el momento en que nos volvemos caedores, caidistas. Nos lanzamos a un abismo sin fondo y esperamos que la muerte nos intercepte en plena caída. El cuerpo no debe tocar suelo.', op: [['¿Cómo se hace una piel con un pomo?', 'a3']] },
    a3: { n: N, al: function (D) { R.corona = 1; }, t: 'No me lo explican. Estoy confuso, y la confusión está en mí. Me ha nacido una urdimbre de confusión en las sienes. Se me clava como una corona de espinas.', op: [['Seguir', 'a4']] },
    a4: { t: 'Tus dudas han brotado fuertes. (Los ancianos miran la urdimbre. Se ríen un poco entre ellos.)', op: [['¿Vosotros no dudáis?', 'a5']] },
    a5: { al: function (D) { D.llamar('dudar', 3); if (H.audio.coro) H.audio.coro(2); }, t: 'Siempre. La duda es lo más neutro y, por tanto, lo más equilibrado. Al ángel de nuestro hombro le nace un demonio más pequeño, y al demonio un ángel más pequeño. Y a esos, otros. Así al infinito.', op: [['Seguir', 'a6']] },
    a6: { al: function (D) { R.anciano = 1; D.llamar('dudar', 0); if (H.audio.coro) H.audio.coro(0); }, t: 'Una ciudad se sostiene en sus equilibrios: los de su arquitectura y los de su moral. Por eso nos tienen por su cimiento.', op: [['Tocarse la corona', 'c0'], ['Apartarse', null]] },
    c0: { n: N, t: 'Me intento arrancar la corona, pero la corona está intentando convertirme en rey.', op: [['Hablar a los ancianos', 'c1']] },
    c1: { n: N, t: 'Escuchen: me ha nacido una corona que quiere gobernar contra mis dudas. Arránquenmela y podrán usarla para desequilibrar la duda y actuar moralmente en una u otra dirección.', op: [['Proponerles un tropiezo moral', 'c2']] },
    c2: { n: N, t: 'Los jóvenes han disfrutado de los tropiezos del randomizador. Quizá ustedes quieran disfrutar de un tropiezo moral. ¿Nunca se han propuesto tamaña experiencia?', op: [['Esperar su respuesta', 'c3']] },
    c3: { al: function (D) { son('dado'); R.propuesta = 1; }, t: '(Rueda un dado.) No. Si un anciano se inclina hacia el bien o hacia el mal, la ciudad se inclina con él.', op: [['¿Y mi corona?', 'fin']] },
    fin: { t: 'No te la quitaremos. Mira en el relicario de exvotos, al otro lado del crucero.', op: [['Ir al relicario', null]] } } };

  A.saltador = cad({ tono: 78, tipo: 'anciano', rareza: .85, tempo: .28 }, [
    ['En Hermenia los abismos tienen pomo. Los barrancos y las otras caídas gigantescas, también. Al tener pomo pueden abrirse y, por tanto, ser cruzados.', '¿Se abre un portal?'],
    ['No. Un abismo es solo un gran espacio vacío abierto en mitad de algún lugar. Lo que se abre es el propio espacio vacío.', '¿Cualquier vacío es un abismo?'],
    ['Solo el que de algún modo puede devorarte, como en las grandes caídas.', '¿Y tú qué esperas aquí?'],
    ['Mi caída. Dicen que las caídas nos hablan. Son seres verticales: brotan del cadáver del caído y son tan altas como alta fue la caída. Solo aparecen y hablan mientras alguien cae.', '¿Tienen nombre?'],
    ['Llevan el nombre del cuerpo que las inauguró. Se apiñan en los barrancos, donde la estadística apunta a un nuevo cayente. Y nada les gusta más que un virgen de caída, como un trapezoide anciano.', 'Seguir'],
    ['Gira el pomo si quieres cruzar.', 'Ir al pomo']]);

  A.pomo = { inicio: function () { return R.pomo ? 'ya' : 'a'; }, voz: { tono: 62, tipo: 'caida', rareza: 1 }, nodos: {
    a: { n: N, t: 'El abismo corta la nave de lado a lado. Tiene pomo.', op: [['Girar el pomo', 'b'], ['No tocarlo', null]] },
    b: { n: N, al: function (D) { R.pomo = 1; son('abrir'); D.llamar('girar'); }, t: 'Giro el pomo. No se abre un portal en el barranco: se abre el propio vacío, y puede cruzarse.', op: [['Cruzar', null]] },
    ya: { n: N, t: 'El vacío sigue abierto.', op: [['Seguir camino', null]] } } };

  A.relicario = cad({ tono: 176, tipo: 'relicario', rareza: .7 }, [
    ['Me acerco al relicario de exvotos y miro todas las piezas. Son amputaciones, la mayoría. Piernas y brazos.', 'Seguir mirando', N],
    ['Supuestamente hacen que quien los entregó se cure de esa extremidad. Yo veo algo de vudú en todo eso.', 'Acercarse más', N],
    ['Pero estos exvotos parecen muy realistas. Casi diría que parecen pequeños humanos disecados.', '¿Podrían hacerse figuras de acción con ellos?', N],
    ['Me pregunto si tal cosa sería sacrílega. Jugar con exvotos no parece una buena idea.', 'Pedir ayuda para la corona', N],
    ['Nada responde. No sé cómo funcionan los exvotos. Estoy muy confuso.', 'Recordar', N, function () { R.relicario = 1; }],
    ['Recuerdo haber visto en Rocaroma un camión de tómbola donde los niños disparaban contra pelotas que tenían dentro exvotos y pequeñas vírgenes. El recuerdo está al otro lado del crucero.', 'Seguir camino', N]]);

  A.jardin = { inicio: function () { return R.corona ? 'c' : 'a'; }, voz: { tono: 420, tipo: 'relicario', rareza: .4 }, nodos: {
    a: { n: N, t: 'Los jardines laterales del Cruasilo. Las flores conservan todas sus espinas.', op: [['Seguir camino', null]] },
    c: { n: N, t: 'Escucho el revuelo de las flores. Han visto cómo sus espinas eran amputadas para construirme a toda velocidad esta corona.', op: [['¿De dónde vienen estas coronas?', 'c1']] },
    c1: { n: N, t: 'La corona de espinas se confeccionó para que el rey más sabio de Virreina jamás pudiera quitársela: si se la quitaba le entrarían las dudas y el reino se vendría abajo.', op: [['Seguir', 'c2']] },
    c2: { n: N, t: 'Muchos estudiosos están convencidos de que son las coronas las que gobiernan a través de sus portadores. Desde entonces, una profusión de dudas puede generar una corona espontánea que intenta tripularnos.', op: [['Seguir camino', null]] } } };

  A.puerta = { inicio: 'a', voz: { tono: 110, tipo: 'relicario', rareza: .4, tempo: .26 }, nodos: {
    a: { n: N, t: 'Detrás ruge el motor central del Cruasilo, la mecanoiglesia. Dicen que dentro hay nubes.', op: [['Entrar al motor', function () { if (H.viajar) H.viajar('organum'); return null; }], ['Quedarse fuera', null]] } } };

  A.ecoico = cad({ tono: 205, tipo: 'eco', rareza: .5, canon: true }, [
    ['(Grita una palabra a la galería y espera a que vuelva.) Nosotros no hablamos sin eco. Formamos corro y le damos palabras a la caverna.', '¿Qué os devuelve?'],
    ['Otra palabra. Quieren. Hieren. Huelen. Mienten.', '¿Qué buscáis con eso?'],
    ['No me lo dice. No llego a saber qué persiguen con su interrogatorio.', 'Seguir camino', N]]); A.ecoico.efecto = 'eco';

  A.caverna = { inicio: 'a', efecto: 'deforma', voz: { tono: 176, tipo: 'eco', rareza: 1, deriva: -70, tempo: .3 }, nodos: {
    a: { n: N, t: 'La caverna mutable. Cambia físicamente sus galerías, como una garganta.', op: [['Gritarle «homúnculo»', 'b'], ['Gritarle «quieren»', 'c'], ['Callar', null]] },
    b: { t: 'homúnculo… cúmulo… íncubo… iluso… intruso.', op: [['Escuchar', 'd']] }, c: { t: 'quieren… hieren… huelen… mienten.', op: [['Escuchar', 'd']] },
    d: { n: N, t: 'Me devuelve la palabra cambiada poco a poco. No habla por su cuenta ni inventa frases: solo transforma lo que recibe.', op: [['Gritar otra', 'a'], ['Seguir camino', null]] } } };

  A.ultronico = cad({ tono: 310, tipo: 'hojalata', rareza: .7 }, [
    ['Un ultrónico: títere vivo, con gorguera de hojalata y, en el vientre, un sismógrafo circular accionado por manivela.', 'Girar la manivela', N],
    ['La aguja tiembla. Los ultrónicos detectan las mentiras del terreno: hay paisajes que alteran su forma para extraviar a los viajeros y alimentarse del tiempo muerto que pierden.', 'Seguir camino', N]]);
  A.cristo = cad({ tono: 130, tipo: 'relicario', rareza: .3 }, [
    ['Los campos de cultivo de los cristos frutales, siempre rodeados de drones luminosos, en las cosechas vastas de Samaniego.', 'Seguir', N], ['No sé qué biología tienen. Los recuerdo así.', 'Seguir camino', N]]);
  A.dron_virgen = cad({ tono: 520, tipo: 'hojalata', rareza: .35 }, [['Un dron luminoso de las cosechas. Lleva una virgen pequeña, como las que iban dentro de las pelotas de la tómbola.', 'Seguir camino', N]]);
  A.tombola = cad({ tono: 300, tipo: 'hojalata', rareza: .5 }, [
    ['El camión de tómbola de Rocaroma. Los niños disparaban contra pelotas que tenían dentro exvotos y pequeñas vírgenes.', '¿Cómo se dispara?', N], ['Apunta con el rombo del centro a lo que se mueve y toca la pantalla.', 'Entrar', N]]);

  // HOJAS DEL ARCHIVO: se recogen por el mundo. Texto de la enciclopedia virreínica y del corpus de Delmiria.
  L.hojas = [
    ['Nahl', ['Relojero que viaja hacia Queralt por un atajo subterráneo hacia el Núcleo. Conoció un antirreloj averiado en el taller de su mentor.']],
    ['Atrasiados', ['Entidades atraídas por la repetición rítmica: respiraciones, pisadas y otros patrones regulares. La irregularidad protege al viajero.']],
    ['Paños sin patrón', ['Tejidos con hebras heterogéneas comprimidas, de colores y texturas sin repetición. Envolver el antirreloj en uno lo calma y contiene sus chispas.']],
    ['Hiperdados', ['Dados criados, amamantados o incubados en cubiletes mamíferos, dotados de una pequeña voluntad o capricho. Se agitan con cantos, poemas, gritos y memorias jubiladas.', 'El dado de piel da la puntuación con sus moratones tras el impacto. El dado blanco, sin marcas, la obtiene de las motas e insectos que se le adhieren al aplastarlos.']],
    ['Paisajes mentirosos', ['Lugares que alteran su topografía para extraviar a los viajeros y alimentarse del tiempo muerto que estos pierden. Calles, escaleras y montañas pueden cambiar cuando el paisaje tiene hambre.']],
    ['Silenceras', ['Anfiteatros que absorben todo sonido por sus orificios. Una palabra pronunciada allí queda eliminada para siempre de la capacidad vocal del hablante.']],
    ['Ingeniería decapilante', ['Se enfrenta a un trapezoide puro con una decisión moralmente dudosa para que sus hombros paran un ángel y un demonio consejeros, que empiezan a dudar a su vez.', 'A veces se decapita al trapezoide y se sustituye la cabeza por otra metálica, clavada a través de una aureola en la base del edificio que se necesita equilibrar. La duda de miles de consejeros lo sostiene.']],
    ['Hombreras', ['Un hombre, como se suele decir, es hombre debido a sus hombreras. Es en las hombreras donde han vivido clásicamente los ángeles y demonios de la moralidad.']],
    ['Delmiria: los enamorados', ['En Delmiria, cuando alguien sueña con un amante se transforma en una serpiente gigantesca. Por eso no hay nada más peligroso que alguien enamorado yéndose a la cama.', 'La ley exige declarar el enamoramiento a las autoridades. Intentan dormir a los enamorados con voces pregrabadas que les hablan de cosas aburridas y burocráticas.']],
    ['Delmiria: corrientes', ['Las serpientes son la reencarnación de corrientes de aire, de agua y eléctricas que ya han fallecido. Cuando las serpientes mueren se reencarnan a su vez en corrientes.', 'Así las corrientes se mueven creyendo que todavía son serpientes, y las serpientes se mueven creyendo que todavía son corrientes.']],
    ['Delmiria: los ojos', ['Los ojos serpentinos de un amante transformado son drogas. El izquierdo es una píldora de insomnio; el derecho, un hipnótico para dormir.', 'Tomados juntos, estás dormido e insomne a la vez: sueñas que te despiertas, o un sueño te secuestra para que no despiertes y así no desaparecer.']],
    ['Caídas con cerradura', ['Así como los abismos tienen pomos, algunas caídas tienen cerraduras que solo pueden abrirse en el aire, después de lanzarse al vacío.']],
    ['La mitófora', ['La mitófora toma la metáfora inicial como principio cosmogónico: convierte la sustitución en la ley de un mundo nuevo.', 'Si el sol es un león, sus rayos son dentelladas y los amaneceres son letales.']]];
  L.hojas.forEach(function (h, i) { A['hoja_' + i] = cad({ tono: 300 + i * 35, tipo: 'relicario', rareza: .4 }, h[1].map(function (t, j) { return [t, j === h[1].length - 1 ? 'Guardar la hoja' : 'Dar la vuelta a la hoja']; })); });
})();
