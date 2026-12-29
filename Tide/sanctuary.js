'use strict'
const Sanctuary=(()=>{
 const sea=typeof module==='undefined'?Seafaring:require('./seafaring.js')
 const words=s=>s.trim().split(/\s+/)
 const pets=words('三花貓 柴犬 垂耳兔 花栗鼠 耳廓狐 雪貂 玄鳳鸚鵡 虎皮鸚鵡 白文鳥 綠繡眼 斑鳩 小鵪鶉 刺蝟 天竺鼠 倉鼠 蜜袋鼯 龍貓 沙鼠 水獺 海豹 企鵝 陸龜 樹蛙 守宮 小鹿 羊駝 矮馬 山羊 浣熊 小熊貓')
 // Stable collection numbers are persisted. Within a category the habitat follows the row.
 const groups=[sea.fish.concat(words(`
 香魚 苦花 溪哥 鏟頷魚 馬口魚 臺灣石鮒 粗首馬口鱲 櫻花鉤吻鮭 泥鰍 溪鱧 高身鯝魚 細鯽 七星鱧 何氏棘魞 蓋斑鬥魚 白鰻 短吻紅斑吻蝦虎 禿頭鯊
 草魚 鯉魚 鰱魚 鱅魚 鱸鰻 烏鱧 鰣魚 鱒魚 鰟鮍 鰕虎魚 紅尾鴨嘴 花羅漢 孔雀魚 三角燈 紅蓮燈 玻璃貓魚 黑裙魚 銀龍魚
 烏魚 花身雞魚 金目鱸 虱目魚 彈塗魚 四指馬鮁 銀鱗鯧 大眼海鰱 斑點臭肚 紅槽 青嘴龍占 紅鼓魚 黑鯛 豆仔魚 大眼鯛 牛尾魚 金錢魚 臭肚魚
 皇帝神仙 太平洋天狗鯛 藍紋神仙 黃三角倒吊 雙色草莓魚 六線龍 蘇眉魚 蝴蝶鱸 清潔魚 珍珠狗頭 紫雷達 黑白關刀 黃尾藍雀 花園鰻 軍曹魚 老鼠斑 紅斑海金魚 橘點蝦虎
 黑鮪魚 長鰭鮪 黃鰭鮪 正鰹 鬼頭刀 黑皮旗魚 雨傘旗魚 劍旗魚 翻車魚 曼波鰻 狐鰹 秋刀魚 竹筴魚 鯖魚 沙丁魚 刀鯧 鋸鰩 姥鯊
 皇帶魚 水滴魚 鮟鱇魚 巨口鯊 六鰓鯊 皺鰓鯊 歐氏尖吻鯊 黑叉齒龍魚 桶眼魚 巨口魚 毒蛇魚 斧頭魚 獅子鼻魚 杜父魚 銀鮫 棘茄魚 囊鰓鰻 深海蜥魚`)),
 words(`大鳳蝶 玉帶鳳蝶 青帶鳳蝶 無尾鳳蝶 斑鳳蝶 臺灣鳳蝶 烏鴉鳳蝶 黃裳鳳蝶 寬尾鳳蝶 紅紋鳳蝶 紋白蝶 淡黃蝶 橙端粉蝶 遷粉蝶 紫小灰蝶 琉璃小灰蝶 長尾水青蛾 皇蛾 天蠶蛾 斜紋夜蛾
 大紫斑蝶 小紫斑蝶 圓翅紫斑蝶 斯氏紫斑蝶 樺斑蝶 黑脈樺斑蝶 琉球青斑蝶 小青斑蝶 大白斑蝶 幻紫斑蝶 枯葉蝶 石牆蝶 紅蛺蝶 孔雀青蛺蝶 細蝶 雌紅紫蛺蝶 黃三線蝶 臺灣蛇目蝶 黑星弄蝶 大弄蝶
 獨角仙 鍬形蟲 長戟大兜蟲 竹節蟲 椿象 琉璃蟻 虎甲蟲 七星瓢蟲 二十八星瓢蟲 金龜子 叩頭蟲 吉丁蟲 天牛 象鼻蟲 葉金花蟲 糞金龜 黑翅螢 山窗螢 大端黑螢 黃緣螢
 杜松蜻蜓 霜白蜻蜓 猩紅蜻蜓 薄翅蜻蜓 廣腹蜻蜓 朱紅水生 褐斑蜻蜓 白刃蜻蜓 綠胸晏蜓 豆娘 水黽 龍蝨 田鱉 水蠆 蜉蝣 石蠅 石蛾 水螳螂 水蠍 紅娘華
 螳螂 蝗蟲 螽斯 紡織娘 蟋蟀 螻蛄 草蛉 銅綠金龜 大黑蟻 切葉蟻 熊蜂 蜜蜂 虎頭蜂 泥壺蜂 切葉蜂 食蚜蠅 花虻 黑蚱蟬 紅娘華蟬 高砂熊蟬`),
 words(`三葉蟲 菊石 箭石 直角石 鸚鵡螺 海百合 海膽 砂錢 腕足貝 雙殼貝 珊瑚 石燕 筆石 牙形石 貨幣蟲 層孔蟲 薄殼蝦 海蠍 奇蝦 螺旋藻
 霸王龍齒 三角龍角 劍龍背板 甲龍尾錘 腕龍趾骨 鴨嘴龍喙 翼龍翼骨 魚龍脊椎 蛇頸龍肋骨 劍齒虎犬齒 猛獁象牙 古馬蹄 長毛犀頭骨 巨齒鯊牙 鯨耳骨 古龜甲 恐龍蛋 蕨葉印痕 矽化木 琥珀蚊
 石英 長石 雲母 方解石 石膏 岩鹽 螢石 磷灰石 滑石 剛玉 黃玉 鑽石 鋯石 金紅石 石榴石 橄欖石 透輝石 普通角閃石 蛇紋石 藍晶石
 自然金 自然銀 自然銅 黃鐵礦 黃銅礦 方鉛礦 閃鋅礦 赤鐵礦 磁鐵礦 孔雀石 藍銅礦 辰砂 錫石 輝鉬礦 輝銻礦 鈦鐵礦 軟錳礦 黑鎢礦 白鎢礦 菱錳礦
 紫水晶 煙水晶 髮晶 粉晶 瑪瑙 玉髓 蛋白石 翡翠 軟玉 海藍寶 祖母綠 紅寶石 藍寶石 電氣石 綠松石 月光石 拉長石 日光石 虎眼石 青金石`),
 words(`石斧 石鏃 石刀 石錛 石錘 石鑿 石磨盤 穿孔石片 砥石 骨針 骨笛 骨梳 鹿角鉤 貝環 貝珠 玉玦 繩紋陶片 紅陶罐 黑陶碗 紡輪
 青銅鼎 銅鏡 銅錢 鐵劍 箭囊扣 虎符 瓦當 屋脊獸 陶俑 彩繪磚 燈盞 百合香爐 青瓷盞 白瓷壺 漆盤 銀簪 金耳墜 玉佩 玻璃珠 竹簡
 古錨 羅盤 星盤 六分儀 船鐘 桅杆帽 帆扣 銅望遠鏡 貨艙鎖 瓷枕 航海圖 鯨油燈 船長印 紅帆布 商船旗 雙耳瓶 鹽罐 船票 水手刀 船首像
 郵筒鑰匙 鉛字 木刻版 活字盤 老照相機 留聲筒 手搖電話 黃銅懷錶 懷舊車票 蒸汽表 煤油燈 閘門輪 燈塔透鏡 鐵道釘 琉璃窗 花磚 打字機 漁會章 收音機 琺瑯招牌`)]
 const names=groups.flat(),bases=[0,180,280,380],type=i=>i<180?0:i<280?1:i<380?2:3
 const sites=[words('回聲內海 遠洋群島 高山溪流 湖泊 河口 珊瑚礁 大洋 深溝'),words('花圃 蝶谷 老樹 溼地 草原'),words('海床岩層 化石谷 礦脈 金屬坑 晶洞'),words('史前聚落 王城遺址 沉船 港站')]
 const site=i=>type(i)?Math.floor((i-bases[type(i)])/20):i<72?Math.floor(i/36):2+Math.floor((i-72)/18)
 const start=()=>({level:0,plan:{items:[[0,90,900,0,0]],decor:[0,0,0,0]},pets:[],follow:-1,
  found:[],photos:[],tank:[],displays:[],trip:0,guest:-1,party:0})
 const num=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m
 const list=(a,m,fn)=>Array.isArray(a)&&a.length<=m&&Array.from(a).every(fn)
 const vec=(a,n,m)=>list(a,n,x=>num(x,m))&&a.length===n
 const distinct=a=>new Set(a).size===a.length
 const W=17,N=204,stairs=42,door=127,gate=178
 const zone=(d,z,p)=>{
  const x=p%W,y=Math.floor(p/W),l=4-d.level
  if(x>l&&x<16-l&&y>=2&&y<=6)return 1
  if(z)return -1
  if(p===door)return 1
  return x>=l&&x<=16-l&&y>=1&&y<=7?-1:0
 }
 const at=(d,z,p)=>d.plan.items.find(r=>r[0]===z&&r[1]===p)
 function walk(d,z,p,step){
  const q=p+step
  if(![1,-1,W,-W].includes(step)||!num(q,N-1)||Math.abs(q%W-p%W)>1||zone(d,z,q)<0)return p
  const item=at(d,z,q)
  return item&&item[2]!==902?p:q
 }
 function safe(d,z){
  const seen=new Set([stairs])
  for(const p of seen)for(const step of [1,-1,W,-W])seen.add(walk(d,z,p,step))
  return seen.has(z?110:gate)
 }
 function valid(d,day=1e9,owned){
  if(!d||Object.keys(d).length!==11||!num(d.level,2)||!d.plan||Object.keys(d.plan).length!==2||
    !vec(d.plan.decor,4,5)||!num(d.trip,1e9)||!num(d.party,day)||!(d.guest===-1||num(d.guest,99)))return false
  const ids=new Set(),cells=new Set()
  if(!list(d.plan.items,N*3,r=>{
   if(!vec(r,5,904))return false
   const [z,p,id,rot,dye]=r,k=z*N+p,a=zone(d,z,p)
   if(z>d.level||p>=N||a<0||rot>3||dye>5||cells.has(k)||p===stairs||p===110||p===door||p===gate||
    id<900&&(ids.has(id)||owned!==undefined&&(!Array.isArray(owned)||!owned.includes(id)))||
    id>=901&&id<=903&&a!==0||id===904&&a!==1)return false
   ids.add(id);cells.add(k);return true
  }))return false
  for(let z=0;z<=d.level;z++)if(!safe(d,z))return false
  if(!list(d.pets,30,r=>vec(r,3,day>29?day:29)&&r[0]<30&&r[1]<=5&&r[1]<=r[2]&&r[2]<=day&&!!r[1]===!!r[2])||
   !distinct(d.pets.map(r=>r[0]))||!(d.follow===-1||d.pets.some(r=>r[0]===d.follow)))return false
  if(!list(d.found,460,r=>vec(r,3,1e9)&&r[0]<460&&r[1]>0&&r[1]<=day&&r[2]<=2)||!distinct(d.found.map(r=>r[0])))return false
  const got=new Set(d.found.map(r=>r[0]))
  return list(d.photos,460,i=>got.has(i))&&distinct(d.photos)&&list(d.tank,12,i=>got.has(i)&&i<180)&&distinct(d.tank)&&
   list(d.displays,460,r=>vec(r,2,539)&&got.has(r[0]))&&[0,1].every(k=>distinct(d.displays.map(r=>r[k])))
 }
 const mastery=d=>d.pets.find(r=>r[0]===d.follow)?.[1]||0
 const workshop=d=>d.plan.items.some(r=>r[2]===900)
 function act(a,day,op,i,j,k){
  const d=structuredClone(a.sanctuary),pet=d.pets.find(r=>r[0]===i)
  let coins=a.home.coins,fields=a.fields
  switch(op){
   case 'place':d.plan.items.push([i,j,k,0,0]);break
   case 'remove':case 'rotate':case 'dye':case 'remake':{
    const item=at(d,i,j)
    if(!item)return false
    if(op==='remove')d.plan.items.splice(d.plan.items.indexOf(item),1)
    if(op==='rotate')item[3]=(item[3]+1)%4
    if(op==='dye'){if(!workshop(d))return false;item[4]=k}
    if(op==='remake'){if(!workshop(d)||item[2]>=900||!num(k,899))return false;item[2]=k}
    break
   }
   case 'restore':d.plan=structuredClone(i);break
   case 'expand':coins-=40*(++d.level);break
   case 'decor':if(!num(i,3))return false;d.plan.decor[i]=j;break
   case 'craft':
    if(!workshop(d)||!num(i,899)||fields.owned.includes(i))return false
    coins-=10+Math.floor(i/60)*2
    fields={...fields,owned:[...fields.owned,i]};break
   case 'guest':d.guest=i;break
   case 'party':if(d.party===day||!(a.heir?.kid||a.kin?.partner>=0||a.heir?.line?.length))return false
    d.party=day;break
   case 'adopt':if(pet)return false
    coins-=10;d.pets.push([i,0,0]);d.follow=i;break
   case 'follow':d.follow=i;break
   case 'train':if(!pet||pet[2]===day)return false
    pet[1]++;pet[2]=day;break
   case 'transfer':if(!num(i,71)||!(a.seafaring?.best[i]>0))return false
    d.found.unshift([i,day,0]);break
   case 'survey':{
    if(!num(i,3)||!num(j??0,sites[i].length-1))return false
    const got=new Set(d.found.map(r=>r[0])),skill=mastery(d)
    const pool=groups[i].map((_,n)=>bases[i]+n).filter(id=>!got.has(id)&&site(id)===(j??0))
    if(!pool.length)return false
    for(let n=0;n<1+Math.floor(skill/3)&&pool.length;n++){
     const roll=(day*97+ ++d.trip*71+i*61)%997
     const id=pool.splice(roll%pool.length,1)[0]
     d.found.unshift([id,day,roll%31===0?2:roll%(14-skill*2)===0?1:0])
    }
    break
   }
   case 'photo':d.photos.unshift(i);break
   case 'tank':
    if(d.tank.includes(i))d.tank.splice(d.tank.indexOf(i),1)
    else d.tank.push(i)
    break
   case 'show':d.displays=d.displays.filter(r=>r[0]!==i);d.displays.push([i,j]);break
   case 'hide':if(!d.displays.some(r=>r[0]===i))return false
    d.displays=d.displays.filter(r=>r[0]!==i);break
   default:return false
  }
  if(coins<0||!valid(d,day,fields.owned))return false
  a.sanctuary=d;a.fields=fields;a.home={...a.home,coins}
  return true
 }
 const colors=['#ad724e','#53b1ab','#e89171','#ebc253','#90ab65','#9980c0'],ink='#382c40'
 const tile=i=>i<900?Fields.label(i):['木工台','白柵欄','石板路','睡蓮池','隔間牆'][i-900]
 function furniture(id,r,dye){
  c.save();c.translate(10,10);c.rotate(r*Math.PI/2)
  const icon=id<900?Fields.icons[id%60]:['7e18ff7e42424242','4242ff4242ff4242','ff00999900ff00ff','3c7effffffffff7e','ffff81ff81ffffff'][id-900]
  for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(parseInt(icon.slice(y*2,y*2+2),16)&128>>x){
   box(x*2-8,y*2-7,2,2,ink)
   box(x*2-8,y*2-8,2,2,dye?colors[dye]:id<900?Fields.tone(id,x,y):['#d7893e','#fff6dd','#a59c96','#469dc7','#935744'][id-900])
  }
  if(id===903){box(-3,-3,7,4,'#83c468');box(1,-5,3,3,'#ffb1b9')}
  c.restore()
 }
 function companion(id,x,y,t){
  const tone=['#e48e42','#bc7350','#faf3df','#997467','#f1c074','#6f898c'][id%6],bird=id>=6&&id<12
  const hop=Math.round(2*Math.sin(t*5))
  y+=hop
  box(x-5,y-8,10,8,ink);box(x-4,y-8,8,7,tone);box(x-2,y-4,4,3,'#fde2bb')
  if(bird){box(x-7,y-5-hop,3,4,tone);box(x+4,y-5-hop,3,4,tone);box(x-1,y-5,2,2,'#d07944')}
  else if(id>=18&&id<24){box(x-7,y-3,14,2,tone);box(x-3,y-9,6,1,ink)}
  else for(const dx of [-4,2])box(x+dx,y-(id===2||id>=24?14:10),2,6,tone)
  for(const dx of [-3,2])box(x+dx,y-6,1,2,ink)
 }
 function specimen(i,form,x,y,t=0){
  const hue=form===2?'#ffdf54':form?'#fff8ed':colors[i%6],f=Math.round(Math.cos(t*4+i)*2)
  switch(type(i)){
   case 0:
    box(x-8,y-2+f,4,5,hue);box(x-5,y-2,11,5,hue);box(x-2,y-4,4,8,hue)
    box(x-3+i%3,y-2,1,5,ink);box(x+3,y-1,2,2,ink);break
   case 1:
    for(const dx of [-1,1]){box(x+dx*(4+f)-2,y-5,5,6,hue);box(x+dx*3-1,y,3,4,hue)}
    box(x-1,y-4,2,9,ink);break
   case 2:
    for(let k=-6;k<=6;k++){const w=6-Math.abs(k);box(x-w,y+k,w*2,1,hue);box(x-w,y+k,1,1,'#fff')}
    break
   case 3:box(x-3,y-6,6,12,hue);box(x-5,y-2,10,6,hue);box(x-4,y-6,8,2,ink);box(x-4,y,8,1,ink)
  }
  if(form)box(x+6,y-6,2,2,'#fff')
 }
 function house(d,v,t){
  const {z,p}=v,[wall,floor,roof,outer]=d.plan.decor
  for(let q=0;q<N;q++){
   const x=q%W*20,y=Math.floor(q/W)*20,a=zone(d,z,q)
   c.save();c.translate(x,y)
   if(a===0){
    box(0,0,20,20,'#aad27d');box(q%15,6,2,3,'#7fb760')
    if(q%7===1){box(6,9,5,3,'#fff1bb');box(8,8,1,5,'#ff9784')}
   }else if(a===1){
    box(0,0,20,20,floor?colors[floor]:'#e7bd86');box(0,0,20,1,'#53393535');box(0,10,20,1,'#53393535')
    box(0,0,1,10,'#53393535');box(10,10,1,10,'#53393535')
    if(q===stairs)for(let k=0;k<4;k++){box(k*3,16-k*4,8,4,ink);box(k*3,16-k*4,8,2,'#ffdf99')}
    if(q===door){box(0,2,20,16,'#b54f46');box(2,4,16,12,'#ebbb61')}
   }else if(z)box(0,0,20,20,ink)
   else{
    box(0,0,20,20,colors[outer]);box(1,2,18,17,colors[wall]);box(0,0,20,5,ink)
    box(1,0,18,4,colors[roof]);box(2,6,16,1,'#ffdb97')
    if(q%3===1){box(4,8,12,10,'#793f33');box(5,9,10,8,'#aaedf1');box(9,9,2,8,'#fff9da')}
   }
   const item=at(d,z,q)
   if(item)furniture(...item.slice(2))
   if(v.tool!=='走動'&&v.cell===q){c.strokeStyle='#fff';c.lineWidth=2;c.strokeRect(1,1,18,18)}
   c.restore()
  }
  if(!z&&d.guest>=0)person(135,80,4+d.guest,0,t)
  if(!z&&d.party===s.day){
   if(arch.kin.partner>=0)person(205,81,4+arch.kin.partner,0,t)
   if(arch.heir.kid)Heir.child(186,97,arch.heir,s.day,0,t)
   if(arch.heir.line.length)person(148,100,6,0,t)
  }
  if(d.follow>=0)companion(d.follow,v.tail%W*20+10,Math.floor(v.tail/W)*20+16,t)
  Wardrobe.figure(p%W*20+10,Math.floor(p/W)*20+19,Wardrobe.current(),v.step,t,v.dx,v.dy)
 }
 function select(sh,parent,labels,index,change,label){
  const el=sh.el(parent,'select')
  el.setAttribute('aria-label',label);el.style.maxWidth='100%'
  labels.forEach(name=>sh.el(el,'option',name))
  el.selectedIndex=index;el.onchange=()=>change(el.selectedIndex)
  return el
 }
 function hit(view,e,w,h){
  const r=view.getBoundingClientRect()
  return Math.floor((e.clientX-r.left)*w/r.width)+w*Math.floor((e.clientY-r.top)*h/r.height)
 }
 function open(){
  const v={z:0,p:gate,tail:gate,tool:'走動',cell:90,step:0,dx:0,dy:1,id:0,craft:1,kind:0,site:0,pet:0,hall:0,focus:null}
  const past=[],future=[]
  return Sheet.open({id:'sanctuary',title:'海風庭院',tabs:words('家園 工坊 夥伴 採集 水族館 博物館 相簿'),paint(sh){
   const d=arch.sanctuary,{row,button,el,body,draw}=sh
   sh.key=null
   const go=(op,...args)=>sh.act(()=>act(arch,s.day,op,...args))
   const pick=(bar,labels,key,label)=>select(sh,bar,labels,v[key],n=>{v[key]=n;draw()},label)
   const note=t=>el(body,'p',t)
   const tick=()=>Motion.calm()?0:performance.now()/1000
   const edit=(op,...args)=>{
    const before=d.plan
    if(!go(op,...args)){sh.note('無法變更，請保留樓梯到大門的通道，確認位置、工作台與家具所有權。');return}
    if(op!=='restore'){past.push(before);if(past.length>32)past.shift();future.length=0}
   }
   if(sh.tab===0){
    const bar=row(),owned=arch.fields.owned.concat([900,901,902,903,904])
    for(const t of words('走動 放置 旋轉 收起 染色 改造'))button(bar,t,()=>{v.tool=t;draw()},{on:v.tool===t})
    select(sh,bar,owned.map(tile),owned.indexOf(v.id),i=>{v.id=owned[i];if(v.tool!=='改造')v.tool='放置';draw()},'家具')
    const view=sh.canvas(row('hero'),340,240,()=>{},'海風庭院'),info=el(body,'span')
    const show=()=>Sheet.ink(view,()=>house(d,v,tick()))
    function update(){
     info.textContent=(v.z+1)+' 樓 · '+(zone(d,v.z,v.p)?'屋內':'庭院')+'　方向鍵走動，金色門墊通往庭院。樓梯在屋內正上方。'
     show()
    }
    function move(step){
     const q=walk(d,v.z,v.p,step)
     if(q===v.p)return
     v.tail=v.p;v.p=q;v.step=1-v.step;v.dx=step%W;v.dy=Math.trunc(step/W);update()
    }
    const controls=row()
    for(const [n,step] of [['←',-1],['↑',-W],['↓',W],['→',1]])button(controls,n,()=>move(step))
    sh.key=e=>{
     if(e.target.tagName==='SELECT'||e.target.tagName==='TEXTAREA')return
     const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-W,ArrowDown:W,a:-1,d:1,w:-W,s:W}[e.key]
     if(step){e.preventDefault();move(step)}
    }
    for(const dz of [-1,1])button(controls,dz<0?'下樓':'上樓',()=>{
     if(v.p!==stairs)return sh.note('站在樓梯上才能換樓層。')
     v.z+=dz;v.tail=v.p;draw()
    },{off:!num(v.z+dz,d.level)})
    if(d.level<2)button(controls,'加蓋一層並加寬 ◈ '+40*(d.level+1),()=>go('expand'))
    view.onclick=e=>{
     const p=hit(view,e,W,12),item=at(d,v.z,p)
     v.cell=p
     if(v.tool==='走動'){
      if(item?.[2]===900){sh.tab=1;draw();return}
      const delta=p-v.p
      move(Math.abs(delta)>=W-1?Math.sign(delta)*W:Math.sign(delta));return
     }
     if(v.tool==='放置'&&v.p===p)return sh.note('請移開腳步再放置。')
     edit(({放置:'place',旋轉:'rotate',收起:'remove',染色:'dye',改造:'remake'})[v.tool],v.z,p,v.tool==='染色'?((item?.[4]||0)+1)%6:v.id)
    }
    update();if(!Motion.calm())sh.every(150,show)
    const hist=row()
    for(const [label,src,dest] of [['復原',past,future],['重做',future,past]])button(hist,label,()=>{
     if(!src.length)return
     if(go('restore',src.at(-1))){dest.push(d.plan);src.pop();v.p=v.tail=stairs;draw()}
    })
    const plan=el(hist,'textarea')
    plan.setAttribute('aria-label','庭院藍圖');plan.placeholder='複製或貼上藍圖';plan.rows=2
    button(hist,'匯出藍圖',()=>{plan.value=JSON.stringify(d.plan);plan.select()})
    button(hist,'套用藍圖',()=>{
     if(plan.value.length>24000)return sh.note('藍圖太大。')
     try{const data=JSON.parse(plan.value);v.p=v.tail=stairs;edit('restore',data)}catch{sh.note('請貼上完整藍圖。')}
    })
    const guest=row()
    select(sh,guest,['送客',...Townsfolk.people.map(p=>p.name)],d.guest+1,n=>go('guest',n-1),'邀請居民')
    if(d.guest>=0)el(guest,'span',Townsfolk.people[d.guest].name+'：「'+(arch.album.title>=0?Album.list[arch.album.title][0]:'旅人')+'，'+(d.plan.items.length>5?'好喜歡你挑的擺設！':'想一起布置客廳嗎？')+'」')
    button(guest,d.party===s.day?'家人已到齊':'家庭聚會',()=>go('party'),{off:d.party===s.day||!(arch.kin.partner>=0||arch.heir.kid||arch.heir.line.length)})
    return
   }
   if(sh.tab===1){
    const bar=row()
    words('牆紙 地板 屋頂 外牆').forEach((n,i)=>button(bar,n+' · '+words('松木 湖綠 珊瑚 蜂蜜 青苔 紫藤')[d.plan.decor[i]],()=>edit('decor',i,(d.plan.decor[i]+1)%6)))
    note('木工台可製作、染色及改造家具。回家園選「染色」後點家具輪換色彩，或選「改造」再挑一件已收藏的款式替換。')
    const form=row(),owned=arch.fields.owned.includes(v.craft)
    select(sh,form,Fields.styles,Math.floor(v.craft/60),i=>{v.craft=i*60+v.craft%60;draw()},'材質')
    select(sh,form,Fields.shapes,v.craft%60,i=>{v.craft=v.craft-v.craft%60+i;draw()},'造型')
    sh.card(row('cards'),tile(v.craft),arch.fields.owned.length+' / 900',()=>{c.save();c.translate(14,8);furniture(v.craft,0,0);c.restore()})
    button(form,owned?'帶去放置':'製作 ◈ '+(10+Math.floor(v.craft/60)*2),()=>{
     if(!owned&&!go('craft',v.craft))return
     v.id=v.craft;v.tool='放置';sh.tab=0;draw()
    },{off:!owned&&!workshop(d)})
    return
   }
   if(sh.tab===2){
    const bar=row(),pet=d.pets.find(r=>r[0]===v.pet)
    pick(bar,pets,'pet','選擇夥伴')
    const view=sh.canvas(row('hero'),144,50,()=>{},'夥伴互動')
    const show=()=>Sheet.ink(view,()=>{
     box(0,0,144,50,'#bae6eb');box(0,35,144,15,'#a1cc73')
     Wardrobe.figure(60,39,Wardrobe.current());companion(v.pet,83,38,tick())
     if(v.love>performance.now()){box(80,15,7,4,'#da475b');box(82,19,3,2,'#da475b')}
    })
    show();sh.every(120,show)
    if(!pet)button(bar,'領養 ◈ 10',()=>go('adopt',v.pet))
    else{
     button(bar,d.follow===v.pet?'休息':'跟隨',()=>go('follow',d.follow===v.pet?-1:v.pet))
     button(bar,'摸摸',()=>{v.love=performance.now()+1800;show()})
     button(bar,'訓練 '+pet[1]+' / 5',()=>go('train',v.pet),{off:pet[2]===s.day||pet[1]===5})
    }
    note('每天訓練一次。隨行時每級提高發現白化個體的機率，三級起協助搜尋第二件藏品。')
    return
   }
   const records=new Map(d.found.map(r=>[r[0],r]))
   const label=i=>['','白化 · ','金色 · '][records.get(i)[2]]+names[i]
   const badge=[1,25,100,460].filter(n=>d.photos.length>=n).length
   note('發現 '+d.found.length+' / 460　攝影 '+d.photos.length+'　'+['初訪','觀察員','攝影師','博物學家','群島館長'][badge]+'　攝影達 1、25、100、460 件可獲永久展館星章。')
   const bar=row()
   if(sh.tab===3){
    select(sh,bar,words('水域生物 昆蟲蝴蝶 化石礦石 考古文物'),v.kind,n=>{v.kind=n;v.site=0;draw()},'調查種類')
    pick(bar,sites[v.kind],'site','調查地點')
    const targets=groups[v.kind].map((_,n)=>n+bases[v.kind]).filter(i=>site(i)===v.site)
    const left=targets.filter(i=>!records.has(i)).length
    button(bar,'調查',()=>{v.focus=null;go('survey',v.kind,v.site)},{off:!left})
    el(bar,'span','尚有 '+left+' 件待發現'+(d.follow<0?'':' · '+pets[d.follow]+' 協助中'))
    const old=arch.seafaring.best.findIndex((n,i)=>n>0&&!records.has(i))
    if(old>=0)button(bar,'海釣轉入 · '+names[old],()=>{v.focus=null;go('transfer',old)})
   }
   if(sh.tab===4){
    const view=sh.canvas(row('hero'),270,99,()=>{},'水族箱')
    const show=()=>Sheet.ink(view,()=>{
     const t=tick()
     for(let k=0;k<3;k++)box(0,k*33,270,33,['#7ad6df','#4aacca','#307c9e'][k])
     box(0,92,270,7,'#e9c888')
     for(let k=0;k<16;k++){
      box(k*17,83-k%5*3,3,9+k%5*3,'#4d996a')
      box(k*17+4,90-Math.floor((t*10+k*23)%90),2,2,'#baf7fb')
     }
     d.tank.forEach((i,k)=>specimen(i,records.get(i)[2],Math.floor(135+Math.sin(t*.6+k*4)*115),14+k%4*20,t))
    })
    show();if(!Motion.calm())sh.every(100,show)
    note('水族箱 '+d.tank.length+' / 12　'+d.tank.map(label).join('、'))
   }
   const options=sh.tab===6?d.photos:d.found.map(r=>r[0]).filter(i=>sh.tab!==4||i<180)
   const id=options.includes(v.focus)?v.focus:options[0]
   if(sh.tab===5){
    pick(bar,words('拱廊 星廳 迴廊 長廳'),'hall','展廳')
    const view=sh.canvas(row('hero'),300,180,()=>{
     for(let p=0;p<135;p++){
      const x=p%15*20,y=Math.floor(p/15)*20
      box(x,y,20,20,p%2?'#cda579':'#f1d7a5')
     }
     for(const [i,p] of d.displays)if(Math.floor(p/135)===v.hall){
      const x=p%15*20+10,y=Math.floor(p%135/15)*20+10
      box(x-9,y-8,18,17,i===id?'#bc4b41':ink);specimen(i,records.get(i)[2],x,y)
     }
     // Earned stars stay visible above the bottom-right edge of displayed specimens.
     for(let p=0;p<badge;p++){
      box(p*20+13,17,6,2,'#fff580');box(p*20+15,15,2,5,'#fff580')
     }
    },'自由布展')
    view.onclick=e=>{
     const p=hit(view,e,15,9)+135*v.hall,existing=d.displays.find(r=>r[1]===p)
     if(existing){v.focus=existing[0];draw()}
     else if(id!==undefined)go('show',id,p)
    }
    note('點空格擺放或搬移，點展品查看。四廳共 540 格，已展示 '+d.displays.length+' 件。')
    if(d.displays.some(r=>r[0]===id))button(bar,'撤展',()=>go('hide',id))
   }
   if(id===undefined){note('先到採集頁調查，拍照後即可收進相簿。');return}
   const actions=row(),[,day,form]=records.get(id)
   select(sh,actions,options.map(label),options.indexOf(id),n=>{v.focus=options[n];draw()},'藏品')
   if(sh.tab===4)button(actions,d.tank.includes(id)?'移出':'放入水族箱',()=>go('tank',id))
   if(sh.tab===3)button(actions,d.photos.includes(id)?'已拍攝':'拍照留念',()=>go('photo',id),{off:d.photos.includes(id)})
   if(sh.tab===3||sh.tab===6){
    const view=sh.canvas(row('hero'),112,54,()=>{
     const k=type(id)
     box(0,0,112,54,['#50adc5','#9ecd76','#99827a','#d7af72'][k])
     for(let b=0;b<14;b++)box(b*8,44-(b+id)%6,5,10,'#ffffff44')
     c.save();c.translate(56,27);c.scale(3,3);specimen(id,form,0,0);c.restore()
    },label(id))
    note(label(id)+' · '+sites[type(id)][site(id)]+' · 第 '+day+' 天 · '+'春夏秋冬'[Math.floor((day-1)/28)%4])
    if(sh.tab===6)button(actions,'下載照片',()=>{
     const link=document.createElement('a');link.href=view.toDataURL();link.download=label(id)+'.png';link.click()
    })
   }
  }})
 }

 return {start,valid,walk,pets,groups,act,open,sites}
})()
if(typeof module!=='undefined')module.exports=Sanctuary
