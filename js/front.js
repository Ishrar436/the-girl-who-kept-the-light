/* The front page: a window for every chapter, and the picture behind them that follows the one you are looking at. */
{
  const $ = s => document.querySelector(s), sky = $('#sky'), doors = $('#doors'), line = $('#line'), start = $('#start'), body = document.body, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const tall = matchMedia('(orientation:portrait)'), first = line.textContent, layers = {}; let now = '', air = 'fly';

  /* ---- pictures ---- */
  const src = k => 'pics/' + k + (tall.matches ? '-tall' : '-wide') + '.webp';
  const layer = k => { if (!layers[k]) { const i = document.createElement('i'); sky.append(i); layers[k] = i } const url = src(k); if (layers[k].dataset.u !== url) { layers[k].dataset.u = url; layers[k].style.backgroundImage = `url(${url})` } return layers[k] };
  const show = n => { const k = n < 0 ? 'home' : String(n + 1); if (k === now) return; now = k; const c = CHAPTERS[n], el = layer(k), pic = new Image(); air = c && c.air || 'fly'; pic.onload = () => { if (now === k) for (const q in layers) layers[q].classList.toggle('on', q === k) }; pic.src = src(k); void el;
    line.textContent = c ? 'Chapter ' + c.no + ': ' + c.name : first; doors.querySelectorAll('a').forEach((a, i) => a.classList.toggle('on', i === n)) };
  tall.addEventListener('change', () => { for (const k in layers) layer(k) });

  /* ---- windows ---- */
  const door = (tag, inner, no, name) => { const d = document.createElement(tag), s = document.createElement('span'), t = document.createElement('span'), b = document.createElement('b'), e = document.createElement('em'); d.className = 'door'; s.append(inner); b.textContent = 'Chapter ' + no; e.textContent = name; t.append(b, e); d.append(s, t); doors.append(d); return d };
  CHAPTERS.forEach((c, i) => { const img = new Image(); img.src = `pics/${i + 1}-door.webp`; img.alt = ''; const a = door('a', img, c.no, c.name); a.href = c.page; a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(i) }); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) show(i) }) });
  if (NEXT_UP) door('div', document.createElement('i'), NEXT_UP, 'Still being written').classList.add('shut');
  doors.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') show(-1) });

  /* on a phone: the window in the middle is the one you are looking at */
  let moved = false; doors.addEventListener('scroll', () => { if (!tall.matches) return; const mid = innerWidth / 2; let best = 0, d = 1e9; [...doors.children].forEach((a, i) => { const r = a.getBoundingClientRect(), q = Math.abs(r.left + r.width / 2 - mid); if (q < d) { d = q; best = i } }); if (!moved && best === 0) return; moved = true; show(best < CHAPTERS.length ? best : -1) }, { passive: true });

  /* ---- where you stopped last time ---- */
  let last = null; try { last = localStorage.getItem('light-last') } catch (e) { }
  if (last !== null && CHAPTERS[last] && +last > 0) { start.href = CHAPTERS[last].page; start.textContent = 'Go on with chapter ' + CHAPTERS[last].no }

  /* ---- leaving: a slow blink, then the chapter ---- */
  document.addEventListener('click', e => { const a = e.target.closest('a'); if (!a || calm || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); body.classList.add('leaving'); setTimeout(() => { location.href = a.href }, 620) });
  addEventListener('pageshow', () => body.classList.remove('leaving'));

  /* ---- small lights in the air. Rain in chapter two, snow in chapter four ---- */
  const cv = $('#air'), x = cv.getContext('2d'); let W, H, D, bits = [], t0 = 0; const size = () => { D = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; x.setTransform(D, 0, 0, D, 0, 0); if (!bits.length) bits = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, z: .35 + Math.random() * .65, o: Math.random() * 7, k: 0, kind: '' })) };
  const glow = document.createElement('canvas'); glow.width = glow.height = 48; { const g = glow.getContext('2d'), r = g.createRadialGradient(24, 24, 0, 24, 24, 24); r.addColorStop(0, '#fff6d8'); r.addColorStop(.16, '#ffdc94e6'); r.addColorStop(.45, '#ffb84a40'); r.addColorStop(1, '#ffb84a00'); g.fillStyle = r; g.fillRect(0, 0, 48, 48) }
  const draw = now => { const dt = Math.min(.05, (now - t0) / 1000), t = now / 1000; t0 = now; x.clearRect(0, 0, W, H);
    bits.forEach((b, i) => { const want = air === 'fly' ? i < 30 : true; if (b.kind !== air) { b.k -= dt * 1.6; if (b.k <= 0) { b.k = 0; b.kind = air } } else b.k = Math.min(want ? 1 : 0, b.k + dt * .8); if (b.k <= 0 && !want) return;
      if (b.kind === 'rain') { b.y += dt * 900 * b.z; b.x -= dt * 130 * b.z; x.strokeStyle = `rgba(200,215,240,${.26 * b.z * b.k})`; x.lineWidth = 1.2; x.beginPath(); x.moveTo(b.x, b.y); x.lineTo(b.x + 4 * b.z, b.y - 28 * b.z); x.stroke() }
      else if (b.kind === 'snow') { b.y += dt * 46 * b.z; b.x += dt * (Math.sin(t * .8 + b.o) * 18 - 8); x.fillStyle = `rgba(255,255,255,${.8 * b.z * b.k})`; x.beginPath(); x.arc(b.x, b.y, 2.6 * b.z, 0, 7); x.fill() }
      else { b.x += dt * Math.sin(t * .5 + b.o) * 16; b.y += dt * (Math.cos(t * .43 + b.o * 2) * 10 - 5); const s = 26 * b.z; x.globalAlpha = b.k * (.35 + .5 * Math.max(0, Math.sin(t * .9 + b.o * 3))); x.drawImage(glow, b.x - s / 2, b.y - s / 2, s, s); x.globalAlpha = 1 }
      if (b.y > H + 30) { b.y = -20; b.x = Math.random() * (W + 80) } if (b.y < -40) b.y = H + 20; if (b.x < -30) b.x = W + 20; if (b.x > W + 60) b.x = -20 });
    requestAnimationFrame(draw) };
  if (!calm) { size(); addEventListener('resize', size); requestAnimationFrame(draw) }

  show(-1); addEventListener('load', () => setTimeout(() => CHAPTERS.forEach((c, i) => { new Image().src = src(i + 1) }), 900));
}
