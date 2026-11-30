import type {APIRoute} from 'astro'
import {env} from 'cloudflare:workers'
import {authorizeAdmin} from '../../../../server/admin-auth'
import {boundedJson,json,safeEqual} from '../../../../server/http'
import {publicPost} from '../../../lib/archive-status'
export const POST:APIRoute=async({request,url})=>{
 const owner=await authorizeAdmin(request,env)
 if(!owner)return json({error:'Owner sign-in required.'},403)
 if(request.headers.get('Origin')!==url.origin||!await safeEqual(request.headers.get('X-CSRF-Token')||'',owner.csrf))return json({error:'Refresh the page before retrying.'},403)
 if(!env.ARCHIVE_SYNC||env.SITE_URL!=='https://riz.kim')return json({error:'Production sync is not enabled here.'},409)
 let body:Record<string,unknown>
 try{body=await boundedJson(request,512)}catch{return json({error:'Invalid sync request.'},400)}
 if(Object.keys(body).some(key=>key!=='post'))return json({error:'Invalid sync request.'},400)
 if(body.post!==undefined&&(typeof body.post!=='string'||!/^[0-9A-HJKMNP-TV-Z]{26}$/.test(body.post)))return json({error:'Invalid post.'},400)
 try{
  if(typeof body.post==='string'){
   const entry=await publicPost(body.post)
   if(!entry?.published)return json({error:'Publish this post first. Drafts stay private.'},409)
   const state=await env.ARCHIVE_SYNC.status()
   if(entry.version&&state.proofs?.github?.versions[entry.id]===entry.version&&state.proofs?.pages?.versions[entry.id]===entry.version)return json({queued:false,current:true})
  }
  const result=await env.ARCHIVE_SYNC.retry()
  return json(result,result.retryAfter?429:200,result.retryAfter?{'Retry-After':String(result.retryAfter)}:{})
 }catch{return json({error:'Could not request a retry. Your published post is safe; check again shortly.'},503)}
}
