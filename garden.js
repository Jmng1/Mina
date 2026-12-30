// Hologram bouquet, drawn in the same style as the heart.
// Controlled by app.js through Garden.start() / Garden.stop()
window.Garden = (() => {
  const section = document.getElementById('garden');
  const canvas = document.getElementById('garden-canvas');
  const ctx = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const W = 900, H = 880;
  const TIE = { x: 450, y: 668 };
  const clamp = v => Math.min(Math.max(v, 0), 1);
  const ease = v => { const q = clamp(v); return q * q * (3 - 2 * q); };

  // A petal pointing up from (0,0), turned by `angle`
  function petal(angle, len, wide, tip = 0.25) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const p = (x, y) => [x * c - y * s, x * s + y * c];
    const path = new Path2D();
    path.moveTo(0, 0);
    path.bezierCurveTo(...p(-wide, -len * 0.2), ...p(-wide, -len * 0.85), ...p(0, -len));
    path.bezierCurveTo(...p(wide, -len * (1 - tip)), ...p(wide, -len * 0.2), 0, 0);
    return { path, length: len * 2.6 + wide };
  }

  function curl(r, turns, start) {
    const path = new Path2D();
    for (let i = 0; i <= 60; i++) {
      const k = i / 60, a = start + k * turns * Math.PI * 2, d = r * k;
      path[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d * 0.8);
    }
    return { path, length: r * turns * 4, open: true };
  }

  const shapes = {
    rose(r) {
      const parts = [];
      [[6, 1, 0.72], [5, 0.74, 0.62], [4, 0.5, 0.5]].forEach(([n, size, wide], ring) => {
        for (let i = 0; i < n; i++)
          parts.push(petal(i / n * Math.PI * 2 + ring * 0.6, r * size, r * wide, 0.02));
      });
      parts.push(curl(r * 0.36, 2.4, 0), curl(r * 0.55, 0.8, 2.5));
      return parts;
    },
    tulip(r) {
      return [petal(-0.45, r * 1.25, r * 0.6), petal(0.45, r * 1.25, r * 0.6),
              petal(0, r * 1.45, r * 0.62), petal(-0.16, r * 1.1, r * 0.28), petal(0.2, r, r * 0.24)];
    },
    lily(r) {
      const parts = [0, 2, 4, 1, 3, 5].map(i => petal(i / 6 * Math.PI * 2 + 0.3, r, r * 0.42, 0.45));
      for (let i = 0; i < 5; i++) {
        const stamen = petal(i * 0.5 - 1, r * 0.55, r * 0.05);
        parts.push(stamen);
      }
      return parts;
    },
    daisy(r) {
      const parts = Array.from({ length: 14 }, (_, i) => petal(i / 14 * Math.PI * 2, r, r * 0.2, 0.05));
      parts.push(curl(r * 0.3, 3, 0));
      return parts;
    },
    lavender(r) {
      const spine = new Path2D();
      spine.moveTo(0, r * 1.1);
      spine.lineTo(0, -r * 0.9);
      const parts = [{ path: spine, length: r * 2, open: true }];
      for (let i = 0; i < 6; i++) {
        for (const side of [-1, 1]) {
          const bud = petal(side * 0.75, r * 0.36, r * 0.17, 0.05);
          const moved = new Path2D();
          moved.addPath(bud.path, new DOMMatrix().translate(0, r * 0.9 - i * r * 0.32));
          parts.push({ path: moved, length: bud.length });
        }
      }
      parts.push(petal(0, r * 0.4, r * 0.18));
      parts[parts.length - 1].path = (() => {
        const top = new Path2D();
        top.addPath(petal(0, r * 0.4, r * 0.18).path, new DOMMatrix().translate(0, -r * 0.85));
        return top;
      })();
      return parts;
    }
  };

  // [kind, x, y, size, appear-delay in seconds, tilt]
  // Placed unevenly on purpose, like a hand-gathered bunch
  const flowers = [
    ['lavender', 150, 300, 70, 1.3, -0.85], ['lavender', 745, 190, 88, 1.5, 0.45],
    ['lavender', 300, 140, 82, 1.7, -0.3], ['lavender', 615, 95, 60, 1.9, 0.42],
    ['tulip', 430, 150, 66, 2.1, -0.12], ['tulip', 255, 265, 54, 2.3, -0.55], ['tulip', 640, 250, 68, 2.5, 0.22],
    ['lily', 215, 420, 80, 2.8, -0.55], ['lily', 705, 345, 98, 3.0, 0.42],
    ['rose', 340, 345, 84, 3.3, -0.25], ['rose', 580, 415, 66, 3.5, 0.3], ['rose', 505, 270, 98, 3.9, 0.12],
    ['daisy', 330, 500, 48, 4.2, -0.3], ['daisy', 610, 520, 44, 4.4, 0.3], ['rose', 455, 450, 58, 4.6, -0.08]
  ].map(([kind, x, y, r, delay, tilt], i) => ({ x, y, r, delay, tilt, i, kind, parts: shapes[kind](r) }));

  const leaves = [[250, 510, -1.25, 140], [665, 480, 1.05, 150], [320, 590, -0.85, 95],
                  [590, 600, 1.15, 118], [170, 440, -1.6, 82], [730, 440, 1.6, 112]]
    .map(([x, y, a, len]) => ({ x, y, ...petal(a, len, len * 0.28, 0.4) }));

  // small white blossoms, gathered on twigs so none of them float loose
  const sprigs = [[235, 325], [300, 215], [385, 235], [520, 185], [600, 180], [690, 285],
                  [265, 465], [640, 455], [420, 370]].map(([x, y]) => ({
    x, y,
    blooms: Array.from({ length: 5 }, (_, i) => {
      const a = -Math.PI / 2 + (i - 2) * 0.65, d = 22 + Math.random() * 20;
      return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: 2.5 + Math.random() * 2.5, p: Math.random() * 6.3 };
    })
  }));
  const motes = Array.from({ length: 45 }, () => ({
    x: 170 + Math.random() * 560, y: Math.random() * H, v: 12 + Math.random() * 30, p: Math.random() * 6.3
  }));

  const tile = document.createElement('canvas');
  tile.width = tile.height = 4;
  tile.getContext('2d').fillStyle = 'rgba(12,0,30,.38)';
  tile.getContext('2d').fillRect(0, 0, 4, 1.6);
  const scan = ctx.createPattern(tile, 'repeat');

  // Trace an outline progressively, with a soft glow underneath
  function trace(shape, amount, width = 2) {
    if (amount <= 0) return;
    ctx.setLineDash(amount < 1 ? [shape.length * amount, 9999] : []);
    ctx.strokeStyle = 'rgba(165,75,255,.26)';
    ctx.lineWidth = width * 5;
    ctx.stroke(shape.path);
    ctx.strokeStyle = 'rgba(234,214,255,.92)';
    ctx.lineWidth = width;
    ctx.stroke(shape.path);
    ctx.setLineDash([]);
  }

  // Where a flower is right now (it sways, so its stem has to follow)
  const place = (f, t) => ({
    x: f.x + Math.sin(t * 0.9 + f.i) * 5,
    y: f.y + Math.sin(t * 0.7 + f.i * 2) * 3,
    angle: f.tilt + Math.sin(t * 0.6 + f.i) * 0.05,
    bloom: 0.35 + 0.65 * ease((t - f.delay) / 2.6)
  });

  function stem(f, t) {
    const at = place(f, t);
    // lavender joins at the bottom of its spine, the others at their centre
    const drop = f.kind === 'lavender' ? f.r * 1.05 * at.bloom : 0;
    const x = at.x - Math.sin(at.angle) * drop;
    const y = at.y + Math.cos(at.angle) * drop;
    const endX = 450 + (450 - f.x) * 0.22;
    const path = new Path2D();
    path.moveTo(endX, 818);
    path.quadraticCurveTo(TIE.x, 730, TIE.x, TIE.y);
    path.quadraticCurveTo(TIE.x + (x - TIE.x) * 0.2, (y + TIE.y) / 2 + 40, x, y);
    trace({ path, length: 900 }, ease((t - f.delay + 1.3) / 2), 1.6);
  }

  function twig(x, y, amount, width = 1.4) {
    const path = new Path2D();
    path.moveTo(TIE.x, TIE.y);
    path.quadraticCurveTo(TIE.x + (x - TIE.x) * 0.25, (y + TIE.y) / 2 + 25, x, y);
    trace({ path, length: 600 }, amount, width);
  }

  // Wrapping paper: a sheet behind the flowers, then two flaps that fold in front
  function sheet(points, amount, alpha) {
    if (amount <= 0) return;
    const path = new Path2D();
    path.moveTo(...points[0]);
    for (let i = 1; i < points.length; i += 2) path.quadraticCurveTo(...points[i], ...points[i + 1]);
    path.closePath();
    const shade = ctx.createLinearGradient(200, 420, 640, 800);
    shade.addColorStop(0, `rgba(146,78,226,${alpha})`);
    shade.addColorStop(0.5, `rgba(72,28,138,${alpha})`);
    shade.addColorStop(1, `rgba(118,55,200,${alpha})`);
    ctx.globalAlpha = amount;
    ctx.fillStyle = shade;
    ctx.fill(path);
    ctx.globalAlpha = 1;
    trace({ path, length: 1700 }, amount, 1.6);
  }

  function backPaper(t) {
    const k = ease((t - 0.3) / 2);
    sheet([[450, 800], [300, 640], [170, 400], [235, 420], [285, 330], [360, 350], [450, 250],
           [540, 340], [625, 320], [670, 415], [745, 385], [610, 640], [450, 800]], k, 0.34);
  }

  function flap(side, t) {
    const k = ease((t - (side < 0 ? 4.4 : 4.9)) / 1.8);
    ctx.save();
    ctx.translate(450, 800);
    ctx.rotate(side * (1 - k) * 0.75);  // swings in from the side
    ctx.translate(-450, -800);
    if (side < 0) {
      sheet([[398, 800], [300, 680], [205, 500], [262, 540], [318, 532], [405, 590],
             [500, 612], [500, 700], [478, 800], [440, 812], [398, 800]], k, 0.93);
    } else {
      sheet([[512, 800], [610, 670], [700, 478], [640, 532], [582, 520], [510, 590],
             [420, 650], [420, 720], [428, 800], [470, 814], [512, 800]], k, 0.93);
    }
    ctx.restore();
  }

  function ribbon(amount, t) {
    const wave = Math.sin(t * 1.4) * 8;
    const bow = [
      [-90, -55, -130, 45, 0, 4], [90, -55, 130, 45, 0, 4],
      [-20, 60, -100 - wave, 90, -75 - wave, 165], [20, 60, 100 + wave, 90, 80 + wave, 160]
    ];
    bow.forEach(([a, b, c, d, e, f], i) => {
      const path = new Path2D();
      path.moveTo(TIE.x, TIE.y);
      path.bezierCurveTo(TIE.x + a, TIE.y + b, TIE.x + c, TIE.y + d, TIE.x + e, TIE.y + f);
      trace({ path, length: 420 }, amount * 1.4 - i * 0.12, 3.5);
    });
  }

  function draw(t) {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const scale = Math.min(w / W, h / H);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * (w - W * scale) / 2, dpr * (h - H * scale) / 2);
    ctx.lineCap = ctx.lineJoin = 'round';

    // soft projector light
    const light = ctx.createRadialGradient(450, 370, 20, 450, 370, 390);
    light.addColorStop(0, `rgba(135,55,220,${0.38 * ease(t / 3)})`);
    light.addColorStop(1, 'rgba(135,55,220,0)');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, W, H);

    backPaper(t);
    flowers.forEach(f => stem(f, t));
    leaves.forEach((leaf, i) => twig(leaf.x, leaf.y, ease((t - 0.6 - i * 0.2) / 1.8)));

    leaves.forEach((leaf, i) => {
      const grow = ease((t - 1 - i * 0.25) / 2);
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.fillStyle = `rgba(105,45,190,${0.3 * grow})`;
      ctx.fill(leaf.path);
      trace(leaf, grow, 1.5);
      ctx.restore();
    });

    flowers.forEach(f => {
      const age = t - f.delay;
      if (age <= 0) return;
      ctx.save();
      const { x, y, angle, bloom } = place(f, t);
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(bloom, bloom);
      const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, f.r * 1.3);
      fill.addColorStop(0, 'rgba(232,205,255,.7)');
      fill.addColorStop(0.45, 'rgba(165,75,250,.5)');
      fill.addColorStop(1, 'rgba(100,35,190,.28)');
      f.parts.forEach((part, i) => {
        const shown = ease((age - i / f.parts.length * 1.6) / 1.2);
        if (!part.open) {
          ctx.globalAlpha = shown;
          ctx.fillStyle = fill;
          ctx.fill(part.path);
          ctx.globalAlpha = 1;
        }
        trace(part, shown, 1.7);
      });
      ctx.restore();
    });

    sprigs.forEach((sprig, n) => {
      const grow = ease((t - 3.4 - n * 0.12) / 1.5);
      twig(sprig.x, sprig.y, grow, 1);
      for (const b of sprig.blooms) {
        const a = ease((t - 4.4 - n * 0.12) / 1.5) * (0.65 + 0.35 * Math.sin(t * 2 + b.p));
        if (a <= 0) continue;
        ctx.strokeStyle = `rgba(214,184,255,${a * 0.8})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sprig.x, sprig.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.fillStyle = `rgba(244,234,255,${a})`;
        ctx.beginPath();
        for (let k = 0; k < 5; k++) {
          const ang = k * 1.257 + b.p;
          const px = b.x + Math.cos(ang) * b.r, py = b.y + Math.sin(ang) * b.r;
          ctx.moveTo(px + b.r * 0.6, py);
          ctx.arc(px, py, b.r * 0.6, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    });

    flap(-1, t);
    flap(1, t);
    ribbon(ease((t - 6.2) / 2), t);

    // hologram scanlines and a light beam climbing up the flowers
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = scan;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const y = canvas.height * (1.2 - ((t * 0.22) % 1.4));
    const beam = ctx.createLinearGradient(0, y - 60 * dpr, 0, y + 60 * dpr);
    beam.addColorStop(0, 'rgba(255,255,255,0)');
    beam.addColorStop(0.5, 'rgba(255,245,255,.4)');
    beam.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, y - 60 * dpr, canvas.width, 120 * dpr);
    ctx.restore();

    // projector rings and rising light
    const on = ease(t / 2);
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = `rgba(190,130,255,${on * (0.6 - i * 0.17)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(450, 840, 130 + i * 55 + Math.sin(t * 2 - i) * 6, 17 + i * 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const m of motes) {
      const my = 840 - ((m.y + t * m.v) % 780);
      ctx.fillStyle = `rgba(225,200,255,${on * (0.35 + 0.35 * Math.sin(t * 3 + m.p))})`;
      ctx.fillRect(m.x + Math.sin(t + m.p) * 12, my, 2.5, 2.5);
    }
  }

  let frame, time = 0, last = 0;

  function loop(now) {
    const box = section.getBoundingClientRect();
    const dt = Math.min((now - last) / 1000 || 0, 0.2);
    last = now;
    if (box.top < innerHeight * 0.65) section.classList.add('seen');
    if (section.classList.contains('seen') && box.top < innerHeight && box.bottom > 0) {
      time = calm ? 30 : time + dt;
      draw(time);
    }
    frame = requestAnimationFrame(loop);
  }

  function stop() {
    cancelAnimationFrame(frame);
    section.classList.remove('seen');
    time = 0;
  }

  function start() {
    stop();
    frame = requestAnimationFrame(loop);
  }

  return { start, stop };
})();
