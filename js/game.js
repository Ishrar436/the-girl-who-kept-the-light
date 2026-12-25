/* Chapter one: walking, lighting lamps, opening presents, and the evening they gave her. */
{
const { V, U, ss } = G, $ = s => document.querySelector(s), body = document.body, touch = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- WORDS: change anything here ---------- */
const WORDS = {
  intro: [   // the opening film: each line of this list is one shot
    ['Long ago, two old stars lived above a golden house by the water.', 'They were not the biggest stars in the sky. But when they shone, the whole sky made room for them.'],
    ['Everyone in the village looked up to them. Nobody sowed a field or sent out a boat without asking the two stars first.', 'When they spoke, the whole village listened. When somebody was in trouble, they were the first to shine.'],
    ['And they were the heart of the golden house. Every lamp and every window lived on their light.', 'Everybody in that house was warm because of those two.'],
    ['The whole village loved the two stars. But the two stars had a favourite.', 'A little girl with a small light. Spoiling her was their only hobby.'],
    ['They loved to watch her run around the garden. When she laughed, they shone so brightly that the roosters thought it was morning.'],
    ['Whatever she wished for, they gave her. Sometimes before she had finished wishing.'],
    ['And wherever she went, they watched over her. As long as they were there, nothing in the world could hurt her.']
  ],
  start: ['One evening, the garden fell asleep.', 'So she took her small light, and went out to wake it.'],
  lamps: ['She gave the lamp some of her light. Her own did not get any smaller.', 'The stars saw her share it again, and were very proud.', 'Wherever she left a little light, the garden woke up.', 'The stars began to whisper about presents.', 'She never counted how much she gave away.', 'It was the last lamp, and she still had all her light.'],
  hello: 'The stars have heard you. Look up.',
  end: ['The two old stars looked at the garden, and agreed it was still not enough.', 'So they gave her the whole evening too.', 'She was loved here. That is a light nobody can take back.']
};

const canvas = $('#view'), r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, .1, 2000), film = new G.Film(r);
let dpr = Math.min(devicePixelRatio || 1, G.low ? 1.6 : 1.75), W, H;
const size = () => { W = innerWidth; H = innerHeight; r.setPixelRatio(dpr); r.setSize(W, H, false); film.size(W * dpr, H * dpr); cam.aspect = W / H; cam.fov = W < H ? 60 : 46; cam.updateProjectionMatrix(); if (sparks) sparks.o.material.uniforms.px.value = H * dpr * .9 };
let petals, sparks, girl, lamps, gifts, things, up, stars, flies, intro;

const breath = s => new Promise(q => { begin.textContent = s; requestAnimationFrame(() => setTimeout(q, 0)) });
async function build() {
  const T = [performance.now()], mark = () => T.push(performance.now());
  scene.add(G.sky(), G.water()); G.buildGround(scene); mark(); await breath('Opening the house'); G.buildHouse(scene); mark(); await breath('Planting the trees'); G.buildTrees(scene); mark(); await breath('Growing the grass'); G.buildGrass(scene); mark(); await breath('Hiding the presents');
  sparks = new G.Sparks(G.low ? 420 : 800); scene.add(sparks.o); petals = new G.Petals(scene, G.low ? 90 : 170); girl = G.makeGirl(scene); lamps = G.makeLamps(scene); things = G.makeThings(scene, girl); up = G.makeSkyLanterns(scene); gifts = things.map((q, i) => new G.Present(scene, i, sparks, petals));
  stars = G.STARS.map((p, i) => { const s = G.sprite(G.starTex, i ? '#ffe6b0' : '#ffd38a', 7), h = G.sprite(G.glowTex, '#ffbe6a', 13, .28); s.position.copy(p); h.position.copy(p); scene.add(s, h); return { s, h, p, k: 0 } });
  flies = Array.from({ length: G.low ? 34 : 60 }, () => { const a = Math.random() * 6.28, q = Math.sqrt(Math.random()) * 38, x = Math.cos(a) * q, z = Math.sin(a) * q, s = G.sprite(G.glowTex, Math.random() < .7 ? '#ffd27a' : '#b8ffb0', .42, .9); scene.add(s); return { s, x, z, y: Math.max(G.ground(x, z), 0) + .5 + Math.random() * 1.6, o: Math.random() * 9, near: false, a: Math.random() * 6.28 } });
  await breath('Waking the village'); intro = G.makePrologue({ scene, girl, stars, sparks, petals, words: WORDS.intro, tell, calm }); mark(); size(); await breath('Lighting the lamps'); things.forEach(q => q.o.visible = true); gifts.forEach(q => q.all.forEach(o => o.visible = true)); lamps.forEach(q => q.fire.visible = true); up.m.visible = true; cam.position.set(0, 9, 40); cam.lookAt(0, 4, 0); r.compile(scene, cam); film.render(scene, cam); things.forEach(q => q.o.visible = false); gifts.forEach(q => q.all.forEach(o => o.visible = false)); lamps.forEach(q => q.fire.visible = false); up.m.visible = false; mark(); G.times = T.slice(1).map((t, i) => Math.round(t - T[i]));
}

