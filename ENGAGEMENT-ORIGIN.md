# Retained reaction origin

The `fahma` Pages project is retained behind the `rizdotkim` Worker route on riz.kim. Only `/api/loves` is forwarded to this origin. This keeps the existing production LOVE_SECRET and signed visitor cookies in place. Both runtimes bind the same production engagement D1 database; counts and votes are never copied or reset.

This branch extends reaction validation to the production EmDash DB, so newly published phone posts accept reactions. Its static reader files are an emergency fallback, not the current public site. Main contains the EmDash application.

Pages automatic Git deployments are disabled for both production and preview. Its production branch is `codex/engagement-origin`. Deploy this backend explicitly from this branch with a supported Node runtime:

```
npm ci
npm run build
npx wrangler pages deploy dist --project-name fahma --branch codex/engagement-origin
```

Keep the existing Pages LOVE_SECRET, COMMENTS_DB and the production CMS DB binding. Never extract or rotate the love signer as part of a CMS deployment. See main's docs/EMDASH-PRODUCTION.md for the route and rollback procedure.
