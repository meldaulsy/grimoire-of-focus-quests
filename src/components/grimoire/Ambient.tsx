import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { startAmbient, stopAmbient, setAmbientVolume } from "@/lib/ambient";
import type { AmbientMode, GrimoireState } from "@/lib/grimoire";

type Props = { state: GrimoireState; update: (fn: (s: GrimoireState) => GrimoireState) => void };
export function Ambient({ state, update }: Props) {
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const request = useRef(0);
  useEffect(() => () => { request.current += 1; stopAmbient(); }, []);
  const play = async (mode: AmbientMode) => {
    const id = ++request.current;
    setError(""); setPlaying(false);
    try {
      await startAmbient(mode, state.ambientVolume);
      if (id === request.current) setPlaying(mode !== "off");
    } catch { if (id === request.current) setError("Sound could not start. Press play to try again."); }
  };
  return <section className="ambient-bar" aria-label="Ambient sound">
    <div className="flex items-center gap-3">
      <Volume2 className="size-4 text-primary" aria-hidden />
      <span className="font-display text-sm text-accent">Echoes of the night</span>
      <span role="status" className={`ml-auto text-xs ${playing ? "text-elixir" : "text-muted-foreground"}`}>{playing ? state.ambientVolume === 0 ? "Muted" : "● Playing" : "Silent"}</span>
    </div>
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <select aria-label="Ambient soundscape" className="field min-w-0 flex-1 basis-52" value={state.ambientMode} onChange={(e) => {
        const mode = e.target.value as AmbientMode;
        update((s) => ({ ...s, ambientMode: mode })); void play(mode);
      }}>
        <option value="off">Off</option><option value="rain">Haunted Rain & Wind</option>
        <option value="crypt">Candlelit Crypt Drone</option><option value="chimes">Midnight Chimes / Pulse</option>
      </select>
      <Button variant="secondary" size="icon" disabled={state.ambientMode === "off"} aria-label={playing ? "Pause ambient audio" : "Play ambient audio"} title={playing ? "Pause ambient audio" : "Play ambient audio"} onClick={() => {
        if (playing) { request.current += 1; stopAmbient(); setPlaying(false); } else void play(state.ambientMode);
      }}>{playing ? <Pause /> : <Play />}</Button>
      <label className="flex items-center gap-2 text-xs text-muted-foreground">
        {state.ambientVolume === 0 ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
        <input type="range" min="0" max="100" aria-label="Ambient volume" className="w-24 accent-primary" value={state.ambientVolume} onChange={(e) => {
          const volume = Number(e.target.value); setAmbientVolume(volume); update((s) => ({ ...s, ambientVolume: volume }));
        }} /><span className="w-8 tabular-nums">{state.ambientVolume}%</span>
      </label>
    </div>
    {error && <p role="alert" className="mt-2 text-xs text-ember">{error}</p>}
  </section>;
}