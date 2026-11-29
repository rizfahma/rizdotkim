# Guest comments

Comments use the existing Cloudflare platform rather than requiring readers to join GitHub or creating a separate comment-provider account. The production EmDash Worker retains these handlers and the same live engagement database. Public pages use content-aware caching. Only loves forward to the retained Pages origin so existing signed visitor cookies keep working. See [EMDASH-PRODUCTION.md](EMDASH-PRODUCTION.md).

## Reader experience

- No account or email address is required. A reader supplies a display name and plain-text comment.
- Comments load when the reader approaches the section. Turnstile loads only after the reader interacts with the form.
- New submissions are saved as `pending`. The success message explicitly says they will appear after review.
- Readers can reply to an approved comment. The reply retains a reference to the original parent and author.
- Names and comment bodies are inserted with `textContent`, not HTML. A comment that contains markup remains literal text.
- Input remains in the form when a request fails. Error feedback, retry, expired verification, and an unavailable service have explicit states.
- Earlier GitHub discussions remain linked. No WordPress export was supplied or imported.

## Cloudflare configuration

The project is `fahma`, serving `riz.kim` and `fahma.pages.dev`. The Wrangler configuration was based on the existing Pages project settings before adding comments.

| Environment | D1 database | Secret store |
| --- | --- | --- |
| Production | `rizdotkim-comments` | `fahma` production `TURNSTILE_SECRET` |
| Preview | `rizdotkim-comments-preview` | `fahma` preview `TURNSTILE_SECRET` |
| Local | Local D1 storage under `.wrangler/state` | Ignored `.dev.vars`, using official public dummy keys |

Both remote databases use `0001_comments.sql` and the additive `0002_loves_and_moderation.sql`. A dedicated managed Turnstile widget named `rizdotkim-comments` permits `riz.kim` and `fahma.pages.dev`, including the Pages preview subdomains. Its sitekey is public configuration; its secret was sent directly to Cloudflare’s secret store through standard input and was not written into source, shell arguments, or chat.

Deploy the static output and Pages Function together from this repository. Real-token validation on the deployed domain remains a release check; local tests use Cloudflare’s documented dummy keys.

## Moderate and reply on mobile

