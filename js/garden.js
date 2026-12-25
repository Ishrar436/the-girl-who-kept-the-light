/* The island: ground, paths, grass, flowers, trees and the golden house. */
{
const { V, M, Kit, box, cyl, ball } = G, PI = Math.PI;
let seed = 20; const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a) };
const pick = a => a[Math.floor(rnd(a.length))], ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) };
G.rnd = rnd; G.ss = ss;

/* ---- the shape of the land ---- */
G.POND = [22, 5, 9]; G.HOUSE = { x: 0, z: -23 };
G.ground = (x, z) => {
  const r = Math.hypot(x, z), s = G.shore(Math.atan2(z, x)); let h = -2.4 + 3.3 * ss(s + 4, s - 9, r);
  h += (.42 * Math.sin(x * .11) * Math.cos(z * .13) + .22 * Math.sin(x * .23 + z * .17)) * ss(s, s - 12, r);
  h += 1.7 * ss(11, 1, Math.hypot(x + 22, z - 4)) + 1.2 * ss(10, 1, Math.hypot(x - 28, z + 18));
  h += (1 - h) * ss(17, 11, Math.max(Math.abs(x) * .85, Math.abs(z + 22) * 1.15));
  const p = Math.hypot((x - G.POND[0]) * .85, z - G.POND[1]); return h + (-1.7 - h) * ss(G.POND[2], G.POND[2] - 4.5, p);
};

G.isle = G.ground;

/* ---- the six lamps, and the paths between them ---- */
G.LAMPS = [[5, 21], [-13, 13], [11.5, 9], [-21, -11], [19.5, -11], [-4.5, -9]];
const paths = [[[0, 38], [1, 29], [3.5, 21], [0, 12], [-2, 2], [-3, -8], [0, -13.500]], [[1, 27], [-6, 21], [-12, 15], [-15, 9]], [[1, 14], [6, 11], [10.5, 10.5]], [[-3, -3], [-11, -5], [-19, -9], [-26, -11]], [[-1, -6], [8, -7], [17, -9.5], [25, -12]], [[-14, 11], [-16, 2], [-18, -7]]];
const trail = []; const stones = new Kit(), stone = cyl(.5, .55, .09, 11);
for (const p of paths) { const c = new THREE.CatmullRomCurve3(p.map(q => V(q[0], 0, q[1]))), n = Math.round(c.getLength() / .98); for (let i = 0; i <= n; i++) { const q = c.getPointAt(i / n); trail.push([q.x, q.z]); for (const o of [-.42, .46]) { const x = q.x + rnd(-.22, .22) + o, z = q.z + rnd(-.22, .22), s = rnd(.62, .98); stones.add(stone, pick(['#a7a396', '#928f8a', '#b8ae98', '#8b929a']), M(x, G.ground(x, z) + .02, z, rnd(-.05, .05), rnd(6), rnd(-.05, .05), s, 1, s * rnd(.75, 1)), { vary: .2 }) } } }
const near = {}; trail.forEach(q => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) (near[(Math.round(q[0] / 2) + i) + ',' + (Math.round(q[1] / 2) + j)] ??= []).push(q) });
const nearPath = (x, z, d) => (near[Math.round(x / 2) + ',' + Math.round(z / 2)] || []).some(q => Math.abs(q[0] - x) < d && Math.abs(q[1] - z) < d);
const inHouse = (x, z, m = 0) => Math.abs(x) < 12.4 + m && z > -31 - m && z < -13.5 + m;

G.buildGround = scene => {
  const n = 200, g = new THREE.PlaneGeometry(128, 128, n, n); g.rotateX(-PI / 2); const P = g.attributes.position, C = [];
  const a = new THREE.Color('#5f9a3e'), b = new THREE.Color('#86b04a'), s = new THREE.Color('#dcc291'), m = new THREE.Color('#40523f'), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), h = G.ground(x, z); P.setY(i, h); c.copy(a).lerp(b, .5 + .5 * Math.sin(x * .31 + Math.sin(z * .27) * 2)); const inland = Math.hypot(x - G.POND[0], z - G.POND[1]) < 13; c.lerp(inland ? m : s, ss(.42, -.1, h)); C.push(c.r, c.g, c.b) }
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); scene.add(new THREE.Mesh(g, G.mat), stones.mesh());
  const far = new Kit(); for (let i = 0; i < 26; i++) { const t = i / 26 * 6.283 + rnd(.2), d = rnd(150, 270), w = rnd(26, 64); far.add(ball(1, 12, 8), '#3a5a63', M(Math.cos(t) * d, -4, Math.sin(t) * d, 0, rnd(3), 0, w, rnd(9, 26), w * .6)) } scene.add(far.mesh());
};

