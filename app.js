const PASSCODE = '040107';
const MAX_DURATION_SEC = 155; // 2:35 cap
const PRE_EXIT_PAUSE_MS = 2500;
const FADE_DURATION_MS = 1800;

const PHOTOS = [
  './photos/50.jpg',
  './photos/01.jpg',
  './photos/45.jpg'
];

// Timed lyrics in seconds (only shown while audio is playing & <= 2:35)
const LYRICS = [
  { start: 1.6,   end: 5.1,   text: 'Was there a lifetime waiting for us...' },
  { start: 5.1,   end: 9.4,   text: 'In a world where I was yours?' },
  { start: 10.6,  end: 15.1,  text: 'Paper plates and porcelain...' },
  { start: 15.6,  end: 20.6,  text: 'Smell of rain through the windowpane.' },
  { start: 21.6,  end: 24.6,  text: 'And the sight of you' },
  { start: 24.8,  end: 28.8,  text: 'Oh, you were a good dream' },
  { start: 29.6,  end: 34.6,  text: 'I was scared to lose you then' },
  { start: 34.9,  end: 39.8,  text: 'But secrets turn into regrets' },
  { start: 40.1,  end: 43.8,  text: 'Buried feelings grow' },
  { start: 44.1,  end: 48.6,  text: 'Oh, you were a good dream' },
  { start: 49.6,  end: 53.8,  text: 'Was there a lifetime waiting for us' },
  { start: 54.1,  end: 59.1,  text: 'In a world where I was yours?' },
  { start: 60.6,  end: 65.1,  text: 'Was it the wrong time, what if we tried' },
  { start: 65.2,  end: 68.1,  text: 'Giving in a little more?' },
  { start: 68.2,  end: 74.1,  text: 'To the warmth we had before' },
  { start: 76.8,  end: 82.4,  text: "Tangled with another's eyes" },
  { start: 82.8,  end: 87.8,  text: 'Never mind, you were never mine' },
  { start: 88.1,  end: 91.8,  text: 'Glimpse of me and you' },
  { start: 91.9,  end: 95.1,  text: 'Oh, you were a good dream' },
  { start: 95.2,  end: 99.4,  text: 'Was there a lifetime waiting for us' },
  { start: 99.6,  end: 104.4, text: 'In a world where I was yours?' },
  { start: 105.8, end: 109.8, text: 'Was it the wrong time, what if we tried' },
  { start: 109.9, end: 113.4, text: 'Giving in a little more?' },
  { start: 115.6, end: 120.6, text: "I'd spend a lifetime waiting in vain" },
  { start: 120.8, end: 126.6, text: 'Just to go back to the way we were before' },
  { start: 126.8, end: 130.8, text: 'Was it the wrong time, what if we tried' },
  { start: 130.9, end: 133.8, text: 'Giving in a little more?' },
  { start: 133.9, end: 139.8, text: 'To the warmth we had before' },
  { start: 140.1, end: 146.6, text: 'Is there a lifetime waiting for us?' },
  { start: 147.1, end: 150.6, text: 'All this time, I have been yours' }
];

const screens = {
  loader: document.getElementById('loader-screen'),
  lock: document.getElementById('lock-screen'),
  memory: document.getElementById('memory-screen')
};

const lockWrap = document.getElementById('lock-wrap');
const unlockPortal = document.getElementById('unlock-portal');
const beatFlash = document.getElementById('beat-flash');

const progressFill = document.getElementById('progress-fill');
const progressLabel = document.getElementById('progress-label');
const progressTrack = document.querySelector('.progress-track');
const skipLoaderBtn = document.getElementById('skip-loader-btn');

const pinDots = Array.from(document.querySelectorAll('#pin-dots .dot'));
const pinDotsWrap = document.getElementById('pin-dots');
const lockError = document.getElementById('lock-error');

const stageFade = document.getElementById('stage-fade');
const playGate = document.getElementById('play-gate');
const playBtn = document.getElementById('play-btn');
const playerView = document.getElementById('player-view');

