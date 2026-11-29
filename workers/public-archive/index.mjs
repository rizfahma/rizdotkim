// Anonymous published-reader source for GitHub's backup runner. No credentials,
// database binding, owner routes or write methods are exposed by this service.
/** @param {URL} url */
export function allowed(url){
 let path;try{path=decodeURIComponent(url.pathname)}catch{return false}
 if(path.includes('\\')||path.includes('\0')||path.split('/').includes('..'))return false
 if(['/archive-status-v1.json','/public-content-v1.json','/search-index.json','/rss.xml','/robots.txt','/sitemap-index.xml','/sitemap-0.xml','/favicon.svg','/icons.svg','/ui.svg','/brand.svg','/social.svg','/stack.svg','/open-graph.jpg'].includes(path))return true
 if(['/api/loves','/api/comments'].includes(path))return true
 if(path==='/_image')try{const image=new URL(url.searchParams.get('href')||'','https://riz.kim');return image.origin==='https://riz.kim'&&!image.username&&!image.password&&!image.search&&!image.hash&&/^\/(?:media\/|_emdash\/api\/media\/file\/|_astro\/|artwork\/)/.test(image.pathname)}catch{return false}
 if(/^\/(?:_astro|fonts|js|artwork|media)\/[A-Za-z0-9_./-]+$/.test(path))return true
 // Theme page routes; never forward owner, API, WordPress or internal roots.
 if(/^\/(?:admin|api|wp-admin|wp-json|_emdash|cdn-cgi)(?:\/|$)/i.test(path))return false
 return path==='/'||/^\/[a-z0-9][a-z0-9-]*\/$/.test(path)||/^\/(?:blog|projects|legal)\/[a-z0-9][a-z0-9/-]*\/$/.test(path)
}
/** @type {ExportedHandler<Cloudflare.Env>} */
const worker = {
 async fetch(request,env){
  const url=new URL(request.url)
  if(!['GET','HEAD'].includes(request.method))return new Response('Read only',{status:405,headers:{Allow:'GET, HEAD'}})
  if(!allowed(url))return new Response('Not found',{status:404})
  const target=new URL(url.pathname,'https://riz.kim')
  const parameters=url.pathname==='/_image'?['href','w','h','q','f','fit','position','dpr']:url.pathname==='/api/comments'?['post','after']:url.pathname.startsWith('/api/')?[]:['tag','q','page']
  for(const key of parameters){const value=url.searchParams.get(key);if(value!==null)target.searchParams.set(key,value)}
  const response=url.pathname==='/archive-status-v1.json'?await fetch('https://fahma.pages.dev/_archive/manifest.json',{method:request.method,headers:{'Cache-Control':'no-cache'},signal:request.signal}):await env.SITE.fetch(new Request(target,{method:request.method,headers:{Accept:request.headers.get('Accept')||'*/*',DNT:'1'},redirect:'manual',signal:request.signal}))
  const headers=new Headers(response.headers);headers.delete('Set-Cookie');headers.delete('Cloudflare-CDN-Cache-Control');headers.delete('CDN-Cache-Control');headers.delete('Cache-Tag');headers.set('Cache-Control','no-store');headers.set('X-Robots-Tag','noindex, nofollow');headers.set('X-Content-Type-Options','nosniff')
  const location=headers.get('Location');if(location){const next=new URL(location,target);if(next.origin==='https://riz.kim')headers.set('Location',new URL(next.pathname+next.search,url.origin).href)}
  return new Response(response.body,{status:response.status,headers})
 }
}

export default worker
