const fs=require('fs')
const topics={
时序:'春 夏 秋 冬 早春 暮春 春风 秋风 春雨 秋雨 春色 秋色 东风 西风 清明 重阳 月夜 除夜 中秋 暮雪 初晴 夜雨 春日 冬日 夕阳 黄昏 日暮 斜阳 残阳 晨光 寒夜 夜深 残月 新月 落日 明月 清晨',
山河:'山 水 江 河 海 湖 溪 泉 瀑 岭 峰 石 沙 岸 洲 渚 渡 峡 关 山水 青山 空山 孤山 南山 云山 春山 千山 万山 江南 长江 黄河 西湖 洞庭 渭水 汉水 秦淮 巴山 衡阳 洛阳 长安 金陵 姑苏 扬州 成都 杭州 苏州 荆门 燕山 潇湘 长城 庐山 泰山 峨眉 嘉陵 潼关 西塞 华山 钟山',
草木:'梅 兰 竹 菊 莲 荷 松 柏 桂 柳 桃 李 梨 杏 萱 桑 花 草 树 叶 落花 桃花 梨花 杏花 梅花 荷花 芙蓉 芦苇 杨柳 杨花 芭蕉 梧桐 青松 红叶 落木 芳草 春草 蔷薇 牡丹 海棠 杜鹃 芦花 野花 莲花 红豆',
物候:'风 雨 云 雪 霜 露 雾 烟 雷 星 月 天 霞 虹 闪电 风雨 白云 浮云 飞雪 白雪 细雨 烟雨 寒雨 清风 凉风 白露 风雪 斜风 碧空 银河 星河 云霞',
禽兽:'鸟 雁 鹤 马 鱼 猿 猴 鹿 蝶 蛙 蝉 虫 蜂 龙 凤 虎 犬 牛 羊 鸡 鸥 燕 莺 鹭 鸿雁 孤雁 白鹭 黄鹂 鸳鸯 子规 孤鸿 寒蝉',
人间:'故乡 思乡 乡心 乡愁 客愁 归心 归去 归来 故人 相思 离别 送别 相逢 远行 孤独 寂寞 春愁 愁 梦 旅 归 送 别 家乡 少年 白发 人生 岁月 知己 佳人 怀古 君子 美人 田园 农家 隐居 读书 学问 父 母 兄 弟 子孙',
器物:'琴 棋 书 画 酒 茶 笛 箫 钟 鼓 剑 灯 舟 帆 船 桥 楼 台 亭 阁 寺 塔 门 窗 帘 烛 衣 镜 纸 墨 笔 诗 歌 孤舟 扁舟 轻舟 孤帆 渔舟 客船 酒杯 玉笛 胡笳',
边塞:'边塞 塞上 边城 大漠 黄沙 烽火 玉门 阳关 胡天 战场 将军 明君 天子 沙场 铁马 征人 军 营 骑 城 旗 长安道'
}
const groups={},lines=[],seen=new Set()
const cat=require('./public/archive/catalog.json')
for(const name of ['全唐诗','全宋词','宋诗','元曲','纳兰性德','花间集']){
 const i=cat.findIndex(b=>b[0]===name)
 for(let n=0;n<Math.ceil(cat[i][2]/400);n++){
  const rows=JSON.parse(fs.readFileSync('public/archive/'+i+'-'+n+'.json'))
  rows.forEach(([t,a,p],j)=>{
   if(!a||/[□�]/.test(t+a))return
   const s=p.split(/[。！？\n]/).find(s=>/^[\u3400-\u9fff]{5,7}，[\u3400-\u9fff]{5,7}$/.test(s))
   if(!s||seen.has(s))return
   seen.add(s)
   lines.push([s+'。',t,a,i,j+n*400])
  })
 }
}
const save=(n,x)=>fs.writeFileSync('public/data/'+n+'.json',JSON.stringify(x))
let seed=71
for(let i=lines.length-1;i>0;i--){seed=seed*16807%2147483647;let j=seed%(i+1);[lines[i],lines[j]]=[lines[j],lines[i]]}
let index=0
for(let [g,names] of Object.entries(topics)){
 groups[g]=[]
 for(let q of names.split(' ')){
  const matches=lines.filter(x=>x[0].includes(q))
  if(!matches.length)continue
  groups[g].push([q,index,matches.length])
  save('verse'+index++,matches.slice(0,80))
 }
}
save('topics',groups)
save('quotes',lines.slice(0,3500))
for(let i=0;i<lines.length;i+=3000)save('lines'+Math.floor(i/3000),lines.slice(i,i+3000))
save('linecount',lines.length)
console.log(index,lines.length)
