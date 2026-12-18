// Emberfall Duel — table feel: drifting embers on canvas, floating numbers, impact bursts.

const canvas = () => document.getElementById('fx-canvas');
let particles = [];
let raf = null;
let ambientOn = false;

function spawn(x, y, n, colors, speed, size, life, gravity = -0.02) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = (0.3 + Math.random()) * speed;
    particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.6,
      r: 1.5 + Math.random() * size, life: life * (0.6 + Math.random() * 0.7),
      age: 0, color: colors[Math.floor(Math.random() * colors.length)], gravity,
    });
  }
  startLoop();
}

function startLoop() {
  if (raf) return;
  const tick = () => {
    const c = canvas(); if (!c) { raf = null; return; }
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    if (ambientOn && Math.random() < 0.35) {
      particles.push({ x: Math.random() * 1280, y: 730, vx: (Math.random() - 0.5) * 0.4,
        vy: -(0.35 + Math.random() * 0.8), r: 1 + Math.random() * 2.4,
        life: 340, age: 0, color: ['#ffb35c', '#ff8a3c', '#ffd98a'][Math.floor(Math.random() * 3)], gravity: 0 });
    }
    particles = particles.filter((p) => p.age < p.life);
    for (const p of particles) {
      p.age++; p.x += p.vx; p.y += p.vy; p.vy += p.gravity;
      g.globalAlpha = Math.max(0, 1 - p.age / p.life) * 0.9;
      g.fillStyle = p.color;
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    raf = (particles.length > 0 || ambientOn) ? requestAnimationFrame(tick) : null;
    if (!raf) g.clearRect(0, 0, c.width, c.height);
  };
  raf = requestAnimationFrame(tick);
}

export function startAmbientEmbers() { ambientOn = true; startLoop(); }
export function burst(x, y, colors = ['#ffb35c', '#ff5a3c', '#fff3da']) { spawn(x, y, 42, colors, 4.2, 3.4, 70, 0.05); }
export function healSparkle(x, y) { spawn(x, y, 30, ['#8df0b4', '#d8ffd8', '#7dd8f0'], 2.2, 3, 80, -0.05); }
export function shieldRing(x, y) { spawn(x, y, 34, ['#bfe3ff', '#6db8ff', '#ffffff'], 3, 2.6, 60, 0); }
export function victoryRain() {
  for (let i = 0; i < 5; i++) {
    setTimeout(() => spawn(180 + Math.random() * 920, 130 + Math.random() * 160, 55,
      ['#ffd23c', '#ffb35c', '#8df0b4', '#7dd8f0', '#d8a8ff'], 4.6, 3.6, 110, 0.06), i * 220);
  }
}

export function floatText(x, y, text, color = '#fff', size = 40) {
  const layer = document.getElementById('floaters');
  const el = document.createElement('div');
  el.className = 'floater';
  el.textContent = text;
  el.style.left = `${x}px`; el.style.top = `${y}px`;
  el.style.color = color; el.style.fontSize = `${size}px`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

export function shakeStage() {
  const stage = document.getElementById('stage');
  stage.classList.remove('shake');
  void stage.offsetWidth;
  stage.classList.add('shake');
}
