// Development fixture: cryptographic verification still runs; this key is accepted
// only on loopback and is never included in deployed configuration.
import { generateKeyPair, exportJWK, SignJWT } from 'jose'
import fs from 'node:fs/promises'
const {publicKey,privateKey}=await generateKeyPair('RS256',{extractable:true});const jwk=await exportJWK(publicKey);jwk.kid='local-admin-fixture';jwk.alg='RS256';jwk.use='sig'
const issuer='https://local-admin.cloudflareaccess.com';const audience='local-riz-admin';const now=Math.floor(Date.now()/1000)
async function token(email='admin@example.test',aud=audience,expired=false){return new SignJWT({email}).setProtectedHeader({alg:'RS256',kid:jwk.kid}).setIssuer(issuer).setAudience(aud).setSubject('local-test-owner').setIssuedAt(expired?now-7200:now).setExpirationTime(expired?now-3600:now+8*3600).sign(privateKey)}
await fs.mkdir(new URL('../output/',import.meta.url),{recursive:true})
await fs.writeFile(new URL('../output/local-admin-fixture.json',import.meta.url),JSON.stringify({valid:await token(),outsider:await token('outsider@example.test'),wrongAudience:await token('admin@example.test','wrong-audience'),expired:await token('admin@example.test',audience,true)}),{mode:0o600})
const file=new URL('../.dev.vars',import.meta.url);let text=await fs.readFile(file,'utf8').catch(()=>fs.readFile(new URL('../.dev.vars.example',import.meta.url),'utf8'))
text=text.replace(/^(ADMIN_LOCAL_JWKS|ADMIN_EMAILS|ACCESS_TEAM_DOMAIN|ACCESS_AUD|LOVE_SECRET)=.*\n?/gm,'')
text+=`\nACCESS_TEAM_DOMAIN=${issuer}\nACCESS_AUD=${audience}\nADMIN_EMAILS=admin@example.test\nADMIN_LOCAL_JWKS='${JSON.stringify({keys:[jwk]})}'\nLOVE_SECRET=local-only-reaction-fixture-key-not-for-production\n`
await fs.writeFile(file,text,{mode:0o600});console.log('Created local signed-admin fixtures and public verification configuration. No credential was printed.')
