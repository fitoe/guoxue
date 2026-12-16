from pathlib import Path
import zipfile,json,collections,re
work=Path('../../work')
z=zipfile.ZipFile(work/'glyphs.zip')
prefix=z.namelist()[0]
d=Path('public/data')
index={}
for e in json.loads(z.read(prefix+'index.json'))['entries']:
 c=e['char']
 for f in e['evolution']:
  path=f.get('sourceSvgPath')
  if path and f['sourceStatus']=='available':
   content=z.read(prefix+path).decode()
   if re.search(r'<(script|image|foreignObject|use|a\b)|on\w+=|href=',content,re.I):continue
   index.setdefault(c,[]).append([f['name'],content])
for i in range(32):
 (d/f'glyph{i}.json').write_text(json.dumps({k:v for k,v in index.items() if ord(k)%32==i},ensure_ascii=False),encoding='utf8')
print('glyphs',len(index))
idioms=set(json.loads((d/'idioms.json').read_text(encoding='utf8')))
syn=collections.defaultdict(dict)
for s in (work/'同义.txt').read_text(encoding='utf8').splitlines():
 t=s.split()
 if not t or not t[0].endswith('='):continue
 w=[k for k in t[1:] if k in idioms]
 for k in w:
  if len(w)>1 and len(w)<=10:syn[k].setdefault('近义参照',list(dict.fromkeys(a for a in w if a!=k))[:4])
for s in (work/'反义.txt').read_text(encoding='utf8').splitlines():
 w=re.split('[-—]+',s.strip())
 if len(w)==2 and all(x in idioms for x in w):
  for i in range(2):syn[w[i]]['反义参照']=[w[1-i]]
(d/'relation.json').write_text(json.dumps(syn,ensure_ascii=False),encoding='utf8')
print('syn',len(syn))
