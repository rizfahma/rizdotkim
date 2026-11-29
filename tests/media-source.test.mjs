import assert from 'node:assert/strict'
import {ownedImageSource} from '../shared/media-source.ts'
const origin='https://riz.kim',key='01M8M0JV28NVZZV6DF9TME9PFH.01M8M0JVJYEM26XSYZ0C55X0PJ.jpeg',target=origin+'/_emdash/api/media/file/'+key
assert.equal(ownedImageSource(origin+'/media/'+key,origin),target)
assert.equal(ownedImageSource('/media/'+key,origin),target)
assert.equal(ownedImageSource('http://localhost:4333/media/'+key,'http://localhost:4333'),'http://localhost:4333/_emdash/api/media/file/'+key)
for(const source of ['https://elsewhere.example/media/'+key,'https://user:pass@riz.kim/media/'+key,'/media/../secret.png','/media/file%2fsecret.png','/media/key.svg','/media/key.webp?private=1','/media/key.png#secret','/_emdash/api/media/file/'+key,'javascript:alert(1)',null])assert.equal(ownedImageSource(source,origin),source)
console.log('Owned media transforms use R2; foreign, malformed and non-raster sources keep existing restrictions.')

assert.equal(ownedImageSource(origin+'/media/'+key,'http://localhost:4333',origin),'http://localhost:4333/_emdash/api/media/file/'+key)
