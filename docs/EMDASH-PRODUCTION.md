# Production EmDash

Production reads and writes use `https://riz.kim`. The isolated preview remains at `https://preview.riz.kim`; its posts, reactions, comments and media no longer synchronize with production.

- Write and publish: https://riz.kim/_emdash/admin/
- Moderate and reply: https://riz.kim/admin/
- Reader: https://riz.kim/

Only `rixfahma@gmail.com` and `rizqifahma@gmail.com` may enter either owner interface. Cloudflare Access protects `/_emdash`, `/admin` and `/api/admin`, with email codes and eight-hour sessions. Server-side JWT verification independently checks the issuer, production audience, expiry and exact email allowlist. Existing SSO may avoid another code. CMS invites do not expand the edge or server allowlists.

## Writing from a phone

Open the writer, choose Blog posts, then create a Blog post. Enter Title, Summary and Post. The editor autosaves a private draft once required fields are complete, with device recovery from the first input. Check **Saved to server**, then use Publish and confirm Publish now when ready. Autosave leaves a draft private. Refresh to verify persistence. The settings control contains the slug and scheduling options. Individual article slugs can now be changed safely: publish the rename to create a permanent redirect, while comments, loves and bookmarks retain stable identities. See [the operating guide](BLOG-OPERATIONS.md).

The CMS Comments link opens the existing moderation interface. Guest comments remain pending until approved. Owner replies appear under the original comment. Alerts retain the private notification Worker and the previously configured recipient; notification delivery is queued after durable comment storage and never blocks the reader's response.

## Resources and migration

The main Worker is `rizdotkim`, on the `riz.kim/*` route. workers.dev and version preview URLs are disabled. Astro renders public HTML without React islands; React is limited to the private CMS. Public legal and project pages are also cached HTML responses so navigation changes can invalidate them. EmDash cache hints and Astro's Cloudflare provider invalidate public post, collection, RSS, search and sitemap responses after publishing or trashing.

| Binding | Production resource | Purpose |
| --- | --- | --- |
| DB | D1 `rizdotkim-cms` | EmDash posts, history and settings |
| COMMENTS_DB | D1 `rizdotkim-comments` | Existing live guest comments, moderation audit, loves and votes |
| MEDIA | R2 `rizdotkim-media` | Uploaded CMS media |
| SESSION | KV `rizdotkim-sessions` | Runtime sessions |
| COMMENT_NOTIFICATIONS | Worker `rizdotkim-comment-notifications` | Private email dispatch |

The fresh preview snapshot contained 58 published posts and no media. All post rows, including history-related identities and the recoverable preview test in Trash, were copied to the separate production CMS database. A complete-post SHA-256 comparison matched before launch. The site URL was changed to production, and D1 read replication enabled. The live engagement database was never replaced, imported over, or cleared. Private migration snapshots and backups are ignored in `output/`.

### Existing reaction identity

The original Pages LOVE_SECRET is deliberately retained where it already exists. Only `/api/loves` forwards through `globalThis.fetch(request)` to the underlying `fahma` Pages origin. Cloudflare Worker Routes bypass themselves on same-zone fetch, so this does not recurse. The request keeps its original host, cookies and Origin. New post validation on that backend uses the production CMS DB, so posts published from a phone can receive loves immediately. Both runtimes use the same live engagement DB.

The Pages production source branch is `codex/engagement-origin`, commit `c359cf4` at migration. Its production and preview automatic Git builds are disabled. Never deploy the main EmDash branch to this Pages project. The reaction origin's secrets remain unchanged, preventing returning readers from losing their selected hearts or counting twice.

## Code releases

Use Node >=22.23.4 (on this machine `/opt/homebrew/opt/node@26/bin`), then:

```
npm ci
npm run deploy:production
npm run check:preview -- https://riz.kim
```

