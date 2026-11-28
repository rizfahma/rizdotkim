type Entry = { title:string; description:string; tags:string[]; url:string }
const dialog = document.querySelector<HTMLDialogElement>('[data-command-menu]')!
const input = dialog.querySelector<HTMLInputElement>('input')!
const results = dialog.querySelector<HTMLElement>('[data-command-results]')!
const triggers = document.querySelectorAll<HTMLElement>('[data-command-open]')
let entries: Entry[] | null = null
let loading: Promise<void> | null = null
let failed = false
const normalize = (text:string) => text.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const commands = [
 {title:'Home',description:'Back to the beginning',url:'/',icon:'home'},
 {title:'Journal',description:'Browse all entries',url:'/blog/',icon:'journal'},
 {title:'Saved entries',description:'Your reading list on this device',url:'/saved/',icon:'bookmark'},
 {title:'About',description:'A little about me',url:'/about/',icon:'user'},
 {title:'Surprise me',description:'Open a random journal entry',action:'random',icon:'shuffle'},
 {title:'Copy this page',description:'Copy a clean link',action:'copy',icon:'share'},
 {title:'Back to top',description:'Return to the start of this page',action:'top',icon:'arrow-up'},
 {title:'RSS feed',description:'Follow along in your reader',url:'/rss.xml',icon:'rss'},
]
function icon(name:string) { const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','icon');svg.setAttribute('aria-hidden','true');const use=document.createElementNS(svg.namespaceURI,'use');use.setAttribute('href',`/icons.svg#${name}`);svg.append(use);return svg }
function render() {
 const query=normalize(input.value.trim());const words=query.split(/\s+/).filter(Boolean)
 results.replaceChildren()
 const matches=commands.filter(item=>words.every(word=>normalize(item.title+' '+item.description).includes(word)))
 const posts=(entries||[]).filter(item=>words.every(word=>normalize(item.title+' '+item.description+' '+item.tags.join(' ')).includes(word))).sort((a,b)=>Number(normalize(b.title).includes(query))-Number(normalize(a.title).includes(query))).slice(0,query?8:3)
 function group(label:string) {const heading=document.createElement('h3');heading.className='command-group';heading.textContent=label;results.append(heading)}
 function row(title:string,description:string,mark:string,url?:string,action?:string) {
  const el=document.createElement(url?'a':'button') as HTMLAnchorElement|HTMLButtonElement
  if(el instanceof HTMLAnchorElement)el.href=url!;else el.type='button'
  el.className='command-option';el.dataset.commandOption='';if(action)el.dataset.commandAction=action
  el.append(icon(mark));const copy=document.createElement('span');const strong=document.createElement('strong');strong.textContent=title;const small=document.createElement('small');small.textContent=description;copy.append(strong,small);el.append(copy,icon('arrow-right'));results.append(el)
 }
 if(matches.length){group('Go somewhere');for(const item of matches)row(item.title,item.description,item.icon,'url' in item?item.url:undefined,'action' in item?item.action:undefined)}
 if(posts.length){group(query?'Journal entries':'Recent writing');for(const item of posts)row(item.title,item.description,'journal',item.url)}
 if(failed||!matches.length&&!posts.length){const p=document.createElement('p');p.className='command-message';p.setAttribute('role','status');p.textContent=failed?'Search is unavailable right now. The full journal is still available.':entries?'No matches. Try another word or topic.':'Loading the journal…';results.append(p);if(failed)row('Browse the journal','All entries, always readable','journal','/blog/')}
}
async function load() {
 if(entries||loading)return loading
 loading=(async()=>{try{const response=await fetch('/search-index.json',{signal:AbortSignal.timeout(8000)});if(!response.ok)throw Error();const data:unknown=await response.json();if(!Array.isArray(data)||!data.every(v=>v&&typeof v.title==='string'&&typeof v.description==='string'&&Array.isArray(v.tags)&&v.tags.every((t:unknown)=>typeof t==='string')&&typeof v.url==='string'&&v.url.startsWith('/blog/')&&!v.url.startsWith('//')))throw Error();entries=data;failed=false}catch{failed=true}finally{loading=null;if(dialog.open)render()}})()
 return loading
}
function open(){if(dialog.open)return;input.value='';dialog.showModal();document.documentElement.classList.add('command-is-open');triggers.forEach(el=>el.setAttribute('aria-expanded','true'));render();input.focus();void load()}
function close(){dialog.close()}
triggers.forEach(el=>{el.hidden=false;el.setAttribute('aria-haspopup','dialog');el.setAttribute('aria-expanded','false');el.addEventListener('click',open)})
dialog.addEventListener('close',()=>{document.documentElement.classList.remove('command-is-open');triggers.forEach(el=>el.setAttribute('aria-expanded','false'))})
dialog.querySelector('[data-command-close]')!.addEventListener('click',close)
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close()}})
input.addEventListener('input',render)
document.addEventListener('keydown',event=>{if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();dialog.open?close():open()}})
dialog.addEventListener('keydown',event=>{
 if(event.key==='Escape'){event.preventDefault();close();return}
 const options=[...results.querySelectorAll<HTMLElement>('[data-command-option]')];const index=options.indexOf(document.activeElement as HTMLElement)
 if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();const next=event.key==='ArrowDown'?(index+1)%options.length:index<=0?options.length-1:index-1;options[next]?.focus()}
 if(event.key==='Enter'&&event.target===input){event.preventDefault();options[0]?.click()}
})
dialog.addEventListener('click',async event=>{
 const target=event.target instanceof Element?event.target.closest<HTMLElement>('[data-command-option]'):null;if(!target)return
 const action=target.dataset.commandAction
 if(!action){close();return}
 if(action==='random'){await load();if(!entries?.length){failed=true;render();return}const value=new Uint32Array(1);crypto.getRandomValues(value);location.assign(entries[value[0]%entries.length].url);return}
 close()
 if(action==='top')window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 if(action==='copy'){try{await navigator.clipboard.writeText(new URL(location.pathname,location.origin).href);document.dispatchEvent(new CustomEvent('riz:notify',{detail:'Link copied'}))}catch{document.dispatchEvent(new CustomEvent('riz:notify',{detail:'Copy the address from your browser.'}))}}
})
const isMac=/Mac|iPhone|iPad/.test((navigator as Navigator & {userAgentData?:{platform:string}}).userAgentData?.platform || navigator.userAgent);document.querySelectorAll('[data-command-key]').forEach(el=>{el.textContent=isMac?'⌘ K':'Ctrl K'})

document.documentElement.classList.add("commands-ready")
