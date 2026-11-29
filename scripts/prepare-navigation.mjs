// Bootstrap only missing theme menus; never overwrite an existing owner menu.
import {defaultMenus} from '../shared/navigation.ts'
import {ulid} from 'emdash'
import fs from 'node:fs/promises'
const labels={primary:'Primary navigation',more:'More options',footer:'Footer links',legal:'Legal links'}
const quote=s=>"'"+s.replaceAll("'","''")+"'"
const sql=['-- Initial navigation for EmDash. Existing names and items are preserved.']
for(const [name,items]of Object.entries(defaultMenus)){
 const id=ulid()
 sql.push(`INSERT INTO _emdash_menus(id,name,label,locale,translation_group) VALUES('${id}','${name}',${quote(labels[name])},'en','${id}') ON CONFLICT DO NOTHING;`)
 for(const [i,item]of items.entries()){
  const itemId=ulid();const target=item.url.startsWith('https:')?"'_blank'":'NULL'
  sql.push(`INSERT INTO _emdash_menu_items(id,menu_id,sort_order,type,custom_url,label,target,locale,translation_group) SELECT '${itemId}','${id}',${i},'custom',${quote(item.url)},${quote(item.label)},${target},'en','${itemId}' WHERE EXISTS(SELECT 1 FROM _emdash_menus WHERE id='${id}');`)
 }
}
await fs.mkdir('output',{recursive:true});await fs.writeFile('output/navigation-bootstrap.sql',sql.join('\n'));console.log('Prepared missing-menu bootstrap in output/navigation-bootstrap.sql. Review before applying to a named DB/environment.')
