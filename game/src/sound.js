// Emberfall Duel — synthesized sound, no audio files: soft card snaps, hits, heals, fanfares.

let ctx = null;
export let muted = false;
export function toggleMute() { muted = !muted; return muted; }

function audio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = audio(); if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.1, delay = 0) {
  if (muted) return;
  const ac = audio(); if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const g = ac.createGain(); g.gain.value = gain;
  const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 1600;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  deal() { noise(0.09, 0.06); },
  play() { noise(0.12, 0.1); tone(320, 0.14, 'triangle', 0.08, 520); },
  hit(big = false) { tone(big ? 90 : 140, 0.28, 'sawtooth', 0.14, 45); noise(0.2, 0.12); },
  shield() { tone(520, 0.22, 'sine', 0.1, 780); tone(1040, 0.18, 'sine', 0.05, null, 0.05); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.24, 'sine', 0.09, null, i * 0.09)); },
  burn() { noise(0.35, 0.07); tone(220, 0.3, 'triangle', 0.06, 110); },
  draw() { noise(0.08, 0.05); tone(700, 0.1, 'triangle', 0.05, 900); },
  turn() { tone(440, 0.16, 'triangle', 0.08); tone(660, 0.2, 'triangle', 0.08, null, 0.12); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.5, 'triangle', 0.12, null, i * 0.14)); },
  loss() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.55, 'triangle', 0.11, null, i * 0.2)); },
};
