# Spec — Grimoire of Focus

## 1. Cursed Hourglass (focus timer)
- Modes: `focus` (default 25 min) and `break` (default 5 min); both editable 1–120 min.
- Controls: start, pause, reset. Circular progress ring shows elapsed fraction.
- On focus completion: Wraith takes **25 damage**, +10 Essence, switch to break.
- Strict focus (toggle): while a ritual runs, leaving the tab shows a warning banner and counts a "lapse"; resetting early asks for confirmation.
- Ambient sound toggle: generated drone via Web Audio API (no audio files).

## 2. Procrastination Wraith (quests + boss)
- Quests: add, complete, delete. Completing a quest deals **15 damage**.
- Wraith HP = `100 + (level - 1) * 50`. At 0 HP: level +1, title upgraded, +50 Essence, new wraith with full HP.
- Titles by level: Initiate, Apprentice, Adept, Alchemist, Magister, Archmage (cap).

## 3. Sealed Errors (mistake log)
- Entry: topic, what went wrong, fix/takeaway, createdAt, unsealed flag.
- Filter: all / sealed / unsealed + text search.
- Unsealing grants **+20 Essence** (once per entry).
- Export: downloads a Markdown report of all entries grouped by status.

## Persistence rules
- All state lives in `localStorage` under key `grimoire-of-focus:v1` as one JSON object.
- Read only after hydration (in `useEffect`) to avoid SSR mismatch; write on every change.
- Missing/corrupt data falls back to seeded sample state.
- Timer running state is NOT persisted (only durations and settings).
