// Private editor only. Device recovery is scoped to the signed-in CMS owner.
export function rizDraftPrefix(owner){return 'riz:editor-recovery:v1:'+encodeURIComponent(owner)+':'}
export function rizDraftList(storage,owner){
 if(!storage||!owner)return[]
 const prefix=rizDraftPrefix(owner),records=[]
 for(let i=0;i<storage.length;i++)try{const key=storage.key(i);if(!key?.startsWith(prefix))continue;const value=JSON.parse(storage.getItem(key)||'null');if(value?.version===1&&value.owner===owner&&typeof value.token==='string'&&value.payload?.data&&typeof value.collection==='string'&&Number.isFinite(value.updatedAt))records.push(value)}catch{}
 return records.sort((a,b)=>b.updatedAt-a.updatedAt)
}
export function rizDraftWrite(storage,record){
 const serialized=JSON.stringify(record),key=rizDraftPrefix(record.owner)+record.token
 try{storage.setItem(key,serialized)}catch(error){
  // Reclaim confirmed server copies only. Unsynced writing is never evicted.
  for(const old of rizDraftList(storage,record.owner).filter(r=>!r.pending&&r.token!==record.token).reverse())storage.removeItem(rizDraftPrefix(record.owner)+old.token)
  storage.setItem(key,serialized)
 }
 return record
}
export function rizDraftConfirmSources(storage,owner,source){
 for(let i=0;source&&i<50;i++)try{const key=rizDraftPrefix(owner)+source.token,record=JSON.parse(storage.getItem(key)||'null');if(!record||(record.updatedAt!==source.updatedAt||JSON.stringify(record.payload)!==source.payloadKey))return;storage.setItem(key,JSON.stringify({...record,pending:false}));source=record.recoveredFrom}catch{return}
}
export function rizDraftFingerprint(payload,fields){
 const normalize=value=>value===undefined?null:value instanceof Date?value.toISOString():Array.isArray(value)?value.map(normalize):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).filter(k=>k!=='_key'&&!(['marks','markDefs'].includes(k)&&Array.isArray(value[k])&&!value[k].length)).sort().map(k=>[k,normalize(value[k])])):value
 return JSON.stringify(normalize({data:Object.fromEntries(Object.keys(fields).map(k=>{let value=payload?.data?.[k];if(fields[k].kind==='boolean'&&value!==null&&value!==undefined)value=Boolean(value);if(fields[k].kind==='multiSelect'&&value==null)value=[];return[k,value]})),slug:payload?.slug||''}))
}
export function rizDraftRevision(item){return item?(item._rev||String(item.version)+':'+item.updatedAt):null}
export function rizDraftComplete(payload,fields){
 for(const[name,field]of Object.entries(fields))if(field.required){const value=payload.data?.[name];if(value===undefined||value===null||typeof value==='string'&&!value.trim()||Array.isArray(value)&&!value.length)return false}
 return true
}
export function rizEditorDialogOpen(){return [...document.querySelectorAll('[role="dialog"],[role="alertdialog"]')].some(node=>node.getClientRects().length&&getComputedStyle(node).visibility!=='hidden')}
export function rizDraftCreatePayload(payload,collection,owner){
 const token=/^#local-draft=([a-f0-9-]{36})$/.exec(location.hash)?.[1]
 Object.defineProperty(payload,'__rizRecovery',{value:{token,owner,collection,path:location.pathname},configurable:true})
 return payload
}
export function rizAfterEditorDialogClosed(callback,variables){
 const flow=variables?.__rizRecovery,active=()=>!flow||location.pathname===flow.path&&(!flow.token||location.hash==='#local-draft='+flow.token)
 if(!active())return Promise.resolve()
 if(!rizEditorDialogOpen())return Promise.resolve(callback())
 const path=location.pathname
 return new Promise(resolve=>{let scheduled=false;const observer=new MutationObserver(check)
  function finish(run){observer.disconnect();window.removeEventListener('popstate',check);resolve(run?callback():undefined)}
  function check(){if(location.pathname!==path||!active()){finish(false);return}if(!rizEditorDialogOpen()&&!scheduled){scheduled=true;requestAnimationFrame(()=>requestAnimationFrame(()=>{scheduled=false;if(!rizEditorDialogOpen())finish(location.pathname===path&&active())}))}}
  observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-hidden','style','data-state']});window.addEventListener('popstate',check);check()
 })
}
export function rizDraftCreated(collection,locale,owner,result,variables){
 if(!owner||!result?.id)return
 try{const storage=window.localStorage,flow=variables?.__rizRecovery,token=flow?.owner===owner&&flow.collection===collection?flow.token:null
  const record=rizDraftList(storage,owner).find(r=>r.token===token&&r.collection===collection&&!r.entryId)
  if(record)rizDraftWrite(storage,{...record,entryId:result.id,locale:result.locale||locale||'en',serverPayload:variables,created:true,pending:true})
 }catch{/* The editor's visible recovery state reports storage failures. */}
}
export function rizUseDraftRecovery(options){
 const R=React$1,latest=R.useRef(options);latest.current=options
 const session=R.useRef(null),failedCreate=R.useRef(null)
 const [state,setState]=R.useState({device:false,problem:false,recovered:false,candidate:null,resume:0,offline:typeof navigator!=='undefined'&&!navigator.onLine})
 const owner=options.currentUser?.id,identity=owner+':'+options.collection+':'+(options.item?.id||'new')+':'+(options.entryLocale||options.item?.locale||'en')
 const update=patch=>setState(prev=>({...prev,...patch}))
 const persist=()=>{
  const o=latest.current,s=session.current
  if(!s||s.identity!==identity||o.readOnly||o.isViewing||o.fieldsLoading||!s.ready)return false
  if(s.skipPersist){s.skipPersist=false;return false}
  if(o.isNew&&!o.dirty)return false
  try{
   const payload=o.getPayload(),fingerprint=JSON.stringify(payload)
   const pending=Boolean(o.dirty)
   if(s.lastFingerprint===fingerprint&&s.lastPending===pending)return true
   let prior;try{prior=JSON.parse(s.storage.getItem(rizDraftPrefix(owner)+s.token)||'null')}catch{}
   const transferred=o.isNew&&prior?.entryId
   const record={version:1,owner,token:s.token,collection:o.collection,entryId:o.item?.id||transferred||null,locale:o.item?.locale||o.entryLocale||'en',updatedAt:Date.now(),baseRevision:rizDraftRevision(o.item),serverPayload:o.item?{data:o.item.data,slug:o.item.slug}:transferred?prior.serverPayload:null,...(transferred?{created:true}:{}),payload,pending,...(s.source?{recoveredFrom:s.source}:{})}
   rizDraftWrite(s.storage,record);if(!pending)rizDraftConfirmSources(s.storage,owner,s.source);s.lastFingerprint=fingerprint;s.lastPending=pending
   setState(prev=>prev.device&&!prev.problem?prev:{...prev,device:true,problem:false});return true
  }catch{setState(prev=>prev.problem?prev:{...prev,problem:true,device:false});return false}
 }
 const create=()=>{
  const o=latest.current,s=session.current
  if(!s?.ready||!o.isNew||!o.dirty||o.blocked||o.readOnly||o.isViewing||o.fieldsLoading||!navigator.onLine||rizEditorDialogOpen())return
  const payload=o.getPayload(),fingerprint=rizDraftFingerprint(payload,o.fields)
  if(!rizDraftComplete(payload,o.fields)||s.creating||failedCreate.current===fingerprint)return
  persist();s.creating=true
  try{const result=o.onCreate(payload);Promise.resolve(result).catch(()=>{failedCreate.current=fingerprint}).finally(()=>{s.creating=false})}catch{failedCreate.current=fingerprint;s.creating=false}
 }
 const restore=(record,protectServer=false)=>{
  const o=latest.current,s=session.current;if(!s||o.readOnly||o.isViewing)return
  if(protectServer)try{rizDraftWrite(s.storage,{version:1,owner,token:crypto.randomUUID(),collection:o.collection,entryId:o.item?.id||null,locale:o.item?.locale||o.entryLocale||'en',updatedAt:Date.now(),baseRevision:rizDraftRevision(o.item),serverPayload:{data:o.item?.data||{},slug:o.item?.slug||''},payload:o.getPayload(),pending:true,reason:'Server copy before recovery'})}catch{update({problem:true});return}
  s.source={token:record.token,updatedAt:record.updatedAt,payloadKey:JSON.stringify(record.payload)};s.skipPersist=true;o.restore(record.payload);s.lastFingerprint=null;s.lastPending=null;update({candidate:null,recovered:true});o.resume()
 }
 R.useLayoutEffect(()=>{
  if(!owner||options.fieldsLoading)return
  if(session.current?.identity===identity&&session.current.ready===(!options.readOnly&&!options.isViewing))return
  failedCreate.current=null
  let storage,records=[]
  try{storage=window.localStorage;records=rizDraftList(storage,owner)}catch{}
  const requested=/^#local-draft=([a-f0-9-]{36})$/.exec(location.hash)?.[1]
  const linked=requested&&options.isNew&&records.find(r=>r.token===requested&&r.collection===options.collection&&r.entryId);if(linked){location.replace('/_emdash/admin/content/'+encodeURIComponent(options.collection)+'/'+encodeURIComponent(linked.entryId)+'#local-draft='+linked.token);return}
  const matching=records.filter(r=>r.collection===options.collection&&(r.locale||'en')===(options.item?.locale||options.entryLocale||'en')&&(r.entryId||null)===(options.item?.id||null)&&r.pending)
  const record=requested?matching.find(r=>r.token===requested):options.isNew?null:matching[0]
  const token=crypto.randomUUID(),source=record?{token:record.token,updatedAt:record.updatedAt,payloadKey:JSON.stringify(record.payload)}:null
  session.current={identity,token,storage,source,ready:!options.readOnly&&!options.isViewing,creating:false}
  let copyReady=!record||!options.isNew
  if(record&&options.isNew)try{rizDraftWrite(storage,{...record,token,recoveredFrom:source,updatedAt:Date.now()});copyReady=true}catch{update({problem:true})}
  if(options.isNew&&copyReady){const url=new URL(location.href);url.hash='local-draft='+token;history.replaceState(history.state,'',url)}
  update({device:false,problem:!storage||!copyReady,recovered:false,candidate:null})
  if(record&&!options.readOnly&&!options.isViewing){
   const server={data:options.item?.data||{},slug:options.item?.slug||''},local=rizDraftFingerprint(record.payload,options.fields)
   if(options.isNew||local!==rizDraftFingerprint(server,options.fields)||Object.hasOwn(record.payload,'references')||Object.hasOwn(record.payload,'bylines')){
    const sameBase=options.isNew||record.baseRevision&&record.baseRevision===rizDraftRevision(options.item)||(!record.baseRevision||record.created)&&record.serverPayload&&rizDraftFingerprint(record.serverPayload,options.fields)===rizDraftFingerprint(server,options.fields)
    if(sameBase)restore(record)
    else{session.current.source=null;update({candidate:record})}
   }else try{rizDraftWrite(storage,{...record,pending:false})}catch{}
  }
  // Do not overwrite recovery with the initial render before restoration applies.
 },[identity,owner,options.fieldsLoading,options.readOnly,options.isViewing])
 R.useLayoutEffect(()=>{persist()},[identity,options.dataKey,options.dirty,options.isNew,options.fieldsLoading,options.blocked])
 R.useEffect(()=>{
  const s=session.current
  if(!s?.ready||!options.isNew||!options.dirty||options.blocked||options.readOnly||options.isViewing||options.fieldsLoading)return
  const timer=setTimeout(create,1000);return()=>clearTimeout(timer)
 },[identity,options.dataKey,options.dirty,options.blocked,state.resume,options.isNew])
 R.useEffect(()=>{
  const resume=()=>{persist();failedCreate.current=null;setState(prev=>({...prev,offline:!navigator.onLine,resume:prev.resume+1}));latest.current.resume();create()}
  const background=()=>{persist();if(latest.current.isNew)create();else latest.current.background()}
  const visible=()=>document.visibilityState==='hidden'?background():resume()
  document.addEventListener('visibilitychange',visible);window.addEventListener('pagehide',background);window.addEventListener('pageshow',resume);window.addEventListener('online',resume);window.addEventListener('offline',resume);document.addEventListener('focusin',resume)
  return()=>{persist();document.removeEventListener('visibilitychange',visible);window.removeEventListener('pagehide',background);window.removeEventListener('pageshow',resume);window.removeEventListener('online',resume);window.removeEventListener('offline',resume);document.removeEventListener('focusin',resume)}
 },[identity])
 const reset=R.useRef(options.resetToken)
 R.useEffect(()=>{if(reset.current!==options.resetToken){reset.current=options.resetToken;const s=session.current;if(s)try{s.storage.removeItem(rizDraftPrefix(owner)+s.token);s.lastFingerprint=null;s.lastPending=null}catch{};update({candidate:null,recovered:false})}},[options.resetToken])
 return{...state,retry:()=>{failedCreate.current=null;setState(prev=>({...prev,resume:prev.resume+1}));latest.current.resume();create()},restore:()=>state.candidate&&restore(state.candidate,true),dismiss:()=>update({candidate:null}),isNew:options.isNew,dirty:options.dirty,complete:rizDraftComplete(options.getPayload(),options.fields)&&!options.invalid,serverError:options.serverError,blocked:options.blocked,readOnly:options.readOnly||options.isViewing}
}
export function rizDraftRecoveryNotice(recovery){
 if(recovery.readOnly)return null
 const h=React$1.createElement,r=recovery
 const message=r.problem?(r.dirty||r.isNew?'Device recovery is unavailable. Keep this tab open until the server confirms saving.':'Saved to server · Device recovery unavailable'):r.candidate?'A device copy differs from the server. Choose which version to edit.':r.offline?r.device?'Saved on this device · Offline':'Offline · Waiting for a device copy':r.serverError?r.device?'Saved on this device · Server save needs retry':'Server save needs retry':r.dirty?r.device?!r.complete?'Saved on this device · Complete or fix fields to sync':'Saved on this device · Saving to server…':'Saving…':r.isNew?'Autosave on · Start writing':'Autosave on · Saved to server'
 return h('div',{className:'riz-draft-status','data-riz-draft-status':'','data-warning':r.problem||r.serverError||r.candidate?'true':void 0},h('p',{role:'status','aria-live':'polite'},r.recovered?'Recovered your device copy. '+message:message),r.candidate?h('div',{className:'riz-draft-options'},h('button',{type:'button',onClick:r.restore},'Restore device copy'),h('button',{type:'button',onClick:r.dismiss},'Keep server view')):r.serverError&&!r.offline?h('button',{type:'button',onClick:r.retry,disabled:r.blocked},'Retry save'):null)
}
export function rizDeviceDrafts(){
 const h=React$1.createElement,{data:user}=useCurrentUser(),[records,setRecords]=React$1.useState([])
 React$1.useEffect(()=>{try{setRecords(rizDraftList(localStorage,user?.id).filter(r=>r.pending))}catch{}},[user?.id])
 if(!records.length)return null
 return h('section',{className:'riz-device-drafts','aria-label':'Device draft recovery'},h('h2',null,'Continue writing'),h('p',null,'Unsynced copies saved on this device. Only your signed-in account can see this list.'),h('ul',null,records.map(r=>h('li',{key:r.token},h('a',{href:'/_emdash/admin/content/'+encodeURIComponent(r.collection)+'/'+(r.entryId?encodeURIComponent(r.entryId):'new')+'#local-draft='+r.token},(r.reason?r.reason+': ':'')+(r.payload.data.title||'Untitled draft')),h('span',null,new Date(r.updatedAt).toLocaleString())))))
}
