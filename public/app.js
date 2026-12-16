const $=s=>document.querySelector(s),body=$('#body'),results=$('#results')
const get=async p=>{const r=await fetch(p);if(!r.ok)throw Error();return r.json()}
let catalogPromise
const catalog=()=>catalogPromise??=get('/archive/catalog.json').catch(e=>{catalogPromise=null;throw e})
const read=k=>JSON.parse(localStorage.getItem(k)||'[]'),write=(k,v)=>localStorage.setItem(k,JSON.stringify(v))
function el(tag,t='',cls=''){
 const e=document.createElement(tag);e.textContent=t;e.className=cls;return e
}
function link(path,t,m){
 const a=el('a','','row');a.href=path
 a.append(el('span',t),el('em',m));return a
}
function btn(t,fn){const e=el('button',t);e.onclick=fn;return e}
let panelY=0,token=0,current=''
function closePanel(){token++;body.hidden=false;if(!results.hidden){results.hidden=true;scrollTo(0,panelY)}}
function show(t){
 if(results.hidden)panelY=scrollY
 token++;body.hidden=true;results.hidden=false
 const bar=el('section');bar.append(el('h2',t),btn('关闭 ×',closePanel))
 results.replaceChildren(bar);scrollTo(0,0)
}
$('#shelf').onclick=()=>{
 show('我的书房');results.append(link('/desk/','进入书房 →','收藏、摘抄与海报'))
 for(const [k,t] of [['saved','收藏'],['recent','最近阅读']]){
  results.append(el('h3',t))
  if(!read(k).length)results.append(el('small',k==='saved'?'在阅读页点击「收藏」保存篇章。':'读过的篇章会保存在这里。'))
  read(k).forEach(r=>results.append(link(...r)))
 }
}
function reader(path,t,m){
 const item=[path,t,m];current=path
 window.dispatchEvent(new CustomEvent('reader',{detail:item}))
 write('recent',[item,...read('recent').filter(s=>s[0]!==path)].slice(0,50))
 const has=()=>read('saved').some(s=>s[0]===path)
 const sync=()=>$('#save').textContent=has()?'已收藏':'收藏'
 $('#save').onclick=()=>{write('saved',has()?read('saved').filter(s=>s[0]!==path):[item,...read('saved')]);sync()}
 sync()
 function resize(d){let n=Math.max(16,Math.min(34,(+localStorage.fontSize||21)+d));localStorage.fontSize=n;$('.text').style.fontSize=n+'px'}
 resize(0);$('#plus').onclick=()=>resize(2);$('#minus').onclick=()=>resize(-2)
 const y=Number(localStorage.getItem('pos'+path))
 if(y&&!location.hash.startsWith("#p"))requestAnimationFrame(()=>scrollTo(0,y))
}
addEventListener('scroll',()=>{if(current&&results.hidden)localStorage.setItem('pos'+current,scrollY)})
if($('#save'))reader(location.pathname,$('article h1').textContent,$('article aside').textContent)
if($('#resume')&&read('recent').length){
 const [p,t,m]=read('recent')[0];$('#resume').append(link(p,'继续阅读 · '+t,m))
}
const route=(i,j)=>'/archive/#'+i+(j==null?'':'/'+j)
let generation=0
async function archive(){
 const id=++generation;current='';closePanel();scrollTo(0,0)
 const box=$('#archive')
 box.replaceChildren(el('p','载入中…'))
 const [i,num,line]=location.hash.slice(1).split('/')
 const [name,c,total,size]=(await catalog())[i]
 const j=Number(num||0),page=Math.floor(j/size)
 const data=p=>get('/archive/'+i+'-'+p+'.json')
 if(id!==generation)return
 document.title=name+' · 观澜书院'
 if(num==null){
  async function render(offset){
   const seq=++generation
   box.replaceChildren(el('h2',name,'archiveTitle'));resumeBook(box,route(i)+'/');document.title=name+' · 观澜书院'
   const bar=el('section'),pick=el('select')
   pick.setAttribute('aria-label','选择范围')
   for(let n=0;n<total;n+=size)pick.add(new Option((n+1)+' – '+Math.min(n+size,total),n))
   pick.value=offset
   pick.onchange=()=>render(Number(pick.value))
   bar.append(btn('上一页',()=>render(offset-size)),pick,btn('下一页',()=>render(offset+size)))
   bar.firstChild.disabled=!offset;bar.lastChild.disabled=offset+size>=total
   box.append(bar);scrollTo(0,0)
   sessionStorage.setItem('page'+i,offset)
   const rows=await data(offset/size).catch(()=>null);if(!rows){box.append(el('p','加载失败，请刷新重试。'));return}
   if(seq!==generation)return
   if(name==='山海经'){
    const links=el('div','','chips')
    for(const [chapter,seg,para] of await get('/data/mountains.json')){
     const a=el('a',chapter);a.href=route(i,seg)+'/'+para;links.append(a)
    }
    box.append(links)
   }
   rows.forEach(([t,a,p],n)=>box.append(link(route(i,offset+n),t+'　'+a,p.slice(0,60))))
  }
  await render(+sessionStorage.getItem('page'+i)||0)
 }else{
  const [t,a,p]=(await data(page))[j%size]
  if(id!==generation)return
  sessionStorage.setItem('page'+i,page*size)
  document.title=t+' · '+name+' · 观澜书院'
  box.innerHTML='<article><section><a></a><div><button id="minus">A−</button><button id="plus">A+</button><button id="save">收藏</button></div></section><h1></h1><center></center><div class="text"></div><section id="pager"></section></article>'
  $('article a').href='/collection/'+i+'/'+(page?page+1+'/':'')+'?n='+(j+1);$('article a').textContent='目录 · '+name
  $('article h1').textContent=t;$('center').textContent=a||name
  if(['本草纲目','神农本草经'].includes(name)||(+i>=159&&+i<=163))$('center').append(el('small','　古籍文献，仅供研究，不作诊疗依据。'))
  const lines=p.split('\n')
  if(!c&&size!==50&&lines.every(x=>x.length<34))$('.text').classList.add('verse')
  lines.forEach(s=>$('.text').append(el('p',s)))
  for(const [to,label] of [[j-1,'← 上一篇'],[j+1,'下一篇 →']]){
   if(to>=0&&to<total){const a=el('a',label);a.href=route(i,to);$('#pager').append(a)}
  }
  reader(route(i,j),t,name+' '+a)
  if(line!==undefined)requestAnimationFrame(()=>requestAnimationFrame(()=>{
 if(id!==generation)return
 const target=$('.text')?.children[+line]
 target?.classList.add('jumpTarget');target?.scrollIntoView({block:'center'})
 }))
 }
}
if($('#archive')){
 const go=()=>archive().catch(()=>$('#archive').textContent='未能加载该篇，请刷新重试。')
 onhashchange=go;go()
}
$('form').onsubmit=async e=>{
 e.preventDefault()
 const q=$('input').value.trim()
 if(!q)return
 show('检索 · '+q)
 const id=token,status=el('small','正在检索…')
 results.append(status)
 let failed=0,count=0
 const add=groupedResults(q,()=>id===token,()=>count++)
 try{
 const books=await catalog()
 books.forEach(([n],i)=>{if(n.includes(q))add('/collection/'+i+'/',n,'典籍目录')})
 const library=await get('/library.json')
 const found=new Set()
 for(const [path,b] of library){
  if(b.includes(q)&&!found.has(b)){found.add(b);add(path.replace('/read/','/book/').replace(/\d+\/$/,''),b,'全书目录')}
 }
 for(const [path,b,t,a,p] of library){
  if(count<60&&[b,t,a,p].some(x=>x.includes(q)))add(path,t+'　'+a,b+' · '+p.slice(Math.max(0,p.indexOf(q)-10),Math.max(0,p.indexOf(q)-10)+48))
 }
 if(q.length===1||q.length===4)add("/lex/?q="+encodeURIComponent(q),"查字词 · "+q,"汉字、文言与成语")
 const queue=books.map((_,i)=>i)
 if(q.length>=2&&q.length<=4)add('/people/?q='+encodeURIComponent(q),'查人物 · '+q,'人物小传')
 const next=btn('继续检索扩展馆藏',()=>{next.remove();scanAll().catch(()=>status.textContent='加载失败，请重试')})
 if(count>0&&results.querySelector('a[href^="/read/"],a[href^="/book/"],a[href^="/archive/"],a[href^="/collection/"]')){
 status.textContent='先展示本站选本与相关入口'
 results.append(next)
 }else await scanAll()
 async function scanAll(){
 status.textContent='正在检索扩展馆藏…'
 async function scan(){
 while(queue.length&&id===token){
  const i=queue.shift()
  try{
   const idx=await get('/archive/index'+i+'.json')
   let n=0
   idx.forEach(([t,a],j)=>{
    if((t.includes(q)||a.includes(q))&&n++<80)add(route(i,j),t+'　'+a,books[i][0])
   })
  }catch{failed++}
 }}
 await Promise.all(Array.from({length:4},scan))
 status.textContent=(count?'展示 '+count+' 条匹配结果':'没有找到匹配篇章')+' · 选本检索原文，扩展库检索书名、篇名和作者'+(failed?' · 部分索引加载失败':'')
 }
 }catch{status.textContent='网络异常，请重试。'}
}

