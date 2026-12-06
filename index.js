const canvas = document.getElementById('WTF');
const context = canvas.getContext('2d');

const katakana =
  'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン';
const latin = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const nums = '0123456789';

const alphabet = katakana + latin + nums;

const fontSize = 16;
const frameInterval = 30;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let width = 0;
let height = 0;
let rainDrops = [];
let lastFrame = 0;
let frameId = null;

const randomChar = () =>
  alphabet.charAt(Math.floor(Math.random() * alphabet.length));

const draw = () => {
  context.fillStyle = 'rgba(0, 0, 0, 0.05)';
  context.fillRect(0, 0, width, height);

  context.fillStyle = '#0F0';

  for (let i = 0; i < rainDrops.length; i++) {
    context.fillText(randomChar(), i * fontSize, rainDrops[i] * fontSize);

    if (rainDrops[i] * fontSize > height && Math.random() > 0.975) {
      rainDrops[i] = 0;
    }
    rainDrops[i]++;
  }
};

// Single still frame for users who prefer reduced motion.
const drawStatic = () => {
  const rows = Math.ceil(height / fontSize);
  const trail = 20;

  context.clearRect(0, 0, width, height);
  context.fillStyle = '#0F0';

  for (let i = 0; i < rainDrops.length; i++) {
    const head = Math.floor(Math.random() * (rows + trail));

    for (let j = 0; j < trail; j++) {
      context.globalAlpha = 1 - j / trail;
      context.fillText(randomChar(), i * fontSize, (head - j) * fontSize);
    }
  }
  context.globalAlpha = 1;
};

const tick = (now) => {
  frameId = requestAnimationFrame(tick);

  if (now - lastFrame < frameInterval) {
    return;
  }
  lastFrame = now;
  draw();
};

const start = () => {
  if (frameId !== null) {
    cancelAnimationFrame(frameId);
    frameId = null;
  }

  if (reducedMotion.matches) {
    drawStatic();
  } else {
    frameId = requestAnimationFrame(tick);
  }
};

const resize = () => {
  const ratio = window.devicePixelRatio || 1;

  width = window.innerWidth;
  height = window.innerHeight;

  // Resizing the canvas clears it and resets the context state.
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';

  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.font = fontSize + 'px monospace';

  const columns = Math.ceil(width / fontSize);
  rainDrops = Array.from({ length: columns }, (_, i) => rainDrops[i] ?? 1);

  if (reducedMotion.matches) {
    drawStatic();
  }
};

window.addEventListener('resize', resize);
reducedMotion.addEventListener('change', start);

resize();
start();
