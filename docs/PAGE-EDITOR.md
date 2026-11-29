# Managing the site from a phone

Open [the production dashboard](https://riz.kim/_emdash/admin/) and sign in with either existing owner account. No new account or permission is needed. The isolated [preview dashboard](https://preview.riz.kim/_emdash/admin/) remains separate; edits do not synchronize between environments.

| Content menu | What to edit |
| --- | --- |
| Homepage | Home hero, introduction, labels and flowers. See HOMEPAGE-EDITOR.md. |
| Pages | About, Work introduction, Projects introduction, Blog introduction/count, Search, Saved and the not-found page. Open the existing entry. |
| Work experience | Company, role, dates and body. Published entries appear on both About and Work, newest first. |
| Projects | Project title, summary, body, topics, date, website/source links and background artwork. Three original template projects remain private drafts. |
| Legal pages | Existing privacy/terms text, links in the body, update date and background artwork. |
| Site settings | Site name, footer name/text/link, shared background artwork and its master visibility switch. Open the existing entry. |
| Blog posts | Existing posts, body links and per-post background artwork controls. Keep existing post slugs unchanged. |
| Menus | Header, More, footer and legal navigation links, labels, order and new-tab behavior. |

The page title is used in the browser tab. The visible heading is the headline readers see. Introduction text preserves line breaks. Page content is the normal rich editor: paragraphs, headings, lists, links and optional media. About also has explicit profile name, handle and Work heading fields. Fields marked About, Saved or not found apply only to those templates; leave them alone on other pages.

The Links list has an **Add Item** control. Open a row to edit its label, destination and new-tab setting. Use a normal `https://` link, a site path such as `/blog/`, or an email/phone link. Remove a row to remove that link. Invalid executable schemes are rejected by EmDash and filtered again when rendering. Inline body links use the normal editor's link control.

Edits autosave as a draft. Reopen to confirm persistence, use **Preview draft** when available, then **Publish changes** and confirm. Only publishing changes what readers see. Unpublishing a page/project/legal entry hides its public route; unpublishing work experience removes that item from both lists. Work entries have drafts and history but no misleading preview button for a list-only item. Settings revert to their original defaults when unpublished. Keep existing page slugs unchanged, including `404` for not found. A newly created and published Page gets `/<slug>/`; add it to Menus if it should appear in navigation.

For artwork, select/upload through the native image picker. Prefer WebP, PNG, JPEG or AVIF with a transparent or white background. Uploads are optimized through the existing Cloudflare image binding and R2 storage. A page's empty selection inherits the shared background; an empty shared selection retains the original forest print. A page's Show background artwork switch hides only that page's decoration; the Site settings switch disables secondary backgrounds globally. The homepage keeps its separate flower and visibility controls. From URL accepts HTTPS raster image links; those are loaded directly without a referrer and keep their source file size, so uploading is recommended.

Blog count templates support `{count}`, `{first}` and `{last}`. Saved supports `{count}` and `{entries}`. The last token supplies entry/entries. Archive filtering, dates, saved storage and publishing logic remain automatic. This is content editing within the current design; layout and security changes still use a code release.

# Implementation and release checks

Page content is queried server-side with EmDash cache hints. Published entry, collection and shared-settings changes invalidate dependent cached HTML, including the work lists and sitemap. No reader React island or page-builder runtime was added. Existing media URL validation and bounded image transformations are reused. Navigation and new-tab links retain safe URL checks and noopener/noreferrer.

The five new collections are defined in `shared/pages.ts`; source-preserving migration defaults are in `seed/site-content.json`. `scripts/create-site-content.mjs` prepares those defaults without changing the 58 blog records or homepage entry. The main import generator includes the same models for a fresh installation. Never seed over an existing production database. `scripts/install-site-content.mjs` uses the native authenticated schema/content APIs and adds only missing fields/entries; it preserves existing content and drafts, including the owner's homepage draft. It does not bypass database guards or modify access policies.

Run `node tests/pages.integration.mjs` only against the initialized disposable localhost CMS on port 4333. It checks draft privacy, publication, executable-link rejection, anonymous optimized artwork, visibility, shared footer updates, work appearing in both pages, project links and sitemap, and escaped text. Mutated fixtures are restored in a finally block, with explicit nulls for cleared optional media/links because native updates merge omitted properties.
