const canvas = document.getElementById('c');
const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');
const msg = document.getElementById('msg');
const btn = document.getElementById('btn');

function showError(e) {
  msg.style.display = 'flex';
  msg.querySelector('h1').textContent = 'EROARE';
  msg.querySelector('p').textContent = String(e && e.message ? e.message : e);
  btn.style.display = 'none';
}

if (typeof THREE === 'undefined') {
  showError('Three.js nu s-a incarcat. Verifica conexiunea la internet.');
} else {
  try {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050214);
    scene.fog = new THREE.Fog(0x050214, 40, 120);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
    camera.position.set(0, 18, 28);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight(0x404060, 0.6);
    scene.add(ambient);
    const point = new THREE.PointLight(0x00e5ff, 2, 60);
    point.position.set(0, 10, 0);
    scene.add(point);
    const dir = new THREE.DirectionalLight(0xa855f7, 0.8);
    dir.position.set(10, 20, 10);
    scene.add(dir);

    const starGeo = new THREE.BufferGeometry();
    const starVerts = [];
    for (let i = 0; i < 1500; i++) {
      starVerts.push((Math.random() - 0.5) * 200, (Math.random() - 0.5) * 200, (Math.random() - 0.5) * 200);
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.3 });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    const planetGeo = new THREE.SphereGeometry(4, 48, 48);
    const planetMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x331155, roughness: 0.6, metalness: 0.2 });
    const planet = new THREE.Mesh(planetGeo, planetMat);
    scene.add(planet);

    function makeRing(r) {
      const geo = new THREE.RingGeometry(r - 0.05, r + 0.05, 64);
      const mat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, side: THREE.DoubleSide, transparent: true, opacity: 0.4 });
      const m = new THREE.Mesh(geo, mat);
      m.rotation.x = Math.PI / 2;
      scene.add(m);
      return m;
    }
    makeRing(8);
    makeRing(12);

    const playerGeo = new THREE.SphereGeometry(0.6, 24, 24);
    const playerMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x004466 });
    const player = new THREE.Mesh(playerGeo, playerMat);
    scene.add(player);

    const obstacles = [];
    const obsGeo = new THREE.BoxGeometry(1, 1, 1);
    function spawnObstacles() {
      for (const o of obstacles) scene.remove(o);
      obstacles.length = 0;
      const count = 8;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 / count) * i;
        const r = (i % 2 === 0) ? 8 : 12;
        const m = new THREE.Mesh(obsGeo, new THREE.MeshStandardMaterial({ color: 0xff36d7, emissive: 0x440033 }));
        m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
        m.userData = { angle: a, radius: r, speed: 0.3 + Math.random() * 0.4, dir: (i % 2 === 0 ? 1 : -1) };
        scene.add(m);
        obstacles.push(m);
      }
    }

    const crystals = [];
    const cryGeo = new THREE.OctahedronGeometry(0.4, 0);
    function spawnCrystals() {
      for (const c of crystals) scene.remove(c);
      crystals.length = 0;
      for (let i = 0; i < 6; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 9 + Math.random() * 2;
        const m = new THREE.Mesh(cryGeo, new THREE.MeshStandardMaterial({ color: 0xeafbff, emissive: 0x00e5ff }));
        m.position.set(Math.cos(a) * r, 0.5, Math.sin(a) * r);
        m.userData = { collected: false };
        scene.add(m);
        crystals.push(m);
      }
    }

    let state = 'menu';
    let score = 0, level = 1;
    let angle = 0, radius = 8, targetR = 8, transitioning = false, transProgress = 0, transStart = 8;
    const INNER = 8, OUTER = 12;
    let angSpeed = 2.0;
    let lastTime = 0;
    let finished = false;

    function start(lv) {
      level = lv;
      score = 0;
      finished = false;
      angSpeed = 2.0 + 0.1 * (lv - 1);
      angle = 0; radius = INNER; targetR = INNER; transitioning = false;
      spawnObstacles();
      spawnCrystals();
      scoreEl.textContent = '0';
      levelEl.textContent = 'Nivel ' + lv;
      msg.style.display = 'none';
      state = 'playing';
      lastTime = performance.now();
      requestAnimationFrame(animate);
    }

    function switchOrbit() {
      if (transitioning || state !== 'playing') return;
      transitioning = true;
      transProgress = 0;
      transStart = radius;
      targetR = (radius < (INNER + OUTER) / 2) ? OUTER : INNER;
      angSpeed = Math.min(angSpeed + 0.2, 4.0);
    }

    canvas.addEventListener('touchstart', e => { e.preventDefault(); if (state === 'playing') switchOrbit(); }, { passive: false });
    canvas.addEventListener('mousedown', () => { if (state === 'playing') switchOrbit(); });

    btn.addEventListener('click', () => {
      if (state === 'menu' || state === 'gameover') start(level);
      else if (state === 'levelcomplete') {
        if (level < 15) start(level + 1);
        else { level = 1; state = 'menu'; msg.querySelector('h1').textContent = 'PROTO 3D'; msg.querySelector('p').textContent = 'Atinge pentru a schimba orbita.'; btn.textContent = 'START'; msg.style.display = 'flex'; }
      }
    });

    function animate(t) {
      if (state !== 'playing') return;
      const now = (typeof t === 'number') ? t : performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      angle += angSpeed * dt;
      if (angle > Math.PI * 2) angle -= Math.PI * 2;
      if (transitioning) {
        transProgress += dt / 0.15;
        if (transProgress >= 1) { transProgress = 1; transitioning = false; radius = targetR; }
        else {
          const e = transProgress * transProgress * (3 - 2 * transProgress);
          radius = transStart + (targetR - transStart) * e;
        }
      }
      player.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);

      for (const o of obstacles) {
        o.userData.angle += o.userData.speed * o.userData.dir * dt;
        o.position.set(Math.cos(o.userData.angle) * o.userData.radius, 0, Math.sin(o.userData.angle) * o.userData.radius);
        o.rotation.y += dt;
      }

      for (const c of crystals) {
        if (c.userData.collected) continue;
        c.rotation.y += dt * 2;
        if (player.position.distanceTo(c.position) < 1.5) {
          c.userData.collected = true;
          c.visible = false;
          score += 10;
          scoreEl.textContent = score;
          const remaining = crystals.filter(x => !x.userData.collected).length;
          if (remaining === 0 && !finished) {
            finished = true;
            state = 'levelcomplete';
            msg.querySelector('h1').textContent = 'LEVEL COMPLETE';
            msg.querySelector('p').textContent = 'Scor: ' + score;
            btn.textContent = (level < 15) ? 'NEXT' : 'MENU';
            msg.style.display = 'flex';
          }
        }
      }

      for (const o of obstacles) {
        if (player.position.distanceTo(o.position) < 1.2) {
          if (!finished) {
            finished = true;
            state = 'gameover';
            msg.querySelector('h1').textContent = 'GAME OVER';
            msg.querySelector('p').textContent = 'Scor: ' + score;
            btn.textContent = 'RETRY';
            msg.style.display = 'flex';
          }
          break;
        }
      }

      const camAngle = angle + 0.5;
      camera.position.set(Math.cos(camAngle) * 24, 16, Math.sin(camAngle) * 24);
      camera.lookAt(0, 0, 0);

      stars.rotation.y += dt * 0.05;
      planet.rotation.y += dt * 0.2;

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    msg.style.display = 'flex';
  } catch (e) {
    showError(e);
  }
}
