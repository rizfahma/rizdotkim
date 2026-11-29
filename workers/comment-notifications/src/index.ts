import { deliverPending } from './deliver'
export default {
 async fetch(request:Request,env:NotificationEnv){
  // Only a private Pages service binding can reach this Worker; no public route or workers.dev URL exists.
  if(request.method!=='POST')return new Response(null,{status:404})
  if(new URL(request.url).pathname==='/test'){
   const minute=Math.floor(Date.now()/60000);const allowed=await env.COMMENTS_DB.prepare('INSERT OR IGNORE INTO comment_rate_limits(bucket,count,expires_at) VALUES(?,1,?)').bind('notification-test:'+minute,Date.now()+60000).run();
   if(allowed.meta.changes!==1)return new Response(null,{status:429});
   try{await env.EMAIL.send({from:{email:'comments@notify.riz.kim',name:'riz.kim comments'},to:env.NOTIFY_TO,subject:'Comment email alerts are ready · riz.kim',text:'This is your requested test of comment email notifications. New guest comments will trigger an alert with a link to https://riz.kim/admin/ so you can review and reply. No test comment has been published.',html:'<p>Comment email alerts are ready.</p><p><a href="https://riz.kim/admin/">Open comment admin</a></p><p>No test comment has been published.</p>'});return Response.json({sent:true})}catch{return new Response(null,{status:503})}
  }
  if(new URL(request.url).pathname!=='/dispatch')return new Response(null,{status:404})
  try{return Response.json(await deliverPending(env))}catch{console.error(JSON.stringify({event:'comment_notification_dispatch_failed'}));return new Response(null,{status:503})}
 },
 async scheduled(_controller:ScheduledController,env:NotificationEnv,ctx:ExecutionContext){ctx.waitUntil(deliverPending(env))}
} satisfies ExportedHandler<NotificationEnv>
