// Presentation only. The native editor still owns the full record and save payload.
export function pageEditorGroups(collection,item,fields,values={}){
 if(collection!=='pages')return null
 const slug=item?.slug||'',isNew=!item?.id
 const specific=['profile_name','profile_handle','section_heading','empty_heading','empty_text','action_label','action_url','count_label']
 const labels={title:isNew?'Page name':slug==='404'?'Page name':'Browser title',heading:'Page heading',description:'Search description',content:slug==='about'?'About text':'Additional text',profile_name:'Your name',profile_handle:'Handle',section_heading:'Work section heading',empty_heading:'Empty list heading',empty_text:'Empty list message',action_label:'Button label',action_url:'Button link',count_label:slug==='saved'?'Saved count format':'Entry count format',artwork:'Image',show_artwork:'Show artwork on this page'}
 const content=slug==='about'?['profile_name','profile_handle','introduction','content','section_heading']:['heading','introduction','content']
 if(isNew)content.unshift('title')
 const settings=[...(!isNew?['title']:[]),...(slug==='about'?['heading']:[]),'description',...(['blog','saved'].includes(slug)?['count_label']:[])]
 const known=new Set(['title','heading','description','introduction','content','links','artwork','show_artwork',...specific])
 content.push(...Object.keys(fields).filter(name=>!known.has(name)))
 const groups=[{id:'content',label:slug==='about'?'About you':'Page content',names:content},
  ...(slug==='saved'?[{id:'empty',label:'When the reading list is empty',names:['empty_heading','empty_text','action_label','action_url']}]:[]),
  ...(slug==='404'?[{id:'action',label:'Return button',names:['action_label','action_url']}]:[]),
  {id:'links',label:'Links',disclosure:true,note:Array.isArray(values.links)?values.links.length+' links':'',help:'Tap a link to edit its label and destination. New links open ready to edit.',names:['links']},
  {id:'artwork',label:'Artwork',disclosure:true,note:values.show_artwork===false||values.show_artwork===0?'Hidden':values.artwork?'Custom image':'Shared image',help:'Choose or upload an image. Leave it empty to use the shared artwork.',names:['artwork','show_artwork']},
  {id:'settings',label:'Page settings',disclosure:true,help:slug==='blog'?'Browser and search text. Entry counts support {count}, {first} and {last}.':slug==='saved'?'Browser and search text. Saved counts support {count} and {entries}.':'Browser and search text; these do not change the page layout.',names:settings}]
 return groups.map(group=>({...group,fields:group.names.filter(name=>fields[name]).map(name=>[name,{...fields[name],label:labels[name]||fields[name].label}]),...(group.id==='content'&&slug==='about'?{related:{href:'/_emdash/admin/content/experience',label:'Edit work history'}}:{}),...(group.id==='artwork'?{related:{href:'/_emdash/admin/content/site_settings',label:'Shared artwork settings'}}:{})})).filter(group=>group.fields.length)
}
