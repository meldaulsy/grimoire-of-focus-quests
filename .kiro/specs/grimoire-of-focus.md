# Spec — Grimoire of Focus

## 1. Cursed Hourglass (focus timer)
- Modes: `focus` (default 25 min) and `break` (default 5 min); both editable 1–120 min.
- Controls: start, pause, reset. Circular progress ring shows elapsed fraction.
- Quick presets: 1m, 15m, 25m, 45m, 60m apply to the selected mode; exact custom integer minutes supported (including 35m). Durations cannot change while running.
- On focus completion: Wraith takes **25 damage**, +10 Essence, switch to break.
- Strict focus (toggle): while a ritual runs, leaving the tab shows a warning banner and counts a "lapse"; resetting early asks for confirmation.
- Ambient modes: Off, Haunted Rain & Wind (filtered looping synthesized noise + wind modulation), Candlelit Crypt Drone (layered oscillators), Midnight Chimes / Pulse (modulated harmonic tones). Web Audio only; no external audio files. Resume AudioContext from user interaction, volume 0–100%, playing/muted/silent indicator, pause/play. Off and pause stop and disconnect all sound nodes. Saved mode never autoplays on reload.

## 2. Procrastination Wraith (quests + boss)
- Quests: add, complete, delete. Completing a quest deals **15 damage** and grants **15 Essence** once. Completed quests cannot repeatedly farm rewards.
- Wraith HP = `100 + (level - 1) * 50`. At 0 HP: level +1, title upgraded, +50 Essence, new wraith with full HP.
- Titles by level: Initiate, Apprentice, Adept, Alchemist, Magister, Archmage (cap).
- Alternate level progression: earned Essence from quests (+15), rituals (+10), and unsealed errors (+20) fills a 100-point level progress bar. Each 100 advances a level and refills monster HP. Defeat still advances a level and grants +50 Essence; defeat bonus does not count toward alternate progression and resets its progress before action Essence is added. Existing saved Essence is not retroactively counted.
- Monster stages: Level 1 Spectral Wraith; Level 2 Hollow Stalker; Level 3 Grim Gargoyle; Level 4 Shadow Lich; Level 5+ Abyssal Sovereign. Levels/HP continue growing after creature appearance caps.
- Show illustrated current creature, name, level, HP, Essence progress, and five unlocked/locked stage portraits. New creature triggers a colored glow flash and unique arrival: drifting wraith, lunging stalker, dropping/slamming gargoyle, rotating arcane lich summon, rising sovereign. Respect reduced motion.

## 3. Sealed Errors (mistake log)
- Entry: topic, what went wrong, fix/takeaway, createdAt, unsealed flag.
- Filter: all / sealed / unsealed + text search.
- Unsealing grants **+20 Essence** (once per entry).
- Export: downloads a Markdown report of all entries grouped by status.

## 4. Potion Cauldron
- Ingredients: Moonpetal (quest), Ashroot (ritual), Star Salt (unseal), Spirit Wisp (tombstone recall).
- Pick 2 and Brew. Harmonies: Moonpetal+Star Salt, Ashroot+Wisp, Moonpetal+Wisp → emerald/violet burst, next guardian accessory, clears cobweb curse, **20 bonus damage**.
- Any other pair → smoky chaos, **+5 Chaos Essence**. Brewing plays a Web Audio cue.

## 5. Whispering Tombstones & Tab-Slip Curse
- Notes (title + content). Clicking one opens a spirit dialog that blanks the longest word as a recall question. Correct answer: +1 Spirit Wisp, +10 Essence, once per note per day.
- During a strict ritual, leaving the tab or abandoning early curses: cobwebs at screen edges, guardian scolds, and monster heals **10 HP** (capped). A tab slip additionally deducts **5 Essence** (never below zero); abandoning early keeps the existing Essence behavior. Cleared by completing a ritual or a harmonious brew.
- Returning after a tab slip triggers a brief witch-wraith apparition and an accessible warning with the exact Essence/HP changes. Witch Warp navigation scrolls to main sections through a fast violet-mist effect. Both cues respect reduced motion; their synthesized sounds play only while ambient audio is active.

## 6. Monthly Companion (Ayın Muhafızı)
- One guardian per month; level = 1 + floor(month minutes / 60); progress bar to next level with glow on level-up. Shows worn accessories.
- Completed rituals log minutes per day. Daily calendar heatmap for the current month and 12-month totals; the highest month gets a crown badge.
- During active focus, returning from a hidden tab summons the current monthly guardian as a floating ghost call and briefly flashes/scrolls back to the Hourglass. Navigation to other study sections summons the same call without interrupting the chosen destination; its return action warps back to focus. The call expires after six seconds or can be dismissed. Idle, paused and break sessions do not summon it. Strict mode alone controls tab penalties; the call adds no persisted fields and remains visible with reduced motion.

## Persistence rules
- All state lives in `localStorage` under key `grimoire-of-focus:v1` as one JSON object.
- Read only after hydration (in `useEffect`) to avoid SSR mismatch; write on every change.
- Missing/corrupt data falls back to seeded sample state.
- Timer running state is NOT persisted (only durations and settings).
- Persist evolutionXp, ambientMode and ambientVolume alongside existing state. Older saves receive safe defaults without losing quests, errors, levels or Essence. Audio playing state is not persisted.
- Persist ingredients, chaosEssence, cursed, accessories, studyLog and notes. Older saves get empty study history and default notes/ingredients.
