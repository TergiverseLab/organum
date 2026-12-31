// LORE. Este es el único archivo que cambia con cada inyección de Mario.
// Nada de lo que aquí aparece como texto lo escribe la máquina: va literal.
// Cada ser es una ficha de bestiario: nombre, hábitat, costumbres y, si habla, testimonio.
O.lore = {
  titulo: '',
  // Nombre y frase de cada lugar (sale al entrar). Vacío = no sale nada.
  lugares: {
    casa:      { nombre: '', frase: '' },
    patio:     { nombre: '', frase: '' },
    carretera: { nombre: '', frase: '' }
  },
  // col, fil: casilla del mapa. imagen: 'mancha' (del techo) o 'rojo' (de la copa). alto en metros.
  seres: [
    { id: 'a', imagen: 'mancha', col: 2,  fil: 2, alto: 2.0, nombre: '', habitat: '', costumbres: [], testimonio: [] },
    { id: 'b', imagen: 'rojo',   col: 14, fil: 3, alto: 1.3, nombre: '', habitat: '', costumbres: [], testimonio: [] }
  ]
};