const trackStatus = document.getElementById('track-status');
const currentTimeEl = document.getElementById('current-time');
const durationTimeEl = document.getElementById('duration-time');
const seekBar = document.getElementById('seek-bar');
const togglePlayBtn = document.getElementById('toggle-play-btn');
const toggleIcon = document.getElementById('toggle-icon');
const nextPhotoBtn = document.getElementById('next-photo-btn');
const lockNowBtn = document.getElementById('lock-now-btn');
const framePhotos = Array.from(document.querySelectorAll('.frame img'));
const lyricLine = document.getElementById('lyric-line');

const audio = document.getElementById('bg-audio');

let enteredPin = '';
let photoIndex = 0;
let isResetting = false;
let isUnlocking = false;
let isTransitioningToPlayer = false;
let endPauseTimer = null;
let beatTimer = null;
let beatEnergy = 0;
let activeLyricText = '';

// --- Live time, day and date on the lock screen ---
const lockTime = document.getElementById('lock-time');
const lockDate = document.getElementById('lock-date');

function updateClock() {
  const now = new Date();
  lockTime.textContent = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  lockDate.textContent = now.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
  });
}
updateClock();
setInterval(updateClock, 1000);

// --- The secret in the heart ---
const SECRET = 'Minatay';
const heartCanvas = document.getElementById('heart-canvas');
const secret = document.getElementById('secret');
const secretText = document.getElementById('secret-text');

[...SECRET].forEach((letter, i) => {
  const span = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
  span.textContent = letter;
  span.style.setProperty('--i', i);
  secretText.append(span);
});

function revealSecret() {
  secret.classList.remove('show');
  void secret.getBoundingClientRect(); // restart the animation on every tap
  secret.classList.add('show');
}
heartCanvas.addEventListener('click', revealSecret);
heartCanvas.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    revealSecret();
  }
});

// --- Little stars scattered around the page ---
const stars = Array.from({ length: 70 }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: 2.5 + Math.random() * 5,
  phase: Math.random() * Math.PI * 2,
  speed: 0.012 + Math.random() * 0.028
}));

function drawStars(w, h) {
  ctx.lineWidth = 1.2;
  for (const star of stars) {
    star.phase += star.speed;
    const glow = 0.5 + 0.5 * Math.sin(star.phase);
    const r = star.r * (0.65 + 0.35 * glow);
    const x = star.x * w;
    const y = star.y * h;
    ctx.strokeStyle = `rgba(240, 228, 255, ${0.15 + 0.75 * glow})`;
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.lineTo(x + r, y);
    ctx.moveTo(x, y - r);
    ctx.lineTo(x, y + r);
    ctx.stroke();
  }
}

// --- Purple Fireflies + Unique Falling Violet Petals Canvas ---
const canvas = document.getElementById('fx-canvas');
const ctx = canvas.getContext('2d');

const fireflies = Array.from({ length: 36 }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: 1.1 + Math.random() * 2.2,
  vx: (Math.random() - 0.5) * 0.00025,
  vy: -0.00012 - Math.random() * 0.00028,
  phase: Math.random() * Math.PI * 2,
  speed: 0.015 + Math.random() * 0.02
}));

const petals = Array.from({ length: 16 }, () => ({
  x: Math.random(),
  y: Math.random(),
  size: 10 + Math.random() * 14,
  vy: 0.0006 + Math.random() * 0.0009,
  vx: (Math.random() - 0.5) * 0.00035,
  rot: Math.random() * Math.PI * 2,
  vrot: (Math.random() - 0.5) * 0.02,
  sway: Math.random() * Math.PI * 2,
  alpha: 0.45 + Math.random() * 0.42
}));

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let petalLife = 0; // 0 = gone, 1 = fully visible
let petalsFalling = false;

// A small four-point twinkle that appears as a petal dissolves
function drawTwinkle(x, y, size, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#f3e8ff';
  ctx.shadowColor = '#b77bff';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
  ctx.restore();
}

