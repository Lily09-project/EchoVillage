'use strict'
// Eleven islands that can be walked, each with one way of moving that no other island has, and a small sea trade between them.
const Shores=(()=>{
 const W=60,H=44,split=t=>t.split(' ')
 const names=split('回聲港 霧笛礁 松脂島 珊瑚灣 風箏丘 沉鐘城 白鹽港 紅帆埠 琥珀林 月鯨海 極光臺 無名驛')
 const goods=split('麥香餅 霧燈油 松脂塊 貝殼鈕扣 彩紙鳶 古銅鈴 鹽花 紅帆布 琥珀 月光珠 極光玻璃 無名郵票')
 const worth=[12,18,16,22,20,34,15,28,46,52,60,40],holds=[12,20,32,48,72],stock=10
 const job=(a,i,b)=>(typeof module==='undefined'?Calling:require('./calling.js')).power(a,i,b)
 const pays={mark:8,all:60}
 const start=()=>({found:Array(12).fill(0),hold:Array(12).fill(0),picks:[0,Array(12).fill(0)],deal:[0,Array(12).fill(0)],sold:0})
 const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b
 const row=(a,hi)=>Array.isArray(a)&&a.length===12&&Array.from(a).every(n=>int(n,0,hi))
 const dated=(r,hi,day)=>Array.isArray(r)&&r.length===2&&int(r[0],0,day)&&row(r[1],hi)
 const valid=(d,day=1e9)=>!!d&&typeof d==='object'&&Object.keys(d).length===5&&row(d.found,31)&&d.found[0]===0&&row(d.hold,99)&&
  dated(d.picks,7,day)&&dated(d.deal,stock,day)&&int(d.sold,0,1e9)
 const hash=(a,b,n)=>{let h=Math.imul(a+7,73856093)^Math.imul(b+3,19349663)^Math.imul(n+1,83492791);h=Math.imul(h^h>>>13,1274126177);return (h^h>>>16)>>>0}
 const bits=n=>[0,1,2,3,4].filter(k=>n&1<<k).length
 const done=(d,i)=>d.found[i]===31
 const full=d=>d.hold.reduce((a,b)=>a+b,0)
 const hull=a=>holds[a.seafaring.hull]+job(a,6,1),cost=(a,i,k,day,n=1)=>Math.ceil(n*price(i,k,day)*(1-job(a,11,1)/100))
 const room=(a)=>hull(a)-full(a.shores)
 const today=(r,day)=>r[0]===day?r[1]:Array(12).fill(0)
 // Prices drift every day and rise with distance. One good a day is wanted and pays half as much again.
 const wanted=(i,day)=>{const k=hash(day,i,5)%11;return k>=i?k+1:k}
 function price(i,k,day){
  if(i===k)return Math.round(worth[k]*.7)
  const far=Math.min(Math.abs(i-k),12-Math.abs(i-k))
  return Math.round(worth[k]*(.92+.05*far+(hash(day,i*12+k,9)%31-12)/100)*(wanted(i,day)===k?1.5:1))
 }
 const offer=(i,k,day)=>Math.floor(price(i,k,day)*.92)
 function act(a,base,op,i,k,n=1){
  if(base.end!==-1||!int(i,0,11)||!int(k,0,11)||!int(n,1,72)||!valid(a.shores,base.day))return false
  const d=structuredClone(a.shores)
  let coins=0
  if(op==='mark'){
   if(!i||k>4||d.found[i]&1<<k)return false
   d.found[i]|=1<<k;coins=pays.mark+job(a,12,0)+(done(d,i)?pays.all:0)
  }else if(op==='pick'){
   const list=[...today(d.picks,base.day)]
   if(k>2||list[i]&1<<k||room(a)<1)return false
   list[i]|=1<<k;d.picks=[base.day,list];d.hold[i]+=Math.min(room(a),1+job(a,5,0))
  }else if(op==='buy'){
   const list=[...today(d.deal,base.day)]
   if(i!==k||list[i]+n>stock||room(a)<n)return false
   list[i]+=n;d.deal=[base.day,list];d.hold[k]+=n;coins=-cost(a,i,k,base.day,n)
  }else if(op==='sell'){
   if(d.hold[k]<n||i===k)return false
   d.hold[k]-=n;coins=Math.floor(n*offer(i,k,base.day)*(1+job(a,11,0)/100));d.sold=Math.min(1e9,d.sold+n)
  }else return false
  if(a.home.coins+coins<0||a.home.coins+coins>1e12)return false
  a.shores=d;a.home.coins+=coins
  return true
 }

 // ---- Maps. One character a tile: blank sea, . ground, : sand, _ path, p plaza, = planks, # rock, ~ river, T thicket, i ice,
 // s sandbar, 0 h 1 2 ruins by water level, q quay, and x for the feet of buildings.
 const plan=[null,
  {hint:'整座島埋在霧裡。找到五盞霧燈並點亮，走過的地方才會真的露出來。',verb:'點亮',mark:'霧燈',after:'五盞燈連成一線，霧笛礁的霧退到海面上。'},
  {hint:'四條溪把林子切成好幾段。沿岸有五棵標了紅繩的老松，砍倒就是一座橋。',verb:'砍倒',mark:'紅繩松',after:'五座木橋都通了，伐木寮的燈一路亮到古松下。'},
  {hint:'退潮時沙洲會浮上來，能一路走到外礁。漲潮前記得上岸，不然會被海浪送回來。',verb:'撿起',mark:'珊瑚片',after:'碎珊瑚都接回礁石上，海灣又長出顏色。'},
  {hint:'踩上風口會被氣流送到另一座高臺。風向儀能換風，同一個風口就會通往別處。',verb:'繫上',mark:'紙鳶',after:'五隻紙鳶都上了天，整座山丘跟著響。'},
  {hint:'水閥能改變城裡的水位。退水時走街道，半滿時浮橋升起，滿水時才到得了鐘樓。',verb:'敲響',mark:'沉鐘',after:'五口鐘在水面下一起回應，沉鐘城又有了整點。'},
  {hint:'五座鹽圃各有石板。靠著鹽磚往前走就能推動它，把鹽磚推上每一塊石板。推錯了就重新排好。',verb:'',mark:'鹽圃',after:'五座鹽圃都曬好了，鹽塔白得發亮。'},
  {hint:'碼頭之間只有木筏往返。等木筏靠岸再上去，把五面紅旗都升起來。',verb:'升起',mark:'紅旗',after:'五面紅旗同時升起，渡船又照著班表開。'},
  {hint:'林子太密，路都在樹洞裡。鑽進去，會從同色蘑菇的另一個樹洞出來。',verb:'取下',mark:'琥珀',after:'古樹的五道傷口都補上琥珀，整片林子亮了起來。'},
  {hint:'月鯨會輪流浮上來換氣。踩著牠們的背過海，冒泡就是要下潛了。',verb:'捧起',mark:'月珠',after:'五顆月珠還給了海，小鯨跟著母鯨回來了。'},
  {hint:'冰原很滑，踏上去會一直滑到撞上石頭為止。想好方向，把五片星盤撿回來。',verb:'撿起',mark:'星盤',after:'星盤拼回去的那晚，極光整夜沒有熄。'},
  {hint:'手搖車沿著鐵軌走，轉轍器決定它開往哪一站。五個小站各有一袋還沒送的信。',verb:'收下',mark:'郵袋',after:'五袋信都有了去處，站牌上第一次寫上了名字。'}]
 const talk={溫岑:'霧大的時候別急，先找燈，再找路。',石平:'礁石我都摸熟了，牆的缺口總是一左一右。',稻生:'砍樹前先看它往哪邊倒，紅繩綁的那面朝著溪。',阿杭:'砍一棵，我就補種三棵，你放心砍。',木槿:'松脂沾到手很難洗，可是聞起來像冬天。',
  織夏:'潮水漲上來的前一刻，沙子會先變深。',海青:'最外面那座礁，退潮時跑過去剛剛好。',小沫:'我把漂上來的珊瑚都收著，等它們回家。',梨子:'風向儀轉一下，全島的風都要聽你的！',冬柏:'我都是在中間那座高臺下山，最省力。',雁回:'今天的風很老實，適合放大隻的。',
  墨叔:'鐘不是壞了，是水位不對。',南星:'半滿的時候，擱淺的浮橋就會自己浮起來。',青磚:'退水時記得看東北角，有一間沒人記得的地窖。',晴川:'鹽磚只能推，不能拉。角落是推不出來的。',谷雨:'推壞了沒關係，門口的耙子能把它排回去。',知鹽:'鹽花要在太陽下山前收。',
  小嶼:'木筏自己會來，錯過了就等下一趟。',茉茉:'每座碼頭的木筏去的地方都不一樣，看清楚再上。',紅豆:'旗子升起來的時候，你聽，帆會響。',蕨生:'蘑菇什麼顏色，樹洞就通到哪裡。',棠棠:'我第一次鑽樹洞的時候，在裡面睡著了。',松露:'走不通就換一個洞，林子不會把人關起來。',
  禾音:'聽，牠吸氣的聲音比較長，就是要停久一點。',老湛:'鯨背不滑，但牠不等人。',汐月:'小鯨走丟那晚，月亮掉了五塊在海裡。',子夜:'冰上別急著走，先找能擋住你的石頭。',鹿白:'我在這裡滑倒過四十七次，都有拍下來。',北辰:'極光是星盤的影子，少一片就暗一點。',
  青瓦:'三支轉轍器，一支管一個岔口。',文舟:'最北邊那一站，好久沒有人下車了。',小箋:'郵袋很輕，可是都很重要。'}
 // Three ways to lay out a harbour square: houses (office, shops, story house), landmark, market, and small furniture.
 const squares=[
  [[[20,33],[13,33],[48,33]],[42,33],[35,32],[['lamp',26,34],['lamp',34,35],['bench',24,33],['bed',36,34],['barrel',27,39],['boat',38,38],['lamp',45,37],['lamp',15,37],['bench',50,37],['crate',38,33]]],
  [[[38,33],[46,33],[13,33]],[20,33],[25,32],[['lamp',26,35],['lamp',34,34],['bench',36,33],['bed',24,34],['crate',22,31],['boat',21,38],['lamp',17,37],['lamp',43,37],['bed',49,37],['barrel',33,38]]],
  [[[17,33],[42,33],[49,33]],[23,32],[36,32],[['lamp',27,33],['lamp',33,35],['bed',33,33],['bench',36,34],['barrel',34,39],['boat',24,39],['crate',39,33],['lamp',13,37],['lamp',46,37],['bench',20,37]]]]
 const maps=new Map()
 // Rooms of the salt garden: # rock, B block, P plate. The gap in the lower wall is the way in.
 const yards=[
  ['.......','..B....','....#..','.....P.','...#...','.......'],
  ['..#....','.B...#.','...#...','.#...P.','.....#.','.......'],
  ['.......','.B.#...','....#P.','.P#....','...B...','.......'],
  ['...#...','.B...P.','..#.#..','.P...B.','...#...','.......'],
  ['.P...P.','..#.#..','.B...B.','...#...','.#...#.','.......']]
 const terraces=[[8,17,11,9],[8,5,12,9],[24,4,13,8],[41,5,12,9],[42,17,11,9],[24,15,13,9]]
 const corner=[[14,17],[37,17],[10,7],[26,7],[42,7]]
 function land(i){
  if(maps.has(i))return maps.get(i)
  const kind=Array(W*H).fill(' '),houses=[],trees=[],marks=[],m={i,kind,houses,trees,marks,posts:[],dock:[30,39]}
  const at=(x,y)=>x<0||y<0||x>=W||y>=H?' ':kind[x+W*y],set=(x,y,v)=>{if(x>=0&&y>=0&&x<W&&y<H)kind[x+W*y]=v}
  const rect=(x,y,w,h,v)=>{for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++)set(a,b,v)}
  const ring=(x,y,w,h,v,inner)=>{rect(x,y,w,h,v);if(inner)rect(x+1,y+1,w-2,h-2,inner)}
  const disc=(x,y,r,q,v)=>{for(let b=-q;b<=q;b++)for(let a=-r;a<=r;a++)if((a/(r+.3))**2+(b/(q+.3))**2<=1)set(x+a,y+b,v)}
  const water=[3,7,9,11].includes(i)
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const u=Math.abs((x-29.5)/27)**3,v=Math.abs((y-(water?34:22))/(water?6.6:18.6))**3,n=u+v+.07*Math.sin(x*.7+i)+.06*Math.sin(y*.9+x*.31+i*2)
   if(n<1)set(x,y,n>.8?':':'.')
  }
  // The harbour side is the same shape on every island: a pier, a square, three houses, a market and the landmark.
  rect(29,29,3,12,'_');rect(24,33,13,4,'p');rect(12,35,40,2,'_');rect(29,40,3,4,'=')
  if(water)rect(26,28,9,2,'_')
  const [homes,spot,stall,props]=squares[i%3]
  for(const [x,y] of homes){houses.push([x,y]);rect(x-1,y-1,3,2,'x')}
  m.spot=spot;rect(spot[0]-2,spot[1]-1,5,2,'x')
  m.stall=stall;rect(stall[0]-1,stall[1]-1,3,2,'x')
  m.props=props.filter(([k,x,y])=>'.:p_'.includes(at(x,y)));for(const [,x,y] of m.props)set(x,y,'.:'.includes(at(x,y))?'x':'o')
  const mark=(x,y)=>marks.push([x,y])
  if(i===1){
   for(const [y,gap] of [[24,47],[18,11],[12,45]])for(let x=4;x<56;x++)if((x<gap||x>gap+3)&&at(x,y)!==' ')rect(x,y,1,2,'#')
   for(const [x,y,h] of [[22,20,3],[34,21,3],[38,14,3],[24,14,3],[32,9,3],[20,6,4]])rect(x,y,2,h,'#')
   for(const p of [[14,27],[9,22],[50,16],[12,9],[43,8]])mark(...p)
  }else if(i===2){
   for(const y of [24,19,14,9])for(let x=2;x<58;x++)if(at(x,y)!==' ')rect(x,y,1,2,'~')
   for(let y=3;y<9;y++)for(let x=32;x<34;x++)if(at(x,y)!==' ')set(x,y,'~')
   m.logs=[[44,26,0,-1],[16,21,0,-1],[42,16,0,-1],[18,11,0,-1],[31,7,1,0]]
   for(const [x,y] of m.logs)mark(x,y)
  }else if(i===3){
   const isles=[[12,20],[20,10],[31,7],[42,11],[49,20]]
   const bar=(a,b)=>{const n=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));for(let j=0;j<=n;j++){const x=Math.round(a[0]+(b[0]-a[0])*j/n),y=Math.round(a[1]+(b[1]-a[1])*j/n);for(const [u,v] of [[0,0],[1,0],[0,1],[1,1]])if(at(x+u,y+v)===' ')set(x+u,y+v,'s')}}
   for(const [x,y] of isles){disc(x,y,3,2,':');mark(x,y)}
   set(12,19,'.');bar([14,29],[12,20]);bar([12,20],[20,10]);bar([20,10],[31,7]);bar([31,7],[42,11]);bar([42,11],[49,20]);bar([49,20],[46,29])
  }else if(i===4){
   for(const [x,y,w,h] of terraces){rect(x,y+h,w,1,'x');ring(x,y,w,h,'#','.')}
   m.vents=[[13,29,[13,24],null],[47,29,null,[47,24]],[11,20,[13,12],[26,20]],[17,8,[22,28],[26,9]],[34,9,[30,18],[43,9]],[47,8,[34,6],[47,20]],[50,22,[34,20],[47,12]],[30,22,[30,28],[30,28]]]
   m.vanes=[[34,29],[10,8],[27,17],[45,23]]
   for(const p of [[16,22],[14,8],[30,7],[50,11],[44,20]])mark(...p)
  }else if(i===5){
   ring(11,6,39,21,'#','0')
   for(const [x,y,w,h] of [[18,8,3,2],[27,9,4,2],[20,22,4,2],[35,21,4,2],[36,15,2,3],[33,7,2,3]])rect(x,y,w,h,'#')
   ring(12,16,6,5,'#','.');set(14,20,'.');set(17,18,'.');rect(14,21,1,6,'1');rect(18,18,7,1,'2')
   ring(25,14,9,6,'#','.');set(25,18,'.')
   ring(43,13,6,6,'#','.');set(46,18,'.');rect(46,19,1,8,'h')
   ring(38,7,8,5,'#','0');set(41,11,'0');rect(29,26,3,1,'0')
   m.valves=[[26,28],[15,18],[31,17]]
   for(const p of [[23,11],[13,17],[29,16],[45,15],[43,9]])mark(...p)
  }else if(i===6){
   yards.forEach((g,k)=>{
    const [x,y]=corner[k];ring(x,y,9,8,'#','f');set(x+4,y+7,'f')
    g.forEach((r,b)=>[...r].forEach((v,a)=>{if(v==='#')set(x+1+a,y+1+b,'#')}))
    mark(x+4,y+8)
   })
  }else if(i===7){
   for(const [x,y,w,h] of [[8,20,10,5],[8,8,10,6],[25,4,11,5],[42,8,10,6],[42,20,10,5],[26,15,9,5]])rect(x,y,w,h,'q')
   m.rafts=[[[13,28],[13,25]],[[13,19],[13,14]],[[18,10],[24,7]],[[36,7],[41,10]],[[47,14],[47,19]],[[47,25],[47,28]],[[30,28],[30,20]],[[30,14],[30,9]]]
   for(const [a,b] of m.rafts)for(const [x,y] of [a,b])if(at(x,y)===' ')set(x,y,'=')
   for(const p of [[10,22],[10,10],[31,5],[50,10],[50,22]])mark(...p)
  }else if(i===8){
   for(let y=0;y<28;y++)for(let x=0;x<W;x++)if(at(x,y)!==' ')set(x,y,'T')
   for(const [x,y] of [[11,21],[13,10],[23,15],[31,7],[31,21],[41,13],[48,8],[48,21]])disc(x,y,4,2,'.')
   m.holes=[[[16,30],[9,21]],[[44,30],[39,13]],[[13,20],[21,15]],[[25,14],[11,10]],[[15,9],[46,21]],[[50,20],[29,7]],[[33,6],[46,8]],[[50,7],[29,21]],[[33,20],[43,12]]]
   for(const p of [[13,11],[31,8],[31,22],[48,9],[48,22]])mark(...p)
  }else if(i===9){
   for(const [x,y] of [[30,22],[14,20],[20,10],[38,9],[48,19]]){disc(x,y,3,3,':');disc(x,y,1,1,'.');mark(x,y)}
   m.whales=[[28,26,4,2],[23,21,4,2],[18,20,5,2],[13,15,4,2],[16,13,4,2],[24,9,4,2],[28,8,4,2],[31,9,4,2],[38,13,4,2],[42,14,4,2],[45,15,3,2],[41,20,4,2],[37,21,4,2],[34,22,3,2]]
  }else if(i===10){
   rect(11,6,39,20,'i')
   for(let y=6;y<26;y++)for(let x=11;x<50;x++)if(hash(x,y,m.seed??31)%11===0)set(x,y,'#')
   rect(29,24,3,2,'i')
   for(const p of [[14,9],[31,7],[46,10],[16,21],[45,22]]){set(...p,'i');mark(...p)}
  }else if(i===11){
   for(const [x,y,w,h] of [[5,14,6,5],[15,4,7,4],[38,4,7,4],[49,14,6,5],[27,4,7,4]])rect(x,y,w,h,'q')
   m.lines=[[[30,27],[30,20],[18,20],[18,16],[10,16]],[[30,27],[30,20],[18,20],[18,7]],[[30,27],[30,20],[42,20],[42,7]],[[30,27],[30,20],[42,20],[42,16],[49,16]],[[30,27],[30,7]]]
   m.levers=[[21,29,['左','直','右']],[34,29,['小丘站','山腰站']],[38,29,['雲邊站','海角站']]]
   for(const p of [[7,16],[17,5],[43,5],[52,16],[32,5]])mark(...p)
  }
  // Sand along every coast, then trees where they can never close a path.
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(at(x,y)==='.'&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>at(x+a,y+b)===' '))set(x,y,':')
  const spots=[...marks,...m.vents??[],...(m.vents??[]).flatMap(v=>[v[2],v[3]]).filter(Boolean),...m.vanes??[],...m.valves??[],...(m.holes??[]).flat(),...m.levers??[],...(m.rafts??[]).flat(),m.dock]
  const lush=[0,9,5,8,9,13,17,12,8,12,8,11][i]
  for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){
   if(at(x,y)!=='.'||hash(x,y,i)%lush||spots.some(([a,b])=>Math.abs(a-x)<2&&Math.abs(b-y)<3))continue
   let open=true
   for(let b=-1;b<=1&&open;b++)for(let a=-1;a<=1;a++)if(!'.:'.includes(at(x+a,y+b))){open=false;break}
   if(!open||trees.some(([a,b])=>Math.abs(a-x)<3&&Math.abs(b-y)<2))continue
   trees.push([x,y,hash(y,x,i)%4])
  }
  for(const [x,y] of trees)set(x,y,'x')
  m.at=at
  // Three things to gather a day, always on the harbour side.
  m.gather=day=>{const out=[];for(let n=0;out.length<3&&n<400;n++){const x=6+hash(day,n,i)%48,y=29+hash(n,day,i+3)%9;if('.:'.includes(at(x,y))&&!spots.some(([a,b])=>a===x&&b===y)&&out.every(([a,b])=>Math.abs(a-x)+Math.abs(b-y)>5))out.push([x,y])}return out}
  maps.set(i,m)
  return m
 }
 // ---- Rules of movement. g holds whatever changes while walking about; nothing in it needs saving.
 const tide=16,low=9.5,breath=9,up=6
 const lowTide=t=>t%tide<low
 const awake=(n,t)=>(t+n%3*2.4)%breath<up
 const blocks=k=>yards[k].flatMap((r,b)=>[...r].flatMap((v,a)=>v==='B'?[[corner[k][0]+1+a,corner[k][1]+1+b]]:[]))
 const plates=k=>yards[k].flatMap((r,b)=>[...r].flatMap((v,a)=>v==='P'?[[corner[k][0]+1+a,corner[k][1]+1+b]]:[]))
 const state=(i,found=0)=>({t:0,wind:0,level:0,turn:[1,0,0],salt:yards.map((_,k)=>found&1<<k?plates(k):blocks(k)),raft:Array(8).fill(0),found})
 const solidSalt=(g,x,y)=>g.salt.some(l=>l.some(([a,b])=>a===x&&b===y))
 function walk(m,g,x,y){
  const k=m.at(x,y)
  switch(k){
   case '.':case ':':case '_':case 'p':case '=':case 'q':case 'i':break
   case 'f':return !solidSalt(g,x,y)
   case 's':return lowTide(g.t)
   case '0':return g.level===0
   case 'h':return g.level<2
   case '1':return g.level===1
   case '2':return g.level===2
   case '~':return !!m.logs?.some(([a,b,u,v],n)=>g.found&1<<n&&[1,2].some(j=>a+u*j===x&&b+v*j===y))
   case ' ':return !!m.whales?.some(([a,b,w,h],n)=>awake(n,g.t)&&x>=a&&x<a+w&&y>=b&&y<b+h)
   default:return false
  }
  // A marked pine stands in the way until it is felled.
  return !(m.i===2&&m.marks.some(([a,b],n)=>a===x&&b===y&&!(g.found&1<<n)))
 }
 // Everything besides walking that moves the traveller or changes the way: [x, y, change].
 function jumps(m,g,x,y){
  const near=([a,b])=>Math.abs(a-x)<=1&&Math.abs(b-y)<=1,out=[]
  if(m.vents)for(const v of m.vents){const to=v[2+g.wind];if(near(v)&&to)out.push([...to,{}])}
  if(m.vanes?.some(near))out.push([x,y,{wind:1-g.wind}])
  if(m.valves?.some(near))for(const level of [0,1,2])if(level!==g.level)out.push([x,y,{level}])
  if(m.holes)for(const [a,b] of m.holes){if(near(a))out.push([...b,{}]);if(near(b))out.push([...a,{}])}
  if(m.rafts)for(const [a,b] of m.rafts){if(near(a))out.push([...b,{}]);if(near(b))out.push([...a,{}])}
  if(m.lines){
   if(near([30,28])){const to=m.lines[heading(g.turn)].at(-1);out.push([...to,{}])}
   m.lines.forEach(l=>{if(near(l.at(-1)))out.push([30,28,{}])})
   m.levers.forEach((l,n)=>{if(near(l))for(let v=0;v<l[2].length;v++)if(v!==g.turn[n])out.push([x,y,{turn:g.turn.map((o,j)=>j===n?v:o)}])})
  }
  return out
 }
 const heading=t=>t[0]===1?4:t[0]===0?t[1]:2+t[2]
 // Pushes a block of salt one step if the floor behind it is free.
 function shove(m,g,x,y,dx,dy){
  const k=g.salt.findIndex(l=>l.some(([a,b])=>a===x&&b===y))
  if(k<0||g.found&1<<k||m.at(x+dx,y+dy)!=='f'||solidSalt(g,x+dx,y+dy)||y+dy>corner[k][1]+6)return -1
  const b=g.salt[k].find(([a,b])=>a===x&&b===y);b[0]+=dx;b[1]+=dy
  return k
 }
 const settled=(g,k)=>plates(k).every(([x,y])=>g.salt[k].some(([a,b])=>a===x&&b===y))

 // ---- Pictures.
 const looks=[null,
  {g:['#8fae8c','#86a584','#68896d'],s:['#d5ccb4','#b9ad92'],p:['#cdbd94','#ab9a72'],w:['#3f7690','#336579','#a9cdd6'],r:['#8d8f9a','#6a6c7a','#474857'],roof:['#2f4858','#56748a','#a9c0cc'],tree:0,sky:'#d8e4ea'},
  {g:['#83b86c','#79ae63','#588d4d'],s:['#e6cf9c','#c9ad78'],p:['#d2a873','#ad8354'],w:['#2f93a2','#247a8a','#9be0dc'],r:['#9a8a74','#786a58','#4d4338'],roof:['#5a3a2a','#9a5f3a','#d99a5c'],tree:'pine',sky:''},
  {g:['#aadd80','#9fd374','#74b154'],s:['#ffedbd','#ecd08c'],p:['#f3d79a','#d4b06c'],w:['#33b7c6','#25a0b4','#c2f7f0'],r:['#d9a08c','#b87b70','#7f5054'],roof:['#a8465a','#ec7a7e','#ffc0ae'],tree:'palm',sky:''},
  {g:['#b6dd70','#abd365','#83b448'],s:['#f4dca0','#d9bb78'],p:['#e8c988','#c6a261'],w:['#3a9fbd','#2d88a8','#b7ecf2'],r:['#c2a678','#9d8259','#6b563b'],roof:['#a8662a','#e8a13c','#ffd97a'],tree:0,sky:''},
  {g:['#a6b295','#9ba78a','#76846c'],s:['#cfc9b0','#b0a98f'],p:['#c4bda6','#9d967f'],w:['#2a6f8c','#205b75','#93c8d6'],r:['#9aa39c','#737d7a','#4a5355'],roof:['#2f5a58','#4f8c84','#9ed0bf'],tree:0,sky:''},
  {g:['#eee8d9','#e5decd','#c8bda9'],s:['#fbf6ea','#ddd3bf'],p:['#ddcdae','#b9a684'],w:['#62bccb','#4ea6b8','#dcfaf8'],r:['#f7f4ec','#d5d3d0','#9fa3ab'],roof:['#3f7f98','#74b4c8','#c4ecf0'],tree:'salt',sky:''},
  {g:['#c8bc7c','#bdb171','#998d53'],s:['#eed8a4','#cfb67c'],p:['#d79c74','#a96f4c'],w:['#2f86a8','#246f8e','#a2dbe6'],r:['#a98a78','#82675a','#54403a'],roof:['#7a2430','#c8433a','#ff9a70'],tree:0,sky:''},
  {g:['#dcae5c','#d2a350','#a87a34'],s:['#eed59c','#cfae6e'],p:['#c98f56','#9c6738'],w:['#2f8794','#24707c','#a6dcd8'],r:['#a07850','#7a5836','#4f3722'],roof:['#5c3a1e','#b0702c','#f0b850'],tree:1,sky:''},
  {g:['#7496aa','#6b8da1','#4f7084'],s:['#d2d6de','#aab2c2'],p:['#a9b4c6','#808ca4'],w:['#22457e','#1a3666','#7fa2e0'],r:['#6d7794','#505a78','#333a56'],roof:['#2f3470','#5a62a8','#aab4ec'],tree:'reed',sky:'#0a123c'},
  {g:['#e8f2f6','#deeaf0','#bccfda'],s:['#f8fcfd','#cfdfe6'],p:['#c4d2dc','#96aab8'],w:['#2d5f86','#234d70','#a4d4ea'],r:['#9fb3c6','#7389a0','#475c74'],roof:['#24506a','#3f8a9c','#8fe0d8'],tree:3,sky:'#0c1640'},
  {g:['#b8a9c5','#ae9fbc','#8d7ca0'],s:['#e2d2cc','#c0aca8'],p:['#d6c2ac','#ae9682'],w:['#50608e','#424f78','#b0b8dc'],r:['#8f849c','#6b6079','#443b52'],roof:['#4a3a60','#7a6498','#c4aede'],tree:2,sky:'#e8d8ec'}]
 const hues=split('#ff6f7d #ffc04a #6fd06a #54c4e8 #b98af0 #ff9a4c #f4f0ff #ff8fd0 #4ae0c0')
 function plant(kind,x,y,n){
  if(kind==='pine'){shadow(x,y,9);box(x-2,y-9,5,9,ink);box(x-1,y-9,3,9,wood);for(let k=0;k<3;k++)for(let l=0;l<13;l++){const w=l*.8+3-k;box(x-w-1,y-38+k*10+l,w*2+3,1,ink);box(x-w,y-38+k*10+l,w*2+1,1,l<4?'#7fbf74':l<9?'#3f8a5f':'#286a54')}return}
  if(kind==='palm'){shadow(x,y,9);for(let j=0;j<26;j++)box(x-2+sin(j*.09)*4,y-j,4,1,j%5?'#a8704a':'#7a4a36');const a=x+3,b=y-27;for(const [u,v] of [[-1,.2],[1,.2],[-.8,-.6],[.8,-.6],[0,-1]])for(let j=0;j<14;j++){const h=Math.round(Math.sqrt(14-j));box(a+u*j-1,b+v*j+j*j*.06-h/2,3,h+1,j%4?'#3f9a5c':'#7fd070')}oval(a,b+2,3,2,'#7a4a36');return}
  if(kind==='salt'){shadow(x,y,8);for(const [u,h,w] of [[-5,9,3],[5,12,3],[0,18,4]]){for(let j=0;j<h;j++){const r=Math.min(w,j/2+1);box(x+u-r-1,y-h+j,r*2+3,1,'#9fb2c4');box(x+u-r,y-h+j,r*2+1,1,'#e8f4f8');box(x+u-r,y-h+j,r,1,'#ffffff')}}return}
  if(kind==='reed'){shadow(x,y,8);for(let j=0;j<7;j++){const u=-7+j*2+n%2,h=12+(j*5+n*3)%9;box(x+u,y-h,1,h,'#3c5a78');box(x+u-1,y-h-3,3,5,'#a8bce8')}return}
  tree(x,y,11+n%3,kind===0&&Letters.season()===2?1:kind)
 }
 const tick=t=>Math.round(sin(t))
 // The landmark of an island. With all five marks found it changes for good.
 function landmark(i,x,y,t,on){
  const b=(u,v,w,h,col)=>box(x+u,y+v,w,h,col),o=(u,v,w,h,col)=>oval(x+u,y+v,w,h,col)
  const bulb=(u,v)=>{o(u,v,4,4,'#ffd98a30');b(u-1,v-1,3,3,'#fff3b8')}
  if(i===1){
   beacon(x,y)
   for(const k of [-1,1]){b(k*20-6,-12,13,12,ink);b(k*20-5,-11,11,10,'#8d8f9a');for(let j=0;j<7;j++)b(k*(20+j)-1,-20-j*.6,3,5+j*1.2,j>5?ink:'#e0b45a')}
   if(on)for(const k of [-1,1])for(let j=0;j<46;j++){c.globalAlpha=.34*(1-j/46);box(x+k*(10+j)-(k<0?1:0),y-50-j*.12,1,4+j*.42,'#fff3b8')}
   c.globalAlpha=1
  }else if(i===2){
   shadow(x,y,26);b(-10,-46,21,46,ink);b(-9,-46,19,45,'#8a5a3a');for(let j=0;j<6;j++)b(-8+j*3,-44,1,42,j%2?'#a8744a':'#6a4028')
   for(const [u,v,r] of [[0,-74,24],[-20,-60,16],[20,-62,16]]){o(u,v,r,r-7,ink);o(u-1,v-1,r-1,r-9,'#286a54');o(u-3,v-4,r-5,r-13,'#3f8a5f');o(u-6,v-7,r-12,Math.max(2,r-19),'#7fbf74')}
   b(-22,-42,45,4,ink);b(-21,-42,43,2,'#d99a5c');b(-12,-58,24,17,ink);b(-11,-57,22,15,'#e8b272');for(let j=0;j<8;j++)b(-6-j*1.3,-68+j*1.3,13+j*2.6,2,j%3?'#b1503d':'#e8795a')
   b(-3,-53,7,8,on?'#ffe08a':'#4a5a70');for(let j=0;j<8;j++)b(13,-38+j*5,7,2,wood);if(on)for(const [u,v] of [[-19,-35],[-7,-34],[6,-34],[18,-35],[-26,-54],[26,-56]])bulb(u,v)
  }else if(i===3){
   shadow(x,y,26);const pal=on?['#ff6f8a','#ffb04a','#c878f0','#ffe07a','#5ae0c8']:['#c9bfb4','#b5aaa0','#d6cdc2','#a89d94','#beb4aa']
   for(let j=0;j<11;j++){const u=-26+j*5,h=22+(j*13)%24,q=pal[j%5];b(u-1,-h-1,5,h+2,ink);b(u,-h,3,h,q);for(const k of [-1,1]){const v=-h+7+(j*3)%8;b(u+(k<0?-4:3),v,5,3,ink);b(u+(k<0?-3:3),v+1,3,1,q);b(u+(k<0?-4:5),v-5,3,6,ink);b(u+(k<0?-3:5),v-4,1,5,q)}}
   o(0,-9,13,9,ink);o(0,-9,12,8,'#ffe6d0');for(let j=-4;j<5;j++)line(x,y-2,x+j*3,y-15+Math.abs(j),'#f0a898');if(on){o(0,-7,4,4,'#ffffff');b(-1,-9,2,2,'#ffe07a');for(let j=0;j<5;j++)b(-24+j*12,-46-((t*8+j*9)%22),2,2,'#d9fbff')}
  }else if(i===4){
   Harbor.mill(x,y,t*(on?1.6:.7))
   for(let j=0;j<(on?5:1);j++){const u=(j%2?-1:1)*(26+j*7)+tick(t*1.3+j)*3,v=-66-j*9+tick(t*1.7+j*2)*3,q=hues[j];line(x,y-40,x+u,y+v,'#fff8e0a0');for(let k=0;k<7;k++)b(u-(3-Math.abs(3-k)),v-4+k,(3-Math.abs(3-k))*2+1,1,k%2?q:'#fff6dc');for(let k=0;k<4;k++)b(u-1+tick(t*4+k+j),v+5+k*3,3,2,k%2?q:cream)}
  }else if(i===5){
   shadow(x,y,22);b(-15,-60,31,60,ink);b(-14,-59,29,58,'#9aa39c');for(let j=0;j<9;j++)for(let k=0;k<4;k++)b(-13+k*7+(j%2)*3,-57+j*6.4,6,1,'#737d7a');for(let j=0;j<14;j++)b(-j-3,-76+j,j*2+7,2,j%4?'#4f8c84':'#9ed0bf')
   b(-9,-54,19,18,ink);b(-8,-53,17,16,'#26323f');const w=on?tick(t*3)*2:0;b(-1+w,-52,3,4,'#7a5a2a');for(let j=0;j<8;j++)b(-3-j*.6+w,-48+j,7+j*1.2,1,j>6?'#8a6420':'#e8b84a');b(w,-40,2,2,ink);o(0,-24,8,8,ink);o(0,-24,7,7,cream);line(x,y-24,x+cos(t*.3)*5,y-24+sin(t*.3)*5,ink);line(x,y-24,x,y-29,'#b1503d');b(-5,-11,11,11,ink);b(-4,-10,9,10,wood)
   if(on)for(const r of [15,21]){c.globalAlpha=.5*Math.max(0,sin(t*3));for(const k of [-1,1])for(let j=-4;j<5;j++)b(k*r+k*(4-Math.abs(j))*.7,-45+j,1,1,'#fff3b8');c.globalAlpha=1}
  }else if(i===6){
   shadow(x,y,28);for(let j=0;j<52;j++){const r=4+j*.44;b(-r-1,-52+j,r*2+3,1,ink);b(-r,-52+j,r*2+1,1,j%9>6?'#c4d4e0':on?'#ffffff':'#dfe4e6');b(r*.35,-52+j,r*.65,1,j%9>6?'#a8bccc':'#d8e6ee')}
   for(let j=0;j<5;j++)b(-24+j*12-3,-3-(j%2)*4,7,6,j%2?'#e8f4f8':'#ffffff');b(-1,-64,2,13,wood);b(1,-64,10,6,'#74b4c8')
   if(on)for(let j=0;j<7;j++){const k=(t*1.6+j*1.7)%3;if(k<1){const u=-18+(j*17)%37,v=-8-(j*23)%38;b(u-2,v,5,1,'#fff7c0');b(u,v-2,1,5,'#fff7c0')}}
  }else if(i===7){
   Seafaring.ship(x,y+2+tick(t*1.5),{hull:4,paint:[0,1,0]},t)
   if(on)for(const k of [-1,1])for(let j=0;j<8;j++){const u=k*(6+j*5),v=-58+j*5;b(u,v,4,4,hues[(j+(k>0?3:0))%6]);b(u,v,4,1,ink)}
  }else if(i===8){
   shadow(x,y,30);b(-13,-44,27,44,ink);b(-12,-44,25,43,'#7a4a28');for(let j=0;j<7;j++)b(-11+j*4,-42,1,40,j%2?'#9c6438':'#5a3418');for(const [u,v,r] of [[0,-72,28],[-24,-56,17],[24,-58,18]]){o(u,v,r,r-9,ink);o(u-1,v-1,r-1,r-11,'#a8601c');o(u-3,v-4,r-5,r-15,'#e0962c');o(u-7,v-8,Math.max(3,r-13),Math.max(2,r-21),'#ffd468')}
   for(const [k,[u,v]] of [[-6,-34],[4,-28],[-3,-19],[7,-40],[-8,-10]].entries()){o(u,v,3,4,ink);o(u,v,2,3,on?'#ffb02c':'#3c2416');if(on){c.globalAlpha=.3+.15*sin(t*2+k);o(u,v,7,7,'#ffd468');c.globalAlpha=1}}
  }else if(i===9){
   b(-27,-6,55,8,ink);b(-26,-6,53,4,'#a9b4c6');for(let j=0;j<6;j++){b(-26+j*10,-14,2,9,ink);b(-26+j*10,-14,2,2,'#e8eeff')}b(-26,-12,52,1,'#808ca4');b(10,-28,3,22,ink);b(4,-31,16,6,ink);b(5,-30,14,4,'#c9a24a');b(17,-32,5,8,ink);b(18,-31,3,6,'#8fd0e8')
   const jump=(u,z,q)=>{const k=(t*.35+q)%1,h=sin(Math.PI*k)*26*z;if(h<3)return;o(u-14+k*28,-26-h,11*z,6*z,ink);o(u-14+k*28,-27-h,10*z,5*z,'#4a68a8');o(u-14+k*28,-24-h,7*z,2*z,'#dce6ff');b(u-14+k*28+5*z,-28-h,2,2,'#fff')}
   if(on){jump(-8,1.2,0);jump(14,.7,.35)}
  }else if(i===10){
   shadow(x,y,26);b(-22,-26,45,26,ink);b(-21,-25,43,24,'#c4d2dc');b(-21,-25,43,3,'#ffffff');for(let j=-20;j<=0;j++){const r=Math.round(20*Math.sqrt(1-(j/20)**2));b(-r-1,-26+j,r*2+3,1,ink);b(-r,-26+j,r*2+1,1,j<-14?'#e8f6fa':'#74a8bc')}
   b(-3,-46,7,20,'#1c2c48');line(x,y-32,x+14,y-52,ink,5);line(x+1,y-32,x+13,y-50,'#e8b84a',3);b(-6,-14,13,14,ink);b(-5,-13,11,13,'#3f6a88');for(const k of [-15,13]){b(k,-16,7,7,ink);b(k+1,-15,5,5,on?'#8ff5d8':'#f0c868')}
  }else if(i===11){
   shadow(x,y,32);b(-29,-30,59,30,ink);b(-28,-29,57,28,'#e8d2c0');b(-28,-13,57,12,'#c4a494');for(let j=0;j<11;j++)b(-33+j,-42+j,67-j*2,1,j%4?'#7a6498':'#c4aede');for(let j=0;j<12;j++)b(-33+j*.2,-31+j*0,66,3,ink)
   o(0,-38,8,8,ink);o(0,-38,7,7,cream);line(x,y-38,x,y-43,ink);line(x,y-38,x+4,y-37,'#b1503d');b(-6,-17,13,17,ink);b(-5,-16,11,16,'#6a4a5c');for(const k of [-21,13]){b(k,-22,9,9,ink);b(k+1,-21,7,7,on?'#ffe08a':'#7f8fae')}
   for(let j=0;j<5;j++){const u=-26+j*11;if(Math.abs(u+4)<7)continue;b(u,-10,8,10,ink);b(u+1,-9,6,8,on?hues[j]:'#8d849a');b(u+2,-6,4,1,ink);if(on)b(u+1,-13,6,3,'#fff8e0')}
  }
 }
 // One mark: what is still waiting, or what has already been done.
 function token(i,k,x,y,t,on){
  const b=(u,v,w,h,col)=>box(x+u,y+v,w,h,col),o=(u,v,w,h,col)=>oval(x+u,y+v,w,h,col),up=tick(t*3+k)
  const lift=col=>{shadow(x,y,5);c.globalAlpha=.3+.12*sin(t*3+k);o(0,-9+up,9,9,col);c.globalAlpha=1}
  if(i===1){shadow(x,y,7);b(-2,-22,5,22,ink);b(-1,-22,3,21,'#6a6c7a');b(-6,-2,13,3,ink);b(-6,-35,13,14,ink);b(-5,-34,11,12,on?'#ffe08a':'#4d5a6a');b(-1,-34,2,12,on?'#fffbe0':'#34404f');for(let j=0;j<4;j++)b(-3+j-1,-39+j,9-j*2+j*2,1,'#c8433a');if(on){c.globalAlpha=.18;o(0,-28,20,18,'#ffe9a0');c.globalAlpha=1}}
  else if(i===2){if(on){shadow(x,y,8);o(0,-3,8,5,ink);o(0,-4,7,4,'#8a5a3a');o(0,-5,6,3,'#f3c088');o(0,-5,3,1,'#c98a55')}else{plant('pine',x,y,k);b(-3,-8,7,3,'#e2495f');b(3,-8,2,6,'#e2495f');b(3,-3,2,2,'#ffb0b8')}}
  else if(on)return
  else if(i===3){lift('#ffd0d8');for(const [u,h] of [[-3,7],[0,11],[3,8]]){b(u-1,-3-h+up,3,h,ink);b(u,-2-h+up,1,h-1,hues[k])}}
  else if(i===4){lift('#fff0b0');for(let j=0;j<9;j++){const w=4-Math.abs(4-j);b(-w-1,-19+j+up,w*2+3,1,ink);b(-w,-19+j+up,w*2+1,1,j%2?hues[k]:cream)}for(let j=0;j<3;j++)b(-1+tick(t*4+j),-9+j*3+up,3,2,hues[k])}
  else if(i===5){shadow(x,y,8);b(-9,-24,2,24,ink);b(8,-24,2,24,ink);b(-10,-26,21,3,wood);for(let j=0;j<10;j++)b(-3-j*.6,-22+j,7+j*1.2,1,j>8?'#8a6420':'#d8b04c');b(-1,-12,3,3,ink)}
  else if(i===7){shadow(x,y,5);b(-1,-34,3,34,ink);b(0,-33,1,33,'#c98a55');b(2,-7,6,6,'#c8433a');b(2,-7,6,1,'#ff9a70')}
  else if(i===8){lift('#ffd468');o(0,-9+up,5,6,ink);o(0,-9+up,4,5,'#ffa82c');b(-2,-12+up,2,3,'#fff0b0');b(0,-8+up,2,1,'#8a4a1c')}
  else if(i===9){lift('#e8f0ff');o(0,-9+up,5,5,'#8fa8e0');o(0,-9+up,4,4,'#f8fbff');b(-2,-11+up,2,2,'#ffffff')}
  else if(i===10){lift('#8ff5d8');for(let j=0;j<5;j++){const a=-1.57+j*1.257+t*.6;line(x,y-9+up,x+cos(a)*7,y-9+sin(a)*7+up,'#ffe07a',2)}o(0,-9+up,3,3,'#fffbe0')}
  else if(i===11){shadow(x,y,8);b(-7,-13,15,13,ink);b(-6,-12,13,11,'#c98d55');b(-3,-15,7,4,ink);b(-2,-14,5,2,'#e8b272');b(-3,-8,7,5,'#fff8e0');line(x-3,y-8,x,y-6,'#b1503d');line(x+3,y-8,x,y-6,'#b1503d')}
 }
 function flag(x,y,t,k){box(x-1,y-40,3,40,ink);box(x,y-39,1,39,'#c98a55');for(let j=0;j<16;j++){const v=Math.round(sin(t*5+j*.5+k)*1.4);box(x+2+j,y-38+v,1,11,j>14?ink:'#d4402f');if(j>3&&j<11)box(x+2+j,y-35+v,1,4,cream)}}
 function whale(x,y,t,k,sink){
  // Seen from above the water: a broad back with a small spout.
  c.globalAlpha=1-sink*.8;const w=31,v=sink*6
  oval(x,y+v,w+3,15,'#7fa2e0');oval(x,y+v,w,13,'#24346a');oval(x,y-2+v,w-2,11,'#4a68a8');oval(x-4,y-5+v,w-11,6,'#6a8acc')
  for(const [a,b] of [[-14,-2],[6,-5],[14,1],[-3,3]])oval(x+a,y+b+v,2,1,'#a9c0f0');box(x+w-8,y-3+v,2,2,'#f8fbff')
  for(const d of [-1,1])for(let j=0;j<7;j++)box(x-w-3-j*.8,y+v+d*(j+1)-1,5,2,'#24346a')
  if(!sink&&(t+k)%3<.9)for(let j=0;j<5;j++)box(x+10+(j-2)*2,y-12-j%3*3-((t+k)%3)*8,2,2,'#e8f2ff')
  c.globalAlpha=1
 }
 function raft(x,y){shadow(x,y+3,15);for(let j=0;j<5;j++){box(x-15,y-8+j*4,31,4,ink);box(x-14,y-8+j*4,29,3,j%2?'#c98a55':'#dda066')}for(const u of [-10,8]){box(x+u,y-8,2,19,'#fff2ba')}}
 function cart(x,y,front){if(front){box(x-13,y-9,27,10,ink);box(x-12,y-8,25,7,'#c8433a');box(x-12,y-8,25,2,'#ff9a70');for(const u of [-9,8]){oval(x+u,y+2,4,4,ink);oval(x+u,y+2,2,2,'#c9ccd6')}}else{box(x-13,y-13,27,5,ink);box(x-12,y-12,25,3,'#8a2f2c')}}
 function prop(kind,x,y,i,t){
  const b=(u,v,w,h,col)=>box(x+u,y+v,w,h,col),q=looks[i].roof
  if(kind==='lamp'){shadow(x,y,6);b(-1,-30,3,30,ink);b(0,-29,1,28,'#8f7a5a');b(-5,-37,11,10,ink);b(-4,-36,9,8,'#ffe08a');b(-1,-36,1,8,'#c98a3a');b(-6,-39,13,2,q[1]);b(-3,-2,7,3,ink)}
  else if(kind==='bench'){shadow(x,y,11);b(-12,-13,25,5,ink);b(-11,-12,23,3,'#d99a5c');b(-12,-7,25,5,ink);b(-11,-6,23,3,'#e8b272');for(const u of [-10,8])b(u,-3,3,4,ink)}
  else if(kind==='bed'){b(-13,-7,27,9,ink);b(-12,-6,25,7,'#8a5a3a');b(-12,-6,25,2,'#c98a55');for(let j=0;j<6;j++){const u=-10+j*4,v=-10-(j*5)%4;b(u,v,1,6,'#4f9e4e');oval(x+u,y+v,2,2,hues[(j+i)%9]);b(u,v,1,1,'#fffbe0')}}
  else if(kind==='barrel')for(const [u,h] of [[-7,14],[5,11]]){b(u-5,-h,11,h+1,ink);b(u-4,-h+1,9,h-1,'#a8683a');b(u-4,-h+3,9,1,'#e0c08a');b(u-4,-3,9,1,'#e0c08a');b(u-4,-h+1,9,2,'#c98a55')}
  else if(kind==='crate'){b(-10,-13,14,14,ink);b(-9,-12,12,12,'#c98a55');line(x-8,y-11,x+1,y-2,'#8a5a3a');b(-1,-8,12,9,ink);b(0,-7,10,7,'#e0a868');b(0,-7,10,1,'#ffd9a0');goodsArt(i,x-3,y-16)}
  else if(kind==='boat'){shadow(x,y,18);for(let j=0;j<9;j++)b(-18+j,-8+j,37-j*2,1,j<2?ink:j%3?q[1]:q[2]);b(-15,-9,31,2,ink);b(-13,-8,27,1,'#7a4a36');b(-4,-8,2,3,'#e8b272');b(5,-8,2,3,'#e8b272');line(x+8,y-9,x+20,y-16,'#c98a55')}
 }
 function rail(l){
  for(let j=1;j<l.length;j++){
   const [a,b]=l[j-1],[u,v]=l[j],n=Math.max(Math.abs(u-a),Math.abs(v-b))*4,flat=b===v
   for(let k=0;k<=n;k++){const x=(a+(u-a)*k/n)*16+8,y=(b+(v-b)*k/n)*16+8
    if(k%2===0){if(flat){box(x-1,y-8,3,17,'#6a4a3a');box(x-1,y+9,2,k%8?0:9,'#4a3444')}else{box(x-8,y-1,17,3,'#6a4a3a')}}}
   if(flat){for(const d of [-5,5])box(Math.min(a,u)*16+8,b*16+8+d,Math.abs(u-a)*16+1,2,d<0?'#d8dce6':'#a8aebe')}
   else for(const d of [-5,5])box(a*16+8+d,Math.min(b,v)*16+8,2,Math.abs(v-b)*16+1,d<0?'#d8dce6':'#a8aebe')
  }
 }
 // The still part of a map, drawn once and again whenever something on it changes for good.
 function floorOf(m,g){
  const q=looks[m.i],[top,alt,low]=q.g,grass='.:_pxT'.split('')
  const near=(x,y,set)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>set.includes(m.at(x+a,y+b)))
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const k=m.at(x,y),a=x*16,b=y*16,n=hash(x,y,m.i)%97
   if(k===' '||k==='s'||k==='=')continue
   const edge=(u,v)=>' s='.includes(m.at(x+u,y+v))
   if(k===':'){
    box(a,b,16,16,q.s[0]);if(n%3)box(a+n%12,b+n*7%14,3,1,q.s[1])
    if(edge(0,1))box(a,b+13,16,3,q.s[1]);if(edge(0,-1))box(a,b,16,2,'#ffffff80');if(edge(-1,0))box(a,b,2,16,'#ffffff60');if(edge(1,0))box(a+14,b,2,16,q.s[1])
    // Round the corners so the coast does not look cut from squares.
    for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[1,1]])if(edge(u,0)&&edge(0,v)){const r=u<0?a:a+16,l=v<0?b:b+16;for(const [w,h] of [[7,2],[5,3],[3,5],[2,7]])c.clearRect(u<0?r:r-w,v<0?l:l-h,w,h)}
   }else if(k==='.'||k==='x'||k==='T'){
    box(a,b,16,16,(x>>1)+(y>>1)&1?top:alt);if(n%4===0){box(a+n%11,b+n*5%12,2,3,low);box(a+n%11+2,b+n*5%12+1,1,2,low)}
    if(n%19===3&&k==='.'){const u=a+3+n%8,v=b+4+n%7;box(u,v+2,1,4,low);oval(u,v,2,2,hues[n%9]);box(u,v,1,1,'#fffbe0')}
    for(const [u,v,w,h,c0,d0] of [[0,0,16,2,0,-1],[0,14,16,2,0,1],[0,0,2,16,-1,0],[14,0,2,16,1,0]])if(m.at(x+c0,y+d0)===':')box(a+u,b+v,w,h,q.s[0])
   }else if('_poq'.includes(k)){
    if(k==='q'){box(a,b,16,16,'#c98a55');for(let j=0;j<16;j+=4){box(a,b+j,16,1,'#8a5a3a');box(a,b+j+1,16,1,'#e8b272')}if(edge(0,1)){box(a,b+13,16,3,'#5a3a2c')}for(const [u,v,w,h,c0,d0] of [[0,0,16,1,0,-1],[0,0,1,16,-1,0],[15,0,1,16,1,0]])if(edge(c0,d0))box(a+u,b+v,w,h,ink)}
    else{
     box(a,b,16,16,q.p[0]);for(let j=0;j<16;j+=8){box(a,b+j,16,1,q.p[1]);box(a+((j?4:12)+(y%2)*2)%16,b+j,1,8,q.p[1]);box(a+2,b+j+2,7,1,'#ffffff40')}
     if('po'.includes(k)&&(x+y)%2)box(a+1,b+1,14,14,'#ffffff18')
     for(const [u,v,w,h,c0,d0] of [[0,0,16,2,0,-1],[0,14,16,2,0,1],[0,0,2,16,-1,0],[14,0,2,16,1,0]])if('.:x'.includes(m.at(x+c0,y+d0)))box(a+u,b+v,w,h,q.p[1])
    }
   }else if(k==='#'&&m.i===4){
    // Terraces stand above the meadow: turf on top, bare cliff on the side that faces south.
    const at2=(u,v)=>m.at(x+u,y+v),lip=at2(0,1)!=='#'&&at2(0,-1)!==' '&&(at2(0,-1)==='.'||at2(0,-1)==='#'||at2(0,-1)==='x')&&(at2(-1,0)==='#'||at2(1,0)==='#')&&!(at2(0,1)==='.'&&at2(0,-1)!=='#'&&[1,2,3,4,5,6,7,8].some(j=>m.at(x,y+j)==='#'))
    box(a,b,16,16,'#c6ea84');if(n%3===0)box(a+n%11,b+n*5%12,2,3,'#93c456')
    if(lip){box(a,b+3,16,13,q.r[1]);box(a,b+3,16,2,'#93c456');for(let j=0;j<5;j++)box(a+(n+j*5)%14,b+6+(n+j*3)%8,3,2,j%2?q.r[2]:q.r[0])}
    else{if(!'#.x'.includes(at2(0,-1))||at2(0,-1)==='.'&&at2(0,1)!=='#')box(a,b,16,2,'#e4fbb0');if(at2(-1,0)!=='#'&&at2(1,0)!=='.')box(a,b,2,16,'#e4fbb0');if(at2(1,0)!=='#')box(a+14,b,2,16,'#93c456')}
   }else if(k==='#'){
    const below=m.at(x,y+1),face=below!=='#';box(a,b,16,16,face?q.r[1]:q.r[0]);if(m.at(x,y-1)!=='#')box(a,b,16,face?5:3,m.i===6||m.i===10?'#ffffff':q.g[0])
    for(let j=0;j<4;j++)box(a+(n+j*5)%14,b+5+(n+j*3)%9,3,2,j%2?q.r[2]:q.r[0]);if(face){box(a,b+13,16,3,q.r[2])}
    if(m.at(x-1,y)!=='#')box(a,b,1,16,q.r[2]);if(m.at(x+1,y)!=='#')box(a+15,b,1,16,q.r[2])
   }else if(k==='~'){box(a,b,16,16,'#3f9fb8');if(n%2)box(a+n%9,b+n*3%14,6,1,'#a8ecf0');if(m.at(x,y-1)!=='~')box(a,b,16,3,'#5a4636');if(m.at(x,y+1)!=='~')box(a,b+14,16,2,'#d9f6f2')}
   else if(k==='i'){box(a,b,16,16,(x+y)%2?'#c2e6f4':'#b6deef');box(a+n%8,b+n*3%13,7,1,'#ffffffb0');if(n%5===0)line(a+3,b+12,a+11,b+4,'#ffffff90');for(const [u,v,w,h,c0,d0] of [[0,0,16,2,0,-1],[0,14,16,2,0,1],[0,0,2,16,-1,0],[14,0,2,16,1,0]])if('.:x'.includes(m.at(x+c0,y+d0)))box(a+u,b+v,w,h,'#ffffff')}
   else if(k==='f'){box(a,b,16,16,(x+y)%2?'#e2f1f4':'#d5e8ee');box(a+n%9,b+n*3%13,5,1,'#ffffff');box(a,b+15,16,1,'#b9d2dc')}
   else if('0h12'.includes(k)){
    const wet=g.level>0
    if(k==='h'){box(a,b,16,16,g.level<2?'#b8b49c':'#2f7288');box(a,b,16,1,g.level<2?'#e0dcc4':'#8fd0dc');box(a,b+7,16,1,g.level<2?'#8a866e':'#3f8aa0');box(a+(y%2)*8,b,1,8,g.level<2?'#8a866e':'#3f8aa0')}
    else if(k==='0'||wet){box(a,b,16,16,wet?(g.level===2?'#235f78':'#2f7a92'):(x+y)%2?'#6f8078':'#687971');if(wet){if(n%3===0)box(a+n%9,b+n*3%14,6,1,'#8fd0dc80')}else{box(a,b,16,1,'#5a6a64');box(a+(y%2)*8,b,1,16,'#5a6a64');if(n%11===0)oval(a+7,b+8,4,2,'#4f9a8c')}}
    else box(a,b,16,16,'#4f625c')
    if(k==='1'||k==='2'){const on=g.level===Number(k);if(on){box(a,b+1,16,13,'#8a5a3a');for(let j=0;j<16;j+=4)box(a+j,b+2,3,11,'#e0a868')}else{box(a+2,b+4,12,7,wet?'#1f5468':'#4a4438');box(a+3,b+5,10,1,wet?'#2f6a80':'#6a6250')}}
   }
  }
  // Cliffs of the terraces fall two steps and throw a shadow.
  if(m.i===4)for(const [x,y,w0,h0] of terraces){
   const a=x*16,b=(y+h0)*16,w=w0*16;box(a,b,w,13,q.r[1]);for(let j=0;j<w/4;j++)box(a+(j*37)%(w-3),b+(j*7)%11,3,2,j%2?q.r[2]:q.r[0]);for(let j=0;j<w;j+=22)box(a+j,b-6,1,19,q.r[2]);box(a,b+12,w,2,q.r[2]);box(a,b+14,w,7,'#3a5a2a40')
   for(let v=y+1;v<y+h0-1;v++)for(let u=x+1;u<x+w0-1;u++)if((u>>1)+(v>>1)&1)box(u*16,v*16,16,16,'#ffffff1c');else box(u*16,v*16,16,16,'#ffffff2c')
  }
  // Sandbars, planks and coast foam.
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(m.at(x,y)==='='){const a=x*16,b=y*16;box(a,b,16,16,'#8a5a3a');for(let j=0;j<16;j+=4)box(a,b+j,16,3,j%8?'#d99a5c':'#e8b272');box(a+1,b,1,16,'#6a4028');box(a+14,b,1,16,'#6a4028')}
  if(m.i===2)m.logs.forEach(([x,y,u,v],k)=>{
   if(!(g.found&1<<k))return
   const a=x*16+8,b=y*16+8,e=a+u*46,f=b+v*46,flat=!!u
   for(const [w,col] of [[15,ink],[13,'#8a5a3a'],[7,'#b07a4c'],[2,'#d9a468']])flat?box(a+6,b-w/2,44,w,col):box(a-w/2,f,w,40,col)
   for(let j=0;j<4;j++)flat?box(a+13+j*10,b-6,1,12,'#6a4028'):box(a-6,f+6+j*10,12,1,'#6a4028')
   oval(e,f,5,5,ink);oval(e,f,4,4,'#f3c088');oval(e,f,2,2,'#c98a55')
   if(done(arch.shores,2))for(const d of [-9,8])for(let j=0;j<4;j++)flat?box(a+10+j*11,b+d-5,2,8,'#e8b272'):box(a+d,f+2+j*11,2,8,'#e8b272')
  })
  if(m.i===5&&!g.level)for(let j=0;j<5;j++)box(29*16,26*16+j*3,48,2,'#cfc9b0')
  if(m.lines){for(const l of m.lines)rail(l);for(const [x,y] of [[30,28],...m.lines.map(l=>l.at(-1))])box(x*16-2,y*16+(m.at(x,y)==='q'?0:4),20,3,'#ffe08a')}
  if(m.i===6)yards.forEach((_,k)=>plates(k).forEach(([x,y])=>{box(x*16+1,y*16+1,14,14,'#7f9aa8');box(x*16+2,y*16+2,12,12,'#c4dce4');for(let j=0;j<4;j++){box(x*16+5+j,y*16+5+j,2,2,'#4a90a8');box(x*16+11-j-1,y*16+5+j,2,2,'#4a90a8')}}))
 }
 const fogs=document_=>{const e=document_.createElement('canvas');return [e,e.getContext('2d')]}
 let last=1
 // ---- A walk ashore.
 function open(i,leave=()=>Journey.open(),from=null){
  if(!int(i,1,11)||!Arch.can(arch,i))return false
  const m=land(i),q=looks[i],d=()=>arch.shores,g=state(i,d().found[i]),info=plan[i],[deep,mid,foam]=q.w
  const locals=Tales.people.flatMap((p,id)=>p.island===i?[{id,name:p.name,face:4+id%8}]:[]).slice(0,3)
  const homes=[[28,34],[33,36],[41,36]],period=shift()
  const folks=locals.map((p,n)=>({...p,x:homes[(n+period)%3][0]+n%2,y:homes[(n+period)%3][1]}))
  const site=Deep.sites.findIndex(q=>q.isle===i)
  let safe=[...m.dock],fogged=null
  const rafts=m.rafts?.map((r,n)=>({n,ends:r,at:(n*.37)%1,way:1,rest:n%2*2,busy:false}))
  const spare=m.gather(s.day),slide=new Map()
  const kindOf=(x,y)=>m.at(x,y)
  const claim=(k,api,text)=>{
   const wrong=Sheet.save(()=>act(arch,s,'mark',i,k))
   if(wrong){api.note(wrong);return false}
   g.found=d().found[i];api.redraw();chime()
   const [x,y]=m.marks[k];Motion.burst('spark',x*16+8,y*16-8,12)
   if(done(d(),i)){Motion.burst('spark',m.spot[0]*16+8,m.spot[1]*16-30,24);api.say(names[i]+' · 五處完成',info.after+'\n貝幣 +'+(pays.mark+pays.all)+'　地標也跟著變了，回廣場看看吧。')}
   else api.note(text??info.mark+' '+bits(g.found)+' / 5　貝幣 +'+pays.mark)
   return true
  }
  const stop=(name,verb,x,y,fn,extra={})=>({name,verb,x,y,fn,...extra})
  const talkTo=p=>api=>{
   const more=[]
   if(p.id<24&&Arch.has(arch,i))more.push(['聽聽近況',()=>api.aside(()=>Letters.letter(p.id))])
   api.say(p.name,talk[p.name]+(done(d(),i)?'\n'+info.after:''),more)
  }
  function ashore(){
   const list=[stop('船','搭上',30,41,api=>api.close(leave),{up:16,far:16}),
    stop('島務所','走進',m.houses[0][0],34,api=>api.aside(()=>Letters.port(i)),{up:62}),
    stop('店家街',Arch.has(arch,i)?'逛逛':'看看',m.houses[1][0],34,api=>Arch.has(arch,i)?api.aside(()=>Almanac.walk(i,()=>{})):api.say('店家街','店門都半掩著。先到島務所完成第一次探索，店家就會認得你。'),{up:62}),
    stop('故事屋','走進',m.houses[2][0],34,api=>api.aside(()=>Seafaring.isle(i)),{up:62}),
    stop('市集','逛逛',m.stall[0],m.stall[1]+1,()=>market(i),{up:40}),
    ...(site<0?[]:[stop('潛水點','從這裡下潛 · ',32,40,api=>api.close(()=>Deep.open(site,()=>open(i,leave,[31,40]))),{up:14})]),
    stop('釣點','下竿 · ',28,41,api=>api.aside(()=>Seafaring.cast(i)),{up:14}),
    stop(names[i]+'地標','欣賞',m.spot[0],m.spot[1]+1,api=>api.say(names[i]+' · '+bits(g.found)+' / 5',done(d(),i)?info.after:info.hint),{up:84,tall:5}),
    ...folks.map(p=>({...stop(p.name,'問候',p.x,p.y,talkTo(p),{up:32}),person:true}))]
   const got=today(d().picks,s.day)[i]
   spare.forEach(([x,y],k)=>{if(!(got&1<<k))list.push(stop(goods[i],'採集',x,y,api=>{
    if(room(arch)<1)return api.note('貨艙滿了，先到市集賣掉一些。')
    api.perform('reap',()=>{const old=d().hold[i],wrong=Sheet.save(()=>act(arch,s,'pick',i,k));api.note(wrong||goods[i]+' +'+(d().hold[i]-old)+'　貨艙 '+full(d())+' / '+hull(arch))})
   },{up:18,far:8}))})
   return list
  }
  function puzzle(){
   const list=[]
   m.marks.forEach(([x,y],k)=>{
    if(i===6){if(!(g.found&1<<k))list.push(stop('第 '+(k+1)+' 座鹽圃','重排 ',x,y,api=>{g.salt[k]=blocks(k);Sound.work('swish');api.note('鹽磚排回原位了。')},{up:20}));return}
    if(!(g.found&1<<k)&&info.verb)list.push(stop(info.mark,info.verb,x,y,api=>{
     const act2={2:'chop',7:'cheer',5:'hammer'}[i]
     if(act2)api.perform(act2,()=>claim(k,api));else claim(k,api)
    },{up:i===2?44:30,far:i===1?6:12}))
   })
   if(m.vents)for(const v of m.vents){const to=v[2+g.wind];list.push(stop('風口',to?'乘上':'等風 · ',v[0],v[1],api=>{
    if(!to)return api.note('現在的風吹不起來，先轉動風向儀。')
    Sound.work('swish');Motion.burst('leaf',v[0]*16+8,v[1]*16+8,10);api.put(v[0],v[1]);api.ride([to],{speed:11,arc:46,then:()=>Motion.burst('dust',to[0]*16+8,to[1]*16+14,6)})
   },{up:20,far:9,wide:1.3}))}
   for(const [x,y] of m.vanes??[])list.push(stop('風向儀','轉動',x,y,api=>{g.wind=1-g.wind;Sound.work('wood');api.note(g.wind?'風轉成東風，風口通往另一邊了。':'風轉回南風。')},{up:32}))
   for(const [x,y] of m.valves??[])list.push(stop('水閥','轉動',x,y,api=>api.say('水閥','現在的水位：'+['退水，街道露出來了','半滿，西邊的浮橋浮起來了','滿水，通往鐘樓的浮橋浮起來了'][g.level],[0,1,2].filter(l=>l!==g.level).map(l=>[['退水','半滿','滿水'][l],()=>{g.level=l;Sound.work('water');api.redraw();api.note(['水退了，可以走進舊街。','水升到一半，浮橋起來了。','水滿了，往鐘樓的浮橋起來了。'][l])}]),'先不動'),{up:32}))
   for(const [n,[a,b]] of (m.holes??[]).entries())for(const [u,v] of [[a,b],[b,a]])list.push(stop('樹洞','鑽進',u[0],u[1],api=>{Motion.iris();Sound.work('swish');api.put(v[0],v[1]);api.p.dx=0;api.p.dy=1;Motion.burst('leaf',v[0]*16+8,v[1]*16,8)},{up:26,far:7,wide:1.3,hue:n}))
   if(rafts)for(const r of rafts)for(const e of [0,1])if(!r.busy&&r.at===e){const [x,y]=r.ends[e],to=r.ends[1-e];list.push(stop('木筏','登上',x,y,api=>{
    r.busy=true;Sound.work('water');api.put(x,y);api.ride([to],{speed:5.5,vehicle:'raft',then:()=>{r.busy=false;r.at=1-e;r.way=e?1:-1;r.rest=3.2}})
   },{up:18,far:9}))}
   if(m.lines){
    const go=(line,api,home)=>{const l=home?[...line].reverse():line;Sound.work('wood');api.put(...l[0]);api.ride(l.slice(1),{speed:12,vehicle:'cart',then:()=>{const end=home?[30,28]:l.at(-1);if(home)api.put(...end)}})}
    list.push(stop('手搖車 · '+stations[heading(g.turn)],'搭上',30,28,api=>go(m.lines[heading(g.turn)],api),{up:24}))
    m.lines.forEach((l,n)=>{const [x,y]=l.at(-1);list.push(stop('手搖車 · 回本站','搭上',x,y,api=>go(l,api,true),{up:24}))})
    m.levers.forEach(([x,y,names2],n)=>list.push(stop(['第一岔口','西岔口','東岔口'][n]+' · '+names2[g.turn[n]],'扳動',x,y,()=>{g.turn=g.turn.map((v,j)=>j===n?(v+1)%names2.length:v);Sound.work('wood')},{up:28})))
   }
   return list
  }
  const house=(x,y)=>(ox,oy)=>Stroll.stamp('home'+i,76,72,38,66,()=>cottage(38,66,q.roof))(x*16+8+ox,y*16+13+oy)
  const world={
   id:'shore'+i,name:names[i],w:W,h:H,start:from??m.dock,tune:i,exit:'回船上',leave,
   title:()=>names[i]+'　'+(i===6?'鹽圃':info.mark)+' '+bits(g.found)+' / 5'+(i===3?lowTide(g.t)?'　退潮':'　漲潮':i===4?g.wind?'　東風':'　南風':i===5?'　'+['退水','半滿','滿水'][g.level]:''),
   walk:(x,y)=>walk(m,g,x,y),slick:(x,y)=>i===10&&kindOf(x,y)==='i',foot:(x,y)=>({'=':'bridge',q:'bridge','1':'bridge','2':'bridge',':':'sand',s:'sand','_':'road',p:'road',i:'snow'}[kindOf(x,y)]??(i===10?'snow':'grass')),
   stamp:()=>g.found+'/'+g.level,floor:()=>floorOf(m,g),
   enter(api){if(!g.found&&!from)api.say(names[i],info.hint+'\n五處都完成，島上的地標會永遠改變。')},
   back(ox,oy,t,w,h){
    box(0,0,w,h,deep);const a0=-((ox%64)+64)%64,b0=-((oy%32)+32)%32
    for(let b=b0;b<h;b+=32)for(let a=a0;a<w;a+=64){const n=hash((a+ox)>>6,(b+oy)>>5,1)%50;box(a+n+Math.round(sin(t*.8+n)*3),b+n%28,14,1,mid);box(a+(n*3)%60,b+(n*7)%30,8,1,foam+'60')}
   },
   under(ox,oy,t,w,h){
    const x0=Math.max(0,ox>>4),x1=Math.min(W-1,ox+w>>4),y0=Math.max(0,oy>>4),y1=Math.min(H-1,oy+h>>4),lowT=lowTide(g.t)
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
     const k=m.at(x,y),a=x*16-ox,b=y*16-oy
     if(k==='s'){if(lowT){const wet=g.t%tide>low-2.2;box(a,b,16,16,wet?'#d8c08a':q.s[0]);if(hash(x,y,3)%3===0)box(a+4,b+7,4,1,q.s[1])}else{box(a,b,16,16,'#6fd6d8');box(a+(hash(x,y,4)%8),b+6+Math.round(sin(t*2+x)*2),7,1,'#e8fffa')}}
     if((k===' '||k==='s'&&!lowT)&&!' s'.includes(m.at(x,y-1))){const v=1+Math.round(sin(t*1.8+x*.8)*1.4);box(a,b,16,3+v,foam+'c0');box(a,b,16,1,'#ffffff')}
     if(k===' '){if(!' s='.includes(m.at(x-1,y)))box(a,b,2+Math.round(sin(t*1.8+y)+1),16,foam+'80');if(!' s='.includes(m.at(x+1,y)))box(a+13-Math.round(sin(t*1.8+y)+1),b,3,16,foam+'80');if(!' s='.includes(m.at(x,y+1)))box(a,b+13,16,3,foam+'70')}
    }
    if(m.whales)m.whales.forEach(([x,y,wd,hg],n)=>{const u=(g.t+n%3*2.4)%breath,cx=(x+wd/2)*16-ox,cy=(y+hg/2)*16-oy;if(cx<-60||cx>w+60||cy<-40||cy>h+40)return
     if(u<up){whale(cx,cy,t,n,0);if(u>up-1.6)for(let j=0;j<6;j++)box(cx-26+j*10,cy-6-((g.t*20+j*7)%14),3,3,'#e8f2ff')}else if(u>breath-1||u<up+.7){whale(cx,cy,t,n,.7)}else{c.globalAlpha=.25;oval(cx,cy+6,26,9,'#4a68a8');c.globalAlpha=1}})
   },
   sprites(t){
    const list=[]
    for(const [x,y] of m.houses)list.push([y+.4,(ox,oy)=>house(x,y)(-ox,-oy),x])
    list.push([m.spot[1]+.6,(ox,oy)=>landmark(i,m.spot[0]*16+8-ox,m.spot[1]*16+14-oy,t,done(d(),i)),m.spot[0]])
    list.push([m.stall[1]+.5,(ox,oy)=>stallAt(m.stall[0]*16+8-ox,m.stall[1]*16+14-oy,i),m.stall[0]])
    for(const [x,y,n] of m.trees)list.push([y+.3,(ox,oy)=>Stroll.stamp('tree'+i+'/'+n+Letters.season(),56,64,28,58,()=>{seed=77+n*991+i*37;plant(q.tree,28,58,n)})(x*16+8-ox,y*16+14-oy),x])
    for(const [kind,x,y] of m.props)list.push([y+.1,(ox,oy)=>prop(kind,x*16+8-ox,y*16+13-oy,i,t),x])
    m.marks.forEach(([x,y],k)=>{
     const on=!!(g.found&1<<k)
     if(i===6){list.push([y+.1,(ox,oy)=>{const a=x*16+22-ox,b=y*16+8-oy;box(a-1,b-18,3,18,ink);box(a-6,b-24,13,9,ink);box(a-5,b-23,11,7,on?'#7fd070':'#e8f4f8');if(on){line(a-3,b-20,a-1,b-18,'#fff',2);line(a-1,b-18,a+3,b-22,'#fff',2)}else for(let j=0;j<3;j++)box(a-3+j*3,b-21,1,4,'#74a8bc')},x]);return}
     if(i===7&&on){list.push([y+.2,(ox,oy)=>flag(x*16+8-ox,y*16+13-oy,t,k),x]);return}
     list.push([y+.2,(ox,oy)=>token(i,k,x*16+8-ox,y*16+13-oy,t,on),x])
    })
    folks.forEach((p,n)=>list.push([p.y,(ox,oy)=>person(p.x*16+8-ox,p.y*16+14-oy,p.face,0,t+n,sin(t*.4+n*2)>.6?1:0,1),p.x]))
    const got=today(d().picks,s.day)[i]
    spare.forEach(([x,y],k)=>{if(!(got&1<<k))list.push([y,(ox,oy)=>{const a=x*16+8-ox,b=y*16+12-oy;shadow(a,b,6);goodsArt(i,a,b-5);const v=(t*1.3+k)%2;if(v<.5)box(a+5,b-14,2,2,'#fffbe0')},x])})
    for(const v of m.vents??[])list.push([v[1]-.4,(ox,oy)=>{const a=v[0]*16+8-ox,b=v[1]*16+10-oy,on=!!v[2+g.wind];oval(a,b,11,5,ink);oval(a,b,9,4,on?'#dff6ff':'#9aa08a');if(on)for(let j=0;j<4;j++){const h=(t*26+j*12)%46;c.globalAlpha=1-h/46;for(let r=0;r<9;r++)box(a-8+r*2+sin(h*.2+r)*1,b-h-abs(4-r)*.6,2,1,'#ffffff')}c.globalAlpha=1},v[0]])
    for(const [x,y] of m.vanes??[])list.push([y+.2,(ox,oy)=>{const a=x*16+8-ox,b=y*16+13-oy;shadow(a,b,7);box(a-1,b-26,3,26,ink);const f=g.wind?1:0;if(f){box(a-9,b-29,19,3,'#e2495f');for(let j=0;j<5;j++)box(a+10+j,b-31+j,1,7-j*2>0?7-j*2:1,'#e2495f')}else{box(a,b-37,3,16,'#4f9ed8');for(let j=0;j<4;j++)box(a-2+j,b-39-(j<2?j:3-j),1,3,'#4f9ed8')}oval(a,b-27,2,2,'#ffd15a')},x])
    for(const [x,y] of m.valves??[])list.push([y+.2,(ox,oy)=>{const a=x*16+8-ox,b=y*16+13-oy,r=g.level*1.05;shadow(a,b,8);box(a-4,b-12,9,12,ink);box(a-3,b-11,7,10,'#7f8a86');oval(a,b-19,9,9,ink);oval(a,b-19,8,8,'#d4603f');oval(a,b-19,5,5,'#5a4a4a');for(let j=0;j<3;j++)line(a-cos(r+j*1.05)*7,b-19-sin(r+j*1.05)*7,a+cos(r+j*1.05)*7,b-19+sin(r+j*1.05)*7,'#ff9a70',2);oval(a,b-19,2,2,cream)},x])
    ;(m.holes??[]).forEach((pair,n)=>pair.forEach(([x,y])=>list.push([y-.3,(ox,oy)=>{const a=x*16+8-ox,b=y*16+10-oy;shadow(a,b,13);box(a-12,b-19,25,20,ink);box(a-11,b-19,23,19,'#8a5a34');for(let j=0;j<5;j++)box(a-10+j*5,b-18,1,17,'#6a4024');oval(a,b-20,12,4,ink);oval(a,b-20,11,3,'#c98a4c');oval(a,b-6,7,8,ink);oval(a,b-5,6,7,'#2a1a14');for(const [u,v] of [[-13,0],[12,-1],[9,2]]){box(a+u-1,b+v-3,2,4,cream);oval(a+u,b+v-5,4,2,ink);oval(a+u,b+v-5,3,2,hues[n]);box(a+u-1,b+v-6,1,1,'#fff')}},x])))
    if(rafts)for(const r of rafts)if(!r.busy)list.push([-1,(ox,oy)=>{const [[x,y],[u,v]]=r.ends;raft((x+(u-x)*r.at)*16+8-ox,(y+(v-y)*r.at)*16+10+tick(t*2+r.n)-oy)},undefined])
    if(m.lines&&!Stroll.live?.p.ride){const here=[30,28],p=Stroll.live?.p,near=p&&m.lines.map(l=>l.at(-1)).find(([x,y])=>Math.hypot(p.x-x,p.y-y)<5),[x,y]=near??here;list.push([y-.2,(ox,oy)=>{cart(x*16+8-ox,y*16+2-oy,false);cart(x*16+8-ox,y*16+2-oy,true)},x])}
    if(m.levers)m.levers.forEach(([x,y,o],n)=>list.push([y+.2,(ox,oy)=>{const a=x*16+8-ox,b=y*16+13-oy,v=(g.turn[n]/(o.length-1)-.5)*1.2;shadow(a,b,8);box(a-8,b-5,17,6,ink);box(a-7,b-4,15,4,'#8d849a');line(a,b-5,a+sin(v)*18,b-5-cos(v)*18,ink,4);line(a+1,b-5,a+sin(v)*17+1,b-5-cos(v)*17,'#c9ccd6',2);oval(a+sin(v)*18+1,b-5-cos(v)*18,3,3,['#e2495f','#ffc04a','#54c4e8'][n])},x]))
    if(i===6)g.salt.forEach((l,k)=>l.forEach((p,n)=>{const key=k+'/'+n,o=slide.get(key)??[...p];o[0]+=Math.sign(p[0]-o[0])*Math.min(.16,Math.abs(p[0]-o[0]));o[1]+=Math.sign(p[1]-o[1])*Math.min(.16,Math.abs(p[1]-o[1]));slide.set(key,o)
     const onPlate=plates(k).some(([a,b])=>a===p[0]&&b===p[1]);list.push([p[1]+.1,(ox,oy)=>{const a=Math.round(o[0]*16)-ox,b=Math.round(o[1]*16)-oy;box(a,b-7,16,22,ink);box(a+1,b-6,14,9,onPlate?'#fff6d0':'#ffffff');box(a+1,b+3,14,11,onPlate?'#f0dc98':'#cfe0ea');box(a+1,b+3,14,1,'#a8c0d0');box(a+3,b-4,5,2,'#e4f2f8');if(onPlate)for(const u of [3,11])box(a+u,b+7,2,2,'#e8a83c')},p[0]])}))
    if(i===8)for(const [x,y,n] of wall())list.push([y+.35,(ox,oy)=>Stroll.stamp('wall'+n,56,64,28,58,()=>{seed=313+n*977;tree(28,58,13+n%3,1)})(x*16+8-ox,y*16+15-oy),x])
    return list
   },
   vehicle(kind,a,b,t,front){if(kind==='raft'){if(!front)raft(a,b-4)}else if(kind==='cart')cart(a,b-12,front)},
   stops:()=>[...ashore(),...puzzle()],
   bump(x,y,dx,dy,api){
    if(i!==6)return
    const k=shove(m,g,x,y,dx,dy)
    if(k<0)return
    Sound.work('wood');Motion.burst('dust',x*16+8,y*16+14,4)
    if(settled(g,k)&&!(g.found&1<<k))claim(k,api,'鹽圃 '+(bits(g.found)+1)+' / 5　貝幣 +'+pays.mark)
   },
   tick(dt,api){
    g.t+=dt
    const {p}=api,x=Math.round(p.x),y=Math.round(p.y),k=kindOf(x,y)
    if(rafts)for(const r of rafts){if(r.busy)continue;if(r.rest>0){r.rest-=dt;continue}r.at=Math.max(0,Math.min(1,r.at+r.way*dt*5.5/Math.hypot(r.ends[0][0]-r.ends[1][0],r.ends[0][1]-r.ends[1][1])));if(r.at===0||r.at===1){r.way*=-1;r.rest=3.2}}
    if(p.ride)return
    if(!' s'.includes(k))safe=[x,y]
    else if(!walk(m,g,x,y)){Sound.work('splash');Motion.burst('splash',p.x*16+8,p.y*16+10,14);api.note((i===3?'漲潮了！':i===9?'月鯨下潛了。':'')+'海浪把你送回岸邊。');return api.ride([safe],{speed:8,vehicle:'swim'})}
    if([3,9,10].includes(i))m.marks.forEach(([u,v],n)=>{if(!(g.found&1<<n)&&Math.hypot(p.x-u,p.y-v)<.75)claim(n,api)})
   },
   figure(a,b,p,step,t){
    if(p.ride?.vehicle==='swim'){oval(a,b+2,11,4,foam);Wardrobe.figure(a,b+7,Wardrobe.current(),0,t,p.dx,p.dy,{name:'joy',t:0});box(a-10,b-1,21,10,mid);box(a-10,b-1,21,1,'#ffffff');return}
    Wardrobe.figure(a,p.ride?.vehicle==='cart'?b-14:b,Wardrobe.current(),step,t,p.dx,p.dy,p.act??(p.slide?{name:'dance',t:0}:p.ride?.arc?{name:'joy',t:0}:null))
   },
   over(ox,oy,t,w,h,a,b){
    if(q.sky)box(0,0,w,h,q.sky+(i===9||i===10?'70':'22'))
    if(i===10||i===4&&g.wind)for(let j=0;j<44;j++){const u=(hash(j,1,2)%997+t*(i===10?12:60)-ox*.6)%(w+20),v=(hash(j,2,2)%991+t*(i===10?22:9)-oy*.6)%(h+20);const x=(u+w+20)%(w+20),y=(v+h+20)%(h+20);if(i===10)box(x,y,j%3?1:2,j%3?1:2,'#ffffffd0');else box(x,y,3,1,'#ffffff80')}
    if(i===10)for(let k=0;k<3;k++)for(let x=0;x<w;x+=4){const y=8+k*9+sin(x*.02+t*.5+k*2)*9-oy*.02;c.globalAlpha=(done(d(),i)?.34:.13)*(.6+.4*sin(x*.03+t*.7+k));box(x,y,4,done(d(),i)?44:26,['#5af0b0','#6ad0f0','#c88af0'][k])}
    c.globalAlpha=1
    if(i===9||i===10){const glow=(x,y,r)=>{for(const [k,o] of [[1,'22'],[.66,'2a'],[.36,'3c']])oval(x*16+8-ox,y-oy,Math.round(r*k),Math.round(r*k*.8),'#ffd98a'+o)};for(const [kind,x,y] of m.props)if(kind==='lamp')glow(x,y*16-18,34);for(const [x,y] of m.houses){glow(x-1,y*16,18);glow(x+1,y*16,18)}glow(m.stall[0],m.stall[1]*16-8,26)}
    if(i===9){const x=Math.round(w*.8);oval(x,34,17,17,'#fff2c022');oval(x,34,13,13,'#fff6d8');oval(x-4,31,4,3,'#e8dcb8')}
    if(i===8&&done(d(),i))for(let j=0;j<18;j++){const x=((hash(j,3,1)%900-ox*.8+sin(t*.6+j)*14)%w+w)%w,y=((hash(j,4,1)%700-oy*.8+sin(t*.8+j*2)*10)%h+h)%h;if(sin(t*2+j)>-.3){oval(x,y,3,3,'#ffd46838');box(x,y,1,1,'#fff6c0')}}
    if(i===1){
     // Fog with a hole around the traveller and every lit lamp.
     fogged??=fogs(document);const [e,f]=fogged;if(e.width!==w||e.height!==h){e.width=w;e.height=h}
     f.globalCompositeOperation='source-over';f.clearRect(0,0,w,h);const all=done(d(),i);f.fillStyle=all?'#dce8ee2c':'#c3d2dadc';f.fillRect(0,0,w,h)
     if(!all){for(let j=0;j<9;j++){f.fillStyle='#e8f0f43c';const x=((j*173+t*9)%(w+240))-120,y=(j*97)%h;f.beginPath();f.ellipse(x,y,110,22,0,0,7);f.fill()}
      f.globalCompositeOperation='destination-out';const hole=(x,y,r)=>{const v=f.createRadialGradient(x,y,r*.35,x,y,r);v.addColorStop(0,'#000');v.addColorStop(1,'#0000');f.fillStyle=v;f.fillRect(x-r,y-r,r*2,r*2)}
      hole(a,b-8,86);m.marks.forEach(([x,y],k)=>{if(g.found&1<<k)hole(x*16+8-ox,y*16-oy,150);else hole(x*16+8-ox,y*16-20-oy,16)});hole(30*16-ox,35*16-oy,190)}
     c.drawImage(e,0,0)
    }
   }
  }
  let ring=null
  const wall=()=>ring??=(()=>{const out=[];for(let y=1;y<28;y++)for(let x=1;x<W-1;x++)if(m.at(x,y)==='T'&&(x+y*2)%3===0)out.push([x,y,hash(x,y,8)%4]);return out})()
  last=i
  Stroll.open(world)
  return true
 }
 const stations=split('小丘站 山腰站 雲邊站 海角站 北望站')
 function stallAt(x,y,i){
  shadow(x,y,24);const q=looks[i].roof;box(x-22,y-12,45,13,ink);box(x-21,y-11,43,11,'#c98a55');box(x-21,y-11,43,2,'#f3c088');for(const u of [-21,19])box(x+u,y-34,3,24,wood)
  for(let j=0;j<6;j++){box(x-24+j*8,y-39,8,9,ink);box(x-24+j*8,y-39,8,7,j%2?cream:q[1]);oval(x-20+j*8,y-31,3,2,j%2?cream:q[1])}
  for(let j=0;j<4;j++)goodsArt((i+j*3)%12,x-15+j*10,y-15)
 }
 // A small picture for each of the twelve goods, centred a little above the foot.
 function goodsArt(k,x,y){
  const b=(u,v,w,h,col)=>box(x+u,y+v,w,h,col),o=(u,v,w,h,col)=>oval(x+u,y+v,w,h,col)
  switch(k){
  case 0:o(0,0,6,4,ink);o(0,-1,5,3,'#e8a850');b(-3,-2,2,1,'#fff0c0');b(1,-1,2,1,'#fff0c0');break
  case 1:b(-3,-4,7,8,ink);b(-2,-3,5,6,'#a8d8e4');b(-1,-7,3,3,ink);b(0,-6,1,2,'#ffd15a');break
  case 2:o(0,0,5,5,ink);o(0,0,4,4,'#d8862c');b(-2,-2,2,2,'#ffd890');break
  case 3:o(0,0,5,5,ink);o(0,0,4,4,'#ffd8dc');b(-1,-1,1,1,ink);b(1,-1,1,1,ink);b(-1,1,1,1,ink);b(1,1,1,1,ink);break
  case 4:for(let j=0;j<9;j++){const w=4-Math.abs(4-j);b(-w-1,-6+j,w*2+3,1,ink);b(-w,-6+j,w*2+1,1,j<4?'#ff6f7d':'#ffd15a')}b(0,3,1,4,cream);break
  case 5:for(let j=0;j<8;j++)b(-2-j*.5,-5+j,5+j,1,j>6?'#8a6420':'#d8b04c');b(-1,3,3,2,ink);break
  case 6:for(const [u,v] of [[-3,1],[2,1],[0,-3]]){b(u-1,v-1,5,5,ink);b(u,v,3,3,'#ffffff')}break
  case 7:b(-6,-4,13,8,ink);b(-5,-3,11,6,'#c8433a');b(-5,-3,11,1,'#ff9a70');b(-1,-3,2,6,cream);break
  case 8:o(0,0,4,5,ink);o(0,0,3,4,'#ffa82c');b(-1,-3,1,3,'#fff0b0');break
  case 9:o(0,0,5,5,ink);o(0,0,4,4,'#e8f0ff');b(-2,-2,2,2,'#ffffff');break
  case 10:for(let j=0;j<9;j++){const w=j<3?j+1:5-(j-2)*.7;b(-w-1,-5+j,w*2+3,1,ink);b(-w,-5+j,w*2+1,1,j<3?'#8ff5d8':j<6?'#6ad0f0':'#c88af0')}break
  default:b(-5,-5,11,10,ink);b(-4,-4,9,8,'#fff8e0');b(-2,-2,5,4,'#7a6498');for(let j=0;j<4;j++){b(-5+j*3,-6,1,1,cream);b(-5+j*3,5,1,1,cream)}
  }
 }
 // ---- Market: what the island makes, what it wants today, and the hold.
 function market(i){
  Sheet.open({id:'market',title:names[i]+'市集',tabs:['買賣','各島行情'],paint:sh=>{
   const d=arch.shores,cap=hull(arch),hot=wanted(i,s.day)
   if(sh.tab===1){
    sh.el(sh.body,'p','今日各島最想收的貨，賣出價是平常的一點五倍。去過的島才打聽得到。')
    const grid=sh.row('cards');names.forEach((n,k)=>{const ok=k===0||Arch.can(arch,k),w=wanted(k,s.day),e=sh.card(grid,n,ok?'想收 '+goods[w]+'\n收購價 '+offer(k,w,s.day)+' 貝\n特產 '+goods[k]+' '+price(k,k,s.day)+' 貝':'航線還沒開放',()=>{box(0,0,48,36,ok?looks[k]?.g[0]??'#9fce72':'#8fa6b2');if(ok){goodsArt(w,16,20);goodsArt(k,33,20)}});if(k===i)e.classList.add('gold')})
    return
   }
   sh.el(sh.body,'p','貨艙 '+full(d)+' / '+cap+'　貝幣 '+arch.home.coins+'　累計賣出 '+d.sold+' 件')
   const left=stock-today(d.deal,s.day)[i],go=(op,k,n,text)=>sh.act(()=>act(arch,s,op,i,k,n),text)
   const top=sh.row('cards wide'),e=sh.card(top,'特產 · '+goods[i],'每件 '+cost(arch,i,i,s.day)+' 貝　今天還有 '+left+' 件\n船艙裡有 '+d.hold[i]+' 件',()=>{box(0,0,48,36,'#ffe8b0');goodsArt(i,24,20)});e.classList.add('gold')
   for(const n of [1,5,10])sh.button(e,'買 '+n,()=>go('buy',i,n,goods[i]+' +'+n),{off:left<n||room(arch)<n||arch.home.coins<cost(arch,i,i,s.day,n),cls:n===1?'main':''})
   sh.el(sh.body,'h3','賣出 · 今天最想收 '+goods[hot])
   const grid=sh.row('cards')
   goods.forEach((n,k)=>{if(k===i||!d.hold[k])return;const p=offer(i,k,s.day),card=sh.card(grid,n+' × '+d.hold[k],'每件 '+p+' 貝'+(k===hot?'　今天想收':''),()=>{box(0,0,48,36,k===hot?'#ffe08a':'#cfe8f0');goodsArt(k,24,20)});if(k===hot)card.classList.add('gold')
    sh.button(card,'賣 1',()=>go('sell',k,1,goods[k]+' 賣出，貝幣 +'+p),{cls:'main'});if(d.hold[k]>1)sh.button(card,'全賣',()=>{const c0=d.hold[k];go('sell',k,c0,goods[k]+' × '+c0+'，貝幣 +'+c0*p)})})
   if(!grid.children.length)sh.el(sh.body,'p','船艙裡還沒有別座島的貨。買一些帶到遠一點的島，價錢會更好。')
   sh.el(sh.body,'p','在島上散步也能採到特產，每天三處。換大船可以載更多。')
  }})
 }
 return {W,H,names,goods,worth,holds,stock,plan,yards,start,valid,act,price,offer,wanted,full,done,bits,land,state,walk,jumps,shove,settled,blocks,plates,lowTide,awake,tide,breath,open,market,goodsArt,landmark,looks,get last(){return last}}
})()
if(typeof module!=='undefined')module.exports=Shores
