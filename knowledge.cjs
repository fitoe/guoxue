module.exports=({page,cat,link,esc,heading,books})=>{
 const head=(t,l,u)=>'<div class="gazHead"><h1>'+t+'</h1>'+link(u,l+' →')+'</div>'
 const subjects=[
 ['官职品级',16,'太史公 丞相 御史大夫'],['科举教育',55,'进士 明经 国子监'],['地名区划',17,'郡国 刺史 太守'],['姓氏家族',16,'氏 姓 宗族'],['避讳谥号',36,'讳 谥'],['天文历法',16,'太初 日食 闰月'],['礼仪制度',36,'冠礼 丧礼 祭礼'],['古代服饰',36,'深衣 冕服 衣冠'],['建筑园林',109,'屋 亭 廊'],['货币物价',16,'半两 五铢 钱'],
 ['琴',59,'古琴 琴'],['棋',59,'围棋 棋'],['书',59,'书法 篆书'],['画',59,'画家 画山水 画'],['茶',108,'茶之 茶'],['香',59,'沉香 龙脑 香'],['花',118,'牡丹 花'],['酒',59,'酿酒 饮酒 酒']
 ]
 const extras=['/music/','','/arts/','/arts/','/collection/108/','','/collection/118/','/verse/']
 const tiles=subjects.map(([label,id,terms],i)=>{
 const [name,,count,size]=cat[id],links=[],seen=new Set()
 for(const term of terms.split(' ')){
 let added=0
 for(let k=0;k<count&&added<4;k+=size){
 const rows=require('./public/archive/'+id+'-'+k/size+'.json')
 for(let j=0;j<rows.length&&added<4;j++){
 const [t,a,p]=rows[j],lines=p.split('\n')
 const n=lines.findIndex(x=>x.length>=18&&x.includes(term))
 if(n<0||seen.has(lines[n]))continue
 const s=lines[n],at=s.indexOf(term),l=Math.max(0,at-55),r=Math.min(s.length,at+95)
 seen.add(s);added++
 links.push(link('/archive/#'+id+'/'+(k+j)+'/'+n,'<small>《'+name+'》'+esc(t)+'</small><p>'+(l?'…':'')+esc(s.slice(l,at))+'<mark>'+term+'</mark>'+esc(s.slice(at+term.length,r))+(r<s.length?'…':'')+'</p>'))
 }
 }
 }
 if(!links.length)throw Error(label)
 const path='/baike/'+i+'/',title=i<10?label:label+'事'
 page(path,title+' · 古籍摘引','<div class="gaz story">'+head(title,'国学百科','/baike/')+(extras[i-10]?link(extras[i-10],'延伸阅读 →'):'')+'<div class="echo">'+links.join('')+'</div></div>',-2)
 return link(path,'<b>'+label+'</b>《'+name+'》')
 })
 page('/baike/','国学百科 · 古籍摘引','<div class="gaz">'+head('国学百科','经史子集','/sibu/')+heading('典章与生活')+'<div class="eight">'+tiles.slice(0,10).join('')+'</div>'+heading('琴棋书画 · 茶香花酒')+'<div class="eight">'+tiles.slice(10).join('')+'</div></div>',-2)
 const eras=require('./public/data/eras.json'),events=require('./public/data/events.json')
 const works={757:[0,116],767:[0,189],768:[0,108],1076:[1,38],1082:[12,191]}
 const rows=new Map()
 function add(y,t){if(!rows.has(y))rows.set(y,[]);rows.get(y).push(t)}
 for(const [start,n,off,dyn,ruler,person,era] of eras){
 if(+start<1||+start>1911)continue
 add(+start,link('/convert/?year='+start,esc([dyn,ruler==='无朝'?'':ruler,person,era].filter(Boolean).join('　'))))
 }
 for(const [yr,[i,j]] of Object.entries(works)){
 const b=books[i],[t,a]=b.rows[j]
 add(+yr,link('/read/'+b.id+'/'+(j+1)+'/',esc(a+'《'+t+'》'),'red'))
 }
 for(const [date,list] of Object.entries(events))for(const [y,type,t] of list){
 if(+y>0&&+y<=1911&&/唐朝|宋朝|北宋|南宋|汉朝|中国|明朝|清朝/.test(t)&&t.length<155)add(+y,'<small>'+({1:'记事',2:'生辰',3:'忌辰'}[type]||'')+'</small>　'+esc(t))
 }
 const bounds=[1,220,581,907,1279,1368,1644,1912]
 const names=['汉与新莽','魏晋南北朝','隋唐','五代至宋末','元','明','清']
 const tabs=names.map((n,i)=>link('/chronicle/'+i+'/',n)).join('')
 for(const [i,n] of names.entries()){
 const content=[...rows].filter(([y])=>y>=bounds[i]&&y<bounds[i+1]).sort((a,b)=>a[0]-b[0]).map(([y,items])=>'<div class="gazRow"><h2>'+link('/convert/?year='+y,y+' 年')+'</h2><div>'+items.map(v=>'<p>'+v+'</p>').join('')+'</div></div>').join('')
 page('/chronicle/'+i+'/',n+' · 编年选录','<div class="gaz chronology">'+head(n+' · 编年选录','史学馆','/history/')+'<div class="chips">'+tabs+'</div><small>公元 '+bounds[i]+' 至 '+(bounds[i+1]-1)+' 年　年号起始、人物与史事选录</small>'+content+'</div>',-2)
 }
}
