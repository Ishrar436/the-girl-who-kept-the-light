/* The list of chapters. The front page and the end of every chapter read it, so a new chapter is one new line here. */
const CHAPTERS = [
  { no: 'one', name: 'The golden house', page: 'house.html' },
  { no: 'two', name: 'The night the stars went out', page: 'night.html', air: 'rain' },
  { no: 'three', name: 'The path she made', page: 'path.html' },
  { no: 'four', name: 'The snow garden', page: 'snow.html', air: 'snow' },
  { no: 'five', name: 'A city of a thousand windows', page: 'life.html' }
];
const NEXT_UP = 'six';   // the chapter that is still being written. Make it '' when the story is complete

/* inside a chapter: a way back to the front page, and the buttons at the end */
{
  const here = CHAPTERS.findIndex(c => location.pathname.endsWith('/' + c.page) || location.pathname.endsWith('/' + c.page.replace('.html', ''))), end = document.querySelector('#end div');
  if (here >= 0 && end) {
    const link = (text, href, cls) => { const a = document.createElement('a'); a.textContent = text; a.href = href; a.className = cls; return a }, prev = CHAPTERS[here - 1], next = CHAPTERS[here + 1], stay = document.querySelector('#stay');
    try { localStorage.setItem('light-last', here) } catch (e) { }
    end.replaceChildren(next ? link('Next chapter', next.page, 'go next') : link('All chapters', './', 'go next'), stay); if (prev) end.append(link('Previous chapter', prev.page, 'go plain prev'));
    if (next) end.after(link('All chapters', './', 'home')); else if (NEXT_UP) { const p = document.createElement('p'); p.className = 'soon'; p.textContent = 'Chapter ' + NEXT_UP + ' is still being written.'; end.after(p) }
    document.querySelector('#title').append(link('All chapters', './', 'home top'));
  }
}

/* full screen: "Begin" opens it, the small button (or the F key) turns it off and on, and the choice is remembered.
   A browser always leaves full screen when it opens a new page, so every chapter asks for it again. iPhones do not allow it, and there the button is not shown */
{
  const root = document.documentElement, mute = document.querySelector('#mute'), ask = root.requestFullscreen || root.webkitRequestFullscreen, out = document.exitFullscreen || document.webkitExitFullscreen, on = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  if (mute && ask && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
    let want = true; try { want = localStorage.getItem('light-full') !== '0' } catch (e) { }
    const box = document.createElement('div'), b = document.createElement('button'), pic = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
    let again = 0; const enter = async () => { if (on()) return; try { await ask.call(root, { navigationUI: 'hide' }); again = 0; /* now Esc only shows the cursor, and a second Esc leaves full screen */ if (navigator.keyboard && navigator.keyboard.lock) await navigator.keyboard.lock(['Escape']) } catch (e) { if (!on()) again-- } };
    const flip = () => { want = !on(); try { localStorage.setItem('light-full', want ? '1' : '0') } catch (e) { } if (want) enter(); else out.call(document) };
    const draw = () => { const f = on(); b.innerHTML = pic(f ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'); b.title = f ? 'Leave full screen (F)' : 'Full screen (F)'; b.setAttribute('aria-label', f ? 'Leave full screen' : 'Full screen') };
    b.id = 'full'; b.type = 'button'; b.onclick = () => { b.blur(); flip() }; box.id = 'tools'; mute.before(box); box.append(b, mute); draw();
    for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, draw);
    document.addEventListener('click', e => { if (want && e.target.closest && e.target.closest('#begin')) { again = 2; enter() } });
    /* a slow phone can miss the first try: one more at the next touch */ addEventListener('pointerup', e => { if (want && again === 1 && !on() && !(e.target.closest && e.target.closest('#full'))) enter() });
    addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'KeyF') flip(); else if (e.code === 'Escape') { if (document.pointerLockElement) document.exitPointerLock(); else if (on()) out.call(document) } });
  }
}
