const canvas = document.getElementById('scene');
const fallback = document.getElementById('fallback');
const forceFallback = new URLSearchParams(location.search).has('no-canvas');
const ctx = forceFallback ? null : canvas.getContext('2d');
const els = {
  count: document.getElementById('step-count'),
  title: document.getElementById('page-title'),
  copy: document.getElementById('step-copy'),
  label: document.getElementById('toy-label'),
  value: document.getElementById('toy-value'),
  toy: document.getElementById('toy'),
  help: document.getElementById('toy-help'),
  back: document.getElementById('back'),
  next: document.getElementById('next'),
  info: document.getElementById('info'),
  about: document.getElementById('about'),
  motion: document.getElementById('motion'),
  theme: document.getElementById('theme'),
  status: document.getElementById('status')
};

if (!ctx) {
  fallback.hidden = false;
} else {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const darkScheme = matchMedia('(prefers-color-scheme: dark)');
  const experiments = [
    {
      title: 'Water seeks low',
      copy: 'You have watched water settle flat. Why should it climb through a tube?',
      label: 'Source level', value: 35,
      help: 'Raise the upper tank.',
      status: 'source level'
    },
    {
      title: 'Fill the hidden bridge',
      copy: 'A straw can lift a drink only after the air path is gone. Why does one empty pocket stop the whole climb?',
      label: 'Fill tube', value: 0,
      help: 'Slide until the clear tube holds one unbroken water column. Watch the air gap shrink.',
      status: 'tube filling'
    },
    {
      title: 'Climb, but not forever',
      copy: 'A roller coaster loses speed on every climb. Why should water in a tube have a climb limit too?',
      label: 'Bend height', value: 52,
      help: 'Raise the bend. Past the dotted limit, pressure falls too far and the water column breaks.',
      status: 'bend height'
    },
    {
      title: 'The fall pulls',
      copy: 'A swing starts high and moves faster. Why should water do the same?',
      label: 'Drop to outlet', value: 55,
      help: 'Lower the outlet.',
      status: 'outlet drop'
    }
  ];

  const state = {
    step: 0,
    values: experiments.map((item) => item.value),
    used: experiments.map(() => false),
    paused: false,
    lastFlow: false,
    pulse: 0,
    active: false,
    frames: 0,
    particles: Array.from({ length: 16 }, (_, index) => (index + 1) / 17),
    time: 0
  };

  let width = 0;
  let height = 0;
  let dpr = 1;
  let currentScale = 1;
  let lastTime = performance.now();

  function clamp(value) {
    return Math.max(0, Math.min(100, value));
  }

  function sourceY(value = state.values[0]) {
    return 430 - value * 1.7;
  }

  function crestY(value = state.values[2]) {
    return 360 - value * 2.5;
  }

  function outletY(value = state.values[3]) {
    return 330 + value * 2;
  }

  function crestLimit() {
    return 72;
  }

  function physics() {
    const primed = state.values[1] >= 70;
    const crestOk = state.values[2] <= crestLimit();
    const head = state.values[0] + state.values[3] - 100;
    const speed = Math.sqrt(Math.max(0, Math.min(100, head)) / 100);
    return {
      primed,
      crestOk,
      head,
      speed,
      crestLimit: crestLimit(),
      flowing: primed && crestOk && head > 0
    };
  }

  function canNext() {
    if (state.step === 1) return state.values[1] >= 70;
    return state.used[state.step];
  }

  function updatePanel(message) {
    const item = experiments[state.step];
    els.count.textContent = `Experiment ${state.step + 1} of ${experiments.length}`;
    els.title.textContent = item.title;
    els.copy.textContent = item.copy;
    els.label.textContent = item.label;
    els.toy.value = state.values[state.step];
    els.value.value = state.values[state.step];
    els.value.textContent = state.values[state.step];
    els.help.textContent = item.help;
    els.back.disabled = state.step === 0;
    els.next.disabled = !canNext();
    els.next.textContent = state.step === experiments.length - 1 ? 'Replay' : 'Next';
    els.status.textContent = message || `Experiment ${state.step + 1}. ${els.next.disabled ? `Next is unavailable until the ${item.status} control is used.` : 'Next is available.'}`;
    els.motion.textContent = state.paused ? 'Play motion' : 'Pause motion';
    els.theme.textContent = isDark() ? 'Light' : 'Night';
    window.__siphonState = {
      step: state.step,
      values: [...state.values],
      used: [...state.used],
      canNext: canNext(),
      physics: physics(),
      reducedMotion: reduceMotion.matches,
      paused: state.paused,
      active: state.active,
      frames: state.frames,
      labelPx: Math.max(23, 14 / currentScale) * currentScale
    };
  }

  function setValue(value, fromUser = true) {
    const nextValue = clamp(Math.round(value));
    state.values[state.step] = nextValue;
    if (fromUser) state.used[state.step] = true;
    updatePanel();
  }

  function isDark() {
    const explicit = document.documentElement.dataset.theme;
    return explicit ? explicit === 'dark' : darkScheme.matches;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(320, rect.width);
    height = Math.max(280, rect.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }

  function sceneTransform() {
    const scale = Math.min(width / 1000, height / 700);
    return {
      scale,
      x: (width - 1000 * scale) / 2,
      y: (height - 700 * scale) / 2
    };
  }

  function polyline(points) {
    ctx.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
  }

  function pathPoints() {
    return [
      [240, sourceY() + 45],
      [350, sourceY() + 45],
      [430, crestY()],
      [595, crestY()],
      [665, outletY()],
      [790, outletY()]
    ];
  }

  function pathMetrics() {
    const points = pathPoints();
    const segments = [];
    let total = 0;
    for (let index = 1; index < points.length; index += 1) {
      const [x1, y1] = points[index - 1];
      const [x2, y2] = points[index];
      const length = Math.hypot(x2 - x1, y2 - y1);
      segments.push({ x1, y1, x2, y2, length, start: total });
      total += length;
    }
    return { points, segments, total };
  }

  function pointAt(metrics, progress) {
    const distance = clamp(progress) * metrics.total;
    const segment = metrics.segments.find((item) => distance <= item.start + item.length) || metrics.segments.at(-1);
    const local = Math.max(0, Math.min(1, (distance - segment.start) / segment.length));
    return {
      x: segment.x1 + (segment.x2 - segment.x1) * local,
      y: segment.y1 + (segment.y2 - segment.y1) * local,
      angle: Math.atan2(segment.y2 - segment.y1, segment.x2 - segment.x1)
    };
  }

  function drawTank(x, y, w, h, waterLevel, label) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.26)';
    ctx.strokeStyle = 'rgba(18,60,78,.62)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 18);
    ctx.fill();
    ctx.stroke();
    const waterTop = y + 18 + (100 - waterLevel) * 0.01 * (h - 34);
    ctx.beginPath();
    ctx.rect(x + 5, waterTop, w - 10, y + h - waterTop - 6);
    ctx.clip();
    const gradient = ctx.createLinearGradient(0, waterTop, 0, y + h);
    gradient.addColorStop(0, 'rgba(84,205,246,.78)');
    gradient.addColorStop(1, 'rgba(8,112,164,.9)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x + 5, waterTop, w - 10, y + h - waterTop - 6);
    ctx.strokeStyle = 'rgba(255,255,255,.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let px = x + 8; px <= x + w - 8; px += 8) {
      const wave = Math.sin(px / 21 + state.time * 1.5) * 3;
      if (px === x + 8) ctx.moveTo(px, waterTop + wave);
      else ctx.lineTo(px, waterTop + wave);
    }
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(10,45,62,.76)';
    ctx.font = `800 ${Math.max(24, 14 / currentScale)}px system-ui, sans-serif`;
    ctx.fillText(label, x + 22, y + h - 22);
  }

  function drawArrow(x1, y1, x2, y2, color) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 14 * Math.cos(angle - 0.55), y2 - 14 * Math.sin(angle - 0.55));
    ctx.lineTo(x2 - 14 * Math.cos(angle + 0.55), y2 - 14 * Math.sin(angle + 0.55));
    ctx.closePath();
    ctx.fill();
  }

  function draw(dt) {
    const p = physics();
    const moving = p.flowing && !state.paused && !reduceMotion.matches;
    state.active = moving;
    if (moving) {
      state.frames += 1;
      state.time += dt;
      state.particles = state.particles.map((progress) => (progress + dt * (0.07 + p.speed * 0.25)) % 1);
    }
    if (p.flowing && !state.lastFlow) state.pulse = 1;
    state.lastFlow = p.flowing;
    state.pulse = Math.max(0, state.pulse - dt * 0.7);
    if (window.__siphonState) {
      window.__siphonState.active = state.active;
      window.__siphonState.frames = state.frames;
      window.__siphonState.paused = state.paused;
      window.__siphonState.physics = p;
    }

    const t = sceneTransform();
    currentScale = t.scale;
    const labelPx = Math.max(23, 14 / currentScale) * currentScale;
    if (window.__siphonState) window.__siphonState.labelPx = labelPx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    if (isDark()) {
      sky.addColorStop(0, '#071927');
      sky.addColorStop(1, '#0d3042');
    } else {
      sky.addColorStop(0, '#c9edf4');
      sky.addColorStop(1, '#83cde4');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    const warmth = ctx.createRadialGradient(width * .78, height * .1, 0, width * .78, height * .1, Math.max(width, height) * .62);
    warmth.addColorStop(0, 'rgba(255,219,157,.24)');
    warmth.addColorStop(1, 'rgba(255,219,157,0)');
    ctx.fillStyle = warmth;
    ctx.fillRect(0, 0, width, height);
    ctx.translate(t.x, t.y);
    ctx.scale(t.scale, t.scale);

    ctx.fillStyle = isDark() ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.32)';
    ctx.beginPath();
    ctx.ellipse(500, 630, 470, 46, 0, 0, Math.PI * 2);
    ctx.fill();

    drawTank(110, 360, 280, 230, state.values[0], 'UPPER');
    drawTank(630, 395, 280, 205, 52, 'LOWER');

    const metrics = pathMetrics();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    polyline(metrics.points);
    ctx.strokeStyle = 'rgba(15,51,68,.72)';
    ctx.lineWidth = 34;
    ctx.stroke();
    polyline(metrics.points);
    ctx.strokeStyle = 'rgba(239,251,255,.94)';
    ctx.lineWidth = 24;
    ctx.stroke();

    const prime = state.values[1];
    if (prime > 0) {
      polyline(metrics.points);
      ctx.strokeStyle = '#20a9dd';
      ctx.lineWidth = 15;
      if (prime < 100) ctx.setLineDash([prime / 100 * metrics.total, metrics.total]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (p.flowing) {
      for (const progress of state.particles) {
        const point = pointAt(metrics, progress);
        ctx.save();
        ctx.translate(point.x, point.y);
        ctx.rotate(point.angle);
        ctx.fillStyle = 'rgba(255,255,255,.92)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    if (state.pulse > 0) {
      const point = pointAt(metrics, 0.08);
      ctx.strokeStyle = `rgba(255,255,255,${state.pulse * 0.8})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(point.x, point.y, 24 + (1 - state.pulse) * 55, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.font = `850 ${Math.max(23, 14 / currentScale)}px system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillStyle = isDark() ? '#d9f4ff' : '#17364a';
    if (state.step === 0) {
      drawArrow(410, sourceY(), 410, 500, '#b45f1e');
      ctx.fillText('height gap', 430, 535);
    }
    if (state.step === 1) {
      ctx.fillText(p.primed ? 'one continuous column' : 'air blocks the bridge', 390, Math.min(315, crestY() - 26));
      if (!p.primed) drawArrow(520, crestY() - 12, 590, crestY() - 12, '#b45f1e');
    }
    if (state.step === 2) {
      const limitY = crestY(crestLimit());
      ctx.setLineDash([10, 10]);
      ctx.strokeStyle = '#cf4d31';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(345, limitY);
      ctx.lineTo(700, limitY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#b33e27';
      ctx.fillText('break limit', 710, limitY + 8);
      if (!p.crestOk) {
        for (let index = 0; index < 8; index += 1) {
          ctx.beginPath();
          ctx.arc(470 + index * 18, crestY() + 34 + Math.sin(index) * 7, 4 + (index % 3), 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,.82)';
          ctx.fill();
        }
        ctx.fillStyle = '#17364a';
        ctx.fillText('column', 430, 535);
        ctx.fillText('broken', 430, 568);
      }
    }
    if (state.step === 3) {
      drawArrow(815, sourceY(), 815, outletY(), '#b45f1e');
      ctx.fillText('drop', 835, (sourceY() + outletY()) / 2 + 8);
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    draw(dt);
    requestAnimationFrame(frame);
  }

  els.toy.addEventListener('input', (event) => setValue(Number(event.target.value)));
  els.back.addEventListener('click', () => {
    state.step = Math.max(0, state.step - 1);
    updatePanel();
  });
  els.next.addEventListener('click', () => {
    if (!canNext()) return;
    if (state.step === experiments.length - 1) {
      state.step = 0;
      state.values = experiments.map((item) => item.value);
      state.used = experiments.map(() => false);
      updatePanel('Experiment 1. Next is unavailable until the source level control is used.');
      return;
    }
    state.step += 1;
    updatePanel();
  });
  els.info.addEventListener('click', () => els.about.showModal());
  els.motion.addEventListener('click', () => {
    state.paused = !state.paused;
    updatePanel(state.paused ? 'Motion paused.' : 'Motion playing.');
  });
  els.theme.addEventListener('click', () => {
    document.documentElement.dataset.theme = isDark() ? 'light' : 'dark';
    updatePanel();
  });

  let dragging = false;
  function setFromPointer(event) {
    const rect = canvas.getBoundingClientRect();
    setValue(((event.clientX - rect.left) / rect.width) * 100);
  }
  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    canvas.setPointerCapture(event.pointerId);
    setFromPointer(event);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (dragging) setFromPointer(event);
  });
  canvas.addEventListener('pointerup', () => {
    dragging = false;
  });
  canvas.addEventListener('pointercancel', () => {
    dragging = false;
  });
  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      setValue(state.values[state.step] + (event.key === 'ArrowRight' ? 3 : -3));
    }
  });

  const observer = new ResizeObserver(() => {
    resize();
    draw(0);
  });
  observer.observe(canvas);
  darkScheme.addEventListener('change', updatePanel);
  reduceMotion.addEventListener('change', updatePanel);
  resize();
  updatePanel();
  window.__siphonReady = true;
  requestAnimationFrame(frame);
}
