module.exports=({cat,fs,page,esc,link})=>{
 for(const [id,[name,c,total,size]] of cat.entries()){
 const count=Math.ceil(total/size),dest=k=>'/collection/'+id+'/'+(k?k+1+'/':'')
 const part=size===50?'段':'条'
 const archive='/archive/#'+id
 for(let k=0;k<count;k++){
 const start=k*size,end=Math.min(total,start+size)
 const rows=JSON.parse(fs.readFileSync('public/archive/'+id+'-'+k+'.json','utf8'))
 if(rows.length!==end-start)throw Error(name+' '+k)
 const title=name+'目录'+(count>1?' · 第'+(start+1)+'至'+end+part:'')
 const links=rows.map(([t,a,p],j)=>link(archive+'/'+(start+j),'<small>'+(start+j+1)+'</small><span>'+esc(t)+'</span><em>'+esc(size===50?p.trim().slice(0,24):a||p.trim().slice(0,24))+'</em>')).join('')
 const sample=rows.slice(0,5).map(([t,a,p])=>[t,a,p.trim().slice(0,15)].filter(Boolean).join(' ')).join('；')
 const pager=count>1?'<div class="turn">'+(k?link(dest(k-1),'← 上页'):'<span></span>')+'<div>'+[...new Set([0,k-2,k-1,k,k+1,k+2,count-1])].filter(n=>n>=0&&n<count).sort((a,b)=>a-b).map(n=>k===n?'<b>'+(n+1)+'</b>':link(dest(n),n+1)).join('')+'</div>'+(k+1<count?link(dest(k+1),'下页 →'):'<span></span>')+'</div>':''
 const jump=count>1?'<form class="locate" onsubmit="event.preventDefault();const n=this.elements[0].valueAsNumber,k=Math.floor((n-1)/this.dataset.size);location.href=this.dataset.path+(k?k+1+&quot;/&quot;:&quot;&quot;)+&quot;?n=&quot;+n" data-size="'+size+'" data-path="'+dest(0)+'"><input aria-label="序号" placeholder="输入序号" type="number" min="1" max="'+total+'" required><button>定位</button></form>':''
 const mountains=name==='山海经'?'<div class="chips">'+require('./public/data/mountains.json').map(([t,n,l])=>link(archive+'/'+n+'/'+l,esc(t))).join('')+'</div>':''
 const search='<form id="findText" data-archive="'+id+'"><input type="search" aria-label="检索本书正文" placeholder="检索本书正文，按原文字形输入" maxlength="60" required><button>搜正文</button></form><div id="passages" aria-live="polite"></div>'
 const content='<div class="catalogue" data-prefix="'+archive+'/"><div class="folioTitle"><div>'+link('/books/','典籍总目')+'　／　共 '+total+' '+part+'<h1>'+esc(name)+'</h1>'+link(archive,'原文预览 →')+'</div>'+jump+'</div>'+(id===130?'<p>本版缺第十八出。</p>':'')+search+mountains+pager+'<div class="folioList">'+links+'</div>'+pager+'</div>'
 page(dest(k),title,content,c===7?-2:c,title+'。共 '+total+' '+part+'。'+sample.slice(0,120))
 }
 }
}
