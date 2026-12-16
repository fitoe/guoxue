module.exports=({link,books,book,url,row,heading,ch})=>{
const sections=[
 ['诗词','/channel/0/',['唐诗三百首','/book/tang/','宋词三百首','/book/song/','历代词集','/ci/','诗人别集','/poets/','诗文评论','/critics/','诗词主题','/verse/','诗路地图','/routes/']],
 ['古籍','/books/',['经史子集','/sibu/','专题书目','/shelves/','历代笔记','/biji/','四书','/channel/1/','五经','/channel/2/','古文','/channel/3/','蒙学','/channel/4/','诸子百家','/schools/','古典小说','/channel/6/','古典戏曲','/xiqu/','中医古籍','/yiji/']],
 ['史学','/history/',['编年选录','/chronicle/2/','方志游记','/places/','史事评论','/chronicles/','二十四史','/history/','资治通鉴','/archive/#62','诸子史传','/channel/5/','纪年换算','/convert/']],
 ['字词','/lex/',['汉字演变','/lex/?q=水','中华典故','/diangu/','成语检索','/lex/?q=画蛇添足','文言字义','/lex/?q=之','诗词韵书','/prosody/']],
 ['人物','/people/',['人物小传','/people/','人物传记','/lives/','李白','/writer/1/','杜甫','/writer/2/','苏轼','/writer/6/']],
 ['文化','/culture/',['国学百科','/baike/','生活雅趣','/leisure/','学术随笔','/thinkers/','节令风俗','/culture/','书画展厅','/arts/','传统音乐','/music/','神话博物','/craft/','岁时日历','/today/']],
 ['学堂','/study/',['译注与背诵','/study/','专题共读','/series/','诗词练习','/games/']],
 ['工具','/explore/',['格律分析','/prosody/','纪年与度量','/convert/','海报与摘抄','/desk/','全站导览','/explore/']]
]
const stamp='<img src="/印.svg" width="22" height="32" alt="">'
const icon=d=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>'
function mast(path,c){
 const current=path.startsWith('/baike/')?5:path.startsWith('/chronicle/')?2:path.startsWith('/sibu/')?1:path.startsWith('/diangu/')?3:path==='/'?-1:c>=0?[0,1,1,1,1,2,1][c]:path.startsWith('/writer/')?4:path.startsWith('/verse/')?0:path.startsWith('/series/')?6:sections.findIndex(([,u,items])=>path===u||items.includes(path))
 return `<header><nav>
 <a class="logo" href="/">观澜书院${stamp}</a>
 <div id="navigation" class="nav">${link('/','首页',path==='/'?'active':'')}${sections.map(([name,href,items],i)=>'<div class="branch">'+link(href,name,current===i?'active':'')+'<div class="submenu">'+items.map((t,k)=>k%2?'':link(items[k+1],t)).join('')+'</div></div>').join('')}</div>
 <form role="search"><input aria-label="搜书名、篇名、回目或作者" placeholder="搜索诗文、典籍、作者" required maxlength="80"><button aria-label="检索">${icon('<circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/>')}</button></form>
 <button id="shelf">${icon('<path d="M5 3h14v18l-7-4-7 4z"/>')}我的书房</button>
 <button id="menu" aria-label="展开导航" aria-controls="navigation" aria-expanded="false">${icon('<path d="M2 5h20M2 12h20M2 19h20"/>')}</button>
 </nav></header>`
}
function front({works,authorOf,authors,authorLink,topic,picks,fiction,shelves}){
 const bookshelf=[0,1,3,7,12,18,21].map(i=>books[i])
 const classic=ids=>ids.map(id=>{
 const w=works[id];return link(url(w.b,w.i),'<b>'+w.r[0]+'</b><small>'+authorOf(w.r)+'</small>')
 }).join('')
 return `<div class="panorama">
 <a href="/read/tang/89/" class="inscription"><h1><span>明月松间照</span><span>清泉石上流</span></h1><small>王维　山居秋暝${stamp}</small></a>
 <a class="imprint" href="/arts/">北宋 · 传屈鼎《夏山图》局部</a>
 </div>
 <div id="resume"></div><div class="shelfNav"><a href="/shelves/">专题书目</a><a href="/lives/">人物传记</a><a href="/places/">方志游记</a><a href="/biji/">历代笔记</a><a href="/leisure/">生活雅趣</a><a href="/poets/">诗人别集</a></div>
 <div class="folio">
 <div>${heading('每日一诗',link('/channel/0/','诗词馆 ↗'))}<div id="daily"><h3>终南别业</h3><small>唐　王维</small><p>中岁颇好道，晚家南山陲。<br>兴来每独往，胜事空自知。<br>行到水穷处，坐看云起时。<br>偶然值林叟，谈笑无还期。</p></div></div>
 <div>${heading('名篇选读',link('/series/','专题共读 ↗'))}<div class="classics">${classic([17,7,14,8,10,12])}</div></div>
 <div>${heading('岁时日历',link('/today/','历史今日 ↗'))}<div id="almanac"></div></div>
 </div>
 ${heading('书架精选',link('/books/','典籍总目 ↗'))}
 <div class="spines">${bookshelf.map(b=>link(book(b),'<span><b>'+b.name+'</b></span><small>'+b.rows.length+(b.c===6?' 回':' 篇')+'</small>')).join('')}</div>
 <div class="pair"><div>${heading('诗文小辑',link('/verse/','全部主题 ↗'))}
 <div class="filters">${['唐诗','宋词','诗经','古文'].map((t,i)=>'<button aria-pressed="'+!i+'">'+t+'</button>').join('')}</div>
 ${[[0,[5,6,19,38,67]],[1,[38,60,139,142,204]],[7,[0,1,2,3,5]],[12,[105,107,112,157,191]]].map(([j,ids],k)=>'<div class="contents" '+(k?'hidden':'')+'>'+ids.map(i=>row(books[j],i)).join('')+'</div>').join('')}</div>
 <div>${heading('历代名家',link('/people/','人物志 ↗'))}<div class="writers">${authors.map(authorLink).join('')}</div>${heading('共读专题',link('/series/','全部九卷 ↗'))}${[1,4,7].map(topic).join('')}</div></div>
 <a class="featureArt" href="/series/0/"><img loading="lazy" src="/zhaoyebai.webp" alt="照夜白图"><div><small>诗画对读　／　卷一</small><h2>纸上的千里马</h2><p>曾貌先帝照夜白，龙池十日飞霹雳。</p><span>读诗看画　→</span></div></a>
 ${heading('古典小说',link(ch(6),'八部章回小说 ↗'))}${picks(fiction.slice(0,4))}
 ${heading('典籍索引',link('/explore/','全站导览 ↗'))}${shelves}`
}

return {mast,front}}