/* ---- grass and flowers, thousands of them, moved by wind and by her ---- */
const patches = (geo, mat, cells, second) => { const G1 = new THREE.Group(); for (const list of cells) { const g = new THREE.BufferGeometry(), n = list.length, a = new Float32Array(n * 3), b = new Float32Array(n * 3), box3 = new THREE.Box3(), p = V(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); if (geo.index) g.setIndex(geo.index); const m = new THREE.InstancedMesh(g, mat, n);
  list.forEach((q, i) => { m.setMatrixAt(i, q[0]); a.set(q[1], i * 3); if (q[2]) b.set(q[2], i * 3); box3.expandByPoint(p.setFromMatrixPosition(q[0])) }); g.setAttribute('iC', new THREE.InstancedBufferAttribute(a, 3)); if (second) g.setAttribute('iN', new THREE.InstancedBufferAttribute(b, 3)); g.boundingSphere = box3.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 1.6; G1.add(m) } return G1 };
const plant = (geo, count, spot, extra) => { const cells = {}, c = new THREE.Color(); let i = 0, tries = 0; while (i < count && tries++ < count * 12) { const q = spot(); if (!q) continue; c.set(q.c); const j = rnd(.86, 1.14), e = q.m.elements, key = Math.floor(e[12] / 12) + ',' + Math.floor(e[14] / 12); (cells[key] ??= []).push([q.m, [c.r * j, c.g * j, c.b * j]]); i++ } return patches(geo, extra.mat, Object.values(cells)) };
const tuft = flower => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: G.U,
  vertexShader: G.glsl + `uniform vec3 uFoot; attribute vec3 iC; attribute float tip; varying vec3 vC; varying vec3 vW;
    void main(){ vec3 o = (modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz; float rv = reveal(o.xz), h = hash(o.xz);
      float g = ${flower ? 'smoothstep(h*.55,h*.55+.42,rv); g *= 1.+.35*sin(min(g,1.)*3.14)' + (G.LOSS ? '; g *= 1.-smoothstep(h*.7,h*.7+.2,uDead)' : '') : 'mix(.70,1.12,rv)' + (G.PATH ? '*1.12' : '')};${G.PATH ? ' g *= 1.-.94*smoothstep(.22,.55,way(o.xz)); g *= 1.-uSnow*.45;' + (G.SNOW ? ' g *= 1.-.50*smoothstep(2.5,4.,uFg);' : '') : ''}
      vec4 w = modelMatrix*instanceMatrix*vec4(position*g,1.); float y = max(w.y-o.y,0.);
      float gust = noise(o.xz*.11+uTime*vec2(.5,.32)); w.x += (sin(uTime*2.1+o.x*.6+o.z*.3)*.10+gust*.42-.16)*y;${G.LOSS ? ' { float gs = noise(o.xz*.16+uTime*vec2(1.4,-1.1)); w.x += uWind*(.35+gs*.9)*y; w.z -= uWind*(.10+gs*.4)*y; w.y -= uWind*(.10+.35*gs)*y*.6; }' : ''} w.z += cos(uTime*1.7+o.z*.7)*.09*y;
      vec2 a = o.xz-uFoot.xz; float d = length(a)+.001; float push = (1.-smoothstep(.15,1.25,d)); w.xz += a/d*push*y*1.1; w.y -= push*y*.55;
      vec3 b = ${flower ? 'mix(vec3(.25,.5,.2), iC, step(.5,tip))' : 'iC*mix(.62,1.38,tip)'};
      vC = shade(b, normalize(vec3((h-.5)*.5,1.,(fract(h*7.)-.5)*.5)), w.xyz, rv); vC += b*tip*rv*vec3(.20,.16,.05) + b*tip*gust*.16${flower ? ' + iC*step(.5,tip)*rv*.35' : ''}; vC = fogged(vC,w.xyz); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 vC; void main(){ gl_FragColor = vec4(vC,1.); }` });
