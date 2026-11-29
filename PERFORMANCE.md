# Performance review: 29 November 2026

## Diagnosis

The blog is prebuilt static HTML. There is no Astro SSR rendering process or database on the reading request path. The reported ten-second experience was not reproduced as a ten-second text paint locally; an intermittently stalled load lifecycle was reproduced. Real-domain mobile verification belongs to the release checks.

The starting archive serialized all article bodies into a Solid hydration payload: 569,839 bytes of HTML. The baseline also requested an external Google Fonts stylesheet, downloaded a 64 KB font twice through mismatched URLs, requested a nonexistent hard-coded stylesheet, and used entrance observers initialized after DOMContentLoaded. Deferred third-party analytics could hold up that lifecycle. Earlier baseline requests exceeded thirty seconds, although those services completed faster during the final matched sample.

The original Pages headers mixed invalid assignment syntax with cache directives; redirects included a self-redirect and homepage-to-font rules. These were defects in the repository, not proof of a production redirect loop.

## Final implementation

- Astro 7.4.13 renders all reading and archive content as HTML. Filtering uses title, summary, year, and topics without serializing article bodies or hydrating Solid/Fuse.
- The user-selected JetBrains Mono headings use a real 800-weight local Latin subset. Sentient article fonts are local, unmodified official files, with the Fontshare license retained. The regular prose face is preloaded only on article/legal detail pages. Text remains available if fonts fail.
- The current artwork uses transparent monochrome dithered WebP files: a 39,450-byte mountain guardian on home and a 22,588-byte forest guardian on secondary pages. No drawing engine, animation framework, filter, or runtime render loop is needed. Earlier SVG measurements below are historical.
- Native Cmd/Ctrl+K search fetches its published-entry index only when opened: about 5.3 KB gzip. It has ordinary links, keyboard navigation, failure/empty states, and a normal search-page fallback.
- Article text-size/font preferences were removed as requested. The mobile hero has a compact action gap. Navigation is fixed; previous, next, random, copy, saved entries, and guest replies are functional.
- Analytics loads asynchronously after the main load event and idle delay, honoring Do Not Track. Comment reads wait until their section approaches; Turnstile waits until form interaction. Article embeds use native lazy loading.
- Only comment/love APIs and protected admin paths invoke Pages Functions. D1 and Turnstile do not participate in static reading requests. Preview and production use separate databases.
- Hashed Astro assets receive immutable caching. Stable public fonts/assets revalidate. Security headers, canonical routes, UTC date handling, RSS, and actual 404 routing are corrected.

## Build payloads

Both builds were compressed with the same Node gzip implementation for this comparison. These sizes are not Cloudflare Brotli transfer measurements. Search HTML grows because it includes actual readable results and reader actions; its old framework and fuzzy-search bundle are removed.

| File | Before HTML | After HTML | Before gzip | After gzip |
| --- | ---: | ---: | ---: | ---: |
| index.html | 39,562 B | 17,285 B | 9,302 B | 4,275 B |
| blog/index.html | 569,839 B | 110,966 B | 110,247 B | 15,750 B |
| blog/how-much-coffee/index.html | 39,081 B | 20,924 B | 10,852 B | 7,362 B |
| search/index.html | 43,802 B | 112,379 B | 12,456 B | 15,897 B |

The compressed archive is about 86% smaller than the starting build. New comments and command code do not include a React, Solid, or animation runtime.

## Matched local mobile sample

Both builds used identical Python static servers on loopback. Chromium cache was disabled; viewport 390 × 844; CPU throttle 4×; network 150 ms RTT, 1.6 Mbit/s download, 750 Kbit/s upload. PerformanceObservers captured paint/layout shifts for eight seconds after each committed navigation. Analytics stayed enabled. A fresh browser session prevented observer duplication. These are single-run lab diagnostics, not field percentiles. The table below predates the final background-art revision; its dedicated follow-up appears below.

| Route | Build | FCP | LCP | CLS | Load event |
| --- | --- | ---: | ---: | ---: | ---: |
| / | before | 2124 ms | 2124 ms | 0 | 1590 ms |
| /blog/ | before | 1392 ms | 1392 ms | 0 | 3997 ms |
| /blog/how-much-coffee/ | before | 1148 ms | 1148 ms | 0 | 1718 ms |
| / | after | 928 ms | 928 ms | 0.001 | 940 ms |
| /blog/ | after | 876 ms | 876 ms | 0.0022 | 1204 ms |
| /blog/how-much-coffee/ | after | 884 ms | 884 ms | 0.0011 | 1271 ms |

Before the background-art revision, sampled main content paint was below one second on all three routes. The initial reading-controls insertion was removed; the final article CLS is 0.0011. Real devices, fonts, third-party availability, network location, and caches can produce different results.

