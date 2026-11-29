import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import fs from 'node:fs'
import {deliverPending} from '../workers/comment-notifications/src/deliver.ts'
const persist='.wrangler/notification-integration-'+randomUUID();const checks=[]
function command(args){const r=spawnSync('node_modules/.bin/wrangler',args,{encoding:'utf8',env:{...process.env,WRANGLER_SEND_METRICS:'false'}});assert.equal(r.status,0,r.stderr);return r.stdout}
function sql(query){return JSON.parse(command(['d1','execute','COMMENTS_DB','--local','--config','wrangler.jsonc','--persist-to',persist,'--command',query,'--json']))[0]}
const quote=v=>v===null?'NULL':typeof v==='number'?String(v):"'"+String(v).replaceAll("'","''")+"'"
function statement(query,values=[]){const execute=()=>{let i=0;return sql(query.replace(/\?/g,()=>quote(values[i++]))) };return{bind:(...bound)=>statement(query,bound),all:async()=>execute(),first:async()=>execute().results[0]||null,run:async()=>execute()}}
const db={prepare:statement};const sent=[];const env={COMMENTS_DB:db,NOTIFY_TO:'owner@example.test',EMAIL:{send:async message=>{sent.push(message);return {messageId:'local-fixture'}}}}
function pass(ok,name){assert(ok,name);checks.push(name)}
function seed(status='pending'){const id=randomUUID();const now=Date.now();sql(`INSERT INTO comments(id,post,name,body,status,created_at,email) VALUES('${id}','how-much-coffee','Notification test reader','<script>literal guest text</script>','${status}',${now},'reader@example.test'); INSERT INTO comment_notifications(comment_id,created_at,next_attempt_at) VALUES('${id}',${now},0)`);return id}
try{
 command(['d1','migrations','apply','COMMENTS_DB','--local','--config','wrangler.jsonc','--persist-to',persist])
 const id=seed();await Promise.all([deliverPending(env),deliverPending(env)]);pass(sent.length===1,'Concurrent dispatch leases produce one notification');pass(sent[0].to==='owner@example.test'&&sent[0].subject==='New comment awaiting review · riz.kim','Only the configured owner receives a fixed notification subject');pass(sent[0].text.includes('<script>literal')&&!sent[0].html.includes('<script>'),'Guest markup remains literal text and cannot enter HTML');pass(sql(`SELECT outcome FROM comment_notifications WHERE comment_id='${id}'`).results[0].outcome==='sent','Accepted delivery is durably recorded');await deliverPending(env);pass(sent.length===1,'Completed notifications are not sent again')
 const retry=seed();await deliverPending({...env,EMAIL:{send:async()=>{throw Error('Simulated provider outage')}}});const failed=sql(`SELECT * FROM comment_notifications WHERE comment_id='${retry}'`).results[0];pass(failed.delivered_at===null&&failed.attempts===1&&failed.next_attempt_at>Date.now()&&failed.lease_until===0,'Provider failure keeps a durable retry with backoff');sql(`UPDATE comment_notifications SET next_attempt_at=0 WHERE comment_id='${retry}'`);await deliverPending(env);pass(sent.length===2&&sql(`SELECT outcome FROM comment_notifications WHERE comment_id='${retry}'`).results[0].outcome==='sent','A later dispatcher recovers a failed notification')
 const skipped=seed('rejected');await deliverPending(env);pass(sent.length===2&&sql(`SELECT outcome FROM comment_notifications WHERE comment_id='${skipped}'`).results[0].outcome==='skipped','A comment already moderated is skipped without emailing')
 const capped=seed();const bucket='notification:'+Math.floor(Date.now()/3600000);sql(`UPDATE comment_rate_limits SET count=60 WHERE bucket='${bucket}'`);await deliverPending(env);const deferred=sql(`SELECT * FROM comment_notifications WHERE comment_id='${capped}'`).results[0];pass(sent.length===2&&deferred.delivered_at===null&&deferred.next_attempt_at>Date.now(),'An inbox burst is deferred rather than lost when the hourly budget is full')
 fs.writeFileSync('output/notification-integration.json',JSON.stringify({passed:checks.length,checks},null,2));console.log('Passed '+checks.length+' notification integration checks against isolated local D1. No real email was sent.')
}finally{fs.rmSync(persist,{recursive:true,force:true})}
