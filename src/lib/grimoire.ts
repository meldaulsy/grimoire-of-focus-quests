export type Quest = { id: string; title: string; done: boolean };
export type SealedError = {
  id: string; topic: string; wrong: string; fix: string; createdAt: string; unsealed: boolean;
};
export type GrimoireState = {
  level: number; hp: number; essence: number; rituals: number; evolutionXp: number;
  ambientMode: AmbientMode; ambientVolume: number;
  focusMin: number; breakMin: number; strict: boolean;
  quests: Quest[]; errors: SealedError[];
  ingredients: Record<Ingredient, number>; chaosEssence: number; cursed: boolean; accessories: string[];
  studyLog: Record<string, number>; notes: TombstoneNote[];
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
  return addIngredient(earnEssence(dealDamage({ ...s, quests: s.quests.map((q) => q.id === id ? { ...q, done: true } : q) }, QUEST_DAMAGE), QUEST_DAMAGE), "moonpetal");
}

export function completeRitual(s: GrimoireState, minutes = s.focusMin, day?: string): GrimoireState {
  const done = addIngredient(earnEssence(dealDamage({ ...s, rituals: s.rituals + 1, cursed: false }, RITUAL_DAMAGE), RITUAL_ESSENCE), "ashroot");
  return day ? logStudy(done, minutes, day) : logStudy(done, minutes);
}

