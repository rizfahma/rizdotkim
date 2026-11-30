import {WorkerEntrypoint} from 'cloudflare:workers'
let count=0
let state={enabled:true,pending:false,running:false,attempts:0,lastSuccess:null,lastError:null,proofs:{github:null,pages:null}},retries=0
export class ArchiveSignals extends WorkerEntrypoint{async changed(){count++;return{queued:true}}async status(){return{count,...state}}async retry(){retries++;return{queued:true}}}
export default{async fetch(request){if(new URL(request.url).pathname==='/__state'&&request.method==='POST'){if(!['127.0.0.1','localhost'].includes(new URL(request.url).hostname))return new Response(null,{status:403});state={...state,...await request.json()};return Response.json({ok:true})}return Response.json({count,retries})}}
