// One-time verification. Credentials stay in process memory and are never logged.
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {createPrivateKey} from 'node:crypto'
import {importPKCS8,SignJWT} from 'jose'
const directory=process.argv[2]
if(!directory)throw Error('Pass the private setup directory')
const app=JSON.parse(await fs.readFile(path.join(directory,'app.json'),'utf8'))
const installation=JSON.parse(await fs.readFile(path.join(directory,'installation.json'),'utf8'))
const pem=await fs.readFile(path.join(directory,'private-key.pem'),'utf8')
const key=await importPKCS8(createPrivateKey(pem).export({format:'pem',type:'pkcs8'}).toString(),'RS256'),now=Math.floor(Date.now()/1000)
const jwt=await new SignJWT({}).setProtectedHeader({alg:'RS256'}).setIssuer(String(app.id)).setIssuedAt(now-60).setExpirationTime(now+540).sign(key)
async function call(endpoint,token=jwt,method='GET',body){
 const r=await fetch('https://api.github.com'+endpoint,{method,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2026-03-10','User-Agent':'rizdotkim-archive-verification',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(20000)})
 if(!r.ok){await r.body?.cancel();throw Error('GitHub verification request failed: '+r.status)}
 if(r.status===204)return null
 return r.json()
}
function permissions(p){assert.deepEqual(p,{actions:'write',metadata:'read'},'Only reviewed Actions and metadata permissions are allowed')}
const actual=await call('/app');assert.equal(actual.id,app.id);assert.equal(actual.slug,app.slug);assert.equal(actual.owner.login,'rizfahma');permissions(actual.permissions)
const installed=await call('/app/installations/'+installation.installationId)
assert.equal(installed.app_id,app.id);assert.equal(installed.account.login,'rizfahma');assert.equal(installed.repository_selection,'selected');assert.equal(installed.suspended_at,null);permissions(installed.permissions)
const access=await call('/app/installations/'+installation.installationId+'/access_tokens',jwt,'POST',{permissions:{actions:'write'}})
try{
 permissions(access.permissions)
 const repos=await call('/installation/repositories?per_page=100',access.token)
 assert.equal(repos.total_count,1,'Installation must have exactly one repository')
 assert.equal(repos.repositories.length,1);assert.equal(repos.repositories[0].full_name,'rizfahma/rizdotkim');assert.equal(repos.repositories[0].id,791464684)
 const verification={appId:String(app.id),installationId:String(installation.installationId),repositoryId:'791464684',repository:'rizfahma/rizdotkim',permissions:access.permissions,verifiedAt:new Date().toISOString()}
 await fs.writeFile(path.join(directory,'verified.json'),JSON.stringify(verification),{mode:0o600})
 console.log(JSON.stringify(verification))
}finally{await call('/installation/token',access.token,'DELETE')}