Open **[riz.kim/admin/](https://riz.kim/admin/)**. Enter either allowed owner email and use the one-time code Cloudflare sends you. The application accepts only the two configured owner accounts. The session lasts eight hours; **Sign out** ends it on the current browser.

- **Pending**: read new comments, then **Approve**, **Reject**, or **Reply**.
- **Reply** on a pending comment opens a draft. **Approve & reply** explicitly approves the reader’s comment and publishes your response together.
- **Approved**: reply immediately as Rizqi Fahma, or hide a comment with **Reject**.
- **Rejected**: use **Restore to pending** to review it again. Rejection is reversible; this tool does not permanently delete comments.
- **Refresh** checks the session and reloads counts. **Load more comments** fetches the next 40 records when needed.

An authenticated owner reply receives an **Author** mark. A guest who types the same name cannot obtain that mark. Replies are plain text, up to 2,000 characters. Failed submissions preserve the draft; retrying a response does not publish duplicates. Existing guest comments remain subject to moderation.

### Access and application checks

Cloudflare Access protects `riz.kim/admin` and `riz.kim/api/admin`, including descendants. The app uses email-code sign-in, an eight-hour session, HttpOnly cookies, SameSite Lax, and one reusable Allow policy containing only the two owner emails. No broad domain or account-member policy is attached. The app is hidden from the Access App Launcher.

The Function separately verifies the RS256 JWT signature, configured issuer and audience, expiry, and exact `ADMIN_EMAILS` allowlist. An email header alone cannot authorize a request. Noncanonical hosts, including Pages deployment addresses, cannot serve the admin UI/API even with a valid token. Mutations require a same-origin request and a token-bound CSRF header. Responses are private/no-store; the HTML has a restrictive CSP and no analytics. Decisions and replies record the verified actor in `comment_admin_events`. Concurrent changes use an expected-status condition so an old screen cannot silently overwrite a newer decision.

Public issuer/audience values belong in Wrangler configuration. Store `ADMIN_EMAILS` and `LOVE_SECRET` as Pages secrets separately in production and preview. Never deploy the local fixture JWKS. The loopback-only fixture path cannot authorize requests on a public hostname.

### Optional command-line fallback

The existing `npm run comments:moderate -- list|approve|reject|reply` helper remains available to a developer signed into Cloudflare. Browser administration is the normal owner workflow. Rejections remain soft status changes. The helper accepts `--local` or `--preview` for isolated environments.

## Email alerts

New pending guest comments trigger an email alert to the owner-selected address. The sender is `comments@notify.riz.kim`. The message links to the protected admin page; approve or reply there rather than replying to the email.

The admin shows whether alerts are configured and how many deliveries are waiting. **Send test email** sends one fixed test message to the configured owner, limited to once per minute. A successful UI confirmation means Cloudflare accepted it; check inbox/spam to verify final placement.

Comment storage and its notification outbox commit together. Sending occurs after the successful reader response; failures retry through a private Worker and fifteen-minute scheduled fallback. No preview or local guest submission sends to the real owner. A sixty-per-hour send budget defers bursts. Already-moderated records are skipped. See the [notification Worker guide](../workers/comment-notifications/README.md) for operations and delivery guarantees.

## Loves

`/api/loves` stores browser reactions in the same D1 database. Composite uniqueness prevents duplicate votes per browser/post; database triggers maintain the count atomically. A signed HttpOnly cookie remembers the browser, and D1 stores only its hash. This is an anonymous reaction, not proof of a unique human.

The client reads all published counts in one lazy request, not a request per row, and never polls. Anonymous aggregate counts use a 60-second internal edge cache; visitor selections are added separately and the response is private/no-store. Writes are same-origin, bounded, idempotent, and limited to 120 per hourly IP-derived bucket. The UI displays the authoritative count returned by a write. There is no new always-on service or third-party reaction widget.

## Local development

```sh
npm ci
cp .dev.vars.example .dev.vars
npx wrangler d1 migrations apply COMMENTS_DB --local
npm run build
npm run comments:local
```

Open `http://127.0.0.1:4325/`. The ordinary Astro preview serves only static files; use the Wrangler preview when testing comments.

The example Turnstile keys are public test fixtures from Cloudflare. The handler permits their special hostname/action behavior only for `localhost` or `127.0.0.1`. It still calls Siteverify. Those keys cannot authorize a production-host submission. The real widget does not permit local hosts.

### Local authenticated testing

Run `npm run admin:local-setup` after creating `.dev.vars`. This generates a fresh local signing key, installs only its public JWKS in the ignored local environment, and writes expiring signed fixtures under ignored `output/`. No private signing key is persisted. Use `npm run test:integration` after a build to exercise the real Function and an isolated local D1 store. Do not send local fixture headers to external sites.

## Safety and persistence

- The browser submits to the same origin. Cross-origin POSTs are rejected; no permissive CORS header is sent.
- Both a valid published post ID and a valid approved parent from that same post are required.
- The server bounds request bytes, display-name length, comment length, and token length before saving anything.
- Production Siteverify must return `success`, the exact request hostname, and the `blog_comment` action. Network failure fails closed.
- A database token fingerprint prevents replay, including a race across Worker instances.
- A D1-backed hourly limiter allows five verified submissions per IP-derived bucket. No process-global rate-limit map is used.
- Raw IP addresses are not stored in the comment database. Expiring, secret-salted hashes are used for the limiter.
- Public reads return only approved comments, with keyset pagination and a maximum of 40 per response.
- Guest comments have no server-side HTML or Markdown rendering. There is no third-party iframe on the new reading path.
- The static `_routes.json` includes only the comment/love APIs and private admin paths. Reading pages and assets stay on Cloudflare’s static serving path.

## Validation

Local integration tests exercised the actual Pages Function and local D1 binding. Seventeen API checks covered storage, approval, replies, rejection, input limits, cross-origin failure, token reuse, and the sixth-submission rate limit. A separate browser run filled the actual guest form with official dummy-key verification and observed a pending-review confirmation. Persistence was verified through a separate D1 query and a new HTTP read.

The original production and preview databases were checked as empty before their initial release. Only local development storage received test comments. No Telegram message, GitHub comment, or real reader comment was posted during verification.

Cloudflare references: [Pages D1 bindings](https://developers.cloudflare.com/pages/functions/bindings/#d1-databases), [server-side Turnstile verification](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/), and [official test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/).


The owner-admin release adds 43 isolated API checks and mobile browser moderation tests. Production verification confirmed real owner email-code sign-in, private list/filter loading, and session persistence after refresh. Admin aliases and API paths redirect to Access; the direct Pages hostname denies them. No real reader comment was changed during these checks. The production love persistence test was reversed, restoring its starting count.

The notification release was tested through the real signed-in production admin. **Send test email** was accepted and its matching message was observed in the selected owner's Gmail Inbox. New pending-comment queueing, concurrent sending, failure/retry, and moderated-comment skipping were tested in isolated local D1 without sending real guest content during tests. The test email did not create a fake comment.
