import assert from 'node:assert/strict'
import {spawn,spawnSync} from 'node:child_process'
import fs from 'node:fs'
import {randomUUID} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url));process.chdir(root)
const cli=fileURLToPath(new URL('../node_modules/.bin/wrangler',import.meta.url));const persist='.wrangler/admin-integration-'+randomUUID();const base='http://127.0.0.1:4327';const checks=[]
const env={...process.env,WRANGLER_SEND_METRICS:'false'}
function command(args){const r=spawnSync(cli,args,{cwd:root,env,encoding:'utf8'});assert.equal(r.status,0,r.stderr||'Wrangler command failed');return r.stdout}
command(['d1','migrations','apply','COMMENTS_DB','--local','--persist-to',persist])
const fixture=JSON.parse(fs.readFileSync('output/local-admin-fixture.json','utf8'));const log=fs.openSync('output/admin-integration-server.log','w');const server=spawn(cli,['pages','dev','dist','--ip','127.0.0.1','--port','4327','--persist-to',persist],{cwd:root,env,detached:true,stdio:['ignore',log,log]})
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));const pass=(value,name)=>{assert(value,name);checks.push(name)}
function sql(query){return JSON.parse(command(['d1','execute','COMMENTS_DB','--local','--persist-to',persist,'--command',query,'--json']))[0].results}
const quoted=value=>"'"+String(value).replaceAll("'","''")+"'"
async function request(path,options={}){const r=await fetch(base+path,{...options,signal:AbortSignal.timeout(15000)});const text=await r.text();return{status:r.status,headers:r.headers,data:r.headers.get('content-type')?.includes('application/json')?JSON.parse(text):text}}
async function admin(path='comments',token=fixture.valid,options={}){return request('/api/admin/'+path,{...options,headers:{'Cf-Access-Jwt-Assertion':token,...options.headers}})}
let csrf='';const ids=[]
function seed(name='Integration reader',status='pending'){const id=randomUUID();ids.push(id);sql(`INSERT INTO comments(id,post,name,body,status,created_at,email) VALUES(${quoted(id)},'how-much-coffee',${quoted(name)},'<script>window.__injected=true</script> A real test fixture.',${quoted(status)},${Date.now()},'reader@example.test')`);return id}
async function act(id,action,expectedStatus='pending',extra={}){return admin('comments',fixture.valid,{method:'POST',headers:{Origin:base,'Content-Type':'application/json','X-CSRF-Token':csrf},body:JSON.stringify({id,action,expectedStatus,...extra})})}
async function love(loved=true,cookie='',extra={}){return request('/api/loves',{method:'POST',headers:{Origin:base,'Content-Type':'application/json','CF-Connecting-IP':'198.51.100.77',...(cookie?{Cookie:cookie}:{}),...extra},body:JSON.stringify({post:'how-much-coffee',loved})})}
try{
 let ready=false;for(let i=0;i<40;i++){try{if((await fetch(base+'/',{signal:AbortSignal.timeout(500)})).ok){ready=true;break}}catch{}await pause(250)}assert(ready,'Isolated local server became ready')
 const guest=await request('/api/comments',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({post:'how-much-coffee',name:'Notification queue fixture',email:'reader@example.test',text:'A local pending comment for outbox verification.',token:'fixture-'+randomUUID()})});pass(guest.status===202,'Guest submission succeeds with the notification outbox');pass(sql("SELECT COUNT(*) AS total FROM comment_notifications n JOIN comments c ON c.id=n.comment_id WHERE c.name='Notification queue fixture' AND c.status='pending'")[0].total===1,'Guest comment and its notification are stored together')
 for(const path of ['/admin','/admin/','/admin/index.html','/api/admin/comments','/api/admin/session'])pass((await request(path)).status===403,'Unauthenticated access denied: '+path)
 for(const [name,token]of Object.entries({outsider:fixture.outsider,wrongAudience:fixture.wrongAudience,expired:fixture.expired,tampered:fixture.valid.slice(0,-10)+'aaaaaaaaaa'}))pass((await admin('session',token)).status===403,'Signed session rejected: '+name)
 pass((await request('/api/admin/session',{headers:{'Cf-Access-Authenticated-User-Email':'admin@example.test'}})).status===403,'Email header alone grants no access')
 const session=await admin('session');pass(session.status===200&&session.data.email==='admin@example.test','Valid signed owner session accepted');csrf=session.data.csrf;pass(csrf.length===64&&!JSON.stringify(session.data).includes(fixture.valid),'Session gives CSRF token without exposing the JWT')
 const shell=await request('/admin/',{headers:{'Cf-Access-Jwt-Assertion':fixture.valid}});pass(shell.status===200&&shell.headers.get('cache-control').includes('no-store')&&shell.headers.get('x-robots-tag').includes('noindex'),'Admin HTML is protected, private, and noindex')
 pass(shell.headers.get('content-security-policy')?.includes("script-src 'self'")&&!shell.data.includes('<style'),'Admin uses external assets under a strict CSP')
 const first=seed();let result=await admin('comments');pass(result.data.comments.some(c=>c.id===first),'Pending comments load for the owner')
 pass((await admin('comments',fixture.valid,{method:'POST',headers:{Origin:base,'Content-Type':'application/json','X-CSRF-Token':'wrong'},body:JSON.stringify({id:first,action:'approve',expectedStatus:'pending'})})).status===403,'Forged CSRF token is rejected')
 pass((await admin('comments',fixture.valid,{method:'POST',headers:{Origin:'https://unrelated.example','Content-Type':'application/json','X-CSRF-Token':csrf},body:JSON.stringify({id:first,action:'approve',expectedStatus:'pending'})})).status===403,'Cross-origin moderation is rejected')
 pass((await act(first,'approve')).status===200,'Owner approves a pending comment');pass((await act(first,'reject')).status===409,'Stale moderation state cannot overwrite a newer decision')
 let publicPage=await request('/api/comments?post=how-much-coffee');pass(publicPage.data.comments.some(c=>c.id===first&&c.body.includes('<script>')),'Approved text survives literally through the public API')
 pass((await act(first,'reject','approved')).status===200,'Owner rejects an approved comment');pass(!(await request('/api/comments?post=how-much-coffee')).data.comments.some(c=>c.id===first),'Rejected comment is hidden publicly');pass((await act(first,'restore','rejected')).status===200,'Rejected comment can be restored to pending')
 const replyId=randomUUID();ids.push(replyId);const text="Thanks! I'm replying with <b>plain text</b>; SELECT 'literal'.";pass((await act(first,'reply','pending',{requestId:replyId,text})).status===409,'Reply cannot silently approve a pending comment')
 result=await act(first,'reply','pending',{requestId:replyId,text,approveParent:true,name:'Spoofed owner'});pass(result.status===201,'Approve and reply commits the conversation together')
 publicPage=await request('/api/comments?post=how-much-coffee');const reply=publicPage.data.comments.find(c=>c.id===replyId);pass(reply?.name==='Rizqi Fahma'&&reply?.is_author===1&&reply?.body===text&&reply?.parent_id===first,'Owner reply is marked, literal, and attached to its parent')
 pass((await act(first,'reply','pending',{requestId:replyId,text,approveParent:true})).data.replayed===true,'Retrying the same reply does not create a duplicate')
 pass(sql(`SELECT actor FROM comment_admin_events WHERE comment_id=${quoted(replyId)}`)[0]?.actor==='admin@example.test','Audit identity comes from the verified session')
 const concurrent=seed('Concurrent integration reader');const races=await Promise.all([act(concurrent,'approve'),act(concurrent,'reject')]);pass(races.map(r=>r.status).sort().join(',')==='200,409','Concurrent moderation has one winner');pass(sql(`SELECT COUNT(*) AS count FROM comment_admin_events WHERE comment_id=${quoted(concurrent)}`)[0].count===1,'Only the winning decision is audited')
 pass((await admin('comments',fixture.valid,{method:'POST',headers:{Origin:base,'Content-Type':'application/json','X-CSRF-Token':csrf},body:'{invalid'})).status===400,'Malformed moderation JSON returns a client error')
 pass((await request('/api/loves')).headers.get('set-cookie')===null,'Reading counts does not create a visitor cookie')
 pass((await love(true,'',{Origin:'https://unrelated.example'})).status===403,'Cross-origin love write is rejected')
 const one=await love();pass(one.status===200&&one.data.count===1,'First love creates an atomic count');const setCookie=one.headers.get('set-cookie');const cookie=setCookie.split(';')[0];pass(setCookie.includes('HttpOnly')&&setCookie.includes('Secure')&&setCookie.includes('SameSite=Lax'),'Reaction cookie is signed, HttpOnly, Secure, and same-site')
 pass((await love(true,cookie)).data.count===1,'Repeated like is idempotent');const parallel=await Promise.all([love(true,cookie),love(true,cookie)]);pass(parallel.every(r=>r.data.count===1),'Concurrent likes from one visitor do not double count')
 pass((await love(false,cookie)).data.count===0&&(await love(false,cookie)).data.count===0,'Unlike is idempotent and never negative')
 await love(true,cookie);const two=await love();pass(two.data.count===2,'A second browser has a separate reaction');pass((await love(false,cookie)).data.count===1,'Unlike removes only that browser’s vote')
 const row=sql("SELECT (SELECT COUNT(*) FROM post_love_votes WHERE post='how-much-coffee') AS votes,(SELECT count FROM post_love_counts WHERE post='how-much-coffee') AS total")[0];pass(row.votes===row.total,'Stored aggregate matches actual vote records')
 const fakeCookie=cookie.slice(0,-8)+'00000000';const forged=await request('/api/loves',{headers:{Cookie:fakeCookie}});pass(forged.data.mine.length===0,'Tampered visitor signature cannot read another visitor’s state')
 const start=sql("SELECT count FROM comment_rate_limits WHERE bucket LIKE 'love:%'")[0].count
 for(let i=start;i<120;i++){const r=await love(true,cookie);assert.equal(r.status,200)}
 const blocked=await love(true,cookie);pass(blocked.status===429&&blocked.headers.get('retry-after')==='3600','Durable hourly reaction limiter rejects excess writes')
 fs.writeFileSync('output/admin-reactions-integration.json',JSON.stringify({passed:checks.length,checks},null,2));console.log('Passed '+checks.length+' isolated admin/reaction integration checks.')
}finally{
 // This storage is an isolated test instance, never the normal local or remote DB.
 try{process.kill(-server.pid,'SIGTERM')}catch{}
 await pause(300);try{process.kill(-server.pid,'SIGKILL')}catch{}
 fs.closeSync(log)
 try{fs.rmSync(persist,{recursive:true,force:true})}catch{}
}
