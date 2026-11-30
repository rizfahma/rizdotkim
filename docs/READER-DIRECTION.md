# A focused reading experience

The hero subtitle fix is on production. The broader button and reading direction is an actual Astro implementation for preview.riz.kim, on codex/boardui-reading-experience. It keeps the existing pages, artwork, posts, comments, love storage, editor and navigation.

## Design decisions

Use the free [BoardUI Button](https://github.com/BoardUI/boardui/blob/main/components/base/buttons/button.tsx) and [theme](https://github.com/BoardUI/boardui/blob/main/styles/theme.css) as material/spacing references. Adapt the primary blue vertical gradient, top highlight, quiet contact shadow and semantic default/hover/pressed/focus states into the existing native Astro controls. The primary blue stops are darker than the reference to preserve at least 4.5:1 contrast with small white labels. Keep 44px touch targets. The copy of BoardUI's MIT license is retained under third_party. The paid dashboard template's layout and application code are not included.

Only primary actions use the blue material. Utility controls use matching pale glass-like surfaces; no per-button blur, WebGL, looping effect, hover lift, background glow or new client framework is needed. Read-entry navigation is a clear text link, and Save/Saved labels expose a feature that was previously icon-only. The latest real post gets a stronger title and its actual summary, without a fabricated activity metric.

The hero preserves the owner's CMS wording. The short lead uses quiet system text; the follow-up uses the blog's existing Sentient reading face and a deliberate line measure; the supporting note stays smaller. Bricolage ExtraBold remains the name/title face. Both fonts are already self-hosted, versioned and cached.

## Continue reading

Read part of a post, return home, and choose Continue reading. The browser returns to that post's saved reading fraction. Dismiss the reminder with its close button. Completing a post removes that post's reminder. The feature stores one unfinished session for up to 30 days, on this device and origin only. It does not synchronize between devices.

The one stored record contains only a version, safe relative post path, title, fraction and update time. It contains no article body, email, comment, account identifier, cookie or API credential. Validation rejects external/private/query URLs, malformed/oversized data, nonfinite fractions and expired timestamps. Text uses textContent. Storage denial simply leaves the existing site usable. Query-based previews are skipped. No network call or D1 write is made for this feature. Device saves occur while reading, after a scroll settles, and on visibility/page exit. CMS draft recovery uses separate keys and is untouched.

## Scope

No collection schema, secret, Access policy, dependency, API, billing product or server binding changes. The public pages remain server-rendered and readable without JavaScript. The reminder is a progressive enhancement for a local unfinished session. Existing Save, search, filters, comments and loves keep their existing data contracts.


## Local verification

The complete preview build, Astro/TypeScript checks and eight-font/environment checks pass. Browser checks exercised local persistence/reopen, actual 35% scroll restoration, dismiss, unsafe storage rejection, search, More/Esc, filters/reset, stable button hover geometry and 44px aligned reader actions in WebKit and Brave Chromium at four widths. No page errors, public React islands or network writes were observed. Pure session-validation checks cover private/external/query paths, finite fractions, title size, expiry and field whitelisting. Screenshots were inspected. Local screenshots replace the outdated local fixture's home copy with the already-public CMS wording in the browser only; no database content was edited for them.
