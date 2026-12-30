'use strict'
// One hundred neighbours with their own days, ties and favours, a market that listens, and ten little shops.
const Townsfolk=(()=>{
 const node=typeof module!=='undefined'
 const {districts,list:people}=node?require('./people.js'):People
 const lib=()=>node?{Homestead:require('./homestead.js'),Satchel:require('./satchel.js'),Happenings:require('./happenings.js')}:{Homestead,Satchel,Happenings}
 const words=t=>t.split(' '),hash=(...v)=>(node?require('./homestead.js'):Homestead).hash(...v)
 const num=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
 const count=people.length,full=20
 // A neighbour's work and address may have changed since they were first written down.
 const annals=()=>node?require('./annals.js'):Annals,now=i=>annals().life(typeof arch==='undefined'?null:arch,i)
 const centres=[[123,132],[136,133],[128,215],[139,216],[83,124],[86,136],[89,134],[64,112],[128,64],[106,64],[167,64],[162,134],[162,118],[116,144],[139,147],[128,188],[87,188],[186,188],[116,110],[205,103]]
 // Where people like to be after lunch.
 const social=[[123,133],[146,154],[139,148],[128,216],[87,189],[167,65],[146,154],[128,189]]
 const ties=words('老友 拌嘴搭檔 師徒 鄰居 合夥人 棋友 歌友 信友')
 const daily=()=>node?require('./dailylife.js'):DailyLife
 const likes=['金麥','銀魚','松木','麵包']

 // Shops: name, keeper, colours, then three trays with a clue for every choice.
 const tray=t=>{const [title,...rows]=t.split('|');return {title,options:rows.map(r=>r.split('=')[0]),clues:rows.map(r=>r.split('=')[1])}}
 const shops=[
  ['藤子花束','藤子',['#e2798f','#fff3e0'],['主花|玫瑰=要最紅、最熱情的那種。|向日葵=要像太陽，看了就有精神。|白百合=素淨一點，白色的就好。|繡球=要一大團圓圓的，藍得像海。','配葉|尤加利=葉子要圓圓的，帶點銀色。|滿天星=旁邊像撒了一把小星星。|蕨葉=葉子最好像羽毛。|麥穗=想放一點秋天田裡的東西。','包裝|牛皮紙=不用太正式，樸素就好。|蕾絲=是婚禮要用的，精緻些。|舊報紙=我喜歡包裝上有字。|藍緞帶=綁緞帶吧，選海的顏色。']],
  ['仲夏裁縫鋪','仲夏',['#6f7ac0','#fff3e0'],['款式|斗篷=披上就能出門的那種。|圍裙=是在廚房穿的。|洋裝=要去跳舞，裙襬要能轉圈。|短褲=跑跳方便，膝蓋要露出來。','布料|羊毛=我很怕冷。|亞麻=天氣熱，要透氣。|帆布=要耐磨，我天天搬東西。|絲綢=摸起來要像水一樣滑。','花樣|條紋=像海軍那樣，一條一條的。|點點=我想要圓圓的花紋。|格子=像野餐布那樣。|素面=什麼花樣都不要。']],
  ['茗茗茶攤','茗茗',['#4f8a6a','#fff3e0'],['茶底|綠茶=清清的，有草的味道。|紅茶=顏色深一點，像夕陽。|花茶=聞起來要像花園。|麥茶=給孩子喝，不能有茶葉。','溫度|滾燙=我剛從雪裡回來。|溫的=不燙口就好。|微涼=放涼了再給我。|加冰=熱到快融化了！','加料|蜂蜜=要甜，喉嚨有點痛。|鮮奶=要白白的、滑滑的。|檸檬=想喝酸的。|薄荷=要涼到鼻子。']],
  ['阿歲雜貨','阿歲',['#d99a35','#fff3e0'],['照明|提燈=風大，火不能露在外面。|火柴=我要自己生火。|蠟燭=晚餐桌上想要一點氣氛。|螢光瓶=不能有火，但要會發光。','工具|繩子=要把東西綁好。|小刀=路上要削水果。|羅盤=我老是分不清東西南北。|放大鏡=字太小了，看不清楚。','補給|水壺=路上最怕口渴。|乾糧=要走三天，得有東西吃。|毛毯=晚上要睡在外面。|藥膏=我很容易跌倒擦傷。']],
  ['錨妹打鐵鋪','錨妹',['#5a5f7a','#ffd9a0'],['品項|鋤頭=田裡的土太硬了。|船錨=船老是漂走。|馬蹄鐵=我的馬腳痛。|門鈴=有人來我都聽不到。','火候|暗紅=慢慢來，低溫就好，別急。|橘紅=像柿子熟了的顏色。|金黃=燒到像麥田那樣。|白熱=要最燙最燙的火！','收尾|木柄=手握的地方要溫潤。|皮革=纏一圈皮，才不會滑手。|鍍銅=想要亮亮的、帶點紅。|素鐵=原本的樣子最好看。']],
  ['粉粉麵包坊','粉粉',['#c98a55','#fff3e0'],['麵團|歐包=外皮要硬，咬得有聲音。|吐司=要方方的，好夾東西。|可頌=一層一層，奶油多一點。|貝果=中間有洞的那個。','內餡|紅豆=想吃甜的豆子。|起司=要會牽絲的。|核桃=想咬到脆脆的堅果。|果醬=酸酸甜甜，紅紅的。','表面|糖粉=要像下過雪。|芝麻=撒一點黑色小粒。|海鹽=最後要有一點鹹。|蛋液=表面要亮晶晶。']],
  ['信宜代筆','信宜',['#445a9a','#fff3e0'],['內容|道歉=是我不對，不知道怎麼開口。|祝賀=他開店了！我好替他高興。|想念=他走了半年，也不知道好不好。|邀請=下週有聚會，希望她能來。','信紙|海藍=他喜歡海。|櫻粉=她最愛春天的花。|米白=乾乾淨淨，正式一點。|星空=他總是晚上才有空看信。','封蠟|船錨=他是水手。|花朵=她在花店工作。|月亮=我們是在夜裡認識的。|貓掌=他家的貓比他還有名。']],
  ['香香調香室','香香',['#a95879','#fff3e0'],['前調|柑橘=一打開要像剝橘子。|薄荷=要醒腦，涼涼的。|海風=要有鹹鹹的、浪的味道。|青草=像剛割過的草地。','中調|玫瑰=要經典的花香，紅色那種。|茉莉=要夜裡才開的小白花。|蜜桃=想要像咬一口多汁的果子。|茶葉=要安靜一點，像下午的茶席。','後調|檀木=留下木頭的味道。|香草=最後要像甜甜的蛋糕。|煙燻=要有營火剛熄的感覺。|琥珀=要溫暖，像融化的金色樹脂。']],
  ['小鹿糖果店','小鹿',['#e2495f','#fff3e0'],['形狀|星星=要有五個尖尖的角。|貓掌=要有肉球！|小魚=要有尾巴會游泳。|貝殼=像沙灘上撿到的。','口味|草莓=紅色的水果，春天那種。|檸檬=酸到瞇眼睛！|薄荷=吃了講話會涼涼的。|焦糖=要有一點點苦的甜。','口感|硬糖=要能含很久。|軟糖=要能一直嚼。|棉花糖=一碰到舌頭就不見。|夾心=咬開要有驚喜。']],
  ['畫眉畫室','畫眉',['#2c6d78','#fff3e0'],['背景|大海=我是坐船來的。|森林=要很多樹。|麥田=想要金黃色一整片。|星空=要晚上的。','色調|暖色=像爐火旁邊那樣。|冷色=像冬天早晨那樣。|黑白=像舊照片。|粉彩=淡淡的，像糖果。','畫框|金框=要掛在大廳，氣派一點。|木框=要掛在小木屋裡。|貝殼框=框上想有海邊的東西。|無框=不要框，直接給我就好。']]
 ].map(([name,keeper,colors,trays])=>({name,keeper:people.findIndex(p=>p.name===keeper),colors,trays:trays.map(tray)}))

 const start=()=>({heart:Array(count).fill(0),done:Array(count).fill(0),seen:Array(count).fill(0),gift:Array(count).fill(0),ties:Array(count).fill(0),mend:0,trade:[0,0,0,0,0],shops:shops.map(()=>[0,0,0,0])})
 const keys=Object.keys(start())
 const arr=(v,n,fn)=>Array.isArray(v)&&v.length===n&&Array.from(v).every(fn)
 // Optional in older saves. Each resident retains their first conversation,
 // most recent gift and the previous favourite gift day. Never store free text.
 const favourite=i=>hash(i,3)%4
 const blankBook=()=>Array.from({length:count},()=>[0,0,0,0])
 function memoryValid(d,day){
  if(!Object.hasOwn(d,'memories'))return true
  return arr(d.memories,count,(r,i)=>arr(r,4,x=>num(x,day+4))&&
   r[0]<=d.seen[i]&&r[1]<=d.gift[i]&&(!r[1]?!r[2]:r[2]>=1&&r[2]<=4)&&(!r[3]||r[3]<r[1]))
 }
 function rumour(d,i,day){
  const from=prev(i),row=d.memories?.[from]
  if(!row||day<=1||d.seen[i]===day)return null
  if(row[3]!==day-1&&(row[1]!==day-1||row[2]!==favourite(from)+1))return null
  return {from,text:people[from].name+' 昨天收到你送的'+likes[favourite(from)]+'，見人就說你記得那是最愛。'}
 }
 function recall(d,i,day){
  const row=d.memories?.[i]
  if(!row)return ''
  const out=[]
  if(row[0])out.push('第 '+row[0]+' 天第一次聊天')
  if(row[1])out.push('第 '+row[1]+' 天收到'+likes[row[2]-1]+(row[2]-1===favourite(i)?' ♥':''))
  if(d.done[i])out.push('一起完成 '+d.done[i]+' 件委託')
  return out.join('　')
 }
 function valid(d,day=1e9){
  return !!d&&Object.keys(d).length===keys.length+Number(Object.hasOwn(d,'memories'))&&keys.every(k=>Object.hasOwn(d,k))&&arr(d.heart,count,x=>num(x,full))&&arr(d.done,count,x=>num(x,3))
   &&arr(d.seen,count,x=>num(x,day))&&arr(d.gift,count,x=>num(x,day))&&arr(d.ties,count,x=>num(x,4))&&num(d.mend,day)
   &&memoryValid(d,day)&&arr(d.trade,5,x=>num(x,1e6))&&d.trade[0]<=day&&arr(d.shops,shops.length,r=>arr(r,4,x=>num(x,1e6))&&r[1]<=day&&r[2]<=3&&r[3]<=r[0])
 }

 // Every neighbour is tied to the next one in the same district.
 const next=i=>i-i%5+(i+1)%5,prev=i=>i-i%5+(i+4)%5
 const tie=i=>ties[hash(i,77)%ties.length]
 const bond=(d,i,day)=>clamp(2+hash(i,5)%6+d.ties[i]*2+hash(i,Math.floor(day/3))%3-1,0,10)
 const partner=(i,t)=>[next(i),prev(i),i-i%5+(i+2)%5,i-i%5+(i+3)%5].find(k=>t.ask.includes(people[k].name))??people.findIndex((p,k)=>k!==i&&t.ask.includes(p.name))

 // What the town wants today, and why.
 const goods=['作物','花果','動物產品','魚獲']
 const sky=day=>['晴朗','海霧','東風','陣雨','晴朗','晴朗','西風'][(day*3+4)%7]
 const root=name=>typeof module==='undefined'?{Heir,Ripple,Parlor}[name]:require('./'+name.toLowerCase()+'.js')
 const rumours={1:[0,20,'溪水漲了，菜運不過來'],2:[2,15,'羊走失了，奶少了'],3:[3,20,'漁船漏水，魚少了'],5:[3,15,'燈塔沒亮，漁船不敢出海'],6:[1,20,'路堵住了，水果送不到'],7:[0,25,'田埂全是泥，收成慢了'],8:[1,25,'羊吃了花圃'],9:[3,15,'貨箱漂走了'],10:[0,10,'多了一船旅人要吃飯'],11:[3,15,'夜航船迷了路'],12:[2,10,'路過的商人到處收貨'],19:[1,10,'有人演奏，大家想買花']}
 function demand(a,day,k,forecast=false){
  const d=a.townsfolk,out=[],season=Math.floor((day-1)/28)%4,w=sky(day)
  const add=(n,text)=>{if(n)out.push([n,text])}
  add([[0,15,5,0],[0,5,-5,15],[15,5,0,0],[5,-5,15,10]][season][k],'春夏秋冬'[season]+'季的口味')
  add(w==='陣雨'?[0,-10,0,15][k]:w==='海霧'?[0,0,5,20][k]:w==='東風'?[5,0,0,0][k]:0,w)
  add([-10,-5,0,0,5,10,15][hash(day,k,41)%7],'今天的客人')
  add(annals().blessed(a,day,0)&&k<2?10:annals().blessed(a,day,1)&&k===3?5:annals().blessed(a,day,2)&&k===2?15:0,'今年的主題')
  add(Math.floor((a.annals?.folks.length??0)/3),'新村多了客人')
  if(k<3)add(root('Heir').count(a,1)*5,'家傳的肥沃的手')
  add(root('Ripple').gain(a,3),'大家的老朋友')
  if(!forecast&&a.happenings){
   const at=lib().Happenings.open(a.happenings,day),r=rumours[at]
   if(r?.[0]===k)add(r[1],r[2])
   if(a.happenings.last===day)add(5,'鎮上的麻煩解決了')
  }
  if(d){const n=Math.floor(d.trade[k+1]*.5**Math.max(0,day-d.trade[0]));add(-Math.min(40,n*2),'最近賣得多')}
  return {rate:clamp(100+out.reduce((n,r)=>n+r[0],0),50,180)/100,why:out}
 }
 const rate=(a,day,k)=>a.townsfolk?demand(a,day,k).rate:1
 function sold(d,day,k,n){
  const gap=Math.max(0,day-d.trade[0]),t=d.trade.map((v,i)=>i?Math.floor(v*.5**gap):day)
  t[k+1]=Math.min(1e6,t[k+1]+n);return {...d,trade:t}
 }

 // Favours.
 const fruit=/草莓|西瓜|鳳梨|蘋果|橘子|哈密瓜|香瓜|水梨|蜜桃|李子|杏桃|櫻桃|芒果|荔枝|龍眼|楊桃|番石榴|木瓜|酪梨|檸檬|金桔|文旦|無花果|柿子|石榴|蓮霧|桑葚|藍莓|覆盆子|蔓越莓|黑醋栗|葡萄|百香果|火龍果|奇異果/
 const herb=/香菜|羅勒|^薑$|大蒜|青蔥|紫蘇|薄荷|迷迭香|百里香|茴香|山葵|薑黃|香茅|鼠尾草|薰衣草|洋甘菊|番紅花/
 const pool=(a,s,kind)=>lib().Satchel.items(a,s).filter(r=>r.id[0]!=='b'&&(r.kind==='作物'||r.kind==='花果')&&!/玫瑰|鬱金香|康乃馨|菊|百合|大理花|茶花|牡丹|金魚草/.test(r.name.replace('洋甘菊','')||'')).filter(r=>{const n=r.name.split(' ')[0];return kind==='r'?fruit.test(n):kind==='h'?herb.test(n):!fruit.test(n)&&!herb.test(n)})
 const needs={w:'金麥',f:'銀魚',t:'松木',b:'麵包',$:'貝幣',v:'蔬菜',h:'香草',r:'水果',F:'認識的魚種',K:'做過的料理',H:'牧場的動物',T:'完成的遠航',V:'開過的陳釀',C:'貓咪學會的課',M:'船的等級','@':''}
 const where={w:'在田地播種，隔天收成',f:'到河邊釣台',t:'到商街東邊的柴堆',b:'到風車磨坊烘烤',$:'',v:'在農園或露天農地種植',h:'青蔥、薑、薄荷這類，農園、溫室和露天農地都有',r:'草莓、蘋果、葡萄這類，農園、溫室和露天農地都有',F:'到造船塢海釣',K:'到晨露莊園的新廚房',H:'到草原牧場領養',T:'在造船塢派船',V:'在地窖釀造',C:'在晨露莊園教貓咪',M:'在造船塢改造'}
 function have(a,s,t,i){
  const h=a.homestead,v=a.seafaring
  switch(t.kind){
   case 'w':return s.bag[0];case 'f':return s.bag[1];case 't':return s.bag[2];case 'b':return s.bread;case '$':return a.home.coins
   case 'v':case 'h':case 'r':return pool(a,s,t.kind).reduce((n,r)=>n+r.count,0)
   case 'F':return v.best.filter(Boolean).length;case 'K':return h.meals.length;case 'H':return h.herd.length
   case 'T':return v.trips.reduce((x,y)=>x+y,0);case 'V':return h.pressed;case 'C':return h.cat[0]+h.cat[1]+h.cat[2];case 'M':return v.hull
   case '@':return Number(a.townsfolk.seen[partner(i,t)]===s.day)
  }
 }
 const task=(d,i)=>people[i].tasks[d.done[i]]
 // The second favour needs a little friendship, the third a good deal of it.
 const trust=k=>[0,4,8][k]??0
 const known=(d,i)=>d.done[i]<3&&d.heart[i]>=trust(d.done[i])
 const ready=(a,s,i)=>{const d=a.townsfolk,t=task(d,i);return !!t&&known(d,i)&&have(a,s,t,i)>=t.n}
 const reward=(t,k)=>t.kind==='$'?0:12+k*8+(/[wftb]/.test(t.kind)?t.n*6:/[vhr]/.test(t.kind)?t.n*10:12)
 const say=(t,i)=>t.kind==='@'?'今天去和'+people[partner(i,t)].name+'聊聊':needs[t.kind]+' '+t.n

 // A customer, the hidden wish and what they say about it.
 function customer(d,k,day){
  const n=d.shops[k][1]===day?d.shops[k][2]:0,h=hash(day,k,n,13)
  return {who:h%count,wish:[0,1,2].map(j=>hash(h,j)%4),left:3-n}
 }
 const rank=r=>Math.min(5,Math.floor(r[0]/20))

 const job=(a,i,b)=>(typeof module==='undefined'?Calling:require('./calling.js')).power(a,i,b)
 function act(a,s,op,i=0,j=0){
  const day=s.day,d=structuredClone(a.townsfolk),home=structuredClone(a.home),bag=s.bag.slice(),spare={}
  let coins=home.coins,bread=s.bread
  const warm=(k,n)=>{d.heart[k]=Math.min(full,d.heart[k]+n)}
  const store=k=>spare[k]??=structuredClone(a[k])
  switch(op){
   case 'talk':{
    if(!num(i,count-1)||d.seen[i]===day)return false
    const news=rumour(d,i,day)
    d.memories??=blankBook()
    if(!d.seen[i])d.memories[i][0]=day
    d.seen[i]=day
    warm(i,1+Number(!!news)+job(a,14,1)+Number(annals().blessed(a,day,3))+root('Heir').count(a,2));break
   }
   case 'gift':{
    if(!num(i,count-1)||!num(j,3)||d.gift[i]===day)return false
    d.gift[i]=day
    d.memories??=blankBook()
    const record=d.memories[i]
    if(record[2]===favourite(i)+1)record[3]=record[1]
    record[1]=day;record[2]=j+1
    warm(i,(favourite(i)===j?3:1)+job(a,8,1));if(j<3)bag[j]--;else bread--;break
   }
   case 'mend':if(!num(i,count-1)||d.mend===day||bond(d,i,day)>3||d.ties[i]>3)return false;d.mend=day;d.ties[i]++;warm(i,2);warm(next(i),2);break
   case 'favour':{
    if(!num(i,count-1)||!ready(a,s,i))return false
    const t=task(d,i)
    if(t.kind==='$')coins-=t.n;else if('wft'.includes(t.kind))bag['wft'.indexOf(t.kind)]-=t.n;else if(t.kind==='b')bread-=t.n
    else if('vhr'.includes(t.kind)){
     let left=t.n
     // The largest pile gives first, so single treasures stay in the bag.
     for(const r of pool(a,s,t.kind).sort((x,y)=>y.count-x.count||x.price-y.price)){
      const n=Math.min(left,r.count),id=Number(r.id.slice(1)),[key,field]={f:['fields','stock'],o:['orchard','stock'],h:['homestead','store']}[r.id[0]]
      store(key)[field][id]-=n;left-=n;if(!left)break
     }
    }else if(t.kind==='@'){const p=partner(i,t);d.ties[i]=Math.min(4,d.ties[i]+1);warm(p,1)}
    coins+=reward(t,d.done[i])+(t.kind==='$'?0:job(a,14,0));warm(i,4);d.done[i]++;break
   }
   case 'serve':{
    if(!num(i,shops.length-1)||!arr(j,3,x=>num(x,3)))return false
    const c2=customer(d,i,day),r=d.shops[i]
    if(c2.left<1)return false
    const right=j.filter((x,k)=>x===c2.wish[k]).length
    coins+=Math.round([2,6,12,24][right]*(1+rank(r)*.15))
    d.shops[i]=[r[0]+right,day,(r[1]===day?r[2]:0)+1,r[3]+Number(right===3)]
    if(right===3)warm(c2.who,2+job(a,10,1))
    break
   }
   default:return false
  }
  if(!num(coins,1e12)||bag.some(n=>!num(n,1e10))||!num(bread,1e10)||!valid(d,day))return false
  home.coins=coins;Object.assign(a,spare);a.townsfolk=d;a.home=home;s.bag=bag;s.bread=bread
  if(op==='talk')daily().track(a,s,'talk')
  return true
 }

 // Looks come from the same wardrobe as the traveller's, one fixed outfit each.
 const look=i=>{const h=k=>hash(i,k,29);return [[0,1,1,2,3,4,5,6,8,1][h(1)%10],h(2)%16,h(3)%8,h(4)%16,[8,3,4,14][h(5)%4],h(6)%6,h(7)%10,h(8)%6,[0,0,1,2,3,0,5,0][h(9)%8],h(10)%16,h(11)%16,h(12)%6,[9,2,7,13,3,0,8,15][h(13)%8],h(14)%6,[9,7,1,8,2,4][h(15)%6]]}
 const looks=people.map((_,i)=>look(i))
 // New work brings a new hat, coat, apron and shoes. The face and the hair stay.
 const dressed=new Map()
 function outfit(i,t=now(i).trade){
  if(t<0)return looks[i]
  const k=i*100+t;if(!dressed.has(k)){const n=look(200+t);dressed.set(k,n.map((v,j)=>[4,5,6,7].includes(j)?looks[i][j]:v))}
  return dressed.get(k)
 }
 // By day people are busy with their trade. Between two rounds of work they simply stand around for a while.
 const chores=[[/農|田|除草|堆肥|種子|採菇|牧草|花匠|園丁|草藥/,'reap'],[/苗|盆栽|賣花|花藝|溫室|花藝學徒|植物/,'water'],[/伐木|護林/,'chop'],[/匠|鋸|桅|鑿|礦工|修|雕|編|船木|學徒|鐵|碑|石階|磨坊工/,'hammer'],[/釣|船夫|望潮|潛水/,'fish'],[/書|抄|詩|說|館|導覽|記錄|觀星|地圖|計時|守陵|訂|拓/,'read'],[/鼓|樂|藝人|號手|攤主|師傅/,'dance'],[/主廚|二廚|甜點|麵包|茶|糖|糕|果醬|乳酪|船廚/,'sow'],[/店|老闆|票|報|管家|送貨|信差/,'wave']]
 const chore=job=>chores.find(([key])=>key.test(job))?.[1]??''
 function busy(i,time,period){
  if(period>1)return null
  const name=chore(now(i).job),at=(time+hash(i,31)%90/10)%9
  if(!name||at>5.4)return null
  return {name,t:name==='fish'||name==='read'?0:at/1.8%1}
 }
 const draw=(i,x,y,step=0,time=0,dx=0,dy=1,pose=null,trade)=>Wardrobe.figure(x,y,outfit(i,trade),step,time,dx,dy,pose)

 // Everyone's place for this part of the day. No path finding: people are simply where they should be.
 let cache='',spots=[]
 function crowd(d,day,period,free){
  const key=day+'/'+period+'/'+d.ties.join('')+(typeof arch==='undefined'?'':arch.annals.lives.join())
  if(key===cache&&spots.length)return spots
  const used=new Set(),old=spots
  cache=key
  spots=people.map((_,i)=>{
   const p=now(i)
   const close=period===1&&i%5%2===1&&bond(d,i-1,day)>=6
   const roam=period===1&&hash(i,day)%10>4
   const [a,b]=close?[0,0]:roam?social[hash(i,day,2)%social.length]:period===2&&hash(i,day,4)%10>6?centres[0]:centres[p.home]
   return {i,name:p.name,job:p.job,close,a,b}
  })
  for(const r of spots){
   const lead=r.close?spots[r.i-1]:null
   let found=null
   for(let k=0;k<90&&!found;k++){
    const h=hash(r.i,day,period,k),far=lead?2+k/12:2+(k/90+(h%100)/100)*8
    const u=Math.round((lead?lead.x:r.a)+Math.cos(h%628/100)*far),v=Math.round((lead?lead.y:r.b)+Math.sin(h%628/100)*far*.8)
    if(!used.has(u+v*1e3)&&free(u,v))found=[u,v]
   }
   ;[r.x,r.y]=found??[r.a,r.b]
   for(let u=-2;u<3;u++)for(let v=-1;v<2;v++)if(!u&&!v||Math.abs(u)+Math.abs(v)<3)used.add(r.x+u+(r.y+v)*1e3)
   const w=old[r.i]?.at
   r.at={x:r.x,y:r.y,dx:0,dy:1,path:[],lift:0,to:[r.x,r.y],wait:hash(r.i,8)%40/10}
   // A neighbour already on screen walks over instead of vanishing.
   if(w&&Math.hypot(w.x-r.x,w.y-r.y)<12){r.at.x=w.x;r.at.y=w.y}
  }
  return spots
 }
 function wander(r,dt,free,hold){
  const m=r.at
  if(hold){m.path=[];return}
  const d=Math.hypot(m.to[0]-m.x,m.to[1]-m.y)
  if(d<.08){
   m.path=[];m.wait-=dt
   if(m.wait<0){const u=r.x+Math.floor(Math.random()*4)-1,v=r.y+Math.floor(Math.random()*3)-1;m.wait=2+Math.random()*7;if(free(u,v))m.to=[u,v];else m.dy=1}
   if(m.wait<1.5){m.dx=0;m.dy=1}
   return
  }
  const go=Math.min(1,dt*1.7/d),u=m.x+(m.to[0]-m.x)*go,v=m.y+(m.to[1]-m.y)*go
  if(!free(Math.round(u),Math.round(v))&&free(Math.round(m.x),Math.round(m.y))){m.to=[m.x,m.y];return}
  m.dx=Math.sign(Math.round((m.to[0]-m.x)*2));m.dy=Math.sign(Math.round((m.to[1]-m.y)*2));if(!m.dx&&!m.dy)m.dy=1
  m.x=u;m.y=v;m.path=[1]
 }
 function mood(i){
  const d=arch.townsfolk,k=i%5?i-1:i
  if(ready(arch,s,i))return 'bang'
  if(bond(d,k,s.day)<3)return 'dots'
  return d.heart[i]>7?'heart':known(d,i)&&!d.done[i]?'ask':['note','sun','fish'][i%3]
 }

 // Small talk: weather, season, news, prices, neighbours and what the traveller has been up to.
 const chat={
  晴朗:['這種天氣，被子會自己走去曬太陽。','雲很高，今天適合走遠一點。','影子短短的，肚子餓餓的。'],海霧:['霧裡講話要小聲，回音會迷路。','剛才跟一根柱子打了招呼。','霧散之前，港口是我一個人的。'],
  東風:['東風來了，信會早一天到。','帽子抓緊，昨天飛走三頂。','麥子全倒向西邊，像在鞠躬。'],陣雨:['雨停了記得抬頭看。','屋簷下站了五個人，都變成朋友了。','下雨天，麵包會比較香。'],西風:['西風帶鹽味，晚上會涼。','聽得到風車在唱歌嗎？','晾的衣服今天跑了半條街。'],
  season:[['溪邊開花了，你看過了嗎？','春天的泥土踩起來會笑。','我打算今年種點不一樣的。'],['晚上到海邊坐坐，比什麼都涼。','蟬比鬧鐘還準時。','西瓜要拍一拍，聲音悶的才甜。'],['葉子掉得比我掃得快。','收成的日子，連影子都是金色的。','該把厚外套拿出來了。'],['雪地上的腳印，一看就知道是誰。','手放在茶杯上，心就回來了。','湖面結冰的聲音，像有人在敲玻璃。']]
 }
 function words2(i,n){
  const fresh=n?'':Ripple.word(arch,i,s.day);if(fresh)return fresh
  const d=arch.townsfolk,p=people[i],q=people[next(i)],b=bond(d,i,s.day),out=[p.hello]
  const at=Happenings.open(arch.happenings,s.day)
  out.push(...chat[Letters.weather()],...chat.season[Letters.season()])
  out.push(b>6?q.name+'是我的'+tie(i)+'，昨天又聊到忘了時間。':b<3?'我和'+q.name+'最近不太說話……你別說是我講的。':q.name+'這陣子還好嗎？我們是'+tie(i)+'。')
  if(d.done[next(i)])out.push(q.name+'到處跟人說，你幫了大忙。')
  if(at>=0)out.push('你聽說了嗎？'+Happenings.list[at][0]+'，大家都在談。')
  const best=goods.map((g,k)=>[rate(arch,s.day,k),g]).sort((x,y)=>y[0]-x[0])[0]
  out.push('今天'+best[1]+'好賣，價錢是平常的 '+Math.round(best[0]*100)+'%。')
  if(arch.seafaring.hull)out.push('港口那艘'+Seafaring.hulls[arch.seafaring.hull][0]+'是你的？真氣派。')
  if(arch.homestead.herd.length)out.push('我路過草原牧場，你家的'+Homestead.species[arch.homestead.herd[0][0]][0]+'對我叫了一聲。')
  if(arch.album.title>=0)out.push('大家現在都叫你「'+Album.list[arch.album.title][0]+'」，你知道嗎？')
  if(arch.home.cat)out.push('你的貓昨天跟著我走了半條路。')
  return out[(hash(i,s.day)+n)%out.length]
 }

 // Pictures for the ten counters. p holds the three choices, or -1 for an empty tray.
 function product(k,x,y,p,t=0){
  const [a,b,d]=p,pick=(n,...v)=>n<0?'#cfc4b0':v[n]
  if(k===0){
   for(let j=0;j<16;j++)box(x-10+j*.6,y+2+j,21-j*1.2,1,d<0?'#e8dcc4':pick(d,'#c99a62','#fffaf0',j%3?'#ddd8cc':'#8a8578','#f4ead2'))
   if(d===3)box(x-6,y+9,13,3,'#3f7fd0');if(d===1)for(let j=0;j<5;j++)oval(x-9+j*4.5,y+3,2,2,'#ffffff')
   if(b>=0)for(let j=0;j<7;j++){const u=x-13+j*4.4,v=y-4-(j*5%7);if(b===0){oval(u,v,3,2,'#9ab8a8')}else if(b===1){line(u,v+6,u,v,'#7fa27a');box(u-1,v-1,2,2,'#ffffff');box(u+2,v+2,2,2,'#ffffff')}else if(b===2){line(u,v+8,u+2,v-4,'#4f8a4e',2);box(u-1,v,6,1,'#4f8a4e');box(u-2,v+3,7,1,'#4f8a4e')}else{line(u,v+8,u,v,'#c9a03e');box(u-1,v-5,3,6,'#e8c04a')}}
   if(a>=0)for(const [u,v] of [[-6,-3],[6,-3],[0,-9],[0,1]]){const m=x+u,n=y+v;if(a===0){oval(m,n,4,4,'#a82a3c');oval(m,n-1,3,2,'#e2495f');box(m-1,n-1,2,1,'#ffb0b8')}else if(a===1){oval(m,n,5,5,'#ffc22e');oval(m,n,2,2,'#6a4028')}else if(a===2){box(m-4,n-1,9,3,'#ffffff');box(m-1,n-4,3,9,'#ffffff');box(m,n,1,1,'#e8c04a')}else{oval(m,n,5,5,'#5a86d8');for(let j=0;j<4;j++)box(m-3+j*2,n-2+j%2*3,1,1,'#b8d0ff')}}
  }else if(k===1){
   const cloth=pick(b,'#b06a4a','#d8c49a','#5a6f8a','#e8a8c8'),mark=(w,h)=>{const u=x-w/2,v=y-h/2;for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(d===0&&j%4===0||d===1&&(i%5===2&&j%5===2||i%5===3&&j%5===2)||d===2&&(i%6===0||j%6===0))if(inside(i-w/2,j-h/2))box(u+i,v+j,1,1,d===2?'#ffffff90':'#fffaf0')}}
   const inside=(u,v)=>a===0?Math.abs(u)<4+(v+14)*.45:a===1?Math.abs(u)<(v<-4?5:10):a===2?Math.abs(u)<(v<-2?6:6+(v+2)*.7):a===3?Math.abs(u)<9&&v<8&&!(v>-1&&Math.abs(u)<2):Math.abs(u)<8
   for(let v=-14;v<15;v++)for(let u=-15;u<16;u++)if(inside(u,v))box(x+u,y+v,1,1,inside(u-1,v)&&inside(u+1,v)&&inside(u,v+1)?cloth:ink)
   if(d>=0)mark(30,28);if(b===3)line(x-4,y-9,x-2,y+8,'#ffffffa0');if(b===0)for(let j=0;j<5;j++)box(x-5+j*3,y+4+j%2*3,2,1,'#d08a6a')
  }else if(k===2){
   const tea=pick(a,'#b8cf6a','#b8543a','#f0b0b8','#b98a4a');box(x-10,y-8,20,20,ink);box(x-9,y-7,18,18,'#eef4f4');if(a>=0){box(x-8,y-4,16,14,d===1?'#e0c8a8':tea);box(x-8,y-4,16,2,'#ffffff60')}oval(x+12,y+1,4,5,ink);oval(x+12,y+1,2,3,'#e8dcc4');box(x-13,y+12,27,3,ink);box(x-12,y+12,25,2,'#c98a55')
   if(a===2){box(x-4,y-2,3,3,'#e2495f');box(x+3,y+3,3,3,'#e2495f')}
   if(b===0)for(let j=0;j<3;j++)for(let q=0;q<9;q++)box(x-6+j*6+Math.round(sin(q*.8+t*4)*2),y-11-q,2,1,'#ffffff');if(b===1)for(let q=0;q<5;q++)box(x+Math.round(sin(q+t*3)),y-11-q,2,1,'#ffffff');if(b===2)box(x-13,y-6,2,5,'#9fdcea');if(b===3)for(const [u,v] of [[-6,-5],[1,-6],[-2,1]]){box(x+u,y+v,6,6,'#9fdcea');box(x+u+1,y+v+1,3,3,'#ffffff')}
   if(d===0){line(x+4,y-14,x+1,y-5,'#e8a02c',2);oval(x+5,y-15,3,3,'#ffc22e')}if(d===2){oval(x-9,y-8,5,5,'#e8c81e');oval(x-9,y-8,4,4,'#fff2a0')}if(d===3){oval(x-2,y-9,4,2,'#4f9e4e');oval(x+3,y-11,3,2,'#6fbf5a')}
  }else if(k===3){
   oval(x,y+4,16,12,ink);oval(x,y+4,15,11,'#c98a55');box(x-12,y-5,24,5,'#a56a3c');box(x-3,y-1,6,5,'#ffd35d')
   if(a===0){box(x-15,y-16,9,13,ink);box(x-14,y-14,7,9,'#ffd35d');box(x-12,y-19,3,3,ink)}if(a===1){box(x-16,y-12,10,7,'#d4513f');box(x-14,y-15,1,4,wood);box(x-14,y-16,1,1,'#ffd35d')}if(a===2){box(x-13,y-14,5,10,cream);box(x-11,y-18,2,4,'#ffb040')}if(a===3){oval(x-11,y-9,5,6,'#9fdcea');for(let j=0;j<4;j++)box(x-14+j*2,y-11+j%2*4,1,1,'#c8f06a')}
   if(b===0){oval(x,y-12,6,5,'#b08a50');oval(x,y-12,3,2,'#c98a55')}if(b===1){box(x-1,y-20,3,10,'#dfe8ee');box(x-1,y-10,3,6,'#8a5a3a')}if(b===2){oval(x,y-12,6,6,ink);oval(x,y-12,5,5,cream);line(x,y-12,x+2,y-15,'#d4513f',2)}if(b===3){oval(x,y-14,6,6,ink);oval(x,y-14,4,4,'#c8ecf4');line(x+4,y-10,x+7,y-6,wood,2)}
   if(d===0){box(x+7,y-16,8,12,'#4c9ed0');box(x+9,y-19,4,3,ink)}if(d===1){box(x+6,y-12,11,8,'#d9b070');box(x+6,y-9,11,1,'#a5714a')}if(d===2){box(x+6,y-13,12,9,'#c1512f');for(let j=0;j<3;j++)box(x+7+j*4,y-13,1,9,'#ffd35d')}if(d===3){oval(x+11,y-8,5,4,'#dfe8ee');box(x+9,y-10,5,1,'#e2495f');box(x+11,y-12,1,5,'#e2495f')}
  }else if(k===4){
   box(x-14,y+8,28,5,ink);box(x-9,y+13,18,4,ink);box(x-13,y+9,26,2,'#7a8296')
   const hot=pick(b,'#a8403a','#f0803a','#ffc83a','#fff6d8'),edge=pick(d,'#8a5a3a','#6a4028','#e09a6a','#8f98a8')
   if(a<0)box(x-8,y+3,16,5,hot);if(a===0){line(x-9,y+6,x+6,y-12,edge,3);box(x+2,y-16,11,4,ink);box(x+3,y-15,10,3,hot);box(x+10,y-13,3,6,hot)}if(a===1){box(x-1,y-14,3,20,hot);box(x-6,y-11,13,2,edge);line(x-10,y-1,x,y+6,hot,3);line(x+10,y-1,x,y+6,hot,3);oval(x,y-16,3,3,ink);oval(x,y-16,1,1,cream)}if(a===2){for(let j=0;j<22;j++){const q=j/21*Math.PI*1.35-.55;box(x+Math.cos(q)*9-1,y-2-sin(q)*10-1,4,4,j%5===2?edge:hot)}}if(a===3){for(let j=0;j<13;j++)box(x-3-j*.55,y-12+j,7+j*1.1,1,hot);box(x-11,y+1,23,3,edge);oval(x,y+5,2,2,ink);oval(x,y-14,3,3,edge)}
   if(b>=0)for(let j=0;j<5;j++)box(x-12+(j*7+t*9)%26,y-6-(j*5+t*14)%16,1,1,'#ffd35d')
  }else if(k===5){
   const top=y-8;box(x-17,y+9,34,4,ink);box(x-16,y+9,32,2,'#e8dcc4')
   const crust=a<0?'#e8d8b8':'#d08a44';if(a<=0){oval(x,y,15,9,ink);oval(x,y,14,8,crust);for(let j=0;j<3;j++)line(x-8+j*7,y-4,x-4+j*7,y+3,'#f4cf90',2)}if(a===1){box(x-12,y-9,24,18,ink);box(x-11,y-8,22,16,'#f8e4b8');box(x-11,y-8,22,3,crust);box(x-11,y-8,2,16,crust);box(x+9,y-8,2,16,crust)}if(a===2){for(let j=0;j<7;j++){const q=Math.PI*(.95-j*.15);oval(x+Math.cos(q)*11,y+3-sin(q)*9,5-Math.abs(j-3)*.7,5,ink);oval(x+Math.cos(q)*11,y+3-sin(q)*9,4-Math.abs(j-3)*.7,4,j%2?'#e8a858':crust)}}if(a===3){oval(x,y,13,10,ink);oval(x,y,12,9,crust);oval(x,y,4,3,ink);oval(x,y,3,2,'#fff3e0')}
   if(b>=0)for(let j=0;j<5;j++)oval(x-8+j*4,y+6-(j%2),2,2,['#7a2f2a','#ffd35d','#8a5a3a','#d8304a'][b])
   if(d===0)for(let j=0;j<14;j++)box(x-11+j*17%23,top+j*7%9,2,1,'#ffffff');if(d===1)for(let j=0;j<12;j++)box(x-10+j*17%21,top+j*5%9,1,1,ink);if(d===2)for(let j=0;j<9;j++)box(x-9+j*13%19,top+j*5%8,2,2,'#e8f4fa');if(d===3){oval(x-3,top+2,5,1,'#fff6c8');box(x+4,top+3,3,1,'#fff6c8')}
  }else if(k===6){
   const paper=pick(b,'#a8d4ec','#f8c8d4','#fffaf0','#2a3468');box(x-18,y-11,36,24,ink);box(x-17,y-10,34,22,paper);line(x-17,y-10,x,y+3,b===3?'#5a6ab0':'#00000028');line(x+16,y-10,x,y+3,b===3?'#5a6ab0':'#00000028');if(b===3)for(let j=0;j<9;j++)box(x-15+j*11%31,y-8+j*7%18,1,1,'#ffe9a8')
   if(a>=0){box(x-13,y-19,26,12,ink);box(x-12,y-18,24,12,'#fffdf4');for(let j=0;j<3;j++)box(x-10,y-16+j*3,14-j*3,1,'#8f98a8');const u=x+8,v=y-14;if(a===0){box(u-2,v-2,2,3,'#5ec0d2');box(u+1,v,2,3,'#5ec0d2')}if(a===1){box(u-2,v,5,3,'#e2495f');box(u,v-2,1,5,'#ffd35d')}if(a===2){box(u-2,v-1,2,2,'#e2495f');box(u+1,v-1,2,2,'#e2495f');box(u-1,v+1,3,2,'#e2495f')}if(a===3){oval(u,v,2,2,'#ffd35d');box(u,v+2,1,2,'#ffd35d')}}
   if(d>=0){oval(x,y+3,6,6,'#8f2a30');oval(x,y+3,5,5,'#c8403f');if(d===0){box(x,y,1,6,cream);box(x-2,y+1,5,1,cream);box(x-3,y+4,7,1,cream)}if(d===1){box(x-2,y+2,5,2,cream);box(x-1,y+1,3,5,cream)}if(d===2){oval(x-1,y+3,3,3,cream);oval(x+1,y+2,2,3,'#c8403f')}if(d===3){oval(x,y+4,2,2,cream);for(let j=0;j<3;j++)box(x-3+j*3,y,1,1,cream)}}
  }else if(k===7){
   const layers=[pick(d,'#8a5a3a','#f4dcae','#5a4a5a','#e89a2c'),pick(b,'#e8708a','#fff6e0','#ffb48a','#a8b86a'),pick(a,'#ffb040','#8ae0c0','#5ab4e0','#8ac85a')]
   box(x-12,y-7,24,22,ink);box(x-11,y-6,22,20,'#eef6fa');[2,1,0].forEach((n,j)=>{if(p[n]>=0){box(x-10,y-4+(2-j)*6,20,6,layers[j]);box(x-10,y-4+(2-j)*6,20,1,'#ffffff70')}});box(x-4,y-12,8,5,ink);box(x-3,y-12,6,5,'#d9b45a');oval(x,y-16,5,4,ink);oval(x,y-16,4,3,'#a95879');box(x-8,y-3,2,14,'#ffffffa0')
   if(p.every(v=>v>=0))for(let j=0;j<5;j++)box(x+9+j*3+Math.round(sin(t*3+j)),y-18-j*2-(t*6+j*3)%5,2,2,['#ffd35d','#ffb0c8','#c8f0e0'][j%3])
  }else if(k===8){
   const candy=pick(b,'#f0506a','#ffdf3a','#7fe0c0','#c07a30'),lite=pick(b,'#ffb0bc','#fff8b0','#d8fff0','#f0c080')
   if(d===2)oval(x,y,17,13,'#fff0f4');if(d===1)oval(x,y+11,14,3,lite)
   if(a<=0){for(let v=-13;v<13;v++)for(let u=-13;u<14;u++){const r=Math.hypot(u,v),q=Math.atan2(v,u)+Math.PI/2,w=Math.abs(((q/(Math.PI*2/5)%1)+1.5)%1-.5);if(r<13-w*13)box(x+u,y+v,1,1,r>11.5-w*13?ink:candy)}}if(a===1){oval(x,y+4,10,8,ink);oval(x,y+4,9,7,candy);for(const [u,v] of [[-9,-4],[-3,-9],[4,-9],[10,-4]]){oval(x+u,y+v,4,4,ink);oval(x+u,y+v,3,3,candy)}oval(x,y+5,5,4,lite)}if(a===2){oval(x+2,y,12,8,ink);oval(x+2,y,11,7,candy);for(let j=0;j<7;j++)box(x-10-j,y-j,2,2*j+1,candy);box(x+7,y-2,2,2,ink);for(let j=0;j<3;j++)box(x-2+j*3,y-3,1,6,lite)}if(a===3){for(let j=0;j<14;j++)box(x-13+j*.1,y-j+6,26-j*j*.12,1,j===0?ink:candy);for(let j=-3;j<4;j++)line(x,y+6,x+j*4,y-6+Math.abs(j),lite);box(x-4,y+6,8,4,candy)}
   if(d===0){box(x-5,y-6,4,2,'#ffffff');box(x-7,y-4,2,3,'#ffffff')}if(d===3){oval(x+2,y+2,4,3,'#7a2f3a');oval(x+2,y+2,2,1,'#ffb040')}
  }else{
   const f=d,w=40,h=28,col=pick(f,'#d9a82c','#8a5a3a','#f4e0c0','#fffaf0');if(f!==3){box(x-w/2-4,y-h/2-4,w+8,h+8,ink);box(x-w/2-3,y-h/2-3,w+6,h+6,col)}if(f===2)for(let j=0;j<6;j++){oval(x-20+j*8,y-h/2-2,2,2,'#f0a08a');oval(x-20+j*8,y+h/2+1,2,2,'#9fdcea')}
   const s2=a<0?['#e8e0d0','#d8cfbc']:[['#9fdcea','#2f86a8'],['#cfe8c0','#3f7a4e'],['#ffe2a0','#e0a83a'],['#1a2452','#2f3f7a']][a];box(x-w/2,y-h/2,w,h,s2[0]);box(x-w/2,y+2,w,h/2-2,s2[1])
   if(a===0)for(let j=0;j<5;j++)box(x-18+j*8,y+5+j%2*4,5,1,'#ffffff');if(a===1)for(let j=0;j<6;j++){const u=x-17+j*7;for(let q=0;q<10;q++)box(u-q*.35,y-8+q,q*.7+1,1,'#2f6a50')}if(a===2)for(let j=0;j<13;j++)box(x-19+j*3,y-1+j%3,1,6,'#fff2a8');if(a===3)for(let j=0;j<12;j++)box(x-18+j*13%37,y-12+j*7%13,1,1,'#fff7dc')
   oval(x,y+3,5,6,'#c1512f');oval(x,y-5,5,5,'#ffcc93');box(x-5,y-10,10,4,'#543341');box(x-3,y-5,1,2,ink);box(x+2,y-5,1,2,ink)
   if(b>=0){c.globalAlpha=b===2?.55:.28;box(x-w/2,y-h/2,w,h,['#ff9a4a','#4a8ae0','#8a8a8a','#ffc8e0'][b]);c.globalAlpha=1}
  }
 }
 const samples=[[0,1,0],[0,3,3],[1,0,0],[0,2,2],[1,1,2],[2,3,3],[1,1,3],[0,0,3],[0,0,0],[0,0,0]]
 function stall(k,x,y,time){
  const {colors:[a,b]}=shops[k]
  oval(x,y+2,30,5,'#18444855')
  box(x-26,y-31,3,32,ink);box(x+23,y-31,3,32,ink);box(x-25,y-31,1,32,'#a5714a');box(x+24,y-31,1,32,'#a5714a')
  box(x-24,y-26,48,18,'#5a3a38');box(x-23,y-25,46,16,'#7a5244')
  for(let j=0;j<6;j++){box(x-21+j*7,y-21,5,7,['#ffd35d','#9fdcea','#f0a0b0','#a8d88a'][(j+k)%4]);box(x-21+j*7,y-14,5,1,ink)}
  draw(shops[k].keeper,x,y-7,0,time)
  box(x-27,y-12,54,13,ink);box(x-26,y-11,52,3,'#ffe2ae');box(x-26,y-8,52,8,'#c98a55');for(let j=0;j<7;j++)box(x-24+j*8,y-8,1,8,'#a56a3c')
  for(let j=0;j<8;j++){const col=j%2?b:a;box(x-28+j*7,y-42,7,11,col);oval(x-24.5+j*7,y-31,3,3,col)}
  box(x-29,y-44,58,3,ink);box(x-28,y-43,56,1,'#ffffff90')
  const u=Math.round(sin(time*2+k));box(x-9,y-61+u,19,17,ink);box(x-8,y-60+u,17,15,'#fffaf0')
  c.save();c.translate(x,y-52+u);c.scale(.42,.42);product(k,0,0,samples[k],0);c.restore()
 }
 let looked=-9,waiting=false
 function board(x,y,time){
  box(x-16,y-24,3,25,ink);box(x+14,y-24,3,25,ink);box(x-19,y-34,40,22,ink);box(x-18,y-33,38,20,'#c98a55');box(x-20,y-37,42,4,'#c1512f')
  for(const [u,v,q] of [[-16,-31,'#fffaf0'],[-5,-30,'#ffe9a8'],[7,-31,'#fffaf0'],[-13,-22,'#d8ecf4'],[0,-21,'#fffaf0'],[11,-22,'#f8d0d8']]){box(x+u,y+v,8,7,q);box(x+u+1,y+v+2,5,1,'#8a6a5a');box(x+u+1,y+v+4,4,1,'#8a6a5a');box(x+u+3,y+v,1,1,'#d4513f')}
  // Counting every favour is slow, so the mark is looked up again only now and then.
  if(Math.abs(time-looked)>2){looked=time;waiting=people.some((_,i)=>ready(arch,s,i))}
  if(waiting&&sin(time*3)>.2){box(x-1,y-48,4,7,'#ee3e34');box(x-1,y-40,4,3,'#ee3e34')}
 }

 // Screens.
 const go=(sh,text,...args)=>sh.act(()=>act(arch,s,...args),text)
 const hearts=n=>'♥'.repeat(Math.floor(n/4))+'♡'.repeat(5-Math.floor(n/4))
 const spot=i=>spots[i]?nearest(spots[i].x,spots[i].y):districts[now(i).home]
 const nearest=(x,y)=>districts[centres.map(([a,b],k)=>[Math.hypot(a-x,b-y),k]).sort((p,q)=>p[0]-q[0])[0][1]]
 const walkTo=(sh,i)=>{sh.close();Harbor.goTo('folk'+i)}
 function visit(i,line=0){
  if(i<0||!people[i])return
  const p=now(i)
  return Sheet.open({id:'neighbour',title:p.name+'　'+p.job,tabs:[],paint(sh){
   const d=arch.townsfolk,first=d.seen[i]!==s.day,view=sh.canvas(sh.row('hero'),200,74,()=>{},p.name)
   const mates=[prev(i),i,next(i)]
   const paintView=()=>Sheet.ink(view,()=>{const t=Motion.calm()?0:performance.now()/1000;box(0,0,200,74,['#cfeef4','#dfe8ec','#cfe8f8','#b8cfd8'][['晴朗','海霧','東風','陣雨'].indexOf(Letters.weather())]??'#ffe2b8');box(0,54,200,20,['#a8d88a','#8fd07a','#e8c078','#eef6fa'][Letters.season()]);for(let j=0;j<9;j++)oval(12+j*23,54,14,7,['#8cc474','#6fb862','#d99a4a','#dfeaf0'][Letters.season()]);for(let j=0;j<10;j++)box(j*21,51,2,8,'#709e67')
   const reacting=sh.state.reaction&&performance.now()<sh.state.reaction.until
   const greet=reacting&&sh.state.reaction.icon!=='dots'?'joy':first&&t%9<1.8?'wave':''
   c.save();c.translate(100,68);c.scale(1.9,1.9);draw(i,0,0,0,t,0,1,sh.state.pose??(greet?{name:greet,t:t%1}:null));c.restore();const reaction=sh.state.reaction;if(reaction&&performance.now()<reaction.until)Motion.bubble(102,27-(Motion.calm()?0:Math.round(sin(t*6)*3)),reaction.icon);if(bond(d,i,s.day)>6)draw(mates[2],156,64,0,t+1,-1,0);if(bond(d,mates[0],s.day)>6)draw(mates[0],44,64,0,t+2,1,0)})
   paintView();sh.every(110,paintView)
   sh.el(sh.body,'p','「'+(sh.state.say??(first?p.hello:words2(i,line)))+'」','say')
   sh.el(sh.body,'p',hearts(d.heart[i])+'　住在'+districts[p.home]+'　最喜歡'+likes[favourite(i)])
   const memory=recall(d,i,s.day),news=rumour(d,i,s.day)
   if(memory)sh.el(sh.body,'p',memory,'memories')
   if(news)sh.el(sh.body,'p',news.text+'　今天聊天額外增加 1 點好感。','rumour')
   const row=sh.row()
   const react=(icon,text)=>{sh.state.say=text;sh.state.reaction={icon,until:performance.now()+3200}}
   sh.button(row,first?'聊聊 ♥':'再聊一句',()=>{
    const wrong=first?Sheet.save(()=>act(arch,s,'talk',i)):''
    if(!wrong){line++;react(news?'bang':first?'smile':'dots',news?.text??words2(i,line))}
    sh.draw()
    if(wrong||first)sh.note(wrong||'今天聊過了，感情好了一點。')
   },{cls:'main'})
   if(DailyLife.available(arch,s,i,count)){
    sh.el(sh.body,'p','「早啊！有空聽我說說港口的事嗎？」','daily-summary')
    sh.button(row,'回應招呼',()=>{
     const tip=DailyLife.giftDay(s.day)
     const wrong=Sheet.save(()=>DailyLife.greet(arch,s,i,count))
     if(!wrong)react(tip?'heart':'smile','「'+HarborLife.story(s.day)+'」')
     sh.draw();sh.note(wrong||(tip?'居民送了 '+DailyLife.giftCoins+' 貝幣。':'和鄰居聊了一會兒。'))
    },{cls:'main'})
   }
   const gifts=sh.row('row gift-actions')
   likes.forEach((n,j)=>{
    const match=j===favourite(i)
    sh.button(gifts,'送'+n+(match?'（最愛）':''),()=>{
     const wrong=Sheet.save(()=>act(arch,s,'gift',i,j))
     if(!wrong){
      react(match?'heart':'smile',match?'是'+n+'！我一定要告訴'+people[next(i)].name+'。':'謝謝你，我會好好用。')
      Harbor.emote('folk'+i,match?'heart':'smile')
     }
     sh.draw();sh.note(wrong||(match?'送中了最喜歡的禮物。':'收下了禮物。'))
    },{cls:match?'gift-favourite':'',off:d.gift[i]===s.day||(j<3?s.bag[j]:s.bread)<1})
   })
   sh.el(sh.body,'h3','委託 '+d.done[i]+' / 3')
   const t=task(d,i)
   if(!t)sh.el(sh.body,'p','三件事都辦好了。「'+p.tasks[2].thanks+'」')
   else if(!known(d,i))sh.el(sh.body,'p','再熟一點，'+p.name+'才會開口。多聊天、送禮物，愛心到 '+trust(d.done[i])/4+' 顆就可以了。')
   else{
    const has=Math.min(t.n,have(arch,s,t,i)),r=sh.row('line'),text=sh.el(r,'b',t.ask)
    text.append(document.createElement('br'),Object.assign(document.createElement('small'),{textContent:say(t,i)+'　'+has+' / '+t.n+(where[t.kind]&&has<t.n?'　'+where[t.kind]:'')}))
    sh.button(r,'完成'+(reward(t,d.done[i])?' +'+reward(t,d.done[i])+' 貝幣':''),()=>{sh.state.say=t.thanks;go(sh,()=>{Harbor.emote('folk'+i,'heart');return p.name+'的委託完成了。'},'favour',i)},{cls:'main',off:has<t.n})
    if(t.kind==='@'&&!has)sh.button(r,'去找'+people[partner(i,t)].name,()=>walkTo(sh,partner(i,t)))
   }
   sh.el(sh.body,'h3','來往')
   const grid=sh.row('cards')
   for(const [k,e] of [[mates[0],mates[0]],[mates[2],i]]){const b=bond(d,e,s.day),card=sh.card(grid,people[k].name+' · '+tie(e),b>6?'感情很好':b<4?'最近不太說話':'偶爾聊天',()=>{box(0,0,48,36,b>6?'#ffe0d8':b<4?'#cfd8e0':'#dff0dc');draw(k,24,34)});if(b<4)sh.button(card,'幫忙說和',()=>go(sh,people[e].name+'和'+people[next(e)].name+'願意再聊聊了。','mend',e),{off:d.mend===s.day});else sh.button(card,'看看',()=>{sh.close();visit(k)})}
  }})
 }
 let district=0
 function open(tab=0){return Sheet.open({id:'town',title:'回聲鎮',tabs:['委託公告欄','居民名冊','今日行情','小舖街','職業'],tab,paint:sh=>[notices,roll,market,street,Calling.sheet][sh.tab](sh)})}
 function notices(sh){
  const d=arch.townsfolk,done=d.done.reduce((x,y)=>x+y,0)
  sh.el(sh.body,'p','完成 '+done+' / 300 件委託，認識 '+d.seen.filter(Boolean).length+' / 100 位居民。')
  const able=people.map((_,i)=>i).filter(i=>ready(arch,s,i))
  const today=people.map((_,i)=>i).filter(i=>known(d,i)&&!able.includes(i)).sort((x,y)=>hash(x,s.day)-hash(y,s.day)).slice(0,8)
  const put=(title,ids,cls)=>{
   if(!ids.length)return
   sh.el(sh.body,'h3',title)
   const grid=sh.row('cards wide')
   for(const i of ids){const t=task(d,i),e=sh.card(grid,people[i].name+' · '+now(i).job,'「'+t.ask+'」\n'+say(t,i)+'（'+Math.min(t.n,have(arch,s,t,i))+' / '+t.n+'）\n現在在'+spot(i),()=>{box(0,0,96,36,cls?'#ffe8b0':'#cfe8f0');draw(i,48,34)},96,36);if(cls)e.classList.add('gold');sh.button(e,'走過去',()=>walkTo(sh,i),{cls:cls?'main':''})}
  }
  put('可以完成的 '+able.length+' 件',able.slice(0,12),1)
  put('今天貼出來的',today)
 }
 function roll(sh){
  const d=arch.townsfolk,row=sh.row()
  districts.forEach((n,k)=>sh.button(row,n,()=>{district=k;sh.draw()},{on:k===district}))
  const grid=sh.row('cards wide')
  for(const i of people.keys()){const p=now(i);if(p.home!==district)continue;const met=d.seen[i]||d.heart[i],e=sh.card(grid,p.name+' · '+p.job,hearts(d.heart[i])+'\n委託 '+d.done[i]+' / 3\n'+(met?'「'+p.hello+'」':'還沒打過招呼')+'\n現在在'+spot(i),()=>{box(0,0,96,48,'#dff0dc');box(0,38,96,10,'#a8d88a');draw(i,48,45)},96,48);if(d.done[i]===3)e.classList.add('gold');sh.button(e,'走過去',()=>walkTo(sh,i))}
 }
 function market(sh){
  sh.el(sh.body,'p','賣東西前先看這裡。背包和釣魚賣出的價錢，都會乘上今天的行情。')
  const view=sh.canvas(sh.row('hero'),880,336,()=>{},'未來四天的行情')
  const cols=['#5f9e48','#e2798f','#c98a55','#3f86b5'],days=[0,1,2,3,4]
  Sheet.ink(view,()=>{
   c.save();c.scale(4,4);box(0,0,220,84,'#fffaf0');const Y=r=>72-(r-.5)*52
   for(const r of [.75,1,1.25,1.5]){box(24,Y(r),190,1,r===1?'#c9a878':'#eee0c4');c.fillStyle='#7a5244';c.font='7px sans-serif';c.textAlign='right';c.fillText(Math.round(r*100)+'%',22,Y(r)+3)}
   days.forEach(n=>{c.fillStyle='#7a5244';c.textAlign='center';c.fillText(n?'第 '+(s.day+n)+' 天':'今天',38+n*40,81)})
   goods.forEach((_,k)=>{const pts=days.map(n=>[38+n*40,Y(demand(arch,s.day+n,k,n>0).rate)]);pts.forEach(([a,b],j)=>{if(j)line(pts[j-1][0],pts[j-1][1],a,b,cols[k],2)});pts.forEach(([a,b])=>{box(a-3,b-3,6,6,ink);box(a-2,b-2,4,4,cols[k])})})
   c.restore()
  })
  sh.el(sh.body,'p','明天以後是預估，不含突發事件。')
  goods.forEach((g,k)=>{const {rate:r,why}=demand(arch,s.day,k),row=sh.row('line'),b=sh.el(row,'b',g+'　'+Math.round(r*100)+'%');b.style.borderLeft='8px solid '+cols[k];b.style.paddingLeft='8px';sh.el(row,'span',why.map(([n,t])=>t+' '+(n>0?'+':'')+n+'%').join('，')||'和平常一樣')})
 }
 function street(sh){
  const d=arch.townsfolk
  sh.el(sh.body,'p','十位老闆請你幫忙看店。聽客人說話，挑出他們想要的，再親手做出來。每間店做法都不一樣。')
  const grid=sh.row('cards wide')
  shops.forEach((x,k)=>{const r=d.shops[k],n=customer(d,k,s.day).left,e=sh.card(grid,x.name,'★'.repeat(rank(r))+'☆'.repeat(5-rank(r))+'\n今天還有 '+n+' 位客人\n'+Counter.names[k]+' '+Counter.level(arch.counter.made[k])+' 級 · 最高 '+arch.counter.best[k]+' 分',()=>{box(0,0,96,66,'#bfe3ef');box(0,58,96,8,'#a8d88a');c.save();c.translate(48,62);c.scale(.92,.92);stall(k,0,0,1);c.restore()},96,66);sh.button(e,n?'顧店':'進去看看',()=>{sh.close();shop(k)},{cls:'main'});sh.button(e,'走過去',()=>{sh.close();Harbor.goTo('shop'+k)})})
 }
 function shop(k){
  const x=shops[k]
  return Sheet.open({id:'shop',title:x.name,tabs:[],paint(sh){
   const st=sh.state;st.pick??=[-1,-1,-1]
   const d=arch.townsfolk,now=st.last?st.last:customer(d,k,s.day),view=sh.canvas(sh.row('hero'),200,84,()=>{},x.name+'的櫃檯')
   const paintView=()=>Sheet.ink(view,()=>{
    const t=Motion.calm()?0:performance.now()/1000
    box(0,0,200,84,x.colors[0]);for(let j=0;j<20;j++)box(j*10,0,5,84,'#ffffff18');box(0,62,200,22,'#7a5244');box(0,60,200,4,'#ffe2ae')
    for(let j=0;j<8;j++){box(10+j*25,10,16,14,'#00000022');box(12+j*25,14,12,10,['#ffd35d','#9fdcea','#f0a0b0','#a8d88a'][j%4])}box(0,24,200,3,'#7a5244')
    if(now.left>0||st.last){c.save();c.translate(46,64);c.scale(1.5,1.5);draw(now.who,0,0,0,t,0,1,st.last?{name:st.right===3?'cheer':'wave',t:(t%1.5)/1.5}:null);c.restore()}
    oval(136,62,40,7,'#fff6e0');c.save();c.translate(136,44);c.scale(1.35,1.35);product(k,0,0,st.pick,t);c.restore()
   })
   paintView();sh.every(110,paintView)
   if(st.last){
    sh.el(sh.body,'p','「'+['咦，跟我想的不太一樣……','嗯，有一點像。','很接近了，謝謝！','就是這個！你怎麼知道？'][st.right]+'」','say')
    x.trays.forEach((r,j)=>sh.el(sh.body,'p',(st.pick[j]===now.wish[j]?'✓ ':'✕ ')+r.title+'：想要'+r.options[now.wish[j]]))
    const row=sh.row(),n=customer(d,k,s.day).left,made=arch.counter.today[0]===s.day?arch.counter.today[1][k]:0
    // The words were understood; now the hands get their turn, once for every customer served.
    if(made<d.shops[k][2])sh.button(row,'動手做 · '+Counter.names[k],()=>Counter.play(k,x.name+' · '+Counter.names[k],score=>{const before=arch.home.coins,wrong=Sheet.save(()=>Counter.act(arch,s,'craft',k,score));return wrong||'客人多給了 '+(arch.home.coins-before)+' 貝幣，手藝 '+Counter.level(arch.counter.made[k])+' 級。'},()=>sh.draw()),{cls:'main'})
    sh.button(row,n?'下一位':'今天的客人都走了',()=>{st.last=null;st.pick=[-1,-1,-1];sh.draw()},{cls:made<d.shops[k][2]?'':'main',off:!n})
    return sh.button(row,'回小舖街',()=>{sh.close();open(3)})
   }
   const train=row=>sh.button(row,'練手藝 · '+Counter.names[k],()=>Counter.practice(k,x.name))
   if(!now.left){sh.el(sh.body,'p','今天的三位客人都接待完了，明天再來。'+(arch.counter.best[k]?'　'+Counter.names[k]+'最高 '+arch.counter.best[k]+' 分。':''));return train(sh.row())}
   sh.el(sh.body,'p',people[now.who].name+'（'+annals().life(arch,now.who).job+'）：'+x.trays.map((r,j)=>'「'+r.clues[now.wish[j]]+'」').join(''),'say')
   x.trays.forEach((r,j)=>{const row=sh.row();sh.el(row,'span',r.title);r.options.forEach((n,q)=>sh.button(row,n,()=>{st.pick[j]=q;sh.draw()},{on:st.pick[j]===q}))})
   const row=sh.row()
   sh.button(row,'交給客人',()=>{st.right=st.pick.filter((v,j)=>v===now.wish[j]).length;const before=arch.home.coins;go(sh,()=>{st.last=now;sh.draw();if(st.right===3)chime();return '收到 '+(arch.home.coins-before)+' 貝幣。'},'serve',k,st.pick)},{cls:'main',off:st.pick.includes(-1)})
   train(row);sh.el(row,'span','今天還有 '+now.left+' 位客人　評價 '+'★'.repeat(rank(d.shops[k]))+'☆'.repeat(5-rank(d.shops[k])))
  }})
 }
 return {favourite,rumour,recall,sky,busy,chore,people,districts,shops,goods,start,valid,act,open,visit,shop,crowd,wander,mood,draw,stall,board,product,customer,demand,rate,sold,have,ready,known,task,partner,bond,next,tie,centres,look,hearts,reward,pool}
})()
if(typeof module!=='undefined')module.exports=Townsfolk
