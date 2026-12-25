'use strict'
// Twenty-four small islets between the twelve ports. Each has one story and one choice that is remembered.
const Isles=(()=>{
 const W=26,H=17,count=24
 // name, sea position, ground theme, what lies there, option A, option B, afterwards A, afterwards B
 const list=[
  ['拾貝洲',110,150,'sand','潮水每天把貝殼排成一條線。今天那條線缺了一格，剛好是你手上這枚的大小。','把貝殼補回去','帶走這枚貝殼','貝殼線又完整了。退潮時，它會指向回聲港。','缺口還在。浪每天都在試，看哪一枚合適。'],
  ['單樹島',560,180,'grass','整座島只有一棵樹。樹幹上掛著二十幾條繩結，每一條都綁著一個名字。','替它澆水','綁上自己的繩結','樹冠多了一圈新葉。有人在樹下留了一壺水給下一個人。','你的繩結旁邊，多了一條顏色很像的。'],
  ['霧鈴岩',600,470,'rock','岩縫裡卡著一口小鈴。起霧時它會自己響，但聲音悶悶的。','清掉鈴裡的沙','用布條包住鈴舌','鈴聲清亮了。阿湊說，他在霧裡聽見了第四聲。','海鳥回來築巢了。船家改看你立在岩上的白旗。'],
  ['藍窗燈屋',1090,110,'rock','廢棄燈屋的窗玻璃是藍色的。守燈人在窗台寫：「白光太孤單。」','裝回白色燈罩','留著藍玻璃','白光照得很遠。夜航的船都說，那裡像有人在等。','每晚有一小片海是藍色的，孩子們管它叫第二個天空。'],
  ['棋盤嶼',1090,430,'ruin','石桌上有一盤下到一半的棋。輪到黑子，可是找不到下棋的人。','替黑子走一步','把棋局原樣畫下來','下次來時，白子也動了一步。對方留了一塊糖。','你把圖貼在驛站。有位旅人看了很久，說那是他父親。'],
  ['候鳥驛',1600,420,'marsh','蘆葦叢裡立著一排木牌，記著每種鳥抵達的日子。最後一格是空的。','守到黃昏記錄','在牌上畫下腳印','最後一格寫著今天。當晚有七隻鳥落在你的船帆上。','幾天後，有人照著腳印認出那是迷路的沙錐。'],
  ['鏡池嶼',2140,180,'marsh','島心的池子沒有波紋，倒影裡的雲卻往反方向走。','丟一顆小石子','靜靜坐一會兒','波紋散開，池底露出一排石階。雨季時會有小魚住在那裡。','雲停了一下。你想起一件很久以前答應過的事。'],
  ['蜂蠟岬',2150,480,'grass','崖壁上有個野蜂窩。旁邊的木桶寫著「各取一匙」。','只取一匙','替蜂群種一片花','木桶裡永遠剩一匙。寫字的人大概也這樣想。','隔年崖頂全是花。蜜的味道變得有一點像橘子。'],
  ['雪帽礁',2700,150,'snow','夏天也不融的一小片雪，裡面凍著一封信的角。','等它自己融化','用手把雪焐開','信在你離開後才露出來。鳥把它叼到了碼頭。','信上只有一句：「我先走一步，雪很漂亮。」'],
  ['沉錨灘',2690,560,'sand','十二支船錨半埋在沙裡，排得像一個時鐘。三點鐘的位置空著。','立一塊木片當指針','把倒下的錨扶正','木片的影子每天準時走過十二支錨。','錨鏈在風裡輕輕碰撞，像有船剛剛靠岸。'],
  ['笛竹嶼',2380,640,'grass','風穿過竹林會吹出三個音。第三個音總是走調。','修短那根竹子','把走調的音記進歌裡','三個音都準了。路過的船會跟著哼。','漁歌裡多了一個怪音。大家唱到那裡都會笑。'],
  ['無人郵筒',2050,760,'grass','草地中央有一個紅色郵筒，投信口長了青苔，裡面卻是滿的。','把信帶回驛站','替郵筒換上新漆','久洋花了兩晚分信。有一封寄給還沒出生的孩子。','隔幾天，你收到一張明信片，寄件人是「紅色的那位」。'],
  ['火山口浴',2420,1080,'rock','黑石圍成的池子冒著熱氣，池邊放著六雙大小不同的木屐。','把木屐排整齊','多放一雙自己的','下次來，木屐又亂了，看來生意不錯。','你的那雙被人刻了一朵小花。'],
  ['彩繩瀨',2700,1200,'sand','兩塊礁石間拉著五色繩，繩上晾著看不懂的布條。','補好斷掉的藍繩','抄下布條的圖案','漁船靠藍繩避開了暗流，岸上多了一籃謝禮。','紙音認得那圖案，是一套教小孩打結的課本。'],
  ['夜光藻灣',2450,1470,'marsh','腳踩進水裡，海就亮起來。亮光裡有一串往外走的腳印。','跟著腳印走','繞開，別踩亂它們','腳印盡頭是一張小板凳，面向月亮升起的地方。','腳印留到隔天早上。有人在旁邊加了一排更小的。'],
  ['風車骨',1900,1080,'ruin','老風車只剩骨架，軸心還轉著。旁邊的石磨裡長出麥苗。','修好一片帆布','替麥苗圍上籬笆','風車慢慢轉了起來，聲音像有人在翻書。','秋天時，石磨裡收了一小把麥子，剛好夠烤一個麵包。'],
  ['紙船澳',1890,1500,'sand','上百艘紙船擱在淺灘。每一艘的船底都寫著一個願望。','把它們推回海上','替濕掉的摺新船','那晚從燈塔看，海上像多了一條銀河。','有一艘漂回了回聲港。小禾說她認得那個字跡。'],
  ['貓背丘',1370,1050,'grass','從海上看，這座島像一隻睡著的貓。耳朵的位置真的住著一隻。','分牠一點魚乾','陪牠曬太陽','牠把一枚舊鈕扣推到你腳邊，算是付過錢了。','你們都睡著了。醒來時，船繩被重新繫得好好的。'],
  ['階梯島',1330,1500,'ruin','石階一路往上，最後一階的外面什麼都沒有，只有海。','在最後一階留一盞燈','數完全部的階數','從此有人把這裡當路標：「看見空中的燈就右轉。」','一共一百零一階。你把第一百零一階讓給下一個人數。'],
  ['鹽花坪',780,1500,'snow','白色地面不是雪，是鹽。中間有一張沒收走的野餐布。','收好野餐布','坐下來吃點東西','布角繡著地址。白鹽港的人說，那是他們第一次約會。','鹽巴讓什麼都變好吃。你留了一塊石頭壓住布角。'],
  ['迴音穴',700,1120,'rock','對著洞口說話，回來的聲音會晚一整天。','說一句早安','聽昨天的人說了什麼','隔天路過的漁夫被「早安」嚇了一跳，也回了一句。','是個孩子的聲音：「明天我還會來喔。」'],
  ['螢火洲',110,920,'marsh','螢火蟲只停在一塊木牌上，牌上的字被蟲光遮住了。','等牠們飛走再讀','不讀，悄悄離開','木牌寫著：「謝謝你願意等。」','那晚回程，有幾隻螢火蟲跟到了船尾。'],
  ['雙影礁',480,820,'rock','兩塊礁石長得一模一樣，只有一塊有影子。','坐在沒影子的那塊上','替它堆一個小石堆','你的影子就這樣借給它一個下午。','石堆的影子細細長長，剛好夠它用。'],
  ['書頁嶼',1250,720,'ruin','岩層薄得像書頁，翻開一片，裡面夾著一葉蕨。','把蕨葉夾回去','拓印這一頁','風翻動岩頁時，總會停在這一片。','拓印掛進了博物館，標題是「群島的第一頁」。']
 ]
 const names=list.map(r=>r[0])
 const start=()=>({picks:Array(count).fill(-1),days:Array(count).fill(0)})
 const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max
 function valid(d,day=1e9){
  return !!d&&typeof d==='object'&&Object.keys(d).length===2&&Array.isArray(d.picks)&&Array.isArray(d.days)&&
   d.picks.length===count&&d.days.length===count&&
   Array.from(d.picks).every((p,i)=>int(p,-1,1)&&int(d.days[i],0,day)&&(p<0)===(d.days[i]===0))
 }
 const found=d=>d.picks.filter(p=>p>=0).length
 // One answer per islet. It pays once and can never be changed.
 function act(a,base,i,choice){
  if(base.end!==-1||!int(i,0,count-1)||!int(choice,0,1)||!valid(a.isles,base.day)||a.isles.picks[i]>=0||a.home.coins>1e12-12)return false
  const d=structuredClone(a.isles)
  d.picks[i]=choice;d.days[i]=base.day
  a.isles=d;a.home.coins+=12
  return true
 }
 function save(i,choice){
  const old=[arch.isles,arch.home.coins]
  if(!act(arch,s,i,choice))return false
  if(commitVoyage()){chime([523,659,880]);return true}
  ;[arch.isles,arch.home.coins]=old
  refresh()
  return false
 }
 const themes={
  sand:['#ffe1a4','#f2cf8c','#d9aa6a'],grass:['#9fce72','#8abd63','#4f9e4e'],rock:['#a89d97','#958a86','#6f6570'],
  snow:['#ecf5ea','#d9e8e6','#b3cdd3'],marsh:['#86b98a','#74a87c','#3f8a72'],ruin:['#c9c0a8','#b7ab8e','#7fa568']
 }
 const maps=new Map()
 // Coast, trees and rocks are fixed per islet. Anything the traveller could not reach is closed.
 function land(i){
  if(maps.has(i))return maps.get(i)
  const kinds=Array(W*H).fill('sea'),solid=new Uint8Array(W*H).fill(1),decor=[]
  const wide=9.4+(i*7%5)*.55,tall=5.6+(i*5%4)*.4,turn=i*1.7
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const a=Math.atan2(y-8,x-13),r=Math.hypot((x-13)/wide,(y-8)/tall)+.13*Math.sin(a*3+turn)+.07*Math.sin(a*5-turn)
   if(r>1)continue
   kinds[x+W*y]=r>.8?'shore':'land';solid[x+W*y]=0
  }
  let dock=[13,8]
  while(dock[1]<H-1&&kinds[13+W*(dock[1]+1)]!=='sea')dock[1]++
  const mark=[13+(i%3-1)*3,6],put=(x,y)=>x+W*y
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
   const k=put(x,y),n=(x*(13+i)+y*(29+i*3)+x*y)%23
   if(kinds[k]!=='land'||Math.abs(x-13)<=1||Math.abs(x-mark[0])<=2&&Math.abs(y-mark[1])<=2)continue
   if(n===0){solid[k]=1;decor.push([x,y,'tall',(x+y+i)%3])}
   else if(n<4)decor.push([x,y,'low',(x*3+y+i)%4])
  }
  for(let x=mark[0]-1;x<=mark[0]+1;x++)solid[put(x,mark[1])]=1
  const reach=new Uint8Array(W*H),queue=[put(...dock)];reach[queue[0]]=1
  for(let q=0;q<queue.length;q++)for(const step of [1,-1,W,-W]){
   const n=queue[q]+step
   if(!solid[n]&&!reach[n]){reach[n]=1;queue.push(n)}
  }
  for(let k=0;k<W*H;k++)if(!reach[k])solid[k]=1
  const map={kinds,solid,decor,dock,mark,walk:(x,y)=>int(x,0,W-1)&&int(y,0,H-1)&&!solid[x+W*y]}
  maps.set(i,map)
  return map
 }
 function route(map,x,y,u,v){
  if(!map.walk(x,y)||!map.walk(u,v))return []
  const from=new Int16Array(W*H).fill(-1),begin=x+W*y,end=u+W*v,queue=[begin]
  from[begin]=begin
  for(let q=0;q<queue.length&&from[end]<0;q++)for(const step of [1,-1,W,-W]){
   const n=queue[q]+step
   if(n>=0&&n<W*H&&from[n]<0&&!map.solid[n]){from[n]=queue[q];queue.push(n)}
  }
  const path=[]
  if(from[end]>=0)for(let n=end;n!==begin;n=from[n])path.push([n%W,Math.floor(n/W)])
  return path.reverse()
 }
 // One landmark each, drawn from the islet's own story. b is a box and o an oval around the foot of the landmark.
 function landmark(i,x,y,t,pick){
  const b=(u,v,w,h,col)=>box(x+u,y+v,w,h,col),o=(u,v,w,h,col)=>oval(x+u,y+v,w,h,col)
  const stone='#8b7f86',pale='#d8cfc0',red='#d65336',gold='#ffc855',leaf='#4f9e4e',sea='#37adbf'
  shadow(x,y,20)
  switch(i){
  case 0:for(let j=-3;j<4;j++)if(j||pick===0){o(j*8,-4+Math.abs(j),3,3,ink);o(j*8,-4+Math.abs(j),2,2,j%2?cream:'#ffb1ae')}break
  case 1:b(-4,-34,9,34,ink);b(-3,-33,7,33,wood);for(const [u,v,r] of [[0,-50,18],[-14,-40,11],[14,-40,11]]){o(u,v,r,r-3,ink);o(u,v-1,r-1,r-4,leaf);o(u-3,v-4,r/2|0,r/3|0,'#9ac945')};for(let j=0;j<5;j++)b(-12+j*6,-32,1,8+j%3*3,[red,gold,cream,sea,'#b99cf0'][j]);break
  case 2:for(const u of [-12,12])for(let j=0;j<30;j++)b(u-(8-j/5|0),-j,16-j/3|0,1,j%7?stone:'#6f6570');b(-10,-27,21,3,wood);o(0,-17+(pick===0?sin(t*4):0),6,7,ink);o(0,-17+(pick===0?sin(t*4):0),5,6,gold);if(pick===1){b(18,-46,2,40,wood);b(20,-46,12,8,cream)}break
  case 3:for(let j=0;j<46;j++)b(-9-j/9|0,-46+j,19+j/5|0,1,j%12<2?stone:pale);b(-8,-58,17,12,ink);b(-6,-56,13,9,pick===0?cream:'#58a6e8');for(let j=0;j<8;j++)b(-j,-66+j,j*2+1,1,red);b(-4,-13,9,13,wood);break
  case 4:b(-16,-14,33,5,ink);b(-15,-13,31,3,pale);b(-3,-9,7,9,stone);for(let j=0;j<8;j++)b(-13+j*3.6,-17-(j%2),3,3,j%2?ink:cream);b(pick===0?8:3,-19,4,4,ink);break
  case 5:for(let j=0;j<5;j++){b(-22+j*11,-20,2,20,wood);b(-26+j*11,-24,10,8,ink);b(-25+j*11,-23,8,6,j<4||pick>=0?cream:'#c9a980')};for(let j=0;j<3;j++){const u=-20+j*18,v=-32+Math.round(sin(t*3+j)*2);o(u,v,4,2,cream);b(u+3,v-1,3,1,gold)}break
  case 6:o(0,-6,24,10,ink);o(0,-6,22,9,sea);o(-5+Math.round(sin(t)*4),-8,8,2,cream);if(pick===0)for(let j=0;j<3;j++)b(6-j,-6+j*2,12,1,pale);break
  case 7:for(let j=0;j<32;j++)b(-14-j/4|0,-32+j,28+j/2|0,1,j%6?stone:'#6f6570');for(const [u,v] of [[-4,-22],[2,-22],[-1,-17],[5,-17],[-7,-17]]){o(u,v,3,3,ink);o(u,v,2,2,gold)};b(16,-11,10,11,wood);b(16,-9,10,2,gold);if(pick===1)for(let j=0;j<5;j++)o(-14+j*7,-34,2,2,j%2?red:'#fff6b1');break
  case 8:o(0,-7,22,8,'#b3cdd3');o(0,-9,20,8,cream);o(-6,-13,11,6,'#ffffff');if(pick<0){b(4,-17,9,7,ink);b(5,-16,7,5,cream)}else{b(12,-6,13,9,ink);b(13,-5,11,7,cream);b(17,-3,3,3,red)}break
  case 9:for(let j=0;j<12;j++){const a=j*Math.PI/6-Math.PI/2,u=Math.round(Math.cos(a)*24),v=-12+Math.round(sin(a)*13);if(j===3&&pick!==0)continue;b(u-1,v-7,3,9,ink);b(u-4,v+1,9,2,stone)};if(pick===0)b(0,-22,3,16,wood);break
  case 10:for(let j=0;j<9;j++){const h=30+(j*7)%19,sway=Math.round(sin(t*1.4+j)*2);b(-22+j*5,-h,3,h,ink);b(-21+j*5,-h,1,h,'#9ac945');b(-24+j*5+sway,-h,8,2,leaf)}break
  case 11:b(-9,-32,19,28,ink);b(-8,-31,17,26,pick===1?'#f0513c':'#b1503d');o(0,-32,9,5,ink);o(0,-32,8,4,'#e98d67');b(-5,-25,11,3,ink);b(-4,-18,9,7,cream);b(-6,-4,13,4,stone);if(pick<0)for(let j=0;j<3;j++)b(-4+j*3,-28,4,4,cream);break
  case 12:o(0,-7,25,11,ink);o(0,-7,22,9,'#6cc7c3');for(let j=0;j<9;j++){const a=j*.7;o(Math.round(Math.cos(a)*23),-7+Math.round(sin(a)*9),4,3,'#4d4650')};for(let j=0;j<3;j++)o(-8+j*8,-16-Math.round((t*7+j*9)%22),3,2,'#fffce6a0');if(pick===1){b(18,1,3,6,wood);b(22,1,3,6,wood)}break
  case 13:for(const u of [-22,22])for(let j=0;j<24;j++)b(u-(6-j/6|0),-j,12-j/3|0,1,stone);[red,gold,leaf,sea,'#8b69c5'].forEach((col,j)=>{if(j===3&&pick!==0)line(x-18,y-22+j*4,x-4,y-14+j*4,col);else line(x-18,y-22+j*4,x+18,y-22+j*4+Math.round(sin(t*2+j)),col)});break
  case 14:o(0,-6,25,9,'#174f6e');for(let j=0;j<14;j++)o(-20+(j*11)%41,-11+(j*5)%11,1+j%2,1,sin(t*2+j)>0?'#7ff6e8':'#3ab6c4');b(12,-16,12,3,wood);b(13,-13,2,7,wood);b(21,-13,2,7,wood);break
  case 15:b(-2,-46,5,46,wood);b(-10,-2,21,3,stone);for(let j=0;j<4;j++){const a=t*(pick===0?.8:.25)+j*Math.PI/2;line(x,y-46,x+Math.cos(a)*24,y-46+sin(a)*24,wood)};for(let j=0;j<4;j++){const a=t*(pick===0?.8:.25)+j*Math.PI/2;for(let r=5;r<25;r+=2){b(Math.round(Math.cos(a)*r),-46+Math.round(sin(a)*r),2,2,wood);if(pick===0&&j===0)b(Math.round(Math.cos(a)*r+3),-46+Math.round(sin(a)*r+3),4,4,cream)}};o(18,-5,8,5,pale);for(let j=0;j<4;j++)b(13+j*3,-14,1,8,leaf);break
  case 16:for(let j=0;j<11;j++){const u=-24+(j*17)%48,v=-14+(j*7)%15;for(let k=0;k<4;k++)b(u+k,v+k,9-k*2,1,cream);b(u+4,v-4,1,4,ink);b(u+3,v-3,3,2,j%3?'#ffffff':'#ffb1ae')}break
  case 17:o(0,-8,17,9,ink);o(0,-8,16,8,'#e29a4c');o(-13,-14,7,6,ink);o(-13,-14,6,5,'#e29a4c');b(-18,-21,3,4,ink);b(-11,-21,3,4,ink);b(-16,-14,3,1,ink);b(-11,-14,3,1,ink);for(let j=0;j<3;j++)b(-4+j*6,-15,2,6,'#b86d31');line(x+15,y-6,x+22,y-12-Math.round(sin(t*2)*2),'#b86d31',3);break
  case 18:for(let j=0;j<11;j++){b(-24+j*4,-4-j*4,8,4+j*4,j%2?pale:'#b7ab8e');b(-24+j*4,-4-j*4,8,1,cream)};if(pick===0){b(18,-54,5,9,ink);b(19,-53,3,6,gold);o(20,-50,8,7,'#ffd06a40')}break
  case 19:for(let r=0;r<4;r++)for(let q=0;q<6;q++)b(-18+q*6+r,-14+r*4,6,4,(q+r)%2?red:cream);if(pick!==0){b(-6,-15,9,5,wood);o(8,-8,3,2,gold)};for(let j=0;j<7;j++)o(-25+j*8,2-(j%3)*2,2,1,'#ffffff');break
  case 20:for(let j=0;j<40;j++)b(-26+j/3|0,-40+j,52-j/2|0,1,j%7?stone:'#6f6570');o(0,-13,13,14,ink);o(0,-11,11,12,'#26233a');for(let j=0;j<2;j++)if((t+j)%2<1)o(0,-13,5+j*3,1,'#8f88a8');break
  case 21:b(-2,-20,5,20,wood);b(-16,-32,33,14,ink);b(-15,-31,31,12,'#c98d55');for(let j=0;j<12;j++)if(pick<0||j>6)o(-14+(j*13)%29+Math.round(sin(t+j)*3),-31+(j*7)%14,1,1,sin(t*3+j)>-.3?'#f7ff9a':'#9ac945');if(pick>=0)for(let j=0;j<2;j++)b(-10,-28+j*4,20-j*6,1,wood);break
  case 22:for(const u of [-14,14])for(let j=0;j<30;j++)b(u-(9-j/5|0),-j,18-j/3|0,1,j%8?stone:'#b7aba2');o(20,1,12,3,'#283f5466');if(pick===1)for(let j=0;j<4;j++)o(-14,-32-j*4,5-j,2,j%2?pale:stone);break
  case 23:for(let j=0;j<9;j++){b(-22+j,-4-j*4,42-j*2,3,j%2?pale:'#a99f87');b(-22+j,-1-j*4,42-j*2,1,'#6f6570')};if(pick!==1){b(-3,-45,2,9,leaf);for(let j=0;j<4;j++){b(-3-j,-44+j*2,3,1,leaf);b(0,-44+j*2,j+1,1,leaf)}}break
  }
 }
 // A small marker for the open sea, tinted by theme.
 function draw(paintBox,paintOval,a,b,i,done){
  const [top,,deep]=themes[list[i][3]]
  paintOval(a,b,34,18,'#4ec6c9');paintOval(a,b,28,14,'#ffefb5');paintOval(a,b-3,23,10,top)
  for(let j=0;j<4;j++)paintBox(a-15+j*9,b-13-(i+j)%4,4,9,deep)
  paintBox(a-2,b-21,2,17,'#613c39');paintBox(a,b-21,9,6,done?'#ffe385':'#ed6a4f')
 }
 function visit(i,leave){
  const map=land(i),row=list[i],[,,,theme]=row
  const dialog=document.createElement('dialog')
  dialog.id='isle'
  dialog.innerHTML='<canvas></canvas><nav><button>回船上</button><output></output></nav><button class="act">查看</button>'
  document.body.append(dialog);dialog.showModal();Motion.iris()
  const view=dialog.querySelector('canvas'),ctx=view.getContext('2d'),act=dialog.querySelector('.act')
  view.setAttribute('aria-label',row[0]);dialog.querySelector('output').textContent=row[0]+' · '+found(arch.isles)+' / '+count
  let [x,y]=map.dock,course=[],then=null,dx=0,dy=-1,last=performance.now(),frame=0,step=0
  const held=new Set(),front=[map.mark[0],map.mark[1]+1]
  const clear=()=>{held.clear();course=[];then=null}
  function close(next){cancelAnimationFrame(frame);window.removeEventListener('blur',clear);dialog.close();dialog.remove();next()}
  const exit=()=>close(leave)
  window.addEventListener('blur',clear)
  dialog.querySelector('nav button').onclick=exit
  dialog.oncancel=e=>{e.preventDefault();exit()}
  function read(){
   const pick=arch.isles.picks[i]
   close(()=>{
    if(pick>=0)return panel(row[0],row[4]+'\n\n'+row[7+pick],[],['再走走',()=>visit(i,leave)])
    if(s.end>=0)return panel(row[0],row[4]+'\n\n今晚是祭典之夜。等祭典結束，再回來做決定吧。',[],['再走走',()=>visit(i,leave)])
    panel(row[0],row[4],[0,1].map(k=>[row[5+k],()=>{
     if(!save(i,k))return panel(row[0],'這個決定沒有存下來，島上還是原來的樣子。請檢查儲存空間後再試一次。',[],['再走走',()=>visit(i,leave)])
     panel(row[0],row[7+k]+'\n\n記入小島札記 '+found(arch.isles)+' / '+count+'　貝幣 +12',[['再走走',()=>visit(i,leave)]],['回船上',leave])
    }]),['先不決定',()=>visit(i,leave)])
   })
  }
  const near=()=>Math.hypot(x-front[0],y-front[1])<1.6
  const press=()=>near()?read():go(front[0],front[1],read)
  function go(u,v,next=null){
   const path=route(map,Math.round(x),Math.round(y),u,v)
   if(!path.length)return next?.()
   held.clear();course=path;then=next
  }
  act.onclick=press
  const keysOf={w:'up',arrowup:'up',s:'down',arrowdown:'down',a:'left',arrowleft:'left',d:'right',arrowright:'right'}
  dialog.onkeydown=e=>{
   const k=e.key.toLowerCase()
   if(keysOf[k]){e.preventDefault();course=[];then=null;held.add(keysOf[k])}
   else if(k==='e'&&!e.repeat){e.preventDefault();press()}
  }
  dialog.onkeyup=e=>held.delete(keysOf[e.key.toLowerCase()])
  view.onpointerdown=e=>{
   const r=view.getBoundingClientRect(),u=Math.round((e.clientX-r.left)/r.width*W-.5),v=Math.round((e.clientY-r.top)/r.height*H-.5)
   if(Math.abs(u-map.mark[0])<=1&&v<=map.mark[1]&&v>=map.mark[1]-3)return go(front[0],front[1],read)
   if(map.walk(u,v))go(u,v,u===map.dock[0]&&v===map.dock[1]?exit:null)
  }
  const [top,low,deep]=themes[theme]
  view.width=W*16;view.height=H*16
  function render(ms){
   frame=requestAnimationFrame(render)
   if(document.hidden){last=ms;return}
   const dt=Math.min(.05,(ms-last)/1000),t=steady.matches||Controls.data.calm?0:ms/1000
   last=ms
   let vx=held.has('right')-held.has('left'),vy=held.has('down')-held.has('up')
   if(course.length){vx=course[0][0]-x;vy=course[0][1]-y}
   const length=Math.hypot(vx,vy)
   step=length?step+dt:0
   if(length){
    dx=Math.sign(Math.round(vx*2));dy=Math.sign(Math.round(vy*2))
    const n=Math.min(course.length?length:9,dt*(course.length?9:6)),u=x+n*vx/length,v=y+n*vy/length
    if(map.walk(Math.round(u),Math.round(y)))x=u
    if(map.walk(Math.round(x),Math.round(v)))y=v
    if(course.length&&Math.hypot(x-course[0][0],y-course[0][1])<.01){
     course.shift()
     if(!course.length&&then){const next=then;then=null;return next()}
    }
   }else if(course.length)course.shift()
   const original=c
   try{
    c=ctx
    box(0,0,W*16,H*16,'#237ea0')
    for(let j=0;j<60;j++)box((j*83+t*3)%(W*16),(j*47)%(H*16),6,1,'#a9f5ee66')
    map.kinds.forEach((kind,k)=>{
     const a=k%W*16,b=Math.floor(k/W)*16
     if(kind==='sea')return
     if(map.kinds[k+W]==='sea')box(a-1,b+14,18,5+Math.round(sin(t*2+k)),'#c9f7fb')
    })
    map.kinds.forEach((kind,k)=>{
     const a=k%W*16,b=Math.floor(k/W)*16,n=(k*37+i*11)%29
     if(kind==='sea')return
     box(a,b,16,16,kind==='shore'?(theme==='rock'?'#b7aba2':'#ffe1a4'):n%4?top:low)
     box(a+n%13,b+(n*3)%14,3,1,kind==='shore'?'#daae77':deep)
    })
    const sprites=[[map.mark[1]+.2,()=>landmark(i,map.mark[0]*16+8,map.mark[1]*16+14,t,arch.isles.picks[i])],[map.dock[1]-.6,()=>{
     const a=map.dock[0]*16+8,b=map.dock[1]*16+22
     for(let j=0;j<5;j++)box(a-6,b-8+j*4,13,3,'#dd9458')
     for(let j=0;j<7;j++)box(a+9+j,b+2+j,27-j*2,1,j?'#b1503d':cream)
     box(a+21,b-22,2,24,wood);for(let j=0;j<16;j++)box(a+24,b-20+j,1+j*.7,1,cream)
    }]]
    for(const [u,v,size,kind] of map.decor)sprites.push([v,()=>{
     const a=u*16+8,b=v*16+14
     if(size==='tall'){
      if(theme==='rock'||theme==='ruin'){oval(a,b-6,7,7,ink);oval(a,b-7,6,6,deep);box(a-3,b-11,4,2,top)}
      else if(theme==='sand'){box(a-1,b-24,3,24,wood);for(const m of [-1,1])for(let j=0;j<9;j++)box(a+m*j,b-26+j*j/9,3,2,leafy(kind))}
      else{seed=1+u*43+v*79;tree(a,b,9,theme==='snow'?0:kind)}
     }else if(theme==='marsh'){for(let j=0;j<3;j++){box(a-5+j*4,b-10-j,1,10,'#3c8052');box(a-6+j*4,b-13-j,3,4,wood)}}
     else if(theme==='rock'||theme==='ruin'){oval(a,b-2,4,2,deep);box(a-2,b-4,3,1,top)}
     else{box(a,b-6,1,6,'#3c8052');oval(a,b-7,2,2,['#ff8a9b','#fff3a1','#b99cf0','#ffffff'][kind])}
    }])
    const px=x*16+8,py=y*16+14
    sprites.push([y+.01,()=>person(px,py,3,length?Math.round(sin(step*19)):0,t,dx,dy)])
    const oldSeed=seed
    sprites.sort((a,b)=>a[0]-b[0]).forEach(([,paint])=>paint())
    seed=oldSeed
    if(arch.isles.picks[i]<0){const a=map.mark[0]*16+8,b=map.mark[1]*16-46+Math.round(sin(t*4)*2);box(a-1,b-8,4,8,'#ee3e34');box(a-1,b+2,4,3,'#ee3e34')}
    box(0,0,W*16,H*16,Almanac.light(s)[1])
   }finally{c=original}
   const label=near()?'查看'+row[0]:'走向地標'
   if(act.textContent!==label)act.textContent=label
  }
  const leafy=kind=>['#4f9e4e','#64ad58','#3f8a5c'][kind%3]
  act.focus({preventScroll:true})
  frame=requestAnimationFrame(render)
 }
 function book(){
  const d=arch.isles,rows=list.flatMap((r,i)=>d.picks[i]<0?[]:['第 '+d.days[i]+' 天 · '+r[0]+' · '+r[5+d.picks[i]]+'\n'+r[7+d.picks[i]]])
  panel('小島札記　'+rows.length+' / '+count,rows.join('\n\n')||'十二座港口之間還有二十四座小島。出海後靠近插著紅旗的小島就能登岸。',[['返回航記',()=>Journey.open()]])
 }
 return {list,names,count,W,H,start,valid,found,act,land,route,draw,visit,book}
})()
if(typeof module!=='undefined')module.exports=Isles
