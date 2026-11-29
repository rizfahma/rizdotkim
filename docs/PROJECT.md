# riz.kim: project map

The starting checkout was compared with the GitHub repository in Brave at commit `1b30225`. Cloudflare’s existing project `fahma` was confirmed to serve `riz.kim` and `fahma.pages.dev`.

See [EMDASH-PRODUCTION.md](EMDASH-PRODUCTION.md) for current publishing, bindings, deployment and rollback. The original checkout observations above describe the pre-migration baseline.

## Stack

- Astro 7.4.13, TypeScript, Vite and the Cloudflare adapter render cached public HTML on the `rizdotkim` Worker. EmDash 1.6.0 stores published posts in a dedicated D1 database; React is limited to the private editor.
- `src/content.config.ts` defines filesystem Content Layer collections with Zod validation. Explicit IDs retain the existing article paths.
- Sätteri renders Markdown. A build-time plugin lazy-loads remote frames and makes imported Markdown H1s into section headings beneath the page title.
- CSS is authored directly. Native buttons, inputs, selects, and disclosures provide the UI foundation. A small shared SVG sprite supplies icons.
- JetBrains Mono Latin subsets are self-hosted for headings and actual code, with the original OFL license retained. Sentient is self-hosted, unmodified under its bundled Fontshare license, for article prose. System text remains in navigation and controls.
- The site no longer needs Solid hydration, Fuse, Tailwind, external font stylesheets, or `astro-compress`.
- RSS uses `@astrojs/rss`; CMS-aware sitemap endpoints share published-content cache hints, with `https://riz.kim` as the canonical domain.
- The main Worker dispatches `/api/comments` and protected moderation routes to the existing D1/Turnstile handlers. `/api/loves` retains the Pages origin to preserve signed visitor identity.
- Wrangler 4.169.0 and generated binding types support local integration, schema migrations, and release configuration.

## Content

There are 58 blog entries from 2011–2026, in English and Indonesian. Subjects include daily life, books, travel, technology, work, education, family, and personal reflections. The original blog Markdown remains unchanged.

There are also two employment entries, two legal pages, and four inherited sample project entries. Three sample projects are drafts and are excluded from published routes and RSS. The remaining sample project still has its existing route; it is not promoted as real work on the homepage.

The privacy page was updated to describe guest comments, moderation, browser-local saved entries, analytics, and Cloudflare spam protection. No payment or newsletter functionality was invented.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Personal hero, newest entry, recent writing |
| `/blog/` | Searchable/filterable archive with 12-entry pagination |
| `/blog/<id>/` | Cached CMS article, copy link, previous/next/random entries, guest comments |
| `/search/` | Published title/summary/topic search |
| `/saved/` | Browser-local reading list |
| `/about/`, `/work/` | Personal introduction and employment content |
| `/projects/`, `/projects/<id>/` | Retained published project collection |
| `/legal/<id>/` | Legal documents |
| `/api/comments` | Approved-comment reads and moderated guest submissions |
| `/rss.xml`, `/robots.txt`, `/sitemap-index.xml` | Content discovery |
| Missing paths | Actual 404 response and recovery link |

Without JavaScript, the archive lists every published entry and articles remain readable. Unsupported filter/save controls are removed or explained. The header’s native disclosure menu still works.

## Browser scripts

- `archive.ts`: title/summary/topic filtering, year/topic selection, URL state, Back/Forward, empty state, pagination. No article bodies are serialized for hydration.
- `site.ts`: saved entries, copy-link actions, feedback, outside-click and Escape handling for the native menu.
- `reading.ts`: clipboard feedback and requestAnimationFrame-throttled reading progress.
- `commands.ts`: native dialog, Cmd/Ctrl+K keyboard shortcut, lazily fetched published search index, common navigation/copy/random actions.
- `public/artwork/mountain-guardian.webp` and `forest-guardian.webp`: monochrome dithered mythic illustrations behind page-opening text. These local static assets use no drawing runtime. See ARTWORK.md for prompts, export details, and payload sizes.
- `comments.ts`: lazy independent comment retrieval, safe DOM rendering, replies, form validation, and on-demand Turnstile.
- `analytics.ts`: preserves both existing analytics integrations, loads them after the main page’s load event plus an idle delay, and honors Do Not Track.

## Server and storage

`functions/api/comments.ts` validates requests, verifies Turnstile server-side, applies durable rate/replay protection, and writes pending comments. Public responses contain only approved comments. Preview and production have separate D1 databases; local test storage is separate again. `scripts/moderate-comments.mjs` uses the owner’s existing Cloudflare login for review and approval. See [COMMENTS.md](COMMENTS.md).

`wrangler.jsonc` is based on a downloaded copy of the existing Pages configuration. `_headers` sets targeted security and caching rules. Only hashed Astro assets receive year-long immutable caching; stable public filenames revalidate. `_routes.json` excludes reading traffic from the comment Function. `_redirects` contains no self-redirect or homepage-to-font rule.

## Separate legacy service

`workers/chat-relay/` is an older Telegram/KV/WebSocket Worker. It is not called or deployed by the current site. A direct Telegram link remains in the footer; the chat menu item was removed. Its mutable global connection/rate-limit maps and conversation authorization need a separate review before reconnecting an on-site relay.

A bot credential and administrator identifier were removed from its old README. That does not remove Git history or rotate the credential. The owner still needs to revoke/rotate the exposed bot credential. The main project’s audit does not cover that separate older package.

## Build and release

Use Node 22.23.4 or newer. `npm ci` and `npm run build` run Astro checks, Function type checks, static generation, and build regression checks. Cloudflare publishes `dist`, with the repository’s `functions` directory providing the comment endpoint.

Database schemas and a dedicated Turnstile widget have been provisioned, and both Pages environment secrets are configured. The local full-function preview runs on port 4325. A production release publishes the tested static output and Pages Function together, then verifies the real-domain routing, search, and comment bindings.


## Owner admin and reactions

`src/pages/admin/` and `src/scripts/admin.ts` provide the mobile moderation interface. `functions/admin/[[path]].ts` protects the HTML, while `functions/api/admin/[[path]].ts` handles session checks, private pagination, moderation, and trusted author replies. Shared `server/admin-auth.ts` verifies Cloudflare Access signatures and the owner allowlist. Admin aliases and the API remain denied on noncanonical public hosts.

`functions/api/loves.ts` and `src/scripts/loves.ts` implement signed anonymous browser reactions using existing D1, an aggregate edge cache, and one lazy count fetch. `0002_loves_and_moderation.sql` adds counts/votes, trusted author marks, and owner action history. Public reading remains static. See COMMENTS.md for operating instructions and EMDASH-ASSESSMENT.md for the separate CMS decision.

`workers/comment-notifications` is the private email sender for pending comments. It uses a Pages service binding, the existing production D1 outbox, a restricted sender, and an owner-recipient secret. It is separate from the unused legacy chat relay.
