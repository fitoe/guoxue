from pathlib import Path
import sqlite3,json,csv,re,collections
p=Path('public/archive')
def write(path,data):path.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf8')
cat=json.loads((p/'catalog.json').read_text(encoding='utf8'))[:68]
db=sqlite3.connect('library.sqlite')
db.execute('create table if not exists dynasty(period text,num integer,title text,author text,body text,primary key(period,num))')
order='先秦 秦 汉 魏晋 魏晋末南北朝初 南北朝 隋 隋末唐初 唐末宋初 宋末金初 辽 金 金末元初 宋末元初 元 元末明初 明 明末清初 清'.split()
for name in order:
 rows=[];seen=set()
 for f in sorted(Path('../../work/dynasty').glob('*.csv')):
  if f.stem.split('_')[0]!=name:continue
  data=csv.reader(open(f,encoding='utf-8-sig'))
  next(data)
  for t,d,a,s in data:
   if not s.strip() or (a,s) in seen:continue
   seen.add((a,s))
   rows.append([t,a,re.sub(r'([。！？])(?=[^”」\n])',r'\1\n',s)])
 if not rows:continue
 i=len(cat)
 cat.append([name+'诗文',0,len(rows),400])
 for j in range(0,len(rows),400):write(p/(str(i)+'-'+str(j//400)+'.json'),rows[j:j+400])
 write(p/('index'+str(i)+'.json'),[r[:2] for r in rows])
 db.executemany('insert or replace into dynasty values(?,?,?,?,?)',((name,i,*r) for i,r in enumerate(rows)))
 print(name,len(rows))
db.commit()
write(p/'catalog.json',cat)
print(len(cat),sum(x[2] for x in cat[68:]))
