// Hash only the exact public post fields included in the reading archive.
export const archivePostFields=['title','summary','content','date','tags','artwork','show_artwork']
export async function archivePostVersion(slug,data,seo){
 const selected=Object.fromEntries(archivePostFields.filter(k=>data[k]!==undefined).map(k=>[k,data[k]]))
 const json=JSON.stringify({slug,data:selected,seo:seo||null},(_key,value)=>value&&Object.getPrototypeOf(value)===Object.prototype?Object.fromEntries(Object.keys(value).sort().map(k=>[k,value[k]])):value)
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(json))),b=>b.toString(16).padStart(2,'0')).join('')
}
