// Synthesised TV sound effects (no audio files). `level` is 0–1 and follows the TV's volume/mute.

let context: AudioContext | null = null;
let noise: AudioBuffer | null = null;

function audio() {
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();
  return context;
}

function noiseBuffer(ctx: AudioContext) {
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return noise;
}

/** Soft, low "thock" of a rubber button, with a faint tick on top. */
export function playClick(level: number) {
  if (level <= 0) return;
  const ctx = audio();
  const now = ctx.currentTime;

  const body = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  body.type = "sine";
  body.frequency.setValueAtTime(340, now);
  body.frequency.exponentialRampToValueAtTime(170, now + 0.08);
  bodyGain.gain.setValueAtTime(0.0001, now);
  bodyGain.gain.linearRampToValueAtTime(0.16 * level, now + 0.004);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
  body.connect(bodyGain).connect(ctx.destination);
  body.start(now);
  body.stop(now + 0.1);

  const tick = ctx.createBufferSource();
  const tickFilter = ctx.createBiquadFilter();
  const tickGain = ctx.createGain();
  tick.buffer = noiseBuffer(ctx);
  tickFilter.type = "lowpass";
  tickFilter.frequency.value = 1800;
  tickGain.gain.setValueAtTime(0.05 * level, now);
  tickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
  tick.connect(tickFilter).connect(tickGain).connect(ctx.destination);
  tick.start(now);
  tick.stop(now + 0.03);
}

/** A warm electrical hum with a gentle hiss, slowly swelling, for "NO SIGNAL". */
export function startBuzz() {
  const ctx = audio();
  const master = ctx.createGain();
  master.gain.value = 0;
  const swell = ctx.createGain();
  swell.gain.value = 1;
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = 1100;
  lowpass.connect(swell).connect(master).connect(ctx.destination);

  // Sine partials of a 100 Hz hum: smooth, not harsh like a sawtooth.
  const partials = [
    { freq: 100, gain: 0.5 },
    { freq: 200, gain: 0.4 },
    { freq: 300, gain: 0.22 },
    { freq: 400, gain: 0.1 },
  ].map(({ freq, gain }) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    g.gain.value = gain;
    osc.connect(g).connect(lowpass);
    osc.start();
    return osc;
  });

  const hiss = ctx.createBufferSource();
  const hissGain = ctx.createGain();
  hiss.buffer = noiseBuffer(ctx);
  hiss.loop = true;
  hissGain.gain.value = 0.22;
  hiss.connect(hissGain).connect(lowpass);
  hiss.start();

  // Slow wobble so the hum breathes instead of droning.
  const lfo = ctx.createOscillator();
  const lfoDepth = ctx.createGain();
  lfo.frequency.value = 0.35;
  lfoDepth.gain.value = 0.15;
  lfo.connect(lfoDepth).connect(swell.gain);
  lfo.start();

  return {
    setLevel(level: number) {
      master.gain.setTargetAtTime(0.32 * level, ctx.currentTime, 0.4);
    },
    stop() {
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      window.setTimeout(() => {
        partials.forEach((osc) => osc.stop());
        hiss.stop();
        lfo.stop();
        master.disconnect();
      }, 500);
    },
  };
}
