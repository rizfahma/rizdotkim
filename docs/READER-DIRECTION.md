# A focused reading experience

The BoardUI-inspired button and reading direction is approved for production. It keeps the existing pages, artwork, posts, comments, love storage, editor and navigation. The preview is a separate CMS environment, so production content is retained rather than replaced with a preview database.

## Design decisions

Use the free [BoardUI Button](https://github.com/BoardUI/boardui/blob/main/components/base/buttons/button.tsx) and [theme](https://github.com/BoardUI/boardui/blob/main/styles/theme.css) as material/spacing references. Adapt the primary blue vertical gradient, top highlight, quiet contact shadow and semantic default/hover/pressed/focus states into the existing native Astro controls. The primary blue stops are darker than the reference to preserve at least 4.5:1 contrast with small white labels. Keep 44px touch targets. The copy of BoardUI's MIT license is retained under third_party. The paid dashboard template's layout and application code are not included.

Only primary actions use the blue material. Utility controls use matching pale glass-like surfaces; no per-button blur, WebGL, looping effect, hover lift, background glow or new client framework is needed. Read-entry navigation is a clear text link, and Save/Saved labels expose a feature that was previously icon-only. The latest real post gets a stronger title and its actual summary, without a fabricated activity metric.

The owner requested the three introduction lines from the preview. Those exact lines are published through EmDash, and remain editable there. All three use the same system sans-serif family: 18px for the first two lines and 16px for the supporting paragraph on desktop, 17px and 16px on mobile. The opening line keeps its 600 weight; the other two use 400. Bricolage ExtraBold remains the name/title face. The homepage no longer preloads Sentient because its introduction does not use it. Articles retain their existing reading face. No font asset was added.

## Continue reading

Read part of a post, return home, and choose Continue reading. The browser returns to that post's saved reading fraction. Dismiss the reminder with its close button. Completing a post removes that post's reminder. The feature stores one unfinished session for up to 30 days, on this device and origin only. It does not synchronize between devices.

The one stored record contains only a version, safe relative post path, title, fraction and update time. It contains no article body, email, comment, account identifier, cookie or API credential. Validation rejects external/private/query URLs, malformed/oversized data, nonfinite fractions and expired timestamps. Text uses textContent. Storage denial simply leaves the existing site usable. Query-based previews are skipped. No network call or D1 write is made for this feature. Device saves occur while reading, after a scroll settles, and on visibility/page exit. CMS draft recovery uses separate keys and is untouched.

## Scope

No collection schema, secret, Access policy, dependency, API, billing product or server binding changes. The public pages remain server-rendered and readable without JavaScript. The reminder is a progressive enhancement for a local unfinished session. Existing Save, search, filters, comments and loves keep their existing data contracts.


## Local verification

The complete preview build, Astro/TypeScript checks and eight-font/environment checks pass. Browser checks exercised local persistence/reopen, actual 35% scroll restoration, dismiss, unsafe storage rejection, search, More/Esc, filters/reset, stable button hover geometry and 44px aligned reader actions in WebKit and Brave Chromium at four widths. No page errors, public React islands or network writes were observed. Pure session-validation checks cover private/external/query paths, finite fractions, title size, expiry and field whitelisting. Screenshots were inspected. Local screenshots replace the outdated local fixture's home copy with the already-public CMS wording in the browser only; no database content was edited for them.

## Deployment and live verification

Production subtitle release: commit `d644ba7`, Worker version `d3e8ee4a-af82-4787-94cf-3e242a351499`. Preview reader release: commit `051f4d0`, Worker version `43801978-6350-42e1-aef8-59474231ec91`. The broader reader changes remain on `codex/boardui-reading-experience`, not main.

The deployed preview passed the same real Save/reopen, scroll/persist/resume, dismiss, unsafe-storage, search, menu, filter, stable-hover and aligned-reader-action checks in WebKit and Brave Chromium at 320, 393, 768 and 1440px. Authentic live screenshots were captured without changing the browser's CMS wording. The preview has its own existing content; these checks do not copy content between environments. An additional mobile WebKit check confirmed that the reminder fits the first screen, finishing the article clears it, query-based previews are skipped, and blocked browser storage leaves reading and search usable. No application data writes occurred in those reader flows. Cloudflare's own challenge-platform security request is excluded from that application-write assertion. Browser emulation is not a physical iPhone check.

The production public-content export still matches all 59 baseline record fingerprints. Archive workflow `46463234137` succeeded. The immutable GitHub archive commit `afb4988290059a6cf8b73a5d15864644fe24ef5f` and a fresh `fahma.pages.dev/_archive/manifest.json` response match exactly, including those fingerprints. The new subtitle structure is present on production and the Pages archive; the broader reading reminder is present only on preview. No comment, love, draft or owner-access data was migrated or edited by this release.
