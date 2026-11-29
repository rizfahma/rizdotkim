export function json(data:unknown,status=200,extra:Record<string,string>={}) { return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",...extra}}) }
export async function boundedJson(request:Request,max=12000):Promise<Record<string,unknown>> {
 if(!(request.headers.get('Content-Type')||'').toLowerCase().startsWith('application/json'))throw new Error('unsupported_type')
 if(Number(request.headers.get('Content-Length')||0)>max)throw new Error('too_large')
 const reader=request.body?.getReader();if(!reader)throw new Error('invalid_json')
 const chunks:Uint8Array[]=[];let length=0
 while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>max){await reader.cancel();throw new Error('too_large')}chunks.push(value)}
 const bytes=new Uint8Array(length);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}
 const data:unknown=JSON.parse(new TextDecoder().decode(bytes));if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('invalid_json');return data as Record<string,unknown>
}
export async function digest(value:string) {return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))).map(b=>b.toString(16).padStart(2,'0')).join('')}
export const loopback=(host:string)=>host==='127.0.0.1'||host==='localhost'
export const publicHost=(host:string)=>host==='riz.kim'||host==='fahma.pages.dev'||host.endsWith('.fahma.pages.dev')||loopback(host)
export async function safeEqual(a:string,b:string) {const x=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(a)));const y=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(b)));return crypto.subtle.timingSafeEqual(x,y)}
