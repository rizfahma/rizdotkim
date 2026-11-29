import type { PagesFunction } from '@cloudflare/workers-types'
import { authorizeAdmin } from '../../../server/admin-auth'
import { boundedJson, json, safeEqual } from '../../../server/http'
import { isPublishedPost } from '../../../shared/published-posts'
import {postIdentity} from '../../../shared/post-identity'
const statuses=['pending','approved','rejected'] as const
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i
interface CommentRow {seq:number;id:string;post:string;parent_id:string|null;name:string;body:string;status:typeof statuses[number];created_at:number;moderated_at:number|null;is_author:number;email:string|null;newsletter_opt_in:number;newsletter_consented_at:number|null;email_notice_version:string|null;parent_name?:string|null;parent_body?:string|null}
export const onRequest:PagesFunction<Cloudflare.Env>=async context=>{
 const {request,env}=context;const url=new URL(request.url)
 const identity=await authorizeAdmin(request,env)
 if(!identity)return json({error:'Please sign in with an authorized account.'},403)
 if(!env.COMMENTS_DB)return json({error:'Comment storage is unavailable.'},503)
 const path=url.pathname.replace(/\/$/,'')
 if(request.method==='GET'&&path==='/api/admin/session'){
  const notification=await env.COMMENTS_DB.prepare('SELECT COUNT(*) AS queued,COALESCE(SUM(attempts>0),0) AS retrying FROM comment_notifications WHERE delivered_at IS NULL').first<{queued:number;retrying:number}>()
  return json({email:identity.email,expiresAt:identity.expiresAt,csrf:identity.csrf,emailNotifications:Boolean(env.COMMENT_NOTIFICATIONS),notification})
 }
 if(path==='/api/admin/notifications/test'&&request.method==='POST'){
  if(request.headers.get('Origin')!==url.origin||!await safeEqual(request.headers.get('X-CSRF-Token')||'',identity.csrf))return json({error:'Refresh your session before sending a test.'},403)
  if(!env.COMMENT_NOTIFICATIONS)return json({error:'Email alerts are not enabled in this environment.'},503)
  try{const result=await env.COMMENT_NOTIFICATIONS.fetch('https://notifications.internal/test',{method:'POST'});return result.ok?json({success:true}):json({error:result.status===429?'Wait one minute before sending another test.':'The test email could not be sent. Try again later.'},result.status===429?429:503)}catch{return json({error:'The email service is unavailable. Try again later.'},503)}
 }
 if(path!=='/api/admin/comments')return json({error:'Not found.'},404)
 try{
  if(request.method==='GET'){
   const status=url.searchParams.get('status')||'pending';const after=Number(url.searchParams.get('after')||0)
   if(!statuses.includes(status as typeof statuses[number])||!Number.isSafeInteger(after)||after<0)return json({error:'Invalid comment filter.'},400)
   const [page,totals]=await Promise.all([
    env.COMMENTS_DB.prepare('SELECT c.*, p.name AS parent_name, p.body AS parent_body FROM comments c LEFT JOIN comments p ON p.id=c.parent_id WHERE c.status=? AND c.seq>? ORDER BY c.seq ASC LIMIT 41').bind(status,after).all<CommentRow>(),
    env.COMMENTS_DB.prepare('SELECT status, COUNT(*) AS count FROM comments GROUP BY status').all<{status:string;count:number}>()
   ])
   const posts=await env.DB.prepare("SELECT id,slug,title FROM ec_posts WHERE status='published' AND deleted_at IS NULL").all<{id:string;slug:string;title:string}>();const identities=new Map(posts.results.map(p=>[postIdentity(p.id),p]));const rows=page.results.slice(0,40).map(row=>({...row,post_slug:identities.get(row.post)?.slug||row.post,post_title:identities.get(row.post)?.title||row.post.replaceAll('-',' ')}));return json({comments:rows,counts:Object.fromEntries(statuses.map(s=>[s,totals.results.find(v=>v.status===s)?.count||0])),nextCursor:page.results.length>40?rows.at(-1)?.seq:null})
  }
  if(request.method!=='POST')return json({error:'Method not allowed.'},405,{Allow:'GET, POST'})
  if(request.headers.get('Origin')!==url.origin||!await safeEqual(request.headers.get('X-CSRF-Token')||'',identity.csrf))return json({error:'Your session changed. Refresh the page and try again.'},403)
  const data=await boundedJson(request)
  if(typeof data.id!=='string'||!uuid.test(data.id)||!['approve','reject','restore','reply'].includes(String(data.action))||!statuses.includes(data.expectedStatus as typeof statuses[number]))return json({error:'Invalid moderation action.'},400)
  const comment=await env.COMMENTS_DB.prepare('SELECT * FROM comments WHERE id=?').bind(data.id).first<CommentRow>()
  if(!comment||!await isPublishedPost(comment.post, env))return json({error:'Comment not found.'},404)
  const now=Date.now()
  if(data.action==='reply'){
   const text=typeof data.text==='string'?data.text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,'').trim():''
   if(!text||text.length>2000||typeof data.requestId!=='string'||!uuid.test(data.requestId))return json({error:'Write a reply up to 2,000 characters.'},400)
   const prior=await env.COMMENTS_DB.prepare('SELECT parent_id,body,is_author FROM comments WHERE id=?').bind(data.requestId).first<{parent_id:string;body:string;is_author:number}>()
   if(prior){if(prior.parent_id===comment.id&&prior.body===text&&prior.is_author===1)return json({success:true,replayed:true});return json({error:'This reply was already sent with different text. Refresh before replying again.'},409)}
   if(comment.status!==data.expectedStatus||comment.status==='rejected'||(comment.status==='pending'&&data.approveParent!==true))return json({error:'This comment changed. Refresh before replying.'},409)
   const result=await env.COMMENTS_DB.batch([
    env.COMMENTS_DB.prepare("UPDATE comments SET status='approved',moderated_at=? WHERE id=? AND status=?").bind(now,comment.id,comment.status),
    env.COMMENTS_DB.prepare("INSERT INTO comments(id,post,parent_id,name,body,status,created_at,moderated_at,is_author) SELECT ?,post,id,'Rizqi Fahma',?,'approved',?,?,1 FROM comments WHERE id=? AND changes()=1").bind(data.requestId,text,now,now,comment.id),
    env.COMMENTS_DB.prepare('INSERT INTO comment_admin_events(comment_id,actor,action,created_at) SELECT ?,?,?,? WHERE changes()=1').bind(data.requestId,identity.email,comment.status==='pending'?'approve_and_reply':'reply',now)
   ])
   if(result[0].meta.changes!==1||result[1].meta.changes!==1)return json({error:'This comment changed. Refresh before replying.'},409)
   return json({success:true,id:data.requestId},201)
  }
  if(comment.status!==data.expectedStatus)return json({error:'This comment was already changed. Refresh the list.'},409)
  const status=data.action==='approve'?'approved':data.action==='reject'?'rejected':'pending'
  if(status===comment.status)return json({success:true})
  const result=await env.COMMENTS_DB.batch([
   env.COMMENTS_DB.prepare('UPDATE comments SET status=?,moderated_at=? WHERE id=? AND status=?').bind(status,now,comment.id,comment.status),
   env.COMMENTS_DB.prepare('INSERT INTO comment_admin_events(comment_id,actor,action,created_at) SELECT ?,?,?,? WHERE changes()=1').bind(comment.id,identity.email,data.action,now)
  ])
  return result[0].meta.changes===1?json({success:true}):json({error:'This comment was already changed. Refresh the list.'},409)
 }catch(error){if(error instanceof Error&&error.message==='too_large')return json({error:'This request is too large.'},413);if(error instanceof SyntaxError||error instanceof Error&&['invalid_json','unsupported_type'].includes(error.message))return json({error:'This request could not be read.'},400);console.error(JSON.stringify({event:'admin_comments_failed'}));return json({error:'The change could not be saved. Please try again.'},503)}
}
