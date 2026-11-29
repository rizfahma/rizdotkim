import {expectedHash,deployedHash} from './archive-deployment.mjs'
const expected=await expectedHash('reading-archive/archive'),deadline=Date.now()+360000
while(Date.now()<deadline){if(await deployedHash()===expected){console.log('fahma.pages.dev is serving the expected public snapshot.');process.exit(0)}await new Promise(resolve=>setTimeout(resolve,15000))}
throw Error('Pages did not deploy the expected public snapshot. The previous archive stays readable; the publication coordinator will retry.')
