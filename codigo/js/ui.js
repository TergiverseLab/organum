/* CONVERSAR Y TOCAR COSAS. Un solo botón contextual y un panel. Mientras el panel
   está abierto el rito espera: nadie te mete prisa para hablar. */
O.ui = {
  on: false, near: null, $: id => document.getElementById(id), list: [],
  add(o) { this.list.push(o); }, // { pos, r, label(), use(), if() }
  open() { this.on = true; O.input.k = {}; O.input.mouth = false; O.input.had = false; document.exitPointerLock && document.exitPointerLock(); this.$('talk').hidden = false; },
  close() { if (!this.on) return; this.on = false; this.$('talk').hidden = true; this.$('panel').hidden = true; this.end && this.end(); this.end = null; this.wait = .5; if (!O.touch) O.input.lock(O.cv); },
  // --- diálogo
  talk(tree, who, throat, pos) { this.tree = tree; this.who = who; this.thr = throat; this.pos = pos; this.$('panel').hidden = true; this.$('say').hidden = false; this.open(); this.go('a'); },
  go(k) {
    const n = k && this.tree[k]; if (!n) return this.close(); this.node = n; const w = n.w || this.who.name; this.$('who').textContent = w; this.$('sub2').textContent = n.w ? '' : this.who.sub || ''; this.full = typeof n.t === 'function' ? n.t() : n.t; this.shown = 0; this.skip = false; this.$('txt').textContent = ''; this.$('opts').replaceChildren(); this.babble(this.full, w === 'Lilu' ? O.lines.vLilu : w === 'Peti' ? O.lines.vPeti : w === 'Rata uno' ? O.lines.vR1 : w === 'Rata dos' ? O.lines.vR2 : this.thr); if (n.fx) O.pz.fx(n.fx);
  },
  options() {
    const n = this.node, o = n.o || (n.n ? [['…', n.n]] : [['Adiós.']]); this.$('opts').replaceChildren(...o.map((q, i) => { const b = document.createElement('button'); b.textContent = (O.touch ? '' : i + 1 + '  ') + q[0]; b.onclick = () => this.go(q[1]); return b; })); if (!O.touch) this.$('opts').firstChild.focus({ preventScroll: true });
  },
  // habla de verdad: las vocales de la frase, cantadas por su garganta a toda prisa
  async babble(t, T) {
    if (!T) return; const R = Math.random, id = this.bid = (this.bid || 0) + 1, notes = []; let at = 0, n = 10 + R() * 6; for (const ch of t.toLowerCase()) { const v = O.voices.VOW[ch]; if (v !== undefined) { n = O.clamp(n + (R() * 6 - 3 | 0), 7, 22); notes.push({ t: at, d: .055 + R() * .04, f: 25 * n * (T.up || 1), v }); at += .1; } else at += ch === ' ' ? .035 : /[.,:?]/.test(ch) ? .2 : .012; }
    const b = await O.canon.render(notes, { ...T, att: .012, rel: .03, port: .02, vd: 0 }, .4); if (id !== this.bid || !this.on) return; this.src && this.src.s.stop(); this.src = O.canon.play(b, this.pos, O.audio.now + .02, .7);
  },
  key(c) {
    if (c === 'Escape') return this.close(); if (this.pkey) return this.pkey(c); const m = /^(?:Digit|Numpad)([1-4])$/.exec(c), b = this.$('opts').children; if (this.shown <= this.full.length || !b.length) { if (['Space', 'Enter', 'KeyE'].includes(c)) this.skip = true; return; } if (m && b[m[1] - 1]) b[m[1] - 1].click(); else if (['Space', 'KeyE'].includes(c)) (document.activeElement && document.activeElement.parentNode === this.$('opts') ? document.activeElement : b[0]).click(); else if (c === 'ArrowDown' || c === 'ArrowUp') { const i = [...b].indexOf(document.activeElement); b[(i + (c === 'ArrowDown' ? 1 : b.length - 1)) % b.length].focus(); }
  },
  act() { if (this.near && !this.on) this.near.use(); },
  init() { this.$('pclose').onclick = () => this.close(); this.$('act').onclick = () => this.act(); this.$('say').onclick = e => { if (e.target.tagName !== 'BUTTON') this.skip = true; }; },
  update(dt) {
    if (this.on) { this.$('act').hidden = true; if (!this.$('say').hidden && this.shown <= this.full.length) { const was = Math.min(this.shown, this.full.length - 1); this.shown = this.skip ? this.full.length : was + dt * 34; this.skip = false; this.$('txt').textContent = this.full.slice(0, this.shown); if (was < this.full.length && this.shown >= this.full.length) { this.shown = this.full.length + 2; this.options(); } } this.tick && this.tick(dt); return; }
    this.wait = (this.wait || 0) - dt; const P = O.player, S = O.s; let best = null, bd = 9; if (S.playing && !O.cage.on && !O.rite.turnData && this.wait < 0 && !S.end && S.finale === 0) for (const o of this.list) { if (o.if && !o.if()) continue; const d = Math.hypot(o.pos.x - P.x, o.pos.z - P.z); const f = ((o.pos.x - P.x) * O.fwd.x + (o.pos.z - P.z) * O.fwd.z) / (d || 1); if (d < o.r && f > .45 && d < bd) { bd = d; best = o; } }
    this.near = best; const a = this.$('act'); a.hidden = !best; if (best) { const t = (O.touch ? '' : 'E · ') + best.label(); if (a.textContent !== t) a.textContent = t; }
  }
};
