(() => {
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  const hpEl = document.getElementById('hp');
  const resEl = document.getElementById('res');
  const timeEl = document.getElementById('time');
  const msg = document.getElementById('msg');
  const titleEl = document.getElementById('title');
  const subEl = document.getElementById('sub');
  const btn = document.getElementById('btn');

  const TS = 32; // tile size
  const MAP = 40;
  let W, H, dpr;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize); resize();

  // world state
  let player = { x: MAP/2*TS, y: MAP/2*TS, vx: 0, vy: 0, hp: 100, speed: 120 };
  let wood = 0, stone = 0, berry = 0;
  let enemies = [];
  let resources = [];
  let camX = 0, camY = 0;
  let dayTime = 0; // 0..1, 0 dawn
  const DAY_LEN = 60; // seconds
  let state = 'menu';
  let keys = {};
  let joy = { active: false, id: null, sx: 0, sy: 0, dx: 0, dy: 0 };
  let lastTime = 0;
  let shake = 0;

  // generate world
  function genWorld() {
    resources = [];
    enemies = [];
    const rnd = (a, b) => a + Math.random() * (b - a);
    for (let i = 0; i < 80; i++) {
      const x = rnd(2, MAP-2) * TS, y = rnd(2, MAP-2) * TS;
      const t = Math.random();
      if (t < 0.45) resources.push({ type: 'tree', x, y, hp: 3 });
      else if (t < 0.7) resources.push({ type: 'rock', x, y, hp: 2 });
      else resources.push({ type: 'berry', x, y, hp: 1 });
    }
    for (let i = 0; i < 6; i++) {
      enemies.push({ x: rnd(2, MAP-2)*TS, y: rnd(2, MAP-2)*TS, hp: 30, speed: 60, cooldown: 0 });
    }
  }

  function reset() {
    player = { x: MAP/2*TS, y: MAP/2*TS, vx: 0, vy: 0, hp: 100, speed: 120 };
    wood = 0; stone = 0; berry = 0;
    dayTime = 0;
    genWorld();
    state = 'playing';
    msg.style.display = 'none';
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  function isNight() { return dayTime > 0.5; }

  function update(dt) {
    // input
    let ix = 0, iy = 0;
    if (keys['w'] || keys['ArrowUp']) iy -= 1;
    if (keys['s'] || keys['ArrowDown']) iy += 1;
    if (keys['a'] || keys['ArrowLeft']) ix -= 1;
    if (keys['d'] || keys['ArrowRight']) ix += 1;
    if (joy.active) { ix += joy.dx; iy += joy.dy; }
    const len = Math.hypot(ix, iy);
    if (len > 0) { ix /= len; iy /= len; }
    player.vx = ix * player.speed;
    player.vy = iy * player.speed;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    // bounds
    player.x = Math.max(TS, Math.min((MAP-1)*TS, player.x));
    player.y = Math.max(TS, Math.min((MAP-1)*TS, player.y));

    // collect resources
    for (const r of resources) {
      if (r.hp <= 0) continue;
      const d = Math.hypot(player.x - r.x, player.y - r.y);
      if (d < 26) {
        r.hp--;
        if (r.hp <= 0) {
          if (r.type === 'tree') wood++;
          else if (r.type === 'rock') stone++;
          else if (r.type === 'berry') berry++;
        }
      }
    }

    // enemies
    const night = isNight();
    for (const e of enemies) {
      if (e.hp <= 0) continue;
      const speed = night ? e.speed * 1.6 : e.speed * 0.7;
      const ang = Math.atan2(player.y - e.y, player.x - e.x);
      e.x += Math.cos(ang) * speed * dt;
      e.y += Math.sin(ang) * speed * dt;
      const d = Math.hypot(player.x - e.x, player.y - e.y);
      if (d < 18) {
        if (e.cooldown <= 0) {
          player.hp -= night ? 12 : 6;
          e.cooldown = 0.8;
          shake = 8;
          if (player.hp <= 0) {
            player.hp = 0;
            state = 'gameover';
            titleEl.textContent = 'AI MURIT';
            subEl.textContent = 'Supraviețuit ' + Math.floor(dayTime * 10 + (dayTime > 0.5 ? 0 : 0)) + ' zile';
            btn.textContent = 'RETRY';
            msg.style.display = 'flex';
          }
        }
      }
      if (e.cooldown > 0) e.cooldown -= dt;
    }

    // day/night
    dayTime += dt / DAY_LEN;
    if (dayTime >= 1) dayTime -= 1;

    // camera
    camX += (player.x - W/2 - camX) * 0.1;
    camY += (player.y - H/2 - camY) * 0.1;

    // hud
    hpEl.textContent = 'HP ' + Math.max(0, Math.round(player.hp));
    resEl.textContent = '🪵' + wood + ' 🪨' + stone + ' 🍓' + berry;
    timeEl.textContent = isNight() ? 'Noapte' : 'Zi';
  }

  function draw() {
    ctx.save();
    if (shake > 0) { ctx.translate((Math.random()-0.5)*shake, (Math.random()-0.5)*shake); shake *= 0.9; if (shake < 0.5) shake = 0; }

    // sky tint based on dayTime
    const night = isNight();
    const t = dayTime;
    // 0 dawn, 0.25 day, 0.5 dusk, 0.75 night
    let sky = '#87CEEB';
    if (t < 0.25) sky = '#b6e3ff';
    else if (t < 0.5) sky = '#ffcf7a';
    else if (t < 0.75) sky = '#1a2a4a';
    else sky = '#0a1428';
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // ground tiles
    const startX = Math.floor(camX / TS);
    const startY = Math.floor(camY / TS);
    const endX = startX + Math.ceil(W / TS) + 2;
    const endY = startY + Math.ceil(H / TS) + 2;
    for (let y = startY; y < endY; y++) {
      for (let x = startX; x < endX; x++) {
        if (x < 0 || y < 0 || x >= MAP || y >= MAP) continue;
        const px = x * TS - camX;
        const py = y * TS - camY;
        ctx.fillStyle = (x + y) % 2 === 0 ? '#3a6b35' : '#356330';
        ctx.fillRect(px, py, TS, TS);
      }
    }

    // resources
    for (const r of resources) {
      if (r.hp <= 0) continue;
      const rx = r.x - camX, ry = r.y - camY;
      if (rx < -40 || ry < -40 || rx > W + 40 || ry > H + 40) continue;
      if (r.type === 'tree') {
        ctx.fillStyle = '#2d5a27';
        ctx.beginPath(); ctx.arc(rx, ry, 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#5a3a1a';
        ctx.fillRect(rx - 3, ry, 6, 10);
      } else if (r.type === 'rock') {
        ctx.fillStyle = '#7a7a7a';
        ctx.beginPath(); ctx.arc(rx, ry, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#5a5a5a';
        ctx.beginPath(); ctx.arc(rx - 3, ry - 2, 4, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#e84393';
        ctx.beginPath(); ctx.arc(rx, ry, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7CFC00';
        ctx.fillRect(rx - 1, ry - 10, 2, 8);
      }
    }

    // enemies
    for (const e of enemies) {
      if (e.hp <= 0) continue;
      const ex = e.x - camX, ey = e.y - camY;
      if (ex < -40 || ey < -40 || ex > W + 40 || ey > H + 40) continue;
      ctx.fillStyle = night ? '#8b0000' : '#a0522d';
      ctx.beginPath(); ctx.arc(ex, ey, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(ex - 4, ey - 3, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(ex + 4, ey - 3, 2, 0, Math.PI * 2); ctx.fill();
      // hp bar
      ctx.fillStyle = 'rgba(0,0,0,.5)';
      ctx.fillRect(ex - 12, ey - 18, 24, 3);
      ctx.fillStyle = '#ff5555';
      ctx.fillRect(ex - 12, ey - 18, 24 * (e.hp / 30), 3);
    }

    // player
    const px = player.x - camX, py = player.y - camY;
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    ctx.beginPath(); ctx.ellipse(px, py + 10, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4fc3f7';
    ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(px - 4, py - 3, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(px + 4, py - 3, 2.5, 0, Math.PI * 2); ctx.fill();

    // night overlay
    if (night) {
      ctx.fillStyle = 'rgba(5,10,30,0.45)';
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();
  }

  function loop(t) {
    if (state !== 'playing') return;
    const dt = Math.min((t - lastTime) / 1000, 0.05);
    lastTime = t;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  // input
  window.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; });
  window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

  // touch joystick
  canvas.addEventListener('touchstart', e => {
    e.preventDefault();
    const touch = e.changedTouches[0];
    joy.active = true;
    joy.id = touch.identifier;
    joy.sx = touch.clientX; joy.sy = touch.clientY;
    joy.dx = 0; joy.dy = 0;
  }, { passive: false });
  canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === joy.id) {
        const dx = t.clientX - joy.sx;
        const dy = t.clientY - joy.sy;
        const len = Math.hypot(dx, dy);
        const maxR = 40;
        if (len > maxR) { joy.dx = dx / len; joy.dy = dy / len; }
        else { joy.dx = dx / maxR; joy.dy = dy / maxR; }
      }
    }
  }, { passive: false });
  canvas.addEventListener('touchend', e => {
    for (const t of e.changedTouches) {
      if (t.identifier === joy.id) { joy.active = false; joy.dx = 0; joy.dy = 0; }
    }
  });

  btn.addEventListener('click', () => {
    if (state === 'menu' || state === 'gameover') reset();
  });

  msg.style.display = 'flex';
})();
