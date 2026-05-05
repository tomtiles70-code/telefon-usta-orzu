// ==================== WEB AUDIO SOUND ENGINE ====================
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function getCtx() {
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function playTone(freq, duration, type = 'sine', vol = 0.3) {
  if (game.settings && !game.settings.sound) return;
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

function playNoise(duration, vol = 0.15) {
  if (game.settings && !game.settings.sound) return;
  const ctx = getCtx();
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 2000;
  src.buffer = buffer;
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
}

// Sound effects library
const SFX = {
  click() { playTone(800, 0.08, 'sine', 0.2); },

  screwdriver() {
    // Realistic screw turning sound
    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        playTone(300 + Math.random() * 200, 0.1, 'sawtooth', 0.08);
        playNoise(0.05, 0.1);
      }, i * 120);
    }
  },

  phoneOpen() {
    // Snap/click of phone case opening
    playNoise(0.08, 0.3);
    setTimeout(() => playTone(1200, 0.15, 'sine', 0.15), 50);
    setTimeout(() => playTone(800, 0.1, 'sine', 0.1), 120);
  },

  screenRemove() {
    // Suction/peeling sound
    playNoise(0.3, 0.2);
    setTimeout(() => playTone(200, 0.4, 'sine', 0.1), 100);
  },

  partReplace() {
    // Click into place
    playTone(600, 0.05, 'square', 0.15);
    setTimeout(() => playTone(900, 0.08, 'sine', 0.2), 60);
    setTimeout(() => playTone(1200, 0.06, 'sine', 0.15), 120);
  },

  soldering() {
    // Electric sizzle
    for (let i = 0; i < 8; i++) {
      setTimeout(() => {
        playTone(3000 + Math.random() * 2000, 0.06, 'sawtooth', 0.04);
        playNoise(0.04, 0.08);
      }, i * 150);
    }
  },

  hairdryer() {
    // Whooshing air
    const ctx = getCtx();
    const bufferSize = ctx.sampleRate * 1.5;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 800;
    filter.Q.value = 0.5;
    src.buffer = buffer;
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.3);
    gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 1.2);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  },

  antivirus() {
    // Digital scanning beeps
    const notes = [440, 550, 660, 550, 770, 660, 880];
    notes.forEach((f, i) => {
      setTimeout(() => playTone(f, 0.12, 'sine', 0.12), i * 180);
    });
  },

  testBeep() {
    playTone(880, 0.15, 'sine', 0.2);
    setTimeout(() => playTone(1100, 0.2, 'sine', 0.25), 200);
  },

  success() {
    // Victory jingle
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => {
      setTimeout(() => playTone(f, 0.25, 'sine', 0.2), i * 150);
    });
  },

  fail() {
    playTone(300, 0.3, 'sawtooth', 0.15);
    setTimeout(() => playTone(200, 0.5, 'sawtooth', 0.12), 200);
  },

  money() {
    // Coin/cash register
    playTone(1500, 0.1, 'sine', 0.2);
    setTimeout(() => playTone(2000, 0.15, 'sine', 0.25), 100);
  },

  levelUp() {
    const notes = [523, 659, 784, 1047, 1318];
    notes.forEach((f, i) => {
      setTimeout(() => playTone(f, 0.3, 'sine', 0.2), i * 120);
    });
  },

  timerWarning() {
    playTone(600, 0.15, 'square', 0.15);
    setTimeout(() => playTone(600, 0.15, 'square', 0.15), 300);
  },

  customerArrive() {
    playTone(400, 0.15, 'sine', 0.15);
    setTimeout(() => playTone(500, 0.15, 'sine', 0.15), 150);
    setTimeout(() => playTone(600, 0.2, 'sine', 0.2), 300);
  },

  buy() {
    playTone(500, 0.1, 'sine', 0.2);
    setTimeout(() => playTone(700, 0.15, 'sine', 0.2), 100);
  }
};
