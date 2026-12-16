const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const route=(id,n)=>'/work/'+id+'/'+n+'/'
const contents=(id,n=0)=>'/volume/'+id+'/'+n+'/'
const a=(href,label)=>'<a href="'+esc(href)+'">'+esc(label)+'</a>'
function page(title,body,status=200){
  const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>${esc(title)} · 观澜书院</title>
<style>
*{box-sizing:border-box}body{width:min(92%,920px);margin:auto;color:#173332;font:18px/1.9 "Songti SC",SimSun,serif}
header,nav,.index a{display:flex;justify-content:space-between;align-items:center;gap:16px}
header{padding:1em 0;border-bottom:3px double #889893}header a{font:29px KaiTi,serif;letter-spacing:.1em}
a{color:inherit;text-decoration:none}a:hover,nav a,small{color:#94382b}
h1{font:30px/1.6 KaiTi,serif;overflow-wrap:anywhere}small,nav,input,button{font:15px/1.8 system-ui}
.index{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 36px}
.index a{border-bottom:1px solid #d9e0df;padding:13px 0;overflow-wrap:anywhere}
.index span{color:#5b7371;font:14px system-ui;flex-shrink:0;max-width:36%}
nav{margin:22px 0}article{max-width:740px;margin:36px auto;font-size:21px;line-height:2.1;overflow-wrap:anywhere}
article h1,article>div,.verse{text-align:center}a:target,article p:target{border-left:3px solid #a04535;padding-left:12px}
input,button{border:1px solid #9fb7ae;padding:7px 12px;background:white}input{width:65%}button{background:#234444;color:white}
footer{margin:48px 0} @media(max-width:680px){.index{display:block}article{font-size:19px}header a{font-size:23px}}
</style><header><a href="/">观澜书院</a><small>经史子集</small></header><main>${body}</main><footer>${a('/','典籍总目')}</footer></html>`
  return new Response(html,{status,headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}})
}
const missing=()=>page('未找到篇章','<h1>未找到篇章</h1>',404)
async function get(bucket,key){
  if(key!=='current.json'&&!/^objects\/[0-9a-f]{2}\/[0-9a-f]{64}\.json$/.test(key))throw Error('Bad key')
  const obj=await bucket.get(key)
  if(!obj)throw Error('Missing object')
  return obj.json()
}
async function render(request,bucket){
  const url=new URL(request.url),path=url.pathname
  if(path==='/archive/'||path==='/archive')return page('典籍阅读',`<script>
const m=location.hash.match(/^#(\\d+)\\/(\\d+)(?:\\/(\\d+))?$/)
const book=location.hash.match(/^#(\\d+)$/)
if(m)location.replace('/work/archive-'+m[1]+'/'+m[2]+'/'+(m[3]?'#p'+m[3]:''))
else if(book)location.replace('/volume/archive-'+book[1]+'/0/')
</script><p>请选择典籍及篇章。</p>`)
  const match=path.match(/^\/(work|volume|read)\/([a-zA-Z0-9_-]+)\/(\d+)\/?$/)
  const collection=path.match(/^\/collection\/(\d+)(?:\/(\d+))?\/?$/)
  const bookPath=path.match(/^\/book\/([a-zA-Z0-9_-]+)\/?$/)
  if(!match&&!collection&&!bookPath&&path!=='/')return missing()
  const current=await get(bucket,'current.json')
  const {books}=await get(bucket,current.root)
  if(path==='/'){
    const q=(url.searchParams.get('q')||'').trim().slice(0,64)
    const list=books.filter(b=>b.name.includes(q))
    return page('典籍总目','<h1>典籍总目</h1><form><input aria-label="书名" name="q" placeholder="按书名查找" value="'+esc(q)+'"><button>检索</button></form><p>'+list.length+' 种</p><div class="index">'+list.map(b=>'<a href="'+contents(b.id)+'">'+esc(b.name)+'<span>'+b.count+' 条</span></a>').join('')+'</div>')
  }
  const [_,mode,id,n]=match|| (bookPath?['','volume','book-'+bookPath[1],0]:['','volume','archive-'+collection[1],Number(collection[2]||1)-1])
  const ref=books.find(b=>b.id===(mode==='read'?'book-'+id:id))
  if(!ref)return missing()
  const book=await get(bucket,ref.key)
  const offset=Number(n)-(mode==='read'?1:0)
  const index=mode==='volume'?offset:book.chunks.findIndex(c=>c.start<=offset&&offset<c.start+c.length)
  if(collection && url.searchParams.has('n')){
    const number=Number(url.searchParams.get('n'))
    if(!Number.isSafeInteger(number)||number<1||number>book.count)return missing()
    const target=book.chunks.findIndex(c=>c.start<=number-1&&number-1<c.start+c.length)
    return new Response(null,{status:302,headers:{Location:contents(book.id,target)+'#n'+number}})
  }
  const chunk=book.chunks[index]
  if(!chunk)return missing()
  const rows=await get(bucket,chunk.key)
  const pager=(i,total,make,label)=>'<nav>'+(i?a(make(i-1),'← 上一'+label):'<span></span>')+'<span>'+(i+1)+' / '+total+'</span>'+(i+1<total?a(make(i+1),'下一'+label+' →'):'<span></span>')+'</nav>'
  if(mode==='volume'){
    const nav=pager(index,book.chunks.length,k=>contents(book.id,k),'页')
    return page(book.name,'<h1>'+esc(book.name)+'</h1>'+nav+'<div class="index">'+rows.map(([t,author],i)=>{
      const j=i+chunk.start
      return '<a id="n'+(j+1)+'" href="'+route(book.id,j)+'">'+(j+1)+'　'+esc(t)+'<span>'+esc(author)+'</span></a>'
    }).join('')+'</div>'+nav)
  }
  const [title,author,text]=rows[offset-chunk.start]
  const nav=pager(offset,book.count,k=>route(book.id,k),'篇')
  const paragraphs=text.split('\n').map((s,i)=>'<p id="p'+i+'">'+esc(s)+'</p>').join('')
  return page(title,'<nav>'+a(contents(book.id,index)+'#n'+(offset+1),book.name+' · 目录')+'</nav><article><h1>'+esc(title)+'</h1><div>'+esc(author)+'</div><section class="'+(text.length<140?'verse':'')+'">'+paragraphs+'</section></article>'+nav)
}
export default {
 async fetch(request,env){
   if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}})
   try{
     const res=await render(request,env.LIBRARY)
     return request.method==='HEAD'?new Response(null,{status:res.status,headers:res.headers}):res
   }catch{
     return page('书库暂时不可用','<h1>书库暂时不可用</h1><p>请稍后重试。</p>',503)
   }
 }
}
