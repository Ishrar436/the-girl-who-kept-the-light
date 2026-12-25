/* Light, sky, water, and the materials everything is painted with.
   The idea: the garden starts in blue night. Each lamp she lights pushes a circle
   of colour outward (see reveal), and everything inside it wakes up. */
const G = {};
G.NIGHT = document.body.dataset.chapter === '2';                          // chapter two has its own sky and light
G.LOSS = document.body.dataset.chapter === 'loss';                       // the night the stars went out: the world can go dark, grey and bare
G.PATH = document.body.dataset.chapter === 'path';                       // the path she made: days, seasons and years
G.LIFE = document.body.dataset.part === 'life';                          // chapter five: her life in the city
G.SNOW = G.LIFE || document.body.dataset.part === 'snow';                          // chapter four: the same land, a warm room, and a frozen garden
G.low = matchMedia('(pointer:coarse)').matches || innerWidth < 700;   // lighter settings for phones
G.V = (x, y, z) => new THREE.Vector3(x, y, z);

G.U = {
  uTime: { value: 0 }, uWarm: { value: 0 }, uGlow: { value: 1 },
  uLamp: { value: 1 }, uWind: { value: 0 }, uClear: { value: 0 }, uVil: { value: 0 },   // her lantern, the wind, how clear the sky is, light from the village windows
  uDark: { value: 0 }, uGrey: { value: 0 }, uDead: { value: 0 }, uFlash: { value: 0 }, uVig: { value: 0 }, uHome: { value: 1 },   // clouds over the sky, colour lost, leaves lost, lightning, black edges, warmth of the house
  uS0: { value: G.V(.9, .7, .6) }, uS1: { value: G.V(.3, .45, .66) }, uSunC: { value: G.V(1, .8, .6) }, uAm: { value: G.V(.5, .55, .7) }, uGr: { value: G.V(.3, .3, .3) }, uNt: { value: 0 }, uCl: { value: .4 }, uFg: { value: 1 }, uSnow: { value: 0 }, uWay: { value: null },   // chapter three: sky, sun, shade, how much night, cloud, mist and snow there is, and where she has walked
  uPlayer: { value: G.V(0, 1.5, 30) }, uFoot: { value: G.V(0, 0, 30) },
  uMoon: { value: G.V(.43, .245, -.87).normalize() },
  uL: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, .01, 0)) },  // x, z, radius, power
  uLY: { value: [0, 0, 0, 0, 0, 0] }
};
if (G.LIFE) Object.assign(G.U, { uSa: { value: null }, uSd: { value: null }, uSaM: { value: new THREE.Matrix4() }, uSdM: { value: new THREE.Matrix4() }, uSk: { value: 0 }, uCe: { value: new THREE.Vector4(6, 3, 6, 0) }, uCl2: { value: G.V(1, 1, 1) }, uIn: { value: 0 } });   // chapter five: real shadows from the sun, and shining floors

