"""Export the locally seeded EmDash database into the empty, isolated D1 preview.
No users, credentials, auth tokens or production secrets are present in this source.
"""
import sqlite3,json
from datetime import datetime,timezone
from pathlib import Path
c=sqlite3.connect('output/cms-seeded.sqlite')
manifest=json.loads(Path('output/content-source-manifest.json').read_text())
for post in manifest:
 c.execute('UPDATE ec_posts SET created_at=?,published_at=?,updated_at=? WHERE slug=?',(datetime.fromisoformat(post['date'].replace('Z','+00:00')).astimezone(timezone.utc).isoformat(timespec='milliseconds').replace('+00:00','Z'),)*3+(post['slug'],))
c.execute("INSERT OR REPLACE INTO options(name,value) VALUES('emdash:setup_complete','true')")
c.commit()
assert c.execute('SELECT COUNT(*) FROM users').fetchone()[0]==0
rows=c.execute("SELECT type,name,tbl_name,sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%'").fetchall()
virtual=[r[1] for r in rows if r[0]=='table' and r[3].startswith('CREATE VIRTUAL')]
shadow=set(t[1] for t in c.execute('PRAGMA table_list') if t[2]=='shadow')
def quote(v):
 if v is None:return 'NULL'
 if isinstance(v,bytes):return "X'"+v.hex()+"'"
 if isinstance(v,(int,float)):return str(v)
 return "'"+str(v).replace("'","''")+"'"
lines=['PRAGMA defer_foreign_keys=ON;']
for kind,name,table,sql in rows:
 if kind=='table' and name not in shadow:lines.append(sql+';')
for kind,name,table,sql in rows:
 if kind!='table' or name in shadow:continue
 cols=[r[1] for r in c.execute('PRAGMA table_info("'+name+'")')]
 for row in c.execute('SELECT * FROM "'+name+'"'):lines.append('INSERT INTO "'+name+'" ('+','.join('"'+n+'"' for n in cols)+') VALUES('+','.join(quote(v) for v in row)+');')
for kind,name,table,sql in rows:
 if kind!='table' and table not in shadow:lines.append(sql+';')
Path('output/cms-import.sql').write_text('\n'.join(lines))
print('Exported',c.execute('SELECT COUNT(*) FROM ec_posts').fetchone()[0],'posts and their schema/history; no users or credentials.')
