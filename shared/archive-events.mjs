export const archiveCollections=new Set(['posts','homepage','pages','projects','experience','legal','site_settings'])
export function shouldSyncPublished(event,kind){
 if(!archiveCollections.has(event.collection))return false
 if(kind==='delete'||kind==='unpublish')return true
 const content=event.content
 if(content?.status!=='published')return false
 if(kind==='save'&&content.draftRevisionId&&content.draftRevisionId!==content.liveRevisionId)return false
 return true
}
