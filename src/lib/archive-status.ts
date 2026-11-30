import {getEmDashEntry,getRequestContext,runWithContext} from 'emdash'
import {env} from 'cloudflare:workers'
import {archivePostVersion} from '../../shared/archive-version.mjs'
export async function publicPost(id:string){
 if(!/^[0-9A-HJKMNP-TV-Z]{26}$/.test(id))return null
 const row=await env.DB.prepare("SELECT slug,status FROM ec_posts WHERE id=? AND deleted_at IS NULL").bind(id).first<{slug:string;status:string}>()
 if(!row||row.status!=='published')return{published:false,id}
 const ctx=getRequestContext()
 // Never compare a preview/draft body with a public archive, even in edit mode.
 const read=()=>getEmDashEntry('posts',row.slug)
 const result=await (ctx?runWithContext({...ctx,preview:undefined,editMode:false},read):read())
 if(result.error)throw result.error
 if(!result.entry)return{published:false,id}
 const seo=await env.DB.prepare('SELECT seo_title,seo_description,seo_image,seo_canonical,seo_no_index FROM _emdash_seo WHERE collection=? AND content_id=?').bind('posts',id).first<{seo_title:string|null;seo_description:string|null;seo_image:string|null;seo_canonical:string|null;seo_no_index:number}>()
 const publicSeo=seo?{title:seo.seo_title,description:seo.seo_description,image:seo.seo_image,canonical:seo.seo_canonical,noIndex:seo.seo_no_index===1}:null
 return{published:true,id,version:await archivePostVersion(result.entry.id,result.entry.data,publicSeo)}
}