The production command runs Astro checks, API and notification type checks, build assertions and Wrangler deployment. Root `wrangler.jsonc` is production; `wrangler.preview.jsonc` is the isolated trial. `npm run deploy:preview` selects it explicitly. Do not reuse production secrets or engagement bindings for preview. Neither command applies database migrations or resets content. EmDash handles its own CMS schema; `migrations/` belongs only to engagement.

The older Pages-only local commands and tests in repository history are not the EmDash runtime. Use `npm run dev`, a local CMS snapshot/seed and local engagement migrations when developing this branch. Local JWT fixtures and dummy Turnstile acceptance are restricted to loopback and must never be uploaded as production secrets.

## Recovery

Worker code can be rolled back to a prior tested Worker version without changing D1 or R2. For an emergency return to the legacy reader, remove only the `riz.kim/*` Worker route in the zone. The existing Pages custom domain remains behind it. This restores the legacy static posts and preserves comments, loves and signer; posts created after migration remain safe in the CMS DB but will not appear on that older static reader. Do not delete the CMS database or replay an old engagement snapshot during rollback.

Retain the private migration snapshots securely. Cloudflare D1 recovery and R2 storage remain the underlying recovery mechanisms; this release does not establish a new recurring backup schedule. Before a schema upgrade, snapshot the current CMS and engagement stores independently. D1's full export rejects FTS virtual tables, so use a table-aware export for the CMS rather than disabling its search indexes.

## Artwork

The home hero uses an original epic peony engraving, generated with the built-in image tool and exported to a transparent 480px WebP of 44,668 bytes. The dithered image stays behind the text, within the hero. It has no JavaScript drawing, animation runtime or external request. The approved silver controls, display type and reading type are retained. See [ARTWORK.md](ARTWORK.md) for the prompt and technical export.

## Navigation and article actions

EmDash Menus contains `primary` (Primary navigation), `more` (More options), `footer` (Footer links) and `legal` (Legal links). These are wired into the actual header and footer with native menu cache hints. Edit labels, URLs and ordering there; saving invalidates cached pages. The header shows two primary links to preserve phone space. Further primary links and child links appear in More, along with the More menu's own entries. Essential search and saved-list controls remain in the theme.

For a new empty environment, `node scripts/prepare-navigation.mjs` prepares `output/navigation-bootstrap.sql`. Review it, then apply it explicitly to the CMS DB and named configuration. It inserts only missing named menus and never overwrites existing owner menus. Do not apply it to COMMENTS_DB.

Comment, copy-link and love controls share one article action row. Phone labels shorten to Comment / Copy link / Love while keeping complete accessible names and 44px touch targets. Feedback appears below the row. The CMS Comments link performs a full navigation to the existing guest moderation screen rather than entering EmDash's separate unused comment storage.

## Release verification, 29 November 2026

Deployed production Worker version `e6dcc2f5-f364-47ad-919c-877a0b21dfe8` and isolated preview version `972d64b0-85cc-4b55-9a62-c18dc1d0a181`. The retained Pages reaction origin is deployment `947161db`, from `codex/engagement-origin`.

