// Little designs for the heart and flower pages, with intros and outros
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const P = (d, cls = '') => `<path pathLength="1" class="${cls}" d="${d}"/>`;
  const at = (x, y, r, s, body) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;

  const leaf = (x, y, r, s = 1) => at(x, y, r, s, P('M0 0 C10 -12 30 -14 40 0 C28 12 10 12 0 0 M0 0 L34 0', 'fill'));
  const tulipHead = P('M0 0 C-18 -4 -24 -28 -17 -46 L-7 -32 L0 -52 L7 -32 L17 -46 C24 -28 18 -4 0 0Z', 'fill');
  const tulip = (x, y, r, s = 1) => at(x, y, r, s, tulipHead + P('M0 0 C3 30 -3 60 -12 92') +
    P('M-5 62 C-34 58 -38 34 -36 18 C-18 28 -6 44 -5 62Z', 'fill'));
  const lavender = (x, y, r, s = 1) => at(x, y, r, s, P('M0 60 C2 30 -2 0 0 -48') +
    Array.from({ length: 7 }, (_, i) => [-1, 1].map(k => at(0, 24 - i * 11, k * 42, 1 - i * 0.07,
      P('M0 0 C-5 -5 -5 -15 0 -18 C5 -15 5 -5 0 0Z', 'fill'))).join('')).join(''));
  const rose = (x, y, r, s = 1) => at(x, y, r, s,
    P('M0 26 C-30 22 -36 -8 -24 -24 C-12 -40 16 -40 26 -22 C38 0 24 26 0 26Z', 'fill') +
    P('M-24 -24 C-14 -4 6 6 30 -10 M-30 2 C-12 24 22 20 30 -4 M-4 -4 C-14 -14 0 -26 10 -18 C20 -8 6 8 -8 2 M1 -10 C6 -16 14 -8 6 -5') +
    P('M0 26 C4 52 0 78 -10 104') + leaf(0, 62, 160, 0.9) + leaf(-2, 80, -28, 0.9));
  const blossom = (x, y, s = 1) => at(x, y, 0, s, `<g class="spin">${[0, 72, 144, 216, 288].map(a =>
    `<g transform="rotate(${a})">${P('M0 0 C-22 -10 -26 -40 -9 -44 L0 -36 L9 -44 C26 -40 22 -10 0 0Z', 'fill')}</g>`).join('')}<circle r="6" class="dot"/></g>`);
  const breath = (x, y, r, s = 1) => at(x, y, r, s, [[-34, -30], [-16, -46], [4, -54], [22, -42], [36, -26], [-4, -30]]
    .map(([a, b]) => P(`M0 30 Q${a * 0.4} 0 ${a} ${b}`) + `<circle cx="${a}" cy="${b}" r="3.4" class="dot"/>`).join(''));
  const bow = (x, y, r, s = 1) => at(x, y, r, s, P('M0 0 C-14 -20 -36 -14 -30 0 C-34 12 -14 14 0 0 C14 -20 36 -14 30 0 C34 12 14 14 0 0', 'fill') +
    P('M0 0 C-4 14 -12 22 -22 30 M0 0 C4 14 12 22 22 30'));
  const heart = P('M0 14 C-22 0 -18 -18 -7 -16 C-3 -15 0 -10 0 -7 C0 -10 3 -15 7 -16 C18 -18 22 0 0 14Z');
  const star = (x, y, s, i, cls = '') => `<path class="star ${cls}" style="--t:${(i * 0.37).toFixed(2)}s" d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z"/>`;

  // string lights: a sagging wire with bulbs, optionally with hanging lanterns
  function lights(points, lanterns = []) {
    const [a, c, b] = points;
    const on = t => [0, 1].map(k => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * c[k] + t * t * b[k]);
    let out = P(`M${a} Q${c} ${b}`, 'wire');
    for (let i = 1; i < 12; i++) {
      const [x, y] = on(i / 12);
      out += `<circle class="bulb" style="--t:${(i * 0.23).toFixed(2)}s" cx="${x}" cy="${y + 5}" r="3.6"/>`;
    }
    for (const t of lanterns) {
      const [x, y] = on(t);
      out += `<g transform="translate(${x} ${y})"><g class="swing">${P('M0 0 V14 M-9 20 L0 13 L9 20 M-10 20 H10 L8 44 H-8Z M-6 48 H6')}<ellipse class="glow" cy="32" rx="5" ry="8"/></g></g>`;
    }
    return out;
  }

  // a ribbon of glittering dust along a curve
  function dust(p0, p1, p2, p3, count, spread) {
    let out = '';
    for (let i = 0; i < count; i++) {
      const t = Math.random(), u = 1 - t;
      const [x, y] = [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
      out += `<circle class="grain" style="--t:${(Math.random() * 3).toFixed(2)}s" cx="${(x + (Math.random() - 0.5) * spread).toFixed(1)}" cy="${(y + (Math.random() - 0.5) * spread).toFixed(1)}" r="${(0.5 + Math.random() * 1.5).toFixed(1)}"/>`;
    }
    return out;
  }

  // Add one design: where it sits, which side it arrives from, and in what order
  function add(parent, { box, view, body, from = 'bottom', order = 0, cls = '', stretch = false }) {
    const el = document.createElement('div');
    el.className = `deco from-${from} ${cls}`;
    el.style.cssText = `${box};--order:${order}`;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<svg viewBox="${view}"${stretch ? ' preserveAspectRatio="none"' : ''}>${body}</svg>`;
    parent.append(el);
    return el;
  }

  // ---------- Heart page ----------
  const pageOne = document.querySelector('.page-one');
  const collage = pageOne.querySelector('.collage');

  add(pageOne, { box: 'right:0;top:0;width:30%', view: '0 0 400 170', from: 'top', order: 1, cls: 'behind',
    body: lights([[20, -6], [190, 100], [404, 56]]) + lights([[120, -8], [260, 160], [404, 112]]) });
  add(pageOne, { box: 'left:0;bottom:0;width:100%;height:55%', view: '0 0 1000 400', from: 'left', order: 0, cls: 'behind', stretch: true,
    body: dust([-20, 180], [180, 420], [330, 200], [520, 380], 80, 46) + dust([620, 420], [760, 260], [900, 330], [1020, 90], 60, 40) });

  add(collage, { box: 'left:81%;top:-5%;width:15%', view: '-40 -26 80 62', from: 'top', order: 8, cls: 'over', body: bow(0, 0, 18) });
  // rotating blossoms, the same as in section three
  for (const [box, order] of [['left:-3%;top:-1%', 2], ['left:41%;top:88%', 5]]) {
    add(collage, { box: `${box};width:12%`, view: '-48 -48 96 96', from: 'top', order, cls: 'over bloom', body: blossom(0, 0) });
  }

  add(document.getElementById('lyrics-box'), { box: 'left:50%;bottom:-6px;width:min(340px,70%);margin-left:calc(min(340px,70%) / -2)', view: '0 0 340 34', from: 'bottom', order: 4,
    body: P('M8 20 C50 6 90 30 148 18 C156 16 162 20 170 28 C150 16 154 4 163 5 C168 6 170 10 170 12 C170 10 172 6 177 5 C186 4 190 16 170 28 C178 20 184 16 192 18 C250 30 290 6 332 20') });


  // ---------- Flower page ----------
  // Each design is turned into a picture once, so the browser never has to redraw it
  const garden = document.getElementById('garden');
  const picture = (view, body) => 'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="${NS}" viewBox="${view}" fill="none" stroke="#d6b8ff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">` +
    `<style>.fill{fill:rgba(150,80,235,.32)}.dot{fill:#f4eaff;stroke:none}</style>${body}</svg>`);
  function still(src, css, cls = '') {
    const img = document.createElement('img');
    img.className = `still ${cls}`;
    img.alt = '';
    img.src = src;
    img.style.cssText = css;
    garden.append(img);
  }

  const flower = picture('-48 -48 96 96', blossom(0, 0));
  [['19%', '28%', 46], ['14%', '55%', 30], ['25%', '72%', 36], ['77%', '24%', 34], ['83%', '50%', 48], ['72%', '74%', 30]]
    .forEach(([left, top, size]) => still(flower, `left:${left};top:${top};width:${size}px`, 'turning'));

  // ---------- Intros and outros ----------
  const observer = new IntersectionObserver(
    entries => entries.forEach(e => e.target.classList.toggle('show', e.isIntersecting && e.intersectionRatio > 0.3)),
    { threshold: [0, 0.3, 0.6] }
  );
  [pageOne, garden].forEach(section => observer.observe(section));
})();
