# EmDash preview

This branch is an isolated trial at https://preview.riz.kim. Production https://riz.kim remains the existing Astro Pages deployment. Do not merge or deploy this branch to the production Pages project.

- Read: https://preview.riz.kim
- Write: https://preview.riz.kim/_emdash/admin/
- Moderate and reply: https://preview.riz.kim/admin/
- The owner approved sign-in activation. Saving the prepared Access app is waiting for a brief idle period in Brave; user tab changes interrupted the save. Until the app and its audience are verified, private routes return 403.

The reader design is retained. Buttons use silver surfaces, dark labels, a deeper silver hover, and the existing measured icon spacing. The dragon is replaced by an original winged hourglass engraving. See ARTWORK.md.

## Storage and isolation

The Worker `rizdotkim-emdash-preview` uses its own CMS D1 database, engagement D1 database, R2 bucket and session KV namespace. Its workers.dev URL and version preview URLs are disabled. No production notification service is bound. Preview comments do not email the production owner.

The 58 existing posts were converted to Portable Text. Original slugs, titles, summaries, dates, topics and content are retained, including two tables and three embedded frames. Original Markdown stays in the repository. The engagement database is a one-time snapshot; comments and love counts are not synchronized between production and preview. Trial edits and reactions stay here.

`seed/seed.json` is the full public-content import. `seed/structure.json` contains only schema and settings, and is the build-time seed so the Worker does not embed all legacy content. Database exports and credentials must remain ignored. Never seed users, credentials, or local development tokens into the deployed database.

## Writing from a phone

After owner sign-in is activated, open the writer link, choose Blog posts and create a Blog post. Enter Title, Summary and Post, then save the draft. Saving alone does not publish. Use Publish and confirm Publish now to make it visible in this preview. The top toolbar remains available on mobile. Use Show settings for the slug, author, scheduling and other publishing settings.

Keep an imported post's slug unchanged during the trial so existing comment and love keys continue to match it. Publishing new posts is supported by the existing comment and love APIs, without rebuilding a list of allowed post URLs.

The Comments menu goes to the existing moderation interface, which supports pending review, approval, rejection and owner replies. EmDash's separate comment storage is disabled for this collection.

## Validation completed

- `npm run build`: Astro check reported zero errors, warnings or hints.
- `npm run check:build`: isolated bindings, owner-guard routing, no production service binding, static reader pages and artwork budget.
- `npm run check:preview -- https://preview.riz.kim`: all 58 original article routes, one H1 per article, no React islands in reader HTML, search index, RSS, unknown-post 404 and anonymous private-route rejection.
- Compared all imported post fields and Portable Text with the source seed, allowing only generated block-key identities to differ.
- Compared comment, love-count, vote and moderation-audit snapshots exactly, without exposing guest content or identities in reports.
- Local mobile browser: created a draft, refreshed and reopened it, confirmed public 404, published it, refreshed and confirmed public 200 with the saved text.
- Eleven local integration checks: a new CMS post accepts loves, retries are idempotent, unlike works, guest comments stay pending, owner authentication is required, approve-and-reply works and cross-origin writes are rejected.
- Real browser reader interactions at desktop and 390/320px: silver controls, search, menu, article navigation and no horizontal overflow. Hero button SVG center matched the control center exactly. Hover changes color without moving the button.
- Axe checks on the deployed home, blog and article pages: zero WCAG A/AA violations reported.
- Preview runtime dependency audit: zero reported vulnerabilities.

The minified server bundle is about 2.7 MiB compressed; measured Worker startup was 40ms. The first uncached home request measured 3.7s TTFB before enabling D1 read replication; a subsequent edge hit measured 224ms and a warmed browser article navigation 53ms. These are spot measurements, not a mobile-network benchmark. D1 read replication is enabled for the preview CMS, with request-scoped sessions and coalescing. Public route caching uses Astro's Cloudflare provider and EmDash cache hints. Publishing invalidation still requires a real authenticated deployment check before considering a production migration.

## Development and deployment

Use Node >=22.23.4. This machine's current compatible runtime is `/opt/homebrew/opt/node@26/bin`.

```
npm ci
npm run build
npm run check:build
npm run dev -- --host 127.0.0.1 --port 4330
npm run check:preview
```

D1 local storage must be seeded separately. The documented native dev bypass only exists in development and must never be copied to the remote database. `emdash doctor --database output/cms-seeded.sqlite` checks the local import; an empty users table is intentional because production sign-in uses Access provisioning.

Deploy only with the preview configuration: `npm run deploy:preview`. Keep runtime secrets in Wrangler, not source. Do not apply the CMS migrations to the engagement binding. Native EmDash owns CMS schema upgrades; the `migrations/` directory belongs to the existing engagement database.

Before any production adoption, verify real owner sign-in, phone publishing and immediate cache invalidation on the deployed preview, then choose an ongoing backup and editing workflow. The trial makes phone writing easier, but adds a database-backed CMS runtime compared with the current static site. No production migration is implied by this branch.
