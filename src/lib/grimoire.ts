export type Quest = { id: string; title: string; done: boolean };
export type SealedError = {
  id: string; topic: string; wrong: string; fix: string; createdAt: string; unsealed: boolean;
};
export type GrimoireState = {
  level: number; hp: number; essence: number; rituals: number; evolutionXp: number;
  ambientMode: AmbientMode; ambientVolume: number;
  focusMin: number; breakMin: number; strict: boolean;
  quests: Quest[]; errors: SealedError[];
};

export const QUEST_DAMAGE = 15;
export const RITUAL_DAMAGE = 25;
export const RITUAL_ESSENCE = 10;
export const DEFEAT_ESSENCE = 50;
export const UNSEAL_ESSENCE = 20;
export const EVOLUTION_XP = 100;
export type AmbientMode = "off" | "rain" | "crypt" | "chimes";
export const MONSTERS = [
  { name: "Spectral Wraith", key: "wraith", epithet: "The first shadow of distraction" },
  { name: "Hollow Stalker", key: "stalker", epithet: "It waits between unfinished pages" },
  { name: "Grim Gargoyle", key: "gargoyle", epithet: "A sentinel of forgotten ambitions" },
  { name: "Shadow Lich", key: "lich", epithet: "Keeper of a thousand lost hours" },
  { name: "Abyssal Sovereign", key: "sovereign", epithet: "The throne beyond the final veil" },
] as const;
export const monsterFor = (level: number) => MONSTERS[Math.min(Math.max(level, 1), MONSTERS.length) - 1] ?? MONSTERS[0];
export const durationMinutes = (value: number) => Math.min(120, Math.max(1, Math.round(value) || 1));

export function earnEssence(s: GrimoireState, amount: number): GrimoireState {
  const progress = s.evolutionXp + amount;
  if (progress < EVOLUTION_XP) return { ...s, essence: s.essence + amount, evolutionXp: progress };
  const level = s.level + Math.floor(progress / EVOLUTION_XP);
  return { ...s, level, hp: maxHp(level), essence: s.essence + amount, evolutionXp: progress % EVOLUTION_XP };
}

export function completeQuest(s: GrimoireState, id: string): GrimoireState {
  const quest = s.quests.find((q) => q.id === id);
  if (!quest || quest.done) return s;
  return earnEssence(dealDamage({ ...s, quests: s.quests.map((q) => q.id === id ? { ...q, done: true } : q) }, QUEST_DAMAGE), QUEST_DAMAGE);
}

export function completeRitual(s: GrimoireState): GrimoireState {
  return earnEssence(dealDamage({ ...s, rituals: s.rituals + 1 }, RITUAL_DAMAGE), RITUAL_ESSENCE);
}

export function unsealError(s: GrimoireState, id: string): GrimoireState {
  const error = s.errors.find((e) => e.id === id);
  if (!error || error.unsealed) return s;
  return earnEssence({ ...s, errors: s.errors.map((e) => e.id === id ? { ...e, unsealed: true } : e) }, UNSEAL_ESSENCE);
}
export const TITLES = ["Initiate", "Apprentice", "Adept", "Alchemist", "Magister", "Archmage"];

export const maxHp = (level: number) => 100 + (level - 1) * 50;
export const titleFor = (level: number) => TITLES[Math.min(level, TITLES.length) - 1] ?? "Archmage";

export function dealDamage(s: GrimoireState, dmg: number): GrimoireState {
  const hp = s.hp - dmg;
  if (hp > 0) return { ...s, hp };
  const level = s.level + 1;
  return { ...s, level, hp: maxHp(level), essence: s.essence + DEFEAT_ESSENCE, evolutionXp: 0 };
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function seedState(): GrimoireState {
  const now = new Date().toISOString();
  return {
    level: 1, hp: 70, essence: 40, rituals: 1, evolutionXp: 0, ambientMode: "off", ambientVolume: 40, focusMin: 25, breakMin: 5, strict: true,
    quests: [
      { id: uid(), title: "Read chapter 4: Organic reactions", done: false },
      { id: uid(), title: "Solve 10 calculus integrals", done: false },
      { id: uid(), title: "Review flashcards — Latin verbs", done: true },
    ],
    errors: [
      { id: uid(), topic: "Integration by parts", wrong: "Picked dv as the harder function.", fix: "Use LIATE to choose u.", createdAt: now, unsealed: false },
      { id: uid(), topic: "SN1 vs SN2", wrong: "Assumed tertiary carbons favour SN2.", fix: "Steric hindrance → tertiary favours SN1.", createdAt: now, unsealed: true },
    ],
  };
}

export function exportReport(errors: SealedError[]): string {
  const block = (list: SealedError[]) =>
    list.map((e) => `### ${e.topic}\n- **What went wrong:** ${e.wrong}\n- **Takeaway:** ${e.fix}\n- _Logged ${e.createdAt.slice(0, 10)}_\n`).join("\n") || "_None_\n";
  return `# Grimoire of Focus — Sealed Errors Report\n\n## Still sealed\n\n${block(errors.filter((e) => !e.unsealed))}\n## Unsealed (mastered)\n\n${block(errors.filter((e) => e.unsealed))}`;
}
