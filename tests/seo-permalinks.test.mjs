import assert from 'node:assert/strict'
import {postIdentity,nativePostId,resolvePublishedPost} from '../shared/post-identity.ts'
import legacy from '../shared/legacy-post-identities.json' with {type:'json'}
import {seoMeta,canonicalUrl,indexable,jsonLd,seoIssues} from '../src/lib/seo.ts'
const id='01M8KB7H74YFX50W83CJPNN34W',key=postIdentity(id)
assert.equal(key,'p-'+id.toLowerCase())
for(const[id,slug]of Object.entries(legacy)){assert.equal(postIdentity(id),slug);assert.equal(postIdentity('legacy-'+slug),slug);assert.equal(nativePostId('legacy-'+slug),id)}
const existing=Object.entries(legacy)[0]
const rows=[{id,slug:'new-address'},{id:existing[0],slug:'renamed-legacy'}]
const db={prepare(sql){return{bind(...args){return{async first(){return rows.find(r=>sql.includes('id IN')?args.includes(r.id):sql.includes('id=?')?r.id===args[0]:r.slug===args[0])||null}}}}}}
assert.equal((await resolvePublishedPost(key,{DB:db})).slug,'new-address')
assert.equal((await resolvePublishedPost('new-address',{DB:db})).key,key)
assert.equal((await resolvePublishedPost(existing[1],{DB:db})).key,existing[1])
for(const value of ['../bad','<script>','hello/world','a'.repeat(161),''])assert.equal(await resolvePublishedPost(value,{DB:db}),null)
const fallback='https://riz.kim/blog/title/'
for(const value of ['javascript:alert(1)','//evil.example','https://user:pass@example.com/','\nhttps://example.com','/\\evil.example'])assert.equal(canonicalUrl(value,fallback),fallback)
assert.equal(canonicalUrl('/blog/original/#part',fallback),'https://riz.kim/blog/original/')
const input={title:'Post',description:'Summary',siteName:'Riz',origin:'https://riz.kim',path:'/blog/title/'}
const meta=seoMeta({...input,seo:{title:'Search title',description:'Search summary',canonical:'https://example.com/original/',noIndex:true}})
assert.equal(meta.title,'Search title | Riz');assert.equal(meta.description,'Search summary');assert.match(meta.robots,/noindex/);assert.equal(meta.canonical,'https://example.com/original/')
assert.equal(indexable({noIndex:true},input.path,input.origin),false)
assert.equal(indexable({canonical:'https://elsewhere.example/'},input.path,input.origin),false)
assert.equal(indexable(undefined,input.path,input.origin),true)
assert.match(seoMeta({...input,forceNoIndex:true}).robots,/noindex/)
const dangerous='</script><img src=x onerror=alert(1)>\u2028';assert(!jsonLd({name:dangerous}).includes('<'));assert.equal(JSON.parse(jsonLd({name:dangerous})).name,dangerous)
assert(seoIssues({title:'Title',content:[{style:'h1'}]}).some(s=>s.includes('H2/H3')))
console.log('SEO canonical/metadata/JSON-LD safety and all 60 legacy permalink identities verified.')
