/* PENSAMIENTO ESCRITO. Se traduce solo en la medida en que has aprendido a
   repetir; lo que no entiendes queda en katakana. Quedarse quieto descifra. */
O.text = {
  cv: document.createElement('canvas'), cur: null, acc: 9, KANA: 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン',
  init() { this.g = this.cv.getContext('2d', { willReadFrequently: false }); this.tex = new THREE.CanvasTexture(this.cv); this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.tex.generateMipmaps = false; },
  size(w, h) { this.w = w; this.h = h; this.cv.width = w; this.cv.height = h; this.tex.dispose(); this.acc = 9; },
  say(t, dur, know) { this.cur = { t, end: O.s.t + dur, born: O.s.t, know, seed: Math.random() * 99 | 0 }; },
  glyph: null, // avería en pantalla que se puede tocar
  update(dt) {
    this.acc += dt; if (this.acc < .11) return; this.acc = 0; const g = this.g, { w, h } = this, S = O.s;
    if (this.cur && S.t > this.cur.end) this.cur = null; const busy = this.cur || this.glyph || O.cage.on; if (!busy && !this.dirty) return; this.dirty = !!busy;
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const put = (s, x, y, px) => { g.font = `${px}px DotGothic16, monospace`; g.lineWidth = 5; g.strokeStyle = '#0f0'; g.strokeText(s, x, y); g.fillStyle = '#ff0'; g.fillText(s, x, y); };
    if (this.cur) {
      const c = this.cur, know = O.opt.plain ? 1 : Math.max(c.know ?? O.rite.know, S.still * .9), px = w > h ? 18 : 17; g.font = `${px}px DotGothic16, monospace`;
      const shown = [...c.t].slice(0, Math.ceil((S.t - c.born) * 16)).map((ch, i) => { if (/[ .,:¿?¡!]/.test(ch)) return ch; const r = O.rng(c.seed * 131 + i)(); if (r < know) return ch; return this.KANA[(r * 997 + Math.floor(S.t * (r > .8 ? 9 : 1.3))) % 46 | 0]; }).join('');
      const max = Math.min(w - 30, 460), lines = []; let l = ''; shown.split(' ').forEach(k => { if (g.measureText(l + ' ' + k).width > max) { lines.push(l); l = k; } else l = l ? l + ' ' + k : k; }); lines.push(l);
      const y0 = h * (w > h ? .8 : .69) - lines.length * px * .65; lines.forEach((s, i) => put(s, w / 2 | 0, y0 + i * px * 1.35 | 0, px));
    }
    if (O.cage.on) { // la fórmula: huecos por llenar, átomos enlazados
      const C = O.cage, n = C.goal.length, sp = Math.min(46, w / (n + 1)), y = h * (w > h ? .24 : .2) + 14; const pos = C.goal.map((t, i) => [w / 2 + (i - (n - 1) / 2) * sp, y + (i % 2 ? 13 : -9) + Math.sin(S.t * 2 + i) * 2]);
      for (const [lw, st] of [[7, '#0f0'], [1.6, '#ff0']]) { g.lineWidth = lw; g.strokeStyle = st; pos.forEach((p, i) => { const r = 5 + C.goal[i] * 1.5; if (i && i < C.idx) { g.beginPath(); g.moveTo(...pos[i - 1]); g.lineTo(...p); g.stroke(); } g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.stroke(); if (st === '#ff0') { if (i < C.idx) { g.fillStyle = '#ff0'; g.beginPath(); g.arc(p[0], p[1], r - 2, 0, 7); g.fill(); } else for (let k = 0; k < C.goal[i]; k++) { const a = k / C.goal[i] * 6.28 + S.t; g.fillStyle = '#ff0'; g.fillRect(p[0] + Math.cos(a) * (r + 4) - 1, p[1] + Math.sin(a) * (r + 4) - 1, 2, 2); } } }); }
    }
    if (this.glyph) put(this.glyph.c, this.glyph.x * w | 0, this.glyph.y * h | 0, 24);
    this.tex.needsUpdate = true;
  }
};
