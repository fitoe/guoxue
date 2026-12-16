function resumeBook(container,prefix){
 const recent=read('recent').find(([p])=>p.startsWith(prefix))
 if(!recent)return
 const a=el('a','续读 · '+recent[1]+' →','resumeBook')
 a.href=recent[0];container.append(a)
 const row=Array.from(document.querySelectorAll('.toc a')).find(x=>x.href===a.href)
 if(row)row.classList.add('latest')
}
function groupedResults(q,valid,increment){
 const tabs=el('div','','resultTabs'),groups=new Map()
 results.append(tabs)
 let selected='全部'
 function update(){
 for(const [name,{button,box,n}] of groups){
 button.textContent=name+(n?' '+n:'')
 button.setAttribute('aria-pressed',name===selected)
 if(box)box.hidden=selected!=='全部'&&name!==selected
 }}
 function make(name){
 const button=btn(name,()=>{selected=name;update()}),box=name==='全部'?null:el('div','','matches')
 tabs.append(button)
 if(box)results.append(box)
 groups.set(name,{button,box,n:0})
 }
 make('全部')
 return (path,title,desc)=>{
 if(!valid())return
 const name=path.startsWith('/book/')||path.startsWith('/collection/')||/^\/archive\/#\d+$/.test(path)?'典籍':path.startsWith('/read/')?'选本':path.startsWith('/archive/')?'馆藏篇目':'人物与字词'
 if(!groups.has(name))make(name)
 const group=groups.get(name),a=link(path,title,desc)
 for(const child of a.children){
 const t=child.textContent,i=t.indexOf(q)
 if(i>=0)child.replaceChildren(t.slice(0,i),el('mark',q),t.slice(i+q.length))
 }
 group.box.append(a);group.n++;groups.get('全部').n++;increment();update()
 }
}
;(()=>{
const book=$('.contentsBook')
if(book)resumeBook($('.bookhead>div:last-child'),'/read/'+book.dataset.book+'/')
const input=$('nav input'),form=input.form,menu=el('div','','suggestions')
form.append(menu);menu.hidden=true;input.autocomplete='off'
let pending,index=-1,seq=0
const entries=()=>pending??=get('/entries.json').catch(e=>{pending=null;throw e})
function hide(){seq++;menu.hidden=true;index=-1}
async function suggest(){
 hide()
 const id=seq,q=input.value.trim()
 if(!q)return
 try{
 const list=await entries(),books=await catalog()
 if(id!==seq)return
 const choices=list.concat(books.map(([t],i)=>[t,'馆藏','/collection/'+i+'/'])).filter(([t])=>t.includes(q)).sort(([a],[b])=>a.indexOf(q)-b.indexOf(q)||a.length-b.length).slice(0,6)
 menu.replaceChildren(...choices.map(([t,a,p])=>{const x=el('a');x.href=p;x.append(el('span',t),el('small',a));return x}),btn('检索「'+q+'」',()=>form.requestSubmit()))
 menu.lastChild.type='button';menu.hidden=false
 }catch{hide()}
}
input.oninput=suggest;input.onfocus=suggest
form.addEventListener('submit',hide)
form.onfocusout=e=>{if(!form.contains(e.relatedTarget))hide()}
form.addEventListener('click',e=>{if(e.target.closest('a'))hide()})
input.onkeydown=e=>{
 if(menu.hidden)return
 if(e.key==='Escape'){hide();return}
 if(e.key==='Enter'&&index>=0){e.preventDefault();menu.children[index].click();return}
 if(!['ArrowDown','ArrowUp'].includes(e.key))return
 e.preventDefault()
 const n=menu.children.length
 index=index<0?(e.key==='ArrowDown'?0:n-1):(index+(e.key==='ArrowDown'?1:-1)+n)%n
 Array.from(menu.children).forEach((a,i)=>a.classList.toggle('chosen',i===index))
}
const panel=el('dialog','','chapterPanel')
document.body.append(panel)
function setup(){
 panel.close()
 const bar=$('.readerBar')
 if(!bar||bar.querySelector('.browse'))return
 const browse=btn('目录',async()=>{
 const list=el('div'),field=el('input'),head=el('div')
 field.type='search';field.placeholder='筛选当前目录';field.setAttribute('aria-label',field.placeholder)
 head.append(field,btn('关闭 ×',()=>panel.close()));panel.replaceChildren(head,list);panel.showModal()
 const path=current
 list.textContent='载入中…'
 try{
 let rows,href,offset=0
 if(path.startsWith('/archive/')){
 const [i,j]=path.split('#')[1].split('/'),size=(await catalog())[i][3],page=Math.floor(+j/size)
 offset=page*size;rows=await get('/archive/'+i+'-'+page+'.json');href=n=>route(i,offset+n)
 const all=el('a','全书目录 →');all.href='/collection/'+i+'/'+(page?page+1+'/':'')+'?n='+(+j+1);head.after(all)
 }else{
 const id=path.split('/')[2]
 rows=(await entries()).filter(r=>r[2].startsWith('/read/'+id+'/'));href=n=>rows[n][2]
 }
 const draw=()=>{
 const nodes=rows.flatMap(([t,a],n)=>{
 if(![t,a].some(s=>s?.includes(field.value.trim())))return []
 const x=el('a',(offset+n+1)+'　'+t)
 x.href=href(n);x.onclick=()=>panel.close()
 if(x.getAttribute('href')===path)x.setAttribute('aria-current','page')
 return [x]
 })
 list.replaceChildren(...(nodes.length?nodes:['没有匹配篇目']))
 list.querySelector('[aria-current]')?.scrollIntoView({block:'center'})
 }
 field.oninput=draw;draw()
 }catch{list.textContent='目录加载失败，请重新打开。'}
 })
 browse.className='browse';bar.prepend(browse)
}
addEventListener('reader',()=>queueMicrotask(setup));setup()
})()
;(()=>{
results.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(a?.href===location.href)closePanel()
})
if(!document.body.classList.contains('reading'))return
const track=el('div','','readTrack'),jump=btn('目录',()=>$('.browse')?.click())
jump.className='readJump'
document.body.append(track,jump)
function progress(){
 const text=$('.text')
 if(!text||!results.hidden||text.classList.contains('vertical')){
 jump.hidden=track.hidden=true;return
 }
 const rect=text.getBoundingClientRect()
 jump.hidden=rect.top>0||rect.bottom<0
 track.hidden=rect.height<innerHeight||rect.bottom<0
 track.style.width=Math.min(100,Math.max(0,-rect.top/(rect.height-innerHeight)*100))+'%'
}
addEventListener('scroll',progress,{passive:true})
addEventListener('resize',progress)
addEventListener('reader',()=>requestAnimationFrame(progress))
new MutationObserver(progress).observe(body,{subtree:true,attributes:true,attributeFilter:['class','hidden'],childList:true})
progress()
})()
;(()=>{
 const catalogue=$('.catalogue')
 if(!catalogue)return
 resumeBook($('.folioTitle>div'),catalogue.dataset.prefix)
 const n=+new URLSearchParams(location.search).get('n')
 if(n){
 const row=Array.from(document.querySelectorAll('.folioList small')).find(el=>+el.textContent===n)?.parentNode
 if(row){row.classList.add('located');row.scrollIntoView({block:'center'})}
 }
})()
