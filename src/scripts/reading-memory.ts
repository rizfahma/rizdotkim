import {readingSession,readingSessionKey} from '../../shared/reading-session.mjs'
function read(){try{return readingSession(JSON.parse(localStorage.getItem(readingSessionKey)||'null'))}catch{return null}}
export function syncReadingReminder(){
 const reminder=document.querySelector<HTMLElement>('[data-reading-reminder]');if(!reminder)return
 const saved=read();reminder.hidden=!saved;if(!saved)return
 const link=reminder.querySelector<HTMLAnchorElement>('[data-resume-link]')!
 link.href=saved.path+'#continue-reading';link.querySelector<HTMLElement>('[data-resume-title]')!.textContent=saved.title
 reminder.querySelector<HTMLElement>('[data-resume-progress]')!.textContent=Math.round(saved.progress*100)+'% read · on this device'
}
export function dismissReadingReminder(){try{localStorage.removeItem(readingSessionKey)}catch{}const reminder=document.querySelector<HTMLElement>('[data-reading-reminder]');if(reminder)reminder.hidden=true}
export function trackReading(body:HTMLElement){
 // Editor previews and tracking/query URLs never become a clean resume target.
 if(location.search||!/^\/blog\/(?:[a-z0-9][a-z0-9-]*\/){1,5}$/.test(location.pathname))return()=>{}
 const title=document.querySelector('.article-heading h1')?.textContent?.trim()||''
 let lastProgress=0,lastSaved=0,idleSave:ReturnType<typeof setTimeout>|undefined
 const save=(flush=false)=>{
  if(lastProgress>=.95){if(read()?.path===location.pathname)try{localStorage.removeItem(readingSessionKey)}catch{}return}
  if(lastProgress<.05||!flush&&Date.now()-lastSaved<1500)return
  const value=readingSession({version:1,path:location.pathname,title,progress:lastProgress,updatedAt:Date.now()});if(!value)return
  try{localStorage.setItem(readingSessionKey,JSON.stringify(value));lastSaved=Date.now()}catch{}
 }
 const restore=read()
 if(location.hash==='#continue-reading'&&restore?.path===location.pathname){
  const ready=document.fonts?.ready||Promise.resolve()
  void Promise.race([ready,new Promise(resolve=>setTimeout(resolve,150))]).then(()=>{
   const rect=body.getBoundingClientRect(),top=scrollY+rect.top+Math.max(1,rect.height-innerHeight)*restore.progress
   window.scrollTo({top,behavior:'instant'});history.replaceState(null,'',location.pathname)
  })
 }
 const flush=()=>{clearTimeout(idleSave);save(true)}
 window.addEventListener('pagehide',flush)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
 return(progress:number)=>{lastProgress=progress;save();clearTimeout(idleSave);idleSave=setTimeout(flush,400)}
}
