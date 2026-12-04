<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Game rules (damage, HP, titles, Essence) live as pure functions in `src/lib/grimoire.ts` so they stay testable; components only call them.
- App state persists to localStorage via `useGrimoire` (read in useEffect) — keeps SSR hydration-safe without a backend.
- `.kiro/` is part of the deliverable and must stay tracked in git.
- Monster stage selection and all progression actions remain pure functions in the game-rules module so every reward and threshold can be tested without rendering.
- Ambient owns playback UI while the audio module owns a single cancellable Web Audio graph; this prevents overlapping soundscapes and stale async starts.
- Monster portraits use CDN asset pointers, with arrival effects in global semantic-token CSS, to keep binaries out of git and motion accessible.
- Ingredients, curse, study log and notes rules also live in the game-rules module; components only render and dispatch them.
- Guardian calls and return flashes are transient route-level UI; timer callbacks expose active focus and tab returns without adding persisted fields or another penalty handler.
