import {WorkerEntrypoint} from 'cloudflare:workers'
import {readArchiveProofs} from '../../workers/public-archive/proofs'
export {ArchiveCoordinator} from '../../workers/public-archive/worker'
export default class extends WorkerEntrypoint<Cloudflare.Env>{
 async fetch(request:Request){
  const obj=this.env.ARCHIVE_COORDINATOR.getByName('runtime-test'),path=new URL(request.url).pathname
  if(path==='/proofs')return Response.json(await readArchiveProofs())
  if(path==='/changed')return Response.json(await obj.changed())
  if(path==='/retry')return Response.json(await obj.retry())
  return Response.json(await obj.status())
 }
}
