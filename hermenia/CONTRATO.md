# Hermenia — contrato del enjambre

Nivel en primera persona para móvil (vertical, 390x780) y portátil: una terraza de **Hermenia**, la ciudad donde
los abismos tienen pomo, habitada por **trapezoides**. Autor del mundo: Mario Barranco (Cyberdurum). Todo el
texto visible va en español.

## Dirección de arte (obligatoria)

Objetivo: que parezca **game art pulido de la escuela de Lilith Zone** (Crypt Worlds, Oneiric Gardens), no un
prototipo de primitivas.

- Texturas **fotográficas, pequeñas (32 a 128 px), borrosas y estiradas**, de color subido. Salen SOLO de las
  fotos y la lámina de Mario en `/home/claude/src/ref/` (usa `tools_mktex.py`). Nada de texturas procedurales
  planas ni de imágenes de otros.
- **Cada objeto con su propia textura y su tacto**: no fundir todo en un gris común. Kitsch, onírico, un poco
  chillón. Ningún polígono sin textura.
- Arquitectura de sueño a medio construir: escalinatas, arcos, puentes, torres, cascadas que caen al abismo.
  Referencia directa: `lamina_trapezoide.png` (míralo con la herramienta Read): piedra cálida, arcadas, cascadas,
  bruma gris azulada, ropa de facetas irisadas, demonios rojos, ángeles blancos.
- **Luz cocida en los vértices** con contraste de color (cálido contra frío) mediante `H.luz` y `H.cocer`.
  Niebla con color. Nada de negro plano salvo en el abismo.
- Pulido significa: siluetas con molduras, zócalos y remates (no cajas peladas); densidad de textura constante
  (`H.uvMundo`); ninguna cara parpadeando por estar superpuesta; nada flotando sin motivo; composición con hitos
  visibles desde el punto de partida; todo legible en pantalla vertical de móvil.
- Rendimiento: móvil Android modesto. Funde la geometría estática en pocas mallas (`H.fundir`), como mucho
  unas 60 mallas y 120 000 triángulos en total para el nivel.

## Lore (de Mario; no inventar nombres nuevos)

Corpus completo en `/home/claude/src/ref/corpus_virreina.txt`. Lo esencial:

- **Hermenia**: ciudad donde abismos, barrancos y grandes caídas tienen **pomo**; al tener pomo, el vacío puede
  abrirse y cruzarse.
- **Trapezoides**: consagrados al equilibrio físico y moral. Los **jóvenes** saborean el tropiezo que provoca un
  **randomizador** (dado/dispositivo antirrítmico). Los **ancianos** se visten con el material de un pomo de
  abismo (piel de croma) y al final se lanzan a un abismo sin fondo: el cuerpo no debe tocar suelo, eso es de
  **posasuelos**.
- **Caídas**: seres verticales que brotan del cadáver de un caído, tan altos como fue la caída; llevan el nombre
  de quien las inauguró; solo hablan mientras alguien cae.
- **Moral fractal**: en las **hombreras** viven un ángel y un demonio; ante la duda al ángel le nace un
  microdemonio y al demonio un microángel, luego nanoángel y nanodemonio, y así al infinito.
- **Ingeniería decapilante**: cabeza metálica clavada con una aureola en la base de un edificio para equilibrarlo.
- **Cruasilo**: mecanoglesia con motor rugiente, nubes interiores y jardines laterales; **relicario de exvotos**.
- Nahl (relojero, narrador), antirrelojes, ecoicos, coronas de espinas que quieren gobernar.

## API del núcleo (`js/core.js`, no lo modifiques; si falta algo, dilo en tu informe)

Scripts clásicos (sin módulos ES), espacio de nombres global `H`, three.js r160 global (`THREE`). Sistema de
coordenadas: Y arriba, metros. El jugador mide 1,6 m de ojos.

- `H.pedir('nombre', ...)`: al cargar tu script, pide las texturas `tex/nombre.png` que uses.
- `H.construir(function (escena) { ... })`: se ejecuta con las texturas ya cargadas, en orden de inclusión.
- `H.cada(function (dt, t) { ... })`: por fotograma. `H.toque(fn)`: toque corto en pantalla.
- `H.mat(nombreTex | null, { tinte, plano, sinNiebla, corte, dosCaras, mover, brillo, viva })`: material.
  `plano` ignora la luz de vértice; `corte` descarta por alfa (recortes); `mover:[u,v]` desplaza la textura
  por segundo (agua). Para objetos móviles: `mat.uniforms.viva.value.set(r,g,b)` con `H.luzEn(x,y,z)`.
- `H.xf(geo, x,y,z, rx,ry,rz, sx,sy,sz)`, `H.fundir([geos])`, `H.uvMundo(geo, metrosPorRepeticion)`,
  `H.cocer(geo, {oclusion, base})` (geometría ya en coordenadas de mundo), `H.malla(geo, mat, padre)`.
- Luz: `H.luz.ambiente=[r,g,b]`, `H.luz.sol={dir,color}`, `H.luz.focos.push({pos:[x,y,z], color:[r,g,b], radio})`.
  Defínelos ANTES de cocer. `H.niebla={color,cerca,lejos}`. `H.post={corto,niveles}`.
- Andar: `H.suelo(x0,z0,x1,z1,y)` rectángulo pisable; `H.suelo(x0,z0,x1,z1,y,y1,'x'|'z')` rampa o escalera
  (de `y` en x0/z0 a `y1` en x1/z1); `H.muro(x0,z0,x1,z1)` bloquea. Donde no hay suelo no se puede pisar
  (así el abismo corta solo). El jugador sube escalones de hasta 0,55 m.
- Estado del jugador: `H.s = {x,y,z,yaw,pitch}` (yaw 0 mira a -Z). `H.bloqueado=true` detiene el andar.
- `H.sitios`: el nivel publica aquí puntos con nombre `[x,y,z]` y `yaw` de llegada.
- `H.npc({id, nombre, pos:[x,y,z], radio, obj})`, `H.npcs`, `H.cercano(radio)`.

## Reparto de archivos (cada agente toca solo lo suyo)

| Módulo | Archivos | Prefijo de texturas |
|---|---|---|
| Nivel | `js/nivel.js`, `dev_nivel.html` | `nv_` |
| Seres | `js/seres.js`, `dev_seres.html`, `tools_seres.py` | `sr_` |
| Voz, sonido y diálogo | `js/audio.js`, `js/dialogo.js`, `js/lore.js`, `dev_dialogo.html` | (ninguna) |

## Pruebas

`python3 /home/claude/test/n/shot.py hermenia/dev_TUYO.html /tmp/x.png --js "H.s.x=..;H.s.z=..;H.s.yaw=.."`
(ver `--help`; `--mas "js::salida.png"` saca más vistas en la misma carga). Copia `dev_plantilla.html`.
Mira tus capturas con Read y **corrige lo que se vea pobre antes de dar el trabajo por hecho**. No hay acceso
web desde la terminal; three.js lo sirve la herramienta de capturas. No hagas `git commit` ni `git push`.
