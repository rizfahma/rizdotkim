import {postIdentity,nativePostId} from '../../shared/post-identity'
import type {SeoData} from './seo'
import {getEmDashCollection,getEmDashEntry,extractPlainText} from 'emdash'
import type {AstroGlobal} from 'astro'
import type {PortableTextBlock} from 'emdash'
import type {Post} from '../../emdash-env'
import type {ProjectPost} from './site-content'
export interface BlogPost {id:string;collection:'blog';body:string;data:{id:string;engagementKey:string;seo?:SeoData;title:string;summary:string;date:Date;tags:string[];draft:boolean;content:PortableTextBlock[];artwork?:unknown;show_artwork?:unknown}}
export type SiteEntry=BlogPost|ProjectPost
function mapPost(entry:{id:string;data:Post}):BlogPost {const d=entry.data as Post&{artwork?:unknown;show_artwork?:unknown};return{id:entry.id,collection:'blog',body:extractPlainText(d.content||[]),data:{id:nativePostId(d.id),engagementKey:postIdentity(d.id),seo:(d as unknown as {seo?:SeoData}).seo,title:d.title,summary:d.summary||'',date:new Date(d.date||d.publishedAt||d.createdAt),tags:d.tags||[],draft:d.status!=='published',content:d.content||[],artwork:d.artwork,show_artwork:d.show_artwork}}}
export async function publishedPosts(cache?:AstroGlobal['cache']){const entries=[];let cursor:string|undefined;do{const r=await getEmDashCollection('posts',{status:'published',limit:100,cursor,orderBy:{published_at:'desc'}});if(r.error)throw r.error;cache?.set(r.cacheHint);entries.push(...r.entries.map(mapPost));cursor=r.nextCursor}while(cursor);return entries.sort((a,b)=>b.data.date.getTime()-a.data.date.getTime()||a.id.localeCompare(b.id))}
export async function blogPost(slug:string,cache?:AstroGlobal['cache']){const r=await getEmDashEntry('posts',slug);if(r.error)throw r.error;cache?.set(r.cacheHint);return r.entry?mapPost(r.entry):null}
export function excerpt(body:string,length=180){const text=body.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();return text.length>length?text.slice(0,text.lastIndexOf(' ',length))+'…':text}
