import assert from 'node:assert/strict'
import {pageEditorGroups} from '../shared/page-editor.mjs'
const names=['title','heading','description','introduction','content','links','artwork','show_artwork','profile_name','profile_handle','section_heading','empty_heading','empty_text','action_label','action_url','count_label']
const fields=Object.fromEntries(names.map(name=>[name,{label:name,kind:'string',required:['title','heading'].includes(name)}]))
const values={title:'About',heading:'About',links:[{label:'LinkedIn',url:'https://example.com'}],action_label:'Preserve this hidden value'}
const original=structuredClone({fields,values}),get=slug=>pageEditorGroups('pages',{id:'entry',slug},fields,values),keys=slug=>get(slug).flatMap(g=>g.fields.map(([name])=>name))
assert(keys('about').includes('profile_name'));assert(!keys('about').includes('empty_text'));assert(!keys('about').includes('action_url'));assert(!keys('about').includes('count_label'))
assert(keys('saved').includes('empty_text'));assert(keys('saved').includes('action_url'));assert(keys('saved').includes('count_label'));assert(!keys('saved').includes('profile_name'))
assert(keys('blog').includes('count_label'));assert(!keys('blog').includes('action_url'))
assert(keys('404').includes('action_url'));assert(!keys('404').includes('empty_text'))
for(const slug of ['work','projects','search','new-custom-page'])for(const name of ['profile_name','empty_text','action_url','count_label'])assert(!keys(slug).includes(name),slug+' should not expose '+name)
assert.equal(pageEditorGroups('unknown_collection',{id:'entry'},fields,values),null)
const fresh=pageEditorGroups('pages',null,fields,{})
assert(fresh.find(g=>g.id==='content').fields.some(([name])=>name==='title'),'New pages need their required name in the main form')
assert(get('about').find(g=>g.id==='settings').fields.some(([name])=>name==='heading'))
assert.deepEqual({fields,values},original,'Presentation must not mutate field definitions or stored values')
console.log('Page-specific fields, new-page requirements and data preservation passed.')