function drawUniquePetal(x, y, size, rot, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;

  const grad = ctx.createLinearGradient(-size, -size, size, size);
  grad.addColorStop(0, 'rgba(230, 198, 255, 0.92)');
  grad.addColorStop(0.55, 'rgba(164, 96, 255, 0.85)');
  grad.addColorStop(1, 'rgba(96, 42, 178, 0.78)');

  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(size * 0.78, -size * 0.55, size * 0.85, size * 0.5, size * 0.14, size * 0.88);
  ctx.quadraticCurveTo(0, size * 0.72, -size * 0.14, size * 0.88);
  ctx.bezierCurveTo(-size * 0.85, size * 0.5, -size * 0.78, -size * 0.55, 0, -size);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 240, 255, 0.35)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.75);
  ctx.lineTo(0, size * 0.55);
  ctx.stroke();

  ctx.restore();
}

function renderFx() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx.clearRect(0, 0, w, h);
  drawStars(w, h);

  for (const f of fireflies) {
    f.x += f.vx;
    f.y += f.vy;
    f.phase += f.speed;
    if (f.y < -0.05) f.y = 1.05;
    if (f.x < -0.05) f.x = 1.05;
    if (f.x > 1.05) f.x = -0.05;

    const alpha = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(f.phase))) * (0.65 + beatEnergy * 0.55);
    const px = f.x * w;
    const py = f.y * h;
    const grad = ctx.createRadialGradient(px, py, 0, px, py, f.r * 5.2);
    grad.addColorStop(0, `rgba(225, 192, 255, ${Math.min(1, alpha)})`);
    grad.addColorStop(0.45, `rgba(164, 98, 255, ${alpha * 0.4})`);
    grad.addColorStop(1, 'rgba(120, 45, 220, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, f.r * 5.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const showPetals = !playerView.hidden && !isResetting;
  if (showPetals && !petalsFalling) {
    // start every petal above the screen, at its own height
    for (const p of petals) {
      p.x = Math.random();
      p.y = -0.02 - Math.random() * 0.45;
    }
  }
  petalsFalling = showPetals;
  petalLife = showPetals ? 1 : petalLife * 0.989; // only the goodbye is gradual

  if (petalLife > 0.01) {
    const leaving = showPetals ? 0 : 1 - petalLife;
    for (const p of petals) {
      p.sway += 0.018 + leaving * 0.03;
      p.x += p.vx + Math.sin(p.sway) * (0.00028 + leaving * 0.0022);
      // falling slows, then the petals float back up as they dissolve
      p.y += p.vy * 2.2 * (1 + beatEnergy * 0.6) * (showPetals ? 1 : 1 - leaving * 3.2);
      p.rot += p.vrot * (1 + leaving * 3);
      if (showPetals && p.y > 1.08) {
        p.y = -0.08;
        p.x = Math.random();
      }
      drawUniquePetal(p.x * w, p.y * h, p.size * (0.4 + 0.6 * petalLife), p.rot, p.alpha * petalLife);
      if (leaving) {
        const twinkle = Math.sin(Math.PI * petalLife) * (0.6 + 0.4 * Math.sin(p.sway * 4));
        drawTwinkle(p.x * w, p.y * h, p.size * 0.9, Math.max(0, twinkle));
      }
    }
  }

  beatEnergy *= 0.92;
  document.documentElement.style.setProperty('--beat-glow', beatEnergy.toFixed(3));
  requestAnimationFrame(renderFx);
}
renderFx();

function showScreen(name) {
  Object.entries(screens).forEach(([key, el]) => el.classList.toggle('active', key === name));
}

function setProgress(pct) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  progressFill.style.width = `${clamped}%`;
  progressLabel.textContent = `${clamped}%`;
  progressTrack.setAttribute('aria-valuenow', String(clamped));
}

function preloadAssets() {
  const total = PHOTOS.length + 1;
  let loaded = 0;
  let done = false;

  const advance = () => {
    if (done) return;
    loaded += 1;
    setProgress((loaded / total) * 100);
    if (loaded >= total) {
      done = true;
      setTimeout(() => showScreen('lock'), 300);
    }
  };

  PHOTOS.forEach((src) => {
    const img = new Image();
    img.onload = advance;
    img.onerror = advance;
    img.src = src;
  });

  const onReady = () => {
    audio.removeEventListener('canplay', onReady);
    audio.removeEventListener('error', onReady);
    advance();
  };
  audio.addEventListener('canplay', onReady);
  audio.addEventListener('error', onReady);
  audio.load();
}