- Astro checks, standalone API types, notification Worker types, production build assertions and preview build assertions passed. The full npm dependency audit reported zero vulnerabilities.
- Both deployed domains passed all 58 original article routes, one H1 and no reader React islands, search-index coverage, canonical RSS URLs, missing-post 404s and anonymous private-route rejection. Production also passed the dynamic legal/project routes.
- The final production comparison preserved all 59 source CMS post rows exactly, including the old recoverable preview test. SHA-256: `2faa6ead36aa65fab402d14958d5d1078e9a03041fc23bcd522b33e8e28abd9c`. There are 58 published posts. The new production verification post is in recoverable Trash.
- Real owner production sign-in succeeded. In Brave with iPhone 16, 393×852 and Fast 4G emulation, a new draft was saved, refreshed and reopened with its title, summary and body intact. An anonymous request returned 404. Publishing returned 200 with the saved text; a primed homepage changed from 58 to 59, and search and sitemap included the post. After Trash, the public post returned 404 and homepage/search/RSS/sitemap returned to the original set. These are device-emulation checks, not a physical-phone test.
- Found and fixed missing RSS collection cache hints. Primed RSS and sitemap responses now invalidate with content changes.
- Before/after cutover hashes matched for comments, love counts, votes and moderation audit. A real browser retained its pre-migration signed love after cutover. The new CMS post accepted a love; only the test browser's added votes were removed afterward. No engagement snapshot was replayed into the live database.
- The four persisted menus contain 2 primary, 5 more, 4 footer and 2 legal items. A real owner changed the RSS footer label in the CMS; the anonymous site displayed it. Restoring the original label immediately refreshed the primed homepage cache. The restored label was verified on home, article and legal pages.
- The actual CMS Comments click now opens `/admin/` and recognizes the signed-in owner. The deployed moderator reports email alerts enabled. This release did not send another test email or claim a new inbox-delivery check.
- Real browser article actions align on one row with equal 44px heights at 1440, 393 and 320px. Copy feedback, comment jump, command search and the owner menu links work. No horizontal overflow was found at those widths; hero button and SVG centers match and hover does not move the button.
- Fresh Axe scans of home, archive and an article reported zero WCAG A/AA/2.1 AA violations. With JavaScript disabled, all 58 archive entries, the article body and the native More menu remained usable. These checks do not constitute accessibility certification.

Private raw snapshots, browser evidence, billing research and local test credentials remain ignored in `output/`; none belongs in the repository. Financial account details are not part of these deployment notes.

The final preservation pass restores the original two analytics providers only on `riz.kim`, after page load plus an idle delay, with Do Not Track honored. The isolated preview does not start those trackers.

The repository's remaining dependency alerts were isolated to the undeployed legacy chat relay's Wrangler 3 development tooling. That package now uses Wrangler 4.169.1 and matching Workers types; its separate npm audit reports zero vulnerabilities and its compile-only dry run passes. The legacy service was not deployed or otherwise changed remotely.

## Homepage, private bookmarks and reader contact

The writer is `https://riz.kim/_emdash/admin/`; moderation is `https://riz.kim/admin/`. Bookmark those on your phone. Owner tools are deliberately absent from public menus, and public navigation also filters reserved owner routes if a menu entry is added accidentally. Menus remain editable at `/_emdash/admin/menus`.

Edit homepage text and artwork at `https://riz.kim/_emdash/admin/content/homepage`: open the existing entry, edit its fields or select/upload artwork, then publish changes. No code deployment is needed for those edits. See [the phone editing guide](HOMEPAGE-EDITOR.md). Layout changes still use `src/pages/index.astro` and shared styles, released with `npm run deploy:production`; a GitHub push alone does not release the Worker. New posts should be written in EmDash; retained Markdown files are the migration archive and are not automatically imported on deployment. Keep the homepage slug `home`. Published post URL changes use native permanent redirects and stable engagement identities.

## Editable homepage release, 29 November 2026

Production Worker version `4abcefb2-8fbd-4bb8-96b6-1270b74790f1`; isolated preview version `530b87e4-306e-4a57-936e-94be4e20eecb`. Both CMS databases now have a separate 13-field Homepage collection and one `home` entry. The owner's saved preview changes were compared with the original values: only the first bio line differed. At their request, production now publishes **Just a regular person**. The preview draft remains intact. Production retains the same flower artwork, now selected from its own media library.

