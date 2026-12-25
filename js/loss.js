/* Chapter two: the night the stars went out. She loses everything, and walks on alone. */
{
const { V, M, U, ss, Kit } = G, sin = Math.sin, cos = Math.cos, PI = Math.PI, $ = s => document.querySelector(s), body = document.body;

/* ---------- WORDS: change anything here ---------- */
const WORDS = {
  start: ['She was a little older now. The two old stars still lived above her house.', 'She thought they would always be there.'],
  one: ['Then one night, without any warning, the first star went out.'], run: 'Run to them.',
  two: ['She ran. But the second one was already fading.', 'It looked at her for as long as it could.'],
  gone: ['She called them. For the first time in her life, the sky did not answer.', 'They were the only ones who had held her whole world up.'],
  cold: ['Then everything they had lit began to go out.'], home: 'Go home.',
  same: ['It was the same house, with the same people inside.', 'They used to laugh with her. Now they looked at her like a stranger.'],
  door: ['She was almost at the door.', 'They closed it.', 'It was the only home she had.'],
  turn: ['In a few days, her whole life turned upside down.', 'She had not even finished being a child.'],
  road: ['Yesterday she had everything. Tonight she had nothing.', 'No one to call. No one to lean on. Nowhere to go.'],
  homes: ['There was a light on here. Somebody saw her, and put it out.', 'She knocked until her hand hurt. Nobody came.', 'People who used to say her name did not know it anymore.', 'That was the last door.'],
  gust: 'Stand still when the wind comes, or it will take her light.',
  swing: 'Once, somebody used to push her on a swing.',
  fall: ['Then her legs gave up too.', 'She waited for someone to come.'], none: 'No one came.',
  hold: ['Hold the mouse button or the space bar. Do not let it go out.', 'Press and hold the screen. Do not let it go out.'],
  held: ['It was so small now.', 'It was all she had left in the whole world.'],
  rise: ['After a long time, she stood up. There was nobody to see it.', 'No star above her. No home behind her.', 'She did not know where to go. She just walked.']
};

let S, girl, A, B, stars, lamps, doors, faces, rain, leaves, gusts, sparks, spill, phase = 'calm', at = 0, lamp = 1, cap = 1, wind = 0, blow = 0, nextWind = 0, close = 0, windows = 7.6, dark = 0, grey = 0, dead = 0, flash = 0, vig = 0, wet = 0, home = 1, warm = .34, held = 0, press = false, off = 0, beat = 0, told = {}, look = null, ember, goal = { dark: 0, grey: 0, dead: 0, vig: 0, wet: 0, warm: .34 };
const hud = $('#lamps'); hud.innerHTML = '<i class="on"></i>'.repeat(6); const black = document.createElement('div'); black.id = 'black'; $('#bars').after(black);
const time = l => l.reduce((a, s) => a + 3.6 + s.length * .044, 0), speak = (l, now) => { l.forEach((s, i) => S.tell(s, now && !i)); return time(l) }, go = p => { phase = p; at = S.t };
const bolt = (v, far = 1) => { flash = S.calm ? v * .35 : v; G.sound.thunder(far) };

async function build(stage) {
  S = stage; const sc = S.scene; A = new THREE.Group(); sc.add(G.sky(), G.water(), A); U.uWarm.value = warm;
  G.buildGround(A); await S.breath('Opening the house'); G.buildHouse(A); await S.breath('Planting the trees'); G.buildTrees(A); await S.breath('Growing the grass'); G.buildGrass(A); await S.breath('Building the long road'); B = G.buildRoad(sc); await S.breath('Calling the rain');
  sparks = S.sparks = new G.Sparks(G.low ? 260 : 460); sc.add(sparks.o); girl = S.girl = G.makeGirl(sc); girl.pos.set(1, G.ground(1, 28), 28); lamps = G.makeLamps(A); lamps.forEach((L, i) => { L.beam.visible = false; L.k = 1; L.on = true; L.fire.visible = true; U.uL.value[i].set(L.x, L.z, 18, 1) });
  stars = G.STARS.map((p, i) => { const s = G.sprite(G.starTex, i ? '#ffe6b0' : '#ffd38a', 7), h = G.sprite(G.glowTex, '#ffbe6a', 13, .28); s.position.copy(p); h.position.copy(p); A.add(s, h); return { s, h, p, k: 1, dying: false } });
  /* the front door, standing open, and the people behind the windows */
  const X = G.HOUSE.x, Z = G.HOUSE.z + 3.42; doors = [-1, 1].map(s => { const g = new THREE.Group(), k = new Kit(), q = new THREE.Shape(); q.moveTo(0, 0); q.lineTo(.84, 0); q.lineTo(.84, 3.42); q.absellipse(0, 2.62, .84, .82, 0.0, PI / 2, false); q.lineTo(0, 0); const f = new THREE.ExtrudeGeometry(q, { depth: .07, bevelEnabled: false, curveSegments: 8 }); k.add(f, '#5f3a2c', M(0, 0, 0)); for (const y of [.35, 1.35, 2.25]) k.add(G.box(.56, .72, .04), '#74483a', M(.42, y + .2, .08)); k.add(G.ball(.045, 8, 6), '#d9a24e', M(.12, 1.35, .12)); const m = k.mesh(G.mat2); m.position.x = -.84; m.scale.x = 1; g.add(m); const w = new THREE.Group(); w.add(g); w.scale.x = -s; w.position.set(X + s * .86, 1.5, Z); g.position.x = 0; m.position.x = 0; m.scale.x = 1; m.geometry.translate(-0, 0, 0); A.add(w); w.leaf = g; return w });
  /* each leaf is drawn from its hinge outwards, so mirror the shape */
  doors.forEach(w => { const p = w.leaf.children[0].geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, .86 - p.getX(i)); p.needsUpdate = true; w.leaf.children[0].geometry.computeVertexNormals() });
  const who = new Kit(); faces = [[2, 1.35, 1], [4, 1.35, .84], [1, 6.1, 1], [5, 6.1, .92], [4, 6.1, .8], [3, .5, 1.05]].map(([i, y, s]) => { const x = -8.55 + i * 2.85, k = new Kit(), sh = new THREE.Shape(); sh.moveTo(-.30, 0); sh.quadraticCurveTo(-.27, .40, -.33, .80); sh.quadraticCurveTo(-.33, .97, -.19, 1.02); sh.quadraticCurveTo(-.10, 1.05, -.092, 1.16); sh.lineTo(.092, 1.16); sh.quadraticCurveTo(.10, 1.05, .19, 1.02); sh.quadraticCurveTo(.32, .99, .33, .80); sh.quadraticCurveTo(.27, .40, .30, 0); const F = (q, X = 0, Y = 0, a = 1, b = 1) => k.add(q, '#2a1712', M(X, Y, 0, 0, 0, 0, a, b, 1)); F(new THREE.ShapeGeometry(sh, 10)); F(new THREE.CircleGeometry(1, 20), 0, 1.235, .142, .175); if (i % 2) { F(new THREE.CircleGeometry(1, 16), .12, 1.36, .075, .075); F(new THREE.CircleGeometry(1, 18), 0, 1.275, .165, .160) } else F(new THREE.CircleGeometry(1, 18), 0, 1.30, .155, .125); const m = new THREE.Mesh(k.geo(), new THREE.MeshBasicMaterial({ color: '#2b1610', side: THREE.DoubleSide, transparent: true })); m.position.set(X + x + (i === 3 ? .1 : 0), 1 + y, G.HOUSE.z + 3.1 + (i === 3 ? .17 : .165)); m.scale.setScalar(s * (i === 3 ? 1.5 : 1.02)); m.renderOrder = 6; A.add(m); return { m, x: m.position.x, s: i === 3 ? 0 : i < 3 ? -1 : 1, i, up: y > 5 } });
  ember = G.sprite(G.glowTex, '#ff9a3c', 5, 0); sc.add(ember); spill = G.sprite(G.glowTex, '#ffb45e', 8, .55); spill.position.set(X, 3.1, Z + .5); A.add(spill);
  rain = G.makeRain(sc); leaves = G.makeLeaves(sc); gusts = G.makeGusts(sc); doors.forEach(w => w.open = 1);
  B.visible = true; S.r.compile(sc, S.cam); B.visible = false;
}