## Background-art follow-up

After the hero became a full-width background celestial relic, a fresh 390 × 844 browser context with the same 4× CPU and 150 ms / 1.6 Mbit/s network settings recorded FCP 784 ms, LCP 1168 ms, CLS 0.0011, and load 1153 ms on the local static server. The larger decorative image accounts for the later LCP; the text still paints first. The SVG is about 21 KB gzip and uses no runtime drawing code.

Five viewport widths, from 320 through 1920 px, showed no horizontal overflow. The background spans the viewport on z-index 0; text and actions sit above it on z-index 2. The mobile action gap is 28 px. Seven repeated accessibility scans again found zero automatic violations; the darkened hero text also passes a manual worst-pixel contrast calculation.

## Validation

- Clean npm ci; Astro and Function type checks; 69 generated HTML pages; 4,462 internal links/assets; published paths, RSS routing, single primary headings, and the 150 KB archive budget.
- 152 release browser assertions, including 320/390/768/1440 px layouts, real navigation, keyboard search, fixed header, complete titles, random/previous/next entries, guest replies, and submission feedback.
- Seventeen actual local Pages Function/D1 checks: persistence, moderation, replies, rejection, byte/length validation, cross-origin failure, replay protection, rate limits, and rejection of local dummy credentials on a production hostname.
- An authenticated owner reply was published only to local D1 and independently read back, including quoted SQL-looking text preserved literally. Test rows are removed from local storage before handoff.
- JavaScript-disabled checks retained all 58 entries, article prose, normal search navigation, and a working random-link fallback. Blocked command-module and failed search-index checks retained usable recovery paths.
- Seven representative Axe WCAG A/AA/2.1 AA scans had zero automatic violations. Native-control contrast still needs human review; this is not an accessibility certification. The open command dialog is checked separately.
- Root npm audit: zero known vulnerabilities at verification time. The separate legacy chat Worker is excluded.
- Original blog/work/project Markdown remains unchanged. The privacy policy now describes actual comment and bookmark practices.

## Release verification

The Cloudflare project is fahma. A dedicated Turnstile widget, two D1 schemas, and separate preview/production secret stores are configured. Deploy the tested output and Pages Function together, then verify riz.kim and fahma.pages.dev, static/cache headers, 404 routing, the published search index, approved-comment reads, keyboard search, and a real cold mobile visit. Local tests use only Cloudflare's documented dummy keys; they do not prove a real production token can be submitted.

A credential exposed in the older relay README was removed from the current source. Git history and the old service are not altered by that removal; its owner must rotate the exposed bot credential.

