import type {APIRoute} from 'astro'
import {env} from 'cloudflare:workers'
import {authorizeAdmin} from '../../../../server/admin-auth'
import {publicPost} from '../../../lib/archive-status'
// Covered by the same production /admin Access policy and Worker owner guard.
export const GET:APIRoute=async({request,url,cache})=>{
 cache.set({maxAge:0,swr:0})
 const headers={'Content-Type':'application/json','Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow'}
 const identity=await authorizeAdmin(request,env)
 if(!identity)return new Response(JSON.stringify({error:'Owner sign-in required.'}),{status:403,headers})
 if(!env.ARCHIVE_SYNC||env.SITE_URL!=='https://riz.kim')return new Response(JSON.stringify({enabled:false}),{headers})
 const id=url.searchParams.get('post');if(id&&!/^[0-9A-HJKMNP-TV-Z]{26}$/.test(id))return new Response(JSON.stringify({error:'Invalid post.'}),{status:400,headers})
 try{
  const [sync,entry]=await Promise.all([env.ARCHIVE_SYNC.status(),id?publicPost(id):null])
  const {proofs,...state}=sync
  const github=proofs?.github,pages=proofs?.pages
  return new Response(JSON.stringify({...state,snapshotsMatch:Boolean(github&&pages&&github.hash===pages.hash),csrf:identity.csrf,github:github?{syncedAt:github.syncedAt,confirmedAt:github.confirmedAt}:null,pages:pages?{syncedAt:pages.syncedAt,confirmedAt:pages.confirmedAt}:null,entry:entry?{published:entry.published,github:Boolean(entry.version&&github?.versions[entry.id]===entry.version),pages:Boolean(entry.version&&pages?.versions[entry.id]===entry.version)}:null}),{headers})
 }catch{return new Response(JSON.stringify({error:'Sync status unavailable. Check again shortly.'}),{status:503,headers})}
}
