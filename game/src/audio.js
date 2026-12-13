// Procedural WebAudio: soft station chimes, paper shuffles, stamp thumps.
// No audio files, nothing loaded — every sound is synthesized on the spot.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.08, delay = 0) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const amp = ac.createGain();
  amp.gain.value = gain;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1800;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  card: () => { noise(0.09, 0.06); tone(660, 0.08, 'triangle', 0.05); },
  stamp: () => { tone(140, 0.16, 'sine', 0.22, 70); noise(0.05, 0.1); },
  block: () => tone(320, 0.14, 'triangle', 0.1, 240),
  hurt: () => tone(220, 0.2, 'sawtooth', 0.07, 110),
  coin: () => { tone(1180, 0.09, 'square', 0.045); tone(1560, 0.14, 'square', 0.04, null, 0.07); },
  chime: () => { tone(880, 0.3, 'sine', 0.09); tone(1174, 0.4, 'sine', 0.07, null, 0.12); },
  bell: () => { tone(1568, 0.7, 'sine', 0.08); tone(2093, 0.5, 'sine', 0.04); },
  turn: () => noise(0.12, 0.05),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.1, null, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, null, i * 0.16)),
};
