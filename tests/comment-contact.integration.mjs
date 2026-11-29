// Run against `npm run dev -- --host 127.0.0.1 --port 4333`, with seeded
// local CMS posts, local engagement migrations and admin:local-setup fixtures.
// Official dummy Turnstile keys are required. Never targets a deployed host.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {randomUUID} from 'node:crypto'
import {spawnSync} from 'node:child_process'
const base='http://127.0.0.1:4333',post='get-a-mullet',checks=[],ids=[]
const fixture=JSON.parse(fs.readFileSync('output/local-admin-fixture.json'))
const marker=randomUUID(),email=`reader-${marker}@example.test`
const pass=(v,n)=>{assert(v,n);checks.push(n)}
async function req(path,options={}){const r=await fetch(base+path,{...options,signal:AbortSignal.timeout(20000)});return{status:r.status,headers:r.headers,data:await r.json()}}
const payload={post,name:'Local contact fixture',text:'A local-only contact privacy test.',email,token:marker}
const submit=(data,origin=base)=>req('/api/comments',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','CF-Connecting-IP':'198.51.100.'+(Date.now()%200+1)},body:JSON.stringify(data)})
function sql(query,success=true){const r=spawnSync('./node_modules/.bin/wrangler',['d1','execute','COMMENTS_DB','--local','--config','wrangler.jsonc','--command',query,'--json'],{encoding:'utf8'});assert.equal(r.status===0,success);return success?JSON.parse(r.stdout)[0].results:[]}
const owner={'Cf-Access-Jwt-Assertion':fixture.valid}
try{
 for(const bad of [undefined,'','bad','a@b','a\n@example.test','a@example.test\r\nBcc:other@example.test'])pass((await submit({...payload,email:bad})).status===400,'Reject invalid or missing email: '+String(bad).replace(/[\r\n]/g,' '))
 pass((await submit({...payload,newsletterOptIn:'yes'})).status===400,'Reject forged consent type')
 pass((await submit(payload,'https://other.example')).status===403,'Cross-origin comment denied')
 pass((await submit({...payload,email:'  '+email.toUpperCase()+'  '})).status===202,'Guest comment stores private normalized email')
 pass((await submit({...payload,token:randomUUID(),newsletterOptIn:true})).status===202,'Explicit newsletter opt-in accepted separately')
 pass((await req('/api/admin/comments')).status===403,'Anonymous owner API denied')
 for(const name of ['outsider','wrongAudience','expired'])pass((await req('/api/admin/comments',{headers:{'Cf-Access-Jwt-Assertion':fixture[name]}})).status===403,'Invalid signed owner rejected: '+name)
 const pending=await req('/api/admin/comments',{headers:owner});const rows=pending.data.comments.filter(c=>c.email===email);ids.push(...rows.map(c=>c.id))
 pass(rows.length===2,'Only authenticated owner can read both contact records')
 pass(rows.some(c=>c.newsletter_opt_in===0&&c.newsletter_consented_at===null)&&rows.some(c=>c.newsletter_opt_in===1&&Number.isSafeInteger(c.newsletter_consented_at)),'Consent choice and timestamp persist correctly')
 pass(rows.every(c=>c.email_notice_version==='comment-email-2026-11-29'),'Privacy notice version retained')
 pass(sql(`SELECT COUNT(*) AS n FROM comment_notifications WHERE comment_id IN ('${ids.join("','")}')`)[0].n===2,'Both comments have a durable notification outbox entry')
 const session=await req('/api/admin/session',{headers:owner}),replyId=randomUUID();ids.push(replyId)
 const action={id:rows[0].id,action:'reply',expectedStatus:'pending',requestId:replyId,text:'Owner reply with no guest email.',approveParent:true}
 const headers={...owner,Origin:base,'Content-Type':'application/json','X-CSRF-Token':session.data.csrf}
 pass((await req('/api/admin/comments',{method:'POST',headers:{...headers,'X-CSRF-Token':'forged'},body:JSON.stringify(action)})).status===403,'Forged moderation CSRF rejected')
 const reply=await req('/api/admin/comments',{method:'POST',headers,body:JSON.stringify(action)});pass(reply.status===201,'Owner can approve and reply without a guest email: '+reply.status+' '+JSON.stringify(reply.data))
 const publicView=await req('/api/comments?post='+post),visible=publicView.data.comments
 pass(visible.some(c=>c.id===replyId&&c.is_author===1)&&visible.some(c=>c.id===rows[0].id),'Approved conversation and owner reply available publicly')
 pass(!JSON.stringify(publicView.data).includes(email)&&visible.every(c=>!('email'in c)&&!('newsletter_opt_in'in c)&&!('email_notice_version'in c)),'Public API never exposes private contact or consent fields')
 const invalid=randomUUID();sql(`INSERT INTO comments(id,post,name,body,status,created_at) VALUES('${invalid}','${post}','Fixture','Missing email','pending',1)`,false)
 pass(sql(`SELECT COUNT(*) AS n FROM comments WHERE id='${invalid}'`)[0].n===0,'Database itself rejects new guests without email')
 fs.writeFileSync('output/comment-contact-integration.json',JSON.stringify({passed:checks.length,checks},null,2));console.log(`Passed ${checks.length} local contact/privacy/moderation checks.`)
}finally{
 // Exact fixture IDs only; never touches other local comments or reactions.
 const match=`SELECT id FROM comments WHERE email='${email}'`;sql(`DELETE FROM comment_notifications WHERE comment_id IN (${match}); DELETE FROM comment_admin_events WHERE comment_id IN ('${ids.join("','")}'); DELETE FROM comments WHERE id IN ('${ids.reverse().join("','")}') OR email='${email}';`)
}
