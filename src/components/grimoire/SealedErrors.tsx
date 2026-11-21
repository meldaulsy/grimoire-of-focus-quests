import { useState } from "react";
import { UNSEAL_ESSENCE, exportReport, uid, type GrimoireState } from "@/lib/grimoire";

type Props = { state: GrimoireState; update: (fn: (s: GrimoireState) => GrimoireState) => void };

export function SealedErrors({ state, update }: Props) {
  const [form, setForm] = useState({ topic: "", wrong: "", fix: "" });
  const [filter, setFilter] = useState<"all" | "sealed" | "unsealed">("all");
  const [q, setQ] = useState("");

  const list = state.errors.filter((e) =>
    (filter === "all" || (filter === "sealed" ? !e.unsealed : e.unsealed)) &&
    `${e.topic} ${e.wrong} ${e.fix}`.toLowerCase().includes(q.toLowerCase()));

  const download = () => {
    const blob = new Blob([exportReport(state.errors)], { type: "text/markdown" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "sealed-errors-report.md"; a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <section className="panel p-5 sm:p-6" aria-label="Mistake log">
      <header className="mb-4 flex items-center justify-between gap-2">
        <h2 className="font-display text-lg tracking-wider text-accent">Sealed Errors</h2>
        <button className="btn text-xs" onClick={download}>Export report</button>
      </header>

      <form className="grid gap-2 sm:grid-cols-3" onSubmit={(e) => {
        e.preventDefault(); if (!form.topic.trim()) return;
        update((s) => ({ ...s, errors: [{ id: uid(), ...form, createdAt: new Date().toISOString(), unsealed: false }, ...s.errors] }));
        setForm({ topic: "", wrong: "", fix: "" });
      }}>
        <input className="field" placeholder="Topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
        <input className="field" placeholder="What went wrong" value={form.wrong} onChange={(e) => setForm({ ...form, wrong: e.target.value })} />
        <input className="field" placeholder="Fix / takeaway" value={form.fix} onChange={(e) => setForm({ ...form, fix: e.target.value })} />
        <button className="btn btn-arcane sm:col-span-3">Seal this error</button>
      </form>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <input className="field sm:max-w-xs" placeholder="Search the grimoire…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="flex gap-1 rounded-md bg-muted p-1 text-xs">
          {(["all", "sealed", "unsealed"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`flex-1 rounded px-3 py-1 capitalize ${filter === f ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>{f}</button>
          ))}
        </div>
      </div>

      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {list.length === 0 && <li className="text-sm text-muted-foreground">No runes match.</li>}
        {list.map((e) => (
          <li key={e.id} className={`rounded-md border p-4 ${e.unsealed ? "border-elixir/40 bg-elixir/5" : "border-border bg-muted/40"}`}>
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-sm tracking-wide">{e.topic}</h3>
              <span className={`text-[10px] uppercase tracking-widest ${e.unsealed ? "text-elixir" : "text-primary"}`}>{e.unsealed ? "Unsealed" : "Sealed"}</span>
            </div>
            {e.wrong && <p className="mt-2 text-sm text-muted-foreground"><span className="text-ember">✗ </span>{e.wrong}</p>}
            {e.fix && <p className="mt-1 text-sm"><span className="text-elixir">✓ </span>{e.fix}</p>}
            <div className="mt-3 flex gap-2">
              {!e.unsealed && (
                <button className="btn text-xs" onClick={() => update((s) => ({ ...s, essence: s.essence + UNSEAL_ESSENCE, errors: s.errors.map((x) => (x.id === e.id ? { ...x, unsealed: true } : x)) }))}>
                  Unseal · +{UNSEAL_ESSENCE} essence
                </button>
              )}
              <button className="btn text-xs" onClick={() => update((s) => ({ ...s, errors: s.errors.filter((x) => x.id !== e.id) }))}>Remove</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
