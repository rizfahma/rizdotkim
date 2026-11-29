// Isolated loopback CMS only; the image payload matches the native editor's output.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {load} from 'cheerio'
const base='http://127.0.0.1:4333',checks=[]
const auth=await fetch(base+'/_emdash/api/setup/dev-bypass?content=0&token=1',{method:'POST'}).then(r=>r.json());assert(auth.success)
const headers={Authorization:'Bearer '+auth.data.token,'Content-Type':'application/json'}
async function call(path,method='GET',body){const r=await fetch(base+'/_emdash/api/'+path,{method,headers,body:body?JSON.stringify(body):undefined});const j=await r.json();assert(r.ok&&j.success,path+': '+JSON.stringify(j.error));return j.data}
const pass=(v,label)=>{assert(v,label);checks.push(label)}
let path
try{
 const upload=new FormData();upload.append('file',new Blob([fs.readFileSync('public/artwork/forest-guardian.webp')],{type:'image/webp'}),'inline-validation.webp')
 const response=await fetch(base+'/_emdash/api/media',{method:'POST',headers:{Authorization:headers.Authorization},body:upload}).then(r=>r.json());assert(response.success);const media=response.data.item
 const node={_type:'image',_key:'owned-image',asset:{_ref:media.id,url:'/_emdash/api/media/file/'+media.storageKey},alt:'An owned image in the article',caption:'A retained caption.',width:media.width,height:media.height}
 const slug='local-image-validation-'+Date.now(),created=await call('content/posts','POST',{slug,data:{title:'Local inline image validation',summary:'Native mobile image upload rendering.',content:[node],date:'2026-11-29T08:00:00.000Z',tags:[],show_artwork:false}})
 path='content/posts/'+created.item.id;const current=await call(path);await call(path+'/publish','POST',{_rev:current._rev,overrideLock:true})
 const article=await fetch(base+'/blog/'+slug+'/'),html=await article.text(),$=load(html),image=$('#article-body img')
 if(article.status!==200||image.length!==1)fs.writeFileSync('output/inline-image-response.html',html);pass(article.status===200&&image.length===1,'Published native image block renders in the article: '+article.status+' / '+image.length)
 pass(image.attr('alt')===node.alt&&$('#article-body figcaption').text()===node.caption,'Image alt text and caption are preserved')
 const src=image.attr('src').replaceAll('&amp;','&'),candidates=[src,...(image.attr('srcset')||'').split(',').map(c=>c.trim().split(' ')[0]).filter(Boolean)]
 pass(candidates.length>2,'Responsive image sizes remain available');pass(Number(image.attr('width'))<=700,'Article renditions match the reading column instead of a full desktop viewport');pass($('meta[property="og:image"]').attr('content')?.endsWith('/media/'+media.storageKey),'First article image supplies the default sharing preview')
 for(const url of [...new Set(candidates)]){const r=await fetch(new URL(url,base));pass(r.ok&&r.headers.get('content-type')?.startsWith('image/'),'Anonymous optimized image loads: '+new URL(url,base).searchParams.get('w'))}
 const snapshot=await fetch(base+'/public-content-v1.json').then(r=>r.json());pass(snapshot.media.some(m=>m.key===media.storageKey),'Published image originals are included in the public archive manifest');pass(!JSON.stringify(snapshot).includes('authorId'),'Public archive manifest omits private author metadata')
 const original=await fetch(base+'/media/'+media.storageKey);pass(original.status===200,'Owned original is still available at its public media URL')
 const foreign=new URL('/_image',base);foreign.searchParams.set('href','https://not-owned.example/media/'+media.storageKey);foreign.searchParams.set('w','480');foreign.searchParams.set('f','webp')
 pass((await fetch(foreign)).status>=400,'External image source restrictions remain enforced')
 fs.writeFileSync('output/inline-images-integration.json',JSON.stringify({checks},null,2));console.log('Passed '+checks.length+' native image, responsive size, caption, anonymous access and source-safety checks.')
}finally{if(path)try{await call(path+'?overrideLock=true','DELETE')}catch{}}
