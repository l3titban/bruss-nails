(() => {
  const D = document, $ = selector => D.querySelector(selector);
  const cfg = window.BRUSS;
  if (cfg) {
    D.querySelectorAll('[data-link]').forEach(a => {
      const url = cfg.links[a.dataset.link];
      if (url) a.href = url;
    });
    $('#plist').replaceChildren(...cfg.prices.map(([name, price]) => {
      const li = D.createElement('li'), service = D.createElement('span'), amount = D.createElement('span');
      service.textContent = name;
      amount.textContent = price.replaceAll(' ', '\u00a0');
      amount.className = 'p';
      li.append(service, amount);
      return li;
    }));
  }

  const toggle = $('.toggle'), menu = $('#menu'), phone = matchMedia('(max-width:940px)');
  function menuState(open) {
    menu.classList.toggle('open',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open ? 'Закрыть меню' : 'Меню');
  }
  function layout() {
    toggle.hidden = !phone.matches;
    menuState(false);
  }
  layout();
  $('.top').classList.add('enhanced');
  phone.addEventListener('change',layout);
  toggle.addEventListener('click', event => {
    const opening = !menu.classList.contains('open');
    menuState(opening);
    if (opening && !event.detail) menu.querySelector('a').focus();
  });
  D.addEventListener('click', e => { if (!toggle.contains(e.target)) menuState(false); });
  D.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {menuState(false);toggle.focus();}
  });
  D.addEventListener('focusin', e => { if (!menu.contains(e.target) && e.target !== toggle) menuState(false); });

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
    D.querySelectorAll('#grid,.courses').forEach(el => io.observe(el));
  }
  const enter = () => D.body.classList.add('ready');
  const clamp = x => Math.max(0,Math.min(1,x));
  const ease = x => x*x*(3-2*x);
  const lerp = (a,b,x) => a+(b-a)*x;
  const outExpo = x => x >= 1 ? 1 : 1-Math.pow(2,-10*x);
  let seen = false;
  try { seen = sessionStorage.getItem('bruss-intro') === '1'; sessionStorage.setItem('bruss-intro','1'); } catch { seen = true; }
  if (!seen && !location.hash && scrollY < 10) splash(enter);
  else enter();
  function splash(done) {
    const wrap = D.createElement('div');
    wrap.className = 'splash';
    wrap.innerHTML = `<svg viewBox="0 0 200 260" aria-hidden="true">
<defs><linearGradient id="lq" x1="0" x2="1"><stop offset="0" stop-color="#518d88"/><stop offset=".38" stop-color="#99E1D9"/><stop offset=".62" stop-color="#86d8ce"/><stop offset="1" stop-color="#518d88"/></linearGradient>
<clipPath id="nc"><path d="M100 22C132 22 154 76 158 134C162 196 148 238 100 238C52 238 38 196 42 134C46 76 68 22 100 22Z"/></clipPath>
<clipPath id="fc"><rect id="f0" x="38" width="62" y="240" height="0"/><rect id="f1" x="99" width="38" y="240" height="0"/><rect id="f2" x="136" width="30" y="240" height="0"/></clipPath></defs>
<path d="M100 22C132 22 154 76 158 134C162 196 148 238 100 238C52 238 38 196 42 134C46 76 68 22 100 22Z" fill="#32292F" stroke="#F0F7F4" stroke-width="1.6"/>
<g clip-path="url(#nc)"><rect x="30" y="10" width="140" height="240" fill="url(#lq)" clip-path="url(#fc)"/></g>
<path id="hl" d="M78 70C71 98 69 124 71 146" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".92"/>
<circle id="hd" cx="72" cy="162" r="3.5" fill="#fff" opacity="0"/>
<path id="tl" d="M146 84C170 60 214 60 232 82C246 100 226 114 220 100C214 84 250 78 290 80" stroke="#99E1D9" stroke-width="2.4" stroke-linecap="round" fill="none"/>
<g id="br" opacity="0"><rect x="-7" y="-120" width="14" height="78" fill="#F0F7F4"/><rect x="-11" y="-44" width="22" height="16" rx="2" fill="#B9B9BD"/><path d="M-11-28L11-28L13 0Q0 5-13 0Z" fill="#F0F7F4"/><path d="M-6-26L-6-2M0-26L0-1M6-26L6-2" stroke="#32292F" stroke-width="1"/></g>
</svg><button class="skip" type="button">Пропустить</button>`;
    D.body.appendChild(wrap);
    const q = s => wrap.querySelector(s);
    const hl = q('#hl'), tl = q('#tl'), br = q('#br'), hd = q('#hd');
    const hlL = hl.getTotalLength(), tlL = tl.getTotalLength();
    hl.style.strokeDasharray = hlL; hl.style.strokeDashoffset = hlL;
    tl.style.strokeDasharray = tlL; tl.style.strokeDashoffset = tlL;
    const passes = [[q('#f0'), 250, 69], [q('#f1'), 550, 118], [q('#f2'), 850, 151]];
    let t0 = null, ended = false, raf;
    const finish = (fast) => {
      if (ended) return; ended = true; cancelAnimationFrame(raf);
      wrap.style.transitionDuration = fast ? '.25s' : '';
      wrap.classList.add('out'); done();
      setTimeout(() => wrap.remove(), fast ? 300 : 650);
      ['wheel', 'touchstart', 'keydown'].forEach(e => removeEventListener(e, skip));
    };
    const skip = () => finish(true);
    q('.skip').addEventListener('click', skip);
    ['wheel', 'touchstart', 'keydown'].forEach(e => addEventListener(e, skip, { passive: true }));
    const tick = now => {
      if (t0 === null) t0 = now;
      const t = (now - t0) * 1.45;
      let brushOn = false;
      for (const [r, st, bx] of passes) {
        const k = clamp((t - st) / 280), e = ease(k);
        const top = lerp(240, 14, e);
        r.setAttribute('y', top); r.setAttribute('height', 240 - top);
        if (k > 0 && k < 1) { brushOn = true; br.setAttribute('transform', `translate(${bx} ${top + 6})`); }
      }
      br.setAttribute('opacity', brushOn ? 1 : 0);
      const h = clamp((t - 1100) / 220);
      hl.style.strokeDashoffset = hlL * (1 - outExpo(h)); hd.setAttribute('opacity', h > .7 ? 1 : 0);
      tl.style.strokeDashoffset = tlL * (1 - ease(clamp((t - 1120) / 300)));
      if (t >= 1400) return finish(false);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

})();
