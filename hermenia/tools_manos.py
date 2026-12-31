#!/usr/bin/env python3
"""Manos de Nahl en primera persona (módulo MANOS de Hermenia).

Recorta de la lámina de Mario (/home/claude/src/ref/lamina_trapezoide.png) la mano apoyada en el suelo (A) y la
mano tendida (B) con grabCut, las gira y recoloca como manos vistas desde los ojos, y las pasa a tinta:
CUATRO tintas (negro, musgo, hueso y un verde neón emisivo), sombra por trama (puntos y rayado, sin degradado),
sin contorno uniforme (masa de borde roto) y grano de papel. El guantelete de puño acampanado con franjas de
neón y el antirreloj se dibujan aquí por código.

Uso: python3 tools_manos.py [--vista /tmp/mn/hoja.png]
Escribe tex/mn_izq_reloj.png, mn_izq_tapa.png, mn_der_quieta.png, mn_der_senala.png, mn_der_abierta.png, sus
capas emisivas mn_*_luz.png (solo el neón y su halo: js/manos.js las pinta sin luz del lugar) e imprime las
medidas (tamaño, ancla y esfera) que js/manos.js lleva copiadas en sus tablas SPR y RELOJ.
"""
import json, math, os, sys
import cv2
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
LAMINA = '/home/claude/src/ref/lamina_trapezoide.png'
SS = 4                                   # supermuestreo al deformar

# ---------------------------------------------------------------- paleta
PROPIA = {"negro": "#0b100d", "musgo": "#33473a", "hueso": "#d8cfae"}
try:
    PAL = json.load(open(os.path.join(AQUI, 'tex', 'paleta.json')))['colores']
    for k in PROPIA: PAL.setdefault(k, PROPIA[k])
except Exception:
    PAL = dict(PROPIA)
PAL = {k: PAL[k] for k in ('negro', 'musgo', 'hueso')}     # tres tintas de la paleta común...
PAL['neon'] = '#6dff3c'                                    # ...y el verde emisivo de las franjas (propio de las manos)
NOMBRES = list(PAL.keys())
IDX = {n: i + 1 for i, n in enumerate(NOMBRES)}          # 0 = transparente
RGB = np.array([[0, 0, 0]] + [[int(PAL[n][i:i + 2], 16) for i in (1, 3, 5)] for n in NOMBRES], np.uint8)
N = IDX
RNG = np.random.RandomState(1423356)


def tramar(luz, grano=.022):
    """Luz 0..1 -> tinta por TRAMA en escalones (nunca degradado): liso, punteado, rayado diagonal, negro picado.
    Devuelve índices con negro, musgo y hueso. El grano es ruido de papel antes de umbralar y motas después."""
    h, w = luz.shape
    yy, xx = np.mgrid[0:h, 0:w]
    t = luz + RNG.normal(0, grano, luz.shape)
    K, M_, B = N['negro'], N['musgo'], N['hueso']
    o = np.full((h, w), K, np.uint8)
    punt = ((xx + 2 * yy) % 5 == 0)                         # punteado ralo
    raya = ((xx + yy) % 4 < 2)                              # rayado diagonal de 2 px
    fina = ((xx + yy) % 3 == 0)                             # rayado fino
    dam = ((xx + yy) % 2 == 0)
    o[t > .12] = np.where(dam & (yy % 2 == 0), M_, K)[t > .12]          # negro picado de musgo
    o[t > .24] = np.where(raya, M_, K)[t > .24]                         # rayado musgo/negro
    o[t > .36] = np.where(fina, K, M_)[t > .36]                         # musgo con raya negra fina
    o[t > .47] = np.where(raya, B, M_)[t > .47]                         # rayado hueso/musgo
    o[t > .58] = np.where(punt, M_, B)[t > .58]                         # hueso punteado
    o[t > .72] = B                                                       # papel
    mota = RNG.rand(h, w)
    o[(mota < .018) & (o == B)] = M_; o[(mota > .982) & (o == K)] = M_
    return o