function tri(list, ix) { const p = [], t = []; list.forEach(q => { p.push(q[0], q[1], q[2]); t.push(q[3]) }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('tip', new THREE.Float32BufferAttribute(t, 1)); if (ix) g.setIndex(ix); return g }
G.buildGrass = scene => {
  const L = [], IX = []; for (let i = 0; i < 6; i++) { const a = i * 1.047 + rnd(.6), r = rnd(.04, .24), x = Math.cos(a) * r, z = Math.sin(a) * r, h = rnd(.34, .68), f = rnd(6), dx = Math.cos(f) * .032, dz = Math.sin(f) * .032, bx = Math.cos(a) * h * .16, bz = Math.sin(a) * h * .16;
    const A = [x - dx, 0, z - dz, 0], B = [x + dx, 0, z + dz, 0], C = [x - dx * .75 + bx * .4, h * .55, z - dz * .75 + bz * .4, .55], D = [x + dx * .75 + bx * .4, h * .55, z + dz * .75 + bz * .4, .55], E = [x + bx * 1.6, h, z + bz * 1.6, 1]; const o = L.length; L.push(A, B, C, D, E); IX.push(o, o + 1, o + 3, o, o + 3, o + 2, o + 2, o + 3, o + 4) }
  scene.add(plant(tri(L, IX), G.low ? 11000 : 22000, () => { const a = rnd(6.283), r = Math.sqrt(rnd()) * 47, x = Math.cos(a) * r, z = Math.sin(a) * r, h = G.ground(x, z); if (h < .12 || inHouse(x, z) || nearPath(x, z, .82)) return; const s = rnd(.75, 1.35); return { m: M(x, h - .03, z, 0, rnd(6), 0, s), c: pick(['#5f9f3c', '#74ab42', '#8fbd4e', '#4f9147']) } }, { mat: tuft(false) }));
  const F = [], st = .012, H = .42; F.push([-st, 0, 0, 0], [st, 0, 0, 0], [0, H, 0, .1]); for (let i = 0; i < 6; i++) { const a = i * 1.047, b = a + .52, c = a - .52, R = .115; F.push([0, H, 0, 1], [Math.cos(c) * R * .7, H + .03, Math.sin(c) * R * .7, 1], [Math.cos(a) * R, H + .055, Math.sin(a) * R, 1], [0, H, 0, 1], [Math.cos(a) * R, H + .055, Math.sin(a) * R, 1], [Math.cos(b) * R * .7, H + .03, Math.sin(b) * R * .7, 1]) }
  scene.add(plant(tri(F), G.low ? 2600 : 5200, () => { const k = pick(G.LAMPS), a = rnd(6.283), r = 1.4 + Math.sqrt(rnd()) * 13, x = k[0] + Math.cos(a) * r, z = k[1] + Math.sin(a) * r, h = G.ground(x, z); if (h < .15 || inHouse(x, z) || nearPath(x, z, .75) || Math.sin(x * .5) * Math.cos(z * .45) + rnd(-.6, .6) < 0) return; return { m: M(x, h - .02, z, rnd(-.2, .2), rnd(6), rnd(-.2, .2), rnd(.6, 1.25)), c: pick(['#ffffff', '#ffd45a', '#ff8fa8', '#ff6f61', '#c9a2ff', '#fff1c4']) } }, { mat: tuft(true) }));
};

/* ---- trees ---- */
const leafMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: G.U,
  vertexShader: G.glsl + `attribute vec3 iC, iN; varying vec3 vC; varying vec2 vP; void main(){ vec3 o = (modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz; float h = hash(o.xz+o.y), rv = reveal(o.xz); vec4 w = modelMatrix*instanceMatrix*vec4(position*mix(.86,1.12,rv)${G.NIGHT ? '*smoothstep(1.,4.2,distance(o,cameraPosition))' : ''}${G.LOSS ? '*(1.-smoothstep(h*.86,h*.86+.10,uDead*1.02))*smoothstep(1.,4.2,distance(o,cameraPosition))' : ''},1.);
    w.xyz += vec3(sin(uTime*1.1+o.x*.4+o.y*.5),sin(uTime*2.3+h*30.)*.35,cos(uTime*.9+o.z*.4))*.09; vC = shade(iC*(.8+.4*h), normalize(iN+vec3(0.,.25,0.)), w.xyz, rv); vC += iC*rv*.10*h; vC = fogged(vC,w.xyz); vP = position.xy; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 vC; varying vec2 vP; void main(){ gl_FragColor = vec4(vC*(.92+vP.y*.5),1.); }` });
