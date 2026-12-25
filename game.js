(() => {
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const levelEl = document.getElementById('level');
  const comboEl = document.getElementById('combo');
  const msg = document.getElementById('msg');
  const titleEl = document.getElementById('title');
  const subEl = document.getElementById('sub');
  const btn = document.getElementById('btn');

  const INNER = 110, OUTER = 170, PR = 10;
  let W, H, cx, cy, scale;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = W / 2; cy = H / 2;
    scale = Math.min(W, H) / 420;
  }
  window.addEventListener('resize', resize); resize();

  let state = 'menu'; // menu, playing, gameover, levelcomplete
  let level = 1;
  let score = 0, combo = 0, crystals = 0, target = 5;
  let angle = 0, radius = INNER, targetR = INNER, trans = 1, transStart = INNER;
  let angSpeed = 2.0, maxSpeed = 4.5;
  let transitioning = false, transTime = 0.15, transProgress = 0;
  let obstacles = [], gems = [];
  let rng = (s) => { let x = Math.sin(s) * 10000; return x - Math.floor(x); };
  let seed = 1;
  let lastTime = 0, finished = false;
  let shake = 0, shakeT = 0;

  function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }

  function initLevel(lv) {
    level = lv;
    target = 5 + Math.floor(lv / 3);
    crystals = 0;
    score = 0; combo = 0;
    angSpeed = 2.0 + 0.15 * (lv - 1);
    seed = lv * 37 + 13;
    obstacles = [];
    const count = 4 + lv;
    for (let i = 0; i < count; i++) {
      const r = (i % 2 === 0) ? 180 * scale : 150 * scale;
      const a = (Math.PI * 2 / count) * i + (rnd() - 0.5) * 0.6;
      obstacles.push({ r: r, a: a, speed: 0.5 + rnd() * 1.0, dir: (i % 2 === 0 ? 1 : -1), type: (i % 3 === 0 ? 'moving' : 'basic') });
    }
    gems = [];
    for (let i = 0; i < target; i++) {
      const r = (150 + rnd() * 60) * scale;
      const a = rnd() * Math.PI * 2;
      gems.push({ r: r, a: a, alive: true });
    }
    angle = 0; radius = INNER * scale; targetR = INNER * scale;
    trans = 1; transitioning = false;
    finished = false;
    scoreEl.textContent = '0'; levelEl.textContent = 'Nivel ' + lv; comboEl.textContent = 'x0';
  }

  function start(lv) {
    initLevel(lv);
    state = 'playing';
    msg.style.display = 'none';
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  function switchOrbit() {
    if (transitioning || state !== 'playing') return;
    transitioning = true;
    transProgress = 0;
    const mid = (INNER + OUTER) / 2 * scale;
    transStart = radius;
    targetR = (radius < mid) ? OUTER * scale : INNER * scale;
    angSpeed = Math.min(angSpeed + 0.3, maxSpeed);
  }

  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  function loop(t) {
    if (state !== 'playing') return;
    const dt = Math.min((t - lastTime) / 1000, 0.05);
    lastTime = t;

    // update player
    angle += angSpeed * dt;
    if (angle > Math.PI * 2) angle -= Math.PI * 2;
    if (transitioning) {
      transProgress += dt / transTime;
      if (transProgress >= 1) { transProgress = 1; transitioning = false; radius = targetR; }
      else {
        const e = transProgress * transProgress * (3 - 2 * transProgress);
        radius = transStart + (targetR - transStart) * e;
      }
    }
    const px = cx + Math.cos(angle) * radius;
    const py = cy + Math.sin(angle) * radius;

    // update obstacles
    for (const o of obstacles) {
      if (o.type === 'moving') {
        o.a += o.speed * o.dir * dt;
        if (o.a > Math.PI * 2) o.a -= Math.PI * 2;
        if (o.a < 0) o.a += Math.PI * 2;
      }
    }

    // collisions
    for (const o of obstacles) {
      const ox = cx + Math.cos(o.a) * o.r * scale;
      const oy = cy + Math.sin(o.a) * o.r * scale;
      const d = Math.hypot(px - ox, py - oy);
      if (d < PR * scale + 14 * scale) {
        // collision
        if (!finished) {
          finished = true;
          combo = 0; comboEl.textContent = 'x0';
          shake = 12; shakeT = 0.4;
          state = 'gameover';
          setTimeout(() => {
            titleEl.textContent = 'GAME OVER';
            subEl.textContent = 'Scor: ' + score;
            btn.textContent = 'RETRY';
            msg.style.display = 'flex';
          }, 300);
        }
        break;
      }
    }

    // gems
    for (const g of gems) {
      if (!g.alive) continue;
      const gx = cx + Math.cos(g.a) * g.r * scale;
      const gy = cy + Math.sin(g.a) * g.r * scale;
      const d = Math.hypot(px - gx, py - gy);
      if (d < PR * scale + 12 * scale) {
        g.alive = false;
        crystals++;
        combo++;
        score += 10 * Math.max(1, combo);
        scoreEl.textContent = score;
        comboEl.textContent = 'x' + combo;
        if (crystals >= target && !finished) {
          finished = true;
          state = 'levelcomplete';
          setTimeout(() => {
            titleEl.textContent = 'LEVEL COMPLETE';
            subEl.textContent = 'Scor: ' + score;
            btn.textContent = (level < 15) ? 'NEXT' : 'MENU';
            msg.style.display = 'flex';
          }, 300);
        }
      }
    }

    // shake
    if (shakeT > 0) { shakeT -= dt; if (shakeT <= 0) { shake = 0; shakeT = 0; } }

    // draw
    ctx.save();
    if (shakeT > 0) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }
    ctx.fillStyle = '#080414';
    ctx.fillRect(0, 0, W, H);

    // stars
    ctx.fillStyle = 'rgba(234,251,255,0.6)';
    for (let i = 0; i < 60; i++) {
      const sx = (i * 97) % W;
      const sy = (i * 131) % H;
      ctx.fillRect(sx, sy, 1, 1);
    }

    // orbits
    ctx.strokeStyle = 'rgba(0,229,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, INNER * scale, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, OUTER * scale, 0, Math.PI * 2); ctx.stroke();

    // planet
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 60 * scale);
    grad.addColorStop(0, '#A855F7');
    grad.addColorStop(1, '#160D32');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(cx, cy, 50 * scale, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#00E5FF'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 52 * scale, 0, Math.PI * 2); ctx.stroke();

    // obstacles
    for (const o of obstacles) {
      const ox = cx + Math.cos(o.a) * o.r * scale;
      const oy = cy + Math.sin(o.a) * o.r * scale;
      ctx.fillStyle = (o.type === 'moving') ? '#FF3158' : '#FF36D7';
      ctx.beginPath();
      ctx.moveTo(ox, oy - 12 * scale);
      ctx.lineTo(ox + 12 * scale, oy);
      ctx.lineTo(ox, oy + 12 * scale);
      ctx.lineTo(ox - 12 * scale, oy);
      ctx.closePath();
      ctx.fill();
    }

    // gems
    for (const g of gems) {
      if (!g.alive) continue;
      const gx = cx + Math.cos(g.a) * g.r * scale;
      const gy = cy + Math.sin(g.a) * g.r * scale;
      ctx.fillStyle = '#EAFBFF';
      ctx.shadowColor = '#00E5FF'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(gx, gy, 8 * scale, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }

    // player
    ctx.shadowColor = '#00E5FF'; ctx.shadowBlur = 16;
    ctx.fillStyle = '#00E5FF';
    ctx.beginPath(); ctx.arc(px, py, PR * scale, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    ctx.restore();

    if (state === 'playing') requestAnimationFrame(loop);
  }

  // input
  function onTap(e) {
    e.preventDefault();
    if (state === 'playing') switchOrbit();
  }
  canvas.addEventListener('touchstart', onTap, { passive: false });
  canvas.addEventListener('mousedown', onTap);

  btn.addEventListener('click', () => {
    if (state === 'menu' || state === 'gameover') {
      start(level);
    } else if (state === 'levelcomplete') {
      if (level < 15) start(level + 1); else { level = 1; state = 'menu'; titleEl.textContent = 'ORBITA ZERO'; subEl.textContent = 'ONE TOUCH. INFINITE PRECISION.'; btn.textContent = 'JOACĂ'; msg.style.display = 'flex'; }
    }
  });

  // initial
  msg.style.display = 'flex';
})();
