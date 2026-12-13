// Procedural WebAudio: card swishes, hits, chimes, a soft glasshouse pad.
// No audio files; everything is oscillators and filtered noise.
let ctx = null, master = null, muted = false, padStarted = false;
export function audioInit() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  } catch { ctx = null; }
}
export function audioToggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; }
export function audioMuted() { return muted; }
function tone(freq, dur, type = "sine", vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol, freq, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master); src.start(t);
}
export const sfx = {
  card() { noise(0.12, 0.18, 1800); tone(520, 0.08, "triangle", 0.06, 760); },
  hit(big = false) { noise(0.16, big ? 0.4 : 0.25, 420); tone(big ? 90 : 130, 0.22, "sine", 0.35, 45); },
  block() { tone(240, 0.14, "square", 0.08, 180); noise(0.08, 0.1, 900); },
  heal() { tone(660, 0.3, "sine", 0.14); tone(880, 0.4, "sine", 0.12, null, 0.09); tone(1320, 0.5, "sine", 0.07, null, 0.18); },
  venom() { tone(300, 0.35, "sawtooth", 0.05, 140); noise(0.3, 0.08, 2400); },
  gold() { tone(1560, 0.12, "triangle", 0.12); tone(2090, 0.2, "triangle", 0.1, null, 0.06); },
  hurt() { tone(180, 0.25, "sawtooth", 0.16, 90); noise(0.15, 0.2, 600); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.45, "triangle", 0.16, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.55, "triangle", 0.16, null, i * 0.18)); },
  click() { tone(700, 0.05, "triangle", 0.07); },
  turn() { tone(440, 0.12, "triangle", 0.1); tone(660, 0.16, "triangle", 0.1, null, 0.08); },
};
export function startPad() {
  if (!ctx || padStarted) return; padStarted = true;
  const chords = [[220, 277, 330], [196, 247, 294], [174, 220, 262], [165, 208, 247]];
  let i = 0;
  const playChord = () => {
    if (!ctx) return;
    for (const f of chords[i % chords.length]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = f;
      const t = ctx.currentTime;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.028, t + 1.6);
      g.gain.linearRampToValueAtTime(0, t + 4.2);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 4.3);
    }
    i++;
  };
  playChord(); setInterval(playChord, 4000);
}
