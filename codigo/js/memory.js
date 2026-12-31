/* MEMORIA: autómata celular de 64x64 que alimenta los glifos de los muros,
   el suelo del retículo y las averías. Se puede ensuciar desde cualquier tecla. */
O.memory = {
  n: 64, acc: 0,
  init() {
    const n = this.n, d = this.d = new Uint8Array(n * n), R = O.rng(77); for (let i = 0; i < d.length; i++) d[i] = R() * 256;
    this.tex = new THREE.DataTexture(d, n, n, THREE.RedFormat); this.tex.wrapS = this.tex.wrapT = THREE.RepeatWrapping; this.tex.needsUpdate = true;
  },
  poke(x, y, v, r = 3) { const n = this.n; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.random() < .7) this.d[((y + j + n) % n) * n + (x + i + n) % n] = v; },
  step() { // cíclico: cada celda es devorada por la que la supera
    const n = this.n, d = this.d, y0 = Math.random() * n | 0; let ch = 0;
    for (let k = 0; k < n * 12; k++) { const x = Math.random() * n | 0, y = (y0 + (Math.random() * 20 | 0)) % n, i = y * n + x, q = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.random() * 4 | 0], j = ((y + q[1] + n) % n) * n + (x + q[0] + n) % n; if (((d[j] - d[i] + 256) % 256) < 110) { d[i] = d[j]; ch++; } }
    this.tex.needsUpdate = true; return ch;
  },
  update(dt) { this.acc += dt; if (this.acc > .12) { this.acc = 0; this.step(); } }
};
