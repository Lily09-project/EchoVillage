'use strict'
const Reef=(()=>{
 const split=s=>s.split(' ')
 const zones=split('風鈴灘 翡翠林 白礁岬 暮光灣')
 const kinds=split('魚類 昆蟲 植物 礦物 化石 海洋生物 漂流信')
 const skills=kinds.concat(split('操帆 潛水 造船 尋跡 攝影'))
 const pets=split('斑海豹 水獺 小白鷺 燕鷗 虎斑貓 帝雉 海鸚 白柴犬 赤狐 企鵝 貓頭鷹 綠蠵龜')
 const palette=split('#e7654b #f4b142 #88cc71 #3cc4bb #59aaf4 #bc92ea #f39cc7 #fff5bb #9cadb4 #364668')
 const colors=split('柿紅 蜜橙 青蘋 薄荷 天藍 紫藤 桃粉 象牙 銀灰 午夜')
 const styles=split('水手服 風衣 斗篷 圍裙 連身褲 背心 制服 針織衫 雨衣 禮服 外套 浴衣 短衫 長裙 大衣')
 const outfit=i=>colors[i%10]+styles[Math.floor(i/10)]
 const mail=split('把我的船票留在窗邊。 等潮退了，一起撿玻璃吧。 燈塔今晚會亮三次。 木匣的鑰匙在鞋裡。 這是我第一次看見鯨魚。 風把你的歌帶了回來。 別替我留飯，船要明早才到。 借你的那把傘已經補好了。 鐘聲響起時，我也在想你。 海鳥又回到屋頂築巢了。 今年的第一朵花送給你。 我回來了，去碼頭找我吧。')
 const catalog=[
 '竹筴魚 鯖魚 鯛魚 虱目魚 飛魚 鱸魚 鯔魚 沙丁魚 鯡魚 秋刀魚 鮪魚 鰹魚 鱈魚 鰻魚 鮭魚 鱒魚 石斑魚 比目魚 鯧魚 鰈魚 劍旗魚 黑鮪魚 鬼頭刀 油魚 白帶魚 海鰻 鰺魚 金線魚 紅甘 青衣魚 鸚哥魚 小丑魚 藍倒吊 蝶魚 獅子魚 河豚 曼波魚 鮟鱇魚 彈塗魚 海龍 鯨鯊 雙髻鯊 大白鯊 狐鯊 地毯鯊 礁鯊 虎鯊 鋸鯊 魟魚 蝠鱝 電鰩 犁頭鰩 竹節魚 翻車魨幼魚 石狗公 花園鰻 雀鯛 隆頭魚 天竺鯛 刺魨 鮋魚 蝦虎魚 箱魨 刺尾鯛 紅娘魚 燈籠魚 玻璃魚 燕魚 大眼鯛 金梭魚 海鯰 軍曹魚 豆娘魚 狐狸魚 鰤魚 蘇眉魚 海鱺幼魚 尖嘴魚 刀魚 旗魚',
 '鳳蝶 粉蝶 斑蝶 蛺蝶 灰蝶 弄蝶 枯葉蝶 蛇目蝶 紫斑蝶 青帶鳳蝶 蜻蜓 豆娘 蟬 瓢蟲 天牛 金龜子 叩頭蟲 鍬形蟲 獨角仙 吉丁蟲 螢火蟲 竹節蟲 葉䗛 螳螂 蟋蟀 螽斯 蚱蜢 螻蛄 龍蝨 水黽 蜜蜂 熊蜂 胡蜂 食蚜蠅 草蛉 蟻獅 天蛾 尺蛾 蠶蛾 玉帶鳳蝶',
 '馬鞍藤 林投 木麻黃 海檬果 水筆仔 海茄苳 欖李 欖仁 黃槿 露兜樹幼苗 海桐 月桃 鐵炮百合 野薑花 海芋 山蘇 腎蕨 筆筒樹 姑婆芋 咸豐草 蘆葦 芒草 狗尾草 車前草 蒲公英 紫花酢漿草 馬齒莧 銅錢草 含羞草 牽牛花 蓮花 布袋蓮 睡蓮 香蒲 菖蒲 稻 米草 大葉藻 泰來草 圓葉水草 木槿 金銀花 九重葛 相思樹 榕樹 樟樹 松樹 桑樹 椰子樹 麵包樹',
 '石英 紫水晶 煙晶 黃水晶 長石 雲母 石榴石 橄欖石 黃鐵礦 方解石 孔雀石 藍銅礦 螢石 岩鹽 滑石 赤鐵礦 磁鐵礦 石膏 方鉛礦 閃鋅礦 金紅石 綠柱石 剛玉 電氣石 黃玉 鋯石 磷灰石 藍晶石 尖晶石 重晶石',
 '菊石 三葉蟲 海百合 腕足貝 珊瑚礁 鯊魚牙 琥珀蠅 蕨葉 貝殼 海膽 魚鱗 恐龍足跡 古鯨脊椎 鸚鵡螺 箭石 筆石 牙形石 有孔蟲 矽化木 魚龍肋骨 直角石 巨齒鯊牙 疊層石 蟹螯',
 '海星 海參 海膽 海兔 海馬 海葵 海綿 水母 章魚 烏賊 魷魚 花枝 小管 鸚鵡螺 鮑魚 牡蠣 扇貝 珍珠貝 蛤蜊 淡菜 海扇 鹿角珊瑚 腦珊瑚 軟珊瑚 黑珊瑚 管蟲 海鞘 海百合 蛇尾 陽燧足幼體 寄居蟹 招潮蟹 沙蟹 帝王蟹 梭子蟹 龍蝦 磷蝦 對蝦 槍蝦 螳螂蝦 鯨豚群 座頭鯨 抹香鯨 虎鯨 海豚 江豚 海獅 海豹 海象 海獺 海龜 玳瑁 儒艮 海牛 海蛇 海蛞蝓 寶螺 角螺 法螺 藤壺'
 ].map(split)
 catalog.push(mail.flatMap((_,i)=>zones.map(z=>z+'來信 '+(i+1))))
 const start=()=>({x:0,y:0,air:6,limit:false,boat:0,pet:-1,dress:-1,steps:0,
  book:catalog.map(row=>row.map(()=>0)),xp:skills.map(()=>0)})
 const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b
 const vector=(v,n,f)=>Array.isArray(v)&&v.length===n&&Array.from(v).every(f)
 const count=row=>row.filter(Boolean).length
 const total=d=>d.book.reduce((n,r)=>n+count(r),0)
 const tank=d=>6+d.boat*2
 function valid(d,day=1e9){
  if(!d||Object.keys(d).length!==10||!int(day,1,1e9)||!int(d.x,0,3)||!int(d.y,0,2)||!int(d.boat,0,3)||
   typeof d.limit!=='boolean'||!int(d.steps,0,1e12)||!int(d.air,1,tank(d))||
   ((!d.limit||!d.y)&&d.air!==tank(d))||!vector(d.xp,12,x=>int(x,0,30))||
   !vector(d.book,7,(r,i)=>vector(r,catalog[i].length,t=>int(t,0,day))))return false
  const n=total(d)
  return int(d.pet,-1,Math.min(11,Math.floor(n/5)-1))&&int(d.dress,-1,Math.min(149,n-1))
 }
 const events=split('順風 鯨群 星砂潮 漂流木 海霧')
 const tide=(d,day)=>(day+d.steps+d.x*2)%events.length
 const sites=[[1,2,6],[0,5],[3,4]]
 const price=d=>40*(d.boat+1)
 const rank=(d,i)=>Math.floor(d.xp[i]/3)
 function badges(d){
  const list=[]
  skills.forEach((name,i)=>{
   for(let j=1;j<=rank(d,i);j++)list.push(name+' '+j+' 級')
  })
  d.book.forEach((row,i)=>{
   for(let j=1;j<=4;j++)if(count(row)*4>=row.length*j)list.push(kinds[i]+' '+j*25+'%')
  })
  if(d.boat===3)list.push('遠洋船長')
  if(total(d)===332)list.push('群島館長')
  return list
 }
 // A move or survey takes one turn. No wall clock advances while menus are open.
 function act(old,coins,day,op,i){
  if(!valid(old,day)||!int(coins,0,1e12))return null
  const d={...old,xp:old.xp.slice(),book:old.book.map(r=>r.slice())}
  const train=(k,n=1)=>d.xp[k]=Math.min(30,d.xp[k]+n)
  const wave=tide(d,day)
  let msg='',turn=false
  switch(op){
   case 'move':
    if(!int(i,0,3)||i===d.x)return null
    d.x=i;train(7);turn=true;msg='抵達'+zones[i];break
   case 'down':
    if(d.y===2)return null
    d.y++;train(8);turn=true;msg='沿氣泡下潛。';break
   case 'up':
    if(!d.y)return null
    d.y=0;d.air=tank(d);msg='浮上海面，氧氣已補滿。';break
   case 'oxygen':
    d.limit=!d.limit;d.air=tank(d);break
   case 'upgrade':
    if(d.boat===3||d.y||coins<price(d))return null
    coins-=price(d);d.boat++;train(9,10);d.air=tank(d);msg='船艙擴建，氣瓶容量和調查津貼增加。';break
   case 'dress':d.dress=i;break
   case 'pet':d.pet=i;break
   case 'find':{
    if(!sites[d.y].includes(i))return null
    const j=d.book[i].findIndex((v,k)=>!v&&k%4===d.x)
    if(j<0)return null
    train(i,2);train(10);train(11);turn=true
    const gain=2+d.boat+rank(d,i)+(d.pet>=0?1:0)
    coins+=gain;d.book[i][j]=day
    msg='新展品「'+catalog[i][j]+'」＋'+gain+(i===6?'　'+mail[Math.floor(j/4)]:'')
    break
   }
   default:return null
  }
  if(turn){
   d.steps++
   if(wave===1){train(11,2);msg+='　拍到鯨尾！'}
   if(wave===2||wave===3){coins+=2;msg+='　拾獲'+events[wave]+' ＋2'}
   if(wave===4){train(10,2);msg+='　循霧笛辨位。'}
   if(d.y&&d.limit&&wave!==0&&!--d.air){
    d.y=0;d.air=tank(d);msg+='　氧氣用完，安全浮上海面。'
   }
  }
  if(valid(d,day)&&int(coins,0,1e12))return {data:d,coins,msg}
  return null
 }
 function play(op,i){
  const before=arch.reef,balance=arch.home.coins
  const result=act(before,balance,s.day,op,i)
  if(!result)return open('條件不足，進度未變。')
  arch.reef=result.data;arch.home.coins=result.coins
  if(!commitVoyage()){
   arch.reef=before;arch.home.coins=balance
   return open('未能儲存，已撤回操作。')
  }
  open(result.msg)
 }
 function show(title,body,choices){
  panel(title,body,choices,'')
  document.getElementById('shade').querySelector('article').dataset.mode='chart'
 }
 function open(msg=''){
  const d=arch.reef,n=total(d),buttons=[]
  const add=(label,op,i)=>buttons.push([label,()=>play(op,i)])
  for(const i of sites[d.y]){
   const left=d.book[i].filter((v,k)=>!v&&k%4===d.x).length
   if(left)add('調查'+kinds[i]+' · '+left,'find',i)
  }
  if(d.y<2)add(d.y?'下潛到海床':'潛入淺礁','down')
  if(d.y)add('上浮補氣','up')
  zones.forEach((name,i)=>{if(i!==d.x)add('往'+name,'move',i)})
  if(!d.y&&d.boat<3)add('升級船艙 ◉ '+price(d),'upgrade')
  add('氧氣限制 '+(d.limit?'開':'關'),'oxygen')
  buttons.push(['博物館 '+n+'/332',museum],['衣櫥與旅伴',()=>wear(false)],['回手札',()=>Almanac.open()])
  show(zones[d.x]+' · '+['潮間帶','淺礁','海床'][d.y]+'　◉ '+arch.home.coins,
   (msg?msg+'\n':'')+'船艙 '+d.boat+'/3　氧氣 '+(d.limit?d.air+'/'+tank(d):'∞')+'　'+events[tide(d,s.day)]+' · '+['本回合免耗氧','攝影加速','拾取金幣','拾取金幣','尋跡加速'][tide(d,s.day)]+'\n'+
   (d.dress<0?'郵差服':outfit(d.dress))+'　'+(d.pet<0?'獨行':pets[d.pet]+' 同行 ＋1')+'　點海圖換區或下潛',buttons)
  draw(d)
 }
 function museum(){
  const d=arch.reef,b=badges(d)
  show('群島博物館 · '+total(d)+'/332','每區各有不同藏品。調查後自動入館，每升一級該類津貼多一枚。\n'+
   skills.map((v,i)=>v+' '+rank(d,i)).join('　'),
   kinds.map((name,i)=>[name+' '+count(d.book[i])+'/'+catalog[i].length,()=>shelf(i)])
    .concat([['成就 '+b.length+'/150',()=>shelf(7)],['回海圖',()=>open()]]))
 }
 function pages(rows,page,go){
  if(page)rows.push(['上頁',()=>go(page-1)])
  rows.push(['下頁',()=>go(page+1)])
 }
 function shelf(i,p=0){
  const d=arch.reef,isBadge=i===7
  const rows=isBadge?badges(d):catalog[i].map((name,j)=>{
   const day=d.book[i][j]
   return zones[j%4]+' · '+(day?'第 '+day+' 天　'+name+(i===6?'「'+mail[Math.floor(j/4)]+'」':''):'尚待調查')
  })
  const buttons=[]
  pages(buttons,p,k=>shelf(i,k))
  if((p+1)*8>=rows.length)buttons.pop()
  buttons.push(['回展館',museum])
  show((kinds[i]||'成就')+' · '+(p+1)+'/'+Math.max(1,Math.ceil(rows.length/8)),
   (isBadge?'技能每級、各展櫃每滿四分之一、滿級船艙和全館集滿都能獲章。\n':'')+rows.slice(p*8,p*8+8).join('\n'),buttons)
 }
 function wear(pet,p=0){
  const d=arch.reef,n=total(d),max=pet?Math.min(12,Math.floor(n/5)):Math.min(150,n)
  const op=pet?'pet':'dress',buttons=[]
  for(let i=p*10;i<Math.min(max,p*10+10);i++)buttons.push([pet?pets[i]:outfit(i),()=>play(op,i)])
  pages(buttons,p,k=>wear(pet,k))
  if((p+1)*10>=max)buttons.pop()
  buttons.push([pet?'獨行':'換回郵差服',()=>play(op,-1)],[pet?'去衣櫥':'找旅伴',()=>wear(!pet)],['回海圖',()=>open()])
  show((pet?'旅伴 ':'衣櫥 ')+max+(pet?'/12':'/150'),'每件新展品解鎖一套衣服，每五件結識一位旅伴。',buttons)
 }
 function draw(d){
  const canvas=document.createElement('canvas')
  canvas.width=320;canvas.height=108
  canvas.style.cssText='display:block;position:relative;width:100%;height:auto;aspect-ratio:auto;border-radius:9px;margin:6px auto'
  canvas.setAttribute('aria-label','四區海圖，各區依序為潮間帶、淺礁、海床。可用下方按鈕操作。')
  document.getElementById('body').prepend(canvas)
  const c=canvas.getContext('2d')
  const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const sea=c.createLinearGradient(0,0,0,108)
  ;['#ffd590','#ffac87','#43d3c0','#117496','#112942'].forEach((v,i)=>sea.addColorStop([0,.30,.31,.6,1][i],v))
  box(0,0,320,108,sea)
  box(268,7,16,16,'#fff6bc');box(266,10,20,10,'#fff6bc')
  for(let i=0;i<4;i++){
   const x=i*80
   box(x+5,29,27,4,'#ffda82');box(x+10,23,16,6,'#42726a')
   box(x+14,18-i,9,6+i,'#619966')
   box(x,34,80,1,'#fff4be')
   for(let j=0;j<13;j++){
    const a=x+(j*37+i*5)%76,b=106-(j*7+i)%11
    box(a,b,9,13,'#224763')
    box(a,b-6,2,7,j%2?'#ff816a':'#4fb29e')
    box(a-2,b-4,6,2,j%2?'#ff816a':'#4fb29e')
    box(a,36+j*4,4+j%3,1,'#c4ffed55')
   }
   for(let j=0;j<3;j++){
    const a=x+8+(j*19+i*11)%56,b=47+(j*17+i*5)%40
    box(a,b,6,3,'#ffe2a2');box(a-2,b-1,2,5,'#fa9070');box(a+4,b,1,1,'#323046')
   }
   c.fillStyle='#583546';c.font='bold 10px sans-serif';c.fillText(zones[i],x+31,12)
   if(i)box(x,0,1,108,'#ffffff44')
  }
  const x=d.x*80+42,y=26+d.y*31
  c.strokeStyle='#fff8ac';c.strokeRect(x-41.5,d.y*36+.5,79,35)
  box(x-13,28,26,3,'#6e3740');box(x-10,31,20,2,'#512e40')
  box(x-6,14,1,14,'#613438')
  for(let i=0;i<6;i++)box(x-5,15+i*2,i*2+1,2,'#fff4d9')
  box(x+6,y-6,6,5,'#ffce90');box(x+5,y-7,8,2,'#543441')
  box(x+6,y-1,6,4,d.dress<0?'#dd573f':palette[d.dress%10])
  if(d.pet>=0){box(x+15,y-2,5,5,palette[d.pet%10]);box(x+16,y,1,1,'#152c41')}
  canvas.onclick=e=>{
   const r=canvas.getBoundingClientRect(),i=Math.floor((e.clientX-r.left)*4/r.width),j=Math.floor((e.clientY-r.top)*3/r.height)
   if(i!==d.x)play('move',i)
   else if(j!==d.y)play(j>d.y?'down':'up')
  }
 }
 return {start,valid,open,act,catalog,badges,palette}
})()
if(typeof module!=='undefined')module.exports=Reef
