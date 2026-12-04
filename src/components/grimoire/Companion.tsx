import { Crown } from "lucide-react";
import { bestMonth, companionLevel, dayKey, GUARDIANS, monthTotals, type GrimoireState } from "@/lib/grimoire";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function Companion({ state }: { state: GrimoireState }) {
  const now = new Date(); const y = now.getFullYear(); const m = now.getMonth();
  const key = `${y}-${String(m + 1).padStart(2, "0")}`;
  const totals = monthTotals(state.studyLog); const minutes = totals[key] ?? 0;
  const best = bestMonth(state.studyLog); const level = companionLevel(minutes);
  const days = new Date(y, m + 1, 0).getDate(); const offset = (new Date(y, m, 1).getDay() + 6) % 7;
  const today = dayKey();
  return <section className="panel p-5 sm:p-6" aria-label="Monthly companion and study calendar">
    <header className="flex items-center justify-between gap-2">
      <h2 className="font-display text-lg text-accent">Monthly Guardian</h2>
      {best === key && <span className="crown-badge"><Crown className="size-3" /> Best month</span>}
    </header>
    <div className={`companion ${state.cursed ? "companion-cursed" : ""}`}>
      <div key={level} className="companion-orb" aria-hidden>☾</div>
      <div className="min-w-0">
        <p className="font-display text-foreground">{GUARDIANS[m]} · Level {level}</p>
        <p className={`text-sm ${state.cursed ? "text-ember" : "text-muted-foreground"}`}>{state.cursed ? "“You strayed from your studies! Finish a ritual or brew a harmonious potion to clear the cobwebs.”" : "“I am proud of your focus. Keep going!”"}</p>
        {state.accessories.length > 0 && <p className="mt-1 text-xs text-elixir">Equipped: {state.accessories.join(", ")}</p>}
      </div>
    </div>
    <div className="mt-3 flex justify-between text-xs text-muted-foreground"><span>Focus hours this month</span><span className="tabular-nums">{(minutes / 60).toFixed(1)} h</span></div>
    <progress aria-label="Progress to next guardian level" className="essence-progress mt-2" value={minutes % 60} max={60} />
    <ol className="mt-4 grid grid-cols-7 gap-1 text-center text-[10px]" aria-label={`Study calendar for ${MONTHS[m]}`}>
      {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <li key={`h${i}`} className="text-muted-foreground">{d}</li>)}
      {Array.from({ length: offset }, (_, i) => <li key={`e${i}`} />)}
      {Array.from({ length: days }, (_, i) => {
        const k = `${key}-${String(i + 1).padStart(2, "0")}`; const v = state.studyLog[k] ?? 0;
        return <li key={k} title={`${v} min`} className={`cal-day ${k === today ? "cal-today" : ""}`} style={{ "--heat": Math.min(1, v / 120) } as React.CSSProperties}>{i + 1}</li>;
      })}
    </ol>
    <ol className="mt-4 grid grid-cols-6 gap-1 text-center text-[10px]" aria-label="Monthly study totals">
      {MONTHS.map((name, i) => { const k = `${y}-${String(i + 1).padStart(2, "0")}`; const h = (totals[k] ?? 0) / 60;
        return <li key={k} className={`cal-month ${best === k ? "cal-best" : ""}`}>{best === k && <Crown className="mx-auto size-3 text-primary" aria-label="Best month" />}{name}<br /><span className="tabular-nums">{h.toFixed(1)}h</span></li>; })}
    </ol>
  </section>;
}
