import type { PagesFunction } from '@cloudflare/workers-types'
import { resolvePublishedPost } from '../../shared/post-identity'

type Env = Cloudflare.Env
const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'" }
function json(data: unknown, status = 200) { return new Response(JSON.stringify(data), { status, headers }) }
function permittedHost(host: string) { return host === 'riz.kim' || host === 'preview.riz.kim' || host === 'localhost' || host === '127.0.0.1' }
function ready(env: Env) { return Boolean(env.COMMENTS_DB && env.TURNSTILE_SECRET && env.TURNSTILE_SITE_KEY) }
const clean = (value: string) => value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim()
async function digest(value: string) { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))).map(byte => byte.toString(16).padStart(2,'0')).join('') }

const getComments: PagesFunction<Env> = async context => {
  const url = new URL(context.request.url)
  const resolved=await resolvePublishedPost(url.searchParams.get('post')||'',context.env)
  if (!resolved) return json({ error: 'This post was not found.' }, 404)
  const post=resolved.key
  if (!ready(context.env)) return json({ enabled: false, error: 'Comments are being set up. Please check back soon.' }, 503)
  const cursor = Number(url.searchParams.get('after') || 0)
  if (!Number.isSafeInteger(cursor) || cursor < 0) return json({ error: 'Invalid comment page.' }, 400)
  try {
    type Row = { seq:number; id:string; name:string; body:string; created_at:number; parent_id:string|null; reply_to:string|null;is_author:number }
    const [page, total] = await Promise.all([
      context.env.COMMENTS_DB.prepare("SELECT c.seq, c.id, c.name, c.body, c.created_at, c.parent_id, c.is_author, p.name AS reply_to FROM comments c LEFT JOIN comments p ON p.id = c.parent_id AND p.status = 'approved' WHERE c.post = ? AND c.status = 'approved' AND c.seq > ? ORDER BY c.seq ASC LIMIT 41").bind(post,cursor).all<Row>(),
      context.env.COMMENTS_DB.prepare("SELECT COUNT(*) AS total FROM comments WHERE post = ? AND status = 'approved'").bind(post).first<{total:number}>(),
    ])
    const rows = page.results
    const visible = rows.slice(0,40)
    return json({ enabled: true, sitekey: context.env.TURNSTILE_SITE_KEY, comments: visible.map(({ seq: _seq, ...comment }) => comment), count: Number(total?.total || 0), nextCursor: rows.length > 40 ? visible.at(-1)?.seq : null })
  } catch { console.error(JSON.stringify({ event: 'comments_read_failed' })); return json({ error: 'Comments could not be loaded. Please try again.' }, 503) }
}

