// Moonrise Dial — sound. One soft pad, nothing more: two detuned sine
// voices a fifth apart, breathing very slowly. As the night gathers the
// pad quiets; when the moon is up it is barely a hum. Sound starts only
// after the player's first gesture (browsers require it).

let ctx = null;
let gain = null;
let voices = [];

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    gain = ctx.createGain();
    gain.gain.value = 0.05;
    gain.connect(ctx.destination);
    // A fifth: 174.61 Hz (F3) and 261.63 Hz (C4), plus a slow shimmer.
    const freqs = [174.61, 261.63, 349.23];
    voices = freqs.map((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = i === 2 ? 0.12 : 0.3;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07 + i * 0.03;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.08;
      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);
      osc.connect(g);
      g.connect(gain);
      osc.start();
      lfo.start();
      return { osc, lfo };
    });
  } catch (e) {
    ctx = null; // No audio on this machine; the game plays silent.
  }
}

// progress 0..1: the pad fades from a whisper to almost nothing.
export function setQuiet(progress) {
  if (!ctx || !gain) return;
  const target = 0.05 * (1 - progress * 0.85);
  gain.gain.setTargetAtTime(target, ctx.currentTime, 1.5);
}

// One soft chime when a ring settles — a single high sine, fading fast.
export function chime() {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 880;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.06, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.5);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 2.6);
}
