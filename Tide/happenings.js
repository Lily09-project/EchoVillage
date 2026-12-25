'use strict'
// One happening a day in the harbor. Six of them grow into something else when nobody helps.
const Happenings=(()=>{
 // name, place, story, then options: label, cost, coins, result
 // Costs are energy, wheat, fish, wood, bread or coins, taken from the same pockets as everything else.
 const list=[
  ['倒下的老樹',[128,152],'昨夜的風把老樹吹倒，南邊的大路整條堵住了。',[['鋸開樹幹',{energy:1},8,'路通了。木匠把樹心留下來，說要刻一張新路牌。'],['請大家一起搬',{bread:1},6,'一個麵包換來六雙手。孩子們坐在樹幹上數年輪。']]],
  ['暴漲的溪水',[107,130],'雨後溪水漫過橋面，往農園的人都站在這一頭。',[['堆木頭擋水',{wood:1},10,'水從兩邊繞開了。過橋的人輪流和你擊掌。'],['疏通橋下枯枝',{energy:1},8,'枯枝裡卡著一只小木鞋，物主是隔壁家的孩子。']]],
  ['走失的羊',[118,72],'一隻羊站在松林邊，脖子上的鈴鐺不見了。',[['帶牠回牧場',{energy:1},8,'牧場主人少數了一隻，正急著重數第三遍。'],['拿麥子引牠走',{wheat:1},9,'羊一路跟著你，連過橋都沒停下。']]],
  ['漏水的漁船',[132,213],'船底有條細縫，漁夫正用水瓢一瓢一瓢往外舀。',[['用松木補船',{wood:1},11,'縫補好了。漁夫說這塊板子比原本的還新。'],['幫忙一起舀水',{energy:1},7,'船撐到了退潮。你們在沙灘上把它翻過來曬。']]],
  ['霧裡的求救聲',[145,212],'海面白茫茫一片，有人在霧裡敲著鍋子。',[['在岸邊點火',{wood:1},12,'火光一亮，鍋聲就越來越近。船上是一家三口。'],['大聲數拍子',{energy:1},8,'你喊一聲，對方敲一下。半小時後，船頭碰到了碼頭。']]],
  ['熄滅的燈塔',[181,187],'燈塔今天沒有亮。守燈人說燈油用完了。',[['分一條魚煉油',{fish:1},10,'燈亮了，光裡有一點點魚的味道。'],['爬上去擦鏡片',{energy:1},9,'鏡片一乾淨，剩下的燈油就夠撐到天亮。']]],
  ['改道的貨車',[123,153],'大樹還倒在路上。貨車想繞路，輪子陷進草地裡。',[['推貨車一把',{energy:1},9,'車輪出來了。車夫順手把老樹拖到路邊。'],['墊一塊木頭',{wood:1},10,'輪子壓著木頭滾了出來。車夫分你一袋零錢。']]],
  ['泥濘的田埂',[92,133],'溪水退了，田埂卻成了一條泥路，菜籃滑得到處都是。',[['鋪上麥稈',{wheat:1},10,'踩起來沙沙響。大家說乾脆每年都鋪一次。'],['一籃一籃撿回來',{energy:1},8,'少了一顆南瓜，後來在鴨子窩旁邊找到了。']]],
  ['闖進花圃的羊',[75,154],'那隻羊找到了朋友。現在有三隻羊在樹籬邊吃花。',[['送牠們回家',{energy:1},9,'羊走了，留下一條很漂亮的小徑。'],['用麵包換花',{bread:1},8,'羊選了麵包。園丁決定種一種羊不愛吃的花。']]],
  ['漂散的貨箱',[120,217],'漏水的船沉了一半，貨箱漂得整片淺灘都是。',[['下水撿箱子',{energy:1},10,'十一個箱子，一個都沒少。'],['拿木頭做浮架',{wood:1},11,'箱子排成一列，跟著你慢慢靠岸。']]],
  ['擱淺的旅人',[150,215],'昨夜在霧裡的那艘船擱淺了，旅人們裹著毯子坐在沙灘上。',[['送上麵包',{bread:1},12,'他們說，這是整趟旅程裡最好吃的一餐。'],['煮一鍋魚湯',{fish:1},12,'湯還沒滾，就有人開始講起海上的事。']]],
  ['迷路的夜航船',[176,190],'昨晚沒有燈塔的光，夜航船繞著港口轉了一整夜。',[['領他們進港',{energy:1},10,'船長把航海日誌翻到今天，寫下你的名字。'],['送上新的燈芯',{wood:1},9,'船長說：「下次換我們替你們點燈。」']]],
  ['路過的商人',[139,132],'商人打開箱子，裡面全是別的島上不要的東西。',[['買一只舊羅盤',{coins:6},14,'羅盤殼裡藏著幾枚舊貝幣，比你付的還多。'],['替他介紹客人',{energy:1},8,'生意好得他忘了收攤。']]],
  ['落在草地的星',[208,133],'昨晚掉下來的東西還溫溫的，躺在一圈燒焦的草中間。',[['挖出來送展',{energy:1},12,'博物館替它做了一個小枕頭。'],['留在原地',{},4,'過了幾天，那圈草長得比別處都高。']]],
  ['歇腳的候鳥',[160,72],'湖邊停了上百隻候鳥，其中一隻一直單腳站著。',[['撒一把麥子',{wheat:1},9,'那隻鳥把另一隻腳放了下來，原來只是冷。'],['幫牠們守著',{energy:1},9,'傍晚牠們一起飛走，排成一個歪歪的箭頭。']]],
  ['孩子們的藏寶圖',[133,134],'孩子塞給你一張蠟筆畫的地圖，叉叉畫在老樹旁邊。',[['認真挖挖看',{energy:1},7,'挖到一盒彈珠，還有一張寫著「被你找到了」的紙。'],['再埋一個進去',{bread:1},10,'你埋了麵包。半小時後，全村的孩子都在笑。']]],
  ['雨後的彩虹',[146,131],'彩虹的一端剛好落在噴水池旁，大家都在猜另一端在哪。',[['往海邊追過去',{energy:1},8,'沒追到。不過你成了今天最早看到漁船回來的人。'],['替大家畫下來',{},5,'畫貼在驛站的牆上，少了一個顏色也沒人發現。']]],
  ['靠岸的小鯨魚',[110,218],'一隻小鯨魚停在淺水裡，外海傳來很低很低的叫聲。',[['陪牠等漲潮',{energy:1},11,'潮水一到，牠用尾巴拍了三下水面。'],['餵牠一條魚',{fish:1},11,'牠吃完就有力氣了，朝著叫聲游去。']]],
  ['退潮的沙洲',[110,234],'潮水退得特別遠，海中央露出一條沙路，通往平常看不見的小沙洲。',[['翻開那只舊箱子',{energy:1},14,'箱子裡是一封信：「給趕得上潮水的人。」'],['堆一座沙塔',{},6,'漲潮後，塔尖還露在水面上好一會兒。']]],
  ['旅行樂手',[122,131],'樂手的琴少了一根弦，曲子聽起來老是在等人。',[['分他一塊麵包',{bread:1},9,'他吃完說，少一根弦也沒關係，剛好空一拍給聽眾。'],['跟著打拍子',{},5,'散場時，全廣場的人都記得那個空拍。']]]
 ]
 const count=list.length,quiet=[12,13,14,15,16,17,18,19]
 const start=()=>({last:0,prev:0,seen:Array(count).fill(0)})
 const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max
 function valid(d,day=1e9){
  return !!d&&typeof d==='object'&&Object.keys(d).length===3&&int(d.last,0,day)&&int(d.prev,0,day)&&(d.last?d.prev<d.last:!d.prev)&&
   Array.isArray(d.seen)&&d.seen.length===count&&Array.from(d.seen).every(n=>int(n,0,day))&&
   d.seen.reduce((a,b)=>a+b,0)<=d.last&&(d.last>0)===d.seen.some(Boolean)
 }
 const base=day=>{
  if(!int(day,2,1e9))return -1
  const turn=Math.floor(day/3)
  return day%3===1?(turn*5+Math.floor(turn/6))%6:quiet[(day*5+Math.floor(day/8))%8]
 }
 // Trouble comes on days 4, 7, 10… and is always followed by its consequence unless someone helped.
 function kind(d,day){
  if(day%3===2&&day>4){
   const helped=d.last===day?d.prev:d.last
   if(helped!==day-1)return base(day-1)+6
  }
  return base(day)
 }
 const open=(d,day)=>d.last===day?-1:kind(d,day)
 // The sandbar stays until the day ends, even after its chest was opened.
 const scene=(d,day)=>{const k=kind(d,day);return d.last!==day||k===18?k:-1}
 const things=['wheat','fish','wood']
 function afford(a,b,cost){
  return (cost.energy??0)<=b.energy&&things.every((k,i)=>(cost[k]??0)<=b.bag[i])&&(cost.bread??0)<=b.bread&&(cost.coins??0)<=a.home.coins
 }
 function act(a,b,choice){
  if(b.end!==-1||!valid(a.happenings,b.day)||!int(choice,0,1))return false
  const k=open(a.happenings,b.day)
  if(k<0)return false
  const [,cost,coins]=list[k][3][choice]
  if(!afford(a,b,cost)||a.home.coins-(cost.coins??0)+coins>1e12)return false
  const d=structuredClone(a.happenings)
  d.prev=d.last;d.last=b.day;d.seen[k]++
  b.energy-=cost.energy??0;b.bread-=cost.bread??0
  things.forEach((key,i)=>b.bag[i]-=cost[key]??0)
  a.home.coins+=coins-(cost.coins??0);a.happenings=d
  if(a.ripple)(typeof module==='undefined'?Ripple:require('./ripple.js')).helped(a,b,k,choice)
  return true
 }
 const words={energy:'體力',wheat:'金麥',fish:'銀魚',wood:'松木',bread:'麵包',coins:'貝幣'}
 const price=cost=>Object.entries(cost).map(([k,n])=>words[k]+' '+n).join('、')
 function save(choice){
  const old=[arch.happenings,arch.home.coins,s.energy,s.bread,s.bag.slice(),arch.ripple,arch.townsfolk]
  if(!act(arch,s,choice))return false
  if(commitVoyage()){chime([523,659,784,988]);Harbor.perform('hammer');return true}
  ;[arch.happenings,arch.home.coins,s.energy,s.bread,s.bag,arch.ripple,arch.townsfolk]=old
  refresh();toast('儲存失敗，請再試一次。')
  return false
 }
 function meet(){
  const k=open(arch.happenings,s.day)
  if(k<0)return
  const [name,,text,options]=list[k]
  panel(name,text+(k<6?'\n\n今天不處理的話，明天可能會變成別的麻煩，鄰居也會為此吵架。':''),options.map(([label,cost,coins,result],i)=>{
   const need=price(cost),can=afford(arch,s,cost)
   return [label+(need?' · '+need:''),()=>{
    if(!can)return toast('還缺'+need+'。')
    if(save(i)){const [p,q]=Ripple.pair(s.day,k).map(n=>Townsfolk.people[n].name);panel(name,result+'\n\n貝幣 +'+coins+'\n'+p+'和'+q+'因為這件事變熟了，附近的居民也更信任你。',[['看看鎮上的變化',()=>Annals.open(5)]])}
   }]
  }))
 }
 function book(){
  const d=arch.happenings,rows=list.flatMap((r,i)=>d.seen[i]?[r[0]+(d.seen[i]>1?'　× '+d.seen[i]:'')+'\n'+r[2]]:[])
  panel('港邊見聞　'+rows.length+' / '+count,rows.join('\n\n')||'第二天起，港口每天都會發生一件小事。',[['返回航記',()=>Journey.open()]])
 }
 // Ground that changes while the happening lasts: closed tiles and tiles the tide uncovers.
 function ground(k){
  const shut=[],extra=[]
  if(k===0||k===6)for(let x=126;x<=130;x++)shut.push([x,150])
  if(k===1)for(let y=129;y<=131;y++)for(let x=98;x<=105;x++)shut.push([x,y])
  if(k===18)for(let y=222;y<=239;y++)for(let x=105;x<=115;x++){
   if(Math.abs(x-110)<=1||Math.hypot((x-110)/5,(y-235)/4)<=1)extra.push([x,y])
  }
  return {shut,extra}
 }
 function draw(k,x,y,t){
  const b=(u,v,w,h,col)=>box(x+u,y+v,w,h,col),o=(u,v,w,h,col)=>oval(x+u,y+v,w,h,col)
  const sheep=(u,v)=>{o(u,v-7,9,6,ink);o(u,v-7,8,5,cream);b(u+6,v-12,6,6,ink);b(u-5,v-2,2,4,ink);b(u+3,v-2,2,4,ink)}
  const crate=(u,v)=>{b(u,v,12,10,ink);b(u+1,v+1,10,8,'#dd9458');b(u+1,v+4,10,1,wood)}
  if(k===0){shadow(x,y-26,38);b(-40,-40,80,11,ink);b(-39,-39,78,9,wood);b(-39,-38,78,2,'#cd7544');o(40,-35,6,6,ink);o(40,-35,5,5,'#ffdb96');for(let j=0;j<4;j++)o(-40-j*5,-38+(j%2)*7,8,6,j%2?'#25745b':'#4f9e4e')}
  else if(k===1){for(let j=0;j<8;j++)b(-28+((j*13+t*26)%52),-20+j*5,9,2,'#c9f7fb');crate(-3,-26)}
  else if(k===2)sheep(0,0)
  else if(k===3||k===9){o(0,-4,20,7,ink);o(0,-6,18,5,'#b1503d');if(k===9){crate(-26,2);crate(14,4)}else for(let j=0;j<3;j++)b(-6+j*5,-15-((t*10+j*4)%9),2,3,'#8fdcea')}
  else if(k===4){for(let j=0;j<5;j++)o(-24+j*12,-8-(j%2)*8,13,5,'#ecfbff90')}
  else if(k===5||k===11){b(-6,-18,13,18,ink);b(-5,-17,11,16,k===5?'#565069':'#ffb54a');b(-8,-22,17,4,wood)}
  else if(k===6){shadow(x,y,18);b(-16,-16,32,12,ink);b(-15,-15,30,10,'#b1503d');o(-10,-2,5,5,ink);o(10,-2,5,5,ink);crate(-9,-25)}
  else if(k===7){for(let j=0;j<5;j++)o(-20+j*10,-2+(j%2)*4,8,3,'#8a5a3b');o(4,-6,5,4,'#ff983d')}
  else if(k===8){sheep(-16,0);sheep(2,-5);sheep(16,3)}
  else if(k===10){for(const u of [-14,0,14]){o(u,-6,7,7,'#8b69c5');o(u,-15,4,4,'#ffcc93')}}
  else if(k===12){shadow(x,y,16);b(-15,-16,30,14,ink);b(-14,-15,28,12,'#7a4a8f');b(-14,-15,28,3,'#ffc855');for(let j=0;j<4;j++)o(-10+j*7,-18,3,3,['#ff7775','#79d8ba','#fff6b1','#58a6e8'][j])}
  else if(k===13){o(0,-4,16,6,'#5b4b43');o(0,-8,8,7,ink);o(0,-8,7,6,'#ffb54a');o(-2,-10,3,2,cream);o(0,-10,14+Math.round(sin(t*3)*2),12,'#ffe57d2e')}
  else if(k===14){for(let j=0;j<7;j++){const u=-26+j*9,v=(j%3)*5;o(u,v-6,4,3,cream);b(u+3,v-11,2,5,cream);b(u+4,v-11,3,1,'#f58c39');b(u,v-3,1,4,ink)}}
  else if(k===15){b(-7,-12,15,11,ink);b(-6,-11,13,9,'#ffe5b4');line(x-4,y-9,x+2,y-5,'#ed4b51');line(x+2,y-9,x-4,y-5,'#ed4b51')}
  else if(k===16){['#ff7775','#ffb54a','#fff6b1','#79d8ba','#58a6e8'].forEach((col,j)=>{for(let q=0;q<=20;q++){const a=Math.PI*q/20;b(Math.round(Math.cos(a)*(46-j*3)),Math.round(-sin(a)*(46-j*3)),3,3,col+'b0')}})}
  else if(k===17){o(0,-8,22,10,ink);o(0,-9,21,9,'#47799b');o(4,-4,15,4,'#cfe6ea');b(-14,-12,2,2,ink);for(let j=0;j<4;j++)b(-3+j*2,-28-((t*9+j*5)%9),2,4,'#c9f7fb');for(let j=0;j<7;j++)b(19+j,-13-j,5,3,'#47799b')}
  else if(k===18)crate(-6,-12)
  else if(k===19){person(x,y,2,0,t);b(4,-12,8,10,ink);b(5,-11,6,8,'#dd9458');for(let j=0;j<2;j++)b(12+j*7,-24-((t*8+j*7)%14),2,5,ink)}
 }
 return {list,count,start,valid,base,kind,open,scene,act,afford,ground,draw,meet,book}
})()
if(typeof module!=='undefined')module.exports=Happenings
