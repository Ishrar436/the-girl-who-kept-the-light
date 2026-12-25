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
