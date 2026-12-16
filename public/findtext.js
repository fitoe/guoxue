;document.addEventListener('DOMContentLoaded',()=>{
 const form=$('#findText')
 if(!form)return
 const field=form.querySelector('input'),out=$('#passages')
 let active
 function clear(){active?.abort();active=null;out.replaceChildren()}
 field.oninput=clear
 form.onsubmit=async e=>{
 e.preventDefault();clear()
 const q=field.value.trim()
 if(!q)return
 const request=active=new AbortController(),signal=request.signal
 const status=el('small'),stop=btn('停止',()=>request.abort()),close=btn('收起',clear),bar=el('div','','controls'),rows=el('div')
 const id=form.dataset.archive,[,,total,size]=(await catalog())[id]
 if(signal.aborted)return
 const pages=Math.ceil(total/size)
 bar.append(status,stop,close);out.append(bar,rows)
 let done=0,failures=0,hits=0,next=0
 const progress=()=>status.textContent='已检索 '+done+' / '+pages+' 页　匹配 '+hits+' 条'+(failures?'　'+failures+' 页加载失败':'')+(signal.aborted?'　已停止':'')
 progress()
 const run=async()=>{
 while(next<pages&&!signal.aborted){
 const k=next++
 let data
 try{
 const r=await fetch('/archive/'+id+'-'+k+'.json',{signal})
 if(!r.ok)throw Error()
 data=await r.json()
 }catch{if(signal.aborted)return;failures++;progress();continue}
 if(signal.aborted)return
 const batch=el('div');batch.dataset.page=k
 data.forEach(([title,author,body],j)=>{
 const at=body.indexOf(q)
 if(at<0)return
 hits++
 if(hits>150)return
 const para=body.slice(0,at).split('\n').length-1
 const a=el('a');a.href=route(id,k*size+j)+'/'+para
 a.append(el('small',(k*size+j+1)+'　'+title+'　'+author),el('p'))
 a.lastChild.append(body.slice(Math.max(0,at-24),at),el('mark',q),body.slice(at+q.length,at+q.length+38))
 batch.append(a)
 })
 if(batch.childElementCount)rows.insertBefore(batch,Array.from(rows.children).find(x=>+x.dataset.page>k)||null)
 done++;progress()
 if(hits>=150)request.abort()
 }
 }
 await Promise.all([run(),run(),run()])
 stop.remove();progress()
 if(hits>=150)status.textContent='已列出 150 条，请缩小检索范围。'
 }
})

