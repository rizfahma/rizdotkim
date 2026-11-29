import {WorkerEntrypoint} from 'cloudflare:workers'
let count=0
export class ArchiveSignals extends WorkerEntrypoint{async changed(){count++;return{queued:true}}async status(){return{count}}}
export default{fetch(){return Response.json({count})}}