/* ---------- words on screen ---------- */
const say = $('#say'), hint = $('#hint'); let queue = [], until = 0;
const tell = (s, now) => { if (now) { queue = []; until = 0 } queue.push(s) };
const talk = t => { if (t < until) return; if (say.classList.contains('on')) { say.classList.remove('on'); until = t + .65; return } const s = queue.shift(); if (!s) return; say.textContent = s; say.classList.add('on'); until = t + 2.6 + s.length * .042 };
const tip = s => { hint.classList.toggle('on', !!s); if (s) hint.textContent = s };

/* ---------- walking and looking live in controls.js ---------- */
let mode = 'title'; const C = G.makeControls(canvas); G.view = C;
const blocked = (x, z) => G.ground(x, z) < -.24 || (Math.abs(x) < 10.7 && z > -30 && z < -16.6) || G.trunks.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + .3) || G.LAMPS.some(q => Math.hypot(q[0] - x, q[1] - z) < .72);

/* ---------- the story ---------- */
let watch = null, turned = 0, room = 7, blend = 0, opened = 0, moved = 0, ride = 0, finale = -1, film0 = 0, shot = V(0, 7, 24), aim = V(0, 6, -20), shot0 = shot.clone(), aim0 = aim.clone(); const eye = V(0, 2, 31); const vel = V(0, 0, 0);
const hud = $('#lamps'); hud.innerHTML = '<i></i>'.repeat(6);
function lightLamp(i) { const L = lamps[i]; L.lit = true; L.fire.visible = true; hud.children[lamps.filter(q => q.lit).length - 1].classList.add('on'); const n = lamps.filter(q => q.lit).length; tell(WORDS.lamps[n - 1], true); G.sound.chime(); sparks.burst(L.pos, G.low ? 40 : 70, 5, [G.COL.GOLD, G.COL.CREAM], .55); for (let k = 0; k < 16; k++) sparks.add(girl.lampPos, L.pos.clone().sub(girl.lampPos).multiplyScalar(1.4 + Math.random()), .8, .5, G.COL.CREAM, 1); setTimeout(() => { gifts[i].send(stars[i % 2], things[i].at); watch = gifts[i]; turned = C.turned; if (n === 1) tip(WORDS.hello) }, 900); tip('') }
function openGift(i) { const T = things[i]; gifts[i].open(); girl.joy = 2.2; if (watch === gifts[i]) watch = null; T.on = true; T.t = -.42; opened++; G.sound.level = opened; setTimeout(() => tell(T.talk, true), 350); tip(i === 1 ? 'Walk to the swing to ride it.' : ''); if (opened === 6) setTimeout(() => { finale = 0 }, 8500) }

