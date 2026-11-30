# Font delivery and reading behavior

The public display face remains Bricolage Grotesque, with ExtraBold principal titles. Sentient remains the reading face and JetBrains Mono remains restricted to code. This change improves delivery and failure behavior without redesigning the blog.

## Feedback decisions

| Proposal | Implementation and reason |
| --- | --- |
| One-year immutable font caching | Move the eight active WOFF2 files to Astro/Vite's imported asset graph. CSS and preload imports resolve to matching content-hashed URLs under /_astro/, whose existing header caches for one year. Font content changes automatically produce a new URL. Unversioned provenance/legacy paths keep conservative caching. |
| Preload every subset and code font | Keep one Bricolage Latin preload, plus Sentient Regular on reading routes. Preload ignores unicode-range and would force downloads for unused characters or code. LatinExt is not required by every heading, Indonesian does not require the Vietnamese subset, and CSS font declarations do not require serial downloads. Verified the homepage requests one font; tested extended and Vietnamese headings load their additional face on demand. |
| Sentient optional display | Set Regular, Bold and Italic to optional. Under a slow font response the browser can retain its local reading fallback instead of swapping it late. Bricolage and code faces keep swap. This does not promise zero layout shift for every element or identical fallback typography on all operating systems. |
| Remove legacy files | Remove ten Geist files, the incomplete Inter file and two Atkinson files: 13 files, 487,038 bytes. These were not referenced by the current source. This reduces deployed assets; it is not a claim that readers previously downloaded these bytes. |
| ExtraBold code face | Retain and register the existing JetBrains Mono ExtraBold file at weight 800, resolving the feedback's contradictory suggestion to delete and use it. It downloads only when requested by code. |
| Merge Bricolage subsets | Keep the existing smaller subsets. Merging would add about 31 KB to the common Latin heading download without evidence that most headings need those characters. |
| Reading fallback | Preserve Charter and Georgia, then add Times New Roman before generic serif. The browser chooses an available local fallback; missing fonts never hide article text indefinitely. |
| Font CSP and SRI | Add font-src 'self' to static response policy and public SSR HTML. The native CMS and stricter comment-admin policy remain independent. Do not add font SRI or an external font provider. Existing integrity-pinned Sentient provisioning remains in the build. |

Sources: [Vite asset handling](https://vite.dev/guide/assets.html), [web.dev font best practices](https://web.dev/articles/font-best-practices), [optional font preloading](https://web.dev/articles/preload-optional-fonts), [Cloudflare static header scope](https://developers.cloudflare.com/workers/static-assets/headers/).

## Checks before deployment

- Complete Astro/TypeScript build: zero diagnostic errors/warnings; the existing native CMS large-chunk advisory remains. Build validation requires all eight versioned WOFF2 files and rejects unversioned public fonts.
- Mobile WebKit and Brave Chromium: homepage has one preload/download, article has two preloads, unused subsets/code faces are not requested, extended/Vietnamese headings request their correct face, and explicit bold code requests the real weight-800 face.
- Both engines: body font delayed 2.2 seconds leaves selected fallback geometry stable; blocked fonts leave readable text. Command dialog opens/closes through real clicks. Widths 320, 393 and 1440px fit without horizontal overflow; normal and fallback screenshots were inspected. These are browser emulation checks, not a physical iPhone or a general performance-score certification.
- Local runtime responses: imported font has public, max-age=31536000, immutable; SSR HTML has font-src 'self'. No new reader JavaScript, font provider, paid service, credential, editor permission or database migration.


## Live verification, 30 November 2026

Production Worker version: `dd84cc80-5f31-41fd-b6a2-7cdb27242d8d`. Preview version: `149afe1a-803d-428c-8a1f-6e0db1836ced`. The application source commit is `f756dbe32449922de0b61c06ed4c189afe84f725`.

Live homepage, article and legal-page responses contain versioned preload URLs and the same-origin font policy. The actual font responses have one-year immutable caching. Brave's network protocol confirmed two heading-font cache hits across returning navigations. The live export's 59 post fingerprints exactly match the pre-deployment baseline.

[Archive run 46367391170](https://github.com/rizfahma/rizdotkim/actions/runs/46367391170) completed successfully. GitHub archive commit `360d4a792a07c8bc0d27ac5062a9ea272bc13ac0` and the live Pages manifest both have content hash `fc4090cb3d1683da7ee44786db33861c7c7c4acab3fee62129ba8af328c671a6`. All 59 published-version fingerprints match. The public mirror serves the new hashed Bricolage preload, its one-year font header and font-src 'self'. Verification used the immutable GitHub commit URL because its branch-addressed raw CDN response briefly retained the preceding snapshot.

The retained Pages branch received only its matching public header policy in `a067eb2`; the archive job copied the public reader files. No CMS database, private draft, comment email, App credential or permission was copied. Local test browser/server sessions were closed after verification. The full design-law recheck is in DESIGN-REVIEW.md.


## Homepage subtitle update

The homepage now uses Sentient for the follow-up introduction, as well as Bricolage for its name. It therefore intentionally preloads those two first-screen fonts. The earlier one-font homepage check describes the previous sans subtitle. Unused subsets and code fonts still load on demand; the automatic versioned caching and optional reading fallback remain unchanged.

## Unified introduction for the approved production reader design

The three homepage introduction lines now use one system sans family. The lead and follow-up are 18px desktop / 17px mobile; the supporting paragraph is 16px. The lead uses 600 weight and the remaining copy 400. The homepage returns to one purposeful preload (Bricolage for its actual heading); Sentient remains available and preloaded on article/project/legal reading pages. No font is added, replaced or remotely requested for this change.

## Smaller delivery of the actual heading weight

The current 800-weight headings now have a dedicated 38,320-byte Latin face, derived from the existing 76,868-byte variable source. Its original optical-size axis and all 268 glyphs remain; instantiated outlines and horizontal metrics match at six optical sizes. The original variable source, other weights and language subsets remain available. The footer name and reading reminder reuse weight 800 so normal-page reading does not download a second weight range. Public and comment-admin preloads use the new versioned asset. Its OFL is unchanged. Reproduction uses the optional pinned maintainer recipe in scripts/optimize-display-font.py; the regular build has no new dependency. Mobile measurements and font-request checks are in MOBILE-PERFORMANCE.md.
