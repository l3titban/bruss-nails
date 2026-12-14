/* Четыре исходных полароида сохраняют геометрию и анимацию красной нити. */
(() => {
  const grid = document.querySelector('#grid');
  const cards = [...grid.querySelectorAll('.card')];
  const nav = document.querySelector('.works > .album-nav');
  const viewer = document.querySelector('#viewer');
  const large = viewer.querySelector('img');
  const shots = cards.map(card => {
    const image = card.querySelector('img');
    return [image.getAttribute('src'), card.querySelector('figcaption').textContent, image.alt];
  });
  const other = [
    ['milky-almond', 'Миндаль', 'Молочный маникюр миндальной формы'],
    ['black-gloss', 'Оникс', 'Глянцевое чёрное покрытие на коротких ногтях'],
    ['heart', 'Сердце', 'Светло-розовый маникюр с маленьким сердцем'],
    ['orange', 'Коралл', 'Яркое оранжево-красное покрытие'],
    ['silver-glitter', 'Серебро', 'Графитовый маникюр с серебристыми блёстками'],
    ['white-french', 'Френч', 'Нюдовые ногти с белыми кончиками'],
    ['cobalt', 'Кобальт', 'Синий маникюр с белыми линиями'],
    ['petals', 'Листья', 'Чёрные листья на светлом фоне'],
    ['blue-pedicure', 'Небо', 'Небесно-голубой педикюр'],
    ['stiletto', 'Нюд', 'Нюдовый маникюр на длинных квадратных ногтях'],
    ['red-pedicure', 'Малина', 'Яркий коралловый педикюр'],
    ['blue-french', 'Иней', 'Молочное покрытие с голубыми блёстками']
  ];
  other.forEach(([file, name, alt]) => shots.push(['assets/' + file + '.webp', name, alt]));
  const size = cards.length;
  const wrap = n => (n + shots.length) % shots.length;
  let start = 0;
  let index = 0;

  function showPage(next) {
    start = wrap(next);
    cards.forEach((card, i) => {
      const [src, title, alt] = shots[start + i];
      const image = card.querySelector('img');
      if (image.getAttribute('src') !== src) {
        image.src = src;
        image.alt = alt;
        card.querySelector('figcaption').textContent = title;
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          image.animate([{opacity:0.45, transform:'scale(1.045)'},{opacity:1,transform:'none'}], {duration:320});
        }
      }
      card.setAttribute('aria-label', 'Увеличить фото — ' + alt);
    });
    nav.querySelector('span').textContent = (start + 1) + '–' + (start + size) + ' из ' + shots.length;
  }
  function openShot(n) {
    index = wrap(n);
    const [src, title, alt] = shots[index];
    large.src = src;
    large.alt = alt;
    viewer.querySelector('#caption').textContent = title + ' · ' + (index + 1) + '/' + shots.length;
    if (!viewer.open) viewer.showModal();
  }
  cards.forEach((card, i) => {
    card.setAttribute('role','button');
    card.setAttribute('aria-haspopup','dialog');
    card.addEventListener('click', () => openShot(start + i));
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openShot(start + i);
      }
    });
  });
  const turn = step => viewer.open ? openShot(index + step) : showPage(start + step * size);
  document.querySelectorAll('.album-nav button').forEach(b => b.addEventListener('click', () => turn(Number(b.dataset.step))));
  viewer.querySelector('.dismiss').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => showPage(index - index % size));
  document.querySelector('#works').addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      turn(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  for (const surface of [grid, large]) {
    let origin;
    surface.addEventListener('touchstart', e => {
      origin = e.touches.length === 1 ? e.touches[0] : null;
    }, {passive:true});
    surface.addEventListener('touchend', e => {
      if (!origin) return;
      const dx = e.changedTouches[0].clientX - origin.clientX;
      const dy = e.changedTouches[0].clientY - origin.clientY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) turn(dx < 0 ? 1 : -1);
      origin = null;
    }, {passive:true});
  }
  nav.hidden = false;
  showPage(0);
})();
