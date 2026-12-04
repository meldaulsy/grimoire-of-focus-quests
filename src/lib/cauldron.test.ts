import { describe, expect, it } from "vitest";
import { bestMonth, brew, completeRitual, focusSlip, tabSlip, recallNote, recallQuestion, seedState, maxHp } from "./grimoire";

const base = () => ({ ...seedState(), hp: 70, cursed: true, ingredients: { moonpetal: 1, ashroot: 1, starsalt: 1, wisp: 1 }, chaosEssence: 0, accessories: [] });
describe("cauldron and curses", () => {
  it("harmonious brew clears curse, deals 20 damage, unlocks an accessory", () => {
    const r = brew(base(), "moonpetal", "starsalt");
    expect(r?.harmonious).toBe(true); expect(r?.state.hp).toBe(50); expect(r?.state.cursed).toBe(false); expect(r?.state.accessories).toHaveLength(1);
  });
  it("chaotic brew gives 5 chaos essence", () => {
    const r = brew(base(), "moonpetal", "ashroot");
    expect(r?.harmonious).toBe(false); expect(r?.state.chaosEssence).toBe(5); expect(r?.state.ingredients.moonpetal).toBe(0);
  });
  it("cannot brew without ingredients", () => { expect(brew(base(), "wisp", "wisp")).toBeNull(); });
  it("tab slip costs exactly 5 essence", () => {
    expect(tabSlip({ ...seedState(), essence: 40 }).essence).toBe(35);
  });
  it("tab slip curses and heals monster 10, capped", () => {
    const slipped = tabSlip({ ...seedState(), hp: 70, essence: 40, cursed: false });
    expect(slipped.hp).toBe(80); expect(slipped.cursed).toBe(true);
    expect(tabSlip({ ...seedState(), hp: maxHp(1) }).hp).toBe(100);
  });
  it("tab slip essence never drops below zero", () => {
    expect(tabSlip({ ...seedState(), essence: 2 }).essence).toBe(0);
  });
  it("abandoning a ritual keeps the original essence balance", () => {
    expect(focusSlip({ ...seedState(), essence: 40 }).essence).toBe(40);
  });
  it("tab slip preserves all unrelated saved data", () => {
    const before = seedState();
    const after = tabSlip(before);
    expect(after).toEqual({ ...before, hp: 80, essence: 35, cursed: true });
    expect(after.notes).toBe(before.notes);
    expect(after.errors).toBe(before.errors);
    expect(after.ingredients).toBe(before.ingredients);
    expect(after.studyLog).toBe(before.studyLog);
  });
  it("ritual logs study minutes and lifts curse", () => {
    const s = completeRitual({ ...seedState(), cursed: true, studyLog: {} }, 25, "2026-10-05");
    expect(s.studyLog["2026-10-05"]).toBe(25); expect(s.cursed).toBe(false);
  });
  it("best month is highest total", () => { expect(bestMonth({ "2026-09-01": 100, "2026-10-01": 60, "2026-10-02": 60 })).toBe("2026-10"); });
  it("recall quiz blanks a word and rewards once per day", () => {
    const note = { id: "n", title: "Bio", content: "Mitochondria make ATP" };
    expect(recallQuestion(note).answer).toBe("Mitochondria");
    const s = { ...seedState(), notes: [note], ingredients: { moonpetal: 0, ashroot: 0, starsalt: 0, wisp: 0 } };
    const r = recallNote(s, "n", "2026-11-22");
    expect(r.ingredients.wisp).toBe(1); expect(recallNote(r, "n", "2026-11-22")).toBe(r);
  });
});
