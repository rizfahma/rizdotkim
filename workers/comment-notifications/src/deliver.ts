interface AlertRow {comment_id:string;post:string;name:string;body:string;status:string;attempts:number}
export async function deliverPending(env:Pick<NotificationEnv,'COMMENTS_DB'|'EMAIL'|'NOTIFY_TO'>) {
 if(!env.NOTIFY_TO||!env.EMAIL)throw Error('Notification sender is not configured')
 const now=Date.now()
 const due=await env.COMMENTS_DB.prepare('SELECT n.comment_id,n.attempts,c.post,c.name,c.body,c.status FROM comment_notifications n JOIN comments c ON c.id=n.comment_id WHERE n.delivered_at IS NULL AND n.next_attempt_at<=? AND n.lease_until<=? ORDER BY n.next_attempt_at LIMIT 10').bind(now,now).all<AlertRow>()
 let sent=0
 for(const row of due.results){
  const claimed=await env.COMMENTS_DB.prepare('UPDATE comment_notifications SET lease_until=?,attempts=attempts+1 WHERE comment_id=? AND delivered_at IS NULL AND next_attempt_at<=? AND lease_until<=? RETURNING comment_id').bind(now+120000,row.comment_id,now,now).first()
  if(!claimed)continue
  if(row.status!=='pending'){await env.COMMENTS_DB.prepare("UPDATE comment_notifications SET delivered_at=?,outcome='skipped',lease_until=0 WHERE comment_id=?").bind(now,row.comment_id).run();continue}
  // A fixed hourly budget prevents a burst of valid guest posts from flooding the owner inbox.
  const quota=await env.COMMENTS_DB.prepare('INSERT INTO comment_rate_limits(bucket,count,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 WHERE count<60 RETURNING count').bind('notification:'+Math.floor(now/3600000),now+3600000).first()
  if(!quota){await env.COMMENTS_DB.prepare('UPDATE comment_notifications SET next_attempt_at=?,lease_until=0 WHERE comment_id=?').bind((Math.floor(now/3600000)+1)*3600000,row.comment_id).run();break}
  try{
   const link='https://riz.kim/admin/'
   // Guest text is plain text only; it is never placed in a sender, subject header, or HTML body.
   const text=`A new comment is waiting for your review.\n\nPost: https://riz.kim/blog/${row.post}/\nFrom: ${row.name}\n\n${row.body}\n\nReview and reply: ${link}\n\nThis comment is private until you approve it. Reply in the admin page, not by replying to this email.`
   await env.EMAIL.send({from:{email:'comments@notify.riz.kim',name:'riz.kim comments'},to:env.NOTIFY_TO,subject:'New comment awaiting review · riz.kim',text,html:'<p>A new comment is waiting for your review.</p><p><a href="https://riz.kim/admin/">Open comment admin</a></p><p>The plain-text version contains the comment. Reply in the admin page.</p>'})
   await env.COMMENTS_DB.prepare("UPDATE comment_notifications SET delivered_at=?,outcome='sent',lease_until=0 WHERE comment_id=?").bind(Date.now(),row.comment_id).run();sent++
  }catch{
   await env.COMMENTS_DB.prepare('UPDATE comment_notifications SET next_attempt_at=?,lease_until=0 WHERE comment_id=?').bind(now+Math.min(3600000,60000*2**Math.min(row.attempts,6)),row.comment_id).run()
   console.error(JSON.stringify({event:'comment_notification_retry'}))
  }
 }
 return {sent}
}
