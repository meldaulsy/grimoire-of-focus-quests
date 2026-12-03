import type { AmbientMode } from "./grimoire";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let sources: AudioScheduledSourceNode[] = [];
let connections: AudioNode[] = [];
let generation = 0;

function audioContext() {
  ctx ??= new AudioContext();
  return ctx;
}

export function setAmbientVolume(volume: number) {
  if (ctx && master) master.gain.setTargetAtTime(Math.max(0, Math.min(100, volume)) / 100 * 0.3, ctx.currentTime, 0.08);
}

export function stopAmbient() {
  generation += 1;
  for (const source of sources) { try { source.stop(); } catch { /* Already stopped. */ } }
  for (const node of connections) node.disconnect();
  sources = []; connections = []; master = null;
}

export async function startAmbient(mode: AmbientMode = "crypt", volume = 40) {
  stopAmbient();
  if (mode === "off") return;
  const request = generation;
  const c = audioContext();
  await c.resume();
  if (request !== generation) return;
  if (c.state !== "running") throw new Error("Audio could not start. Try playing again.");
  master = c.createGain(); master.gain.value = 0; master.connect(c.destination);
  connections.push(master);
  const output = master;
  const tone = (hz: number, gain: number, type: OscillatorType = "sine") => {
    const oscillator = c.createOscillator(); const level = c.createGain();
    oscillator.type = type; oscillator.frequency.value = hz; level.gain.value = gain;
    oscillator.connect(level); level.connect(output); oscillator.start();
    sources.push(oscillator); connections.push(oscillator, level);
    return level;
  };
  const modulate = (target: AudioParam, frequency: number, depth: number) => {
    const oscillator = c.createOscillator(); const gain = c.createGain();
    oscillator.frequency.value = frequency; gain.gain.value = depth;
    oscillator.connect(gain); gain.connect(target); oscillator.start();
    sources.push(oscillator); connections.push(oscillator, gain);
  };
  if (mode === "rain") {
    const buffer = c.createBuffer(1, c.sampleRate * 4, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const rain = c.createBufferSource(); rain.buffer = buffer; rain.loop = true;
    const filter = c.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 1700;
    const gain = c.createGain(); gain.gain.value = 0.8;
    rain.connect(filter); filter.connect(gain); gain.connect(output); rain.start();
    sources.push(rain); connections.push(rain, filter, gain);
    modulate(filter.frequency, 0.07, 1000);
    tone(55, 0.15); tone(73.4, 0.08);
  } else if (mode === "crypt") {
    [55, 82.41, 110.2, 164.81].forEach((hz, i) => {
      const gain = tone(hz, i === 0 ? 0.24 : 0.1, i === 1 ? "triangle" : "sine");
      modulate(gain.gain, 0.05 + i * 0.023, 0.04);
    });
  } else {
    tone(65.41, 0.16);
    [261.63, 392, 523.25, 659.25].forEach((hz, i) => {
      const gain = tone(hz, 0.055);
      modulate(gain.gain, 0.17 + i * 0.051, 0.05);
    });
  }
  output.gain.linearRampToValueAtTime(volume / 100 * 0.3, c.currentTime + 0.5);
}

export function chime() {
  try {
    const c = audioContext(); void c.resume();
    const o = c.createOscillator(); const g = c.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.15, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 2);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 2);
    o.onended = () => { o.disconnect(); g.disconnect(); };
  } catch { /* Timer rewards must still complete when audio is unavailable. */ }
}
function activeAudio() {
  if (!ctx || !master || ctx.state !== "running") return null;
  return { context: ctx, output: master };
}

/** Short cues stay silent unless the ambient soundscape is actively playing. */
export function apparitionSound() {
  const audio = activeAudio();
  if (!audio) return;
  try {
    const { context: c, output } = audio;
    const oscillator = c.createOscillator(); const gain = c.createGain(); const filter = c.createBiquadFilter();
    const time = c.currentTime;
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(520, time);
    oscillator.frequency.exponentialRampToValueAtTime(72, time + 0.8);
    filter.type = "lowpass"; filter.frequency.value = 900;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.18, time + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.9);
    oscillator.connect(filter); filter.connect(gain); gain.connect(output);
    oscillator.start(time); oscillator.stop(time + 0.95);
    oscillator.onended = () => { oscillator.disconnect(); filter.disconnect(); gain.disconnect(); };
  } catch { /* The apparition remains visible when audio is unavailable. */ }
}

export function warpSound() {
  const audio = activeAudio();
  if (!audio) return;
  try {
    const { context: c, output } = audio;
    [330, 495].forEach((hz, index) => {
      const oscillator = c.createOscillator(); const gain = c.createGain(); const time = c.currentTime + index * 0.07;
      oscillator.type = "sine"; oscillator.frequency.setValueAtTime(hz, time);
      oscillator.frequency.exponentialRampToValueAtTime(hz * 1.5, time + 0.3);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(0.09, time + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.35);
      oscillator.connect(gain); gain.connect(output); oscillator.start(time); oscillator.stop(time + 0.4);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    });
  } catch { /* Navigation must remain instant when audio is unavailable. */ }
}

export function brewSound(harmonious: boolean) {
  try {
    const c = audioContext(); void c.resume();
    const notes = harmonious ? [392, 523.25, 659.25, 783.99] : [180, 150, 120, 95];
    notes.forEach((hz, i) => {
      const o = c.createOscillator(); const g = c.createGain(); const t = c.currentTime + i * 0.12;
      o.type = harmonious ? "sine" : "sawtooth"; o.frequency.setValueAtTime(hz, t);
      if (!harmonious) o.frequency.exponentialRampToValueAtTime(hz * 0.6, t + 0.4);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(harmonious ? 0.12 : 0.06, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 1);
      o.onended = () => { o.disconnect(); g.disconnect(); };
    });
  } catch { /* Brewing works without audio. */ }
}
