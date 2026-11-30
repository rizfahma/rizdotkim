import fs from 'node:fs/promises'
import path from 'node:path'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {pageEditorGroups,pageEditorValue} from '../shared/page-editor.mjs'
import * as draftRecovery from '../shared/draft-recovery.mjs'
import * as editorToolbar from '../shared/editor-toolbar.mjs'
import * as archiveStatusUI from '../shared/archive-status-ui.mjs'
const require=createRequire(import.meta.url),dist=path.dirname(require.resolve('@emdash-cms/admin'))
const pkg=JSON.parse(await fs.readFile(path.join(dist,'../package.json'),'utf8'))
if(pkg.version!=='1.6.0')throw Error('Review the focused editor adapter before upgrading @emdash-cms/admin '+pkg.version)
const file=path.join(dist,'App-6p4snG9E.js'),start='/* riz.kim focused editor: start */',end='/* riz.kim focused editor: end */'
let source=await fs.readFile(file,'utf8'),original=source.replace(new RegExp('\\n'+start.replaceAll(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[\\s\\S]*?'+end.replaceAll(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\n?'),'')
// Reverse the previous release's title condition as well as the current one.
if(source.includes(start))original=original.replace('isDocumentTitle: collection !== "pages" && name === documentTitleField,','isDocumentTitle: name === documentTitleField,')
// Reverse the Homepage/Posts-only presentation used by the previous release.
if(source.includes(start))for(const[from,to]of [
 ['isDocumentTitle: name === documentTitleField,','isDocumentTitle: !["pages", "homepage"].includes(collection) && name === documentTitleField,'],
 ['const pinEditorBar = !isBelowLg || isViewing;','const pinEditorBar = !isBelowLg || isViewing || ["homepage", "posts"].includes(collection);'],
 ['"data-emdash-editor-bar": "",','"data-emdash-editor-bar": "",\n\t\t\t"data-riz-writing-editor": ["homepage", "posts"].includes(collection) ? "" : void 0,'],
])original=original.replace(to,from)
if(source.includes(start))for(const[from,to]of [
 ['rizOwnerGuide(),\n\t\t\t/* @__PURE__ */ jsx(CoreUpdateBanner, {}),','/* @__PURE__ */ jsx(CoreUpdateBanner, {}),'],
 ['const pinEditorBar = !isBelowLg || isViewing || ["homepage", "posts", "experience", "projects", "legal", "site_settings"].includes(collection);','const pinEditorBar = !isBelowLg || isViewing;'],
 ['"data-emdash-editor-bar": "",\n\t\t\t"data-riz-writing-editor": ["homepage", "posts", "experience", "projects", "legal", "site_settings"].includes(collection) ? "" : void 0,','"data-emdash-editor-bar": "",'],
])original=original.replace(from,to)
if(source.includes(start)&&!source.includes('rizAfterEditorDialogClosed'))original=original.replace('onSuccess: (result, variables) => {\n\t\t\trizDraftCreated(collection, pickerLocale, currentUser?.id, result, variables);','onSuccess: (result) => {')
if(source.includes(start)&&!source.includes('rizDraftCreatePayload'))original=original.replace('mutationFn: (data) => createContent(collection, {\n\t\t\t...data,\n\t\t\tlocale: pickerLocale','mutationFn: (data) => createContent(collection, {\n\t\t\t...rizDraftCreatePayload(data, collection, currentUser?.id),\n\t\t\tlocale: pickerLocale')
if(source.includes(start)&&!source.includes('rizDraftCreatePayload'))original=original.replace('\n\t\t\t});\n\t\t\t});\n\t\t},\n\t\tonError: (error) => {\n\t\t\ttoastManager.add({\n\t\t\t\ttitle: _t4({\n\t\t\t\t\tid: "+Ya+b9",','\n\t\t\t});\n\t\t\t}, variables);\n\t\t},\n\t\tonError: (error) => {\n\t\t\ttoastManager.add({\n\t\t\t\ttitle: _t4({\n\t\t\t\t\tid: "+Ya+b9",')
if(source.includes(start))original=original.replace('}), rizDraftRecoveryNotice(rizRecovery), saveError && /* @__PURE__ */ jsx(EditorSaveError, {','}), saveError && /* @__PURE__ */ jsx(EditorSaveError, {')
const edits=[
 ['mutationFn: (data) => createContent(collection, {\n\t\t\t...data,\n\t\t\tlocale: pickerLocale','mutationFn: (data) => createContent(collection, {\n\t\t\t...rizDraftCreatePayload(data, collection, currentUser?.id),\n\t\t\tlocale: pickerLocale'],
 ['\n\t\t\t});\n\t\t},\n\t\tonError: (error) => {\n\t\t\ttoastManager.add({\n\t\t\t\ttitle: _t4({\n\t\t\t\t\tid: "+Ya+b9",','\n\t\t\t});\n\t\t\t}, variables);\n\t\t},\n\t\tonError: (error) => {\n\t\t\ttoastManager.add({\n\t\t\t\ttitle: _t4({\n\t\t\t\t\tid: "+Ya+b9",'],
 ['const controls = /* @__PURE__ */ jsxs("div", {','const controls = rizFormatControls(/* @__PURE__ */ jsxs("div", {'],
 ['\n\t});\n\treturn /* @__PURE__ */ jsxs(TooltipProvider, { children: [isDocument &&', '\n\t}));\n\treturn /* @__PURE__ */ jsxs(TooltipProvider, { children: [isDocument &&'],
 ['const handleSave = React$1.useCallback((payload) => {\n\t\tcreateMutation.mutate(payload);\n\t}, [createMutation.mutate]);','const handleSave = React$1.useCallback((payload) => createMutation.mutateAsync(payload), [createMutation.mutateAsync]);'],
 ['mutationFn: (data) => createContent(collection, {\n\t\t\t...rizDraftCreatePayload(data, collection, currentUser?.id),\n\t\t\tlocale: pickerLocale\n\t\t}),\n\t\tonSuccess: (result) => {','mutationFn: (data) => createContent(collection, {\n\t\t\t...rizDraftCreatePayload(data, collection, currentUser?.id),\n\t\t\tlocale: pickerLocale\n\t\t}),\n\t\tonSuccess: (result, variables) => {\n\t\t\trizDraftCreated(collection, pickerLocale, currentUser?.id, result, variables);\n\t\t\treturn rizAfterEditorDialogClosed(() => {\n\t\t\t\trizDraftCreated(collection, pickerLocale, currentUser?.id, result, variables);'],
 ['React$1.useEffect(() => {\n\t\tif (room || isNew || !onAutosave || !item?.id || hasUnsupportedPortableTextMarks || isPublishing || readOnly || isViewing || fieldsLoading) return;',`const rizRecovery = rizUseDraftRecovery({collection,item,currentUser,entryLocale,fields,isNew,readOnly,isViewing,fieldsLoading,dataKey:currentData,dirty:isNew?hasUnsavedNewEntry:isDirty,blocked:isContentSaveBlocked||isPublishing||hasSaveConflict,invalid:hasInvalidUrls(formData)||Boolean(firstBlockIssue(formData)),serverError:Boolean(hasAutosaveError||saveError||hasSaveConflict),getPayload:createSavePayload,resetToken:itemResetToken,
 onCreate:payload=>{if(hasInvalidUrls(payload.data)||firstBlockIssue(payload.data)||hasUnsupportedPortableTextMarks)return Promise.reject(new Error("Fix invalid fields before syncing"));return onSave?.(payload)},
 restore:payload=>{setFormData(prev=>({...prev,...Object.fromEntries(Object.entries(payload.data).filter(([name])=>Object.hasOwn(fields,name)))}));setSlug(payload.slug||"");setSlugTouched(Boolean(payload.slug));if(payload.bylines)handleBylinesChange(payload.bylines);if(payload.references)setReferenceState(prev=>{const next={...prev};for(const[group,ids]of Object.entries(payload.references)){const before=prev[group]||{baseline:[],current:[],loading:false};next[group]={...before,current:ids.map(id=>before.current.find(row=>row.id===id)||{id})}}return next});setFieldGenerations(prev=>Object.fromEntries(Object.keys(fields).map(name=>[name,(prev[name]||0)+1])));editorGenerationRef.current++;markDirty()},
 resume:()=>setRejectedAutosaveState(null),background:flushPendingAutosave
 });
 React$1.useEffect(() => {\n\t\tif (room || isNew || !onAutosave || !item?.id || hasUnsupportedPortableTextMarks || isPublishing || readOnly || isViewing || fieldsLoading) return;`],
 ['rejectedAutosaveState,\n\t\thasSaveConflict,\n\t\troom','rejectedAutosaveState,\n\t\thasSaveConflict,\n\t\trizRecovery.resume,\n\t\troom'],
 ['}), saveError && /* @__PURE__ */ jsx(EditorSaveError, {','}), rizDraftRecoveryNotice(rizRecovery), collection === \"posts\" && !isViewing && React$1.createElement(rizArchiveSync,{key:item?.id||\"new\",postEditor:true,item,refreshToken:String(autosaveCompletionToken)+JSON.stringify(item?.seo)}), saveError && /* @__PURE__ */ jsx(EditorSaveError, {'],
 ['const saveButton = /* @__PURE__ */ jsx(SaveButton, {\n\t\tannounce: false,','const saveButton = /* @__PURE__ */ jsx(SaveButton, {\n\t\t"data-riz-save": "",\n\t\tannounce: false,'],
 ['href: liveViewUrl,\n\t\t\t\t\texternal: true,','href: liveViewUrl,\n\t\t\t\t\t"data-riz-live-view": "",\n\t\t\t\t\texternal: true,'],
 ['const urlPatternValid = !urlPattern || urlPattern.includes("{slug}") && !urlPatternSharesSegment;','const urlPatternValid = urlPattern === collection?.urlPattern || !urlPattern || urlPattern.includes("{slug}") && !urlPatternSharesSegment;'],
 ['value: urlPattern,\n\t\t\t\t\t\t\t\t\t\t\tonChange: (e) => setUrlPattern(e.target.value),','value: urlPattern,\n\t\t\t\t\t\t\t\t\t\t\treadOnly: !isNew && ["homepage","pages","posts","projects","legal","experience","site_settings"].includes(collection?.slug),\n\t\t\t\t\t\t\t\t\t\t\tdescription: !isNew ? "Theme route pattern. Change individual entry URLs in their Slug field; changing route patterns also requires code changes." : void 0,\n\t\t\t\t\t\t\t\t\t\t\tonChange: (e) => setUrlPattern(e.target.value),'],
 ['urlPattern && !urlPattern.includes("{slug}") && /* @__PURE__ */ jsx("p", {','urlPattern !== collection?.urlPattern && urlPattern && !urlPattern.includes("{slug}") && /* @__PURE__ */ jsx("p", {'],
 ['/* @__PURE__ */ jsx(SeoImageField, {\n\t\t\t\tseo,','React$1.createElement("p", {className:"riz-seo-notice"}, "SEO settings on a live entry save directly. They are separate from the body draft and its revisions."),\n\t\t\t/* @__PURE__ */ jsx(SeoImageField, {\n\t\t\t\tseo,'],
 ['/* @__PURE__ */ jsx(CoreUpdateBanner, {}),','rizOwnerGuide(),\n\t\t\tReact$1.createElement(rizDeviceDrafts),\n\t\t\t/* @__PURE__ */ jsx(CoreUpdateBanner, {}),'],
 ['"data-settings-field": "slug",\n\t\tvalue: slug,','"data-settings-field": "slug",\n\t\treadOnly: rizFixedPermalink(collection,item?.slug),\n\t\tdescription: rizPermalinkHelp(collection,slug,item?.slug),\n\t\tvalue: slug,'],
 ['(fieldsLoading ? [] : Object.entries(fields)).map(([name, field]) => {','rizRenderPageEditorFields(collection, item, fieldsLoading ? {} : fields, formData, ([name, field]) => {'],
 ['value: formData[name],','value: pageEditorValue(collection, name, formData[name]),'],
 ['isDocumentTitle: name === documentTitleField,','isDocumentTitle: !["pages", "homepage", "experience", "site_settings"].includes(collection) && name === documentTitleField,'],
 ['const pinEditorBar = !isBelowLg || isViewing;','const pinEditorBar = !isBelowLg || isViewing || ["pages", "homepage", "posts", "experience", "projects", "legal", "site_settings"].includes(collection);'],
 ['"data-emdash-editor-bar": "",','"data-emdash-editor-bar": "",\n\t\t\t"data-riz-writing-editor": ["pages", "homepage", "posts", "experience", "projects", "legal", "site_settings"].includes(collection) ? "" : void 0,'],
 ['icon: /* @__PURE__ */ jsx(GlobeSimpleX, {}),\n\t\t\tclassName: compact ? cn(compactBarButtonClassName, "max-sm:-order-1") : void 0,','icon: /* @__PURE__ */ jsx(GlobeSimpleX, {}),\n\t\t\t"data-riz-unpublish": "",\n\t\t\tclassName: compact ? cn(compactBarButtonClassName, "max-sm:-order-1") : void 0,'],
 ['onDocumentTitleExit: portableTextEditor ? focusDocumentBody : void 0,','onDocumentTitleExit: collection !== "pages" && portableTextEditor ? focusDocumentBody : void 0,'],
 ['onArrowUpAtStart: isDocumentBody && hasDocumentTitle ? focusDocumentTitle : void 0,','onArrowUpAtStart: collection !== "pages" && isDocumentBody && hasDocumentTitle ? focusDocumentTitle : void 0,'],
 ['const [collapsedItems, setCollapsedItems] = React$1.useState(/* @__PURE__ */ new Set());','const [collapsedItems, setCollapsedItems] = React$1.useState(() => id === "field-links" ? new Set(items.map(item => item._key)) : new Set());'],
 ['children: _t({\n\t\t\t\t\tid: "qgF8ew",','children: id === "field-links" ? "Add link" : _t({\n\t\t\t\t\tid: "qgF8ew",'],
 ['children: _t({\n\t\t\t\t\tid: "924qJl",','children: id === "field-links" ? "Add first link" : _t({\n\t\t\t\t\tid: "924qJl",'],
 ['className: "flex items-center gap-2 px-3 py-2 border-b cursor-pointer",\n\t\t\tonClick: onToggleCollapse,','className: "flex items-center gap-2 px-3 py-2 border-b cursor-pointer",\n\t\t\tonClick: pathPrefix === "field-links" ? void 0 : onToggleCollapse,'],
 ['isCollapsed ? /* @__PURE__ */ jsx(CaretNext, { className: "h-4 w-4 text-kumo-subtle shrink-0" }) : /* @__PURE__ */ jsx(CaretDown, { className: "h-4 w-4 text-kumo-subtle shrink-0" }),\n\t\t\t\t/* @__PURE__ */ jsx("span", {\n\t\t\t\t\tclassName: "flex-1 truncate text-base font-medium",\n\t\t\t\t\tchildren: summaryLabel\n\t\t\t\t}),','rizLinkRowToggle(pathPrefix, isCollapsed, onToggleCollapse, summaryLabel),'],
]
if(source.includes(start))for(const[from,to]of [...edits].reverse())original=original.replace(to,from)
const hash=createHash('sha256').update(original).digest('hex')
if(hash!=='65c22d484ac49b8a57918aff26c02bb6380922810e2e5c137153dc1ed2d9566c')throw Error('EmDash editor source changed; review the focused editor adapter before building.')
let prepared=original
for(const[from,to]of edits){if(prepared.split(from).length!==2)throw Error('Editor adapter anchor is missing or ambiguous: '+from.slice(0,90));prepared=prepared.replace(from,to)}
prepared+='\n'+start+'\n'+pageEditorGroups.toString()+'\n'+pageEditorValue.toString()+'\n'+Object.values({...draftRecovery,...editorToolbar,...archiveStatusUI}).map(fn=>fn.toString()).join('\n')+'\n'+String.raw`
function rizFixedPermalink(collection,slug){return ['homepage','site_settings','experience'].includes(collection)||(collection==='pages'&&['about','work','projects','blog','search','saved','404'].includes(slug))}
function rizPermalinkHelp(collection,slug,original){
 const fixed=rizFixedPermalink(collection,original)
 const path=collection==='homepage'||collection==='site_settings'?'/':collection==='experience'?'/work/':collection==='pages'?'/'+slug+'/':'/'+(collection==='posts'?'blog':collection)+'/'+slug+'/'
 return path+(fixed?' · Fixed theme address. Edit its content here.':' · A published URL change creates a permanent redirect when you publish. Use a short, descriptive slug.')
}
function rizOwnerGuide(){
 const h=React$1.createElement
 return h('section',{className:'riz-owner-guide','aria-label':'Blog operating guide'},h('strong',null,'Your blog, from your phone.'),h('p',null,'Writing, publishing, URLs, images, comments and SEO in one private guide. SEO settings on live entries save directly, separately from body drafts.'),h('div',null,h('a',{href:'/admin/guide/'},'Open operating guide'),h('a',{href:'/admin/guide/?audit=1#seo-audit'},'Check published SEO')),h(rizArchiveSync,{}))
}
function rizRenderPageEditorFields(collection,item,fields,values,render){
 const groups=pageEditorGroups(collection,item,fields,values)
 if(!groups)return Object.entries(fields).map(render)
 const h=React$1.createElement
 return groups.map(group=>h(group.disclosure?'details':'section',{
  key:(item?.id||'new')+':'+group.id,className:'riz-page-section','data-riz-page-section':group.id,
  ...(!group.disclosure?{'aria-label':group.label}:{})
 },h(group.disclosure?'summary':'h2',{className:'riz-page-section-title',...(group.disclosure?{'aria-label':group.label+(group.note?', '+group.note:'')}:{})},group.label,group.note&&h('span',{className:'riz-page-section-note'},group.note)),
 group.help&&h('p',{className:'riz-page-help'},group.help),
 h('div',{className:'riz-page-fields'},group.fields.map(render)),
 group.related&&h('a',{className:'riz-page-related',href:group.related.href,target:'_blank',rel:'noopener noreferrer'},group.related.label)))
}
function rizLinkRowToggle(prefix,collapsed,toggle,label){
 const h=React$1.createElement,icon=h(collapsed?CaretNext:CaretDown,{className:'h-4 w-4 text-kumo-subtle shrink-0'}),text=h('span',{className:'flex-1 text-base font-medium'},label)
 return prefix==='field-links'?h('button',{type:'button',className:'riz-link-toggle',onClick:toggle,'aria-expanded':!collapsed,'aria-label':(collapsed?'Edit ':'Close ')+label},icon,text):h(React$1.Fragment,null,icon,text)
}
`+'\n'+end+'\n'
if(prepared!==source){await fs.writeFile(file,prepared);await fs.rm('node_modules/.vite',{recursive:true,force:true});console.log('Prepared the version-checked, focused EmDash editor.')}
