import type {ImageValue} from 'emdash'

export function homepageArtwork(value:unknown):ImageValue|undefined {
 if(!value||typeof value!=='object'||Array.isArray(value))return undefined
 const image=value as ImageValue
 const dimension=(n:unknown)=>typeof n==='number'&&Number.isFinite(n)&&n>0&&n<=40000?n:800
 // Native "From URL" images stay browser-only. Never pass an owner-supplied
 // remote address to the server image transformer or send it a referrer.
 if(image.provider==='external'&&typeof image.src==='string') {
  try {
   const url=new URL(image.src)
   if(url.protocol!=='https:'||url.username||url.password||! /\.(webp|png|jpe?g|avif)$/i.test(url.pathname))return undefined
   return {id:'',provider:'external',src:url.href,width:dimension(image.width),height:dimension(image.height),alt:''}
  }catch{return undefined}
 }
 const key=image.meta?.storageKey
 if(!/^[0-9A-HJKMNP-TV-Z]{26}$/.test(image.id||'')||(image.provider&&image.provider!=='local')||typeof key!=='string'||! /^[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*\.(webp|png|jpe?g|avif)$/.test(key))return undefined
 // Uploaded artwork uses an owned raster asset. Ignore cached URLs and
 // arbitrary provider metadata when constructing its storage reference.
 return {id:image.id,provider:'local',width:dimension(image.width),height:dimension(image.height),alt:'',meta:{storageKey:key}}
}
