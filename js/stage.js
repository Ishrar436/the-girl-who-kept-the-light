/* The stage: everything later chapters share. Words on screen, walking, the camera, and the drawing loop. */
G.makeStage = o => {
  const { V, U, ss } = G, $ = s => document.querySelector(s), body = document.body, canvas = $('#view'), begin = $('#begin');
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, .1, 2000), film = new G.Film(r), C = G.makeControls(canvas); G.view = C;
  const S = { scene, cam, r, C, mode: 'title', t: 0, moved: 0, riding: false, tall: false, calm: matchMedia('(prefers-reduced-motion:reduce)').matches, vel: V(), far: 1 };
  let dpr = Math.min(devicePixelRatio || 1, G.low ? 1.6 : 1.75), W, H;
  const size = () => { W = innerWidth; H = innerHeight; S.tall = W < H; r.setPixelRatio(dpr); r.setSize(W, H, false); film.size(W * dpr, H * dpr); cam.aspect = W / H; cam.fov = S.tall ? 60 : 46; cam.updateProjectionMatrix(); if (S.sparks) S.sparks.o.material.uniforms.px.value = H * dpr * .9; if (S.mirror) S.mirror.size(W * dpr, H * dpr) };
  S.breath = s => new Promise(q => { begin.textContent = s; requestAnimationFrame(() => setTimeout(q, 0)) });

  /* words */
  const say = $('#say'), hint = $('#hint'); let queue = [], until = 0, later = [];
  S.tell = (s, now) => { if (now) { queue = []; until = Math.min(until, say.classList.contains('on') ? 0 : until) } queue.push(s) };
  const talk = t => { if (t < until) return; if (say.classList.contains('on')) { say.classList.remove('on'); until = t + .65; return } const s = queue.shift(); if (!s) return; say.textContent = s; say.classList.add('on'); until = t + 2.8 + s.length * .044 };
  S.tip = s => { hint.classList.toggle('on', !!s); if (s) hint.textContent = s }; S.after = (d, f) => later.push([S.t + d, f]);
  S.film = on => { body.classList.toggle('film', on); S.mode = on ? 'film' : 'play'; if (on) { S.tip(''); C.letGo() } };

  /* walking, sliding along bridges and walls */
  S.walk = dt => { const g = S.girl, [ix, iy] = S.mode === 'play' && !S.still ? C.walk() : [0, 0], s = Math.sin(C.yaw), c = Math.cos(C.yaw), k = Math.min(1, dt * 9), v = S.vel; S.push = Math.hypot(ix, iy); if (S.riding) return; v.x += ((ix * c - iy * s) * 5.6 * (S.pace ?? 1) - v.x) * k; v.z += ((-ix * s - iy * c) * 5.6 * (S.pace ?? 1) - v.z) * k;
    const x = g.pos.x, z = g.pos.z, nx = x + v.x * dt, nz = z + v.z * dt, ok = o.free; if (ok(nx, nz)) { g.pos.x = nx; g.pos.z = nz } else { const q = o.slide && o.slide(nx, nz); if (q && ok(q[0], q[1])) { g.pos.x = q[0]; g.pos.z = q[1] } else { let done = false; for (const a of [.35, -.35, .7, -.7, 1.05, -1.05, 1.4, -1.4]) { const s = Math.sin(a), c = Math.cos(a), k = Math.max(.35, c), X = x + (v.x * c - v.z * s) * dt * k, Z = z + (v.x * s + v.z * c) * dt * k; if (ok(X, Z)) { g.pos.x = X; g.pos.z = Z; done = true; break } } if (!done) v.multiplyScalar(.3) } }
    g.speed = Math.hypot(v.x, v.z); if (g.speed > .4) g.face = Math.atan2(v.x, v.z); g.pos.y += (G.ground(g.pos.x, g.pos.z) - g.pos.y) * Math.min(1, dt * 14); if (S.mode === 'play') S.moved += g.speed * dt };

  /* the camera follows her, and never goes through the ground, a roof or a tree */
  let room = 7, blend = 0; const eye = V(), shot = V(), aim = V(), shot0 = V(), aim0 = V();
  const view = dt => { const G0 = S.girl.pos; let p, q; if (S.mode !== 'play' || S.fix) [p, q] = o.shot(S.mode, S.t, dt); else { const hard = S.now; if (hard) { S.now = false; blend = 1; room = 7 }
      const far = (S.tall ? 8.6 : 7.4) * S.far * C.zoom, low = Math.max(C.pitch, -.03), cp = Math.cos(low), sy = Math.sin(C.yaw), cy = Math.cos(C.yaw), dir = V(sy * cp, Math.sin(low), cy * cp), cv = Math.cos(C.pitch), look = V(sy * cv, Math.sin(C.pitch), cy * cv); eye.lerp(V(G0.x, G0.y + .92 + 1.38 * Math.min(1, room / 7), G0.z), blend && !hard ? 1 - Math.exp(-dt * 11) : 1); let d = far; const s = V(); for (let l = .7; l < far; l += .3) if (o.solid(s.copy(eye).addScaledVector(dir, l))) { d = Math.max(.75, l - .45); break }
      room += (d - room) * (1 - Math.exp(-dt * (d < room ? 16 : 3.2))); p = eye.clone().addScaledVector(dir, room); p.y = Math.max(p.y, G.land(p.x, p.z) + 1.1, .75); q = p.clone().addScaledVector(look, -10); S.girl.show(room > 1.35) }
    if (S.mode === 'play') { if (!blend) { shot0.copy(shot); aim0.copy(aim) } blend = Math.min(1, blend + dt / 2.4); const e = ss(0, 1, blend); shot.copy(shot0).lerp(p, e); aim.copy(aim0).lerp(q, e) } else { if (blend) S.girl.show(true); blend = 0; const k = S.mode === 'title' || S.snap ? 1 : 1 - Math.exp(-dt * .7); shot.lerp(p, k); aim.lerp(q, k) } cam.position.copy(shot); cam.lookAt(aim); if (S.roll) cam.rotateZ(S.roll); cam.updateMatrixWorld() };

  const step = dt => { const t = S.t += dt; U.uTime.value = t; C.only = !!o.look && S.mode === 'film'; C.active = S.mode === 'play' || C.only; C.step(dt); for (const q of later.filter(q => q[0] <= t)) { later.splice(later.indexOf(q), 1); q[1]() } o.step(dt, t); view(dt); if (S.mode !== 'title') talk(t) };
  const draw = () => { if (S.mirror) S.mirror.draw(r, scene, cam); film.render(scene, cam) };
  let last = 0, slow = 0, seen = 0; const frame = now => { const raw = (now - last) / 1000 || .016; last = now; step(Math.min(.05, raw)); draw(); if (raw < .25 && !document.hidden) { slow += raw; if (++seen === 70) { if (slow / 70 > .037 && dpr > .85) { dpr = Math.max(.8, dpr * .82); size() } seen = slow = 0 } } if (!G.paused) requestAnimationFrame(frame) };

  requestAnimationFrame(() => setTimeout(async () => { try { await o.build(S); size(); addEventListener('resize', size); r.compile(scene, cam); step(.016); draw(); begin.disabled = false; begin.textContent = 'Begin'; requestAnimationFrame(frame) } catch (e) { begin.textContent = 'This device could not open this chapter'; console.error(e) } }, 60));
  begin.onclick = () => { $('#title').classList.add('gone'); begin.blur(); G.sound.start(); S.mode = 'play'; body.classList.add('play'); until = S.t + 1.4; o.begin(); S.after(2.6, () => { if (S.moved < 2 && S.mode === 'play') S.tip(C.touch ? 'Left thumb walks. Right thumb looks around. Pinch to zoom.' : 'WASD or arrow keys to walk. Move the mouse to look around. Scroll to zoom. Press Esc to show the cursor.') }); C.grab() };
  C.onlock = on => { body.classList.toggle('locked', on); if (!on && S.mode === 'play') S.tip('Click the screen to look around again.'); else if (on && /^Click/.test(hint.textContent)) S.tip('') };
  S.finish = () => { const e = $('#end'); e.hidden = false; e.classList.remove('gone'); const b = e.querySelector('button,a'); b.focus({ preventScroll: true }) };
  $('#stay').onclick = () => { $('#end').classList.add('gone'); $('#stay').blur(); S.film(false); if (o.stay) o.stay(); C.grab() };
  addEventListener('keydown', e => { if (e.code === 'KeyM' && S.mode !== 'title') $('#mute').click() });
  $('#mute').onclick = e => { const on = G.sound.toggle(); e.target.textContent = on ? 'Sound on' : 'Sound off'; e.target.setAttribute('aria-pressed', String(!on)); e.target.blur() };
  document.addEventListener('visibilitychange', () => { const c = G.sound.c; if (c) document.hidden ? c.suspend() : c.resume() });
  G.test = { S, girl: () => S.girl, run: s => { for (let i = 0; i < s * 30; i++) step(1 / 30) }, bench: (n = 12) => { const g = r.getContext(), b = new Uint8Array(4), one = () => { draw(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b) }; one(); const a = performance.now(); for (let i = 0; i < n; i++) one(); return +((performance.now() - a) / n).toFixed(1) }, go: (x, z) => { S.girl.pos.set(x, G.ground(x, z), z); S.vel.set(0, 0, 0) }, yaw: (a, b) => { C.yawT = a; if (b !== undefined) C.pitchT = b }, words: () => [say.textContent, hint.classList.contains('on') ? hint.textContent : ''], dpr: () => dpr };
  return S;
};
