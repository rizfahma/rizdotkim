# Mobile loading and the blue, violet and rose controls

Release work requested on 1 December 2026. This keeps the existing blog, EmDash ownership, posts, comments, love storage and archive architecture. The requested color additions are limited to small controls, selected/focus states and the reading-progress indicator. They are CSS gradients, without new textures, filters, script dependencies or animation loops. Entries gain 24px horizontal padding on desktop and 18px on phones, within their existing page gutters.

## Measurement method

Fresh isolated Brave Chromium processes, 393 × 852 viewport, device scale 2, touch/mobile enabled, service workers blocked and browser cache disabled/cleared. CPU is throttled 4×. Slow 4G is 1.6 Mbit/s down, 750 Kbit/s up, 150ms latency. The slower diagnostic uses 400 Kbit/s down/up and 400ms latency. Analytics remains enabled. PerformanceObserver records paint, largest contentful paint, shifts and long tasks; the browser network protocol records requests, bytes, initiators, cache status and timing. These are lab samples, not physical-handset or field-percentile measurements. INP and a Lighthouse score are not claimed.

The dedicated DevTools trace connector was unavailable. The supported browser protocol and performance entries supplied the measurements instead. Each sample waits twelve seconds after DOMContentLoaded, so later analytics is included. A browser-cold visit does not guarantee a new Cloudflare isolate or an edge-cache miss. Separate unique public query URLs were used to inspect uncached HTML and server timing.

## Before

| Route | Profile | FCP | LCP | Shift sum |
| --- | --- | ---: | ---: | ---: |
| Home | Slow 4G, one sample | 2,928ms | 3,128ms | 0 |
| Me and Me Flowers | Slow 4G, one sample | 3,016ms | 3,016ms | 0 |
| Blog | Slow 4G, one sample | 3,844ms | 4,208ms | 0 |
| Home | Slower profile, two samples | 4,356–5,416ms | 5,700–5,796ms | 0.00020 |
| Me and Me Flowers | Slower profile, two samples | 4,592–4,600ms | 4,592–4,600ms | 0 |

Fresh Brave processes spent roughly 2.09 seconds in domain lookup before connection setup. That measured lookup time is included above; it is not attributed to EmDash or Worker startup. Uncached HTML server-timing samples reported 106–494ms page rendering, with a 62ms runtime initialization in one sample. A separate local Worker startup profile recorded 60.5ms active CPU across a 69.4ms window. That local CPU result is not a production timing guarantee. The original ten-second text paint was not reproduced under these particular profiles; the Flowers page's slow-profile load event reached about 8.8 seconds while its readable content painted earlier.

## Changes

- The first-screen Bricolage download was 76,868 bytes for all weights. A dedicated 800-weight face is about 38KB and retains the full original 12–96 optical-size axis and Latin character map. All 268 glyphs and horizontal metrics were compared at optical sizes 12, 18, 24, 48, 88 and 96; coordinates and metrics match exactly. The full variable font and language subsets remain for other weights/characters. The footer name and unfinished-reading title reuse the existing 800 title weight, avoiding a second normal-page font download. The protected comment-admin preload is kept in sync too.
- The derived font remains under its original OFL. `scripts/optimize-display-font.py` documents how to reproduce it using fonttools 4.69.1 and brotli 1.2.1. Its timestamp is stable. The binary is committed; neither production nor the regular build needs Python, an extra npm dependency or a font provider.
- The uploaded decorative flower rendition falls from 41,824 to 34,334 bytes in the measured 480px WebP response by using quality 55. Its original stored upload and geometry remain unchanged. Both first-screen prints are discovered eagerly at low priority, avoiding the secondary print's late lazy-image discovery. Post photographs keep their existing image renderer, resolution, captions and source data.
- Primary button gradient stops have white-label contrast of 5.64:1 or better at rest, and 6.87:1 or better on hover. Utility surfaces use faint rose/violet tints; pressed loves get a quiet rose state. Focus remains visible. The native reading bar has a 3px blue/violet/rose fill. No control lifts or scales, and no extra blur or runtime is used.

## Verification and release

Final mobile/desktop browser, preservation, deployment, matched after-measurement and archive results follow below. Raw diagnostic artifacts are kept outside Git in output/.

The production build/type/environment checks pass. Local WebKit and Brave checks at 320, 393, 768 and 1440px confirm the smaller font is selected without downloading the full variable face on normal pages, stable hover geometry, actual command dialog, entry padding, gradient progress, aligned 44px reader actions and no horizontal overflow. The existing Save/reopen, persist/resume/dismiss, search/menu/filter and safe-storage checks also pass. Initial testing found Chromium selecting the overlapping old 200–800 face instead of the new face; the Latin declarations now use non-overlapping 200–799 and 800 ranges. Both browser engines confirm the resolved request behavior. The first-screen font budget is enforced under 40KB by the build check.

The first production measurement showed that payload savings alone do not describe the whole visit: one post-deploy homepage sample spent 4.17 seconds in lookup and reached a 7.03-second LCP. The slower-profile retry also contained a 5.12-second lookup sample. Those outliers remain in the raw results rather than being discarded. Independent curl and DNS diagnostics also showed unstable connection/resolver behavior during the session. A serial slower-profile Flowers sample cut the load event from about 8.8 to 5.8 seconds, but its content paint remained about 4.8 seconds. This motivated removing the remaining public shared-stylesheet round trip rather than claiming the font saving solved every delay.

Public PageLayout now includes its processed shared CSS directly in HTML. This removes the two shared style requests from the cold critical path without a JavaScript loader, hidden content, inline event handler or new runtime. Fonts still use their hashed, cacheable URLs. The tradeoff is that shared CSS travels with each different HTML document, rather than being reused as a separate browser-cached file. The protected comment admin retains its external stylesheets and strict style-src self policy; native EmDash is unchanged. The archive builder now also follows font/asset URLs inside inline styles, and its full snapshot regression fixture exercises that case.