- Both release builds passed Astro, API and notification-worker types and their build assertions. The 58 original seed post records are unchanged. Remote before/after SHA-256 comparisons match for all post rows, comments and love counts/votes in both environments.
- Twelve loopback integration checks passed, including field validation, draft persistence/privacy, publication, escaped text, image delivery, linked raster references, artwork visibility and revisions. The test uploads its own existing flower fixture; it never connects to a remote CMS.
- The native editor at 393×852 saved, reopened and published text. Its actual Preview draft control rendered the saved draft while an ordinary public request retained the published content. The native image picker selected a From URL image, persisted it on reload and removed it successfully. Disposable local content was restored afterward.
- In the real owner production session, Brave iPhone 16 / 393×852 / Fast 4G emulation uploaded the existing flower, selected it, published and reopened the saved entry. The primed public homepage changed to the CMS image immediately. Its anonymous optimized image request returned 200, `image/webp`, 41,824 bytes, without an Access redirect. The owner's new bio was subsequently published through the same mobile interface and verified after reload and on the anonymous homepage.
- Live homepage browser checks at 1440×1000, 393×852 and 320×740 found no horizontal overflow, loaded artwork, 800 heading weight and no React islands. Browse opened Blog. Checked A/AA accessibility diagnostics reported no violations. The two public module URLs match the pre-change site exactly. A maximum-length unbroken-copy fixture exposed and then verified the fix for recent-heading overflow at 320px.
- Phone checks are browser emulation, not a physical handset test. The image size above describes the existing flower fixture; arbitrary linked images keep their source file size, so uploading is recommended. The complete design-law recheck is in DESIGN-REVIEW.md.

Verification artifacts are retained locally under ignored `output/homepage-*` files; private database snapshots are not committed. For local integration verification after initializing the supplied seed in the loopback CMS on port 4333, run `node tests/homepage.integration.mjs` with the supported Node version. Never run setup/import scripts over an existing remote database.

## All public page editors, 29 November 2026

Production version `a7397b17-6205-478e-ba91-de21bc29a08a`; preview version `12ed6761-f385-450e-80e6-b8de0f764f1c`. The [page editing guide](PAGE-EDITOR.md) maps each dashboard menu to its content. Pages now manages About, the Work/Projects/Blog/Search/Saved introductions and not-found content, plus new custom pages. Work experience, Projects, Legal pages and Site settings have their own native collections. Every public page can use shared or individual background artwork; blog posts also have an individual override. Header/footer navigation remains under Menus.

The existing owner sessions on both domains installed the new schema through authenticated native APIs and published the migrated entries. Each environment has seven page entries, two work entries, four projects (one published and three private drafts), two legal pages and one shared settings entry. Existing entries/drafts are skipped by the installer. The user's homepage draft was not imported over. Original Markdown remains a migration archive; routine content changes happen in the CMS.

Before/after comparisons preserve every pre-existing column value in all blog records, the complete menu records and the comment/love fingerprints in both environments. Only the two new optional artwork columns were added to the posts schema. The seed's 58 blog records and homepage entry also compare identically with the prior commit. Native database/media guards were not disabled, and the same owner access policy, notification binding and retained reaction origin remain.

Validation includes 23 loopback publishing/privacy/link/artwork checks, 24 route/viewport combinations, and an actual 393px CMS editing round trip for introduction, rich body and link changes: save, reload, draft privacy, publication and restoration. A separate lifecycle test creates a new page, verifies draft 404, publication and sitemap inclusion, then unpublishes it and verifies both route/sitemap removal. Re-running the installer creates no records or fields and preserves all sixteen migrated entries. Copy comparisons preserve the About, Work, project and legal bodies after normalizing smart punctuation/whitespace. The review fixed link-component padding, imported Markdown separators and narrow-tablet header overlap for long site names.

Nine live preview pages passed checked A/AA diagnostics, showed no overflow at the phone viewport and rendered without reader React islands. Both deployments retain cached public HTML, native content cache hints and the same bounded R2-backed artwork pipeline. No dependency, credential, access grant, service or public page-builder runtime was added. The small existing saved-list module now reads its count template from the page's HTML. Default layouts, typography, buttons and artwork are retained.

Final production verification also passed all 58 original article routes, search/RSS/404 checks and anonymous owner-route rejection. Nine live production pages passed the same phone-width overflow/island/accessibility diagnostics. The homepage still shows the owner's current bio and selected flowers. Wrangler's local startup profile measured a 108.2ms profile window with 94.9ms active time; this diagnoses local initialization only and is not a Cloudflare cold-start or mobile page-load measurement.

