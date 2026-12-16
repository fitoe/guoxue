from pathlib import Path
import json
out=Path("public/maps")
names={'Han':'东汉','Southern Xiongnu':'南匈奴','Sui Empire':'隋','Koguryo':'高句丽','Göktürks':'突厥','Tang Empire':'唐','Tibetan Empire':'吐蕃','Uyghurs':'回鹘','Nan Chao':'南诏','Parhae':'渤海','Liao':'辽','Song Empire':'北宋','Xixia':'西夏','Ming Chinese Empire':'明'}
for year in [100,600,800,1100,1500]:
 raw=json.loads(Path(f'../../work/year{year}.json').read_bytes())['features']
 features=[]
 for r in raw:
  k=r['properties'].get('NAME')
  if k not in names or year==1100 and k=='Nan Chao':continue
  features.append([names[k],r['geometry']])
 (out/f'{year}.json').write_text(json.dumps(features,ensure_ascii=False,separators=(',',':')),encoding='utf8')
 print(year,[r[0] for r in features])
(out/'NOTICE.txt').write_text('Historical Basemaps, André Ourednik and contributors. https://github.com/aourednik/historical-basemaps. Selected geometries with Chinese names, 2026. Editable map data in this directory is distributed under GPL-3.0. No warranty.',encoding='utf8')
