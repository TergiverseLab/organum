#!/usr/bin/env python3
# SERES de Hermenia: de imagen a sprite con ACABADO DE IMPRENTA: semitono de puntos a 45 grados en dos o tres
# tintas (negro denso, malva, amarillo pálido; bermellón y crema para los consejeros), sin contorno, borde comido
# por el negro. Además, retratos grandes para la interfaz (tex/rt_*.png). Salida: tex/sr_*.png, tex/paleta.json, tex/sr_paleta.png.
#
#   python3 tools_seres.py [joven anciano dado angel demonio sombra paleta carpeta] [--dbg DIR] [--origen DIR]
#   (sin nombres: todo). Los cinco primeros son los recortes PROVISIONALES de la lámina de Mario.
#
# CANAL GENÉRICO ("carpeta"): cada imagen de /home/claude/src/seres/<nombre>/<pose>.(png|jpg|webp) se convierte en
# tex/sr_<nombre>_<pose>.png con el mismo acabado. En el juego: H.Seres.pedir('sr_<nombre>_<pose>') al cargar y
# H.Seres.crear({sprites:{quieto:'sr_<nombre>_quieto', accion:'sr_<nombre>_accion'}, alto, tipo}).
# Qué debe cumplir una imagen para recortarse bien:
#   1. UNA figura entera por imagen, sin tocar los bordes (deja al menos un 4 % de aire por cada lado).
#   2. Fondo: o bien PNG con transparencia real (lo mejor), o bien un fondo LISO de un solo color que no aparezca
#      en la figura (gris medio, magenta, verde croma). Nada de degradados, suelos, sombras arrojadas ni viñetas.
#   3. Figura de pie con los pies abajo: el borde inferior de la silueta es el suelo del juego.
#   4. Luz con contraste (claros y oscuros bien separados): el acabado reduce cada material a 4 o 6 tonos, y una
#      figura plana de luz queda en una mancha. Mejor silueta reconocible que detalle fino: se reduce a 100-200 px.
#   5. Tamaño de origen: al menos 3 veces el alto final (p. ej. 500 px o más para un sprite de 160).
#   6. Varias poses del mismo ser: mismo encuadre y misma escala entre imágenes, y todas mirando a la DERECHA
#      (el juego espeja el sprite según hacia dónde mire el ser).
#   7. Opcional, <nombre>/ser.json: {"alto":160, "rampa":"auto|hueso|croma|metal|oxido|angel" (oxido = gama demonio), "periodo":6,
#      "tolerancia":34, "poses":{"accion":{"alto":150}}}. "alto" es el alto final en píxeles de la pose de referencia;
#      el resto de poses conservan su escala relativa. Densidad del mundo: unos 109 px por metro (alto 240 = 2,2 m).
# Cada figura de la lámina = polígonos trazados a mano + afinado con cv2.grabCut en una banda + limpieza.
import sys, os, json, glob
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
from scipy import ndimage as ndi
try:
    import cv2
except Exception:
    cv2 = None

AQUI = os.path.dirname(os.path.abspath(__file__))
LAMINA = '/home/claude/src/ref/lamina_trapezoide.png'
SAL = os.path.join(AQUI, 'tex')
IM = np.array(Image.open(LAMINA).convert('RGB'))
ALTO, ANCHO = IM.shape[:2]


def poli(pts, w=ANCHO, h=ALTO):
    m = Image.new('L', (w, h), 0)
    ImageDraw.Draw(m).polygon([tuple(p) for p in pts], fill=255)
    return np.array(m) > 0


def trazo(pts, ancho, cerrado=False):
    m = Image.new('L', (ANCHO, ALTO), 0)
    d = ImageDraw.Draw(m)
    pts = [tuple(p) for p in pts]
    if cerrado:
        pts = pts + [pts[0]]
    d.line(pts, fill=255, width=ancho, joint='curve')
    r = ancho / 2.0
    for p in pts:
        d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=255)
    return np.array(m) > 0


def disco(c, r):
    m = Image.new('L', (ANCHO, ALTO), 0)
    ImageDraw.Draw(m).ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=255)
    return np.array(m) > 0


def afinar(mask, banda=7, iters=4, fijo=None, fuera=None, img=None):
    """grabCut dentro de una banda de +-banda px alrededor del borde del trazo."""
    if cv2 is None or banda <= 0:
        return mask
    img = IM if img is None else img
    ys, xs = np.where(mask)
    x0, x1 = max(0, xs.min() - 3 * banda), min(ANCHO, xs.max() + 3 * banda + 1)
    y0, y1 = max(0, ys.min() - 3 * banda), min(ALTO, ys.max() + 3 * banda + 1)
    m = mask[y0:y1, x0:x1]
    est = ndi.generate_binary_structure(2, 2)
    den = ndi.binary_erosion(m, est, iterations=banda, border_value=1)
    fue = ~ndi.binary_dilation(m, est, iterations=banda)
    g = np.where(m, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8)
    g[den] = cv2.GC_FGD
    g[fue] = cv2.GC_BGD
    if fijo is not None:
        g[fijo[y0:y1, x0:x1]] = cv2.GC_FGD
    if fuera is not None:
        g[fuera[y0:y1, x0:x1]] = cv2.GC_BGD
    bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    sub = cv2.cvtColor(np.ascontiguousarray(img[y0:y1, x0:x1]), cv2.COLOR_RGB2BGR)
    cv2.grabCut(sub, g, None, bgd, fgd, iters, cv2.GC_INIT_WITH_MASK)
    r = np.zeros_like(mask)
    r[y0:y1, x0:x1] = (g == cv2.GC_FGD) | (g == cv2.GC_PR_FGD)
    return r


def limpiar(mask, abrir=1, min_isla=40, min_hueco=30):
    est = ndi.generate_binary_structure(2, 1)
    if abrir:
        mask = ndi.binary_opening(mask, est, iterations=abrir)
    lab, n = ndi.label(mask)
    if n > 1:
        t = ndi.sum(mask, lab, range(1, n + 1))
        keep = [i + 1 for i, v in enumerate(t) if v >= max(min_isla, 0.02 * t.max())]
        mask = np.isin(lab, keep)
    lab, n = ndi.label(~mask)
    if n > 1:
        t = ndi.sum(~mask, lab, range(1, n + 1))
        for i, v in enumerate(t):
            if v < min_hueco:
                mask |= lab == i + 1
    return mask


def sangrar(rgb, mask, pasos=24):
    """extiende el color del borde hacia fuera (evita halo con filtro lineal)."""
    idx = ndi.distance_transform_edt(~mask, return_distances=False, return_indices=True)
    return rgb[idx[0], idx[1]]


