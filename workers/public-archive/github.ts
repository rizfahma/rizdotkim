import {createPrivateKey} from 'node:crypto'
import {SignJWT,importPKCS8} from 'jose'
import {readArchiveProofs} from './proofs.ts'
const api='https://api.github.com',repo='rizfahma/rizdotkim',workflow='public-archive.yml'
type Credentials={GITHUB_APP_ID:string;GITHUB_INSTALLATION_ID:string;GITHUB_REPOSITORY_ID:string;GITHUB_APP_PRIVATE_KEY:string}
async function json(response:Response){
 const reader=response.body?.getReader();if(!reader)throw Error('github_response_empty')
 const parts:Uint8Array[]=[];let length=0
 try{while(true){const part=await reader.read();if(part.done)break;length+=part.value.length;if(length>2097152){await reader.cancel();throw Error('github_response_too_large')}parts.push(part.value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(length);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length}
 try{return JSON.parse(new TextDecoder().decode(bytes))}catch{throw Error('github_response_invalid')}
}
export class GitHubJobs {
 private credentials:Credentials;private request:typeof fetch;private cached:{token:string;expires:number}|null=null
 constructor(credentials:Credentials,request:typeof fetch=fetch){this.credentials=credentials;this.request=(input,init)=>request(input,init)}
 private async token(){
  if(this.cached&&this.cached.expires>Date.now()+60000)return this.cached.token
  const c=this.credentials;if(!/^\d+$/.test(c.GITHUB_APP_ID)||!/^\d+$/.test(c.GITHUB_INSTALLATION_ID)||!/^\d+$/.test(c.GITHUB_REPOSITORY_ID)||!c.GITHUB_APP_PRIVATE_KEY)throw Error('github_app_not_configured')
  const pem=createPrivateKey(c.GITHUB_APP_PRIVATE_KEY).export({format:'pem',type:'pkcs8'}).toString(),key=await importPKCS8(pem,'RS256'),seconds=Math.floor(Date.now()/1000)
  const jwt=await new SignJWT({}).setProtectedHeader({alg:'RS256'}).setIssuedAt(seconds-60).setExpirationTime(seconds+540).setIssuer(c.GITHUB_APP_ID).sign(key)
  const response=await this.request(api+'/app/installations/'+c.GITHUB_INSTALLATION_ID+'/access_tokens',{method:'POST',headers:{Authorization:'Bearer '+jwt,Accept:'application/vnd.github+json','User-Agent':'rizdotkim-archive-sync','X-GitHub-Api-Version':'2026-03-10','Content-Type':'application/json'},body:JSON.stringify({repository_ids:[Number(c.GITHUB_REPOSITORY_ID)],permissions:{actions:'write'}}),signal:AbortSignal.timeout(15000)})
  if(!response.ok){await response.body?.cancel();throw Error('github_token_failed')}
  const data=await json(response) as {token?:string;expires_at?:string;permissions?:{actions?:string}}
  if(typeof data.token!=='string'||data.permissions?.actions!=='write'||!Number.isFinite(Date.parse(data.expires_at||'')))throw Error('github_token_invalid')
  this.cached={token:data.token,expires:Date.parse(data.expires_at!)};return data.token
 }
 private async call(path:string,method='GET',body?:unknown){const token=await this.token();const response=await this.request(api+'/repos/'+repo+'/actions/workflows/'+workflow+path,{method,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','User-Agent':'rizdotkim-archive-sync','X-GitHub-Api-Version':'2026-03-10',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(15000)});if(!response.ok){await response.body?.cancel();this.cached=null;throw Error('github_workflow_failed')}return response}
 async dispatch(signal:string){const response=await this.call('/dispatches','POST',{ref:'main',inputs:{signal}});await response.body?.cancel()}
 async proofs(){return readArchiveProofs(this.request)}
 async find(signal:string){const response=await this.call('/runs?event=workflow_dispatch&branch=main&per_page=30');const data=await json(response) as {workflow_runs?:{display_title:string;status:string;conclusion:string|null}[]};return data.workflow_runs?.find(r=>r.display_title==='Public archive sync '+signal)||null}
}
