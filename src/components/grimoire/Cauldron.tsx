import { useState } from "react";
import { Button } from "@/components/ui/button";
import { brew, HARMONIES, INGREDIENTS, type GrimoireState, type Ingredient } from "@/lib/grimoire";
import { brewSound } from "@/lib/ambient";

type Props = { state: GrimoireState; update: (fn: (s: GrimoireState) => GrimoireState) => void };
const keys = Object.keys(INGREDIENTS) as Ingredient[];

export function Cauldron({ state, update }: Props) {
  const [picked, setPicked] = useState<Ingredient[]>([]);
  const [reaction, setReaction] = useState<{ kind: "harmony" | "chaos"; text: string; n: number } | null>(null);
  const toggle = (k: Ingredient) => setPicked((p) => {
    const i = p.indexOf(k);
    if (i >= 0) return p.filter((_, j) => j !== i);
    const used = p.filter((x) => x === k).length;
    if (p.length >= 2 || used >= state.ingredients[k]) return p;
    return [...p, k];
  });
  const doBrew = () => {
    const [a, b] = picked; if (!a || !b) return;
    const r = brew(state, a, b); if (!r) return;
    update(() => r.state); brewSound(r.harmonious); setPicked([]);
    setReaction({ kind: r.harmonious ? "harmony" : "chaos", n: Date.now(),
      text: r.harmonious ? `Harmonious brew! Cobwebs cleared, monster takes 20 damage${r.accessory ? `, guardian gains ${r.accessory}` : ""}.` : "Chaotic fizz! The smoke leaves +5 Chaos Essence." });
  };
  return <section className="panel p-5 sm:p-6" aria-label="Potion cauldron mini-game">
    <header className="flex items-center justify-between gap-2">
      <h2 className="font-display text-lg text-accent">Potion Cauldron</h2>
      <span className="text-xs text-muted-foreground">Chaos Essence <span className="tabular-nums text-primary">{state.chaosEssence}</span></span>
    </header>
    <div key={reaction?.n} className={`cauldron ${picked.length ? "cauldron-active" : ""} ${reaction ? `reaction-${reaction.kind}` : ""}`} aria-hidden>
      <div className="cauldron-pot"><span /><span /><span /></div>
    </div>
    <p role="status" className="min-h-10 text-center text-sm text-muted-foreground">{reaction?.text ?? "Pick two ingredients, then brew."}</p>
    <div className="mt-2 grid grid-cols-2 gap-2">
      {keys.map((k) => {
        const n = picked.filter((x) => x === k).length;
        return <Button key={k} variant="secondary" aria-pressed={n > 0} disabled={state.ingredients[k] === 0 && n === 0} onClick={() => toggle(k)} className={`h-auto flex-col py-2 ${n ? "ring-2 ring-primary" : ""}`}>
          <span className="text-sm">{INGREDIENTS[k].name}{n > 1 ? " ×2" : ""}</span>
          <span className="text-[10px] text-muted-foreground">{state.ingredients[k]} held · from {INGREDIENTS[k].from}</span>
        </Button>;
      })}
    </div>
    <Button className="glow mt-3 w-full" disabled={picked.length !== 2} onClick={doBrew}>Brew Potion</Button>
    <p className="mt-3 font-lore text-xs italic text-muted-foreground">Known harmonies: {HARMONIES.map(([a, b]) => `${INGREDIENTS[a].name} + ${INGREDIENTS[b].name}`).join(" · ")}</p>
  </section>;
}