def exportar(nombre, rgb, mask, alto, colores=48, sat=1.18, con=1.08, margen=2, encoge=1, ancho_max=None, caja=None, alfa_suave=None, luz=1.0):
    """recorta a la caja del mask, reduce con premultiplicado, sangra el color, cuantiza RGB y guarda."""
    if encoge:
        mask = ndi.binary_erosion(mask, iterations=encoge)
    ys, xs = np.where(mask)
    if caja is None:
        caja = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    x0, y0, x1, y1 = caja
    rgb = sangrar(rgb, mask)[y0:y1, x0:x1].astype(np.float32)
    a = mask[y0:y1, x0:x1].astype(np.float32)
    if alfa_suave is not None:
        a = np.maximum(a, alfa_suave[y0:y1, x0:x1].astype(np.float32))
    k = (alto - 2 * margen) / float(y1 - y0)
    w, h = max(1, int(round((x1 - x0) * k))), alto - 2 * margen
    if ancho_max and w > ancho_max - 2 * margen:
        k = (ancho_max - 2 * margen) / float(x1 - x0); w = ancho_max - 2 * margen; h = max(1, int(round((y1 - y0) * k)))
    A = Image.fromarray((a * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS)
    C = Image.fromarray(rgb.astype(np.uint8)).resize((w, h), Image.LANCZOS)   # el color ya está sangrado: no hace falta premultiplicar
    C = ImageEnhance.Color(C).enhance(sat)
    C = ImageEnhance.Contrast(C).enhance(con)
    if luz != 1.0:
        C = ImageEnhance.Brightness(C).enhance(luz)
    an = np.array(A)
    # vuelve a sangrar a la resolución final y cuantiza solo el color
    cn = sangrar(np.array(C), an > 96)
    q = Image.fromarray(cn).quantize(colors=colores, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    out = Image.new('RGBA', (w + 2 * margen, h + 2 * margen), (0, 0, 0, 0))
    lienzo = Image.fromarray(sangrar(np.pad(np.array(q), ((margen, margen), (margen, margen), (0, 0))), np.pad(an > 96, margen)))
    out = Image.merge('RGBA', (*lienzo.split(), Image.fromarray(np.pad(an, margen))))
    out.save(os.path.join(SAL, nombre + '.png'), optimize=True)
    return out, (x0, y0, x1, y1), k


def previa(nombre, out, dbg, k=3):
    if not dbg:
        return
    f = Image.new('RGBA', out.size, (255, 0, 255, 255))
    a = out.split()[3].point(lambda v: 255 if v >= 128 else 0)      # como lo verá el sombreador (corte .5)
    f.paste(out, (0, 0), a)
    z = max(1, min(k, 900 // max(out.size)))
    f.convert('RGB').resize((out.size[0] * z, out.size[1] * z), Image.NEAREST).save(os.path.join(dbg, nombre + '.png'))


def contorno(nombre, mask, dbg, k=2):
    if not dbg:
        return
    ys, xs = np.where(mask)
    x0, x1, y0, y1 = max(0, xs.min() - 12), min(ANCHO, xs.max() + 12), max(0, ys.min() - 12), min(ALTO, ys.max() + 12)
    borde = mask ^ ndi.binary_erosion(mask)
    v = IM.copy(); v[borde] = (0, 255, 0)
    Image.fromarray(v[y0:y1, x0:x1]).resize(((x1 - x0) * k, (y1 - y0) * k), Image.NEAREST).save(os.path.join(dbg, nombre + '_c.png'))


def repintar(rgb, zona, dx, dy, pluma=5):
    """tapa una zona copiando pintura de otra parte de la lámina (desplazada dx,dy), con borde difuminado."""
    src = np.roll(np.roll(rgb, dy, axis=0), dx, axis=1).astype(np.float32)
    w = ndi.gaussian_filter(zona.astype(np.float32), pluma / 2.0)
    w = np.clip(w * 1.6, 0, 1)[..., None]
    return (rgb * (1 - w) + src * w).astype(np.uint8)


# ====================================================================== GAMAS Y ACABADO DE IMPRENTA (semitono de puntos)
# Regla del mundo (lámina tipo Vermis): dos o tres tintas por figura sobre un panel de color plano. Negro denso para
# las masas de sombra; una o dos tintas de color para medios tonos y luces, dadas por SEMITONO DE PUNTOS (rejilla a
# 45 grados, el tamaño del punto da el tono). Mucho negro, luces escasas y concentradas en cara, manos y metal.
# Sin contorno, borde irregular comido por el negro. Sin neón.
TINTAS = [('negro', '17120f'), ('malva', '8a5a78'), ('amarillo', 'd9c873'), ('bermellon', 'd9483a'), ('crema', 'f3e6c4')]
PANELES = {'oliva': 'a9b07a', 'verde_botella': '24402f', 'negro': '17120f'}
GAMAS = {'trapezoide': ['negro', 'malva', 'amarillo'], 'demonio': ['negro', 'bermellon', 'crema'], 'angel': ['negro', 'malva', 'crema']}
PALETA = TINTAS
PN = {n: i for i, (n, _) in enumerate(PALETA)}
PRGB = np.array([[int(h[i:i + 2], 16) for i in (0, 2, 4)] for _, h in PALETA], np.uint8)
# material -> (gama, tope de tono 0..2, gamma). tono 0 = negro, 1 = primera tinta de color, 2 = tinta de luz
MATERIAL = {'hueso': ('trapezoide', 2.0, 1.0),     # piel: la única que llega a la luz plena
            'croma': ('trapezoide', 1.25, .95),    # traje: negro y malva, casi sin luces
            'metal': ('trapezoide', 2.0, .85),    # dado, botas, correas: brillos escasos
            'oxido': ('demonio', 1.7, .8),         # demonios
            'angel': ('angel', 2.0, .6)}           # ángeles
RAMPAS = {m: GAMAS[v[0]] for m, v in MATERIAL.items()}
MAT = {'hueso': 0, 'croma': 1, 'oxido': 2, 'metal': 3, 'angel': 4}
MATN = ['hueso', 'croma', 'oxido', 'metal', 'angel']


def guardar_paleta():
    d = {'tintas': {n: '#' + h for n, h in TINTAS}, 'paneles': {n: '#' + h for n, h in PANELES.items()}, 'gamas': GAMAS, 'orden': [n for n, _ in TINTAS],
         'materiales': {m: {'gama': v[0], 'tope': v[1]} for m, v in MATERIAL.items()},
         'reglas': ['dos o tres tintas por figura sobre panel de color plano', 'negro denso para las masas de sombra', 'medios tonos y luces por semitono de puntos a 45 grados (el tamaño del punto da el tono)',
                    'luces escasas y concentradas en cara, manos y metal', 'sin contorno: borde irregular comido por el negro', 'sin magenta ni neón; bermellón solo en demonios, crema solo en consejeros'],
         'uso': 'gama trapezoide para jóvenes, ancianos, dado y mundo; gamas demonio y angel para los consejeros'}
    json.dump(d, open(os.path.join(SAL, 'paleta.json'), 'w'), ensure_ascii=False, indent=1)
    Image.fromarray(np.repeat(np.repeat(PRGB[None, :, :], 8, 0), 8, 1)).save(os.path.join(SAL, 'sr_paleta.png'))
    print('paleta', len(PALETA), 'tintas -> tex/paleta.json, tex/sr_paleta.png (%dx8)' % (8 * len(PALETA)))


def material_auto(rgb):
    """material por píxel según el color: rojo saturado -> metal; lo demás -> hueso."""
    f = rgb.astype(np.float32); mx, mn = f.max(2), f.min(2); sat = (mx - mn) / np.maximum(mx, 1)
    m = np.zeros(rgb.shape[:2], np.uint8)
    m[(f[..., 0] > 1.3 * f[..., 1]) & (f[..., 0] > 1.3 * f[..., 2]) & (sat > .3)] = MAT['metal']
    return ndi.median_filter(m, max(3, (min(m.shape) // 60) | 1))          # zonas, no píxeles sueltos


def _estirar(a, filas, cols):
    return a[filas][:, cols]


def trama(h, w, periodo, fase=(0, 0)):
    """pantalla de semitono: puntos redondos en rejilla a 45 grados. Valor 0..1 (bajo = centro del punto)."""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    xx += fase[0]; yy += fase[1]
    s = .5 - .25 * (np.cos(2 * np.pi * (xx + yy) / periodo) + np.cos(2 * np.pi * (xx - yy) / periodo))
    o = np.sort(s.ravel()); return np.searchsorted(o, s.ravel()).reshape(h, w) / float(s.size)        # igualada: cobertura = tono


def sin_motas(idx, A, pasadas=2):
    """imprenta limpia: ningún píxel suelto distinto de sus cuatro vecinos."""
    for _ in range(pasadas):
        p = np.pad(idx, 1, mode='edge')
        v = [p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]]
        igual = (v[0] == v[1]) & (v[1] == v[2]) & (v[2] == v[3])
        cambia = igual & (v[0] != idx) & A
        idx = np.where(cambia, v[0], idx)
    return idx


def acabado(rgb, mask, alto, mat=0, lineas=None, k=None, margen=2, gamma=1.0, negro=.16, caja=None, rangos=None,
            estira_y=None, estira_x=None, periodo=6, filo=1.8, semilla=1, luz=None, fase=(0, 0), **_):
    """figura a resolución de origen -> sprite RGBA en semitono de puntos. mat: índice de material o mapa por píxel.
    lineas: trazos interiores en negro. luz: mapa 0..1 de zonas donde se concentra la luz (se suma al tono).
    estira_y=(f0, factor): alarga las filas por debajo de la fracción f0; estira_x, las columnas a la derecha de f0.
    periodo: paso de la rejilla de puntos en píxeles del sprite (8 -> un punto cada 5,7 px). Devuelve (imagen, caja, k)."""
    ys, xs = np.where(mask)
    if caja is None:
        caja = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    x0, y0, x1, y1 = caja
    if k is None:
        k = (alto - 2 * margen) / float(y1 - y0)
    mk = mask[y0:y1, x0:x1]; col = sangrar(rgb[y0:y1, x0:x1], mk) if mk.any() else rgb[y0:y1, x0:x1]
    mt = None if np.isscalar(mat) else mat[y0:y1, x0:x1]
    ln = None if lineas is None else lineas[y0:y1, x0:x1]
    lz = None if luz is None else luz[y0:y1, x0:x1]
    H0, W0 = mk.shape; filas = np.arange(H0); cols = np.arange(W0)
    if estira_y:
        f0, fac = estira_y; c = int(H0 * f0); filas = np.concatenate([np.arange(c), c + (np.arange(int((H0 - c) * fac)) / fac).astype(int)])
    if estira_x:
        f0, fac = estira_x; c = int(W0 * f0); cols = np.concatenate([np.arange(c), c + (np.arange(int((W0 - c) * fac)) / fac).astype(int)])
    if estira_y or estira_x:
        filas = np.clip(filas, 0, H0 - 1); cols = np.clip(cols, 0, W0 - 1)
        col = _estirar(col, filas, cols); mk = _estirar(mk, filas, cols)
        mt = None if mt is None else _estirar(mt, filas, cols); ln = None if ln is None else _estirar(ln, filas, cols); lz = None if lz is None else _estirar(lz, filas, cols)
    w, h = max(1, int(round(mk.shape[1] * k))), max(1, int(round(mk.shape[0] * k)))
    filtro = Image.LANCZOS if k < 1 else Image.BICUBIC
    C = np.array(Image.fromarray(np.ascontiguousarray(col)).resize((w, h), filtro)).astype(np.float32)
    A = np.array(Image.fromarray((mk * 255).astype(np.uint8)).resize((w, h), Image.BOX if k < 1 else Image.BICUBIC)) >= 120
    M = np.full((h, w), int(mat), np.uint8) if mt is None else np.array(Image.fromarray(np.ascontiguousarray(mt)).resize((w, h), Image.NEAREST))
    rng = np.random.RandomState(semilla)
    # borde irregular: un ruido ancho muerde el filo (no píxel a píxel)
    dist = ndi.distance_transform_edt(A)
    muerde = ndi.gaussian_filter(rng.rand(h, w), 1.6); muerde = (muerde - muerde.mean()) / (muerde.std() + 1e-6)
    A = A & ~((dist <= 1.5) & (muerde > .9))
    A = limpiar(A, abrir=0, min_isla=12, min_hueco=4) if A.any() else A
    dist = ndi.distance_transform_edt(A)
    lum = (C[..., 0] * .3 + C[..., 1] * .59 + C[..., 2] * .11) / 255.0
    lum = ndi.gaussian_filter(ndi.median_filter(lum, 3), max(.6, periodo / 9.0))       # masas, no pinceladas
    S = trama(h, w, periodo, fase)
    idx = np.zeros((h, w), np.uint8)
    for mi, nombre in enumerate(MATN):
        z = A & (M == mi)
        if not z.any():
            continue
        gama, tope, gm = MATERIAL[nombre]
        v = lum[z]; lo, hi = np.percentile(v, 5), np.percentile(v, 98)
        if rangos is not None and nombre in rangos:                         # misma escala de luz que otra capa del mismo ser
            lo, hi = rangos[nombre]
        acabado.rangos[nombre] = (lo, hi)
        L = np.clip((lum - lo) / max(1e-3, hi - lo), 0, 1)
        L = np.clip((L - negro) / (1 - negro), 0, 1) ** (gamma * gm)
        t = L * tope
        if lz is not None:
            lzn = np.array(Image.fromarray((np.clip(lz, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)) / 255.0
            t = np.clip(t + lzn * .55 * L, 0, 2)
        t = t * np.clip((dist - .5) / filo, 0, 1) ** .8                      # el negro se come el filo de la figura
        b = np.minimum(np.floor(t).astype(int), 1); fr = t - b
        fr = np.where(fr < .1, 0, np.where(fr > .92, 1, fr))                # ni puntos de un píxel ni blancos picados
        ii = b + (fr > S)
        tintas = np.array([PN[c] for c in GAMAS[gama]], np.uint8)
        idx[z] = tintas[np.clip(ii, 0, 2)][z]
    if ln is not None:
        Ln = np.array(Image.fromarray((ln * 255).astype(np.uint8)).resize((w, h), Image.BOX)) >= 70
        idx[Ln & A] = PN['negro']
    idx = sin_motas(idx, A)
    Ap = np.pad(A, margen); Ip = np.pad(idx, margen)
    out = np.zeros(Ap.shape + (4,), np.uint8)
    out[..., :3] = PRGB[Ip]; out[..., 3] = Ap * 255
    out[~Ap, :3] = PRGB[0]
    return Image.fromarray(out), caja, k


acabado.rangos = {}


def guardar(nombre, img):
    img.save(os.path.join(SAL, nombre + '.png'), optimize=True)


def retocar(img, puntos, margen=2):
    """retoque a mano: puntos = [(x, y, 'color' | None)] en píxeles del sprite (sin margen). None borra."""
    a = np.array(img)
    for x, y, c in puntos:
        if c is None:
            a[y + margen, x + margen] = (*PRGB[0], 0)
        else:
            a[y + margen, x + margen] = (*PRGB[PN[c]], 255)
    return Image.fromarray(a)


def estampar(img, x, y, filas, margen=2):
    """dibuja un motivo de píxel: filas de texto, un carácter por píxel ('.' no toca)."""
    clave = {'N': 'negro', 'p': 'malva', 'h': 'amarillo', 'H': 'amarillo', 'b': 'bermellon', 'c': 'crema'}
    pts = []
    for j, fila in enumerate(filas):
        for i, ch in enumerate(fila):
            if ch == '_':
                pts.append((x + i, y + j, None))
            elif ch != '.':
                pts.append((x + i, y + j, clave[ch]))
    return retocar(img, pts, margen)


def deformar_y(arr, golpes, orden=1):
    """desplaza hacia abajo zonas de la lámina: golpes = [(cx, cy, sigma, dy)]. Para asentar pies en el suelo."""
    yy, xx = np.mgrid[0:ALTO, 0:ANCHO].astype(np.float32)
    sy = yy.copy()
    for _ in range(4):
        d = np.zeros_like(yy)
        for cx, cy, sg, dy in golpes:
            d += dy * np.exp(-((xx - cx) ** 2 + (sy - cy) ** 2) / (2.0 * sg * sg))
        sy = yy - d
    if arr.ndim == 3:
        return np.dstack([ndi.map_coordinates(arr[..., c], [sy, xx], order=orden, mode='nearest') for c in range(arr.shape[2])])
    return ndi.map_coordinates(arr.astype(np.uint8), [sy, xx], order=0, mode='constant').astype(arr.dtype)


# ====================================================================== EL JOVEN
J = {}
J['cabeza'] = [(546, 350), (548, 305), (566, 270), (603, 251), (650, 246), (692, 259), (718, 288), (725, 330), (719, 360), (705, 372), (697, 392), (668, 404), (664, 432), (600, 442), (568, 400)]
J['torso'] = [(300, 389), (350, 358), (380, 324), (432, 328), (546, 347), (600, 440), (664, 430), (690, 411), (709, 419), (725, 442), (716, 506), (652, 521), (622, 553), (562, 546), (500, 656), (380, 573), (372, 560), (300, 566), (300, 440)]
J['cadera'] = [(195, 395), (300, 388), (381, 440), (381, 572), (300, 572), (262, 655), (260, 700), (252, 772), (210, 754), (165, 712), (158, 700), (120, 551), (150, 472)]
J['correa'] = [(318, 566), (373, 566), (373, 642), (359, 686), (334, 686), (319, 646)]
J['short'] = [(556, 538), (622, 548), (698, 578), (744, 655), (708, 718), (640, 714), (580, 704), (498, 657), (488, 600)]
J['pierna_d'] = [(744, 655), (764, 672), (802, 720), (844, 778), (882, 860), (908, 884), (929, 884), (904, 972), (899, 995), (855, 993), (847, 976), (849, 930), (808, 866), (763, 801), (728, 743), (698, 712)]
J['pierna_i'] = [(542, 674), (547, 693), (440, 741), (410, 757), (363, 783), (353, 850), (383, 866), (421, 884), (419, 894), (340, 900), (283, 897), (281, 880), (295, 858), (311, 790), (317, 760), (334, 749), (410, 704), (480, 684)]
J['pierna_t'] = [(165, 712), (252, 772), (251, 829), (212, 843), (165, 813), (120, 796), (83, 791), (53, 860), (53, 903), (73, 950), (103, 1020), (148, 1085), (176, 1117), (235, 1198), (200, 1198), (110, 1173), (58, 1133), (0, 1093), (0, 830), (30, 775), (61, 705), (93, 707), (126, 727)]
J['brazo_a'] = [(466, 412), (548, 402), (546, 440), (526, 500), (496, 600), (479, 700), (463, 750), (490, 800), (523, 850), (553, 950), (598, 1050),
                (640, 1085), (700, 1112), (743, 1140), (746, 1150), (716, 1140), (740, 1165), (770, 1205), (764, 1214), (735, 1190), (700, 1150),
                (690, 1170), (712, 1232), (704, 1241), (680, 1215), (650, 1168), (622, 1172), (612, 1210), (604, 1258), (592, 1262), (586, 1220), (582, 1178),
                (556, 1195), (536, 1250), (522, 1250), (522, 1215), (540, 1178), (520, 1178), (480, 1200), (436, 1232), (424, 1226), (440, 1200), (470, 1160),
                (510, 1125), (524, 1100), (530, 1050), (498, 950), (468, 850), (432, 800), (410, 770), (404, 738), (418, 700), (435, 600), (460, 500), (462, 450)]
J['brazo_b'] = [(712, 440), (760, 453), (800, 481), (850, 516), (905, 553), (950, 603), (986, 638), (1010, 646), (1060, 623), (1110, 601), (1142, 593), (1150, 604), (1122, 624),
                (1150, 636), (1192, 640), (1198, 651), (1150, 662), (1110, 664), (1140, 678), (1164, 696), (1180, 712), (1168, 720), (1130, 702), (1092, 692), (1052, 694),
                (1012, 707), (987, 722), (970, 744), (948, 742), (950, 715), (966, 692), (960, 672), (930, 652), (880, 613), (830, 574), (780, 537), (740, 514), (712, 507)]
J_HUECOS = [[(331, 574), (357, 574), (357, 640), (350, 671), (338, 671), (330, 645)]]
# consejeros pintados encima del cuerpo: se tapan con pintura del propio traje
J_TAPAR = [([(392, 286), (470, 280), (545, 318), (566, 352), (552, 402), (470, 404), (398, 398), (384, 340)], 170, -90)]    # querubines sobre la hombrera izquierda: se copia traje de la cadera
J_ROJO = [(690, 390), (775, 430), (775, 480), (700, 480)]                                                                   # pies de demonio sobre el hombro derecho: cv2.inpaint


def joven_mascaras(dbg):
    partes = {k: poli(v) for k, v in J.items()}
    hue = np.zeros((ALTO, ANCHO), bool)
    for h in J_HUECOS:
        hue |= poli(h)
    cuerpo = np.zeros((ALTO, ANCHO), bool)
    for k, m in partes.items():
        if k != 'brazo_b':
            cuerpo |= m
    cuerpo &= ~hue
    brazo = partes['brazo_b']
    todo = cuerpo | brazo
    # pintura corregida (sin consejeros sobre el traje)
    rgb = IM.copy()
    for pts, dx, dy in J_TAPAR:
        rgb = repintar(rgb, poli(pts) & ndi.binary_dilation(todo, iterations=6), dx, dy)
    zr = poli(J_ROJO) & ndi.binary_dilation(rojo(), iterations=3) & todo
    if cv2 is not None and zr.any():
        rgb = cv2.inpaint(rgb, zr.astype(np.uint8) * 255, 4, cv2.INPAINT_TELEA)
    fino = afinar(todo, banda=6, fuera=hue, img=IM)
    # el borde superior de la hombrera lo decide el trazo (ahí grabCut ve querubines, no traje)
    zona_h = poli([(370, 300), (560, 300), (575, 410), (370, 410)]) | poli([(690, 390), (770, 430), (770, 475), (700, 475)])
    fino = np.where(zona_h, todo, fino)
    fino = limpiar(fino & ~hue, abrir=1, min_isla=200, min_hueco=60)
    return rgb, fino, brazo


def hacer_joven(dbg):
    rgb, fino, brazo = joven_mascaras(dbg)
    contorno('sr_joven', fino, dbg)
    # materiales por zonas (trazos a mano): traje de croma, metal (botas, correas), piel
    mat = np.full((ALTO, ANCHO), 255, np.uint8)
    for kk in ('torso', 'cadera', 'short'):
        mat[poli(J[kk])] = MAT['croma']
    for kk in ('pierna_t', 'pierna_i', 'correa'):
        mat[poli(J[kk])] = MAT['metal']
    for kk in ('pierna_d', 'cabeza', 'brazo_b', 'brazo_a'):
        mat[poli(J[kk])] = MAT['hueso']
    mat[poli([(600, 442), (664, 432), (668, 404), (640, 394), (610, 400)])] = MAT['hueso']
    mat[poli([(690, 705), (760, 660), (792, 700), (775, 770), (725, 760)]) | poli([(845, 925), (935, 880), (930, 1000), (845, 1000)])] = MAT['metal']   # correas y bota de la pierna derecha
    ix = ndi.distance_transform_edt(mat == 255, return_distances=False, return_indices=True)       # lo que queda fuera de los trazos toma el material vecino
    mat = mat[ix[0], ix[1]]
    cara = ndi.gaussian_filter(poli([(590, 290), (712, 290), (712, 400), (640, 440), (590, 400)]).astype(np.float32), 6)[..., None]
    rgb = np.clip(rgb * (1 + .38 * cara), 0, 255).astype(np.uint8)                                 # la cara, en sombra en la lámina, se aclara para que se lea
    mano = ndi.gaussian_filter(poli([(960, 580), (1199, 580), (1199, 750), (940, 750)]).astype(np.float32), 10)[..., None]
    rgb = np.clip(rgb * (1 + .45 * mano), 0, 255).astype(np.uint8)
    luzmap = np.clip(cara[..., 0] + mano[..., 0] + ndi.gaussian_filter(poli([(420, 1060), (790, 1060), (790, 1264), (420, 1264)]).astype(np.float32), 10), 0, 1)   # la luz se concentra en cara y manos
    # trazos interiores en negro: el brazo apoyado por delante del cuerpo, la mandíbula
    ba = poli(J['brazo_a'])
    lineas = (ndi.binary_dilation(ba, iterations=3) & ~ba) & poli([(380, 400), (600, 400), (600, 1000), (380, 1000)])
    solo_brazo = brazo & ~poli([(700, 430), (740, 444), (752, 520), (700, 520)])
    cuerpo = limpiar(fino & ~solo_brazo, abrir=0, min_isla=400, min_hueco=0)
    capa_b = limpiar(fino & ndi.binary_dilation(brazo, iterations=2) & poli([(700, 425), (1199, 425), (1199, 760), (700, 760)]), abrir=0, min_isla=400, min_hueco=0)
    # pies al suelo: la bota trasera y la pierna derecha se alargan hasta la línea de la mano apoyada
    cuerpo_d = deformar_y(cuerpo, J_ASENTAR, 0); rgb_d = deformar_y(rgb, J_ASENTAR); mat_d = deformar_y(mat, J_ASENTAR, 0); lin_d = deformar_y(lineas, J_ASENTAR, 0)
    cuerpo_d = limpiar(cuerpo_d, abrir=0, min_isla=400, min_hueco=40)
    out, caja, k = acabado(rgb_d, cuerpo_d, 0, mat_d, lineas=lin_d, k=J_K, estira_y=J_ESTIRA, luz=deformar_y((luzmap * 255).astype(np.uint8), J_ASENTAR, 0) / 255.0)
    guardar('sr_joven', out); previa('sr_joven', out, dbg)
    print('sr_joven', out.size, 'caja', caja, 'k=%.4f' % k)
    out, cb, kb = acabado(rgb, capa_b, 0, mat, k=k, rangos=dict(acabado.rangos), estira_x=(.08, 1.22), semilla=2, luz=luzmap)
    guardar('sr_joven_brazo', out); previa('sr_joven_brazo', out, dbg, k=4)
    print('sr_joven_brazo', out.size, 'caja', cb, 'k=%.4f' % kb)


J_K = 0.205                     # píxeles de sprite por píxel de lámina
J_ESTIRA = (.45, 1.28)          # rasgo desmesurado: brazos y piernas aún más largos
J_ASENTAR = [(885, 965, 105, 205), (110, 1060, 150, 64)]


# ====================================================================== ANCIANOS
ANC_A = [(60, 75), (72, 73), (84, 84), (86, 102), (80, 117), (80, 126), (92, 132), (101, 143), (104, 165), (101, 200), (88, 205), (88, 262), (93, 310), (101, 385), (96, 397), (103, 445), (104, 478), (108, 575), (128, 602), (127, 609), (100, 602), (96, 578), (92, 485), (84, 470), (83, 440), (70, 403),
         (60, 440), (63, 470), (61, 578), (77, 606), (76, 612), (48, 612), (46, 580), (40, 478), (36, 450), (22, 400), (13, 360), (7, 320), (5, 270), (4, 235), (6, 185), (22, 125), (12, 105), (12, 92), (22, 88), (36, 98), (45, 105), (56, 100), (55, 85)]
ANC_B = [(110, 74), (107, 66), (113, 70), (121, 67), (132, 69), (141, 80), (149, 84), (147, 92), (139, 97), (136, 106), (146, 112), (151, 126), (161, 158), (174, 176), (188, 183), (193, 198), (181, 224), (170, 215), (163, 191), (150, 162), (148, 197), (158, 237), (158, 258), (149, 283), (144, 310), (151, 333), (133, 336), (132, 317), (143, 257), (137, 207),
         (133, 257), (131, 310), (141, 331), (122, 333), (121, 320), (125, 283), (120, 237), (117, 197), (113, 150), (100, 147), (90, 118), (100, 107), (113, 103), (108, 90)]


ANC_PIEL = {'a': [[(54, 78), (88, 78), (88, 124), (54, 124)], [(8, 86), (38, 86), (38, 108), (8, 108)]],
            'b': [[(106, 76), (150, 76), (150, 108), (106, 108)], [(166, 174), (196, 174), (196, 228), (166, 228)]]}
# caras redibujadas a mano (en la lámina son cuatro manchas): máscara de hueso con cuencas negras
CARA_A = ['...NNNNN..',
          '..NhhhhHN.',
          '.NhhhhHHHN',
          '.NhNNhNNHN',
          '.NphhhhHHN',
          '.NphhNhHHN',
          '..NphhhHN.',
          '..NpNNNhN.',
          '...NphhN..',
          '....Nph...',
          '....Nph...']
CARA_B = ['.phhHHH.',
          '.phhHHH.',
          '.NNhNNH.',
          '.phhhHH.',
          '.phhNHH.',
          '.phhhHH.',
          '..pNNH..',
          '..phhH..',
          '...pH...']
ANC_RETOQUE = {'a': lambda im: im, 'b': lambda im: im}        # a esta resolución las caras ya salen de la trama


def hacer_anciano(cual, pts, banda, dbg, resta=None):
    m = poli(pts)
    if resta is not None:
        m &= ~resta
    if cual == 'a':                                                        # el marco de la lámina le corta el costado: se redondea el corte
        corte = ~poli([(8, 150), (140, 150), (140, 420), (24, 420), (14, 362), (8, 320), (6, 270), (5, 235)]) & poli([(0, 150), (40, 150), (40, 480), (0, 480)])
        resta = corte
    fino = afinar(m, banda=banda, fuera=resta)
    if cual == 'a':
        fino &= ~corte
    fino = limpiar(fino, abrir=1, min_isla=60, min_hueco=20)
    contorno('sr_anciano_' + cual, fino, dbg, k=3)
    mat = np.full((ALTO, ANCHO), MAT['croma'], np.uint8)
    for p in ANC_PIEL[cual]:
        mat[poli(p)] = MAT['hueso']
    luz = np.zeros((ALTO, ANCHO), np.float32)
    for p in ANC_PIEL[cual]:
        luz = np.maximum(luz, ndi.gaussian_filter(poli(p).astype(np.float32), 2))
    rgb = np.clip(IM * (1 + .5 * luz[..., None]), 0, 255).astype(np.uint8)       # cara y manos se aclaran para que se lean
    out, caja, k = acabado(rgb, fino, 0, mat, gamma=.62 if cual == 'a' else .8, negro=.1, k=260.0 / (fino.any(1).sum()), estira_y=(.45, 1.2), semilla=3 if cual == 'a' else 4, luz=luz)
    out = ANC_RETOQUE[cual](out)
    guardar('sr_anciano_' + cual, out); previa('sr_anciano_' + cual, out, dbg, k=4)
    print('sr_anciano_' + cual, out.size, 'caja', caja)
    return fino


# ====================================================================== DADO (randomizador)
def g6(p):
    return (780 + p[0] / 3.0, 740 + p[1] / 3.0)


ICO = [(1050, 832), (1118, 901), (1132, 922), (1129, 986), (1078, 1044), (996, 1071), (985, 1066), (955, 1023), (901, 972), (931, 876)]
ARO = [g6(p) for p in [(480, 405), (492, 345), (512, 290), (545, 235), (590, 203), (660, 168), (740, 147), (810, 140), (890, 150), (960, 180), (1030, 225), (1085, 280), (1130, 345), (1165, 410),
                       (1200, 450), (1215, 540), (1218, 640), (1205, 740), (1170, 840), (1110, 930), (1030, 1010), (960, 1050), (920, 1065), (865, 1068), (800, 1083), (720, 1070), (650, 1042), (590, 992), (540, 925), (505, 845)]]
BOLAS = [(g6((545, 210)), 14), (g6((1165, 412)), 20), (g6((865, 1065)), 20)]
VARILLAS = [[g6((1010, 485)), g6((1115, 440))], [g6((850, 930)), g6((855, 1010))]]


def hacer_dado(dbg):
    ico = afinar(poli(ICO), banda=4)
    aro = trazo(ARO, 9)
    for c, r in BOLAS:
        aro |= disco(c, r + 2)
    for v in VARILLAS:
        aro |= trazo(v, 8)
    # dentro del corredor del aro, quedarse con el metal (grabCut con el corredor como zona probable)
    m = ico | aro
    fino = afinar(m, banda=3, fijo=ndi.binary_erosion(ico, iterations=3))
    fino = limpiar(fino | ico, abrir=0, min_isla=30, min_hueco=10)
    contorno('sr_dado', fino, dbg, k=3)
    # el aro es muy fino: se engorda un poco para que sobreviva a la reducción y al corte de alfa
    gordo = ndi.binary_dilation(fino & ~ndi.binary_dilation(ico, iterations=2), iterations=2) | fino
    out, caja, k = acabado(IM, gordo, 84, MAT['metal'], gamma=.8, periodo=6, filo=1.2)
    guardar('sr_dado', out); previa('sr_dado', out, dbg, k=6)
    print('sr_dado', out.size, 'caja', caja)


# ====================================================================== ÁNGELES Y DEMONIOS
def g7(p):
    return (170 + p[0] / 3.0, 20 + p[1] / 3.0)


ANG = {
    1: ([g7(p) for p in [(285, 42), (335, 58), (420, 128), (500, 198), (545, 250), (585, 225), (620, 192), (680, 186), (738, 208), (742, 236), (702, 252), (708, 290), (702, 332), (692, 366), (702, 400), (732, 468), (792, 512), (808, 550), (782, 578), (722, 562), (702, 582),
                          (742, 640), (800, 700), (830, 760), (800, 800), (720, 780), (702, 800), (692, 834), (650, 838), (640, 762), (600, 700), (540, 660), (498, 622), (470, 560), (430, 540), (440, 470), (400, 400), (372, 330), (345, 250), (325, 150)]], 6, 52),
    2: ([g7(p) for p in [(385, 665), (430, 648), (472, 668), (466, 700), (470, 760), (500, 800), (562, 813), (567, 837), (500, 842), (470, 852), (470, 900), (482, 1000), (472, 1032), (398, 1027), (393, 950), (373, 880), (378, 842), (300, 852), (258, 832), (222, 688), (300, 698), (388, 750), (398, 700)]], 5, 44),
    3: ([g7(p) for p in [(203, 503), (282, 508), (287, 560), (327, 578), (322, 612), (272, 612), (267, 700), (202, 742), (148, 752), (148, 700), (183, 640), (173, 560)]], 5, 38),
}
# demonios: por color (rojo contra gris). caja de la lámina y alto final
DEM = {1: ((718, 226, 826, 362), 52), 2: ((752, 338, 866, 426), 42), 3: ((440, 140, 580, 320), 42)}


def rojo():
    f = IM.astype(np.float32)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    return (r > 62) & (r > 1.28 * g) & (r > 1.28 * b)


def hacer_angel(i, dbg):
    pts, banda, alto = ANG[i]
    m = poli(pts)
    fino = afinar(m, banda=banda)
    f = IM.astype(np.float32)
    fino &= ~((f[..., 0] > 1.7 * f[..., 1]) & (f[..., 0] > 80))          # demonios vecinos
    if i == 3:                                                             # querubín: claros contra el muro oscuro
        fino &= f.sum(2) / 3 > 92
    fino = limpiar(fino, abrir=1, min_isla=40, min_hueco=12)
    contorno('sr_angel_%d' % i, fino, dbg, k=3)
    out, caja, k = acabado(IM, fino, int(alto * 1.4), MAT['angel'], gamma=1.0, negro=.05, periodo=6, filo=1.2, semilla=10 + i)
    guardar('sr_angel_%d' % i, out); previa('sr_angel_%d' % i, out, dbg, k=8)
    print('sr_angel_%d' % i, out.size, 'caja', caja)


def hacer_demonio(i, dbg, quitar=None, solo=None):
    (x0, y0, x1, y1), alto = DEM[i]
    r = rojo()
    z = np.zeros_like(r); z[y0:y1, x0:x1] = True
    m = r & z
    if solo is not None:
        m &= solo
    if quitar is not None:
        m &= ~quitar
    m = ndi.binary_closing(m, iterations=1) & z
    lab, n = ndi.label(m, ndi.generate_binary_structure(2, 2))
    t = ndi.sum(m, lab, range(1, n + 1))
    m = lab == (int(np.argmax(t)) + 1)
    m = afinar(m, banda=2, iters=3)
    m = limpiar(m, abrir=0, min_isla=20, min_hueco=6)
    contorno('sr_demonio_%d' % i, m, dbg, k=4)
    out, caja, k = acabado(IM, m, int(alto * 1.4), MAT['oxido'], gamma=1.0, negro=.06, periodo=6, filo=1.2, semilla=20 + i)
    guardar('sr_demonio_%d' % i, out); previa('sr_demonio_%d' % i, out, dbg, k=8)
    print('sr_demonio_%d' % i, out.size, 'caja', caja)


def hacer_sombra(dbg):
    # sombra pintada: la del propio dado en la lámina, con alfa radial
    c = Image.fromarray(IM[1140:1228, 880:1130]).resize((32, 32), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1))
    c = Image.new('RGB', (32, 32), tuple(int(v) for v in PRGB[0]))            # tinta de la gama
    y, x = np.mgrid[0:32, 0:32]
    r = np.hypot(x - 15.5, y - 15.5) / 15.0
    a = np.clip(1.25 - 1.3 * r, 0, 1) ** 1.3
    Image.merge('RGBA', (*c.split(), Image.fromarray((a * 255).astype(np.uint8)))).save(os.path.join(SAL, 'sr_sombra.png'), optimize=True)
    print('sr_sombra (32, 32)')


# ====================================================================== ANIMACIÓN POR FOTOGRAMAS: marioneta de piezas
# Cada ser se despieza en piezas articuladas (con lo oculto repintado), se posa con un esqueleto (giros en el
# cuerpo, cinemática inversa de dos huesos en brazos y piernas, con estirado), se dibujan poses clave y de ellas
# fotogramas con sus tiempos; cada fotograma pasa por el semitono por separado (la trama se desplaza un poco de
# uno a otro para que "hierva") y se exporta en hojas tex/sr_<ser>_<anim>.png + tex/seres.json.
def _T(dx, dy):
    return np.array([[1, 0, dx], [0, 1, dy], [0, 0, 1]], np.float64)


def _R(grados, p=(0, 0)):
    """giro visual antihorario (la imagen tiene la y hacia abajo) alrededor de p."""
    a = np.radians(grados); c, s_ = np.cos(a), np.sin(a)
    return _T(p[0], p[1]) @ np.array([[c, s_, 0], [-s_, c, 0], [0, 0, 1]]) @ _T(-p[0], -p[1])


def _E(sx, sy, p=(0, 0)):
    return _T(p[0], p[1]) @ np.diag([sx, sy, 1.0]) @ _T(-p[0], -p[1])


def _pt(M, p):
    v = M @ np.array([p[0], p[1], 1.0]); return np.array([v[0], v[1]])


def _hueso(p0, p1, q0, q1, grosor=None):
    """lleva el segmento p0-p1 a q0-q1: giro + estirado a lo largo (y adelgazado si se estira)."""
    p0, p1, q0, q1 = [np.asarray(v, np.float64) for v in (p0, p1, q0, q1)]
    dp, dq = p1 - p0, q1 - q0; lp, lq = np.hypot(*dp), np.hypot(*dq)
    ap, aq = np.arctan2(dp[1], dp[0]), np.arctan2(dq[1], dq[0]); e = lq / max(lp, 1e-6)
    g = grosor if grosor is not None else 1 / np.sqrt(max(e, .3)) ** .6
    def rot(a):
        c, s_ = np.cos(a), np.sin(a); return np.array([[c, -s_, 0], [s_, c, 0], [0, 0, 1]])
    return _T(q0[0], q0[1]) @ rot(aq) @ np.diag([e, g, 1.0]) @ rot(-ap) @ _T(-p0[0], -p0[1])


class Marioneta:
    def __init__(self, k, tam, suelo, ancla_x, periodo=6, filo=1.8):
        self.k, self.tam, self.suelo, self.ancla_x, self.periodo, self.filo = k, tam, suelo, ancla_x, periodo, filo     # tam = (ancho, alto) de la fuente
        self.piezas, self.miembros, self.puntos, self.rangos = {}, {}, {}, None
        self.pad = (int(tam[0] * .32), int(tam[1] * .26), int(tam[0] * .32), 12)                                          # aire: izq, arriba, der, abajo
        self.lienzo = (tam[0] + self.pad[0] + self.pad[2], tam[1] + self.pad[1] + self.pad[3])
        self.base = _T(self.pad[0], self.pad[1])

    def pieza(self, nombre, mask, rgb, mat, luz, padre=None, pivote=(0, 0), z=0, linea=False):
        ys, xs = np.where(mask)
        if not len(ys):
            raise ValueError('pieza vacía: ' + nombre)
        x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        m = mask[y0:y1, x0:x1]
        self.piezas[nombre] = dict(rgb=np.ascontiguousarray(sangrar(rgb[y0:y1, x0:x1], m)), a=(m * 255).astype(np.uint8), mat=np.ascontiguousarray(mat[y0:y1, x0:x1]),
                                   luz=np.ascontiguousarray((np.clip(luz[y0:y1, x0:x1], 0, 1) * 255).astype(np.uint8)), o=(x0, y0), padre=padre, pivote=pivote, z=z, linea=linea)

    def miembro(self, nombre, mask, j, rgb, mat, luz, padre, z=0, linea=False, pin=0.0):
        """brazo o pierna: j = [raíz, codo/rodilla, muñeca/tobillo, punta]. Reparte la máscara en tres piezas por cercanía al hueso."""
        j = [np.asarray(p, np.float64) for p in j]
        ys, xs = np.where(mask); P = np.stack([xs, ys], 1).astype(np.float64)
        def dseg(a, b):
            ab = b - a; t = np.clip(((P - a) @ ab) / max(ab @ ab, 1e-6), 0, 1); return np.hypot(*(P - (a + t[:, None] * ab)).T)
        D = np.stack([dseg(j[0], j[1]), dseg(j[1], j[2]), dseg(j[2], j[3])], 1); lab = D.argmin(1)
        ancho = ndi.distance_transform_edt(mask)
        for i in range(3):
            m = np.zeros_like(mask); sel = lab == i; m[ys[sel], xs[sel]] = True
            for q in ([j[i]] if i else []) + ([j[i + 1]] if i < 2 else []):            # solape redondo en las articulaciones
                r = max(7, ancho[int(np.clip(q[1], 0, mask.shape[0] - 1)), int(np.clip(q[0], 0, mask.shape[1] - 1))] + 4)
                yy, xx = np.ogrid[0:mask.shape[0], 0:mask.shape[1]]
                m |= mask & ((xx - q[0]) ** 2 + (yy - q[1]) ** 2 <= r * r)
            if m.any():
                self.pieza('%s_%d' % (nombre, i + 1), m, rgb, mat, luz, padre=None, z=z + .01 * i, linea=linea)
        self.miembros[nombre] = dict(j=j, padre=padre, pin=pin)

    def punto(self, nombre, p, padre):
        self.puntos[nombre] = (np.asarray(p, np.float64), padre)

    # ---- pose -> matrices
    def resolver(self, pose):
        g = lambda kk, d=0.0: pose.get(kk, d)
        M = {}
        raiz = g('raiz', (0, 0)); M[None] = self.base @ _T(raiz[0], raiz[1])
        pend = [n for n, p in self.piezas.items() if not any(n.startswith(mm + '_') for mm in self.miembros)]
        while pend:                                                        # cuerpo: cadena de giros
            for n in list(pend):
                p = self.piezas[n]
                if p['padre'] in M:
                    d = g(n + '_d', (0, 0)); e = g(n + '_e', (1, 1))
                    M[n] = M[p['padre']] @ _T(d[0], d[1]) @ _R(g(n, 0.0), p['pivote']) @ _E(e[0], e[1], p['pivote']); pend.remove(n)
        for n, mb in self.miembros.items():                               # miembros: cinemática inversa de dos huesos
            j = mb['j']; Mp = M[mb['padre']]
            a = _pt(Mp, j[0]); sigue = _pt(Mp, j[2]); fijo = _pt(self.base, j[2])
            pin = g(n + '_pin', mb['pin']); d = np.asarray(g(n, (0, 0)), np.float64)
            t = sigue * (1 - pin) + fijo * pin + d
            l1, l2 = np.hypot(*(j[1] - j[0])), np.hypot(*(j[2] - j[1])); v = t - a; dist = max(np.hypot(*v), 1e-6)
            est = 1.0
            if dist > (l1 + l2) * .995:
                est = min(1.45, dist / ((l1 + l2) * .995))
                if dist > (l1 + l2) * est:
                    t = a + v / dist * (l1 + l2) * est * .995; v = t - a; dist = np.hypot(*v)
            L1, L2 = l1 * est, l2 * est; dist = max(dist, abs(L1 - L2) + 1e-3)
            cosA = np.clip((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1); A_ = np.arccos(cosA)
            r0 = j[2] - j[0]; r1 = j[1] - j[0]; lado = np.sign(r0[0] * r1[1] - r0[1] * r1[0]) or 1.0     # el codo dobla hacia donde doblaba en reposo
            lado *= g(n + '_codo', 1.0)
            ang = np.arctan2(v[1], v[0]) + lado * A_
            b = a + np.array([np.cos(ang), np.sin(ang)]) * L1
            M[n + '_1'] = _hueso(j[0], j[1], a, b); M[n + '_2'] = _hueso(j[1], j[2], b, t)
            giro = np.degrees(np.arctan2(*(j[2] - j[1])[::-1]) - np.arctan2(*(t - b)[::-1]))
            M[n + '_3'] = _T(t[0], t[1]) @ _R(giro + g(n + '_fin', 0.0)) @ _T(-j[2][0], -j[2][1])
        return M

    def pintar(self, pose):
        """devuelve (rgb, alfa, material, luz, lineas, puntos) del fotograma en el lienzo."""
        M = self.resolver(pose); W, Hh = self.lienzo
        rgb = np.zeros((Hh, W, 3), np.uint8); A = np.zeros((Hh, W), bool); MT = np.zeros((Hh, W), np.uint8); LZ = np.zeros((Hh, W), np.uint8); LN = np.zeros((Hh, W), bool)
        G = np.eye(3)
        gx, gy = pose.get('gx', 1.0), pose.get('gy', 1.0)
        if gx != 1.0 or gy != 1.0:
            G = _E(gx, gy, (self.pad[0] + self.ancla_x, self.pad[1] + self.suelo))
        orden = pose.get('orden', {})
        def zz(q):
            base = q[:-2] if q[:-2] in self.miembros else q
            return orden[base] + (self.piezas[q]['z'] % 1 if base != q else 0) if base in orden else self.piezas[q]['z']
        for n in sorted(self.piezas, key=zz):
            p = self.piezas[n]
            if n not in M:
                continue
            m = (G @ M[n] @ _T(p['o'][0], p['o'][1]))[:2]
            a = cv2.warpAffine(p['a'], m, (W, Hh), flags=cv2.INTER_LINEAR) > 127
            if not a.any():
                continue
            c = cv2.warpAffine(p['rgb'], m, (W, Hh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            mt = cv2.warpAffine(p['mat'], m, (W, Hh), flags=cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)
            lz = cv2.warpAffine(p['luz'], m, (W, Hh), flags=cv2.INTER_LINEAR)
            if p['linea']:
                LN[a] = False; LN |= ndi.binary_dilation(a, iterations=3) & ~a & A
            else:
                LN[a] = False
            rgb[a] = c[a]; MT[a] = mt[a]; LZ[a] = lz[a]; A |= a
        pts = {}
        for n, (p, padre) in self.puntos.items():
            pts[n] = _pt(G @ M[padre], p)
        return rgb, A, MT, LZ / 255.0, LN, pts


def interpolar(claves, n, ciclo):
    """claves = [(fotograma, pose, ritmo)]; ritmo: 'lin', 'sal' (arranca rápido y frena), 'ent' (arranca lento y acelera), 'es' (suave), 'paso' (sostiene y salta)."""
    claves = sorted(claves, key=lambda c: c[0])
    if ciclo:
        claves = claves + [(n, claves[0][1], claves[0][2] if len(claves[0]) > 2 else 'es')]
    def val(p, kk, ref):
        v = p.get(kk)
        if v is None:
            uno = kk in ('gx', 'gy') or kk.endswith('_codo') or kk.endswith('_e')
            return np.ones_like(np.asarray(ref, np.float64)) if uno else np.zeros_like(np.asarray(ref, np.float64))
        return np.asarray(v, np.float64)
    todas = {}
    for c in claves:
        for kk in c[1]:
            if kk != 'orden':
                todas.setdefault(kk, c[1][kk])
    poses = []
    for f in range(n):
        i = max(q for q in range(len(claves)) if claves[q][0] <= f)
        a = claves[i]; b = claves[min(i + 1, len(claves) - 1)]
        u = 0.0 if b[0] == a[0] else (f - a[0]) / float(b[0] - a[0])
        r = b[2] if len(b) > 2 else 'es'
        u = {'lin': u, 'sal': 1 - (1 - u) ** 2.4, 'ent': u ** 2.4, 'es': u * u * (3 - 2 * u), 'paso': 0.0}[r]
        p = {}
        for kk in todas:
            ref = todas[kk]
            va, vb = val(a[1], kk, ref), val(b[1], kk, ref)
            v = va + (vb - va) * u
            p[kk] = float(v) if np.ndim(v) == 0 else tuple(v)
        p['orden'] = a[1].get('orden', {})
        poses.append(p)
    return poses


DATOS = {}


def hoja_de(nombre_ser, anim, mar, claves, n, dur=.11, ciclo=False, dbg=None, puntos_de=None):
    """pinta los n fotogramas de una animación, los pasa por el semitono y guarda la hoja y sus datos."""
    poses = interpolar(claves, n, ciclo)
    cuadros = [mar.pintar(p) for p in poses]
    return empaquetar(nombre_ser, anim, cuadros, mar.k, (mar.pad[0] + mar.ancla_x, mar.pad[1] + mar.suelo), dur, ciclo, mar.rangos, mar.periodo, mar.filo)


def empaquetar(nombre_ser, anim, cuadros, k, ancla, dur, ciclo, rangos, periodo=6, filo=1.8, mat_fijo=None, gamma=1.0, negro=.16):
    n = len(cuadros)
    U = np.zeros_like(cuadros[0][1])
    for c in cuadros:
        U |= c[1]
    ys, xs = np.where(U); mg = int(np.ceil(3 / k))
    caja = (max(0, xs.min() - mg), max(0, ys.min() - mg), min(U.shape[1], xs.max() + 1 + mg), min(U.shape[0], max(ys.max() + 1, int(ancla[1])) + mg))
    FASES = [(0, 0), (1, 1), (2, 0), (1, 2)]
    imgs = []
    for f, (rgb, A, MT, LZ, LN, pts) in enumerate(cuadros):
        out, _, _ = acabado(rgb, A, 0, MT if mat_fijo is None else mat_fijo, lineas=LN, k=k, caja=caja, rangos=rangos, luz=LZ, periodo=periodo, filo=filo, semilla=1 + f % 3, fase=FASES[f % 4], margen=2, gamma=gamma, negro=negro)
        imgs.append(out)
    w, h = imgs[0].size
    cols = min(n, max(1, 2048 // w)); mejor = None
    for c in range(1, cols + 1):                                           # rejilla lo más cuadrada posible dentro de 2048
        fl = int(np.ceil(n / float(c)))
        if c * w <= 2048 and fl * h <= 2048:
            lado = max(c * w, fl * h)
            if mejor is None or lado < mejor[0]:
                mejor = (lado, c, fl)
    if mejor is None:
        raise ValueError('la hoja %s_%s no cabe en 2048' % (nombre_ser, anim))
    _, cols, filas = mejor
    hoja = Image.new('RGBA', (cols * w, filas * h), (0, 0, 0, 0))
    for f, im in enumerate(imgs):
        hoja.paste(im, ((f % cols) * w, (f // cols) * h))
    tex = 'sr_%s_%s' % (nombre_ser, anim)
    guardar_p(tex, hoja)
    d = DATOS.setdefault(nombre_ser, {'anims': {}})
    durs = [dur] * n if np.isscalar(dur) else list(dur)
    px = lambda p: [round((p[0] - caja[0]) * k + 2, 1), round((p[1] - caja[1]) * k + 2, 1)]
    d['anims'][anim] = {'tex': tex, 'n': n, 'cols': cols, 'celda': [w, h], 'ancla': px(ancla), 'dur': [round(float(x), 3) for x in durs], 'ciclo': bool(ciclo),
                        'puntos': {nn: [px(c[5][nn]) for c in cuadros] for nn in (cuadros[0][5] or {})}}
    print(' ', tex, '%dx%d' % hoja.size, 'celda', (w, h), n, 'fotogramas')
    return imgs


def guardar_p(nombre, img):
    """PNG con paleta (índice 0 = transparente)."""
    a = np.array(img); idx = np.zeros(a.shape[:2], np.uint8)
    for i, c in enumerate(PRGB):
        idx[(a[..., 3] > 127) & (a[..., :3] == c).all(2)] = i + 1
    p = Image.fromarray(idx, 'P'); pal = [0, 0, 0] + [int(v) for v in PRGB.ravel()]
    p.putpalette(pal + [0] * (768 - len(pal))); p.save(os.path.join(SAL, nombre + '.png'), transparency=0, optimize=True)


def tira(imgs, ruta, fondo=(0xa9, 0xb0, 0x7a), cols=None, escala=1):
    """hoja de contacto de fotogramas sobre panel plano, para revisar."""
    cols = cols or len(imgs); w, h = imgs[0].size; filas = int(np.ceil(len(imgs) / float(cols)))
    c = Image.new('RGBA', (cols * w, filas * h), fondo + (255,))
    for i, im in enumerate(imgs):
        c.alpha_composite(im, ((i % cols) * w, (i // cols) * h))
    c = c.convert('RGB')
    if escala != 1:
        c = c.resize((int(c.size[0] * escala), int(c.size[1] * escala)), Image.NEAREST)
    c.save(ruta)


def escribir_datos():
    """tex/seres.json y, entre marcas, dentro de js/seres.js (para que el juego sepa qué hojas pedir)."""
    json.dump(DATOS, open(os.path.join(SAL, 'seres.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    js = os.path.join(AQUI, 'js', 'seres.js')
    if os.path.exists(js):
        t = open(js).read(); a, b = t.find('/*DATOS*/'), t.find('/*FIN_DATOS*/')
        if a >= 0 and b > a:
            open(js, 'w').write(t[:a] + '/*DATOS*/' + json.dumps(DATOS, ensure_ascii=False, separators=(',', ':')) + t[b:])
    print('seres.json:', {s_: len(d['anims']) for s_, d in DATOS.items()})


# ====================================================================== MARIONETA DEL JOVEN
J_Y0 = 705                      # por debajo de esta fila de la lámina, la figura se alarga (J_ESTIRA[1])


def _j_filas(arr, orden=1):
    """asienta los pies (J_ASENTAR) y alarga la mitad inferior: lámina -> fuente de la marioneta."""
    a = deformar_y(arr, J_ASENTAR, orden) if arr.dtype != bool else deformar_y(arr, J_ASENTAR, 0)
    f = J_ESTIRA[1]; filas = np.concatenate([np.arange(J_Y0), J_Y0 + (np.arange(int((ALTO - J_Y0) * f)) / f).astype(int)])
    return a[np.clip(filas, 0, ALTO - 1)]


def _j_pt(p):
    x, y = float(p[0]), float(p[1])
    y += sum(dy * np.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2.0 * sg * sg)) for cx, cy, sg, dy in J_ASENTAR)
    return (x, y if y < J_Y0 else J_Y0 + (y - J_Y0) * J_ESTIRA[1])


def marioneta_joven(dbg=None):
    rgb, fino, brazo = joven_mascaras(dbg)
    P = {kk: poli(v) for kk, v in J.items()}
    cuello = poli([(596, 446), (666, 434), (672, 402), (640, 392), (606, 398)])
    cara = ndi.gaussian_filter(poli([(590, 290), (712, 290), (712, 400), (640, 440), (590, 400)]).astype(np.float32), 6)
    mano = ndi.gaussian_filter(poli([(960, 580), (1199, 580), (1199, 750), (940, 750)]).astype(np.float32), 10)
    rgb = np.clip(rgb * (1 + .38 * cara[..., None] + .45 * mano[..., None]), 0, 255).astype(np.uint8)
    luz = np.clip(cara + mano + ndi.gaussian_filter(poli([(420, 1060), (790, 1060), (790, 1264), (420, 1264)]).astype(np.float32), 10), 0, 1)
    # lo que tapa el brazo apoyado se repinta continuando el traje
    tapa = ndi.binary_dilation(P['brazo_a'], iterations=5) & (P['torso'] | P['short'] | P['pierna_i'] | P['cadera'])
    rgb_c = cv2.inpaint(rgb, tapa.astype(np.uint8) * 255, 7, cv2.INPAINT_TELEA)
    lleno = fino | (P['brazo_a'] & (P['torso'] | P['short'] | P['pierna_i']))
    mat_c = np.full((ALTO, ANCHO), MAT['croma'], np.uint8)
    for kk in ('pierna_t', 'pierna_i', 'correa'):
        mat_c[P[kk]] = MAT['metal']
    mat_c[P['pierna_d'] & ~P['short']] = MAT['hueso']
    mat_c[poli([(690, 705), (760, 660), (792, 700), (775, 770), (725, 760)]) | poli([(845, 925), (935, 880), (930, 1000), (845, 1000)])] = MAT['metal']
    mat_c[P['torso'] | P['short'] | P['cadera']] = np.where(mat_c[P['torso'] | P['short'] | P['cadera']] == MAT['metal'], MAT['metal'], MAT['croma'])
    mat_c[P['short']] = MAT['croma']; mat_c[cuello] = MAT['hueso']
    mat_p = np.full((ALTO, ANCHO), MAT['hueso'], np.uint8)
    negro = np.zeros_like(rgb)
    w = lambda arr, o=1: _j_filas(arr, o)
    R, RC, MC, MP, LZ, NG = w(rgb), w(rgb_c), w(mat_c, 0), w(mat_p, 0), w(luz), w(negro)
    wm = lambda m: _j_filas(m)
    alto = R.shape[0]
    mar = Marioneta(J_K, (ANCHO, alto), _j_pt((0, 1262))[1], 505.0)
    hueco = poli(J_HUECOS[0])
    mand = poli([(660, 374), (690, 371), (714, 358), (714, 402), (668, 414)])
    T_ = lambda p: _j_pt(p)
    mar.pieza('cadera', wm((P['cadera'] | P['correa']) & fino & ~hueco), RC, MC, LZ, None, T_((270, 560)), 4)
    mar.pieza('torso', wm((P['torso'] | cuello) & lleno), RC, MC, LZ, 'cadera', T_((385, 500)), 6)
    mar.pieza('boca', wm(poli([(658, 366), (714, 346), (716, 420), (662, 430)]) & ndi.binary_dilation(P['cabeza'], iterations=10)), NG, MP, LZ * 0, 'cabeza', T_((650, 385)), 6.9)
    mar.pieza('cabeza', wm(P['cabeza'] & fino & ~mand), R, MP, LZ, 'torso', T_((630, 418)), 7)
    mar.pieza('mandibula', wm(mand & P['cabeza'] & fino), R, MP, LZ, 'cabeza', T_((650, 385)), 7.2)
    mar.miembro('pierna_i', wm(P['pierna_i'] & lleno), [T_(q) for q in ((535, 683), (335, 758), (300, 860), (400, 892))], RC, MC, LZ, 'cadera', 1, pin=1)
    mar.miembro('brazo_b', wm(ndi.binary_dilation(P['brazo_b'], iterations=2) & fino & poli([(700, 425), (1199, 425), (1199, 760), (700, 760)])), [T_(q) for q in ((724, 472), (884, 590), (990, 668), (1120, 652))], R, MP, LZ, 'torso', 2)
    mar.miembro('pierna_t', wm(P['pierna_t'] & fino), [T_(q) for q in ((205, 735), (232, 815), (62, 722), (150, 1100))], R, MC, LZ, 'cadera', 3, pin=1)
    mar.miembro('pierna_d', wm((P['short'] | P['pierna_d']) & lleno), [T_(q) for q in ((560, 600), (722, 708), (868, 932), (885, 985))], RC, MC, LZ, 'cadera', 5, pin=1)
    mar.miembro('brazo_a', wm(P['brazo_a'] & fino), [T_(q) for q in ((505, 428), (428, 728), (566, 1062), (600, 1200))], R, MP, LZ, 'torso', 8, linea=True, pin=1)
    mar.punto('hombro_i', T_((440, 334)), 'torso'); mar.punto('hombro_d', T_((760, 440)), 'torso'); mar.punto('cabeza', T_((640, 300)), 'cabeza'); mar.punto('boca', T_((690, 365)), 'cabeza')
    rgb0, A0, M0, L0, N0, _ = mar.pintar({})
    acabado.rangos = {}
    im, _, _ = acabado(rgb0, A0, 0, M0, lineas=N0, k=mar.k, luz=L0)
    mar.rangos = dict(acabado.rangos)
    return mar


def _claves(lista):
    return [(i, p, 'lin') for i, p in enumerate(lista)]


def hoja_revision(filas, ruta, escala=.5, fondo=(0xa9, 0xb0, 0x7a)):
    """filas = [(nombre, [imgs])] -> una fila por animación, sobre panel plano."""
    hs = [f[1][0].size[1] for f in filas]; W = max(len(f[1]) * f[1][0].size[0] for f in filas)
    c = Image.new('RGBA', (W, sum(hs)), fondo + (255,)); y = 0
    for (nombre, imgs), h in zip(filas, hs):
        for i, im in enumerate(imgs):
            c.alpha_composite(im, (i * im.size[0], y))
        ImageDraw.Draw(c).text((4, y + 2), nombre, fill=(23, 18, 15, 255)); y += h
    c = c.convert('RGB')
    if escala != 1:
        c = c.resize((max(1, int(c.size[0] * escala)), max(1, int(c.size[1] * escala))), Image.NEAREST)
    c.save(ruta)


SUELO_B = (310, 712)            # desplazamiento de la mano tendida para apoyarla en el suelo, por delante


def animaciones_joven():
    L = lambda **k: k
    md = lambda y: (0, y)
    aire = dict(pierna_i_pin=0, pierna_d_pin=0, pierna_t_pin=0, brazo_a_pin=0)
    A = {}
    A['reposo'] = (True, .13, [L(), L(raiz=(8, 9), torso=-1.3, cabeza=2, brazo_b=(-4, 12)), L(raiz=(14, 16), torso=-2.5, cabeza=4, brazo_b=(-10, 26)), L(raiz=(10, 11), torso=-1, cabeza=1, brazo_b=(4, 14)),
                               L(raiz=(2, 3), cabeza=-2, brazo_b=(16, 0)), L(raiz=(-8, -5), torso=1.5, cabeza=-4, brazo_b=(14, -16)), L(raiz=(-14, -10), torso=2.5, cabeza=-3, brazo_b=(10, -30)), L(raiz=(-7, -5), torso=1, cabeza=-1, brazo_b=(2, -14))])
    A['casi_caer'] = (False, [.12, .16, .07, .07, .22, .1, .09, .12, .12, .14], [
        L(), L(raiz=(-40, 10), torso=5, cabeza=10, brazo_b=(-60, 60)),
        L(raiz=(60, 10), torso=-10, cabeza=-8, brazo_b=(60, -180), pierna_t_pin=0, pierna_t=(40, -80)),
        L(raiz=(170, 40), torso=-22, cabeza=-22, cadera=-6, brazo_b=(160, -330), pierna_t_pin=0, pierna_t=(160, -260)),
        L(raiz=(190, 50), torso=-24, cabeza=6, cadera=-8, brazo_b=(-140, -380), pierna_t_pin=0, pierna_t=(200, -300), mandibula_d=md(12)),
        L(raiz=(150, 30), torso=-16, cabeza=14, cadera=-4, brazo_b=(-260, -200), pierna_t_pin=0, pierna_t=(120, -200), mandibula_d=md(12)),
        L(raiz=(-50, -20), torso=8, cabeza=16, brazo_b=(-120, 120), pierna_t_pin=.5, pierna_t=(0, -40)),
        L(raiz=(-60, 0), torso=6, cabeza=4, brazo_b=(-40, 80)), L(raiz=(16, 8), torso=-2, cabeza=-4, brazo_b=(20, -20)), L()])
    A['tropezar'] = (False, [.12, .15, .08, .07, .07, .09, .34, .16, .13, .11, .1, .12, .12, .14], [
        L(), L(raiz=(-50, -30), torso=7, cabeza=14, brazo_b=(-80, -60), gy=1.03),
        L(raiz=(70, 10), torso=-8, cabeza=-12, brazo_b=(80, -200), pierna_d_pin=0, pierna_d=(-70, -120)),
        L(raiz=(200, 60), torso=-20, cabeza=-26, cadera=-10, brazo_b=(220, -300), brazo_a=(200, -160), pierna_t=(160, -300), pierna_d=(20, -160), **aire),
        L(raiz=(320, 300), torso=-34, cabeza=-30, cadera=-24, brazo_b=(300, 100), brazo_a=(160, -120), pierna_t=(260, -460), pierna_d=(120, -220), **aire),
        L(raiz=(390, 640), torso=-46, cabeza=-16, cadera=-38, gy=.92, brazo_b_pin=1, brazo_b=SUELO_B, brazo_a=(60, -60), pierna_t=(330, -520), pierna_d=(240, -160), **aire),
        L(raiz=(400, 660), torso=-48, cabeza=18, cadera=-42, gy=.94, brazo_b_pin=1, brazo_b=SUELO_B, brazo_a=(80, -40), pierna_t=(400, -430), pierna_d=(280, -120), mandibula_d=md(14), **aire),
        L(raiz=(360, 540), torso=-38, cabeza=24, cadera=-30, brazo_b_pin=1, brazo_b=SUELO_B, brazo_a=(60, -30), pierna_t=(300, -260), pierna_d=(200, -60), **aire),
        L(raiz=(250, 330), torso=-24, cabeza=16, cadera=-16, brazo_b_pin=1, brazo_b=SUELO_B, brazo_a=(30, 0), pierna_t=(140, -100), pierna_d=(90, -20), pierna_i_pin=0, pierna_d_pin=0, pierna_t_pin=0, brazo_a_pin=.3),
        L(raiz=(110, 110), torso=-8, cabeza=6, cadera=-4, brazo_b_pin=.7, brazo_b=(200, 400), brazo_a_pin=.7, pierna_t=(30, -20), pierna_t_pin=.6, pierna_d_pin=.6, pierna_i_pin=.6),
        L(raiz=(-30, -44), torso=9, cabeza=20, brazo_b=(-80, -160), gy=1.04), L(raiz=(-34, -8), torso=4, cabeza=6, brazo_b=(-30, 50)),
        L(raiz=(14, 10), torso=-2, cabeza=-4, brazo_b=(16, -10)), L()])
    A['saborear'] = (False, [.12, .12, .16, .24, .16, .24, .16, .2, .12, .14], [
        L(), L(raiz=(0, 12), torso=-3, cabeza=-8), L(raiz=(-20, -30), torso=6, cabeza=20, brazo_b=(-200, -200)),
        L(raiz=(-30, -44), torso=9, cabeza=32, brazo_b=(-290, -270), mandibula_d=md(10)), L(raiz=(-10, -40), torso=7, cabeza=28, brazo_b=(-270, -250), brazo_b_fin=20),
        L(raiz=(-34, -46), torso=10, cabeza=36, brazo_b=(-300, -280), mandibula_d=md(12), brazo_b_fin=-15), L(raiz=(-12, -38), torso=7, cabeza=26, brazo_b=(-260, -230), mandibula_d=md(2)),
        L(raiz=(-24, -30), torso=6, cabeza=30, brazo_b=(-120, -320)), L(raiz=(8, 6), torso=-2, cabeza=6, brazo_b=(40, -40)), L()])
    vuelta = (-1, 1)
    A['mirar_hombro_i'] = (False, [.12, .1, .08, .14, .2, .3, .1, .14], [
        L(), L(cabeza=-6, torso=-2), L(cabeza=10, cabeza_e=(.3, 1), torso=3), L(cabeza=-26, cabeza_e=vuelta, torso=5, cabeza_d=(-16, 0)),
        L(cabeza=-18, cabeza_e=vuelta, torso=5, cabeza_d=(-20, 4)), L(cabeza=-30, cabeza_e=vuelta, torso=6, cabeza_d=(-18, -6), mandibula_d=md(8)), L(cabeza=6, cabeza_e=(.3, 1), torso=1), L()])
    A['mirar_hombro_d'] = (False, [.12, .1, .1, .16, .2, .3, .1, .14], [
        L(), L(cabeza=8, torso=2), L(cabeza=-20, cabeza_d=(10, 8), torso=-3), L(cabeza=-34, cabeza_d=(16, 16), torso=-5, brazo_b=(0, -40)),
        L(cabeza=-30, cabeza_d=(14, 12), torso=-4, brazo_b=(0, -30)), L(cabeza=-38, cabeza_d=(18, 20), torso=-6, brazo_b=(-10, -50), mandibula_d=md(8)), L(cabeza=6), L()])
    ag = dict(cabeza=-14, cabeza_d=(0, 14), raiz=(0, 20))
    A['espantar_consejeros'] = (False, [.11, .12, .08, .08, .08, .08, .08, .08, .1, .13], [
        L(), L(brazo_b=(60, 60), raiz=(0, 14), cabeza=-6), L(brazo_b=(-150, -418), brazo_b_fin=30, **ag), L(brazo_b=(-340, -498), brazo_b_fin=-20, torso=3, **ag),
        L(brazo_b=(-520, -408), brazo_b_fin=30, torso=6, **ag), L(brazo_b=(-340, -520), brazo_b_fin=-30, torso=2, **ag), L(brazo_b=(-150, -400), brazo_b_fin=30, torso=-4, **ag),
        L(brazo_b=(-380, -500), brazo_b_fin=-30, torso=4, **ag), L(brazo_b=(-100, -100), cabeza=-4, raiz=(0, 6)), L()])
    c0 = (-170, -338)
    A['contar_con_los_dedos'] = (False, [.12, .14, .2, .16, .16, .16, .16, .32, .12, .14], [
        L(), L(brazo_b=(30, 40), cabeza=-4), L(brazo_b=c0, cabeza=6), L(brazo_b=c0, brazo_b_fin=25, cabeza=2, mandibula_d=md(8)), L(brazo_b=(-176, -328), brazo_b_fin=-10, cabeza=6),
        L(brazo_b=c0, brazo_b_fin=38, cabeza=2, mandibula_d=md(8)), L(brazo_b=(-164, -344), brazo_b_fin=-5, cabeza=6),
        L(brazo_b=(-180, -360), brazo_b_fin=50, cabeza=12, raiz=(0, -12), mandibula_d=md(12)), L(brazo_b=(-40, -80), cabeza=2), L()])
    A['hablar'] = (True, .1, [L(), L(mandibula_d=md(12), cabeza=-5, brazo_b=(-10, -24), raiz=(2, 2)), L(mandibula_d=md(4), cabeza=-2, brazo_b=(0, -10)), L(mandibula_d=md(15), cabeza=4, brazo_b=(14, -36), raiz=(-2, -3)),
                             L(mandibula_d=md(2), cabeza=0, brazo_b=(4, -8)), L(mandibula_d=md(9), cabeza=-4, brazo_b=(-6, -18), raiz=(2, 2))])
    s3 = dict(raiz=(-100, -70), torso=14, cabeza=28, brazo_b=(-120, -340), brazo_a_pin=0, brazo_a=(-60, -180), gy=1.08, mandibula_d=md(16))
    A['susto'] = (False, [.08, .07, .07, .3, .08, .08, .14, .16], [
        L(), L(raiz=(10, 16), gy=.96), L(raiz=(-70, -50), torso=10, cabeza=20, brazo_b=(-80, -260), brazo_a_pin=0, brazo_a=(-40, -120), gy=1.06, mandibula_d=md(14)),
        L(**s3), L(**dict(s3, raiz=(-90, -64), brazo_b=(-108, -330))), L(**dict(s3, raiz=(-106, -74), brazo_b=(-130, -346))),
        L(raiz=(-30, -10), torso=3, cabeza=8, brazo_b=(-30, -60), brazo_a_pin=.7), L()])
    A['risa'] = (False, .1, [L(), L(raiz=(-10, -20), torso=5, cabeza=22, mandibula_d=md(14)), L(raiz=(-6, 6), torso=2, cabeza=16, mandibula_d=md(4), brazo_b=(0, 60)),
                             L(raiz=(-14, -26), torso=7, cabeza=26, mandibula_d=md(16), brazo_b=(-10, -40)), L(raiz=(-6, 8), torso=2, cabeza=14, mandibula_d=md(2), brazo_b=(0, 70)),
                             L(raiz=(-16, -22), torso=6, cabeza=28, mandibula_d=md(16), brazo_b=(-10, -30)), L(raiz=(0, 6), cabeza=8, mandibula_d=md(4)), L()])
    return A


def hacer_anim_joven(dbg, solo=None):
    mar = marioneta_joven(dbg); filas = []
    for nombre, (ciclo, dur, poses) in animaciones_joven().items():
        if solo and nombre not in solo:
            continue
        imgs = hoja_de('joven', nombre, mar, _claves(poses), len(poses), dur, ciclo)
        filas.append((nombre, imgs))
    DATOS['joven'].update({'alto_px': int(round((mar.suelo - _j_pt((0, 248))[1]) * mar.k)), 'mira': 1, 'reposo': ['reposo'], 'ratos': ['saborear', 'mirar_hombro_i', 'mirar_hombro_d', 'contar_con_los_dedos', 'casi_caer'],
                           'reacciones': {'si': 'saborear', 'no': 'espantar_consejeros', 'duda': 'mirar_hombro_i', 'susto': 'susto', 'risa': 'risa'}})
    hoja_revision(filas, '/home/claude/test/n/seres_anim_joven.png')


# ====================================================================== MARIONETA DEL ANCIANO (el de delante en la lámina)
A_Y0, A_F = 317, 1.2            # por debajo de esta fila las piernas se alargan


def _a_filas(arr):
    filas = np.concatenate([np.arange(A_Y0), A_Y0 + (np.arange(int((ALTO - A_Y0) * A_F)) / A_F).astype(int)])
    return arr[np.clip(filas, 0, ALTO - 1)]


def _a_pt(p):
    return (float(p[0]), float(p[1]) if p[1] < A_Y0 else A_Y0 + (p[1] - A_Y0) * A_F)


def marioneta_anciano(dbg=None):
    corte = ~poli([(8, 150), (140, 150), (140, 420), (24, 420), (14, 362), (8, 320), (6, 270), (5, 235)]) & poli([(0, 150), (40, 150), (40, 480), (0, 480)])
    fino = limpiar(afinar(poli(ANC_A), banda=3, fuera=corte) & ~corte, abrir=1, min_isla=60, min_hueco=20)
    cab = poli([(52, 68), (90, 68), (90, 121), (74, 128), (54, 119)])
    mano_i = poli([(4, 82), (40, 82), (50, 104), (42, 128), (22, 134), (6, 114)]) & ~cab
    brazo_d = poli([(84, 140), (107, 140), (106, 404), (84, 404), (78, 262), (86, 205)])
    mand = poli([(62, 108), (89, 105), (89, 121), (74, 128), (62, 120)])
    luz = np.zeros((ALTO, ANCHO), np.float32)
    for p in ANC_PIEL['a'] + [[(84, 372), (106, 372), (106, 404), (84, 404)]]:
        luz = np.maximum(luz, ndi.gaussian_filter(poli(p).astype(np.float32), 2))
    rgb = np.clip(IM * (1 + .6 * luz[..., None]), 0, 255).astype(np.uint8)
    # la cara, cuatro manchas en la lámina, se redibuja: frente clara, cuencas, nariz y boca en negro
    d = Image.fromarray(rgb); dr = ImageDraw.Draw(d)
    dr.ellipse([60, 80, 86, 118], fill=(205, 190, 165)); dr.polygon([(58, 74), (80, 72), (87, 84), (60, 88)], fill=(60, 45, 40))
    dr.ellipse([67, 92, 72, 97], fill=(10, 8, 8)); dr.ellipse([78, 91, 83, 96], fill=(10, 8, 8)); dr.line([(84, 96), (88, 104), (83, 105)], fill=(40, 30, 28), width=1)
    dr.line([(73, 110), (84, 109)], fill=(10, 8, 8), width=2); dr.polygon([(60, 96), (64, 118), (72, 124), (62, 110)], fill=(90, 70, 62))
    rgb = np.where(cab[..., None] & fino[..., None], np.array(d), rgb)
    rgb_c = cv2.inpaint(rgb, (ndi.binary_dilation(brazo_d, iterations=3) & fino).astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA)
    mat = np.full((ALTO, ANCHO), MAT['croma'], np.uint8); mat_p = np.full((ALTO, ANCHO), MAT['hueso'], np.uint8)
    mat_b = mat.copy(); mat_b[poli([(84, 372), (106, 372), (106, 404), (84, 404)])] = MAT['hueso']
    w = _a_filas; T_ = _a_pt
    R, RC, MC, MP, MB, LZ, NG = w(rgb), w(rgb_c), w(mat), w(mat_p), w(mat_b), w(luz), w(np.zeros_like(rgb))
    k = 286.0 / ((612 - A_Y0) * A_F + A_Y0 - 76)
    mar = Marioneta(k, (200, R.shape[0]), T_((0, 611))[1], 72.0, filo=1.5)
    mar.pad = (150, 60, 190, 10); mar.lienzo = (200 + 340, R.shape[0] + 70); mar.base = _T(150, 60)
    rec = lambda a: np.ascontiguousarray(a[:, :200])
    R, RC, MC, MP, MB, LZ, NG = [rec(a) for a in (R, RC, MC, MP, MB, LZ, NG)]
    wm = lambda m: rec(w(m))
    yy = np.mgrid[0:ALTO, 0:ANCHO][0]; xx = np.mgrid[0:ALTO, 0:ANCHO][1]
    cuerpo = fino & ~mano_i
    mar.pieza('pelvis', wm(cuerpo & (yy >= 250) & (yy < 345)), RC, MC, LZ, None, T_((60, 300)), 4)
    mar.pieza('torso', wm(cuerpo & (yy >= 108) & (yy < 272) & ~(cab & (yy < 118))), RC, MC, LZ, 'pelvis', T_((58, 264)), 5)
    mar.pieza('mano_i', wm(fino & mano_i), R, MP, LZ, 'torso', T_((34, 124)), 1)
    mar.pieza('boca', wm(poli([(60, 104), (90, 102), (90, 128), (62, 128)]) & ndi.binary_dilation(cab, iterations=4)), NG, MP, LZ * 0, 'cabeza', T_((66, 108)), 5.9)
    mar.pieza('cabeza', wm(cab & fino & ~mand), R, MP, LZ, 'torso', T_((74, 124)), 6)
    mar.pieza('mandibula', wm(mand & cab & fino), R, MP, LZ, 'cabeza', T_((66, 108)), 6.2)
    mar.miembro('pierna_i', wm(cuerpo & (yy >= 318) & (xx < 67)), [T_(q) for q in ((38, 322), (48, 450), (53, 578), (72, 608))], RC, MC, LZ, 'pelvis', 2, pin=1)
    mar.miembro('pierna_d', wm(cuerpo & (yy >= 318) & (xx >= 67)), [T_(q) for q in ((84, 325), (95, 450), (102, 578), (124, 604))], RC, MC, LZ, 'pelvis', 3, pin=1)
    mar.miembro('brazo_d', wm(brazo_d & fino), [T_(q) for q in ((97, 150), (86, 262), (96, 385), (95, 400))], R, MB, LZ, 'torso', 7, linea=True)
    mar.punto('hombro_i', T_((30, 118)), 'torso'); mar.punto('hombro_d', T_((100, 145)), 'torso'); mar.punto('cabeza', T_((70, 80)), 'cabeza'); mar.punto('boca', T_((80, 110)), 'cabeza')
    rgb0, A0, M0, L0, N0, _ = mar.pintar({})
    acabado.rangos = {}
    acabado(rgb0, A0, 0, M0, lineas=N0, k=mar.k, luz=L0, gamma=.7, negro=.1)
    mar.rangos = dict(acabado.rangos)
    return mar


def animaciones_anciano():
    L = lambda **k: k
    md = lambda y: (0, y)
    A = {}
    A['reposo'] = (True, .22, [L(), L(raiz=(0, 1), torso=.5, cabeza=1, brazo_d=(1, 0)), L(raiz=(0, 2), torso=1, cabeza=2, brazo_d=(2, 0)), L(raiz=(0, 3), torso=.6, cabeza=3, brazo_d=(2, 1)),
                               L(raiz=(0, 2), cabeza=2, brazo_d=(1, 0)), L(raiz=(0, 1), torso=-.5, cabeza=0), L(torso=-1, cabeza=-1.5, brazo_d=(-1, 0)), L(raiz=(0, -1), torso=-.5, cabeza=-1, brazo_d=(-1, 0))])
    A['reir_bajo'] = (False, [.14, .12, .08, .08, .08, .08, .12, .16], [
        L(), L(torso=2, cabeza=5, raiz=(0, -2)), L(torso=-5, cabeza=-12, raiz=(0, 4), mandibula_d=md(4), mano_i=10), L(torso=-4, cabeza=-9, raiz=(0, -2), mano_i=-8),
        L(torso=-6, cabeza=-13, raiz=(0, 5), mandibula_d=md(5), mano_i=12, brazo_d=(3, -4)), L(torso=-4, cabeza=-8, raiz=(0, -2), mano_i=-8), L(torso=-5, cabeza=-11, raiz=(0, 3), mandibula_d=md(3), mano_i=6), L()])
    A['mirar_de_arriba_abajo'] = (False, [.14, .14, .32, .14, .12, .12, .36, .16, .14, .16], [
        L(), L(cabeza=-5, torso=-1), L(cabeza=24, torso=3, cabeza_d=(-2, -2)), L(cabeza=18, torso=2), L(cabeza=2), L(cabeza=-16, torso=-4, cabeza_d=(3, 2)),
        L(cabeza=-30, torso=-9, cabeza_d=(5, 4), brazo_d=(6, -4)), L(cabeza=-24, torso=-7, cabeza_d=(4, 3)), L(cabeza=-4, torso=-1), L()])
    A['girarse'] = (False, [.14, .1, .08, .08, .1, .3, .32, .09, .09, .14], [
        L(), L(gx=.75, cabeza=-6, raiz=(0, 2)), L(gx=.3, cabeza=-10), L(gx=-.3, cabeza=-10), L(gx=-.8, cabeza=-4), L(gx=-1, cabeza=4, raiz=(0, -2)), L(gx=-1, cabeza=8, torso=2), L(gx=-.4, cabeza=-8), L(gx=.4, cabeza=-8), L()])
    A['alisar_piel'] = (False, [.12, .12, .14, .12, .12, .2, .1, .12, .2, .16], [
        L(), L(brazo_d=(4, 6), cabeza=2), L(brazo_d=(-30, -195), cabeza=-10, torso=-2), L(brazo_d=(-28, -150), cabeza=-12, torso=-3), L(brazo_d=(-26, -100), cabeza=-14, torso=-4),
        L(brazo_d=(-24, -55), cabeza=-16, torso=-5), L(brazo_d=(-32, -200), cabeza=-8, torso=-1), L(brazo_d=(-28, -125), cabeza=-12, torso=-3), L(brazo_d=(-24, -50), cabeza=-16, torso=-5), L()])
    A['hablar'] = (True, .12, [L(), L(mandibula_d=md(4), cabeza=-3, mano_i=10), L(mandibula_d=md(1), cabeza=-1, mano_i=-6), L(mandibula_d=md(5), cabeza=3, mano_i=12, torso=1), L(cabeza=0), L(mandibula_d=md(3), cabeza=-2, mano_i=-8)])
    A['asomarse_al_abismo'] = (False, [.14, .16, .1, .1, .14, .36, .2, .3, .14, .12, .14, .16], [
        L(), L(torso=5, cabeza=6, raiz=(-4, 0)), L(torso=-14, cabeza=-8, raiz=(4, 2)), L(torso=-30, cabeza=-18, cabeza_d=(4, 2), pelvis=-4, brazo_d=(20, -10), raiz=(-6, 4)),
        L(torso=-42, cabeza=-26, cabeza_d=(8, 4), pelvis=-6, brazo_d=(36, -20), raiz=(-10, 6)), L(torso=-40, cabeza=-30, cabeza_d=(8, 4), pelvis=-6, brazo_d=(34, -16), raiz=(-10, 6)),
        L(torso=-46, cabeza=-18, cabeza_d=(8, 4), pelvis=-7, brazo_d=(46, -34), raiz=(-11, 7)), L(torso=-41, cabeza=-32, cabeza_d=(9, 5), pelvis=-6, brazo_d=(32, -12), raiz=(-10, 6)),
        L(torso=-20, cabeza=-10, pelvis=-2, raiz=(-4, 2)), L(torso=6, cabeza=8, raiz=(-3, -2)), L(torso=2, cabeza=2), L()])
    return A


def hacer_anim_anciano(dbg):
    mar = marioneta_anciano(dbg); filas = []
    for nombre, (ciclo, dur, poses) in animaciones_anciano().items():
        cuadros = [mar.pintar(p) for p in interpolar(_claves(poses), len(poses), ciclo)]
        imgs = empaquetar('anciano', nombre, cuadros, mar.k, (mar.pad[0] + mar.ancla_x, mar.pad[1] + mar.suelo), dur, ciclo, mar.rangos, mar.periodo, mar.filo, gamma=.6, negro=.08)
        filas.append((nombre, imgs))
    DATOS['anciano'].update({'alto_px': 286, 'mira': 1, 'reposo': ['reposo'], 'ratos': ['mirar_de_arriba_abajo', 'alisar_piel', 'reir_bajo'],
                             'reacciones': {'si': 'alisar_piel', 'no': 'girarse', 'duda': 'mirar_de_arriba_abajo', 'susto': 'asomarse_al_abismo', 'risa': 'reir_bajo'}})
    hoja_revision(filas, '/home/claude/test/n/seres_anim_anciano.png', escala=.75)


# ====================================================================== DADO DIBUJADO: icosaedro con agujeros y aros, proyectado y sombreado
def _rot(eje, grados):
    a = np.radians(grados); c, s_ = np.cos(a), np.sin(a)
    return {'x': np.array([[1, 0, 0], [0, c, -s_], [0, s_, c]]), 'y': np.array([[c, 0, s_], [0, 1, 0], [-s_, 0, c]]), 'z': np.array([[c, -s_, 0], [s_, c, 0], [0, 0, 1]])}[eje]


def _icosaedro():
    f = (1 + 5 ** .5) / 2
    V = np.array([(-1, f, 0), (1, f, 0), (-1, -f, 0), (1, -f, 0), (0, -1, f), (0, 1, f), (0, -1, -f), (0, 1, -f), (f, 0, -1), (f, 0, 1), (-f, 0, -1), (-f, 0, 1)], np.float64)
    V /= np.linalg.norm(V[0])
    F = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    return V, F


def dado_cuadro(a_ico, a_aro, tam=112, S=4, apl=(1, 1), sube=0):
    """un fotograma del randomizador. Devuelve (rgb gris, máscara) a tamaño tam*S."""
    N = tam * S; Rr = tam * S * .27; cx, cy = N / 2, N * .56
    img = Image.new('L', (N, N), 0); msk = Image.new('L', (N, N), 0); d = ImageDraw.Draw(img); dm = ImageDraw.Draw(msk)
    luzd = np.array([-.45, .62, .64]); luzd /= np.linalg.norm(luzd)
    suelo = N - 3 * S
    def P2(p):
        x, y = cx + p[0] * Rr, cy - p[1] * Rr - sube * S
        return (cx + (x - cx) * apl[0], suelo + (y - suelo) * apl[1])
    def lum(v):
        return int(255 * np.clip(v, 0, 1))
    def poligono(pts, v):
        d.polygon(pts, fill=lum(v)); dm.polygon(pts, fill=255)
    def linea(pts, v, ancho):
        d.line(pts, fill=lum(v), width=int(ancho), joint='curve'); dm.line(pts, fill=255, width=int(ancho), joint='curve')
    Ma = _rot('z', 18) @ _rot('x', 66) @ _rot('y', a_aro)
    def aro(radio, M_, delante, ancho, n=72):
        for i in range(n):
            a0, a1 = 2 * np.pi * i / n, 2 * np.pi * (i + 1.25) / n
            p0, p1 = M_ @ (radio * np.array([np.cos(a0), 0, np.sin(a0)])), M_ @ (radio * np.array([np.cos(a1), 0, np.sin(a1)]))
            if (p0[2] + p1[2] > 0) == delante:
                linea([P2(p0), P2(p1)], .78 if delante else .34, ancho * S)
                linea([P2(p0 + np.array([0, -.03, 0])), P2(p1 + np.array([0, -.03, 0]))], .12 if delante else .08, max(1, ancho * S * .4))
    def bolas(delante):
        for ang in (10, 135, 250):
            a = np.radians(ang); p = Ma @ (1.62 * np.array([np.cos(a), 0, np.sin(a)]))
            if (p[2] > 0) == delante:
                x, y = P2(p); r = .17 * Rr
                d.ellipse([x - r, y - r, x + r, y + r], fill=lum(.3)); dm.ellipse([x - r, y - r, x + r, y + r], fill=255)
                d.ellipse([x - r * .75, y - r * .8, x + r * .45, y + r * .4], fill=lum(.62)); d.ellipse([x - r * .5, y - r * .6, x - r * .05, y - r * .15], fill=lum(1))
    Mb = _rot('x', 70) @ _rot('z', -30) @ _rot('y', -a_aro * 1.0)
    aro(1.62, Ma, False, 1.5); aro(1.38, Mb, False, 1.0); bolas(False)
    V, F = _icosaedro(); Mi = _rot('x', 24) @ _rot('z', 12) @ _rot('y', a_ico); W = (Mi @ V.T).T
    caras = []
    for f in F:
        p = W[list(f)]; n = np.cross(p[1] - p[0], p[2] - p[0]); n /= np.linalg.norm(n)
        if n @ p.mean(0) < 0:
            n = -n
        caras.append((p.mean(0)[2], p, n))
    for z, p, n in sorted(caras, key=lambda c: c[0]):
        if n[2] <= 0.02:
            continue
        v = .1 + .9 * max(0, n @ luzd) ** 1.15
        poligono([P2(q) for q in p], v)
        c = p.mean(0); u = p[0] - c; u /= np.linalg.norm(u); w_ = np.cross(n, u)
        r = .2 + .06 * ((int(abs(c[0] * 7 + c[1] * 13 + c[2] * 5) * 10)) % 3)
        cont = [P2(c + r * 1.25 * (np.cos(t) * u + np.sin(t) * w_)) for t in np.linspace(0, 2 * np.pi, 20)]
        d.polygon(cont, fill=lum(min(1, v + .22)))                              # reborde del agujero
        d.polygon([P2(c + r * (np.cos(t) * u + np.sin(t) * w_) - n * .03) for t in np.linspace(0, 2 * np.pi, 20)], fill=lum(.02))
        for i in range(3):                                                   # aristas: marco de bronce
            linea([P2(p[i]), P2(p[(i + 1) % 3])], min(1, v + .3), 1.3 * S)
    aro(1.38, Mb, True, 1.0); aro(1.62, Ma, True, 1.5); bolas(True)
    g = np.array(img.filter(ImageFilter.GaussianBlur(S * .35))); m = np.array(msk) > 127
    return np.dstack([g, g, g]), m


def hacer_anim_dado(dbg):
    S = 4; tam = 112
    def cuadro(a, b, apl=(1, 1), sube=0):
        rgb, m = dado_cuadro(a, b, tam, S, apl, sube); return (rgb, m, None, None, None, {})
    acabado.rangos = {}
    r0 = cuadro(0, 0); acabado(r0[0], r0[1], 0, MAT['metal'], k=1.0 / S, gamma=.9, negro=.06)
    rg = dict(acabado.rangos); filas = []
    def sacar(nombre, cuadros, dur, ciclo):
        imgs = empaquetar('dado', nombre, cuadros, 1.0 / S, (tam * S / 2, tam * S - 3 * S), dur, ciclo, rg, 6, 1.0, mat_fijo=MAT['metal'], gamma=.9, negro=.06)
        filas.append((nombre, imgs))
    sacar('girar', [cuadro(i * 30, i * 30) for i in range(12)], .1, True)
    bote = [(0, (1, 1)), (0, (1.18, .8)), (10, (.86, 1.2)), (24, (.94, 1.08)), (30, (1, 1)), (22, (.96, 1.05)), (6, (.9, 1.14)), (0, (1.22, .76)), (0, (.95, 1.06)), (0, (1, 1))]
    sacar('botar', [cuadro(i * 36, i * 36, apl, sube) for i, (sube, apl) in enumerate(bote)], [.1, .12, .06, .07, .1, .07, .06, .1, .09, .12], False)
    para = [0, 26, 44, 55, 61, 58, 60, 60]; apls = [(1, 1), (1, 1), (1, 1), (1.04, .96), (1.1, .9), (.96, 1.05), (1.02, .98), (1, 1)]
    sacar('pararse', [cuadro(a, a * .6, ap) for a, ap in zip(para, apls)], [.08, .08, .1, .12, .14, .12, .14, .5], False)
    DATOS['dado'].update({'alto_px': tam, 'mira': 1, 'reposo': ['girar'], 'ratos': ['botar', 'pararse'], 'reacciones': {}})
    hoja_revision(filas, '/home/claude/test/n/seres_anim_dado.png', escala=2)


# ====================================================================== CONSEJEROS: aleteo, susurro y pelea
def marioneta_consejero(cual):
    f = IM.astype(np.float32)
    if cual == 'angel':
        fino = limpiar(afinar(poli(ANG[1][0]), banda=6) & ~((f[..., 0] > 1.7 * f[..., 1]) & (f[..., 0] > 80)), abrir=1, min_isla=40, min_hueco=12)
        ala = poli([g7(p) for p in [(270, 20), (560, 236), (578, 330), (556, 420), (520, 500), (430, 566), (410, 470), (372, 330), (336, 250), (316, 150)]])
        mat = np.full((ALTO, ANCHO), MAT['angel'], np.uint8); luz = np.zeros((ALTO, ANCHO), np.float32)
        mar = Marioneta(72.0 / 263, (ANCHO, ALTO), 300.0, 370.0, filo=1.2); mar.pad = (140, 110, 140, 30)
        x0, y0, x1, y1 = 240, 20, 470, 320
    else:
        (x0, y0, x1, y1), _ = DEM[1]
        r = rojo(); z = np.zeros_like(r); z[y0:y1, x0:x1] = True
        m = ndi.binary_closing(r & z, iterations=1) & z
        lab, n = ndi.label(m, ndi.generate_binary_structure(2, 2)); t = ndi.sum(m, lab, range(1, n + 1)); m = lab == (int(np.argmax(t)) + 1)
        fino = limpiar(afinar(m, banda=2, iters=3), abrir=0, min_isla=20, min_hueco=6)
        mat = np.full((ALTO, ANCHO), MAT['oxido'], np.uint8); luz = np.zeros((ALTO, ANCHO), np.float32)
        mar = Marioneta(72.0 / 138, (ANCHO, ALTO), 364.0, 765.0, filo=1.2); mar.pad = (70, 60, 70, 20)
        x0, y0, x1, y1 = x0 - 6, y0 - 6, x1 + 6, y1 + 6
    # se trabaja sobre un recorte pequeño de la lámina
    rec = lambda a: np.ascontiguousarray(a[y0:y1, x0:x1])
    mar.tam = (x1 - x0, y1 - y0); mar.lienzo = (mar.tam[0] + mar.pad[0] + mar.pad[2], mar.tam[1] + mar.pad[1] + mar.pad[3]); mar.base = _T(mar.pad[0], mar.pad[1])
    mar.suelo -= y0; mar.ancla_x -= x0
    q = lambda p: (p[0] - x0, p[1] - y0)
    if cual == 'angel':
        mar.pieza('ala', rec(fino & ala), rec(IM), rec(mat), rec(luz), 'cuerpo', q((352, 130)), 1)
        mar.pieza('cuerpo', rec(fino & ~ndi.binary_erosion(ala, iterations=5)), rec(IM), rec(mat), rec(luz), None, q((385, 200)), 2)
    else:
        yy = np.mgrid[0:ALTO, 0:ANCHO][0]
        mar.pieza('piernas', rec(fino & (yy >= 290)), rec(IM), rec(mat), rec(luz), 'cuerpo', q((766, 297)), 1)
        mar.pieza('cuerpo', rec(fino & (yy < 300)), rec(IM), rec(mat), rec(luz), None, q((766, 297)), 2)
    rgb0, A0, M0, L0, N0, _ = mar.pintar({})
    acabado.rangos = {}
    acabado(rgb0, A0, 0, M0, k=mar.k, negro=.05)
    mar.rangos = dict(acabado.rangos)
    return mar


def hacer_anim_consejeros(dbg):
    L = lambda **k: k
    filas = []
    an = {'angel': {
        'aleteo': (True, .08, [L(ala=16, raiz=(0, -12)), L(ala=6, ala_e=(1, .96), raiz=(0, -4)), L(ala=-14, ala_e=(1, .88), raiz=(0, 10)), L(ala=-28, ala_e=(.96, .82), raiz=(0, 18), cuerpo=-3), L(ala=-12, ala_e=(1, .9), raiz=(0, 10)), L(ala=8, raiz=(0, -2), cuerpo=2)]),
        'susurrar': (True, .12, [L(cuerpo=-14, raiz=(10, 4), ala=8), L(cuerpo=-22, raiz=(18, 8), ala=-10), L(cuerpo=-16, raiz=(12, 6), ala=8), L(cuerpo=-25, raiz=(20, 9), ala=-12)]),
        'pelea': (True, .09, [L(cuerpo=-24, raiz=(26, 0), ala=20), L(cuerpo=-8, raiz=(-6, -10), ala=-20), L(cuerpo=-30, raiz=(32, 6), ala=24), L(cuerpo=12, raiz=(-18, -4), ala=-26), L(cuerpo=-20, raiz=(22, -8), ala=10), L(cuerpo=6, raiz=(-10, 4), ala=-14)])},
        'demonio': {
        'aleteo': (True, .08, [L(cuerpo=8, piernas=-22, raiz=(0, 0)), L(cuerpo=2, piernas=-6, raiz=(0, -5)), L(cuerpo=-10, piernas=24, raiz=(0, -10), cuerpo_e=(1.05, .95)), L(cuerpo=-5, piernas=14, raiz=(0, -5)), L(cuerpo=4, piernas=-10, raiz=(0, 2), cuerpo_e=(.96, 1.05))]),
        'susurrar': (True, .12, [L(cuerpo=16, piernas=-10, raiz=(-6, 2)), L(cuerpo=26, piernas=8, raiz=(-12, 5)), L(cuerpo=18, piernas=-6, raiz=(-8, 3)), L(cuerpo=29, piernas=12, raiz=(-13, 6))]),
        'pelea': (True, .09, [L(cuerpo=24, piernas=-30, raiz=(-14, 0)), L(cuerpo=4, piernas=20, raiz=(6, -6)), L(cuerpo=32, piernas=-34, raiz=(-18, 4)), L(cuerpo=-14, piernas=26, raiz=(10, -3)), L(cuerpo=22, piernas=-16, raiz=(-12, -5)), L(cuerpo=-6, piernas=18, raiz=(6, 3))])}}
    for cual in ('angel', 'demonio'):
        mar = marioneta_consejero(cual)
        for nombre, (ciclo, dur, poses) in an[cual].items():
            cuadros = [mar.pintar(p) for p in poses]
            imgs = empaquetar(cual, nombre, cuadros, mar.k, (mar.pad[0] + mar.ancla_x, mar.pad[1] + mar.suelo), dur, ciclo, mar.rangos, 6, mar.filo, negro=.05)
            filas.append((cual + ' ' + nombre, imgs))
        DATOS[cual].update({'alto_px': 72, 'mira': 1, 'reposo': ['aleteo'], 'ratos': [], 'reacciones': {}})
    hoja_revision(filas, '/tmp/sr/anim_cons.png', escala=2)


def hacer_animaciones(dbg):
    hacer_anim_joven(dbg); hacer_anim_anciano(dbg); hacer_anim_dado(dbg); hacer_anim_consejeros(dbg); escribir_datos()


# ====================================================================== RETRATOS para la interfaz (tex/rt_*.png)
def hacer_retratos(dbg):
    P = 6                                                                  # punto más fino que en el mundo
    # joven: busto con el brazo tendido
    rgb, fino, brazo = joven_mascaras(dbg)
    mat = np.full((ALTO, ANCHO), MAT['croma'], np.uint8)
    for kk in ('cabeza', 'brazo_b', 'brazo_a'):
        mat[poli(J[kk])] = MAT['hueso']
    mat[poli([(600, 442), (664, 432), (668, 404), (640, 394), (610, 400)])] = MAT['hueso']
    cara = ndi.gaussian_filter(poli([(590, 290), (712, 290), (712, 400), (640, 440), (590, 400)]).astype(np.float32), 6)
    mano = ndi.gaussian_filter(poli([(960, 580), (1199, 580), (1199, 750), (940, 750)]).astype(np.float32), 10)
    rgb2 = np.clip(rgb * (1 + .38 * cara[..., None] + .45 * mano[..., None]), 0, 255).astype(np.uint8)
    busto = fino & poli([(120, 230), (1199, 230), (1199, 760), (560, 760), (430, 700), (120, 700)])
    out, _, _ = acabado(rgb2, busto, 360, mat, periodo=P, luz=np.clip(cara + mano, 0, 1), filo=3)
    guardar('rt_joven', out); print('rt_joven', out.size)
    # ancianos: la pareja, como en la lámina
    a = afinar(poli(ANC_A), banda=3); b = afinar(poli(ANC_B), banda=3)
    par = limpiar(a | b, abrir=1, min_isla=60, min_hueco=20)
    mat = np.full((ALTO, ANCHO), MAT['croma'], np.uint8); luz = np.zeros((ALTO, ANCHO), np.float32)
    for c in 'ab':
        for p in ANC_PIEL[c]:
            mat[poli(p)] = MAT['hueso']; luz = np.maximum(luz, ndi.gaussian_filter(poli(p).astype(np.float32), 2))
    rgb3 = np.clip(IM * (1 + .5 * luz[..., None]), 0, 255).astype(np.uint8)
    medio = limpiar(b & poli([(80, 60), (199, 60), (199, 232), (80, 232)]), abrir=0, min_isla=60, min_hueco=20)      # medio cuerpo del anciano del fondo: el que tiene cara
    out, _, _ = acabado(rgb3, medio, 360, mat, periodo=P, gamma=.75, negro=.1, luz=luz, filo=2)
    guardar('rt_anciano', out); print('rt_anciano', out.size)
    # dado
    ico = afinar(poli(ICO), banda=4); aro = trazo(ARO, 9)
    for c, r in BOLAS:
        aro |= disco(c, r + 2)
    for v in VARILLAS:
        aro |= trazo(v, 8)
    fino_d = limpiar(afinar(ico | aro, banda=3, fijo=ndi.binary_erosion(ico, iterations=3)) | ico, abrir=0, min_isla=30, min_hueco=10)
    out, _, _ = acabado(IM, fino_d, 360, MAT['metal'], periodo=P, gamma=.8, filo=1.5)
    guardar('rt_dado', out); print('rt_dado', out.size)
    # ángel y demonio
    f = IM.astype(np.float32)
    ang = limpiar(afinar(poli(ANG[1][0]), banda=6) & ~((f[..., 0] > 1.7 * f[..., 1]) & (f[..., 0] > 80)), abrir=1, min_isla=40, min_hueco=12)
    out, _, _ = acabado(IM, ang, 360, MAT['angel'], periodo=P, negro=.05, filo=2)
    guardar('rt_angel', out); print('rt_angel', out.size)
    (x0, y0, x1, y1), _ = DEM[1]
    r = rojo(); z = np.zeros_like(r); z[y0:y1, x0:x1] = True
    m = ndi.binary_closing(r & z, iterations=1) & z
    lab, n = ndi.label(m, ndi.generate_binary_structure(2, 2)); t = ndi.sum(m, lab, range(1, n + 1)); m = lab == (int(np.argmax(t)) + 1)
    m = limpiar(afinar(m, banda=2, iters=3), abrir=0, min_isla=20, min_hueco=6)
    out, _, _ = acabado(IM, m, 360, MAT['oxido'], periodo=P, negro=.06, filo=2)
    guardar('rt_demonio', out); print('rt_demonio', out.size)


# ====================================================================== CANAL GENÉRICO: carpeta de imágenes -> sprites
def recortar_imagen(ruta, tolerancia=34):
    """devuelve (rgb, mask) de una imagen con alfa o con fondo liso."""
    im = Image.open(ruta)
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA'); a = np.array(im)
        if (a[..., 3] < 250).mean() > .02:
            return a[..., :3].copy(), a[..., 3] >= 128
    rgb = np.array(im.convert('RGB')); h, w = rgb.shape[:2]
    borde = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]]).astype(np.float32)
    fondo = np.median(borde, 0)
    d = np.sqrt(((rgb.astype(np.float32) - fondo) ** 2).sum(2))
    parecido = d < tolerancia
    lab, n = ndi.label(parecido)
    toca = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); toca = toca[toca > 0]
    mask = ~np.isin(lab, toca)
    if cv2 is not None and mask.any() and (~mask).any():                   # afina el borde con grabCut
        b = max(2, int(round(min(h, w) / 220)))
        est = ndi.generate_binary_structure(2, 2)
        g = np.where(mask, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8)
        g[ndi.binary_erosion(mask, est, iterations=b)] = cv2.GC_FGD
        g[~ndi.binary_dilation(mask, est, iterations=b)] = cv2.GC_BGD
        try:
            cv2.grabCut(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR), g, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK)
            mask = (g == cv2.GC_FGD) | (g == cv2.GC_PR_FGD)
        except cv2.error:
            pass
    return rgb, limpiar(mask, abrir=1, min_isla=max(40, h * w // 4000), min_hueco=max(20, h * w // 20000))


def hacer_carpeta(origen, dbg):
    hechos = []
    for d in sorted(glob.glob(os.path.join(origen, '*'))):
        if not os.path.isdir(d):
            continue
        nombre = os.path.basename(d).lower().replace(' ', '_')
        cfg = {}
        if os.path.exists(os.path.join(d, 'ser.json')):
            cfg = json.load(open(os.path.join(d, 'ser.json')))
        fs = sorted(f for f in glob.glob(os.path.join(d, '*')) if f.lower().rsplit('.', 1)[-1] in ('png', 'jpg', 'jpeg', 'webp'))
        k_ref = None
        fs.sort(key=lambda f: (os.path.basename(f).rsplit('.', 1)[0] != 'quieto', f))        # la pose de referencia primero
        for f in fs:
            pose = os.path.basename(f).rsplit('.', 1)[0].lower().replace(' ', '_')
            pc = dict(cfg); pc.update(cfg.get('poses', {}).get(pose, {}))
            rgb, mask = recortar_imagen(f, pc.get('tolerancia', 34))
            if mask.sum() < 50:
                print('  !!', f, 'no se pudo separar la figura del fondo'); continue
            toca = mask[0].any() or mask[-1].any() or mask[:, 0].any() or mask[:, -1].any()
            rampa = pc.get('rampa', 'auto')
            mat = material_auto(rgb) if rampa == 'auto' else MAT[rampa]
            alto = pc.get('alto', 240)
            fijo = 'alto' in cfg.get('poses', {}).get(pose, {}) or k_ref is None
            out, caja, k = acabado(rgb, mask, alto, mat, k=None if fijo else k_ref, periodo=pc.get('periodo', 6))
            if k_ref is None:
                k_ref = k
            sal = 'sr_%s_%s' % (nombre, pose)
            guardar(sal, out); previa(sal, out, dbg, k=4); hechos.append(sal)
            print(sal, out.size, '(¡toca el borde de la imagen!)' if toca else '')
    if not hechos:
        print('carpeta: nada en', origen)
    return hechos


def main():
    args = sys.argv[1:]
    dbg = None
    if '--dbg' in args:
        i = args.index('--dbg'); dbg = args[i + 1]; del args[i:i + 2]; os.makedirs(dbg, exist_ok=True)
    origen = '/home/claude/src/seres'
    if '--origen' in args:
        i = args.index('--origen'); origen = args[i + 1]; del args[i:i + 2]
    quiero = lambda n: not args or n in args
    os.makedirs(SAL, exist_ok=True)
    if 'joven' in args:
        hacer_joven(dbg)
    if quiero('anciano'):
        a = hacer_anciano('a', ANC_A, 3, dbg)
        hacer_anciano('b', ANC_B, 3, dbg, resta=ndi.binary_dilation(a, iterations=1))
    if 'dado' in args:
        hacer_dado(dbg)
    if 'angel' in args:
        for i in ANG:
            hacer_angel(i, dbg)
    if 'anim_joven' in args:
        hacer_anim_joven(dbg)
    if 'anim_anciano' in args:
        hacer_anim_anciano(dbg)
    if 'anim_dado' in args:
        hacer_anim_dado(dbg)
    if 'anim_consejeros' in args:
        hacer_anim_consejeros(dbg)
    if quiero('animaciones'):
        hacer_animaciones(dbg)
    if quiero('retratos'):
        hacer_retratos(dbg)
    if quiero('paleta'):
        guardar_paleta()
    if quiero('carpeta') and (args or os.path.isdir(origen)):
        hacer_carpeta(origen, dbg)
    if quiero('sombra'):
        hacer_sombra(dbg)
    if 'demonio' in args:
        for i in DEM:
            hacer_demonio(i, dbg)


if __name__ == '__main__':
    main()
