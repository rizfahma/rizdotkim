# Managing the site from a phone

Open [the production dashboard](https://riz.kim/_emdash/admin/) and sign in with either existing owner account. No new account or permission is needed. The isolated [preview dashboard](https://preview.riz.kim/_emdash/admin/) remains separate; edits do not synchronize between environments.

| Content menu | What to edit |
| --- | --- |
| Homepage | Home hero, introduction, labels and flowers. See HOMEPAGE-EDITOR.md. |
| Pages | About, Work introduction, Projects introduction, Blog introduction/count, Search, Saved and the not-found page. Open the existing entry. |
| Work experience | Company, role and dates first; open Description for role details. Publishing updates both About and Work. |
| Projects | Title, date, summary and description first; open Topics, Links or Artwork as needed. Three original template projects remain private drafts. |
| Legal pages | Page title, last-updated date and legal text first; Artwork is separate. |
| Site settings | Site name first; open Footer for its text/name/link or Shared artwork for page backgrounds. Open the existing entry. |
| Blog posts | Title and writing first, with Post details and Artwork sections. See POST-EDITOR.md. Post slugs are editable; publish a rename to redirect the old address and retain engagement. |
| Menus | Header, More, footer and legal navigation links, labels, order and new-tab behavior. |

Pages shows only the fields used by the entry you open. About starts with **About you**: your name, handle, introduction, About text and Work section heading. Other pages start with their heading, introduction and additional text. Saved also shows its empty-list message and button; the not-found entry shows its return button. Work history itself is in **Work experience**, also linked from About.

Below the text, tap **Links**, **Artwork** or **Page settings** to open that section. They stay open while you type. Page settings contains the browser title and search description; Blog and Saved also include their count formats. On a new page, its required name stays in the main form. Introduction text preserves line breaks. The body uses the normal rich editor for paragraphs, headings, lists, links and optional media.

In **Links**, tap a named row to edit its label, destination and new-tab setting. **Add link** opens a new row ready to edit; the trash control removes that row. Use a normal `https://` link, a site path such as `/blog/`, or an email/phone link. Invalid executable schemes are rejected by EmDash and filtered again when rendering. Inline body links use the normal editor's link control.

Edits autosave as a draft. Reopen to confirm persistence, use **Preview draft** when available, then **Publish changes** and confirm. Ordinary content requires publication. SEO settings on live entries save directly. Unpublishing a custom page/project/legal entry hides its public route; built-in Pages and Homepage can fall back to theme defaults; unpublishing work experience removes that item from both lists. Work entries have drafts and history but no misleading preview button for a list-only item. Settings revert to their original defaults when unpublished. Keep existing page slugs unchanged, including `404` for not found. A newly created and published Page gets `/<slug>/`; add it to Menus if it should appear in navigation.

For artwork, select/upload through the native image picker. Prefer WebP, PNG, JPEG or AVIF with a transparent or white background. Uploads are optimized through the existing Cloudflare image binding and R2 storage. A page's empty selection inherits the shared background; an empty shared selection retains the original forest print. A page's Show background artwork switch hides only that page's decoration; the Site settings switch disables secondary backgrounds globally. The homepage keeps its separate flower and visibility controls. From URL accepts HTTPS raster image links; those are loaded directly without a referrer and keep their source file size, so uploading is recommended.

The Artwork summary says **Shared image**, **Custom image** or **Hidden**. The **Shared artwork settings** link opens Site settings separately, so you can finish or publish the current page before changing the site's shared image.

Blog count templates support `{count}`, `{first}` and `{last}`. Saved supports `{count}` and `{entries}`. The last token supplies entry/entries. Archive filtering, dates, saved storage and publishing logic remain automatic. This is content editing within the current design; layout and security changes still use a code release.

Work experience, Projects, Legal pages and Site settings use the same phone toolbar as Homepage and Blog posts: labeled view/preview/publish controls above the scrolling form, 48px minimum targets and a **Settings** button for advanced metadata. Required dates stay in the main form. Enter at the end of a Project or Legal title focuses its visible writing area; Company and Site name remain ordinary inputs. Work has no separate draft preview because an entry appears within the About/Work lists.

For a current job, put **Present** in End date or current status. For a project, use **Links** to change its website or source-code destination; links in the description use the rich editor. Site settings' **Footer** controls the signature link, while **Edit navigation menus** opens the separate navigation editor. **Shared artwork** explains its site-wide effect and the independent homepage image. Empty artwork on a Project or Legal page inherits the shared image; an empty shared selection uses the original forest print. An unset visibility value displays as on, matching the public default, without rewriting the stored record.

Save/reopen to check the draft, then publish and confirm. Publishing Site settings can update many pages at once; previewing its entry shows the homepage rather than every affected footer/background. Its shared artwork applies to secondary pages, while Homepage has separate controls. Existing entries, slugs and access permissions remain in place.

# Implementation and release checks

Page content is queried server-side with EmDash cache hints. Published entry, collection and shared-settings changes invalidate dependent cached HTML, including the work lists and sitemap. No reader React island or page-builder runtime was added. Existing media URL validation and bounded image transformations are reused. Navigation and new-tab links retain safe URL checks and noopener/noreferrer.

The five new collections are defined in `shared/pages.ts`; source-preserving migration defaults are in `seed/site-content.json`. `scripts/create-site-content.mjs` prepares those defaults without changing the 58 blog records or homepage entry. The main import generator includes the same models for a fresh installation. Never seed over an existing production database. `scripts/install-site-content.mjs` uses the native authenticated schema/content APIs and adds only missing fields/entries; it preserves existing content and drafts, including the owner's homepage draft. It does not bypass database guards or modify access policies.

Run `node tests/pages.integration.mjs` only against the initialized disposable localhost CMS on port 4333. It checks draft privacy, publication, executable-link rejection, anonymous optimized artwork, visibility, shared footer updates, work appearing in both pages, project links and sitemap, and escaped text. Mutated fixtures are restored in a finally block, with explicit nulls for cleared optional media/links because native updates merge omitted properties.

The focused editor is a private presentation adapter, not a new content schema or save API. `shared/page-editor.mjs` chooses the displayed field groups for Pages, Homepage, Blog posts, Work experience, Projects, Legal pages and Site settings. The native editor retains the full record, draft state, validation, revision handling and publishing payload, including values not displayed for that template. Unknown collections retain their native forms. Native link repeaters gain compact rows and keyboard-operable edit buttons. The six collection editors other than Pages use the native pinned action bar on mobile, with labeled controls; publish/save handlers and confirmations are unchanged.

`scripts/prepare-cms-editor.mjs` applies the adapter during install, development and builds. EmDash 1.6.0 has no per-entry field-layout hook, so this deliberately pins the adapter to that admin version and verifies the pristine source hash before patching. A changed SDK fails the build with a review instruction rather than silently applying an incompatible patch. Review and retest this adapter when upgrading EmDash. `node tests/page-editor-layout.test.mjs` checks template selection and new-page requirements. No reader asset, database migration, access policy or service is added by the editor adapter.

`node tests/writing-editor-layout.test.mjs` covers Homepage/Blog field grouping, complete field access, required new-entry fields and the display-only inherited artwork default. That default never populates the native record or save payload unless the owner uses the switch.

`node tests/content-editor-layout.test.mjs` covers the remaining four collection layouts, complete/unique field access, visible required fields, future schema additions, inherited artwork states and non-mutating record/schema presentation. Tests and browser fixtures never target a remote database for write/publish checks.
