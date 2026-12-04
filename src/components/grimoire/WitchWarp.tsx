import { useEffect, useRef, useState } from "react";
import { WandSparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { warpSound } from "@/lib/ambient";

const destinations = [
  { id: "hourglass", label: "Hourglass", name: "Cursed Hourglass" },
  { id: "wraith", label: "Wraith", name: "Procrastination Wraith" },
  { id: "cauldron", label: "Cauldron", name: "Potion Cauldron" },
  { id: "tombstones", label: "Tombstones", name: "Whispering Tombstones" },
  { id: "sealed-errors", label: "Errors", name: "Sealed Errors" },
];

export function WitchWarp({ onNavigate }: { onNavigate: (id: string) => void }) {
  const [warping, setWarping] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const warp = (id: string) => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setWarping(id);
    warpSound();
    document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    onNavigate(id);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setWarping(null), 550);
  };

  return (
    <>
      <nav className="panel mb-6 flex flex-wrap items-center justify-center gap-1 px-3 py-2" aria-label="Witch Warp section navigation">
        <span className="mr-2 flex items-center gap-2 font-display text-xs tracking-wide text-primary">
          <WandSparkles className="size-4" aria-hidden /> Witch Warp
        </span>
        {destinations.map((destination) => (
          <Button
            key={destination.id}
            type="button"
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-primary"
            aria-label={`Witch Warp to ${destination.name}`}
            onClick={() => warp(destination.id)}
          >
            {destination.label}
          </Button>
        ))}
      </nav>
      {warping && (
        <div className="witch-warp" aria-hidden="true">
          <div className="witch-warp-mist" />
          <span>Witch Warp</span>
        </div>
      )}
    </>
  );
}
