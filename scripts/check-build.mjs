import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
const config=JSON.parse(await readFile('dist/server/wrangler.json','utf8'))
assert.equal(config.name,'rizdotkim-emdash-preview')
assert.equal(config.workers_dev,false)
assert.equal(config.preview_urls,false)
assert.deepEqual(config.d1_databases.map(d=>d.database_name).sort(),['rizdotkim-emdash-preview','rizdotkim-engagement-preview'])
assert.equal(config.services.length,0,'Preview must never call production notifications')
assert(config.assets.run_worker_first.includes('/_emdash/*'),'CMS must pass through the owner guard')
for(const file of ['legal/privacy/index.html','legal/terms/index.html','projects/project-3/index.html']){const html=await readFile('dist/client/'+file,'utf8');assert.equal((html.match(/<h1\b/g)||[]).length,1);assert(!html.includes('<astro-island'),'Reader pages must not hydrate React')}
assert((await stat('public/artwork/chronos-hourglass.webp')).size<50000)
assert(!(await readdir('public/artwork')).includes('mountain-guardian.webp'))
console.log('Verified isolated preview bindings, protected CMS routing, static reader HTML, and lightweight replacement artwork.')