G.glsl = (G.NIGHT ? '#define NIGHT\n' : '') + (G.LOSS ? '#define LOSS\n' : '') + (G.PATH ? '#define PATH\nuniform vec3 uS0, uS1, uSunC, uAm, uGr; uniform float uNt, uCl, uFg, uSnow; uniform sampler2D uWay;\nfloat way(vec2 p){ return texture2D(uWay, vec2((p.x+40.)/80., (p.y+380.)/400.)).r; }\n' : '') + /* glsl */`
${G.LIFE ? `#define LIFE
uniform sampler2D uSa, uSd; uniform mat4 uSaM, uSdM; uniform float uSk; uniform vec4 uCe; uniform vec3 uCl2; uniform float uIn;
float shB(sampler2D s, vec2 uv, float z, float N){ vec2 p = uv*N-.5, f = fract(p), i = (floor(p)+.5)/N; float e = 1./N; vec4 d = vec4(texture2D(s,i).r, texture2D(s,i+vec2(e,0.)).r, texture2D(s,i+vec2(0.,e)).r, texture2D(s,i+vec2(e,e)).r); vec4 k = step(vec4(z), d); return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y); }
float shM(sampler2D s, mat4 m, vec3 w, float N, float b){ vec3 q = (m*vec4(w,1.)).xyz*.5+.5; if(q.x < .002 || q.y < .002 || q.x > .998 || q.y > .998 || q.z > .999) return 1.; q.z -= b; ${G.low ? 'return shB(s,q.xy,q.z,N);' : 'float e = .8/N; return .25*(shB(s,q.xy+vec2(e,e*.4),q.z,N)+shB(s,q.xy+vec2(-e*.4,e),q.z,N)+shB(s,q.xy+vec2(-e,-e*.4),q.z,N)+shB(s,q.xy+vec2(e*.4,-e),q.z,N));'} }
float sunOn(vec3 w, vec3 n){ return uSk < .01 ? 1. : mix(1., shM(uSa,uSaM,w+n*.14,${G.low ? '1536.' : '2048.'},.0012), uSk); }
float sunAll(vec3 w, vec3 n){ return uSk < .01 ? 1. : min(sunOn(w,n), mix(1., shM(uSd,uSdM,w+n*.04,${G.low ? '768.' : '1024.'},.0016), uSk)); }
` : ''}uniform float uTime, uWarm, uGlow, uLamp, uWind, uClear, uVil, uDark, uDead, uFlash, uHome; uniform vec3 uPlayer, uMoon; uniform vec4 uL[6]; uniform float uLY[6];
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*noise(p); p = p*2.03 + 17.; a *= .5; } return s; }
float reveal(vec2 p){ float r = 0.; float w = sin(p.x*1.3+p.y*.7)*.7 + sin(p.y*1.9-p.x*.6)*.5;
  for(int i=0;i<6;i++){ float R = uL[i].z; r = max(r, uL[i].w*(1.-smoothstep(R*.6, R, distance(p,uL[i].xy)+w))); }
  #ifdef NIGHT
    r = max(r, uLamp*.92*(1.-smoothstep(1.5,7.5,distance(p,uPlayer.xz)+w*.6)));
  #endif
  #ifdef LOSS
    r = max(r, uLamp*.85*uDark*(1.-smoothstep(1.,1.5+5.*uLamp,distance(p,uPlayer.xz)+w*.5)));
  #endif
  return max(r, uWarm); }
vec3 skyCol(vec3 d){
  #ifdef NIGHT
    float y = d.y; vec3 q = mix(vec3(.17,.36,.44), vec3(.085,.215,.335), smoothstep(-.02,.15,y)); q = mix(q, vec3(.038,.100,.225), smoothstep(.08,.42,y)); q = mix(q, vec3(.016,.042,.115), smoothstep(.35,.95,y));
    return q + uWarm*vec3(.10,.055,.02)*(1.-smoothstep(0.,.45,y)) + uVil*vec3(.05,.03,.012)*(1.-smoothstep(0.,.3,y));
  #endif
  #ifdef PATH
    float y = max(d.y,0.), sa = max(dot(normalize(d), uMoon), 0.); vec3 q = mix(uS0, uS1, pow(smoothstep(-.03,.62,y),.72)); return q + uSunC*(pow(sa,5.)*.16 + pow(sa,28.)*.30)*(1.-uCl*.75) + uFlash*vec3(.8);
  #endif
  float h = d.y; vec2 f = normalize(d.xz + 1e-4); float w = .5 + .5*dot(f, normalize(vec2(-.75,-.66))); w *= w;
  vec3 hor = mix(vec3(.22,.32,.50), vec3(.98,.60,.42), w*.9);
  vec3 low = mix(vec3(.16,.25,.46), vec3(.48,.36,.52), w);
  vec3 c = mix(hor, low, smoothstep(-.02,.13,h)); c = mix(c, vec3(.075,.145,.335), smoothstep(.08,.36,h)); c = mix(c, vec3(.022,.045,.14), smoothstep(.3,.95,h));
  float a = max(dot(normalize(d), uMoon), 0.); c += vec3(.42,.47,.55)*(pow(a,10.)*.22 + pow(a,60.)*.42);
  #ifdef LOSS
    c = mix(c, mix(vec3(.150,.176,.212), vec3(.026,.032,.046), smoothstep(-.02,.46,h)), uDark) + uFlash*vec3(.30,.36,.46)*(.35+.65*exp(-h*3.));
  #endif
  return c + uWarm*vec3(.07,.035,.0)*(1.-smoothstep(0.,.5,h)); }
vec3 fogged(vec3 c, vec3 wp){ vec3 v = wp - cameraPosition; float d = length(v); vec3 dir = v/d; dir.y = max(dir.y, 0.)*.6;
  #ifdef NIGHT
    d *= 1.-uClear*.30;
  #else
    d *= 1.-uClear*.55;
  #endif
  #ifdef PATH
    d *= uFg;
  #endif
  float f = 1. - exp(-pow(d*.0098, 1.7)); f = min(1., f + .16*exp(-max(wp.y+.2,0.)*.9)*smoothstep(10.,60.,d)); return mix(c, skyCol(dir), f); }
vec3 shade(vec3 b, vec3 n, vec3 wp, float rv){
  #ifdef NIGHT
    rv = max(rv, uVil*.62*(1.-smoothstep(.5,7.,wp.y))); vec3 pd = uPlayer-wp; float pq = dot(pd,pd), pg = dot(b,vec3(.32,.5,.18)), pm = dot(n,uMoon)*.5+.5;
    vec3 pc = mix(mix(vec3(pg)*vec3(.40,.80,1.0), b*vec3(.50,.74,.92), .55), b*vec3(1.04,.95,.80), rv*.92);
    vec3 pl = mix(vec3(.27,.42,.62), vec3(.64,.90,1.14), pm*pm)*(.66+.34*(n.y*.5+.5)); pl = mix(pl, mix(vec3(.46,.38,.40),vec3(.98,.86,.70),pm), rv*.55);
    pl += vec3(1.75,.96,.38)*uLamp*(clamp(dot(n,normalize(pd))*.6+.4,0.,1.)/(1.+pq*.13)) + vec3(.95,.52,.20)*uVil*(1.-smoothstep(0.,6.5,wp.y))*(.55+.45*n.y*n.y);
    for(int i=0;i<6;i++){ if(uL[i].w < .01) continue; vec3 e = vec3(uL[i].x,uLY[i],uL[i].y)-wp; float k = dot(e,e); pl += vec3(1.35,.74,.28)*uL[i].w*(clamp(dot(n,normalize(e))*.5+.5,0.,1.)/(2.3+k*.12)); }
    return pc*pl;
  #endif
  #ifdef PATH
    ${G.SNOW ? '#ifndef DRY\n float sk = uSnow*(1.-max(reveal(wp.xz), .85*uClear*(1.-smoothstep(.8,2.4,distance(wp.xz,uPlayer.xz))))); b = mix(b, vec3(.86,.91,1.), sk*smoothstep(.15,.65,n.y+.25*noise(wp.xz*1.7)-.1));\n #endif\n' : 'b = mix(b, vec3(.86,.91,1.), uSnow*smoothstep(.15,.65,n.y+.25*noise(wp.xz*1.7)-.1));'} float mm = dot(n,uMoon)*.5+.5; vec3 pd = uPlayer-wp; float pq = dot(pd,pd);
    
    #ifdef LIFE
      vec3 pl = mix(uGr, uAm, n.y*.5+.5) + uSunC*(max(dot(n,uMoon),0.)*sunAll(wp,n)*1.10 + mm*mm*.20)*(1.-uCl*.45); if(uIn > .5 && abs(wp.x) > 15.06 && wp.y < 4.62) pl = pl*.35+vec3(.92,.84,.72)*(.62+.30*n.y*n.y+.16*abs(n.x));
    #else
      vec3 pl = mix(uGr, uAm, n.y*.5+.5) + uSunC*mm*mm*(1.-uCl*.45) + uFlash*vec3(2.);
    #endif
   
    pl += vec3(1.75,.96,.38)*uLamp*(.06+.94*uNt)*(clamp(dot(n,normalize(pd))*.55+.5,0.,1.)/(1.+pq*.16));
    for(int i=0;i<6;i++){ if(uL[i].w < .01) continue; vec3 e = vec3(uL[i].x,uLY[i],uL[i].y)-wp; float k = dot(e,e); pl += vec3(1.25,.70,.27)*uNt*uL[i].w*(clamp(dot(n,normalize(e))*.5+.5,0.,1.)/(1.+k*.10)); }
    return b*pl;
  #endif
  vec2 hb = max(abs(wp.xz-vec2(0.,-22.5))-vec2(9.5,7.2), 0.); float hw = exp(-dot(hb,hb)*.045)*(1.-smoothstep(9.,17.,wp.y)*.45);
  #ifdef LOSS
    hw *= uHome;
  #endif
  rv = max(rv, hw*min(.95,.42+uGlow*.09)); float g = dot(b, vec3(.32,.5,.18));
  #ifdef LOSS
    b = mix(b, vec3(g)*vec3(.92,.86,.80)*.9, uDead*.72);
  #endif
  vec3 night = mix(vec3(g)*vec3(.40,.74,1.0), b*vec3(.46,.68,.92), .55)*.94;
  vec3 c = mix(night, b*vec3(1.,.93,.80), rv*.9);
  float m = dot(n, uMoon)*.5 + .5, s = n.y*.5 + .5;
  vec3 L = mix(vec3(.23,.33,.56), vec3(.80,.93,1.12), m*m) * (.65+.35*s);
  L = mix(L, mix(vec3(.56,.48,.52), vec3(1.05,.95,.82), m)*(.7+.3*s), rv*.72);
  vec3 d = uPlayer - wp; float q = dot(d,d);
  #ifdef LOSS
    L *= 1.-uDark*.60; L += uFlash*vec3(.75,.88,1.1)*(.35+.65*m); L += vec3(1.75,.92,.36)*uLamp*(1.+uDark*1.5)*(1.-rv*.35)*(clamp(dot(n,normalize(d))*.55+.5,0.,1.)/(1.+q*mix(.50,.13,uLamp)));
  #else
  L += vec3(1.55,.88,.38)*(1.-rv*.62)*(clamp(dot(n,normalize(d))*.55+.5,0.,1.)/(1.+q*.15));
  #endif
  for(int i=0;i<6;i++){ if(uL[i].w < .01) continue; vec3 e = vec3(uL[i].x,uLY[i],uL[i].y)-wp; float k = dot(e,e); L += vec3(.95,.50,.18)*uL[i].w*(clamp(dot(n,normalize(e))*.5+.5,0.,1.)/(1.+k*.11)); }
  L += vec3(1.,.55,.20)*hw*(.24+uGlow*.040);
  return c*L; }
`;

