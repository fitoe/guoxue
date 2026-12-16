import sqlite3,json,pathlib
from pathlib import Path
d=sqlite3.connect('library.sqlite')
assert d.execute('pragma integrity_check').fetchone()==('ok',)
def load(n):return json.loads((Path('dist/archive')/(str(n)+'.json')).read_text(encoding='utf8'))
n=0
for i,(name,c,count,size) in enumerate(load('catalog')):
 idx=load('index'+str(i))
 assert len(idx)==count
 for j in range(0,count,size):
  data=load(str(i)+'-'+str(j//size))
  assert [r[:2] for r in data]==idx[j:j+size]
  assert all(r[2] for r in data)
  if i<41:n+=len(data)
assert n==d.execute('select count(*) from texts where kind!="选本"').fetchone()[0]
print(n,d.execute('select count(distinct book),count(*) from texts').fetchone())
novels=json.loads(Path('novels.json').read_text(encoding='utf8'))
for b in novels:
 rows=d.execute('select title,body from novels where book_id=? order by chapter',(b['id'],)).fetchall()
 data=json.loads(Path('dist',b['id']+'.json').read_text(encoding='utf8'))
 assert rows==[(title,'\n'.join(ps)) for title,ps,*_ in data]
 for i,(t,p) in enumerate(rows,1):
  page=Path('dist/read',b['id'],str(i),'index.html').read_text(encoding='utf8')
  assert '<h1>'+t+'</h1>' in page
print('novels',len(novels),sum(len(b['rows']) for b in novels))
