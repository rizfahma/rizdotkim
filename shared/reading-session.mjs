// One unfinished public reading session, on this device only. No API or cookie.
export const readingSessionKey='riz:reading-session:v1'
export function readingSession(value,now=Date.now()){
 if(!value||typeof value!=='object'||Array.isArray(value)||value.version!==1)return null
 const {path,title,progress,updatedAt}=value
 if(typeof path!=='string'||path.length>400||!/^\/blog\/(?:[a-z0-9][a-z0-9-]*\/){1,5}$/.test(path))return null
 if(typeof title!=='string'||!title.trim()||title.length>300)return null
 if(typeof progress!=='number'||!Number.isFinite(progress)||progress<.05||progress>=.95)return null
 if(typeof updatedAt!=='number'||!Number.isFinite(updatedAt)||now-updatedAt>30*86400000||updatedAt>now+300000)return null
 return{version:1,path,title:title.trim(),progress,updatedAt}
}
