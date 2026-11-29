// Use only binding types in the shared Astro project, without replacing browser DOM globals.
type D1Database=import('@cloudflare/workers-types').D1Database
type R2Bucket=import('@cloudflare/workers-types').R2Bucket
type KVNamespace=import('@cloudflare/workers-types').KVNamespace
type Fetcher=import('@cloudflare/workers-types').Fetcher
type ExecutionContext=import('@cloudflare/workers-types').ExecutionContext

// Keep the platform's handler types, with the DOM Response used by Astro.
type PlatformHTMLRewriter=import('@cloudflare/workers-types').HTMLRewriter
type WebHTMLRewriter=Omit<PlatformHTMLRewriter,'on'|'transform'>&{on(...args:Parameters<PlatformHTMLRewriter['on']>):WebHTMLRewriter;transform(response:Response):Response}
declare const HTMLRewriter:{new():WebHTMLRewriter}
