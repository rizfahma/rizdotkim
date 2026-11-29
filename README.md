# riz.kim

Rizqi Fahma’s personal blog. Astro and EmDash run on Cloudflare Workers, with cached public reading pages and owner-only mobile publishing. Production is https://riz.kim; write at https://riz.kim/_emdash/admin/ and moderate guest comments at https://riz.kim/admin/.

Use Node 22.23.4 or newer.

```sh
npm ci
npm run dev
```

Build and verify the production Worker:

```sh
npm run build
npm run check:build
```

For local comments and moderation fixtures:

```sh
cp .dev.vars.example .dev.vars
npx wrangler d1 migrations apply COMMENTS_DB --local
npm run build
npm run admin:local-setup
npm run dev
```

The example uses Cloudflare’s public dummy Turnstile keys. The server accepts that test configuration only on loopback hosts; it cannot authorize a production comment. Production and preview use separate remote databases and a dedicated Turnstile widget. See the comments guide before deploying.

- [Project map](docs/PROJECT.md)
- [Production EmDash architecture and deployment](docs/EMDASH-PRODUCTION.md)
- [Guest comments and moderation](docs/COMMENTS.md)
- [EmDash assessment](docs/EMDASH-ASSESSMENT.md)
- [Performance findings](PERFORMANCE.md)
- [Artwork and generation prompts](docs/ARTWORK.md)
- [Design review](docs/DESIGN-REVIEW.md)

EmDash's production D1 database is the source for published blog posts; original Markdown is retained in `src/content/blog`. Public pages do not hydrate React. The native Cmd/Ctrl+K dialog loads the published-entry index only when opened. Headings retain self-hosted JetBrains Mono ExtraBold; article prose retains Sentient, provisioned from the official CDN with pinned checksums and the bundled licenses.

Deploy the main Worker with `npm run deploy:production`. The isolated trial uses `npm run deploy:preview`. The old `fahma` Pages project is retained only as the reaction origin, with Git auto-deploy disabled; its signing secret and the live comments/loves database stay in place. Never deploy the EmDash build to Pages. See the production guide before changing either runtime or database.

Pending-comment email alerts run through the private `workers/comment-notifications` Worker after the reader’s submission is saved. The admin includes a protected test-email action.

The older `workers/chat-relay` remains a separate, unused service. It is not deployed by this project’s build.
