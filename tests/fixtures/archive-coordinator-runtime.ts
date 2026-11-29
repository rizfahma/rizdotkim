import {WorkerEntrypoint} from 'cloudflare:workers'
export {ArchiveCoordinator} from '../../workers/public-archive/worker'
export default class extends WorkerEntrypoint<Cloudflare.Env>{async fetch(request:Request){const obj=this.env.ARCHIVE_COORDINATOR.getByName('runtime-test');if(new URL(request.url).pathname==='/changed')return Response.json(await obj.changed());return Response.json(await obj.status())}}
