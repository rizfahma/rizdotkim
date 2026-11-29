import type {SeoData} from './seo'
import {getEmDashEntry} from 'emdash'
import {homepageArtwork} from './artwork'
import type {AstroGlobal} from 'astro'
import {defaultHomepage} from '../../shared/homepage'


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
  meta_description:text('meta_description'),show_artwork:typeof data.show_artwork==='boolean'?data.show_artwork:data.show_artwork===0?false:defaultHomepage.show_artwork,seo:data.seo as SeoData|undefined,
  artwork,
 }
}