function renderPinDots() {
  pinDots.forEach((dot, idx) => dot.classList.toggle('filled', idx < enteredPin.length));
}

function clearPin(msg = '') {
  enteredPin = '';
  renderPinDots();
  lockError.textContent = msg;
}

function playUnlockTransition() {
  if (isUnlocking) return;
  isUnlocking = true;
  lockWrap.classList.add('unlocking');
  unlockPortal.classList.remove('burst');
  void unlockPortal.offsetWidth;
  unlockPortal.classList.add('burst');

  setTimeout(() => {
    prepareStageForPlay();
    showScreen('memory');
    // reset the keypad only after its screen has faded out, or it fades back in
    setTimeout(() => lockWrap.classList.remove('unlocking'), 700);
    isUnlocking = false;
  }, 460);
}

function handleDigit(digit) {
  if (isUnlocking || enteredPin.length >= PASSCODE.length) return;
  lockError.textContent = '';
  enteredPin += digit;
  renderPinDots();

  if (enteredPin.length === PASSCODE.length) {
    if (enteredPin === PASSCODE) {
      setTimeout(() => {
        clearPin('');
        playUnlockTransition();
      }, 140);
    } else {
      pinDotsWrap.classList.remove('shake');
      void pinDotsWrap.offsetWidth;
      pinDotsWrap.classList.add('shake');
      setTimeout(() => clearPin('Incorrect passcode'), 320);
    }
  }
}

function hideLyric() {
  activeLyricText = '';
  lyricLine.classList.remove('visible');
}

// Splits a lyric into letters so each one can rise, glow and sway
function renderLyric(text) {
  lyricLine.textContent = '';
  lyricLine.setAttribute('aria-label', text);
  let i = 0;
  text.split(' ').forEach((word, w) => {
    if (w) lyricLine.append(' ');
    const wordEl = document.createElement('span');
    wordEl.className = 'word';
    wordEl.setAttribute('aria-hidden', 'true');
    for (const ch of word) {
      const el = document.createElement('span');
      el.className = 'ch';
      el.textContent = ch;
      el.style.setProperty('--i', i++);
      wordEl.append(el);
    }
    lyricLine.append(wordEl);
  });
}

function updateLyrics() {
  if (audio.paused || isResetting || audio.currentTime >= MAX_DURATION_SEC) {
    hideLyric();
    return;
  }

  const t = audio.currentTime;
  const current = LYRICS.find((line) => t >= line.start && t <= line.end);

  if (!current) {
    hideLyric();
    return;
  }

  if (current.text !== activeLyricText) {
    activeLyricText = current.text;
    lyricLine.classList.remove('visible');
    setTimeout(() => {
      if (activeLyricText === current.text && !audio.paused) {
        renderLyric(current.text);
        lyricLine.classList.add('visible');
      }
    }, 180);
  } else {
    lyricLine.classList.add('visible');
  }
}

function prepareStageForPlay() {
  if (endPauseTimer) clearTimeout(endPauseTimer);
  if (beatTimer) clearInterval(beatTimer);
  endPauseTimer = null;
  beatTimer = null;
  isResetting = false;
  isTransitioningToPlayer = false;
  audio.pause();
  audio.currentTime = 0;
  audio.volume = 1;
  stageFade.classList.remove('fading-out');
  playGate.classList.remove('leaving');
  playGate.hidden = false;
  playerView.hidden = true;
  playerView.classList.remove('entering');
  trackStatus.textContent = 'Now Playing';
  toggleIcon.className = 'icon-pause';
  seekBar.value = '0';
  seekBar.style.setProperty('--progress', '0%');
  currentTimeEl.textContent = '0:00';
  durationTimeEl.textContent = formatTime(MAX_DURATION_SEC);
  photoIndex = 0;
  showPhotos();
  window.Heart?.stop();
  window.Garden?.stop();
  document.getElementById('moment').classList.remove('seen'); // replay after unlocking again
  stageFade.scrollTop = 0;
  secret.classList.remove('show');
  hideLyric();
  lyricLine.textContent = '';
}

