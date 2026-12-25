'use strict'
const Fields=(()=>{
 const words=text=>text.split(' ')
 const crops=words('蘿蔔 青蔥 萵苣 豌豆 草莓 蘆筍 菠菜 馬鈴薯 香菜 番茄 玉米 黃瓜 西瓜 茄子 甜椒 鳳梨 秋葵 羅勒 南瓜 地瓜 花生 胡蘿蔔 蘑菇 芋頭 蘋果 高麗菜 稻米 白菜 甜菜 洋蔥 花椰菜 大蒜 芥菜 蓮藕 薑 橘子')
 const animals=words('母雞 乳牛 蜜蜂')
 const goods=crops.concat('雞蛋','鮮奶','蜂蜜')
 const days=i=>1+i%3, seed=i=>2*days(i), price=i=>i<36?seed(i)+2:[5,7,9][i-36]
 const season=d=>Math.floor((d-1)/28)%4
 const names=words('蘿蔔糕 蔥油餅 生菜捲 豌豆泥 草莓醬 烤蘆筍 涼拌菠菜 薯條 香菜餅 番茄湯 烤玉米 醃黃瓜 西瓜冰 茄子煲 烤甜椒 鳳梨酥 鹽漬秋葵 青醬 南瓜派 烤地瓜 花生糖 胡蘿蔔糕 香煎蘑菇 芋圓 蘋果派 炒高麗菜 飯糰 白菜滷 甜菜湯 炸洋蔥圈 烤花椰菜 蒜蓉醬 芥菜乾 蓮藕粉 薑茶 橘子醬')
 const recipes=names.map((name,i)=>({name,need:[i,i]})).concat([
  ['蔥蛋',1,36],['草莓牛奶',4,37],['蜂蜜薯條',7,38],['菠菜蛋捲',6,36],['蘆筍濃湯',5,37],['田園沙拉',2,0],
  ['番茄炒蛋',9,36],['玉米濃湯',10,37],['蜂蜜鳳梨',15,38],['青醬烤茄',17,13],['彩椒炒玉米',14,10],['涼拌秋葵',11,16],
  ['蘑菇蛋包飯',22,36,26],['南瓜牛奶',18,37],['蜜蘋果',24,38],['花生湯',20,37],['芋頭飯',23,26],['雙色薯泥',19,21],
  ['洋蔥煎蛋',29,36],['薑撞奶',34,37],['蜂蜜橘茶',35,38],['蒜香花椰菜',31,30],['白菜燉藕',27,33],['芥菜飯',32,26]
 ].map(([name,...need])=>({name,need})))
 const revenue=r=>r.need.reduce((sum,i)=>sum+price(i),r.need[0]===r.need[1]?4:12)
 const shops=words('木匠舖 玻璃工房 花草屋 海港行 樂器行 茶食堂')
 const styles=words('松木 胡桃 櫻木 青瓷 黃銅 竹編 雪松 珊瑚 琥珀 星夜 條紋 格紋 海浪 碎花 鎏金')
 const colors=['#ce8b55','#774842','#d2677c','#358889','#db9933','#a8b85a','#e4ddd0','#f0846a','#c8741c','#34407a','#d4623f','#4a8a5a','#3f86b5','#e8a0b4','#e8c04a']
 // Later styles weave a second colour through the same silhouettes.
 const weave=[,,,,,['#d8dc9a',(x,y)=>(x+y)%2],['#b8a88a',(x,y)=>y%3===2],['#ffd0b8',(x,y)=>(x*3+y*5)%7===0],['#ffd27a',(x,y)=>(x+y*2)%5===0],['#fff2a8',(x,y)=>(x*5+y*3)%8===0],
  ['#fff4dc',(x,y)=>x%2],['#d8ecc0',(x,y)=>x%3===0||y%3===0],['#c8f0f4',(x,y)=>(y+(x>>1))%3===0],['#ffffff',(x,y)=>(x*3+y)%5===0],['#fff6c8',(x,y)=>x+y===7||x===y]]
 const tone=(id,x,y)=>{const k=Math.floor(id/60),w=weave[k];return w?.[1](x,y)?w[0]:colors[k]}
 const houses=words('小木屋 林間屋 花園宅 閣樓宅 海景樓 燈塔莊園')
 const upgrade=[80,150,240,360,500]
 const num=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max
 const list=(v,n,fn)=>Array.isArray(v)&&v.length===n&&Array.from(v).every(fn)
 const width=l=>4+l
 const inside=(l,p)=>num(p,99)&&p%10<width(l)&&Math.floor(p/10)<3+l
 const start=()=>({plots:Array(6).fill(null),canal:false,care:[-1,-1,-1],stock:Array(39).fill(0),
  cooked:Array(60).fill(false),level:0,floor:0,wall:0,owned:[0],room:[]})
 const keys=Object.keys(start())
 function valid(f,day=1e9){
  if(!num(day,1e9)||!day||!f||Object.keys(f).length!==keys.length||!keys.every(k=>Object.hasOwn(f,k)))return false
  const {level,owned,room}=f
  return typeof f.canal==='boolean'&&list(f.plots,6,p=>p===null||(
   list(p,3,x=>num(x,1e9))&&p[0]<36&&p[1]<=day&&p[1]>0&&p[2]<days(p[0])&&p[2]<p[1]))
   &&list(f.care,3,x=>x===-1||num(x,day))&&list(f.stock,39,x=>num(x,1e9))
   &&list(f.cooked,60,x=>typeof x==='boolean')&&num(level,5)&&num(f.floor,4)&&num(f.wall,4)
   &&Array.isArray(owned)&&owned.length<=900&&list(owned,owned.length,x=>num(x,899))&&new Set(owned).size===owned.length
   &&Array.isArray(room)&&room.length<=width(level)*(3+level)
   &&list(room,room.length,a=>list(a,3,x=>num(x,899))&&owned.includes(a[0])&&inside(level,a[1])&&a[2]<4)
   &&[0,1].every(k=>new Set(room.map(a=>a[k])).size===room.length)
 }
 // Plot = crop, last watering day, completed nights before that watering.
 const growth=(f,[,last,n],day)=>n+Math.min(day-last,f.canal?Infinity:1)
 const yieldOf=(i,d)=>Math.floor(i/9)===season(d)?3:2
 const cost=i=>30+Math.floor(i/60)*10+i%10*2
 function act(a,day,op,i=0,j=0){
  if(!valid(a.fields,day)||!num(i,899)||!num(j,899))return false
  const f=structuredClone(a.fields),p=f.plots[i],item=f.room.find(x=>x[0]===i)
  let coins=a.home.coins
  switch(op){
   case 'plant':
    if(p!==null||j>=36)return false
    coins-=seed(j);f.plots[i]=[j,day,0];break
   case 'water':
    if(!p||f.canal||day===p[1]||growth(f,p,day)>=days(p[0]))return false
    p[2]++;p[1]=day;break
   case 'canal':
    if(f.canal)return false
    // A new canal cannot retroactively water missed nights.
    for(const t of f.plots)if(t&&t[1]<day)t[1]=day-1
    f.canal=true;coins-=50;break
   case 'harvest':
    if(!p||growth(f,p,day)<days(p[0]))return false
    f.stock[p[0]]+=yieldOf(p[0],day);f.plots[i]=null;break
   case 'adopt':
    if(f.care[i]!==-1)return false
    f.care[i]=0;coins-=20+i*10;break
   case 'feed':
    if(i>=3||f.care[i]<0||f.care[i]===day)return false
    f.care[i]=day;coins-=2;f.stock[36+i]++;break
   case 'sell':
    if(!f.stock[i])return false
    f.stock[i]--;coins+=price(i);break
   case 'cook':{
    const r=recipes[i]
    if(!r)return false
    for(const g of r.need)f.stock[g]--
    f.cooked[i]=true;coins+=revenue(r);break
   }
   case 'buy':
    if(f.owned.includes(i))return false
    f.owned.push(i);coins-=cost(i);break
   case 'expand':
    if(f.level===5)return false
    coins-=upgrade[f.level++];break
   case 'floor':case 'wall':f[op]=i;break
   case 'place':
    if(item)item[1]=j
    else f.room.push([i,j,0])
    break
   case 'rotate':
    if(!item)return false
    item[2]=(item[2]+1)%4;break
   case 'store':
    if(!item)return false
    f.room.splice(f.room.indexOf(item),1);break
   default:return false
  }
  if(!num(coins,1e12)||!valid(f,day))return false
  a.fields=f;a.home.coins=coins
  return true
 }
 // Eight rows per silhouette, one byte per row.
 const shapes=words('矮凳 扶手椅 雙人床 衣櫥 書桌 書架 長椅 屏風 搖椅 抽屜櫃 吊燈 花瓶 魚缸 酒杯 落地燈 沙漏 水晶球 鏡台 玻璃鐘 窗花 盆栽 仙人掌 松樹 鬱金香 藤架 花籃 蘑菇燈 竹叢 向日葵 花圈 帆船 船錨 燈塔 舵輪 浮標 寶箱 船槳 船鐘 望遠鏡 救生圈 吉他 鋼琴 豎琴 小鼓 小號 音箱 木琴 大提琴 譜架 留聲機 茶壺 茶杯 烤箱 湯鍋 蛋糕 冰箱 咖啡壺 麵包籃 飯碗 吧台')
 const icons=words([
  '0000007e7e242424 3c3c3cbdff7e4242 7e665a7e7e7e7e42 7e7e66667e7e7e42 0000fffe4e404040 7e526e7e5a567e42 007e427e00ff4242 665a5a5a5a5a6642 4040407e2242817e 7e667e667e667e42',
  '18183c7eff180000 3c18183c7e7e3c00 ff427e52664a427e 42427e3c1818187e 183c7eff1818187e 7e423c181824427e 3c7e7e7e3c187e00 3c4242423c18ff42 183c424a52427eff 7e5a5a7e5a5a7e00',
  '00421a7c38187e3c 18195b7e38183c3c 183c187e3cff183c 425a7e3c18583818 3c42819999bd8181 3c4281dbff7e7e3c 183c7eff18183c00 224e322e22262a22 185a7edb7e185838 3c4281999981423c',
  '181c1e5e7e00ff7e 1824187e18995a3c 183c7e243c3c3c7e 185abdffbd5a1800 18183c247e3c7e00 003c7effe7ff7e00 03060c183870e0c0 183c3c3c7eff1800 03077efc183c2442 3c7ee7c3c3e77e3c',
  '03060c183c347e3c 7c7e7e7effaa4242 7e46565a5a6c7830 00007effa5dbff7e 01030f7fff0f0301 7e665a7e425a427e 010515557fffaa00 18183c183c7e3c18 7e7e7e18183c4281 070f1e38187e427e',
  '183c7efbfe7c3800 0000fcfafc78ff00 7e5a7e4242427e42 00187eff7e7e3c00 18183c667e5a7eff 7e5e7e7e5e5e7e7e 3c3c187a4a7c7800 00366ddbf77e3c00 00007eff7e3c1800 0000ffff5a5a5aff'
 ].join(' '))
 const label=i=>styles[Math.floor(i/60)]+shapes[i%60]
 function sprite(el,id,r=0){
  const c=document.createElement('canvas'),ctx=c.getContext('2d')
  c.width=c.height=10
  c.style.cssText='position:static;width:100%;height:auto;aspect-ratio:1;display:block;transform:rotate('+r*90+'deg)'
  const icon=icons[id%60]
  for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(parseInt(icon.slice(2*y,2*y+2),16)&(128>>x)){
   ctx.fillStyle='#442e36';ctx.fillRect(x+1,y+1,1,1.5)
   ctx.fillStyle=tone(id,x,y);ctx.fillRect(x+1,y+1,1,1)
  }
  el.append(c)
 }
 function save(op,i,j){
  const old=arch.fields,coins=arch.home.coins
  if(s.end!==-1||!act(arch,s.day,op,i,j))return '未完成，請檢查貝幣、材料、庫存上限與位置。'
  if(commitVoyage())return ''
  arch.fields=old;arch.home.coins=coins
  return '儲存失敗，已還原本次操作。'
 }
 function open(){
  let note=''
  const state=()=>arch.fields
  function show(title,body,options,back=open){
   panel(title,(note?note+'\n':'')+'第 '+s.day+' 天 · '+'春夏秋冬'[season(s.day)]+' · '+arch.home.coins+' 貝幣\n'+body,
    [...options,['上一頁',back]])
   note=''
  }
  function action(text,op,i,j,next,msg){
   return [text,()=>{note=save(op,i,j)||msg||'已儲存';next()}]
  }
  function farm(){
   const f=state(),options=f.plots.map((p,k)=>{
    const n=(k+1)+'  '
    if(!p)return [n+'播種',()=>plant(k)]
    const [id,last]=p,left=days(id)-growth(f,p,s.day),name=n+crops[id]
    if(left<=0)return action(name+' 收成 ×'+yieldOf(id,s.day),'harvest',k,0,farm)
    if(!f.canal&&last<s.day)return action(name+' 澆水 · 還要 '+left+' 晚','water',k,0,farm)
    return [name+' · 還要 '+left+' 晚',()=>{note='今天已澆水，回紅屋睡一晚。';farm()}]
   })
   if(!f.canal)options.push(action('灌溉渠 50','canal',0,0,farm))
   show('六畦田園',(f.canal?'灌溉渠每日自動澆水。':'播種附澆水，之後每天澆一次，缺水暫停生長。')+'收成時當季得 3 份，其他季節得 2 份。',options)
  }
  function plant(k,page=season(s.day)){
   show('第 '+(k+1)+' 畦 · '+'春夏秋冬'[page]+'種子','四季皆可播種。標示種子價格與生長時間。',[
    ...crops.slice(page*9,page*9+9).map((name,n)=>{
     const i=page*9+n
     return action(name+' '+seed(i)+' · '+days(i)+' 晚','plant',k,i,farm)
    }),['下一季種子',()=>plant(k,(page+1)%4)]],farm)
  }
  function barn(){
   show('牧場與蜂箱','領養後每天花 2 貝幣餵食一次，當場收取一份產物。',state().care.map((d,i)=>
    d<0?action('領養'+animals[i]+' '+(20+10*i),'adopt',i,0,barn):
    d===s.day?[animals[i]+' 已照料',()=>kitchen()]:action('餵食'+animals[i]+' 得'+goods[36+i],'feed',i,0,barn)))
  }
  function market(){
   show('收購站','點選賣出一份，或留下食材做菜。',goods.flatMap((name,i)=>state().stock[i]?
    [action(name+' ×'+state().stock[i]+'  賣 +'+price(i),'sell',i,0,market)]:[]))
  }
  function kitchen(page=0){
   const f=state(),ready=r=>r.need.every(i=>f.stock[i]>=r.need.filter(j=>j===i).length)
   const ids=recipes.map((_,i)=>i).filter(i=>page===0?ready(recipes[i]):Math.floor(i/6)===page-1)
   show('廚房 · '+f.cooked.filter(Boolean).length+' / 60',page?'食譜 '+page+' / 10 · ✓ 已出餐':'可立即出餐。點菜名查看材料與售價。',[
    ['前頁',()=>kitchen((page+10)%11)],['可料理',()=>kitchen()],['後頁',()=>kitchen((page+1)%11)],
    ...ids.map(i=>{
     const r=recipes[i],back=()=>kitchen(page)
     return [(f.cooked[i]?'✓ ':'')+r.name,()=>show(r.name,[...new Set(r.need)].map(g=>goods[g]+' '+f.stock[g]+' / '+r.need.filter(v=>v===g).length).join('　'),
      ready(r)?[action('出餐 +'+revenue(r),'cook',i,0,back)]:[['去田園',farm],['去牧場',barn]],back)]
    })])
  }
  function street(){
   show('海風商街','每店十款，十五種材質。購入後可在別館自由搬動。',shops.map((name,k)=>[name,()=>shop(k)]))
  }
  function shop(k,m=0){
   const back=()=>shop(k,m)
   show(shops[k]+' · '+styles[m],'選材質再選家具，點選未收藏品即可購入。',[
    ...styles.map((name,t)=>[name,()=>shop(k,t)]),
    ...shapes.slice(k*10,k*10+10).map((name,n)=>{
     const id=m*60+k*10+n
     return state().owned.includes(id)?[name+' ✓',()=>room(id)]:action(name+' '+cost(id),'buy',id,0,back,'已收入別館家具庫')
    }),['到別館',()=>room()]],street)
   const buttons=document.getElementById('choices').children
   for(let n=0;n<10;n++)sprite(buttons[n+styles.length],m*60+k*10+n)
  }
  function inventory(page=0){
   const items=state().owned,pages=Math.ceil(items.length/12)
   show('家具庫 '+(page+1)+' / '+pages,'選取家具後點空格擺設。',[
    ...items.slice(12*page,12*page+12).map(id=>[label(id),()=>room(id)]),
    ['上頁',()=>inventory((page+pages-1)%pages)],['下頁',()=>inventory((page+1)%pages)]],()=>room())
  }
  function room(id=null){
   const f=state(),l=f.level,w=width(l),selected=f.room.some(x=>x[0]===id)
   const next=()=>room(id),reset=()=>room()
   show('別館 '+(l+1)+' · '+houses[l],id===null?'點家具搬動或從家具庫挑選。':label(id)+' · 點空格放置',[
    ['家具庫',()=>inventory()],['逛商街',street],
    ...(selected?[action('旋轉','rotate',id,0,next),action('收起','store',id,0,reset)]:[]),
    action('換地板','floor',(f.floor+1)%5,0,next),action('換牆色','wall',(f.wall+1)%5,0,next),
    ...(l<5?[action('擴建 '+upgrade[l],'expand',0,0,next)]:[])])
   const grid=document.createElement('div')
   grid.style.cssText='display:grid;grid-template-columns:repeat('+w+',1fr);gap:2px;background:'+colors[f.wall]+';padding:12px 5px 5px;max-width:390px;margin:auto'
   // Keep custom content inside the panel body, cleared on every panel change.
   document.getElementById('body').append(grid)
   for(let y=0;y<3+l;y++)for(let x=0;x<w;x++){
    const pos=10*y+x,b=document.createElement('button'),entry=f.room.find(e=>e[1]===pos)
    grid.append(b)
    b.style.cssText='aspect-ratio:1;padding:0;width:100%;min-width:0;min-height:0;background:'+['#ffe2b0','#dac4ad','#f9cdcb','#bce4d7','#fff2be'][f.floor]
    b.title=(y+1)+' 排 '+(x+1)+' 格 '+(entry?label(entry[0]):'空位')
    b.setAttribute('aria-label',b.title)
    if(entry){
     sprite(b,entry[0],entry[2])
     if(id===entry[0])b.style.borderColor='#ff7429'
     b.onclick=()=>room(entry[0])
    }else if(id!==null)b.onclick=action('','place',id,pos,next)[1]
    else b.onclick=()=>inventory()
   }
  }
  show('田園與別館','回紅屋睡覺推進農時。收成可賣給收購站，也能在廚房做成料理出售。',[
   ['六畦田園',farm],['牧場與蜂箱',barn],['收購站',market],['廚房',()=>kitchen()],['海風商街',street],['別館',()=>room()]],()=>Almanac.open())
 }
 const ready=(f,day)=>f.plots.filter(p=>p&&growth(f,p,day)>=days(p[0])).length
 return {ready,tone,styles,shapes,start,valid,open,act,crops,goods,price,recipes,icons,label,save}
})()
if(typeof module!=='undefined')module.exports=Fields
