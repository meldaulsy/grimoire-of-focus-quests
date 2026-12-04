import { Ghost, WandSparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GUARDIANS } from "@/lib/grimoire";

export function GuardianCall({ onReturn, onDismiss }: { onReturn: () => void; onDismiss: () => void }) {
  const guardian = GUARDIANS[new Date().getMonth()] ?? "Little ghost";
  return (
    <aside className="guardian-call" aria-label="Monthly guardian call">
      <Ghost className="guardian-call-ghost" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <div role="status" aria-live="polite" aria-atomic="true">
          <p className="font-display text-sm text-primary">{guardian} · Your monthly guardian</p>
          <p className="mt-2 text-sm text-foreground">“I'm in trouble here, fighting off the distraction wraiths—come back and focus!”</p>
        </div>
        <Button variant="ghost" size="sm" className="mt-2 text-primary" onClick={onReturn}>
          <WandSparkles aria-hidden="true" /> Warp back to focus
        </Button>
      </div>
      <Button variant="ghost" size="icon" className="shrink-0" aria-label="Dismiss guardian call" onClick={onDismiss}><X /></Button>
    </aside>
  );
}