// Runs only against the initialized, disposable loopback CMS on port 4333.
import assert from 'node:assert/strict'
import fs from 'node:fs'
const base='http://127.0.0.1:4333',checks=[]
const auth=await fetch(base+'/_emdash/api/setup/dev-bypass?content=0&token=1',{method:'POST'}).then(r=>r.json());assert(auth.success)
const headers={Authorization:'Bearer '+auth.data.token,'Content-Type':'application/json'}
async function call(path,method='GET',body){const r=await fetch(base+'/_emdash/api/'+path,{method,headers,body:body?JSON.stringify(body):undefined});const j=await r.json();assert(r.ok&&j.success,path+': '+JSON.stringify(j));return j.data}
const pages=(await call('content/pages?limit=100')).items,about=pages.find(p=>p.slug==='about'),settings=(await call('content/site_settings?limit=100')).items[0],work=(await call('content/experience?limit=100')).items[0],project=(await call('content/projects?limit=100')).items.find(p=>p.slug==='project-3')
const originals=new Map();for(const [collection,item]of [['pages',about],['site_settings',settings],['experience',work],['projects',project]]){const path='content/'+collection+'/'+item.id;const data=(await call(path)).item.data;originals.set(path,{...data,...(['pages','site_settings','projects'].includes(collection)?{artwork:data.artwork??null}:{}),...(collection==='projects'?{demo_url:data.demo_url??null,repo_url:data.repo_url??null}:{})})}
async function save(path,data){const current=await call(path);await call(path,'PUT',{data,_rev:current._rev,overrideLock:true})}
async function publish(path){const current=await call(path);await call(path+'/publish','POST',{_rev:current._rev,overrideLock:true})}
const get=path=>fetch(base+path).then(r=>r.text()),pass=(value,label)=>{assert(value,label);checks.push(label)}
const aboutPath='content/pages/'+about.id,settingsPath='content/site_settings/'+settings.id,workPath='content/experience/'+work.id,projectPath='content/projects/'+project.id
try{
 for(const url of ['/about/','/work/','/projects/','/projects/project-3/','/legal/privacy/','/legal/terms/','/blog/','/search/','/saved/']){const r=await fetch(base+url);const html=await r.text();pass(r.status===200&&!html.includes('<astro-island'),url+' stays server rendered')}
 for(const slug of ['project-1','project-2','project-4'])pass((await fetch(base+'/projects/'+slug+'/')).status===404,slug+' remains private')
 const original=originals.get(aboutPath),marker='A phone-editable About page'
 await save(aboutPath,{...original,introduction:marker,links:[{label:'My writing',url:'/blog/',new_tab:false}]})
 pass(!(await get('/about/')).includes(marker),'Draft text remains private')
 await publish(aboutPath);const edited=await get('/about/');pass(edited.includes(marker)&&edited.includes('My writing')&&!edited.includes('javascript:alert'),'Published text and safe links render; unsafe links are omitted')
 const rev=await call(aboutPath);const rejected=await fetch(base+'/_emdash/api/'+aboutPath,{method:'PUT',headers,body:JSON.stringify({data:{...original,links:[{label:'Unsafe',url:'javascript:alert(1)'}]},_rev:rev._rev,overrideLock:true})});pass(rejected.status===400,'Native link validation rejects executable URLs')
 const upload=new FormData();upload.append('file',new Blob([fs.readFileSync('public/artwork/forest-guardian.webp')],{type:'image/webp'}),'pages-guardian.webp');const media=await fetch(base+'/_emdash/api/media',{method:'POST',headers:{Authorization:headers.Authorization},body:upload}).then(r=>r.json());assert(media.success);const item=media.data.item,artwork={id:item.id,provider:'local',width:item.width,height:item.height,meta:{storageKey:item.storageKey}}
 await save(aboutPath,{...original,artwork});await publish(aboutPath);const illustrated=await get('/about/');const imageSrc=illustrated.match(/<figure[^>]*dither-art[^>]*>[\s\S]*?<img[^>]*src="([^"]+)"/)?.[1]?.replaceAll('&amp;','&');pass(imageSrc?.startsWith('/_image?'),'Page artwork uses the optimized media endpoint');const image=await fetch(new URL(imageSrc,base));pass(image.status===200&&image.headers.get('content-type')?.startsWith('image/'),'Page artwork loads anonymously')
 await save(aboutPath,{...original,show_artwork:false});await publish(aboutPath);pass(!(await get('/about/')).includes('<figure class="dither-art'),'Per-page artwork can be hidden')
 await save(settingsPath,{...originals.get(settingsPath),footer_text:'A shared footer edit'});await publish(settingsPath);pass((await get('/about/')).includes('A shared footer edit')&&(await get('/work/')).includes('A shared footer edit'),'Global settings update multiple pages')
 await save(workPath,{...originals.get(workPath),title:'A work experience edit'});await publish(workPath);pass((await get('/about/')).includes('A work experience edit')&&(await get('/work/')).includes('A work experience edit'),'Work entries update both About and Work')
 await save(projectPath,{...originals.get(projectPath),title:'A published project edit',demo_url:'https://example.com/project',repo_url:'https://github.com/example/project'});await publish(projectPath);pass((await get('/projects/')).includes('A published project edit')&&(await get('/projects/project-3/')).includes('https://example.com/project'),'Projects and their links update in list and detail');pass((await get('/sitemap-0.xml')).includes('/projects/project-3/'),'CMS projects remain in the sitemap')
 await save(aboutPath,{...original,introduction:'<script>window.bad=true</script>'});await publish(aboutPath);const escaped=await get('/about/');pass(escaped.includes('&lt;script&gt;window.bad')&&!escaped.includes('<script>window.bad'),'Page text is escaped')
 fs.writeFileSync('output/pages-integration.json',JSON.stringify({checks},null,2));console.log('Passed '+checks.length+' page publishing, links, artwork, privacy and content checks.')
}finally{for(const[path,data]of originals){await save(path,data);await publish(path)}}
