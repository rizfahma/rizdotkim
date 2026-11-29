# riz.kim

Rizqi Fahma’s personal journal. Astro builds the reading pages as static HTML for Cloudflare Pages. Small Pages Functions handle moderated guest comments, anonymous loves, and the protected mobile owner admin. Reading pages remain static.

Use Node 22.23.4 or newer.

```sh
npm ci
npm run dev
```

Build and preview the static reading pages:

```sh
npm run build
npm run preview
```

For a local preview that also supports comments:

```sh
cp .dev.vars.example .dev.vars
npx wrangler d1 migrations apply COMMENTS_DB --local
npm run build
npm run comments:local
```

The example uses Cloudflare’s public dummy Turnstile keys. The server accepts that test configuration only on loopback hosts; it cannot authorize a production comment. Production and preview use separate remote databases and a dedicated Turnstile widget. See the comments guide before deploying.

- [Project map](docs/PROJECT.md)
- [Guest comments and moderation](docs/COMMENTS.md)
- [EmDash assessment](docs/EMDASH-ASSESSMENT.md)
- [Performance findings](PERFORMANCE.md)
- [Artwork and generation prompts](docs/ARTWORK.md)
- [Design review](docs/DESIGN-REVIEW.md)

Cloudflare Pages builds with `npm run build` and publishes `dist`. There is no rendering Worker on the article request path. Original writing lives in `src/content/blog`; headings use self-hosted JetBrains Mono ExtraBold Latin subsets under the bundled OFL license. Article prose uses unmodified Sentient webfonts under the bundled Fontshare license. The build provisions these unmodified reading fonts from the official Fontshare CDN with pinned SHA-256 checks; vendor binaries are excluded from the source repository. The native Cmd/Ctrl+K dialog fetches a small published-entry index only when opened.

Pending-comment email alerts run through the private `workers/comment-notifications` Worker after the reader’s submission is saved. The admin includes a protected test-email action.

The older `workers/chat-relay` remains a separate, unused service. It is not deployed by this project’s build.
