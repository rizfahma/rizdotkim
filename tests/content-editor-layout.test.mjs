import assert from 'node:assert/strict'
import fs from 'node:fs'
import {pageEditorGroups,pageEditorValue} from '../shared/page-editor.mjs'

const seed=JSON.parse(fs.readFileSync('seed/seed.json','utf8'))
const primary={experience:['title','role','date_start','date_end'],projects:['title','date','summary','content'],legal:['title','date','content'],site_settings:['title']}
for(const collection of Object.keys(primary)){
 const schema=seed.collections.find(item=>item.slug===collection)
 const fields=Object.fromEntries(schema.fields.map(field=>[field.slug,{...field,kind:field.type}]))
 const values={title:'Keep this title',content:[{_type:'block',children:[]}],artwork:{id:'image'},show_artwork:null}
 const snapshot=structuredClone({fields,values})
 const groups=pageEditorGroups(collection,{id:'entry'},fields,values)
 assert.deepEqual(groups[0].fields.map(([name])=>name),primary[collection])
 assert(groups.slice(1).every(group=>group.disclosure))
 const names=groups.flatMap(group=>group.fields.map(([name])=>name))
 assert.deepEqual([...names].sort(),Object.keys(fields).sort(),'Every field must remain reachable exactly once')
 assert.equal(names.length,new Set(names).size)
 for(const[name,field]of Object.entries(fields))if(field.required)assert(groups[0].fields.some(([key])=>key===name),'Required fields must stay visible: '+name)
 assert.deepEqual({fields,values},snapshot,'Layout must not mutate records or schema')
 assert.equal(!!groups.find(group=>group.id==='artwork'),collection!=='experience')
 if(collection!=='experience'){
  assert.equal(pageEditorValue(collection,'show_artwork',null),true)
  assert.equal(pageEditorValue(collection,'show_artwork',false),false)
  assert.equal(pageEditorGroups(collection,{id:'entry'},fields,{show_artwork:0}).find(group=>group.id==='artwork').note,'Hidden')
 }
 fields.future_field={kind:'string',label:'Future required field',required:true}
 assert(pageEditorGroups(collection,null,fields,{})[0].fields.some(([name])=>name==='future_field'))
}
console.log('Four content editors: complete fields, visible requirements, inherited artwork and non-mutating layouts passed.')
