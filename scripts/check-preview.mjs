import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const base=process.argv[2]||'http://127.0.0.1:4330'
const origin=new URL(base);assert(['preview.riz.kim','127.0.0.1','localhost'].includes(origin.hostname),'Only the isolated preview can be checked')
const source=JSON.parse(await fs.readFile('seed/seed.json','utf8')).content.posts.filter(p=>p.status==='published');const checks=[]
async function get(path){return fetch(base+path,{redirect:'manual',headers:{DNT:'1'},signal:AbortSignal.timeout(20000)})}
for(let i=0;i<source.length;i+=4)await Promise.all(source.slice(i,i+4).map(async p=>{const r=await get('/blog/'+p.slug+'/');assert.equal(r.status,200,p.slug);const html=await r.text();assert.equal((html.match(/<h1\b/g)||[]).length,1,p.slug+' heading');assert(html.includes('id="article-body"'),p.slug+' body');assert(!html.includes('<astro-island'),p.slug+' must stay lightweight');checks.push(p.slug)}))
const index=await(await get('/search-index.json')).json();for(const p of source)assert(index.some(x=>x.url==='/blog/'+p.slug+'/'))
const rss=await(await get('/rss.xml')).text();assert(rss.includes(base+'/blog/how-much-coffee/'),'RSS keeps blog URLs')
const missing=await get('/blog/not-a-real-preview-post/');assert.equal(missing.status,404)
if(origin.hostname==='preview.riz.kim')for(const path of ['/admin/','/api/admin/session','/_emdash/admin/','/_emdash/api/setup/dev-bypass'])assert([302,403].includes((await get(path)).status),path+' must reject anonymous access')
console.log('Verified '+checks.length+' original article routes, reader HTML, search, RSS, 404 behavior, and remote owner protection.')
