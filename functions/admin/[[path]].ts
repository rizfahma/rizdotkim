import type { PagesFunction } from '@cloudflare/workers-types'
import { authorizeAdmin } from '../../server/admin-auth'
export const onRequest:PagesFunction<Cloudflare.Env>=async context=>{
 const identity=await authorizeAdmin(context.request,context.env)
 if(!identity)return new Response('Admin access requires an authorized sign-in.',{status:403,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'}})
 const response=await context.next();const headers=new Headers(response.headers);headers.set('Cache-Control','private, no-store');headers.set('X-Robots-Tag','noindex, nofollow');headers.set('X-Frame-Options','DENY');headers.set('Referrer-Policy','same-origin');headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");return new Response(response.body,{status:response.status,headers})
}