Authenticated phone-size write/reopen/publish checks ran against the local CMS with the same application and SDK. Real owner sessions performed initial publishing on both remote domains. A later native browser connection timed out, so a separate final production phone UI round trip is not claimed. Public live checks and anonymous private-route rejection are recorded separately. All phone checks are emulation, not a physical handset test. Local verification artifacts and private snapshots remain under ignored `output/pages-*` paths.

New guest comments require a private email. Migration `0004_comment_contact.sql` adds contact columns without replacing historical rows or reactions. The API stores normalized email, the independent newsletter opt-in, consent time when checked, and privacy notice version. The database also rejects new email-less guest inserts; owner replies and historical comments may have no email. Private owner moderation shows the address and preference. Public responses explicitly select only public fields. No address list is sent to a newsletter provider and commenting alone is not subscription consent. Addresses are format-checked, not mailbox-verified: confirm ownership before any future newsletter launch and provide unsubscribe.

The article shortcuts are a fixed bottom bar with safe-area padding and 44px controls. Page-bottom space protects the last content. Focusing the comment form hides the bar to keep the keyboard and fields usable. Copy and love retain their existing behavior and storage. No new public JavaScript dependency or background service was added.

Local regression evidence: 23 contact/privacy/moderation checks in `tests/comment-contact.integration.mjs`; browser checks at 1440×1000, 393×852 and 320×740, including real comment/copy/love/menu/search actions, no horizontal overflow and no automated WCAG A/AA findings on the checked article. Emulated widths are not a physical phone keyboard test. The same two-owner Access policy and original reaction signer are retained.

The command palette's results use white surfaces and subtle separators, intentionally overriding the silver treatment for this reading list. Hero and Blog headings use the real self-hosted ExtraBold (800) face. The legacy GitHub-discussions note has been removed. Nine isolated notification/outbox tests also pass after the email schema addition; no real email was sent for those tests.

Release 29 November 2026: production Worker `41ebf71f-aae3-4209-90d5-5930ef4d0531`, preview Worker `71da1df7-5d0e-4f8b-90c3-f585ac93a0a8`. Both engagement databases have migration 0004. Both persisted More menus now contain only Saved entries, RSS and Privacy. Before/after SHA-256 fingerprints match for all CMS post rows and existing engagement comments/votes/counts. All 58 original published routes, search, RSS, 404 and anonymous owner protection passed on both hosts. Live phone browser checks confirmed the fixed dock, required email, private-navigation removal and copy feedback. Production-computed styles independently confirmed white command rows and ExtraBold headings. API submission and contact privacy/moderation were tested with isolated loopback fixtures rather than sending artificial guest notifications to the real inbox.

## Focused mobile editor release, 29 November 2026

Production Worker `683af354-d4ff-4f46-8c50-b17453cd4f15`; isolated preview Worker `0089a5b6-c812-4c10-b30e-eb5798d3f5ca`. Pages now displays only the fields relevant to each template. About opens with profile and About text; Saved and 404 retain their own message/button controls. Links, Artwork and Page settings are separate native disclosures. Existing link rows start compact, with keyboard-operable edit buttons, wrapping labels and clear Add link wording. The native image picker, full record state, autosave, revisions and publishing remain in place. See [the updated editing guide](PAGE-EDITOR.md).

