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
