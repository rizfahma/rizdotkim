// One-time, public SEO hash cache. Never reads post bodies, drafts or private data.
import {spawnSync} from 'node:child_process'
import {createHash,randomUUID} from 'node:crypto'
import fs from 'node:fs/promises'
const remote=process.argv.includes('--remote'),collections=['posts','homepage','pages','experience','projects','legal','site_settings']
function d1(args){const r=spawnSync('./node_modules/.bin/wrangler',['d1','execute','DB','--config','wrangler.jsonc',remote?'--remote':'--local',...args,'--json'],{encoding:'utf8'});if(r.status!==0)throw Error('Public baseline D1 operation failed');return args.includes('--file')?null:JSON.parse(r.stdout)}
// D1 limits compound SELECT terms more strictly than local SQLite. Separate
// statements keep this initialization compatible without reading private rows.
const query=collections.map(collection=>`SELECT '${collection}' AS collection,p.id,s.content_id AS has_seo,s.seo_title,s.seo_description,s.seo_image,s.seo_canonical,s.seo_no_index FROM ec_${collection} p LEFT JOIN _emdash_seo s ON s.collection='${collection}' AND s.content_id=p.id WHERE p.status='published' AND p.deleted_at IS NULL`).join(';')
const rows=d1(['--command',query]).flatMap(result=>result.results),quote=s=>"'"+s.replaceAll("'","''")+"'"
const sql=rows.map(r=>{const seo=r.has_seo?Object.fromEntries(['seo_title','seo_description','seo_image','seo_canonical','seo_no_index'].map(k=>[k,r[k]])):null,hash=createHash('sha256').update(JSON.stringify(seo)).digest('hex'),key='plugin:riz-archive-sync:seo:'+r.collection+':'+r.id;return `INSERT INTO options(name,value,revision) VALUES(${quote(key)},${quote(JSON.stringify(hash))},${quote(randomUUID())}) ON CONFLICT(name) DO NOTHING;`}).join('\n')
await fs.mkdir('output',{recursive:true});const file='output/archive-public-seo-baselines.sql';await fs.writeFile(file,sql,{mode:0o600});try{if(rows.length)d1(['--file',file])}finally{await fs.rm(file,{force:true})}console.log('Initialized '+rows.length+' published SEO hash baselines in '+(remote?'production':'local')+'. No article text or private records read.')
