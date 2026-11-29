import assert from 'node:assert/strict'
const base='http://127.0.0.1:4334',signal='http://127.0.0.1:4335',checks=[]
const auth=await fetch('http://127.0.0.1:4333/_emdash/api/setup/dev-bypass?content=0&token=1',{method:'POST'}).then(r=>r.json());assert(auth.success)
const headers={Authorization:'Bearer '+auth.data.token,'Content-Type':'application/json'}
async function call(path,method='GET',body){const r=await fetch(base+'/_emdash/api/'+path,{method,headers,body:body?JSON.stringify(body):undefined});const j=await r.json();assert(r.ok&&j.success,path+': '+JSON.stringify(j.error));return j.data}
const count=async()=>fetch(signal).then(r=>r.json()).then(j=>j.count)
async function waitCount(previous){for(let n=0;n<30;n++){if(await count()>previous)return;await new Promise(r=>setTimeout(r,200))}throw Error('Native publish hook did not signal')}
async function stays(previous,label){await new Promise(r=>setTimeout(r,1000));assert.equal(await count(),previous,label);checks.push(label)}
const stamp=Date.now(),slug='local-instant-sync-'+stamp,secret='PRIVATE DRAFT MUST NEVER ENTER PUBLIC ARCHIVE '+stamp
let path
try{
 const before=await count(),created=await call('content/posts','POST',{slug,data:{title:'Local instant archive test',summary:'Published copy',content:[{_type:'block',_key:'a',style:'normal',children:[{_type:'span',_key:'b',text:'Public writing',marks:[]}]}],date:'2026-11-30T01:00:00Z',tags:[],show_artwork:false}});path='content/posts/'+created.item.id
 await stays(before,'Creating a private draft sends no archive signal')
 let current=await call(path);await call(path+'/publish','POST',{_rev:current._rev,overrideLock:true});await waitCount(before);checks.push('Native first publish signals the archive')
 const published=await count();current=await call(path);await call(path,'PUT',{data:{...current.item.data,title:secret},_rev:current._rev,overrideLock:true});await stays(published,'Autosaving an unpublished edit to a live post sends no signal')
 const snapshot=await fetch(base+'/public-content-v1.json').then(r=>r.text());assert(!snapshot.includes(secret));checks.push('Published export omits the staged private text')
 current=await call(path);await call(path+'/publish','POST',{_rev:current._rev,overrideLock:true});await waitCount(published);checks.push('Publish changes signals the archive')
 // SEO is live even while a separate body draft is pending.
 current=await call(path);await call(path,'PUT',{data:{...current.item.data,title:'Another private staged title'},_rev:current._rev,overrideLock:true});await new Promise(r=>setTimeout(r,1000));const seoBefore=await count();current=await call(path);await call(path,'PUT',{seo:{title:'Public search title changed'},_rev:current._rev,overrideLock:true});await new Promise(r=>setTimeout(r,1000));assert(await count()>seoBefore,'Live SEO change must signal while the body remains private');const publicSeo=await fetch(base+'/public-content-v1.json').then(r=>r.text());assert(!publicSeo.includes('Another private staged title'));checks.push('Live SEO updates signal without exporting a staged body')
 const unpublishBefore=await count();current=await call(path);await call(path+'/unpublish','POST',{_rev:current._rev,overrideLock:true});await waitCount(unpublishBefore);checks.push('Unpublish signals removal of the public copy')
 const scheduledBefore=await count();current=await call(path);await call(path+'/schedule','POST',{scheduledAt:new Date(Date.now()+3000).toISOString(),_rev:current._rev,overrideLock:true});await stays(scheduledBefore,'Saving a future schedule sends no archive signal')
 void fetch(base+'/cdn-cgi/local/scheduled?cron='+encodeURIComponent('* * * * *'),{signal:AbortSignal.timeout(6000)}).catch(()=>{})
 await waitCount(scheduledBefore);checks.push('Scheduler publication signals the archive when the post goes live')
 const deletedBefore=await count();await call(path+'?overrideLock=true','DELETE');await waitCount(deletedBefore);checks.push('Trashing a published post signals public removal');path=null
 console.log(checks.join('\n'))
}finally{if(path)try{await call(path+'?overrideLock=true','DELETE')}catch{}}
