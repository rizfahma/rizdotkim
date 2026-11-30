import type {APIRoute} from 'astro'
import {env} from 'cloudflare:workers'
import {contentList} from '../lib/site-content'
import {siteMenu} from '../lib/navigation'
import {seoRows} from '../lib/seo-store'
import {postIdentity,nativePostId} from '../../shared/post-identity'
import {archivePostVersion} from '../../shared/archive-version.mjs'
const fields:Record<string,string[]>={
 posts:['title','summary','content','date','tags','artwork','show_artwork'],
 homepage:['title','bio_lead','bio_followup','introduction','browse_label','latest_label','since_label','recent_heading','all_entries_label','explore_label','meta_description','artwork','show_artwork'],
 pages:['title','heading','description','introduction','content','links','profile_name','profile_handle','section_heading','empty_heading','empty_text','action_label','action_url','count_label','artwork','show_artwork'],
 projects:['title','summary','date','tags','demo_url','repo_url','content','artwork','show_artwork'],
 legal:['title','date','content','artwork','show_artwork'],
 experience:['title','role','date_start','date_end','content'],
 site_settings:['title','footer_text','footer_name','footer_url','artwork','show_artwork']
}
const privateRoute=/^\/(?:_emdash|admin|api|media|_astro|fonts|public-content(?:-v1)?\.json)(\/|$)/
export function publicPath(path:string){try{const url=new URL(path,'https://riz.kim');return url.origin==='https://riz.kim'&&!privateRoute.test(decodeURIComponent(url.pathname))&&!/[\s\\]/.test(path)}catch{return false}}
export const GET:APIRoute=async({cache})=>{
 const names=Object.keys(fields),menuNames=['primary','more','footer','legal'] as const
 const [lists,menus,seo,redirects]=await Promise.all([
  Promise.all(names.map(c=>contentList(c,cache))),Promise.all(menuNames.map(n=>siteMenu(n,cache))),seoRows(),
  env.DB.prepare('SELECT source,destination,type,is_pattern FROM _emdash_redirects WHERE enabled=1 ORDER BY source').all<{source:string;destination:string;type:number;is_pattern:number}>()
 ])
 const collections=Object.fromEntries(names.map((name,i)=>[name,lists[i].flatMap(e=>{
  const data=e.data as Record<string,unknown>,id=name==='posts'?nativePostId(String(data.id)):String(data.id)
  const path=name==='homepage'?'/':name==='site_settings'?null:name==='experience'?'/work/':name==='pages'?'/'+e.id+'/':'/'+(name==='posts'?'blog':name)+'/'+e.id+'/'
  if(path&&!publicPath(path))return[]
  const relevant=name==='pages'?fields[name].filter(k=>!['profile_name','profile_handle','section_heading','empty_heading','empty_text','action_label','action_url','count_label'].includes(k)||(e.id==='about'&&['profile_name','profile_handle','section_heading'].includes(k))||(['saved','404'].includes(e.id)&&['empty_heading','empty_text','action_label','action_url'].includes(k))||(['blog','saved'].includes(e.id)&&k==='count_label')):fields[name]
  return[{id,slug:e.id,path,...(name==='posts'?{engagementKey:postIdentity(id)}:{}),data:Object.fromEntries(relevant.filter(k=>data[k]!==undefined).map(k=>[k,data[k]])),seo:seo.get(name+':'+id)||null}]
 }).sort((a,b)=>a.id.localeCompare(b.id))]))
 const mediaIds=new Set<string>(),mediaKeys=new Set<string>(),ulid=/^[0-9A-HJKMNP-TV-Z]{26}$/i
 function media(value:unknown){if(Array.isArray(value)){value.forEach(media);return}if(!value||typeof value!=='object')return;const v=value as Record<string,unknown>,asset=v.asset as Record<string,unknown>|undefined,meta=v.meta as Record<string,unknown>|undefined
  if(typeof asset?._ref==='string'&&ulid.test(asset._ref))mediaIds.add(asset._ref)
  if(v.provider==='local'&&typeof v.id==='string'&&ulid.test(v.id))mediaIds.add(v.id)
  if(typeof meta?.storageKey==='string')mediaKeys.add(meta.storageKey)
  for(const x of Object.values(v))media(x)
 }
 media(collections)
 // SEO images can also refer to a local original without appearing in the body.
 for(const list of Object.values(collections))for(const e of list){const image=e.seo?.image;if(typeof image==='string'){const ref=image.replace(/^\/_emdash\/api\/media\/file\//,'').replace(/^\/media\//,'');if(ulid.test(ref))mediaIds.add(ref);else if(/^[A-Za-z0-9_.-]+\.(png|jpe?g|webp|avif|gif)$/i.test(ref))mediaKeys.add(ref)}}
 const ids=[...mediaIds]
 for(let start=0;start<ids.length;start+=80){const batch=ids.slice(start,start+80);const rows=await env.DB.prepare(`SELECT storage_key FROM media WHERE id IN (${batch.map(()=>'?').join(',')})`).bind(...batch).all<{storage_key:string}>();rows.results.forEach(r=>mediaKeys.add(r.storage_key))}
 const cleanMenu=(items:typeof menus[number]):unknown[]=>items.map(m=>({label:m.label,url:m.url,target:m.target,children:cleanMenu(m.children)}))
 const routes=[...new Set(['/',...Object.values(collections).flatMap(es=>es.flatMap(e=>e.path?[e.path]:[])), '/search/','/saved/','/404/'])].sort()
 const snapshot={format:1,site:'https://riz.kim',collections,menus:Object.fromEntries(menuNames.map((n,i)=>[n,cleanMenu(menus[i])])),routes,media:[...mediaKeys].filter(k=>/^[A-Za-z0-9_.-]+$/.test(k)&&!k.includes('..')).sort().map(key=>({key,url:'/media/'+key})),redirects:redirects.results.filter(r=>r.is_pattern===0&&[301,302,303,307,308].includes(r.type)&&publicPath(r.source)&&publicPath(r.destination)).map(r=>({source:r.source,destination:r.destination,status:r.type}))}
 Object.assign(snapshot,{versions:Object.fromEntries(await Promise.all(collections.posts.map(async post=>[post.id,await archivePostVersion(post.slug,post.data,post.seo)])))})
 cache.set({maxAge:0,swr:0})
 return new Response(JSON.stringify(snapshot),{headers:{'Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store'}})
}
