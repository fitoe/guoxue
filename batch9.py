from pathlib import Path
import json,sqlite3,hashlib,re,sys
root=Path(sys.argv[1])
archive=Path('public/archive')
def read(p):return json.loads(Path(p).read_text(encoding='utf-8-sig'))
def save(p,x):Path(p).write_text(json.dumps(x,ensure_ascii=False,separators=(',',':')),encoding='utf8')
db=sqlite3.connect('library.sqlite')
cat=read(archive/'catalog.json')
conv=str.maketrans({a:b.split()[0] for a,b in [x.split('\t') for x in Path('TSCharacters.txt').read_text(encoding='utf8').splitlines() if '\t' in x]})
writers={6:'旧题刘向',8:'常璩',9:'杨衒之',15:'张华',16:'刘向编',18:'',19:'赵晔',20:'吴兢',21:'刘向',26:'章学诚',29:'袁枢',39:'张岱',40:'沈复',46:'张潮辑',48:'钱泳',54:'鲍山',56:'朱熹、吕祖谦',59:'董仲舒',61:'张载',62:'顾炎武',63:'袁黄',66:'陆贾'}
writers.update(enumerate('李白 杜甫 王维 李商隐 孟浩然 陶渊明 白居易 鱼玄机 杜牧 高适 岑参 王勃 刘禹锡 孟郊 韦应物 曹植 薛涛、李冶'.split(),73))
batch=[]
for j,x in enumerate(read('sources9.json')):
 if j in (2,73):continue
 path=root/Path(x['path']).name
 b=path.read_bytes()
 assert hashlib.sha1(('blob %d\0'%len(b)).encode()+b).hexdigest()==x['sha']
 for enc in ['utf-8-sig','gb18030','utf16']:
  try:s=b.decode(enc);break
  except UnicodeError:pass
 else:raise ValueError(path)
 assert '\x00' not in s
 words=path.stem.split('-')
 name=words[0].strip().translate(conv)
 author=writers.get(j,words[-1].translate(conv) if len(words)>=3 else '')
 if j==39:s=s[s.index('目錄'):]
 if j==77:s=s[:s.rfind('\n',0,s.index('出版社'))]
 s=re.sub(r'https?://[A-Za-z0-9_./?&=#%:+~-]+','',s)
 lines=[v.strip() for v in s.splitlines() if v.strip()]
 assert lines and not any(n==name for n,*_ in cat[:164])
 rows=[];chunk=[];size=0;part=1;title=name
 def flush():
  global size,part,chunk
  if chunk:
   rows.append([title+(' · '+str(part) if part>1 else ''),author,'\n'.join(chunk)])
   chunk=[];size=0;part+=1
 for k,line in enumerate(lines):
  t=line.translate(conv)
  head=len(t)<48 and (re.match(r'^[●○△◎☆◇■]|^《.{1,16}》$|^.{0,11}[卷巻][第之上中下一二三四五六七八九十百〇0-9]|^第.{1,7}[篇章卷回]',t) or (j in (6,7,39,52,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89) and 1<len(t)<=14 and not re.search('[，。、：；！？]',t) and k+1<len(lines) and len(lines[k+1])>=24))
  if head and (size>=160 or j in (0,1,6,7) and size>55):
   flush();title=t.strip('●○△◎☆◇■ ') or name;part=1
  elif size>=6100:flush()
  chunk.append(line);size+=len(line)
 flush()
 assert sum(len(r[2].replace('\n','')) for r in rows)==sum(map(len,lines))
 i=164+len(batch)
 c=5 if j<30 or 56<=j<67 else 7 if 52<=j<56 else 3 if j<73 else 0
 record=[name,c,len(rows),50]
 if i<len(cat):assert cat[i][0]==name;cat[i]=record
 else:assert len(cat)==i;cat.append(record)
 db.execute('delete from additions where book=?',(name,))
 db.executemany('insert into additions values(?,?,?,?,?,?)',((name,k,*r,x['sha']) for k,r in enumerate(rows)))
 for k in range(0,len(rows),50):save(archive/f'{i}-{k//50}.json',rows[k:k+50])
 save(archive/f'index{i}.json',[r[:2] for r in rows])
 batch.append([i,name,x['group'],author,len(rows)])
db.commit()
save(archive/'catalog.json',cat)
save('batch9.json',batch)
print(len(batch),sum(x[4] for x in batch),sum(x[2] for x in cat))
