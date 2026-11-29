import type {SeoData} from './seo'
import {getEmDashEntry,getEmDashCollection,extractPlainText,type PortableTextBlock} from 'emdash'
import type {AstroGlobal} from 'astro'
import {defaultPages,defaultSettings} from '../../shared/pages'
import {homepageArtwork} from './artwork'
type Cache=AstroGlobal['cache']
export type ContentData=Record<string,unknown>
export function safeLink(value:unknown):string|undefined {
 if(typeof value!=='string'||!value.trim()||/[\u0000-\u001f\u007f\\]/.test(value)||/%0[ad]/i.test(value))return undefined
 const link=value.trim()
 if(link.startsWith('#'))return link
 if(link.startsWith('/')&&!link.startsWith('//'))return link
 try{const url=new URL(link);return ['http:','https:','mailto:','tel:'].includes(url.protocol)&&!url.username&&!url.password?url.href:undefined}catch{return undefined}
}
export function pageLinks(value:unknown){return(Array.isArray(value)?value:[]).slice(0,20).flatMap(item=>{if(!item||typeof item!=='object')return[];const url=safeLink(item.url);return url&&typeof item.label==='string'&&item.label.trim()?[{label:item.label.trim(),url,newTab:item.new_tab===true||item.new_tab===1}]:[]})}
export const plain=(data:ContentData,key:string,fallback='')=>typeof data[key]==='string'?data[key] as string:fallback
export const blocks=(data:ContentData)=>Array.isArray(data.content)?data.content as PortableTextBlock[]:[]
export const visibleArt=(data:ContentData)=>data.show_artwork!==false&&data.show_artwork!==0
async function entry(collection:string,slug:string,cache:Cache){const result=await getEmDashEntry(collection,slug);cache.set(result.cacheHint);if(result.error&&result.error.name!=='LiveEntryNotFoundError')throw result.error;return result.entry?.data as unknown as ContentData|undefined}
export async function sitePage(slug:string,cache:Cache){const stored=await entry('pages',slug,cache);const data={...(defaultPages[slug]||{}),...stored};return{exists:!!stored,data,title:plain(data,'title'),heading:plain(data,'heading'),description:plain(data,'description'),introduction:plain(data,'introduction'),content:blocks(data),links:pageLinks(data.links),artwork:homepageArtwork(data.artwork),showArtwork:visibleArt(data),seo:data.seo as SeoData|undefined}}
export async function siteSettings(cache:Cache){const data:ContentData={...defaultSettings,...await entry('site_settings','site',cache)};return{title:plain(data,'title',defaultSettings.title).trim()||defaultSettings.title,footerText:plain(data,'footer_text'),footerName:plain(data,'footer_name'),footerUrl:safeLink(data.footer_url)||'/about/',artwork:homepageArtwork(data.artwork),showArtwork:visibleArt(data),seo:data.seo as SeoData|undefined}}
export async function contentEntry(collection:string,slug:string,cache:Cache){return entry(collection,slug,cache)}
export async function contentList(collection:string,cache:Cache){const items=[];let cursor:string|undefined;do{const result=await getEmDashCollection(collection,{status:'published',limit:100,cursor});cache.set(result.cacheHint);if(result.error)throw result.error;items.push(...result.entries);cursor=result.nextCursor}while(cursor);return items}
export async function experience(cache:Cache){const entries=await contentList('experience',cache);return entries.map(e=>({id:e.id,...e.data as unknown as ContentData}) as ContentData).sort((a,b)=>new Date(String(b.date_start)).getTime()-new Date(String(a.date_start)).getTime())}
export interface ProjectPost{id:string;collection:'projects';body:string;data:{id:string;title:string;summary:string;date:Date;tags:string[];draft:boolean;content:PortableTextBlock[];demoUrl?:string;repoUrl?:string;artwork?:unknown;show_artwork?:unknown;seo?:SeoData}}
function projectMap(e:{id:string;data:unknown}):ProjectPost{const d=e.data as ContentData;return{id:e.id,collection:'projects',body:extractPlainText(blocks(d)),data:{id:e.id,seo:d.seo as SeoData|undefined,title:plain(d,'title'),summary:plain(d,'summary'),date:new Date(String(d.date)),tags:Array.isArray(d.tags)?d.tags as string[]:[],draft:d.status!=='published',content:blocks(d),demoUrl:safeLink(d.demo_url),repoUrl:safeLink(d.repo_url),artwork:d.artwork,show_artwork:d.show_artwork}}}
export async function projects(cache:Cache){return(await contentList('projects',cache)).map(projectMap).sort((a,b)=>b.data.date.getTime()-a.data.date.getTime()||a.id.localeCompare(b.id))}
export async function project(slug:string,cache:Cache){const data=await entry('projects',slug,cache);return data?projectMap({id:slug,data}):null}
