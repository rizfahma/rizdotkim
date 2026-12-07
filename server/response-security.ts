export function secureResponse(response:Response,request:Request){
 const headers=new Headers(response.headers),url=new URL(request.url),cms=url.pathname.startsWith('/_emdash');
 headers.set('X-Content-Type-Options','nosniff');
 headers.set('X-Frame-Options',cms?'SAMEORIGIN':'DENY');
 if(!['no-referrer','same-origin','strict-origin'].includes(headers.get('Referrer-Policy')||''))headers.set('Referrer-Policy','strict-origin-when-cross-origin');
 headers.set('Permissions-Policy','geolocation=(), microphone=(), camera=()');
 if(url.protocol==='https:')headers.set('Strict-Transport-Security','max-age=31536000');
 if(cms||/^\/(?:admin|api)(?:\/|$)/.test(url.pathname)){
  headers.set('Cache-Control','private, no-store');
  headers.set('X-Robots-Tag','noindex, nofollow');
 }
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
