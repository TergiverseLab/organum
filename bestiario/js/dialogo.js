// DIÁLOGO: árbol de nodos. Cada nodo: { t: texto o función que lo da, al: función al entrar,
// op: lista (o función que la da) de [etiqueta, destino o función] }.
B.dialogo = {
  arbol: null, tono: 90, nodo: null, i: 0, txt: '', reloj: null,
  ir: function (id) {
    var D = this, n = D.arbol[id]; if (!n) return; D.nodo = n; if (n.al) n.al();
    D.txt = typeof n.t === 'function' ? n.t() : n.t; D.i = 0;
    document.getElementById('ops').textContent = ''; clearInterval(D.reloj);
    D.reloj = setInterval(function () {
      D.i += 1; document.getElementById('texto').textContent = D.txt.slice(0, D.i);
      var ch = D.txt[D.i - 1];
      if (D.i % 3 === 0 && ch && ch !== ' ') B.voz.silaba(D.tono * (1 + (Math.random() - .5) * .3), 0, .5, .11);
      if (D.i >= D.txt.length) D.fin();
    }, 34);
  },
  fin: function () {
    var D = this, caja = document.getElementById('ops'), ops = typeof D.nodo.op === 'function' ? D.nodo.op() : D.nodo.op;
    clearInterval(D.reloj); D.i = D.txt.length; document.getElementById('texto').textContent = D.txt; caja.textContent = '';
    ops.forEach(function (o) {
      var b = document.createElement('button'); b.textContent = o[0];
      b.addEventListener('click', function (e) { e.stopPropagation(); if (typeof o[1] === 'function') o[1](); else D.ir(o[1]); });
      caja.appendChild(b);
    });
  },
  saltar: function () { if (this.nodo && this.i < this.txt.length) this.fin(); }
};
