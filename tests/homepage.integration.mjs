// Uses only the running loopback EmDash dev instance and its disposable content.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {defaultHomepage,HOMEPAGE_ID} from '../shared/homepage.ts'
const base='http://127.0.0.1:4333',path='content/homepage/'+HOMEPAGE_ID,checks=[]
const auth=await fetch(base+'/_emdash/api/setup/dev-bypass?content=0&token=1',{method:'POST'}).then(r=>r.json())
assert(auth.success,'Local development authentication required')
const headers={Authorization:'Bearer '+auth.data.token,'Content-Type':'application/json'}
async function request(path,method='GET',body){const r=await fetch(base+'/_emdash/api/'+path,{method,headers,body:body?JSON.stringify(body):undefined});return{status:r.status,...await r.json()}}
async function save(data){const current=await request(path);const r=await request(path,'PUT',{data,_rev:current.data._rev,overrideLock:true});assert(r.success,JSON.stringify(r));return r}
async function publish(){const current=await request(path);const r=await request(path+'/publish','POST',{_rev:current.data._rev,overrideLock:true});assert(r.success,JSON.stringify(r))}
const pass=(v,n)=>{assert(v,n);checks.push(n)}
const marker='A homepage edit from a phone '+Date.now()
const upload=new FormData()
upload.append('file',new Blob([fs.readFileSync('public/artwork/epic-flowers.webp')],{type:'image/webp'}),'homepage-flowers.webp')
const uploaded=await fetch(base+'/_emdash/api/media',{method:'POST',headers:{Authorization:headers.Authorization},body:upload}).then(r=>r.json())
assert(uploaded.success,'Local fixture upload failed')
const media=uploaded.data.item
const artwork={id:media.id,provider:'local',width:media.width,height:media.height,alt:'',meta:{storageKey:media.storageKey}}
try{
 const initial=await fetch(base+'/').then(r=>r.text());pass(initial.includes('Rizqi Fahma')&&!initial.includes('<astro-island'),'Original homepage is server-rendered without hydration')
 pass((await request(path,'PUT',{data:{...defaultHomepage,title:'x'.repeat(61)},overrideLock:true})).status===400,'Heading length is validated by the CMS')
 await save({...defaultHomepage,artwork:{id:'invalid',src:'javascript:alert(1)'}});await publish()
 const unsafe=await fetch(base+'/').then(r=>r.text());pass(!unsafe.includes('javascript:alert')&&unsafe.includes('/artwork/epic-flowers.webp'),'Unsafe artwork references cannot reach the public page')
 await save({...defaultHomepage,artwork:{provider:'external',src:'https://riz.kim/artwork/epic-flowers.webp',width:480,height:480}});await publish()
 const linked=await fetch(base+'/').then(r=>r.text());pass(linked.includes('src="https://riz.kim/artwork/epic-flowers.webp"')&&linked.includes('referrerpolicy="no-referrer"'),'Native From URL artwork is rendered directly without a server fetch or referrer')
 await save({...defaultHomepage,introduction:marker,artwork})
 const reopened=await request(path);pass(reopened.data.item.data.introduction===marker&&reopened.data.item.data.artwork.id===media.id,'Reopening retains draft text and selected artwork')
 const draftPage=await fetch(base+'/').then(r=>r.text());pass(!draftPage.includes(marker),'Saving a draft leaves the published homepage unchanged')
 await publish();const published=await fetch(base+'/').then(r=>r.text());pass(published.includes(marker),'Publishing updates the public homepage')
 const figure=published.match(/<figure[^>]*hero-art[^>]*>([\s\S]*?)<\/figure>/)?.[1]||''
 const imageSrc=figure.match(/<img[^>]*src="([^"]+)"/)?.[1]?.replaceAll('&amp;','&')
 pass(imageSrc?.startsWith('/_image?'),'Uploaded artwork uses the public image transformer, outside owner routes')
 const image=await fetch(new URL(imageSrc,base));const bytes=await image.arrayBuffer();console.log('Image verification',image.status,image.headers.get('content-type'),bytes.byteLength,image.status!==200?new TextDecoder().decode(bytes).slice(0,300):'');pass(image.status===200&&image.headers.get('content-type')?.startsWith('image/')&&bytes.byteLength<80000,'Public artwork loads and stays below 80 KB for the fixture')
 await save({...defaultHomepage,show_artwork:false});await publish();pass(! /<figure[^>]*class="[^"]*hero-art/.test(await fetch(base+'/').then(r=>r.text())),'Artwork visibility can be changed without code')
 await save({...defaultHomepage,introduction:'<script>window.__homepageInjected=true</script>'});await publish();const escaped=await fetch(base+'/').then(r=>r.text());pass(escaped.includes('&lt;script&gt;window.__homepageInjected')&&!escaped.includes('<script>window.__homepageInjected'),'Homepage text is escaped rather than executed')
 const revisions=await request(path+'/revisions');pass(revisions.success&&revisions.data.items.length>1,'Native revision history retains earlier homepage content')
 fs.mkdirSync('output',{recursive:true});fs.writeFileSync('output/homepage-integration.json',JSON.stringify({passed:checks.length,checks},null,2));console.log(`Passed ${checks.length} homepage publishing/privacy/media checks.`)
}finally{await save({...defaultHomepage,artwork:null});await publish()}
