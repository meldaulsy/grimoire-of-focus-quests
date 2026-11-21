import { useEffect, useState } from "react";
import { QUEST_DAMAGE, dealDamage, maxHp, titleFor, uid, type GrimoireState } from "@/lib/grimoire";

type Props = { state: GrimoireState; update: (fn: (s: GrimoireState) => GrimoireState) => void; hitKey: number };

export function Wraith({ state, update, hitKey }: Props) {
  const [title, setTitle] = useState("");
  const [hit, setHit] = useState(false);
  useEffect(() => { if (!hitKey) return; setHit(true); const t = setTimeout(() => setHit(false), 400); return () => clearTimeout(t); }, [hitKey]);
  const max = maxHp(state.level);

  const toggle = (id: string) => update((s) => {
    const q = s.quests.find((x) => x.id === id);
    const quests = s.quests.map((x) => (x.id === id ? { ...x, done: !x.done } : x));
    const next = { ...s, quests };
    if (q && !q.done) { setHit(true); setTimeout(() => setHit(false), 400); return dealDamage(next, QUEST_DAMAGE); }
    return next;
  });

  return (
    <section className="panel p-5 sm:p-6" aria-label="Task tracker">
      <header className="mb-4 flex items-baseline justify-between">
        <h2 className="font-display text-lg tracking-wider text-accent">Procrastination Wraith</h2>
        <span className="text-xs text-muted-foreground">Lv {state.level}</span>
      </header>

      <div className="flex items-center gap-4">
        <div className={`animate-float text-6xl ${hit ? "animate-hit" : ""}`} aria-hidden>👻</div>
        <div className="flex-1">
          <div className="mb-1 flex justify-between text-xs"><span className="text-ember">HP</span><span className="tabular-nums">{state.hp} / {max}</span></div>
          <div className="h-3 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-ember transition-all duration-500" style={{ width: `${(state.hp / max) * 100}%` }} />
          </div>
          <p className="mt-2 font-lore text-sm italic text-muted-foreground">Quests strike for {QUEST_DAMAGE}. Rituals strike for 25.</p>
        </div>
      </div>

      <form className="mt-5 flex gap-2" onSubmit={(e) => {
        e.preventDefault(); const t = title.trim(); if (!t) return;
        update((s) => ({ ...s, quests: [{ id: uid(), title: t, done: false }, ...s.quests] })); setTitle("");
      }}>
        <input className="field" placeholder="Inscribe a new quest…" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="New task" />
        <button className="btn btn-arcane">Add</button>
      </form>

      <ul className="mt-4 space-y-2">
        {state.quests.length === 0 && <li className="text-sm text-muted-foreground">No quests. The Wraith grows idle…</li>}
        {state.quests.map((q) => (
          <li key={q.id} className="group flex items-center gap-3 rounded-md border border-border/60 bg-muted/40 px-3 py-2">
            <input type="checkbox" className="size-4 accent-primary" checked={q.done} onChange={() => toggle(q.id)} aria-label={`Complete ${q.title}`} />
            <span className={`flex-1 text-sm ${q.done ? "text-muted-foreground line-through" : ""}`}>{q.title}</span>
            <button className="text-xs text-muted-foreground opacity-60 hover:text-ember group-hover:opacity-100" onClick={() => update((s) => ({ ...s, quests: s.quests.filter((x) => x.id !== q.id) }))} aria-label="Delete task">✕</button>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-muted-foreground">Next title: <span className="text-primary">{titleFor(state.level + 1)}</span></p>
    </section>
  );
}
