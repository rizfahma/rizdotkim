import fs from 'node:fs/promises'
export const source='https://rizdotkim-public-archive.rix888.workers.dev/archive-status-v1.json'
export async function deployedHash(){try{const r=await fetch(source,{signal:AbortSignal.timeout(15000)});if(!r.ok)return null;const data=await r.json();return data.format===1&&data.source==='https://riz.kim'&&/^[a-f0-9]{64}$/.test(data.contentHash)?data.contentHash:null}catch{return null}}
export async function expectedHash(directory){const data=JSON.parse(await fs.readFile(directory+'/_archive/manifest.json','utf8'));if(data.format!==1||data.source!=='https://riz.kim'||!/^[a-f0-9]{64}$/.test(data.contentHash))throw Error('Invalid public snapshot');return data.contentHash}