const leafGeo = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -.25, 0, .19, 0, .03, 0, .29, 0, 0, -.25, 0, 0, .29, 0, -.19, 0, .03], 3)); return g };
G.trunks = []; G.crowns = [];
G.buildTrees = scene => {
  const wood = new Kit(), leaves = [], up = V(0, 1, 0);
  const grow = (p, d, len, r, depth, T) => { const e = p.clone().addScaledVector(d, len), q = new THREE.Quaternion().setFromUnitVectors(up, d); wood.add(cyl(r * .68, r, len * 1.06, 7), T.bark, new THREE.Matrix4().compose(p.clone().lerp(e, .5), q, V(1, 1, 1)), { vary: .14 });
    if (!depth) { const n = G.low ? T.n * .6 : T.n; for (let i = 0; i < n; i++) { const v = V(rnd(-1, 1), rnd(-.7, 1), rnd(-1, 1)).normalize(), l = e.clone().addScaledVector(v, Math.cbrt(rnd()) * T.puff); leaves[leaves.length - 1].push([l, v, pick(T.leaf)]) } return }
    const k = depth > 2 ? 4 : 3; for (let i = 0; i < k; i++) { const a = i / k * 6.283 + rnd(1.2), o = rnd(.45, .85) * T.wide, n = V(d.x + Math.cos(a) * o, d.y * rnd(.65, .95) + T.lift, d.z + Math.sin(a) * o).normalize(); grow(e, n, len * rnd(.62, .8), r * .62, depth - 1, T) } };
  const tree = (x, z, s, T, depth = 2) => { const y = G.ground(x, z); leaves.push([]); G.trunks.push([x, z, s * .34 + .25]); G.crowns.push([x, y + s * (depth > 2 ? 4.6 : 3.5), z, s * (depth > 2 ? 2.5 : 1.75)]); grow(V(x, y - .3, z), V(rnd(-.1, .1), 1, rnd(-.1, .1)).normalize(), s * 2, s * .3, depth, T); for (let i = 0; i < 5; i++) { const a = i * 1.257 + rnd(.5); wood.add(cyl(.04, s * .17, s * 1.2, 5), T.bark, M(x + Math.cos(a) * s * .36, y + .12, z + Math.sin(a) * s * .36, Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15)) } };
  const flame = { bark: '#6b4a3c', leaf: ['#ff5a36', '#ff7a3d', '#f43f3a', '#ffa14a', '#d93434'], n: 58, puff: 1.5, wide: 1.25, lift: .1 }, green = { bark: '#5d4a3d', leaf: ['#4f9a4a', '#6db352', '#3f8a52', '#8cc25a'], n: 120, puff: 1.75, wide: 1, lift: .2 }, gold = { bark: '#6e5644', leaf: ['#ffc93f', '#ffdc68', '#f6ad35', '#ffe995'], n: 115, puff: 1.55, wide: 1, lift: .18 }, plum = { bark: '#5a4650', leaf: ['#b98cff', '#d6a8ff', '#9a74ea', '#f0c4ff'], n: 66, puff: 1.5, wide: 1.05, lift: .15 };
  tree(-22, 4, 2.1, flame, 3); tree(-30.5, -14, 1.75, plum, 3);
  for (const [x, z, s, T] of [[13, 25, 1.35, gold], [-8, 31, 1.3, green], [-24, 20, 1.4, green], [30, 17, 1.4, green], [34, -4, 1.35, gold], [-17, -25, 1.55, green], [17.5, -27, 1.6, green], [-36, 3, 1.3, gold], [9, 36, 1.15, plum], [-10, -36, 1.4, green], [8, -37, 1.5, green], [27, -29, 1.3, flame]]) tree(x, z, s, T);
  const by = G.ground(-22, 4) + 3.95; wood.add(cyl(.11, .3, 6.6, 8), '#6b4a3c', M(-19.0, by + .13, 5.150, 0, -.36, -PI / 2 + .05)); G.BRANCH = V(-17, by, 5.900);
  scene.add(wood.mesh()); const k = new THREE.Color(); scene.add(patches(leafGeo(), leafMat, leaves.map(t => t.map(([p, v, h]) => (k.set(h), [M(p.x, p.y, p.z, rnd(6), rnd(6), rnd(6), rnd(.9, 1.7)), [k.r, k.g, k.b], [v.x, v.y, v.z]]))), true));
  const bush = new Kit(); for (let i = 0; i < 46; i++) { const a = rnd(6.283), r = rnd(12, 42), x = Math.cos(a) * r, z = Math.sin(a) * r, h = G.ground(x, z); if (h < .3 || inHouse(x, z, 1) || nearPath(x, z, 1.5) || G.LAMPS.some(l => Math.hypot(l[0] - x, l[1] - z) < 3)) continue; if (rnd() < .5) bush.add(new THREE.DodecahedronGeometry(rnd(.3, .8), 0), '#8b8f94', M(x, h, z, rnd(3), rnd(3), 0, 1, .7, 1)); else for (let j = 0; j < 4; j++) bush.add(ball(rnd(.35, .7), 8, 6), pick(['#4b8a48', '#5f9f4c']), M(x + rnd(-.6, .6), h + rnd(.1, .4), z + rnd(-.6, .6)), { sway: .015 }) } scene.add(bush.mesh());
};

