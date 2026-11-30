// Compiled local Worker + loopback signal stub; never writes to production.
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const base='http://127.0.0.1:4334',stub='http://127.0.0.1:4335',checks=[]
const auth=JSON.parse(await fs.readFile('output/sync-status-native-auth.json','utf8')),owner=JSON.parse(await fs.readFile('output/local-admin-fixture.json','utf8')),entry=JSON.parse(await fs.readFile('output/sync-status-entry.json','utf8'))
const headers={Authorization:'Bearer '+auth.token,'Cf-Access-Jwt-Assertion':owner.valid,'Content-Type':'application/json'}
const path='/admin/archive-sync/status.json?post='+entry.id
async function request(path,options={}){const r=await fetch(base+path,{...options,headers:{...headers,...options.headers}});return{r,data:await r.json()}}
function pass(value,label){assert(value,label);checks.push(label)}
async function cms(suffix='',method='GET',body){const {r,data}=await request('/_emdash/api/content/posts/'+entry.id+suffix,{method,body:body?JSON.stringify(body):undefined});assert(r.ok&&data.success,'Local CMS request failed');return data.data}
const setState=state=>fetch(stub+'/__state',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(state)})
try{
 pass((await request(path,{headers:{'Cf-Access-Jwt-Assertion':''}})).r.status===403,'Anonymous status is denied')
 pass((await request(path,{headers:{'Cf-Access-Jwt-Assertion':owner.outsider}})).r.status===403,'Non-owner status is denied')
 pass((await request(path,{headers:{'Cf-Access-Jwt-Assertion':owner.expired}})).r.status===403,'Expired owner session is denied')
 const draft=await request(path);pass(draft.r.status===200&&!draft.data.entry.published,'Private drafts are identified without exposing their text')
 const post=(body,extra={})=>request('/admin/archive-sync/retry.json',{method:'POST',headers:{Origin:base,'X-CSRF-Token':draft.data.csrf,...extra},body:typeof body==='string'?body:JSON.stringify(body)})
 pass((await post({post:entry.id})).r.status===409,'Retry cannot publish or export a private draft')
 pass((await post({post:entry.id},{Origin:'https://unrelated.example'})).r.status===403,'Cross-origin retries are denied')
 pass((await post({post:entry.id},{'X-CSRF-Token':''})).r.status===403,'Missing CSRF proof is denied')
 pass((await post('{invalid')).r.status===400,'Malformed retry bodies are rejected')
 pass((await post({post:entry.id,draft:'never forward'})).r.status===400,'Unexpected fields are rejected')
 let current=await cms();await cms('/publish','POST',{_rev:current._rev,overrideLock:true})
 let snapshot=await fetch(base+'/public-content-v1.json').then(r=>r.json()),version=snapshot.versions[entry.id]
 assert(/^[a-f0-9]{64}$/.test(version))
 const proof={hash:'a'.repeat(64),versions:{[entry.id]:version},syncedAt:'2026-11-30T02:00:00Z'}
 await setState({pending:true,running:true,lastError:null,lastSuccess:1,proofs:{github:proof,pages:null}})
 let result=await request(path);pass(result.data.entry.github&&!result.data.entry.pages,'GitHub completion is separate from Pages deployment')
 current=await cms();const secret='LOCAL UNSHARED DRAFT '+Date.now();await cms('','PUT',{data:{...current.item.data,title:secret},_rev:current._rev,overrideLock:true})
 snapshot=await fetch(base+'/public-content-v1.json').then(r=>r.json());pass(!JSON.stringify(snapshot).includes(secret)&&snapshot.versions[entry.id]===version,'Private staged edits do not alter the public version or export')
 result=await request(path);pass(result.data.entry.github,'Status compares the live version even with a private body draft')
 await setState({pending:false,running:false,proofs:{github:proof,pages:proof}})
 pass((await request(path)).data.entry.pages,'Matching Pages manifest confirms this published version')
 const backedUp=await post({post:entry.id});pass(backedUp.data.current&&!backedUp.data.queued,'Two confirmed destinations avoid a redundant build')
 await setState({proofs:{github:null,pages:proof}})
 const repairGithub=await post({post:entry.id});pass(repairGithub.data.queued&&!repairGithub.data.current,'Pages alone cannot suppress repair of the GitHub copy')
 current=await cms();await cms('/publish','POST',{_rev:current._rev,overrideLock:true})
 result=await request(path);pass(!result.data.entry.github&&!result.data.entry.pages,'An older successful archive cannot confirm new published content')
 await setState({pending:true,running:false,lastError:'workflow_failure'})
 const before=await fetch(stub).then(r=>r.json());const retry=await post({post:entry.id});const after=await fetch(stub).then(r=>r.json())
 pass(retry.r.status===200&&retry.data.queued&&after.retries===before.retries+1,'An authenticated, same-origin retry reaches the private coordinator')
 await setState({proofs:{github:{...proof,versions:snapshot.versions},pages:{...proof,versions:snapshot.versions}}})
 pass(result.r.headers.get('cache-control').includes('no-store'),'Private status responses cannot be cached')
 await fs.writeFile('output/archive-status-integration.json',JSON.stringify({passed:checks.length,checks},null,2));console.log('Passed '+checks.length+' compiled owner/API/privacy checks.')
}finally{await cms('?overrideLock=true','DELETE').catch(()=>{});await setState({pending:false,running:false,lastError:null})}
