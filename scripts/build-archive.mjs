// The reader archive never needs EmDash or a running CMS. Keep /api/loves
// routed to the retained Pages function so production cookie signatures survive.
import fs from 'node:fs/promises'
import path from 'node:path'
const root=path.resolve('archive'),destination=path.resolve('dist')
const manifest=JSON.parse(await fs.readFile(path.join(root,'_archive/manifest.json'),'utf8'))
if(manifest.format!==1||manifest.source!=='https://riz.kim'||!Number.isSafeInteger(manifest.posts)||manifest.posts<1)throw Error('A verified public archive is required before building.')
async function validate(directory){for(const item of await fs.readdir(directory,{withFileTypes:true})){const file=path.join(directory,item.name);if(item.isSymbolicLink())throw Error('Archive symlinks are forbidden');if(item.isDirectory())await validate(file);else if((await fs.stat(file)).size>20*1024*1024)throw Error('Archive file exceeds Pages budget')}}
await validate(root)
await fs.rm(destination,{recursive:true,force:true});await fs.cp(root,destination,{recursive:true})
await fs.copyFile('public/_headers',path.join(destination,'_headers'))
await fs.writeFile(path.join(destination,'_routes.json'),JSON.stringify({version:1,include:['/api/loves'],exclude:[]},null,2)+'\n')
console.log(`Static archive ready: ${manifest.posts} posts. Only /api/loves uses a Pages Function.`)
