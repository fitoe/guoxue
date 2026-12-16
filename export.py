import sqlite3,json,pathlib
from pathlib import Path
d=sqlite3.connect('library.sqlite')
out=Path('public/archive')
out.mkdir(exist_ok=True)
def save(name,data):
 (out/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf8')
catalog=[]
for i,(book,kind,num) in enumerate(d.execute("select book,kind,count(*) from texts where kind!='选本' group by book,kind order by book")):
 c=0 if kind=='诗词' or book in ['元诗选','乐府诗集','全金元词','古诗源'] else 2 if book in '周易 礼记 尚书 春秋公羊传 春秋谷梁传 春秋左传 尔雅 孝经 仪礼 周礼'.split() else 3 if kind=='古文' or book in '全辽文 古文辞类纂 唐宋八大家文钞'.split() else 5
 size=50 if kind=='分段' else 400
 catalog.append([book,c,num,size])
 rows=[];idx=[];page=0
 for title,author,body in d.execute("select title,author,body from texts where book=? and kind!='选本' order by id",(book,)):
  rows.append([title,author,body])
  idx.append([title,author])
  if len(rows)==size:
   save(str(i)+'-'+str(page),rows);page+=1;rows=[]
 if rows:save(str(i)+'-'+str(page),rows)
 save('index'+str(i),idx)
save('catalog',catalog)
