export interface ArchiveProof {hash:string;syncedAt:string;versions:Record<string,string>;confirmedAt?:number}
export interface ArchiveProofs {github:ArchiveProof|null;pages:ArchiveProof|null}
// Anonymous public manifests only. No App token, cookies or CMS data sent here.
export async function readArchiveProofs(request:typeof fetch=fetch):Promise<ArchiveProofs>{
 const read=async(base:string)=>{
  try{
   // Workerd supports manual redirects, not the browser's "error" mode.
   // Reject every non-2xx response below, including redirects.
   const r=await request(base+'?check='+Date.now(),{headers:{Accept:'application/json','Cache-Control':'no-cache'},redirect:'manual',signal:AbortSignal.timeout(7000)})
   if(!r.ok){await r.body?.cancel();return null}
   const reader=r.body?.getReader();if(!reader)return null
   const parts:Uint8Array[]=[];let size=0
   try{while(true){const p=await reader.read();if(p.done)break;size+=p.value.length;if(size>2097152){await reader.cancel();return null}parts.push(p.value)}}finally{reader.releaseLock()}
   const bytes=new Uint8Array(size);let at=0;for(const part of parts){bytes.set(part,at);at+=part.length}
   const j=JSON.parse(new TextDecoder().decode(bytes))
   if(j.format!==1||j.source!=='https://riz.kim'||!/^[a-f0-9]{64}$/.test(j.contentHash)||!Number.isFinite(Date.parse(j.syncedAt)))return null
   const versions:Record<string,string>={}
   if(j.versions&&typeof j.versions==='object'&&!Array.isArray(j.versions)){
    const entries=Object.entries(j.versions);if(entries.length>10000)return null
    for(const [id,version]of entries){if(!/^[0-9A-HJKMNP-TV-Z]{26}$/.test(id)||typeof version!=='string'||!/^[a-f0-9]{64}$/.test(version))return null;versions[id]=version}
   }
   return{hash:j.contentHash,syncedAt:j.syncedAt,versions}
  }catch{return null}
 }
 const [github,pages]=await Promise.all([
  read('https://raw.githubusercontent.com/rizfahma/rizdotkim/codex/engagement-origin/archive/_archive/manifest.json'),
  read('https://fahma.pages.dev/_archive/manifest.json'),
 ])
 return{github,pages}
}
