import {getEmDashCollection,getEmDashEntry,extractPlainText} from 'emdash'
import type {AstroGlobal} from 'astro'
import type {PortableTextBlock} from 'emdash'
import type {Post} from '../../emdash-env'
import type {CollectionEntry} from 'astro:content'
export interface BlogPost {id:string;collection:'blog';body:string;data:{id:string;title:string;summary:string;date:Date;tags:string[];draft:boolean;content:PortableTextBlock[]}}
export type SiteEntry=BlogPost|CollectionEntry<'projects'>
function mapPost(entry:{id:string;data:Post}):BlogPost {const d=entry.data;return{id:entry.id,collection:'blog',body:extractPlainText(d.content||[]),data:{id:d.id,title:d.title,summary:d.summary||'',date:new Date(d.date||d.publishedAt||d.createdAt),tags:d.tags||[],draft:d.status!=='published',content:d.content||[]}}}
export async function publishedPosts(cache?:AstroGlobal['cache']){const entries=[];let cursor:string|undefined;do{const r=await getEmDashCollection('posts',{status:'published',limit:100,cursor,orderBy:{published_at:'desc'}});if(r.error)throw r.error;cache?.set(r.cacheHint);entries.push(...r.entries.map(mapPost));cursor=r.nextCursor}while(cursor);return entries.sort((a,b)=>b.data.date.getTime()-a.data.date.getTime()||a.id.localeCompare(b.id))}
export async function blogPost(slug:string,cache?:AstroGlobal['cache']){const r=await getEmDashEntry('posts',slug);if(r.error)throw r.error;cache?.set(r.cacheHint);return r.entry?mapPost(r.entry):null}
export function excerpt(body:string,length=180){const text=body.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();return text.length>length?text.slice(0,text.lastIndexOf(' ',length))+'…':text}
