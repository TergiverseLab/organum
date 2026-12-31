/* CUERPO DEL JUGADOR. Mirar es afinar: la altura de la mirada es la altura de
   la voz, su lateralidad es la vocal. Táctil, ratón y teclado, o mando. */
O.player = { x: 0, z: 33.5, yaw: 0, pitch: .06, vx: 0, vz: 0, bob: 0, step: 0 };
O.input = {
  k: {}, stick: { x: 0, y: 0 }, mouth: false, turnQ: 0, idle: 0, look(dx, dy) {
    const s = O.opt.sens * (O.touch ? .0042 : .0021); if (O.cage.on) { this.drag = (this.drag || 0) + dx; if (Math.abs(this.drag) > 46) { this.turnQ = Math.sign(this.drag); this.drag = 0; } return; }
    const P = O.player; P.yaw -= dx * s; P.pitch = O.clamp(P.pitch - dy * s * (O.opt.inv ? -1 : 1), -1.35, 1.4); this.idle = 0; this.moved = (this.moved || 0) + Math.abs(dx) + Math.abs(dy);
  },
  turn() { const t = this.turnQ; this.turnQ = 0; return t; },
  move() { const k = this.k, g = this.pad || { x: 0, y: 0 }; return { x: O.clamp((k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + this.stick.x + g.x, -1, 1), y: O.clamp((k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) - this.stick.y + g.y, -1, 1) }; },
  init(cv) {
    const $ = id => document.getElementById(id), mb = $('mouth'), st = $('stick'), kn = $('knob'); let L = null, R = null, M = null;
    const setM = v => { this.mouth = v; mb.classList.toggle('on', v); };
    addEventListener('keydown', e => { if (!O.s.playing) return; if (!O.ui.on && (e.code === 'Escape' || e.code === 'KeyP')) { O.menu.toggle(); return; } if (O.menu.open) return; if (O.ui.on) { if (!(e.target.type === 'range' && e.code.startsWith('Arrow'))) { e.preventDefault(); if (!e.repeat || /Key[AD]/.test(e.code)) O.ui.key(e.code); } return; } if (e.code === 'KeyE') { O.ui.act(); return; } if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); if (!e.repeat) { this.k[e.code] = true; if (e.code === 'Space') setM(true); else if (/^(Key[^WASD]|Digit)/.test(e.code)) O.poke.key(e.code); } });
    addEventListener('keyup', e => { this.k[e.code] = false; if (e.code === 'Space') setM(false); }); addEventListener('blur', () => { this.k = {}; setM(false); });
    // ratón
    cv.addEventListener('mousedown', e => { if (O.touch || !O.s.playing || O.menu.open || O.ui.on) return; if (document.pointerLockElement) setM(true); else { this.free = [e.clientX, e.clientY]; if (e.button === 2) setM(true); this.lock(cv); } });
    addEventListener('mouseup', () => { setM(false); this.free = null; }); addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('mousemove', e => { if (O.touch || O.menu.open || O.ui.on) return; if (document.pointerLockElement) this.look(e.movementX, e.movementY); else if (this.free) this.look(e.movementX, e.movementY); });
    document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) { this.had = true; this.free = null; } else if (this.had && O.s.playing && !O.menu.open) O.menu.toggle(true); });
    // táctil: izquierda anda, derecha mira, la boca canta y mira a la vez
    const down = (e, mouth) => { if (e.pointerType !== 'touch' || !O.s.playing || O.menu.open || O.ui.on) return; e.preventDefault(); if (!mouth && O.poke.touch(e.clientX / innerWidth, e.clientY / innerHeight)) return;
      if (mouth) { M = { id: e.pointerId, x: e.clientX, y: e.clientY }; setM(true); mb.setPointerCapture(e.pointerId); } else if (e.clientX < innerWidth * .45 && !L) { L = { id: e.pointerId, x: e.clientX, y: e.clientY }; st.style.cssText = `display:block;left:${e.clientX}px;top:${e.clientY}px`; kn.style.transform = ''; } else if (!R) R = { id: e.pointerId, x: e.clientX, y: e.clientY }; };
    cv.addEventListener('pointerdown', e => down(e, false)); mb.addEventListener('pointerdown', e => down(e, true));
    addEventListener('pointermove', e => { if (L && e.pointerId === L.id) { let dx = e.clientX - L.x, dy = e.clientY - L.y; const l = Math.hypot(dx, dy), m = 46; if (l > m) { dx *= m / l; dy *= m / l; } this.stick.x = dx / m; this.stick.y = dy / m; kn.style.transform = `translate(${dx}px,${dy}px)`; } else for (const q of [R, M]) if (q && e.pointerId === q.id) { this.look(e.clientX - q.x, e.clientY - q.y); q.x = e.clientX; q.y = e.clientY; } });
    const up = e => { if (L && e.pointerId === L.id) { L = null; this.stick.x = this.stick.y = 0; st.style.display = 'none'; } if (R && e.pointerId === R.id) R = null; if (M && e.pointerId === M.id) { M = null; setM(false); } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  },
  lock(cv) { try { const p = cv.requestPointerLock && cv.requestPointerLock(); p && p.catch && p.catch(() => {}); } catch (e) {} },
  gamepad(dt) {
    let g; try { g = [...(navigator.getGamepads() || [])].find(Boolean); } catch (e) {} if (!g) return; const z = v => Math.abs(v) < .16 ? 0 : v;
    this.pad = { x: z(g.axes[0] || 0), y: -z(g.axes[1] || 0) }; const lx = z(g.axes[2] || 0), ly = z(g.axes[3] || 0); if (!O.cage.on && (lx || ly)) { O.player.yaw -= lx * dt * 2.2 * O.opt.sens; O.player.pitch = O.clamp(O.player.pitch - ly * dt * 1.6 * O.opt.sens, -1.35, 1.4); this.idle = 0; }
    const m = [0, 6, 7].some(b => g.buttons[b] && g.buttons[b].pressed); if (m !== this.pm) { this.pm = m; this.mouth = m; } const s = g.buttons[9] && g.buttons[9].pressed; if (s && !this.ps) O.menu.toggle(); this.ps = s;
    [2, 3, 4, 5].forEach(b => { const p = g.buttons[b] && g.buttons[b].pressed; this['b' + b] !== p && p && (b === 3 ? (O.ui.on ? O.ui.key('KeyE') : O.ui.act()) : O.poke.key('Key' + 'QEZXRT'[b])); this['b' + b] = p; });
  },
  update(dt) {
    this.gamepad(dt); const P = O.player, S = O.s, m = O.cage.on || O.ui.on || S.end === 'tubo' || (S.end && O.fin.k && S.end !== 'seis') ? { x: 0, y: 0 } : this.move(), sp = 3.1, sn = Math.sin(P.yaw), cs = Math.cos(P.yaw);
    P.vx = O.damp(P.vx, (-sn * m.y + cs * m.x) * sp, 7, dt); P.vz = O.damp(P.vz, (-cs * m.y - sn * m.x) * sp, 7, dt); const v = Math.hypot(P.vx, P.vz); const ox = P.x, oz = P.z; P.x += P.vx * dt; P.z += P.vz * dt;
    if (O.lim.on) { if (!O.fin.k) O.lim.clamp(P, ox, oz); } else {
    // cuerpo contra hormigón
    const out = P.z > 40.2; P.x = O.clamp(P.x, -13.2, 13.2); if (P.z > 36.9 && P.z < 40.2 && Math.abs(P.x) > 1.25) { if (oz <= 37 || oz >= 40.1) P.z = oz; else P.x = Math.sign(P.x) * 1.25; } if (O.plaza.open) for (const [cx, cz, r] of [[-6, 55, 2.9], [5, 60, .4]]) { const dx = P.x - cx, dz = P.z - cz, d = Math.hypot(dx, dz) || 1; if (d < r) { P.x = cx + dx / d * r; P.z = cz + dz / d * r; } } P.z = O.clamp(P.z, S.organZ + (S.finale > .6 && Math.abs(P.x) < 1.4 ? .4 : 3.6), S.end === 'tacet' ? 44 : O.plaza.open ? 65 : 36.8);
    for (let z = -44; z <= 36; z += 8) for (const s of [-10, 10]) { const dx = P.x - s, dz = P.z - z, d = Math.hypot(dx, dz); if (d < 1.75) { P.x = s + dx / d * 1.75; P.z = z + dz / d * 1.75; } }
    O.kids.list.forEach(k => { const dx = P.x - k.pos.x, dz = P.z - k.pos.z, d = Math.hypot(dx, dz) || 1; if (d < .62) { P.x = k.pos.x + dx / d * .62; P.z = k.pos.z + dz / d * .62; } }); }
    P.step += v * dt; if (P.step > 1.45) { P.step = 0; O.audio.ready && O.voices.step(); } P.bob += v * dt * 2.17;
    this.idle += dt; if (v > .25 || S.singing || O.cage.on || !S.playing) this.idle = 0; S.still = O.damp(S.still, this.idle > 2.2 ? 1 : 0, this.idle > 2.2 ? .38 : 5, dt);
    S.wall = O.lim.on ? .1 : P.z > 38.4 ? .3 : O.smooth(7.5, 12.5, Math.abs(P.x)) * (O.cage.on || O.pz.muted ? 0 : 1);
    const c = O.cam; if (S.end === 'tubo') c.position.set(0, 10.8, S.organZ + 3); else c.position.set(P.x, 1.6 + Math.sin(P.bob * 2) * .035 + Math.sin(S.t * .9) * .012, P.z);
    c.rotation.set(P.pitch, P.yaw, Math.sin(P.bob) * .006 + (S.roll || 0), 'YXZ'); O.fwd.set(0, 0, -1).applyEuler(c.rotation);
    // la mirada cae sobre un tubo: altura -> parcial, lado -> vocal
    const f = O.fwd; let y, x; if (S.end !== 'tubo' && f.z < -.12) { const t = (S.organZ + 1 - c.position.z) / f.z; y = c.position.y + f.y * t; x = c.position.x + f.x * t; } else { y = O.organ.y((P.pitch + .25) / 1.1); x = Math.sin(P.yaw * 2) * 9; }
    let p = O.organ.p(y); if (S.flip) p = 1 - p; S.gx = x; S.gy = O.organ.y(p); S.singP = p; S.singN = O.tune.magnet(p); S.singV = O.clamp(x / 18 + .5);
    S.singing = this.mouth && S.playing && !O.menu.open && !O.ui.on && !O.fin.k; S.singAmp = O.damp(S.singAmp, S.singing ? 1 : 0, S.singing ? 9 : 6, dt);
    const to = S.organZ - c.position.z, h = Math.hypot(f.x, f.z) || 1, dot = (f.x * -c.position.x + f.z * to) / (h * Math.hypot(c.position.x, to)); S.facing = O.damp(S.facing, S.end === 'tubo' ? 1 : O.smooth(-.25, .1, dot), 5, dt);
  }
};
