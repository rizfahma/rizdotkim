import {getEmDashEntry,type ImageValue} from 'emdash'
import type {AstroGlobal} from 'astro'
import {defaultHomepage} from '../../shared/homepage'

function homepageArtwork(value:unknown):ImageValue|undefined {
 if(!value||typeof value!=='object'||Array.isArray(value))return undefined
 const image=value as ImageValue
 const dimension=(n:unknown)=>typeof n==='number'&&Number.isFinite(n)&&n>0&&n<=40000?n:800
 // Native "From URL" images stay browser-only. Never pass an owner-supplied
 // remote address to the server image transformer or send it a referrer.
 if(image.provider==='external'&&typeof image.src==='string') {
  try {
   const url=new URL(image.src)
   if(url.protocol!=='https:'||url.username||url.password||! /\.(webp|png|jpe?g|avif)$/i.test(url.pathname))return undefined
   return {id:'',provider:'external',src:url.href,width:dimension(image.width),height:dimension(image.height),alt:''}
  }catch{return undefined}
 }
 const key=image.meta?.storageKey
 if(!/^[0-9A-HJKMNP-TV-Z]{26}$/.test(image.id||'')||(image.provider&&image.provider!=='local')||typeof key!=='string'||! /^[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*\.(webp|png|jpe?g|avif)$/.test(key))return undefined
 // Uploaded artwork uses an owned raster asset. Ignore cached URLs and
 // arbitrary provider metadata when constructing its storage reference.
 return {id:image.id,provider:'local',width:dimension(image.width),height:dimension(image.height),alt:'',meta:{storageKey:key}}
}

export async function homepage(cache:AstroGlobal['cache']) {
 const result=await getEmDashEntry('homepage','home')
 // A missing/unpublished homepage keeps the original design available. The miss
 // hint also ensures first publication invalidates this cached fallback.
 cache.set(result.cacheHint)
 if(result.error&&result.error.name!=='LiveEntryNotFoundError')throw result.error
 const data=(result.entry?.data||{}) as Record<string,unknown>
 const text=<K extends keyof typeof defaultHomepage>(key:K)=>typeof data[key]==='string'?((data[key] as string).trim()||(key==='bio_followup'?'':String(defaultHomepage[key]))):String(defaultHomepage[key])
 const artwork=homepageArtwork(data.artwork)
 return {
  title:text('title'),bio_lead:text('bio_lead'),bio_followup:text('bio_followup'),introduction:text('introduction'),
  browse_label:text('browse_label'),latest_label:text('latest_label'),since_label:text('since_label'),
  recent_heading:text('recent_heading'),all_entries_label:text('all_entries_label'),explore_label:text('explore_label'),
  meta_description:text('meta_description'),show_artwork:typeof data.show_artwork==='boolean'?data.show_artwork:data.show_artwork===0?false:defaultHomepage.show_artwork,
  artwork,
 }
}
