import assert from 'node:assert/strict'
import {readingSession} from '../shared/reading-session.mjs'
const now=Date.now(),base={version:1,path:'/blog/how-much-coffee/',title:'Coffee',progress:.37,updatedAt:now}
assert(readingSession(base))
for(const path of ['https://evil.test/blog/post/','javascript:alert(1)','/admin/','/blog/post/?preview=secret','/blog/../admin/','//evil.test/post/'])assert.equal(readingSession({...base,path}),null)
for(const progress of [NaN,Infinity,-.2,0,.99,'0.4'])assert.equal(readingSession({...base,progress}),null)
assert.equal(readingSession({...base,title:'x'.repeat(301)}),null)
assert.equal(readingSession({...base,updatedAt:now-31*86400000}),null)
assert.equal(readingSession({...base,updatedAt:now+9999999}),null)
assert.deepEqual(Object.keys(readingSession({...base,secret:'omit',email:'omit'})),['version','path','title','progress','updatedAt'])
console.log('Reading-session URL, expiry, size, numeric and field-whitelist checks passed.')
