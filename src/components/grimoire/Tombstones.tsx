import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { dayKey, recallNote, recallQuestion, uid, RECALL_ESSENCE, type GrimoireState } from "@/lib/grimoire";

type Props = { state: GrimoireState; update: (fn: (s: GrimoireState) => GrimoireState) => void };

export function Tombstones({ state, update }: Props) {
  const [form, setForm] = useState({ title: "", content: "" });
  const [openId, setOpenId] = useState<string | null>(null);
  const [guess, setGuess] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const note = state.notes.find((n) => n.id === openId);
  const quiz = note ? recallQuestion(note) : null;
  const today = dayKey();
  const answer = () => {
    if (!note || !quiz) return;
    const ok = !quiz.answer || guess.trim().toLowerCase() === quiz.answer.toLowerCase();
    if (!ok) { setResult(`Not quite. The spirit murmurs: “${quiz.answer}”. Try again tomorrow or retype it.`); return; }
    if (note.lastRecalled === today) { setResult("Correct — this spirit already rewarded you today."); return; }
    update((s) => recallNote(s, note.id)); setResult(`Correct! +1 Spirit Wisp and +${RECALL_ESSENCE} Essence.`);
  };
  return <section className="panel p-5 sm:p-6" aria-label="Tombstone study notes">
    <h2 className="font-display text-lg text-accent">Whispering Tombstones</h2>
    <form className="mt-3 grid gap-2" onSubmit={(e) => {
      e.preventDefault(); if (!form.title.trim() || !form.content.trim()) return;
      update((s) => ({ ...s, notes: [{ id: uid(), title: form.title.trim(), content: form.content.trim() }, ...s.notes] })); setForm({ title: "", content: "" });
    }}>
      <input className="field" placeholder="Spirit name (topic)" aria-label="Note title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      <textarea className="field min-h-16" placeholder="What should it remember?" aria-label="Note content" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
      <Button type="submit" variant="secondary">Bury a note</Button>
    </form>
    <ul className="mt-4 grid grid-cols-2 gap-2">
      {state.notes.length === 0 && <li className="col-span-2 text-sm text-muted-foreground">No spirits yet.</li>}
      {state.notes.map((n) => <li key={n.id} className="tombstone">
        <button type="button" className="w-full text-left" onClick={() => { setOpenId(n.id); setGuess(""); setResult(null); }} aria-label={`Recall note ${n.title}`}>
          <span className="block truncate font-display text-sm">{n.title}</span>
          <span className="text-[10px] text-muted-foreground">{n.lastRecalled === today ? "Rested today" : "Whispering…"}</span>
        </button>
        <Button variant="ghost" size="icon" className="size-7 shrink-0 text-muted-foreground" aria-label={`Delete note ${n.title}`} onClick={() => update((s) => ({ ...s, notes: s.notes.filter((x) => x.id !== n.id) }))}><Trash2 /></Button>
      </li>)}
    </ul>
    <Dialog open={!!note} onOpenChange={(o) => !o && setOpenId(null)}>
      <DialogContent>
        <DialogHeader><DialogTitle className="font-display">Spirit of {note?.title}</DialogTitle>
          <DialogDescription className="font-lore text-base italic">{quiz?.question}</DialogDescription></DialogHeader>
        <form className="grid gap-2" onSubmit={(e) => { e.preventDefault(); answer(); }}>
          {quiz?.answer && <input className="field" aria-label="Your answer" value={guess} onChange={(e) => setGuess(e.target.value)} autoFocus />}
          <Button type="submit">{quiz?.answer ? "Answer the spirit" : "I remember"}</Button>
        </form>
        {result && <p role="status" className="text-sm text-elixir">{result}</p>}
      </DialogContent>
    </Dialog>
  </section>;
}
