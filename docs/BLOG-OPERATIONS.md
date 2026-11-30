# Running riz.kim

Your everyday work happens in EmDash. You can write, edit, publish and manage the site from your phone. GitHub holds the theme and infrastructure; it is no longer where you need to write posts.

## Start here

- [Production dashboard](https://riz.kim/_emdash/admin/) changes the real blog.
- [Preview dashboard](https://preview.riz.kim/_emdash/admin/) is a separate practice site. Its posts, drafts, comments and loves do not synchronize with production.
- [Comment moderation](https://riz.kim/admin/) lets you approve, reject and reply to guests.
- [This operating guide](https://riz.kim/admin/guide/) is private. Bookmark it on your phone.

Sign in with one of your two permitted owner email accounts using the emailed Cloudflare Access code. Sessions last eight hours. Use your own account, keep your email secure and sign out on a shared device. There is no public registration for editors. Public readers do not need an account.

The mobile editor uses the menu button for navigation and **Settings** for advanced options. The writing toolbar stays reachable as you scroll. If the keyboard covers a control, dismiss the keyboard first.

## Contents

1. [Write and publish a post](#write-and-publish-a-post)
2. [Edit, schedule and recover](#edit-schedule-and-recover)
3. [URLs and permanent links](#urls-and-permanent-links)
4. [Homepage, pages and settings](#homepage-pages-and-settings)
5. [Images and artwork](#images-and-artwork)
6. [Menus and links](#menus-and-links)
7. [Comments, email and loves](#comments-email-and-loves)
8. [SEO that you can manage](#seo-that-you-can-manage)
9. [Backups and maintenance](#backups-and-maintenance)
10. [Troubleshooting](#troubleshooting)
11. [What is automatic and what needs development](#what-is-automatic-and-what-needs-development)

## Write and publish a post

Open **Blog posts → Add New**. Enter the **Post title** and **Writing**. Pressing Enter at the end of the title moves into the body. Write a useful, specific title rather than stuffing it with search keywords.

The native rich editor supports paragraphs, headings, lists, links and media. Use its insert/block controls to add content. Use H2 for main sections and H3 within them. The theme already supplies the H1 post title, so do not repeat it as an H1 in the body. Paste links into the link control and check their destination. For an image, write alternative text that describes information a reader would otherwise miss.

Open **Post details** to set:

- **Summary:** a short introduction used on the blog listing and as the default search description. This is different from the full article.
- **Post date:** the date displayed on the article. Changing it is not scheduling publication. A scheduled post with an old explicit post date will still display that old date.
- **Topics:** select appropriate existing topics. Topics power filtering; there is no dedicated category hierarchy in this theme. Adding a new choice to the topic vocabulary is a content-type configuration task, not typing an unsupported tag into the article.

Open **Artwork** to choose the background image or switch it off. Leave the image empty to inherit the site's artwork. Body images and social sharing images are separate choices.

Autosave starts with your first input, including an untitled composition. A recovery copy stays on this device. Once required fields are complete, the editor creates a private server draft automatically after a short pause. Look for **Saved to server**, then leave and reopen the entry to check it. **Saved on this device** means changes still need to sync. Autosave never publishes. Use **Preview** to check the page. Preview is an owner tool; do not send its private URL as the published article link.

Before publishing, open **Settings** and check the **Slug** and **SEO**. Then choose **Publish** and confirm. Open the public article URL to check the result, preferably in a private browser window. A saved draft is not proof of publication.

A new post automatically appears in the archive, homepage recent posts, search, RSS and sitemap once published and eligible for indexing. No code deployment is needed. Existing cached pages normally update through EmDash invalidation; allow a few minutes for public caches before treating stale content as a failure.

## Edit, schedule and recover

### Updating a published post

Open the article under **Blog posts**, edit it and wait for the draft to save. Ordinary content edits stay private until **Publish changes**. Preview, publish, then reopen the public URL. Other owners may be editing the same entry: respect conflict warnings and reload rather than repeatedly forcing an overwrite.

**SEO has a different save rule:** the native SEO panel saves its settings directly, including on an already published page. They are not staged with the body draft. Change live SEO deliberately, wait for the saved state and check the public metadata. A body revision restore does not roll back SEO settings.

### Scheduling

Use the publish menu's scheduling option, select a future date and time, and check the timezone shown by the editor. The site timezone is Asia/Jakarta; do not assume the phone's timezone is identical. Save the schedule and reopen to confirm it. The Cloudflare scheduler checks due publications each minute, so allow for that interval and caching. Use the native unschedule control to cancel, then check the entry again.

For a scheduled change to an already live article, the current version remains live until the scheduled update is published. Preview the draft before scheduling. Reopen the article after the target time and confirm the actual live result.

### Unpublishing, Trash and revisions

- **Unpublish** removes the live entry while retaining editable content. It is appropriate when an article needs to leave the public site temporarily.
- **Move to Trash** is recoverable. Open the collection's Trash view to restore it. Check its publication state after restoring; restore does not mean you should assume it is public.
- **Delete permanently** is destructive. Use it only when you genuinely no longer need the content and have an appropriate backup.
- **Revisions** in Settings lets you inspect and restore earlier content. Restoring creates or changes an editable version; verify it and publish if you want it live.
- **Discard draft changes** returns an unpublished edit to the current published content. Read the confirmation before discarding.

Comments and love records are stored separately. Trashing an article does not delete its conversation or loves. They become available with that same article identity when it is published again. Do not delete and recreate a post to rename its URL; a recreated post is a new identity.

### Recover writing after switching apps

The editor saves a device recovery copy while you type, before the first server save. Returning from Photos, reconnecting or signing in again retries syncing. An open image picker stays open even when the first draft finishes saving. Existing published posts save changes as drafts until you choose **Publish changes**.

If writing is missing, open the dashboard on the same browser and device, then choose its entry under **Continue writing**. When another device has changed the server version, choose **Restore device copy** or **Keep server view**. Restoring retains a separate copy of the server version for review. Do not clear browser storage while unsynced writing remains; private browsing and device storage loss can remove device copies. Server-confirmed drafts remain in EmDash.

For an editor tab opened before this update, save its current writing before reloading. The updated editor displays **Autosave on**. SEO settings remain separate: changing SEO on a live entry saves that metadata directly.

## URLs and permanent links

The **Slug** in Settings is the final part of an entry's public address. Use short, descriptive lowercase words separated by hyphens, such as `notes-on-learning`. Avoid dates unless the date is part of the subject. Check the preview address shown with the slug before publishing.

| Content | Address pattern | What you can change |
| --- | --- | --- |
| Blog post | `/blog/my-post/` | The post slug |
| Project | `/projects/my-project/` | The project slug |
| Legal page | `/legal/privacy-policy/` | The legal page slug; update footer links if renamed |
| Additional page | `/my-page/` | Its unique slug, outside reserved routes |
| Homepage | `/` | Its content, not its address |
| Built-in About, Work, Projects, Blog, Search, Saved and 404 pages | Their existing addresses | Their content, not the fixed slug |
| Work experience | Listed on `/work/` and About | The entry, not a standalone URL |
| Site settings | Shared across the site | Settings, not a standalone page |

Fixed page addresses are read-only in the editor because the theme's navigation and routing depend on them. Global URL patterns in Content Types are implementation settings. Changing those patterns alone does not create matching Astro routes. Keep them as listed above unless the theme is updated too.

### Renaming an existing article

Change **Slug**, save, then **Publish changes**. EmDash creates a permanent redirect from the previous published address when the new version is published. Test both the old URL and the new one. Update internal links and menus to point directly to the current address instead of relying on redirects forever.

Comments, loves and readers' saved posts use stable article identities, so a slug change keeps them attached to the same article. Legacy articles retain their original keys; new articles use an internal permanent key. This is automatic. Never edit reaction database keys yourself.

Avoid reusing an old slug for an unrelated new article. That creates ambiguity with its existing redirect and old external links. Do not create redirect loops or long chains.

### Redirect manager and deleted pages

Open **Redirects** in the dashboard for explicit redirects and the 404 log. Use **301** for a permanent move and **302** for a temporary move. Use root-relative destinations for internal pages, such as `/blog/new-address/`. Keep the destination public and relevant. A redirect is navigation, not a canonical setting.

After removing a page, redirect its old address to a genuinely useful replacement if one exists. Otherwise let it return a real 404, or use the native **410 Gone** option where available for intentional permanent removal. Do not redirect every missing article to the homepage. Trashing a page does not automatically invent an appropriate replacement.

Built-in pages can fall back to the theme's default text if unpublished or missing. Therefore, unpublishing the Homepage or a built-in Pages entry does not reliably remove that public route. Edit those entries in place. For an intentional removal of a built-in route, change its routing in code.

## Homepage, pages and settings

Each collection shows only its relevant editor groups. Expand the secondary groups when you need them. Save, reopen, preview and publish content changes in the same way as a post.

| Where to edit | What it controls |
| --- | --- |
| **Homepage → existing Homepage entry** | Hero title, bio lines, introduction, hero artwork and visibility, browse button text, recent-post labels and search description. Latest posts and counts remain automatic. |
| **Pages → About** | Visible heading, introduction/body, profile name and handle, work-section heading, links and artwork. Work entries themselves live in Work experience. |
| **Pages → Work / Projects / Blog** | Archive title, introduction/body, relevant labels, optional links and background. The actual lists come from their own collections. |
| **Pages → Search / Saved / Not found** | Their relevant page text, empty states/actions and artwork. Search, personal saved-post behavior and HTTP status remain automatic. These utility pages stay out of search indexing. |
| **Work experience** | Company, role, start/end or current status and description. Publish to update both Work and About. |
| **Projects** | Title, summary, date, topics, live-site and source links, body and artwork. Each published project gets its own page. |
| **Legal pages** | Policy title, updated date, body and artwork. Review policy wording against the actual data practices; the CMS is not a legal reviewer. |
| **Site settings → existing Site entry** | Site name, footer text/name/destination and shared artwork defaults. Individual pages can override artwork. |

Use the existing Homepage and Site settings entries; do not create competing singletons. Additional Pages entries render at their slug, but they do not automatically gain a navigation link. Add that separately through Menus or a page link list.

## Images and artwork

Open **Media** to upload and manage files, or use the picker inside an editor. Use WebP, AVIF, JPEG or PNG. For the decorative artwork, a transparent or white-background image fits the current design. The theme resizes uploaded artwork through the existing bounded image pipeline.

There are three separate image roles:

1. **Background artwork** is decorative. It sits behind the layout and is not a featured content image. Keep lettering and essential information out of it.
2. **Body images** illustrate the article. Give informative images meaningful alt text, sensible dimensions and an optional useful caption. Avoid uploading huge camera originals when a compressed image is sufficient.
3. **SEO → OG Image** is the social sharing preview. Choose a clear landscape image that still works when cropped. If empty, a blog post uses its first body image, then the site's social preview as a fallback. Other pages use the site preview. Setting it does not place it inside the article body.

Uploaded images are publicly readable once their public URL is known. Do not upload private documents or credentials to a public blog media library. Removing an image from a post does not necessarily remove the file from Media. Before deleting a file, check articles, artwork, legal pages and SEO previews that may reference it; media deletion is not a substitute for editing references.

## Menus and links

Open **Menus** to manage the theme's existing navigation locations. Edit the menu already assigned to the location, change its labels, URLs and order, then save. The mobile public menu uses the same configured public navigation. Keep menu text short enough for a phone.

Do not add the editor or comment-admin URLs to public navigation. Bookmark the private dashboard instead. A menu link is public even if its destination later asks for sign-in.

Page link lists are separate from navigation. In a page's **Links** section, tap **Add link**, enter its label and destination, and choose whether it opens a new tab. Internal destinations should usually be root-relative (`/about/`); external destinations should include `https://`. Telephone and email links can use `tel:` and `mailto:` where appropriate. Save and publish the page, then click the actual public link to test it.

A menu change does not create content or rename its permalink. If a link is broken, correct its target or create and publish the target page.

## Comments, email and loves

### Comments and replies

Guests submit a name, mandatory private email and comment after a bot check. New comments remain **pending**, so the public site does not immediately display them. The public API does not expose email addresses. The owner receives a notification at the configured owner email address; pending comments also appear in [comment admin](https://riz.kim/admin/).

Use **Pending**, **Approved** and **Rejected** filters. Read the comment and choose **Approve**, **Reject**, or **Reply**. Replies are published as the site owner. Replying to a pending comment requires approving the parent too; read the confirmation. A rejected comment can be returned to pending. Refresh before acting if another owner has changed it.

Reply **inside comment admin**, not by replying to the notification email. There is currently no automatic email to a guest when you reply and no threaded email conversation. The comment is visible beneath its article after approval. Do not promise an email reply notification that the system does not send.

The comment admin includes an email status and a **Send test email** control. If an alert is missing, check Pending first, then spam and the notification status. Email delivery retries independently and does not block saving a comment. Preview comments do not send production owner alerts.

### Email records and future newsletters

New guest comments store the email privately in the comment database. Older comments may have no email because the field did not previously exist. The form records a separate optional newsletter consent flag and consent timestamp. An email being mandatory for a comment is **not** newsletter permission.

There is no newsletter campaign sender, subscription dashboard or unsubscribe flow yet. Before starting one, choose a newsletter service, import only explicit opt-ins, deduplicate and verify addresses as appropriate, and provide unsubscribe handling. Do not export all commenters as subscribers. Owner replies do not collect an owner email in the guest-email field.

### Loves and saved posts

Love counts are stored in the existing engagement database; the site does not need an always-on server for them. A signed browser cookie identifies a reader's love selection. This is a lightweight browser-based preference, not a verified count of unique human identities across devices. Clearing cookies or using another browser can change the reader's apparent selection.

Saved posts are stored locally in the reader's browser. They do not synchronize between devices, and clearing browser storage removes them. Both features keep using the same article identity when a slug changes. There is no owner control for arbitrarily inflating love counts.

## SEO that you can manage

Open an entry, choose **Settings → SEO**, and use the native fields. SEO is enabled for Homepage, public Pages, Blog posts, Projects and Legal pages. Work experience and Site settings do not have independent indexed pages; edit the SEO of the page that displays them instead.

- **SEO Title:** an optional search/social title. The theme appends the site name to the browser title. Leave it empty to use the normal entry title. Use a clear description of the page, not a list of repeated keywords.
- **Meta Description:** a concise, accurate summary. Leave it empty to use the page description or post summary; the article body is the last fallback. Search engines may choose a different snippet.
- **OG Image:** the image used when sharing a link. It is served from a public media address rather than the private editor endpoint.
- **Canonical URL:** normally leave empty. The theme then generates the page's current address. Use a custom canonical only when this page duplicates an original elsewhere, and enter that original's full public HTTPS URL. It is a signal, not a redirect or a guarantee of which URL a search engine chooses.
- **Hide from search engines:** use for a public page you do not want indexed. This does not make content private. It adds a noindex instruction and removes the page from the sitemap. Access protection is separate.

**Live-save reminder:** SEO fields on a live entry save directly. You do not need to publish a body draft to apply them. Verify the saved state and the public metadata. Content revisions do not include these SEO settings.

The private **Check published SEO** tool at the top of this guide reviews published entries on demand. It flags missing summaries/descriptions, duplicate body H1 usage, deliberate noindex settings and custom canonicals for review, with direct editor links. It is a practical checklist, not an SEO score, crawler or ranking prediction. It makes no external network requests.

### Before publishing

1. Make the title and first paragraph tell the reader what the page is about.
2. Add original, useful content. Use meaningful H2/H3 headings and descriptive link text.
3. Write a useful summary and check the permalink before the first publication.
4. Add alt text to informative images. Compress media; do not sacrifice speed for decoration.
5. Link to genuinely relevant posts and check external links.
6. Review SEO settings. Keep canonical empty for original content and noindex off for pages you want discoverable.
7. Preview at phone width, publish, then open the public URL and sharing preview.

### What the site generates

The theme emits a canonical link, title, description, Open Graph and Twitter metadata. Blog posts also receive BlogPosting structured data with the real title, publication date, author and custom sharing image when supplied. The homepage receives WebSite structured data. There are no fabricated reviews, ratings or unsupported business claims.

The [sitemap index](https://riz.kim/sitemap-index.xml) links to the public sitemap. Only published, indexable content with its own canonical address belongs there. Search, Saved, 404, private owner routes, drafts and trashed content are excluded. Preview is marked noindex and its robots file disallows crawling.

### Google Search Console

If the site is not already verified, add `https://riz.kim` in Google Search Console. A domain property uses DNS verification; keep the verification record afterward. Submit `https://riz.kim/sitemap-index.xml`. Inspect an important published URL and check Google's chosen canonical, indexing status and any errors. Use Google's Rich Results Test for article structured data. These accounts/tools are outside EmDash; this guide does not mean verification or submission has already happened.

A correct sitemap and structured data help discovery and interpretation. They do not guarantee indexing, rich results, rankings or traffic. Review Search Console occasionally rather than repeatedly changing URLs or metadata to chase a score.

## Backups and maintenance

Publishing content does not rebuild the site or require a Git push. Deployments are for theme, editor and infrastructure code changes.

The data has separate layers:

| Layer | What it stores | Recovery responsibility |
| --- | --- | --- |
| GitHub repository | Theme, routes, editor adapter, configuration, guide and the published reading snapshot | Reviewed code on main; the public snapshot on codex/engagement-origin. Private CMS and engagement data need separate backups. |
| CMS D1 database | Entries, drafts, revisions, SEO, menus, redirects, media metadata | Back up before schema changes or upgrades; retain Cloudflare recovery access. |
| Engagement D1 database | Comments, private email/consent records, loves, moderation and notification state | Back up separately and keep exports private. |
| R2 media bucket | Uploaded image files | Preserve files as well as database references. A D1 export alone cannot restore images. |
| Cloudflare configuration and secrets | Owner access, bindings, signing keys, delivery and schedules | Keep configuration documented and secrets in the appropriate managed settings. |

Use native content export where suitable, but do not assume a content export includes reaction data, all metadata or media bytes. A full restoration needs the correct matching layers. Ask for a verified full backup before an upgrade or a bulk cleanup. Do not restore preview over production, run a seed import over live content, or delete the retained Pages origin to tidy the account.

### Published reading archive

A GitHub workflow, **Sync public reading archive**, copies the published site to GitHub and [fahma.pages.dev](https://fahma.pages.dev). With publication-triggered sync enabled, publishing, Publish changes and scheduled publication automatically queue it. Live SEO updates, unpublishing and trashing a published entry also queue a sync. Rapid updates are combined for ten seconds; GitHub collection and the Pages build then take additional time. Saving a private draft or staging unpublished body changes does not publish them to the archive. The six-hour schedule remains a repair job and refreshes public comment/love snapshots between publications. You can also run the workflow manually in the repository's Actions tab.

The small read-only export Worker reads production through a service binding, so the GitHub runner does not need to pass the main domain's bot checks. It accepts anonymous GET/HEAD requests to public reader routes only, strips credentials and cookies, and rejects private routes and writes. It reads published content, public settings, SEO, menus, redirects, attached media, approved comments and aggregate love counts. It writes the public snapshot to the `archive/` folder on `codex/engagement-origin`. Cloudflare Pages builds that folder with `npm run build:archive`. No CMS is needed to read those archived pages.

The archive preserves its last successful snapshot when a sync fails. It is a reading fallback, not another editor: comments and loves are read-only snapshots, and their live actions link to riz.kim. Search, navigation, saved reading and copied links remain usable. Canonicals point to riz.kim and the mirror is marked noindex to avoid competing search copies. The manifest at `/_archive/manifest.json` shows its last successful sync.

Publishing updates riz.kim immediately; the archive follows after its background workflow and Pages deployment succeed. The workflow verifies the live static content hash before reporting success. Unchanged output skips a commit and build; failures retain the previous readable copy and publication jobs retry. The coordinator sleeps when idle. In EmDash, the dashboard shows **Backup status**. On a post, tap **Backup** below its save status to check GitHub and fahma.pages.dev separately for the published version. Open its details to **Retry sync** after a failure, without publishing a private draft. **Check again** refreshes status without starting a build. See [the backup status guide](https://github.com/rizfahma/rizdotkim/blob/main/docs/SYNC-STATUS.md). Owners can also inspect [private sync health](https://riz.kim/admin/archive-sync/status.json) for enabled, pending, running and last-success status, and review [archive runs](https://github.com/rizfahma/rizdotkim/actions/workflows/public-archive.yml). The dedicated GitHub App is restricted to this one repository and Actions permissions, and its key is a Cloudflare secret. The main editor receives no GitHub credential.

[GitHub schedules](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) can be delayed and public repositories can have scheduled workflows disabled after 60 days without repository activity. The publication trigger is independent of that schedule. Check Actions periodically or run the workflow manually. This cannot guarantee permanent hosting if the GitHub or Cloudflare accounts are closed.

Only published, public data belongs in this public repository. Drafts, device recovery copies, pending comments, commenter emails, newsletter consent, owner accounts and secrets are excluded. Trashing a post removes it from the next archive snapshot, but previous public Git commits retain old published versions. For confidential removal, contact the maintainer to handle repository history and existing deployments separately. The archive is not a full private database restoration backup.

The retained Pages origin currently signs love cookies. Its signing key preserves returning readers' selections. Do not reset or copy that secret, disconnect the origin, or deploy the main EmDash build to it as a routine maintenance action.

The focused editor is version-checked against EmDash 1.6.0. Avoid one-click core or plugin updates on production: test compatible package updates, schema changes, editor patches, saving, publishing and reaction behavior in preview first, then deploy deliberately. Do not install arbitrary plugins to reproduce every WordPress feature; each adds code, permissions and maintenance.

Most private tools run only when opened. The SEO audit is on demand, not an always-running crawler. The public reader does not load this guide or the EmDash editor application. Cloudflare resource charges depend on actual Workers, D1, Images, R2 and email usage; this guide does not establish a fixed monthly bill. Review account billing and usage before making cost claims.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| A saved edit is not live | Reopen the entry. Is it a draft, pending change or scheduled update? Use Publish changes, then check the public page after caches update. |
| An SEO change appeared before the draft was published | Native SEO saves directly on live entries. Reopen Settings → SEO and restore the intended values there. |
| A post is absent from the sitemap | Confirm published status, noindex off, no custom canonical to another URL and a working public route. Utility pages are intentionally excluded. |
| An old article link broke after renaming | Check that the rename was published and inspect Redirects. Test the old and new URL. Avoid a loop or slug reuse. |
| A public menu link is wrong | Edit the assigned menu location, not just the page's own link list. Confirm the target is published. |
| A background image does not change | Check Artwork, the visibility switch, inherited Site settings, the saved draft and publication state. |
| A sharing image looks old | Confirm SEO's OG Image and its public URL. Social platforms keep their own caches and may need a refresh in their sharing debugger. |
| A guest cannot comment | Check mandatory email, bot check, publication state and the on-screen error. Repeated submissions are rate-limited. |
| No comment email arrived | Check Pending in comment admin first, email spam, status and test delivery. The comment can be saved even if email is delayed. |
| Access code expired | Request a fresh code from the correct allowed email account. Do not share a session or change access rules to work around it. |
| A link, image or layout is broken | Save your work, capture the exact URL and visible error, and report it. Do not solve it by deleting database rows. |

## What is automatic and what needs development

Everyday writing, editing, scheduling, revisions, recoverable Trash, menus, redirects, media, SEO fields, comments and owner replies are available now. Public routes, latest-post listings, search, RSS, sitemap and reaction identities follow publication automatically.

New layouts, custom route patterns, a different heading font, new topic choices, newsletter campaigns, guest reply email alerts, bulk subscriber export, extra editor accounts and a full backup/restore UI are separate changes. They are not hidden controls in the current dashboard. This keeps the reading experience small and avoids adding services merely to imitate a large WordPress installation.

### Source references

This guide follows the installed EmDash behavior and the site's implementation. Search guidance is based on Google's [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [canonical URL guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [redirect documentation](https://developers.google.com/search/docs/crawling-indexing/301-redirects), and [Article structured data documentation](https://developers.google.com/search/docs/appearance/structured-data/article). The CMS's source and release information are in the [official EmDash repository](https://github.com/emdash-cms/emdash).
