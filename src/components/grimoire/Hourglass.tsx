import { useEffect, useRef, useState } from "react";
import type { GrimoireState } from "@/lib/grimoire";
import { apparitionSound, chime } from "@/lib/ambient";
import { durationMinutes, focusSlip, tabSlip } from "@/lib/grimoire";
import { Button } from "@/components/ui/button";
import { Apparition } from "@/components/grimoire/Apparition";
import { Play, Pause, RotateCcw } from "lucide-react";

type Props = { state: GrimoireState; update: (fn: (s: GrimoireState) => GrimoireState) => void; onRitualComplete: () => void; onFocusActiveChange: (active: boolean) => void; onGuardianReturn: () => void };

export function Hourglass({ state, update, onRitualComplete, onFocusActiveChange, onGuardianReturn }: Props) {
  const [mode, setMode] = useState<"focus" | "break">("focus");
  const total = (mode === "focus" ? state.focusMin : state.breakMin) * 60;
  const [left, setLeft] = useState(total);
  const [running, setRunning] = useState(false);
  const [lapses, setLapses] = useState(0);
  const [warning, setWarning] = useState<string | null>(null);
  const [apparition, setApparition] = useState(false);
  const endRef = useRef<number>(0);
  const latestState = useRef(state);
  const slip = useRef<{ essence: number; hp: number } | null>(null);
  const away = useRef(false);
  const apparitionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  latestState.current = state;

  useEffect(() => { if (!running) setLeft(total); }, [total]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    onFocusActiveChange(running && mode === "focus");
    return () => onFocusActiveChange(false);
  }, [running, mode, onFocusActiveChange]);

  useEffect(() => {
    if (!running) return;
    endRef.current = Date.now() + left * 1000;
    const t = setInterval(() => {
      const r = Math.max(0, Math.round((endRef.current - Date.now()) / 1000));
      setLeft(r);
      if (r === 0) {
        setRunning(false); chime();
        if (mode === "focus") { onRitualComplete(); setMode("break"); setLeft(state.breakMin * 60); }
        else { setMode("focus"); setLeft(state.focusMin * 60); }
      }
    }, 250);
    return () => clearInterval(t);
  }, [running]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!running || mode !== "focus") { slip.current = null; away.current = false; return; }
    const onVis = () => {
      if (document.hidden) {
        if (away.current) return;
        away.current = true;
        if (!latestState.current.strict) return;
        const before = latestState.current;
        const after = tabSlip(before);
        slip.current = { essence: before.essence - after.essence, hp: after.hp - before.hp };
        setLapses((l) => l + 1);
        update(tabSlip);
        return;
      }
      if (!away.current) return;
      away.current = false;
      onGuardianReturn();
      const result = slip.current;
      if (!result) return;
      slip.current = null;
      const feedback = [
        result.essence > 0 ? `−${result.essence} Essence` : null,
        result.hp > 0 ? `Wraith +${result.hp} HP` : null,
        "cobweb curse",
      ].filter(Boolean).join(" · ");
      setWarning(`A witch-wraith crossed the veil while you were away: ${feedback}. Return to your ritual.`);
      setApparition(true);
      apparitionSound();
      if (apparitionTimer.current) clearTimeout(apparitionTimer.current);
      apparitionTimer.current = setTimeout(() => setApparition(false), 1500);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [running, mode, update, onGuardianReturn]);

  useEffect(() => () => {
    if (apparitionTimer.current) clearTimeout(apparitionTimer.current);
  }, []);

  const reset = () => {
    if (running && state.strict && mode === "focus" && !confirm("Abandon the ritual? The Wraith grows stronger when you quit early.")) return;
    if (running && mode === "focus" && left < total) update(focusSlip);
    setRunning(false); setLeft(total); setWarning(null);
  };
  const switchMode = (m: "focus" | "break") => {
    if (running && state.strict && mode === "focus" && m !== mode && !confirm("Abandon the ritual?")) return;
    if (m === mode) return;
    setRunning(false); setMode(m); setLeft((m === "focus" ? state.focusMin : state.breakMin) * 60); setWarning(null);
  };

  const pct = 1 - left / total;
  const R = 110, C = 2 * Math.PI * R;
  const mm = String(Math.floor(left / 60)).padStart(2, "0"), ss = String(left % 60).padStart(2, "0");

  return (
    <section className="panel p-5 sm:p-6" aria-label="Focus timer">
      <Apparition show={apparition} />
      <header className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg text-accent">Cursed Hourglass</h2>
        <div className="flex gap-1 rounded-md bg-muted p-1 text-xs">
          {(["focus", "break"] as const).map((m) => (
            <Button variant="ghost" size="sm" key={m} aria-pressed={mode === m} onClick={() => switchMode(m)} className={`px-2 ${mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
              {m === "focus" ? "Ritual" : "Respite"}
            </Button>
          ))}
        </div>
      </header>

      {warning && (
        <div role="alert" className="mb-4 rounded-md border border-ember/50 bg-ember/10 px-3 py-2 text-sm text-ember">
          {warning} <span className="opacity-70">(lapses: {lapses})</span>
          <Button variant="link" size="sm" onClick={() => setWarning(null)}>Dismiss</Button>
        </div>
      )}

      <div className="relative mx-auto aspect-square w-full max-w-[260px]">
        <svg viewBox="0 0 260 260" className="h-full w-full -rotate-90">
          <circle cx="130" cy="130" r={R} fill="none" stroke="var(--muted)" strokeWidth="8" />
          <circle cx="130" cy="130" r={R} fill="none" stroke={mode === "focus" ? "var(--primary)" : "var(--elixir)"} strokeWidth="8" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - pct)} style={{ transition: "stroke-dashoffset 0.3s linear", filter: "drop-shadow(0 0 8px var(--primary))" }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-5xl tabular-nums text-foreground">{mm}:{ss}</span>
          <span className="mt-1 font-lore text-sm italic text-muted-foreground">{mode === "focus" ? "the sand bleeds…" : "breathe, alchemist"}</span>
        </div>
      </div>

      <div className="mt-5 flex justify-center gap-2">
        <Button className="min-w-28 glow" onClick={() => setRunning((r) => !r)}>{running ? <Pause /> : <Play />}{running ? "Pause" : "Begin"}</Button>
        <Button variant="secondary" size="icon" onClick={reset} aria-label="Reset focus timer" title="Reset timer"><RotateCcw /></Button>
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-1" aria-label="Timer duration presets">
        {[1, 15, 25, 45, 60].map((min) => <Button key={min} variant="ghost" size="sm" disabled={running} aria-pressed={(mode === "focus" ? state.focusMin : state.breakMin) === min} onClick={() => {
          update((s) => ({ ...s, [mode === "focus" ? "focusMin" : "breakMin"]: min })); setLeft(min * 60);
        }} className={(mode === "focus" ? state.focusMin : state.breakMin) === min ? "bg-secondary text-primary" : "text-muted-foreground"}>{min}m</Button>)}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 text-xs text-muted-foreground">
        <label>Ritual (min)
          <input type="number" min={1} max={120} className="field mt-1" value={state.focusMin} disabled={running}
            onChange={(e) => update((s) => ({ ...s, focusMin: durationMinutes(+e.target.value) }))} />
        </label>
        <label>Respite (min)
          <input type="number" min={1} max={120} className="field mt-1" value={state.breakMin} disabled={running}
            onChange={(e) => update((s) => ({ ...s, breakMin: durationMinutes(+e.target.value) }))} />
        </label>
      </div>
      <label className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
        <input type="checkbox" className="accent-primary" checked={state.strict} onChange={(e) => update((s) => ({ ...s, strict: e.target.checked }))} />
        Strict focus — warn me if I stray or quit early
      </label>
    </section>
  );
}
