import { useEffect, useRef, useState } from "react";
import { Plus, Trash2, Lock, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { completeQuest, EVOLUTION_XP, MONSTERS, monsterFor, maxHp, uid, type GrimoireState } from "@/lib/grimoire";
import wraith from "@/assets/wraith.webp.asset.json";
import stalker from "@/assets/stalker.webp.asset.json";
import gargoyle from "@/assets/gargoyle.webp.asset.json";
import lich from "@/assets/lich.webp.asset.json";
import sovereign from "@/assets/sovereign.webp.asset.json";

const portraits = { wraith, stalker, gargoyle, lich, sovereign };
type Props = { state: GrimoireState; update: (fn: (s: GrimoireState) => GrimoireState) => void; hitKey: number };
export function Wraith({ state, update, hitKey }: Props) {
  const [title, setTitle] = useState("");
  const [hit, setHit] = useState(false);
  const [arrival, setArrival] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const previous = useRef(state.level);
  useEffect(() => {
    if (!hitKey) return;
    setHit(true); const timeout = setTimeout(() => setHit(false), 400);
    return () => clearTimeout(timeout);
  }, [hitKey]);
  useEffect(() => {
    if (previous.current === state.level) return;
    const changed = monsterFor(previous.current).key !== monsterFor(state.level).key;
    previous.current = state.level;
    if (changed) { setArrival((n) => n + 1); setAnnouncement(`${monsterFor(state.level).name} has arrived`); }
    else setAnnouncement(`Level ${state.level} awakened`);
  }, [state.level]);
  const monster = monsterFor(state.level);
  const max = maxHp(state.level);
  return <section className="panel p-5 sm:p-6" aria-label="Task tracker and evolving monster">
    <header className="flex items-center justify-between gap-2">
      <h2 className="font-display text-lg text-accent">Procrastination Wraith</h2>
      <span className="shrink-0 text-xs text-primary">Level {state.level}</span>
    </header>
    <div key={arrival} className={`monster-scene monster-${monster.key}`}>
      {arrival > 0 && <div className="summon-flash" aria-hidden />}
      <div className="summon-ring" aria-hidden />
      <div className={`monster-entrance entrance-${monster.key}`}>
        <img className={`monster-portrait ${hit ? "animate-hit" : ""}`} src={portraits[monster.key].url} alt={monster.name} />
      </div>
      <div className="relative z-10 text-center">
        <h3 className="font-display text-xl text-foreground">{monster.name}</h3>
        <p className="mt-1 font-lore text-sm italic text-muted-foreground">{monster.epithet}</p>
      </div>
    </div>
    <p role="status" className="min-h-5 text-center text-xs text-primary">{announcement}</p>
    <div className="mt-2 flex justify-between text-xs"><span className="text-ember">Vitality · HP</span><span className="tabular-nums">{state.hp} / {max}</span></div>
    <progress aria-label="Monster HP" className="vitality mt-2" value={state.hp} max={max} />
    <div className="mt-3 flex justify-between text-xs text-muted-foreground"><span>Essence to level {state.level + 1}</span><span>{state.evolutionXp} / {EVOLUTION_XP}</span></div>
    <progress aria-label="Level progress" className="essence-progress mt-2" value={state.evolutionXp} max={EVOLUTION_XP} />
    <ol className="mt-4 grid grid-cols-5 gap-1" aria-label="Monster stages">
      {MONSTERS.map((m, i) => <li key={m.key} title={`${m.name} · ${state.level >= i + 1 ? "Unlocked" : "Locked"}`} className={`stage-badge ${monster.key === m.key ? "stage-current" : ""}`}>
        <img src={portraits[m.key].url} alt={m.name} className={state.level < i + 1 ? "opacity-30 grayscale" : ""} />
        <span className="flex items-center justify-center gap-1 text-[10px]">{state.level >= i + 1 ? <Check className="size-3 text-elixir" /> : <Lock className="size-3" />}Lv {i + 1}</span>
      </li>)}
    </ol>
    <form className="mt-5 flex gap-2" onSubmit={(e) => {
      e.preventDefault(); const text = title.trim(); if (!text) return;
      update((s) => ({ ...s, quests: [{ id: uid(), title: text, done: false }, ...s.quests] })); setTitle("");
    }}>
      <input className="field min-w-0" placeholder="Inscribe a new quest…" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="New task" />
      <Button type="submit" size="icon" className="shrink-0" aria-label="Add quest" title="Add quest"><Plus /></Button>
    </form>
    <ul className="mt-4 space-y-2">
      {state.quests.length === 0 && <li className="text-sm text-muted-foreground">No quests. The Wraith grows idle…</li>}
      {state.quests.map((q) => <li key={q.id} className="group flex items-center gap-3 border-b border-border/60 py-2">
        <input type="checkbox" className="size-4 shrink-0 accent-primary" checked={q.done} disabled={q.done} onChange={() => {
          update((s) => completeQuest(s, q.id)); setHit(true); setTimeout(() => setHit(false), 400);
        }} aria-label={`Complete ${q.title}`} />
        <span className={`min-w-0 flex-1 break-words text-sm ${q.done ? "text-muted-foreground line-through" : ""}`}>{q.title}</span>
        <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground hover:text-ember" onClick={() => update((s) => ({ ...s, quests: s.quests.filter((x) => x.id !== q.id) }))} aria-label={`Delete task ${q.title}`} title="Delete quest"><Trash2 /></Button>
      </li>)}
    </ul>
  </section>;
}