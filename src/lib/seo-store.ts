import {env} from 'cloudflare:workers'
import type {SeoData} from './seo'
const raster=/^[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*\.(webp|png|jpe?g|avif)$/i
const mediaId=/^[0-9A-HJKMNP-TV-Z]{26}$/i
export async function publicSeoImage(value:unknown,origin:string):Promise<string|undefined>{
 if(typeof value!=='string'||!value||/[\u0000-\u0020\\]/.test(value)||value.startsWith('//'))return undefined
 let ref=value,mediaOrigin=origin
 try{
  if(/^https?:\/\//i.test(ref)){
   const url=new URL(ref)
   if(url.username||url.password)return undefined
   // Only rewrite our own CMS URLs, never a similarly named path on another host.
   if([origin,'https://riz.kim','https://preview.riz.kim'].includes(url.origin)&&url.pathname.startsWith('/_emdash/api/media/file/')){ref=url.pathname;mediaOrigin=url.origin}
   else if(/^\/(?:_emdash|admin|api)(\/|$)/.test(url.pathname))return undefined
   else return url.href
  }
  ref=ref.replace(/^\/_emdash\/api\/media\/file\//,'').replace(/^\/media\//,'')
  if(mediaId.test(ref)){
   const row=await env.DB.prepare('SELECT storage_key FROM _emdash_media WHERE id=?').bind(ref).first<{storage_key:string}>()
   if(!row)return undefined
   ref=row.storage_key
  }
  if(raster.test(ref)&&!ref.includes('..'))return new URL('/media/'+ref,mediaOrigin).href
  // Other root-relative images, such as the built-in social preview, are public.
  if(value.startsWith('/')&&!/^\/(?:_emdash|admin|api)(\/|$)/.test(value))return new URL(value,origin).href
 }catch{/* An invalid reference uses the default social image. */}
 return undefined
}
export async function seoRows(){
 const rows=await env.DB.prepare('SELECT collection,content_id,seo_title,seo_description,seo_image,seo_canonical,seo_no_index FROM _emdash_seo').all<{collection:string;content_id:string;seo_title:string|null;seo_description:string|null;seo_image:string|null;seo_canonical:string|null;seo_no_index:number}>()
 return new Map(rows.results.map(r=>[r.collection+':'+r.content_id,{title:r.seo_title,description:r.seo_description,image:r.seo_image,canonical:r.seo_canonical,noIndex:r.seo_no_index===1} satisfies SeoData]))
}
