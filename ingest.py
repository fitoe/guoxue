import sqlite3,json,re,pathlib,sys
from pathlib import Path
root=Path(sys.argv[1])
db=sqlite3.connect('library.sqlite')
db.executescript('drop table if exists texts; create table texts(id integer primary key,book text,title text,author text,body text,kind text,source text);')
conv=str.maketrans({a:b.split()[0] for a,b in [x.split('\t') for x in Path('TSCharacters.txt').read_text(encoding='utf8').splitlines() if '\t' in x]})
seen=set()
def put(n,t,a,ps,kind,src):
 body='\n'.join(s.strip() for s in ps if s and s.strip())
 if not body:return
 key=(n,a,body)
 if key in seen:return
 seen.add(key)
 db.execute('insert into texts values(null,?,?,?,?,?,?)',(n,t.strip() or n,a.strip(),body,kind,src))
for b in json.load(open('books.json',encoding='utf8')):
 for t,a,ps in b['rows']:put(b['name'],t,a,ps,'选本',b['id'])
for line in open(root/'corpus.ndjson',encoding='utf8'):
 n,t,a,ps=json.loads(line.translate(conv))
 put(n,t,a,ps,'诗词','chinese-poetry')
for f in sorted((root/'core').glob('*.txt')):
 n=f.stem.translate(conv)
 if n=='六朝文':n='全上古三代秦汉三国六朝文'
 if n=='先秦汉魏晋南北朝诗':continue
 lines=[s.strip() for s in f.read_text(encoding='utf-8-sig').replace('\ufeff','').translate(conv).splitlines() if s.strip()]
 a=t='';ps=[];count=0
 def flush():
  global count,ps
  if ps:
   count+=1
   put(n,t or '第'+str(count)+'段',a,ps,'古文' if n in ['全唐文','全上古三代秦汉三国六朝文'] else '分段','core-books')
   ps=[]
 for s in lines:
  if n in ['全唐文','全上古三代秦汉三国六朝文']:
   if s.startswith(('●','☆','○','#')):
    flush()
    if s.startswith(('☆','## ')):a=s.lstrip('☆# ').strip()
    t=s.lstrip('●☆○# ').strip() if s.startswith(('○','### ')) else ''
   elif t:ps.append(s)
   continue
  if s==n and not ps:continue
  if len(s)<48 and (re.match(r'^(## |卷[一二三四五六七八九十百第]|汉书卷|《.+第.+》|第.{1,6}[章节卷])',s) or (n in ['礼记','尚书','仪礼','庄子','荀子','孝经','尔雅','春秋左传','春秋公羊传','春秋谷梁传'] and re.fullmatch('[一-龥]{2,12}',s))):
   if not ps and t:ps.append(t)
   flush();t=s.strip('# ')
  else:
   ps.append(s)
   if sum(map(len,ps))>4200:flush();t=''
 flush()
db.executescript('create index bybook on texts(book,id);create index byauthor on texts(author);create index bytitle on texts(title);')
db.commit()
print(db.execute('select kind,count(*) from texts group by kind').fetchall())
print(db.execute('select book,count(*) from texts where kind!="选本" group by book').fetchall())