// Each frame gets the next photo along every time "next" is pressed
function showPhotos() {
  framePhotos.forEach((img, i) => {
    img.src = PHOTOS[(i + photoIndex) % PHOTOS.length];
    img.style.opacity = '1';
    img.style.scale = '1';
  });
}

function startBeatPulse() {
  if (beatTimer) clearInterval(beatTimer);
  beatTimer = setInterval(() => {
    if (!audio.paused) {
      beatEnergy = 0.72;
      beatFlash.style.opacity = '0.55';
      setTimeout(() => { beatFlash.style.opacity = '0'; }, 140);
    }
  }, 660);
}

function startExperience() {
  if (isTransitioningToPlayer) return;
  isTransitioningToPlayer = true;

  playGate.classList.add('leaving');
  audio.play().catch(() => {});
  startBeatPulse();

  setTimeout(() => {
    playGate.hidden = true;
    playerView.hidden = false;
    void playerView.offsetWidth;
    playerView.classList.add('entering');
    window.Heart?.start();
    window.Garden?.start();
    updateLyrics();
  }, 420);
}

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const clamped = Math.min(sec, MAX_DURATION_SEC);
  const m = Math.floor(clamped / 60);
  const s = Math.floor(clamped % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function triggerEndSequence() {
  if (isResetting) return;
  isResetting = true;
  hideLyric();
  trackStatus.textContent = 'Ending...';

  endPauseTimer = setTimeout(leaveWhenReady, PRE_EXIT_PAUSE_MS);
}

function leaveWhenReady() {
  stageFade.classList.add('fading-out');
  endPauseTimer = setTimeout(() => {
    prepareStageForPlay();
    showScreen('lock');
  }, FADE_DURATION_MS);
}

// Events
skipLoaderBtn.addEventListener('click', () => {
  setProgress(100);
  showScreen('lock');
});

document.querySelectorAll('.key[data-digit]').forEach((btn) => {
  btn.addEventListener('click', () => handleDigit(btn.dataset.digit));
});

document.getElementById('clear-pin-btn').addEventListener('click', () => clearPin(''));
document.getElementById('backspace-btn').addEventListener('click', () => {
  enteredPin = enteredPin.slice(0, -1);
  renderPinDots();
});

window.addEventListener('keydown', (e) => {
  if (!screens.lock.classList.contains('active')) return;
  if (/^[0-9]$/.test(e.key)) handleDigit(e.key);
  if (e.key === 'Backspace') {
    enteredPin = enteredPin.slice(0, -1);
    renderPinDots();
  }
});

playBtn.addEventListener('click', startExperience);

togglePlayBtn.addEventListener('click', () => {
  if (audio.paused) {
    if (audio.currentTime >= MAX_DURATION_SEC) {
      clearTimeout(endPauseTimer);
      isResetting = false;
      audio.currentTime = 0;
    }
    audio.play().catch(() => {});
    toggleIcon.className = 'icon-pause';
    trackStatus.textContent = 'Now Playing';
    updateLyrics();
  } else {
    audio.pause();
    toggleIcon.className = 'icon-play-small';
    trackStatus.textContent = 'Paused';
    hideLyric();
  }
});

nextPhotoBtn.addEventListener('click', () => {
  photoIndex = (photoIndex + 1) % PHOTOS.length;
  framePhotos.forEach((img) => {
    img.style.opacity = '0';
    img.style.scale = '0.85';
  });
  setTimeout(showPhotos, 220);
});

lockNowBtn.addEventListener('click', () => {
  prepareStageForPlay();
  showScreen('lock');
});

audio.addEventListener('loadedmetadata', () => {
  durationTimeEl.textContent = formatTime(MAX_DURATION_SEC);
});

audio.addEventListener('timeupdate', () => {
  if (audio.currentTime >= MAX_DURATION_SEC && !isResetting) {
    audio.pause();
    audio.currentTime = MAX_DURATION_SEC;
    toggleIcon.className = 'icon-play-small';
    seekBar.value = String(MAX_DURATION_SEC);
    seekBar.style.setProperty('--progress', '100%');
    currentTimeEl.textContent = formatTime(MAX_DURATION_SEC);
    triggerEndSequence();
    return;
  }

  const clamped = Math.min(audio.currentTime, MAX_DURATION_SEC);
  const pct = (clamped / MAX_DURATION_SEC) * 100;
  seekBar.value = String(clamped);
  seekBar.style.setProperty('--progress', `${pct}%`);
  currentTimeEl.textContent = formatTime(clamped);
  durationTimeEl.textContent = formatTime(MAX_DURATION_SEC);
  updateLyrics();
});

seekBar.addEventListener('input', () => {
  const target = Math.min(Number(seekBar.value), MAX_DURATION_SEC);
  audio.currentTime = target;
  const pct = (target / MAX_DURATION_SEC) * 100;
  seekBar.style.setProperty('--progress', `${pct}%`);
  currentTimeEl.textContent = formatTime(target);
  updateLyrics();
});

audio.addEventListener('pause', hideLyric);
audio.addEventListener('ended', triggerEndSequence);

preloadAssets();
// --- The 3D face on the play button ---
// The features are points on a ball, so they turn and squash with its surface
const face = playBtn.querySelector('.face');
face.innerHTML = `
  <defs>
    <radialGradient id="blush"><stop offset="0" stop-color="#ff8fc4" stop-opacity="0.95"/><stop offset="1" stop-color="#ff8fc4" stop-opacity="0"/></radialGradient>
    <linearGradient id="ribbon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3f3"/><stop offset="0.55" stop-color="#f7a9d6"/><stop offset="1" stop-color="#c973bd"/></linearGradient>
  </defs>
  <g class="stars"><path fill="#b794e8" d="M107 1Q107 8 114 8Q107 8 107 15Q107 8 100 8Q107 8 107 1Z"/><path fill="#f29ac9" d="M116 18Q116 22 120 22Q116 22 116 26Q116 22 112 22Q116 22 116 18Z"/><path fill="#b794e8" d="M-28 46.2Q-28 50 -24.2 50Q-28 50 -28 53.8Q-28 50 -31.8 50Q-28 50 -28 46.2Z"/><path fill="#7d66a8" d="M-11 22Q-11 25 -8 25Q-11 25 -11 28Q-11 25 -14 25Q-11 25 -11 22Z"/><path fill="#f29ac9" d="M-17 73.8Q-17 78 -12.8 78Q-17 78 -17 82.2Q-17 78 -21.2 78Q-17 78 -17 73.8Z"/><path fill="#f29ac9" d="M-6 85Q-6 92 1 92Q-6 92 -6 99Q-6 92 -13 92Q-6 92 -6 85Z"/><path fill="#b794e8" d="M104 83Q104 87 108 87Q104 87 104 91Q104 87 100 87Q104 87 104 83Z"/><path fill="#7d66a8" d="M111 75.6Q111 78 113.4 78Q111 78 111 80.4Q111 78 108.6 78Q111 78 111 75.6Z"/><path fill="#8b72b8" d="M126 47Q126 50 129 50Q126 50 126 53Q126 50 123 50Q126 50 126 47Z"/></g>
  <path class="cheek" /><path class="cheek" />
  <path class="dent" /><path class="ink" />
  <path class="dent line" /><path class="ink line" />
  <path class="lid" /><path class="lash" />
  <path class="glint" />
  <path class="love" /><path class="beauty" />
  <g class="hair-bow">
    <path d="M0 0 C-6 -10 -20 -15 -22 -8 C-25 0 -20 10 -14 10 C-8 9 -3 4 0 0Z"/>
    <path d="M0 0 C6 -10 20 -15 22 -8 C25 0 20 10 14 10 C8 9 3 4 0 0Z"/>
    <path class="fold" d="M-3 0 C-9 -5 -14 -4 -16 -1 M-3 1 C-9 3 -12 6 -14 6 M3 0 C9 -5 14 -4 16 -1 M3 1 C9 3 12 6 14 6"/>
    <rect x="-4.5" y="-4.5" width="9" height="9" rx="3.5"/>
    <circle class="shine" cx="-16" cy="-6" r="1.6"/><circle class="shine" cx="12" cy="-9" r="1"/>
  </g>`;
const cheeks = face.querySelectorAll('.cheek');
const lashes = face.querySelector('.lash');
const glints = face.querySelector('.glint');
const loveMarks = face.querySelector('.love');
const beauty = face.querySelector('.beauty');
const hairBow = face.querySelector('.hair-bow');
const [dentFill, inkFill, dentLine, inkLine] = face.querySelectorAll('path.dent, path.ink');

const RADIUS = 50;
let lookX = 0;
let lookY = 0;
let pointer = null;

window.addEventListener('pointermove', (e) => { pointer = { x: e.clientX, y: e.clientY, at: performance.now() }; });

// Turn a flat face position into its place on the turned ball
function onBall(x, y) {
  const u = x / RADIUS;
  const v = y / RADIUS;
  const w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
  const u2 = u * Math.cos(lookX) + w * Math.sin(lookX);
  const w2 = w * Math.cos(lookX) - u * Math.sin(lookX);
  const v2 = v * Math.cos(lookY) + w2 * Math.sin(lookY);
  return `${(50 + u2 * RADIUS).toFixed(2)} ${(50 + v2 * RADIUS).toFixed(2)}`;
}

const shape = (points, close) => `M${points.map(([x, y]) => onBall(x, y)).join('L')}${close ? 'Z' : ''}`;
const sparkle = (cx, cy, r) => shape(Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4 - Math.PI / 2;
  const d = i % 2 ? r * 0.28 : r;
  return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
}), true);
const tinyHeart = (cx, cy, size) => shape(Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  const x = 16 * Math.sin(a) ** 3;
  const y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
  return [cx + (x * size) / 16, cy + (y * size) / 16];
}), true);
const arc = (cx, cy, rx, ry, from, to) => Array.from({ length: 25 }, (_, i) => {
  const a = from + (to - from) * (i / 24);
  return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
});

