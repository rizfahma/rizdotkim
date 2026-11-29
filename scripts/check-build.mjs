import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
const config=JSON.parse(await readFile('dist/server/wrangler.json','utf8'))
const preview=process.env.SITE_TARGET==='preview'
assert.equal(config.name,preview?'rizdotkim-emdash-preview':'rizdotkim')
assert.equal(config.workers_dev,false)
assert.equal(config.preview_urls,false)
assert.deepEqual(config.d1_databases.map(d=>d.database_name).sort(),preview?['rizdotkim-emdash-preview','rizdotkim-engagement-preview']:['rizdotkim-cms','rizdotkim-comments'])
assert.equal(config.services.length,preview?0:1,'Only production may dispatch notification emails')
if(!preview){assert.equal(config.services[0].service,'rizdotkim-comment-notifications');assert.equal(config.vars.LOVES_BACKEND,'pages-origin');assert.equal(config.vars.SITE_URL,'https://riz.kim')}
assert(config.assets.run_worker_first.includes('/_emdash/*'),'CMS must pass through the owner guard')
assert((await stat('public/artwork/epic-flowers.webp')).size<50000)
assert(!(await readdir('public/artwork')).includes('mountain-guardian.webp'))
console.log('Verified environment bindings, protected CMS routing, and lightweight replacement artwork.')
