import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
const config=JSON.parse(await readFile('dist/server/wrangler.json','utf8'))
const preview=process.env.SITE_TARGET==='preview'
assert.equal(config.name,preview?'rizdotkim-emdash-preview':'rizdotkim')
assert.equal(config.workers_dev,false)
assert.equal(config.preview_urls,false)
assert.deepEqual(config.d1_databases.map(d=>d.database_name).sort(),preview?['rizdotkim-emdash-preview','rizdotkim-engagement-preview']:['rizdotkim-cms','rizdotkim-comments'])
assert.deepEqual(config.services.map(({binding,service,entrypoint})=>({binding,service,...(entrypoint?{entrypoint}:{})})).sort((a,b)=>a.binding.localeCompare(b.binding)),preview?[]:[
  {binding:'ARCHIVE_SYNC',service:'rizdotkim-public-archive',entrypoint:'ArchiveSignals'},
  {binding:'COMMENT_NOTIFICATIONS',service:'rizdotkim-comment-notifications'},
],'Only production may signal the archive or dispatch comment notifications')
if(!preview){assert.equal(config.vars.LOVES_BACKEND,'pages-origin');assert.equal(config.vars.SITE_URL,'https://riz.kim')}
assert(config.assets.run_worker_first.includes('/_emdash/*'),'CMS must pass through the owner guard')
assert((await stat('public/artwork/epic-flowers.webp')).size<50000)
assert((await stat('public/artwork/geometric-engine-v1.webp')).size<35000,'Keep the geometric hero below 35KB')
assert(!(await readdir('public/artwork')).includes('mountain-guardian.webp'))
// Long-lived caching is safe only for fonts with build-generated version URLs.
const assets=await readdir('dist/client/_astro')
for(const name of ['BricolageGrotesque-ExtraBold','BricolageGrotesque-Variable','BricolageGrotesque-LatinExt','BricolageGrotesque-Vietnamese','JetBrainsMono-Regular','JetBrainsMono-ExtraBold','Sentient-Regular','Sentient-Bold','Sentient-Italic']){
 const file=assets.find(file=>new RegExp('^'+name+'\\.[A-Za-z0-9_-]{8}\\.woff2$').test(file))
 assert(file,'Missing versioned font: '+name)
 assert.equal((await readFile('dist/client/_astro/'+file)).subarray(0,4).toString(),'wOF2','Invalid WOFF2 font: '+name)
 if(name==='BricolageGrotesque-ExtraBold')assert((await stat('dist/client/_astro/'+file)).size<40000,'Keep the first-screen title face under 40KB')
}
assert(!(await readdir('dist/client/fonts')).some(file=>/\.(?:woff2?|ttf)$/.test(file)),'Do not deploy unversioned or unused public fonts')
console.log('Verified environment bindings, protected CMS routing, lightweight artwork and versioned webfonts.')
