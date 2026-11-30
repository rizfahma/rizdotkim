// Public, anonymous inputs only. Never accepts CMS credentials or D1 exports.
import fs from 'node:fs/promises'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {load} from 'cheerio'
import {init,parse} from 'es-module-lexer'
import {fileURLToPath} from 'node:url'
const arg=(name,fallback)=>{const i=process.argv.indexOf(name);return i<0?fallback:process.argv[i+1]}
const source=new URL(arg('--source','https://rizdotkim-public-archive.rix888.workers.dev'))
if(!['https://rizdotkim-public-archive.rix888.workers.dev','https://riz.kim','http://127.0.0.1:4333','http://127.0.0.1:4334'].includes(source.origin))throw Error('Use the production site or the disposable local test server.')
const destination=path.resolve(arg('--output','output/public-archive')),temporary=destination+'.building'
const limit=20*1024*1024,totalLimit=200*1024*1024,seen=new Map(),files=new Map(),optionalFailures=[]
let bytes=0
const hash=v=>createHash('sha256').update(v).digest('hex')
const sameSite=url=>url.origin===source.origin||url.origin==='https://riz.kim'
const privatePath=p=>/^\/(?:_emdash|admin|api|cdn-cgi)(\/|$)/.test(decodeURIComponent(p))
const sorted=value=>Array.isArray(value)?value.map(sorted):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,sorted(value[k])])):value
async function fetchPublic(input,{allow404=false,redirects=0}={}){
 const url=new URL(input,source);if(url.username||url.password||!['https:','http:'].includes(url.protocol))throw Error('Unsafe archive URL')
 for(let attempt=0;attempt<3;attempt++)try{
  const response=await fetch(url,{headers:{DNT:'1',Accept:'*/*'},redirect:'manual',signal:AbortSignal.timeout(30000)})
  if(response.status>=300&&response.status<400){const next=new URL(response.headers.get('location'),url);if(!sameSite(next)||redirects>=8)throw Error('Unexpected redirect or loop');return fetchPublic(new URL(next.pathname+next.search,source),{allow404,redirects:redirects+1})}
  if(!response.ok&&!(allow404&&response.status===404))throw Error('Public fetch failed: '+response.status+' '+url.pathname)
  if(Number(response.headers.get('content-length')||0)>limit)throw Error('Asset exceeds archive size budget')
  const parts=[];let length=0;for await(const part of response.body){length+=part.length;if(length>limit)throw Error('Asset exceeds archive size budget');parts.push(part)}
  return{body:Buffer.concat(parts),type:response.headers.get('content-type')||'',status:response.status}
 }catch(error){if(attempt===2)throw error}
}
function filePath(url){const p=decodeURIComponent(url.pathname);if(p.includes('\\')||p.split('/').includes('..')||p.includes('\0'))throw Error('Unsafe archive filename');const relative=p.endsWith('/')?p.slice(1)+'index.html':p.slice(1);return relative||'index.html'}
function outputAsset(url,type){
 if(sameSite(url)&&!url.search&&!privatePath(url.pathname))return url.pathname
 const ext=type.startsWith('image/')?'.'+({'image/svg+xml':'svg','image/jpeg':'jpg','image/avif':'avif','image/webp':'webp','image/png':'png','image/gif':'gif'}[type.split(';')[0]]||'img'):path.extname(url.pathname).slice(0,8)||'.bin'
 return '/_archive/assets/'+hash(url.href).slice(0,24)+ext
}
async function cssAssets(css,base,stack){
 const replacements=[]
 for(const m of css.matchAll(/url\(\s*(['"]?)([^)'"\s]+)\1\s*\)/g)){if(/^(?:data:|#)/.test(m[2]))continue;replacements.push([m[2],await asset(m[2],base,stack)])}
 for(const[from,to]of replacements)css=css.replaceAll(from,to)
 return css
}
async function asset(input,base=source,stack=new Set()){
 const url=new URL(input,base);url.hash=''
 if(!sameSite(url)){
  // External media may be embedded, but never fetch credentials, IP literals or local hosts.
  if(!/^https:$/.test(url.protocol)||!/[a-z][a-z0-9-]*\.[a-z]{2,}$/i.test(url.hostname)||/\.(?:local|internal)$/i.test(url.hostname))return input
 }
 if(sameSite(url)&&privatePath(url.pathname))throw Error('Private endpoint referenced by public media: '+url.pathname)
 const key=url.href;if(stack.has(key))return outputAsset(url,'application/javascript');if(seen.has(key))return seen.get(key);const nextStack=new Set([...stack,key])
 const promise=(async()=>{
  let result
  try{result=await fetchPublic(sameSite(url)?new URL(url.pathname+url.search,source):url)}catch(error){if(sameSite(url))throw error;optionalFailures.push(url.hostname);return input}
  const target=outputAsset(url,result.type);let body=result.body
  if(result.type.includes('text/css')){
   body=Buffer.from(await cssAssets(body.toString(),url,nextStack))
  }else if(/javascript/.test(result.type)||url.pathname.endsWith('.js')){
   let js=body.toString();const [imports]=parse(js);const replacements=[]
   for(const imp of imports){const ref=imp.specifier;if(ref&&!imp.typeOnly&&!imp.glob&&/^(?:\.?\.?\/|https?:)/.test(ref))replacements.push([ref,await asset(ref,url,nextStack)])}
   for(const[from,to]of replacements)js=js.replaceAll(from,to);body=Buffer.from(js)
  }
  bytes+=body.length;if(bytes>totalLimit)throw Error('Archive exceeds total size budget')
  files.set(filePath(new URL(target,source)),body);return target
 })();seen.set(key,promise);return promise
}
async function parallel(items,fn,concurrency=4){let index=0;await Promise.all(Array.from({length:Math.min(concurrency,items.length)},async()=>{while(index<items.length){const item=items[index++];await fn(item)}}))}
export async function sync(){
 await init()
 const snapshot=JSON.parse((await fetchPublic('/public-content-v1.json')).body.toString())
 if(snapshot.format!==1||snapshot.site!=='https://riz.kim'||!snapshot.collections?.posts?.length||!Array.isArray(snapshot.routes))throw Error('Published content manifest is missing or invalid')
 const serial=JSON.stringify(sorted(snapshot),null,2)+'\n'
 // API responses never need owner data. Abort if a future accidental schema expansion adds it.
 if(/"(?:email|newsletter_opt_in|authorId|accessToken|TURNSTILE_SECRET|ADMIN_EMAILS|_rev)"\s*:/.test(serial))throw Error('Private fields found in public snapshot')
 const loveResult=JSON.parse((await fetchPublic('/api/loves')).body.toString())
 if(!loveResult.counts||typeof loveResult.counts!=='object')throw Error('Love snapshot unavailable')
 const conversations={}
 await parallel(snapshot.collections.posts,async post=>{
  const comments=[];let after=0
  for(let page=0;page<100;page++){
   const data=JSON.parse((await fetchPublic('/api/comments?post='+encodeURIComponent(post.engagementKey)+(after?'&after='+after:''))).body.toString())
   if(!data.enabled||!Array.isArray(data.comments))throw Error('Public conversation snapshot unavailable')
   comments.push(...data.comments.map(c=>({id:c.id,name:c.name,body:c.body,created_at:c.created_at,parent_id:c.parent_id,reply_to:c.reply_to,is_author:c.is_author})))
   if(data.nextCursor==null){conversations[post.engagementKey]=comments;return}
   if(!Number.isSafeInteger(data.nextCursor)||data.nextCursor<=after)throw Error('Invalid comment page')
   after=data.nextCursor
  }
  throw Error('Conversation exceeds archive pagination budget')
 })
 await parallel(snapshot.routes,async route=>{
  const url=new URL(route,source);if(!sameSite(url)||privatePath(url.pathname))throw Error('Private or external route in public snapshot')
  const response=await fetchPublic(url,{allow404:route==='/404/'})
  if(!response.type.includes('text/html'))throw Error('Expected public HTML')
  const $=load(response.body.toString())
  $('script').each((_,el)=>{const node=$(el),src=node.attr('src')||'',body=node.html()||'';if(src.includes('/cdn-cgi/')||src.includes('static.cloudflareinsights.com')||body.includes('__CF$cv$params'))node.remove()})
  $('meta[name="robots"]').remove();$('head').append('<meta name="robots" content="noindex,follow"><meta name="riz-archive" content="static">')
  $('link[rel="canonical"]').attr('href','https://riz.kim'+url.pathname)
  $('link[rel="sitemap"]').attr('href','https://riz.kim/sitemap-index.xml')
  $('link[rel="alternate"][type="application/rss+xml"]').attr('href','/rss.xml')
  $('main').prepend('<aside class="archive-notice" role="note">Static archive. <a data-archive-live href="https://riz.kim'+url.pathname+'">Visit the live blog</a> for new comments and reactions.</aside>')
  $('head').append('<link rel="stylesheet" href="/_archive/archive.css">')
  $('[data-love-post]').each((_,el)=>{const node=$(el),key=node.attr('data-love-post'),count=Number(loveResult.counts[key]||0);node.removeAttr('hidden data-love-post type aria-pressed');node.attr('aria-label',count+' archived loves');node.attr('role','img');node.find('[data-love-count]').text(String(count));const replacement=$('<span></span>').attr(node.attr()).html(node.html());node.replaceWith(replacement)})
  $('[data-comments]').each((_,el)=>{
   const node=$(el),comments=conversations[node.attr('data-post')]||[];node.removeAttr('data-comments data-post').empty()
   node.append($('<p class="comment-status"></p>').text(comments.length?comments.length+' archived comments.':'No comments at the last archive.'))
   const list=$('<ol class="comment-list" aria-label="Archived comments"></ol>')
   for(const c of comments){const item=$('<li class="comment-item"></li>').attr('id','comment-'+c.id);const heading=$('<div class="comment-heading"></div>').append($('<strong></strong>').text(c.name));if(c.is_author===1)heading.append('<span class="comment-owner">Author</span>');heading.append($('<time></time>').attr('datetime',new Date(c.created_at).toISOString()).text(new Date(c.created_at).toLocaleDateString('en',{year:'numeric',month:'short',day:'numeric',timeZone:'Asia/Jakarta'})));item.append(heading);if(c.reply_to)item.append($('<p class="comment-note"></p>').text('Replying to '+c.reply_to));item.append($('<p class="comment-body"></p>').text(c.body));list.append(item)}
   node.append(list,$('<a class="comment-note" data-archive-live></a>').attr('href','https://riz.kim'+url.pathname+'#comments').text('Comment on the live article ↗'))
  })
  $('a[aria-label="Join the conversation"]').attr('aria-label','Read archived comments').find('.action-wide').text('Read comments')
  $('a[href]').each((_,el)=>{const node=$(el),href=node.attr('href');if(node.is('[data-archive-live]'))return;try{const target=new URL(href,new URL(url.pathname,source));if(sameSite(target)&&!privatePath(target.pathname))node.attr('href',target.pathname+target.search+target.hash)}catch{}})
  // Public critical CSS may be inlined to remove a cold-load round trip.
  // Keep its fonts and other dependencies just as we do linked stylesheets.
  for(const el of $('style').toArray()){const node=$(el);node.html(await cssAssets(node.html()||'',url,new Set()))}
  // Resolve every linked reader asset. Files retain their original paths; query images get immutable archive paths.
  for(const el of $('script[src],link[rel="stylesheet"][href],link[rel="icon"][href],link[rel="preload"][href],img[src],use[href],source[src]').toArray()){
   const node=$(el),attribute=node.is('link,use')?'href':'src',ref=node.attr(attribute)
   if(!ref||ref==='/_archive/archive.css'||ref.startsWith('data:')||ref.startsWith('#'))continue
   const [resource,fragment]=ref.split('#');const archived=await asset(resource,url);node.attr(attribute,archived+(fragment?'#'+fragment:''))
  }
  for(const el of $('[srcset]').toArray()){
   const node=$(el),candidates=node.attr('srcset').split(',').map(s=>s.trim()).filter(Boolean),mapped=[]
   for(const candidate of candidates){const [ref,...descriptor]=candidate.split(/\s+/);mapped.push(await asset(ref,url)+(descriptor.length?' '+descriptor.join(' '):''))}node.attr('srcset',mapped.join(', '))
  }
  // Preserve public attached files, including originals, when they are linked directly from the text.
  for(const el of $('a[href]').toArray()){const node=$(el),ref=node.attr('href');if(ref?.startsWith('/media/'))node.attr('href',await asset(ref,url))}
  const html=$.html();if(/data-comments(?:\s|=|>)|data-love-post=/.test(html))throw Error('Archive retained a live-only reaction control')
  files.set(filePath(url),Buffer.from(html));if(route==='/404/')files.set('404.html',Buffer.from(html))
 })
 await parallel(snapshot.media||[],m=>asset(m.url))
 for(const resource of ['/search-index.json','/rss.xml']){const r=await fetchPublic(resource);files.set(resource.slice(1),r.body)}
 files.set('_archive/content.json',Buffer.from(serial))
 files.set('_archive/conversations.json',Buffer.from(JSON.stringify(sorted(conversations),null,2)+'\n'))
 files.set('_archive/loves.json',Buffer.from(JSON.stringify(sorted(loveResult.counts),null,2)+'\n'))
 files.set('_archive/archive.css',Buffer.from('.archive-notice{font:13px/1.7 var(--font-sans,system-ui);color:#555550;width:min(920px,calc(100% - 80px));margin:0 auto 24px;padding:12px 0}.home-page .archive-notice{width:min(1040px,calc(100% - 80px))}@media(max-width:900px){.archive-notice,.home-page .archive-notice{width:calc(100% - 64px)}}@media(max-width:600px){.archive-notice,.home-page .archive-notice{width:calc(100% - 44px)}}.archive-notice a{text-decoration:underline;text-underline-offset:3px}.reader-dock .love-button[role=img]{display:inline-flex;align-items:center;gap:9px;cursor:default}.comment-body{white-space:pre-wrap}\n'))
 files.set('robots.txt',Buffer.from('User-agent: *\nAllow: /\n'))
 const redirects=(snapshot.redirects||[]).map(r=>r.source+' '+r.destination+' '+r.status).join('\n')
 files.set('_redirects',Buffer.from(redirects+'\n'))
 bytes=[...files.values()].reduce((sum,body)=>sum+body.length,0);if(bytes>totalLimit)throw Error('Archive exceeds total size budget')
 const contentHash=hash([...files].sort(([a],[b])=>a.localeCompare(b)).map(([name,body])=>name+':'+hash(body)).join('\n'))
 let previous;try{previous=JSON.parse(await fs.readFile(path.join(destination,'_archive/manifest.json'),'utf8'))}catch{}
 if(previous?.contentHash===contentHash){console.log('Public archive is already current. No files or deployment changed.');return{changed:false,...previous}}
 const manifest={format:1,source:snapshot.site,contentHash,versions:snapshot.versions||{},syncedAt:new Date().toISOString(),posts:snapshot.collections.posts.length,pages:snapshot.routes.length,files:files.size+1,bytes,comments:Object.values(conversations).reduce((n,c)=>n+c.length,0),externalMediaFailures:optionalFailures.length}
 files.set('_archive/manifest.json',Buffer.from(JSON.stringify(manifest,null,2)+'\n'))
 await fs.rm(temporary,{recursive:true,force:true});await fs.mkdir(temporary,{recursive:true})
 for(const[name,body]of files){const file=path.resolve(temporary,name);if(!file.startsWith(temporary+path.sep))throw Error('Unsafe archive output');await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,body)}
 await fs.rm(destination,{recursive:true,force:true});await fs.rename(temporary,destination)
 console.log(`Archived ${manifest.posts} published posts, ${manifest.pages} pages, ${manifest.comments} public comments and ${manifest.files} files. No private data or credentials used.`)
 return{changed:true,...manifest}
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===path.resolve(process.argv[1]))await sync()
