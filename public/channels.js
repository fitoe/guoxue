const rail=document.querySelector('.rail')
if(rail){
 const field=document.querySelector('#titles'),groups=document.querySelectorAll('.division')
 let active=0
 function filter(){
 let total=0
 rail.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',active===i))
 groups.forEach((group,i)=>{
 let found=false
 for(const a of group.querySelectorAll('.register a')){
 a.hidden=!a.firstChild.textContent.includes(field.value.trim())
 if(!a.hidden)found=true
 }
 group.hidden=!found||!!active&&active!==i+1
 if(!group.hidden)total++
 })
 document.querySelector('#empty').hidden=!!total
 }
 rail.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{active=i;filter()})
 field.oninput=filter
 filter()
}