- Both deployments passed Astro, API/notification types, release builds and binding/build assertions. Template-selection tests cover all seven fixed page types, custom/new pages, non-Pages forms and non-mutating field presentation. The private SDK adapter is version/hash checked and idempotent; upgrades require review rather than silently applying an incompatible patch.
- Local browser checks covered all seven fixed page forms at 393px and 320px without horizontal overflow. A real 393px editing round trip added/edited/removed links, selected artwork, autosaved, reopened and published. Draft privacy and hidden-field sentinels were verified. The disposable local record was restored in a finally block. Required fields for a new Page are visible in the main form.
- Keyboard checks exercised link expansion/collapse; pointer checks exercised disclosures, settings and the native picker. An image-picker label contrast issue was fixed. Repeated automated A/AA diagnostics within the changed sections reported no violations; this is not accessibility certification. The full design-law recheck is in DESIGN-REVIEW.md.
- Signed-in owner sessions verified the actual deployed preview and production About forms at 393px, opened a named link row and opened/cancelled the image picker. Production Saved also showed its empty-state fields without About profile fields. These remote checks were read-only; no live content was published or modified for this release. Publishing/reopen tests used the loopback CMS. All phone checks are browser emulation, not a physical handset test.
- Both hosts passed all 58 original post routes, reader HTML, search, RSS, missing-post 404s and anonymous owner-route protection. Across production deployment, SHA-256 of the exact main HTML and script/stylesheet URLs matched for home, About, Blog, Privacy and the published project page. No public template or reader asset changed. No dependency, remote data migration, credential, access grant, service or notification change was introduced.

Local evidence remains ignored under `output/editor-*`. The version-checked adapter and field selection tests are committed; private session material and browser artifacts are not.

## Homepage and Blog post phone editors, 29 November 2026

Final production Worker `8882ee3c-ff0d-44b0-8f3e-5f03d3e9baaa`; isolated preview Worker `3df56201-7e0e-4b2c-9c59-b694aed0d453`. Homepage now starts with its four text fields, with separate Artwork, Buttons and labels, and Search description disclosures. Posts start with Post title and Writing, followed by Post details and Artwork. All collection fields remain reachable, new required fields stay in the main form, and unknown future fields remain visible. [Homepage instructions](HOMEPAGE-EDITOR.md) and [phone writing instructions](POST-EDITOR.md) describe the workflow.

The native action bar remains above the mobile scrolling canvas. View, Preview, publishing and Settings have readable labels, two aligned columns and 48px minimum targets on a phone. Unpublish follows view/preview actions on an already published entry. Native save/publish handlers, scheduling and confirmations remain intact. The existing guarded EmDash 1.6.0 adapter is extended rather than adding a new UI framework, save API or reader runtime.

- Both final builds passed Astro, API/notification types and binding/build assertions. Pure layout checks cover Homepage/Posts, non-mutating field definitions, complete field access, unknown fields, new-entry requirements and the Pages regression cases. The adapter was applied twice without changes to confirm idempotency.
- Local browser checks at 320px, 393px and 1440px found no horizontal overflow. Phone action controls have at least 48px height and shared row coordinates. Screenshots of text, writing and artwork were inspected. Automated A/AA diagnostics within the changed field groups and action toolbar reported no violations, without claiming accessibility certification.
- Actual 393px workflows edited Homepage text and artwork, saved/reopened/published, and preserved collapsed label/search values. A new post was written, saved as a first draft, reopened, given a summary/artwork and published. Anonymous requests retained the published homepage or returned 404 for the private post until publication. The native Preview control showed the saved private post draft, and the native mobile Settings panel opened. Fixtures were restored/unpublished locally.
- An existing post's body, topics, summary, artwork and date instant survived a title edit. The native API canonicalizes an ISO date's spelling from `Z` to `.000Z` without changing the instant. Enter at the end of the title still focuses Writing. No native publishing or metadata conversion logic was replaced.
- Found and fixed a misleading switch on older entries whose optional artwork flag is null. The public renderer treats that as inherited visibility, while the stock switch appeared off. A scoped display fallback now shows the correct on state without modifying record state or the native payload. Browser checks confirmed no write from opening the form, explicit off/on autosaves and correct state after reopening.
- Signed-in owner sessions verified the deployed Homepage and Posts layouts on preview and production at 393px. Production loaded the existing flower in its replacement picker; selecting it enabled Replace, then Cancel left the record intact. A production post showed its details, checked inherited artwork switch and pinned 48px actions. Remote checks were read-only: existing owner text, images and preview drafts were not edited or published for verification. Write/publish tests used disposable loopback content. All phone checks are browser emulation, not a physical handset test.
- The deployed preview and final production passed all 58 original article routes, reader HTML, search, RSS, missing-post 404s and anonymous owner-route rejection. Across production deployment, exact main HTML hashes and script/stylesheet URLs matched on Home, About, Blog, an article, Privacy and the published project. Public templates, reader assets, comments/loves storage, notification delivery configuration and access policies are unchanged. No dependency, database migration, service or credential was added.

