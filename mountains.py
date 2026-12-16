from pathlib import Path
import json
base=Path('public/archive')
def load(f):return json.loads((base/f).read_text(encoding='utf8'))
def save(f,x):(base/f).write_text(json.dumps(x,ensure_ascii=False,separators=(',',':')),encoding='utf8')
rows=load('52-0.json')
chapters=[]
for i,r in enumerate(rows):
 for j,s in enumerate(r[2].splitlines()):
  if s.startswith('《') and s.endswith('经》') and len(s)<12:chapters.append([s[1:-1],i,j])
 r[0]=['南山经至西山经','西山经续至北山经','北山经续至中山经','中山经续','海外南经至大荒南经','大荒西经至海内经'][i]
save('52-0.json',rows)
save('index52.json',[r[:2] for r in rows])
save('../data/mountains.json',chapters)
p=Path('public/app.js')
s=p.read_text().replace("const [i,num]=location.hash.slice(1).split('/')","const [i,num,line]=location.hash.slice(1).split('/')")
s=s.replace("   const data=offset?", "   const data=offset?")
s=s.replace("   rows.forEach(([t,a,p],n)=>box.append", """   if(name==='山海经'){
    const links=el('div','','chips')
    for(const [chapter,seg,para] of await get('/data/mountains.json')){
     const a=el('a',chapter);a.href=route(i,seg)+'/'+para;links.append(a)
    }
    box.append(links)
   }
   rows.forEach(([t,a,p],n)=>box.append""")
s=s.replace("  reader(route(i,j),t,name+' '+a)","""  reader(route(i,j),t,name+' '+a)
  if(line!==undefined&&name==='山海经')requestAnimationFrame(()=>requestAnimationFrame(()=>$('.text')?.children[+line]?.scrollIntoView()))""")
p.write_text(s)
p=Path('public/hub.js')
s=p.read_text().replace(" const s=pick(['李白','杜甫','苏轼'])"," const s=pick(['李白','杜甫','苏轼'])")
s=s.replace("const select=pick(list)","const select=pick(list)")
s=s.replace("const valid=pool.filter(s=>s.startsWith(answer)&&!used.has(s))","const valid=pool.filter(s=>s.startsWith(answer)&&!used.has(s))")
p.write_text(s)
print(len(chapters))
