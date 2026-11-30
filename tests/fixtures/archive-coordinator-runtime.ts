import {WorkerEntrypoint} from 'cloudflare:workers'
export {ArchiveCoordinator} from '../../workers/public-archive/worker'
export default class extends WorkerEntrypoint<Cloudflare.Env>{async fetch(request:Request){const obj=this.env.ARCHIVE_COORDINATOR.getByName('runtime-test');const path=new URL(request.url).pathname;if(path==='/changed')return Response.json(await obj.changed());if(path==='/retry')return Response.json(await obj.retry());return Response.json(await obj.status())}}
