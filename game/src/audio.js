// DALANG — sound: a tiny synthesised gamelan, no audio files.
// One job only: make plucks and gong tones with WebAudio. Silent until the first
// click (browsers require a gesture), and safe to call when audio is unavailable.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
}

// Slendro-ish pentatonic: C D E G A across two octaves, in Hz.
const SCALE = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3, 784.0, 880.0];

export function pluck(noteIndex = 0, when = 0) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const freq = SCALE[noteIndex % SCALE.length];
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + 1.5);
}

export function gong() {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t = ac.currentTime;
  for (const [freq, vol] of [[98, 0.3], [147, 0.18], [196, 0.12]]) {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + 3);
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
