# EmDash assessment for riz.kim

Reviewed on 29 November 2026 against the current upstream repository and official documentation. The checked-out core package reports version 1.6.0. This assessment does not migrate or replace the production blog.

## Recommendation

Keep the current static Astro site for the present request. A small protected comment dashboard and D1 reactions cover moderation and engagement while preserving the existing reading performance and design. EmDash becomes a strong option if writing, editing, previewing, scheduling, and publishing posts from a browser or phone is the next priority. The current custom admin moderates comments; it does not turn Markdown posts into a browser-based CMS.

## What would improve

EmDash is an Astro integration with a complete administration interface, rich-text editing, drafts/revisions, scheduled publishing, authentication, roles, media management, and comments. Its current core is described as production ready, rather than an early experimental prototype. Its admin uses React; that does not mean every public reading page must become a hydrated React application.

Those features would remove much of the Git/build workflow for ordinary publishing. There is substantially less custom administration code to maintain when the requirement grows from comment moderation into a full publishing system. See the [upstream overview](https://github.com/emdash-cms/emdash) and [Cloudflare deployment guide](https://docs.emdashcms.com/deployment/cloudflare/).

## What changes operationally

| Area | Current site with this update | EmDash |
| --- | --- | --- |
| Reading | Prebuilt HTML on Pages | Server-rendered Astro with configurable route caching |
| Publishing posts | Markdown, Git, build/deploy | Browser editing and publishing |
| Comments | Small protected dashboard, existing D1 | CMS comment moderation |
| Love counts | Cached aggregate reads, signed visitor cookie, D1 | Keep this small API or implement a CMS integration |
| Runtime | Static Pages, comment/love/admin Functions, one private email Worker | Workers, D1, media storage, scheduled maintenance; optional co-editing/plugin infrastructure |
| Content portability | Original Markdown and Git history | Structured Portable Text/database records, with export/backups to manage |
| Site design | Existing custom Astro components | Reuse the visual design, adapt queries and rich-text rendering |

The Cloudflare starter uses D1 and R2, and provides a Cron Trigger, co-editing Durable Objects, and a plugin loader. The guide allows omitting the sandbox runner/loader when sandboxed plugins are not used. These capabilities should be selected deliberately rather than enabled simply because a template includes them.

EmDash supports [route caching with invalidation on publish](https://docs.emdashcms.com/deployment/route-caching/). It would be inaccurate to assume a CMS migration automatically causes a ten-second cold load. Cache misses, new deploys, invalidation, authenticated previews, and scheduled publication still require real testing. The documentation also records cache-purge limits and a scheduled-publishing invalidation caveat on Cloudflare, so a cached page's freshness must be verified independently.

## Cost

There is no evidence that moving this text-heavy blog to EmDash would reduce its hosting bill. Static reading already avoids rendering/database work. The new dashboard is used only by the owner, and love counts share a short-lived edge cache across pages with no polling. The existing D1 database is reused; no always-on server or new reaction service is needed.

D1 has included storage/read/write allowances and no compute charge while idle. Actual charges depend on the account's plan and traffic. EmDash may also remain within existing allowances at this scale, but adds more runtime and storage operations. Its likely benefit here is publishing convenience, not a demonstrated cost saving. See [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) and [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/).

## Updated assessment after notifications

The custom admin now handles moderation and trusted replies, and the private notification Worker adds owner email alerts. Those immediate needs no longer require a CMS migration. Post authoring is still Markdown/Git, so EmDash remains a meaningful convenience upgrade if browser or mobile writing is wanted. A full CMS also replaces more custom administration as publishing needs grow, at the cost of a database-backed content model, runtime maintenance, and a deliberate migration.

Do not adopt EmDash only to change buttons, artwork, comments, or hosting cost. Keep the current fast reading path for this release. If browser publishing is desired next, validate an isolated EmDash pilot with the existing design and content before switching production.

## A safe migration, if chosen later

1. Build an isolated EmDash preview using the current design. Import the existing 58 bilingual Markdown posts, preserve slugs/dates/metadata, and validate tables, quotes, embeds, RSS, and redirects. Do not restart the old WordPress export/import process.
2. Map the existing comments, parent relationships, moderation states, owner marks, and reactions deliberately. Test mobile authoring, authentication, backups, publishing/cache invalidation, and cold/returning reading performance.
3. Switch the domain only after those checks pass. Retain the static build and database backup for rollback. A CMS migration is a separate change from this moderation/UI release.
