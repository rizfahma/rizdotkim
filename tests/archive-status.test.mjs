import assert from 'node:assert/strict'
import {archivePostVersion} from '../shared/archive-version.mjs'
import {archiveSyncView} from '../shared/archive-status-ui.mjs'
import {readArchiveProofs} from '../workers/public-archive/proofs.ts'
import {Coordinator} from '../workers/public-archive/coordinator.ts'
const id='01M8JZZ6XABR2K44DE6YYBPTYP',a='a'.repeat(64),b='b'.repeat(64)
const original=await archivePostVersion('example',{title:'Public',content:[{text:'Visible',_key:'a'}]},null)
assert.equal(original,await archivePostVersion('example',{content:[{_key:'a',text:'Visible'}],title:'Public',private_email:'excluded',draft:'not included'},null))
assert.notEqual(original,await archivePostVersion('example',{title:'Published update',content:[{text:'Visible',_key:'a'}]},null))
assert.notEqual(original,await archivePostVersion('renamed',{title:'Public',content:[{text:'Visible',_key:'a'}]},null))
assert.notEqual(original,await archivePostVersion('example',{title:'Public',content:[{text:'Visible',_key:'a'}]},{title:'Public search title'}))
let requests=[]
const proofs=await readArchiveProofs(async function(url,options){assert.equal(this,undefined);requests.push(url);assert.equal(options.headers.Authorization,undefined);assert.equal(options.redirect,'manual');return Response.json({format:1,source:'https://riz.kim',contentHash:a,syncedAt:'2026-11-30T02:00:00Z',versions:{[id]:b}})})
assert.equal(proofs.github.versions[id],b);assert.equal(proofs.pages.hash,a);assert.equal(requests.length,2)
assert.deepEqual(await readArchiveProofs(async()=>new Response(null,{status:302,headers:{Location:'https://unrelated.example'}})),{github:null,pages:null},'Redirected manifests are never followed')
const invalid=await readArchiveProofs(async()=>Response.json({format:1,source:'https://unrelated.example',contentHash:a,syncedAt:'2026-11-30T02:00:00Z',versions:{[id]:b}}))
assert.equal(invalid.github,null);assert.equal(invalid.pages,null)
const base={enabled:true,pending:false,running:false,lastError:null,entry:{published:true,github:false,pages:false}}
assert.equal(archiveSyncView({...base,entry:{published:false}}).title,'Draft stays private')
assert.equal(archiveSyncView({...base,running:true,entry:{published:true,github:true,pages:false}}).pages,'Deploying')
assert.equal(archiveSyncView({...base,entry:{published:true,github:true,pages:true}}).title,'Published version backed up')
assert.notEqual(archiveSyncView({...base,lastSuccess:Date.now()}).title,'Published version backed up','An older successful workflow cannot confirm this version')
assert(archiveSyncView({...base,lastError:'workflow_failure'}).retry)
assert(!archiveSyncView({enabled:false}).retry)
assert.equal(archiveSyncView({...base,proofError:true,entry:{published:true,github:true,pages:true}}).title,'Could not confirm archive status','A failed proof read labels cached results as historical')
let now=1000,uuid=0,manifest={github:proofs.github,pages:proofs.pages},reads=0,dispatches=0,run=null
const store={value:undefined,alarm:null,async get(){return structuredClone(this.value)},async put(k,v){this.value=structuredClone(v)},async getAlarm(){return this.alarm},async setAlarm(t){this.alarm=t},async deleteAlarm(){this.alarm=null},async transaction(fn){return fn(this)}}
const jobs={async proofs(){reads++;return manifest},async dispatch(){dispatches++},async find(){return run}}
const c=new Coordinator(store,jobs,()=>now,()=>String(++uuid))
const parallel=await Promise.all([c.status(),c.status()]);assert.equal(parallel[0].proofs.pages.versions[id],b);await c.status();assert.equal(reads,1,'Repeated status checks reuse small public proofs')
await c.changed();await c.alarm();assert.equal(dispatches,1)
assert.equal((await c.retry()).running,true,'Retry must not duplicate a healthy in-flight job')
run={status:'completed',conclusion:'failure'};await c.alarm();assert((await c.status()).lastError)
assert((await c.retry()).queued);assert.equal(store.alarm,now+1000);assert.equal((await c.retry()).retryAfter,60)
await c.alarm();assert.equal(dispatches,2)
run={status:'completed',conclusion:'success'};await c.alarm();assert.equal((await c.status()).pending,false);assert.equal(store.alarm,null)
// Proof reads can fail without erasing the last independently confirmed snapshot.
now+=61000;manifest={github:null,pages:null};const stale=await c.status();assert(stale.proofError);assert.equal(stale.proofs.pages.hash,a)
console.log('Public-version hashing, independent destination proof, cache reuse, failure retry, cooldown and duplicate protection passed.')
