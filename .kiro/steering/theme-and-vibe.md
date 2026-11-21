# Theme & Vibe — Grimoire of Focus

## Palette (oklch tokens in `src/styles.css`)
| Token | Role | Value |
|---|---|---|
| `--background` | Obsidian void | `oklch(0.13 0.02 280)` |
| `--card` | Midnight vellum | `oklch(0.18 0.03 280)` |
| `--primary` | Arcane violet | `oklch(0.68 0.17 300)` |
| `--accent` | Moon silver | `oklch(0.85 0.02 270)` |
| `--ember` | Ember (HP / warnings) | `oklch(0.65 0.2 25)` |
| `--elixir` | Elixir (mastery / XP) | `oklch(0.75 0.13 165)` |

Never hardcode colors in components — always use the semantic tokens.

## Typography
- Display: **Cinzel** (headings, titles, numbers on the hourglass).
- Body: **Cormorant Garamond** for flavour text, **IBM Plex Sans** for UI and readable content.

## Tone
Ominous but encouraging. The student is an apprentice alchemist; procrastination is a wraith, mistakes are sealed runes waiting to be broken. Short lines, no walls of text.

## Terminology rules
| Plain term | Grimoire term |
|---|---|
| Timer | Cursed Hourglass |
| Focus session | Ritual |
| Break | Respite |
| Task | Quest |
| Boss | Procrastination Wraith |
| Mistake log | Sealed Errors |
| Mastered | Unsealed |
| XP | Essence |

Use the plain term in `aria-label`s alongside the flavour term for accessibility.

## Motion
Subtle only: slow glow pulses, gentle shake on damage, fade-ins. Respect `prefers-reduced-motion`.
