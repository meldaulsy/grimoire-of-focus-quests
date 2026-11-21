# 🕯️ Grimoire of Focus

A dark, gothic-alchemical focus & study app built for **Kiroween**.

- **Cursed Hourglass** — customizable focus/break timer with progress ring, strict-focus warnings and a generated ambient drone (Web Audio API).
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
