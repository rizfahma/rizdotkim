import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
const args = process.argv.slice(2)
const positional = args.filter(arg=>!arg.startsWith('--'))
const [action='list',id,replyFile] = positional
const local = args.includes('--local')
const preview = args.includes('--preview')
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i
if (!['list','approve','reject','reply'].includes(action) || (action !== 'list' && !uuid.test(id || '')) || (action==='reply'&&!replyFile) || (local&&preview)) {
 console.error('Usage: npm run comments:moderate -- list | approve <id> | reject <id> | reply <id> <text-file> [--local | --preview]');process.exit(1)
}
let query
if(action==='list')query="SELECT id, post, name, body, datetime(created_at / 1000, 'unixepoch') AS submitted_utc FROM comments WHERE status = 'pending' ORDER BY seq ASC LIMIT 50"
else if(action==='reply'){
 let body
 try{body=readFileSync(replyFile,'utf8').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,'').trim()}catch{console.error('Could not read the reply text file.');process.exit(1)}
 if(!body||body.length>2000){console.error('Reply must contain 1–2,000 characters.');process.exit(1)}
 const quoted=body.replaceAll("'","''");const now=Date.now()
 query=`INSERT INTO comments (id,post,parent_id,name,body,status,created_at,moderated_at,is_author) SELECT '${randomUUID()}',post,id,'Rizqi Fahma','${quoted}','approved',${now},${now},1 FROM comments WHERE id='${id}' AND status='approved'; SELECT changes() AS replies_added;`
}else query=`UPDATE comments SET status='${action==='approve'?'approved':'rejected'}', moderated_at=${Date.now()} WHERE id='${id}'${action==='approve'?" AND status='pending'":" AND status IN ('pending','approved')"}`
const command=['d1','execute','COMMENTS_DB',local?'--local':'--remote',...(local||preview?[]:['--env','production']),'--command',query,'--json']
const result=spawnSync(fileURLToPath(new URL('../node_modules/.bin/wrangler',import.meta.url)),command,{stdio:'inherit',cwd:fileURLToPath(new URL('../',import.meta.url)),env:{...process.env,WRANGLER_SEND_METRICS:'false'}})
process.exit(result.status??1)
