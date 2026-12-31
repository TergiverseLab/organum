// VOZ: enseña el nombre del lugar al entrar y la ficha del ser cuando te acercas.
// Un toque pasa a la línea siguiente: primero hábitat y costumbres, luego el testimonio.
O.voz = {
  ser: null, i: 0, lineas: [],
  lugar: function (zona) {
    var L = O.lore.lugares[zona], el = document.getElementById('lugar');
    if (!L || !(L.nombre || L.frase)) { el.style.opacity = 0; return; }
    el.textContent = ''; var b = document.createElement('div'); b.textContent = L.nombre; el.appendChild(b);
    if (L.frase) { var f = document.createElement('div'); f.style.fontSize = '14px'; f.style.opacity = .8; f.textContent = L.frase; el.appendChild(f); }
    el.style.opacity = 1; clearTimeout(this.tl); this.tl = setTimeout(function () { el.style.opacity = 0; }, 6000);
  },
  mirar: function (s) {
    if (s === this.ser) return; this.ser = s; this.i = 0;
    var el = document.getElementById('voz');
    if (!s) { el.style.display = 'none'; return; }
    var d = s.d, l = [];
    if (d.habitat) l.push(['hábitat', d.habitat]);
    (d.costumbres || []).forEach(function (c) { l.push(['costumbre', c]); });
    (d.testimonio || []).forEach(function (c) { l.push(['dice', c]); });
    if (!l.length) l.push(['', '[ ficha vacía: falta el lore de este ser ]']);
    this.lineas = l; el.style.display = 'block'; this.pintar();
  },
  pintar: function () {
    var el = document.getElementById('voz'), d = this.ser.d, l = this.lineas[this.i];
    el.textContent = '';
    var b = document.createElement('b'); b.textContent = (d.nombre || 'sin nombre') + (l[0] ? ' · ' + l[0] : '');
    var n = document.createElement('i'); n.textContent = this.lineas.length > 1 ? (this.i + 1) + '/' + this.lineas.length : '';
    b.appendChild(n); el.appendChild(b); el.appendChild(document.createTextNode(l[1]));
  },
  toque: function () {
    if (!this.ser || this.lineas.length < 2) return;
    this.i = (this.i + 1) % this.lineas.length; this.pintar();
  }
};