# ---------------------------------------------------------------- recorte de la lámina
def recortar(caja, bajo, alto):
    """Devuelve (lum 0..1, máscara) del recorte ampliado x2. Semillas por el canal a de Lab (la piel es rosada)."""
    im = cv2.imread(LAMINA)
    x0, y0, x1, y1 = caja
    c = cv2.resize(im[y0:y1, x0:x1], None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    lab = cv2.cvtColor(cv2.GaussianBlur(c, (0, 0), 2), cv2.COLOR_BGR2LAB).astype(np.float32)
    a = lab[..., 1] - 128
    m = np.full(a.shape, cv2.GC_PR_BGD, np.uint8)
    m[a > (bajo + alto) / 2] = cv2.GC_PR_FGD
    m[cv2.erode((a > alto).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0] = cv2.GC_FGD
    m[a < bajo] = cv2.GC_BGD
    cv2.grabCut(c, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    r = ((m == 1) | (m == 3)).astype(np.uint8)
    n, l, st, _ = cv2.connectedComponentsWithStats(r)
    r = (l == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    r = cv2.morphologyEx(r, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    r = (cv2.GaussianBlur(r * 255, (0, 0), 1.5) > 127).astype(np.uint8)
    lum = cv2.cvtColor(c, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32) / 255.
    return lum, r


def poli(m, pts, v=0):
    cv2.fillPoly(m, [np.array(pts, np.int32)], v)


# ---------------------------------------------------------------- deformar y sombrear
def matriz(ancla_src, ancla_dst, ang, s, ky=1.0, espejo=False):
    """Afín fuente -> sprite: espejo en x, escala (s, s*ky), giro ang (grados, horario en pantalla), traslado."""
    t = math.radians(ang)
    R = np.array([[math.cos(t), -math.sin(t)], [math.sin(t), math.cos(t)]])
    A = R @ np.diag([s, s * ky]) @ np.diag([-1 if espejo else 1, 1])
    b = np.array(ancla_dst, float) - A @ np.array(ancla_src, float)
    return np.hstack([A, b[:, None]])


def pasar(M, p):
    return M[:, :2] @ np.array(p, float) + M[:, 2]


def piel(lum, mask, M, tam, luzdir=(-.55, -.75), surcos=None, grano=1.0, entera=True):
    """Deforma la mano a su sitio en el sprite y la sombrea: volumen (a partir de la silueta) + la pintura.
    Devuelve (índices, máscara) al tamaño del sprite."""
    W, Hh = tam
    Ms = M.copy(); Ms *= SS
    # detalle de la pintura: paso alto para sacar tendones, nudillos y uñas
    med = np.median(lum[mask > 0])
    l0 = np.where(mask > 0, lum, med).astype(np.float32)
    det = l0 - cv2.GaussianBlur(l0, (0, 0), 14)
    base = cv2.GaussianBlur(l0, (0, 0), 3) - med
    if surcos is not None: det = det - surcos
    w = lambda a, it=cv2.INTER_LINEAR: cv2.warpAffine(a, Ms, (W * SS, Hh * SS), flags=it, borderValue=0)
    mk = (w(mask.astype(np.float32)) > .5).astype(np.uint8)
    if entera:                                                          # fuera motas sueltas del recorte
        nc, lb, st, _ = cv2.connectedComponentsWithStats(mk)
        if nc > 2: mk = (lb == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    det = w(det.astype(np.float32)); base = w(base.astype(np.float32))
    # volumen: la distancia al borde hace de altura; luz de arriba a la izquierda
    dt = cv2.distanceTransform(mk, cv2.DIST_L2, 5)
    r = 5.5 * SS
    alt = np.sqrt(np.clip(dt / r, 0, 1)) * r * 1.15
    alt = cv2.GaussianBlur(alt, (0, 0), 1.2 * SS)
    gx = cv2.Sobel(alt, cv2.CV_32F, 1, 0, ksize=3) / 8.; gy = cv2.Sobel(alt, cv2.CV_32F, 0, 1, ksize=3) / 8.
    lx, ly = luzdir; lz = .55; ln = math.sqrt(lx * lx + ly * ly + lz * lz)
    nz = 1 / np.sqrt(gx * gx + gy * gy + 1)
    lam = (-gx * lx - gy * ly + lz) * nz / ln
    luz = .50 + .50 * (lam - .45) / .55 + 2.6 * grano * det + .9 * base
    luz = cv2.resize(luz, (W, Hh), interpolation=cv2.INTER_AREA)
    mk = (cv2.resize(mk.astype(np.float32), (W, Hh), interpolation=cv2.INTER_AREA) > .5)
    idx = tramar(np.clip((luz - .5) * 1.35 + .5, 0.0, 1.))
    # borde roto: sin contorno; la orilla se pica de negro a trozos y pierde algún píxel
    dentro = cv2.erode(mk.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    orilla = mk & ~dentro
    r = RNG.rand(Hh, W)
    idx[orilla & (r < .28)] = N['negro']
    mk = mk & ~(orilla & (r > .95))
    return np.where(mk, idx, 0).astype(np.uint8), mk


class Lienzo:
    def __init__(s, w, h):
        s.w, s.h = w, h; s.i = np.zeros((h, w), np.uint8)

    def capa(s, idx, mask, contorno=False, solo=None):
        """Pinta una capa encima, con su contorno negro de 1 px (4 vecinos). solo: máscara donde se admite el contorno."""
        mask = mask.astype(bool)
        if contorno:
            d = mask.copy()
            d[1:] |= mask[:-1]; d[:-1] |= mask[1:]; d[:, 1:] |= mask[:, :-1]; d[:, :-1] |= mask[:, 1:]
            d &= ~mask
            if solo is not None: d &= solo
            s.i[d] = N['negro']
        s.i[mask] = idx[mask]

    def px(s, x, y, c):
        x = int(round(x)); y = int(round(y))
        if 0 <= x < s.w and 0 <= y < s.h: s.i[y, x] = N[c] if isinstance(c, str) else c

    def guardar(s, nombre, luz=True):
        a = np.dstack([RGB[s.i], np.where(s.i > 0, 255, 0).astype(np.uint8)])
        Image.fromarray(a, 'RGBA').save(os.path.join(AQUI, 'tex', nombre + '.png'))
        if luz:                                             # capa emisiva: el neón y un halo punteado alrededor
            ne = (s.i == N['neon'])
            cerca = cv2.dilate(ne.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
            yy, xx = np.mgrid[0:s.h, 0:s.w]
            halo = cerca & ~ne & (s.i > 0) & ((xx + yy) % 2 == 0) & (RNG.rand(s.h, s.w) < .55)
            e = np.zeros((s.h, s.w, 4), np.uint8); e[ne | halo, :3] = RGB[N['neon']]; e[ne | halo, 3] = 255
            Image.fromarray(e, 'RGBA').save(os.path.join(AQUI, 'tex', nombre.replace('mn_izq_reloj', 'mn_izq') + '_luz.png'))
        return a


# ---------------------------------------------------------------- manga de malla, correa y hebilla
def manga(L, muneca, direc, ancho0, ancho1, largo, acento='neon', luz_lado=-1):
    """Guantelete: puño ACAMPANADO oscuro con franjas de neón que emiten, y antebrazo de malla detrás."""
    W, Hh = L.w, L.h
    d = np.array(direc, float); d /= np.hypot(*d); n = np.array([-d[1], d[0]])
    yy, xx = np.mgrid[0:Hh, 0:W].astype(np.float32)
    u = (xx - muneca[0]) * d[0] + (yy - muneca[1]) * d[1]            # a lo largo del antebrazo
    v = (xx - muneca[0]) * n[0] + (yy - muneca[1]) * n[1]            # a lo ancho
    L.i[(u >= 5) & (np.abs(v) <= ancho1 + 60)] = 0                   # el antebrazo pintado desaparece bajo el guantelete
    PU = 40.                                                          # largo del puño
    k = np.clip((u - 3) / PU, 0, 1)
    campana = ancho0 + 1 + (ancho1 + 9 - ancho0) * k ** 1.7          # se abre hacia el codo
    brazo = ancho0 + 3 + (ancho1 - ancho0) * np.clip((u - PU) / largo, 0, 1)
    xi = xx.astype(int); yi = yy.astype(int)
    # antebrazo de malla (detrás): anillas en tresbolillo, a dos tintas
    medio = np.maximum(brazo, 1)
    cil = np.sqrt(np.clip(1 - (v / medio) ** 2, 0, 1)); lado = v / medio * luz_lado
    anilla = ((xi % 4 == 0) & (yi % 4 == 0)) | ((xi % 4 == 2) & (yi % 4 == 2))
    lz = .2 + .3 * cil + .3 * lado
    im = np.where(anilla & (lz > .22), np.where(lz > .52, N['hueso'], N['musgo']), N['negro']).astype(np.uint8)
    L.capa(im, (u >= PU) & (np.abs(v) <= brazo))
    # puño acampanado
    dentro = (u >= 3) & (u <= PU + 3) & (np.abs(v) <= campana)
    medio = np.maximum(campana, 1)
    cil = np.sqrt(np.clip(1 - (v / medio) ** 2, 0, 1)); lado = v / medio * luz_lado
    lz = .02 + .22 * cil + .24 * lado
    ip = tramar(np.clip(lz, 0, .44), grano=.02)
    ip[(np.abs(v) > campana - 1.2) & (RNG.rand(Hh, W) < .7)] = N['negro']
    L.capa(ip, dentro)
    # ribete de la boca y del vuelo: hueso picado
    rib = dentro & ((u < 4.4) | (u > PU + 1.6)) & (lado > -.55) & (RNG.rand(Hh, W) < .85)
    L.i[rib] = N['hueso']
    # franjas emisivas, horizontales respecto al brazo
    for f0 in (10, 20, 30):
        fr = dentro & (u >= f0) & (u < f0 + 3.2) & (np.abs(v) <= campana - 2)
        L.i[fr] = N[acento]
    # remaches entre franjas
    for f0, sep in ((16.6, 9), (26.6, 11)):
        rm = dentro & (np.abs(u - f0) < .9) & (np.abs(((v + 100) % sep) - sep / 2) < .9) & (np.abs(v) < campana - 3)
        L.i[rm] = N['hueso']
    return dentro


# ---------------------------------------------------------------- antirreloj
CIFRAS = {'0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001011001111',
          '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010',
          '8': '111101111101111', '9': '111101111001111'}


def texto(L, x, y, s, c):
    """Cifras de 3x5 con coma decimal; deliberadamente diminutas (se adivinan más que se leen)."""
    for ch in s:
        if ch == ',':
            L.px(x, y + 4, c); L.px(x - 1, y + 5, c); x += 2; continue
        g = CIFRAS[ch]
        for k in range(15):
            if g[k] == '1': L.px(x + k % 3, y + k // 3, c)
        x += 4


def ancho_texto(s):
    return sum(2 if ch == ',' else 4 for ch in s) - 1


def antirreloj(L, cx, cy, R):
    """Esfera del antirreloj a tres tintas: caja rayada, esfera de papel picado, numerales fraccionarios mal repartidos."""
    W, Hh = L.w, L.h
    yy, xx = np.mgrid[0:Hh, 0:W].astype(np.float32)
    dx = xx - cx; dy = yy - cy; rr = np.hypot(dx, dy)
    xi = xx.astype(int); yi = yy.astype(int)
    sep = lambda m: (cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (L.i > 0)
    # corona y anilla arriba
    cor = (np.abs(dx) <= 3) & (dy <= -R + 1) & (dy >= -R - 5)
    L.capa(np.where(dx < -1, N['hueso'], N['musgo']).astype(np.uint8), cor)
    L.i[(np.abs(dx) == 4) & (dy <= -R + 1) & (dy >= -R - 5)] = N['negro']
    ani = (np.abs(np.hypot(dx, dy + R + 9) - 4.2) <= 1.3)
    L.capa(np.where(dx + dy + R + 9 < -3, N['hueso'], np.where((xi + yi) % 2 == 0, N['musgo'], N['negro'])).astype(np.uint8), ani)
    # caja: separada de la mano por una sombra negra, no por un contorno de todo el reloj
    disco = rr <= R
    L.i[sep(disco)] = N['negro']
    luzc = .5 - .45 * (dx * .6 + dy * .8) / R
    aro = np.where(luzc > .78, N['hueso'], np.where(luzc > .45, N['musgo'],
                   np.where((xi + yi) % 4 < 2, N['musgo'], N['negro']))).astype(np.uint8)
    aro[rr > R - 1.2] = N['negro']
    L.capa(aro, disco)
    ang = np.arctan2(dy, dx)
    mu = disco & (rr > R - 3.2) & (rr <= R - 1) & ((np.floor(ang * 14 / math.pi) % 2) == 0)
    L.i[mu] = N['negro']
    ri = R - 4.5
    L.i[(rr <= ri + 1) & disco] = N['negro']
    # esfera: papel con sombra del cristal en trama abajo a la derecha y grano
    esf = rr <= ri
    le = .86 - .26 * np.clip((dx * .6 + dy * .8) / ri, -1, 1) - .12 * (rr / ri) ** 3
    ie = tramar(np.clip(le, .5, 1), grano=.012)
    L.i[esf] = ie[esf]
    nums = ['14,2', '3,3', '6', '0,71', '9,4', '11,0', '2,35']
    angs = [-1.02, -.22, .5, 1.3, 2.2, 3.0, -2.3]
    rn = ri - 7.5
    for i, s in enumerate(nums):
        a = angs[i]
        px = cx + math.cos(a) * rn - ancho_texto(s) / 2.; py = cy + math.sin(a) * rn * .92 - 2.5
        x0, y0 = int(round(px)), int(round(py))
        L.i[y0 - 1:y0 + 7, x0 - 1:x0 + ancho_texto(s) + 1][esf[y0 - 1:y0 + 7, x0 - 1:x0 + ancho_texto(s) + 1]] = N['hueso']
        texto(L, x0, y0, s, 'negro')
    L.i[(~esf) & disco & (rr <= ri + 1)] = N['negro']
    for k in range(37):                                      # marcas de minuto desiguales
        t = k * 2 * math.pi / 37 + .11 * math.sin(k * 2.3)
        for q in (0, 1) if k % 5 else (0, 1, 2):
            L.px(cx + math.cos(t) * (ri - 1 - q), cy + math.sin(t) * (ri - 1 - q), 'negro')
    return disco


def cadena(L, x0, y0, x1, y1):
    """Cadena del reloj: cuelga de la anilla y cae fuera del encuadre. Eslabones alternos."""
    W, Hh = L.w, L.h
    n = 90
    for k in range(n + 1):
        t = k / n
        x = x0 + (x1 - x0) * (1 - (1 - t) ** 2.6); y = y0 + (y1 - y0) * t ** 1.5 - 9 * math.sin(math.pi * min(1, t * 2.2))
        xi, yi = int(round(x)), int(round(y)); es = (k // 4) % 2
        for ox in (0, 1):
            for oy in (0, 1):
                if es or ox == oy: L.px(xi + ox, yi + oy, 'hueso' if (es and ox == 0) else 'negro')


# ---------------------------------------------------------------- poses
def fuente_A():
    lum, m = recortar((380, 900, 780, 1290), 7, 11)
    # la lámina pinta seis dedos: se quita el corto de arriba a la derecha (el más largo de ese lado hace de pulgar)
    poli(m, [(548, 398), (640, 400), (745, 470), (738, 505), (690, 503), (640, 488), (600, 470), (566, 452), (548, 432)])
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    return lum, m


def fuente_B():
    return recortar((820, 540, 1199, 790), 3, 9)


def hacer(vista=None):
    hojas = {}
    medidas = {}; anclas = {}
    lumA, mA = fuente_A()
    lumB, mB = fuente_B()

    # --- derecha abierta: mano A girada 180° (dedos arriba, dorso a la vista), estirada para quitarle el escorzo
    W, Hh = 200, 232
    L = Lienzo(W, Hh)
    M = matriz((385, 340), (92, 104), 168, .175, ky=1.42)
    anclas['mn_der_abierta'] = [92, 104]
    idx, mk = piel(lumA, mA, M, (W, Hh))
    mu = pasar(M, (379, 326)); codo = pasar(M, (269, 26)); dr = codo - mu
    L.capa(idx, mk)
    manga(L, mu, dr, 13.5, 20, 60)
    hojas['mn_der_abierta'] = L

    # --- derecha quieta: mano B en espejo, dedos hacia arriba, antebrazo entrando por abajo a la derecha
    W, Hh = 176, 232
    def derecha(mask, ang, dst, surcos=None):
        L = Lienzo(W, Hh)
        M = matriz((310, 255), dst, ang, .235, espejo=True)
        idx, mk = piel(lumB, mask, M, (W, Hh), surcos=surcos)
        mu = pasar(M, (286, 224)); codo = pasar(M, (84, 44)); dr = codo - mu
        dr = dr / np.hypot(*dr); dr = dr * .6 + np.array([.25, .97]) * .4          # el antebrazo cae algo más hacia abajo
        L.capa(idx, mk)
        manga(L, mu, dr, 12.5, 19, 60)
        return L
    hojas['mn_der_quieta'] = derecha(mB, 96, (74, 110)); anclas['mn_der_quieta'] = [74, 110]

    # --- derecha señala: se pliegan dos dedos en nudillos y queda un solo dedo tendido
    m2 = mB.copy()
    poli(m2, [(540, 246), (600, 238), (760, 250), (760, 400), (560, 400), (520, 330), (505, 290)])   # fuera el dedo curvado
    poli(m2, [(535, 196), (520, 150), (600, 60), (700, 80), (690, 150), (600, 178), (566, 192)])     # fuera el dedo de arriba
    sur = np.zeros(lumB.shape, np.float32)
    for c, r in (((530, 178), (36, 27)), ((480, 186), (34, 24)), ((512, 256), (30, 20))):            # nudillos plegados
        cv2.ellipse(m2, c, r, -20, 0, 360, 1, -1)
    for a, b in (((505, 208), (562, 222)), ((500, 168), (512, 204))):
        cv2.line(sur, a, b, .16, 5)
    sur = cv2.GaussianBlur(sur, (0, 0), 1.5)
    m2 = cv2.morphologyEx(m2, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    hojas['mn_der_senala'] = derecha(m2, 74, (74, 116), sur); anclas['mn_der_senala'] = [74, 116]

    # --- izquierda con el antirreloj: mano B sin espejo; el reloj va entre el pulgar y los dedos
    W, Hh = 208, 232
    L = Lienzo(W, Hh)
    M = matriz((310, 255), (106, 118), -96, .235)
    anclas['mn_izq_reloj'] = [106, 118]
    idx, mk = piel(lumB, mB, M, (W, Hh), luzdir=(-.55, -.75))
    mu = pasar(M, (286, 224)); codo = pasar(M, (84, 44)); dr = codo - mu
    dr = dr / np.hypot(*dr); dr = dr * .6 + np.array([-.25, .97]) * .4
    L.capa(idx, mk)
    manga(L, mu, dr, 12.5, 19, 60)
    R = 33
    cx, cy = [int(round(v)) for v in pasar(M, (412, 438))]
    cadena(L, cx + 4, cy - R - 9, cx + R + 15, Hh + 2)
    disco = antirreloj(L, cx, cy, R)
    # encima del reloj: el pulgar (y la yema del dedo curvado), que lo sujetan
    tapa = np.zeros(lumB.shape, np.uint8)
    poli(tapa, [(230, 250), (330, 250), (400, 300), (380, 345), (330, 420), (240, 420), (220, 330)], 1)   # pulgar
    poli(tapa, [(600, 270), (730, 280), (730, 370), (640, 370), (590, 320)], 1)                        # yema
    it, mt = piel(lumB, mB & tapa, M, (W, Hh), entera=False)
    mt &= mk
    it = np.where(mt, idx, 0).astype(np.uint8)
    L.capa(it, mt, contorno=True, solo=disco)
    T = Lienzo(W, Hh); T.capa(it, mt, contorno=True, solo=disco)
    yy, xx = np.mgrid[0:Hh, 0:W]
    T.i[np.hypot(xx - cx, yy - cy) > R - 3] = 0          # la tapa solo hace falta sobre la esfera
    hojas['mn_izq_reloj'] = L; hojas['mn_izq_tapa'] = T
    medidas['reloj'] = {'cx': cx, 'cy': cy, 'r': R - 6}

    info = {}
    for k, L in hojas.items():
        L.guardar(k, luz=(k != 'mn_izq_tapa')); info[k] = [L.w, L.h]
        print('tex/%s.png %dx%d, %d colores' % (k, L.w, L.h, len(np.unique(L.i)) - 1))
    anclas['mn_izq_tapa'] = anclas['mn_izq_reloj']
    # medidas que usa js/manos.js (tabla SPR y RELOJ): si cambian aquí, hay que copiarlas allí
    print('SPR =', json.dumps({k: info[k] + anclas[k] for k in info}))
    print('RELOJ =', json.dumps(medidas['reloj']))
    if vista:
        z = 4; orden = ['mn_izq_reloj', 'mn_izq_tapa', 'mn_der_quieta', 'mn_der_senala', 'mn_der_abierta']
        Wt = sum(hojas[k].w for k in orden) + 8 * (len(orden) + 1); Ht = max(hojas[k].h for k in orden) + 16
        hoja = np.zeros((Ht, Wt, 3), np.uint8); hoja[:] = (150, 140, 120); x = 8
        for k in orden:
            L = hojas[k]; s = hoja[8:8 + L.h, x:x + L.w]; s[L.i > 0] = RGB[L.i][L.i > 0]; x += L.w + 8
        Image.fromarray(hoja).resize((Wt * z, Ht * z), Image.NEAREST).save(vista)


if __name__ == '__main__':
    v = None
    if '--vista' in sys.argv: v = sys.argv[sys.argv.index('--vista') + 1]
    hacer(v)
