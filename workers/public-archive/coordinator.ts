// Durable state contains opaque generations and job status, never CMS content.
export interface Flight {signal:string;generation:string;startedAt:number;accepted:boolean}
export interface SyncState {pending:string|null;flight:Flight|null;attempts:number;lastSuccess?:number;lastError?:string}
export interface Store {get<T>(key:string):Promise<T|undefined>;put<T>(key:string,value:T):Promise<unknown>;getAlarm():Promise<number|null>;setAlarm(time:number):Promise<unknown>;deleteAlarm():Promise<unknown>;transaction<T>(fn:(store:Store)=>Promise<T>):Promise<T>}
export interface Jobs {dispatch(signal:string):Promise<void>;find(signal:string):Promise<{status:string;conclusion:string|null}|null>}
const empty=():SyncState=>({pending:null,flight:null,attempts:0})
export class Coordinator {
 private store:Store;private jobs:Jobs;private now:()=>number;private uuid:()=>string
 constructor(store:Store,jobs:Jobs,now=Date.now,uuid=()=>crypto.randomUUID()){this.store=store;this.jobs=jobs;this.now=now;this.uuid=uuid}
 async changed(){return this.store.transaction(async tx=>{const s=await tx.get<SyncState>('sync')||empty();s.pending=this.uuid();await tx.put('sync',s);const alarm=await tx.getAlarm();if(!alarm||(!s.flight&&alarm>this.now()+10000))await tx.setAlarm(this.now()+10000);return{queued:true}})}
 async status(){const s=await this.store.get<SyncState>('sync')||empty();return{pending:Boolean(s.pending),running:Boolean(s.flight),attempts:s.attempts,lastSuccess:s.lastSuccess||null,lastError:s.lastError||null}}
 private async finish(signal:string,success:boolean,error?:string){await this.store.transaction(async tx=>{const s=await tx.get<SyncState>('sync')||empty();if(s.flight?.signal!==signal)return;const generation=s.flight.generation;s.flight=null;if(success){if(s.pending===generation)s.pending=null;s.attempts=0;s.lastSuccess=this.now();delete s.lastError}else{s.pending=s.pending||generation;s.attempts++;s.lastError=error||'workflow_failed'}await tx.put('sync',s);if(s.pending)await tx.setAlarm(this.now()+(success?10000:Math.min(900000,60000*2**Math.min(s.attempts-1,4))));else await tx.deleteAlarm()})}
 async alarm(){
  const initial=await this.store.get<SyncState>('sync')||empty()
  if(initial.flight){
   const flight=initial.flight
   try{const run=await this.jobs.find(flight.signal)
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
