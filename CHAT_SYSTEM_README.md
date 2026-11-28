# Legacy Telegram relay

The current blog does not call this Worker. Its footer offers a normal link to the existing Telegram bot. The previous Solid chat widget also linked to Telegram; that client framework is no longer needed by the blog.

`workers/chat-relay/` remains a separate Cloudflare Worker project with its own package file, Wrangler configuration, KV binding, deployment, and secrets. The blog build does not build or deploy it.

## Source map

- `src/index.ts`: request routing, visitor messages, conversation storage, polling, WebSocket connections, presence, and Telegram webhook handling.
- `src/telegram.ts`: Telegram API calls, input sanitization, and process-local rate limiting.
- `src/types.ts`: environment and message/conversation types.
- `wrangler.toml`: existing Worker bindings and deployment settings.

The handler includes `/api/send`, `/api/stream`, `/api/typing`, `/api/messages`, `/api/poll`, `/api/presence`, `/api/conversation`, `/api/health`, `/api/debug`, and `/webhook`.

## Credentials and security boundary

An earlier version of this document contained a bot credential and an administrator identifier. They have been removed from the working copy. **Removal does not revoke credentials or remove them from Git history. The owner must rotate the exposed bot credential.** Never add the replacement value to this repository.

The environment expects `TELEGRAM_BOT_TOKEN` and `ADMIN_CHAT_ID` as Cloudflare secrets, along with the configured Worker URL and KV binding. Configure values through Cloudflare’s secret management; do not put them into shell arguments, client scripts, logs, or Markdown.

The relay was not redeployed, repaired, or independently security-tested during the blog redesign. Before reconnecting it to an on-site UI, review conversation authorization, webhook verification, strict origins, input validation, durable rate limiting, and the use of mutable global maps for WebSocket state. Its older build dependencies also need their own upgrade and audit. Do not treat it as covered by the main blog’s dependency audit.

See [the current project map](docs/PROJECT.md) for the website’s actual request path and deployment instructions.
