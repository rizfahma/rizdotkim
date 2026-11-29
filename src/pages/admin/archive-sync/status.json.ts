import type {APIRoute} from 'astro'
import {env} from 'cloudflare:workers'
// Covered by the same production /admin Access policy and Worker owner guard.
export const GET:APIRoute=async()=>{
 const headers={'Content-Type':'application/json','Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow'}
 if(!env.ARCHIVE_SYNC)return new Response(JSON.stringify({enabled:false}),{headers})
 try{return new Response(JSON.stringify(await env.ARCHIVE_SYNC.status()),{headers})}catch{return new Response(JSON.stringify({error:'Sync status unavailable'}),{status:503,headers})}
}