/* the paint used on almost every solid thing. aux.x = window/lamp group, aux.y = how much it sways */
G.paint = (o = {}) => new THREE.ShaderMaterial({
  uniforms: Object.assign({}, G.U, o.uniforms), vertexColors: true, side: o.side || THREE.FrontSide,
  vertexShader: (o.dry ? '#define DRY\n' : '') + G.glsl + /* glsl */`
    attribute vec2 aux; varying vec3 vN, vC, vW; varying float vE;
    void main(){ mat4 im = mat4(1.);
      #ifdef USE_INSTANCING
        im = instanceMatrix;
      #endif
      vec4 w = modelMatrix*im*vec4(position,1.); w.xyz += vec3(sin(uTime*1.7+w.x*.8+w.y), 0., cos(uTime*1.3+w.z*.7+w.y))*aux.y;
      vN = normalize(mat3(modelMatrix)*mat3(im)*normal); vC = color; vW = w.xyz; vE = aux.x; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: (o.dry ? '#define DRY\n' : '') + G.glsl + /* glsl */`
    varying vec3 vN, vC, vW; varying float vE;
    void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; float rv = reveal(vW.xz);
      vec3 b = vC*(.90+.2*fbm(vW.xz*1.6+vW.y*1.3));${o.way ? ' { float wy = way(vW.xz); wy = smoothstep(.28,.62,wy+(noise(vW.xz*2.6)-.5)*.42); b = mix(b, mix(vec3(.52,.40,.28),vec3(.64,.51,.36),noise(vW.xz*4.)), wy*.9); }' : ''} vec3 c = shade(b, n, vW, rv);
      vec3 v = normalize(cameraPosition-vW); c += b*pow(1.-max(dot(n,v),0.),3.)*vec3(.35,.5,.8)*.5*max(uMoon.y+n.y*.5,0.);
      #ifdef LIFE
        if(vE < -.001){ vec3 r = reflect(-v,n); float fr = -vE*(.10+.90*pow(1.-max(dot(n,v),0.),4.)); vec3 e = skyCol(vec3(r.x,abs(r.y),r.z))*(uCe.w > .01 ? .22 : .85); if(uCe.w > .01 && r.y > .02){ vec2 h = vW.xz+r.xz*(uCe.x-vW.y)/r.y; vec2 q = abs(fract(h/uCe.yz)-.5)*uCe.yz; e += uCl2*uCe.w*smoothstep(.55,.15,q.x)*smoothstep(uCe.z*.42,uCe.z*.30,q.y); } c = mix(c, e, min(fr,.85)); vec3 hh = normalize(v+uMoon); c += uSunC*pow(max(dot(n,hh),0.),60.)*-vE*.6*sunOn(vW,n); }
      #endif
      if(vE > .001){ float on = clamp(uGlow-(vE-1.),0.,1.); vec3 offc = vC*${G.PATH ? '(uAm*.42+.04)' : 'vec3(.13,.19,.32)'};
      #ifdef LIFE
        { vec3 r = reflect(-v,n); float cl = fbm(r.xz*2.4/(abs(r.y)+.35)); offc = mix(offc*.7, skyCol(vec3(r.x,abs(r.y),r.z))*(.72+.4*cl), .30+.55*pow(1.-max(dot(n,v),0.),2.)); }
      #endif
      #ifdef NIGHT
        if(vE < .9) on = vE < .4 ? uLamp : 1.;
      #endif
      #ifdef PATH
        if(vE < .9) on = 1.;
      #endif
      float fl = .93+.07*sin(uTime*3.+vW.x*4.+vW.y*2.);
        c = mix(offc, vC*vec3(1.75,1.32,.82)*fl, on);
      #ifdef LOSS
        c *= 1.-(1.-on)*uDark*.80;
      #endif
      }
      gl_FragColor = vec4(fogged(c, vW), 1.); }`
});

/* collects many small shapes into one mesh, so phones only draw it once */
G.Kit = class {
  constructor() { this.p = []; this.n = []; this.c = []; this.a = [] }
  add(geo, color, m, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (m) g.applyMatrix4(m);
    const c = new THREE.Color(color), P = g.attributes.position, N = g.attributes.normal, j = 1 + (Math.random() - .5) * (o.vary ?? .1);
    for (let i = 0; i < P.count; i++) {
      this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i));
      this.c.push(c.r * j, c.g * j, c.b * j); this.a.push(o.em || 0, typeof o.sway === 'function' ? o.sway(P.getX(i), P.getY(i), P.getZ(i)) : o.sway || 0);
    } return this;
  }
  geo() { const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('aux', f(this.a, 2)); return g }
  mesh(mat) { return new THREE.Mesh(this.geo(), mat || G.mat) }
};
G.M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(G.V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), G.V(sx, sy, sz));
G.box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
G.cyl = (a, b, h, s = 10) => new THREE.CylinderGeometry(a, b, h, s);
G.ball = (r, w = 14, h = 10) => new THREE.SphereGeometry(r, w, h);
G.mat = G.paint(); G.mat2 = G.paint({ side: THREE.DoubleSide });

G.sky = () => { const m = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: G.U,
  vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position = p.xyww; }`,
  fragmentShader: G.glsl + /* glsl */`varying vec3 vD;
    void main(){ vec3 d = normalize(vD), c = skyCol(vec3(d.x,max(d.y,0.),d.z));
      #ifdef NIGHT
        vec2 sc = vec2(atan(d.x,d.z)*70., d.y*78.), si = floor(sc), sf = fract(sc)-.5; float sh = hash(si), up = smoothstep(.04,.35,d.y);
        float band = dot(d,normalize(vec3(.80,.45,-.25))), mw = exp(-band*band*26.), dust = fbm(vec2(band*7.,atan(d.x,d.z)*3.)+3.);
        c += uClear*up*mw*(vec3(.16,.20,.34)*(.35+dust) + vec3(.30,.20,.24)*pow(dust,3.)*1.6);
        if(sh > mix(.88,.64-mw*.18,uClear)){ vec2 o = vec2(hash(si+3.),hash(si+7.))*.6-.3; float tw = .6+.4*sin(uTime*(1.+sh*2.)+sh*90.); c += vec3(.92,.96,1.)*smoothstep(.05+.13*pow(hash(si+11.),4.),0.,length(sf-o))*tw*up*mix(.75,1.5,uClear); }
        vec2 np = d.xz/(d.y+.22); float cv = smoothstep(.38,.80,fbm(np*1.3+vec2(uTime*(.008+uWind*.03),2.)))*smoothstep(.02,.2,d.y); c = mix(c, vec3(.055,.115,.180)+skyCol(vec3(d.x,.05,d.z))*.18, cv*mix(.70,.12,uClear)); gl_FragColor = vec4(c,1.); return;
      #endif
      #ifdef PATH
        vec2 ps = vec2(atan(d.x,d.z)*70., d.y*78.), pi = floor(ps), pf = fract(ps)-.5; float ph = hash(pi); if(ph > .80 && uNt > .05){ vec2 o = vec2(hash(pi+3.),hash(pi+7.))*.6-.3; float t = .6+.4*sin(uTime*(1.+ph*2.)+ph*90.); c += vec3(1.,.95,.85)*smoothstep(.13*(ph-.6)*2.6,0.,length(pf-o))*t*smoothstep(.06,.4,d.y)*1.1*uNt*(1.-uCl); }
        vec2 pc = d.xz/(d.y+.20); float pn = fbm(pc*1.15+vec2(uTime*(.010+uWind*.03),2.)), pv = smoothstep(.72-uCl*.62, 1.02-uCl*.42, pn+.10)*smoothstep(.0,.16,d.y); float pg = pow(max(dot(d,uMoon),0.),6.); vec3 lit = uAm*1.05+uSunC*(.22+.55*pg), dk = mix(uAm*.62,uS1,.35); c = mix(c, mix(lit, dk, smoothstep(.45,.95,pn)*(.35+.55*uCl)), pv*.80);
        float pa = acos(clamp(dot(d,uMoon),-1.,1.)), pR = .060; if(uNt > .35 && pa < pR*1.03){ vec3 x = normalize(cross(vec3(0,1,0),uMoon)), y = cross(uMoon,x); vec2 q = vec2(dot(d,x),dot(d,y))/pR; float z = sqrt(max(0.,1.-dot(q,q))), ma = fbm(q*1.7+4.3)*.72+fbm(q*5.5+9.)*.28; vec3 mc = mix(vec3(1.06,1.01,.90), vec3(.66,.67,.71), smoothstep(.40,.62,ma))*(.80+.24*z); c = mix(c, mc, smoothstep(pR*1.02,pR*.985,pa)*smoothstep(.35,.7,uNt)*(1.-uCl)); } else if(uNt <= .35) c += uSunC*1.6*smoothstep(.045,.030,pa)*(1.-uCl)*step(0.,d.y+.03);
        gl_FragColor = vec4(c,1.); return;
      #endif
      vec2 s = vec2(atan(d.x,d.z)*70., d.y*78.), id = floor(s), f = fract(s)-.5; float h = hash(id);
      if(h > .80){ vec2 o = vec2(hash(id+3.),hash(id+7.))*.6-.3; float t = .6+.4*sin(uTime*(1.+h*2.)+h*90.); c += vec3(1.,.95,.85)*smoothstep(.13*(h-.6)*2.6,0.,length(f-o))*t*smoothstep(.06,.4,d.y)*1.1
      #ifdef LOSS
        *(1.-smoothstep(.0,.55,uDark))
      #endif
      ; }
      vec2 cp = d.xz/(d.y+.22); float cl = smoothstep(.48,.86,fbm(cp*1.5+vec2(uTime*.006,2.)))*smoothstep(.03,.22,d.y); float mg = pow(max(dot(d,uMoon),0.),14.);
      c = mix(c, mix(vec3(.30,.33,.52),vec3(.92,.84,.84),mg)+skyCol(vec3(d.x,.05,d.z))*.24, cl*.42);
      float a = acos(clamp(dot(d,uMoon),-1.,1.)), R = .074;
      if(a < R*1.03){ vec3 x = normalize(cross(vec3(0,1,0),uMoon)), y = cross(uMoon,x); vec2 q = vec2(dot(d,x),dot(d,y))/R; float z = sqrt(max(0.,1.-dot(q,q)));
        float ma = fbm(q*1.7+4.3)*.72+fbm(q*5.5+9.)*.28; vec3 mc = mix(vec3(1.06,1.01,.90), vec3(.66,.67,.71), smoothstep(.40,.62,ma))*(.80+.24*z); c = mix(c, mc, smoothstep(R*1.02,R*.985,a)); }
      #ifdef LOSS
        float cf = fbm(cp*1.15+vec2(uTime*(.02+uWind*.05),5.)), cm = smoothstep(.92-uDark*1.02, 1.10-uDark*.98, cf); vec3 cc = mix(vec3(.040,.049,.066), vec3(.140,.163,.196), smoothstep(.35,.85,cf))*(.55+.45*exp(-d.y*2.)); c = mix(c, cc + uFlash*vec3(.34,.40,.52)*(.3+cf), cm*smoothstep(-.02,.10,d.y));
      #endif
      gl_FragColor = vec4(c,1.); }` })); m.frustumCulled = false; m.renderOrder = 10; return m };

