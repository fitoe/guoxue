module.exports=({fs,books,authors,book,url,link,esc,ch,channels})=>{
 const entries=authors.map((n,i)=>[n,'作者','/writer/'+i+'/'])
 for(const b of books){
 entries.push([b.name,'典籍',book(b)])
 b.rows.forEach(([t,a],i)=>entries.push([t,a||b.name,url(b,i)]))
 }
 fs.writeFileSync('dist/entries.json',JSON.stringify(entries))
 return b=>{
 const unit=b.c===6?'回':'篇'
 return `<div class="contentsBook" data-book="${b.id}"><div class="bookhead"><div class="binding"><span>${b.name}</span></div><div><small>${link(ch(b.c),channels[b.c])}　／　${b.rows.length} ${unit}</small><h1>${b.name}</h1><p>${b.desc}</p>${link(url(b,0),'从头阅读 →','start')}</div></div>
 <div class="bookline"><h2>目录</h2><form id="within" data-id="${b.id}" data-unit="${unit}"><input type="search" aria-label="检索本书全文" placeholder="搜篇名、作者或正文" required maxlength="40"><button>搜本书</button></form></div>
 <div id="hits" aria-live="polite"></div><div class="list toc">${b.rows.map(([t,a],i)=>link(url(b,i),'<small>'+String(i+1).padStart(2,'0')+'</small><span>'+esc(t)+'</span><em>'+esc(b.c===6?'':a)+'</em>')).join('')}</div></div>`
 }
}
