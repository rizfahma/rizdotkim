// Reuse EmDash/Kumo controls and their commands. Only their mobile grouping changes.
export function rizFormatControls(tree){return React$1.createElement(rizMobileFormatting,{tree})}
export function rizMobileFormatting({tree}){
 const R=React$1,h=R.createElement,[mobile,setMobile]=R.useState(()=>window.matchMedia('(max-width:1023px)').matches)
 R.useEffect(()=>{const media=window.matchMedia('(max-width:1023px)'),change=()=>setMobile(media.matches);media.addEventListener('change',change);return()=>media.removeEventListener('change',change)},[])
 if(!mobile)return tree
 const controls=[]
 const flatten=nodes=>R.Children.forEach(nodes,node=>{if(!R.isValidElement(node))return;if(node.type===ToolbarGroup||node.type===R.Fragment)flatten(node.props.children);else if(node.type!==ToolbarSeparator)controls.push(node)})
 flatten(tree.props.children)
 const label=node=>{if(!R.isValidElement(node))return'';const p=node.props;return[p.title,p['aria-label'],p.content,...R.Children.toArray(p.children).map(label),label(p.render)].filter(v=>typeof v==='string'&&v.trim()).join(' ').trim()}
 const primary=[],advanced=[]
 controls.forEach((node,index)=>{const text=label(node),main=node.type===HeadingDropdownMenu||/^(Bold|Italic|Bullet List|Insert Image)$/i.test(text)||node.type===Popover&&/link/i.test(text);(main?primary:advanced).push(R.cloneElement(node,{key:'riz-format-'+index}))})
 return h('div',{className:'riz-format-controls'},...primary,h(Popover,{key:'more'},h(Popover.Trigger,{render:h(Button,{type:'button',variant:'ghost',size:'sm',className:'riz-format-more','aria-label':'More formatting',onMouseDown:event=>event.preventDefault()},'More')}),h(Popover.Content,{side:'bottom',align:'end',className:'riz-format-popup','aria-label':'More formatting tools'},h('div',{className:'riz-format-advanced',role:'group','aria-label':'Additional formatting'},...advanced))))
}
