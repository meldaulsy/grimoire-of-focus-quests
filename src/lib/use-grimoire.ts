import { useCallback, useEffect, useState } from "react";
import { seedState, type GrimoireState } from "./grimoire";

const KEY = "grimoire-of-focus:v1";

export function useGrimoire() {
  const [state, setState] = useState<GrimoireState | null>(null);
  useEffect(() => {
    let s: GrimoireState;
    try {
      const raw = localStorage.getItem(KEY);
      s = raw ? { ...seedState(), ...JSON.parse(raw) } : seedState();
    } catch { s = seedState(); }
    setState(s);
  }, []);
  useEffect(() => { if (state) localStorage.setItem(KEY, JSON.stringify(state)); }, [state]);
  const update = useCallback((fn: (s: GrimoireState) => GrimoireState) => setState((s) => (s ? fn(s) : s)), []);
  return [state, update] as const;
}
