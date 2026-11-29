const text=(slug:string,label:string,max=160,required=false)=>({slug,label,type:'string',required,validation:{maxLength:max}})
export const artworkFields=[
 {slug:'artwork',label:'Background artwork',type:'image',validation:{allowedMimeTypes:['image/webp','image/png','image/jpeg','image/avif']}},
 {slug:'show_artwork',label:'Show background artwork',type:'boolean',defaultValue:true},
]
export const linkField={slug:'links',label:'Links',type:'repeater',validation:{maxItems:20,subFields:[{slug:'label',label:'Label',type:'string',required:true},{slug:'url',label:'Destination',type:'url',required:true},{slug:'new_tab',label:'Open in new tab',type:'boolean'}]}}
const bodyField={slug:'content',label:'Page content',type:'portableText'}
const collection=(slug:string,label:string,urlPattern:string,fields:unknown[],extra:Record<string,unknown>={})=>({slug,label,labelSingular:label==='Pages'?'Page':label,urlPattern,commentsEnabled:false,hasSeo:['pages','projects','legal'].includes(slug),supports:['drafts','revisions','preview'],fields,...extra})
export const pageCollection=collection('pages','Pages','/{slug}/',[
 text('title','Page title',100,true),text('heading','Visible heading',160,true),
 {slug:'description',label:'Search description',type:'text',validation:{maxLength:300},options:{rows:3}},
 {slug:'introduction',label:'Introduction',type:'text',validation:{maxLength:1000},options:{rows:3}},bodyField,linkField,
 text('profile_name','Profile name (About)'),text('profile_handle','Profile handle (About)'),text('section_heading','Work heading (About)'),
 text('empty_heading','Empty list heading (Saved)'),{slug:'empty_text',label:'Empty list text (Saved)',type:'text',validation:{maxLength:1000}},
 text('action_label','Action label (Saved / not found)',80),{slug:'action_url',label:'Action destination (Saved / not found)',type:'url'},
 text('count_label','Count template (Blog / Saved)',120),...artworkFields,
],{sortOrder:2,admin:{quickCreate:false,listColumns:['title']},description:'Edit existing page entries. The layout and archive tools stay automatic. Keep their existing slugs.'})
export const experienceCollection=collection('experience','Work experience','/work/',[
 text('title','Company',160,true),text('role','Role',160,true),{slug:'date_start',label:'Start date',type:'datetime',required:true},text('date_end','End date or current status',60,true),bodyField,
],{sortOrder:3,supports:['drafts','revisions'],description:'Experience shown on About and Work, newest first. Publish to update both pages.'})
export const projectCollection=collection('projects','Projects','/projects/{slug}/',[
 text('title','Title',200,true),{slug:'summary',label:'Summary',type:'text',validation:{maxLength:1000}},
 {slug:'date',label:'Project date',type:'datetime',required:true},{slug:'tags',label:'Topics',type:'multiSelect',validation:{options:['Astro','Javascript','Typescript','Tailwind','SolidJs','Svelte','Sveltekit','Vue','React','StyleX']}},
 {slug:'demo_url',label:'Project website',type:'url'},{slug:'repo_url',label:'Source code link',type:'url'},bodyField,...artworkFields,
],{sortOrder:4,labelSingular:'Project',dateField:'date'})
export const legalCollection=collection('legal','Legal pages','/legal/{slug}/',[
 text('title','Title',160,true),{slug:'date',label:'Last updated',type:'datetime',required:true},bodyField,...artworkFields,
],{sortOrder:5,labelSingular:'Legal page',dateField:'date'})
export const settingsCollection=collection('site_settings','Site settings','/',[
 text('title','Site name',100,true),text('footer_text','Footer text',200),text('footer_name','Footer name',100),{slug:'footer_url',label:'Footer name destination',type:'url'},...artworkFields,
],{sortOrder:6,admin:{quickCreate:false,listColumns:['title']},description:'Shared site name, footer and default artwork. Per-page artwork overrides this default. Navigation links live under Menus.'})
const paragraph=(value:string)=>({_type:'block',style:'normal',markDefs:[],children:[{_type:'span',text:value,marks:[]}]})
export const defaultSettings={title:'Rizqi Fahma',footer_text:'Still curious. Still writing.',footer_name:'Rizqi Fahma',footer_url:'/about/',show_artwork:true}
export const defaultPages:Record<string,Record<string,unknown>>={
 about:{title:'About',heading:'About',description:'About Rizqi Fahma. Work, writing, and the things I enjoy.',introduction:'The person behind this little corner of the internet.',profile_name:'Rizqi Fahma',profile_handle:'@rizfahma',section_heading:'Work',content:[
  paragraph('I read, I write, I swim. But I don’t smoke.'),paragraph('I enjoy building things, learning by doing, and figuring out problems where I don’t know the answer yet.'),paragraph('This site is where I collect notes on life, books, technology, and anything else I want to put into words. Sometimes in English, sometimes in Indonesian.')
 ],links:[{label:'LinkedIn',url:'https://www.linkedin.com/in/rizqifahma/',new_tab:true},{label:'X / Twitter',url:'https://twitter.com/rizfahma',new_tab:true},{label:'Telegram',url:'https://t.me/rizdotkimbot',new_tab:true}]},
 work:{title:'Work',heading:'Work.',description:'Places I’ve worked and things I’ve learned.',introduction:'Places I’ve worked.\nThings I’ve learned.'},
 projects:{title:'Projects',heading:'Made along the way.',description:'Things I’ve made and worked on.',introduction:'A few projects\nand experiments.'},
 blog:{title:'Blog',heading:'Blog',description:'Browse Rizqi Fahma’s personal writing on life, books, travel, and technology.',introduction:'',count_label:'{count} entries · {first}–{last}'},
 search:{title:'Search',heading:'Search',description:'Search the blog by words, topics, or year.',introduction:'Find a post by title, topic, or a few words you remember.'},
 saved:{title:'Saved',heading:'Saved for later',description:'Your saved blog posts, kept privately in this browser.',introduction:'Your reading list, kept on this device.',count_label:'{count} saved {entries}',empty_heading:'A place for your next read.',empty_text:'Use the bookmark button on an entry to keep it here. Saved entries stay in this browser.',action_label:'Explore the blog',action_url:'/blog/'},
 '404':{title:'Page not found',heading:'A wrong turn.',description:'This page is missing. Find another thought in the blog.',introduction:'The page you’re looking for isn’t here. There are plenty of other words to get lost in.',action_label:'Back to the blog',action_url:'/blog/'},
}
