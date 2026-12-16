;(()=>{
const panel=$('#panel'),kind=$('[data-feature]')?.dataset.feature
const data=n=>get('/data/'+n+'.json'),all=(...n)=>Promise.all(n.map(data))
const nav=(t,href)=>{const a=el('a',t);a.href=href;return a}
const scripts={}
function script(file){
 return scripts[file]??=new Promise((ok,fail)=>{
 const s=el('script');s.src='/vendor/'+file+'.js';s.onload=ok;s.onerror=fail;document.head.append(s)
 })
}
const field=(placeholder,value='')=>{const f=el('input');f.placeholder=placeholder;f.setAttribute('aria-label',placeholder);f.value=value;return f}
const pick=(labels)=>{const s=el('select');labels.forEach((t,i)=>s.add(new Option(t,i)));s.setAttribute('aria-label',labels[0]);return s}
const div=(...nodes)=>{const d=el('div','','controls');d.append(...nodes);return d}
const h=t=>el('h3',t)
const fail=e=>{console.error(e);(panel||body).prepend(el('p','加载失败，请刷新重试。'))}
const random=a=>a[Math.floor(Math.random()*a.length)]
const item=async(n,x)=>(await data(n+(x.codePointAt(0)%128)))[x]
const showVerse=([s,t,a,i,j])=>link(route(i,j),s,a+' · '+t)
const plain=s=>s.replace(/[^\p{Script=Han}]/gu,'')
function search(target,placeholder,initial,fn){
 const input=field(placeholder,initial),out=el('div'),form=el('form','','finder')
 let id=0
 const run=async()=>{
 const q=input.value.trim()
 if(!q)return
 const seq=++id
 out.textContent='检索中…'
 const temp=el('div')
 await fn(q,temp,x=>{input.value=x;run().catch(fail)})
 if(seq===id)out.replaceChildren(temp)
 }
 form.onsubmit=e=>{e.preventDefault();run().catch(fail)}
 form.append(input,el('button','查询'))
 target.append(form,out)
 if(initial)run().catch(fail)
 return input
}
const params=new URLSearchParams(location.search)
const lex=async()=>{
 const root=$('#lookup')
 const type=pick(['成语典故','汉字与文言','歇后语'])
 const q=params.get('q')||'水'
 if([...q].length===1)type.value=1
 type.setAttribute('aria-label','辞书类别');root.append(type)
 const f=search(root,'输入一个字或关键词',q,async(q,out,run)=>{
 if(type.value==='1'){
 if([...q].length>1){
 const choices=div(...[...new Set([...q])].slice(0,20).map(c=>btn(c,()=>run(c))))
 out.append(choices);return
 }
 const k=[...q][0],r=await item('han',k)
 const lead=el('div','','glyphLead')
 lead.append(el('strong',k),nav('查韵部 →','/prosody/?q='+encodeURIComponent(k)))
 out.append(lead)
 const pics=(await data('glyph'+(k.codePointAt(0)%32)))[k]
 if(pics){
 const strip=div()
 for(const [stage,svg] of pics){
 const cell=el('div'),pic=el('img')
 pic.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
 pic.alt=stage;pic.width=76;pic.height=76
 cell.append(pic,el('small',stage));strip.append(cell)
 }
 strip.classList.add('glyphs');lead.append(strip)
 }
 if(!r){out.append('未找到释义');return}
 for(const [label,x] of Object.entries(r)){
 const d=el('details');d.open=['汉字','文言'].includes(label)||Object.keys(r).length===1
 d.append(el('summary',label))
 if(label==='汉字')d.append(h(x[0]+'　部首 '+x[1]+'　'+x[2]+' 画'),el('p',x[3]))
 else if(label==='文言')x.forEach(v=>d.append(h(v.pronunciation),...v.explains.map(t=>el('p',t))))
 else d.append(el('p',x))
 out.append(d)
 }
 return
 }
 if(type.value==='2'){
 const list=(await data('xiehouyu')).filter(r=>r.riddle.includes(q)||r.answer.includes(q))
 out.append(h('匹配 '+list.length+' 条'))
 list.slice(0,80).forEach(r=>{const d=el('details');d.append(el('summary',r.riddle),el('p',r.answer));out.append(d)})
 return
 }
 const r=await item('idiom',q)
 if(r){out.append(h(q+'　'+r[0]),el('p',r[1]))
 for(let j of [2,3])if(r[j]&&r[j]!=='无')out.append(h(j===2?'出处':'用例'),el('p',r[j]))
 }
 const syn=(await data('relation'))[q]
 if(syn)for(const [key,vals] of Object.entries(syn))out.append(h(key),div(...vals.map(v=>btn(v,()=>run(v)))))
 const list=(await data('idioms')).filter(t=>t!==q&&t.includes(r?[...q][0]:q))
 if(!list.length&&!r)out.append('没有匹配的成语')
 if(list.length)out.append(h(r?'同首字成语':'匹配成语'),div(...list.slice(0,60).map(t=>btn(t,()=>run(t)))))
 })
 const examples=el('div','','examples')
 f.form.after(examples)
 function prompts(){
 const samples=[['画蛇添足','高山流水','守株待兔','望梅止渴'],[...'水月山风云日人木心'],['八仙','竹篮','泥菩萨','芝麻']][type.value]
 examples.replaceChildren(...samples.map(x=>btn(x,()=>{f.value=x;f.form.requestSubmit()})))
 }
 prompts()
 type.onchange=()=>{prompts();examples.firstChild.click()}
 panel.append(h('常用字'),div(...[...'之乎者也其于而以乃则所若焉为是与因'].map(t=>nav(t,'?q='+t))))
}
async function verse(){
 const dest=$('#quotes'),size=await data('linecount')
 let index=0
 const display=el('div')
 const turn=async()=>{const list=await data('lines'+Math.floor(index/3000));display.replaceChildren(...list.slice(index%3000,index%3000+6).map(showVerse))}
 const n=field('起始序号','1');n.type='number';n.min=1;n.max=size
 dest.append(div(h('诗句选读'),btn('换一组',()=>{index=Math.floor(Math.random()*size);n.value=index+1;turn().catch(fail)}),n,btn('跳转',()=>{index=Math.min(size-1,Math.max(0,Math.floor(+n.value)-1));turn().catch(fail)})),display)
 await turn()
 const topic=Object.values(await data('topics')).flat()
 search(dest,'检索主题词','',async(q,d)=>{const list=topic.filter(([x])=>x.includes(q));d.append(list.length?div(...list.map(([x,i])=>nav(x,'/verse/'+i+'/'))):'没有匹配的主题')})
}
async function today(){
 await script('calendar')
 const date=field('公历日期');date.type='date'
 date.value=new Date(Date.now()+28800000).toISOString().slice(0,10);date.min='1901-01-01';date.max='2099-12-31'
 const out=el('div')
 panel.append(date,out)
 const [events,quotes,ids]=await all('events','quotes','idioms')
 const library=await get('/library.json')
 async function render(){
 if(!date.value||!date.validity.valid)return
 const [y,m,d]=date.value.split('-').map(Number),n=Math.floor(Date.UTC(y,m-1,d)/86400000)+50000
 const l=Solar.fromYmd(y,m,d).getLunar()
 const id=ids[(n*17)%ids.length],v=await item('idiom',id)
 out.replaceChildren(h(l.toString()+'　'+l.getDayInGanZhi()+'日'),el('p',[l.getHou(),l.getWuHou(),...l.getFestivals()].join('　')),h('每日一诗'))
 const [path,b,t,a,p]=library[n%320]
 out.append(nav(t+' · '+a,path),el('p',p.slice(0,100)+(p.length>100?'…':'')),h('每日一典'),nav(id,'/lex/?q='+id),el('p',v[1]),h('每日一句'),showVerse(quotes[n%quotes.length]))
 for(let [j,label] of [[1,'历史上的今天'],[2,'人物生辰'],[3,'人物忌辰']]){
 let rows=(events[m+'-'+d]||[]).filter(r=>+r[1]===j&&r[2]?.trim())
 if(!rows.length)continue
 out.append(h(label))
 rows.slice(0,8).forEach(([yr,,s])=>out.append(el('p',(+yr<0?'前'+Math.abs(yr):yr)+'年　'+s)))
 }
 }
 date.onchange=()=>render().catch(fail);await render()
}
async function culture(){
 await script('calendar')
 const now=new Date(Date.now()+28800000),y=now.getUTCFullYear()
 const lunar=Solar.fromYmd(y,now.getUTCMonth()+1,now.getUTCDate()).getLunar()
 const today=el('div','','season')
 today.append(el('strong',lunar.getHou()),el('span',lunar.getWuHou()),el('small',y+'年'+(now.getUTCMonth()+1)+'月'+now.getUTCDate()+'日　农历'+lunar.getMonthInChinese()+'月'+lunar.getDayInChinese()))
 $('.festivals').before(today)
 const tips=['防寒护苗','检查越冬作物','准备春耕','留意土壤墒情','观察虫情','春播育苗','整地播种','谷类播种','水稻育秧','防范干热风','麦收插秧','灌溉保墒','除草排涝','防暑防旱','巡田防虫','秋粮灌浆','采收早稻','秋收秋种','防范寒露风','防备早霜','冬灌备耕','覆土保温','防冻保苗','护根越冬']
 const rows=Object.entries(Solar.fromYmd(y,7,1).getLunar().getJieQiTable()).filter(([k,v])=>v.getYear()===y)
 panel.append(el('small',y+' 年 · 农事随地域与作物而异'))
 rows.forEach(([name,s],i)=>{
 const t=el('details')
 t.append(el('summary',s.toYmd().slice(5)+'　'+(name==='DONG_ZHI'?'冬至':name)+'　'+tips[i]),el('p',[1,6,11].map(n=>s.next(n).getLunar().getWuHou()).join('　·　')))
 if(lunar.getHou().startsWith(name==='DONG_ZHI'?'冬至':name)){t.open=true;t.className='present'}
 panel.append(t)
 })
}
async function people(){
 const names=await data('people');let follow=()=>{}
 search($('#bio'),'查人物小传',params.get('q')||'苏轼',async(q,out,run)=>{
 follow(q);const v=await item('bio',q)
 if(v)out.append(h(q),el('p',v))
 const writer=$('#bio').dataset.writers.split(',').indexOf(q)
 if(writer>=0)out.append(nav('读'+q+'作品 →','/writer/'+writer+'/'))
 let list=names.filter(x=>x.includes(q)&&x!==q).slice(0,36)
 if(!v&&writer<0&&!list.length)out.append('小传中未查到此人')
 out.append(div(...list.map(x=>btn(x,()=>run(x)))))
 })
 const graph=[
 ['苏轼','父亲','苏洵'],['苏轼','弟弟','苏辙'],['苏轼','知遇','欧阳修'],['苏轼','诗友','黄庭坚'],['欧阳修','举荐','曾巩'],['苏辙','父亲','苏洵'],['李白','诗友','杜甫'],['李白','赠诗','孟浩然'],['杜甫','赠诗','李白'],['孟浩然','诗友','王维'],['王维','诗友','裴迪'],['白居易','唱和','元稹'],['白居易','唱和','刘禹锡'],['刘禹锡','好友','柳宗元'],['柳宗元','墓志由其撰写','韩愈'],['韩愈','诗友','孟郊'],['秦始皇','丞相','李斯'],['汉武帝','史官','司马迁'],['唐太宗','谏臣','魏征'],['唐太宗','宰相','房玄龄'],['宋仁宗','大臣','范仲淹'],['范仲淹','同僚','欧阳修']]
 const graphBox=el('div'),list=[...new Set(graph.flatMap(([a,,b])=>[a,b]))],select=pick(list)
 graphBox.className='kin'
 select.setAttribute('aria-label','关系图中心人物')
 follow=q=>{if(list.includes(q))focus(q)}
 function focus(x){
 select.value=list.indexOf(x)
 const center=el('div','','kinCenter'),branches=el('div','','kinLinks')
 center.append(h(x))
 graphBox.replaceChildren(center,branches)
 for(const [a,r,b] of graph.filter(([a,,b])=>a===x||b===x)){
 const other=a===x?b:a
 const edge=btn('',()=>focus(other))
 edge.append(el('small',a===x?r+' →':'← '+r),el('strong',other))
 edge.setAttribute('aria-label',a+' — '+r+' → '+b)
 branches.append(edge)
 }
 if(names.includes(x))center.append(nav('阅读小传 →','?q='+x))
 }
 panel.append(select,graphBox);select.onchange=()=>focus(list[select.value]);focus(list.includes(params.get('q'))?params.get('q'):'苏轼')
 panel.append(h('帝王纪年'))
 const eras=await data('eras')
 search(panel,'输入帝号、姓名或年号','唐太宗',async(q,d)=>{
 let matches=eras.filter(r=>r.slice(3).join('').includes(q))
 if(!matches.length)d.append('未找到对应纪年')
 for(const [y,n,,dyn,ruler,a,era] of matches.slice(0,80))d.append(el('p',dyn+' '+ruler+' '+a+'　'+era+'　'+yearText(+y)+' 至 '+yearText(+y+ +n-1)))
 })
}
const yearText=y=>y<=0?'前'+(1-y)+'年':y+'年'
async function convert(){
 const eras=await data('eras')
 panel.append(h('公元与年号对照'),el('small','公元前以负数输入。按年份列出并行纪年，未细分年内改元与立春界线。'))
 search(panel,'公元年份或年号',params.get('year')||'713',async(q,d)=>{
 const y=+q<0?+q+1:+q
 if(!Number.isNaN(+q)&&(!Number.isInteger(+q)||+q===0||Math.abs(y)>9999)){d.append('请输入有效年份');return}
 if(Number.isInteger(y))d.append(h(yearText(y)+'　'+'甲乙丙丁戊己庚辛壬癸'[(y+9996)%10]+'子丑寅卯辰巳午未申酉戌亥'[(y+11996)%12]+'年'))
 const matches=eras.filter(([a,n,b,c,r,t,e])=>isNaN(y)?e.includes(q):+a<=y&&y<+a+ +n)
 for(const [a,n,b,c,r,t,e] of matches)d.append(el('p',c+' '+r+' '+t+'　'+e+(isNaN(y)?'':(y-a+ +b+1)+'年')+'　'+yearText(+a)+'至'+yearText(+a+ +n-1)))
 if(!matches.length)d.append('年号表未覆盖该年份或名称')
 })
 panel.append(h('古代度量衡'),el('small','采用常见官制近似值，地方与时期存在差异。'))
 const dyn=pick(['汉','唐 · 大制','明','清']),unit=pick(['尺','寸','丈','斤','两','升','斗']),v=field('数值','1'),out=h('')
 v.type='number';v.min=0;v.step='any'
 dyn.setAttribute('aria-label','朝代');unit.setAttribute('aria-label','单位')
 const comparison=el('div','','comparison')
 const rates=[[23.1,248,200],[29.6,661,594],[32,596.8,1074],[32,596.8,1035]]
 function update(){
 comparison.replaceChildren()
 if(!v.value||!v.validity.valid){out.textContent='请输入非负数';return}
 const i=+unit.value
 rates.forEach(([l,w,m],j)=>{
 const value=Number(([l,l/10,l*10,w,w/16,m,m*10][i]*v.value).toFixed(4))+' '+(i<3?'厘米':i<5?'克':'毫升')
 const row=btn('',()=>{dyn.value=j;update()})
 row.append(el('small',dyn.options[j].text),el('strong',value));row.setAttribute('aria-pressed',j===+dyn.value)
 comparison.append(row)
 if(j===+dyn.value)out.textContent='约 '+value
 })
 }
 const years=el('div'),measures=el('div')
 years.append(...panel.childNodes);measures.append(...Array.from(years.children).slice(-2),div(dyn,v,unit),out,comparison)
 panel.append(years,measures);[dyn,v,unit].forEach(x=>x.oninput=update);update()
}
async function routes(){
 const rivers=await data("river")
 const points=[
 ['白帝城',109.57,31.04,'清晨离开白帝城，顺三峡东下。','/read/tang/40/','李白'],
 ['荆门',111.4,30.5,'出峡以后，山地渐远，江面忽然开阔。','/read/tang/101/','李白'],
 ['黄鹤楼',114.3,30.55,'武昌江边送孟浩然东下广陵。','/read/tang/39/','李白'],
 ['金陵',118.8,32.06,'从凤凰台望江洲，想六朝兴替。','/read/tang/170/','李白'],
 ['长安',108.94,34.26,'安史之乱中的长安，城春而草木深。','/read/tang/117/','杜甫'],
 ['夔州',109.5,31.02,'登高望长江，写下落木与江流。','/read/tang/190/','杜甫'],
 ['岳阳',113.09,29.38,'登楼远眺洞庭，回看身世与时局。','/read/tang/109/','杜甫'],
 ['密州',119.41,35.99,'丙辰中秋，举杯问月，思念子由。','/read/song/39/','苏轼'],
 ['黄州',114.88,30.45,'壬戌之秋，泛舟赤壁，客问苏答。','/read/wen/192/','苏轼']]
 const s=pick(['李白','杜甫','苏轼']),map=el('div','','chart'),details=el('div')
 panel.append(div(s,el('small','作品地点示意 · 可点选地名')),map,details)
 function draw(){
 const rows=points.filter(p=>p[5]===s.selectedOptions[0].text)
 map.replaceChildren();details.replaceChildren()
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 1000 500')
 const coords=rows.map(([,x,y])=>[80+(x-108)*70,440-(y-29)*54])
 for(const [place,x,y] of [['长江',540,370],['黄河',510,65],['汉水',375,225]]){
 const label=document.createElementNS(svg.namespaceURI,'text')
 label.textContent=place;label.setAttribute('x',x);label.setAttribute('y',y);label.setAttribute('fill','#486f7a');label.setAttribute('font-size','25')
 svg.append(label)
 }
 for(const [d,lake,name] of rivers){
 const line=document.createElementNS(svg.namespaceURI,'path')
 line.setAttribute('d',d);line.setAttribute('fill',lake?'#b2cdd3':'none');line.setAttribute('stroke','#8bb1ba');line.setAttribute('stroke-width',lake?'1':name==='Yangtze'||name==='Chang Jiang'?'6':'3');svg.prepend(line)
 }
 const poly=document.createElementNS(svg.namespaceURI,'polyline')
 poly.setAttribute('points',coords.join(' '));poly.setAttribute('stroke','#af8064');poly.setAttribute('stroke-width','3');poly.setAttribute('stroke-dasharray','7 8');poly.setAttribute('fill','none')
 svg.append(poly);map.append(svg)
 rows.forEach(([name,x,y,desc,url],i)=>{
 const places={白帝城:'重庆奉节',荆门:'湖北宜都一带',黄鹤楼:'湖北武汉',金陵:'江苏南京',长安:'陕西西安 · 757 年',夔州:'重庆奉节 · 767 年',岳阳:'湖南岳阳 · 768 年',密州:'山东诸城 · 1076 年',黄州:'湖北黄冈 · 1082 年'}
 const a=link(url,name+'　'+places[name],desc)
 const b=btn(name,()=>{details.querySelectorAll('a').forEach(v=>v.classList.remove('chosen'));a.classList.add('chosen');a.focus({preventScroll:true})})
 b.style.left=coords[i][0]/10+'%';b.style.top=coords[i][1]/5+'%'
 map.append(b);details.append(a)
 })
 }
 s.onchange=draw;draw()
 panel.append(el('small','连线按选读次序排列，不表示历史疆界或实际行程。'))
}
function music(){
 let ac
 const play=(i,t=0)=>{
 ac??=new AudioContext()
 const o=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime+t
 o.frequency.value=[261.63,293.66,329.63,392,440][i]
 g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.23,now+.018);g.gain.exponentialRampToValueAtTime(.0001,now+1.1)
 o.connect(g);g.connect(ac.destination);o.start(now);o.stop(now+1.1)
 }
 panel.append(div(...['宫 1','商 2','角 3','徵 5','羽 6'].map((v,i)=>btn(v,()=>play(i)))))
 const score=field('数字简谱','1235 6532 1653 211')
 panel.append(div(score,btn('演奏',()=>[...score.value.replace(/[^12356]/g,'')].slice(0,80).forEach((n,i)=>play('12356'.indexOf(n),.38*i)))))
}
async function study(){
 const list=(await get('/library.json')).filter(x=>x[0].includes('/tang/')||x[0].includes('/song/'))
 const type=pick(['全部选本','小学常读','初中常读','高中常读','唐诗','宋词']),author=pick(['全部作者',...new Set(list.map(r=>r[3]))]),poem=el('select'),content=el('div')
 poem.setAttribute('aria-label','选择篇章')
 type.setAttribute('aria-label','选本');author.setAttribute('aria-label','作者')
 const completed=new Set(read('recited')),record=el('small')
 function progress(){record.textContent='已默写 '+completed.size+' 篇'}
 progress()
 const sets=[[],['静夜思','登鹳雀楼','江雪','春晓','鹿柴','九月九日忆山东兄弟','早发白帝城','枫桥夜泊','相思'],['春望','望岳','夜雨寄北','赤壁','次北固山下','黄鹤楼','水调歌头'],['登高','琵琶行','将进酒','声声慢','山居秋暝','雨霖铃']]
 function filter(){
 const k=+type.value
 poem.replaceChildren()
 list.forEach(([p,b,t,a],i)=>{
 if(author.value!=='0'&&a!==author.selectedOptions[0].text)return
 if(k>0&&k<4&&!sets[k].includes(t))return
 if(k===4&&!p.includes('/tang/')||k===5&&!p.includes('/song/'))return
 poem.add(new Option(t+' · '+a,i))
 })
 render()
 }
 function render(){
 const r=list[poem.value]
 if(!r){content.textContent='当前组合无篇章，请切换作者或选本。';return}
 write('practicePath',r[0])
 const parts=r[4].replace(/[(（][^()（）]*[)）]/g,'').split(/(?<=[。！？])/).filter(Boolean),line=el('div','','recite'),answer=el('textarea'),result=el('p')
 answer.placeholder='在这里默写，核对时忽略标点和空格'
 let index=0
 const paint=()=>line.replaceChildren(...parts.map((s,i)=>btn(i<index?s:'……',e=>{e.target.textContent=e.target.textContent==='……'?s:'……'})))
 const check=()=>{
 const a=plain(answer.value),b=plain(parts.join(""))
 let i=0;while(i<a.length&&a[i]===b[i])i++
 if(a===b&&a){completed.add(r[0]);write('recited',[...completed]);progress()}
 result.textContent=a===b?'全文一致':('从第 '+(i+1)+' 字开始有差异。原文为「'+b.slice(i,i+12)+'」')
 }
 paint()
 content.replaceChildren(el('div','','memorize'),el('div','','dictate'))
 content.firstChild.append(h(r[2]),el('small',r[3]+'　'),nav('阅读原文 →',r[0]),line,div(btn('提示下一句',()=>{index++;paint()}),btn('展示全文',()=>{index=parts.length;paint()}),btn('遮住全文',()=>{index=0;paint()})))
 content.lastChild.append(h('默写'),answer,btn('核对默写',check),result)
 }
 type.onchange=()=>{author.value=0;filter()};author.onchange=filter;poem.onchange=render
 const last=list.findIndex(r=>r[0]===read('practicePath'))
 content.className='lesson'
 panel.append(div(type,author,poem,record),content);filter()
 if(last>=0){poem.value=last;render()}
}
async function games(){
 const [list,library]=await Promise.all([data('quotes'),get('/library.json')])
 const verses=library.filter(x=>x[0].includes('/tang/')||x[0].includes('/song/')).flatMap(r=>r[4].split(/[，。？！；]/).map(plain)).filter(s=>s.length>=4)
 const pool=[...new Set([...verses,...list.flatMap(r=>r[0].split(/[，。]/).map(plain)).filter(Boolean)])]
 const mode=pick(['诗词填空','飞花令','首尾接龙']),key=field('令字','月'),entry=field('输入诗句'),q=h(''),result=el('p'),score=el('small')
 let answer,used=new Set(),count=0
 const update=()=>score.textContent='答对 '+count+' 题'
 function round(){
 key.hidden=mode.value!=='1';entry.value='';result.textContent=''
 if(mode.value==='0'){
 const row=random(list),parts=row[0].split('，')
 q.textContent=parts[0]+'，______。';answer=plain(parts[1])
 }else if(mode.value==='1'){
 answer=pool.filter(x=>x.includes(key.value)&&!used.has(x));q.textContent='请写含「'+key.value+'」的诗句'
 }else{
 const valid=pool.filter(s=>s.startsWith(answer)&&!used.has(s))
 if(!answer||!valid.length){const s=random(pool);answer=s[0]}
 q.textContent='以「'+answer+'」开头的诗句'
 }
 }
 function reset(){used.clear();answer='';count=0;update();round()}
 function check(){
 const x=plain(entry.value)
 if(!x)return
 if(used.has(x)&&mode.value!=='0'){result.textContent='这一句已经用过了';return}
 if(mode.value==='0'?x===answer:pool.includes(x)&&(mode.value==='1'?x.includes(key.value):x.startsWith(answer))){
 used.add(x);count++;update();if(mode.value==='2')answer=x.at(-1);const last=answer;round();result.textContent=mode.value==='2'&&last!==answer?'答对了！本轮题库没有后续，已另起一字。':'答对了！'
 }else result.textContent='本轮题库未匹配，请换一句。'
 }
 mode.onchange=reset;key.oninput=reset;key.maxLength=1
 entry.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)check()}
 panel.append(div(mode,key,score),q,div(entry,btn('作答',check),btn('提示',()=>{result.textContent=(mode.value==='0'?answer:mode.value==='1'?answer[0]:pool.find(s=>s.startsWith(answer)&&!used.has(s)))||'请换一个令字'}),btn('换题',()=>{answer='';round()})),result,el('small','按本站选本和诗句题库核对，飞花令与接龙每次输入一句。'));reset()
}
async function prosody(){
 const tables=await all('Pingshui_Rhyme','Cilin_Rhyme')
 const mode=pick(['平水韵','词林正韵'])
 const maps=tables.map(t=>{
 const m=new Map()
 for(const [tone,groups] of Object.entries(t))for(const [g,chars] of Object.entries(groups))for(const c of new Set(chars)){
 if(!m.has(c))m.set(c,[])
 m.get(c).push([tone,g])
 }return m
 })
 mode.setAttribute('aria-label','韵书');panel.append(mode)
 const f=search(panel,'输入汉字查看韵部',params.get('q')||'东',async(q,out)=>{
 for(const x of [...q].slice(0,10)){
 const matches=maps[mode.value].get(x)||[]
 out.append(h(x+' · '+(matches.length?'韵部':'未收录')),nav('查字义 →','/lex/?q='+encodeURIComponent(x)))
 for(const [k,g] of matches){
 const d=el('details');d.append(el('summary',k+' '+g),el('p',tables[mode.value][k][g].join('　')));out.append(d)
 }
 }
 })
 mode.onchange=()=>{f.form.requestSubmit();analyze()}
 const text=el('textarea'),out=el('div')
 text.placeholder='输入五言或七言诗'
 text.value='白日依山尽，黄河入海流。欲穷千里目，更上一层楼。'
 function analyze(){
 const lines=text.value.split(/[，。！？；,;\n]/).map(plain).filter(Boolean).slice(0,48)
 const tone=c=>{
 const t=new Set((maps[mode.value].get(c)||[]).map(pair=>pair[+mode.value].includes('平')?'平':'仄'))
 return t.size>1?'中':[...t][0]||'？'
 }
 const end=lines.filter((s,i)=>i%2).map(s=>(maps[mode.value].get([...s].at(-1))||[]).map(a=>a.join('')))
 const same=end.length?end.reduce((a,b)=>a.filter(x=>b.includes(x))):[]
 out.replaceChildren(h('偶句韵脚 · '+(end.length<2?'至少需要四句':same.join('、')||'未找到共同韵部')))
 lines.forEach((s,i)=>{
 const t=[...s].map(tone)
 const line=el('div','','tones')
 ;[...s].forEach((c,j)=>{
 const cell=btn('',()=>{f.value=c;f.form.requestSubmit();f.scrollIntoView({block:'center'})})
 cell.append(el('span',c),el('small',t[j]));cell.dataset.tone=t[j];line.append(cell)
 })
 line.append(el('em',(maps[mode.value].get([...s].at(-1))||[]).map(a=>a.join('')).join('、')||'未收录'))
 out.append(line)
 if(i%2){
 const u=[...lines[i-1]].map(tone)
 const pairs=t.flatMap((x,j)=>j%2&&u[j]&&'平仄'.includes(x)&&'平仄'.includes(u[j])?[x!==u[j]]:[])
 out.append(el('small',u.length!==t.length?'上下句字数不同':'本联偶位平仄相对 '+pairs.filter(Boolean).length+' / '+pairs.length))
 }
 })
 }
 const lookup=el('div'),meter=el('div')
 lookup.append(h('韵部检索'),...Array.from(panel.children).slice(1))
 panel.append(meter,lookup)
 text.value=text.value.replace(/。(?=.)/g,'。\n')
 text.setAttribute('aria-label','待分析诗句')
 if(params.get('q'))requestAnimationFrame(()=>lookup.scrollIntoView({block:'start'}))
 meter.append(h('平仄与对句'),text,btn('分析格律',analyze),out,el('small','按所选韵书标声。中表示兼有平仄读音，问号表示缺字。仅比较偶位声调与韵脚，词性、语义和拗救需另行辨析。'));analyze()
}
let readerAbort
 function readerTools([path,title,meta]){
 const text=$('.text')
 if(!text||text.dataset.ready)return
 readerAbort?.abort();readerAbort=new AbortController()
 text.dataset.ready='1'
 const source=[...text.children].map(p=>p.textContent)
 let vertical=false,simplified=false,traditional=false,phonetic=false,judou=false
 const toolbar=div(),box=el('div','','clip')
 const selection=el('textarea'),memo=el('textarea'),status=el('small')
 selection.placeholder='摘录原文';memo.placeholder='我的批注'
 box.hidden=true
 let generation=0
 async function render(){
 const n=++generation
 if(traditional||simplified)await script('cc')
 if(phonetic)await script('pinyin')
 if(n!==generation)return
 const transform=traditional?OpenCC.Converter({from:'cn',to:'tw'}):simplified?OpenCC.Converter({from:'tw',to:'cn'}):s=>s
 ;[...text.children].forEach((p,i)=>{
 let raw=transform(source[i])
 // Adapted from JuDou's punctuation rules. Preserve numerals and non-Han text.
 if(judou)raw=raw.replace(/[,，、]/g,'、').replace(/[！？!?；;]/g,'。').replace(/。+/g,'。')
 p.textContent=raw
 if(!phonetic&&!judou)return
 const chars=[...p.textContent],sounds=phonetic?pinyinPro.pinyin(p.textContent,{type:'array'}):[]
 p.replaceChildren()
 chars.forEach((c,j)=>{
 if(judou&&'。、'.includes(c)){p.append(el('span',c,'point'));return}
 if(!phonetic||!/\p{Script=Han}/u.test(c)){p.append(c);return}
 const ruby=el('ruby',c);ruby.append(el('rt',sounds[j]||''));p.append(ruby)
 })
 })
 }
 const toggle=(label,fn)=>{const b=btn(label,()=>{fn();b.classList.toggle('chosen')});toolbar.append(b)}
 toggle('句读',()=>{judou=!judou;text.classList.toggle('judou',judou);render().catch(fail)})
 toggle('竖排',()=>{vertical=!vertical;text.classList.toggle('vertical',vertical)})
 const trad=btn('繁体',()=>{traditional=!traditional;simplified=false;setScript()})
 const simp=btn('简体',()=>{simplified=!simplified;traditional=false;setScript()})
 function setScript(){trad.classList.toggle('chosen',traditional);simp.classList.toggle('chosen',simplified);render().catch(fail)}
 toolbar.append(trad,simp)
 const tools=el('div','','wordTools')
 tools.hidden=true;text.after(tools)
 async function lookup(){
 const sel=getSelection()
 if(!sel||!text.contains(sel.anchorNode)||!text.contains(sel.focusNode)){tools.hidden=true;return}
 const fragment=sel.getRangeAt(0).cloneContents()
 fragment.querySelectorAll('rt').forEach(x=>x.remove())
 const q=plain(fragment.textContent)
 if(!q||[...q].length>10){tools.hidden=true;return}
 await script('cc')
 if(!text.isConnected||sel.isCollapsed)return
 const word=OpenCC.Converter({from:'tw',to:'cn'})(q)
 const target=[...word].length===4?(await get('/allusions.json')).indexOf(word):-1
 tools.replaceChildren(el('span',q),nav('查字词','/lex/?q='+encodeURIComponent(word)),nav('查韵部','/prosody/?q='+encodeURIComponent(word)))
 if(target>=0)tools.append(nav('读典故','/diangu/'+target+'/'))
 tools.append(btn('关闭',()=>tools.hidden=true));tools.hidden=false
 }
 text.onpointerup=text.onkeyup=()=>setTimeout(()=>lookup().catch(fail),80)
 document.addEventListener('pointerdown',e=>{if(!tools.contains(e.target))tools.hidden=true},{signal:readerAbort.signal})
 toggle('注音',()=>{phonetic=!phonetic;render().catch(fail)})
 const clip=btn('摘抄',()=>{
 box.hidden=!box.hidden
 if(!box.hidden){
 const sel=window.getSelection()
 selection.value=sel&&text.contains(sel.anchorNode)&&sel.toString()?sel.toString():source[0]
 }
 })
 clip.onmousedown=e=>e.preventDefault()
 toolbar.append(clip,nav('摘抄本','/desk/'))
 box.append(selection,memo,div(btn('保存摘抄',()=>{
 if(!selection.value.trim())return
 write('clips',[[selection.value.trim(),memo.value,title,path,meta],...read('clips')])
 status.textContent='已保存';memo.value=''
 }),status),el('small','注音按现代读音自动生成。'))
 toolbar.classList.add('readerBar')
 const font=pick(['宋体','文楷'])
 font.setAttribute('aria-label','正文字体')
 font.value=localStorage.readerFont??(text.classList.contains('verse')?'1':'0')
 const setFont=()=>text.classList.toggle('wen',font.value==='1')
 font.onchange=()=>{localStorage.readerFont=font.value;setFont()};setFont()
 toolbar.prepend(font)
 text.before(toolbar,box)
}
function desk(){
 const clips=el('div'),text=el('textarea'),caption=field('题名与作者'),canvas=el('canvas')
 text.placeholder='输入诗句，或从摘抄中选取'
 const style=pick(['素笺','黛墨','朱砂'])
 canvas.width=1080;canvas.height=1440
 const ctx=canvas.getContext('2d')
 function poster(){
 const [bg,ink,accent]=[['#f5eddb','#25291e','#923927'],['#1c3531','#f8e8cc','#edb28b'],['#822f24','#fff1d5','#ffcd82']][style.value]
 ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1440)
 ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.strokeRect(50,50,980,1340);ctx.strokeRect(62,62,956,1316)
 const lines=text.value.trim().split(/[\n，。；？！]/).filter(Boolean).flatMap(x=>x.match(/.{1,13}/gu)||[]).slice(0,9)
 const size=Math.min(82,Math.floor(840/Math.max(1,lines.length)),Math.floor(1080/Math.max(1,...lines.map(x=>x.length))))
 ctx.font=size+'px SimSun,serif';ctx.textAlign='center';ctx.fillStyle=ink
 lines.forEach((s,i)=>[...s].forEach((c,j)=>ctx.fillText(c,540+((lines.length-1)/2-i)*size*1.32,200+j*size*1.15)))
 ctx.fillStyle=accent;ctx.font='38px SimSun';ctx.fillText(caption.value,540,1290,810)
 }
 function refresh(){
 clips.replaceChildren()
 const rows=read('clips')
 if(!rows.length)clips.append(el('small','在篇章中选中文字，点击「摘抄」保存到本机。'))
 rows.forEach(([s,m,t,p],i)=>{
 const article=el('div','','note')
 const edit=el('textarea');edit.value=m;edit.placeholder='批注'
 article.append(nav(t,p),el('p',s),edit,div(btn('保存批注',e=>{rows[i][1]=edit.value;write('clips',rows);e.target.textContent='已保存'}),btn('制作海报',()=>{text.value=s;caption.value=t;poster();layout.hidden=false;document.querySelector('[data-pane=poster]')?.click();text.focus()}),btn('删除',()=>{if(confirm('删除这条摘抄？')){rows.splice(i,1);write('clips',rows);refresh()}})))
 clips.append(article)
 })
 }
 refresh()
 const first=read('clips')[0]
 text.value=first?.[0]||'明月松间照，清泉石上流。';caption.value=first?.[2]||'王维 · 山居秋暝'
 const layout=el('div','','posterLayout'),tools=el('div')
 clips.className='clippings'
 panel.append(clips,layout)
 layout.append(tools,canvas)
 tools.append(h('诗词海报'),text,div(caption,style,btn('下载 PNG',()=>{const a=nav('',canvas.toDataURL());a.download='观澜摘抄.png';a.click()})),el('small','海报最多排九列，每列十三字。'))
 ;[style,caption,text].forEach(v=>v.oninput=poster);poster()
}
window.addEventListener('reader',e=>readerTools(e.detail))
if($('.text')&&read('recent')[0])readerTools(read('recent')[0])
async function history(){
 const years=[100,600,800,1100,1500],colors=['#8b6841','#395d54','#9e493c','#74648c','#466b86']
 const era=pick(['东汉 · 100 年','隋 · 600 年','唐 · 800 年','北宋 · 1100 年','明 · 1500 年'])
 const canvas=el('canvas'),legend=div()
 let selected=''
 era.setAttribute('aria-label','地图年代')
 const yearLink=nav('同年纪年 →','/convert/?year=800')
 legend.classList.add('dynLegend')
 canvas.width=1150;canvas.height=680;canvas.className='dynmap'
 const points={东汉:[112.45,34.6,'洛阳'],隋:[108.9,34.25,'大兴'],唐:[108.9,34.25,'长安'],北宋:[114.3,34.8,'开封'],明:[116.4,39.9,'北京']}
 async function draw(){
 const y=years[era.value],geos=await get('/maps/'+y+'.json')
 if(y!==years[era.value])return
 yearLink.href='/convert/?year='+y
 const ctx=canvas.getContext('2d'),project=([x,y])=>[(x-79)*19,(54-y)*19]
 document.querySelectorAll('#dynBooks>div').forEach((d,i)=>d.hidden=i!==+era.value)
  ctx.fillStyle='#edf2f2';ctx.fillRect(0,0,1150,680);legend.replaceChildren()
 for(const [i,[name,g]] of geos.entries()){
 const color=colors[geos.findIndex(a=>a[0]===name)]
 ctx.fillStyle=color+(selected&&selected!==name?'20':selected?'ce':'85');ctx.strokeStyle=selected&&selected!==name?'#b7c8c7':color
 for(const polygon of g.type==='MultiPolygon'?g.coordinates:[g.coordinates]){
 ctx.beginPath()
 for(const ring of polygon){
 ring.forEach((pt,k)=>ctx[k?'lineTo':'moveTo'](...project(pt)));ctx.closePath()
 }
 ctx.fill('evenodd');ctx.stroke()
 }
 if(geos.findIndex(a=>a[0]===name)===i){
 const tag=btn('■ '+name,()=>{selected=selected===name?'':name;draw().catch(fail)})
 tag.setAttribute('aria-pressed',selected===name);tag.style.color=color;legend.append(tag)
 }
 }
 const pt=points[era.selectedOptions[0].text.split(' ')[0]]
 const [x,v]=project(pt)
 ctx.fillStyle='#231f18';ctx.font='bold 31px serif';ctx.beginPath();ctx.arc(x,v,7,0,Math.PI*2);ctx.fill();ctx.fillText(pt[2],x+13,v-6)
 }
 era.value=2;era.onchange=()=>{selected='';draw().catch(fail)}
 $('#historyMap').append(div(h('历代形势'),era,yearLink),canvas,legend,el('small','所选政权的概略范围与都城位置，空白处未绘。'))
 await draw()
}
const run={history,lex,verse,today,culture,people,routes,music,study,games,prosody,convert,desk}[kind]
if(run)Promise.resolve().then(run).catch(fail)
})()

