// Pages Git builds use an older bundler; JSON imports are bundled directly.
import legacy from './legacy-post-identities.json'

// Frozen identities from before editable permalinks. Never regenerate these
// from renamed URLs: comments, signed loves and existing bookmarks use them.
const identities:Readonly<Record<string,string>>=legacy
// Imported revision snapshots can retain the migration's legacy-<slug> ID.
// Resolve it through the frozen map rather than trusting it as a native ULID.
export function nativePostId(id:string){return id.startsWith('legacy-')?(Object.keys(identities).find(key=>identities[key]===id.slice(7))||id):id}
export function postIdentity(id:string){const native=nativePostId(id);return identities[native]||'p-'+native.toLowerCase()}
export function legacyPostId(key:string){return Object.keys(identities).filter(id=>identities[id]===key)}
export async function resolvePublishedPost(input:string,env:{DB:D1Database}){
 if(!/^[a-z0-9][a-z0-9-]{0,159}$/.test(input))return null
 let row:{id:string;slug:string}|null=null
 const stable=/^p-([0-9a-hjkmnp-tv-z]{26})$/.exec(input)
 if(stable)row=await env.DB.prepare("SELECT id,slug FROM ec_posts WHERE id=? AND status='published' AND deleted_at IS NULL").bind(stable[1].toUpperCase()).first()
 else{
  const ids=legacyPostId(input)
  if(ids.length)row=await env.DB.prepare(`SELECT id,slug FROM ec_posts WHERE id IN (${ids.map(()=>'?').join(',')}) AND status='published' AND deleted_at IS NULL`).bind(...ids).first()
  if(!row)row=await env.DB.prepare("SELECT id,slug FROM ec_posts WHERE slug=? AND status='published' AND deleted_at IS NULL").bind(input).first()
 }
 return row?{id:row.id,slug:row.slug,key:postIdentity(row.id)}:null
}
