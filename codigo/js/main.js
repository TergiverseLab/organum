/* ARRANQUE Y BUCLE */
O.opt = { vol: .9, sens: 1, plain: false, guide: true, inv: false, grande: false, oido: .075, res: 300, grain: 1, soft: O.calm, ...(O.save.get().opt || {}) };
O.fwd = new THREE.Vector3(0, 0, -1);
O.menu = {
  open: false, $: id => document.getElementById(id),
  toggle(v) { if (!O.s.playing) return; this.open = v ?? !this.open; this.$('menu').hidden = !this.open; const c = O.audio.ctx; if (this.open) { document.exitPointerLock && document.exitPointerLock(); c.suspend(); this.$('go').focus(); } else { c.resume(); if (!O.touch) O.input.lock(O.cv); } },
  again() { this.$('again').hidden = false; },
  init() {
    const $ = this.$, bind = (id, k, f) => { const e = $(id), c = e.type === 'checkbox'; e[c ? 'checked' : 'value'] = O.opt[k]; e.addEventListener('input', () => { O.opt[k] = c ? e.checked : +e.value; O.save.set({ opt: O.opt }); f && f(); }); };
    bind('vol', 'vol', () => O.audio.ready && O.audio.to(O.audio.out.gain, O.opt.vol, .05)); bind('sens', 'sens'); bind('plain', 'plain'); bind('guia', 'guide'); bind('inv', 'inv'); bind('grano', 'grain'); bind('oido', 'oido'); bind('res', 'res'); const big = () => document.body.classList.toggle('grande', O.opt.grande); bind('grande', 'grande', big); big(); const n = O.fin.count(); $('vistos').textContent = n ? `Finales vistos: ${n} de 7` : 'Siete finales'; $('finx').onclick = () => location.reload(); bind('soft', 'soft', () => O.calm = O.opt.soft); O.calm = O.opt.soft;
    $('go').onclick = () => this.toggle(false); $('pause').onclick = () => this.toggle(true); $('again').onclick = $('re').onclick = () => location.reload();
  }
};
{
  const S = O.s, cv = O.cv = document.getElementById('c'), r = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.autoClear = true; r.setClearColor(0, 1); THREE.ColorManagement.enabled = false; r.outputColorSpace = THREE.LinearSRGBColorSpace;
  O.renderer = r; O.cam = new THREE.PerspectiveCamera(75, 1, .05, 200); O.memory.init(); O.world.init(); O.kids.init(O.world.scene); O.sheets.init(O.world.scene); O.post.init(r); O.cage.init(); O.plaza.init(O.world.scene); O.pz.init(O.world.scene); O.lim.init(); O.ui.init(); O.text.init(); O.input.init(cv); O.menu.init(); S.crush = 1; let q = 1;
  const size = O.resize = () => { const W = innerWidth, H = innerHeight, D = window.devicePixelRatio || 1, k = D / Math.max(1, Math.round(D * Math.min(W, H) / (O.touch ? Math.min(236, O.opt.res) : O.opt.res))) / S.crush * q, w = Math.max(64, Math.round(W * k)), h = Math.max(64, Math.round(H * k)); if (w === size.w && h === size.h) return; size.w = w; size.h = h; r.setSize(w, h, false); O.post.size(w, h); O.text.size(w, h); O.cage.u.uRes.value.set(w, h); O.world.U.uSnap.value.set(w * .42, h * .42); O.cam.aspect = W / H; O.fov0 = W < H ? 84 : 70; };
  size(); addEventListener('resize', size);

  const visuals = dt => {
    const U = O.world.U, now = O.audio.now, F = O.fx, notes = U.uNote.value; let j = 0, amp = 0, pit = 0; F.live = F.live.filter(l => now < l.t + l.n.d + .6);
    for (const l of F.live) { const a = now - l.t; if (a < 0 || j > 5) continue; const e = Math.min(1, a / .09) * (a > l.n.d ? Math.exp(-(a - l.n.d) * 6) : 1); notes[j++].set(l.x, l.y, e, 0); amp = Math.max(amp, e); pit += e * O.organ.p(l.y); if (l.n.n) { const n = l.n.n, m = U.uMode.value; m.x = O.damp(m.x, 1 + n % 5 + S.turn * .1, 6, dt); m.y = O.damp(m.y, 2 + (n * 3) % 7 + S.turn * .15, 6, dt); } }
    S.organAmp = amp; if (j) F.pitch[0] = pit / j; const T = O.rite.turnData; // el tubo que falta tiembla cuando dudas
    if (T && T.j < T.ph.length) { const n = T.ph[T.j]; notes[j++].set(n.x, n.y, (.5 + .3 * Math.sin(S.t * 9)) + O.rite.near * S.singAmp * .8, 0); } while (j < 8) notes[j++].set(0, -99, 0, 0);
    U.uGaze.value.set(S.gx, S.gy, S.singAmp * .95 + (T || O.rite.free ? .1 : 0), 0); const m = U.uMode.value; m.z = O.damp(m.z, 1 + S.singN / 5, 4, dt); m.w = O.damp(m.w, 2 + S.singN / 3.2, 4, dt); U.uDust.value.set(O.damp(U.uDust.value.x, Math.max(amp, .16), amp > .3 ? 8 : .6, dt), S.singAmp);
    // frentes de onda
    const kid = O.kids.list.reduce((a, k) => Math.max(a, k.live || 0), 0), who = O.rite.singer && O.rite.singer.who; if (who) U.uSrc.value[1].set(who.pos.x, 1.4, who.pos.z); if (j) U.uSrc.value[0].set(0, 6 + 10 * F.pitch[0], S.organZ + 3); U.uSrc.value[2].copy(O.cam.position); U.uSrc.value[3].set(Math.sign(O.player.x || 1) * 17, 2, O.player.z);
    const lay = O.canon.layers.reduce((a, l) => a + (l.level || 0), 0) / Math.max(3, O.canon.layers.length); const A = [Math.max(amp, lay * .5, S.breath * .3 * Math.random()), kid * .8, S.singAmp * .75, 0]; F.pulses[3] *= Math.exp(-dt * 9); A[3] = F.pulses[3]; F.pitch[2] = S.singP;
    const d = O.world.hist.image.data, c1 = Math.floor(S.t * 60); for (let c = Math.max(F.col || 0, c1 - 200); c <= c1; c++) for (let i = 0; i < 4; i++) { const o = (i * 256 + (c & 255)) * 4; d[o] = O.clamp(A[i]) * 255; d[o + 1] = O.clamp(F.pitch[i]) * 255; } F.col = c1; O.world.hist.needsUpdate = true;
    U.uT.value = S.t % 4096; U.uCam.value.copy(O.cam.position); U.uBreath.value = S.breath; U.uStill.value = S.still; U.uLoud.value = S.loud; U.uAura.value = O.lerp(.3, .75, S.still); O.world.fan.rotation.z += dt * (.35 + S.wall * 2 + S.finale * 5);
  };
  let last = performance.now(), slow = 0, frames = 0; const bar = document.getElementById('scope');
  const loop = O.loop = t => {
    if (!O.manual) requestAnimationFrame(loop); const raw = (t - last) / 1000; if (!O.manual && raw < (O.touch ? .031 : .0155)) return; last = t; /* 30 imágenes por segundo en el móvil */ const dt = S.dt = O.clamp(raw, .001, .1); if (O.menu.open) return; S.t += dt;
    if (S.playing && frames++ > 60) { slow = O.damp(slow, raw > (O.touch ? .043 : .026) ? 1 : 0, .8, dt); if (slow > .6 && q > .5) { q *= .8; slow = 0; frames = 20; } } // se adapta al aparato
    size(); if (O.audio.ready) { S.loud = O.damp(S.loud, O.clamp(O.audio.read() * 1.5), 14, dt); }
    S.glitch = Math.max(0, S.glitch - dt * .75); O.input.update(dt); O.poke.update(dt); O.cam.fov = O.damp(O.cam.fov, O.fov0 - (S.fovT || 0) + S.finale * 14 + S.breath * -5, 3, dt); O.cam.updateProjectionMatrix(); O.cam.updateMatrixWorld();
    if (O.audio.ready) { O.audio.listen(O.cam.position, O.fwd); if (S.playing) { O.rite.update(dt); O.canon.update(dt); O.room.update(dt); O.cage.update(dt); O.lim.update(dt); O.plaza.update(dt); O.pz.update(dt); O.fin.update(dt); O.ui.update(dt); } }
    O.organ.update(dt); O.kids.update(dt); O.sheets.update(dt); O.memory.update(dt); visuals(dt); O.text.update(dt); O.guide.update(dt);
    const mx = Math.max(O.cage.mix > .004 ? O.cage.mix * 1.04 : 0, S.end ? 0 : O.cage.bleed); O.post.acc.uniforms.uMix.value = mx;
    if (O.cage.mix < .97) { r.setRenderTarget(O.post.A); r.clear(); r.render(O.lim.on ? O.lim.scene : O.world.scene, O.cam); } if (O.cage.mix > .01) { r.setRenderTarget(O.post.B); r.render(O.cage.scene, O.cage.cam); } O.post.run();
  };
  requestAnimationFrame(loop);

  const go = document.getElementById('enter'); go.disabled = false; go.textContent = 'entrar';
  go.addEventListener('click', async () => {
    if (S.playing || go.disabled) return; go.disabled = true; go.textContent = 'afinando a 50 Hz'; if (!O.touch) O.input.lock(cv);
    const c = O.audio; try { await document.fonts.load('17px DotGothic16', 'AÉÑ¿アイウ'); } catch (e) {} await new Promise(f => setTimeout(f, 60)); await c.init(); O.room.init(); O.mouth.init(); O.sheets.sound(); c.to(c.out.gain, O.opt.vol, 1.4);
    document.body.classList.add('in'); S.playing = true; S.glitch = .8; O.player.yaw = 0; O.rite.start(); O.voices.slam(c.now + .4, .9);
  });
  document.addEventListener('visibilitychange', () => { if (S.playing && document.hidden && !O.menu.open) O.menu.toggle(true); });
}