function step(dt, t) {
  U.uTime.value = t; U.uGlow.value += ((mode === 'intro' ? intro.glow : finale >= 0 ? 7.6 : .55 + opened * .95) - U.uGlow.value) * Math.min(1, dt * (mode === 'intro' ? 6 : .8));
  C.active = mode === 'play'; C.step(dt); const yaw = C.yaw, [ix, iy] = mode === 'play' ? C.walk() : [0, 0], push = Math.hypot(ix, iy), swing = things[1];
  if (ride) { ride += dt; girl.sit = Math.min(1, girl.sit + dt * 4); girl.pos.copy(swing.seat); girl.pos.y -= .40 * girl.S * Math.cos(swing.a); girl.pos.z -= .40 * girl.S * Math.sin(swing.a) - .04; girl.lean = swing.a; girl.face = PI2; girl.speed = 0; if (push > .3 && ride > 1.4) { ride = 0; swing.ride = false; swing.rest = 2.5; girl.pos.set(swing.at.x, 0, swing.at.z + 1.7); tip('') } }
  else { girl.sit = Math.max(0, girl.sit - dt * 5); const s = Math.sin(yaw), c = Math.cos(yaw), k = Math.min(1, dt * 9); vel.x += ((ix * c - iy * s) * 5.6 - vel.x) * k; vel.z += ((-ix * s - iy * c) * 5.6 - vel.z) * k; const nx = girl.pos.x + vel.x * dt, nz = girl.pos.z + vel.z * dt; if (!blocked(nx, nz)) { girl.pos.x = nx; girl.pos.z = nz } else if (!blocked(nx, girl.pos.z)) { girl.pos.x = nx; vel.z = 0 } else if (!blocked(girl.pos.x, nz)) { girl.pos.z = nz; vel.x = 0 } else vel.set(0, 0, 0);
    girl.speed = Math.hypot(vel.x, vel.z); if (girl.speed > .4) girl.face = Math.atan2(vel.x, vel.z); girl.pos.y += (Math.max(G.ground(girl.pos.x, girl.pos.z), -.3) - girl.pos.y) * Math.min(1, dt * 14); moved += girl.speed * dt;
    if (moved > 3 && !step.a) { step.a = 1; if (!lamps.some(q => q.lit)) tip('Walk to a lamp and share your light.') } if (moved > 26 && !opened && step.a === 1 && !lamps.some(q => q.lit)) { step.a = 2; tip('Look for the soft beams of light.') } }
  if (mode === 'intro') { intro.step(dt, t, cam.position); if (mode === 'intro') { vel.set(0, 0, 0); moved = 0 } }
  girl.step(dt, t);

  lamps.forEach((L, i) => { const d = Math.hypot(L.x - girl.pos.x, L.z - girl.pos.z); if (!L.lit && mode === 'play' && d < 2.1) lightLamp(i); if (L.lit) { L.r = Math.min(1, L.r + dt * .24); const e = 1 - Math.pow(1 - L.r, 3); U.uL.value[i].set(L.x, L.z, .5 + e * 17.5, Math.min(1, L.r * 6)); L.f.scale.set(1, 1 + Math.sin(t * 9 + i) * .1, 1); L.halo.material.opacity = .62 + .08 * Math.sin(t * 6 + i * 2) } L.beam.material.uniforms.k.value += ((L.lit || mode !== 'play' ? 0 : 1) - L.beam.material.uniforms.k.value) * dt * 2; });
  const LAND = things.map(T => T.at);
  gifts.forEach((q, i) => { if (!q.s || q.s > 3) return; const was = q.s; q.step(dt, t, cam.position); if (was === 1 && q.s === 2 && !opened) tip('A present. Go and open it.'); if (q.s === 2 && mode === 'play' && Math.hypot(LAND[i].x - girl.pos.x, LAND[i].z - girl.pos.z) < 1.75) openGift(i) });
  things.forEach(T => { if (T.on) { T.t += dt; if (T.t > 0) { T.o.visible = true; T.step(dt, t) } } }); petals.step(dt, t, cam.position);
  if (swing.on && !ride) { swing.rest = Math.max(0, (swing.rest || 0) - dt); if (swing.t > 1.6 && !swing.rest && mode === 'play' && Math.hypot(swing.at.x - girl.pos.x, swing.at.z - girl.pos.z) < 1) { ride = .01; swing.ride = true; tip('Move any time to hop off.') } }

  stars.forEach((q, i) => { q.k = Math.max(0, q.k - dt * .5); const b = 1 + Math.sin(t * 1.3 + i * 2) * .09 + q.k * .7 + opened * .035 + (finale >= 0 ? .35 : 0) + intro.star; q.s.scale.setScalar(6.4 * b); q.h.scale.setScalar(13 * b); q.s.position.y = q.h.position.y = q.p.y + Math.sin(t * .7 + i * 2.4) * .3; q.s.material.rotation = Math.sin(t * .3 + i) * .08 });
  let mine = 0; flies.forEach((f, i) => { const s = f.s; if (!f.near) { s.position.set(f.x + Math.sin(t * .5 + f.o) * 1.5, f.y + Math.sin(t * .9 + f.o * 2) * .5, f.z + Math.cos(t * .43 + f.o) * 1.5); if (mode === 'play' && s.position.distanceTo(girl.lampPos) < 1.9) { f.near = true; G.sound.tick() } } else { mine++; const a = f.a + t * (1 + f.o * .07), q = .55 + (i % 7) * .13, y = girl.lampPos.y + .15 + Math.sin(t * 1.4 + f.o) * .5; const k = Math.min(1, dt * 3.2); if (finale > 1) { f.y += dt * (1.5 + f.o * .15); s.position.y += dt * (1.5 + f.o * .15); s.position.x += Math.sin(t + f.o) * dt } else { s.position.x += (girl.lampPos.x + Math.cos(a) * q - s.position.x) * k; s.position.z += (girl.lampPos.z + Math.sin(a) * q - s.position.z) * k; s.position.y += (y - s.position.y) * k } } s.material.opacity = (.45 + .5 * Math.max(0, Math.sin(t * 2.1 + f.o * 3))) * (mode === 'intro' ? Math.max(0, Math.min(1, s.position.distanceTo(cam.position) / 4 - 1.4)) : 1) });
  if (Math.random() < dt * 5) { const a = Math.random() * 6.28, d = 3 + Math.random() * 9, p = V(girl.pos.x + Math.cos(a) * d, girl.pos.y + .3 + Math.random() * 3, girl.pos.z + Math.sin(a) * d); sparks.add(p, V(.3, .15, 0), 3.5, .16, [.6, .5, .3], .1) }
  if (mode === 'play' && !ride) { let b = null, best = 1e9; gifts.forEach((q, i) => { if (q.s === 1 || q.s === 2) { const D = Math.hypot(LAND[i].x - girl.pos.x, LAND[i].z - girl.pos.z) - 100; if (D < best) { best = D; b = LAND[i] } } }); lamps.forEach(L => { if (!L.lit) { const D = Math.hypot(L.x - girl.pos.x, L.z - girl.pos.z); if (D < best) { best = D; b = L } } });
    if (b) { const dx = b.x - girl.pos.x, dz = b.z - girl.pos.z, l = Math.hypot(dx, dz); if (l > 2.4 && Math.random() < dt * 11) { const e = 1 + Math.random() * 1.6; sparks.add(V(girl.pos.x + dx / l * e + (Math.random() - .5) * .5, girl.pos.y + .75 + Math.random() * .5, girl.pos.z + dz / l * e + (Math.random() - .5) * .5), V(dx / l * 5, .25, dz / l * 5), 1.5, .34, G.COL.GOLD, .7) } } }
  sparks.step(dt);

  /* the last scene: they give her the whole evening */
  if (finale >= 0) { const a = finale; finale += dt; if (a === 0) { mode = 'film'; body.classList.add('film'); tip(''); C.letGo(); if (ride) { ride = 0; swing.ride = false; girl.pos.set(swing.at.x, 0, swing.at.z + 1.7) } WORDS.end.forEach((s, i) => tell(s, !i)); up.m.visible = true; G.sound.chime(12); film0 = 0 } up.rise.value = finale - 1; U.uWarm.value = ss(1, 9, finale) * .55; if (a < 20 && finale >= 20) { $('#end').hidden = false; $('#end').classList.remove('gone'); $('#stay').focus({ preventScroll: true }) } }

  /* camera */
  const tall = W < H, dist = tall ? 8.6 : 7.2, G0 = girl.pos; let p, q;
  if (mode === 'title') { const a = calm ? 0 : t * .05; p = V(Math.sin(a) * 9 - 3, 4.6 + Math.sin(a * .7) * .6, tall ? 26 : 16); q = V(1.5, tall ? 9 : 8.6, -20) }
  else if (mode === 'intro') { [p, q] = intro.shot(tall); shot.copy(p); aim.copy(q) }
  else if (mode === 'film') { film0 = Math.min(1, film0 + dt / 17); const e = ss(0, 1, film0), a = .22 - e * .68, R = 27 + e * (tall ? 44 : 27); p = V(Math.sin(a) * R, 4.5 + e * 7.5, -20 + Math.cos(a) * (R + 12)); q = V(0, 8 + e * 5.5, -20) }
  else {
    if (watch) { if (C.turned - turned > .3 || watch.s > 1 && watch.t - watch.landed > .8 || ride) watch = null; else if (watch.watch) { const v = watch.watch.clone().sub(eye), a = Math.atan2(-v.x, -v.z), e = 1 - Math.exp(-dt * 2); C.yawT += Math.atan2(Math.sin(a - C.yawT), Math.cos(a - C.yawT)) * e; C.pitchT += (Math.max(-.40, Math.min(.2, .1 - Math.atan2(v.y, Math.hypot(v.x, v.z)) * .7)) - C.pitchT) * e } }   // the view turns to follow the comet, unless she is already looking around
    const far = (tall ? 8.6 : 7.4) * (ride ? 1.3 : 1) * C.zoom, low = Math.max(C.pitch, -.03), cp = Math.cos(low), dir = V(Math.sin(yaw) * cp, Math.sin(low), Math.cos(yaw) * cp), cv = Math.cos(C.pitch), view = V(Math.sin(yaw) * cv, Math.sin(C.pitch), Math.cos(yaw) * cv), gy = ride ? G.ground(G0.x, G0.z) + .9 : G0.y;
    eye.lerp(V(G0.x, gy + .92 + 1.38 * Math.min(1, room / 7), G0.z), blend ? 1 - Math.exp(-dt * 11) : 1); let d = far; const s = V(); for (let l = .7; l < far; l += .3) if (solid(s.copy(eye).addScaledVector(dir, l))) { d = Math.max(.75, l - .45); break }
    room += (d - room) * (1 - Math.exp(-dt * (d < room ? 16 : 3.2))); p = eye.clone().addScaledVector(dir, room); p.y = Math.max(p.y, G.ground(p.x, p.z) + 1.25, 1); q = p.clone().addScaledVector(view, -10); girl.show(room > 1.35) }
  if (mode === 'play') { if (!blend) { shot0.copy(shot); aim0.copy(aim) } blend = Math.min(1, blend + dt / 2.4); const e = ss(0, 1, blend); shot.copy(shot0).lerp(p, e); aim.copy(aim0).lerp(q, e) } else { blend = 0; const k = mode === 'title' || mode === 'intro' ? 1 : 1 - Math.exp(-dt * .6); shot.lerp(p, k); aim.lerp(q, k) } cam.position.copy(shot); cam.lookAt(aim);
}
const PI2 = Math.PI, solid = p => p.y < Math.max(G.ground(p.x, p.z), -.38) + .3 || (Math.abs(p.x) < 10.8 && p.z > -30.2 && p.z < -16.3 && p.y < 11.8) || G.crowns.some(c => Math.hypot(p.x - c[0], (p.y - c[1]) * 1.25, p.z - c[2]) < c[3]) || p.y < 5 && G.trunks.some(c => Math.hypot(p.x - c[0], p.z - c[1]) < c[2] * .7);