/* walking: the garden first, then the road */
const free = (x, z) => z > 200 ? G.ROAD.free(x, z) : G.ground(x, z) > -.24 && !(Math.abs(x) < 10.7 && z > -30 && z < -14.7) && !G.trunks.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + .3) && !G.LAMPS.some(q => Math.hypot(q[0] - x, q[1] - z) < .72);
const solid = p => p.z > 200 ? G.ROAD.solid(p) : p.y < Math.max(G.ground(p.x, p.z), -.38) + .3 || (Math.abs(p.x) < 10.8 && p.z > -30.2 && p.z < -16.3 && p.y < 11.8) || G.crowns.some(c => Math.hypot(p.x - c[0], (p.y - c[1]) * 1.25, p.z - c[2]) < c[3]) || p.y < 5 && G.trunks.some(c => Math.hypot(p.x - c[0], p.z - c[1]) < c[2] * .7);
const face = (v, speed = 1.6) => { look = { v, speed, turned: G.view.turned } };

/* put one garden lamp out: the one closest to her that still burns */
function lampOut() { const p = girl.pos, L = lamps.filter(l => l.on).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; if (!L) return; L.on = false; off++; hud.children[6 - off].classList.remove('on'); G.sound.fade(); sparks.burst(L.pos, 10, 1.2, [[.5, .3, .15]], .16) }