export function unsealError(s: GrimoireState, id: string): GrimoireState {
  const error = s.errors.find((e) => e.id === id);
  if (!error || error.unsealed) return s;
  return addIngredient(earnEssence({ ...s, errors: s.errors.map((e) => e.id === id ? { ...e, unsealed: true } : e) }, UNSEAL_ESSENCE), "starsalt");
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

function seedLog() {
  const log: Record<string, number> = {}; const d = new Date();
  [1, 2, 4].forEach((ago, i) => { const x = new Date(d); x.setDate(d.getDate() - ago); log[dayKey(x)] = [25, 50, 45][i] ?? 25; });
  const prev = new Date(d.getFullYear(), d.getMonth() - 1, 12); log[dayKey(prev)] = 180;
  return log;
}

export function seedState(): GrimoireState {
  const now = new Date().toISOString();
  return {
    level: 1, hp: 70, essence: 40, rituals: 1, evolutionXp: 0, ambientMode: "off", ambientVolume: 40, focusMin: 25, breakMin: 5, strict: true,
    quests: [
      { id: uid(), title: "Read chapter 4: Organic reactions", done: false },
      { id: uid(), title: "Solve 10 calculus integrals", done: false },
      { id: uid(), title: "Review flashcards — Latin verbs", done: true },
    ],
    ingredients: { moonpetal: 1, ashroot: 1, starsalt: 1, wisp: 0 }, chaosEssence: 0, cursed: false, accessories: [],
    studyLog: seedLog(),
    notes: [
      { id: uid(), title: "Mitochondria", content: "Mitochondria produce ATP through cellular respiration." },
      { id: uid(), title: "Latin", content: "Amare means to love in Latin." },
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

// ---- Cauldron, curses, tombstone spirits and monthly companion ----
export type Ingredient = "moonpetal" | "ashroot" | "starsalt" | "wisp";
export const INGREDIENTS: Record<Ingredient, { name: string; from: string }> = {
  moonpetal: { name: "Moonpetal", from: "quests" },
  ashroot: { name: "Ashroot", from: "rituals" },
  starsalt: { name: "Star Salt", from: "unsealed errors" },
  wisp: { name: "Spirit Wisp", from: "tombstone recalls" },
};
export type TombstoneNote = { id: string; title: string; content: string; lastRecalled?: string };
export const HARMONIES: Array<[Ingredient, Ingredient]> = [["moonpetal", "starsalt"], ["ashroot", "wisp"], ["moonpetal", "wisp"]];
export const ACCESSORIES = ["Bat-wing ribbon", "Candle crown", "Violet aura", "Tiny pumpkin lantern", "Emerald halo", "Moth cloak"];
export const BREW_DAMAGE = 20;
export const CHAOS_ESSENCE = 5;
export const SLIP_HEAL = 10;
export const SLIP_ESSENCE = 10;
export const RECALL_ESSENCE = 10;
export const GUARDIANS = ["Frostbat", "Hearth Ghoul", "Thaw Imp", "Rainwisp", "Bloom Banshee", "Sunmoth", "Ember Owl", "Harvest Cat", "Lantern Fox", "Pumpkin Wraithling", "Mist Raven", "Yule Specter"];

export const isHarmonious = (a: Ingredient, b: Ingredient) => HARMONIES.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
export const addIngredient = (s: GrimoireState, k: Ingredient, n = 1): GrimoireState => ({ ...s, ingredients: { ...s.ingredients, [k]: (s.ingredients[k] ?? 0) + n } });

export function brew(s: GrimoireState, a: Ingredient, b: Ingredient): { state: GrimoireState; harmonious: boolean; accessory?: string } | null {
  const need = { ...s.ingredients };
  need[a] -= 1; need[b] -= 1;
  if (need[a] < 0 || need[b] < 0) return null;
  const base = { ...s, ingredients: need };
  if (!isHarmonious(a, b)) return { state: { ...base, chaosEssence: s.chaosEssence + CHAOS_ESSENCE }, harmonious: false };
  const accessory = ACCESSORIES.find((x) => !s.accessories.includes(x));
  const next = dealDamage({ ...base, cursed: false, accessories: accessory ? [...s.accessories, accessory] : s.accessories }, BREW_DAMAGE);
  return accessory ? { state: next, harmonious: true, accessory } : { state: next, harmonious: true };
}

/** Abandoning a ritual retains the original curse and capped monster healing. */
export const focusSlip = (s: GrimoireState): GrimoireState => ({
  ...s,
  cursed: true,
  hp: Math.min(maxHp(s.level), s.hp + SLIP_HEAL),
});

/** A visibilitychange tab slip additionally costs Essence, never below zero. */
export const tabSlip = (s: GrimoireState): GrimoireState => ({
  ...focusSlip(s),
  essence: Math.max(0, s.essence - SLIP_ESSENCE),
});

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const logStudy = (s: GrimoireState, minutes: number, day = dayKey()): GrimoireState => ({ ...s, studyLog: { ...s.studyLog, [day]: (s.studyLog[day] ?? 0) + minutes } });
export function monthTotals(log: Record<string, number>) {
  const t: Record<string, number> = {};
  for (const [d, m] of Object.entries(log)) { const k = d.slice(0, 7); t[k] = (t[k] ?? 0) + m; }
  return t;
}
export function bestMonth(log: Record<string, number>): string | null {
  let best: string | null = null, max = 0;
  for (const [k, m] of Object.entries(monthTotals(log))) if (m > max) { max = m; best = k; }
  return best;
}
export const companionLevel = (minutes: number) => Math.floor(minutes / 60) + 1;

export function recallQuestion(note: TombstoneNote) {
  const words = note.content.match(/[\p{L}\p{N}]{4,}/gu) ?? [];
  const answer = [...words].sort((a, b) => b.length - a.length)[0];
  if (!answer) return { question: `What do you remember about “${note.title}”?`, answer: null };
  const blanked = note.content.replace(answer, "_____");
  return { question: `The spirit whispers: “${blanked}” — which word is missing?`, answer };
}
export function recallNote(s: GrimoireState, id: string, day = dayKey()): GrimoireState {
  const note = s.notes.find((n) => n.id === id);
  if (!note || note.lastRecalled === day) return s;
  return earnEssence(addIngredient({ ...s, notes: s.notes.map((n) => n.id === id ? { ...n, lastRecalled: day } : n) }, "wisp"), RECALL_ESSENCE);
}
