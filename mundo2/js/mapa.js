// MAPA en casillas. Leyenda:
//  # muro de gotelé   B muro de ladrillo   b ladrillo viejo   x muro invisible
//  . casa (losa, con techo)   , patio (trama, cielo de niebla)   = carretera (negro)
//  T mesa   N fondo de niebla   C fondo de carretera   espacio = nada
O.mapa = [
  '#########BBbBBBBBBBBx',
  '#.......#,,,,,,,,,,,N',
  '#.......#,,,,,,,,,,,N',
  '#....T...,,,,,,,,,,,N',
  '#.......#,,,,,,,,,,,N',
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
O.inicio = { col: 3, fil: 3, yaw: -Math.PI / 2 };   // mirando hacia la puerta del patio
O.celda = function (c, f) { var r = O.mapa[f]; return (r && r[c]) || ' '; };
O.abierta = function (c, f) { var k = O.celda(c, f); return k === '.' || k === ',' || k === '='; };
O.zonaDe = function (c, f) { var k = O.celda(c, f); return k === '.' || k === 'T' ? 'casa' : k === ',' ? 'patio' : k === '=' ? 'carretera' : ''; };