function toRoad() { A.visible = false; B.visible = true; U.uL.value.forEach(l => l.set(0, 0, .01, 0)); G.ROAD.homes.forEach((h, i) => { U.uL.value[i].set(h.at.x, h.at.z, 6.5, .8); U.uLY.value[i] = h.at.y }); windows = 4; U.uGlow.value = 4; U.uHome.value = home = 0; const z = G.ROAD.start; girl.pos.set(G.ROAD.x(z), G.ground(G.ROAD.x(z), z), z); girl.face = PI; S.vel.set(0, 0, 0); G.view.yaw = G.view.yawT = .06; G.view.pitchT = .16; S.roll = 0; dark = goal.dark = .90; grey = goal.grey = .80; goal.wet = wet = 1; dead = goal.dead = 1; goal.vig = .32; cap = .78; S.pace = .56; S.still = false; hud.style.visibility = 'hidden'; G.sound.song = G.sound.broken; G.sound.level = 0; G.sound.mute = false }

function step(dt, t) {
  const p = girl.pos, a = t - at, play = S.mode === 'play', once = (k, f) => { if (!told[k]) { told[k] = 1; f() } };

  /* ---- the story, one step after another ---- */
  if (S.mode === 'title') { }
  else if (phase === 'calm') { if (a > 9 && (S.moved > 8 || a > 15)) { go('one'); stars[0].dying = true; G.sound.fall(); speak(WORDS.one, true); S.tip(''); face(stars[0].p); goal.dark = .22; goal.grey = .16; goal.warm = .12; girl.sad = true; S.after(4.8, () => S.tip(WORDS.run)) } }
  else if (phase === 'one') { if (a > 7.5 && (p.z < 12 || a > 15)) { go('two'); S.tip(''); G.sound.mute = true; G.sound.fall(); stars[1].dying = true; stars[1].slow = 1; speak(WORDS.two, true); face(stars[1].p); goal.dark = .44; goal.grey = .32; goal.warm = 0 } }
  else if (phase === 'two') { if (a > 9) { go('gone'); goal.dark = .80; goal.grey = .52; goal.dead = .55; cap = .92; bolt(.9); blow = 1e9; told.d = speak(WORDS.gone, true); S.pace = .86 } }
  else if (phase === 'gone') { if (a > told.d + .5) { go('cold'); told.next = t + 1; speak(WORDS.cold, true); goal.dead = .92; S.after(5, () => { if (phase === 'cold') S.tip(WORDS.home) }) } }
  else if (phase === 'cold') {
    if (off < 6 && t > told.next) { lampOut(); told.next = t + 1.5 } goal.grey = .60; const D = Math.hypot(p.x, p.z + 15.4); if (a > 6) windows = Math.min(windows, Math.max(1, 1 + (D - 3.5) / 4.4)); if (D < 30 && a > 5) once('same', () => { told.read = t + speak(WORDS.same) + 1 });
    if ((D < 3.4 && told.read && t > told.read) || a > 75) { while (off < 6) lampOut(); go('door'); S.still = true; S.tip(''); face(V(0, 3.2, -19.6), 2.2); speak(WORDS.door, true); cap = .86; windows = 1; S.after(4.9, () => { told.shut = 1 }); S.after(6.1, () => { G.sound.thump(110, .9, .5); G.sound.thump(70, .7, .7, .05); windows = 0; home = 0; cap = .80; bolt(.7, .7) }) } }
  else if (phase === 'door') { if (a > time(WORDS.door) + 1) { go('turn'); goal.dark = 1; goal.grey = .85; goal.vig = .5; speak(WORDS.turn, true); G.sound.thunder(1); S.after(3.6, () => black.classList.add('on')); const d = time(WORDS.turn); S.after(Math.max(8, d - 2.2), toRoad); S.after(d + .8, () => { black.classList.remove('on'); go('road'); nextWind = S.t + 12; blow = 0; speak(WORDS.road, true) }) } if (a > time(WORDS.door) - 2.5) home = 0 }
  else if (phase === 'turn') { if (a < 5.4 && !S.calm) S.roll = PI * ss(0, 5.2, a) }
  else if (phase === 'road') {
    G.ROAD.homes.forEach((h, i) => { if (h.on && p.z < h.z + 7.5) { h.on = false; cap = [.66, .54, .42, .30][i]; S.tip(''); speak([WORDS.homes[i]], true); G.sound.fade(); S.after(.35, () => G.sound.thump(80, .35, .25)); if (i === 2) bolt(.8, .8) } }); if (p.z < 398 && G.ROAD.homes[1].on === false) once('swing', () => S.tell(WORDS.swing));
    if (t > nextWind) { blow = 5.5; nextWind = t + 15 + Math.random() * 5; if (!told.gust || told.gust < 2) { told.gust = (told.gust || 0) + 1; S.tip(WORDS.gust); S.after(5.5, () => S.tip('')) } }
    if (p.z < G.ROAD.end) { go('fall'); S.film(true); S.tip(''); G.sound.mute = true; cap = .40; goal.vig = .85; goal.dark = 1; goal.grey = .95; goal.wet = .75; blow = 0; speak(WORDS.fall, true); G.sound.thump(70, .5, .4, .5) } }
  else if (phase === 'fall') { const d = time(WORDS.fall); girl.fall = Math.min(1, girl.fall + dt * .62); girl.weep = a > 3.4; if (a > d + 4.2) once('none', () => S.tell(WORDS.none, true)); if (a > d + 9.6) { go('hold'); cap = .16; S.tip(WORDS.hold[S.C.touch ? 1 : 0]) } }
  else if (phase === 'hold') { if (press) { held += dt; if (held > 1) S.tip('') } else held = Math.max(0, held - dt * .22); cap = press ? .30 + .10 * Math.min(1, held / 8) : .13; girl.weep = !press; if (held > 2) once('h0', () => S.tell(WORDS.held[0], true)); if (held > 5.6) once('h1', () => S.tell(WORDS.held[1], true)); if (held > 11.5) { go('rise'); S.tip(''); cap = .42; girl.weep = false; told.d = speak(WORDS.rise, true); goal.vig = .38; goal.dark = .96 } }
  else if (phase === 'rise') { girl.fall = Math.max(0, 1 - ss(1.2, 5, a)); if (a > told.d + 4) once('end', () => S.finish()) }

  /* ---- the sky, the colour and the weather follow slowly ---- */
  const ease = (v, g, s) => v + (g - v) * (1 - Math.exp(-dt * s)); dark = ease(dark, goal.dark, .34); grey = ease(grey, goal.grey, .4); dead = ease(dead, goal.dead, .22); vig = ease(vig, goal.vig, .5); wet = ease(wet, goal.wet, .5); warm = ease(warm, goal.warm, .5); flash = Math.max(0, flash - dt * (flash > .45 ? 1.6 : .7));
  U.uDark.value = dark; U.uGrey.value = grey; U.uDead.value = dead; U.uVig.value = vig; U.uWarm.value = warm; U.uFlash.value = flash * (.72 + .28 * sin(t * 31)); U.uGlow.value = ease(U.uGlow.value, windows, 1.7); U.uHome.value = ease(U.uHome.value, home, 2);
  if (phase === 'road' && Math.random() < dt * .035) bolt(.45, .55);

  /* ---- wind, and her lantern: it only ever gets smaller ---- */
  if (blow < 1e8) blow = Math.max(0, blow - dt); const W = phase === 'calm' ? .04 : phase === 'one' ? .12 : phase === 'two' ? .25 : phase === 'road' ? (blow > 0 ? 1.25 : .42) : phase === 'fall' || phase === 'hold' ? .5 : phase === 'rise' ? .38 : .85; wind = ease(wind, W, W > wind ? .9 : .7); U.uWind.value = wind * (.85 + .15 * sin(t * 2.3)); girl.wind.set(1, .12, -.35).multiplyScalar(wind * .85); G.sound.wind(wind * .95); G.sound.rain(wet);
  const still = girl.speed < .5, guarding = (blow > 0 && phase === 'road' && still) || phase === 'fall' && a > 3 || phase === 'hold' || phase === 'rise' && a < 6; close = ease(close, guarding ? 1 : 0, 4); girl.guard = close; girl.low = ease(girl.low, phase === 'calm' ? 0 : phase === 'one' || phase === 'two' ? .12 : phase === 'road' || phase === 'rise' ? 1 : .6, .7);
  const gustHit = phase === 'road' && blow > 0 && !still ? .42 : 1, L = cap * gustHit * (1 - (wind * .16 + (cap < .3 ? .22 : .05)) * Math.abs(sin(t * 7.3) * sin(t * 2.9))); lamp = ease(lamp, L, L < lamp ? 1.8 : 1.1); U.uLamp.value = lamp;
  if (phase === 'road') S.pace = blow > 0 ? .34 : .56 - .10 * ss(400, 345, p.z);

  /* ---- two stars, and nothing after them ---- */
  stars.forEach((q, i) => { if (q.dying) { q.k = Math.max(0, q.k - dt / (q.slow ? 8.5 : 5)); if (Math.random() < dt * 9 * q.k) sparks.add(q.s.position.clone(), V((Math.random() - .5) * 1.4, -1.2, (Math.random() - .5) * 1.4), 3.4, .26, [.9, .55, .22], .5, -.5) } const fl = q.dying && q.k > 0 ? .62 + .38 * sin(t * 11 + sin(t * 23) * 2) : 1, b = (1 + sin(t * 1.3 + i * 2) * .09) * (.25 + .75 * q.k); q.s.scale.setScalar(6.6 * b); q.h.scale.setScalar(14 * b); q.s.material.opacity = Math.min(1, q.k * 1.5) * fl; q.h.material.opacity = .30 * q.k * fl; q.s.visible = q.h.visible = q.k > 0; q.s.position.y = q.h.position.y = q.p.y + sin(t * .7 + i * 2.4) * .3; q.s.material.rotation = sin(t * .3 + i) * .08 });

  if (A.visible) {
    lamps.forEach((L, i) => { L.k = Math.max(0, L.k - (L.on ? 0 : dt * .55)); const e = L.k * L.k * (3 - 2 * L.k); U.uL.value[i].set(L.x, L.z, .5 + 17.5 * e, e); L.f.scale.set(e, e * (1 + sin(t * 9 + i) * .1), e); L.halo.material.opacity = (.62 + .08 * sin(t * 6 + i * 2)) * e; L.fire.visible = L.k > 0 });
    doors.forEach((w, i) => { w.open = told.shut ? Math.max(0, w.open - dt * .85) : 1; w.leaf.rotation.y = -1.95 * (w.open < 1 ? Math.pow(w.open, .7) : 1) }); spill.material.opacity = .5 * Math.min(1, Math.max(0, U.uGlow.value)) * (.12 + .88 * doors[0].open);
    faces.forEach((f, i) => { const lit = Math.max(0, Math.min(1, U.uGlow.value - (f.i === 3 ? 0 : ((f.i * 2 + (f.up ? 1 : 0)) % 6) * .9 + .6))), go = f.i === 3 ? (told.shut ? 1 - doors[0].open : 0) : ss(6.6, 3.2, windows); f.m.position.x = f.x + f.s * go * .30; f.m.material.opacity = f.i === 3 ? 1 : 1 - go; f.m.visible = f.m.material.opacity > .02 && (f.i !== 3 || doors[0].open > .02) });
  } else {
    G.ROAD.homes.forEach((h, i) => { h.k = Math.max(0, h.k - (h.on ? 0 : dt * 1.5)); h.halo.material.opacity = .6 * h.k * (.95 + .05 * sin(t * 5 + i)); U.uL.value[i].z = .5 + 6 * h.k; U.uL.value[i].w = .8 * h.k }); if (phase === 'road') windows = G.ROAD.homes.filter(h => h.on).length;
    G.ROAD.swing.rotation.x = .10 * sin(t * 1.7) + wind * .22 * sin(t * 1.1); G.ROAD.swing.rotation.z = wind * .12;
  }

  /* ---- she walks ---- */
  S.walk(dt); if (phase === 'rise' && a > 6.2) { const v = 1.35 * ss(6.2, 8, a); p.z -= v * dt; const nx = G.ROAD.x(p.z); girl.face = Math.atan2(nx - p.x, -.6); p.x += (nx - p.x) * Math.min(1, dt * .8); girl.speed = v * 1.2; p.y = G.ground(p.x, p.z) } girl.step(dt, t); girl.halo.material.opacity *= .55 + .45 * Math.min(1, lamp * 2); ember.position.copy(girl.lampPos); ember.scale.setScalar(phase === 'rise' ? 4.6 : 3.6); ember.material.opacity = ease(ember.material.opacity, phase === 'rise' ? .85 : phase === 'road' ? .10 + lamp * .22 : phase === 'hold' || phase === 'fall' ? lamp * .5 : 0, 1.2) * (.97 + .03 * sin(t * 9));
  if (phase === 'hold' || phase === 'fall' && a > 4) { beat -= dt; if (beat < 0) { beat = press ? 1.25 : 1.6; G.sound.heart() } if (press && Math.random() < dt * 9) sparks.add(girl.lampPos.clone().add(V((Math.random() - .5) * .2, .05, (Math.random() - .5) * .2)), V(0, .25, 0), .9, .05, G.COL.GOLD, .6) }

  /* ---- weather around the camera ---- */
  const c = S.cam.position; rain.u.at.value.copy(c); rain.u.k.value = wet; rain.u.dir.value.set(.10 + wind * .42, -1, -.05 - wind * .15); rain.m.visible = wet > .02; leaves.u.at.value.copy(p); leaves.u.k.value = Math.max(0, Math.min(1, (dead - .08) * 1.6)) * (A.visible ? 1 : .22); leaves.m.visible = leaves.u.k.value > .01; gusts.u.at.value.copy(p); gusts.m.visible = wind > .3;

  /* the view turns by itself towards what is happening, unless the player is looking around */
  if (look && play) { if (G.view.turned - look.turned > .35 || t - (look.t ??= t) > 6) look = null; else { const v = look.v.clone().sub(V(p.x, p.y + 2, p.z)), y = Math.atan2(-v.x, -v.z), e = 1 - Math.exp(-dt * look.speed), C = S.C; C.yawT += Math.atan2(sin(y - C.yawT), cos(y - C.yawT)) * e; C.pitchT += (Math.max(-.42, Math.min(.16, .12 - Math.atan2(v.y, Math.hypot(v.x, v.z)) * .75)) - C.pitchT) * e } }
  sparks.step(dt);
}