const postComment: PagesFunction<Env> = async context => {
  const { request, env } = context
  const url = new URL(request.url)
  // Browser submissions are same-origin only. No permissive CORS fallback.
  if (!permittedHost(url.hostname) || request.headers.get('Origin') !== url.origin) return json({ error: 'This request is not allowed.' }, 403)
  if (!ready(env)) return json({ error: 'Comments are not available yet. Please try again later.' }, 503)
  if (!(request.headers.get('Content-Type') || '').startsWith('application/json')) return json({ error: 'Send a JSON comment.' }, 415)
  if (Number(request.headers.get('Content-Length') || 0) > 12000) return json({ error: 'Your comment is too large.' }, 413)
  try {
    // Bound the body even when Content-Length is missing or forged.
    const reader = request.body?.getReader()
    if (!reader) return json({ error: 'A comment is required.' }, 400)
    let length = 0; const chunks: Uint8Array[] = []
    while (true) { const { done, value } = await reader.read(); if (done) break; length += value.byteLength; if (length > 12000) { await reader.cancel(); return json({ error: 'Your comment is too large.' }, 413) } chunks.push(value) }
    const bytes = new Uint8Array(length); let offset = 0; for (const chunk of chunks) { bytes.set(chunk,offset); offset += chunk.length }
    let body: Record<string,unknown>
    try { const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes)); if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error(); body = parsed as Record<string,unknown> } catch { return json({ error: 'This comment could not be read.' }, 400) }
    const resolved=typeof body.post==='string'?await resolvePublishedPost(body.post,context.env):null
    if (!resolved) return json({ error: 'This post was not found.' }, 404)
    body.post=resolved.key
    if (typeof body.name !== 'string' || typeof body.text !== 'string') return json({ error: 'Please enter your name and comment.' }, 400)
    const name = clean(body.name); const text = clean(body.text)
    if (!name || name.length > 80 || /[\r\n]/.test(name) || !text || text.length > 2000) return json({ error: 'Use a name up to 80 characters and a comment up to 2,000 characters.' }, 400)
    const email=typeof body.email==='string'?body.email.trim().toLowerCase():''
    if(email.length>254||! /^[^\s@<>\u0000-\u001f\u007f]+@[^\s@<>\u0000-\u001f\u007f]+\.[^\s@<>\u0000-\u001f\u007f]+$/.test(email))return json({error:'Enter a valid email address. It will stay private.'},400)
    if(body.newsletterOptIn!==undefined&&typeof body.newsletterOptIn!=='boolean')return json({error:'Invalid newsletter preference.'},400)
    const newsletter=body.newsletterOptIn===true
    if (body.website) return json({ error: 'Your comment could not be submitted.' }, 400)
    const token = body.token
    if (typeof token !== 'string' || token.length < 1 || token.length > 2048) return json({ error: 'Please complete the security check.' }, 403)
    let verified: { success?: boolean; hostname?: string; action?: string }
    try {
      const result = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, ...(request.headers.get('CF-Connecting-IP') ? { remoteip: request.headers.get('CF-Connecting-IP')! } : {}) }), signal: AbortSignal.timeout(10000) })
      if (!result.ok) throw new Error()
      verified = await result.json()
    } catch { return json({ error: 'The security check is unavailable. Please try again.' }, 503) }
    // Official dummy keys are accepted only on loopback, never a deployed host.
    const localTest = ['localhost','127.0.0.1'].includes(url.hostname) && env.TURNSTILE_SITE_KEY === '1x00000000000000000000AA' && env.TURNSTILE_SECRET === '1x0000000000000000000000000000000AA'
    if (!verified.success || (!localTest && (verified.hostname !== url.hostname || verified.action !== 'blog_comment'))) return json({ error: 'The security check expired or failed. Please try again.' }, 403)
    const now = Date.now()
    const used = await env.COMMENTS_DB.prepare('INSERT OR IGNORE INTO comment_used_tokens (hash,expires_at) VALUES (?,?)').bind(await digest(token),now+600000).run()
    if (used.meta.changes !== 1) return json({ error: 'This security check has already been used. Please try again.' }, 409)
    const bucket = await digest(`${env.TURNSTILE_SECRET}:${request.headers.get('CF-Connecting-IP') || 'unknown'}:${Math.floor(now/3600000)}`)
    const limit = await env.COMMENTS_DB.prepare('INSERT INTO comment_rate_limits (bucket,count,expires_at) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 WHERE count < 5 RETURNING count').bind(bucket,now+3600000).first<{count:number}>()
    if (!limit) return new Response(JSON.stringify({ error: 'You’ve posted several comments. Please try again in an hour.' }), { status: 429, headers: { ...headers, 'Retry-After':'3600' } })
    let parent: string | null = null
    if (body.parentId !== null && body.parentId !== undefined && body.parentId !== '') {
      if (typeof body.parentId !== 'string' || body.parentId.length > 50) return json({ error: 'The reply target was not found.' }, 400)
      const target = await env.COMMENTS_DB.prepare("SELECT id FROM comments WHERE id = ? AND post = ? AND status = 'approved'").bind(body.parentId,body.post).first<{id:string}>()
      if (!target) return json({ error: 'The reply target was not found.' }, 400)
      parent = target.id
    }
    const commentId=crypto.randomUUID()
    await env.COMMENTS_DB.batch([
      env.COMMENTS_DB.prepare("INSERT INTO comments (id,post,parent_id,name,body,status,created_at,email,newsletter_opt_in,newsletter_consented_at,email_notice_version) VALUES (?,?,?,?,?,'pending',?,?,?,?,?)").bind(commentId,body.post,parent,name,text,now,email,newsletter?1:0,newsletter?now:null,'comment-email-2026-11-29'),
      env.COMMENTS_DB.prepare('INSERT INTO comment_notifications(comment_id,created_at,next_attempt_at) VALUES(?,?,?)').bind(commentId,now,now)
    ])
    // The comment is already durable. Email delivery must never delay or invalidate its success response.
    if(url.hostname==='riz.kim'&&'COMMENT_NOTIFICATIONS' in env&&env.COMMENT_NOTIFICATIONS){
      context.waitUntil(env.COMMENT_NOTIFICATIONS.fetch('https://notifications.internal/dispatch',{method:'POST'}).then(response=>{if(!response.ok)console.error(JSON.stringify({event:'comment_notification_queued_for_retry'}))}).catch(()=>{console.error(JSON.stringify({event:'comment_notification_queued_for_retry'}))}))
    }
    context.waitUntil(env.COMMENTS_DB.batch([env.COMMENTS_DB.prepare('DELETE FROM comment_used_tokens WHERE expires_at < ?').bind(now),env.COMMENTS_DB.prepare('DELETE FROM comment_rate_limits WHERE expires_at < ?').bind(now)]))
    return json({ success: true, status: 'pending', message: 'Thanks! Your comment will appear after it has been reviewed.' }, 202)
  } catch { console.error(JSON.stringify({ event: 'comments_submit_failed' })); return json({ error: 'Your comment could not be saved. Please try again.' }, 503) }
}

export const onRequest: PagesFunction<Env> = context => {
  if (context.request.method === 'GET') return getComments(context)
  if (context.request.method === 'POST') return postComment(context)
  return new Response(JSON.stringify({ error: 'Method not allowed.' }), { status:405,headers:{ ...headers,Allow:'GET, POST' } })
}
