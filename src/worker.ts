import handler,{createScheduledHandler,PluginBridge} from '@emdash-cms/cloudflare/worker'
import {onRequest as comments} from '../functions/api/comments'
import {onRequest as loves} from '../functions/api/loves'
import {onRequest as adminApi} from '../functions/api/admin/[[path]]'
import {authorizeAdmin} from '../server/admin-auth'
import {ownedImageSource} from '../shared/media-source'
import {secureResponse} from '../server/response-security'
export {PluginBridge}
// Bridge the DOM and workerd stream declarations while preserving backpressure.
function webStream(body:{getReader:()=>{read:()=>Promise<{done:boolean;value?:Uint8Array}>;cancel:(reason?:unknown)=>Promise<void>}}){const reader=body.getReader();return new ReadableStream<Uint8Array>({async pull(controller){const part=await reader.read();if(part.done)controller.close();else if(part.value)controller.enqueue(part.value)},cancel(reason){return reader.cancel(reason)}})}
async function handleRequest(request:Request,env:Cloudflare.Env,ctx:ExecutionContext){
 const url=new URL(request.url);const local=['localhost','127.0.0.1'].includes(url.hostname)
 const siteHost=new URL(env.SITE_URL||'https://riz.kim').hostname
 if(!local&&url.hostname!==siteHost)return new Response('Not found',{status:404})
 const path=url.pathname
 // EmDash's storage transformer recognizes its internal media path, while body
 // images render public /media URLs. Normalize the source, never fetch it.
 if(path==='/_image'&&['GET','HEAD'].includes(request.method)){const original=url.searchParams.get('href'),owned=ownedImageSource(original,url.origin,env.SITE_URL||url.origin);if(owned!==original&&owned){const transform=new URL(url);transform.searchParams.set('href',owned);request=new Request(transform,request)}}
 // Routes forward same-zone fetches to the retained Pages origin. Keep its signing key and cookies intact.
 if(url.hostname==='riz.kim'&&env.LOVES_BACKEND==='pages-origin'&&path==='/api/loves')return globalThis.fetch(request)
 if(!local&&(path.startsWith('/_emdash')||path==='/admin'||path.startsWith('/admin/')||path.startsWith('/api/admin'))&&!await authorizeAdmin(request,env))return new Response('Owner sign-in required.',{status:403,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}})
 if(path.startsWith('/media/')){let key:string;try{key=decodeURIComponent(path.slice(7))}catch{return new Response(null,{status:400})};if(!key||key.includes('..')||key.includes('\0'))return new Response(null,{status:404});const object=await env.MEDIA.get(key);if(!object)return new Response(null,{status:404});const headers=new Headers();if(object.httpMetadata?.contentType)headers.set('Content-Type',object.httpMetadata.contentType);headers.set('etag',object.httpEtag);headers.set('Cache-Control','public, max-age=3600');headers.set('X-Content-Type-Options','nosniff');headers.set('Content-Security-Policy',"default-src 'none'; sandbox");return new Response(webStream(object.body),{headers})}
 if(path.startsWith('/_emdash/admin/comments'))return Response.redirect(url.origin+'/admin/',302)
 const fn=path==='/api/comments'?comments:path==='/api/loves'?loves:path.startsWith('/api/admin')?adminApi:null
 let response:Response
 if(fn){const context={request,env,params:{},data:{},functionPath:path,waitUntil:(p:Promise<unknown>)=>ctx.waitUntil(p),passThroughOnException:()=>{},next:()=>Promise.resolve(new Response(null,{status:404}))};const result=await fn(context as never);response=new Response(result.body?webStream(result.body):null,{status:result.status,headers:[...result.headers]})}else response=await (handler.fetch(request as Parameters<typeof handler.fetch>[0],env,ctx) as Promise<Response>)
 const headers=new Headers(response.headers);if(siteHost!=='riz.kim'||path.startsWith('/_emdash')||path.startsWith('/admin')||path.startsWith('/api/'))headers.set('X-Robots-Tag','noindex, nofollow');headers.set('X-Content-Type-Options','nosniff');if(!['no-referrer','same-origin','strict-origin'].includes(headers.get('Referrer-Policy')||''))headers.set('Referrer-Policy','strict-origin-when-cross-origin');headers.set('Permissions-Policy','geolocation=(), microphone=(), camera=()')
 if(path==='/admin'||path.startsWith('/admin/')||path.startsWith('/api/'))headers.set('Cache-Control','private, no-store')
 if(path==='/admin'||path.startsWith('/admin/')){headers.set('X-Frame-Options','DENY');headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'")}
 // _headers covers static assets only. Apply the public font policy to SSR HTML,
 // while leaving EmDash's independent editor policy and strict admin policy intact.
 if(!path.startsWith('/_emdash')&&!path.startsWith('/admin')&&headers.get('Content-Type')?.includes('text/html')){
  const policy=headers.get('Content-Security-Policy')||"base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'"
  if(!/(?:^|;)\s*font-src\b/i.test(policy))headers.set('Content-Security-Policy',policy.replace(/;\s*$/,'')+"; font-src 'self'")
 }
 const final=new Response(response.body,{status:response.status,statusText:response.statusText,headers})
 if(path.startsWith('/_emdash/admin')&&headers.get('Content-Type')?.includes('text/html')){const themed=new HTMLRewriter().on('head',{element(el){el.append('<script src="/cms-theme.js"></script><link rel="stylesheet" href="/cms-silver.css">',{html:true})}}).transform(final);return new Response(themed.body?webStream(themed.body):null,{status:themed.status,headers:[...themed.headers]})}
 return final
}
async function fetch(request:Request,env:Cloudflare.Env,ctx:ExecutionContext){return secureResponse(await handleRequest(request,env,ctx),request)}
export default {...handler,fetch,scheduled:createScheduledHandler()}