function drawFace(now) {
  requestAnimationFrame(drawFace);
  if (playGate.hidden) return;
  const t = now / 1000;

  // follow her finger or mouse, otherwise glance around
  let goalX = Math.sin(t * 0.8) * 0.34;
  let goalY = Math.sin(t * 0.55) * 0.14;
  if (pointer && now - pointer.at < 2500) {
    const box = playBtn.getBoundingClientRect();
    goalX = Math.max(-0.45, Math.min(0.45, (pointer.x - box.left - box.width / 2) / 500));
    goalY = Math.max(-0.3, Math.min(0.3, (pointer.y - box.top - box.height / 2) / 500));
  }
  lookX += (goalX - lookX) * 0.07;
  lookY += (goalY - lookY) * 0.07;

  // a quick blink every few seconds
  const phase = t % 3.6;
  const open = phase < 0.2 ? Math.max(0.08, Math.abs(phase - 0.1) / 0.1) : 1;

  const leftEye = shape(arc(-17, -9, 6.5, 10 * open, 0, Math.PI * 2), true);
  const rightEye = shape(
    arc(15, -7, 8, 8 * open, 0, Math.PI).concat(arc(15, -7, 8, 5 * open, Math.PI, Math.PI * 2)), true);
  const lidY = (y) => -7 + (y + 7) * open;
  const lid = shape([[5, -5.5], [8, -10], [13, -12.2], [19, -12.2], [25, -11]].map(([x, y]) => [x, lidY(y)]));
  const smile = shape(arc(-2.5, 7, 15, 15, Math.PI * 0.2, Math.PI * 0.8));

  inkFill.setAttribute('d', leftEye + rightEye);
  dentFill.setAttribute('d', leftEye + rightEye);
  inkLine.setAttribute('d', smile);
  face.querySelector('.lid').setAttribute('d', lid);
  dentLine.setAttribute('d', smile);
  cheeks[0].setAttribute('d', shape(arc(-28, 5, 12, 8, 0, Math.PI * 2), true));
  cheeks[1].setAttribute('d', shape(arc(28, 5, 12, 8, 0, Math.PI * 2), true));
  // two curled lashes that grow out of the edge of the eye and close with it
  const lash = (from, out, tip, back, to) => {
    const curve = (p, c, q) => Array.from({ length: 11 }, (_, i) => {
      const t = i / 10;
      return [0, 1].map((k) => (1 - t) ** 2 * p[k] + 2 * (1 - t) * t * c[k] + t * t * q[k]);
    });
    const points = curve(from, out, tip).concat(curve(tip, back, to));
    return shape(points.map(([x, y]) => [x, -9 + (y + 9) * open]), true);
  };
  lashes.setAttribute('d',
    lash([-20.3, -17.4], [-25.2, -17], [-27.6, -22.6], [-26, -15.2], [-22, -14.6]) +
    lash([-22.6, -13.6], [-27, -12.4], [-30.8, -16.4], [-28, -10.4], [-23.4, -11]) +
    lash([19, -12.8], [24, -13.5], [27.5, -17], [27, -12], [23, -10.5]) +
    lash([22, -11], [27, -12], [31.5, -11.5], [28, -8.5], [22.5, -8.5]));
  glints.setAttribute('d', (open > 0.6 ? sparkle(-18.5, -13, 4) + sparkle(-14.5, -5.5, 2) + sparkle(12.5, -7.5, 3) + sparkle(19, -3.6, 1.7) : '') + sparkle(-33, 4, 3.6));
  loveMarks.setAttribute('d', tinyHeart(26, 6, 3.5) + tinyHeart(33, 0, 2.4));
  beauty.setAttribute('d', tinyHeart(16, 11, 1.6));
  const [bx, by] = onBall(-27, -37).split(' ');
  hairBow.setAttribute('transform', `translate(${bx} ${by}) rotate(${-25 + lookX * 12}) scale(1.08)`);

  playBtn.style.setProperty('--shine-x', `${32 + lookX * 26}%`);
  playBtn.style.setProperty('--shine-y', `${26 + lookY * 26}%`);
}
requestAnimationFrame(drawFace);

