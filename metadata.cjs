module.exports=(path,title,desc,body,domain,esc)=>{
 const home=path==='/',reading=path.startsWith('/read/'),privatePage=['/404/','/desk/','/archive/'].includes(path)
 const extract=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()
 if(desc.startsWith('读唐诗宋词、')&&!home)desc=title+'。'+extract(body).slice(0,125)
 const cover=domain+'/mist-1080.webp',url=domain+path
 const data={'@context':'https://schema.org','@type':home?'WebSite':reading?'Article':/^\/(collection|book|writer|channel)\//.test(path)?'CollectionPage':'WebPage',name:home?'观澜书院':title,url,description:desc,inLanguage:'zh-CN'}
 if(reading)data.headline=title
 const titleTag=esc(title+' · 观澜书院')
 return '<meta name="description" content="'+esc(desc)+'">'+(privatePage?'<meta name="robots" content="noindex,follow">':'')+'<meta property="og:title" content="'+titleTag+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:site_name" content="观澜书院"><meta property="og:type" content="'+(reading?'article':'website')+'"><meta property="og:url" content="'+url+'"><meta property="og:image" content="'+cover+'"><script type="application/ld+json">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script>'+(home?'<link rel="preload" as="image" href="/mist-1080.webp" media="(max-width:760px)" fetchpriority="high"><link rel="preload" as="image" href="/mist-2100.webp" media="(min-width:761px)" fetchpriority="high">':'')
}
