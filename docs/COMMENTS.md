# Guest comments

Comments use the existing Cloudflare platform rather than requiring readers to join GitHub or creating a separate comment-provider account. Astro still prebuilds every reading page. Only `/api/comments` invokes a Pages Function.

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

Both remote database schemas were created with `migrations/0001_comments.sql`. A dedicated managed Turnstile widget named `rizdotkim-comments` permits `riz.kim` and `fahma.pages.dev`, including the Pages preview subdomains. Its sitekey is public configuration; its secret was sent directly to Cloudflare’s secret store through standard input and was not written into source, shell arguments, or chat.

Deploy the static output and Pages Function together from this repository. Real-token validation on the deployed domain remains a release check; local tests use Cloudflare’s documented dummy keys.

## Responding to a reader

After approving a comment, open its article and click **Reply** below that comment. Enter your name, write the response, and post it. The form displays who you are replying to. Your reply is saved as pending, like other guest submissions; approve it with the moderation command below. It then appears in the public conversation with the original author referenced.

For a direct owner reply without submitting your own guest form, write the response in a plain text file and run:

```sh
npm run comments:moderate -- reply COMMENT_UUID ./reply.txt
```

This uses your authenticated Cloudflare access and publishes the response as Rizqi Fahma immediately, attached to the approved parent comment. It will not reply to a pending/rejected comment; `replies_added` must be `1`. The text file must contain 1–2,000 characters. `--local` and `--preview` are supported for testing.

Names in the public guest form are guest-supplied, so no unverified name is shown as an authenticated owner. Moderation uses your Cloudflare login, not a public admin password.

## Review and moderation

Use your existing Cloudflare login. There is no public moderation endpoint and no new admin password to manage.

List the oldest 50 pending production comments:

```sh
npm run comments:moderate -- list
```

Approve one after reading its text:

```sh
npm run comments:moderate -- approve COMMENT_UUID
```

Reject or hide a comment:

```sh
npm run comments:moderate -- reject COMMENT_UUID
```

Rejection changes the status rather than deleting the record. Approval only changes pending comments. IDs are validated before the operator script builds the SQL command. The script invokes Wrangler with an argument array, not a shell command assembled from comment content.

Use `--preview` to work with the isolated preview database, or `--local` for development:

```sh
npm run comments:moderate -- list --preview
npm run comments:moderate -- list --local
```

Reviewing through Cloudflare’s D1 console is also possible. The table is `comments`, and the `status` values are `pending`, `approved`, and `rejected`. Existing approved content is public; avoid putting private material into comments.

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
- The static `_routes.json` includes only the comment API. Reading pages and assets stay on Cloudflare’s static serving path.

## Validation

Local integration tests exercised the actual Pages Function and local D1 binding. Seventeen API checks covered storage, approval, replies, rejection, input limits, cross-origin failure, token reuse, and the sixth-submission rate limit. A separate browser run filled the actual guest form with official dummy-key verification and observed a pending-review confirmation. Persistence was verified through a separate D1 query and a new HTTP read.

The created production and preview databases were checked as empty. Only local development storage received test comments. No Telegram message, GitHub comment, or real reader comment was posted during verification.

Cloudflare references: [Pages D1 bindings](https://developers.cloudflare.com/pages/functions/bindings/#d1-databases), [server-side Turnstile verification](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/), and [official test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/).
