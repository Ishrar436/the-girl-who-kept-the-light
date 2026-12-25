/* Controls. Phone: left thumb walks with a joystick, right thumb turns the view, pinch zooms.
   Laptop: WASD or arrows walk, moving the mouse turns the view, the wheel zooms. */
G.makeControls = canvas => {
  const C = { x: 0, y: 0, yaw: 0, pitch: .13, zoom: 1, yawT: 0, pitchT: .13, zoomT: 1, turned: 0, active: false, only: false, ay: 0, ap: 0, az: 1,  hover: false, touch: matchMedia('(pointer:coarse)').matches };
  const stick = document.getElementById('stick'), knob = stick.firstElementChild, keys = {}, K = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }, P = new Map();
  let had = false, pinch = 0, mx = .5, drag = false;
  /* only: she stands still, somebody talks, and the camera turns around them */
  const turn = (dx, dy, s) => { if (!C.active) return; const k = v => Math.max(-140, Math.min(140, v)) * s; if (C.only) { C.ay -= k(dx); C.ap += k(dy) * .8; C.turned += Math.abs(k(dx)) + Math.abs(k(dy)); return } C.yawT -= k(dx); C.pitchT = Math.max(-.62, Math.min(1.2, C.pitchT + k(dy) * .8)); C.turned += Math.abs(k(dx)) + Math.abs(k(dy)) };
  const zoom = f => { if (C.only) C.az = Math.max(.55, Math.min(1.35, C.az * f)); else if (C.active) C.zoomT = Math.max(.38, Math.min(1.9, C.zoomT * f)) };
  const locked = () => document.pointerLockElement === canvas;
  C.grab = () => { if (C.touch || locked() || !canvas.requestPointerLock) { if (!C.touch && !canvas.requestPointerLock) C.hover = true; return } try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => { if (!had) C.hover = true }) } catch { C.hover = true } };
  C.letGo = () => { if (locked()) document.exitPointerLock(); home() };
  document.addEventListener('pointerlockchange', () => { if (locked()) { had = true; C.hover = false } if (C.onlock) C.onlock(locked()) });
  document.addEventListener('pointerlockerror', () => { if (!had) C.hover = true });

  addEventListener('keydown', e => { if (K[e.code]) { keys[K[e.code]] = 1; if (C.active) e.preventDefault() } });
  addEventListener('keyup', e => { if (K[e.code]) keys[K[e.code]] = 0 });
  addEventListener('mousemove', e => { mx = e.clientX / innerWidth; if (!C.touch && (locked() || C.hover && !C.only || drag)) turn(e.movementX, e.movementY, .0024) });
  addEventListener('mousedown', e => { if (e.target === canvas && !C.touch && C.active) { drag = true; if (!C.only) C.grab() } }); addEventListener('mouseup', () => drag = false);
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(Math.max(-120, Math.min(120, e.deltaY)) * .0012)) }, { passive: false });

  /* joystick rests in the bottom left corner, and jumps under the thumb when touched */
  const rest = () => [Math.max(84, innerWidth * .06 + 56), innerHeight - 92], place = (x, y) => { stick.style.left = x + 'px'; stick.style.top = y + 'px' };
  function home() { stick.classList.remove('on'); knob.style.transform = ''; C.x = C.y = 0; place(...rest()); for (const [id, p] of P) if (p.role === 'walk') P.delete(id) }
  const asTouch = () => { if (C.touch && document.body.classList.contains('touch')) return; C.touch = true; document.body.classList.add('touch'); home() }; if (C.touch) asTouch();
  addEventListener('resize', home); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; drag = false; P.clear(); home() });
  const looks = () => [...P.values()].filter(p => p.role === 'look'), gap = ([a, b]) => Math.hypot(a.x - b.x, a.y - b.y);
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || !C.active) return; asTouch(); try { canvas.setPointerCapture(e.pointerId) } catch { }
    const walking = [...P.values()].find(p => p.role === 'walk'), p = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, at: performance.now(), role: 'look' };
    if (walking && performance.now() - walking.at < 260 && Math.hypot(walking.x - walking.x0, walking.y - walking.y0) < 10) { walking.role = 'look'; C.x = C.y = 0; stick.classList.remove('on'); knob.style.transform = ''; place(...rest()) }   // two quick fingers: pinch
    else if (!walking && !C.only && e.clientX < innerWidth * .46 && e.clientY > innerHeight * .3) { p.role = 'walk'; place(p.x, p.y); stick.classList.add('on') }
    P.set(e.pointerId, p); const l = looks(); pinch = l.length === 2 ? gap(l) : 0;
  });
  canvas.addEventListener('pointermove', e => {
    const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (p.role === 'walk') { let x = (p.x - p.x0) / 50, y = (p.y - p.y0) / 50; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l } C.x = x; C.y = -y; knob.style.transform = `translate(${x * 42}px,${y * 42}px)`; return }
    const l = looks(); if (l.length === 2) { const g = gap(l); if (pinch) zoom(pinch / Math.max(20, g)); pinch = g; C.turned += .02 } else turn(dx, dy, .0062);
  });
  const lift = e => { const p = P.get(e.pointerId); if (!p) return; P.delete(e.pointerId); pinch = 0; if (p.role === 'walk') home() }; canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
  addEventListener('contextmenu', e => e.preventDefault()); for (const n of ['gesturestart', 'touchmove']) document.addEventListener(n, e => e.preventDefault(), { passive: false });

  C.walk = () => { let x = C.x + (keys.r || 0) - (keys.l || 0), y = C.y + (keys.u || 0) - (keys.d || 0); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l } return l < .14 ? [0, 0] : [x, y] };
  C.step = dt => { if (C.hover && C.active && !C.only && !C.touch) { if (mx < .035) C.yawT += dt * 1.5; if (mx > .965) C.yawT -= dt * 1.5 } const k = 1 - Math.exp(-dt * 22); C.yaw += (C.yawT - C.yaw) * k; C.pitch += (C.pitchT - C.pitch) * k; C.zoom += (C.zoomT - C.zoom) * (1 - Math.exp(-dt * 9)) };
  return C;
};
