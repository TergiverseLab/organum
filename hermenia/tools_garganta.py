#!/usr/bin/env python3
"""Texturas gg_* a partir de las tres fotos de garganta de Mario: recorte, espejo (simetría de mancha de Rorschach,
que además las hace repetibles) y acabado de 16 colores con damero. Uso: python3 tools_garganta.py"""
from PIL import Image, ImageEnhance, ImageOps
U = '/mnt/user-data/uploads/'
A, B, C = [Image.open(U + n + '-image.jpg').convert('RGB') for n in ('1dc1558d', 'd5678672', '2a0e11cd')]
def vga(im, n=16, sat=1.5, con=1.35):
    im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(sat)).enhance(con)
    pal = im.quantize(n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    return im.quantize(palette=pal, dither=Image.Dither.FLOYDSTEINBERG).convert('RGB')
def espejo4(im, lado):                      # baldosa 2x2 espejada: simétrica y sin costuras
    q = im.resize((lado // 2, lado // 2), Image.LANCZOS); t = Image.new('RGB', (lado, lado))
    t.paste(q, (0, 0)); t.paste(ImageOps.mirror(q), (lado // 2, 0)); t.paste(ImageOps.flip(q), (0, lado // 2)); t.paste(ImageOps.flip(ImageOps.mirror(q)), (lado // 2, lado // 2)); return t
def espejo2(im, w, h):                      # media imagen duplicada en espejo vertical (Rorschach)
    m = im.crop((0, 0, im.width // 2, im.height)).resize((w // 2, h), Image.LANCZOS); t = Image.new('RGB', (w, h)); t.paste(m, (0, 0)); t.paste(ImageOps.mirror(m), (w // 2, 0)); return t
def g(n, im): im.save('tex/' + n + '.png'); print(n, im.size)
g('gg_mucosa', vga(espejo4(B.crop((560, 330, 1100, 870)), 256)))
g('gg_velo', vga(espejo4(A.crop((420, 120, 1240, 940)), 256), sat=1.7))
g('gg_lengua', vga(espejo4(B.crop((560, 1330, 1060, 1830)), 256)))
g('gg_lengua_v', vga(espejo4(A.crop((300, 1250, 1100, 2050)), 256), sat=1.8))
g('gg_dientes', vga(espejo4(C.crop((80, 1180, 400, 1500)), 128), sat=1.2, con=1.5))
g('gg_uvula', vga(espejo4(C.crop((640, 900, 1020, 1280)), 128)))
g('gg_boca', vga(espejo2(B.crop((129, 0, 1529, 2212)), 256, 384)))
g('gg_boca_v', vga(espejo2(A.crop((60, 0, 1600, 2212)), 256, 384), sat=1.8))
g('gg_boca_c', vga(espejo2(ImageOps.mirror(C).crop((129, 0, 1529, 2212)), 256, 384)))
