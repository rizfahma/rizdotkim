> Historical preview trial record. Production has since adopted EmDash; see [EMDASH-PRODUCTION.md](EMDASH-PRODUCTION.md) for the current architecture and release procedure.

# EmDash preview

This branch is an isolated trial at https://preview.riz.kim. Production https://riz.kim remains the existing Astro Pages deployment. Do not merge or deploy this branch to the production Pages project.

- Read: https://preview.riz.kim
- Write: https://preview.riz.kim/_emdash/admin/
- Moderate and reply: https://preview.riz.kim/admin/
- Owner-only editing is active for `rixfahma@gmail.com` and `rizqifahma@gmail.com`, using Cloudflare Access email codes and eight-hour sessions. The allowlist, session duration, HttpOnly cookie and SameSite=Lax setting were verified after reopening the saved app. A real owner sign-in and both CMS and moderation access were verified on the deployed preview. Existing Cloudflare SSO may sign the owner in without another code.

The reader design is retained. Buttons use silver surfaces, dark labels, a deeper silver hover, and the existing measured icon spacing. The hero uses an original cosmic tree-of-life engraving with branching roots, celestial wisps and dithered detail, exported as a 44,174-byte transparent WebP. See ARTWORK.md.

## Storage and isolation

The Worker `rizdotkim-emdash-preview` uses its own CMS D1 database, engagement D1 database, R2 bucket and session KV namespace. Its workers.dev URL and version preview URLs are disabled. No production notification service is bound. Preview comments do not email the production owner.

The 58 existing posts were converted to Portable Text. Original slugs, titles, summaries, dates, topics and content are retained, including two tables and three embedded frames. Original Markdown stays in the repository. The engagement database is a one-time snapshot; comments and love counts are not synchronized between production and preview. Trial edits and reactions stay here.

`seed/seed.json` is the full public-content import. `seed/structure.json` contains only schema and settings, and is the build-time seed so the Worker does not embed all legacy content. Database exports and credentials must remain ignored. Never seed users, credentials, or local development tokens into the deployed database.

## Writing from a phone

Open the writer link and sign in with either allowed owner email, then choose Blog posts and create a Blog post. Enter Title, Summary and Post, then save the draft. Saving alone does not publish. Use Publish and confirm Publish now to make it visible in this preview. The top toolbar remains available on mobile. Use Show settings for the slug, author, scheduling and other publishing settings.

Keep an imported post's slug unchanged during the trial so existing comment and love keys continue to match it. Publishing new posts is supported by the existing comment and love APIs, without rebuilding a list of allowed post URLs.

The Comments menu goes to the existing moderation interface, which supports pending review, approval, rejection and owner replies. EmDash's separate comment storage is disabled for this collection.

## Validation completed

- `npm run build`: Astro check reported zero errors, warnings or hints.
- `npm run check:build`: isolated bindings, owner-guard routing, no production service binding, static reader pages and artwork budget.
- `npm run check:preview -- https://preview.riz.kim`: all 58 original article routes, one H1 per article, no React islands in reader HTML, search index, RSS, unknown-post 404 and anonymous private-route rejection.
- Compared all imported post fields and Portable Text with the source seed, allowing only generated block-key identities to differ.
- Compared comment, love-count, vote and moderation-audit snapshots exactly, without exposing guest content or identities in reports.
- Deployed preview in Brave at an iPhone 16 viewport of 393 × 852 with Fast 4G emulation: wrote a new post, saved a draft, refreshed and verified title, summary and body persisted. Anonymous draft URL returned 404. Published with the real mobile control; public URL returned 200 with the saved text. The previously cached homepage immediately changed from 58 to 59 entries. Moved only this test post to recoverable Trash; its public URL returned 404 and the homepage immediately returned to 58 entries. This is browser device emulation, not a physical-phone test.
- The deployed moderation page recognized the signed-in owner and loaded its pending, approved and rejected counts.
- Local theme check under an emulated dark OS preference: a new editor session starts light, primary button text is dark on silver, the decorative blue gradient is removed, and the summary field is a compact 96px high.
- Eleven local integration checks: a new CMS post accepts loves, retries are idempotent, unlike works, guest comments stay pending, owner authentication is required, approve-and-reply works and cross-origin writes are rejected.
- Real browser reader interactions at desktop and 390/320px: silver controls, search, menu, article navigation and no horizontal overflow. Hero button SVG center matched the control center exactly. Hover changes color without moving the button.
- Axe checks on the deployed home, blog and article pages: zero WCAG A/AA violations reported.
- Preview runtime dependency audit: zero reported vulnerabilities.

The minified server bundle is about 2.7 MiB compressed; measured Worker startup was 40ms. The first uncached home request measured 3.7s TTFB before enabling D1 read replication; a subsequent edge hit measured 224ms and a warmed browser article navigation 53ms. These are spot measurements, not a mobile-network benchmark. D1 read replication is enabled for the preview CMS, with request-scoped sessions and coalescing. Public route caching uses Astro's Cloudflare provider and EmDash cache hints. Publish and Trash invalidation were verified against previously cached anonymous public pages during the real deployed mobile test.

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

Real owner sign-in, phone-sized publishing and immediate cache invalidation have passed on this preview. Before production adoption, confirm the experience on your physical phone and choose an ongoing backup and editing workflow. The trial makes phone writing easier, but adds a database-backed CMS runtime compared with the current static site. No production migration is implied by this branch.
