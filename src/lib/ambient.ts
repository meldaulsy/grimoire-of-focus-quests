let ctx: AudioContext | null = null;
let nodes: { stop: () => void } | null = null;

export function startAmbient() {
  if (nodes) return;
  ctx ??= new AudioContext();
  const c = ctx;
  const master = c.createGain();
  master.gain.value = 0;
  master.gain.linearRampToValueAtTime(0.08, c.currentTime + 2);
  const filter = c.createBiquadFilter();
  filter.type = "lowpass"; filter.frequency.value = 600;
  filter.connect(master); master.connect(c.destination);
  const oscs = [55, 82.4, 110.5].map((f, i) => {
    const o = c.createOscillator();
    o.type = i === 1 ? "triangle" : "sine"; o.frequency.value = f;
    o.connect(filter); o.start(); return o;
  });
  const lfo = c.createOscillator(); const lfoGain = c.createGain();
  lfo.frequency.value = 0.08; lfoGain.gain.value = 250;
  lfo.connect(lfoGain); lfoGain.connect(filter.frequency); lfo.start();
  nodes = { stop: () => {
    master.gain.linearRampToValueAtTime(0, c.currentTime + 1);
    setTimeout(() => { [...oscs, lfo].forEach((o) => o.stop()); master.disconnect(); }, 1100);
  } };
}

export function stopAmbient() { nodes?.stop(); nodes = null; }

export function chime() {
  ctx ??= new AudioContext();
  const c = ctx; const o = c.createOscillator(); const g = c.createGain();
  o.frequency.value = 880; o.type = "sine";
  g.gain.setValueAtTime(0.15, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 2);
  o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 2);
}
