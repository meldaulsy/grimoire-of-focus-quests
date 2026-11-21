import { describe, expect, it } from "vitest";
import { dealDamage, maxHp, seedState, titleFor, QUEST_DAMAGE, completeQuest, completeRitual, unsealError, earnEssence, monsterFor, durationMinutes } from "./grimoire";

describe("wraith rules", () => {
  it("HP grows 50 per level", () => { expect(maxHp(1)).toBe(100); expect(maxHp(3)).toBe(200); });
  it("quest deals 15 damage", () => { expect(dealDamage({ ...seedState(), hp: 70 }, QUEST_DAMAGE).hp).toBe(55); });
  it("defeat levels up, refills HP and grants 50 essence", () => {
    const s = dealDamage({ ...seedState(), level: 1, hp: 10, essence: 0 }, 25);
    expect(s.level).toBe(2); expect(s.hp).toBe(150); expect(s.essence).toBe(50);
  });
  it("titles", () => { expect(titleFor(1)).toBe("Initiate"); expect(titleFor(99)).toBe("Archmage"); });
});

describe("Kiroween progression", () => {
  it("evolves through five distinct monsters and caps the creature at level 5", () => {
    expect([1,2,3,4,5].map((l) => monsterFor(l).name)).toEqual(["Spectral Wraith", "Hollow Stalker", "Grim Gargoyle", "Shadow Lich", "Abyssal Sovereign"]);
    expect(monsterFor(9).name).toBe("Abyssal Sovereign");
  });
  it("100 earned essence advances a level and refills HP", () => {
    const result = earnEssence({ ...seedState(), evolutionXp: 80 }, 20);
    expect(result.level).toBe(2); expect(result.hp).toBe(150); expect(result.evolutionXp).toBe(0);
  });
  it("a quest grants 15 progress once, while retaining 15 damage", () => {
    const s = seedState(); const quest = s.quests[0]; if (!quest) throw new Error("Missing seed quest");
    const result = completeQuest(s, quest.id);
    expect(result.hp).toBe(55); expect(result.evolutionXp).toBe(15); expect(result.essence).toBe(55);
    expect(completeQuest(result, quest.id)).toBe(result);
  });
  it("a ritual deals 25 damage, grants 10 essence and increments rituals", () => {
    const result = completeRitual(seedState());
    expect(result.hp).toBe(45); expect(result.essence).toBe(50); expect(result.rituals).toBe(2); expect(result.evolutionXp).toBe(10);
  });
  it("unsealing grants 20 essence and progression only once", () => {
    const s = seedState(); const error = s.errors[0]; if (!error) throw new Error("Missing seed error");
    const result = unsealError(s, error.id);
    expect(result.essence).toBe(60); expect(result.evolutionXp).toBe(20); expect(unsealError(result, error.id)).toBe(result);
  });
  it("accepts exact custom minutes and clamps to 1–120", () => {
    expect(durationMinutes(1)).toBe(1); expect(durationMinutes(35)).toBe(35);
    expect(durationMinutes(0)).toBe(1); expect(durationMinutes(121)).toBe(120);
  });
});
