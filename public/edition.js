;(()=>{
const one=s=>document.querySelector(s),button=one('#menu'),nav=one('#navigation')
function menu(open){
 button.setAttribute('aria-expanded',open)
 button.setAttribute('aria-label',open?'收起导航':'展开导航')
 nav.classList.toggle('open',open)
}
button.onclick=()=>menu(!nav.classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
document.addEventListener('click',e=>{if(!e.target.closest('header'))menu(false)})
if(!one('#daily'))return
const buttons=document.querySelectorAll('.filters button')
buttons.forEach((b,i)=>b.onclick=()=>{
 buttons.forEach((x,j)=>x.setAttribute('aria-pressed',j===i))
 document.querySelectorAll('.contents').forEach((x,j)=>x.hidden=i!==j)
})
function update(){
 const now=new Date(Date.now()+28800000),d=now.getUTCDate(),m=now.getUTCMonth()+1,y=now.getUTCFullYear(),index=Math.floor(now/86400000)+50000
 const daily=one('#daily'),almanac=one('#almanac')
 const [title,author,lines]=days.poems[index%320]
 const a=document.createElement('a');a.href='/read/tang/'+(index%320+1)+'/'
 for(const [tag,t] of [['h3',title],['small','唐　'+author],['p',lines.slice(0,4).join('\n')]]){
 const node=document.createElement(tag);node.textContent=t;a.append(node)
 }
 daily.replaceChildren(a)
 const [word,meaning,date]=days.words[index-50000-days.start]||[]
 const lunar=date||new Intl.DateTimeFormat('zh-CN-u-ca-chinese',{month:'long',day:'numeric',timeZone:'UTC'}).format(now)
 almanac.innerHTML='<div><b>'+String(d).padStart(2,'0')+'</b><span>'+y+'年'+m+'月　周'+'日一二三四五六'[now.getUTCDay()]+'<br>农历'+lunar+'</span></div><small>每日一典</small>'
 if(!word){almanac.querySelector('small').remove();almanac.append(Object.assign(document.createElement('a'),{href:'/today/',textContent:'每日一典'}));return}
 const to=document.createElement('a');to.href='/lex/?q='+encodeURIComponent(word);to.textContent=word
 const def=document.createElement('p');def.textContent=meaning
 almanac.append(to,def)
}
let days
fetch('/days.json').then(r=>r.json()).then(x=>{days=x;update()}).catch(()=>one('#almanac').innerHTML='<a href="/today/">查看今日历书 →</a>')
})()
