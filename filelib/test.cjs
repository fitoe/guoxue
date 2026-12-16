const {pack,read}=require('./build.cjs')
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
test('immutable files, book lookups and safe retries',t=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'guoxue-test-'))
 t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}))
 const books=read('examples/books.json')
 const first=pack(books,tmp)
 assert.equal(pack(books,tmp).created,0)
 const load=k=>read(path.join(tmp,k))
 function title(root){
   const book=load(load(root).books[0].key)
   return load(book.chunks[0].key)[0][0]
 }
 const before=title(first.root)
 books[0].rows[0][0]='校订题名'
 const second=pack(books,tmp)
 assert.equal(second.created,3)
 assert.equal(title(first.root),before)
 assert.equal(title(second.root),'校订题名')
 assert.throws(()=>pack([books[0],books[0]],tmp))
 assert.equal(load('current.json').root,second.root)
 fs.writeFileSync(path.join(tmp,second.root),'bad hash')
 assert.throws(()=>pack(books,tmp),/Corrupt object/)
})
test('incremental publication, recovery, rollback and stale-writer protection',async t=>{
 const {publish}=require('./publish.cjs')
 const worker=(await import('./worker.mjs')).default
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'guanlan-publish-'))
 t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}))
 const data=new Map()
 let version=0,conflict=false,broken=false
 const bucket={
   async get(key){return data.get(key)},
   async list(){return {objects:[...data.values()].filter(x=>x.key.startsWith('objects/'))}},
   async put(key,bytes,{onlyIf}){
     if(broken)throw Error('Interrupted upload')
     if(onlyIf?.etagMatches && (conflict||onlyIf.etagMatches!==data.get(key)?.etag))return null
     const obj={key,size:bytes.length,etag:String(++version),json:async()=>JSON.parse(bytes.toString())}
     data.set(key,obj);return obj
   }
 }
 const books=read('examples/books.json')
 const first=pack(books,tmp)
 assert.equal((await publish(bucket,tmp)).uploaded,5)
 assert.equal((await publish(bucket,tmp)).uploaded,0)
 books[0].rows[0][0]='<新版>'
 pack(books,tmp)
 broken=true
 await assert.rejects(publish(bucket,tmp),/Interrupted/)
 broken=false
 assert.equal((await (await bucket.get('current.json')).json()).root,first.root)
 assert.equal((await publish(bucket,tmp)).uploaded,3)
 const page=(p,method='GET')=>worker.fetch(new Request('https://test.invalid'+p,{method}),{LIBRARY:bucket})
 assert.match(await (await page('/work/tang/0/')).text(),/&lt;新版&gt;/)
 assert.equal((await page('/work/tang/3/')).status,404)
 assert.equal((await page('/objects/private.json')).status,404)
 assert.equal((await page('/','POST')).status,405)
 conflict=true
 await assert.rejects(publish(bucket,tmp,first.root),/conflict/)
 conflict=false
 assert.equal((await publish(bucket,tmp,first.root)).uploaded,0)
 assert.match(await (await page('/work/tang/0/')).text(),/鹿柴/)
})
