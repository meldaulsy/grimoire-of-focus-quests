import { describe, expect, it } from "vitest";
import { dealDamage, maxHp, seedState, titleFor, QUEST_DAMAGE } from "./grimoire";

describe("wraith rules", () => {
  it("HP grows 50 per level", () => { expect(maxHp(1)).toBe(100); expect(maxHp(3)).toBe(200); });
  it("quest deals 15 damage", () => { expect(dealDamage({ ...seedState(), hp: 70 }, QUEST_DAMAGE).hp).toBe(55); });
  it("defeat levels up, refills HP and grants 50 essence", () => {
    const s = dealDamage({ ...seedState(), level: 1, hp: 10, essence: 0 }, 25);
    expect(s.level).toBe(2); expect(s.hp).toBe(150); expect(s.essence).toBe(50);
  });
  it("titles", () => { expect(titleFor(1)).toBe("Initiate"); expect(titleFor(99)).toBe("Archmage"); });
});
