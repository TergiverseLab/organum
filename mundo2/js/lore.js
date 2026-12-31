// LORE. Este es el único archivo que cambia con cada inyección de Mario.
// Todo el texto es literal del «Corpus original» de Virreina y Delmiria (Archivo mitofísico 01),
// con sus grafías. La enciclopedia reconstruida no se usa como texto. El número es la sección del corpus.
O.lore = {
  titulo: 'Virreina y Delmiria',
  lugares: {
    casa:      { nombre: 'Cruasilo', frase: 'Estoy confuso, y la confusión está en mi.' },
    patio:     { nombre: 'Jardines laterales del Cruasilo', frase: 'la duda empieza a agolparse en los jardines laterales del Cruasilo' },
    carretera: { nombre: 'Delmiria', frase: 'no hay nada más peligroso que alguien enamorado yéndose a la cama' }
  },
  // col, fil: casilla del mapa (admiten decimales). imagen: recorte. alto en metros.
  // balanceo: cuánto se tambalea. tipo 'serpiente': cadena de corazones que ondula por su lugar.
  seres: [
    { id: 'anciano1', imagen: 'trapA', col: 1.6, fil: 1.4, alto: 2.0, balanceo: .015, nombre: 'Trapezoide anciano', lineas: [
      ['corpus 01', 'Supongo que tiene sentido que los trapezoides ancianos se vistan ya con el material de un pomo de abismo, puesto que deben ir preparándose para caer después de toda una vida manteniendo el equilibrio.'],
      ['corpus 02', 'Creo que esos ancianos piensan que la ciudad entera se sostiene gracias al equilibrio que ellos mismos le dan al haber llevado a cabo a lo largo de sus vidas una retención seminal de todas las caídas y tropiezos posibles.']
    ] },
    { id: 'anciano2', imagen: 'trapA', col: 2.5, fil: 0.9, alto: 2.2, balanceo: .01, nombre: 'Trapezoide anciano', lineas: [
      ['corpus 02', 'Los ancianos me miran la urdimbre. Se ríen un poco entre ellos. Saben que mis dudas y confusión han brotado fuertes.'],
      ['corpus 02', 'una ciudad se sostiene en sus equilibrios']
    ] },
    { id: 'anciano3', imagen: 'trapA', col: 1.0, fil: 2.4, alto: 1.8, balanceo: .02, nombre: 'Trapezoide anciano', lineas: [
      ['corpus 01', 'No es un tropiezo sino una caída, el momento en el que se vuelven caedores, caidistas...']
    ] },
    { id: 'relicario', imagen: 'rojo', col: 5.0, fil: 3.0, alto: .7, base: .95, nombre: 'Relicario de exvotos', lineas: [
      ['corpus 05', 'Me acerco al relicario de exvotos y miro todas las piezas, son amputacionesa mayoría, me pregunto si podría crearse figuras de acción con estos exvotos y si tal cosa sería sacrilega.'],
      ['corpus 05', 'Pero estos exvotos parecían... muy realistas. casi diría que parecían pequeños humanos disecados. Estaba muy confuso']
    ] },
    { id: 'joven1', imagen: 'trapJ', col: 10.2, fil: 2.6, alto: 1.5, balanceo: .28, nombre: 'Trapezoide joven', lineas: [
      ['corpus 04', 'Allá detrás de la puerta los trapezoides jóvenes han disfrutado de los tropiezos provocados por el randomizador']
    ] },
    { id: 'joven2', imagen: 'trapJ', col: 11.6, fil: 4.4, alto: 1.3, balanceo: .36, nombre: 'Trapezoide joven', lineas: [
      ['corpus 04', 'Allá detrás de la puerta los trapezoides jóvenes han disfrutado de los tropiezos provocados por el randomizador']
    ] },
    { id: 'serpiente', tipo: 'serpiente', imagen: 'corazon', col: 14, fil: 10, alto: .8, nombre: 'Serpiente de enamorado', lineas: [
      ['corpus 06', 'En Delmiria (convertimos el nombre del autor en el mundo del verso) cuando alguien sueña con un amante se transforma en gigantescas serpientes, y por eso no hay nada más peligroso que alguien enamorado yéndose a la cama.'],
      ['corpus 06', 'Avanzan curvándose al ritmo de las ondas sonoras y luminosas, lo que provoca toda clase de estragos.'],
      ['corpus 07', 'Así las corrientes se mueven creyendo que todavía son serpientes y las serpientes se mueven creyendo que todavía son corrientes.']
    ] }
  ]
};
