---
title: "Privacy Policy"
date: "2026-11-29"
---

This is Rizqi Fahma’s personal blog. You can read its articles without creating an account.

## Comments

To leave a guest comment, you provide a name, email address and the text you want to publish. No account is required. Your name, private email, comment, submission time and any reply relationship are stored in Cloudflare D1. Email is required for new guest comments; older records may not have one. Comments are reviewed before publication. Approved names and comments are visible to other readers; pending and rejected comments are not returned by the public comment API.

Your email is restricted to the owner in the protected moderation interface and is never returned by the public comments API. It is retained with the comment for managing the conversation. A separate, optional checkbox records whether you want future newsletter updates, together with the consent time and notice version. Leaving it unchecked does not subscribe you. No newsletter is sent when you post, and any future mailing must provide a way to unsubscribe.

Please do not include private contact details or information you do not want to become public. Comment records are retained so conversations can remain available and moderation decisions can be managed. To request correction or removal, contact me using the links on the [About page](/about/).

New pending comments also trigger a private email alert to the owner through Cloudflare Email Service. The alert can include the submitted name, text, and article link. Delivery and retry records are stored with the comment so a failed email does not lose the submission.

## Spam protection

The comment form uses [Cloudflare Turnstile](https://www.cloudflare.com/privacypolicy/) for bot protection. It loads when you interact with the comment form, rather than when you begin reading an article. Cloudflare receives information needed to perform its security check.

The app also uses a secret-salted hash derived from the requesting IP address and the current hour to limit repeated submissions. The comment database does not store raw IP addresses. Temporary token fingerprints prevent reuse of a security check. Rate-limit entries expire after an hour and token fingerprints after ten minutes; expired entries are cleaned up when later comments are submitted.

## Loves

A heart lets you add or remove a love for an article. The public count is stored in Cloudflare D1. Tapping a heart sets a signed, Secure, HttpOnly, same-site cookie named `__Host-riz-love` for up to one year. We store a hash of its random browser identifier with the post you loved, not your name or email. Reading counts alone does not set this cookie.

The cookie remembers your selection on this browser. Clearing cookies or using another browser can create a separate reaction, so these counts do not represent verified individual people. Reaction records remain with the article’s count. A secret-salted hourly IP hash limits excessive writes; raw IP addresses are not stored in the reaction database.

## Owner administration

The private moderation page uses Cloudflare Access email-code sign-in for the owner’s allowed accounts. Its session lasts eight hours. Moderation records include the verified owner email, action, comment identifier, and time so changes can be traced. Pending and rejected comments and these audit records are restricted to the owner. The admin page does not load the site’s analytics scripts.

## Saved entries

Bookmarks are stored locally in your browser. They are specific to that browser and are not sent to the comment API. Clearing your browser’s site data removes them.

## Analytics and hosting

The website is hosted on Cloudflare. Hosting and security services may process normal request information such as IP address, browser information, and the requested page.

The site also uses its existing analytics scripts at `stats.mumentum.net` and `stats-collect.prugress.com`. They load after the page has finished loading. The website does not load those scripts when the browser sends the Do Not Track setting `1`.

## External links and embeds

Some articles contain links or embedded content from other websites. These services have their own privacy practices. Remote article frames are lazy-loaded. Earlier GitHub discussions remain linked separately and follow GitHub’s sign-in and privacy practices.

This page will be updated when these features or data practices change.
