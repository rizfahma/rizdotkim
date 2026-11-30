import assert from'node:assert/strict'
import{postShare}from'../shared/post-share.mjs'
const origin='https://riz.kim'
assert.deepEqual(postShare('/blog/me-and-me-flowers/?preview=private#comments',' Flowers ',origin),{title:'Flowers',url:origin+'/blog/me-and-me-flowers/'})
assert.deepEqual(postShare('/projects/project-1/','',origin),{url:origin+'/projects/project-1/'})
for(const p of['https://elsewhere.example/blog/a/','//elsewhere.example/blog/a/','javascript:alert(1)','/admin/','/_emdash/admin/','/api/comments','/blog/../../admin/','/blog/%2e%2e/admin/','/blog/%2f..%2fadmin/','https://user:password@riz.kim/blog/a/','/blog/%00/','/blog/%5c/'])assert.equal(postShare(p,'Public title',origin),null,p)
assert.equal(postShare('/blog/a/','a'.repeat(400),origin).title.length,300)
assert.deepEqual(Object.keys(postShare('/blog/a/','Title',origin)).sort(),['title','url'])
console.log('Public share URLs stay on-origin, omit query/fragment/credentials and bound the title; private and traversal paths are rejected.')
