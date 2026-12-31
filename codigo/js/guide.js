/* GUÍA. Lo raro es el juego, no saber qué hacer: una línea dice qué toca,
   un cerco señala dónde, doce marcas cuentan cuánto falta. Se apaga en la pausa. */
O.guide = {
  el: Object.fromEntries(['guide', 'line', 'sub', 'marks', 'mark', 'ring'].map(i => [i, document.getElementById(i)])), v: new THREE.Vector3(), txt: '',
  say(a, b) { if (this.txt === a + b) return; this.txt = a + b; this.el.line.textContent = a; this.el.sub.textContent = b; },
  // cerco sobre el objetivo; si queda fuera de la vista, flecha en el borde
  point(p, k, tag) {
    const m = this.el.mark; if (!p) { m.hidden = true; return; } const c = O.cam, v = this.v.copy(p).applyMatrix4(c.matrixWorldInverse), back = v.z > -.1; v.copy(p).project(c); let x = v.x, y = v.y; if (back) { x = -x; y = -y; }
    const out = back || Math.abs(x) > .86 || Math.abs(y) > .8; if (out) { const s = Math.max(Math.abs(x) / .82, Math.abs(y) / .62, 1e-3); x /= s; y /= s; if (back && Math.abs(y) > .55) { y *= .5; x = Math.sign(x || 1) * .82; } }
    m.hidden = false; m.style.transform = `translate(${(x * .5 + .5) * innerWidth}px,${(-y * .5 + .5) * innerHeight}px)`; m.classList.toggle('out', out); m.style.setProperty('--a', Math.atan2(-y, x) + 'rad'); m.style.setProperty('--q', O.clamp(k) * 360 + 'deg'); this.el.ring.textContent = out ? '' : tag || '';
  },
  update() {
    const S = O.s, R = O.rite, P = O.player, T = R.turnData, C = O.cage, on = S.playing && O.opt.guide && !O.menu.open; this.el.guide.hidden = !on; if (!on) { this.el.mark.hidden = true; return; }
    const act = O.touch ? 'mantén pulsada la boca' : 'mantén espacio', V = (x, y, z) => new THREE.Vector3(x, y, z); let i = '';
    for (let k = 0; k < 12; k++) i += `<i class="${k < S.turn ? 'ok' : k === S.turn && S.finale === 0 ? 'now' : ''}${R.order[k] === 'P' ? ' me' : ''}"></i>`; if (i !== this.last) this.el.marks.innerHTML = this.last = i; this.el.marks.hidden = !!S.end || C.on;
    if (C.on) { // el laberinto
      const F = C.near; this.say(`Cruza la pared que late · ${C.idx} de ${C.goal.length}`, 'Aquí las paredes se atraviesan. ' + (O.touch ? 'Pulgar izquierdo: avanzar y girar.' : 'W y S avanzan, A y D giran.'));
      if (F) { const a = Math.atan2(F.side, F.fw), m = this.el.mark; m.hidden = false; const x = Math.sin(a), y = Math.cos(a); m.style.transform = `translate(${innerWidth / 2 + x * Math.min(innerWidth * .38, 200)}px,${innerHeight * .5 - y * 70}px)`; m.classList.add('out'); m.style.setProperty('--a', Math.atan2(-y, x) + 'rad'); this.el.ring.textContent = ''; } else this.point(null); return;
    }
    if (O.ui.on || O.fin.k) { this.el.guide.hidden = this.el.mark.hidden = true; return; }
    if (O.lim.on) { this.el.marks.hidden = true; this.point(null); if (O.lim.v === 3) this.say('Un cuarto', 'Hay una cama y una persiana. Por los pasillos se vuelve a la iglesia.'); else this.say(`Pasillos · ${O.lim.idx} de ${O.lim.need}`, (O.lim.miss ? 'Es la misma sala. ' : '') + 'Escucha la nota del techo y sal por el pasillo que suena igual.'); return; }
    if (S.end) { const t = { tubo: ['Ahora el órgano eres tú', 'Canta cualquier cosa: ' + act + ' y mueve la mirada. Ellos te repiten.'], eco: ['El órgano quiere aprender de ti', 'Cántale algo: ' + act + ' y mueve la mirada.'], tacet: ['Sal por la puerta', ''] }[S.end]; this.say(...t); this.point(S.end === 'tacet' ? V(0, 2, 38) : null); return; }
    if (S.finale > 0 || R.state === 'tutti') { this.say('Entra en el órgano', 'La puerta está al pie, justo en medio.'); this.point(V(0, 2, S.organZ + 1)); return; }
    if (T) {
      if (T.j >= T.ph.length) { this.say('Eso es. Suelta', ''); this.point(null); return; }
      const n = T.ph[T.j], dp = O.tune.p(n.n) - S.singP; this.say(`Tu turno · nota ${T.j + 1} de ${T.ph.length}`, S.singing ? (Math.abs(dp) < .075 ? 'Ahí. Aguanta.' : dp > 0 ? 'Mira más arriba.' : 'Mira más abajo.') : `Mira al cerco y ${act}.`); this.point(V(n.x, n.y, S.organZ + 1), T.hold / .3, T.j + 1); return;
    }
    if (R.state === undefined) { this.say('Camina hasta el círculo', O.touch ? 'Pulgar izquierdo.' : 'Con W. Mira con el ratón.'); this.point(V(0, 1.4, 5)); return; }
    const pz = O.pz, fal = pz.asked ? ` Encargo: ${pz.luz ? '✓' : '·'} luz ${pz.sueno ? '✓' : '·'} sábana ${pz.sello ? '✓' : '·'} sello.` : '';
    if (P.z > 38.4) { this.point(null); const n = pz.count() === 3; this.say(n ? 'Vuelve con Lilupeti' : 'La plaza', (n ? 'Lo tienes todo.' : 'Alguien espera. Se acerca cuando no miras.') + fal); return; }
    if (R.state === 'libre') { if (pz.atBed && !pz.sueno) { this.say('Quédate quieto', 'No te muevas ni mires a los lados. Que te tomen por colchón.'); this.point(null); return; } this.say('Puedes explorar', 'El rito sigue cuando vuelvas al círculo.' + (fal || (O.plaza.open ? ' La puerta del fondo está abierta.' : ''))); this.point(V(0, 1.4, 1)); return; }
    this.point(null); const next = R.order.indexOf('P', S.turn) - S.turn, q = next === 0 ? 'Luego lo repites tú.' : next === 1 ? 'Después te toca a ti.' : 'Todavía no te toca.';
    if (['inhala', 'piensa', 'preludio'].includes(R.state)) this.say('Escucha al órgano', q); else if (R.state === 'repite') this.say('Un chico lo repite', q); else this.say('Puedes explorar', 'Se puede hablar con los chicos. Las sábanas se atraviesan.');
  }
};