G.shore = a => 46 + 3 * Math.sin(a * 3 + 1) + 2 * Math.sin(a * 5);
G.water = () => { const g = new THREE.PlaneGeometry(1400, 1400); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: G.U, vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: G.glsl + /* glsl */`varying vec3 vW;
    void main(){ vec2 p = vW.xz; float t = uTime, dist = distance(vW,cameraPosition), k = 1./(1.+dist*.02);
      vec2 e = vec2(.12,0.); float a = noise(p*.7+t*.35)+.5*noise(p*1.9-t*.5), b = noise((p+e.xy)*.7+t*.35)+.5*noise((p+e.xy)*1.9-t*.5), c1 = noise((p+e.yx)*.7+t*.35)+.5*noise((p+e.yx)*1.9-t*.5);
      vec3 n = normalize(vec3((a-b)*1.3*k, 1., (a-c1)*1.3*k)), v = normalize(vW-cameraPosition), r = reflect(v,n); r.y = abs(r.y);
      vec3 c = mix(vec3(.018,.06,.12), skyCol(r), .24+.72*pow(1.-max(dot(-v,n),0.),3.)); float mk = 1.;
      #ifdef PATH
        c = mix(uAm*vec3(.16,.27,.30), skyCol(r), .26+.70*pow(1.-max(dot(-v,n),0.),2.6)); c = mix(c, vec3(.74,.82,.92)*(uAm+uSunC*.3), uSnow*.8); c += uSunC*(pow(max(dot(r,uMoon),0.),220.)*2.2+pow(max(dot(r,uMoon),0.),22.)*.16)*(1.-uCl); for(int i=0;i<6;i++){ float q = distance(p,uL[i].xy); c += vec3(1.,.55,.2)*uNt*uL[i].w*.45/(1.+q*q*.03)*(.55+.45*a); } { float q = distance(p,uPlayer.xz); c += vec3(1.,.55,.2)*.34*uLamp*uNt/(1.+q*q*.12); } gl_FragColor = vec4(fogged(c,vW),1.); return;
      #endif
      #ifdef LOSS
        mk = 1.-uDark; c *= 1.-uDark*.45;
      #endif
      c += (vec3(1.,.93,.78)*pow(max(dot(r,uMoon),0.),260.)*3. + vec3(.7,.75,.8)*pow(max(dot(r,uMoon),0.),26.)*.20)*mk;
      for(int i=0;i<6;i++){ float q = distance(p,uL[i].xy); c += vec3(1.,.55,.2)*uL[i].w*.55/(1.+q*q*.02)*(.55+.45*a); }
      float q = distance(p,uPlayer.xz); c += vec3(1.,.55,.2)*.4*uLamp/(1.+q*q*.08);
      float an = atan(p.y,p.x), sh = length(p)-(46.+3.*sin(an*3.+1.)+2.*sin(an*5.)); float fo = smoothstep(2.2,.0,abs(sh-1.8-.6*sin(t*.7+an*9.)))*noise(p*2.4+t*.2); c += vec3(.55,.68,.8)*fo*.34*mk;
      gl_FragColor = vec4(fogged(c,vW),1.); }` })); m.position.y = -.38; m.renderOrder = 5; return m };