const within=$('#within')
if(within){
 let pending,seq=0
 const prepare=()=>pending??=get('/'+within.dataset.id+'.json').catch(()=>{pending=null;return null})
 within.querySelector('input').addEventListener('focus',prepare)
 const hits=$('#hits'),field=within.querySelector('input')
 within.onsubmit=async e=>{
  e.preventDefault()
  const q=field.value.trim(),id=within.dataset.id,n=++seq
  if(!q)return
  hits.textContent='正在载入本书全文…'
  try{
   const bookData=await prepare()
   if(n!==seq)return
   const rows=[]
   bookData.forEach(([t,ps,author],i)=>{
    const j=ps.findIndex(s=>s.includes(q))
    if(j<0){if(t.includes(q)||author?.includes(q))rows.push(link('/read/'+id+'/'+(i+1)+'/',t,author));return}
    const at=ps[j].indexOf(q)
    const a=link('/read/'+id+'/'+(i+1)+'/#p'+j,t,'')
    a.lastChild.append(ps[j].slice(Math.max(0,at-14),at),el('mark',q),ps[j].slice(at+q.length,at+q.length+28))
    rows.push(a)
   })
   const bar=el('section')
   bar.append(el('small','匹配 '+rows.length+' '+within.dataset.unit),btn('返回目录',()=>{hits.replaceChildren();field.value='';field.focus()}))
   hits.replaceChildren(bar,...rows)
  }catch{hits.textContent='加载失败，请重试。'}
 }
 field.oninput=()=>{seq++;hits.replaceChildren()}
}
if(within?.dataset.pending)within.requestSubmit()
