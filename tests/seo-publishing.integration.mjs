// Disposable loopback CMS only. Never run against a deployed host.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {randomUUID} from 'node:crypto'
const base='http://127.0.0.1:4333',checks=[]
const pass=(ok,label)=>{assert(ok,label);checks.push(label)}
const auth=await fetch(base+'/_emdash/api/setup/dev-bypass?content=0&token=1',{method:'POST'}).then(r=>r.json());assert(auth.success)
const headers={Authorization:'Bearer '+auth.data.token,'Content-Type':'application/json'}
async function call(path,method='GET',body){const r=await fetch(base+'/_emdash/api/'+path,{method,headers,body:body?JSON.stringify(body):undefined});const j=await r.json();assert(r.ok&&j.success,path+': '+JSON.stringify(j));return j.data}
const get=path=>fetch(base+path).then(r=>r.text())
const marker='local-seo-'+randomUUID().slice(0,8),next=marker+'-renamed'
const block=text=>[{_type:'block',_key:'test',style:'normal',markDefs:[],children:[{_type:'span',_key:'span',text,marks:[]}]}]
let path,key,cookie,commentId
async function save(body){const current=await call(path);return call(path,'PUT',{...body,_rev:current._rev,overrideLock:true})}
async function publish(){const current=await call(path);return call(path+'/publish','POST',{_rev:current._rev,overrideLock:true})}
async function request(path,options){const r=await fetch(base+path,options);return{r,data:await r.json()}}
try{
 const created=await call('content/posts','POST',{slug:marker,data:{title:'Local SEO workflow',summary:'A useful summary.',content:block('Original article body.'),date:'2026-11-29T08:00:00.000Z',tags:[],show_artwork:false}})
 path='content/posts/'+created.item.id;key='p-'+created.item.id.toLowerCase()
 pass((await fetch(base+'/blog/'+marker+'/')).status===404,'New draft has no public route')
 await publish();let html=await get('/blog/'+marker+'/')
 pass(html.includes('Original article body.')&&html.includes(`data-love-post="${key}"`),'Published article has a stable reaction key')
 pass(html.includes('BlogPosting')&&html.includes('2026-11-29T08:00:00.000Z'),'Article structured data uses actual publication date')
 pass((html.match(/rel="canonical"/g)||[]).length===1&&(html.match(/<title>/g)||[]).length===1,'Only one canonical and title emitted')
 const seo={title:'Search-specific title',description:'A search-specific summary.',canonical:null,image:null,noIndex:false}
 await save({seo});html=await get('/blog/'+marker+'/')
 pass(html.includes('Search-specific title |')&&html.includes('A search-specific summary.'),'Native SEO title and description render immediately on live article')
 await save({data:{title:'Local SEO workflow',summary:'A useful summary.',content:block('Unpublished body edit.'),date:'2026-11-29T08:00:00.000Z',tags:[],show_artwork:false}})
 pass(!(await get('/blog/'+marker+'/')).includes('Unpublished body edit.'),'Body edits stay private while SEO settings are live')
 const upload=new FormData();upload.append('file',new Blob([fs.readFileSync('public/artwork/forest-guardian.webp')],{type:'image/webp'}),'seo-social-local.webp')
 const uploaded=await fetch(base+'/_emdash/api/media',{method:'POST',headers:{Authorization:headers.Authorization},body:upload}).then(r=>r.json());assert(uploaded.success)
 const image=uploaded.data.item
 await save({seo:{...seo,image:'/_emdash/api/media/file/'+image.storageKey}});html=await get('/blog/'+marker+'/')
 const og=html.match(/property="og:image" content="([^"]+)"/)?.[1]
 pass(og?.endsWith('/media/'+image.storageKey),'Private SEO media reference becomes public sharing URL')
 const imageResponse=await fetch(base+new URL(og).pathname);pass(imageResponse.ok&&imageResponse.headers.get('content-type').startsWith('image/'),'Sharing image loads without editor authentication')
 await save({seo:{...seo,noIndex:true}})
 pass((await get('/blog/'+marker+'/')).includes('noindex, nofollow')&&!(await get('/sitemap-0.xml')).includes('/blog/'+marker+'/'),'Noindex applies to metadata and sitemap')
 await save({seo:{...seo,canonical:'https://example.com/original/'}})
 pass((await get('/blog/'+marker+'/')).includes('rel="canonical" href="https://example.com/original/"')&&!(await get('/sitemap-0.xml')).includes('/blog/'+marker+'/'),'Custom canonical applies and removes duplicate URL from sitemap')
 await save({seo})
 const love=await request('/api/loves',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({post:key,loved:true})})
 pass(love.r.ok&&love.data.count===1,'New stable article key accepts a love')
 cookie=love.r.headers.get('set-cookie')?.split(';')[0];assert(cookie)
 const comment=await request('/api/comments',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({post:key,name:'Local permalink reader',email:'local-permalink@example.test',text:'Preserve this conversation.',token:randomUUID()})})
 pass(comment.r.status===202,'New stable article key accepts a guest comment')
 const fixture=JSON.parse(fs.readFileSync('output/local-admin-fixture.json'))
 const owner={'Cf-Access-Jwt-Assertion':fixture.valid}
 const pending=await request('/api/admin/comments',{headers:owner});commentId=pending.data.comments.find(c=>c.post===key)?.id;assert(commentId)
 const session=await request('/api/admin/session',{headers:owner})
 const approved=await request('/api/admin/comments',{method:'POST',headers:{...owner,Origin:base,'Content-Type':'application/json','X-CSRF-Token':session.data.csrf},body:JSON.stringify({id:commentId,action:'approve',expectedStatus:'pending'})});assert(approved.r.ok)
 await save({slug:next,data:{}})
 pass((await fetch(base+'/blog/'+marker+'/',{redirect:'manual'})).status===200&&(await fetch(base+'/blog/'+next+'/')).status===404,'Slug edit stays draft until publication')
 await publish()
 const redirect=await fetch(base+'/blog/'+marker+'/',{redirect:'manual'})
 pass(redirect.status===301&&redirect.headers.get('location').endsWith('/blog/'+next+'/'),'Publishing rename creates permanent redirect')
 html=await get('/blog/'+next+'/');pass(html.includes('Unpublished body edit.')&&html.includes(`data-love-post="${key}"`),'New URL publishes body with same reaction and bookmark key')
 const loves=await request('/api/loves',{headers:{Cookie:cookie}})
 pass(loves.data.counts[key]===1&&loves.data.mine.includes(key),'Love count and signed reader selection survive rename')
 const repeat=await request('/api/loves',{method:'POST',headers:{Cookie:cookie,Origin:base,'Content-Type':'application/json'},body:JSON.stringify({post:next,loved:true})})
 pass(repeat.data.count===1&&repeat.data.post===key,'Current slug aliases normalize to same key and cannot double-vote')
 const comments=await request('/api/comments?post='+key)
 pass(comments.data.comments.some(c=>c.id===commentId),'Approved comment survives URL rename')
 const permanent=await fetch(base+'/blog/'+key+'/',{redirect:'manual'})
 pass(permanent.status===301&&permanent.headers.get('location').endsWith('/blog/'+next+'/'),'Internal comment/email article reference redirects to current URL')
 const sitemap=await get('/sitemap-0.xml');pass(sitemap.includes('/blog/'+next+'/')&&!sitemap.includes('/blog/'+marker+'/')&&!sitemap.includes('/search/')&&!sitemap.includes('/saved/'),'Sitemap lists current article address and excludes utility routes')
 await call(path+'?overrideLock=true','DELETE')
 pass((await fetch(base+'/blog/'+next+'/')).status===404&&(await request('/api/comments?post='+key)).r.status===404,'Trash removes article and public conversation access')
 await call(path+'/restore','POST',{})
 const restored=await call(path);if(restored.item.status!=='published')await publish()
 pass((await request('/api/comments?post='+key)).data.comments.some(c=>c.id===commentId),'Restore and publish recover original conversation')
 const guide=await get('/admin/guide/?audit=1')
 pass(guide.includes('published entries checked')&&guide.includes('?field=seo')&&guide.includes('id="urls-and-permanent-links"'),'Private guide audit and chapter anchors render')
 fs.writeFileSync('output/seo-publishing-integration.json',JSON.stringify({checks},null,2));console.log('Passed '+checks.length+' publishing, SEO, permalink, reaction and recovery checks.')
}finally{
 if(path){try{await call(path+'?overrideLock=true','DELETE')}catch{}}
 // Only the disposable local fixture is trashed. No remote content is modified.
}
