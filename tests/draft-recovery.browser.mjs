// Run with an authenticated disposable loopback EmDash page, in Chromium and
// mobile WebKit. The function never targets a deployed host or publishes content.
export default async function verifyDraftRecovery(page){
 const base='http://127.0.0.1:4333',checks=[],context=page.context(),stamp=Date.now()+'-'+Math.random().toString(16).slice(2,6)
 async function discard(){const viewport=page.viewportSize(),replacement=await context.newPage();if(viewport)await replacement.setViewportSize(viewport);await page.close({runBeforeUnload:false});page=replacement}
 const pass=(ok,label)=>{if(!ok)throw Error(label);checks.push(label)}
 page.on('dialog',dialog=>dialog.accept())
 const writing=()=>page.getByRole('textbox',{name:'Writing',exact:true}),title=()=>page.getByRole('textbox',{name:'Post title',exact:true})
 async function waitTitle(value){await page.waitForFunction(v=>document.getElementById('field-title')?.value===v,value)}
 async function waitWriting(value){await page.waitForFunction(v=>[...document.querySelectorAll('[contenteditable=true]')].some(e=>e.textContent.includes(v)),value)}
 async function localCopy(value){await page.waitForFunction(v=>Object.keys(localStorage).some(k=>k.startsWith('riz:editor-recovery:')&&(localStorage[k]||'').includes(v)),value)}
 async function saved(id,value){for(let i=0;i<35;i++){const response=await page.request.get(base+'/_emdash/api/content/posts/'+id);const data=await response.json();if(JSON.stringify(data.data?.item?.data).includes(value))return data;await page.waitForTimeout(200)}throw Error('Server did not retain '+value)}
 async function newPage(){await page.goto(base+'/_emdash/admin/content/posts/new');await title().waitFor()}
 const idFromUrl=()=>new URL(page.url()).pathname.split('/').at(-1)
 try{
  await discard();await newPage();await context.setOffline(true)
  const first='Offline writing before a title '+stamp
  await writing().fill(first);await localCopy(first)
  const resumeUrl=page.url();pass(resumeUrl.includes('#local-draft='),'New composition has a durable recovery address')
  await discard();await context.setOffline(false);await page.goto(base+'/_emdash/admin/');const token=new URL(resumeUrl).hash;await page.locator('a[href$="'+token+'"]').click();await waitWriting(first);pass(true,'Dashboard recovery reopens an unsaved titleless composition')
  pass(await title().inputValue()==='','A titleless draft recovers without inventing a title')
  const heading='Local Safari recovery '+stamp;await title().fill(heading)
  await page.waitForURL(/\/content\/posts\/(?!new)[^/?#]+/,{timeout:15000});await waitWriting(first)
  const id=idFromUrl();const initial=await saved(id,first)
  pass(initial.data.item.status==='draft','First server save is automatic and remains unpublished')
  pass(!(await page.locator('[data-riz-draft-status]').innerText()).includes('differs'),'Native boolean normalization does not create a false conflict')
  const publicPath='/blog/'+initial.data.item.slug+'/'
  pass((await page.request.get(base+publicPath)).status()===404,'Automatic save never publishes a draft')
  await context.setOffline(true);const edit='Existing draft edited while offline '+stamp;await writing().fill(edit);await localCopy(edit)
  const existingUrl=page.url();await discard();await context.setOffline(false);await page.goto(existingUrl);await waitWriting(edit);await saved(id,edit)
  pass(true,'Existing draft survives document loss offline and resyncs on return')
  await page.route('**/_emdash/api/content/posts/'+id+'*',async route=>{if(route.request().method()==='PUT')await route.fulfill({status:403,contentType:'application/json',body:JSON.stringify({success:false,error:{code:'FORBIDDEN',message:'Local expired-session test'}})});else await route.continue()})
  const denied='Writing retained after a denied server save '+stamp;await writing().fill(denied);await localCopy(denied)
  await page.waitForFunction(()=>document.querySelector('[data-riz-draft-status]')?.textContent.includes('retry'))
  await page.unroute('**/_emdash/api/content/posts/'+id+'*');const deniedUrl=page.url();await discard();await page.goto(deniedUrl);await waitWriting(denied);await saved(id,denied)
  pass(true,'Rejected/auth-expired saves keep writing and recover on reauthentication')
  await context.setOffline(true);const competing='Device copy before conflict '+stamp;await writing().fill(competing);await localCopy(competing);const conflictUrl=page.url();await discard();await context.setOffline(false)
  const serverBefore=await page.request.get(base+'/_emdash/api/content/posts/'+id).then(r=>r.json()),other='Another device version '+stamp
  const changed=await page.request.put(base+'/_emdash/api/content/posts/'+id,{headers:{Origin:base,'X-EmDash-Request':'1'},data:{data:{...serverBefore.data.item.data,content:[{_type:'block',_key:'other',style:'normal',children:[{_type:'span',_key:'other-span',text:other,marks:[]}]}]},_rev:serverBefore.data._rev,overrideLock:true}})
  const changeResult=await changed.json();pass(changed.ok(),'Competing server update succeeds in the isolated test: '+changed.status()+' '+JSON.stringify(changeResult.error))
  await page.goto(conflictUrl);await waitWriting(other);await page.getByText('A device copy differs from the server. Choose which version to edit.',{exact:true}).waitFor()
  pass((await saved(id,other)).data.item.data.content[0].children[0].text===other,'Recovery never silently overwrites a newer server version')
  await page.getByRole('button',{name:'Restore device copy',exact:true}).click();await waitWriting(competing);await saved(id,competing)
  pass(await page.evaluate(v=>Object.keys(localStorage).some(k=>{try{const r=JSON.parse(localStorage[k]);return r.reason==='Server copy before recovery'&&JSON.stringify(r.payload).includes(v)}catch{return false}}),other),'Explicit recovery keeps a separate copy of the competing server version')
  await page.goto(base+'/_emdash/admin/');await page.getByRole('link',{name:'Server copy before recovery: '+heading,exact:true}).click();await page.getByText('A device copy differs from the server. Choose which version to edit.',{exact:true}).waitFor();await page.getByRole('button',{name:'Keep server view',exact:true}).click()
  pass(true,'Conflicting copies can be reopened and reviewed from the dashboard')
  const exportResponse=await page.request.get(base+'/public-content-v1.json');if(exportResponse.ok())pass(!(await exportResponse.text()).includes(heading),'Private autosaved draft is absent from the public archive snapshot')
  let begin;const started=new Promise(resolve=>begin=resolve)
  await newPage();await page.route('**/_emdash/api/content/posts',async route=>{if(route.request().method()==='POST'){begin();const response=await route.fetch();await page.waitForTimeout(1600);await route.fulfill({response})}else await route.continue()})
  const raceTitle='Local creation race '+stamp;await title().fill(raceTitle);await writing().fill('Before the request')
  await started;const late='Additional writing while first save is in flight '+stamp;await writing().fill(late);await localCopy(late)
  await page.waitForURL(/\/content\/posts\/(?!new)[^/?#]+/,{timeout:15000});await waitWriting(late);await saved(idFromUrl(),late);await page.unroute('**/_emdash/api/content/posts')
  pass(true,'Typing during first-save navigation survives and reaches the server')
  const syncedUrl=page.url();await discard();await page.goto(syncedUrl);await waitWriting(late)
  pass(!(await page.locator('[data-riz-draft-status]').innerText()).includes('differs'),'Reopened synced draft has no false recovery conflict')
  let releasePhoto,photoStarted;const photoGate=new Promise(r=>releasePhoto=r),photoBegin=new Promise(r=>photoStarted=r)
  await newPage();await page.route('**/_emdash/api/content/posts',async route=>{if(route.request().method()==='POST'){const response=await route.fetch();photoStarted();await photoGate;await route.fulfill({response})}else await route.continue()})
  await writing().fill('Image handoff '+stamp);await title().fill('Local photo handoff '+stamp);await photoBegin
  await page.getByRole('toolbar',{name:'Text formatting',exact:true}).getByRole('button',{name:/^Insert Image$/i}).click();const picker=page.getByRole('dialog',{name:'Select image',exact:true});await picker.waitFor();releasePhoto();await page.waitForTimeout(700)
  pass(page.url().includes('/new#'),'First server save keeps an active photo picker open')
  await picker.getByRole('button',{name:'pages-guardian.webp',exact:true}).click();await picker.getByRole('button',{name:'Insert image',exact:true}).click();await page.waitForURL(/\/content\/posts\/(?!new)[^/?#]+/,{timeout:15000})
  const photo=await saved(idFromUrl(),'image');pass(photo.data.item.status==='draft','Photo selected during first save persists in a private draft');await page.unroute('**/_emdash/api/content/posts')
  const controls=await page.locator('[data-emdash-editor-actions] button:visible').evaluateAll(bs=>bs.map(b=>({label:b.getAttribute('aria-label')||b.innerText,width:b.getBoundingClientRect().width,height:b.getBoundingClientRect().height})))
  pass(controls.every(b=>b.width>=44&&b.height>=44),'Mobile editor actions have at least 44px touch targets')
  pass(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Phone editor has no horizontal page overflow')
  await page.screenshot({path:'output/recovery-'+(await page.evaluate(()=>navigator.userAgent.includes('AppleWebKit')&&!navigator.userAgent.includes('Chrome')?'webkit':'chromium'))+'-mobile.png',animations:'disabled'})
  let leaveRelease,leaveStarted;const leaveGate=new Promise(r=>leaveRelease=r),leaveBegin=new Promise(r=>leaveStarted=r)
  await newPage();await page.route('**/_emdash/api/content/posts',async route=>{if(route.request().method()==='POST'){if(route.request().postData()?.includes('__rizRecovery'))throw Error('Recovery metadata sent to server');const response=await route.fetch();leaveStarted();await leaveGate;await route.fulfill({response})}else await route.continue()})
  await writing().fill('First leaving draft '+stamp);await title().fill('Local first request navigation '+stamp);await leaveBegin;const firstToken=new URL(page.url()).hash.slice(13)
  await page.getByRole('link',{name:'Back to Blog posts list',exact:true}).click();await page.getByRole('button',{name:'Leave',exact:true}).click();await page.waitForURL(/\/content\/posts$/);await page.locator('a[href$="/content/posts/new"]').click();await title().waitFor();await writing().fill('An independent untitled draft '+stamp);const independentUrl=page.url();leaveRelease()
  await page.waitForFunction(token=>Object.keys(localStorage).some(k=>{try{return JSON.parse(localStorage[k])?.token===token&&JSON.parse(localStorage[k]).entryId}catch{return false}}),firstToken)
  pass(page.url()===independentUrl,'A late first-save response never navigates a different editor')
  pass(await page.evaluate(token=>Object.keys(localStorage).some(k=>{try{const r=JSON.parse(localStorage[k]);return r.token===token&&!r.entryId}catch{return false}}),new URL(independentUrl).hash.slice(13)),'Late creation links only its own recovery copy, without sending device metadata')
  await page.unroute('**/_emdash/api/content/posts')
  return{checks,controls,userAgent:await page.evaluate(()=>navigator.userAgent)}
 }finally{await context.setOffline(false);await page.unroute('**/_emdash/api/content/posts');}
}
