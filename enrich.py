from pathlib import Path
import sqlite3,re,json,collections,zipfile,shutil
base=Path('../../work')
src=base/'extra'
pub=Path('public')
out=pub/'data'
out.mkdir(exist_ok=True)
def raw(f):return f.read_text(encoding='utf-8-sig')
def load(f):return json.loads(raw(f))
def dump(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'))
def save(name,x): (out/(name+'.json')).write_text(dump(x),encoding='utf8')
conv=str.maketrans({a:b.split()[0] for a,b in [x.split('\t') for x in raw(Path('TSCharacters.txt')).splitlines() if '\t' in x]})
db=sqlite3.connect('library.sqlite')
db.execute('create table if not exists supplement(kind text,k text,value text,primary key(kind,k))')
def record(k,v):db.execute('insert or replace into supplement values(?,?,?)',(k,'data',dump(v)))
cat=load(pub/'archive/catalog.json')[:41]
hist='史记 汉书 后汉书 三国志 晋书 宋书 南齐书 梁书 陈书 魏书 北齐书 周书 隋书 南史 北史 旧唐书 新唐书 旧五代史 新五代史 宋史 辽史 金史 元史 明史 资治通鉴'.split()
save('history',hist)
for f in sorted(src.glob('*.txt')):
 name=f.stem.translate(conv)
 if name in ['康熙字典','说文解字','rhyme'] or name in [x[0] for x in cat]:continue
 assert name in hist+['山海经','搜神记','天工开物','九章算术','梦溪笔谈','孙子'],name
 data=[];title='卷首';ps=[];length=0;num=0
 def flush():
  global length,ps,num
  if ps:
   num+=1
   data.append([title+(' · '+str(num) if num>1 else ''),'','\n'.join(ps)])
   length=0;ps=[]
 for line in raw(f).translate(conv).splitlines():
  s=line.strip()
  if not s:continue
  if len(s)<65 and re.match(r'^(## |.{0,6}卷[一二三四五六七八九十百第]|第.{1,6}[章节卷]|[东南西北中]山经|海[外内].经)',s):
   if not ps and title!='卷首' and not num:ps.append(title)
   flush();title=s.strip('# ');num=0
  else:
   if length>6500:flush()
   ps.append(s);length+=len(s)
 flush()
 k=len(cat)
 record(name,data)
 cat.append([name,5 if name in hist or name=='孙子' else 7,len(data),50])
 for j in range(0,len(data),50):save('../archive/'+str(k)+'-'+str(j//50),data[j:j+50])
 save('../archive/index'+str(k),[r[:2] for r in data])
assert set(hist)<=set(x[0] for x in cat)
save('../archive/catalog',cat)
print('books',len(cat))
def shards(name,rows,count=128):
 groups=[{} for _ in range(count)]
 for x,v in rows.items():groups[ord(x[0])%count][x]=v
 for i,g in enumerate(groups):save(name+str(i),g)
 print(name,len(rows))
 record(name,rows)
idioms={r['word']:[r['pinyin'],r['explanation'],r.get('derivation',''),r.get('example','')] for r in load(src/'idiom.json') if r['word']}
shards('idiom',idioms)
save('idioms',list(idioms))
chars=collections.defaultdict(dict)
for r in load(src/'word.json'):
 chars[r['word']]['汉字']=[r.get(k,'') for k in ['pinyin','radicals','strokes','explanation']]
for k,v in load(src/'Word_Explain.json').items():chars[k]['文言']=v
for f in ['康熙字典','說文解字']:
 text=raw(src/(f+'.txt'))
 for row in re.split(r'(?m)(?=^\S\t)',text)[1:]:
  x=row[0]
  for key in {x,x.translate(conv)}:
   chars[key][f+(' · '+x if key!=x else '')]=row[:6000].strip()
shards('han',chars)
for file in ['Pingshui_Rhyme','Cilin_Rhyme','xiehouyu']:save(file,load(src/(file+'.json')))
events=collections.defaultdict(list)
for r in load(src/'history.json'):
 if re.fullmatch(r'-?\d+',str(r['year'])) and int(r['year'])<=1911 and len(r['data'])<155:events[str(int(r['month']))+'-'+str(int(r['day']))].append([r['year'],r['type'],r['data']])
save('events',events);print('dates',len(events))
s=raw(base/'era.js')
v=''.join(re.findall("'([^']+)'",s[s.index("'-2069,"):s.index('this.JNB = s')])).split(',')
assert len(v)%7==0,len(v)
save('eras',[v[i:i+7] for i in range(0,len(v),7) if -840<=int(v[i])<=1911])
bios={}
z=zipfile.ZipFile(base/'poetry.zip')
for f in z.namelist():
 if '/全唐诗/authors.' in f or 'nantang/authors.json' in f:
  for obj in json.loads(z.read(f).decode().translate(conv)):
   if obj.get('desc') and '□' not in obj['name']:bios[obj['name']]=obj['desc']
shards('bio',bios)
save('people',list(bios))
db.commit()