Object.assign(G, { plant, patches, tuft, tri, leafMat, leafGeo });

/* ---- the golden house ---- */
const arch = (w, h) => { const s = new THREE.Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, PI, false); s.lineTo(-r, 0); return s };
G.buildHouse = scene => {
  const K = new Kit(), X = G.HOUSE.x, Z = G.HOUSE.z, Y = 1, wall = '#e0a672', wall2 = '#e9b784', trim = '#fbeed6', green = '#2f8571', roof = '#a8543f', dark = '#7c5a4a';
  const b = (w, h, d, c, x, y, z, o) => K.add(box(w, h, d), c, M(X + x, Y + y, Z + z, 0, o?.ry || 0, 0), Object.assign({ vary: .05 }, o));
  const flat = (s, c, x, y, z, ry = 0, em = 0) => K.add(new THREE.ShapeGeometry(s, 10), c, M(X + x, Y + y, Z + z, 0, ry, 0), { em, vary: .02 });
  const solid = (s, d, c, x, y, z, ry = 0) => K.add(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 }), c, M(X + x, Y + y, Z + z, 0, ry, 0), { vary: .04 });
  b(23, 1.4, 14.6, '#c9b497', 0, -.35, .6); b(22.4, .18, 14, trim, 0, .42, .6);
  for (let i = 0; i < 4; i++) b(7.4 - i * .55, .26, .55, '#d8c5a6', 0, -.55 + i * .26, 9.3 - i * .5);
  b(20, 4.7, 9, wall, 0, 2.8, -1.4); b(20.4, .36, 12, trim, 0, 5.2, .1); b(20, 4.2, 9, wall2, 0, 7.45, -1.4); b(21, .4, 10, trim, 0, 9.72, -1.4); b(20.4, .22, 9.4, wall, 0, 10, -1.4);
  let em = 0; const next = () => 1 + (em++ * 5 % 7);
  const window_ = (x, y, z, w, h, ry = 0) => { const nx = Math.sin(ry), nz = Math.cos(ry), rx = nz, rz = -nx; solid(arch(w + .44, h + .24), .1, trim, x + nx * .02, y - .1, z + nz * .02, ry); flat(arch(w, h), '#ffd58a', x + nx * .15, y, z + nz * .15, ry, next());
    const bar = (a, c, d, e) => b(a, c, .07, trim, x + nx * .18 + rx * d, y + e, z + nz * .18 + rz * d, { ry }); bar(.07, h, 0, h / 2); bar(w, .07, 0, h * .38); bar(w, .07, 0, h * .68);
    for (const s of [-1, 1]) { const d = s * (w / 2 + .44); b(.6, h - w * .3, .09, green, x + nx * .2 + rx * d, y + (h - w * .3) / 2, z + nz * .2 + rz * d, { ry: ry + s * .3 }); for (let i = 1; i < 6; i++) b(.44, .05, .05, '#5bb09a', x + nx * .28 + rx * d, y + i * (h - w * .3) / 6, z + nz * .28 + rz * d, { ry: ry + s * .3 }) } b(w + .7, .12, .34, trim, x + nx * .16, y - .14, z + nz * .16, { ry }) };
  for (let i = 0; i < 7; i++) { const x = -8.55 + i * 2.85; if (i === 3) { solid(arch(2.1, 3.7), .12, trim, x, .5, 3.1); flat(arch(1.7, 3.45), '#ffca78', x, .5, 3.25, 0, 1); b(.08, 3.3, .08, dark, x, 2.1, 3.3); b(1.7, .08, .08, dark, x, 2.9, 3.3) } else window_(x, 1.35, 3.1, 1.15, 2.3); if (i !== 3) window_(x, 6.1, 3.1, 1.15, 2.4); else { solid(arch(1.9, 3), .12, trim, x, 5.5, 3.1); flat(arch(1.5, 2.8), '#ffd58a', x, 5.5, 3.25, 0, 1); b(.07, 2.7, .08, dark, x, 6.8, 3.3) } }
  for (const s of [-1, 1]) for (const z of [-3.6, .6]) { window_(s * 10, 1.35, z, 1.15, 2.3, s * PI / 2); window_(s * 10, 6.1, z, 1.15, 2.4, s * PI / 2) }
  for (let i = 0; i < 7; i++) { const x = -8.55 + i * 2.85; window_(x, 1.35, -5.9, 1.15, 2.3, PI); window_(x, 6.1, -5.9, 1.15, 2.4, PI) }
  const bay = 20 / 7, hole = arch(bay - .72, 3.55); for (let i = 0; i < 7; i++) { const s = new THREE.Shape(), w = bay / 2; s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, 4.55); s.lineTo(-w, 4.55); s.lineTo(-w, 0); s.holes.push(new THREE.Path(hole.getPoints(10))); solid(s, .34, wall2, -10 + bay * (i + .5), .5, 5.7) }   // veranda arches
  for (let i = 0; i < 8; i++) { const x = -10 + bay * i; b(.52, .3, .52, trim, x, .66, 5.88); K.add(cyl(.18, .22, 2.4, 10), trim, M(X + x, Y + 2, Z + 5.98)); b(.5, .22, .5, trim, x, 3.26, 5.9) }
  b(.4, 4.6, 3, wall, -9.8, 2.8, 4.4); b(.4, 4.6, 3, wall, 9.8, 2.8, 4.4); b(20.6, .16, .16, trim, 0, 6.3, 5.95); for (let i = 0; i < 48; i++) K.add(cyl(.05, .08, .85, 6), trim, M(X - 10.1 + i * .43, Y + 5.8, Z + 5.95));  // upper balcony
  for (let i = 0; i < 8; i++) { const x = -10.3 + i * 2.943; b(.46, 1.1, .46, trim, x, 10.55, 3.4); K.add(ball(.24, 10, 8), trim, M(X + x, Y + 11.3, Z + 3.4)) } b(20.6, .16, .2, trim, 0, 10.95, 3.4); for (let i = 0; i < 58; i++) K.add(cyl(.045, .07, .72, 5), trim, M(X - 10.1 + i * .354, Y + 10.5, Z + 3.4));
  const g = new THREE.Shape(); g.moveTo(-3, 0); g.lineTo(3, 0); g.quadraticCurveTo(2.5, 1.2, 1.2, 1.5); g.quadraticCurveTo(.7, 2.7, 0, 2.8); g.quadraticCurveTo(-.7, 2.7, -1.2, 1.5); g.quadraticCurveTo(-2.5, 1.2, -3, 0); solid(g, .4, wall2, 0, 9.9, 3.3); flat(new THREE.Shape(new THREE.EllipseCurve(0, 1.15, .52, .52, 0, 6.29).getPoints(20)), '#ffd58a', 0, 9.9, 3.75, 0, 2);
  b(6.4, 2.6, 5, wall2, 0, 11.4, -2.5); b(7, .3, 5.6, trim, 0, 12.8, -2.5); for (const x of [-1.7, 0, 1.7]) flat(arch(.85, 1.5), '#ffd58a', x, 10.7, .03, 0, 3); K.add(new THREE.ConeGeometry(4.6, 1.9, 4), roof, M(X, Y + 13.9, Z - 2.5, 0, PI / 4, 0, 1, 1, .8)); K.add(cyl(.05, .09, 1.1, 6), trim, M(X, Y + 15.2, Z - 2.5));
  for (let i = 0; i < 44; i++) { const t = i / 43, x = -10.2 + t * 20.4, y = 9.35 - Math.abs(Math.sin(t * PI * 7)) * .55; K.add(ball(.085, 6, 5), '#ffe2a0', M(X + x, Y + y, Z + 3.75), { em: 7 }) }   // festival lights
  for (const x of [-9, -6.1, 6.1, 9]) { K.add(cyl(.36, .26, .6, 10), '#c0684a', M(X + x, Y + .8, Z + 6.9)); for (let j = 0; j < 7; j++) K.add(ball(.24, 7, 6), pick(['#4f9a4a', '#6db352', '#ff7f8f']), M(X + x + rnd(-.25, .25), Y + 1.25 + rnd(.35), Z + 6.9 + rnd(-.25, .25)), { sway: .01 }) }
  scene.add(K.mesh(G.mat2));
  G.STARS = [V(X - 3.4, 18.6, Z - 1), V(X + 3.5, 19.5, Z - 2)];
};
}
