// MAPA en casillas. Leyenda:
//  # muro de gotelé   B muro de ladrillo   b ladrillo viejo   x muro invisible
//  . casa (losa, con techo)   , patio (trama, cielo de niebla)   = carretera (negro)
//  p pilar bajo de ladrillo   T mesa   N fondo de niebla   C fondo de carretera   espacio = nada
O.mapa = [
  '#########BBbBBBBBBBBx',
  '#.......#,,,,,p,,,,,N',
  '#.......#,p,,,,,,,b,N',
  '#....T...,,,,,,,,,,,N',
  '#.......#,,,b,,,,p,,N',
  '#.......#,,,,,,,,,,,N',
  '#########BBBb===BbBBx',
  '            x===x    ',
  '            x===x    ',
  '            x===x    ',
  '            x===x    ',
  '            x===x    ',
  '            x===x    ',
  '            x===x    ',
  '            x===x    ',
  '            xCCCx    '
];
// Luces sin lámpara: tiñen muros y suelo alrededor. col, fil, altura, color, alcance en metros.
O.luces = [
  { col: 5.5, fil: 3.5, y: 1.0, color: [1.0, .12, .08], r: 8 },     // el rojo de la copa, sobre la mesa
  { col: 8.5, fil: 3.5, y: 1.4, color: [.45, .6, .62], r: 5 },      // la niebla que entra por la puerta
  { col: 14.5, fil: 13, y: 1.0, color: [1.0, .85, .5], r: 9 }       // los faros al fondo de la carretera
];
// Cuánta luz propia tiene cada lugar (0 negro, 1 pleno).
O.penumbra = { casa: .2, patio: .78, carretera: .3 };
// Corazones de la losa plantados en el patio (adorno provisional, sin lore).
O.adornos = [[9.5,1.4],[10.6,4.6],[12.3,2.2],[13.4,5.5],[15.2,1.6],[16.4,3.3],[17.5,5.2],[18.6,1.3],[11.4,5.6],[19.3,4.2],[14.5,7.6],[13.6,10.2],[15.4,12.1]];
O.inicio = { col: 3, fil: 3, yaw: -Math.PI / 2 };   // mirando hacia la puerta del patio
O.celda = function (c, f) { var r = O.mapa[f]; return (r && r[c]) || ' '; };
O.abierta = function (c, f) { var k = O.celda(c, f); return k === '.' || k === ',' || k === '='; };
O.zonaDe = function (c, f) { var k = O.celda(c, f); return k === '.' || k === 'T' ? 'casa' : k === ',' ? 'patio' : k === '=' ? 'carretera' : ''; };
