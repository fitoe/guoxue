module.exports=({page,cat,link,esc,heading,authors,authorLink})=>{
const batch=require('./batch9.json')
const sections=[
 ['lives','人物传记','people'],['places','方志游记','history'],['chronicles','史事评论','history'],['biji','历代笔记','books'],['leisure','生活雅趣','culture'],['thinkers','学术随笔','books'],['critics','诗文评论','channel/0'],['poets','诗人别集','channel/0']
]
const root='/shelves/'
const head=(title,path,label)=>'<div class="gazHead"><h1>'+title+'</h1>'+link(path,label+' →')+'</div>'
const entry=([i,name,g,a,n])=>link('/collection/'+i+'/','<b>'+esc(name)+'</b><small>'+esc(a)+'　'+n+' 段</small>')
const directory=(i,filter)=>require('./public/archive/index'+i+'.json').map(([t],j)=>filter(t,j)?link('/archive/#'+i+'/'+j,esc(t)):'').join('')
const locations='长安 洛阳 开封 金陵 成都 杭州 苏州 扬州 荆州 广州 长沙 泉州 福州 西湖 洞庭湖 泰山 黄山 庐山 峨眉山'.split(' ')
const geo=locations.map(n=>({n,matches:[]}))
for(const i of [171,172,173,174,117,116,118,202]){
 const [book,,count,size]=cat[i]
 for(let start=0;start<count;start+=size){
 const records=require('./public/archive/'+i+'-'+start/size+'.json')
 records.forEach(([t,a,p],j)=>{
 for(const {n,matches} of geo){
 if(!p.includes(n)||matches.filter(x=>x.i===i).length>=3)continue
 const lines=p.split('\n'),k=lines.findIndex(x=>x.length>24&&x.includes(n))
 if(k<0)continue
 const s=lines[k],at=s.indexOf(n),l=Math.max(0,at-42),r=at+80
 matches.push({i,html:link('/archive/#'+i+'/'+(start+j)+'/'+k,'<small>《'+book+'》　'+esc(t)+'</small><p>'+(l?'…':'')+esc(s.slice(l,at))+'<mark>'+n+'</mark>'+esc(s.slice(at+n.length,r))+(r<s.length?'…':'')+'</p>')})
 }
 })
 }
}
const places=geo.map(({n,matches},k)=>{
 if(!matches.length)return ''
 const u='/places/'+k+'/'
 page(u,n+' · 方志摘引','<div class="gaz story">'+head(n,'/places/','方志游记')+'<div class="echo">'+matches.map(x=>x.html).join('')+'</div></div>',-2,n+'见于'+[...new Set(matches.map(x=>'《'+cat[x.i][0]+'》'))].join('、')+'。')
 return link(u,n)
}).join('')
const menu=sections.map(([slug,title,parent])=>{
 const books=batch.filter(r=>r[2]===title),path='/'+slug+'/'
 let extra=''
 if(slug==='places')extra=heading('按地名找原文',link('/routes/','诗路地图 →'))+'<div class="chips">'+places+'</div>'
 if(slug==='lives')extra=heading('传中人物',link('/people/','人物志 →'))+[164,165,169,170].map(i=>'<details><summary>《'+cat[i][0]+'》</summary><div class="chips">'+directory(i,(t,j)=>j>0&&!/[卷·\uE000-\uF8FF{}]/.test(t)&&t.length<10)+'</div></details>').join('')
 if(slug==='poets')extra=heading('作者作品')+'<div class="chips">'+books.filter(r=>authors.includes(r[3])).map(r=>authorLink(r[3])).join('')+'</div>'
 if(slug==='biji'||slug==='leisure'){
 const i=slug==='biji'?202:215
 extra=heading(cat[i][0]+'选读',link('/collection/'+i+'/','全书 →'))+'<div class="chips">'+directory(i,(t,j)=>j>6&&j<24&&t.length<13&&!t.includes('卷'))+'</div>'
 }
 page(path,title+' · 馆藏书目','<div class="gaz">'+head(title,root,'专题书目')+'<div class="eight">'+books.map(entry).join('')+'</div>'+extra+'</div>',-2,title+'。'+books.map(r=>'《'+r[1]+'》').join('').slice(0,105))
 return link(path,'<b>'+title+'</b><small>'+books.length+' 部</small>')
}).join('')
page(root,'专题书目','<div class="gaz">'+head('专题书目','/books/','典籍总目')+'<div class="eight">'+menu+'</div>'+heading('方志地名',link('/places/','方志游记 →'))+'<div class="chips">'+places+'</div>'+heading('传记与笔记')+'<div class="eight">'+[164,165,196,202,203,199,215,216].map(i=>entry(batch[i-164])).join('')+'</div></div>',-2)
}
