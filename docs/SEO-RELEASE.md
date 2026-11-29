# Owner guide, SEO and permalink maintenance

The operating guide is `docs/BLOG-OPERATIONS.md`, rendered privately at `/admin/guide/`. The native dashboard links to it and an on-demand published-content SEO checklist. No guide script or audit query runs on reader pages. Access, no-store headers and noindex follow the existing owner guard.

The theme consumes native EmDash SEO metadata, with title/description fallbacks, public social-image URLs, validated canonicals, robots instructions and escaped BlogPosting/WebSite structured data. Utility pages stay noindex. The sitemap excludes utility routes, noindex entries and pages canonicalized elsewhere. SEO is native live metadata, separate from body drafts and revisions; the editor and guide explicitly disclose that save behavior.

## Stable reaction identities

`shared/legacy-post-identities.json` freezes the original native article IDs and engagement keys from both databases before this release. Do not regenerate it from URLs after owners rename posts. Legacy keys preserve existing votes, signed browser selections, comments and saved posts. Future articles use `p-` plus their immutable native ID. The API resolves current URL aliases to that identity before writing; old URL aliases cannot create a second vote. The frozen reference redirects to the current public URL for email/comment links.

No comment or love records are migrated. The retained Pages love origin uses the same resolver and frozen map while keeping its existing signer secret. Only its reviewed backend files and TypeScript JSON setting change. Never deploy the EmDash build to the retained Pages project.

EmDash publishes staged slug changes and creates native permanent redirects. Fixed built-in page slugs and the theme's global route patterns are read-only in the private editor. The version-checked adapter also lets Content Types save an unchanged singleton route pattern such as `/`, which native validation otherwise rejected.

## Verification before release

- Production build: Astro, API and notification-worker type checks; environment/binding guard passed.
- Pure SEO tests: canonical URL safety, JSON-LD escaping, metadata precedence, sitemap eligibility and all 60 frozen legacy identities.
- Disposable loopback integration: 23 checks covering draft isolation, publication, SEO live-save behavior, anonymous OG images, canonicals/noindex, native rename redirect, preserved comments/loves/browser selection/bookmark key, Trash and restore, guide audit and anchors.
- Existing page, writing and other content editor layout suites passed. Contact/privacy/moderation integration passed separately.
- Pointer-driven 393×852 editor: new writing and draft save, SEO and slug edits, reopen persistence, native publish confirmation and public output. Singleton settings save and route protection tested separately.
- Compiled guide at 393×852 and 1440×1000: chapter links, real audit action, horizontal reference-table scrolling, gutters and no viewport overflow. Scoped axe check on the guide main reported no violations after unique table labels were fixed. This is automated diagnostic coverage, not an accessibility certification.
- Signed-in preview owner guide checked 69 published entries. Homepage, Pages, Projects and Legal SEO controls saved through native UI; Posts already supported SEO.

## Design-law recheck

Re-read the supplied law in full against the changed surfaces. Reader composition, artwork, typography, public navigation and component styling are preserved. The new surface is a functional owner reference, not a new landing page; hero, signature artifact, pricing/testimonial, logo wall, marketing CTA and atmospheric-image prescriptions do not apply to it.

Checked type roles, line lengths, heading rhythm, table gutters, phone wrapping, icon/text alignment and contrast. Guide links use underlines without animated fills; native editor controls retain existing silver styling. There are no new Google fonts, gradients, pills, decorative ticks, icon tiles, floating cards, shadow halos, fake product windows, grids, grain overlays or theme toggles. The guide uses ordinary semantic type and quiet tonal table rows rather than a marketing composition.

Checked visible-by-default content, focus states, keyboard-reachable scroll regions, reduced motion inherited from the site, stable control positions and mobile touch size. No content is clipped by custom shapes or overlapping sections. Native settings panels and pointer controls were actually opened/clicked; guide anchors and the audit action were exercised. Compiled styling was checked because development-only inline CSS is blocked by the existing admin CSP. No production security policy was weakened to accommodate development tooling.

The remaining native admin visuals belong to the installed CMS. The adapter is reversible/idempotent and fails closed on an unreviewed SDK version or source hash.

## Mobile recovery and image follow-up

Mobile WebKit and Chromium at 393×852 passed 21 recovery checks: first-input and untitled writing, private automatic creation, document loss, offline recovery, denied saves, explicit conflict choice, preservation of both versions, first-save typing, image-picker handoff and navigation into a separate new draft. These are browser-engine tests, not a physical iPhone Photos-app test. Formatting menus and Settings were clicked; a displaced pseudo-element Settings label was corrected after screenshot inspection. The seven primary formatting actions fit without scrolling, and advanced native commands remain in More.

Uploaded images already existed in R2. Public `/media/` sources now normalize to the native R2 image transformer, with no remote-source allowlist expansion. All seven production responsive renditions of Me and Me Flowers returned 200 image/webp. Inline images fit the reading column and supply the sharing preview when no explicit SEO image is chosen. Original post contents are untouched.

Rechecked the design law against the final private controls: visible content, readable labels, actual centering, no edge clipping or overflow, 44px formatting and 48px publishing targets, stable hover position, existing silver states and no new decorative effects or reader JavaScript. Native CMS elements outside the changed scope keep their existing appearance. The static archive adds a short factual notice and read-only conversation/reaction snapshots, keeping the reader's typography and composition.
