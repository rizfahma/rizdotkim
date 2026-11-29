import {getMenuWithCacheHint,type MenuItem} from 'emdash'
import type {AstroGlobal} from 'astro'
import {defaultMenus} from '../../shared/navigation'
export async function siteMenu(name:keyof typeof defaultMenus,cache:AstroGlobal['cache']):Promise<MenuItem[]>{
 const {data,cacheHint}=await getMenuWithCacheHint(name)
 cache.set(cacheHint)
 const items=data?data.items:defaultMenus[name].map((item,i)=>({...item,id:name+'-'+i,children:[]}))
 const publicItems=(entries:MenuItem[]):MenuItem[]=>entries.filter(item=>{try{const url=new URL(item.url,'https://riz.kim');return !/^\/(?:_emdash|admin|api\/admin)(?:\/|$)/.test(decodeURIComponent(url.pathname))}catch{return false}}).map(item=>({...item,children:publicItems(item.children)}))
 return publicItems(items)
}
// Keep the small header focused; added links and children remain accessible in More.
export function flattenMenu(items:MenuItem[]):MenuItem[]{return items.flatMap(item=>[item,...flattenMenu(item.children)])}
export const menuIcon=(url:string)=>url==='/saved/'?'bookmark':url==='/rss.xml'?'rss':url==='/_emdash/admin/'?'journal':url==='/admin/'?'comment':'external'
