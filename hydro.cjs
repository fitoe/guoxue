const fs=require('fs')
const region=(x,y)=>x>105&&x<123&&y>26&&y<39
const parts=[]
for(const f of ['rivers','lakes'])for(const {properties:p,geometry:g} of require('../../work/'+f+'.json').features){
 const lines=g.type==='Polygon'||g.type==='MultiLineString'?g.coordinates:g.type==='MultiPolygon'?g.coordinates.flat():[g.coordinates]
 for(let line of lines){
 if(!line.some(([x,y])=>region(x,y)))continue
 const path=line.map(([x,y],i)=>(i?'L':'M')+Math.round(80+(x-108)*70)+' '+Math.round(440-(y-29)*54)).join('')
 if(path.length>50)parts.push([path,f==='lakes',p.name])
 }
}
console.log([...new Set(parts.map(x=>x[2]))])
fs.writeFileSync('public/data/river.json',JSON.stringify(parts))
