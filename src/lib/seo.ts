import {getSeoMeta} from 'emdash/seo'
export interface SeoData {title?:string|null;description?:string|null;image?:string|null;canonical?:string|null;noIndex?:boolean}
export function canonicalUrl(value:unknown,fallback:string){
 if(typeof value!=='string'||!value.trim()||value.startsWith('//')||/[\u0000-\u0020\\]/.test(value))return fallback
 try{const url=new URL(value,new URL(fallback).origin);if(!['https:','http:'].includes(url.protocol)||url.username||url.password)return fallback;url.hash='';return url.href}catch{return fallback}
}
export function seoMeta(input:{title:string;description:string;siteName:string;origin:string;path:string;seo?:SeoData;image?:string;forceNoIndex?:boolean}){
 const {title,description,siteName,origin,path,seo={}}=input
 const fallback=new URL(path,origin).href
 const meta=getSeoMeta({data:{title,seo:{title:seo.title||null,description:seo.description||null,image:null,canonical:null,noIndex:seo.noIndex===true}}},{siteTitle:siteName,siteUrl:origin,path,defaultTitle:title,defaultDescription:description,defaultOgImage:input.image||new URL('/open-graph.jpg',origin).href})
 return {...meta,canonical:canonicalUrl(seo.canonical,fallback),robots:input.forceNoIndex?'noindex,nofollow':meta.robots}
}
export function indexable(seo:SeoData|undefined,path:string,origin:string){return !seo?.noIndex&&canonicalUrl(seo?.canonical,new URL(path,origin).href)===new URL(path,origin).href}
export function jsonLd(value:unknown){return JSON.stringify(value).replaceAll('<','\\u003c').replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029')}
export function seoIssues(data:{title?:unknown;summary?:unknown;description?:unknown;meta_description?:unknown;content?:unknown;seo?:SeoData}){
 const issues:string[]=[];const title=data.seo?.title||String(data.title||'');const description=data.seo?.description||String(data.summary||data.description||data.meta_description||'')
 if(!title.trim())issues.push('Add a descriptive title.')
 if(!description.trim())issues.push('Write a useful summary or meta description; the article body is the fallback.')
 if(description.length>180)issues.push('Review the description for concision; search snippets vary by device and query.')
 if(data.seo?.noIndex)issues.push('Hidden from search engines by your setting.')
 if(data.seo?.canonical)issues.push('Custom canonical set: confirm this is the original version you want indexed.')
 if(Array.isArray(data.content)&&data.content.some(b=>b&&typeof b==='object'&&b.style==='h1'))issues.push('Use H2/H3 inside the body; the page already has its H1 title.')
 return issues
}

export function firstBodyImage(blocks:unknown):string|undefined{if(!Array.isArray(blocks))return undefined;for(const block of blocks){if(!block||typeof block!=='object')continue;if(block._type==='image'){const value=block.asset?.url||block.asset?._ref;if(typeof value==='string'&&value)return value}if(block._type==='gallery'){const image=firstBodyImage(block.images);if(image)return image}}return undefined}