References: [Cloudflare Pages headers](https://developers.cloudflare.com/pages/configuration/headers/), [Turnstile server verification](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/), and [LCP measurement guidance](https://web.dev/articles/optimize-lcp).


## Owner admin and loves follow-up

The additional moderation code, JWT verifier, and jose dependency run only in protected Pages Functions. The admin stylesheet is separate from the public reader stylesheet. Normal articles remain prebuilt HTML; no authentication, database, or CMS render is added to their document request. The public love client sends one lazy batched count read and does not poll or make one request per post. Anonymous counts are internally edge-cached for 60 seconds; personal selections are never shared-cached. D1 uniqueness and triggers keep writes atomic, with same-origin checks, a signed HttpOnly cookie, and a durable hourly write limit.

The requested glass treatment uses one 10 px backdrop blur on the fixed navbar. Buttons have a light surface gloss with no per-button backdrop filter or animation engine. Reduced transparency provides a solid fallback. Metadata icons and the top arrow reuse the existing local SVG sprite.

The final integration run passed 43 checks against actual local Pages Functions and an isolated D1 database. These cover signed identity, expiry/allowlist/audience rejection, email-header spoofing, CSRF, concurrent/stale moderation, literal reply text, owner marks, reply idempotency, reversible rejection, reaction privacy and persistence, atomic counts, signed-cookie tampering, and durable rate limits. Local browser tests also exercised mobile approval/reply/restore, refresh persistence, the working top arrow, and all four updated routes at 320/390/768/1440 px. The new build generates 70 HTML pages and verifies 5,353 internal links/assets.

Cloudflare Access was activated for only the owner admin UI and API with an eight-hour session and the two exact allowed email addresses. Its stored HttpOnly and SameSite Lax settings were reopened and verified. The application validates the signed JWT again and denies admin access on Pages hostnames. A production login/redirect and an authenticated production session are separate release checks: local signed fixtures cannot prove delivery of a real email code.

The final follow-up reported zero automatic Axe violations on home, blog index, article, and authenticated local admin, with no overflow at 320/390/768/1440 px. Normal admin interactions reported no runtime or CSP errors. A stylesheet-inlining regression discovered during review was fixed by keeping build styles external, with a build assertion for the protected admin shell.


## Production verification: admin and loves release

Code commit `8849fdf` was pushed to main and deployed to Cloudflare Pages as `db6c1d17`. The real domain returned the new Blog labels, count API, metadata icons, and glass navigation. Both admin prefixes and the HTML index alias redirected unauthenticated requests to the configured Access application; direct `fahma.pages.dev` admin/API requests returned 403. A cross-origin love write returned 403.

The owner completed real email-code sign-in in Brave. The admin displayed the verified allowed identity, loaded all three empty status views, and retained the session after a browser refresh. No production test comments or moderation decisions were created. Approval, reply, rejection, and restoration mutations were exercised against local D1. One production browser reaction was added, independently observed after refresh, then removed with the count restored.

The public browser run passed 14 assertions, including live command search, the top arrow, a single batched archive count fetch, reaction persistence, responsive article widths, no runtime errors, and all 58 posts without JavaScript. Four updated routes had zero automatic local Axe violations; this does not replace manual accessibility review.

Fresh Chromium context, disabled browser cache, 390 × 844 viewport, 4× CPU, 150 ms RTT, 1.6 Mbit/s download, 750 Kbit/s upload, Do Not Track enabled, observed for eight seconds per route:

| Production route | FCP | LCP | CLS | Load |
| --- | ---: | ---: | ---: | ---: |
| Home | 1,236 ms | 1,420 ms | 0.0010 | 1,403 ms |
| Blog | 948 ms | 948 ms | 0.0033 | 1,538 ms |
| Coffee article | 1,028 ms | 1,028 ms | 0.0169 | 1,382 ms |

These are single-run browser lab samples from this connection, not field percentiles or a guarantee on every mobile network. The static document path avoids a rendering cold start; network and external content can still vary. Root npm audit reported zero known vulnerabilities. The separate, unused legacy chat relay remains outside the deployed blog and has its own older dependency findings.


## Dark controls, mythic artwork, and notifications

The requested dark default controls share one token set for fill, hover, radius, insets, icon slots, selected states, and focus. Layered legacy styles no longer override the new control system. Measured hero insets are 17 px on both sides, icon/text gap 10 px, and icon-center offset 0 px. Article/admin small controls use equal 13 px insets. Real pointer hover changes charcoal to a lighter neutral without geometry movement. Header visibility and post-row wrapping were checked down to 320 px.

Two original built-in image-generation outputs replace the old artwork. Final transparent, palette-reduced, lossless files are 39,450 and 22,588 bytes. Only one is referenced per reading page. Technical export is reproducible with scripts/prepare-artwork.mjs; the browser receives no renderer, extra dependency, or per-frame script. Foreground copy remains separate from the image clipping layer.

The API suite now passes 45 checks, including atomic guest-comment/outbox storage. Nine additional checks exercise the delivery helper against isolated real local D1 and a fake email transport: concurrent leases, retry/backoff and recovery, moderated-comment skipping, plain-text guest content, a fixed recipient/subject, and the durable hourly send budget. These local tests send no actual email. Public UI review passed 29 assertions and four automatic Axe scans; updated local admin passed eight assertions and an additional Axe scan. Build and type checks include the new private notification Worker.

Notifications use the existing D1 database and a private Worker with no public route, workers.dev URL, or preview URL. A service binding dispatches after the comment response; a fifteen-minute schedule retries failures. Static readers invoke neither the notification Worker nor its database. The sender subdomain's SPF and DMARC records were independently resolved after onboarding. Root dependency audit remains separate from the unused legacy chat relay.

Production code commit `06f0cdd` is deployed as Pages release `c4c72e58`, with private notification Worker version `530e585d-5283-48c0-9b23-e22ac332dbb1`. All 29 public UI assertions also passed against riz.kim, including actual hover/menu behavior, equal button insets, the new artwork, and no overflow at four viewport widths. Both deployed image byte lengths match the tested files. Anonymous test-email requests redirect to owner authentication; direct Pages admin routes remain denied.

The signed-in owner admin displayed email alerts as enabled. Its actual **Send test email** action succeeded through the production Pages service binding and native Cloudflare email binding. A matching unread message from `riz.kim comments`, subject `Comment email alerts are ready · riz.kim`, was independently observed with Gmail's Inbox label on 29 November 2026 at 13:18 Asia/Jakarta. No production test comment or moderation decision was created.

A fresh throttled production home visit using the same 390 × 844, 4× CPU, 150 ms RTT, 1.6 Mbit/s download, disabled browser-cache, Do Not Track configuration recorded FCP/LCP 1,348 ms, CLS 0.00135, and load 1,350 ms. Artwork is on z-index 0 and text on z-index 2, with no overflow. This is one lab sample, not a field percentile or a promise for every connection.