/* ---------- run, and quietly lower the picture size if a phone struggles ---------- */
let last = 0, slow = 0, seen = 0, plain = false;
function frame(now) { const raw = (now - last) / 1000 || .016, dt = Math.min(.05, raw); last = now; frame.t = (frame.t || 0) + dt; step(dt, frame.t); if (mode !== 'title') talk(frame.t); if (plain) { r.setRenderTarget(null); r.render(scene, cam) } else film.render(scene, cam);
  if (raw < .25 && !document.hidden) { slow += raw; if (++seen === 70) { const a = slow / 70; if (a > .037 && dpr > .85) { dpr = Math.max(.8, dpr * .82); size() } seen = slow = 0 } } if (!G.paused) requestAnimationFrame(frame) }

const begin = $('#begin');
requestAnimationFrame(() => setTimeout(async () => { try { await build(); addEventListener('resize', size); begin.disabled = false; begin.textContent = 'Begin'; requestAnimationFrame(frame) } catch (e) { begin.textContent = 'This device could not open the garden'; console.error(e) } }, 60));
begin.onclick = () => { $('#title').classList.add('gone'); begin.blur(); G.sound.start(); G.sound.level = 3; mode = 'intro'; body.classList.add('film'); C.grab(); until = frame.t + .9; intro.start(play) };
/* the film is over: she stands in the sleeping garden, and the game begins as before */
function play() { mode = 'play'; G.sound.level = 0; U.uGlow.value = .55; U.uClear.value = 0; girl.pos.set(0, G.ground(0, 31), 31); girl.face = PI2; girl.g.rotation.y = PI2; vel.set(0, 0, 0); shot.set(1.5, 9, 46); aim.set(0, 7, -20); blend = 0; body.classList.remove('film'); body.classList.add('play'); intro.lift(); say.classList.remove('on'); until = frame.t + .9; WORDS.start.forEach((s, i) => tell(s, !i)); until = frame.t + .9; setTimeout(() => { if (moved < 2) tip(C.touch ? 'Left thumb walks. Right thumb looks around. Pinch to zoom.' : 'WASD or arrow keys to walk. Move the mouse to look around. Scroll to zoom. Press Esc to show the cursor.') }, 2600); C.grab(); setTimeout(() => { if (mode === 'play' && !C.touch && !C.hover && document.pointerLockElement !== canvas) tip('Click the garden to look around.') }, 900) }
$('#skip').onclick = () => intro.skip(); addEventListener('keydown', e => { if (mode === 'intro' && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); if (!e.repeat) intro.skip() } });
C.onlock = on => { body.classList.toggle('locked', on); if (!on && mode === 'play') tip('Click the garden to look around again.'); else if (on && /^Click/.test(hint.textContent)) tip('') };
addEventListener('keydown', e => { if (e.code === 'KeyM' && mode !== 'title') $('#mute').click() });
$('#stay').onclick = () => { $('#end').classList.add('gone'); $('#stay').blur(); body.classList.remove('film'); mode = 'play'; finale = Math.max(finale, 21); C.grab() };
$('#mute').onclick = e => { const on = G.sound.toggle(); e.target.textContent = on ? 'Sound on' : 'Sound off'; e.target.setAttribute('aria-pressed', String(!on)); e.target.blur() };
document.addEventListener('visibilitychange', () => { const c = G.sound.c; if (c) document.hidden ? c.suspend() : c.resume() });
G.test = { girl: () => girl, intro: () => intro, skip: () => { intro.skip() }, words: () => [say.classList.contains('on') ? say.textContent : '', hint.classList.contains('on') ? hint.textContent : ''], run: s => { for (let i = 0; i < s * 30; i++) { frame.t += 1 / 30; step(1 / 30, frame.t); if (mode !== 'title') talk(frame.t) } }, bench: (n = 12) => { const g = r.getContext(), b = new Uint8Array(4), one = () => { film.render(scene, cam); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b) }; one(); const a = performance.now(); for (let i = 0; i < n; i++) one(); return +((performance.now() - a) / n).toFixed(1) }, go: (x, z) => { girl.pos.set(x, G.ground(x, z), z); vel.set(0, 0, 0) }, yaw: (a, b) => { C.yawT = a; if (b !== undefined) C.pitchT = b }, gifts: () => gifts.map(q => [q.s, +q.t.toFixed(1)]), view: () => [C.yaw, C.pitch, C.zoom, room].map(v => +v.toFixed(2)), state: () => ({ mode, opened, lit: lamps.filter(l => l.lit).length, dpr, finale, pos: girl.pos.toArray().map(v => +v.toFixed(1)), calls: r.info.render.calls, tris: r.info.render.triangles }) };
}