/* soft round glow and the shape of the two old stars, painted once as small textures */
G.tex = f => { const c = document.createElement('canvas'); c.width = c.height = 256; f(c.getContext('2d')); return new THREE.CanvasTexture(c) };
G.glowTex = G.tex(x => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); [[0, 1], [.12, .62], [.35, .2], [.65, .05], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 256, 256) });
G.starTex = G.tex(x => { x.globalCompositeOperation = 'lighter'; const blob = (sx, sy, a) => { x.save(); x.translate(128, 128); x.scale(sx, sy); const g = x.createRadialGradient(0, 0, 0, 0, 0, 128); g.addColorStop(0, `rgba(255,250,235,${a})`); g.addColorStop(.25, `rgba(255,220,150,${a * .35})`); g.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = g; x.fillRect(-128, -128, 256, 256); x.restore() }; blob(1, .05, 1); blob(.05, 1, 1); blob(.55, .55, .55); blob(.2, .2, 1) });
G.sprite = (tex, color, size, op = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(size); return s };

/* the camera "film": bloom so lamps really glow, then a gentle grade */
G.Film = class {
  constructor(r) { this.r = r; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.scene = new THREE.Scene(); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene.add(this.quad);
    const vs = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy,0.,1.); }', mk = (u, fs) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs, depthTest: false, depthWrite: false });
    this.bright = mk({ t: { value: null } }, 'varying vec2 v; uniform sampler2D t; void main(){ vec3 c = min(texture2D(t,v).rgb, vec3(3.)); float l = max(c.r,max(c.g,c.b)); gl_FragColor = vec4(c*smoothstep(.80,1.5,l),1.); }');
    this.blur = mk({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = texture2D(t,v).rgb*.204; c += (texture2D(t,v+d*1.41).rgb+texture2D(t,v-d*1.41).rgb)*.304; c += (texture2D(t,v+d*3.29).rgb+texture2D(t,v-d*3.29).rgb)*.094; gl_FragColor = vec4(c,1.); }');
    this.mix = mk({ t: { value: null }, a: { value: null }, b: { value: null }, uTime: G.U.uTime, uGrey: G.U.uGrey, uVig: G.U.uVig, asp: { value: 1 } }, `varying vec2 v; uniform sampler2D t,a,b; uniform float uTime, asp, uGrey, uVig;
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec3 c = texture2D(t,v).rgb + texture2D(a,v).rgb*.42 + texture2D(b,v).rgb*.62; c = c*1.07/(1.+max(vec3(0.),c-.62)*.62); c = pow(max(c,0.), vec3(.93)); float wm = smoothstep(.20,.52,(c.r-c.b)/(max(c.r,c.b)+.035)); c = mix(vec3(dot(c,vec3(.3,.55,.15)))*mix(vec3(1.),vec3(.93,.99,1.08),uGrey), c, 1.12*(1.-uGrey*(1.-wm*.72)));
        vec2 q = v-.5; c *= 1.-dot(q,q)*.75; c *= 1.-uVig*smoothstep(.10,.50,length(q*vec2(min(asp,1.35),1.))); c += (h(gl_FragCoord.xy+fract(uTime))-.5)*.014; gl_FragColor = vec4(c,1.); }`) }
  size(w, h) { [this.t, this.a, this.a2, this.b, this.b2].forEach(x => x && x.dispose()); const f = (w, h, o) => new THREE.WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), Object.assign({ type: THREE.HalfFloatType, depthBuffer: false }, o));
    this.t = f(w, h, { depthBuffer: true, stencilBuffer: !!G.PATH, samples: G.low ? 2 : 4 }); this.a = f(w / 4, h / 4); this.a2 = f(w / 4, h / 4); this.b = f(w / 12, h / 12); this.b2 = f(w / 12, h / 12); this.mix.uniforms.asp.value = w / h }
  pass(m, to) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.scene, this.cam) }
  soft(from, a, b) { const u = this.blur.uniforms; u.t.value = from.texture; u.d.value.set(1 / a.width, 0); this.pass(this.blur, b); u.t.value = b.texture; u.d.value.set(0, 1 / a.height); this.pass(this.blur, a) }
  render(scene, cam) { this.r.setRenderTarget(this.t); this.r.render(scene, cam); this.bright.uniforms.t.value = this.t.texture; this.pass(this.bright, this.a); this.soft(this.a, this.a, this.a2); this.soft(this.a, this.b, this.b2); this.soft(this.b, this.b, this.b2);
    const u = this.mix.uniforms; u.t.value = this.t.texture; u.a.value = this.a.texture; u.b.value = this.b.texture; this.pass(this.mix, null) }
};

