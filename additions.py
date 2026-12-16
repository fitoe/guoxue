"""Append verified public-domain text transcriptions without moving existing archive IDs."""
from pathlib import Path
import sqlite3,json,hashlib,re,sys
root=Path(sys.argv[1])
p=Path('public/archive')
def load(f):return json.loads(Path(f).read_text(encoding='utf-8-sig'))
def save(f,v):Path(f).write_text(json.dumps(v,ensure_ascii=False,separators=(',',':')),encoding='utf8')
cat=load(p/'catalog.json')
assert len(cat)>=87
db=sqlite3.connect('library.sqlite')
db.execute('create table if not exists additions(book text,num integer,title text,author text,body text,sha text,primary key(book,num))')
conv=str.maketrans({a:b.split()[0] for a,b in [x.split('\t') for x in Path('TSCharacters.txt').read_text(encoding='utf8').splitlines() if '\t' in x]})
names='全元散曲 昭明文选 全唐五代词 东雅堂昌黎集注 柳河东集 东坡全集 临川集 嘉祐集 文忠集 栾城集 元丰类稿 聊斋志异 阅微草堂笔记 世说新语 太平广记 酉阳杂俎 喻世明言 警世通言 醒世恒言 初刻拍案惊奇 二刻拍案惊奇 全元曲杂剧 茶经 园冶 文心雕龙 人间词话 道德经 韩非子 本草纲目 神农本草经 徐霞客游记 水经注 洛阳名园记 大唐西域记 颜氏家训'.split()
authors='- 萧统 - 韩愈 柳宗元 苏轼 王安石 苏洵 欧阳修 苏辙 曾巩 蒲松龄 纪昀 刘义庆 李昉等 段成式 冯梦龙 冯梦龙 冯梦龙 凌濛初 凌濛初 - 陆羽 计成 刘勰 王国维 老子 韩非 李时珍 佚名 徐弘祖 郦道元 李格非 玄奘 颜之推'.split()
manifest=load('additions.json')
assert len(names)==len(authors)==len(manifest)
for j,(name,author,x) in enumerate(zip(names,authors,manifest)):
 if j in (2,33):continue
 if author=='-':author=''
 raw=(root/Path(x['path']).name).read_bytes()
 assert hashlib.sha1(('blob %s\0'%len(raw)).encode()+raw).hexdigest()==x['sha']
 lines=[s.strip() for s in raw.decode('utf-8-sig').splitlines() if s.strip()]
 c=0 if j==0 else 3 if j<11 or j in (24,25) else 6 if j<22 else 5 if j in (26,27,30,31) else 4 if j==34 else 7
 rows=[];buf=[];title=name;part=1
 def flush():
  global buf,part
  if not buf:return
  rows.append([title+(' · '+str(part) if part>1 else ''),author,'\n'.join(buf)])
  part+=1;buf=[]
 for n,s in enumerate(lines):
  t=s.translate(conv)
  heading=len(t)<54 and (re.search(r'^(?:[☆★◇]|[●○]?\s*第[零一二三四五六七八九十百千〇两廿0-9]+[章回卷]|[●○]?[前后续]?[集編]?[卷巻][之第上下中一二三四五六七八九十百0-9]|.{2,12}[巻卷][一二三四五六七八九十百]+$|[一二三四五六七八九十]之.|.{2,8}第[一二三四五六七八九十]+$)',t) or (j==1 and '〈' in t and '〉' in t) or (j==11 and re.fullmatch('[一-龥]{2,9}',t) and n>70) or (j==25 and re.fullmatch('[一二三四五六七八九十]+',t)))
  if heading and (len(''.join(buf))>150 or j in [0,21,25,26] and len(buf)>1):
   flush();title=t.lstrip('●☆★◇○ ').strip() or name;part=1
  if sum(map(len,buf))+len(s)>6500 and buf:flush()
  buf.append(s)
 flush()
 assert ''.join(lines)==''.join(r[2].replace('\n','') for r in rows)
 i=next((a for a,b in enumerate(cat) if b[0]==name),len(cat))
 record=[name,c,len(rows),50]
 if i<len(cat):
  assert cat[i]==record and i>=87
  assert load(p/f'index{i}.json')==[r[:2] for r in rows]
 else:cat.append(record)
 db.executemany('insert or replace into additions values(?,?,?,?,?,?)',((name,k,*r,x['sha']) for k,r in enumerate(rows)))
 for k in range(0,len(rows),50):save(p/f'{i}-{k//50}.json',rows[k:k+50])
 save(p/f'index{i}.json',[r[:2] for r in rows])
 print(i,name,len(rows))
db.commit()
save(p/'catalog.json',cat)
