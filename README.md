# 🕯️ Grimoire of Focus

A dark, gothic-alchemical focus & study app built for **Kiroween**.

- **Cursed Hourglass** — customizable focus/break timer with progress ring, strict-focus tab-slip apparitions, a 5 Essence penalty and a generated ambient drone (Web Audio API).
- **Witch Warp** — fast violet-mist navigation between the main study sections, with optional synthesized sound cues.
- **Guardian call** — the current monthly helper calls for focus on active-ritual tab returns or navigation away, with a brief return flash and a dismissible six-second popup; section navigation never applies a penalty.
- **Procrastination Wraith** — add study quests; completing quests and rituals damages the Wraith. Defeat it to level up and earn titles.
- **Sealed Errors** — log mistakes (topic, what went wrong, takeaway), filter them, unseal them for Essence, export a Markdown report.

All state is stored in your browser's `localStorage`; sample data is seeded on first run.

## Setup
```bash
bun install      # or npm install
bun run dev      # http://localhost:8080
bunx vitest run  # tests
bun run build    # production build
```

## Structure
```
.kiro/            Kiro steering, specs and hooks
src/lib/          game rules, storage, ambient audio
src/components/   Hourglass, Wraith, Sealed Errors panels
src/routes/       TanStack Start routes
```

Stack: TanStack Start, React 19, Tailwind CSS v4.

## License
[MIT](./LICENSE)
