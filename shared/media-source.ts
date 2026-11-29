// Normalize only this site's owned raster files into EmDash's R2-backed image
// transformer. Remote URLs retain the adapter's existing allowlist checks.
export function ownedImageSource(value:string|null,origin:string,storageOrigin=origin):string|null{
 if(!value)return value
 try{
  const url=new URL(value,origin)
  if(![new URL(origin).origin,new URL(storageOrigin).origin].includes(url.origin)||url.username||url.password||url.search||url.hash||!url.pathname.startsWith('/media/'))return value
  const key=url.pathname.slice(7)
  if(key.length>200||key.includes('..')||! /^[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*\.(png|webp|jpe?g|avif|gif)$/i.test(key))return value
  return new URL(origin).origin+'/_emdash/api/media/file/'+key
 }catch{return value}
}