/* holding on: any mouse button, finger or key */
const down = () => { if (phase === 'hold') press = true }, up = () => press = false; addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', up);
addEventListener('keydown', e => { if (phase === 'hold' && !/^(Tab|Escape|KeyM)$/.test(e.code)) { press = true; e.preventDefault() } }); addEventListener('keyup', up);

const shot = (mode, t) => { const tall = S.tall, p = girl.pos; if (mode === 'title') { const a = S.calm ? 0 : sin(t * .05) * .3; return [V(a * 9 - 2, 4.4, tall ? 26 : 17), V(1, tall ? 9.6 : 9, -20)] }
  if (phase === 'rise') { const a = t - at, e = ss(6, 22, a); return a < 5 ? [V(p.x + 3.7, p.y + 1.6, p.z + .5), V(p.x, p.y + 1.0, p.z)] : [V(G.ROAD.x(p.z + 6) + .7, 2.1 + e * 1.3, p.z + 6 + e * 7), V(G.ROAD.x(p.z - 2), 1.9 + e * 2.2, p.z - 2)] }
  const e = ss(0, 22, t - at + (phase === 'hold' ? 16 : 0)), k = tall ? 1.35 : 1; return [V(p.x + (2.0 - e * .75) * k, p.y + 1.0 - e * .22, p.z - (3.1 - e * .9) * k), V(p.x, p.y + (tall ? .62 : .66), p.z)] };
G.makeStage({ build, step, free, slide: null, solid, shot, begin() { at = S.t; G.sound.level = 1; speak(WORDS.start) }, stay() { location.reload() } });
G.night = { go: (p) => go(p), road: () => { go('road'); goal.dark = .9; told.shut = 1; toRoad(); black.classList.remove('on'); nextWind = S.t + 20; blow = 0; girl.sad = true }, press: v => press = v, state: () => ({ phase, a: +(S.t - at).toFixed(1), off, windows: +windows.toFixed(1), lamp: +lamp.toFixed(2), wind: +wind.toFixed(2), dark: +dark.toFixed(2), grey: +grey.toFixed(2), held: +held.toFixed(1), fall: +girl.fall.toFixed(2), mode: S.mode, pos: girl.pos.toArray().map(v => +v.toFixed(1)) }) };
}
