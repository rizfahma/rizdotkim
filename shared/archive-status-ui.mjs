export function archiveSyncDate(value){
 if(!value)return''
 try{return new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(new Date(value))}catch{return''}
}
export function archiveSyncView(data){
 if(!data)return{title:'Checking backup…',detail:'Checking GitHub and fahma.pages.dev.',github:'Checking',pages:'Checking'}
 if(!data.enabled)return{title:'Production backup only',detail:'Preview content stays separate from the production archive.'}
 if(data.entry&&!data.entry.published)return{title:'Draft stays private',detail:'Publish this post to back it up to GitHub and fahma.pages.dev.'}
 const github=data.entry?data.entry.github:Boolean(data.github),pages=data.entry?data.entry.pages:Boolean(data.pages)
 const current=Boolean(data.entry?.pages&&data.entry?.github),busy=data.pending||data.running||Boolean(!data.entry&&data.github&&data.pages&&!data.snapshotsMatch),failed=Boolean(data.lastError)
 const title=data.proofError?'Could not confirm archive status':current?'Published version backed up':failed?'Sync needs attention':busy?github?'Deploying to fahma.pages.dev':'Syncing published content':data.entry?'Not synced yet':pages?'GitHub and Pages match':'No confirmed archive yet'
 const detail=data.proofError?'Last confirmed results are shown. Check again shortly.':current?'Draft edits stay private until you publish changes.':failed?'Your live post is safe. Automatic retries continue; you can retry now.':busy?'You can keep writing. Sync continues in the background.':data.entry?'Only the published version will be synced.':'New publications are backed up automatically.'
 return{title,detail,github:github&&(!busy||data.entry)?'Synced':failed?'Needs retry':data.running?'Saving':'Waiting',pages:pages&&(!busy||data.entry)?'Synced':failed&&github?'Needs retry':github&&busy?'Deploying':'Waiting',retry:!current&&(failed||Boolean(data.entry&&!busy&&!data.proofError)),busy}
}
export function rizArchiveSync({item,postEditor=false,refreshToken=0}){
 const R=React$1,h=R.createElement,id=item?.id,published=item?.status==='published'
 const [data,setData]=R.useState(null),[error,setError]=R.useState(''),[retrying,setRetrying]=R.useState(false),[notice,setNotice]=R.useState(''),[cooldown,setCooldown]=R.useState(false),[refresh,setRefresh]=R.useState(0)
 const lastRead=R.useRef(0),cooldownTimer=R.useRef(null)
 const preview=typeof location!=='undefined'&&location.hostname==='preview.riz.kim'
 R.useEffect(()=>()=>clearTimeout(cooldownTimer.current),[])
 R.useEffect(()=>{
  if(preview||postEditor&&!published)return
  let alive=true,timer,controller,loading=false
  const read=async()=>{
   clearTimeout(timer)
   if(document.hidden||loading)return
   if(navigator.onLine===false){setError('You’re offline. Backup status will refresh when connected.');return}
   loading=true
   controller=new AbortController();lastRead.current=Date.now()
   try{
    const response=await fetch('/admin/archive-sync/status.json'+(postEditor?'?post='+encodeURIComponent(id):''),{credentials:'same-origin',cache:'no-store',signal:controller.signal})
    if(response.redirected||!response.headers.get('Content-Type')?.includes('application/json'))throw Error('Sign in again to check backup status.')
    if(!response.ok)throw Error(response.status===403?'Sign in again to check backup status.':'Could not check backup status. Try again shortly.')
    const next=await response.json();if(!alive)return
    setData(next);setError('')
    if(next.enabled&&(next.pending||next.running||next.entry?.published&&!next.entry.pages&&!next.lastError))timer=setTimeout(read,15000)
   }catch(e){if(alive&&e.name!=='AbortError')setError(e.message==='Failed to fetch'?'Could not check sync. Check your connection or sign in again.':e.message)}finally{loading=false}
  }
  const visibility=()=>{if(document.hidden){clearTimeout(timer);controller?.abort()}else void read()}
  const offline=()=>{clearTimeout(timer);controller?.abort();setError('You’re offline. Backup status will refresh when connected.')}
  const start=()=>void read()
  timer=setTimeout(read,refresh?0:Math.max(0,10000-(Date.now()-lastRead.current)))
  document.addEventListener('visibilitychange',visibility);window.addEventListener('focus',start);window.addEventListener('online',start);window.addEventListener('offline',offline)
  return()=>{alive=false;clearTimeout(timer);controller?.abort();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('focus',start);window.removeEventListener('online',start);window.removeEventListener('offline',offline)}
 },[id,published,item?.liveRevisionId,refreshToken,refresh,postEditor,preview])
 const retry=async()=>{
  if(!data?.csrf||retrying||cooldown)return
  setRetrying(true);setNotice('')
  try{
   const response=await fetch('/admin/archive-sync/retry.json',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':data.csrf},body:JSON.stringify(postEditor?{post:id}:{})})
   const result=await response.json()
   if(response.status===429){setCooldown(true);cooldownTimer.current=setTimeout(()=>setCooldown(false),Math.min(60000,Math.max(1000,Number(response.headers.get('Retry-After')||60)*1000)));setNotice('A retry was just requested. Wait a moment before trying again.')}
   else if(!response.ok)throw Error(result.error||'Could not request a retry.')
   else{setNotice(result.current?'This published version is already backed up.':result.running?'Sync is already running.':'Retry queued. Your draft will stay private.');setRefresh(v=>v+1)}
  }catch(e){setNotice(e.message||'Could not request a retry. Check again shortly.')}finally{setRetrying(false)}
 }
 const local=postEditor&&!published?{enabled:true,entry:{published:false}}:data
 const view=preview?archiveSyncView({enabled:false}):archiveSyncView(local)
 const title=error&&!preview&&!(postEditor&&!published)?'Backup status unavailable':view.title
 const content=h('div',{className:'riz-sync-content'},
  h('div',{className:'riz-sync-heading'},!postEditor&&h('strong',null,'Backup status'),!preview&&!(postEditor&&!published)&&h(Button,{type:'button',variant:'secondary',size:'sm',onClick:()=>setRefresh(v=>v+1),'aria-label':'Check backup status again'},'Check again')),
  !postEditor&&h('p',{className:'riz-sync-summary',role:'status','aria-live':'polite'},title),
  h('p',{className:'riz-sync-detail'},error||view.detail),
  view.github&&h('dl',{className:'riz-sync-destinations'},...['github','pages'].map(key=>h('div',{key},h('dt',null,key==='github'?'GitHub':'fahma.pages.dev'),h('dd',null,h('span',{'aria-hidden':true,className:'riz-sync-mark'},view[key]==='Synced'?'✓':'·'),view[key])))),
  (data?.pages?.syncedAt||data?.lastSuccess)&&h('p',{className:'riz-sync-time'},data?.entry&&!data.entry.pages?'Previous archive: ':'Archive updated: ',h('time',{dateTime:new Date(data?.pages?.syncedAt||data.lastSuccess).toISOString()},archiveSyncDate(data?.pages?.syncedAt||data.lastSuccess))),
  h('div',{className:'riz-sync-actions'},view.retry&&h(Button,{type:'button',variant:'secondary',size:'sm',disabled:retrying||cooldown||!data?.csrf,onClick:retry},retrying?'Requesting retry…':cooldown?'Retry shortly':data?.lastError?'Retry sync':'Sync published version'),!preview&&(!postEditor||published)&&h('a',{href:'https://fahma.pages.dev',target:'_blank',rel:'noopener noreferrer'},'View archive'),/sign in/i.test(error)&&h('a',{href:location.pathname+location.search},'Sign in again')),
  notice&&h('p',{className:'riz-sync-notice',role:'status'},notice))
 return h('section',{className:'riz-sync-status','aria-label':postEditor?'Published post backup':'Published site backup'},postEditor?h('details',{className:'riz-sync-disclosure'},h('summary',null,h('strong',null,'Backup: '),h('span',{role:'status','aria-live':'polite'},title)),content):content)
}
