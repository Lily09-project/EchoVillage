'use strict'
// The shipyard, line fishing, crew, long voyages and a chapter of its own for each of the twelve islands.
const Seafaring=(()=>{
 const words=t=>t.split(' ')
 const lib=()=>typeof module==='undefined'?Homestead:require('./homestead.js')
 const hash=(...v)=>lib().hash(...v)
 const places=words('回聲港 霧笛礁 松脂島 珊瑚灣 風箏丘 沉鐘城 白鹽港 紅帆埠 琥珀林 月鯨海 極光臺 無名驛')
 // Six kinds live around each island, from common to legendary.
 const fish=[
  '銀帶鯖 白帶魚 港灣石斑 燈籠魚 潮燈錦鯉 回聲鯨鯊','灰影鰻 霧斑鱸 礁岩鮋 哨子鯛 玻璃蝦虎 霧笛龍魚',
  '松針魚 苔背鯽 樹根鯰 琥珀鱒 松果魨 金脂鯉','小丑魚 藍倒吊 珊瑚蝶魚 鸚嘴魚 火焰獅子魚 珊瑚海馬',
  '彩帶魚 飛魚 雲紋鰹 尾羽鯛 紙鳶鰩 風帆旗魚','青鏽鰈 暗潮鱈 銅鐘魚 齒輪蟹 鐘擺章魚 沉鐘鱘',
  '鹽晶鯷 鹽湖鱂 月牙鰺 白霜鮃 珍珠鮭 雪鹽鱘','辣椒鯛 夕燒鰤 硃砂鰻 帆影鯛 赤帆鮪 紅帆旗魚',
  '蜜色鰍 樹影鱖 螢光鮎 古樹鯉 琥珀虎魚 琥珀腔棘魚','月光水母 夜鱗鯖 深海燈籠 銀河烏賊 幼鯨 月鯨之影',
  '冰鱈 雪花鰈 霜角魚 極光鮭 藍冰鱘 極光飛龍','票根鰈 旅人鰻 郵票鯛 信封鰩 無名魚 末班車魚'
 ].flatMap(words)
 const hues=words('#8fb4c8 #a9b4c4 #4f8a6a #f0846a #e8c04a #7a8a6a #dfe8ee #d4513f #d99a35 #6f7ac0 #8fe0d8 #c0a8d8')
 const sizes=i=>{const r=i%6;return [[8,28],[14,42],[20,60],[26,85],[34,120],[80,260]][r]}
 const value=(i,cm)=>Math.round((4+(i%6)*(i%6)*3+Math.floor(i/12)*2)*(.6+cm/sizes(i)[1]))
 const town=()=>typeof module==='undefined'?Townsfolk:require('./townsfolk.js')
 const annals=()=>typeof module==='undefined'?Annals:require('./annals.js')
 const price=(a,day,i,cm)=>Math.max(1,Math.round(value(i,cm)*town().rate(a,day,3)))
 const hulls=[['小漁船',0,0],['雙桅帆船',180,3],['貨運帆船',420,6],['遠洋探險船',900,10],['潮燈旗艦',1800,16]]
 const rods=[['竹釣竿',0],['松木釣竿',90],['黃銅捲線竿',240],['鯨鬚釣竿',560]]
 const paints=words('#b1503d #2c6d78 #d99a35 #445a9a #4a8a5a #a95879 #f4ead2 #3a3644')
 const sails=['米白','赤帆','條紋','月牙','船錨','彩虹']
 const flags=['無旗','海鷗旗','麥穗旗','燈塔旗','貓咪旗']
 // Name, post, price, what they add, and how they introduce themselves.
 const crew=[
  ['渡川','舵手',60,'遠航少一天','風往哪邊吹，我閉著眼睛也知道。'],['阿燈','瞭望員',55,'遇到稀有魚的機會更高','我的眼睛好，就是怕高。'],
  ['米粒','廚師',50,'遠航成功率 +6','大家吃飽了，船就穩了。'],['錨叔','水手長',80,'遠航成功率 +12','四十年沒掉過一個人。'],
  ['帆子','帆匠',65,'逆流不再拖慢船','破帆也有破帆的走法。'],['小羅盤','領航員',70,'遠航收穫多三成','地圖上沒畫的地方，我最喜歡。'],
  ['鹽津','漁師',75,'魚的力氣變小','別急，等魚先累。'],['貝卡','樂手',45,'遠航成功率 +5','我會吹一首讓海安靜的曲子。'],
  ['苗醫','船醫',70,'海上救援一定成功','暈船藥在左邊，勇氣在右邊。'],['鐵生','輪機手',90,'出海釣魚多兩竿','引擎說話，我聽得懂。']
 ]
 const currents=[['平流','海面平穩',0],['順流','船走得快，遠航少一天',-1],['逆流','船走得慢，遠航多一天',1],['渦流','浪高，成功率少一成',0]]
 const current=day=>hash(day,31)%4

 // Chapters open in order: land, catch a local fish, sail there with a crew, bring three kinds, then decide.
 const tales=[
  ['港口最早的燈塔日誌缺了最後一頁，頁邊寫著：「把燈交給下一個人。」','漁人說，潮燈錦鯉只在有人點燈的夜裡靠岸。','船員在外海看見港口的光，比地圖上標的多了一盞。','多出來的那盞燈，是孩子們自己做的。日誌的最後一頁，也許該由大家來寫。','讓孩子輪流守燈','把日誌放進廣場','每晚換一個孩子點燈，港口從此不缺守燈人。','廣場多了一本日誌，路過的人都寫上一行。','守燈人的鑰匙'],
  ['霧裡的笛聲分成長短兩種，像有人在點名。','老船單上有七艘船，笛聲卻只有六響。','船員帶回一塊船板，上面刻著第七艘船的名字：「晚歸」。','晚歸號早已靠岸，只是沒人告訴吹笛的人。','替晚歸號補一聲笛','請吹笛人來港口','第七聲響起時，霧散了一個早上。','吹笛人第一次在白天看見自己守著的海。','七孔霧笛'],
  ['松脂裡封著一根羽毛，工人說樹會記得經過的鳥。','溪裡的魚身上也黏著松脂，像穿了一件金外套。','遠航帶回外島的種子，和島上的老松是同一種。','兩座島曾經是同一片森林，被海水分開了三百年。','把種子種在老松旁','把老松的種子送回去','老松旁冒出小苗，風一吹，枝條碰在一起。','外島來信說，第一棵樹已經有孩子那麼高。','金松脂'],
  ['潛水人說，珊瑚每年有一晚會一起開花。','魚群比平常安靜，全都面向同一個方向。','船員畫下夜裡的海流，圖上剛好是一朵花。','那一晚就快到了。潛水人想看，也怕太多人來。','關掉岸上的燈','只留一條小船觀看','整片海灣暗下來，粉色的光從水底升起。','小船上的人都沒說話，回來後畫了同一幅畫。','珊瑚花杯'],
  ['山頂有一架沒有線的風箏，已經停了三天。','飛魚躍起時，風箏也跟著動。','從海上看，風箏指著每一場暴雨來的方向。','做風箏的人不見了，只留下一本風的筆記。','接著寫風的筆記','替風箏綁上新線','筆記多了你的字跡，山腳的學校拿來當課本。','孩子們輪流握線，都說感覺有人在另一端回應。','風的筆記'],
  ['城沉進海裡之後，鐘每到滿潮還是會響。','魚從鐘樓的窗口游進游出，像在上班。','船員聽見兩種鐘聲，一種從水下來，一種從風裡來。','潛入鐘樓的人發現，敲鐘的是一群章魚。','替章魚留住鐘樓','把鐘聲抄成樂譜','鐘樓立了牌子：「請勿打擾，住戶正在報時。」','樂譜在港口第一次演奏，老人聽著聽著就哭了。','小銅鐘'],
  ['鹽田的倒影裡，天空比真的更藍。','白霜鮃翻身時，會在鹽面留下字一樣的痕跡。','遠航的船運回一袋黑鹽，曬鹽的人說那是祖母的味道。','鹽田快要轉賣。買家想蓋旅館，村民想留住鹽。','合買鹽田','請旅館改用當地的鹽','每家分到一小格，鹽田成了大家的廚房。','旅館餐桌上放著一張小卡，寫著曬鹽人的名字。','鹽晶吊飾'],
  ['每面紅帆的內側，都縫著一個名字。','最老的帆破了，露出下面另一層更舊的帆。','船員認出其中一個名字，那個人就住在回聲港。','名字的主人已經看不清楚了，只摸得出針腳。','把帆帶去給那個人摸','請那個人說一段錄下來','手指停在一個結上。「這是我打的，」那個人笑了。','錄音在碼頭播放，收工的人都停下來聽。','紅帆布護身符'],
  ['樹洞裡的琥珀會在傍晚發熱。','古樹鯉的鱗片上，也有年輪。','船員在外海撈到一塊琥珀，裡面是一盞很小的燈。','長老說，森林用這種方式寄信，一封要走一千年。','把信留在樹洞裡','替森林寫回信','下一個打開它的人，還沒有出生。','你埋下一盞小燈。樹幹在夜裡暖了一下。','琥珀燈'],
  ['滿月時，海面會浮出一條鯨的影子，卻沒有鯨。','夜鱗鯖排成隊，繞著影子游。','船跟著影子走了一夜，天亮時回到出發的地方。','老漁人說那是祂在教孩子認路。','記下這條路','不記錄，只跟著走一次','航海圖上多了一條銀線，沒有船在那裡迷過路。','問起那一夜，全船的人都只說「很亮」。','月鯨骨笛'],
  ['觀測員說，極光有一格顏色從來沒有名字。','冰洞裡的魚身上，正好有那個顏色。','遠航的船在夜裡被那道光罩住，羅盤停了一分鐘。','顏色需要名字，才能寫進紀錄。','用觀測員孩子的話命名','讓每個人各取一個','紀錄本上寫著：「晚安色」。','牆上貼滿名字，沒有一個重複，也沒有一個錯。','極光玻璃'],
  ['驛站的時刻表上，只有一班車，沒有寫幾點。','候車室的魚缸裡，魚一直看著同一扇門。','船員沿著鐵軌走到海邊，鐵軌繼續往水裡去。','站長等的不是車，是一個說過會回來的人。','陪站長等一晚','替站長寄出車票','天亮時沒有車來。站長說，這是第一次不覺得久。','三個月後，有人拿著那張票，從港口走了上來。','無日期車票']
 ]
 const logs=[['一路順風。船艙塞滿了貨，連甲板都坐著人。','碰上一群海豚領路，比預定的早看見燈火。','靠岸時整個碼頭都在揮手，有人送上一籃水果。'],['風浪太大，丟了一半的貨，人都平安。','帆破了，大家輪流划回來，笑說手臂粗了一圈。','繞了遠路，只趕上收攤的市集。']]
 const calls=[['一艘小艇的燈忽明忽滅。',['丟繩索拖回來','把人先接上船']],['礁石上有人在揮衣服。',['放小船過去','等潮水退一點']],['漂來一只木箱，裡面有小狗的叫聲。',['伸長槳撈起來','跳下水推回來']]]

 const start=()=>({hull:0,paint:[0,0,0],rod:0,crew:[],trip:null,log:[],trips:Array(12).fill(0),best:Array(72).fill(0),caught:0,cast:[0,0],isles:Array(12).fill(0),picks:Array(12).fill(-1),rescue:0,rescues:0})
 const keys=Object.keys(start())
 const num=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max
 const list=(v,n,fn)=>Array.isArray(v)&&v.length===n&&Array.from(v).every(fn)
 function valid(d,day=1e9){
  return !!d&&Object.keys(d).length===keys.length&&keys.every(k=>Object.hasOwn(d,k))&&num(d.hull,4)&&list(d.paint,3,x=>num(x,7))&&d.paint[1]<6&&d.paint[2]<5
   &&num(d.rod,3)&&Array.isArray(d.crew)&&d.crew.length<=d.hull+1&&list(d.crew,d.crew.length,x=>num(x,9))&&new Set(d.crew).size===d.crew.length
   &&(d.trip===null||list(d.trip,3,x=>num(x,1e9))&&d.trip[0]<12&&d.trip[1]>0&&d.trip[1]<=day&&d.trip[2]>0&&d.trip[2]<10)
   &&Array.isArray(d.log)&&d.log.length<=20&&list(d.log,d.log.length,r=>list(r,4,x=>num(x,1e9))&&r[0]<=day&&r[1]<12&&r[2]<2)
   &&list(d.trips,12,x=>num(x,1e6))&&list(d.best,72,(cm,i)=>num(cm,300)&&(!cm||cm<=sizes(i)[1]))&&num(d.caught,1e9)
   &&list(d.cast,2,x=>num(x,1e9))&&d.cast[0]<=day&&d.cast[1]<30&&list(d.isles,12,x=>num(x,4))&&list(d.picks,12,(x,i)=>x===-1||num(x,1)&&d.isles[i]===4)
   &&num(d.rescue,day)&&num(d.rescues,1e6)
 }
 const has=(d,k)=>d.crew.includes(k)
 const job=(a,i,b)=>(typeof module==='undefined'?Calling:require('./calling.js')).power(a,i,b)
 const casts=(d,more=0)=>6+d.hull+(has(d,9)?2:0)+more
 // Extra casts from the fisher's patience and from a year of full nets.
 const extra=(a,day)=>job(a,1,1)+Number(annals().blessed(a,day,1))+cabin().gain(a,'casts',day)+(typeof module==='undefined'?Heir:require('./heir.js')).count(a,0)
 const left=(d,day,more=0)=>casts(d,more)-(d.cast[0]===day?d.cast[1]:0)
 const kinds=(d,i)=>d.best.slice(i*6,i*6+6).filter(Boolean).length
 const reach=d=>d.hull*3+1
 function length(d,i,day){
  const flow=current(day)
  return Math.max(1,1+Math.floor(i/4)+(flow===2&&has(d,4)?0:currents[flow][2])-Number(has(d,0)))
 }
 const chance=(d,i,day,more=0)=>Math.max(20,Math.min(98,70+more+d.hull*8-i*4+(has(d,2)?6:0)+(has(d,3)?12:0)+(has(d,7)?5:0)-(current(day)===3?10:0)))
 const distress=(d,day)=>hash(day,57)%5===0&&d.rescue!==day
 // What each chapter still asks for.
 function wants(d,i,seen){
  const k=d.isles[i]
  return k===0?seen||i===0?'':'先登上'+places[i]:k===1?kinds(d,i)?'':'在'+places[i]+'釣到一種魚':k===2?d.trips[i]?'':'派船遠航到'+places[i]:k===3?kinds(d,i)>=3?'':'釣到'+places[i]+'三種魚（'+kinds(d,i)+' / 3）':''
 }
 // Picks today's fish for a cast. The number of casts so far decides, so a reload brings the same one.
 function bite(d,i,day,more=0){
  const n=hash(day,i,d.cast[0]===day?d.cast[1]:0,d.caught%97),roll=n%100+(has(d,1)?8:0)+d.rod*3+more
  const rare=roll<34?0:roll<58?1:roll<76?2:roll<89?3:roll<102?4:5,k=i*6+rare,[lo,hi]=sizes(k)
  return [k,lo+Math.floor((hi-lo)*((n>>>8)%100)/100)]
 }
 const cabin=()=>typeof module==='undefined'?Cabin:require('./cabin.js')
 const calm=a=>cabin().gain(a,'safe')+(typeof module==='undefined'?Ripple:require('./ripple.js')).gain(a,2)
 const cheaper=(a,n)=>Math.round(n*(1-job(a,6,0)/100))
 function act(a,s,op,i=0,j=0){
  const day=s.day,d=structuredClone(a.seafaring),home=structuredClone(a.home)
  let coins=home.coins
  const bag=s.bag.slice()
  switch(op){
   case 'hull':if(d.hull>=4)return false;d.hull++;coins-=cheaper(a,hulls[d.hull][1]);bag[2]-=hulls[d.hull][2];break
   case 'rod':if(d.rod>=3)return false;d.rod++;coins-=cheaper(a,rods[d.rod][1]);break
   case 'paint':if(!num(i,2)||!num(j,[7,5,4][i])||d.paint[i]===j)return false;d.paint[i]=j;coins-=j?15:0;break
   case 'hire':if(!crew[i]||has(d,i)||d.trip)return false;d.crew.push(i);coins-=crew[i][2];break
   case 'dismiss':if(!has(d,i)||d.trip)return false;d.crew=d.crew.filter(k=>k!==i);break
   case 'cast':if(!num(i,11)||left(d,day,extra(a,day))<1)return false;d.cast=[day,(d.cast[0]===day?d.cast[1]:0)+1];break
   case 'land':{
    // i is the kind and j its length. The cast was already counted.
    if(!num(i,71)||!num(j,sizes(i)[1])||j<sizes(i)[0]||d.cast[0]!==day)return false
    coins+=Math.round(price(a,day,i,j)*(1+job(a,1,0)/100)*cabin().gain(a,'price'))+(d.best[i]?0:job(a,5,1));d.best[i]=Math.max(d.best[i],j);d.caught++;if(a.townsfolk)a.townsfolk=town().sold(a.townsfolk,day,3,1);home.xp[1]=Math.min(1e9,home.xp[1]+4+i%6*2);break
   }
   case 'send':if(!num(i,11)||d.trip||!d.crew.length||i>=reach(d)+3)return false;d.trip=[i,day,length(d,i,day)];break
   case 'return':{
    if(!d.trip||day<d.trip[1]+d.trip[2])return false
    const [to,from]=d.trip,ok=hash(from,to,d.log.length)%100<chance(d,to,from,calm(a)),n=hash(from,to,9)
    const gain=Math.round((ok?40+to*14+d.hull*10:12+to*4)*(has(d,5)?1.3:1)*(1+job(a,4,0)/100)*(annals().blessed(a,day,4)?1.2:1)*cabin().gain(a,'voyage'))
    coins+=gain;d.trips[to]++;d.trip=null;d.log.push([day,to,Number(!ok),gain]);if(d.log.length>20)d.log.shift()
    if(ok)bag[n%3]+=2
    home.xp[4]=Math.min(1e9,home.xp[4]+10);break
   }
   case 'rescue':{
    if(!num(i,1)||!distress(d,day))return false
    const ok=has(d,8)||hash(day,i,3)%100<65
    d.rescue=day;if(ok){d.rescues++;coins+=30}else coins+=8
    break
   }
   case 'tale':
    if(!num(i,11)||d.isles[i]>3||wants(d,i,!!(a.visited&1<<i)))return false
    if(d.isles[i]===3){if(!num(j,1))return false;d.picks[i]=j;coins+=60}
    d.isles[i]++;break
   default:return false
  }
  if(!num(coins,1e12)||bag.some(n=>!num(n,1e10))||!valid(d,day))return false
  home.coins=coins;a.seafaring=d;a.home=home;s.bag=bag
  return true
 }

 // The fight on the line. Holding reels in and raises the strain, letting go gives line back.
 function duel(kind,d,easy=0){
  const r=kind%6
  return {kind,far:100,strain:35,slack:0,time:0,power:(10+r*5)*(1-d.rod*.09)*(has(d,6)?.8:1)*(1-easy*.12),pull:0}
 }
 function wrestle(f,hold,dt){
  f.time+=dt
  // Fish surge in bursts. Rarer ones rest less.
  const r=f.kind%6,wave=Math.sin(f.time*(1.6+r*.22))+Math.sin(f.time*2.7+f.kind)
  f.pull=wave>.25?1:0
  f.strain+=((hold?30:-34)+f.pull*f.power*(hold?1.5:.35))*dt
  f.far+=(hold?-(20-r*1.4)*(f.pull?.55:1.25):f.pull*(4+r))*dt
  f.strain=Math.max(0,f.strain);f.far=Math.min(100,f.far)
  f.slack=f.strain<6?f.slack+dt:0
  return f.strain>=100?'snap':f.slack>1.6?'away':f.far<=0?'landed':''
 }

 // Pictures.
 function swim(x,y,k,size=1,time=0,f=1){
  const isle=Math.floor(k/6),r=k%6,col=hues[isle],w=Math.round((9+r*2)*size),h=Math.round((5+(k*7%4))*size*.8),t=Math.round(sin(time*6)*2)
  const spot=['#ffffff','#ffd35d','#e2495f','#5ec0d2','#8a6ad0','#fff2a8'][(k*5+isle)%6]
  if([54].includes(k)){oval(x,y-2,w,h+3,col);for(let j=-2;j<3;j++)line(x+j*3,y+h,x+j*3+t,y+h+9,'#dfe8ff');oval(x-3,y-4,3,2,'#ffffff90');return}
  if([34,57].includes(k)){oval(x,y-3,h+3,h+3,ink);oval(x,y-3,h+2,h+2,col);for(let j=-3;j<4;j++)line(x+j*2,y+h,x+j*3+t*(j%2),y+h+8,col,2);box(x-3,y-3,2,2,ink);box(x+3,y-3,2,2,ink);return}
  if(k===33){oval(x,y,w,h,ink);oval(x,y,w-1,h-1,'#b8743a');for(const s of [-1,1]){oval(x+s*(w+4),y-5+t,4,3,'#d99a35');for(let j=0;j<3;j++)line(x+s*w,y+j*2,x+s*(w+4),y+4+j*2,ink)}box(x-2,y-h-2,1,3,ink);box(x+3,y-h-2,1,3,ink);return}
  for(let j=0;j<h+2;j++){box(x-f*(w+j),y-j+t*.3,1,2*j+1,ink)}
  for(let j=0;j<h;j++)box(x-f*(w+j),y-j+t*.3+1,1,Math.max(1,2*j-1),spot)
  oval(x,y,w+1,h+1,ink);oval(x,y,w,h,col);oval(x,y+h*.45,w*.75,h*.4,'#ffffff60')
  for(let j=0;j<3;j++)if(r>=j)box(x-w/2+j*w/3,y-h+2,2,h,spot)
  for(let j=0;j<6;j++)box(x-3*f+j*f,y-h-3+Math.abs(j-3),1,3,r>3?spot:ink)
  box(x+f*(w-4),y-2,3,3,'#ffffff');box(x+f*(w-4)+(f>0?1:0),y-1,1,2,ink)
  if(r===5){oval(x+f*w,y-h-4,2,2,'#fff2a8');line(x+f*(w-3),y-h,x+f*w,y-h-4,ink)}
 }
 function emblem(x,y,k){
  if(k===3){oval(x,y,5,5,'#ffd35d');oval(x+3,y-1,4,4,cream)}
  if(k===4){box(x,y-5,1,11,ink);box(x-3,y-3,7,1,ink);line(x-4,y+2,x,y+5,ink);line(x+4,y+2,x,y+5,ink)}
 }
 function ship(x,y,d,time=0,scale=0){
  const h=d.hull,W=[22,30,38,46,56][h],H=[8,10,13,15,18][h],col=paints[d.paint[0]],masts=[1,2,2,3,3][h],look=d.paint[1]
  for(let j=0;j<H;j++){const n=W-Math.round(j*j/H*.55)-j*.2;box(x-n/2-1,y-H+j,n+2,1,ink);box(x-n/2,y-H+j,n,1,j<2?cream:j%4===3?'#00000030':col)}
  for(let j=0;j<H;j++)if(j%4!==3&&j>1){const n=W-Math.round(j*j/H*.55)-j*.2;box(x-n/2,y-H+j,n,1,col)}
  if(h>1)for(let j=0;j<h+1;j++){box(x-W/2+8+j*8,y-H+5,4,4,ink);box(x-W/2+9+j*8,y-H+6,2,2,'#ffd27a')}
  if(h>=2){box(x-W/2+2,y-H-7,12,8,ink);box(x-W/2+3,y-H-6,10,6,'#e8c088');box(x-W/2+5,y-H-5,3,3,'#9fdcea')}
  for(let m=0;m<masts;m++){
   const a=Math.round(x+(m-(masts-1)/2)*(W/(masts+.6))+(h>=2?4:0)),tall=[24,28,32,36,42][h]-(m%2?4:0),wide=Math.round(W/(masts+1.4))+3,top=y-H-tall
   box(a,top,2,tall,ink);box(a,top,1,tall,wood)
   for(let j=0;j<tall-8;j++){
    const n=Math.round(wide*(.72+.28*sin(j/(tall-8)*Math.PI)))+Math.round(sin(time*2+m)*1)
    const c2=look===1?'#d4513f':look===2?(j>>2)%2?'#d4513f':cream:look===5?['#e2495f','#f0a04a','#ffd35d','#7fbf5a','#5ec0d2','#8a6ad0'][Math.floor(j/(tall-8)*6)]:cream
    box(a-n/2-1,top+3+j,n+2,1,ink);box(a-n/2,top+3+j,n,1,j===0?wood:c2)
   }
   if(m===Math.floor(masts/2))emblem(a,top+3+(tall-8)/2,look)
   if(m===0&&d.paint[2]){const w2=Math.round(sin(time*5)),col2=['','#ffffff','#ffd35d','#d4623f','#3a3644'][d.paint[2]];box(a+1,top-7+w2*.3,10,6,ink);box(a+2,top-6+w2*.3,8,4,col2);box(a+5,top-5+w2*.3,2,2,d.paint[2]===1?'#5ec0d2':cream)}
  }
  if(h===4){oval(x+W/2-3,y-H-6,4,4,'#ffd06a60');box(x+W/2-5,y-H-8,4,6,ink);box(x+W/2-4,y-H-7,2,4,'#ffd35d')}
 }
 function yard(x,y,d,time){
  for(const a of [-30,-10,10,30]){box(x+a,y-6,5,9,ink);box(x+a+1,y-5,3,7,'#c98a55')}
  box(x-38,y+1,78,4,ink);box(x-37,y+2,76,2,'#e8b272')
  ship(x,y-3,d,time)
  box(x-52,y-26,3,28,wood);box(x-60,y-30,22,9,ink);box(x-59,y-29,20,7,'#e8c088');box(x-55,y-27,12,1,ink);box(x-53,y-25,8,1,ink)
 }
 // One postcard for each island, 160 by 84, with its own light, land and landmark.
 const skies=[['#7ecbe0','#d8f2ec'],['#8fa4b4','#cfdade'],['#f3c878','#fbe9b8'],['#56c4d8','#c4f4ea'],['#6fb6ee','#dff1fb'],['#2a5a78','#4f9aa0'],['#a8d8ea','#fdf6f0'],['#f08a5a','#ffd9a0'],['#c8803a','#f6cf86'],['#1a2452','#3f5a98'],['#101c40','#2c4a78'],['#8a7aa8','#ecd4c8']]
 function scene(i,time,done=-1){
  const [a,b]=skies[i],W=160,H=84,t=time
  for(let j=0;j<56;j+=4)box(0,j,W,4,j%8?a:a);for(let j=24;j<56;j++){c.globalAlpha=(j-24)/32;box(0,j,W,1,b)}c.globalAlpha=1
  const cloud=(x,y,w)=>{oval(x,y,w,3,'#ffffffb0');oval(x-w*.3,y-3,w*.5,3,'#ffffffb0')}
  const sea=(y,col,shine)=>{box(0,y,W,H-y,col);for(let j=0;j<16;j++)box((j*37+t*6)%W,y+3+(j*7)%(H-y-3),6+j%5,1,shine)}
  const hill=(x,y,w,h,col)=>{for(let j=0;j<h;j++){const n=w*Math.sqrt(j/h);box(x-n/2,y-h+j,n,1,col)}}
  const wave=(n,amp=2)=>Math.round(sin(t*2+n)*amp)
  if(![5,9,10].includes(i)){cloud((t*3+20)%200-20,12,14);cloud((t*2+110)%210-20,20,18)}
  if(i===0){sea(52,'#2f93b0','#c8f4f0');hill(118,58,96,30,'#7ab868');box(104,18,14,32,ink);for(let j=0;j<31;j++)box(105,19+j,12,1,(j>>3)%2?'#d4513f':cream);box(102,12,18,7,ink);box(104,13,14,5,'#ffd35d');for(let j=0;j<8;j++)box(103+j,5+j*.9,16-j*0-j*1,1,'#9f4244');for(let j=0;j<20;j++){c.globalAlpha=.24-j*.01;box(98-j*4,14-j*.4,4,3+j*.9,'#fff2a8')}c.globalAlpha=1;for(let j=0;j<6;j++){box(10+j*14,56+wave(j),5,5,ink);box(11+j*14,57+wave(j),3,3,'#ffc855')}}
  if(i===1){sea(48,'#5f8494','#c8dce0');for(const [x,h,w] of [[30,30,22],[64,20,16],[118,38,28]]){hill(x,60,w*1.6,h,'#4f5a68');hill(x-3,60,w,h-6,'#6a7686')}box(114,10,8,16,ink);box(115,11,6,14,'#c98a55');oval(118,8,6,4,'#f0c45a');for(let j=0;j<3;j++){c.globalAlpha=.5-j*.12;oval(100-j*20-(t*4%14),10+j*3,10,3,'#ffffff')}c.globalAlpha=.6;for(let j=0;j<5;j++)oval((j*40+t*5)%220-30,46+j*5,34,5,'#e8eef0');c.globalAlpha=1}
  if(i===2){sea(64,'#5aa8a0','#d8f4d8');box(0,50,W,16,'#a8843f');for(let j=0;j<11;j++){const x=j*16+(j%2)*4,h=30+j*7%16;box(x+5,60-h/2,4,h/2+2,'#8a5a3a');for(let k=0;k<h;k++)box(x+7-(k%10+2+k*.18),58-h+k,(k%10+2+k*.18)*2,1,k%10<2?'#6fae58':'#2f6a50');box(x+6,54,2,4,'#ffc855')}for(let j=0;j<4;j++){oval(20+j*38,60+wave(j,1),3,4,'#e8a02c');box(19+j*38,58,1,2,'#fff2a8')}}
  if(i===3){box(0,30,W,54,'#2fb0c0');for(let j=0;j<30;j++)box((j*29+t*5)%W,34+j*13%46,8,1,'#a8f0ea');box(0,74,W,10,'#f0dca0');for(let j=0;j<9;j++){const x=8+j*18,col=['#f0607a','#ff9a5a','#c86ad0','#ffd35d'][j%4],h=12+j*5%12;for(const [u,v] of [[0,0],[-4,5],[4,4]]){line(x+u*.4,76,x+u+wave(j,1),76-h+v,ink,4);line(x+u*.4,76,x+u+wave(j,1),76-h+v,col,2);oval(x+u+wave(j,1),76-h+v,2,2,col)}}for(let j=0;j<4;j++)swim((j*47+t*(8+j*2))%190-15,42+j*8,18+j,.6,t)}
  if(i===4){hill(60,84,190,42,'#7cc46a');hill(130,84,130,30,'#5fae5c');for(let j=0;j<5;j++){const x=26+j*28+wave(j,3),y=14+j*7%18+wave(j+2,3),col=['#e2495f','#ffd35d','#5ec0d2','#8a6ad0','#f08a4a'][j];line(x,y+5,54+j*9,56,'#ffffffa0');for(let k=0;k<6;k++){box(x-k,y-6+k,k*2+1,1,col);box(x-5+k,y+k,11-k*2,1,col)}for(let k=0;k<4;k++)box(x+wave(k+j,1),y+7+k*3,2,2,cream)}box(52,48,5,14,wood);for(let k=0;k<4;k++){const q=t*1.5+k*Math.PI/2;line(54,48,54+Math.cos(q)*13,48+sin(q)*13,cream,3)}}
  if(i===5){box(0,0,W,H,'#1f5670');for(let j=0;j<6;j++){c.globalAlpha=.1;box(j*32+wave(j,5),0,10,H,'#c8f4f0')}c.globalAlpha=1;box(0,72,W,12,'#3f6a5a');for(const [x,w,h] of [[14,20,34],[44,16,24],[112,22,30],[142,14,40]]){box(x-w/2,74-h,w,h,'#35506a');box(x-w/2+2,76-h,w-4,h,'#4a6c86');for(let j=0;j<h-12;j+=9)box(x-2,82-h+j,4,5,'#1d3a50')}box(68,14,26,60,'#35506a');box(70,16,22,58,'#5a7e94');for(let j=0;j<10;j++)box(81-j*1.4,5+j,j*2.8,1,'#2a4058');box(73,20,16,18,'#17303f');const q=wave(0,3);oval(81+q,30,7,6,'#c8923a');box(74+q,30,14,6,'#e8b85a');oval(81+q*1.5,37,2,2,'#7a5020');for(let j=0;j<5;j++)swim((j*39+t*9)%180-10,20+j*11,30+j,.55,t);for(let j=0;j<9;j++)oval((j*19+3)%W,(84-(t*9+j*13)%84),1,1,'#c8f4f0')}
  if(i===6){box(0,50,W,34,'#e4f2f6');for(let j=0;j<4;j++)for(let k=0;k<6;k++){const x=k*30-j*8,y=52+j*8;box(x,y,28,6,'#b8dfec');box(x,y,28,1,'#ffffff');box(x+4+wave(k,2),y+3,8,1,'#ffffff')}for(const [x,h] of [[24,16],[46,22],[72,14],[132,20]]){hill(x,54,h*2,h,'#cfd8e0');hill(x-2,54,h*1.5,h-2,'#ffffff')}box(100,28,18,24,ink);box(101,29,16,22,cream);for(let j=0;j<9;j++)box(98+j,28-j,22-j*2,1,'#7a96b0');box(106,40,6,11,wood)}
  if(i===7){oval(120,34,15,15,'#ffe08a');oval(120,34,12,12,'#fff2c0');sea(50,'#b8543f','#ffd9a0');for(let j=0;j<4;j++){const x=(j*48+t*4)%200-20,y=56+j*6;ship(x,y,{hull:j%2,paint:[0,1,0]},t)}}
  if(i===8){box(0,60,W,24,'#8a5a2c');for(const [x,w] of [[24,16],[78,26],[136,18]]){box(x-w/2,14,w,54,'#6a4028');box(x-w/2+3,14,3,54,'#8a5a3a');for(let j=0;j<8;j++)oval(x-26+j*7,12+j*5%9,11,8,j%2?'#e0982c':'#c8781f');oval(x,48,4,6,'#2f1c18');oval(x,48,2,4,sin(t*2+x)>0?'#ffd35d':'#e8902c')}for(let j=0;j<12;j++)box((j*23+wave(j,3)+W)%W,(j*17+t*7)%64,2,2,'#ffd27a');for(let j=0;j<7;j++)oval(10+j*24,72+j%2*4,5,3,'#b8743a')}
  if(i===9||i===10)for(let j=0;j<44;j++)if(sin(t*1.5+j*2)>-.6)box(j*53%W,j*29%48,1,1,'#fff7dc')
  if(i===9){oval(80,24,16,16,'#fff2c0');oval(80,24,13,13,'#fffbe8');sea(50,'#24386e','#8fa8e0');for(let j=0;j<9;j++)box(80-(10-j)+wave(j,2),54+j*3,20-j*2,1,'#fff2c0');const y=62+wave(0,2);for(let j=0;j<12;j++){const n=54*Math.sqrt(j/12);box(66-n/2,y-10+j,n,1,'#141e44')}line(38,y-3,28,y-14+wave(1,2),'#141e44',4);line(28,y-14+wave(1,2),20,y-17,'#141e44',3);line(28,y-14+wave(1,2),32,y-20,'#141e44',3);box(84,y-5,2,2,'#fff7dc');for(let j=0;j<5;j++)box(76+wave(j,2),y-14-j*3,2,2,'#c8d8ff')}
  if(i===10){for(let k=0;k<3;k++)for(let x=0;x<W;x+=3){c.globalAlpha=.5;const y=12+k*8+sin(x*.05+t*.7+k*2)*7;box(x,y,3,20,['#5af0b0','#6ad0f0','#c88af0'][k]);c.globalAlpha=.2;box(x,y+12,3,16,['#5af0b0','#6ad0f0','#c88af0'][k])}c.globalAlpha=1;hill(40,84,120,34,'#c4dcec');hill(126,84,110,42,'#e4f2fa');hill(126,60,40,18,'#ffffff');box(118,30,18,14,ink);oval(127,30,9,8,'#7a96b0');line(127,28,140,18,ink,4);line(127,28,139,19,'#ffd35d',2)}
  if(i===11){hill(30,60,110,24,'#6a6a8a');hill(140,60,90,18,'#7f7a98');box(0,58,W,26,'#c8a888');for(let j=0;j<20;j++)box(j*9-4,70,5,9,'#7a5a48');box(0,71,W,2,'#4a4454');box(0,76,W,2,'#4a4454');box(30,30,52,30,ink);box(31,31,50,28,'#e8c9a0');for(let j=0;j<12;j++)box(24+j*1.5,31-j,64-j*3,1,'#5a4a78');box(50,40,10,19,'#5a3a38');for(const x of [36,66]){box(x,38,9,9,ink);box(x+1,39,7,7,'#ffd27a')}box(104,24,2,36,ink);oval(105,22,7,7,ink);oval(105,22,5,5,cream);line(105,22,105,18,ink);line(105,22,108,22,ink);const x=170-(t*14)%230;for(let j=0;j<3;j++){c.globalAlpha=.55;box(x+j*26,56,24,14,'#3a3450');for(const u of [3,10,17])box(x+j*26+u,59,5,5,'#ffe9a8')}c.globalAlpha=1}
  if(done>=0){box(4,4,12,12,ink);box(5,5,10,10,'#d4513f');for(let j=0;j<3;j++)box(7+j,9+j,2,2,cream);for(let j=0;j<4;j++)box(9+j,11-j,2,2,cream)}
 }

 // Screens.
 const go=(sh,text,...args)=>sh.act(()=>act(arch,s,...args),text)
 let spot=0,isle=-1
 function open(tab=0){return Sheet.open({id:'seafaring',title:'造船塢與遠洋',tabs:['船塢','海釣','船員與遠航','十二島手帖','魚類圖鑑','海底'],tab,close:()=>{Sound.visit(-1);isle=-1},paint:sh=>{Sound.visit(-1);[slip,angle,voyages,islands,guide,Deep.sheet][sh.tab](sh)}})}
 const seen=i=>i===0||Arch.has(arch,i)
 function slip(sh){
  const d=arch.seafaring,view=sh.canvas(sh.row('hero'),170,84,()=>{},'你的船')
  const paintView=()=>Sheet.ink(view,()=>{const t=Motion.calm()?0:performance.now()/1000;box(0,0,170,84,'#9fdcea');oval(30,18,18,4,'#ffffffb0');oval(130,26,24,4,'#ffffffb0');box(0,60,170,24,'#2f93b0');for(let j=0;j<14;j++)box((j*31+t*7)%170,63+j*5%20,8,1,'#a9f5ee');ship(85,69+Math.round(sin(t*1.6)),d,t);c.globalAlpha=.7;box(50,69,70,3,'#5ec0d2');c.globalAlpha=1})
  paintView();sh.every(110,paintView)
  const next=hulls[d.hull+1],r=sh.row('line')
  sh.button(sh.row(),'走進船艙',()=>{sh.close();Cabin.open()},{cls:'main'})
  sh.el(r,'b',hulls[d.hull][0]+'　每天 '+casts(d,extra(arch,s.day))+' 竿 · 船員 '+(d.hull+1)+' 位')
  if(next)sh.button(r,'改造成'+next[0]+' '+cheaper(arch,next[1])+' 貝 · 松木 '+next[2],()=>go(sh,()=>{Harbor.perform('hammer');return '新船下水了！'},'hull'),{cls:'main',off:arch.home.coins<cheaper(arch,next[1])||s.bag[2]<next[2]})
  const rod=rods[d.rod+1],q=sh.row('line')
  sh.el(q,'b',rods[d.rod][0]+'　越好的釣竿，魚越不容易扯斷線')
  if(rod)sh.button(q,'換成'+rod[0]+' '+cheaper(arch,rod[1]),()=>go(sh,'新釣竿到手。','rod'),{off:arch.home.coins<cheaper(arch,rod[1])})
  for(const [title,n,i] of [['船身',8,0],['船帆',6,1],['旗幟',5,2]]){
   const w=sh.row();sh.el(w,'span',title)
   for(let j=0;j<n;j++){const b=sh.button(w,i?[,sails,flags][i][j]:'',()=>go(sh,'換好了。','paint',i,j),{on:d.paint[i]===j});if(!i){b.style.background=paints[j];b.setAttribute('aria-label','船身顏色 '+(j+1));b.classList.add('dot')}}
  }
  sh.el(sh.body,'p','每次換色 15 貝幣，第一種樣式免費。船就停在南邊碼頭旁，出海時也看得到。')
  if(distress(d,s.day)){
   const [text,options]=calls[hash(s.day,2)%3]
   sh.el(sh.body,'h3','無線電傳來求救 · '+text)
   const w=sh.row();options.forEach((n,i)=>sh.button(w,n,()=>{const before=arch.seafaring.rescues;go(sh,()=>arch.seafaring.rescues>before?'救回來了！港口送來 30 貝幣。':'花了好一番工夫，人平安，船沉了。','rescue',i)},{cls:'main'}))
  }
 }
 function angle(sh){
  const d=arch.seafaring,open=places.map((_,i)=>i).filter(seen)
  if(!open.includes(spot))spot=0
  const n=left(d,s.day,extra(arch,s.day)),view=sh.canvas(sh.row('hero'),160,96,()=>{},'釣魚畫面')
  let fight=null,hold=false,last=0,catchOf=null
  const idle=()=>Sheet.ink(view,()=>{const t=Motion.calm()?0:performance.now()/1000;water(t);if(catchOf){box(38,24,84,44,'#fffaf0');box(38,24,84,2,'#d99a35');box(38,66,84,2,'#d99a35');swim(80,44,catchOf[0],1.3,t)}})
  function water(t){
   const [a,b]=skies[spot];box(0,0,160,40,a);box(0,24,160,16,b);box(0,40,160,56,spot===5||spot>8?'#1f3f6a':'#2f86a8')
   for(let j=0;j<22;j++)box((j*41+t*8)%160,43+j*11%50,7,1,'#a9e8ee60')
   box(0,34,30,8,wood);box(0,33,30,2,'#e8b272');Wardrobe.figure(18,34,Wardrobe.current(),0,t,1,0,{name:'fish',t:0})
  }
  const bar=(x,y,w,v,col,text)=>{box(x-1,y-1,w+2,7,ink);box(x,y,w,5,'#fff6dc');box(x,y,w*Math.max(0,Math.min(1,v)),5,col)}
  const stage=()=>Sheet.ink(view,()=>{
   const t=performance.now()/1000;water(t)
   const x=46+fight.far*.78,y=66+sin(t*1.7)*8
   line(42,16,x,y,'#fffaf0c0');swim(x,y,fight.kind,1,t*(fight.pull?2:1),fight.pull?1:-1)
   if(fight.pull){box(x-1,y-20,3,7,'#e2495f');box(x-1,y-11,3,3,'#e2495f')}
   bar(56,5,98,fight.strain/100,fight.strain>78?'#e2495f':fight.strain<15?'#8fa6b2':'#6fbf5a');bar(56,14,98,1-fight.far/100,'#e8c04a')
  })
  if(Motion.calm())idle();else sh.every(110,()=>fight||idle());idle()
  const status=sh.el(sh.body,'p',''),row=sh.row()
  const say=text=>{status.textContent=text}
  say(n>0?places[spot]+'　今天還能下 '+n+' 竿。上面是釣線拉力，下面是收線進度。':'今天的竿數用完了，明天再來。')
  const main=sh.button(row,'下竿',begin,{cls:'main',off:n<1});main.classList.add('reel')
  function begin(){
   if(fight)return
   const [kind,cm]=bite(arch.seafaring,spot,s.day,cabin().gain(arch,'rare'))
   const wrong=Sheet.save(()=>act(arch,s,'cast',spot))
   if(wrong)return sh.note(wrong)
   catchOf=null;fight=duel(kind,arch.seafaring,Number(Homestead.eaten(arch.homestead,s.day,4))+arch.homestead.cat[2]/4);last=performance.now()
   for(const b of row.children)if(b!==main)b.disabled=true
   main.textContent='按住收線';say('按住收線，魚一掙扎就放手。拉力滿了會斷線，太鬆魚會跑。')
   Sound.work('water')
   const step=now=>{
    if(!d2.isConnected)return
    const dt=Math.min(.05,(now-last)/1000);last=now
    const end=wrestle(fight,hold,dt*(Controls.data.calm?.7:1));stage()
    if(!end)return requestAnimationFrame(step)
    hold=false;fight=null
    if(end==='landed'){
     const fresh=!arch.seafaring.best[kind],before=arch.home.coins,wrong=Sheet.save(()=>act(arch,s,'land',kind,cm))
     catchOf=[kind];Sound.work('splash');if(!wrong)chime()
     after(wrong||(fresh?'新發現！':'')+fish[kind]+' '+cm+' 公分，+'+(arch.home.coins-before)+' 貝幣')
    }else after(end==='snap'?'線斷了。魚掙扎的時候先放手。':'線太鬆，魚跑掉了。')
   }
   requestAnimationFrame(step)
  }
  function after(text){
   const n=left(arch.seafaring,s.day,extra(arch,s.day))
   main.textContent='再下一竿';main.disabled=n<1;for(const b of row.children)if(b!==main)b.disabled=false
   say(text+'　剩 '+n+' 竿。');idle()
  }
  const d2=sh.dialog,press=v=>()=>{if(fight)hold=v}
  main.onpointerdown=press(true);main.onpointerup=main.onpointerleave=main.onpointercancel=main.onblur=press(false)
  main.oncontextmenu=e=>e.preventDefault()
  view.onpointerdown=press(true);view.onpointerup=view.onpointerleave=press(false)
  sh.key=e=>{if(sh.tab===1&&fight&&(e.key===' '||e.key==='Enter')){e.preventDefault();hold=true}}
  sh.keyup=e=>{if(e.key===' '||e.key==='Enter'){if(fight)e.preventDefault();hold=false}}
  open.forEach(i=>sh.button(row,places[i]+' '+kinds(d,i)+'/6',()=>{if(!fight){spot=i;sh.draw()}},{on:i===spot}))
  if(open.length<12)sh.el(sh.body,'p','登上更多島嶼，就能到那裡釣魚。每座島有六種自己的魚。')
 }
 function voyages(sh){
  const d=arch.seafaring,flow=currents[current(s.day)],view=sh.canvas(sh.row('hero'),200,84,()=>{},'航線圖')
  const at=i=>[22+i*15.5,58-Math.round(sin(i*1.3)*16)-i]
  const paintView=()=>Sheet.ink(view,()=>{
   const t=Motion.calm()?0:performance.now()/1000,way=[1,1.8,-1.4,0][current(s.day)]
   box(0,0,200,84,'#2f86a8');for(let j=0;j<46;j++){const x=((j*37+t*way*9)%200+200)%200,y=j*17%84;if(current(s.day)===3)box(x+Math.cos(t+j)*4,y+sin(t+j)*4,5,1,'#7fd0dc');else box(x,y,5+j%4,1,'#7fd0dc80')}
   for(let i=1;i<12;i++){const [a,b]=at(i-1),[u,v]=at(i);for(let k=0;k<6;k++)box(a+(u-a)*k/6,b+(v-b)*k/6,1,1,'#fff6dc90')}
   for(let i=0;i<12;i++){const [a,b]=at(i);oval(a,b+2,6,3,'#ffe8ae');oval(a,b,5,3,i<reach(d)+3?hues[i]:'#6a7a86');if(d.trips[i])box(a-1,b-6,3,3,'#d4513f')}
   if(d.trip){const [to,from,n]=d.trip,k=Math.min(1,(s.day-from)/n),[a,b]=at(0),[u,v]=at(to);const f=k<.5?k*2:2-k*2;ship(a+(u-a)*(k>=1?.08:Math.max(.15,f)),b+(v-b)*f+2,{...d,hull:Math.min(1,d.hull)},t)}
  })
  paintView();sh.every(130,paintView)
  sh.el(sh.body,'p','今日海流：'+flow[0]+'，'+flow[1]+'。')
  if(d.trip){
   const left=d.trip[1]+d.trip[2]-s.day,r=sh.row('line');sh.el(r,'b','船正航向'+places[d.trip[0]]+(left>0?'，還有 '+left+' 天回港':'，已經回到港口'))
   if(left<=0)sh.button(r,'迎接船員',()=>go(sh,()=>{const [,to,bad,gain]=arch.seafaring.log.at(-1);Harbor.perform('cheer');return places[to]+'：'+logs[bad][gain%3]+'　+'+gain+' 貝幣'},'return'),{cls:'main'})
  }else{
   sh.el(sh.body,'h3','派船遠航'+(d.crew.length?'':' · 先雇一位船員'))
   const grid=sh.row('cards')
   places.forEach((n,i)=>{if(i>=reach(d)+3)return;const e=sh.card(grid,n,length(d,i,s.day)+' 天 · 成功率 '+chance(d,i,s.day,calm(arch))+'%\n去過 '+d.trips[i]+' 次',()=>scene(i,3),160,84);sh.button(e,'出航',()=>go(sh,'船出港了，過幾天回來。','send',i),{off:!d.crew.length,cls:'main'})})
   if(reach(d)+3<12)sh.el(sh.body,'p','換更大的船，就能去更遠的島。')
  }
  sh.el(sh.body,'h3','船員 '+d.crew.length+' / '+(d.hull+1))
  const grid=sh.row('cards')
  crew.forEach(([name,job,price,text,word],i)=>{const on=has(d,i),e=sh.card(grid,name+' · '+job,'「'+word+'」\n'+text,()=>{box(0,0,48,36,on?'#ffe8b0':'#cfe8f0');person(24,33,4+i%8,0,1,0,1)});if(on)e.classList.add('gold');sh.button(e,on?'請下船':'雇用 '+price,()=>go(sh,on?name+'下船了。':name+'上船了！',on?'dismiss':'hire',i),{off:!!d.trip||!on&&(d.crew.length>d.hull||arch.home.coins<price)})})
  if(d.log.length){sh.el(sh.body,'h3','航海紀錄 · 救援 '+d.rescues+' 次');const box=sh.row('list');for(const [day,to,bad,gain] of d.log.slice().reverse())sh.el(box,'div','第 '+day+' 天 · '+places[to]+'　'+logs[bad][gain%3]+'　+'+gain,'line')}
 }
 function islands(sh){
  const d=arch.seafaring
  if(isle<0){
   sh.el(sh.body,'p','每座島都有自己的風景、曲子和四章故事。完成 '+d.picks.filter(n=>n>=0).length+' / 12。')
   const grid=sh.row('cards wide')
   places.forEach((n,i)=>{const ok=seen(i),e=sh.card(grid,n,ok?d.picks[i]>=0?'紀念品：'+tales[i][8]:'第 '+(d.isles[i]+1)+' 章':'尚未登岸',()=>scene(i,2+i,d.picks[i]),160,84);if(!ok)e.classList.add('dim');if(d.picks[i]>=0)e.classList.add('gold');if(i&&Arch.can(arch,i))sh.button(e,'登島散步 '+Shores.bits(arch.shores.found[i])+'/5',()=>{sh.close();Shores.open(i,()=>open(3))},{cls:'main'});sh.button(e,ok?'打開':'先看風景',()=>{isle=i;sh.draw();sh.dialog.scrollTop=0},{cls:ok?'main':''})})
   return
  }
  const i=isle,t=tales[i],view=sh.canvas(sh.row('hero'),160,84,()=>{},places[i]+'的風景')
  const paintView=()=>Sheet.ink(view,()=>scene(i,Motion.calm()?2:performance.now()/1000,d.picks[i]))
  paintView();sh.every(110,paintView);Sound.visit(i)
  const top=sh.row();sh.button(top,'所有島嶼',()=>{isle=-1;sh.draw()});sh.el(top,'strong',places[i])
  for(let k=0;k<d.isles[i];k++)sh.el(sh.body,'p','第 '+(k+1)+' 章　'+t[k])
  if(d.picks[i]>=0){sh.el(sh.body,'p','結局　'+t[6+d.picks[i]]);return sh.el(sh.body,'p','收到紀念品：'+t[8])}
  const need=wants(d,i,seen(i))
  if(need)return sh.el(sh.body,'p','下一章：'+need)
  const r=sh.row()
  if(d.isles[i]<3)return sh.button(r,'讀第 '+(d.isles[i]+1)+' 章',()=>go(sh,'故事往前了一頁。','tale',i),{cls:'main'})
  sh.el(sh.body,'p','第 4 章　'+t[3])
  ;[0,1].forEach(k=>sh.button(r,t[4+k],()=>go(sh,()=>{Harbor.perform('cheer');return '收到紀念品：'+t[8]+'，貝幣 +60。'},'tale',i,k),{cls:'main'}))
 }
 function guide(sh){
  const d=arch.seafaring
  sh.el(sh.body,'p','發現 '+d.best.filter(Boolean).length+' / 72 種，一共釣到 '+d.caught+' 條。')
  places.forEach((n,i)=>{
   sh.el(sh.body,'h3',n+'　'+kinds(d,i)+' / 6')
   const grid=sh.row('cards')
   for(let k=i*6;k<i*6+6;k++){const got=d.best[k],e=sh.card(grid,got?fish[k]:'？？？',got?'最大 '+got+' 公分\n'+['常見','普通','少見','稀有','珍稀','傳說'][k%6]:['常見','普通','少見','稀有','珍稀','傳說'][k%6],()=>{box(0,0,48,36,got?'#5ec0d2':'#8fa6b2');box(0,28,48,8,got?'#f0dca0':'#7a8a94');if(got)swim(23,17,k,.85);else{c.globalAlpha=.35;swim(23,17,k,.85);c.globalAlpha=1}});if(k%6===5&&got)e.classList.add('gold')}
  })
 }
 // Straight to one island's water or one island's story.
 const cast=i=>{spot=i;return open(1)},toIsle=i=>{const sh=open(3);isle=i;sh?.draw?.();return sh}
 return {extra,start,valid,act,open,cast,isle:toIsle,fish,places,crew,tales,hulls,sizes,value,bite,duel,wrestle,left,casts,kinds,length,chance,current,distress,wants,ship,yard,scene,swim,paints}
})()
if(typeof module!=='undefined')module.exports=Seafaring
