from pathlib import Path
import re,json,sqlite3,sys
root=Path(sys.argv[1])
conv=str.maketrans({a:b.split()[0] for a,b in [x.split('\t') for x in Path('TSCharacters.txt').read_text(encoding='utf8').splitlines() if '\t' in x]})
def numeral(n):
 d='零一二三四五六七八九'
 if n>=100:return '一百'+(('零' if n<110 else '一' if n<120 else '')+numeral(n-100) if n>100 else '')
 if n<10:return d[n]
 return (d[n//10] if n>=20 else '')+'十'+(d[n%10] if n%10 else '')
books=[]
for name,id,a,num in [('三國演義','sanguo','罗贯中',120),('水滸傳','shuihu','施耐庵',120),('西遊記','xiyou','吴承恩',100),('紅樓夢','honglou','曹雪芹、高鹗',120),('儒林外史','rulin','吴敬梓',55),('封神演義','fengshen','许仲琳',100),('镜花缘','jinghua','李汝珍',100),('东周列国志','dongzhou','冯梦龙、蔡元放',108)]:
 s=(root/(name+'.txt')).read_text(encoding='utf-8-sig')
 if id=='xiyou':
  extra=(root/'xy16.html').read_text(encoding='utf8').split('第四十五回')[1].split('第四十六回')[0]
  s=s.replace('第四十六回','第四十五回'+extra+'\n第四十六回')
 s=s.translate(conv).replace('第八十四 回','第八十四回 ')
 rows=[]
 for x in s.splitlines():
  x=x.strip().strip('\ufeff').strip()
  if not x:continue
  if re.match(r'^第[一二三四五六七八九十百零〇两]+回',x) and len(x)<29 and '回中既' not in x:
   rows.append([x,a,[]])
  elif rows:rows[-1][2].append(x)
 rows=rows[-num:]
 print(name,len(rows),min([len(''.join(r[2])) for r in rows] or [0]),[(i,r[0][:10]) for i,r in enumerate(rows,1) if not r[0].startswith('第'+numeral(i)+'回')][:12])
 assert len(rows)==num
 for i,(title,author,ps) in enumerate(rows,1):
  assert title.replace('百零','百').startswith('第'+numeral(i).replace('百零','百')+'回') and len(''.join(ps))>1800,(id,title)
 books.append(dict(name=name.translate(conv),id=id,c=6,desc=a,rows=rows))
Path('novels.json').write_text(json.dumps(books,ensure_ascii=False),encoding='utf8')

with sqlite3.connect('library.sqlite') as d:
 d.execute('create table if not exists novels(book_id text, book text, chapter integer, title text,author text,body text,source text,primary key(book_id,chapter))')
 for b in books:
  for i,(t,a,ps) in enumerate(b['rows'],1):
   d.execute('insert or replace into novels values(?,?,?,?,?,?,?)',(b['id'],b['name'],i,t,a,'\n'.join(ps),'GuWen' if b['id']=='xiyou' and i==45 else 'core-books'))
 print(d.execute('select count(*),sum(length(body)) from novels').fetchone())
