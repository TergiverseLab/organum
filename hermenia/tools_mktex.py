#!/usr/bin/env python3
"""Hace una textura borrosa y saturada a partir de un recorte de una foto de Mario (estilo Lilith Zone).
Uso: python3 tools_mktex.py ORIGEN x0,y0,x1,y1 NOMBRE [--tam 64x64] [--color 1.6] [--contraste 1.15] [--paleta 24] [--tesela] [--alfa-oscuro UMBRAL]
ORIGEN: archivo de /home/claude/src/ref/. El recorte va en fracciones 0..1 de la imagen. Escribe tex/NOMBRE.png.
--tesela la vuelve repetible por espejo (2x2). Los nombres deben llevar tu prefijo (nv_, tz_, ...)."""
import sys,argparse
from PIL import Image,ImageEnhance,ImageOps
ap=argparse.ArgumentParser(); ap.add_argument('origen'); ap.add_argument('caja'); ap.add_argument('nombre'); ap.add_argument('--tam',default='64x64'); ap.add_argument('--color',type=float,default=1.6); ap.add_argument('--contraste',type=float,default=1.15); ap.add_argument('--paleta',type=int,default=24); ap.add_argument('--tesela',action='store_true')
a=ap.parse_args(); im=Image.open('/home/claude/src/ref/'+a.origen).convert('RGB'); W,H=im.size; x0,y0,x1,y1=map(float,a.caja.split(','))
im=im.crop((int(x0*W),int(y0*H),int(x1*W),int(y1*H))); w,h=map(int,a.tam.split('x')); im=im.resize((w,h),Image.BOX)
im=ImageEnhance.Color(im).enhance(a.color); im=ImageEnhance.Contrast(im).enhance(a.contraste)
if a.tesela:
    t=Image.new('RGB',(w*2,h*2)); t.paste(im,(0,0)); t.paste(ImageOps.mirror(im),(w,0)); t.paste(ImageOps.flip(im),(0,h)); t.paste(ImageOps.flip(ImageOps.mirror(im)),(w,h)); im=t
im=im.quantize(a.paleta,dither=Image.FLOYDSTEINBERG).convert('RGB'); im.save('/home/claude/out/repo/hermenia/tex/'+a.nombre+'.png'); print('tex/'+a.nombre+'.png',im.size)
