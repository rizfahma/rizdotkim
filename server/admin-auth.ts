import { createLocalJWKSet, createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey, type JSONWebKeySet } from 'jose'
import { digest, loopback } from './http'
// This cache contains only a configured issuer's public signing keys, never users or sessions.
let publicKeys: {issuer:string;resolve:JWTVerifyGetKey} | undefined
export async function authorizeAdmin(request:Request,env:Cloudflare.Env) {
 const host=new URL(request.url).hostname
 if(host!=='riz.kim'&&host!=='preview.riz.kim'&&!loopback(host))return null
 const issuer=env.ACCESS_TEAM_DOMAIN?.replace(/\/$/,'');const audience=env.ACCESS_AUD
 const allowed=(env.ADMIN_EMAILS||'').split(',').map(v=>v.trim().toLowerCase()).filter(Boolean)
 const token=request.headers.get('Cf-Access-Jwt-Assertion')
 if(!issuer||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)||!audience||!allowed.length||!token||token.length>8192)return null
 try{
  let resolve:JWTVerifyGetKey
  if(loopback(host)&&env.ADMIN_LOCAL_JWKS){resolve=createLocalJWKSet(JSON.parse(env.ADMIN_LOCAL_JWKS) as JSONWebKeySet)}
  else{if(!publicKeys||publicKeys.issuer!==issuer)publicKeys={issuer,resolve:createRemoteJWKSet(new URL(issuer+'/cdn-cgi/access/certs'),{timeoutDuration:5000,cooldownDuration:30000})};resolve=publicKeys.resolve}
  const {payload}=await jwtVerify(token,resolve,{issuer,audience,algorithms:['RS256'],requiredClaims:['exp','iat','sub','email'],clockTolerance:30,maxTokenAge:'9h'})
  if(typeof payload.email!=='string'||!allowed.includes(payload.email.toLowerCase()))return null
  return {email:payload.email,expiresAt:payload.exp!,csrf:await digest('riz-admin-csrf:'+token)}
 }catch{return null}
}
