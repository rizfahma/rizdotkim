import type { PagesFunction } from '@cloudflare/workers-types'
import { postIdentity,resolvePublishedPost } from '../../shared/post-identity'
import { boundedJson, digest, json, loopback, publicHost } from '../../server/http'
const cookieName='__Host-riz-love'
async function key(secret:string){return crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])}
const hex=(bytes:ArrayBuffer)=>Array.from(new Uint8Array(bytes)).map(v=>v.toString(16).padStart(2,'0')).join('')
async function visitor(request:Request,secret:string){const raw=(request.headers.get('Cookie')||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(cookieName+'='))?.slice(cookieName.length+1)||'';const [id,sig]=raw.split('.');if(!/^[a-f0-9-]{36}$/.test(id||'')||!/^[a-f0-9]{64}$/.test(sig||''))return null;const signature=Uint8Array.from(sig.match(/../g)!,v=>parseInt(v,16));return await crypto.subtle.verify('HMAC',await key(secret),signature,new TextEncoder().encode(id))?id:null}
export const onRequest:PagesFunction<Cloudflare.Env>=async context=>{
 const {request,env}=context;const url=new URL(request.url)
 if(!publicHost(url.hostname)||!env.COMMENTS_DB||!env.LOVE_SECRET||(!loopback(url.hostname)&&env.LOVE_SECRET.startsWith('local-only-')))return json({error:'Loves are unavailable right now.'},503)
 try{
  const id=await visitor(request,env.LOVE_SECRET)
  if(request.method==='GET'){
   // Only anonymous aggregate counts enter the shared edge cache, never visitor state.
   const cacheKey=new Request(url.origin+'/api/loves/counts-v2');const cache=caches.default
   let cached=await cache.match(cacheKey);let counts:Record<string,number>
   if(cached){counts=await cached.json<Record<string,number>>()}
   else{const rows=await env.COMMENTS_DB.prepare('SELECT post,count FROM post_love_counts').all<{post:string;count:number}>();const published=new Set((await env.DB.prepare("SELECT id,slug FROM ec_posts WHERE status='published' AND deleted_at IS NULL").all<{id:string;slug:string}>()).results.map(r=>postIdentity(r.id)));counts=Object.fromEntries(rows.results.filter(r=>published.has(r.post)).map(r=>[r.post,r.count]));context.waitUntil(cache.put(cacheKey,new Response(JSON.stringify(counts),{headers:{'Content-Type':'application/json','Cache-Control':'public, max-age=60'}})))}
   const mine=id?(await env.COMMENTS_DB.prepare('SELECT post FROM post_love_votes WHERE visitor=?').bind(await digest(id)).all<{post:string}>()).results.map(r=>r.post):[]
   return json({counts,mine})
  }
  if(request.method!=='POST')return json({error:'Method not allowed.'},405,{Allow:'GET, POST'})
  if(request.headers.get('Origin')!==url.origin)return json({error:'This request is not allowed.'},403)
  const data=await boundedJson(request,2000)
  const resolved=typeof data.post==='string'?await resolvePublishedPost(data.post,env):null
  if(!resolved||typeof data.loved!=='boolean')return json({error:'Invalid post reaction.'},400)
  data.post=resolved.key
  if(!id&&!data.loved)return json({post:data.post,loved:false,count:Number((await env.COMMENTS_DB.prepare('SELECT count FROM post_love_counts WHERE post=?').bind(data.post).first<{count:number}>())?.count||0)})
  const now=Date.now();const bucket='love:'+await digest(`${env.LOVE_SECRET}:${request.headers.get('CF-Connecting-IP')||'unknown'}:${Math.floor(now/3600000)}`)
  const allowed=await env.COMMENTS_DB.prepare('INSERT INTO comment_rate_limits(bucket,count,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 WHERE count<120 RETURNING count').bind(bucket,now+3600000).first<{count:number}>()
  if(!allowed)return json({error:'Too many reactions. Please try again later.'},429,{'Retry-After':'3600'})
  const identifier=id||crypto.randomUUID();const hash=await digest(identifier)
  const result=await env.COMMENTS_DB.batch([
   data.loved?env.COMMENTS_DB.prepare('INSERT OR IGNORE INTO post_love_votes(post,visitor,created_at) VALUES(?,?,?)').bind(data.post,hash,now):env.COMMENTS_DB.prepare('DELETE FROM post_love_votes WHERE post=? AND visitor=?').bind(data.post,hash),
   env.COMMENTS_DB.prepare('SELECT count FROM post_love_counts WHERE post=?').bind(data.post)
  ])
  const row=result[1].results?.[0] as {count?:number}|undefined
  const signature=id?null:hex(await crypto.subtle.sign('HMAC',await key(env.LOVE_SECRET),new TextEncoder().encode(identifier)))
  context.waitUntil(Promise.all([caches.default.delete(new Request(url.origin+'/api/loves/counts-v2')),env.COMMENTS_DB.prepare('DELETE FROM comment_rate_limits WHERE expires_at<?').bind(now).run()]))
  return json({post:data.post,loved:data.loved,count:Number(row?.count||0)},200,signature?{'Set-Cookie':`${cookieName}=${identifier}.${signature}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`}:{})
 }catch(error){if(error instanceof Error&&error.message==='too_large')return json({error:'This request is too large.'},413);if(error instanceof SyntaxError||error instanceof Error&&['invalid_json','unsupported_type'].includes(error.message))return json({error:'Invalid reaction request.'},400);console.error(JSON.stringify({event:'post_love_failed'}));return json({error:'Your reaction could not be saved. Try again.'},503)}
}
