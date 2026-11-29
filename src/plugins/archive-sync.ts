import {definePlugin,type ContentHookEvent,type ContentStateChangeEvent,type ContentDeleteEvent,type PluginContext} from 'emdash'
import {env} from 'cloudflare:workers'
import {archiveCollections,shouldSyncPublished} from '../../shared/archive-events.mjs'
async function changed(event:ContentHookEvent|ContentStateChangeEvent|ContentDeleteEvent,kind:string,ctx:PluginContext){
 if(env.SITE_URL!=='https://riz.kim'||!env.ARCHIVE_SYNC||!archiveCollections.has(event.collection))return
 try{
  let relevant=shouldSyncPublished(event,kind)
  if(kind==='delete'){
   if((event as ContentDeleteEvent).permanent)return
   const row=await env.DB.prepare(`SELECT status FROM "ec_${event.collection}" WHERE id=?`).bind((event as ContentDeleteEvent).id).first<{status:string}>()
   relevant=row?.status==='published'
  }else if('content' in event&&event.content.status==='published'){
   // SEO is saved live, independently of a staged body. Remember only a hash of
   // public SEO fields, never draft text. Native after-hooks run in background.
   const id=String(event.content.id),row=await env.DB.prepare('SELECT seo_title,seo_description,seo_image,seo_canonical,seo_no_index FROM _emdash_seo WHERE collection=? AND content_id=?').bind(event.collection,id).first()
   const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(row||null))),hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join(''),key='seo:'+event.collection+':'+id
   const previous=await ctx.kv.get<string>(key)
   if(previous!==hash){await ctx.kv.set(key,hash);if(previous!==null||relevant)relevant=true}
  }
  if(relevant)await env.ARCHIVE_SYNC.changed()
 }catch(error){console.error('[archive-sync] Could not enqueue published change',error instanceof Error?error.name:'binding error')}
}
export function createPlugin(){return definePlugin({id:'riz-archive-sync',version:'1.0.0',capabilities:['content:read'],hooks:{
 'content:afterPublish':{handler:(event:ContentStateChangeEvent,ctx:PluginContext)=>changed(event,'publish',ctx)},
 'content:afterSave':{handler:(event:ContentHookEvent,ctx:PluginContext)=>changed(event,'save',ctx)},
 'content:afterUnpublish':{handler:(event:ContentStateChangeEvent,ctx:PluginContext)=>changed(event,'unpublish',ctx)},
 'content:afterDelete':{handler:(event:ContentDeleteEvent,ctx:PluginContext)=>changed(event,'delete',ctx)}
}})}
