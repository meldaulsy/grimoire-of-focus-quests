import { useCallback, useEffect, useState } from "react";
import { durationMinutes, seedState, type GrimoireState } from "./grimoire";

const KEY = "grimoire-of-focus:v1";

export function useGrimoire() {
  const [state, setState] = useState<GrimoireState | null>(null);
  useEffect(() => {
    let s: GrimoireState;
    try {
      const raw = localStorage.getItem(KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      s = parsed && typeof parsed === "object" ? { ...seedState(), ...parsed } : seedState();
      if (!Array.isArray(s.quests) || !Array.isArray(s.errors) || !Number.isFinite(s.level) || s.level < 1 || !Number.isFinite(s.hp)) s = seedState();
      s.focusMin = durationMinutes(s.focusMin); s.breakMin = durationMinutes(s.breakMin);
      s.evolutionXp = Number.isFinite(s.evolutionXp) ? Math.max(0, s.evolutionXp % 100) : 0;
      s.ambientMode = ["off", "rain", "crypt", "chimes"].includes(s.ambientMode) ? s.ambientMode : "off";
      s.ambientVolume = Number.isFinite(s.ambientVolume) ? Math.max(0, Math.min(100, s.ambientVolume)) : 40;
      const seed = seedState();
      s.ingredients = { ...seed.ingredients, wisp: 0, ...(s.ingredients && typeof s.ingredients === "object" ? s.ingredients : {}) };
      s.chaosEssence = Number.isFinite(s.chaosEssence) ? s.chaosEssence : 0;
      s.cursed = s.cursed === true;
      s.accessories = Array.isArray(s.accessories) ? s.accessories : [];
      s.studyLog = parsed && !(parsed.studyLog && typeof parsed.studyLog === "object") ? {} : s.studyLog;
      s.notes = Array.isArray(s.notes) ? s.notes : seed.notes;
    } catch { s = seedState(); }
    setState(s);
  }, []);
  useEffect(() => { if (state) localStorage.setItem(KEY, JSON.stringify(state)); }, [state]);
  const update = useCallback((fn: (s: GrimoireState) => GrimoireState) => setState((s) => (s ? fn(s) : s)), []);
  return [state, update] as const;
}
