// Only a clean public post URL and optional public title reach the share sheet.
export function postShare(path,title,origin){
 if(typeof path!=='string'||path.length>800)return null
 try{
  const base=new URL(origin),url=new URL(path,base)
  if(!['https:','http:'].includes(base.protocol)||url.origin!==base.origin||url.username||url.password)return null
  const decoded=decodeURIComponent(url.pathname)
  if(!/^\/(?:blog|projects)\/.+/.test(decoded)||/[\\\u0000-\u001f\u007f]/.test(decoded)||decoded.split('/').some(s=>s==='.'||s==='..'))return null
  const text=typeof title==='string'?title.trim().slice(0,300):''
  return{...(text?{title:text}:{}),url:new URL(url.pathname,base.origin).href}
 }catch{return null}
}
