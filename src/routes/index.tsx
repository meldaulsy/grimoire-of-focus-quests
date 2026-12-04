import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Hourglass } from "@/components/grimoire/Hourglass";
import { Wraith } from "@/components/grimoire/Wraith";
import { SealedErrors } from "@/components/grimoire/SealedErrors";
import { useGrimoire } from "@/lib/use-grimoire";
import { completeRitual, titleFor } from "@/lib/grimoire";
import { Ambient } from "@/components/grimoire/Ambient";
import { Cauldron } from "@/components/grimoire/Cauldron";
import { Tombstones } from "@/components/grimoire/Tombstones";
import { Companion } from "@/components/grimoire/Companion";
import { WitchWarp } from "@/components/grimoire/WitchWarp";
import { GuardianCall } from "@/components/grimoire/GuardianCall";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Grimoire of Focus — Gothic study timer & quest tracker" },
      { name: "description", content: "Focus rituals, a procrastination wraith to slay, and a grimoire of sealed errors to master." },
      { property: "og:title", content: "Grimoire of Focus" },
      { property: "og:description", content: "A gothic-alchemical focus and study companion for Kiroween." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [state, update] = useGrimoire();
  const [hitKey, setHitKey] = useState(0);
  const [focusActive, setFocusActive] = useState(false);
  const [guardianCall, setGuardianCall] = useState(0);
  const [guardianFlash, setGuardianFlash] = useState(0);
  const callTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const returnToFocus = useCallback(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("hourglass")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    setGuardianFlash((n) => n + 1);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setGuardianFlash(0), 550);
  }, []);

  const summonGuardian = useCallback(() => {
    setGuardianCall((n) => n + 1);
    if (callTimer.current) clearTimeout(callTimer.current);
    callTimer.current = setTimeout(() => setGuardianCall(0), 6000);
  }, []);

  const onGuardianReturn = useCallback(() => {
    summonGuardian();
    returnToFocus();
  }, [summonGuardian, returnToFocus]);

  useEffect(() => {
    if (!focusActive) setGuardianCall(0);
  }, [focusActive]);

  useEffect(() => () => {
    if (callTimer.current) clearTimeout(callTimer.current);
    if (flashTimer.current) clearTimeout(flashTimer.current);
  }, []);

  if (!state) return <div className="flex min-h-screen items-center justify-center font-display text-muted-foreground">Opening the grimoire…</div>;

  return (
    <main className="relative mx-auto max-w-6xl px-4 py-8 sm:py-12">
      {state.cursed && <div className="cobwebs" aria-hidden />}
      {guardianCall > 0 && <GuardianCall key={guardianCall} onReturn={returnToFocus} onDismiss={() => setGuardianCall(0)} />}
      {guardianFlash > 0 && <div key={guardianFlash} className="witch-warp" aria-hidden="true"><div className="witch-warp-mist" /></div>}
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-lore italic text-muted-foreground">☾ Kiroween edition</p>
          <h1 className="font-display text-3xl tracking-[0.15em] text-foreground sm:text-4xl">Grimoire of Focus</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded-md border border-border px-3 py-1.5"><span className="text-muted-foreground">Title </span><span className="text-primary">{titleFor(state.level)}</span></span>
          <span className="rounded-md border border-border px-3 py-1.5"><span className="text-muted-foreground">Essence </span><span className="tabular-nums text-elixir">{state.essence}</span></span>
          <span className="rounded-md border border-border px-3 py-1.5"><span className="text-muted-foreground">Rituals </span><span className="tabular-nums">{state.rituals}</span></span>
        </div>
      </header>

      <div className="mb-6"><Ambient state={state} update={update} /></div>
      <WitchWarp onNavigate={(id) => { if (focusActive && id !== "hourglass" && id !== "wraith") summonGuardian(); }} />
      <div className="grid gap-6 lg:grid-cols-2">
        <div id="hourglass" className="scroll-mt-6">
          <Hourglass state={state} update={update} onFocusActiveChange={setFocusActive} onGuardianReturn={onGuardianReturn} onRitualComplete={() => {
            update((s) => completeRitual(s));
            setHitKey((k) => k + 1);
          }} />
        </div>
        <div id="wraith" className="scroll-mt-6"><Wraith state={state} update={update} hitKey={hitKey} /></div>
        <Companion state={state} />
        <div id="cauldron" className="scroll-mt-6"><Cauldron state={state} update={update} /></div>
        <div id="tombstones" className="scroll-mt-6 lg:col-span-2"><Tombstones state={state} update={update} /></div>
        <div id="sealed-errors" className="scroll-mt-6 lg:col-span-2"><SealedErrors state={state} update={update} /></div>
      </div>

      <footer className="mt-10 text-center font-lore text-sm italic text-muted-foreground">Your progress is kept in this browser.</footer>
    </main>
  );
}
