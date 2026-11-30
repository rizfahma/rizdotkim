import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {init,parse} from 'es-module-lexer'

// Exercise the full public snapshot builder with real module syntax and no network.
const directory=await fs.mkdtemp(path.join(os.tmpdir(),'riz-archive-assets-'))
const originalFetch=globalThis.fetch,originalArgs=[...process.argv],requests=[]
const files=new Map([
 ['/', '<!doctype html><title>Home</title><style>@font-face{font-family:Example;src:url("/_astro/display.woff2")}</style><main>Public writing</main><script type="module" src="/_astro/home.js"></script>'],
 ['/blog/entry/', '<!doctype html><title>Entry</title><main>Public article</main><script type="module" src="/_astro/reader.js"></script>'],
 ['/_astro/home.js','import "./site.js";'],
 ['/_astro/site.js','import {remember} from "./reading-memory.js"; export {save} from "./saved.js"; remember();'],
 ['/_astro/reader.js','import {remember} from "./reading-memory.js"; void import("./lazy.js"); console.log(import.meta.url);'],
 ['/_astro/reading-memory.js','export function remember(){}'],
 ['/_astro/saved.js','export function save(){}'],
 ['/_astro/lazy.js','export default "loaded";'],
 ['/_astro/display.woff2','public-font-fixture'],
 ['/search-index.json','[]'],['/rss.xml','<rss/>'],
])
const snapshot={format:1,site:'https://riz.kim',collections:{posts:[{id:'public',slug:'entry',engagementKey:'public',data:{title:'Public entry'}}]},routes:['/','/blog/entry/'],versions:{public:'published-only'}}
try{
 process.argv.push('--output',directory)
 globalThis.fetch=async(input,options)=>{
  const url=new URL(input);requests.push(url.pathname)
  assert.equal(options?.headers?.Cookie,undefined);assert.equal(options?.headers?.Authorization,undefined)
  assert(!/^\/(?:admin|_emdash)(\/|$)/.test(url.pathname))
  if(url.pathname==='/public-content-v1.json')return Response.json(snapshot)
  if(url.pathname==='/api/loves')return Response.json({counts:{public:7}})
  if(url.pathname==='/api/comments')return Response.json({enabled:true,comments:[],nextCursor:null})
  assert(files.has(url.pathname),'Unexpected public dependency: '+url.pathname)
  return new Response(files.get(url.pathname),{headers:{'Content-Type':url.pathname.endsWith('.js')?'text/javascript':url.pathname.endsWith('.json')?'application/json':'text/html'}})
 }
 const {sync}=await import('../scripts/sync-public-archive.mjs')
 const result=await sync();assert(result.changed)
 await init()
 for(const file of [...files.keys()].filter(f=>f.endsWith('.js'))){
  const text=await fs.readFile(path.join(directory,file),'utf8')
  const [imports]=parse(text)
  for(const imp of imports){if(!imp.specifier)continue;const target=new URL(imp.specifier,new URL(file,'https://archive.example'));await fs.access(path.join(directory,target.pathname))}
 }
 assert(requests.includes('/_astro/reading-memory.js'))
 assert.equal(await fs.readFile(path.join(directory,'_astro/display.woff2'),'utf8'),'public-font-fixture','Inline CSS dependencies must remain available in the archive')
 assert.equal(requests.filter(p=>p==='/_astro/reading-memory.js').length,1,'Shared reader module is fetched once')
 assert.deepEqual(JSON.parse(await fs.readFile(path.join(directory,'_archive/loves.json'),'utf8')),{public:7})
 console.log('Public archive includes side-effect, shared, re-exported and literal dynamic module dependencies; archived loves are retained.')
}finally{globalThis.fetch=originalFetch;process.argv.splice(0,process.argv.length,...originalArgs);await fs.rm(directory,{recursive:true,force:true});await fs.rm(directory+'.building',{recursive:true,force:true})}
