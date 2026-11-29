import assert from 'node:assert/strict'
import worker,{allowed} from '../workers/public-archive/index.mjs'
const url=p=>new URL(p,'https://backup.example')
for(const path of ['/','/about/','/blog/me-and-me-flowers/','/public-content-v1.json','/api/comments?post=hello','/media/owned.jpeg','/_astro/a.js'])assert(allowed(url(path)),path)
for(const path of ['/_emdash/admin/','/_emdash/api/content/posts','/admin/','/api/admin/comments','/wp-json/','/media/a%5Cb','/_image?href=https://foreign.example/media/a.jpg'])assert(!allowed(url(path)),path)
let calls=0;const env={SITE:{async fetch(request){calls++;assert.equal(new URL(request.url).origin,'https://riz.kim');assert(!request.headers.has('Authorization'));assert(!request.headers.has('Cookie'));assert(!new URL(request.url).searchParams.has('preview'));return new Response('Public',{headers:{'Set-Cookie':'private=1'}})}}}
assert.equal((await worker.fetch(new Request(url('/api/comments'),{method:'POST'}),env)).status,405)
assert.equal((await worker.fetch(new Request(url('/_emdash/admin/')),env)).status,404);assert.equal(calls,0)
const response=await worker.fetch(new Request(url('/about/?preview=never-forward'),{headers:{Authorization:'Bearer never-forward',Cookie:'never-forward=1'}}),env);assert.equal(await response.text(),'Public');assert(!response.headers.has('Set-Cookie'));assert.equal(calls,1)
console.log('Anonymous archive source rejects writes/private paths and strips authentication and cookies.')
assert.equal(response.headers.get('Cache-Control'),'no-store','Archive reads must not reuse stale HTML after publication')
