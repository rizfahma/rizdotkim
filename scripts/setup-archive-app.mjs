// One-time local GitHub App manifest setup. No account-wide OAuth token is used.
// Open the local review page, then authorize the new app/installation in GitHub.
import http from 'node:http'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {randomBytes} from 'node:crypto'
const host='http://localhost:4339',state=randomBytes(24).toString('hex'),directory=await fs.mkdtemp(path.join(os.tmpdir(),'rizkim-archive-app-'))
await fs.chmod(directory,0o700)
const manifest={name:'Rizkim Archive Sync',url:'https://riz.kim',description:'Starts the public archive workflow after publication. No CMS access and no repository content-write permission.',public:false,default_permissions:{actions:'write'},default_events:[],hook_attributes:{url:'https://rizdotkim-public-archive.rix888.workers.dev/unused-github-hook',active:false},redirect_url:host+'/callback',setup_url:host+'/installed?state='+state,request_oauth_on_install:false}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
let app
const server=http.createServer(async(req,res)=>{const url=new URL(req.url,host);res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; form-action https://github.com; base-uri 'none'; frame-ancestors 'none'");
 res.setHeader('Referrer-Policy','no-referrer')
 if(!['localhost:4339','127.0.0.1:4339'].includes(req.headers.host||'')){res.writeHead(403);res.end('Invalid setup host');return}
 try{
  if(req.method!=='GET'){res.writeHead(405);res.end();return}
  if(url.pathname==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(`<!doctype html><html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Archive sync registration</title><style>body{font:17px/1.65 system-ui;max-width:620px;margin:56px auto;padding:0 24px;color:#242424}button{font:600 16px system-ui;padding:14px 20px;background:#dededc;color:#222;border:0;border-radius:6px;cursor:pointer}button:hover{background:#c9c9c5}textarea{width:100%;box-sizing:border-box;min-height:220px;font:13px/1.6 monospace;padding:12px}</style><h1>Register the archive sync</h1><p>A private GitHub App for <strong>rizfahma/rizdotkim</strong>, limited to Actions read/write and GitHub's required metadata read permission. Its installation token only starts the fixed public archive workflow.</p><p>The existing workflow commits published content using its own repository token. Drafts, commenter emails and CMS credentials stay excluded.</p><form action="https://github.com/settings/apps/new?state=${state}" method="post"><details><summary>Review the exact app manifest</summary><textarea readonly name="manifest">${escape(JSON.stringify(manifest,null,2))}</textarea></details><p><button>Review app registration on GitHub</button></p></form></html>`);return}
  if(url.searchParams.get('state')!==state){res.writeHead(403);res.end('Invalid setup state');return}
  if(url.pathname==='/callback'){
   const code=url.searchParams.get('code');if(!code||!/^[a-zA-Z0-9_-]+$/.test(code)||app)throw Error('Invalid or used registration callback')
   const response=await fetch('https://api.github.com/app-manifests/'+encodeURIComponent(code)+'/conversions',{method:'POST',headers:{Accept:'application/vnd.github+json','User-Agent':'rizdotkim-archive-setup','X-GitHub-Api-Version':'2026-03-10'},signal:AbortSignal.timeout(20000)})
   if(!response.ok)throw Error('GitHub app registration exchange failed')
   const data=await response.json();if(!data.pem||!data.id||!data.slug||data.owner?.login!=='rizfahma'||data.permissions?.actions!=='write'||Object.entries(data.permissions||{}).some(([key,value])=>!['actions','metadata'].includes(key)||(key==='metadata'&&value!=='read')))throw Error('GitHub app registration or permissions did not match the reviewed manifest')
   await fs.writeFile(path.join(directory,'private-key.pem'),data.pem,{mode:0o600});app={id:data.id,slug:data.slug};await fs.writeFile(path.join(directory,'app.json'),JSON.stringify(app),{mode:0o600});console.log('App registered. Public metadata and private key saved securely in '+directory)
   res.writeHead(303,{Location:'/registered?state='+state});res.end();return
  }
  if(url.pathname==='/registered'&&app){res.setHeader('Content-Type','text/html');res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Archive app registered</title><h1>App registered</h1><p>Install this app on only rizfahma/rizdotkim.</p><a href="https://github.com/apps/'+encodeURIComponent(app.slug)+'/installations/new">Review repository installation on GitHub</a>');return}
  if(url.pathname==='/installed'&&app){const installation=url.searchParams.get('installation_id');if(!/^\d+$/.test(installation||''))throw Error('Installation identifier missing');await fs.writeFile(path.join(directory,'installation.json'),JSON.stringify({installationId:installation}),{mode:0o600});console.log('Installation recorded; verify repository selection before activation.');res.writeHead(303,{Location:'/complete?state='+state});res.end();return}
  if(url.pathname==='/complete'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><title>Archive app installed</title><h1>Installation received</h1><p>The repository restriction and workflow dispatch will be verified before activating the production trigger.</p>');return}
  res.writeHead(404);res.end()
 }catch{res.writeHead(500);res.end('Setup did not complete. No credential details are displayed.');console.error('Archive app setup failed; private details omitted.')}
})
server.listen(4339,'127.0.0.1',()=>console.log('Local app review ready at '+host+'; setup directory '+directory))
