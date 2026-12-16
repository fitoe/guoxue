const fs = require('node:fs')
const path = require('node:path')
const { createHash, randomUUID } = require('node:crypto')
const read = file => JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''))
const hash = bytes => createHash('sha256').update(bytes).digest('hex')

function* siteBooks(root) {
  const dir = path.join(root, 'public/archive')
  const catalog = read(path.join(dir, 'catalog.json'))
  for (const [id, [name, channel, count, size]] of catalog.entries()) {
    if (!Number.isSafeInteger(size) || size < 1) throw Error('Invalid page size')
    function* parts(){
      for(let offset=0; offset<count; offset+=size){
        const rows=read(path.join(dir, id+'-'+offset/size+'.json'))
        if(rows.length!==Math.min(count-offset,size))throw Error('Missing rows in '+name)
        yield rows
      }
    }
    yield {id:'archive-'+id,name,legacy:'/archive/#'+id+'/',parts:parts()}
  }
  for(const file of ['books.json','novels.json']){
    for(const {id,name,rows} of read(path.join(root,file))){
      yield {id:'book-'+id,name,legacy:'/read/'+id+'/',base:1,rows}
    }
  }
}

function* split(rows){
  let part=[],bytes=0
  for(const [title,author,body] of rows){
    const row=[title,author,Array.isArray(body)?body.join('\n'):body]
    const size=Buffer.byteLength(JSON.stringify(row))+1
    if(part.length && (part.length>=128 || bytes+size>512*1024)){
      yield part;part=[];bytes=0
    }
    part.push(row);bytes+=size
  }
  if(part.length)yield part
}

function pack(books, out){
  const stats={records:0,created:0,reused:0,bytes:0}
  const ids=new Set(),catalog=[]
  function write(data){
    const bytes=Buffer.from(JSON.stringify(data)),digest=hash(bytes)
    const key='objects/'+digest.slice(0,2)+'/'+digest+'.json'
    const file=path.join(out,key)
    fs.mkdirSync(path.dirname(file),{recursive:true})
    if(fs.existsSync(file)){
      if(hash(fs.readFileSync(file))!==digest)throw Error('Corrupt object '+key)
      stats.reused++
    }else{
      const tmp=file+'.'+randomUUID()
      fs.writeFileSync(tmp,bytes,{flag:'wx'})
      fs.renameSync(tmp,file)
      stats.created++
      stats.bytes+=bytes.length
    }
    return key
  }
  for(const {id,name,legacy,base=0,parts,rows} of books){
    if(!/^[a-z0-9_-]+$/i.test(id)||typeof id!=='string'||ids.has(id)||typeof name!=='string'||!name.trim())throw Error('Invalid or duplicate book '+id)
    ids.add(id)
    const chunks=[]
    let count=0
    for(const group of parts||split(rows)){
      if(!group.length||group.some(r=>!Array.isArray(r)||r.length!==3||r.some(x=>typeof x!=='string')||!r[2].trim()))throw Error('Invalid record in '+id)
      chunks.push({start:count,length:group.length,key:write(group)})
      count+=group.length
    }
    if(!count)throw Error('Empty book '+id)
    catalog.push({id,name,count,key:write({id,name,count,legacy,base,chunks})})
    stats.records+=count
  }
  if(!catalog.length)throw Error('Empty library')
  const root=write({schema:1,books:catalog})
  const tmp=path.join(out,'current.'+randomUUID())
  fs.writeFileSync(tmp,JSON.stringify({schema:1,root}))
  fs.renameSync(tmp,path.join(out,'current.json'))
  return {...stats,books:catalog.length,root}
}
if(require.main===module){
  const site=process.argv[2]==='--site'
  const out=path.resolve(site?'snapshot':'preview')
  const books=site?siteBooks(process.cwd()):read(process.argv[2]||'examples/books.json')
  const report=pack(books,out)
  if(!site){
    for(const f of ['filelib/index.html','filelib/reader.js','public/style.css','public/edition.css','public/印.svg']){
      fs.copyFileSync(f,path.join(out,path.basename(f)))
    }
  }
  console.log(JSON.stringify(report,null,2))
}
module.exports={pack,read,siteBooks}
