module.exports=({fs,books,cat,page,link,esc,heading,row,archive,shelves,authors,authorLink,book})=>{
const translations=require('./translations.cjs')
const features=[
 ['today','岁时日历','历史上的今天、三候、每日诗典'],
 ['verse','诗词主题馆','四时风物、名句、飞花令题库'],
 ['lex','汉字与成语','成语、文言字义、说文与康熙字典'],
 ['history','史学馆','二十四史、通鉴、朝代年表'],
 ['people','人物志','唐宋作者、帝王名臣与人物关系'],
 ['routes','诗路地图','李白、杜甫与苏轼的行旅'],
 ['culture','节令风俗','传统节日与二十四节气'],
 ['schools','诸子百家','从学派进入原典'],
 ['arts','书画与影印','高清图卷、书法与写经对读'],
 ['music','琴曲与谱式','听辨五音、读谱与乐器'],
 ['craft','神话与博物','山海、志怪、建筑、算学与工艺'],
 ['study','译注与背诵','逐句对读、拼音、竖排与自测'],
 ['games','诗词练习','飞花令、接龙与填空'],
 ['prosody','格律与韵书','平仄、对仗、平水韵与词林正韵'],
 ['convert','纪年与度量','年号、干支、长度、重量与容量'],
 ['desk','我的书房','批注、摘句与诗词海报']
]
const portal=(start=0,end=features.length)=>'<div class="atlas">'+features.slice(start,end).map(([id,t,s])=>link('/'+id+'/', '<b>'+t+'</b><small>'+s+'</small>')).join('')+'</div>'
const box=(id,html='')=>'<div class="lab" id="'+id+'">'+html+'</div>'
const feature=(id,html='')=>{
 const [,title,sub]=features.find(x=>x[0]===id)
 if(['lex','prosody','convert'].includes(id)){
 const related={lex:['/prosody/','查韵部'],prosody:['/lex/','查字义'],convert:['/history/','历代形势']}[id]
 page('/'+id+'/',title,'<div class="reference '+id+'"><div class="refHead"><h1>'+title+'</h1>'+link(...related)+'</div>'+html+box('panel')+'<div data-feature="'+id+'"></div></div>',-2,sub)
 return
 }
 if(['arts','study','culture','desk'].includes(id)){
 const side={arts:['/series/0/','画马与出塞'],culture:['/today/','岁时日历'],study:['/games/','诗词练习'],desk:['/books/','典籍总目']}[id]
 const start='<div class="studio '+id+'"><div class="studioTitle"><h1>'+title+'</h1>'+link(...side)+'</div>'
 const extra=box('panel')
 page('/'+id+'/',title,start+(id==='study'?extra+html:html+extra)+'<div data-feature="'+id+'"></div></div>',-2,sub)
 return
 }
 page('/'+id+'/',title,(['people','history'].includes(id)?'<div class="hall '+id+'"><div class="rubric"><h1>'+title+'</h1>'+link(id==='people'?'/routes/':'/convert/',id==='people'?'诗路地图 ↗':'纪年换算 ↗')+'</div>':heading(title,link('/explore/','全站导览 ↗')))+html+box('panel')+'<div data-feature="'+id+'"></div>'+(['people','history'].includes(id)?'</div>':''),-2,sub)
}
const intro=(title,txt)=>'<div class="note"><h3>'+title+'</h3><p>'+txt+'</p></div>'
const dirs=names=>'<div class="shelf">'+names.split(' ').map(name=>{
 const i=cat.findIndex(x=>x[0]===name)
 if(i>=0)return link('/archive/#'+i, name+'<small>'+cat[i][2]+' 段</small>')
 const b=books.find(b=>b.name===name)
 return b?link(book(b),name+' ↗'):name
}).join('')+'</div>'
const cards=rows=>rows.map(([t,p,n])=>intro(t,p)+(n?dirs(n):'')).join('')
page('/explore/','全站导览','<div class="toolIndex"><h1>全站导览</h1>'+heading('典籍与专栏')+portal(0,12)+heading('读写工具')+portal(12)+heading('原文馆藏',link('/books/','典籍总目 →'))+shelves+'</div>',-2)
feature('today')
const topics=require('./public/data/topics.json')
const quoteLink=([s,t,a,i,j])=>link('/archive/#'+i+'/'+j,'<span>'+esc(s)+'</span><em>'+esc(a)+'《'+esc(t)+'》</em>','row')
const topicsHtml=Object.entries(topics).map(([g,ts])=>heading(g)+'<div class="chips">'+ts.map(([q,i,n])=>link('/verse/'+i+'/',q+'<small>'+n+'</small>')).join('')+'</div>').join('')
feature('verse','<div id="quotes"></div><p class="lead">按诗句中的字词归类，数字为匹配句数。每题选展至多 80 联，点击可读出处。</p>'+topicsHtml)
for(const [g,ts] of Object.entries(topics))for(const [q,i,n] of ts){
 const list=require('./public/data/verse'+i+'.json')
 page('/verse/'+i+'/',q+'诗句',heading(g+' · '+q,link('/verse/','所有主题 →'))+list.map(quoteLink).join(''),-2,list.slice(0,3).map(r=>r[0]).join(''))
}
feature('lex','<div id="lookup"></div>')
feature('history','<div class="mapGrid"><div id="historyMap"></div><div id="dynBooks">'+['后汉书','隋书','旧唐书 新唐书','宋史 辽史 金史','明史'].map((names,i)=>'<div '+(i===2?'':'hidden')+'><small>都城</small><strong>'+['洛阳','大兴','长安','开封','北京'][i]+'</strong><h3>相关史籍</h3>'+dirs(names)+'</div>').join('')+'</div></div>'+heading('二十四史与编年史')+dirs(require('./public/data/history.json').join(' '))+heading('从朝代读史',link('/convert/','查询年号 →'))+cards([
 ['先秦至秦汉','公元前 221 年秦统一六国。公元前 202 年汉朝建立。前后对照《史记》的本纪和列传，可以看到同一件事在不同人物传记里的取舍。','史记 汉书 后汉书'],
 ['三国至南北朝','220 年曹魏建立，280 年西晋灭吴。此后南北政权长期并立，读南北朝史时可将同年记录放在一起。','三国志 晋书 南史 北史'],
 ['隋唐五代','589 年隋统一南北，618 年唐建立。755 年安史之乱爆发，907 年唐亡。新旧两部唐书可供对读。','隋书 旧唐书 新唐书'],
 ['宋辽金元','960 年北宋建立，1127 年宋室南渡。1271 年忽必烈定国号为元，1279 年南宋灭亡。','宋史 辽史 金史 元史'],
 ['明清','1368 年明朝建立，1421 年迁都北京。1644 年清入关，1912 年清帝退位。二十四史止于《明史》。','明史']
])+'<p>以上按书名列出所用数字底本，长卷依篇幅拆段，未逐卷校勘。</p>')
feature('people','<div class="portrait"><a href="/arts/" aria-label="王羲之观鹅图"></a><div id="bio" data-writers="'+authors.join(',')+'"></div></div>'+heading('作者作品')+'<div class="pen">'+authors.map(authorLink).join('')+'</div>'+heading('人物关系图谱'))
feature('routes')
feature('culture','<div class="festivals">'+cards([
 ['正月初一 · 春节','岁首拜年、贴春联、守岁。宋代王安石《元日》写“千门万户曈曈日，总把新桃换旧符”，可从桃符看门上的年俗。'],
 ['正月十五 · 元宵','灯市与夜游相伴。读辛弃疾《青玉案·元夕》，先留意车马、鱼龙灯与香气，再看结尾的灯火。'],
 ['清明 · 节气也是节日','祭扫与踏青并行。寒食原有禁火习俗，因日期相近，后世两节的活动逐渐交融。'],
 ['五月初五 · 端午','竞渡、食粽、悬艾各有地方传统。纪念屈原是其中流传很广的一种解释。','楚辞'],
 ['七月初七 · 七夕','穿针乞巧与牛郎织女故事相连。秦观《鹊桥仙》把一年一度的相会与日常相守放在一起。'],
 ['八月十五 · 中秋','赏月、团聚与怀人。苏轼丙辰中秋词写给弟弟子由，月光从天上移到窗前。'+link('/read/song/39/',' 读《水调歌头》')],
 ['九月初九 · 重阳','登高、赏菊、佩茱萸。王维用“少一人”写身在异乡的自己。'+link('/read/tang/33/',' 读原诗')],
 ['冬至 · 日短影长','北半球白昼短，古人以圭表测日影。北方食饺子、南方吃汤圆都是部分地区的节俗。']
])+ '</div>'+heading('二十四节气与七十二候'))
feature('schools',cards([
 ['儒家 · 人怎样成为君子','从《论语》“为政以德”到《孟子》“何必曰利”，再读《荀子》论学习如何改变人。','论语 孟子 荀子'],
 ['道家 · 站在哪里看世界','从《逍遥游》鲲鹏与小鸟的尺度差异读到《齐物论》的视角转换。','庄子 列子 文子'],
 ['墨家 · 兼爱与非攻','墨子常从具体情境出发，把对个人行为的判断推到国家层面。','墨子'],
 ['法家与治国 · 制度和资源','《管子》汇合多家思想。以“仓廪实则知礼节”为线索，思考物质条件与政治秩序的关系。','管子'],
 ['兵家 · 计与势','《孙子》开篇讨论判断形势的条件。对读史书时，可以观察后世叙事如何解释成败。','孙子'],
 ['杂家 · 汇集百家之言','《吕氏春秋》以时令串起人事，《淮南子》从天地与自然进入政治、社会。','吕氏春秋 淮南子']
]))
feature('arts',[
 ['zhaoyebai','传韩幹《照夜白图》',39901,'系马桩与马颈构成一静一动的对照。'+link('/series/0/','对读杜甫画马诗 →')],
 ['summer','传屈鼎《夏山图》',39915,'放大横卷，沿着山径寻找行人，再比较近树浓墨与远山淡墨。'],
 ['geese','钱选《王羲之观鹅图》局部',40081,'先找亭中人物，再看亭下水面。栏杆的直线把视线引向曲折的岸。'],
 ['brush','《睢阳五老图》册题跋选页',39916,'自右向左逐行观察，比较相邻两行字的大小、疏密与收笔。'],
 ['sutra','北宋金粟山藏经《杂阿含经》卷二十五局部',39914,'右起卷首对读　「雜阿含經卷第二十五」「宋元嘉年中天竺三藏法師求那跋陀羅譯」「爾時世尊告尊者阿難」。']
].map(([img,t,id,n])=>'<figure>'+link('/'+img+'.webp','<img loading="lazy" src="/'+img+'.webp" alt="'+t+'">')+'<figcaption><b>'+t+'</b>　'+link('/'+img+'.webp','放大图卷 ↗')+'<p>'+n+'</p></figcaption></figure>').join(''))
feature('music',cards([
 ['古琴 · 流水','《列子·汤问》写伯牙与钟子期的故事。琴曲《流水》借滚拂等指法表现水势。减字谱以组合字记录弦序、徽位和指法，节奏还需结合传谱理解。','列子'],
 ['古琴 · 阳关三叠','从王维《渭城曲》进入送别琴歌。三叠与歌词反复、增衍有关，传谱不止一种。'+link('/read/tang/282/',' 读诗')],
 ['琵琶与箫','琵琶由拨弦发声，白居易用骤雨和私语摹写不同的音色。箫以气息发声，苏轼《前赤壁赋》写余音如缕。'+link('/read/tang/251/',' 琵琶行')+' · '+link('/read/wen/192/',' 前赤壁赋')],
 ['简谱入门','以 1=C 为例，宫、商、角、徵、羽对应 1、2、3、5、6。下方为五声音阶合成练习，按键可听音。']
]))
feature('craft',cards([
 ['神话 · 追日与填海','夸父逐日与精卫填海都在讲一个难以完成的动作。重读故事，注意结尾是化为树林，还是日复一日衔石。','山海经 搜神记'],
 ['算学 · 方田与盈不足','《九章算术》先提出生活中的问题，再列出运算步骤。方田讨论面积，盈不足利用两次分配的差额反求数量。','九章算术'],
 ['工艺 · 从谷物到纸张','《天工开物》从日用器物追溯材料、工序与劳作。《梦溪笔谈》则以短篇札记保存观察和见闻。','天工开物 梦溪笔谈'],
 ['建筑 · 从屋顶读到庭院','庑殿顶四面出坡，歇山顶上部有山墙、下部四面出檐。斗拱在柱头与屋檐之间层层出挑。看北京故宫太和殿时，可从重檐庑殿顶向下找檐下的斗拱。'],
 ['园林 · 借景与框景','苏州拙政园借远处北寺塔入景，远塔成为园中构图的一部分。月洞门和漏窗则限定视野，人在行走时，门窗里的画面也随之变化。']
])+archive(7))
feature('study',heading('逐句译注')+'<div class="list">'+Object.keys(translations).map(i=>row(books[0],+i)).join('')+'</div>'+heading('诗意赏读')+'<div class="list">'+Object.keys(require('./comments.json')).map(i=>row(books[0],+i)).join('')+'</div>')
for(const id of ['games','prosody','convert','desk'])feature(id)

return portal
}


