import type {APIRoute} from 'astro'
import {contentList} from '../lib/site-content'
import {getEmDashEntry} from 'emdash'
import {seoRows} from '../lib/seo-store'
import {indexable} from '../lib/seo'
import {nativePostId} from '../../shared/post-identity'
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;')
export const GET:APIRoute=async({site,cache})=>{
 const collections=['posts','projects','legal','pages']
 const [lists,seo,home]=await Promise.all([Promise.all(collections.map(c=>contentList(c,cache))),seoRows(),getEmDashEntry('homepage','home')])
 cache.set(home.cacheHint)
 const paths:{path:string;collection:string;id:string}[]=[{path:'/',collection:'homepage',id:String(home.entry?.data.id||'')}]
 lists.forEach((items,i)=>items.forEach(e=>{
  const c=collections[i]
  if(c==='pages'&&['saved','search','404'].includes(e.id))return
  paths.push({path:c==='pages'?'/'+e.id+'/':'/'+(c==='posts'?'blog':c)+'/'+e.id+'/',collection:c,id:c==='posts'?nativePostId(String(e.data.id)):String(e.data.id)})
 }))
 const origin=site?.origin||'https://riz.kim'
 const included=[...new Set(paths.filter(p=>indexable(seo.get(p.collection+':'+p.id),p.path,origin)).map(p=>p.path))]
 return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${included.map(p=>`<url><loc>${escape(new URL(p,site).href)}</loc></url>`).join('')}</urlset>`,{headers:{'Content-Type':'application/xml; charset=utf-8'}})
}
