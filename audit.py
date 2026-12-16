import hashlib,json,sqlite3
from pathlib import Path
root=Path('public/archive')
def load(path):return json.loads(Path(path).read_text(encoding='utf8'))
db=sqlite3.connect('library.sqlite')
db.execute('create table if not exists concordance(path text primary key,book text,signature blob)')
db.execute('delete from concordance')
def key(path,b,t):
 assert t.strip(),path
 return path,b,hashlib.sha256(t.encode()).digest()
cat=load(root/'catalog.json')
counts={'分段':0,'篇目记录':0,'选本':0,'小说章节':0}
for i,(b,c,n,size) in enumerate(cat):
 idx=load(root/f'index{i}.json')
 assert len(idx)==n
 counts['分段' if size==50 else '篇目记录']+=n
 for k in range(0,n,size):
  rows=load(root/f'{i}-{k//size}.json')
  assert [r[:2] for r in rows]==idx[k:k+size]
  db.executemany('insert into concordance values(?,?,?)',[key(f'/archive/#{i}/{k+j}',b,r[2]) for j,r in enumerate(rows)])
for f,kind in [('books','选本'),('novels','小说章节')]:
 for b in load(f+'.json'):
  counts[kind]+=len(b['rows'])
  db.executemany('insert into concordance values(?,?,?)',[key('/read/'+b['id']+'/'+str(j+1)+'/',b['name'],'\n'.join(r[2])) for j,r in enumerate(b['rows'])])
db.execute('create index if not exists body_digest on concordance(signature)')
n,g=db.execute('select count(*),count(distinct signature) from concordance').fetchone()
db.execute('create view if not exists unique_bodies as select signature,min(path) as representative,count(*) as copies from concordance group by signature')
db.commit()
counts.update({'总记录':n,'正文精确去重后':g,'重收记录':n-g,'重复组':db.execute('select count(*) from unique_bodies where copies>1').fetchone()[0]})
print(counts)
Path('AUDIT.md').write_text('# 馆藏核验\n\n'+'\n'.join(f'- {k} {v:,}' for k,v in counts.items())+'\n\n按线上原文 SHA-256 分组，保留标点、繁简、换行。分段、同文异题和跨书重收不等于独立作品。核对分片、条数、题名、署名与空正文。未与全部原刻本逐篇校勘。\n\n'+ '\n'.join(f'- {i} 《{b}》 {n} '+('段' if s==50 else '条') for i,(b,c,n,s) in enumerate(cat)),encoding='utf8')
