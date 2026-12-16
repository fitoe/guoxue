module.exports=({page,cat,books,link,esc,book,heading})=>{
const collection=i=>'/collection/'+i+'/'
const seq=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a)
const batch=require('./batch8.json')
const ids=kind=>batch.filter(x=>x[2]===kind).map(x=>x[0])
const groups=[
 ['经','易书诗礼，春秋传注',[
 ['易类',[19,'yi']],['书类',[26,'shu']],['诗类',['shi']],['礼类',[3,20,36,'li']],['春秋类',[29,30,31,'chun']],['孝经类',[23]],['四书类',['lunyu','mengzi','daxue','zhongyong']],['小学与蒙学',[25,'sanzijing-traditional','qianziwen','baijiaxing','zhuzijiaxun','dizigui']]]],
 ['史','历代纪传，山川舆地',[
 ['正史类',require('./public/data/history.json').slice(0,24).map(n=>cat.findIndex(r=>r[0]===n))],['编年类',[62]],['地理与游记',[52,116,117,118]]]],
 ['子','诸子百家，方技博物',[
 ['儒家',[40,119]],['道家',[112,27,12,28]],['法家',[37,113]],['墨家',[22]],['兵家',[49]],['杂家与政论',[1,18,32,35]],['算学与工艺',[41,48,109]],['医家',[114,115,...ids('医籍')]],['茶事',[108]],['笔记志怪',[53,59,97,98,99,100,101]],['章回与话本',[...seq(102,106),...books.filter(b=>b.c===6).map(b=>b.id)]]]],
 ['集','诗文别集，词曲评点',[
 ['楚辞类',['chu']],['唐宋八大家别集',seq(89,96)],['诗文总集',[88,2,5,6,7,8,10,14,15,21,24,'tang','wen']],['诗家别集',[33]],['词集',[9,11,13,38,39,'song',...ids('词集')]],['诗文评',[110,111]],['散曲与杂剧',[4,87,107]],['戏曲与传奇',ids('戏曲')],['历代诗文',seq(68,86)]]]
]
const more=require('./batch9.json')
for(const [index,labels] of [[1,['人物传记','方志游记','史事评论']],[2,['历代笔记','生活雅趣','学术随笔']],[3,['诗文评论','诗人别集']]]){
 for(const label of labels)groups[index][2].push([label,more.filter(r=>r[2]===label).map(r=>r[0])])
}
const seen=new Set()
function entry(i){
 if(seen.has(i))throw Error('Repeated '+i)
 seen.add(i)
 if(typeof i==='string'){
 const b=books.find(b=>b.id===i)
 return link(book(b),b.name+(b.desc==='选读'?'<small>选读</small>':''))
 }
 return link(collection(i),cat[i][0])
}
const intro=(t,u,l)=>'<div class="gazHead"><h1>'+t+'</h1>'+link(u,l+' →')+'</div>'
const listing=groups.map(([name,sub,rows],i)=>{
 const path='/sibu/'+i+'/'
 const content=rows.map(([t,ids])=>'<div class="gazRow"><h2>'+t+'</h2><div>'+ids.map(entry).join('')+'</div></div>').join('')
 page(path,name+'部书目','<div class="gaz">'+intro(name+'部','/sibu/','经史子集')+content+'</div>',-2,name+'部书目。'+sub+'。'+rows.map(([t])=>t).join('、')+'。')
 return link(path,'<strong>'+name+'</strong><span>'+sub+'</span><small>'+rows.reduce((n,r)=>n+r[1].length,0)+' 种</small>')
}).join('')
if(seen.size!==cat.length+books.length)throw Error('Missing '+cat.map((r,i)=>seen.has(i)?'':r[0]).join(''))
page('/sibu/','经史子集','<div class="gaz">'+intro('经史子集','/books/','典籍总目')+'<div class="sibu">'+listing+'</div>'+heading('唐宋八大家')+'<div class="eight">'+seq(89,96).map((n,i)=>link(collection(n),'<b>'+['韩愈','柳宗元','苏轼','王安石','苏洵','欧阳修','苏辙','曾巩'][i]+'</b>《'+cat[n][0]+'》')).join('')+'</div></div>',-2,'循四部分类浏览典籍，兼收章回小说、戏曲与蒙学。')
const refs=[
 ['庄周梦蝶',27,1,'庄周梦为胡蝶','庄生晓梦'],['鹏程万里',27,0,'鹏之徙','大鹏'],['庖丁解牛',27,2,'庖丁为文惠君','庖丁'],['相濡以沫',27,5,'相濡以沫','相濡'],['三顾茅庐',0,77,'三顾臣','三顾'],['完璧归赵',16,133,'完璧归赵','完璧'],['负荆请罪',16,133,'肉袒负荆','负荆'],['破釜沉舟',16,15,'破釜甑','破釜']
]
refs.push(...require('./allusions8.json'))
require('fs').writeFileSync('dist/allusions.json',JSON.stringify(refs.map(x=>x[0])))
const quotes=refs.map(()=>[])
for(const i of [8,24]){
 const [,,n,size]=cat[i]
 for(let k=0;k<n;k+=size){
 const rows=JSON.parse(require('fs').readFileSync('./public/archive/'+i+'-'+k/size+'.json'))
 rows.forEach(([t,a,p],j)=>refs.forEach(([,,,,key],r)=>{
 if(quotes[r].length>=4||!p.includes(key))return
 const line=p.split('\n').find(s=>s.includes(key))
 if(line.length<=60)quotes[r].push(link('/archive/#'+i+'/'+(k+j),'<span>'+esc(line)+'</span><small>'+esc(a+'《'+t+'》')+'</small>'))
 }))
 }
}
const routes=[
 ['ci','历代词集','词集',[[9,'全宋词'],[11,'全金元词'],[13,'南唐词'],[38,'纳兰性德'],[39,'花间集']]],
 ['xiqu','古典戏曲','戏曲',[[87,'全元散曲'],[107,'全元曲杂剧']]],
 ['yiji','中医古籍','医籍',[[114,'本草纲目'],[115,'神农本草经']]]
]
for(const [slug,title,kind,old] of routes){
 const volumes=batch.filter(x=>x[2]===kind).concat(old)
 const links=volumes.map(([i,name,,a])=>link(collection(i),'<b>'+name+'</b><small>'+(a&&a!=='-'?a+'　':'')+cat[i][2]+(cat[i][3]===50?' 段':' 条')+'</small>')).join('')
 const introText=kind==='医籍'?'<p>古籍文献仅供研究，不作诊疗依据。</p>':''
 page('/'+slug+'/',title,'<div class="gaz">'+intro(title,'经史子集','/sibu/')+introText+'<div class="eight">'+links+'</div></div>',-2,title+'。'+volumes.map(x=>'《'+x[1]+'》').join('').slice(0,120))
}
const items=refs.map(([word,i,j,key],n)=>{
 const [title,,body]=require('./public/archive/'+i+'-'+Math.floor(j/50)+'.json')[j%50]
 const paragraphs=body.split('\n'),line=paragraphs.findIndex(x=>x.includes(key))
 if(line<0)throw Error(key)
 const src=paragraphs[line],at=src.indexOf(key),left=Math.max(0,at-65),right=at+115
 const fragment=(left?'…':'')+src.slice(left,right)+(right<src.length?'…':'')
 const [sound,meaning]=require('./public/data/idiom'+word.codePointAt(0)%128+'.json')[word]
 const path='/diangu/'+n+'/'
 const more=n===0?link('/read/tang/179/','<span>庄生晓梦迷蝴蝶，望帝春心托杜鹃。</span><small>李商隐《锦瑟》</small>'):''
 page(path,word+' · 释义与出处','<div class="gaz story">'+intro(word,'/diangu/','中华典故')+'<small>'+esc(sound)+'</small><p>'+esc(meaning)+'</p><blockquote>'+esc(fragment)+link('/archive/#'+i+'/'+j+'/'+line,'《'+cat[i][0]+'》'+esc(title)+' →')+'</blockquote>'+(more||quotes[n].length?heading('相关诗句'):'')+'<div class="echo">'+more+quotes[n].join('')+'</div></div>',-2,word+'。'+meaning)
 return link(path,'<b>'+word+'</b>《'+cat[i][0]+'》')
}).join('')
page('/diangu/','中华典故','<div class="gaz">'+intro('中华典故','/lex/','汉字与成语')+'<div class="eight">'+items+'</div></div>',-2)
}