// Split the words of section three into letters so they can appear one by one
let letterCount = 0;
document.querySelectorAll('#moment [data-letters]').forEach((line) => {
  const text = line.textContent;
  line.setAttribute('aria-label', text);
  line.textContent = '';
  text.split(' ').forEach((word, w) => {
    if (w) line.append(' ');
    const wordEl = document.createElement('span');
    wordEl.className = 'word';
    wordEl.setAttribute('aria-hidden', 'true');
    for (const ch of word) {
      const el = document.createElement('span');
      el.textContent = ch;
      el.style.setProperty('--i', letterCount++);
      wordEl.append(el);
    }
    line.append(wordEl);
  });
});

// --- The third section appears as she reaches it ---
const moment = document.getElementById('moment');
new IntersectionObserver(
  ([entry]) => { if (entry.isIntersecting) moment.classList.add('seen'); },
  { threshold: 0.3 }
).observe(moment);

// --- The little music pill in section three ---
const pillBtn = document.getElementById('pill-btn');
const pillNow = document.getElementById('pill-now');
const pillFill = document.getElementById('pill-fill');
const pill = document.querySelector('.music-pill');

pillBtn.addEventListener('click', () => document.getElementById('toggle-play-btn').click());

function updatePill() {
  const now = Math.min(audio.currentTime, MAX_DURATION_SEC);
  pillNow.textContent = `${Math.floor(now / 60)}:${String(Math.floor(now % 60)).padStart(2, '0')}`;
  pillFill.style.width = `${(now / MAX_DURATION_SEC) * 100}%`;
  pillBtn.textContent = audio.paused ? '▶' : '❚❚';
  pill.classList.toggle('paused', audio.paused);
}
['timeupdate', 'play', 'pause'].forEach((type) => audio.addEventListener(type, updatePill));

// --- A small cloud of stars under "beautiful" ---
const stardust = document.querySelector('.stardust');
for (let i = 0; i < 46; i++) {
  const star = document.createElement('i');
  const big = i < 5;
  const spread = () => (Math.random() + Math.random() + Math.random()) / 3; // thicker in the middle
  star.textContent = big ? '✦' : '';
  star.className = big ? 'big' : '';
  star.style.left = `${spread() * 100}%`;
  star.style.top = `${spread() * 100}%`;
  star.style.setProperty('--d', `${(Math.random() * 3).toFixed(2)}s`);
  stardust.append(star);
}
