;(()=>{
const studio=$('.studio')
if(!studio)return
if($('.arts')){
 const figures=[...studio.querySelectorAll('figure')],strip=el('div','','prints')
 const viewer=el('dialog','','viewer'),tray=el('div'),pane=el('div','','viewport'),image=el('img')
 let factor=1
 function zoom(n){
 const x=(pane.scrollLeft+pane.clientWidth/2)/factor,y=(pane.scrollTop+pane.clientHeight/2)/factor
 factor=Math.min(6,Math.max(1,n))
 image.style.width=factor*100+'%'
 image.style.height=factor*100+'%'
 pane.scrollTo(x*factor-pane.clientWidth/2,y*factor-pane.clientHeight/2)
 }
 tray.append(btn('缩小',()=>zoom(factor/1.5)),btn('适屏',()=>zoom(1)),btn('放大',()=>zoom(factor*1.5)),btn('关闭 ×',()=>viewer.close()))
 pane.append(image);viewer.append(tray,pane);document.body.append(viewer)
 let drag
 pane.onpointerdown=e=>{if(e.pointerType==='mouse'){e.preventDefault();pane.setPointerCapture(e.pointerId);drag=[e.clientX+pane.scrollLeft,e.clientY+pane.scrollTop]}}
 pane.onpointermove=e=>{if(drag)pane.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY)}
 pane.onlostpointercapture=()=>drag=null
 function select(i){
 figures.forEach((f,j)=>{f.hidden=i!==j;strip.children[j].setAttribute('aria-pressed',i===j)})
 }
 figures.forEach((f,i)=>{
 const img=f.querySelector('img'),thumb=el('img'),b=btn('',()=>select(i))
 thumb.src=img.src;thumb.alt='';b.append(thumb,el('span',['照夜白图','夏山图','观鹅图','册页题跋','金粟山藏经'][i]));strip.append(b)
 f.querySelectorAll('a[href$=".webp"]').forEach(a=>a.onclick=e=>{
 if(e.ctrlKey||e.metaKey)return
 e.preventDefault();image.src=img.src;image.alt=img.alt;viewer.showModal();zoom(1);pane.scrollTo(0,0)
 })
 })
 figures[0].before(strip);select(0)
}
if($('.desk')){
 const bar=el('div','','shelfTabs'),panel=$('#panel')
 const panes={clips:$('.clippings'),poster:$('.posterLayout')}
 for(const key of ['saved','recent']){
 const box=el('div','','myBooks'),items=read(key)
 if(!items.length)box.append(el('p',key==='saved'?'在阅读页点击「收藏」保存篇章。':'读过的篇章会保存在这里。'))
 for(const item of items)box.append(link(...item))
 panel.append(box);panes[key]=box
 }
 panel.prepend(bar)
 function showPane(key){
 for(const [k,v] of Object.entries(panes))v.hidden=k!==key
 for(const b of bar.children)b.setAttribute('aria-pressed',b.dataset.pane===key)
 }
 for(const [key,name] of Object.entries({saved:'收藏',recent:'最近阅读',clips:'摘抄',poster:'海报'})){
 const b=btn(name,()=>showPane(key));b.dataset.pane=key;bar.append(b)
 }
 showPane(read('clips').length?'clips':read('saved').length?'saved':read('recent').length?'recent':'clips')
}
})()
