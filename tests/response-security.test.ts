import {test} from 'node:test';
import assert from 'node:assert/strict';
import {secureResponse} from '../server/response-security.ts';

test('early owner denial and forwarded APIs are private and protected',async()=>{
 for(const path of ['/admin/','/api/loves','/_emdash/api/me']){
  const response=secureResponse(new Response('private',{status:403,headers:{'Set-Cookie':'session=test; HttpOnly; Secure'}}),new Request('https://riz.kim'+path));
  assert.equal(response.status,403);
  assert.equal(response.headers.get('Cache-Control'),'private, no-store');
  assert.equal(response.headers.get('Strict-Transport-Security'),'max-age=31536000');
  assert.match(response.headers.get('Set-Cookie')!,/HttpOnly/);
  assert.equal(await response.text(),'private');
 }
});
test('CMS embeds retain same-origin access and public media stays cacheable',()=>{
 assert.equal(secureResponse(new Response(null),new Request('https://riz.kim/_emdash/admin')).headers.get('X-Frame-Options'),'SAMEORIGIN');
 const result=secureResponse(new Response(null,{headers:{'Cache-Control':'public,max-age=3600','ETag':'"image-v1"'}}),new Request('https://riz.kim/media/photo.webp'));
 assert.equal(result.headers.get('Cache-Control'),'public,max-age=3600');
 assert.equal(result.headers.get('ETag'),'"image-v1"');
 assert.equal(result.headers.get('X-Frame-Options'),'DENY');
});
test('an explicit private referrer policy stays stricter than the site default',()=>{
 const response=secureResponse(new Response(null,{headers:{'Referrer-Policy':'no-referrer'}}),new Request('https://riz.kim/api/admin'));
 assert.equal(response.headers.get('Referrer-Policy'),'no-referrer');
});
