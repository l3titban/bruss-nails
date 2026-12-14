/* Bruss nails — motion. Без зависимостей. */
{
const D = document, root = D.documentElement;
const motion = root.classList.contains('motion');
const NS = 'http://www.w3.org/2000/svg';
const $ = s => D.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const outExpo = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);

try {
  /* ---------- данные и ссылки ---------- */
  const cfg = window.BRUSS;
  if (cfg) {
    D.querySelectorAll('[data-link]').forEach(a => { const u = cfg.links[a.dataset.link]; if (u) a.href = u; });
    const nb = s => String(s).replace(/ /g, ' ');
    const ul = $('#plist');
    if (ul && Array.isArray(cfg.prices)) {
      ul.replaceChildren(...cfg.prices.map(([n, p]) => {
        const li = D.createElement('li'), a = D.createElement('span'), b = D.createElement('span');
        a.textContent = n; b.textContent = nb(p); b.className = 'p'; li.append(a, b); return li;
      }));
    }
  }

  const page = $('#page'), svg = $('#thread'), svgTop = $('#threadTop');
  const hero = $('#cover');

  /* ---------- нить ---------- */
  let segs = [], heart = null, head = null, dot = null, geo = null, introT = motion ? 0 : 1;
  const mk = (tag, parent, attrs) => { const e = D.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };

  const rel = (el) => {
    const r = el.getBoundingClientRect(), p = page.getBoundingClientRect();
    const tf = getComputedStyle(el).transform;
    const ty = tf && tf !== 'none' ? new DOMMatrixReadOnly(tf).m42 : 0;
    const o = { l: r.left - p.left, t: r.top - p.top - ty, w: r.width, h: r.height };
    o.r = o.l + o.w; o.b = o.t + o.h; o.cx = o.l + o.w / 2; o.cy = o.t + o.h / 2; return o;
  };
  const P = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;
  // петля «как в прописи»: из A вправо (dir=1) или влево (dir=-1), петля висит вниз (v=1) или вверх (v=-1)
  const curl = (x, y, s, dir = 1, v = 1) => {
    const X = k => x + k * s * dir, Y = k => y + k * s * v;
    return ` C${P(X(.9), Y(0))} ${P(X(1.15), Y(.95))} ${P(X(.55), Y(.95))}` +
           ` C${P(X(-.05), Y(.95))} ${P(X(.2), Y(-.05))} ${P(X(1.45), Y(-.08))}`;
  };
  const curlEnd = (x, y, s, dir = 1, v = 1) => [x + 1.45 * s * dir, y - .08 * s * v];

  function build() {
    const W = page.clientWidth, mob = innerWidth <= 760;
    const hw = rel($('.top>div'));
    const cL = hw.l, cR = hw.r;
    const h1 = rel($('#h1')), lead = rel($('#lead')), nails = rel($('#nails')), fig = rel($('#heroFig'));
    const sp = rel($('#sPhotos'));
    const p1 = { l: sp.l, t: sp.t, r: sp.l + sp.w * (mob ? .66 : .74), b: sp.t + sp.h * .9 };
    const p2 = { l: sp.r - sp.w * (mob ? .49 : .47), r: sp.r - sp.w * .02, t: sp.b - sp.h * (mob ? .62 : .58), b: sp.b };
    const sHead = rel($('.s-head')), sBody = rel($('#sBody'));
    const wRub = rel($('#worksRub')), wH = rel($('#works-h')), grid = rel($('#grid'));
    const slots = [...D.querySelectorAll('.slot')].map(rel);
    const pList = rel($('#plist')), more = rel($('#more')), pRub = rel($('#prices .rub'));
    const aText = rel($('#aText')), aSub = rel($('#aSub')), aRub = rel($('#address .rub'));
    const edu = rel($('#edu')), eduH = rel($('#edu-h')), cta = rel($('#cta'));
    const sw = mob ? 2 : (W < 1100 ? 3 : 3.6);
    const ds = [];

    if (!mob) {
      /* ===== ДЕСКТОП ===== */
      const xR = cR + (W - cR) * .5 > cR + 34 ? cR + 26 : (cR + W) / 2;
      const xL = Math.max(cL * .5, 14);
      // A: штрих под nails → щель между текстом и фото → под первый снимок
      const y0 = h1.b + (lead.t - h1.b) * .46;
      const gx = Math.max(fig.l - 26, lead.r + 24, rel($('#hbook')).r + 24);
      const s = Math.min(46, (lead.t - h1.b) * .42);
      const lx = Math.min(nails.r - 2.2 * s, gx - 3.2 * s);
      let d = `M${P(cL + 4, y0 + 10)} C${P(cL + (lx - cL) * .3, y0 - 22)} ${P(cL + (lx - cL) * .7, y0 - 16)} ${P(lx, y0)}`;
      d += curl(lx, y0, s * .62, 1, 1);
      const [ex, ey] = curlEnd(lx, y0, s * .62, 1, 1);
      const starter = d; // часть, видимая сразу
      d += ` C${P(gx - 14, ey - 6)} ${P(gx + 4, ey + 16)} ${P(gx, ey + 60)}`;
      const hb = rel($('#hbook'));
      d += ` C${P(gx - 4, Math.max(lead.b, hb.b) + 10)} ${P(gx, p1.t - 50)} ${P(p1.r - 40, p1.t + 40)}`;
      ds.push({ d, starter });
      // B: под снимками, крючок справа, дуга к правому полю
      const sy = Math.max(sp.b + 26, sBody.b + 34);
      d = `M${P(p1.r - 40, p1.t + 40)} C${P(p1.r - 60, p1.t + 120)} ${P(p1.r - 90, p2.t + 30)} ${P(p2.l + 40, p2.t + 50)}`;
      d += ` C${P(p2.cx || (p2.l + p2.r) / 2, p2.t + 60)} ${P(p2.r - 30, p2.t + 40)} ${P(p2.r - 30, p2.b - 70)}`;
      d += ` C${P(p2.r + 26, p2.b - 92)} ${P(p2.r + 52, p2.b - 58)} ${P(p2.r + 24, p2.b - 34)}`;
      d += ` C${P(p2.r - 6, p2.b - 10)} ${P(p2.r - 26, sy - 4)} ${P(p2.r + 60, sy)}`;
      d += ` C${P(xR - 260, sy + 4)} ${P(xR, sy + 10)} ${P(xR, sy + 150)}`;
      d += ` L${P(xR, Math.max(sy + 160, wH.t))}`;
      ds.push({ d });
      // C: вниз по правому полю, под карточками налево, петля слева
      const gb = Math.max(...slots.map(o => o.b)) + 34;
      const xP = Math.max(xL + 30, (cL + rel($('#prices .in')).l) / 2 - 20);
      d = `M${P(xR, Math.max(sy + 160, wH.t))} L${P(xR, gb - 70)} C${P(xR, gb - 10)} ${P(xR - 40, gb)} ${P(xR - 140, gb)}`;
      d += ` C${P(W * .62, gb + 4)} ${P(W * .3, gb - 4)} ${P(cL + 80, gb + 2)}`;
      d += ` C${P(xL + 20, gb + 6)} ${P(xL - 6, gb - 30)} ${P(xL + 4, gb - 90)}`;
      d += ` C${P(xL + 10, gb - 130)} ${P(xL + 70, gb - 120)} ${P(xL + 60, gb - 60)}`;
      d += ` C${P(xL + 50, gb + 10)} ${P(xP, gb + 30)} ${P(xP, gb + 110)}`;
      ds.push({ d });
      // D: по внешнему полю прайса, затем вправо к маркеру
      const mk_ = rel($('#marker'));
      const R = Math.max(mk_.w, mk_.h) / 2 + 30, mx = mk_.cx, my = mk_.cy;
      const lineY = more.b + (aRub.t - more.b) * .5;
      d = `M${P(xP, gb + 110)} L${P(xP, lineY - 90)} C${P(xP, lineY - 10)} ${P(xP + 40, lineY)} ${P(xP + 160, lineY)}`;
      d += ` C${P(W * .45, lineY + 2)} ${P(mx - R * 1.6, lineY - 4)} ${P(mx, lineY)}`;
      ds.push({ d });
      // E: обводка маркера (полтора витка), выход налево под адресом
      const k = .5523, r1 = R, r2 = R * 1.12;
      const arc = (r, from) => { // по часовой: top→right→bottom→left→top
        const pts = [[0, -1], [1, 0], [0, 1], [-1, 0], [0, -1]];
        let s2 = '';
        for (let i = from; i < from + 4 && i < 4; i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
          const c1 = [mx + r * (ax - ay * k), my + r * (ay + ax * k)];
          const c2 = [mx + r * (bx + by * k), my + r * (by - bx * k)];
          s2 += ` C${P(...c1)} ${P(...c2)} ${P(mx + r * bx, my + r * by)}`;
        }
        return s2;
      };
      const ey2 = Math.max(my + r2, aSub.b) + 30;
      d = `M${P(mx, lineY)} C${P(mx + R * .7, lineY)} ${P(mx + r1, my - r1 * .7)} ${P(mx + r1, my)}`;
      d += ` C${P(mx + r1, my + r1 * k)} ${P(mx + r1 * k, my + r1)} ${P(mx, my + r1)}`;
      d += ` C${P(mx - r1 * k, my + r1)} ${P(mx - r1, my + r1 * k)} ${P(mx - r1, my)}`;
      d += ` C${P(mx - r1, my - r1 * k)} ${P(mx - r2 * k, my - r2)} ${P(mx, my - r2)}`;
      d += ` C${P(mx + r2 * k, my - r2)} ${P(mx + r2, my - r2 * k)} ${P(mx + r2, my)}`;
      d += ` C${P(mx + r2, my + r2 * .8)} ${P(mx + r2 * .3, ey2)} ${P(mx - r2, ey2)}`;
      ds.push({ d });
      // F: налево, большая петля по левому полю, стрелка к кнопке
      const tipX = cta.l - 18, tipY = cta.cy;
      d = `M${P(mx - r2, ey2)} C${P(W * .45, ey2 + 4)} ${P(xL + 60, ey2 + 2)} ${P(xL + 8, ey2 + 70)}`;
      const lb = Math.min(cta.b + 62, rel($('.foot .wrap>div')).t - 22);
      d += ` C${P(xL - 30, eduH.cy)} ${P(xL - 10, lb + 6)} ${P(xL + 160, lb)}`;
      d += ` C${P(tipX - 200, lb - 6)} ${P(tipX - 60, tipY + 26)} ${P(tipX, tipY)}`;
      ds.push({ d });
      geo = { mob, sw, gb, heartAt: { x: (slots[1].r + slots[2].l) / 2, y: Math.min(slots[1].b, slots[2].b) - slots[1].w * .1, s: slots[1].w * .13 } };
    } else {
      /* ===== ТЕЛЕФОН ===== */
      const xl = 9, xr = W - 9;
      const y0 = h1.b + (lead.t - h1.b) * .5;
      const s = Math.min(15, (lead.t - h1.b) * .4);
      const lx = nails.l + nails.w * .4;
      let d = `M${P(nails.r - 6, y0 - 4)} C${P(nails.r - 60, y0 + 8)} ${P(lx + 70, y0 - 8)} ${P(lx, y0)}`;
      d += curl(lx, y0, s, -1, 1);
      const [ex, ey] = curlEnd(lx, y0, s, -1, 1);
      const starter = d;
      d += ` C${P(ex - 60, ey - 4)} ${P(xl, ey)} ${P(xl, ey + 40)}`;
      d += ` L${P(xl, fig.b - 70)} C${P(xl, fig.b - 20)} ${P(xl + 40, fig.b - 22)} ${P(W * .45, fig.b - 22)}`;
      d += ` C${P(xr - 40, fig.b - 22)} ${P(xr, fig.b)} ${P(xr, fig.b + 50)}`;
      ds.push({ d, starter });
      // B: правое поле → прячется под фото → выходит в щель → левое поле
      const gapY = sp.b + (sBody.t - sp.b) * .5;
      d = `M${P(xr, fig.b + 50)} L${P(xr, p2.t + 40)} C${P(xr, p2.t + 70)} ${P(xr - 20, p2.t + 70)} ${P(p2.r - 20, p2.t + 70)}`;
      d += ` C${P(p2.l + 40, p2.t + 80)} ${P(p1.l + 60, p1.b - 60)} ${P(p1.l + 30, p1.b - 20)}`;
      d += ` C${P(p1.l + 10, gapY)} ${P(xl + 10, gapY - 4)} ${P(xl, gapY + 30)}`;
      d += ` L${P(xl, wRub.t)}`;
      ds.push({ d });
      // C: левое поле → между рядами за карточками → правое поле
      const rowY = (Math.max(slots[0].b, slots[1].b) + Math.min(slots[2].t, slots[3].t)) / 2;
      d = `M${P(xl, wRub.t)} L${P(xl, rowY - 50)} C${P(xl, rowY - 6)} ${P(xl + 20, rowY)} ${P(W * .25, rowY)}`;
      d += ` C${P(W * .6, rowY + 2)} ${P(xr, rowY + 4)} ${P(xr, rowY + 60)} L${P(xr, grid.b + 30)}`;
      ds.push({ d });
      // D: правое поле вдоль прайса → налево к адресу
      const ly = more.b + (aRub.t - more.b) * .45;
      d = `M${P(xr, grid.b + 30)} L${P(xr, ly - 50)} C${P(xr, ly)} ${P(xr - 30, ly)} ${P(W * .6, ly)} C${P(W * .3, ly)} ${P(xl, ly)} ${P(xl, ly + 50)}`;
      ds.push({ d });
      // E: левое поле → эллипс вокруг «Открыть в 2ГИС»
      const al = rel($('#aLink'));
      const rx = al.w / 2 + 20, ry = al.h / 2 + 10, cx = al.cx, cy = al.cy, k = .5523;
      d = `M${P(xl, ly + 50)} L${P(xl, cy - 30)} C${P(xl, cy)} ${P(cx - rx - 20, cy + ry)} ${P(cx - rx * .6, cy + ry * .9)}`;
      d += ` C${P(cx - rx * .1, cy + ry * 1.05)} ${P(cx + rx, cy + ry * .8)} ${P(cx + rx, cy)}`;
      d += ` C${P(cx + rx, cy - ry * k)} ${P(cx + rx * k, cy - ry)} ${P(cx, cy - ry)}`;
      d += ` C${P(cx - rx * k, cy - ry)} ${P(cx - rx * 1.05, cy - ry * k)} ${P(cx - rx * 1.02, cy + 2)}`;
      d += ` C${P(cx - rx, cy + ry * 1.3)} ${P(cx + rx * .6, cy + ry * 1.5)} ${P(cx + rx * 1.1, cy + ry * 1.2)}`;
      const ey2 = cy + ry * 1.2;
      d += ` C${P(xr - 30, ey2 - 2)} ${P(xr, ey2 + 10)} ${P(xr, ey2 + 50)}`;
      ds.push({ d });
      // F: правое поле → стрелка вниз-влево к кнопке
      const tipX = cta.r - 30, tipY = cta.t - 8;
      d = `M${P(xr, ey2 + 50)} L${P(xr, cta.t - 70)} C${P(xr, cta.t - 30)} ${P(tipX + 30, tipY - 30)} ${P(tipX, tipY)}`;
      ds.push({ d });
      geo = { mob, sw, heartAt: { x: W / 2, y: rowY, s: 15 } };
    }

    /* ---- рендер путей ---- */
    svg.replaceChildren(); svgTop.replaceChildren();
    const ph = Math.max(page.scrollHeight, D.documentElement.scrollHeight);
    svg.setAttribute('viewBox', `0 0 ${W} ${ph}`); svgTop.setAttribute('viewBox', `0 0 ${W} ${ph}`);
    svg.style.height = svgTop.style.height = ph + 'px';
    let prevEnd = null;
    segs = ds.map((o, i) => {
      const el = mk('path', svg, { d: o.d, 'stroke-width': sw });
      const L = el.getTotalLength();
      let maxY = -1e9;
      for (let j = 0; j <= 40; j++) maxY = Math.max(maxY, el.getPointAtLength(L * j / 40).y);
      let minA = 0;
      if (o.starter) { const t = mk('path', svg, { d: o.starter }); minA = t.getTotalLength() / L; t.remove(); }
      const seg = { el, L, end: maxY, minA, start: prevEnd };
      el.style.strokeDasharray = L; el.style.strokeDashoffset = L;
      prevEnd = maxY; return seg;
    });
    // сердце поверх нижних полей карточек
    const { x, y, s } = geo.heartAt;
    heart = mk('path', svgTop, { 'stroke-width': sw, d:
      `M${P(x - s * 1.9, y + s * .9)} C${P(x - s * 1.6, y + s * .9)} ${P(x - s * .4, y + s * .9)} ${P(x, y + s * .55)}` +
      ` C${P(x - s * 1.5, y - s * .3)} ${P(x - s * 1.3, y - s * 1.6)} ${P(x - s * .4, y - s * 1.2)}` +
      ` C${P(x - s * .1, y - s * 1.05)} ${P(x, y - s * .7)} ${P(x, y - s * .6)}` +
      ` C${P(x, y - s * .7)} ${P(x + s * .1, y - s * 1.05)} ${P(x + s * .4, y - s * 1.2)}` +
      ` C${P(x + s * 1.3, y - s * 1.6)} ${P(x + s * 1.5, y - s * .3)} ${P(x, y + s * .55)}` +
      ` C${P(x + s * .4, y + s * .9)} ${P(x + s * 1.6, y + s * .9)} ${P(x + s * 1.9, y + s * .9)}` });
    heart.L = heart.getTotalLength(); heart.style.strokeDasharray = heart.L;
    // наконечник стрелки
    const last = segs[segs.length - 1];
    const tp = last.el.getPointAtLength(last.L), bp = last.el.getPointAtLength(last.L - 6);
    const a = Math.atan2(tp.y - bp.y, tp.x - bp.x), hl = mob ? 11 : 20, sp2 = .5;
    const q1 = [tp.x - hl * Math.cos(a - sp2), tp.y - hl * Math.sin(a - sp2)];
    const q2 = [tp.x - hl * Math.cos(a + sp2), tp.y - hl * Math.sin(a + sp2)];
    head = mk('path', svgTop, { 'stroke-width': sw, d: `M${P(...q1)} L${P(tp.x, tp.y)} L${P(...q2)}` });
    head.L = head.getTotalLength(); head.style.strokeDasharray = head.L;
    dot = mk('circle', svg, { r: mob ? 3.2 : 5, cx: -99, cy: -99 });
    gal.measure();
    paint();
  }

  /* ---------- галерея ---------- */
  const gal = {
    cards: [...D.querySelectorAll('.card')], grid: $('#grid'), title: $('#works-h'),
    fan: [-8, 5, -5, 8], fin: [-4.8, 3, -3, 4.8], stack: [-2, 3, -4, 1.5],
    measure() {
      const sl = [...D.querySelectorAll('.slot')].map(rel), g = rel(this.grid);
      const mob = innerWidth <= 760;
      const cx = g.cx, cy = mob ? g.cy : Math.min(...sl.map(o => o.cy));
      this.off = sl.map((o, i) => [cx - o.cx + (i - 1.5) * 4, cy - o.cy + i * 3]);
      const t = rel(this.title);
      this.s0 = t.t - innerHeight * .85; this.s1 = g.cy - innerHeight * .45;
    },
    set(p) {
      if (!this.off) return;
      const live = p < 1;
      this.grid.classList.toggle('live', live);
      this.cards.forEach((c, i) => {
        const z = 10 - i;
        let k, r;
        if (p < .35) { const t = ease(p / .35); k = lerp(1, .7, t); r = lerp(this.stack[i], this.fan[i], t); }
        else if (p < .75) { const t = ease((p - .35) / .4); k = lerp(.7, 0, t); r = lerp(this.fan[i], this.fin[i], t); }
        else { k = 0; r = this.fin[i]; }
        const [dx, dy] = this.off[i];
        c.style.setProperty('--gx', (dx * k).toFixed(1) + 'px');
        c.style.setProperty('--gy', (dy * k).toFixed(1) + 'px');
        c.style.setProperty('--gr', (r - this.fin[i]).toFixed(2) + 'deg');
        c.style.setProperty('--cap', clamp((p - .75) / .2).toFixed(3));
        c.parentNode.style.zIndex = p < .75 ? z : '';
      });
    },
    progress() { return clamp((scrollY - this.s0) / (this.s1 - this.s0)); }
  };

  /* ---------- кадр ---------- */
  let queued = false;
  function paint() {
    queued = false;
    if (!segs.length) return;
    const vh = innerHeight, max = Math.max(1, D.documentElement.scrollHeight - vh);
    const s = clamp(scrollY / max);
    const pen0 = vh * .62;
    const pen = motion ? scrollY + vh * (.62 + .38 * s * s * s) : 1e9;
    let tip = null;
    segs.forEach((g, i) => {
      let p;
      if (i === 0) {
        const raw = clamp((pen - pen0) / Math.max(1, g.end - pen0));
        p = Math.max(g.minA * introT, g.minA + (1 - g.minA) * raw);
        if (introT < 1 && raw === 0) p = g.minA * outExpo(introT);
      } else p = clamp((pen - g.start) / Math.max(1, g.end - g.start));
      g.el.style.strokeDashoffset = g.L * (1 - p);
      if (p > 0) tip = { g, p };
    });
    const last = segs[segs.length - 1];
    const docH = D.documentElement.scrollHeight;
    const hp = segs.length && clamp((pen - last.end) / Math.max(1, Math.min(70, docH - last.end - 1)));
    const lastDone = parseFloat(last.el.style.strokeDashoffset) <= .5;
    head.style.strokeDashoffset = head.L * (1 - (lastDone ? (motion ? hp : 1) : 0));
    if (!motion || s >= .999) head.style.strokeDashoffset = 0;
    const gp = motion ? gal.progress() : 1;
    heart.style.strokeDashoffset = heart.L * (1 - clamp((gp - .82) / .18));
    if (motion) gal.set(gp);
    if (tip && tip.p < 1 && motion) {
      const pt = tip.g.el.getPointAtLength(tip.g.L * tip.p);
      dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y); dot.style.opacity = 1;
    } else dot.style.opacity = 0;
  }
  const req = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  addEventListener('scroll', req, { passive: true });

  let bq = false;
  const rebuild = () => { if (bq) return; bq = true; requestAnimationFrame(() => { bq = false; build(); }); };
  new ResizeObserver(rebuild).observe(page);
  D.querySelectorAll('img').forEach(im => im.complete || im.addEventListener('load', rebuild, { once: true }));
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(rebuild);
  build();

  /* ---------- студия ---------- */
  const sPh = $('#sPhotos');
  if (motion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { sPh.classList.add('in'); io.disconnect(); } }), { rootMargin: '0px 0px -12% 0px' });
    io.observe(sPh);
  } else sPh.classList.add('in');

  /* ---------- вход обложки и штриха ---------- */
  const enter = () => {
    hero.classList.add('on');
    if (!motion) return;
    const t0 = performance.now();
    const step = now => { introT = clamp((now - t0 - 350) / 900); paint(); if (introT < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };

  /* ---------- заставка ---------- */
  let seen = false;
  try { seen = sessionStorage.getItem('bruss-intro') === '1'; sessionStorage.setItem('bruss-intro', '1'); } catch (e) { seen = true; }
  if (motion && !seen && !location.hash && scrollY < 10) splash(enter); else enter();

  function splash(done) {
    const wrap = D.createElement('div');
    wrap.className = 'splash';
    wrap.innerHTML = `<svg viewBox="0 0 200 260" aria-hidden="true">
<defs><linearGradient id="lq" x1="0" x2="1"><stop offset="0" stop-color="#5c0a1d"/><stop offset=".38" stop-color="#C41B38"/><stop offset=".62" stop-color="#a3142e"/><stop offset="1" stop-color="#5c0a1d"/></linearGradient>
<clipPath id="nc"><path d="M100 22C132 22 154 76 158 134C162 196 148 238 100 238C52 238 38 196 42 134C46 76 68 22 100 22Z"/></clipPath>
<clipPath id="fc"><rect id="f0" x="38" width="62" y="240" height="0"/><rect id="f1" x="99" width="38" y="240" height="0"/><rect id="f2" x="136" width="30" y="240" height="0"/></clipPath></defs>
<path d="M100 22C132 22 154 76 158 134C162 196 148 238 100 238C52 238 38 196 42 134C46 76 68 22 100 22Z" fill="#F5BCC6" stroke="#710F26" stroke-width="1.6"/>
<g clip-path="url(#nc)"><rect x="30" y="10" width="140" height="240" fill="url(#lq)" clip-path="url(#fc)"/></g>
<path id="hl" d="M78 70C71 98 69 124 71 146" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".92"/>
<circle id="hd" cx="72" cy="162" r="3.5" fill="#fff" opacity="0"/>
<path id="tl" d="M146 84C170 60 214 60 232 82C246 100 226 114 220 100C214 84 250 78 290 80" stroke="#C41B38" stroke-width="2.4" stroke-linecap="round" fill="none"/>
<g id="br" opacity="0"><rect x="-7" y="-120" width="14" height="78" fill="#710F26"/><rect x="-11" y="-44" width="22" height="16" rx="2" fill="#B8958A"/><path d="M-11-28L11-28L13 0Q0 5-13 0Z" fill="#710F26"/><path d="M-6-26L-6-2M0-26L0-1M6-26L6-2" stroke="#4a0716" stroke-width="1"/></g>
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
      const t = now - t0;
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

  root.dataset.ready = '1';
} catch (err) {
  console.error(err);
  if (window.__brussOff) window.__brussOff();
  D.querySelectorAll('.card').forEach(c => ['--gx', '--gy', '--gr', '--cap'].forEach(v => c.style.removeProperty(v)));
  const sp = D.querySelector('#sPhotos'); if (sp) sp.classList.add('in');
  const h = D.querySelector('#cover'); if (h) h.classList.add('on');
  root.dataset.ready = '1';
}
}
