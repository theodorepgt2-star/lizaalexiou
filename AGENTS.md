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
- Services/prices/durations live only in `src/lib/services.ts`; UI and server read from there so edits happen in one place.
- Slot rules live in `src/lib/availability.ts` (pure, tested); client and `requestBooking` server fn both use it so they never disagree.
- Double-booking is prevented by a Postgres exclusion constraint on active bookings; server maps error 23P01 to "slot taken".
- Bookings are inserted only by server functions (admin client); public visitors only get busy intervals, never personal data.
- Admin access = `user_roles` admin row, auto-assigned by an auth trigger for the owner's email.
- Sitemap URLs derive from required route-level `staticData.sitemap` decisions using `src/lib/sitemap.ts`; exclude admin subtrees to avoid advertising private pages.
- Consent uses the shared per-purpose module and early Consent Mode defaults; optional measurement never gates booking, and all pages expose privacy settings for withdrawal.