Verification artifacts remain ignored under `output/mobile-writing-*` and `output/playwright/writing-*`; no private session material is committed. The detailed final design-law review is in DESIGN-REVIEW.md. Future EmDash upgrades still require reviewing the version/hash-guarded private adapter.

## Remaining content editors on mobile, 29 November 2026

Production Worker `59e1a52a-8a23-495b-904c-02c6b2e2a003`; isolated preview Worker `21f17d3b-30af-4659-861a-076db70f022d`. Work experience, Projects, Legal pages and Site settings now use focused native field groups and the existing labeled, pinned phone toolbar. Work keeps required company/role/dates visible and collapses its optional description. Projects separates Topics, Links and Artwork from its main writing. Legal keeps its update date and text together. Site settings separates identity, footer/signature and shared artwork, with a real shortcut to Menus. [The phone guide](PAGE-EDITOR.md) explains these sections and their publishing effects.

The customization extends the existing version/hash-guarded EmDash 1.6.0 adapter. It keeps native validation, state, autosave, first-draft handling, revisions, permissions, publishing and confirmations. All fields remain reachable exactly once, required fields stay visible, and future schema additions remain visible. Ordinary Company/Site name inputs do not jump into a hidden description. Display-only inherited artwork defaults now also cover Projects, Legal and Site settings without populating the record or native payload on open. No schema, access, binding, dependency, notification service or reader asset was added or changed.

- Before either deployment, all four editors passed actual 393px save, reopen and publish workflows in the disposable loopback CMS. Work role/description updates appeared on both About and Work. Project summary/website, Legal text and Site settings footer/link changes persisted; uploaded fixture artwork and on/off choices saved through the native controls. Optimized artwork loaded anonymously after publication. Site settings' shared image was verified on a secondary page, since the homepage has its independent artwork.
- Public requests did not see draft markers before publication. Untouched field values and date instants were preserved. Each original local record was restored and republished in a finally block, including explicit nulls for optional fields. The native Footer-to-Menus shortcut opened the real editor successfully. No test content was written or published remotely.
- Pure selection checks passed for the four new layouts plus the earlier Pages/Homepage/Posts regressions. They cover complete/unique field access, visible required fields, unknown future fields, non-mutating schema/data and inherited artwork state. Preparing the installed SDK twice was a no-op on the second run.
- Layout checks covered all four forms at 320px, 393px and 1440px; expanded sections also fit at 320px. No horizontal overflow was found, phone actions meet the 48px minimum, and action rows align. Settled screenshots were inspected. Automated A/AA diagnostics in the changed sections and toolbar reported no violations; this is not accessibility certification.
- Both builds passed Astro, API/notification types, Worker builds and binding/build assertions. Signed-in owner sessions opened the deployed four forms at 393px on preview and production, exercised their disclosures and confirmed visible role description, project links/artwork, Legal text/artwork and Footer/shared artwork. Production checks showed the pinned toolbar and 48px controls without overflow. Remote checks were read-only, preserving owner content and drafts. These phone checks use browser emulation, not a physical handset.
- Both deployments passed the 58 original post routes, reader HTML, search, RSS, missing-post 404s and anonymous owner protection. Exact main HTML hashes and reader script/stylesheet URLs matched before/after on Home, About, Work, Projects, an article, Blog, Privacy and the published project. Raw whole-response hashes vary even between unchanged requests because Cloudflare injects request-specific challenge parameters; they are not used as a content/design equality assertion. Public templates and styles, comments/loves storage and all owner access policies remain unchanged.

Ignored evidence is under `output/mobile-content-*` and `output/playwright/content-*`. The full design-law recheck is recorded in DESIGN-REVIEW.md. Private session material and raw browser snapshots are not committed.
