'use strict'
// Diving seen from the side: three seabeds, seventy-two kinds to photograph, fifteen things people lost, and only so much air.
const Deep=(()=>{
 const split=t=>t.split(' ')
 const sites=[
  {name:'珊瑚灣礁盤',isle:3,w:74,h:40,kinds:[0,24],start:[37,3],text:'陽光照得到底，礁石間有幾處氣泡口。',water:['#5fd4d8','#2a9ab4','#15587e'],rock:['#c98a7c','#a5665e','#7a4650']},
  {name:'沉鐘城沉船',isle:5,w:74,h:44,kinds:[24,48],start:[14,3],text:'三層船艙還留著門牌，越往下越暗。',water:['#3f9ab4','#1f5c80','#0c2c4c'],rock:['#7f8f8c','#5f6f70','#414d54']},
  {name:'月鯨海溝',isle:9,w:58,h:66,kinds:[48,72],start:[29,3],text:'海溝一路往下，兩側都是洞窟。最底下聽得見鯨歌。',water:['#2f5aa0','#142c62','#050c24'],rock:['#5c6690','#424a72','#2b3052']}]
 const relics=[
  [['貝殼梳','齒縫裡還卡著一根長髮。織夏說，那是她外婆的顏色。'],['玻璃浮球','漁夫用它找網，它卻自己漂了三十年。'],['小銅鑰匙','能打開的那扇門，早就變成珊瑚了。'],['瓶中樂譜','只有四小節，最後一個音符畫著笑臉。'],['珊瑚戒指','戒圈裡刻著「等退潮」。']],
  [['船長的菸斗','煙斗裡長出一棵很小的海草。'],['停住的懷錶','停在開船前一分鐘。'],['乘客名單','最後一行寫著：全員平安下船。'],['銀色湯匙','背面刻著廚房的編號，和一顆歪掉的星星。'],['船鐘舌','少了它，船鐘才一直沒有響。']],
  [['鯨骨哨','吹起來只有鯨魚聽得見。'],['隕鐵碎片','從天上掉進海裡，又等了很久才被看見。'],['深海燈泡','不插電也會亮，亮的是裡面的小蝦。'],['刻字的石板','上面寫著：再往下就是別人的家了，請小聲。'],['第一封漂流信','收件人寫著「撿到的人」。原來是寫給你的。']]]
 const airs=[45,60,80,105],lights=[62,84,108,140],costs=[[0,120,260,480],[0,90,200,380]],gears=['氣瓶','潛水燈']
 const start=()=>({shots:Array(72).fill(0),relics:[0,0,0],gear:[0,0],dives:0})
 const job=(a,i,b)=>(typeof module==='undefined'?Calling:require('./calling.js')).power(a,i,b)
 const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b
 const row=(a,n,hi)=>Array.isArray(a)&&a.length===n&&Array.from(a).every(v=>int(v,0,hi))
 const valid=d=>!!d&&typeof d==='object'&&Object.keys(d).length===4&&row(d.shots,72,3)&&row(d.relics,3,31)&&row(d.gear,2,3)&&int(d.dives,0,1e9)
 const hash=(a,b,n)=>{let h=Math.imul(a+11,73856093)^Math.imul(b+5,19349663)^Math.imul(n+1,83492791);h=Math.imul(h^h>>>13,1274126177);return (h^h>>>16)>>>0}
 const count=(d,i)=>d.shots.slice(...sites[i].kinds).filter(Boolean).length
 const taken=d=>d.shots.filter(Boolean).length
 const lost=d=>d.relics.reduce((n,v)=>n+v.toString(2).replaceAll('0','').length,0)
 // A first picture pays by rarity, and a sharper one of the same kind pays the difference.
 const fee=(k,stars)=>stars*(3+k%6*2)
 function act(a,base,op,i,k){
  if(base.end!==-1||!valid(a.deep))return false
  const d=structuredClone(a.deep)
  let coins=0
  if(op==='shot'){
   if(!int(i,0,71)||!int(k,1,3)||k<=d.shots[i])return false
   const site=Math.floor(i/24),before=count(d,site)
   coins=fee(i,k)-fee(i,d.shots[i]);d.shots[i]=k
   if(before===23&&count(d,site)===24)coins+=100
  }else if(op==='relic'){
   if(!int(i,0,2)||!int(k,0,4)||d.relics[i]&1<<k)return false
   d.relics[i]|=1<<k;coins=25
  }else if(op==='gear'){
   if(!int(i,0,1)||d.gear[i]>2)return false
   coins=-costs[i][++d.gear[i]]
  }else if(op==='dive')d.dives=Math.min(1e9,d.dives+1)
  else return false
  if(a.home.coins+coins<0||a.home.coins+coins>1e12)return false
  a.deep=d;a.home.coins+=coins
  return true
 }
 // ---- Seabeds. # rock, w planks of the wreck, blank water. The surface is the top three rows.
 const maps=new Map()
 function bed(i){
  if(maps.has(i))return maps.get(i)
  const {w:W,h:H}=sites[i],kind=Array(W*H).fill(' ')
  const set=(x,y,v)=>{if(x>=0&&y>=0&&x<W&&y<H)kind[x+W*y]=v},at=(x,y)=>x<0||y<0||x>=W||y>=H?'#':kind[x+W*y]
  const rect=(x,y,w,h,v)=>{for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++)set(a,b,v)}
  const disc=(x,y,r,q,v)=>{for(let b=-q;b<=q;b++)for(let a=-r;a<=r;a++)if((a/(r+.4))**2+(b/(q+.4))**2<=1)set(x+a,y+b,v)}
  const dig=(...pts)=>{for(let j=1;j<pts.length;j++){const [a,b]=pts[j-1],[u,v]=pts[j],n=Math.max(Math.abs(u-a),Math.abs(v-b));for(let k=0;k<=n;k++)disc(Math.round(a+(u-a)*k/n),Math.round(b+(v-b)*k/n),1,1,' ')}}
  let gems,vents
  if(i===0){
   for(let x=0;x<W;x++){const top=Math.round(27+4*Math.sin(x*.12+1)+2*Math.sin(x*.37));rect(x,top,1,H-top,'#')}
   disc(15,16,7,4,'#');disc(15,18,4,2,' ');dig([15,18],[15,23]);disc(53,14,8,4,'#');dig([44,14],[55,14]);disc(33,21,4,6,'#');dig([28,22],[38,20])
   dig([22,26],[22,33],[12,35]);dig([45,24],[47,33],[60,35]);disc(61,34,3,2,' ');disc(11,35,3,2,' ')
   gems=[[15,18],[55,14],[10,35],[62,34],[33,21]];vents=[[22,33],[47,32],[27,22]]
  }else if(i===1){
   for(let x=0;x<W;x++){const top=Math.round(37+1.6*Math.sin(x*.17)+1.2*Math.sin(x*.41));rect(x,top,1,H-top,'#')}
   // The wreck lies level: three decks, a stern castle and a hole torn in the bow.
   for(let y=18;y<36;y++){const in2=y<24?0:Math.round((y-24)*.7);rect(20+in2,y,38-in2*2+(y<22?4:0),1,'w')}
   rect(22,19,34,4,' ');rect(23,24,31,4,' ');rect(27,29,23,4,' ');rect(52,12,10,7,'w');rect(53,13,8,5,' ')
   for(const [x,y] of [[34,19],[45,19]])rect(x,y,1,3,'w');for(const [x,y] of [[31,24],[42,24]])rect(x,y,1,3,'w');rect(38,29,1,3,'w')
   rect(26,18,3,1,' ');rect(48,23,3,1,' ');rect(25,23,2,1,' ');rect(29,28,3,1,' ');rect(46,28,2,1,' ');rect(54,18,3,1,' ');rect(61,14,1,3,' ')
   rect(30,8,2,10,'w');rect(43,6,2,12,'w');rect(25,11,12,1,'w');rect(38,10,12,1,'w')
   disc(8,33,3,5,'#');dig([12,34],[7,33]);disc(68,30,4,8,'#');dig([64,28],[69,28],[69,33])
   gems=[[57,16],[24,26],[52,21],[44,31],[69,33]];vents=[[36,26],[14,36],[40,20]]
  }else{
   for(let y=0;y<H;y++){const l=Math.round(8+5*Math.sin(y*.13)+3*Math.sin(y*.31)+(y>8?4:-6)),r=Math.round(8+5*Math.sin(y*.11+2)+3*Math.sin(y*.27+1)+(y>8?4:-6));rect(0,y,Math.max(0,l),1,'#');rect(W-Math.max(0,r),y,Math.max(0,r),1,'#')}
   rect(0,H-4,W,4,'#');disc(29,24,6,2,'#');disc(24,42,5,2,'#');disc(35,52,4,2,'#')
   dig([22,18],[6,20]);disc(5,20,3,2,' ');dig([36,30],[51,31]);disc(52,31,3,2,' ');dig([24,38],[8,38],[5,43]);dig([34,46],[50,48],[52,54]);disc(52,55,3,2,' ');disc(29,59,9,3,' ')
   gems=[[4,20],[53,31],[5,43],[52,55],[29,60]];vents=[[29,20],[12,38],[42,47],[24,58]]
  }
  rect(0,0,W,4,' ')
  const m={W,H,kind,at,gems,vents,free:(x,y)=>y>=1&&x>=0&&x<W&&y<H&&at(x,y)===' '}
  // Vents sit on the floor below the point named above.
  m.vents=vents.map(([x,y])=>{while(m.free(x,y+1))y++;return [x,y]})
  const seen=new Uint8Array(W*H),queue=[sites[i].start];seen[queue[0][0]+W*queue[0][1]]=1
  for(let q=0;q<queue.length;q++)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=queue[q][0]+a,y=queue[q][1]+b;if(m.free(x,y)&&!seen[x+W*y]){seen[x+W*y]=1;queue.push([x,y])}}
  m.open=queue
  maps.set(i,m)
  return m
 }
 // Who swims here today. Common kinds stay high up, the rare ones keep to the depths.
 function shoal(i,day){
  const m=bed(i),{kinds:[from],h}=sites[i],out=[]
  for(let n=0;n<90&&out.length<16;n++){
   const k=from+hash(day,n,i*7+1)%24,r=k%6
   if(out.some(f=>f.k===k)||hash(n,day,i+40)%6<r-3)continue
   const lo=5+(h-14)*r/8,hi=lo+(h-12)*.55,list=m.open.filter(([x,y])=>y>=lo&&y<=hi&&m.free(x-1,y)&&m.free(x+1,y))
   if(!list.length)continue
   const [x,y]=list[hash(day,n,i+80)%list.length]
   out.push({k,x,y,hx:x,hy:y,f:n%2?1:-1,dart:0})
  }
  return out
 }
 const stars=far=>far<1.7?3:far<2.7?2:1

 // ---- Pictures.
 function diver(x,y,f,dy,t,moving,gear){
  const suit=Wardrobe.tint(),hair=['#543341','#c27338','#22223a','#eee2bd','#8a4b2c','#e6b655','#b94a48','#5b7fa6','#7fa27a','#d58bb0'][Wardrobe.current()[6]],b=(u,v,w,h,col)=>box(f>0?x+u:x-u-w+1,y+v,w,h,col)
  const kick=Math.round(sin(t*(moving?13:4))*(moving?3:1)),lean=dy*2
  for(const [k,s] of [[0,kick],[1,-kick]]){b(-15,-1+s*.6-lean,7,3,ink);b(-14,s*.6-lean,6,1+k,suit);b(-21,-2+s-lean,7,4,ink);b(-20,-1+s-lean,5,2,'#ffb04a')}
  b(-9,-4,14,8,ink);b(-8,-3,12,6,suit);b(-8,1,12,2,'#00000030');b(-7,-8,11,5,ink);b(-6,-7,9,3,['#c9ccd6','#ffd35d','#6fd06a','#ff9a70'][gear[0]]);b(2,-7,2,3,'#ffffff')
  const arm=moving?Math.round(sin(t*9)*2):1;b(1,2+arm,8,3,ink);b(2,3+arm,6,1,suit);b(8,2+arm,3,3,'#ffcc93')
  b(3,-8+lean,12,12,ink);b(4,-7+lean,10,10,'#ffcc93');b(3,-9+lean,9,4,hair);b(3,-8+lean,3,8,hair);b(8,-5+lean,7,5,ink);b(9,-4+lean,5,3,'#9ff0ff');b(10,-4+lean,1,2,'#ffffff');b(11,1+lean,3,3,ink)
  if(gear[1]){b(12,-10+lean,4,4,ink);b(13,-9+lean,3,2,'#fff3b8')}
 }
 function coral(x,y,k,t){
  const col=split('#ff6f8a #ffb04a #c878f0 #ffe07a #5ae0c8 #ff8a5c')[k%6],s=Math.round(sin(t*1.4+k)*1)
  if(k%5===0)for(let j=0;j<4;j++){const h=12+(k*3+j*5)%10;for(let v=0;v<h;v++)box(x-6+j*4+Math.round(sin(v*.5+t*1.5+j)*1.4),y-v,2,1,v%4?'#3f9a6a':'#7fd08a')}
  else if(k%5===1){for(let j=-3;j<4;j++){const h=11-Math.abs(j)*2;box(x+j*3-1,y-h,3,h,ink);box(x+j*3,y-h+1,1,h-1,col);box(x+j*3-1+s,y-h-2,3,3,col)}}
  else if(k%5===2){oval(x,y-4,8,5,ink);oval(x,y-4,7,4,col);for(let j=0;j<5;j++)box(x-5+j*2,y-6+j%2*2,2,1,'#ffffff70')}
  else if(k%5===3){for(let j=0;j<7;j++)line(x,y,x-9+j*3+s,y-11+Math.abs(j-3),col);oval(x,y,3,2,ink)}
  else{oval(x,y-1,6,3,ink);oval(x,y-2,5,2,'#8f9aa6');box(x-2,y-4,3,1,'#c8d2da')}
 }
 function chest(x,y,t,on){
  shadow(x,y,9);box(x-9,y-11,19,11,ink);box(x-8,y-10,17,9,on?'#6a5a4a':'#b1703d');box(x-8,y-7,17,1,ink);box(x-1,y-8,3,4,on?'#8a8070':'#ffd35d')
  if(!on){c.globalAlpha=.25+.12*sin(t*3);oval(x,y-6,16,13,'#ffe9a0');c.globalAlpha=1;if((t+x)%2<.4)box(x+6,y-15,2,2,'#fffbe0')}
 }
 // One long lived picture of the rock, with the edges lit from above.
 function floorOf(i,m){
  const {rock:[top,mid,low]}=sites[i]
  for(let y=0;y<m.H;y++)for(let x=0;x<m.W;x++){
   const k=m.at(x,y),a=x*16,b=y*16,n=hash(x,y,i)%89
   if(k===' '){
    // Back walls of the wreck and the caves.
    if(i===1&&y>17&&y<36&&x>20&&x<60&&[1,2,3,4].some(j=>m.at(x,y-j)==='w')&&[1,2,3,4,5].some(j=>m.at(x,y+j)==='w')){box(a,b,16,16,'#1c3448');box(a,b+(n%3)*5,16,1,'#27445a');if(x%6===0)box(a+6,b,3,16,'#16293a')}
    continue
   }
   if(k==='w'){box(a,b,16,16,(x>>1)+y&1?'#7a5540':'#6c4a38');box(a,b,16,1,'#a87c58');box(a,b+8,16,1,'#4a3128');box(a+n%14,b+(n%2)*8+1,1,7,'#4a3128');if(n%9===0){box(a+3,b+2,9,5,'#2a4a4a');box(a+4,b+3,4,1,'#5a9a8a')}if(m.at(x,y-1)===' '){box(a,b,16,2,'#c09a72');if(n%4===0)for(let j=0;j<4;j++)box(a+2+j*4,b-2-j%2,2,3,'#4f9a7a')}continue}
   const open=(u,v)=>m.at(x+u,y+v)!=='#',near=open(0,-1)||open(1,0)||open(-1,0)||open(0,1)
   box(a,b,16,16,near?mid:low);for(let j=0;j<3;j++)box(a+(n+j*7)%13,b+(n*3+j*5)%13,4,2,j%2?(near?low:mid):(near?top:low))
   if(open(0,-1)){box(a,b,16,4,i===0?'#ffe6b0':top);box(a,b+4,16,1,low);for(let j=0;j<3;j++)box(a+(n+j*6)%14,b+1,2,1,'#ffffff90')}
   if(open(0,1))box(a,b+13,16,3,'#00000050');if(open(-1,0))box(a,b,2,16,top);if(open(1,0))box(a+14,b,2,16,'#00000040')
  }
  if(i===1){for(const x of [26,33,47])for(const y of [20])if(m.free(x,y)){oval(x*16+8,y*16+8,7,7,'#0c2030');oval(x*16+8,y*16+8,5,5,'#3f7a94');box(x*16+4,y*16+5,3,2,'#a8dce8')}}
  if(i===2){// Bones of an old whale on the floor of the trench.
   const x=29*16,y=62*16;for(let j=0;j<9;j++){const h=34-Math.abs(j-4)*5;for(let v=0;v<h;v++){const u=Math.round(Math.sqrt(v)*3.2);box(x-70+j*16+u-9,y-v,3,1,'#dfe4f2')}}box(x-84,y-6,150,5,'#c4cbe0');oval(x+76,y-12,17,11,'#dfe4f2');oval(x+82,y-14,4,4,'#2b3052')}
 }
 let fog=null
 function open(i,leave=()=>{}){
  if(!int(i,0,2)||!Arch.can(arch,sites[i].isle))return false
  const m=bed(i),info=sites[i],d=()=>arch.deep,max=airs[d().gear[0]]+job(arch,9,0),fishes=shoal(i,s.day),jelly=Array.from({length:4},(_,n)=>{const [x,y]=m.open[hash(s.day,n,i+9)%m.open.length];return {x,y:Math.max(8,y),n,hit:0}})
  const plants=m.open.filter(([x,y])=>y>8&&!m.free(x,y+1)&&hash(x,y,i+3)%3===0).map(([x,y])=>[x,y,hash(y,x,i)%30])
  let air=max,warned=false,flash=0
  Sheet.save(()=>act(arch,s,'dive'))
  const wall=(x,y)=>m.free(Math.round(x),Math.round(y))
  const inside=()=>fishes.map((f,n)=>({name:d().shots[f.k]?Seafaring.fish[f.k]:'沒拍過的影子',verb:'拍下',x:f.x,y:f.y,wide:4.4,person:true,up:16,far:4,fish:n,fn:shoot(f)}))
  const shoot=f=>api=>{
   const n=stars(Math.hypot(api.p.x-f.x,api.p.y-f.y)),old=d().shots[f.k];flash=1;Sound.work('shutter');f.dart=1.6
   if(n<=old)return api.note(Seafaring.fish[f.k]+' '+'★'.repeat(n)+'　相簿裡那張比較好。')
   const before=arch.home.coins,wrong=Sheet.save(()=>act(arch,s,'shot',f.k,n));if(wrong)return api.note(wrong)
   chime();api.note((old?'':'新照片！')+Seafaring.fish[f.k]+' '+'★'.repeat(n)+'　貝幣 +'+(arch.home.coins-before))
  }
  const world={
   id:'deep'+i,name:info.name,w:m.W,h:m.H,start:info.start,tune:info.isle,exit:'回到船上',leave,view:330,tall:430,indoor:true,pace:.86,
   title:()=>'空氣 '+Math.max(0,Math.ceil(air))+'　照片 '+count(d(),i)+' / 24　深 '+Math.max(0,Math.round((Stroll.live?.p.y??3)-3)*2)+' 公尺',
   walk:m.free,foot:()=>'',stamp:()=>0,floor:()=>floorOf(i,m),
   enter(api){if(d().dives<=1)api.say('下潛 · '+info.name,info.text+'\n慢慢靠近，影子才不會溜走，越近照片越清楚。空氣用完前回到水面或氣泡口補氣。',[],'下水')},
   back(ox,oy,t,w,h){
    const [a,b,e]=info.water,deep=m.H*16
    for(let y=0;y<h;y+=6){const k=Math.max(0,Math.min(1,(y+oy)/deep)),two=k<.45;box(0,y,w,6,two?a:b);c.globalAlpha=two?k/.45:(k-.45)/.55;box(0,y,w,6,two?b:e);c.globalAlpha=1}
    if(oy<220)for(let j=0;j<7;j++){c.globalAlpha=.1;const x=j*w/6-ox*.3%80+Math.round(sin(t*.4+j)*12);for(let y=0;y<200-oy;y+=4)box(x+y*.35,y+Math.max(0,48-oy),20+y*.12,4,'#ffffff');c.globalAlpha=1}
    for(let j=0;j<26;j++){const x=((hash(j,1,i)%900-ox*.5)%w+w)%w,y=((hash(j,2,i)%900-oy*.5-t*7)%h+h)%h;box(x,y,1+j%2,1+j%2,'#ffffff50')}
    if(i===2){const x=((t*14)%(w+420))-210,y=h*.4+sin(t*.4)*12;c.globalAlpha=.2;oval(x,y,96,24,'#8fa8e0');for(let j=0;j<26;j++)box(x-96-j,y-j*.5,2,j+2,'#8fa8e0');oval(x+10,y+22,22,7,'#8fa8e0');c.globalAlpha=1}
    const top=48-oy;if(top>-6){box(0,0,w,Math.max(0,top),'#bfeef6');for(let x=0;x<w;x+=8)box(x,top-1+Math.round(sin(t*2+x*.06)*2),8,3,'#ffffff')}
   },
   under(ox,oy,t){for(const [x,y,k] of plants)coral(x*16+8-ox,y*16+16-oy,k,t);for(const [x,y] of m.vents){const a=x*16+8-ox,b=y*16+16-oy;oval(a,b,9,3,ink);oval(a,b-1,7,2,'#dff6ff');for(let j=0;j<8;j++){const k=(t*34+j*19)%96;c.globalAlpha=1-k/96;oval(a+Math.round(sin(k*.11+j)*5),b-k,2+j%3,2+j%3,'#e8fbff');box(a-1+Math.round(sin(k*.11+j)*5),b-k-1,1,1,'#ffffff')}c.globalAlpha=1}},
   sprites(t){
    const list=m.gems.map(([x,y],k)=>[y,(ox,oy)=>{let v=y;while(m.free(x,v+1))v++;chest(x*16+8-ox,v*16+15-oy,t,!!(d().relics[i]&1<<k))},x])
    for(const f of fishes)list.push([f.y,(ox,oy)=>Seafaring.swim(f.x*16+8-ox,f.y*16+8-oy+Math.round(sin(t*2+f.k)*2),f.k,f.k%6===5?1.5:1,t*(f.dart>0?3:1),f.f),f.x])
    for(const j of jelly)list.push([j.y,(ox,oy)=>{const x=j.x*16+8-ox,y=j.y*16+8-oy+Math.round(sin(t*1.3+j.n)*6);c.globalAlpha=.85;oval(x,y,9,7,'#e0a0ff');oval(x,y-1,8,5,'#f4d4ff');for(let q=-3;q<4;q++)for(let v=0;v<12;v++)box(x+q*2+Math.round(sin(t*3+v*.5+q)*1.5),y+5+v,1,1,'#e0a0ff');c.globalAlpha=1},j.x])
    return list
   },
   stops(){
    const list=[{name:'水面',verb:'換氣 · ',x:info.start[0],y:2,wide:.1,up:0,far:3,fn(){}}]
    m.gems.forEach(([x,y],k)=>{if(d().relics[i]&1<<k)return;let v=y;while(m.free(x,v+1))v++;list.push({name:'舊箱子',verb:'打開',x,y:v,up:20,far:7,fn:api=>{const wrong=Sheet.save(()=>act(arch,s,'relic',i,k));if(wrong)return api.note(wrong);chime();api.say(relics[i][k][0],relics[i][k][1]+'\n貝幣 +25　海底遺物 '+lost(d())+' / 15')}})})
    return list.concat(inside())
   },
   tick(dt,api,ms){
    const quiet=api.busy,{p}=api
    if(!quiet)air=p.y<=3||m.vents.some(([x,y])=>Math.abs(x-p.x)<1.6&&y-p.y<5.5&&y>=p.y-.5)?Math.min(max,air+dt*26):air-dt
    if(air<max*.25&&!warned){warned=true;api.note('空氣剩四分之一，該往上游了。',4200);Sound.chime([392,330])}else if(air>max*.5)warned=false
    if(air<=0){api.note('');return api.close(()=>{leave();panel('被拉上船','阿湊看見氣泡停了，馬上收繩。照片和找到的東西都還在。',[],'下次早點上來')})}
    flash=Math.max(0,flash-dt*3)
    const rush=p.moving&&(p.fast)
    for(const f of fishes){
     const far=Math.hypot(p.x-f.x,p.y-f.y)
     if(far<(rush?6:2.1)&&f.dart<=0&&!quiet&&(rush||far<1.1)){f.dart=1.4;f.f=f.x>=p.x?1:-1}
     const speed=f.dart>0?5.5:.7+(f.k%3)*.25;f.dart-=dt
     const x=f.x+f.f*speed*dt;if(wall(x+f.f,f.y)&&Math.abs(x-f.hx)<9)f.x=x;else f.f*=-1
     const y=f.y+Math.sign(f.hy-f.y)*Math.min(Math.abs(f.hy-f.y),dt)+(f.dart>0?(f.y>p.y?1:-1)*dt*2:0);if(wall(f.x,y))f.y=y
    }
    for(const j of jelly){j.hit-=dt;j.y+=sin(ms/2600+j.n)*dt*.6;if(!wall(j.x,j.y))j.y-=sin(ms/2600+j.n)*dt*.6;if(j.hit<=0&&!quiet&&Math.hypot(p.x-j.x,p.y-j.y)<1){j.hit=3;air-=6;Motion.burst('splash',p.x*16+8,p.y*16,8);api.note('被水母碰了一下，空氣少了一截。')}}
   },
   figure(a,b,p,step,t){diver(a,b-6,p.face??1,p.dy&&!p.dx?p.dy:0,t,p.moving,d().gear);const k=(t*1.1)%1;for(let j=0;j<3;j++)oval(a+(p.face??1)*10+Math.round(sin(t*5+j)*2),b-14-j*7-k*8,1+j%2,1+j%2,'#e8fbff')},
   over(ox,oy,t,w,h,a,b){
    // Light fades with depth. Lamps, vents and the traveller keep small rooms of it.
    fog??=(()=>{const e=document.createElement('canvas');return [e,e.getContext('2d')]})();const [e,f]=fog;if(e.width!==w||e.height!==h){e.width=w;e.height=h}
    f.globalCompositeOperation='source-over';f.clearRect(0,0,w,h);const dark=[.4,.66,.74][i],v=f.createLinearGradient(0,-oy,0,m.H*16-oy);v.addColorStop(0,'rgba(4,14,36,0)');v.addColorStop(.18,'rgba(4,14,36,'+dark*.25+')');v.addColorStop(.6,'rgba(4,12,32,'+dark+')');v.addColorStop(1,'rgba(2,6,20,'+Math.min(.93,dark+.1)+')');f.fillStyle=v;f.fillRect(0,0,w,h)
    f.globalCompositeOperation='destination-out';const hole=(x,y,r)=>{const g=f.createRadialGradient(x,y,r*.2,x,y,r);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');f.fillStyle=g;f.fillRect(x-r,y-r,r*2,r*2)}
    hole(a+(Stroll.live?.p.face??1)*22,b-6,lights[d().gear[1]]+job(arch,9,1)*16);for(const [x,y] of m.vents)hole(x*16+8-ox,y*16-20-oy,46);m.gems.forEach(([x,y],k)=>{if(!(d().relics[i]&1<<k))hole(x*16+8-ox,y*16+8-oy,26)});for(const q of fishes)if(q.k%6>3)hole(q.x*16+8-ox,q.y*16+8-oy,30)
    c.drawImage(e,0,0)
    // A frame closes around whatever the camera would catch.
    const p=Stroll.live?.p,near=p&&fishes.map(q=>[Math.hypot(p.x-q.x,p.y-q.y),q]).filter(([n])=>n<4.4).sort((x,y)=>x[0]-y[0])[0]
    if(near){const [far,q]=near,x=Math.round(q.x*16+8-ox),y=Math.round(q.y*16+8-oy),r=18+Math.round(far*3),col=['','#ffffff','#ffd35d','#8ff5b0'][stars(far)];for(const k of [-1,1])for(const l of [-1,1]){box(x+k*r-(k>0?7:0),y+l*r*.7,8,1,col);box(x+k*r,y+l*r*.7-(l>0?7:0),1,8,col)}for(let j=0;j<stars(far);j++)box(x-6+j*5,y-r*.7-5,3,3,col)}
    // Air, as a column of bubbles that empties from the top.
    const k=air/max;box(8,h*.24-2,9,h*.38+4,ink);box(9,h*.24-1,7,h*.38+2,'#0c2c4c');const full=h*.38*k;box(9,h*.24+h*.38-full,7,full,k<.25?'#ff7a6a':'#8fe8ff');box(10,h*.24+h*.38-full,2,full,'#ffffff70')
    if(flash){c.globalAlpha=flash*.7;box(0,0,w,h,'#ffffff');c.globalAlpha=1}
   }
  }
  Stroll.open(world)
  return true
 }
 // The page in the harbour book: where to dive, what to buy, and the album.
 let page=0
 function sheet(sh,go=true){
  const d=arch.deep
  sh.el(sh.body,'p','海底相簿 '+taken(d)+' / 72　遺物 '+lost(d)+' / 15　下潛 '+d.dives+' 次')
  const grid=sh.row('cards wide')
  sites.forEach((q,i)=>{
   const ok=Arch.can(arch,q.isle),e=sh.card(grid,q.name,ok?q.text+'\n照片 '+count(d,i)+' / 24　遺物 '+d.relics[i].toString(2).replaceAll('0','').length+' / 5':'開通'+Arch.islands[q.isle]+'的航線後就能來',()=>{
    q.water.forEach((col,j)=>box(0,j*28,160,28,col));for(let j=0;j<12;j++)box(j*14,70-(j*7)%12,14,20,q.rock[j%2]);for(let j=0;j<3;j++)Seafaring.swim(34+j*44,26+j*13,q.kinds[0]+[3,10,17][j],1,0,j%2?1:-1);diver(80,60,1,0,0,false,d.gear)},160,84)
   if(go)sh.button(e,'下潛',()=>{sh.close();open(i,()=>Seafaring.open(5))},{off:!ok||s.end>=0,cls:'main'})
  })
  const r=sh.row('line');gears.forEach((n,j)=>{const v=d.gear[j],next=costs[j][v+1];sh.el(r,'b',n+' '+(v+1)+' 級　'+(j?'照得更遠':airs[v]+' 秒空氣'));if(next)sh.button(r,'升級 '+next+' 貝',()=>sh.act(()=>act(arch,s,'gear',j),n+'換新了。'),{off:arch.home.coins<next})})
  const tabs=sh.row();sites.forEach((q,i)=>sh.button(tabs,q.name,()=>{page=i;sh.draw()},{on:page===i}))
  const album=sh.row('cards'),[from,to]=sites[page].kinds
  for(let k=from;k<to;k++){const n=d.shots[k],e=sh.card(album,n?Seafaring.fish[k]:'？？？',n?'★'.repeat(n)+'☆'.repeat(3-n):['常見','普通','少見','稀有','珍稀','傳說'][k%6],()=>{const [a,b]=sites[page].water;box(0,0,48,36,n?a:'#8fa6b2');box(0,20,48,16,n?b:'#7a8a94');if(n){for(let j=0;j<5;j++)box(4+j*10,6+j*7%20,2,2,'#ffffff60');Seafaring.swim(24,18,k,k%6===5?.62:.9)}else{oval(24,18,9,5,'#6a7a84');box(12,15,5,7,'#6a7a84')}});if(n===3)e.classList.add('gold')}
 }
 return {sites,relics,airs,costs,start,valid,act,bed,shoal,stars,fee,count,taken,lost,open,sheet}
})()
if(typeof module!=='undefined')module.exports=Deep
