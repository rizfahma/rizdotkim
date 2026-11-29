import assert from 'node:assert/strict'
import fs from 'node:fs'
import {pageEditorGroups,pageEditorValue} from '../shared/page-editor.mjs'

const seed=JSON.parse(fs.readFileSync('seed/seed.json','utf8'))
for(const collection of ['homepage','posts']){
 assert.equal(pageEditorValue(collection,'show_artwork',null),true)
 assert.equal(pageEditorValue(collection,'show_artwork',undefined),true)
 for(const value of [false,0,true,1])assert.equal(pageEditorValue(collection,'show_artwork',value),value)
 assert.equal(pageEditorValue(collection,'summary',null),null)
 const schema=seed.collections.find(item=>item.slug===collection)
 const fields=Object.fromEntries(schema.fields.map(field=>[field.slug,{...field,kind:field.type}]))
 // Existing installations include optional per-post artwork fields.
 fields.artwork??={kind:'image',label:'Background artwork'}
 fields.show_artwork??={kind:'boolean',label:'Show artwork'}
 const values={title:'Keep this title',artwork:{id:'image'},show_artwork:true,summary:'Keep this summary'}
 const snapshot=structuredClone({fields,values})
 const groups=pageEditorGroups(collection,{id:'entry',slug:'example'},fields,values)
 const main=groups.find(group=>group.id==='content').fields.map(([name])=>name)
 assert.deepEqual(main,collection==='homepage'?['title','bio_lead','bio_followup','introduction']:['title','content'])
 assert(groups.filter(group=>group.id!=='content').every(group=>group.disclosure))
 const displayed=groups.flatMap(group=>group.fields.map(([name])=>name))
 assert.deepEqual([...displayed].sort(),Object.keys(fields).sort(),'All collection fields remain reachable exactly once')
 assert.equal(new Set(displayed).size,displayed.length)
 assert.equal(groups.find(group=>group.id==='artwork').note,'Custom image')
 assert.equal(pageEditorGroups(collection,{id:'entry'},fields,{show_artwork:false}).find(group=>group.id==='artwork').note,'Hidden')
 assert.deepEqual({fields,values},snapshot,'Layout must not mutate data or schema')
 const fresh=pageEditorGroups(collection,null,fields,{})
 for(const[name,field]of Object.entries(fields))if(field.required)assert(fresh[0].fields.some(([key])=>name===key),'New entry required field must be visible: '+name)
 fields.future_field={kind:'string',label:'Future field'}
 assert(pageEditorGroups(collection,{id:'entry'},fields,values)[0].fields.some(([name])=>name==='future_field'))
}
assert.equal(pageEditorValue('unknown_collection','show_artwork',null),null)
console.log('Homepage/post focus, complete field access, new-entry requirements and non-mutating layouts passed.')
