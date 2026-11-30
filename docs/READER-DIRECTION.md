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

## Production promotion, 1 December 2026

The approved reader design is deployed to `riz.kim` as Worker version `5a1d1192-1a53-48b7-b42d-8828fd2d4bfa` from commit `258a655`. The three requested intro fields were saved and published through the existing owner editor, then reopened to verify persistence. They use one sans face; the homepage has one font preload. The production database stores were retained. Read-only before/after comparisons match all 61 post-table rows, every comment row, love-count and vote row, all 59 public post fingerprints, and the anonymous love API response.

Live WebKit and Brave checks pass at 320, 393, 768 and 1440px: unified intro font/sizes, one preload, wrapping/gutters, Save/reopen, reading persistence/restoration, dismiss, unsafe-storage rejection, search, menus, filtering and aligned reader actions. The additional phone check confirms first-screen reminder placement, completion cleanup, query-preview exclusion and usable reading/search when storage is blocked. One initial browser navigation hit a resource-load timeout; the full retry passed and an independent article check completed in 483ms. These timings are individual unthrottled observations, not a performance benchmark or a physical-phone test.

Publishing the intro automatically triggered successful archive run `46472848810`. The first subsequent design archive exposed a dependency-scan regression in direct Pages testing: es-module-lexer 3 uses `specifier`, while the old scanner read the removed `n` field, omitting the shared site/reading bundles. The scanner now uses the installed API and explicitly initializes it. A full snapshot-builder regression check covers side-effect imports, shared modules, re-exports and literal dynamic imports, and verifies archived loves. That check now runs in every archive workflow before fetching public files. No dependency installation or private-data export is added.

Repaired archive run `46474333105` succeeded. Its immutable commit `5ac0a2dc19c62808d4fe7e00f64ce05c2e0657ad` matches the fresh Pages manifest and all 59 public fingerprints. Both shared bundles return JavaScript successfully. Full real Save/reopen, resume, dismiss, search, menu and filtering checks pass on the static archive in WebKit and Brave at four widths; the mobile completion/storage-denial checks also pass. The final screenshot review identified the existing archive notice touching the phone's left edge. Its generated stylesheet now uses the same responsive gutters as the blog; this is an archive-only spacing correction.

Final archive run `46474884702` succeeded. GitHub archive commit `d07228ecfc54c8fec4372cd6ecf3d9037df1b1e7` and the independently fetched Pages manifest match exactly (`46af63b902eac29384a21ac633fb28d642b11c54f630c313e7dc931448840ec6`), with all 59 published fingerprints unchanged. The archive's love snapshot matches the production counts. The gutter correction is live and passes symmetric-margin/no-overflow checks in WebKit and Brave at all four widths. The last review found and corrected the dependency and notice-spacing issues before handoff. Source changes are on GitHub main; normal publish-triggered sync remains enabled and the new reader-dependency regression check is part of that workflow.
