const $=s=>document.querySelector(s)
async function get(key){
  if(key!=='current.json'&&!/^objects\/[a-f0-9]{2}\/[a-f0-9]{64}\.json$/.test(key))throw Error('Unexpected key')
  const response=await fetch(key)
  if(!response.ok)throw Error(key)
  return response.json()
}
function anchor(label,id,n){
  const a=document.createElement('a')
  a.href='#'+id+'/'+n
  a.textContent=label
  return a
}
let revision=0
async function showWork(){
  const ticket=++revision
  try{
    const current=await get('current.json')
    const {books}=await get(current.root)
    const [id,index]=location.hash.slice(1).split('/')
    const selected=books.find(b=>b.id===id)||books[0]
    const n=Number(index)||0
    const {chunks}=await get(selected.key)
    const part=chunks.find(c=>n>=c.start&&n<c.start+c.length)
    const [title,author,text]=(await get(part.key))[n-part.start]
    if(ticket!==revision)return
    $('#catalog').replaceChildren(...books.map(b=>{
      const a=anchor(b.name,b.id,0)
      if(b===selected)a.setAttribute('aria-current','true')
      return a
    }))
    $('#pages').replaceChildren(n?anchor('← 上一篇',selected.id,n-1):document.createElement('span'),
      (n+1)+' / '+selected.count,n+1<selected.count?anchor('下一篇 →',selected.id,n+1):document.createElement('span'))
    $('h1').textContent=title
    document.title=title+' · 观澜书院'
    $('#author').textContent=author
    $('#text').classList.toggle('long',text.length>160)
    $('#text').textContent=text
    scrollTo(0,0)
  }catch(e){
    if(ticket===revision){$('#text').textContent='篇章载入失败，请返回首页重试。';console.error(e)}
  }
}
addEventListener('hashchange',showWork)
showWork()

