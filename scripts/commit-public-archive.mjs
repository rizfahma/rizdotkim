import {spawnSync} from 'node:child_process'
import {expectedHash,deployedHash} from './archive-deployment.mjs'
const cwd='reading-archive'
function git(args,allowStatus=false){const r=spawnSync('git',args,{cwd,encoding:'utf8'});if(!allowStatus&&r.status!==0)throw Error('Archive git operation failed: '+args[0]);return allowStatus?r.status:r.stdout.trim()}
if(git(['branch','--show-current'])!=='codex/engagement-origin')throw Error('Archive commits require the retained origin branch')
git(['add','--','archive']);const staged=git(['diff','--cached','--name-only']).split('\n').filter(Boolean);if(staged.some(p=>!p.startsWith('archive/')))throw Error('Refusing to commit a file outside the public archive')
const changed=git(['diff','--cached','--quiet'],true)!==0,expected=await expectedHash(cwd+'/archive')
if(!changed&&await deployedHash()===expected){console.log('Published archive already deployed. No commit or build needed.');process.exit(0)}
git(['config','user.name','github-actions[bot]']);git(['config','user.email','41898282+github-actions[bot]@users.noreply.github.com'])
git(['commit',...(!changed?['--allow-empty']:[]),'-m',changed?'Sync published blog archive':'Retry public archive deployment'])
git(['push','origin','HEAD:codex/engagement-origin']);console.log(changed?'Committed the public snapshot.':'Requested a retry of the retained public snapshot deployment.')