/* the sun's shadows, for chapter five. Everything that stands still is drawn once from where the sun is; people and cars are drawn again every moment */
G.Sun = class {
  constructor(r, scene) { this.r = r; this.scene = scene; const mk = n => { const t = new THREE.WebGLRenderTarget(n, n, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); t.depthTexture = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.NearestFilter; return t }; this.a = mk(G.low ? 1536 : 2048); this.d = mk(G.low ? 768 : 1024); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 400); this.on = false }
  shoot(t, mat, layer, at, half) { const c = this.cam, U = G.U, k = U.uSk.value, r = this.r; c.left = c.bottom = -half; c.right = c.top = half; c.near = 1; c.far = 260; c.position.copy(at).addScaledVector(U.uMoon.value, 130); c.up.set(0, 1, 0); if (Math.abs(U.uMoon.value.y) > .98) c.up.set(0, 0, 1); c.lookAt(at); const px = 2 * half / t.width, s = new THREE.Vector3().setFromMatrixPosition(c.matrixWorld.compose(c.position, c.quaternion, c.scale).invert()); c.position.add(new THREE.Vector3((s.x / px - Math.round(s.x / px)) * px, (s.y / px - Math.round(s.y / px)) * px, 0).applyQuaternion(c.quaternion)); c.updateProjectionMatrix(); c.updateMatrixWorld(true); c.matrixWorldInverse.copy(c.matrixWorld).invert(); c.layers.set(layer); U.uSk.value = 0; U.uSa.value = U.uSd.value = null; r.setRenderTarget(t); r.clear(); r.render(this.scene, c); r.setRenderTarget(null); mat.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); U.uSk.value = k; U.uSa.value = this.a.depthTexture; U.uSd.value = this.d.depthTexture }
  still(at, half) { this.shoot(this.a, G.U.uSaM, 1, at, half) }
  live(at, half) { this.shoot(this.d, G.U.uSdM, 2, at, half) }
};
