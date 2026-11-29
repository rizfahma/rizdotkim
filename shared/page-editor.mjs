// Presentation only. The native editor still owns the full record and save payload.
export function pageEditorValue(collection,name,value){
 // Older entries inherit visible artwork when the optional flag is unset.
 // Match the public renderer without adding a value to the native save payload.
 return ['pages','homepage','posts','projects','legal','site_settings'].includes(collection)&&name==='show_artwork'&&value==null?true:value
}

export function pageEditorGroups(collection,item,fields,values={}){
 if(['experience','projects','legal','site_settings'].includes(collection)){
  const labels={title:collection==='experience'?'Company':collection==='site_settings'?'Site name':collection==='legal'?'Page title':'Project title',content:collection==='experience'?'Role description':collection==='legal'?'Legal text':'Project description',summary:'Short summary',date:collection==='legal'?'Last updated':'Project date',date_start:'Start date',date_end:'End date or current status',demo_url:'Project website',repo_url:'Source code link',artwork:'Image',show_artwork:collection==='site_settings'?'Show page background artwork':'Show background artwork',footer_url:'Footer name link'}
  const artwork={id:'artwork',label:collection==='site_settings'?'Shared artwork':'Artwork',disclosure:true,note:values.show_artwork===false||values.show_artwork===0?'Hidden':values.artwork?'Custom image':collection==='site_settings'?'Original forest':'Shared image',help:collection==='site_settings'?'Default background for pages without their own image. Leave empty to keep the original forest. This switch controls page backgrounds; the homepage has its own artwork.':'Choose or upload a background image. Leave empty to use the shared artwork.',names:['artwork','show_artwork']}
  const groups=collection==='experience'?[
   {id:'content',label:'Work experience',help:'Published entries appear on both About and Work. For a current role, use Present as the end date.',names:['title','role','date_start','date_end']},
   {id:'details',label:'Description',disclosure:true,names:['content']},
  ]:collection==='projects'?[
   {id:'content',label:'Project',names:['title','date','summary','content']},
   {id:'details',label:'Topics',disclosure:true,names:['tags']},
   {id:'links',label:'Links',disclosure:true,help:'Public destinations for this project.',names:['demo_url','repo_url']},artwork,
  ]:collection==='legal'?[
   {id:'content',label:'Legal page',names:['title','date','content']},artwork,
  ]:[
   {id:'content',label:'Site identity',names:['title']},
   {id:'footer',label:'Footer',disclosure:true,help:'Footer text and signature link. Navigation links are managed in Menus.',names:['footer_text','footer_name','footer_url'],related:{href:'/_emdash/admin/menus',label:'Edit navigation menus'}},artwork,
  ]
  const known=new Set(groups.flatMap(group=>group.names))
  groups[0].names.push(...Object.keys(fields).filter(name=>!known.has(name)))
  if(!item?.id)for(const group of groups.slice(1))group.names=group.names.filter(name=>{if(!fields[name]?.required)return true;groups[0].names.push(name);return false})
  return groups.map(group=>({...group,fields:group.names.filter(name=>fields[name]).map(name=>[name,{...fields[name],label:labels[name]||fields[name].label}])})).filter(group=>group.fields.length)
 }
 if(collection==='homepage'||collection==='posts'){
  const home=collection==='homepage'
  const labels=home?{title:'Hero title',bio_lead:'Bio, first line',bio_followup:'Bio, second line',introduction:'Introduction',artwork:'Image',show_artwork:'Show hero artwork'}:{title:'Post title',content:'Writing',summary:'Short summary',date:'Post date',tags:'Topics',artwork:'Image',show_artwork:'Show background artwork'}
  const artwork={id:'artwork',label:'Artwork',disclosure:true,note:values.show_artwork===false||values.show_artwork===0?'Hidden':values.artwork?'Custom image':home?'Original flowers':'Shared image',help:home?'Choose or upload an image. Leave it empty to keep the original flowers.':'Choose or upload a background image. Leave it empty to use the shared artwork.',names:['artwork','show_artwork']}
  const groups=home?[
   {id:'content',label:'Homepage text',names:['title','bio_lead','bio_followup','introduction']},artwork,
   {id:'labels',label:'Buttons and labels',disclosure:true,help:'The latest post and entry counts update automatically. Use {count} in the Explore button label.',names:['browse_label','latest_label','since_label','recent_heading','all_entries_label','explore_label']},
   {id:'settings',label:'Search description',disclosure:true,names:['meta_description']},
  ]:[
   {id:'content',label:'Write your post',names:['title','content']},
   {id:'details',label:'Post details',disclosure:true,help:'Optional summary, date and topics.',names:['summary','date','tags']},artwork,
  ]
  // Future schema additions remain reachable. Required fields on a new entry
  // stay in the main form so browser validation never targets a closed section.
  const known=new Set(groups.flatMap(group=>group.names))
  groups[0].names.push(...Object.keys(fields).filter(name=>!known.has(name)))
  if(!item?.id)for(const group of groups.slice(1))group.names=group.names.filter(name=>{if(!fields[name]?.required)return true;groups[0].names.push(name);return false})
  return groups.map(group=>({...group,fields:group.names.filter(name=>fields[name]).map(name=>[name,{...fields[name],label:labels[name]||fields[name].label}])})).filter(group=>group.fields.length)
 }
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
