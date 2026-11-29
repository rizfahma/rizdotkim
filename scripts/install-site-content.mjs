// Uses native authenticated APIs so EmDash's schema, revision and media guards
// stay active. Existing entries (including drafts) are never overwritten.
export async function installSiteContent(call,payload){
 const report={collections:[],fields:[],created:[],preserved:[]}
 const existing=(await call('schema/collections')).items
 for(const definition of payload.collections){
  const {fields,...collection}=definition
  if(!existing.some(c=>c.slug===collection.slug)){await call('schema/collections','POST',collection);report.collections.push(collection.slug)}
  const registered=(await call('schema/collections/'+collection.slug+'/fields')).items
  for(const field of fields)if(!registered.some(f=>f.slug===field.slug)){await call('schema/collections/'+collection.slug+'/fields','POST',field);report.fields.push(collection.slug+'.'+field.slug)}
 }
 const postFields=(await call('schema/collections/posts/fields')).items
 for(const field of payload.postFields)if(!postFields.some(f=>f.slug===field.slug)){await call('schema/collections/posts/fields','POST',field);report.fields.push('posts.'+field.slug)}
 for(const [collection,entries]of Object.entries(payload.content)){
  const current=(await call('content/'+collection+'?limit=100')).items
  for(const entry of entries){
   if(current.some(e=>e.slug===entry.slug)){report.preserved.push(collection+'/'+entry.slug);continue}
   const created=await call('content/'+collection,'POST',{id:entry.id,slug:entry.slug,data:entry.data})
   if(entry.status==='published')await call('content/'+collection+'/'+created.item.id+'/publish','POST',{_rev:created._rev})
   report.created.push(collection+'/'+entry.slug+':'+entry.status)
  }
 }
 return report
}
if(process.argv[1]?.endsWith('install-site-content.mjs')){
 const fs=await import('node:fs/promises'),base='http://127.0.0.1:4333'
 const auth=await fetch(base+'/_emdash/api/setup/dev-bypass?content=0&token=1',{method:'POST'}).then(r=>r.json())
 if(!auth.success)throw Error('Initialize the local dev CMS first')
 const call=async(path,method='GET',body)=>{const r=await fetch(base+'/_emdash/api/'+path,{method,headers:{Authorization:'Bearer '+auth.data.token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});const result=await r.json();if(!r.ok||!result.success)throw Error(path+': '+JSON.stringify(result));return result.data}
 console.log(JSON.stringify(await installSiteContent(call,JSON.parse(await fs.readFile('seed/site-content.json','utf8')))))
}
