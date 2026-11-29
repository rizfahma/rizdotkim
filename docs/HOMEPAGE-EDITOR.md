# Editing the homepage from your phone

Open https://riz.kim/_emdash/admin/content/homepage and sign in with your existing owner account. Open the existing **Rizqi Fahma.** entry. You can change the hero title, both bio lines, introduction, button/section labels, search description and artwork. Existing content autosaves into a draft; use **Publish changes** and confirm when ready. Reopen the editor to check the saved value, and open the homepage to see the published version.

The focused form starts with **Homepage text**: the hero title, both bio lines and introduction. Open **Artwork** to select/replace the image or change visibility. Open **Buttons and labels** for button copy and section headings, or **Search description** for the search snippet. These sections stay open while you type. Collapsed fields retain their saved values.

On a phone, the native action toolbar stays above the scrolling form. Preview and publishing have visible labels and 48px minimum touch targets; **Settings** opens the existing advanced panel. Saving a draft does not change the public homepage. **Publish changes** still asks for confirmation. Unpublish remains available but comes after the view/preview actions, so it is not the first action in the phone toolbar.

These fields are plain text; the site keeps the typography, layout and spacing. Use **Preview draft** to check changes before publishing. Header/footer navigation continues to be edited under **Menus**. Latest posts, dates and the entry count update automatically.

For artwork, choose **Replace** (or **Select image** when empty), then choose a library item or upload one from your phone. WebP, PNG, JPEG and AVIF are accepted. Transparent or white-background artwork fits the existing ink treatment best. Prefer uploading: this gives the site an owned, optimized copy. **From URL** also accepts a public HTTPS link ending in one of those image extensions; linked images depend on the original host and retain its file size. Removing the selection uses the original flower print; turning off **Show hero artwork** hides it. Publishing is required for readers to see a changed selection. Keep the homepage slug `home`; edit this existing entry rather than creating another homepage. The **Explore button** label can contain `{count}` to include the automatic post count.

An unset visibility value on an older entry displays as on, matching the public renderer's inherited default. Opening the editor does not rewrite that value; using the switch saves an explicit choice.

The preview has its own editor and content at https://preview.riz.kim/_emdash/admin/content/homepage. Changes there do not synchronize with production. Existing preview drafts are preserved.

## Implementation and performance

The `homepage` collection is a small, separate EmDash content type with native drafts, revision history and an image picker. Its public `home` entry is queried server-side alongside the post list. Astro receives the entry's cache tags so native publication invalidates the cached homepage. The original values remain a fallback for a missing/unpublished entry. Blog posts, engagement data, reaction signer, owner allowlist and public navigation are not changed by the homepage model.

The fallback flower stays the same 44,668-byte static WebP. Uploaded raster artwork is rendered through Astro's Image component and EmDash's official storage-backed Cloudflare endpoint. Source bytes come directly from R2, avoiding a fetch through the owner-protected CMS path. Dimensions are capped at 800px, responsive candidates are bounded, output uses WebP quality 75, and the image endpoint carries the native media cache tags for replacement/deletion. Linked HTTPS raster images are browser-only, with no referrer; the server never fetches or transforms an arbitrary owner-supplied remote address. The page adds no reader-side JavaScript or React island.

The adapter uses its documented custom-image mode so it preserves EmDash's image endpoint. Both environments explicitly retain the existing IMAGES binding. This avoids the stock endpoint's null `fit` transform error and keeps original-file `/media/` links available. Uploaded artwork ignores cached URLs/provider metadata and constructs its own storage reference; ordinary text is escaped by Astro.

`shared/homepage.ts` holds the new-install schema and original defaults. The retained content-import generator includes that model in both seed files. Existing databases are evolved through EmDash's authenticated schema/content APIs; changing a seed does not overwrite live content. Do not import engagement migrations into the CMS DB or seed over an existing site.
