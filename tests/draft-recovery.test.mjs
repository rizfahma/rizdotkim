import assert from 'node:assert/strict'
import {rizDraftConfirmSources,rizDraftPrefix,rizDraftList,rizDraftWrite,rizDraftFingerprint,rizDraftComplete,rizDraftRevision,rizDraftCreatePayload,rizAfterEditorDialogClosed} from '../shared/draft-recovery.mjs'
const values=new Map(),storage={get length(){return values.size},key:i=>[...values.keys()][i],getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)}
const owner='owner-a',record={version:1,owner,token:'token',collection:'posts',entryId:null,locale:'en',updatedAt:1,payload:{data:{title:'Me and Me Flower',content:[{_type:'block',_key:'a',children:[{_type:'span',text:'Private writing',marks:[]}]}]}},pending:true}
rizDraftWrite(storage,record);assert.deepEqual(rizDraftList(storage,owner),[record]);assert.deepEqual(rizDraftList(storage,'owner-b'),[])
const fields={title:{required:true},content:{},show_artwork:{kind:'boolean'}}
assert.equal(rizDraftFingerprint({data:{show_artwork:true}},fields),rizDraftFingerprint({data:{show_artwork:1}},fields))
assert(rizDraftComplete(record.payload,fields));assert(!rizDraftComplete({data:{title:''}},fields))
const other=structuredClone(record.payload);other.data.content[0]._key='b';assert.equal(rizDraftFingerprint(record.payload,fields),rizDraftFingerprint(other,fields));other.data.content[0].children[0].text+=' new';assert.notEqual(rizDraftFingerprint(record.payload,fields),rizDraftFingerprint(other,fields))
values.set(rizDraftPrefix(owner)+'corrupt','not JSON');assert.equal(rizDraftList(storage,owner).length,1)
let full=true;const quota={...storage,get length(){return values.size},setItem(k,v){if(full){full=false;throw Error('QuotaExceededError')}values.set(k,v)}}
rizDraftWrite(storage,{...record,token:'synced',pending:false});rizDraftWrite(quota,{...record,token:'latest',updatedAt:2})
assert(values.has(rizDraftPrefix(owner)+'token'),'Unsynced copy was retained');assert(!values.has(rizDraftPrefix(owner)+'synced'),'Only confirmed server copy reclaimed')
assert.equal(rizDraftList(storage,owner)[0].token,'latest')
console.log('Owner-isolated device copies, corruption handling, semantic comparisons, required fields and quota-safe retention passed.')

const checkpoint={token:'token',updatedAt:1,payloadKey:JSON.stringify(record.payload)};rizDraftConfirmSources(storage,owner,checkpoint);assert.equal(JSON.parse(values.get(rizDraftPrefix(owner)+'token')).pending,false)
rizDraftWrite(storage,{...record,payload:{data:{title:'New edit in another tab'}}});rizDraftConfirmSources(storage,owner,checkpoint);assert.equal(JSON.parse(values.get(rizDraftPrefix(owner)+'token')).pending,true,'A newer unsynced edit is never acknowledged by another tab')

assert.equal(rizDraftRevision({version:2,updatedAt:'now'}),'2:now');assert.notEqual(rizDraftRevision({version:2,updatedAt:'before'}),rizDraftRevision({version:3,updatedAt:'after'}))

globalThis.location={pathname:'/_emdash/admin/content/posts/new',hash:'#local-draft=12345678-1234-1234-1234-123456789abc'}
const payload={data:{title:'One request'}},wire=JSON.stringify(payload);rizDraftCreatePayload(payload,'posts','owner-a');assert.equal(JSON.stringify(payload),wire,'Device metadata never enters API JSON');assert.equal(payload.__rizRecovery.token,'12345678-1234-1234-1234-123456789abc')
location.hash='#local-draft=another-view';let navigated=false;await rizAfterEditorDialogClosed(()=>navigated=true,payload);assert.equal(navigated,false,'A delayed response cannot move another view');delete globalThis.location
