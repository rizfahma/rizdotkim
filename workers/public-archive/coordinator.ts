// Durable state contains opaque generations and job status, never CMS content.
import type {ArchiveProofs} from './proofs'
export interface Flight {signal:string;generation:string;startedAt:number;accepted:boolean}
export interface SyncState {pending:string|null;flight:Flight|null;attempts:number;lastSuccess?:number;lastError?:string;lastManualRetry?:number;proofCheckedAt?:number;proofError?:boolean;proofs?:ArchiveProofs}
export interface Store {get<T>(key:string):Promise<T|undefined>;put<T>(key:string,value:T):Promise<unknown>;getAlarm():Promise<number|null>;setAlarm(time:number):Promise<unknown>;deleteAlarm():Promise<unknown>;transaction<T>(fn:(store:Store)=>Promise<T>):Promise<T>}
export interface Jobs {dispatch(signal:string):Promise<void>;find(signal:string):Promise<{status:string;conclusion:string|null}|null>;proofs?():Promise<ArchiveProofs>}
const empty=():SyncState=>({pending:null,flight:null,attempts:0})
export class Coordinator {
 private store:Store;private jobs:Jobs;private now:()=>number;private uuid:()=>string
 private refreshing:Promise<void>|null=null
 constructor(store:Store,jobs:Jobs,now=Date.now,uuid=()=>crypto.randomUUID()){this.store=store;this.jobs=jobs;this.now=now;this.uuid=uuid}
 async changed(){return this.store.transaction(async tx=>{const s=await tx.get<SyncState>('sync')||empty();s.pending=this.uuid();await tx.put('sync',s);const alarm=await tx.getAlarm();if(!alarm||(!s.flight&&alarm>this.now()+10000))await tx.setAlarm(this.now()+10000);return{queued:true}})}
 private async refreshProofs(force=false){
  if(!this.jobs.proofs)return
  if(this.refreshing)return this.refreshing
  const before=await this.store.get<SyncState>('sync')||empty()
  if(this.refreshing)return this.refreshing
  if(!force&&before.proofCheckedAt&&this.now()-before.proofCheckedAt<(before.flight?30000:60000))return
  this.refreshing=(async()=>{
   try{const next=await this.jobs.proofs!();await this.store.transaction(async tx=>{
    const s=await tx.get<SyncState>('sync')||empty(),previous=s.proofs||{github:null,pages:null}
    s.proofs={github:next.github?{...next.github,confirmedAt:next.github.hash===previous.github?.hash?previous.github.confirmedAt:this.now()}:previous.github,pages:next.pages?{...next.pages,confirmedAt:next.pages.hash===previous.pages?.hash?previous.pages.confirmedAt:this.now()}:previous.pages}
    s.proofError=!next.github||!next.pages;s.proofCheckedAt=this.now();await tx.put('sync',s)
   })}catch{await this.store.transaction(async tx=>{const s=await tx.get<SyncState>('sync')||empty();s.proofError=true;s.proofCheckedAt=this.now();await tx.put('sync',s)})}
  })().finally(()=>{this.refreshing=null})
  return this.refreshing
 }
 async status(){await this.refreshProofs();const s=await this.store.get<SyncState>('sync')||empty();return{pending:Boolean(s.pending),running:Boolean(s.flight),attempts:s.attempts,lastSuccess:s.lastSuccess||null,lastError:s.lastError||null,nextAttempt:await this.store.getAlarm(),proofs:s.proofs||{github:null,pages:null},proofError:Boolean(s.proofError),checkedAt:s.proofCheckedAt||null}}
 async retry(){return this.store.transaction(async tx=>{
  const s=await tx.get<SyncState>('sync')||empty()
  if(s.lastManualRetry&&this.now()-s.lastManualRetry<60000)return{queued:false,retryAfter:Math.ceil((60000-this.now()+s.lastManualRetry)/1000)}
  if(s.flight&&!s.lastError)return{queued:false,running:true}
  s.pending=s.pending||this.uuid();s.lastManualRetry=this.now();if(!s.flight)s.attempts=0
  await tx.put('sync',s);await tx.setAlarm(this.now()+1000)
  return{queued:true}
 })}
 private async finish(signal:string,success:boolean,error?:string){await this.store.transaction(async tx=>{const s=await tx.get<SyncState>('sync')||empty();if(s.flight?.signal!==signal)return;const generation=s.flight.generation;s.flight=null;if(success){if(s.pending===generation)s.pending=null;s.attempts=0;s.lastSuccess=this.now();delete s.lastError}else{s.pending=s.pending||generation;s.attempts++;s.lastError=error||'workflow_failed'}await tx.put('sync',s);if(s.pending)await tx.setAlarm(this.now()+(success?10000:Math.min(900000,60000*2**Math.min(s.attempts-1,4))));else await tx.deleteAlarm()})}
 async alarm(){
  const initial=await this.store.get<SyncState>('sync')||empty()
  if(initial.flight){
   const flight=initial.flight
   try{const run=await this.jobs.find(flight.signal)
    await this.refreshProofs(run?.status==='completed')
    if(run?.status==='completed'){await this.finish(flight.signal,run.conclusion==='success','workflow_'+(run.conclusion||'unknown'));return}
    if(!run&&!flight.accepted&&this.now()-flight.startedAt>120000){await this.finish(flight.signal,false,'dispatch_unconfirmed');return}
    if(this.now()-flight.startedAt>2700000){await this.finish(flight.signal,false,'workflow_timeout');return}
    await this.store.setAlarm(this.now()+30000)
   }catch{if(this.now()-flight.startedAt>2700000){await this.finish(flight.signal,false,'github_status_timeout');return}await this.store.transaction(async tx=>{const s=await tx.get<SyncState>('sync')||empty();s.attempts++;s.lastError='github_status_unavailable';await tx.put('sync',s);await tx.setAlarm(this.now()+Math.min(900000,60000*2**Math.min(s.attempts-1,4)))})}
   return
  }
  if(!initial.pending)return
  const flight:Flight={signal:this.uuid(),generation:initial.pending,startedAt:this.now(),accepted:false}
  // Persist before HTTP: a timeout after GitHub accepts must be reconciled,
  // rather than immediately sending another workflow dispatch.
  await this.store.transaction(async tx=>{const s=await tx.get<SyncState>('sync')||empty();s.flight=flight;await tx.put('sync',s);await tx.setAlarm(this.now()+30000)})
  try{await this.jobs.dispatch(flight.signal);await this.store.transaction(async tx=>{const s=await tx.get<SyncState>('sync')||empty();if(s.flight?.signal===flight.signal){s.flight.accepted=true;delete s.lastError;await tx.put('sync',s)}})}catch{await this.store.transaction(async tx=>{const s=await tx.get<SyncState>('sync')||empty();s.lastError='github_dispatch_unconfirmed';await tx.put('sync',s)})}
 }
}
