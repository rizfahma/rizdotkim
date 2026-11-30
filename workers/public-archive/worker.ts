import {DurableObject,WorkerEntrypoint} from 'cloudflare:workers'
import {Coordinator,type Store} from './coordinator'
import {GitHubJobs} from './github'
export {default} from './index.mjs'
export class ArchiveCoordinator extends DurableObject<Cloudflare.Env>{
 private coordinator:Coordinator
 constructor(ctx:DurableObjectState,env:Cloudflare.Env){super(ctx,env);this.coordinator=new Coordinator(ctx.storage as unknown as Store,new GitHubJobs(env))}
 async changed(){return this.coordinator.changed()}
 async status(){return this.coordinator.status()}
 async retry(){return this.coordinator.retry()}
 async alarm(){if(String(this.env.SYNC_ENABLED)==='true')await this.coordinator.alarm()}
}
// Only the production CMS service binding can call these RPC methods. They are
// not HTTP routes; the public reader source continues rejecting all writes.
export class ArchiveSignals extends WorkerEntrypoint<Cloudflare.Env>{
 async changed(){if(String(this.env.SYNC_ENABLED)!=='true')return{queued:false};return this.env.ARCHIVE_COORDINATOR.getByName('production').changed()}
 async status(){return{enabled:String(this.env.SYNC_ENABLED)==='true',...await this.env.ARCHIVE_COORDINATOR.getByName('production').status()}}
 async retry(){if(String(this.env.SYNC_ENABLED)!=='true')return{queued:false,disabled:true};return this.env.ARCHIVE_COORDINATOR.getByName('production').retry()}
}
