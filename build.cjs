const translations=require('./translations.cjs'),comments=require('./comments.json')
const fs=require('node:fs'),books=require('./books.json').concat(require('./novels.json'))
const domain='https://guoxue.neiceban.com',channels=['古诗词','四书','五经','古文','蒙学','诸子史传','古典小说']
const urls=[],all=[],cat=require('./public/archive/catalog.json')
const archive=c=>'<div class="shelf">'+cat.map(([name,k,n,size],i)=>k===c?link('/collection/'+i+'/',name+'<small>'+n.toLocaleString('en-US')+(size===50?' 段':' 条')+'</small>'):'').join('')+'</div>' 
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link=(url,text,cl='')=>'<a class="'+cl+'" href="'+url+'">'+text+'</a>'
const ch=i=>'/channel/'+i+'/',book=b=>'/book/'+b.id+'/',url=(b,i)=>'/read/'+b.id+'/'+(i+1)+'/'
const lines=(b,i)=>b.rows[i][2].join('').slice(0,55)
const row=(b,i)=>link(url(b,i),'<span>'+esc(b.rows[i][0])+'<small>'+esc(b.rows[i][1])+'</small></span><em>'+esc(lines(b,i))+'</em>','row')
const cover=b=>link(book(b),'<div class="cover c'+b.c+'"><b>'+b.name+'</b></div><div><h3>'+b.name+'</h3><small>'+b.desc+'</small><em>'+b.rows.length+(b.c===6?' 回':' 篇')+'　→</em></div>','volume')
const group=(arr,render)=>'<div class="grid">'+arr.map(render).join('')+'</div>'
const heading=(name,sub='')=>'<section><h2>'+name+'</h2>'+sub+'</section>'
fs.cpSync('public','dist',{recursive:true})
const {mast,front}=require('./front.cjs')({link,books,book,url,row,heading,ch})
function page(path,title,body,c=-1,desc='读唐诗宋词、四书五经、古文与蒙学经典。按篇名、作者和原文检索，收藏喜欢的篇章。'){
 const name=esc(title+' · 观澜书院')
 const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name}</title>${require('./metadata.cjs')(path,title,desc,body,domain,esc)}<link rel="canonical" href="${domain+path}"><link rel="stylesheet" href="/style.css?v=4"><link rel="stylesheet" href="/hub.css"><link rel="preload" href="/type/Guan0.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/type/fonts.css"><link rel="stylesheet" href="/edition.css?v=4">${['/books/','/channel/0/','/people/','/history/'].includes(path)?'<link rel="stylesheet" href="/channels.css"><script src="/channels.js" defer></script>':''}<link rel="stylesheet" href="/volume.css?v=2">${['/lex/','/people/','/prosody/','/history/','/convert/','/explore/'].includes(path)?'<link rel="stylesheet" href="/reference.css">':''}${path.startsWith('/collection/')?'<script defer src="/findtext.js"></script>':''}<link rel="icon"    href="/印.svg"><script defer src="/edition.js"></script><script src="/app.js?v=12" defer></script><script src="/hub.js?v=11" defer></script><script src="/volume.js?v=2" defer></script>${['/arts/','/culture/','/desk/','/study/'].includes(path)?'<link rel="stylesheet" href="/studio.css"><script defer src="/studio.js"></script>':''}
 <body class="${path==='/'?'home':path.startsWith('/read/')||path==='/archive/'?'reading':path==='/arts/'?'gallery':'inner'}">
 ${mast(path,c)}
 <main>
 <div id="results" hidden></div><div id="body">${body}</div></main>
 <footer><a href="/">观澜书院</a>　·　<a href="/books/">典籍总目</a>　·　${link('/explore/','全站导览')}</footer></html>`
 fs.mkdirSync('dist'+path,{recursive:true})
 fs.writeFileSync('dist'+path+'index.html',html)
 if(!['/404/','/archive/','/desk/'].includes(path))urls.push(domain+path)
}
const works=require('./editorial.cjs').concat(require('./notes.cjs')).map(([j,i,quote,note])=>({b:books[j],i,quote,note,r:books[j].rows[i]}))
const themes=[
 ['画马与出塞','从宫廷画卷到边地风雪',[0,1,2,3]],
 ['空山有声','循着琴声、人语与流水读山居',[4,5,6,7]],
 ['山水之乐','亭台、江月与古人的心事',[8,9,10,11]],
 ['从歌谣到长短句','在重章与叠字中听见古人',[12,14,15]],
 ['异乡的夜晚','读月光、钟声和窗外的雨',[16,17,18,19]],
 ['临别的一刻','从江岸目送到长亭话别',[20,21,17]],
 ['春天的三种颜色','桃花、落英与城中草木',[31,22,23,30]],
 ['登临所见','同样登高，目光各自停在哪里',[24,25,26,9]],
 ['谁能识人','从师、识马与择友',[28,29,13,27]]
]
const authorOf=r=>r[1].split('：').pop().trim()
const authors=['王维','李白','杜甫','孟浩然','白居易','李商隐','苏轼','李清照','柳宗元','欧阳修','王勃','岑参','杜牧','张继','王之涣','崔颢','刘禹锡','韩愈','范仲淹','柳永','辛弃疾','秦观','陆游','陶渊明','王安石','周邦彦','晏几道','姜夔']
const byAuthor=a=>books.flatMap(b=>b.rows.flatMap((r,i)=>authorOf(r)===a?[[b,i]]:[]))
const authorLink=a=>link('/writer/'+authors.indexOf(a)+'/',a)
const indexList=ids=>'<div class="titles">'+ids.map(n=>{
 const {b,i,r,quote}=works[n]
 return link(url(b,i),'<strong>'+r[0]+'</strong><small>'+authorOf(r)+'</small><em>'+quote+'</em>')
}).join('')+'</div>'
const topic=k=>link('/series/'+k+'/','<small>卷'+('一二三四五六七八九'[k])+'</small><b>'+themes[k][0]+'</b><em>'+themes[k][1]+'</em>','topic')
const shelves=channels.map((s,k)=>'<div class="line">'+link(ch(k),s)+'<div>'+books.filter(b=>b.c===k).map(b=>link(book(b),b.name+(b.desc==='选读'?'选读':''))).join('')+cat.map(([n,c],i)=>k===c?link('/archive/#'+i,n):'').join('')+'</div></div>').join('')
function related(b,i){
 if(b.c===6){
  const pick=fiction.find(v=>v.b===b)
  return (pick.i===i?'<div class="note"><b>'+pick.t+'</b><p>'+pick.n+'</p></div>':'')+heading('跨书选读',link(ch(6),'古典小说'))+picks(fiction.filter(v=>v.b!==b).slice(i%6,i%6+2))
 }
 const w=works.findIndex(x=>x.b===b&&x.i===i)
 const series=themes.findIndex(x=>x[2].includes(w))
 const a=authorOf(b.rows[i])
 const candidates=authors.includes(a)?byAuthor(a).filter(([v,j])=>v!==b||j!==i):[]
 const more=candidates.length?candidates:b.rows.map((_,j)=>[b,j]).filter(([v,j])=>j!==i)
 return (w<0?'':'<div class="note"><b>读法</b><p>'+works[w].note+'</p>'+(series<0?'':link('/series/'+series+'/','同题共读 · '+themes[series][0]+' →'))+'</div>')+(more.length?heading(candidates.length?a+'的其他作品':'同书选读',link(book(b),b.name))+more.slice(0,3).map(([v,j])=>row(v,j)).join(''):'')
}
const makeHub=require('./hub.cjs')
const launch=makeHub({fs,books,cat,page,link,esc,heading,row,archive,shelves,authors,authorLink,book})
const fiction=require('./fiction.cjs').map(([t,n],k)=>({t,n,b:books[18+k],i:[36,22,26,39,2,0,10,106][k]}))
const picks=(items)=>'<div class="picks">'+items.map(({b,i,t,n})=>link(url(b,i),'<small>'+b.name+' · '+b.rows[i][0].split('回')[0]+'回</small><h3>'+t+'</h3><p>'+n+'</p>')).join('')+'</div>'
page('/series/','专题共读',heading('专题共读')+themes.map((_,i)=>topic(i)).join('')+heading('小说选读')+picks(fiction),-2)
page('/','古诗文与典籍索引',front({works,authorOf,authors,authorLink,topic,picks,fiction,shelves}),-1)
const personal=a=>require('./batch9.json').filter(r=>r[3]===a).map(r=>link('/collection/'+r[0]+'/','《'+r[1]+'》 →')).join('　')
const writerMap=new Map(authors.map(a=>[a,[]]))
cat.forEach(([title],i)=>{
 const index=JSON.parse(fs.readFileSync('public/archive/index'+i+'.json'))
 index.forEach(([t,a],j)=>{
  const rows=writerMap.get(a.trim())
  if(rows)rows.push(link('/archive/#'+i+'/'+j,'<span>'+esc(t)+'</span><em>'+title+'</em>','row'))
 })
})
authors.forEach((a,n)=>{
 const rows=byAuthor(a),archiveRows=writerMap.get(a)
 const pages=Math.max(1,Math.ceil(archiveRows.length/60))
 const dest=j=>'/writer/'+n+'/'+(j?j+1+'/':'')
 for(let j=0;j<pages;j++){
  const pager='<section>'+(j?link(dest(j-1),'← 上一页'):'<span></span>')+'<small>第 '+(j+1)+' / '+pages+' 页</small>'+(j+1<pages?link(dest(j+1),'下一页 →'):'<span></span>')+'</section>'
  page(dest(j),a+'作品选'+(j?' · 第'+(j+1)+'页':''),heading(a,'选本 '+rows.length+' 篇　扩展馆藏 '+archiveRows.length+' 条')+personal(a)+(j?'':('<div class="list">'+rows.map(([b,i])=>row(b,i)).join('')+'</div>'))+(archiveRows.length?heading('按署名辑录','不同底本可能重收')+pager+'<div class="list">'+archiveRows.slice(j*60,j*60+60).join('')+'</div>'+pager:'')+heading('其他作者')+'<div class="writers">'+authors.filter(x=>x!==a).map(authorLink).join('')+'</div>',-2)
 }
})
themes.forEach(([t,sub,ids],k)=>page('/series/'+k+'/',t,'<div class="essay">'+heading(t,sub)+(k===0?'<img src="/zhaoyebai.webp" alt="照夜白图"><small>唐 · 传韩幹《照夜白图》　</small>':'')+ids.map(n=>{
 const {b,i,note,quote,r}=works[n]
 return '<div class="note">'+link(url(b,i),'<h3>'+r[0]+'　<small>'+r[1]+' ↗</small></h3>')+'<blockquote>'+quote+'</blockquote><p>'+note+'</p>'+link(url(b,i),'阅读全文 →')+'</div>'
}).join('')+topic((k+1)%themes.length)+'</div>',-2))
const guides=['由先秦歌谣读至明清诗文，按时代翻阅，或从作者小辑进入。','从《论语》的问答到《孟子》的论辩，再读《大学》与《中庸》对修身的讨论。','《诗经》可按篇阅读。其余经书设选读与扩展本，春秋三传可对照参阅。','先读《古文观止》的短篇，再从《全唐文》和历代文集追索作者与文体。','从三字、四字的韵文读起。留意断句、对偶和句尾的押韵。','从《庄子》的寓言到《史记》的纪传。长书按阅读段切分，可在目录中跳转。','从一回读起，顺着人物的出场、转折与重逢读完一部书。']
const volume=require('./volume.cjs')({fs,books,authors,book,url,link,esc,ch,channels})
const halls=require('./channels.cjs')({books,cat,channels,link,ch,book,heading,authors,authorLink,works,url,esc})
page('/books/','全部典籍',halls.library,-2)
channels.forEach((name,c)=>{
 const list=books.filter(b=>b.c===c)
 page(ch(c),name,c===0?halls.poems:heading(name,link('/books/','全部典籍 →'))+'<p class="lead">'+guides[c]+'</p>'+group(list,cover)+(cat.some(x=>x[1]===c)?heading('扩展馆藏'):'')+archive(c)+(c===0?'<div class="writers">'+authors.map(authorLink).join('')+'</div>':'')+(c===6?heading('从这八回读起')+picks(fiction):list.length?heading('篇章选读'):'')+'<div class="list">'+(c===6?[]:list).flatMap(b=>b.rows.slice(0,4).map((_,i)=>row(b,i))).join('')+'</div>',c)
})
for(const b of books){
 const crumb=link(ch(b.c),channels[b.c])+'　/　'
 fs.writeFileSync('dist/'+b.id+'.json',JSON.stringify(b.rows.map(([t,a,ps])=>[t,ps,a])))
 page(book(b),b.name,volume(b),b.c)
 b.rows.forEach(([title,author,ps],i)=>{
  const dest=url(b,i)
  all.push([dest,b.name,title,author,b.c===6?'':ps.join('')])
  const repeated=b.rows.some(([t,a],j)=>j!==i&&t===title&&a===author)
  page(dest,title+'原文 · '+author+'《'+b.name+'》'+(repeated?' · 第'+(i+1)+'篇':''),`<article><section><aside>${crumb+link(book(b),b.name)}</aside><div><button id="minus" aria-label="缩小字号">A−</button><button id="plus" aria-label="放大字号">A+</button><button id="save">收藏</button></div></section>
  ${b.c===6?'<div class="jump">跳至 <select aria-label="跳转回目" onchange="location.href=this.value">'+b.rows.map(([t],j)=>'<option value="'+url(b,j)+'" '+(i===j?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></div>':''}
  <h1>${esc(title)}</h1><center>${esc(author||b.name)}</center>
  <div class="text ${[0,4].includes(b.c)&&ps.every(p=>p.length<34)?'verse':''}">${ps.map((p,k)=>'<p id="p'+k+'">'+esc(p)+'</p>').join('')}</div>
  ${b.id==='tang'&&translations[i]?'<details class="gloss"><summary>逐句译文与注释</summary>'+ps.map((p,k)=>'<b>'+esc(p)+'</b><p>'+translations[i][k]+'</p>').join('')+'<small>'+translations[i].at(-1)+'</small></details>':''}
  ${b.id==='tang'&&comments[i]?'<details><summary>诗意赏读</summary><p>'+esc(comments[i])+'</p></details>':''}
  <section><span>${i?link(url(b,i-1),b.c===6?'← 上一回':'← 上一篇'):''}</span>${link(book(b),'目录')}<span>${i+1<b.rows.length?link(url(b,i+1),b.c===6?'下一回 →':'下一篇 →'):''}</span></section></article><div class="after">${related(b,i)}</div>`,b.c,title+' '+author+' '+ps.join('').slice(0,100))
 })
}
require('./knowledge.cjs')({page,cat,books,link,esc,heading})
require('./shelves9.cjs')({page,cat,link,esc,heading,authors,authorLink})
require('./gaz.cjs')({page,cat,books,link,esc,book,heading})
require('./collection.cjs')({cat,fs,page,esc,link})
page('/archive/','典籍阅读','<div id="archive">载入中…</div>',-2)
page('/about/','关于书院','<article><h1>观澜书院</h1><p>读其书，知其人。以诗文为线索，走进历代人物、地理与风物。</p>'+link('/explore/','浏览馆藏与工具')+'</article>',-2)
page('/404/','未找到篇章',heading('未找到篇章',link('/','返回首页')),-2)
fs.copyFileSync('dist/404/index.html','dist/404.html')
fs.writeFileSync('dist/library.json',JSON.stringify(all))
fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+domain+'/sitemap.xml')
fs.writeFileSync('dist/sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>')
console.log(urls.length)



const ids=require('./public/data/idioms.json')
const {Solar}=require('./public/vendor/calendar.js')
const start=Math.floor(Date.now()/86400000)-32
const words=Array.from({length:1100},(_,i)=>{
 const d=new Date((start+i)*86400000),word=ids[(start+i+50000)*17%ids.length]
 const lunar=Solar.fromYmd(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()).getLunar()
 return [word,require('./public/data/idiom'+(word.codePointAt(0)%128)+'.json')[word][1],lunar.getMonthInChinese()+'月'+lunar.getDayInChinese()]
})
fs.writeFileSync('dist/days.json',JSON.stringify({poems:books[0].rows,words,start}))
