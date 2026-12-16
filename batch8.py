from pathlib import Path
import hashlib,json,re,sqlite3,sys
root=Path(sys.argv[1]);p=Path('public/archive')
def read(f):return json.loads(Path(f).read_text(encoding='utf-8-sig'))
def save(f,v):Path(f).write_text(json.dumps(v,ensure_ascii=False,separators=(',',':')),encoding='utf8')
catalog=read(p/'catalog.json')
db=sqlite3.connect('library.sqlite')
trans=str.maketrans({a:b.split()[0] for a,b in [x.split('\t') for x in Path('TSCharacters.txt').read_text(encoding='utf8').splitlines() if '\t' in x]})
people='- - - - 朱彝尊 - 孙仁孺 施惠 - 孔尚任 梁辰鱼 李玉 汤显祖 高濂 高明 - 关汉卿 王实甫 洪昇 - 舒梦兰 万树 - 晏几道 张炎 顾贞观 朱淑真 晁补之 苏轼 吴文英 柳永 冯惟敏 秦观 李清照 周邦彦 曹贞吉 晏殊 姜夔 辛弃疾 纳兰性德 王沂孙 黄昇 张雨 冯延巳 刘辰翁 周密 刘过 张志聪 王冰次注 张仲景 张仲景 孙思邈'.split()
groups=[]
def drama(lines):
 hits=[k for k,s in enumerate(lines) if len(s)<36 and re.match(r'^[●○《]?(?:[第试续加闰][一二三四五六七八九十百廿]+[出齣折本]|楔子)',s)]
 if j in (6,10,13,14,19):hits=hits[len(hits)//2:]
 if not hits:return [(name,lines)]
 result=[('卷首',lines[:hits[0]])] if hits[0]>2 else []
 for i,h in enumerate(hits):
  t=lines[h].lstrip('●○').translate(trans)
  result.append((t,lines[0 if i==0 and not result else h:hits[i+1] if i+1<len(hits) else None]))
 return result
def medicine(s):
 parts=[]
 for block in s.split('<目录>')[1:]:
  if '<篇名>' not in block:continue
  vol,txt=block.split('<篇名>',1)
  t,_,text=txt.strip().partition('\n')
  text=text.replace('属性：','').replace('\\x','').strip()
  lines=[re.sub(' *\n','',q).strip() for q in re.split(r'\n\s*\n|(?<=[。；]) *\n',text) if q.strip()]
  if lines:parts.append(('　'.join(filter(None,[vol.strip(),t.strip()])),lines))
 return parts
def ci(lines):
 result=[];buf=[];label=name
 for i,s in enumerate(lines):
  ishead=(len(s)<32 and re.match('^【?卷[一二三四五六七八九十上下]|^.{1,8}[巻卷][一二三四五六七八九十上下]',s)) or (j>=22 and len(s)<=16 and not re.search('[。！？、，；：]',s) and i>1 and i+1<len(lines) and len(lines[i+1])>=24)
  if ishead and buf:
   result.append((label,buf));buf=[];label=s.translate(trans)
  buf.append(s)
 if buf:result.append((label,buf))
 return result
for j,x in enumerate(read('sources8.json')):
 if j in (0,1,2,5,8,20,31,39):continue
 f=root/Path(x['path']).name;raw=f.read_bytes()
 assert hashlib.sha1(('blob %s\0'%len(raw)).encode()+raw).hexdigest()==x['sha']
 name=f.stem.split('-')[-1] if j>=47 else f.stem.split('-')[0].translate(trans)
 if j==45:name='蘋洲渔笛谱'
 s=raw.decode('gb18030' if j>=47 else 'utf16' if j==9 else 'utf-8-sig')
 lines=[a.strip() for a in s.splitlines() if a.strip() and not a.strip().startswith(('——vivo','——编排目录'))]
 c=7 if j>=47 else 6 if 6<=j<=19 else 0
 kind='医籍' if c==7 else '戏曲' if c==6 else '词集'
 rows=[]
 for t,para in (medicine(s) if c==7 else drama(lines) if c==6 else ci(lines)):
  buf=[];n=1
  for a in para+['']:
   if buf and (not a or sum(map(len,buf))+len(a)>7200):
    rows.append([t+(' · '+str(n) if n>1 else ''),people[j] if people[j]!='-' else '','\n'.join(buf)]);buf=[];n+=1
   if a:buf.append(a)
 assert rows and all(r[2].strip() for r in rows)
 i=120+len(groups)
 rec=[name,c,len(rows),50]
 if i<len(catalog):assert catalog[i][0]==name;catalog[i]=rec
 else:assert len(catalog)==i;catalog.append(rec)
 db.execute('delete from additions where book=?',(name,))
 db.executemany('insert into additions values(?,?,?,?,?,?)',((name,k,*r,x['sha']) for k,r in enumerate(rows)))
 for k in range(0,len(rows),50):save(p/f'{i}-{k//50}.json',rows[k:k+50])
 save(p/f'index{i}.json',[r[:2] for r in rows])
 groups.append([i,name,kind,people[j],len(rows)])
 print(i,name,len(rows))
db.commit()
save(p/'catalog.json',catalog)
save('batch8.json',groups)
