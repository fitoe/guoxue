const fs = require('node:fs')
const path = require('node:path')
const { createHash,randomUUID } = require('node:crypto')
const { read } = require('./build.cjs')
const pattern = /^objects\/([a-f0-9]{2})\/([a-f0-9]{64})\.json$/

function inspect(dir,root){
  const objects = new Map()
  function load(key) {
    const match = pattern.exec(key)
    if(!match || !match[2].startsWith(match[1]))throw Error('Invalid object key')
    const data=fs.readFileSync(path.join(dir,key))
    if(createHash('sha256').update(data).digest('hex')!==match[2])throw Error('Invalid digest '+key)
    objects.set(key,data.length)
    return JSON.parse(data)
  }
  const catalog=load(root)
  if(catalog.schema!==1||!catalog.books.length)throw Error('Invalid catalog')
  for(const b of catalog.books){
    const book=load(b.key)
    if(book.id!==b.id||book.count!==b.count)throw Error('Inconsistent book')
    let offset=0
    for(const chunk of book.chunks){
      const rows=load(chunk.key)
      if(!Array.isArray(rows)||!rows.length||rows.length!==chunk.length||offset!==chunk.start)throw Error('Inconsistent chunk')
      offset+=rows.length
    }
    if(offset!==b.count)throw Error('Missing rows')
  }
  return objects
}

async function publish(bucket,dir,root=read(path.join(dir,'current.json')).root){
  const old=await bucket.get('current.json')
  const previous=old?(await old.json()).root:null
  const files=inspect(dir,root)
  let cursor
  do {
    const page=await bucket.list({prefix:'objects/',cursor})
    for(const obj of page.objects){
      if(files.has(obj.key)&&files.get(obj.key)!==obj.size)throw Error('Unexpected remote size '+obj.key)
      files.delete(obj.key)
    }
    cursor=page.truncated?page.cursor:undefined
  }while(cursor)
  const pending=files.keys()
  async function upload(){
    for(const key of pending){
      const bytes=fs.readFileSync(path.join(dir,key))
      const result=await bucket.put(key,bytes,{
        sha256:key.slice(-69,-5),httpMetadata:{contentType:'application/json'}
      })
      if(!result || result.size!==bytes.length)throw Error('Failed upload '+key)
    }
  }
  const jobs=await Promise.allSettled(Array.from({length:4},upload))
  for(const job of jobs)if(job.status==='rejected')throw job.reason
  if(previous!==root){
    const onlyIf=old?{etagMatches:old.etag}:new Headers({'If-None-Match':'*'})
    const result=await bucket.put('current.json',JSON.stringify({schema:1,root,previous}),{onlyIf})
    if(!result)throw Error('Release conflict. Recheck current.json before retrying.')
  }
  return {root,previous,uploaded:files.size,switched:previous!==root}
}

async function main(){
  const {getPlatformProxy}=require('wrangler')
  const args=process.argv.slice(2)
  const remote=args.includes('--remote')
  const dir=args.includes('--site')?'snapshot':'preview'
  const revision=args.find(s=>s.startsWith('--root='))?.slice(7)
  for(const arg of args)if(!['--site','--remote'].includes(arg)&&!arg.startsWith('--root='))throw Error('Unknown option '+arg)
  const local='wrangler.r2.jsonc'
  const configPath=remote?'.r2-'+randomUUID()+'.json':local
  if(remote){
    const config=read(local)
    config.r2_buckets[0].remote=true
    fs.writeFileSync(configPath,JSON.stringify(config),{flag:'wx'})
  }
  let proxy
  try{
    proxy=await getPlatformProxy({configPath,remoteBindings:remote})
    const result=await publish(proxy.env.LIBRARY,dir,revision)
    console.log({target:remote?'remote staging':'local',...result})
  }finally{
    if(proxy)await proxy.dispose()
    if(remote)fs.unlinkSync(configPath)
  }
}
module.exports={publish,inspect}
if(require.main===module)main().catch(err=>{console.error(err.message);process.exitCode=1})
