// DIÁLOGO de Hermenia. Toda la pantalla es una PÁGINA de manual (papel envejecido, marcos bermellón de varios filetes, gótica negra, títulos en
// egipcia blanca sobre banda roja). Arriba, el VISOR: el lienzo 3D dentro de un marco rojo de 4:3; debajo, la banda con el nombre del lugar o del ser
// y la caja crema con el texto y las opciones. Al hablar, el visor se sustituye por el PANEL DE FIGURA con el retrato del ser. En horizontal, visor a la
// izquierda y texto a la derecha. El habla es musical: las palabras entran una a una al compás y cada sílaba suena en una nota del modo del ser.
//
// FORMATO DEL ÁRBOL (los árboles viven en H.lore.arboles, ver js/lore.js):
//   H.lore.arboles[id] = {
//     inicio: 'nodo',                       // nodo de entrada (o function (D) que lo devuelve)
//     voz:   { tono, tipo, rareza, modo, motivo, tempo },   // opcional: perfil para H.audio.cantor si el NPC no trae el suyo
//     ficha: 'clave',                       // opcional: clave de H.lore.fichas para el botón "ficha"
//     efecto: 'eco' | 'deforma',            // opcional: el texto se duplica desvaneciéndose, o se deforma a la vista
//     nodos: {
//       nodo: {
//         t:  'texto' | function (D) -> texto,
//         op: [ ['etiqueta', destino, 'tenue'?], ... ] | function (D) -> esa misma lista,
//             // destino: 'otroNodo' | null (cierra) | function (D) -> 'otroNodo' | null | undefined (se queda en el nodo). 'tenue' la pinta discreta.
//         al: function (D) { ... },         // opcional: se ejecuta al entrar en el nodo, antes de evaluar t y op
//         n:  'nombre',                     // opcional: quien habla en este nodo, si no es el NPC
//         ficha: 'clave'                    // opcional: ficha propia de este nodo
//       }
//     }
//   }
// D es H.dialogo. Dentro de las funciones: D.npc (el NPC abierto), D.npc.obj (su objeto, con tropezar(), dudar(n)...),
// D.mem (memoria del NPC, dura toda la partida: D.npc.mem), D.llamar('metodo', args...) (llama a D.npc.obj.metodo si existe).
// El árbol de un NPC se busca por npc.arbol, npc.id, npc.id sin cifras finales, o la clave por la que empiece su id.
//
// NPC: { id, nombre, pos:[x,y,z], radio, obj, voz, retrato, panel }
//      retrato: nombre de textura (se pinta tex/<retrato>.png sin suavizar; si falta, un rótulo con el nombre). panel: color del panel de figura (opcional).
//
// API: H.dialogo.abrir(npc)  .cerrar()  .abierto  .npc  .mem  .nodo  .ir('nodo')  .elegir(i)  .completar()
//      H.dialogo.ficha(datos | 'clave')  .cerrarFicha()  .fichaAbierta      datos = { nombre, que, habitat, costumbres:[...], ignora:[...], rotulos:[...], retrato }
//      H.dialogo.maquetar()                      coloca el lienzo dentro del marco del visor y hace que el motor recalcule (se llama solo; llámalo si cambias el lienzo)
//      H.dialogo.lugar('HERMENIA', 'subtítulo')  rótulo de lugar: unos segundos sobre el visor, y queda en la banda de la página
//      H.dialogo.ranura(id, etiqueta, numero)    añade o actualiza una casilla de lo que lleva Nahl (etiqueta null la quita); de serie: antirreloj y corona
//      H.dialogo.comprobar() -> { ok, errores:[...], arboles:{...} }  (recorre todos los árboles sin pintar nada)
//      H.dialogo.radio = 2.6 (metros a los que aparece "Hablar con ...")
(function () {
  var D = H.dialogo = { abierto: false, fichaAbierta: false, npc: null, mem: null, nodo: null, arbol: null, radio: 2.6 };
  var el = null, est = { tecleando: false, reloj: null, ops: [], pal: [], i: 0, np: 0, kmot: 0, cerca: null, cantor: null, silaba: null, ficha: null, previo: false,
    ranuras: [{ id: 'antirreloj', etiqueta: 'Antirreloj' }, { id: 'corona', etiqueta: 'Corona de espinas' }], lugar: 'Hermenia', sub: 'Donde los abismos tienen pomo.', relojLugar: null, vw: 0, vh: 0, cuenta: 0 };
  var VACIO = { inicio: 'x', nodos: { x: { t: 'No dice nada.', op: [['Irse', null]] } } };
  var GOT = '"Grenze Gotisch","UnifrakturCook",Georgia,"Times New Roman",serif', EGI = '"Alfa Slab One","Rye",Rockwell,"Roboto Slab",Georgia,serif';
  function svg(x) { return 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' " + x + '</svg>') + '")'; }
  var GRANO = svg("width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .38  0 0 0 0 .2  0 0 0 0 .08  0 0 0 .55 -.12'/></filter><rect width='220' height='220' filter='url(#n)'/>");
  var MANCHA = svg("width='640' height='640'><filter id='m'><feTurbulence type='fractalNoise' baseFrequency='.011' numOctaves='3' seed='7' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .55  0 0 0 0 .3  0 0 0 0 .1  0 0 0 1.5 -.82'/></filter><rect width='640' height='640' filter='url(#m)'/>");
  var GRIETA = svg("width='520' height='520'><filter id='g'><feTurbulence type='turbulence' baseFrequency='.018' numOctaves='2' seed='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .45  0 0 0 0 .25  0 0 0 0 .1  0 0 0 -9 .36'/></filter><rect width='520' height='520' filter='url(#g)'/>");
  var PAPEL = 'background-color:#efdcb4;background-image:' + GRANO + ',' + GRIETA + ',' + MANCHA + ',radial-gradient(ellipse 85% 75% at 50% 46%,rgba(239,220,180,0) 50%,rgba(226,168,96,.6) 100%);background-size:220px 220px,520px 520px,100% 100%,100% 100%;background-repeat:repeat,repeat,no-repeat,no-repeat;';
  var CSS = [
    '@font-face{font-family:"Grenze Gotisch";font-weight:500;font-display:swap;src:url(fuentes/grenze-gotisch-latin-500-normal.woff2) format("woff2")}',
    '@font-face{font-family:"Grenze Gotisch";font-weight:600;font-display:swap;src:url(fuentes/grenze-gotisch-latin-600-normal.woff2) format("woff2")}',
    '@font-face{font-family:"Alfa Slab One";font-weight:400;font-display:swap;src:url(fuentes/alfa-slab-one-latin-400-normal.woff2) format("woff2")}',
    ':root{--hd-r:#d9483a;--hd-a:#1f4a5c;--hd-n:#17120f;--hd-c:#f3e6c4}',
    '.hd,.hd *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}',
    '.hd{position:fixed;font-family:' + GOT + ';font-weight:500;color:var(--hd-n);-webkit-user-select:none;user-select:none;touch-action:manipulation;-webkit-font-smoothing:antialiased}',
    '.hd button{font:inherit;color:inherit;margin:0;cursor:pointer;-webkit-appearance:none;appearance:none;background:none;border:0;border-radius:0;padding:0}',
    '.hd-egi{font-family:' + EGI + ';font-weight:400;text-transform:uppercase}',
    '.hd-fuera{visibility:hidden!important;opacity:0!important;pointer-events:none!important}', '.hd-no{display:none!important}',
    // marco bermellón de cuatro filetes, dos de ellos fuera de registro
    '.hd-marco{position:relative;border:2px solid var(--hd-r);border-radius:12px;outline:1px solid var(--hd-r);outline-offset:3px}',
    '.hd-marco:before,.hd-marco:after{content:"";position:absolute;pointer-events:none;border:1px solid var(--hd-r)}',
    '.hd-marco:before{inset:3px;border-radius:8px;transform:translate(.8px,-.7px);opacity:.85}',
    '.hd-marco:after{inset:-9px;border-radius:19px;transform:translate(-.9px,.7px);opacity:.7}',
    '.hd-crema{background-color:var(--hd-c);background-image:' + GRANO + '}',
    '.hd-rb{flex:none;display:inline-block;width:9px;height:9px;background:var(--hd-r);transform:rotate(45deg)}',
    // papel y página
    '#hd-papel{inset:0;z-index:1;' + PAPEL + '}',
    '#hd-pagina{inset:0;z-index:3;pointer-events:none;display:flex;flex-direction:column;gap:17px;padding:calc(15px + env(safe-area-inset-top,0px)) 15px calc(11px + env(safe-area-inset-bottom,0px))}',
    '#hd-visor{flex:none;align-self:center;width:min(100%,calc(46vh * 4 / 3));aspect-ratio:4/3}',
    '#hd-lado{flex:1;min-height:0;min-width:0;display:flex;flex-direction:column;gap:15px}',
    '#hd-pagina>*,#hd-lado>*{pointer-events:none}', '#hd-pagina button,#hd-figura,#hd-caja.hd-habla{pointer-events:auto}',
    // panel de figura
    '#hd-figura{position:absolute;inset:0;border-radius:10px;background:#a9b07a;transition:opacity .2s;z-index:1}',
    '#hd-figura:before{content:"";position:absolute;inset:0;border-radius:10px;background-image:' + GRANO + ';opacity:.8}',
    '#hd-figura img{position:absolute;left:50%;bottom:-5%;height:90%;max-width:84%;transform:translateX(-50%);object-fit:contain;object-position:50% 100%;image-rendering:pixelated;z-index:3}',
    '#hd-rotulo{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:8%;font-size:46px;line-height:.98;font-weight:600;color:var(--hd-n)}',
    '#hd-figura.hd-negro{background:#17120f}', '#hd-figura.hd-negro #hd-rotulo{color:var(--hd-c)}', '#hd-figura.hd-mostaza{background:#c9a53a}',
    // rótulo de lugar, sobre el visor
    '#hd-lugar{position:absolute;left:0;right:0;top:11%;display:flex;flex-direction:column;align-items:center;gap:7px;transition:opacity .9s;z-index:2}',
    '#hd-ltit{display:flex;align-items:center;gap:11px;max-width:92%;padding:6px 15px 7px;background:var(--hd-r);color:#fff6e0;font-size:24px;line-height:1;letter-spacing:.03em;border-radius:7px;box-shadow:2px 2px 0 rgba(31,74,92,.75)}',
    '#hd-ltit .hd-rb{background:#fff6e0;width:8px;height:8px}',
    '#hd-lsub{max-width:88%;padding:2px 11px 3px;font-size:17px;line-height:1.15;text-align:center;border-radius:5px;border:1px solid var(--hd-r)}',
    // banda con el nombre
    '#hd-banda{flex:none;display:flex;align-items:center;gap:8px;min-height:44px;padding:5px 9px 6px 14px;background:var(--hd-r);border-radius:8px;box-shadow:2px 2px 0 rgba(31,74,92,.7);color:#fff6e0}',
    '#hd-nombre{flex:1;min-width:0;font-size:22px;line-height:1.05;letter-spacing:.02em;white-space:nowrap;overflow:hidden}',
    '#hd-bficha{flex:none;font-family:' + EGI + ';font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--hd-r)!important;background:#fff6e0!important;border-radius:5px!important;padding:7px 10px 6px!important;min-height:30px;box-shadow:1px 1px 0 var(--hd-a)}',
    '#hd-bficha:active{background:var(--hd-n)!important;color:#fff6e0!important}',
    // caja crema: texto y opciones
    '#hd-caja{flex:0 1 auto;min-height:0;margin:0 9px;padding:13px 15px 9px;display:flex;flex-direction:column}',
    '#hd-texto{flex:none;font-size:20px;line-height:1.24;min-height:1.24em;margin:0 0 9px;word-spacing:.06em}',
    '.hd-pal{display:inline-block;position:relative;visibility:hidden;white-space:pre}',
    '.hd-pal.hd-in{visibility:visible;animation:hd-entra .22s cubic-bezier(.2,.9,.3,1.3) both}', '.hd-pal.hd-ya{visibility:visible}',
    '@keyframes hd-entra{0%{opacity:0;transform:translate(var(--dx,0),var(--dy,5px)) rotate(var(--dr,0deg))}100%{opacity:1;transform:none}}',
    '.hd-clave{color:var(--hd-r);font-weight:600}', '.hd-clave.hd-in,.hd-clave.hd-ya{animation:hd-entra .22s both,hd-late 1.7s ease-in-out .25s infinite}',
    '@keyframes hd-late{0%,100%{transform:none}30%{transform:translate(.6px,-.9px) rotate(-1.2deg)}55%{transform:translate(-.7px,.5px) rotate(.9deg) scale(1.04)}80%{transform:translate(.3px,.4px)}}',
    '.hd-eco .hd-pal:after{content:attr(data-w);position:absolute;left:0;top:0;white-space:pre;color:var(--hd-a);opacity:0;pointer-events:none}',
    '.hd-eco .hd-pal.hd-in:after{animation:hd-eco 1.5s ease-out .12s both}', '@keyframes hd-eco{0%{opacity:.6;transform:translate(3px,2px)}45%{opacity:.3;transform:translate(12px,7px)}100%{opacity:0;transform:translate(24px,13px)}}',
    '.hd-deforma .hd-pal.hd-in,.hd-deforma .hd-pal.hd-ya{animation:hd-entra .22s both,hd-deforma 2.6s ease-in-out infinite;animation-delay:0s,var(--dd,0s);transform-origin:50% 80%}',
    '@keyframes hd-deforma{0%,100%{transform:none;letter-spacing:0}25%{transform:skewX(-14deg) scaleY(1.18);letter-spacing:.06em}55%{transform:skewX(9deg) scaleY(.86) translateY(1px);letter-spacing:-.02em}80%{transform:skewX(-4deg) scaleX(1.08)}}',
    '#hd-ops{flex:0 1 auto;min-height:0;display:flex;flex-direction:column;transition:opacity .2s}',
    '#hd-ops button{display:flex;align-items:center;gap:11px;width:100%;min-height:37px;padding:5px 3px 6px 2px;text-align:left;font-size:19px;line-height:1.08;border-top:1px solid rgba(217,72,58,.42)}',
    '#hd-ops button:active,#hd-ops button:focus-visible,#hd-ops button.hd-activa{color:var(--hd-r);outline:none}', '#hd-ops button:active .hd-rb{background:var(--hd-a)}',
    '@media (hover:hover){#hd-ops button:hover{color:var(--hd-r)}}',
    '#hd-ops button.hd-salir .hd-rb{background:none;box-shadow:inset 0 0 0 2px var(--hd-r)}',
    '#hd-ops button.hd-tenue{font-style:italic;font-size:17px;color:#5a4a3a}', '#hd-ops button.hd-tenue .hd-rb{width:6px;height:6px;margin:0 1.5px;background:var(--hd-a)}',
    '#hd-aviso{color:var(--hd-r)!important}', '#hd-aviso b{font-weight:600}',
    // pie de página: casillas y dos líneas
    '#hd-fin{flex:none;margin-top:auto;display:flex;align-items:flex-end;justify-content:space-between;min-height:8px;padding:0 2px 9px;border-bottom:2px solid var(--hd-r);position:relative}',
    '#hd-fin:after{content:"";position:absolute;left:0;right:0;bottom:-7px;border-bottom:2px solid var(--hd-a)}',
    '#hd-ranuras{display:flex;gap:9px;transition:opacity .2s}',
    '.hd-ran{position:relative;width:44px;height:44px;display:flex;align-items:center;justify-content:center;border:2px solid var(--hd-r);border-radius:9px;box-shadow:inset 0 0 0 2px var(--hd-c),inset 0 0 0 3px var(--hd-r)}',
    '.hd-ran u{position:absolute;right:-5px;bottom:-5px;min-width:17px;height:17px;padding:0 3px;border-radius:9px;background:var(--hd-r);color:#fff6e0;font-family:' + EGI + ';font-size:11px;line-height:17px;text-align:center;text-decoration:none}',
    '.hd-ran b{font-size:27px;font-weight:600;line-height:1}',
    '.hd-ic-antirreloj{width:23px;height:23px;border:2px solid var(--hd-n);border-radius:50%;position:relative}',
    '.hd-ic-antirreloj:before{content:"";position:absolute;left:8.5px;top:1px;width:2px;height:9px;background:var(--hd-r);transform-origin:50% 100%;transform:rotate(38deg)}',
    '.hd-ic-antirreloj:after{content:"";position:absolute;left:8.5px;top:5px;width:2px;height:5px;background:var(--hd-n);transform-origin:50% 100%;transform:rotate(-105deg)}',
    '.hd-ic-corona{width:27px;height:19px;background:var(--hd-n);clip-path:polygon(0 100%,0 22%,17% 58%,33% 0,50% 52%,67% 0,83% 58%,100% 22%,100% 100%)}',
    '#hd-npag{font-size:17px;color:var(--hd-a)}',
    // ficha: página completa del manual
    '#hd-ficha{inset:0;z-index:40;display:flex;flex-direction:column;transition:opacity .18s;' + PAPEL + '}',
    '#hd-fhoja{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:calc(15px + env(safe-area-inset-top,0px)) 15px 6px;max-width:600px;width:100%;margin:0 auto}',
    '#hd-fbanda{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:46px;padding:6px 14px 7px;background:var(--hd-r);border-radius:8px;box-shadow:2px 2px 0 rgba(31,74,92,.7);color:#fff6e0}',
    '#hd-fnombre{font-size:23px;line-height:1.05;letter-spacing:.02em;margin:0;min-width:0}', '#hd-flam-n{flex:none;font-size:12px;letter-spacing:.06em;opacity:.95}',
    '#hd-fsup{display:grid;grid-template-columns:46% 1fr;gap:22px;margin:24px 9px 22px;align-items:center}',
    '#hd-fpanel{aspect-ratio:4/5;background:#a9b07a}', '#hd-fpanel.hd-negro{background:#17120f}', '#hd-fpanel.hd-mostaza{background:#c9a53a}',
    '#hd-fpanel img{position:absolute;left:50%;bottom:-5%;height:92%;max-width:92%;transform:translateX(-50%);object-fit:contain;object-position:50% 100%;image-rendering:pixelated;z-index:3}',
    '#hd-fpanel b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:92px;line-height:1;font-weight:600}', '#hd-fpanel.hd-negro b{color:var(--hd-c)}',
    '#hd-fuso{list-style:none;margin:0;padding:0;counter-reset:u}', '#hd-fuso li{counter-increment:u;display:flex;gap:9px;align-items:baseline;font-size:18px;line-height:1.12;padding:6px 0;border-top:1px solid rgba(217,72,58,.42)}',
    '#hd-fuso li:first-child{border-top:0}', '#hd-fuso li:before{content:counter(u);flex:none;font-family:' + EGI + ';font-size:13px;color:var(--hd-r);width:13px}',
    '.hd-fcaja{margin:0 9px 24px;padding:15px 15px 12px}',
    '.hd-fcaja h3{position:absolute;left:14px;top:-11px;margin:0;padding:2px 9px 3px;background:var(--hd-r);color:#fff6e0;font-family:' + EGI + ';font-weight:400;font-size:12px;letter-spacing:.07em;text-transform:uppercase;border-radius:4px;z-index:2}',
    '.hd-fcaja p{font-size:19px;line-height:1.24;margin:0}', '.hd-fcaja ul{list-style:none;margin:0;padding:0}',
    '.hd-fcaja li{display:flex;gap:10px;align-items:baseline;font-size:19px;line-height:1.2;padding:3px 0}', '.hd-fcaja li .hd-rb{width:7px;height:7px;transform:translateY(-2px) rotate(45deg)}',
    '.hd-fcaja.hd-ign li{font-style:italic}', '.hd-fcaja.hd-ign li i{flex:none;font-family:' + EGI + ';font-style:normal;font-size:14px;color:var(--hd-a);width:9px}',
    '#hd-fpag{text-align:center;font-size:20px;color:var(--hd-a);margin:-4px 0 8px}',
    '#hd-fpie{flex:none;max-width:600px;width:100%;margin:0 auto;padding:0 15px calc(11px + env(safe-area-inset-bottom,0px))}',
    '#hd-fpie:before{content:"";display:block;border-top:2px solid var(--hd-r);border-bottom:2px solid var(--hd-a);height:9px;margin-bottom:9px}',
    '#hd-fvolver{display:flex!important;align-items:center;justify-content:center;gap:10px;width:100%;min-height:44px;background:var(--hd-r)!important;color:#fff6e0!important;border-radius:8px!important;font-family:' + EGI + ';font-size:16px;letter-spacing:.08em;text-transform:uppercase;box-shadow:2px 2px 0 rgba(31,74,92,.7)}',
    '#hd-fvolver .hd-rb{background:#fff6e0;width:8px;height:8px}', '#hd-fvolver:active{background:var(--hd-n)!important}',
    // horizontal: visor a la izquierda, texto a la derecha
    '@media (min-aspect-ratio:1/1){#hd-pagina{flex-direction:row;gap:32px;padding:22px 22px 16px 24px;align-items:stretch}#hd-visor{align-self:flex-start;width:min(66vw,calc((100vh - 62px) * 4 / 3))}#hd-lado{padding-top:0}#hd-texto{font-size:22px}#hd-ops button{font-size:20px;min-height:40px}' +
      '#hd-fsup{grid-template-columns:34% 1fr}}',
    '@media (max-height:560px) and (max-aspect-ratio:1/1){#hd-visor{width:min(100%,calc(38vh * 4 / 3))}}'
  ].join('\n');

  function crea(tag, id, padre, cls) { var e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; if (padre) padre.appendChild(e); return e; }
  function fuera(e, si) { e.classList[si ? 'add' : 'remove']('hd-fuera'); }
  function val(x) { return typeof x === 'function' ? x(D) : x; }
  function sonido(n) { if (H.audio && H.audio.efecto) H.audio.efecto(n); }
  function lienzo() { return (H.R && H.R.domElement) || document.getElementById('c') || document.querySelector('canvas'); }
  function ajusta(e, max, min) { var s = max; e.style.fontSize = s + 'px'; while (s > min && e.scrollWidth > e.clientWidth + 1) { s -= 1; e.style.fontSize = s + 'px'; } }
  function tinte(id) { var h = 0, i; id = String(id || ''); for (i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return ['', 'hd-mostaza', 'hd-negro'][h % 3]; }
  function panel(caja, npc, clave) { caja.classList.remove('hd-mostaza', 'hd-negro'); caja.style.background = ''; if (npc && npc.panel) caja.style.background = npc.panel; else { var c = tinte(clave); if (c) caja.classList.add(c); } }
  function retrato(caja, nombreTex, alterno) {                         // imagen de tex/<nombre>.png sin suavizar; si falta o falla, el alterno
    var v = caja.querySelectorAll('img,.hd-alt'), i; for (i = 0; i < v.length; i++) caja.removeChild(v[i]);
    function alt() { var q = caja.querySelector('img'); if (q) caja.removeChild(q); if (caja.querySelector('.hd-alt')) return; var a = alterno(); a.classList.add('hd-alt'); caja.appendChild(a); }
    if (!nombreTex) return alt();
    var im = document.createElement('img'); im.alt = ''; im.draggable = false; im.onerror = alt; im.src = 'tex/' + nombreTex + '.png'; caja.appendChild(im);
  }

  function montar() {
    if (el) return; el = {};
    var f = crea('link', 'hd-fuentes', document.head); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Grenze+Gotisch:wght@500;600&display=swap';
    crea('style', 'hd-css', document.head).textContent = CSS;
    el.papel = crea('div', 'hd-papel', document.body, 'hd');
    el.pagina = crea('div', 'hd-pagina', document.body, 'hd');
    el.visor = crea('div', 'hd-visor', el.pagina, 'hd-marco');
    el.figura = crea('div', 'hd-figura', el.visor, 'hd-fuera');
    el.lugar = crea('div', 'hd-lugar', el.visor, 'hd-fuera'); var lt = crea('div', 'hd-ltit', el.lugar, 'hd-egi'); crea('i', null, lt, 'hd-rb'); el.ltit = crea('span', null, lt); crea('i', null, lt, 'hd-rb'); el.lsub = crea('div', 'hd-lsub', el.lugar, 'hd-crema');
    el.lado = crea('div', 'hd-lado', el.pagina);
    var banda = crea('div', 'hd-banda', el.lado); el.nombre = crea('div', 'hd-nombre', banda, 'hd-egi'); el.bficha = crea('button', 'hd-bficha', banda, 'hd-no'); el.bficha.type = 'button'; el.bficha.textContent = 'ficha';
    el.caja = crea('div', 'hd-caja', el.lado, 'hd-marco hd-crema'); el.marco = el.caja;
    el.texto = crea('div', 'hd-texto', el.caja); el.visto = crea('span', 'hd-visto', el.texto);
    el.ops = crea('div', 'hd-ops', el.caja);
    var fin = crea('div', 'hd-fin', el.lado); el.ranuras = crea('div', 'hd-ranuras', fin); el.npag = crea('div', 'hd-npag', fin);
    el.ficha = crea('div', 'hd-ficha', document.body, 'hd hd-fuera'); el.fhoja = crea('div', 'hd-fhoja', el.ficha);
    var fp = crea('div', 'hd-fpie', el.ficha); el.fvolver = crea('button', 'hd-fvolver', fp); el.fvolver.type = 'button'; crea('i', null, el.fvolver, 'hd-rb'); crea('span', null, el.fvolver).textContent = 'Volver'; crea('i', null, el.fvolver, 'hd-rb');
    el.caja.addEventListener('click', function (e) { if (D.abierto && est.tecleando) { e.stopPropagation(); D.completar(); } }, true);      // un toque completa el texto
    el.figura.addEventListener('click', function () { if (D.abierto && est.tecleando) D.completar(); });
    el.bficha.addEventListener('click', function () { if (est.ficha) D.ficha(est.ficha); });
    el.fvolver.addEventListener('click', function () { D.cerrarFicha(); });
    el.ops.addEventListener('click', function (e) { var b = e.target; while (b && b !== el.ops && b.tagName !== 'BUTTON') b = b.parentNode; if (!b || b === el.ops) return;
      if (b.id === 'hd-aviso') { if (est.cerca && !D.abierto) D.abrir(est.cerca); } else D.elegir(+b.getAttribute('data-i')); });
    // el papel hace de mando: lo que se toca fuera del visor se reenvía al lienzo (el motor solo escucha ahí)
    ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (t) { el.papel.addEventListener(t, reenviaToque, { passive: false }); });
    el.papel.addEventListener('mousedown', function (e) { var c = lienzo(); if (c && !D.abierto) c.dispatchEvent(new MouseEvent('mousedown', { clientX: e.clientX, clientY: e.clientY, button: e.button })); });
    addEventListener('resize', function () { if (!est.enResize) setTimeout(function () { D.maquetar(true); }, 0); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { D.maquetar(); reposo(); });
    pintaRanuras(); reposo(); D.maquetar(true);
  }
  function reenviaToque(e) {
    var c = lienzo(); if (!c || D.abierto || D.fichaAbierta) return; e.preventDefault();
    try { var L = function (l) { return Array.prototype.map.call(l, function (t) { return new Touch({ identifier: t.identifier, target: c, clientX: t.clientX, clientY: t.clientY, screenX: t.screenX, screenY: t.screenY, pageX: t.pageX, pageY: t.pageY }); }); };
      c.dispatchEvent(new TouchEvent(e.type, { cancelable: true, bubbles: false, touches: L(e.touches), targetTouches: L(e.targetTouches), changedTouches: L(e.changedTouches) })); } catch (x) {}
  }

  // ---- maquetación: el lienzo dentro del marco del visor ----
  function falsoResize(w, h) {                                          // el motor mide con innerWidth/innerHeight: se le presta el tamaño del visor mientras recalcula
    if (est.enResize) return; est.enResize = true;
    var dw = Object.getOwnPropertyDescriptor(window, 'innerWidth'), dh = Object.getOwnPropertyDescriptor(window, 'innerHeight');
    try { Object.defineProperty(window, 'innerWidth', { get: function () { return w; }, configurable: true }); Object.defineProperty(window, 'innerHeight', { get: function () { return h; }, configurable: true }); window.dispatchEvent(new Event('resize')); }
    catch (x) { if (H.camara) { H.camara.aspect = w / h; H.camara.updateProjectionMatrix(); } }
    try { if (dw) Object.defineProperty(window, 'innerWidth', dw); else delete window.innerWidth; if (dh) Object.defineProperty(window, 'innerHeight', dh); else delete window.innerHeight; } catch (y) {}
    est.enResize = false;
  }
  D.maquetar = function (forzar) {
    montar(); var c = lienzo(); if (!c) return D;
    var r = el.visor.getBoundingClientRect(), x = Math.round(r.left + 2), y = Math.round(r.top + 2), w = Math.round(r.width - 4), h = Math.round(r.height - 4), s = c.style; if (w < 20 || h < 20) return D;
    s.position = 'fixed'; s.inset = 'auto'; s.left = x + 'px'; s.top = y + 'px'; s.right = 'auto'; s.bottom = 'auto'; s.width = w + 'px'; s.height = h + 'px'; s.borderRadius = '10px'; s.zIndex = 2;
    if (forzar || est.vw !== w || est.vh !== h) { est.vw = w; est.vh = h; if (H.R) falsoResize(w, h); }
    return D;
  };

  function arbolDe(npc) {
    var L = (H.lore && H.lore.arboles) || {}, id = String(npc.arbol || npc.id || ''), k;
    if (L[id]) return L[id]; k = id.replace(/[\d_\-]+$/, ''); if (L[k]) return L[k];
    for (k in L) if (id.indexOf(k) === 0) return L[k];
    return null;
  }
  function fichaDe(clave) { return clave && H.lore && H.lore.fichas && H.lore.fichas[clave] ? clave : null; }

  // ---- habla musical: las palabras entran una a una al compás; cada sílaba, una nota del modo del ser ----
  function clave(w) { var L = (H.lore && H.lore.claves) || [], x = w.toLowerCase().replace(/^[^a-záéíóúüñ]+|[^a-záéíóúüñ]+$/g, ''), i; if (x.length < 4) return false; for (i = 0; i < L.length; i++) if (x.indexOf(L[i]) === 0) return true; return false; }
  function prepara(txt) {
    var K = est.cantor, mot = K ? K.motivo : [0], toks = String(txt).split(/\s+/).filter(function (x) { return x; }), ini = true, frase = [], i;
    el.visto.textContent = ''; est.pal = []; est.i = 0;
    function cierra() {                                                 // reparte las notas de la frase: sube en las preguntas, cae a la tónica en los puntos
      var J = 0, j = 0, preg = frase.some(function (w) { return w.txt.indexOf('?') >= 0; }); frase.forEach(function (w) { J += w.voc.length; });
      frase.forEach(function (w) { w.gr = w.voc.map(function () { var g = mot[est.kmot++ % mot.length]; if (preg) g += Math.round(3 * j / Math.max(1, J - 1)); else if (J - j <= 3) g = J - j - 1; if (w.propio) g = 0; j++; return g; }); });
      if (frase.length) frase[frase.length - 1].fin = true; frase = [];
    }
    toks.forEach(function (t, n) {
      var w = { txt: t, voc: (t.match(/[aeiouáéíóúü]+/gi) || []).map(function (g) { return g.charAt(0); }).slice(0, 5), gr: [], fin: false }, u = t.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, '');
      w.propio = u.length > 1 && (u === u.toUpperCase() || (!ini && /^[A-ZÁÉÍÓÚÑ]/.test(u)));
      var c = t.charAt(t.length - 1); w.resto = /[.?!]/.test(c) ? 1.8 : /[…—]/.test(c) ? 2.3 : c === ':' ? 1.1 : /[,;]/.test(c) ? .8 : 0;
      w.span = crea('span', null, el.visto, 'hd-pal' + (clave(t) ? ' hd-clave' : '')); w.span.textContent = t; w.span.setAttribute('data-w', t);
      w.span.style.setProperty('--dx', ((n * 7) % 5 - 2) + 'px'); w.span.style.setProperty('--dy', (4 + (n * 3) % 4) + 'px'); w.span.style.setProperty('--dr', ((n * 5) % 7 - 3) + 'deg'); w.span.style.setProperty('--dd', (-(n * 37 % 26) / 10) + 's');
      if (n < toks.length - 1) el.visto.appendChild(document.createTextNode(' '));
      est.pal.push(w); frase.push(w); ini = /[.?!…—:]$/.test(t); if (ini && c !== ':') cierra();
    });
    cierra();
  }
  function paso() {
    est.reloj = null; if (!est.tecleando) return; var w = est.pal[est.i++]; if (!w) return D.completar();
    var K = est.cantor, pulso = K ? K.tempo : .18, n = w.voc.length, dur = pulso * (.55 + .45 * Math.min(n, 4)) * (K ? K.pulso(est.np++) : 1), j;
    w.span.classList.add('hd-in');
    if (K) for (j = 0; j < n; j++) K.silaba(w.voc[j], w.gr[j], j * dur / n * .96, dur / n, w.propio ? 1.25 : j ? .85 : 1); else if (est.silaba && n) est.silaba(w.voc[0]);
    if (w.fin && K) K.frase();
    est.reloj = setTimeout(est.i >= est.pal.length ? D.completar : paso, (dur + (est.i >= est.pal.length ? .12 : w.resto * pulso)) * 1000);
  }
  D.completar = function () {
    if (!D.abierto) return; if (est.reloj) { clearTimeout(est.reloj); est.reloj = null; }
    var antes = est.tecleando; est.tecleando = false; est.pal.forEach(function (w) { if (!w.span.classList.contains('hd-in')) w.span.classList.add('hd-ya'); }); est.i = est.pal.length; fuera(el.ops, false);
    if (antes && est.cantor) est.cantor.acorde();                       // al aparecer las opciones suena un acorde del modo
  };

  // ---- reposo: la página cuando no se habla ----
  function reposo() {
    if (!el || D.abierto) return;
    el.nombre.textContent = est.lugar || ''; ajusta(el.nombre, 22, 13); el.bficha.classList.add('hd-no'); fuera(el.figura, true); el.caja.classList.remove('hd-habla', 'hd-eco', 'hd-deforma'); el.texto.className = '';
    el.visto.textContent = est.sub || ''; el.texto.classList[est.sub ? 'remove' : 'add']('hd-no'); el.ops.textContent = ''; fuera(el.ops, false);
    if (est.cerca) { var b = crea('button', 'hd-aviso', el.ops); b.type = 'button'; crea('i', null, b, 'hd-rb'); var s = crea('span', null, b); s.appendChild(document.createTextNode('Hablar con ')); crea('b', null, s).textContent = est.cerca.nombre || '…'; if (!est.sub) b.style.borderTop = '0'; }
    el.caja.classList[est.sub || est.cerca ? 'remove' : 'add']('hd-no'); fuera(el.ranuras, false);
  }

  // ---- motor ----
  D.llamar = function (metodo) { var o = D.npc && D.npc.obj; if (o && typeof o[metodo] === 'function') return o[metodo].apply(o, Array.prototype.slice.call(arguments, 1)); };
  D.abrir = function (npc) {
    if (!npc) return D; montar(); if (D.fichaAbierta) D.cerrarFicha(); if (D.abierto) D.cerrar(true);
    D.npc = npc; D.mem = npc.mem = npc.mem || {}; D.arbol = arbolDe(npc) || VACIO; D.abierto = true; H.bloqueado = true;
    var v = npc.voz || D.arbol.voz; est.silaba = typeof v === 'function' ? v : null; est.cantor = est.silaba ? null : npc._cantor || (v && H.audio && H.audio.cantor ? (npc._cantor = H.audio.cantor(v)) : null);
    if (est.cantor) { est.cantor.reinicia(); est.cantor.bordon(true); } est.kmot = 0; est.np = 0;
    el.caja.classList.remove('hd-no'); el.caja.classList.add('hd-habla'); el.texto.className = D.arbol.efecto === 'eco' ? 'hd-eco' : D.arbol.efecto === 'deforma' ? 'hd-deforma' : ''; fuera(el.ranuras, true); fuera(el.lugar, true);
    panel(el.figura, npc, npc.id); fuera(el.figura, false); sonido('abrir');
    retrato(el.figura, npc.retrato, function () { var r = crea('div', 'hd-rotulo'); r.textContent = npc.nombre || '…'; return r; });
    D.ir(val(D.arbol.inicio)); return D;
  };
  D.ir = function (id) {
    if (!D.abierto) return; if (id === null || id === undefined) return D.cerrar();
    var n = D.arbol.nodos[id]; if (!n) { console.warn('diálogo: no existe el nodo ' + id); return D.cerrar(); }
    D.nodo = id; if (n.al) n.al(D);
    var ops = val(n.op); if (!ops || !ops.length) ops = [['Irse', null]];
    est.ops = ops; est.tecleando = true;
    el.nombre.textContent = n.n || D.npc.nombre || '';
    est.ficha = fichaDe(n.ficha) || fichaDe(D.arbol.ficha) || fichaDe(D.npc.ficha); el.bficha.classList[est.ficha ? 'remove' : 'add']('hd-no'); ajusta(el.nombre, 22, 12);
    el.ops.textContent = '';
    ops.forEach(function (o, i) { var b = crea('button', null, el.ops, (o[1] === null ? 'hd-salir ' : '') + (o[2] === 'tenue' ? 'hd-tenue' : '')); b.type = 'button'; b.setAttribute('data-i', i); crea('i', null, b, 'hd-rb'); crea('span', null, b).textContent = o[0]; });
    fuera(el.ops, true); prepara(String(val(n.t) || '…'));
    if (est.reloj) clearTimeout(est.reloj); est.reloj = setTimeout(paso, 140);
  };
  D.elegir = function (i) {
    if (!D.abierto) return; if (est.tecleando) return D.completar();
    var o = est.ops[i]; if (!o) return; var d = o[1];
    if (est.cantor) est.cantor.opcion(i, d === null);                   // cada opción tiene su nota; la que cierra resuelve a la tónica
    if (typeof d === 'function') { d = d(D); if (d === undefined) d = D.nodo; }
    D.ir(d);
  };
  D.cerrar = function (callado) {
    if (!D.abierto) return; if (est.reloj) { clearTimeout(est.reloj); est.reloj = null; }
    if (est.cantor) est.cantor.bordon(false); est.cantor = null;
    est.tecleando = false; D.abierto = false; D.nodo = null; if (D.fichaAbierta) D.cerrarFicha();
    H.bloqueado = false; if (!callado) sonido('cerrar'); reposo();
  };

  // ---- ficha: página completa del manual ----
  D.ficha = function (datos) {
    montar(); var clave = typeof datos === 'string' ? datos : null, F = (H.lore && H.lore.fichas) || {}, k;
    if (clave) datos = F[clave]; else for (k in F) if (F[k] === datos) clave = k;
    if (!datos) return D;
    var h = el.fhoja, claves = Object.keys(F), n = clave ? claves.indexOf(clave) + 1 : 0, dos = function (x) { return (x < 10 ? '0' : '') + x; };
    h.textContent = ''; h.scrollTop = 0;
    var b = crea('div', 'hd-fbanda', h); crea('h2', 'hd-fnombre', b, 'hd-egi').textContent = datos.nombre || ''; crea('div', 'hd-flam-n', b, 'hd-egi').textContent = n ? 'lám. ' + dos(n) : '';
    var sup = crea('div', 'hd-fsup', h), pan = crea('div', 'hd-fpanel', sup, 'hd-marco'), uso = crea('ol', 'hd-fuso', sup);
    var propio = D.abierto && D.npc && fichaDe(D.arbol.ficha) === clave ? D.npc : null; panel(pan, propio, propio ? propio.id : clave || datos.nombre);
    retrato(pan, datos.retrato || (propio && propio.retrato), function () { var q = crea('b'); q.textContent = (datos.nombre || '?').charAt(0); return q; });
    (datos.rotulos || (datos.costumbres || []).map(function (c) { return c.split(/[.:;,]/)[0].split(' ').slice(0, 4).join(' '); })).slice(0, 4).forEach(function (r) { crea('li', null, uso).textContent = r; });
    function caja(titulo, cls) { var c = crea('div', null, h, 'hd-fcaja hd-marco hd-crema' + (cls ? ' ' + cls : '')); crea('h3', null, c).textContent = titulo; return c; }
    if (datos.que) crea('p', null, caja('Qué es')).textContent = datos.que;
    if (datos.habitat) crea('p', null, caja('Hábitat')).textContent = datos.habitat;
    if (datos.costumbres && datos.costumbres.length) { var u = crea('ul', null, caja('Costumbres')); datos.costumbres.forEach(function (c) { var li = crea('li', null, u); crea('i', null, li, 'hd-rb'); crea('span', null, li).textContent = c; }); }
    if (datos.ignora && datos.ignora.length) { var q = crea('ul', null, caja('Se ignora', 'hd-ign')); datos.ignora.forEach(function (c) { var li = crea('li', null, q); crea('i', null, li).textContent = '?'; crea('span', null, li).textContent = c; }); }
    crea('div', 'hd-fpag', h).textContent = '— ' + (n || '·') + ' —';
    if (!D.fichaAbierta) est.previo = H.bloqueado; D.fichaAbierta = true; H.bloqueado = true;
    fuera(el.ficha, false); return D;
  };
  D.cerrarFicha = function () { if (!D.fichaAbierta) return; D.fichaAbierta = false; fuera(el.ficha, true); H.bloqueado = D.abierto ? true : est.previo; };

  // ---- casillas: lo que lleva Nahl ----
  function pintaRanuras() {
    if (!el) return; el.ranuras.textContent = '';
    est.ranuras.forEach(function (r) { var c = crea('div', null, el.ranuras, 'hd-ran hd-crema'); c.title = r.etiqueta || r.id; c.setAttribute('data-id', r.id);
      if (r.id === 'antirreloj' || r.id === 'corona') crea('span', null, c, 'hd-ic-' + r.id); else crea('b', null, c).textContent = String(r.etiqueta || r.id).charAt(0).toUpperCase();
      if (r.numero !== undefined && r.numero !== null && r.numero !== '') crea('u', null, c).textContent = r.numero; });
  }
  D.ranura = function (id, etiqueta, numero) {
    var i, r = null; for (i = 0; i < est.ranuras.length; i++) if (est.ranuras[i].id === id) r = est.ranuras[i];
    if (etiqueta === null) { est.ranuras = est.ranuras.filter(function (x) { return x.id !== id; }); pintaRanuras(); return D; }
    if (!r) { r = { id: id }; est.ranuras.push(r); } if (etiqueta !== undefined) r.etiqueta = etiqueta; r.numero = numero; pintaRanuras(); return D;
  };
  D.ranuras = function () { return est.ranuras.slice(); };

  // ---- rótulo de lugar ----
  D.lugar = function (titulo, sub, segundos) {
    est.lugar = titulo || ''; est.sub = sub || ''; montar(); el.ltit.textContent = est.lugar; el.lsub.textContent = est.sub; el.lsub.classList[sub ? 'remove' : 'add']('hd-no');
    if (!D.abierto) { reposo(); fuera(el.lugar, false); }
    if (est.relojLugar) clearTimeout(est.relojLugar); est.relojLugar = setTimeout(function () { fuera(el.lugar, true); est.relojLugar = null; }, (segundos || 4) * 1000); return D;
  };

  // ---- cercanía, toques y teclas ----
  H.cada(function () {
    if (!el) montar();
    if (++est.cuenta % 40 === 1) D.maquetar(est.cuenta === 1);
    var n = D.abierto || D.fichaAbierta ? null : H.cercano(D.radio);
    if (n !== est.cerca) { est.cerca = n; reposo(); }
  });
  H.toque(function () { if (D.abierto && est.tecleando) D.completar(); });
  addEventListener('keydown', function (e) {
    if (D.fichaAbierta) { if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'KeyF') D.cerrarFicha(); return; }
    if (!D.abierto) { if ((e.code === 'KeyE' || e.code === 'Enter') && est.cerca) D.abrir(est.cerca); return; }
    if (e.code === 'Escape') return D.cerrar();
    if (e.code === 'KeyF' && est.ficha) return D.ficha(est.ficha);
    if (est.tecleando) { if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyE') D.completar(); return; }
    var k = /^(Digit|Numpad)([1-9])$/.exec(e.code); if (k) D.elegir(+k[2] - 1);
  });

  // ---- comprobación de los árboles: estática y por paseo aleatorio con un NPC de pega ----
  D.comprobar = function (pasos) {
    var L = (H.lore && H.lore.arboles) || {}, FI = (H.lore && H.lore.fichas) || {}, err = [], res = {}, guarda = { npc: D.npc, mem: D.mem, audio: H.audio }, id, k;
    function E(a, m) { err.push(a + ': ' + m); }
    H.audio = { coro: function () {}, efecto: function () {}, voz: function () { return function () {}; }, cantor: function () { return null; }, iniciar: function () {} };
    try {
      for (k in FI) { var f = FI[k]; if (!f.nombre || !f.que || !f.habitat || !f.costumbres || !f.costumbres.length) E('ficha ' + k, 'incompleta'); if (!f.ignora || f.ignora.length < 2) E('ficha ' + k, 'sin apartado «se ignora»'); }
      for (id in L) {
        var T = L[id], N = T.nodos || {}, vis = {}, aristas = {}, llamadas = {}, cierra = {}, n, i, ops, usos = {};
        if (T.ficha && !FI[T.ficha]) E(id, 'ficha inexistente ' + T.ficha);
        for (n in N) {                                                 // estática
          if (N[n].t === undefined) E(id + '.' + n, 'sin texto'); if (N[n].ficha && !FI[N[n].ficha]) E(id + '.' + n, 'ficha inexistente ' + N[n].ficha);
          if (Array.isArray(N[n].op)) { if (!N[n].op.length) E(id + '.' + n, 'sin opciones'); N[n].op.forEach(function (o) { if (typeof o[1] === 'string' && !N[o[1]]) E(id + '.' + n, 'destino inexistente ' + o[1]); }); }
          else if (typeof N[n].op !== 'function') E(id + '.' + n, 'sin opciones');
        }
        var obj = {}; ['tropezar', 'dudar', 'abrir', 'cerrar', 'girar'].forEach(function (m) { obj[m] = function () { llamadas[m] = (llamadas[m] || 0) + 1; }; });
        D.npc = { id: id, nombre: 'prueba', pos: [0, 0, 0], obj: obj }; D.mem = D.npc.mem = {};
        var act = val(T.inicio), total = pasos || 6000, maxOps = 0, maxTxt = 0, maxEt = 0, cierres = 0;
        if (!N[act]) { E(id, 'inicio inexistente ' + act); continue; }
        for (i = 0; i < total; i++) {
          var nd = N[act]; vis[act] = 1; aristas[act] = aristas[act] || {};
          try {
            if (nd.al) nd.al(D); var t = val(nd.t); ops = val(nd.op);
            if (typeof t !== 'string' || !t) E(id + '.' + act, 'texto vacío'); else maxTxt = Math.max(maxTxt, t.length);
            if (!ops || !ops.length) { E(id + '.' + act, 'sin salida (0 opciones)'); break; }
            maxOps = Math.max(maxOps, ops.length);
            var o = null, min = 1e9; ops.forEach(function (q) { var u = (usos[act + '|' + q[0]] || 0) + Math.random() * 1.5; if (u < min) { min = u; o = q; } }); usos[act + '|' + o[0]] = (usos[act + '|' + o[0]] || 0) + 1; var d = o[1];   // prefiere la opción menos usada if (typeof o[0] !== 'string' || !o[0]) E(id + '.' + act, 'etiqueta vacía'); else maxEt = Math.max(maxEt, o[0].length);
            if (typeof d === 'function') { d = d(D); if (d === undefined) d = act; }
            if (d === null) { cierra[act] = 1; cierres++; act = val(T.inicio); if (Math.random() < .04) D.mem = D.npc.mem = {}; continue; }
            if (typeof d !== 'string' || !N[d]) { E(id + '.' + act, 'destino inexistente ' + d + ' (opción "' + o[0] + '")'); act = val(T.inicio); continue; }
            aristas[act][d] = 1; act = d;
          } catch (x) { E(id + '.' + act, 'excepción: ' + x.message); act = val(T.inicio); }
        }
        for (n in N) if (!vis[n]) E(id + '.' + n, 'nodo inalcanzable');
        var sale = {}, cambio = true; for (n in cierra) sale[n] = 1;      // ¿se puede cerrar desde todos los nodos visitados?
        while (cambio) { cambio = false; for (n in aristas) if (!sale[n]) for (k in aristas[n]) if (sale[k]) { sale[n] = 1; cambio = true; break; } }
        for (n in vis) if (!sale[n]) E(id + '.' + n, 'sin salida: desde aquí no se llega a cerrar');
        res[id] = { nodos: Object.keys(N).length, visitados: Object.keys(vis).length, ramas: Object.keys(aristas[val(T.inicio)] || {}).length, cierres: cierres, maxOpciones: maxOps, maxTexto: maxTxt, maxEtiqueta: maxEt, llamadas: llamadas };
      }
    } finally { D.npc = guarda.npc; D.mem = guarda.mem; H.audio = guarda.audio; }
    var u = {}; err = err.filter(function (e) { return u[e] ? false : (u[e] = 1); });
    return { ok: !err.length, errores: err, arboles: res, fichas: Object.keys(FI) };
  };
})();
