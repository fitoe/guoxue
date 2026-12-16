const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const dir=path.resolve('preview')
const names=['index.html','style.css','edition.css','reader.js','印.svg','current.json']
const types={html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',json:'application/json'}
http.createServer((req,res)=>{
  let key
  try{key=decodeURIComponent(req.url.split('?')[0].slice(1))||'index.html'}catch{res.writeHead(400).end();return}
  if(!names.includes(key)&&!/^objects\/[a-f0-9]{2}\/[a-f0-9]{64}\.json$/.test(key)){res.writeHead(404).end();return}
  fs.readFile(path.join(dir,key),(err,bytes)=>{
    if(err){res.writeHead(404).end();return}
    res.writeHead(200,{'Content-Type':types[key.split('.').pop()]+'; charset=utf-8',
      'Cache-Control':key.startsWith('objects/')?'public, max-age=31536000, immutable':'no-store'})
    res.end(bytes)
  })
}).listen(4381,'127.0.0.1',()=>console.log('http://127.0.0.1:4381/'))
