// Fontshare permits self-hosting for this site. Keep its unmodified vendor files
// out of the source repository; provision them from the official CDN at build time.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const fonts = [
 ['Regular','RVTZPYAA57KV4AMXRX7ZIPJXSTYCRP7A/36OUS5CBIXRKI2QU7G7OUHOK7HHA53Y2/SIH66VPT4WS2HIF5PEJNDU4INNUF54LG','f08e7da6181ee421ea564df6c727bc84bfe6fe656b9e613efbd8a2161fd26b14'],
 ['Bold','XC4UYXMVQINJJ47RSKB74CCAWSP5BUGZ/TGOWV4725NO3KHVKMWHG47SRPLMNHMOO/433XP6QWDVL6KQ5K7ZCOP524TX4LE4RJ','cb153c0d7ffabb2a6198c0834630690f58deaa302af5e03edef51ff910e69449'],
 ['Italic','4TG2NXNCK3NYD52NRNOLGWJCNXGCHXS7/AEJBCSB5ILRV44ECPQW4TDSOEVQONWSQ/VLFJG7GKGM3UAH53OH7GOU7MPNJDZTJR','a377e89eef03b0f83490b71ea95cb0c9c7b918ae2c3b58485821d4f9c0ef5ca7'],
]
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const folder=new URL('../src/assets/fonts/',import.meta.url)
await mkdir(folder,{recursive:true})
await Promise.all(fonts.map(async([name,path,expected])=>{
 const file=new URL(`Sentient-${name}.woff2`,folder)
 try{if(hash(await readFile(file))===expected)return}catch{}
 const response=await fetch(`https://cdn.fontshare.com/wf/${path}.woff2`,{signal:AbortSignal.timeout(20000)})
 if(!response.ok)throw Error(`Could not provision the ${name} reading font.`)
 const bytes=Buffer.from(await response.arrayBuffer())
 if(hash(bytes)!==expected)throw Error(`Reading font integrity check failed: ${name}`)
 await writeFile(file,bytes)
}))
