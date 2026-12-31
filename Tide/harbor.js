'use strict'
const Harbor=(()=>{
 const size=256, tile=16
 const places=[
  ['海風別院',120,128,()=>interact(3)],
  ['港灣驛站',128,125,()=>Courier.station()],
  ['商街',136,128,()=>Village.open()],
  ['玻璃溫室',116,140,()=>Orchard.open()],
  ['雙園食堂',139,141,()=>Galley.open()],
  ['博物館',162,130,()=>Gallery.open()],
  ['島信書房',162,114,()=>Story.open()],
  ['農園',89,130,()=>Fields.open()],
  ['松林工房',64,108,()=>Fields.open()],
  ['山谷礦坑',128,60,()=>Journey.mine()],
  ['林間牧場',106,60,()=>Orchard.open()],
  ['星光湖畔',167,60,()=>Reef.open()],
  ['港口碼頭',128,211,()=>Journey.sail(0)],
  ['舊燈室',186,184,()=>s.end>=0?festival():panel('舊燈室','塔頂的燈照著回聲港。沿著石階往下，是最初那座小島。',[['潮燈與燈塔',()=>interact(4)],['漫遊舊燈室',()=>Almanac.walk(0)]])],
  ['海灘遊藝',87,184,()=>Fair.open()],
  ['鄰居會館',128,184,()=>Kin.open()],
  ['風車磨坊',116,106,()=>Courier.mill()]
 ]
 // Work spots shared with the original festival. The last number is the interact() id.
 const spots=[['田地',109,129,0],['釣台',124,132,1],['柴堆',147,129,2]]
 // Open-air places. Trees keep out of clear, and block cannot be walked through.
 const grounds=[
  {id:'meadow',name:'晨露農地',at:[75,127],up:92,clear:[70,121,80,128],verb:'照料',open:()=>Homestead.open(0),
   under:(ox,oy,time)=>Homestead.yard(72*tile-ox,123*tile-oy,Homestead.state(),s.day,time),mid:[75,125]},
  {id:'pasture',name:'草原牧場',at:[76,133],up:36,clear:[69,132,83,142],block:[71,134,81,139],verb:'進入',open:()=>Homestead.open(3),
   under:(ox,oy,time)=>{const h=Homestead.state();Homestead.pen(71*tile-ox-8,134*tile-oy-8,h,time);Homestead.pen(71*tile-ox-8,134*tile-oy-8,h,time,true)},mid:[76,137]},
  {id:'shipyard',name:'造船塢',at:[139,212],up:94,clear:[132,204,146,214],block:[135,208,142,211],verb:'進入',open:()=>Seafaring.open(0),
   stand:(a,b,time)=>Seafaring.yard(a,b,arch.seafaring,time),mid:[139,211]},
  {id:'gangway',name:'你的船',at:[135,212],up:34,verb:'登上',open:()=>Cabin.open(),mid:[135,211]},
  {id:'manor',name:'東岸園地',at:[163,154],up:46,clear:[164,138,189,169],block:[163,153,163,153],verb:'打理',open:()=>Manor.open(),under:(ox,oy)=>Manor.under(ox,oy),stand:(a,b,time)=>Manor.sign(a,b,time),mid:[163,153],reach:520},
  {id:'exhibit',name:'展示廳',at:[173,128],up:84,clear:[168,121,178,129],block:[170,124,176,127],verb:'進入',open:()=>Exhibit.open(),stand:(a,b,time)=>Exhibit.house(a,b,time),mid:[173,127]},
  {id:'board',name:'委託公告欄',at:[124,129],up:52,block:[123,128,125,128],verb:'閱讀',open:()=>Townsfolk.open(0),stand:(a,b,time)=>Townsfolk.board(a,b,time),mid:[124,128]},
  {id:'stable',name:'小馬廄',at:[108,122],up:64,clear:[103,116,113,123],block:[105,120,111,121],verb:'進入',open:()=>Hearth.stable(),stand:(a,b,time)=>Hearth.shed(a,b,riding||horse?0:arch.hearth.pony,time),mid:[108,121]},
  {id:'stone',name:'年度石碑',at:[131,133],up:50,block:[130,132,132,132],verb:'閱讀',open:()=>Annals.open(0),stand:(a,b,time)=>Annals.stone(a,b,time),mid:[131,132]},
  {id:'hamlet',name:'新村',at:[133,100],up:58,clear:[129,90,159,111],verb:'看看',open:()=>Annals.open(1),under:(ox,oy)=>Annals.lanes(ox,oy),stand:(a,b,time)=>Annals.gate(a,b,time),mid:[133,99],reach:420},
  {id:'derby',name:'釣魚大賽',at:[119,210],up:78,clear:[112,202,124,213],block:[117,207,121,209],verb:'報名',open:()=>Derby.show(),stand:(a,b,time)=>Derby.banner(a,b,time),mid:[119,209]},
  {id:'mailbox',name:'紅色信箱',at:[113,128],up:46,clear:[110,124,117,129],block:[112,127,114,127],verb:'打開',open:()=>Saga.open(0),stand:(a,b,time)=>Saga.mailbox(a,b,time,Saga.can(arch,s)),mid:[113,127]},
  {id:'arcade',name:'潮風遊藝場',at:[95,184],up:96,clear:[90,176,100,186],block:[93,181,97,183],verb:'進入',open:()=>Arcade.open(),stand:(a,b,time)=>Arcade.tent(a,b,time),mid:[95,183]},
  // Ten small shops in two rows, on their own paved street south of the square.
  ...'藤子花束 仲夏裁縫鋪 茗茗茶攤 阿歲雜貨 錨妹打鐵鋪 粉粉麵包坊 信宜代筆 香香調香室 小鹿糖果店 畫眉畫室'.split(' ').map((name,k)=>{
   const u=134+k%5*6,v=k<5?149:157
   return {id:'shop'+k,name,at:[u,v+1],up:78,clear:k?undefined:[130,143,162,161],block:[u-1,v-1,u+1,v],verb:'走進',open:()=>Parlor.open(k),
    stand:(a,b,time)=>Townsfolk.stall(k,a,b,time),mid:[u,v],reach:k?0:420,under:k?undefined:paving}
  })
 ]
 function paving(ox,oy){
  for(const v of [151,159]){
   const a=130*tile-ox-8,b=v*tile-oy-8
   box(a,b,32*tile,2*tile,'#c99a5e');box(a,b+1,32*tile,2*tile-2,'#e8c48c')
   for(let j=0;j<32;j++)for(let i=0;i<4;i++){const n=(j*7+i*13+v)%5;box(a+j*16+(i%2)*8,b+2+i*8,14,6,n<2?'#f2d6a4':'#ddb47a')}
  }
  const a=161*tile-ox-8,b=151*tile-oy-8
  box(a,b,2*tile,10*tile,'#e8c48c');for(let j=0;j<20;j++)box(a+(j%2)*8,b+2+j*8,14,6,j%3?'#f2d6a4':'#ddb47a')
 }
 const inside=([a,b,u,v],x,y)=>x>=a&&x<=u&&y>=b&&y<=v
 const secrets=[
  ['飛瀑步道',96,92],['秘密花園',65,154],['石柱遺跡',205,100],['湖畔棧橋',167,67],['望海崖',210,128]
 ]
 const portal=[[109,92],[65,150]]
 const canal=(x,y)=>x>river(y)&&x<=201&&Math.abs(y-135-Math.round(Math.sin((x-128)/7)))<=1
 const crossing=x=>[116,128,139,162,186].some(col=>Math.abs(x-col)<=1)
 const river=y=>100+Math.round(5*Math.sin(y/13))
 const bridge=y=>[60,130,184].some(row=>Math.abs(y-row)<=1)
 const dist=(x,y)=>((x-128)/113)**2+((y-128)/99)**2
 const near2=(list,x,y,n)=>list.some(([,a,b])=>Math.abs(x-a)<=n&&Math.abs(y-b)<=n)
 function terrain(x,y){
  const d=dist(x,y)
  if(d>1)return 'sea'
  const off=Math.abs(x-river(y))
  if(off<=3)return bridge(y)?'bridge':y>=88&&y<=91?'falls':'river'
  if(canal(x,y))return crossing(x)?'bridge':'river'
  if(((x-178)/8)**2+((y-67)/5)**2<=1)return 'river'
  // The waterfall ridge, with a stair on the west bank.
  if((y===89||y===90)&&x>=84&&x<=122)return x>=89&&x<=91?'stairs':'cliff'
  // Windmill hill: a raised terrace with a south and an east stair.
  if(x>=110&&x<=125&&y>=99&&y<=113&&(x===110||x===125||y===99||y===113)){
   return y===113&&Math.abs(x-116)<=1||x===125&&Math.abs(y-107)<=1?'stairs':'cliff'
  }
  if(x>=58&&x<=72&&y>=148&&y<=160)return x===58||x===72||y===148||y===160?'hedge':'garden'
  if(x>=199&&x<=211&&y>=95&&y<=105)return (x-199)%4===0&&(y-95)%5===0?'pillar':'ruin'
  if(d>.86&&d<=.89&&x>150&&y<118&&(x+y)%23>2)return 'cliff'
  if(d>.89)return 'sand'
  if(Math.abs(x-128)<=1||bridge(y)||places.some(([,a,b])=>Math.abs(x-a)<=1&&y>=b&&y<=b+5))return 'road'
  if(Math.abs(x-116)<=1&&y>106&&y<130||y>=106&&y<=108&&x>116&&x<128)return 'road'
  if(y===75+Math.round(4*Math.sin(x/9))&&x>=55&&x<=126||x===90&&y>78&&y<130)return 'trail'
  return y<52?'snow':y<90?'pine':'grass'
 }
 const blocked=new Set()
 for(const [,x,y] of places){
  for(let a=x-2;a<=x+2;a++)for(let b=y-4;b<y;b++)blocked.add(a+size*b)
 }
 for(let a=107;a<=111;a++)for(let b=124;b<=127;b++)blocked.add(a+size*b)
 for(let a=146;a<=148;a++)blocked.add(a+size*127)
 for(const [u,v] of (typeof module==='undefined'?Annals:require('./annals.js')).lots)for(let a=u-1;a<u+2;a++)for(const b of [v-1,v])blocked.add(a+size*b)
 for(const g of grounds)if(g.block)for(let a=g.block[0];a<=g.block[2];a++)for(let b=g.block[1];b<=g.block[3];b++)blocked.add(a+size*b)
 const kinds=[],solid=new Uint8Array(size*size)
 const wall=new Set(['sea','river','falls','cliff','hedge','pillar'])
 for(let y=0;y<size;y++)for(let x=0;x<size;x++)kinds.push(terrain(x,y))
 const kind=(x,y)=>x<0||y<0||x>=size||y>=size?'sea':kinds[x+size*y]
 function isTree(u,v){
  if((u*11+v*13+u*v)%17!==0||!['grass','pine','snow'].includes(kind(u,v))||blocked.has(u+size*v)||grounds.some(g=>g.clear&&inside(g.clear,u,v)))return false
  if([[0,1],[0,-1],[1,0],[-1,0]].some(([a,b])=>['river','stairs','bridge'].includes(kind(u+a,v+b))))return false
  return !places.some(([,a,b])=>Math.abs(u-a)<4&&Math.abs(v-b)<5)&&!near2(spots,u,v,3)&&!near2(secrets,u,v,1)
   &&!portal.some(([a,b])=>Math.abs(u-a)<=2&&Math.abs(v-b)<=2)&&!(u>103&&u<114&&v>114&&v<130)
 }
 const woods=new Uint8Array(size*size)
 for(let k=0;k<size*size;k++){
  const x=k%size,y=Math.floor(k/size)
  woods[k]=isTree(x,y)
  solid[k]=wall.has(kinds[k])||blocked.has(k)||woods[k]
 }
 // Close off any pocket that a traveller could never walk out of.
 {
  const reach=new Uint8Array(size*size),queue=[128+130*size,portal[1][0]+portal[1][1]*size]
  for(const k of queue)reach[k]=1
  for(let i=0;i<queue.length;i++)for(const step of [1,-1,size,-size]){
   const n=queue[i]+step
   if(!solid[n]&&!reach[n]){reach[n]=1;queue.push(n)}
  }
  for(let k=0;k<solid.length;k++)if(!reach[k])solid[k]=1
 }
 // Village projects change the ground: a millrace footbridge, a pier and the long table.
 let built=[false,false,false]
 const pier=(x,y)=>Math.abs(x-124)<=1&&y===133
 const footbridge=(x,y)=>(y===118||y===119)&&Math.abs(x-river(y))<=3
 const table=(x,y)=>y===127&&x>=131&&x<=133
 // Today's happening may close a road or let the tide uncover new ground.
 let event=-1,scene=-1,shut=new Set(),extra=new Set(),lawn=new Set(),plot=''
 function happen(k,ground=k){
  event=k
  if(ground===scene)return false
  scene=ground
  const change=ground<0?{shut:[],extra:[]}:(typeof module==='undefined'?Happenings:require('./happenings.js')).ground(ground)
  shut=new Set(change.shut.map(([a,b])=>a+size*b));extra=new Set(change.extra.map(([a,b])=>a+size*b))
  return true
 }
 function works(flags){
  const changed=flags.some((v,i)=>v!==built[i])
  built=flags.slice()
  return changed
 }
 function walk(x,y){
  if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=size||y<0||y>=size)return false
  if(shut.has(x+size*y)||lawn.has(x+size*y))return false
  if(extra.has(x+size*y)||built[0]&&footbridge(x,y)||built[1]&&pier(x,y))return true
  return !(built[2]&&table(x,y))&&!solid[x+size*y]
 }
 // A stale or damaged position always falls back to the closest safe tile.
 function safe(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y))return [128,130]
  x=Math.round(x);y=Math.round(y)
  for(let r=0;r<12;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
   if(Math.max(Math.abs(a),Math.abs(b))===r&&walk(x+a,y+b))return [x+a,y+b]
  }
  return [128,130]
 }
 const gates=new Map([[0,1],[1,0]].map(([i,j])=>[portal[i][0]+size*portal[i][1],portal[j][0]+size*portal[j][1]]))
 // BFS is synchronous. Clear only visited cells before returning the independent path.
 const parents=new Int32Array(size*size).fill(-1),frontier=new Uint16Array(size*size)
 function route(x,y,u,v){
  if(!walk(x,y)||!walk(u,v))return []
  const start=x+y*size,end=u+v*size,from=parents,queue=frontier
  let length=1
  queue[0]=start;from[start]=start
  function visit(n,at){
   if(from[n]===-1&&walk(n%size,Math.floor(n/size))){
    from[n]=at
    queue[length++]=n
   }
  }
  for(let i=0;i<length&&from[end]<0;i++){
   const at=queue[i]
   if(at%size)visit(at-1,at)
   if(at%size<size-1)visit(at+1,at)
   visit(at-size,at);visit(at+size,at)
   if(gates.has(at))visit(gates.get(at),at)
  }
  const path=[]
  if(from[end]>=0)for(let n=end;n!==start;n=from[n])path.push([n%size,Math.floor(n/size)])
  for(let i=0;i<length;i++)from[queue[i]]=-1
  return path.reverse()
 }
 const roofs=[['#9f4244','#d96242','#ffb15c'],['#235865','#277b83','#79d8ba'],['#66406a','#a95879','#f8a075']]
 const colors={sea:'#237ea0',river:'#37adbf',bridge:'#b47247',sand:'#ffe1a4',road:'#d39765',snow:'#ecf5ea',pine:'#619c70',
  falls:'#8fdcea',cliff:'#8b7f86',stairs:'#d9c4a0',hedge:'#2f7050',garden:'#8fd08a',ruin:'#c9c0a8',pillar:'#c9c0a8',trail:'#cda878'}
 function ground(x,y,kind,n,season,below='',above=''){
  const col=colors[kind]||['#9fce72','#7ac577','#deb155','#c4deda'][season]
  box(x,y,tile,tile,col)
  if(kind==='sand'||kind==='grass'||kind==='trail'||kind==='road'){
   box(x+2+n%9,y+3+n%10,4,1,'#523e4826')
  }
  if(kind==='bridge'){
   for(let j=0;j<16;j+=4){box(x+j,y,1,16,wood);box(x+j+1,y,1,16,'#eeb672')}
  }else if(kind==='road'){
   // Staggered sandstone pavers. The tile cache owns all static detail.
   for(let j=0;j<2;j++){
    const b=y+8*j,k=j?5:11
    box(x,b,16,7,['#efc186','#f3c98f','#f4cf98'][(n+j)%3])
    if(n%4===j)box(x+2,b+2,3,1,'#fff2c9')
    box(x,b,16,1,'#ffdda5');box(x+k,b,1,7,'#dba470')
    box(x+k+1,b+1,1,5,'#ffe3ae')
    if(n%3===j)box(x+2+n%9,b+5,3,1,'#eab57a')
    if((j?below:above)==='grass'){
     box(x,b+(j?6:0),16,2,'#bd995b')
     box(x+n%11,b+(j?5:0),4,2,'#85af59')
    }
   }
   if(season===3&&n%3){oval(x+4+n%8,y+4+n%7,3+n%5,2,'#eef6f8');if(n%2)oval(x+3+n%10,y+12,4,2,'#ffffff')}
  }else if(kind==='cliff'){
   // A lit top edge above a shaded face reads as height when the tile below is lower ground.
   const face=below!=='cliff'
   box(x,y,16,16,face?'#6f6570':'#a89d97')
   if(above!=='cliff')box(x,y,16,face?5:3,season===3?cream:'#a5cf7c')
   for(let j=0;j<4;j++)box(x+(n+j*5)%14,y+6+(n+j*3)%9,3,2,j%2?'#544c5b':'#b7aba2')
   if(face)box(x,y+14,16,2,'#3c3544')
  }else if(kind==='stairs'){
   for(let j=0;j<16;j+=4){box(x,y+j,16,3,'#e8d5b2');box(x,y+j+3,16,1,'#94795f')}
  }else if(kind==='falls'){
   for(let j=0;j<16;j+=4)box(x+j,y,2,16,'#c9f7fb')
  }else if(kind==='hedge'){
   box(x,y+12,16,4,'#1f4c3d')
   for(let j=0;j<5;j++)oval(x+3+(n+j*5)%11,y+3+(j*3)%9,3,3,j%2?'#3f8a5c':'#55a86b')
   if(n%4===0)oval(x+8,y+5,2,2,'#ff8f9f')
  }else if(kind==='garden'){
   for(let j=0;j<3;j++){
    const a=x+2+(n+j*5)%12,b=y+3+(n+j*7)%10
    box(a,b,1,4,'#3c8052');oval(a,b,2,2,['#ff8a9b','#fff3a1','#b99cf0','#ffffff'][(n+j)%4])
   }
  }else if(kind==='ruin'||kind==='pillar'){
   box(x,y+7,16,1,'#a99f87');box(x+(n%2?5:10),y,1,16,'#a99f87')
   if(n%5===0)oval(x+8,y+4,3,2,'#7fa568')
   if(kind==='pillar'){box(x+3,y-6,11,20,ink);box(x+4,y-5,9,18,'#e6dec6');box(x+10,y-5,3,18,'#b7ab8e');box(x+2,y-7,13,4,'#f4eed9')}
  }else if(kind==='trail'){
   box(x,y,16,16,season===3?'#e4dccb':'#cda878')
   for(let j=0;j<3;j++)box(x+(n+j*6)%14,y+(n+j*5)%14,2,1,'#a67d55')
  }else if(kind==='river'||kind==='sea'){
   const ripple=n%7
   if(n%4===0)box(x+4,y+7,6,2,'#74e8df45')
   box(x+ripple,y+n%13,7,1,'#a9f5ee')
   if(n%3===0)box(x+ripple+3,y+n%13+2,6,1,'#166a8b77')
   if(n%7===2)box(x+3,y+7,8,2,'#5fd9cd70')
  }else{
   for(let j=0;j<4;j++)box(x+(n+j*7)%13,y+(n+j*9)%15,3,1,j%2?'#ffffd339':'#365c5324')
   if(kind==='sand'&&n%5===1){
    box(x+6,y+9,5,2,'#cd8c65');box(x+7,y+8,3,2,'#fff8dc');box(x+8,y+9,1,1,'#f8a582')
   }
   if(n%23===4){
    box(x+3,y+10,8,2,['#749e49','#359554','#ac6935','#8ab5c2'][season])
    for(let k=0;k<3;k++)box(x+3+k*3,y+7+k%2,2,3,['#ffbbce','#fff5a6','#ec7640','#ffffff'][season])
   }
   if(n%13===3){
    box(x+5,y+9,7,2,'#496f5259');box(x+6,y+7,5,3,'#899483')
    box(x+7,y+7,3,1,'#d9d5b3');box(x+3,y+10,2,1,'#658853')
   }
   if(n%5===0){
    box(x+8,y+6,1,5,'#468055')
    box(x+7,y+6,3,2,season===3?cream:n%3?'#fff6b1':'#ff7775')
   }
  }
 }
 // Settled snow: a thick cap with a ragged lower edge, a dusted chimney and icicles under the eaves.
 function snowcap(x,y,i){
  y-=4
  for(let j=0;j<13;j++){
   const w=18+floor(j*.57)
   if(i===1){box(x-w,y-47+j,w-10,1,'#fbfdff');box(x+11,y-47+j,w-10,1,'#fbfdff')}
   else box(x-w,y-47+j,2*w+1,1,j<2?'#ffffff':'#f4fafd')
  }
  for(let z=-24;z<24;z+=4)if(i!==1||abs(z+2)>12){const n=1+abs(z*7+i*3)%4;box(x+z,y-34,4,n,'#f4fafd');box(x+z,y-34+n,4,1,'#c3dbe6')}
  for(let z=-29;z<30;z+=6)box(x+z,y-21,1,2+abs(z*5+i)%4,'#e6f8ff')
  box(x+11,y-52,12,3,'#ffffff')
 }
 function house(x,y,i,time){
  const roof=i?roofs[i%3]:Homestead.roof()
  cottage(x,y-4,roof)
  box(x-29,y-24,59,2,'#552b3c72')
  box(x-5,y-23,11,5,'#643e39');box(x-4,y-22,9,3,'#d5914e')
  box(x-2,y-21,5,1,'#fff0b3')
  for(const k of [-18,18]){box(x+k-5,y-7,11,2,'#693f41');box(x+k-4,y-8,9,1,'#ffdb94')}
  for(let j=0;j<3;j++){
   for(let k=-2;k<=2;k++){
    box(x+k*8-j,y-47+j*6,5,1,'#fff6cb55')
    box(x+k*8-j+1,y-44+j*6,6,1,'#45253f40')
   }
  }
  for(const side of [-1,1]){
   box(x+side*22,y-22,2,15,'#783c32')
   box(x+side*22,y-21,1,12,'#efa66b')
  }
  for(const dir of [-1,1]){
   const a=x+dir*26
   box(a-7,y-8,15,7,wood);box(a-6,y-7,13,3,'#eda661')
   for(let j=-5;j<6;j+=3){
    box(a+j,y-10,3,4,'#407354')
    box(a+j,y-12+Math.abs(j%3),3,3,j%2?cream:'#fd8d7e')
   }
  }
  if(i===1){
   box(x-9,y-59,19,21,ink);box(x-7,y-58,15,18,roof[1])
   oval(x,y-49,6,6,cream)
   line(x,y-49,x,y-53,ink);line(x,y-49,x+3,y-47,ink)
   for(let j=0;j<10;j++)box(x-j,y-68+j,j*2+1,1,j%3?roof[0]:roof[2])
   box(x,y-77,1,10,ink);box(x+1,y-77,8,5,'#f96443')
  }else if([2,4,7,14].includes(i)){
   for(let j=-4;j<=4;j++){
    const a=x+j*6-3
    box(a,y-28,6,7,j%2?'#f26b52':cream)
    oval(a+3,y-21,3,2,j%2?'#bf4942':'#ffdb96')
   }
  }else if(i===13)beacon(x+30,y-4)
  const block=(u,v,w,h,col)=>box(x+u,y+v,w,h,col)
  const dot=(u,v,w,h,col)=>oval(x+u,y+v,w,h,col)
  const gold='#ffc855',aqua='#8fe2d5',leaf='#46885e'
  if(i===0){
   // A climbing rose over the front door.
   for(const side of [-1,1]){
    block(side*8,-22,1,21,leaf)
    for(let j=0;j<4;j++){
     dot(side*8,-5-j*5,2,2,leaf)
     dot(side*8+1,-6-j*5,1,1,'#ff6a7b')
    }
   }
   block(-9,-23,19,2,wood)
  }else if(i===3){
   // Glasshouse ridges, copper mullions and young citrus trees.
   for(let j=0;j<23;j++){
    const w=16+Math.floor(j*.64)
    block(-w,-52+j,w*2+1,1,ink)
    block(1-w,-52+j,w*2-1,1,j%7?'#62bebb':cream)
    for(let k=-2;k<=2;k++)block(Math.round(k*w/3),-52+j,2,1,ink)
   }
   for(const side of [-1,1]){
    block(side*16-7,-25,15,20,ink)
    block(side*16-6,-24,13,18,aqua)
    block(side*16,-15,2,10,wood)
    dot(side*16,-15,5,5,leaf)
    dot(side*16-2,-17,2,2,gold)
    dot(side*16+3,-14,1,1,gold)
   }
  }else if(i===5){
   for(let j=0;j<18;j++){
    block(-2*j,-52+j,4*j+1,1,j<2||j>14?ink:'#ffe5b4')
   }
   dot(0,-41,5,5,wood);dot(0,-41,3,3,gold)
   block(-31,-33,63,5,wood)
   for(const u of [-24,-9,9,24]){
    block(u-3,-28,7,24,ink);block(u-2,-28,5,24,'#e9c498')
    block(u-2,-28,2,23,cream);block(u-4,-6,9,4,wood)
   }
  }else if(i===6){
   for(let j=0;j<3;j++){
    const w=12+j*3
    block(-w,-60+j*7,w*2,6,ink)
    block(2-w,-59+j*7,w*2-4,4,cream)
    block(-w,-61+j*7,w*2+2,2,roof[j])
   }
   block(5,-52,3,8,'#ed4b51')
  }else if(i===7){
   // Windmill with four rotating canvas blades.
   block(-3,-63,7,26,wood)
   for(let j=0;j<4;j++){
    const a=time*.8+j*Math.PI/2
    for(let r=2;r<=20;r++){
     const u=Math.round(r*Math.cos(a)),v=Math.round(r*sin(a))-55
     block(u-1,v-1,3,3,wood)
     if(r>=8)block(u,v,4,4,r%6?cream:gold)
    }
   }
   dot(0,-55,4,4,ink);dot(0,-55,2,2,gold)
  }else if(i===8){
   for(let j=0;j<3;j++){
    const u=-22+(j%2)*12,v=-6-Math.floor(j/2)*10
    dot(u,v,6,6,ink);dot(u,v,5,5,'#cb7341');dot(u,v,3,3,cream);dot(u,v,1,1,wood)
   }
   for(let j=0;j<7;j++)block(12+j*2,-64+j*3,2,16,'#297054')
  }else if(i===9){
   for(let j=0;j<4;j++){
    const u=-18+j*12,h=[11,22,16,8][j]
    for(let k=0;k<h;k++){
     const r=Math.min(5,k)
     block(u-r,-42-h+k,r*2+1,1,ink)
     block(u-r+1,-42-h+k,r,1,aqua)
     block(u,-42-h+k,r,1,'#488fb2')
    }
   }
   block(-10,-24,21,24,wood);block(-7,-21,15,21,ink)
   for(const u of [-5,4])block(u,-9,2,12,cream)
  }else if(i===10){
   block(-10,-24,21,23,cream)
   block(-9,-23,19,21,'#be4432')
   for(let j=0;j<19;j++){
    block(j-9,j-23,2,2,cream);block(9-j,j-23,2,2,cream)
   }
   dot(0,-47,10,7,ink);dot(0,-48,9,6,cream)
   for(const u of [-7,5])block(u,-53,4,5,wood)
   dot(0,-45,5,3,'#ed8664')
  }else if(i===11){
   dot(0,-47,14,7,ink);dot(0,-48,13,6,aqua);dot(-7,-49,2,2,ink)
   for(let j=0;j<7;j++)block(12+j,-48-j,1,1+2*j,'#2f91a2')
   for(let j=0;j<3;j++)dot(-15+j*5,-55-j*5,2,2,cream)
  }else if(i===12){
   block(-2,-74,3,32,wood)
   for(let j=0;j<26;j++)block(2,-71+j,1+Math.floor(j*.73),1,j%9?cream:'#ef5947')
   for(let j=0;j<6;j++)block(j-20,-45+j,42-2*j,1,wood)
   dot(20,-16,7,7,'#df5239');dot(20,-16,5,5,cream);dot(20,-16,3,3,ink)
  }else if(i===14){
   for(const u of [-19,0,19]){
    block(u,-58,1,18,ink)
    dot(u,-58,6,8,ink);dot(u,-59,5,7,u<0?gold:u?aqua:'#fc727d')
    block(u-3,-63,2,3,cream)
   }
  }else if(i===15){
   for(const u of [-18,18]){
    block(u,-65,2,22,wood);block(u+2,-65,10,7,aqua)
    block(u-3,-24,7,18,ink);block(u-2,-23,5,16,'#cf4f46')
   }
   dot(0,-41,8,8,ink);dot(0,-41,6,6,cream)
   dot(-2,-43,2,2,'#e95555');dot(2,-43,2,2,'#e95555')
   for(let j=0;j<5;j++)block(-4+j,-42+j,9-2*j,1,'#e95555')
  }
  if(i===0&&typeof arch!=='undefined'&&arch?.homestead)Homestead.trim(x,y,Homestead.state(),time)
  if(i===0||i===4){
   for(let j=0;j<3;j++){
    const rise=(time*6+j*7)%21
    oval(x+16+sin(rise/4)*3,y-56-rise,2+j,2,'#fffce692')
   }
  }

 }
 const stations={
  農田:[89,134],碼頭:[128,215],長桌:[139,145],公共長桌:[139,145],
  市集:[133,131],工坊:[64,112],候船室:[125,211],食堂:[139,145],
  花店:[116,144],廣場:[123,131],驛站:[124,125],書房:[162,118]
 }
 function roster(day,period){
  const people=typeof module==='undefined'?Tales:require('./tales.js')
  const neighbors=typeof module==='undefined'?Kin:require('./kin.js')
  const folk=people.people.flatMap(({name,island},id)=>island===0?
   [{name,id,job:people.schedule(id,day)[period]}]:[])
  for(const [id,jobs] of [['驛站','廣場','書房'],['書房','驛站','食堂']].entries()){
   folk.push({id,kin:true,name:neighbors.cast[id][0],job:jobs[period]})
  }
  const occupied=new Set()
  for(const person of folk){
   const [x,y]=stations[person.job]
   const stop=[0,3,-3,6,-6,9].map(n=>x+n).find(u=>
    walk(u,y)&&!occupied.has(u+y*size)&&places.every(([,a,b])=>Math.hypot(u-a,y-b)>=3))
   person.x=stop
   person.y=y
   occupied.add(stop+y*size)
  }
  return folk
 }
 function mill(x,y,time){
  shadow(x,y,34)
  for(let j=0;j<46;j++){
   const w=14+Math.floor(j/5)
   box(x-w,y-46+j,w*2+1,1,ink);box(x-w+1,y-46+j,w*2-1,1,j%9?'#f7dfae':'#d3ab7c');box(x+w-6,y-46+j,5,1,'#c79a70')
  }
  for(let j=0;j<17;j++)box(x-j,y-62+j,j*2+1,1,j>14?ink:j%4?'#26705f':'#7cc6a1')
  box(x-6,y-18,13,19,ink);box(x-4,y-16,9,16,wood);box(x+2,y-8,2,2,cream)
  box(x-5,y-34,11,9,ink);box(x-4,y-33,9,7,'#ffb54a');box(x,y-33,1,7,wood)
  for(let j=0;j<4;j++){
   const a=time*.7+j*Math.PI/2
   for(let r=2;r<=27;r++){
    const u=x+Math.round(r*Math.cos(a)),v=y-46+Math.round(r*sin(a))
    box(u-1,v-1,3,3,wood)
    if(r>8)box(u+Math.round(-3*sin(a)),v+Math.round(3*Math.cos(a)),4,4,r%7?cream:'#e8795a')
   }
  }
  oval(x,y-46,4,4,ink);oval(x,y-46,2,2,'#ffc855')
 }
 function field(x,y){
  box(x-3,y-1,86,67,ink)
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){
   const a=x+i*16,b=y+j*16
   box(a,b,15,15,'#a65f38');for(let k=2;k<15;k+=5)box(a+1,b+k,13,2,'#7d4430')
   if(!s.crop)continue
   const ripe=s.crop<s.day
   for(const k of [3,9]){
    box(a+k,b+(ripe?2:7),2,ripe?11:5,ripe?'#d99a35':'#4f9e4e')
    if(ripe){oval(a+k+1,b+3,2,3,'#ffd35d')}else box(a+k-1,b+7,4,2,'#9ac945')
   }
  }
 }
 function logs(x,y){
  shadow(x,y,24)
  for(const [a,b] of [[-16,0],[-4,0],[8,0],[-10,-9],[2,-9],[-4,-18]]){
   oval(x+a+4,y+b-6,6,6,ink);oval(x+a+4,y+b-6,5,5,'#cb7341');oval(x+a+4,y+b-6,3,3,cream);box(x+a+4,y+b-6,1,1,wood)
  }
 }
 function cart(x,y){
  shadow(x,y,14)
  box(x-12,y-13,25,11,ink);box(x-11,y-12,23,9,'#b1503d');box(x-9,y-17,12,6,cream)
  oval(x-9,y-2,5,5,ink);oval(x-9,y-2,3,3,'#dda15f');oval(x+13,y,5,3,ink);oval(x+13,y,3,1,'#dda15f')
 }
 function secret(i){
  const [name]=secrets[i],text=[
   '水簾後面有風。礁岸旁的洞口，也許通往別處。',
   '四面都是樹籬，花卻開得很整齊。木牌上寫著：「給還找得到路的人。」',
   '十二根石柱圍成半圓，刻痕剛好對著冬天的日出。',
   '湖水比港口安靜。水底有一道淡淡的光，往北邊去了。',
   '從這裡能看見整片海。有人在欄杆上刻了一艘小船。'][i]
  if(arch.courier.finds&1<<i)return panel(name,text)
  if(Courier.save('find',i))panel('發現 · '+name,text+'\n\n記入手札，找到 '+bits(arch.courier.finds)+' / '+secrets.length+' 處。貝幣 +10')
 }
 const bits=n=>n.toString(2).replaceAll('0','').length
 const placeKey=()=>'echo.place.'+slot
 let view,ctx,root,status,menu,use,radar,hud,quest,hint,fresh,pad,stick,tools,map,raf=0,active=false,painted=''
 let x=128,y=130,dx=0,dy=1,course=[],dest=null,after=null,near=-1,last=0,nextPaint=0,moved=false,saved=''
 let horizontal=0,vertical=0,padRun=false,hidden=false,gamepad={}
 let stops=[],residents=[],crowd=[],signs=[],chunks=new Map(),paintKey=''
 const held=new Set()
 const paused=()=>!$('shade').hidden||!!document.querySelector('dialog[open]')
 function remember(){
  const next=JSON.stringify([Math.round(x),Math.round(y)])
  if(next===saved)return
  try{localStorage.setItem(placeKey(),next);saved=next}catch{}
 }
 function recall(){
  let point=null
  try{point=JSON.parse(localStorage.getItem(placeKey()))}catch{}
  ;[x,y]=Array.isArray(point)&&point.length===2?safe(...point):[128,130]
 }
 function home(){[x,y]=[128,130];halt();remember();Controls.data.lesson=false;Controls.store()}
 function release(){
  horizontal=vertical=0
  if(stick)stick.style.transform='none'
 }
 function halt(){release();held.clear();course=[];dest=null;after=null}
 function navigate(u,v,i=null,then=null){
  if(!walk(u,v))return false
  halt()
  const [a,b]=safe(x,y)
  x=a;y=b
  course=route(a,b,u,v);dest=i;after=then
  menu.hidden=true
  if(!course.length&&then){after=null;then()}
  return true
 }
 // Neighbours walk to their next job instead of appearing there.
 const walkers=new Map()
 function escort(r){
  let w=walkers.get(r.name)
  if(!w)walkers.set(r.name,w={x:r.x,y:r.y,path:[],goal:r.x+size*r.y,dx:0,dy:1})
  if(w.goal!==r.x+size*r.y){
   w.goal=r.x+size*r.y
   w.path=route(...safe(w.x,w.y),r.x,r.y)
   if(!w.path.length){w.x=r.x;w.y=r.y}
  }
  r.at=w
 }
 let roomy=()=>false
 const everyone=()=>residents.concat(crowd)
 function stroll(dt){
  const visited=dest===null?null:stops[dest]?.at
  for(const r of crowd)if(Math.abs(r.at.x-x)<34&&Math.abs(r.at.y-y)<24){
   const d=Math.hypot(r.at.x-x,r.at.y-y)
   Townsfolk.wander(r,dt,roomy,d<2.4||r.at===visited&&d<5)
  }
  for(const w of walkers.values()){
   // A neighbour who sees you coming waits for you.
   if(w===visited&&Math.hypot(w.x-x,w.y-y)<3){w.dx=Math.sign(Math.round(x-w.x));w.dy=Math.sign(Math.round(y-w.y))||1;continue}
   let left=dt*4.2
   while(w.path.length&&left>0){
    const [a,b]=w.path[0],d=Math.hypot(a-w.x,b-w.y)
    if(d>3||d<=left){w.x=a;w.y=b;w.path.shift();left-=d;continue}
    w.dx=Math.sign(Math.round(a-w.x));w.dy=Math.sign(Math.round(b-w.y))
    w.x+=(a-w.x)*left/d;w.y+=(b-w.y)*left/d;left=0
   }
   if(!w.path.length){w.dx=0;w.dy=1}
  }
 }
 const spotOf=r=>r.at??r
 // Someone being visited may walk on, so the traveller keeps heading for where they are now.
 let nextLook=0
 function follow(ms){
  const r=dest===null?null:stops[dest]
  if(!r?.person||!course.length&&!r.at?.path.length||ms<nextLook&&course.length>2)return
  const [u,v]=beside(r),[a,b]=course.at(-1)??[x,y]
  if(Math.hypot(u-a,v-b)<=1)return
  nextLook=ms+300
  const path=route(...safe(x,y),u,v)
  if(path.length)course=path
 }
 // Everything the traveller can use right now, rebuilt after each committed action.
 const lamps=[[126.5,129],[130,129],[126.5,132],[130,132],[126.5,210],[131,210]]
 const shoreAreas=['西岸沙灘','碼頭西側','東岸沙灘']
 const wrack=[
  [[64,203],[67,205],[70,207],[73,209],[76,210],[79,211],[82,213],[85,214]],
  [[102,219],[105,220],[108,220],[111,221],[114,221],[117,221],[120,222]],
  [[144,221],[147,220],[150,220],[153,219],[156,219],[159,218],[162,217],[165,216],[168,215]]
 ]
 function beachStops(a,base){
  if(base.end!==-1)return []
  const life=typeof module==='undefined'?DailyLife:require('./dailylife.js')
  const {finds}=life.today(a,base.day)
  return wrack.flatMap((band,k)=>{
   const id=life.treasure(base.day,k)
   if(finds&1<<id)return []
   const offset=life.site(base.day,k,band.length)
   const point=band.slice(offset).concat(band.slice(0,offset)).find(([u,v])=>walk(u,v))
   return point?[{id,x:point[0],y:point[1],area:shoreAreas[k]}]:[]
  })
 }
 function findTreasure(){
  const nearest=stops.filter(r=>r.treasure!==undefined).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]
  if(!nearest)return toast('今天的漂流物都已拾起。')
  goTo(nearest.id,false)
 }
 function pickTreasure(id){
  if(id===DailyLife.bottleId)return DailyLife.openLetter()
  const item=DailyLife.treasures[id]
  const wrong=Sheet.save(()=>DailyLife.collect(arch,s,id))
  panel(item.name,wrong||item.message+'　貝幣 +'+item.coins)
 }
 function drawTreasure(a,b,id,time){
  oval(a,b+1,7,2,'#593d3d42')
  if(id===0){box(a-5,b-5,11,5,'#aa646a');box(a-3,b-8,7,7,'#ffd0b6');box(a-1,b-7,1,5,'#faf0cd');box(a+2,b-6,1,4,'#e89987')}
  if(id===1){box(a-5,b-4,10,5,'#246460');box(a-4,b-5,7,5,'#a2e5c1');box(a+4,b-3,3,3,'#a67640');box(a-3,b-4,3,2,'#fff3be')}
  if(id===2){box(a-6,b-8,13,9,'#493046');box(a-5,b-7,11,6,'#ad7048');box(a-5,b-4,11,1,'#f4c66b');box(a-1,b-5,3,3,'#ffe6a3')}
  const j=Math.round(sin(time*2))
  box(a+7,b-8+j,3,1,'#fff9db');box(a+8,b-9+j,1,3,'#fff9db')
 }
 function populate(){
  residents=roster(s.day,shift());residents.forEach(escort)
  stops=places.map(([name,a,b,fn],i)=>({name,x:a,y:b,fn,verb:'進入',id:i}))
  const jobs=[s.crop?s.crop<s.day?'收成金麥':'等待發芽':'播種','釣魚','取木']
  spots.forEach(([name,a,b,site],i)=>stops.push({name:name+' · '+jobs[i],verb:'',x:a,y:b,fn:()=>interact(site),id:'site'+site,up:[26,-22,52][i]}))
  residents.forEach(({name,x:a,y:b,id,kin,job,at})=>stops.push({name:name+' · '+job,verb:'拜訪',x:a,y:b,at,id:kin?'kin'+id:'site'+(5+id),
   fn:()=>kin?Kin.resident(id):id<3?interact(5+id):Tales.resident(id),person:true}))
  stops.push({name:'南街漫遊',verb:'走進',x:128,y:135,id:'district',fn:()=>Street.open()})
  stops.push({name:'別院庭門',verb:'走進',x:118,y:129,id:'yardgate',fn:()=>Estate.open(true)})
  for(const {id,x,y} of beachStops(arch,s)){
   stops.push({name:DailyLife.treasures[id].name,verb:'撿起',x,y,id:'beach'+id,treasure:id,near:true,up:25,fn:()=>pickTreasure(id)})
  }
  grounds.forEach(g=>stops.push({name:g.name,verb:g.verb,x:g.at[0],y:g.at[1],up:g.up,id:g.id,fn:g.open}))
  if(arch.home.cat&&!arch.errand.out&&arch.homestead.dug!==s.day){const [a,b]=safe(...Homestead.burrow(s.day));stops.push({name:'貓咪發現的東西',verb:'挖開',x:a,y:b,up:20,id:'dig',fn:dig})}
  if(event>=0){const [name,[a,b]]=Happenings.list[event];stops.push({name,verb:'處理',x:a,y:b,fn:Happenings.meet,id:'event',up:52})}
  if(arch.errand.out){const [a,b]=Errand.where(arch);stops.push({name:'出任務的貓咪',verb:'看看',x:a,y:b,up:24,id:'cat',fn:Errand.meet})}
  if(Heir.stage(arch.heir,s.day)>0&&shift()<2){const [a,b]=safe(...[[118,130],[111,130],[131,131],[123,131]][(s.day+shift())%4]);stops.push({name:Heir.names[arch.heir.kid[1]],verb:'叫',x:a,y:b,up:34,id:'kid',fn:()=>Heir.open(0)})}
  stops.push(...Trail.stops(arch,s,{sky:Letters.weather(),cloak:arch.wardrobe.wear?.[2]===5,riding}))
  const now=Courier.step(arch.courier,s.day)
  if(now==='find')stops.push({name:'被風吹走的信',verb:'撿起',x:105,y:128,fn:Courier.letter,id:'letter'})
  if(now==='choose'||now==='evening')stops.push({name:'受傷的信差',verb:'關心',x:113,y:118,fn:Courier.runner,id:'runner',person:true})
  secrets.forEach(([name,a,b],i)=>{if(arch.courier.finds&1<<i||Math.hypot(a-x,b-y)<7)stops.push({name,verb:'查看',x:a,y:b,fn:()=>secret(i),id:'secret'+i,secret:true})})
  portal.forEach(([a,b],i)=>{if(i||arch.courier.finds&2||Math.hypot(a-x,b-y)<7)stops.push({name:i?'樹籬下的地道':'瀑布旁的洞口',verb:'鑽進',x:a,y:b,id:'cave'+i,secret:true,
   fn:()=>{halt();[x,y]=portal[1-i];remember();populate();toast(i?'回到瀑布旁。':'穿過潮濕的地道，前面有花香。')}})})
  // A hundred neighbours fill the rest of the map, clear of doors, roads and anything that can be used.
  const busy=stops.map(r=>[spotOf(r).x,spotOf(r).y])
  roomy=(u,v)=>walk(u,v)&&['grass','pine','snow','sand','beach'].includes(kind(u,v))&&!wet(u,v)&&!busy.some(([a,b])=>Math.hypot(a-u,b-v)<3.4)
  crowd=[...Townsfolk.crowd(arch.townsfolk,s.day,shift(),roomy),...Annals.crowd(arch.annals,s.day,shift(),roomy)]
  crowd.forEach(r=>stops.push({name:r.name+' · '+r.job,verb:'拜訪',x:r.x,y:r.y,at:r.at,id:'folk'+r.i,fn:()=>r.i<100?Townsfolk.visit(r.i):Annals.visit(r.i-100),person:true,crowd:true}))
  for(const label of signs)label.remove()
  signs=stops.map(({name})=>{
   const label=document.createElement('span')
   label.textContent=name;label.hidden=true
   root.insertBefore(label,hud)
   return label
  })
  // A menu refresh must not steal focus while the guide is open.
  const index=[...menu.children].indexOf(document.activeElement)
  menu.replaceChildren()
  stops.forEach((stop,i)=>{
   if(stop.crowd||stop.near)return
   const button=document.createElement('button')
   button.textContent=stop.name;button.onclick=()=>navigate(...beside(stop),i)
   menu.append(button)
  })
  if(index>=0)menu.children[index]?.focus()
 }
 // Stand in front of a person instead of on top of them.
 const beside=r=>{const a=Math.round(spotOf(r).x),b=Math.round(spotOf(r).y);return r.person&&walk(a,b+1)?[a,b+1]:walk(a,b)?[a,b]:[r.x,r.y]}
 const stopOf=key=>stops.findIndex(r=>r.id===key)
 const siteStop=i=>stopOf(i===3?0:i===4?13:i===8?16:'site'+i)
 function goTo(key,act=true){
  const i=typeof key==='string'||key>=0?stopOf(key):-1
  if(i<0)return false
  return navigate(...beside(stops[i]),i,act?stops[i].fn:null)
 }
 // Bridges, roads and tides must be in place before anyone's position is checked.
 function survey(){
  const d=arch.happenings,calm=s.end>=0
  const fresh=happen(calm?-1:Happenings.open(d,s.day),calm?-1:Happenings.scene(d,s.day))
  // Whatever was built on the new land stands in the way like any other wall.
  if(plot!==Manor.key(arch.manor)){plot=Manor.key(arch.manor);lawn=new Set(Manor.blocks(arch.manor).map(([a,b])=>a+size*b))}
  if(works(s.built)||fresh){chunks.clear();paintKey=''}
 }
 function refreshHud(){
  if(!root)return
  LifeView.preferences()
  const old=dest===null?null:stops[dest]?.id
  survey()
  populate()
  if(old!==null){dest=stopOf(old);if(dest<0)dest=null}
  if(!walk(...[x,y].map(Math.round)))[x,y]=safe(x,y)
  $('hudDay').textContent='春夏秋冬'[Letters.season()]+'季 '+((s.day-1)%28+1)+' 日 · '+Almanac.light(s)[0]+' · '+Letters.weather()
  $('hudPower').replaceChildren(...Array.from({length:6},(_,i)=>{const pip=document.createElement('i');pip.className=i<s.energy?'on':'';return pip}))
  $('hudPower').setAttribute('aria-label','體力 '+s.energy+' / 6')
  $('hudCoins').textContent='◈ '+arch.home.coins+' 貝幣'
  root.querySelector('.card').title='剩餘體力 '+s.energy+' / 6 · 點選展開或收合任務'
  const main=objective(),side=Courier.goal(arch.courier,s.day)
  quest.hidden=!Controls.data.quest
  root.querySelector('.card').setAttribute('aria-expanded',!quest.hidden)
  root.querySelector('.card em').textContent=quest.hidden?'▸':'▾'
  quest.replaceChildren()
  const line=(tag,text,go)=>{
   const b=document.createElement('button')
   b.innerHTML='<b></b><span></span>';b.firstChild.textContent=tag;b.lastChild.textContent=text
   b.title=tag+' · '+text+' · 點選追蹤'
   b.onclick=go;quest.append(b)
  }
  line(main.tag,main.text+(main.supplies?' · '+main.supplies:''),()=>{
   const i=main.site===null?-1:siteStop(main.site)
   i<0?journal():navigate(...beside(stops[i]),i)
  })
  // The first morning belongs to the lesson, so the letters wait until it is over.
  if(Controls.data.lesson||s.day>1||s.festival>=0)line('第 '+Math.min(100,arch.saga.stage+1)+' 封',Saga.brief(),()=>goTo('mailbox',false))
  if(side)line('來信',side[0],()=>goTo(side[1],false))
  if(Controls.data.lesson||s.day>1||s.festival>=0)line('今日手帳',Diary.brief(),()=>Diary.open(Diary.guiding(arch,s)&&Diary.ready(arch,s)?1:0))
  if(event>=0)line('今日',Happenings.list[event][0],()=>goTo('event',false))
  lessonStep()
 }
 function lessonStep(){
  if(!hint)return
  const step=Controls.data.lesson||s.day>1||s.festival>=0||s.end>=0?null:!moved?['用 WASD、方向鍵、左下搖桿或點地面走動。',null]:
   !s.crop?['跟著左上的任務走到田地，再按互動播種。',()=>goTo('site0',false)]:['回海風別院睡一晚，金麥就會成熟。',()=>goTo(0,false)]
  hint.hidden=!step
  fresh.hidden=!!step||News.seen()
  if(!step)return
  hint.firstChild.textContent=step[0]
  hint.children[1].hidden=!step[1]
  hint.children[1].onclick=step[1]
 }
 function lesson(on){Controls.data.lesson=!on;Controls.store();moved=false;lessonStep();if(on&&s.day>1)toast('教學只在第一天出現，操作說明在選單的操作手札。')}
 function waterAll(){
  // Water every thirsty plot on the farm as one saved action.
  const next={fields:arch.fields,home:arch.home,orchard:arch.orchard,homestead:arch.homestead}
  let n=0
  for(let i=0;i<arch.fields.plots.length;i++)n+=Fields.act(next,s.day,'water',i)
  for(let i=0;i<arch.orchard.plots.length;i++)n+=Orchard.act(next,s.day,'water',i)
  const dry=Homestead.state().beds.filter(b=>b&&!b[2]).length
  if(Homestead.act(next,s,'water'))n+=dry
  if(!n)return toast('農園、溫室和露天農地今天都不缺水。')
  const old=[arch.fields,arch.orchard,arch.homestead]
  arch.fields=next.fields;arch.orchard=next.orchard;arch.homestead=next.homestead
  if(commitVoyage()){chime();perform('water');return toast('澆好了 '+n+' 格。')}
  ;[arch.fields,arch.orchard,arch.homestead]=old
  refresh();toast('儲存失敗，澆水已復原。')
 }
 function dig(){
  const coins=arch.home.coins,wrong=Sheet.save(()=>Homestead.act(arch,s,'dig'))
  if(wrong)return toast(wrong)
  perform('sow');toast('貓咪刨了刨土，挖到 '+(arch.home.coins-coins)+' 貝幣！')
 }
 // The cat walks in the traveller's footsteps, or sits by the front door.
 const steps=[]
 let pet=null
 function heel(){
  if(!arch.home.cat||Errand.away(arch)){pet=null;return}
  if(!arch.following){pet=[122.4,128.6,1,0,true];return}
  const last=steps.at(-1)
  if(last&&Math.hypot(last[0]-x,last[1]-y)>4)steps.length=0
  if(!last||Math.hypot(last[0]-x,last[1]-y)>.18)steps.push([x,y])
  const at=steps.length>9?steps.shift():null
  if(at)pet=[at[0],at[1],Math.sign(at[0]-(pet?.[0]??x))||pet?.[2]||1,1,false]
  else if(!pet||Math.hypot(pet[0]-x,pet[1]-y)>4)pet=[x-1.2,y,1,0,true]
  else pet=[pet[0],pet[1],pet[2],0,steps.length<9||!wasMoving]
 }
 function food(){
  const hungry=names.flatMap((name,i)=>s.bread&&s.gifts[i]!==s.day&&s.friends[i]<3&&stopOf('site'+(5+i))>=0?[['送給'+name,()=>goTo('site'+(5+i))]]:[])
  panel('食物袋','麵包 ×'+s.bread+'\n'+(s.bread?'每位村民每天可以收一份。':'帶兩份金麥到風車磨坊就能烤麵包。'),[...hungry,['去風車磨坊',()=>goTo(16)],['雙園食堂的料理',()=>goTo(4)],['新廚房',()=>Homestead.open(1)]])
 }
 const toolset=[['鋤頭','hoe',()=>goTo('site0')],['水壺','can',()=>goTo(7,false)&&(after=waterAll,course.length||(after=null,waterAll()))],
  ['釣竿','rod',()=>goTo('site1')],['斧頭','axe',()=>goTo('site2')],['食物','food',food],['背包','bag',()=>Satchel.open()],['衣櫥','coat',()=>Wardrobe.open()],['小馬','pony',()=>mount()],
  ['手帳','journal',()=>Diary.open()],['拍照','camera',()=>photo()]]
 // The pony waits wherever the traveller got off, and comes when whistled for.
 let riding=false,horse=null,bike=false
 function mount(){
  if(!arch.hearth.pony)return Hearth.stable()
  bike=false;riding=!riding;horse=riding?null:[x,y,dx||1];doing=null
  Motion.burst('dust',x*tile,y*tile-1,9,-dx);Sound.work(riding?'wood':'soil');Sound.chime(riding?[784,988]:[660])
 }
 // Photo mode: pose, turn, tint and frame. Nothing here is saved.
 const studio={
  pose:0,look:0,frame:0,people:true,
  act(time){const name=Motion.poses[this.pose][1];return name?{name,t:.5+.5*sin(time*2),line:name==='fish'?[w2+(dx||1)*26,h2+10]:null}:null},
  title:()=>'回聲港 · '+'春夏秋冬'[Letters.season()]+'季 '+((s.day-1)%28+1)+' 日'
 }
 const turns=[[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]]
 // Poses are local to this visit. A work action, movement or changing scene ends them.
 let gesture=null,expression=null
 function bicycle(){
  if(riding)mount()
  bike=!bike;gesture=null;doing=null;halt()
 }
 function cycle(a,b,t,moving){
  const f=dx||1
  for(const k of [-1,1]){
   const u=a+k*8
   oval(u,b-3,5,5,ink);oval(u,b-3,4,4,'#dcf4df');oval(u,b-3,3,3,'#5f8b87')
   const angle=moving?t*10:0
   line(u,b-3,u+Math.round(cos(angle)*3),b-3+Math.round(sin(angle)*3),cream)
   line(u,b-3,a,b-8,'#cf553d',2)
  }
  line(a-8,b-3,a+8,b-3,'#f8bc46',2)
  line(a+f*8,b-3,a+f*7,b-14,ink,2);line(a+f*5,b-14,a+f*10,b-14,wood,2)
  person(a,b-6,3,moving?Math.round(sin(t*10)):0,t,dx,dy,{name:'ride',t:0})
 }
 function atlas(){
  show();if(hidden)photo()
  menu.hidden=true
  if(!map)chart()
  const trail=course.slice()
  let zoom=1,focus=[x,y],pin=null,search='',filter=0
  Sheet.open({id:'atlas',title:'回聲港地圖',paint(sh){
   const side=256/zoom,clamp=n=>Math.max(0,Math.min(size-side,Math.round(n-side/2)))
   const left=clamp(focus[0]),top=clamp(focus[1])
   const px=u=>(u-left)*zoom,py=v=>(v-top)*zoom
   const path=pin?route(...safe(x,y),...pin):trail
   const view=sh.canvas(sh.body,256,256,()=>{
    c.drawImage(map,left/2,top/2,side/2,side/2,0,0,256,256)
    for(const r of stops)if(r.person){const at=spotOf(r);box(px(at.x)-1,py(at.y)-1,3,3,'#814b61')}
    for(const [u,v] of path)box(px(u),py(v),2,2,'#ffdf69')
    const target=siteStop(objective().site)
    if(target>=0){
     const u=px(stops[target].x),v=py(stops[target].y)
     box(u-3,v-3,7,7,ink);box(u-2,v-2,5,5,'#ffdf69')
    }
    oval(px(x),py(y),4,4,cream);oval(px(x),py(y),2,2,'#dc472e')
    if(pin){const a=px(pin[0]),b=py(pin[1]);box(a,b-10,1,11,ink);box(a+1,b-10,7,5,'#ffd146')}
   },'紅點是你，紫點是居民。點陸地插旗。')
   view.className='mapview'
   view.onclick=e=>{
    const rect=view.getBoundingClientRect(),u=Math.floor(left+(e.clientX-rect.left-view.clientLeft)*side/view.clientWidth),v=Math.floor(top+(e.clientY-rect.top-view.clientTop)*side/view.clientHeight)
    if(!walk(u,v))return sh.note('這一格不能走，請點道路或草地。')
    pin=focus=[u,v];sh.draw()
   }
   const bar=sh.row()
   for(const n of [1,2,4])sh.button(bar,n+' 倍',()=>{zoom=n;sh.draw()},{on:n===zoom})
   sh.button(bar,'我的位置',()=>{focus=[x,y];sh.draw()})
   sh.button(bar,bike?'停放單車':'騎腳踏車',()=>{sh.close();bicycle();root.querySelector('.menu').focus({preventScroll:true})})
   if(pin)sh.button(bar,'走到旗子 '+pin.join('、'),()=>{sh.close();navigate(...pin)})
   sh.el(sh.body,'p','紅點是你，紫點是居民。點陸地插旗，再放大或出發。')
   const main=objective()
   sh.el(sh.body,'p','黃方塊 · '+main.tag+'　'+main.text+(path.length?'　路線 '+path.length+' 格':''),'atlas-goal')
   if(pin)sh.el(sh.body,'p','旗子距離 · 直線約 '+Math.ceil(Math.hypot(x-pin[0],y-pin[1]))+' 格')
   const supplies=main.supplies
   if(supplies)sh.el(sh.body,'p','目前材料 · '+supplies)
   const row=sh.row(),query=sh.el(row,'input'),group=sh.el(row,'select')
   query.placeholder='找地點或居民';query.value=search;query.setAttribute('aria-label',query.placeholder)
   group.setAttribute('aria-label','地圖分類')
   ;['附近','地點','居民'].forEach((n,i)=>group.add(new Option(n,i)))
   group.selectedIndex=filter
   const list=sh.row()
   function fill(){
    list.replaceChildren()
    const candidates=stops.filter(r=>(!filter||Boolean(r.person)===(filter===2))&&r.name.includes(search.trim()))
    const dist=r=>Math.hypot(x-spotOf(r).x,y-spotOf(r).y)
    for(const r of candidates.sort((a,b)=>dist(a)-dist(b)).slice(0,12)){
     const hours=typeof r.id==='string'&&/^shop\d+$/.test(r.id)?' · '+(s.end>=0?'祭典暫停':'晨光至入夜'):''
     sh.button(list,r.name+' · '+Math.ceil(dist(r))+' 格'+hours,()=>{sh.close();goTo(r.id)})
    }
    if(!candidates.length)sh.el(list,'p','沒有符合的目標。')
   }
   query.oninput=()=>{search=query.value;fill()}
   group.onchange=()=>{filter=group.selectedIndex;fill()}
   fill()
  }})
 }
 function profile(){
  show()
  if(hidden)photo()
  menu.hidden=true
  const levels=Calling.jobs.map(({name},i)=>({name,level:Calling.level(Calling.xp(arch,i))}))
  const best=levels.slice().sort((a,b)=>b.level-a.level)[0]
  const role=levels[arch.calling.job]||best
  const title=best.level===1?'初來的旅人':(role.level===50?'大師':'見習')+' · '+role.name
  Sheet.open({id:'traveller',title:'旅人名片與動作',paint(sh){
   const pic=sh.canvas(sh.body,480,200,()=>{
    box(0,0,480,200,'#123e48');box(6,6,468,188,'#fff1cd');box(12,12,456,176,'#194f59')
    const tile=document.createElement('canvas')
    tile.width=52;tile.height=54
    Wardrobe.portrait(tile,Wardrobe.current(),{x:26,y:46,scene:true})
    c.drawImage(tile,18,19,156,162)
    c.fillStyle='#ffd16c';c.font='bold 18px sans-serif';c.fillText('回聲港   /   第 '+s.day+' 天',194,52)
    c.fillStyle='#fff1cd';c.font='bold 24px sans-serif';c.fillText(title,194,91,260)
    c.font='16px sans-serif';c.fillText('第 '+(arch.heir.line.length+1)+' 代  ·  收藏 '+arch.fields.owned.length+' 件',194,127)
    c.fillText('專長最高等級  '+best.level+' / 50',194,155)
   },title+'，第 '+s.day+' 天')
   pic.style.width='min(100%,480px)';pic.style.height='auto';pic.style.position='static'
   const row=sh.row()
   sh.button(row,'下載名片',()=>{
    const a=document.createElement('a')
    a.href=pic.toDataURL('image/png');a.download='回聲港旅人-'+s.day+'.png';a.click()
   })
   sh.button(row,'試衣間',()=>{sh.close();Wardrobe.open()})
   sh.el(sh.body,'p','選一個動作回到港區，走動即可停止。減少動態時會保持定格。')
   const actions=sh.row()
   for(const [label,name] of Motion.poses.slice(0,-1))sh.button(actions,label,()=>{
    sh.close()
    if(riding)mount()
    bike=false;doing=null;gesture=name||null;rested=performance.now()
   },{on:(gesture||'')===name})
   sh.el(sh.body,'h3','表情')
   const faces=sh.row()
   for(const [label,icon] of [['開心','sun'],['生氣','bang'],['招手','wave'],['愛心','heart']])sh.button(faces,label,()=>{
    sh.close();expression=[icon,performance.now()+3200]
   })
   sh.el(sh.body,'h3','職業履歷')
   const jobs=sh.row('tasks')
   for(const {name,level} of levels)sh.el(jobs,'div',name+' · Lv. '+level,'card')
  }})
 }
 function photo(){
  gesture=null
  hidden=!hidden
  root.classList.toggle('photo',hidden)
  if(hidden){bike=false;halt();menu.hidden=true;doing=null;fillStudio()}
 }
 function fillStudio(){
  const bar=root.querySelector('.studio'),at=[...bar.children].indexOf(document.activeElement)
  const row=[
   ['姿勢　'+Motion.poses[studio.pose][0],()=>studio.pose=(studio.pose+1)%Motion.poses.length],
   ['轉身',()=>{const i=turns.findIndex(r=>r[0]===dx&&r[1]===dy);[dx,dy]=turns[(i+1)%8]}],
   ['濾鏡　'+Motion.looks[studio.look],()=>studio.look=(studio.look+1)%Motion.looks.length],
   ['相框　'+Motion.frames[studio.frame],()=>studio.frame=(studio.frame+1)%Motion.frames.length],
   ['村民　'+(studio.people?'入鏡':'隱藏'),()=>studio.people=!studio.people]
  ]
  bar.replaceChildren(...row.map(([text,fn])=>{const b=document.createElement('button');b.textContent=text;b.onclick=()=>{fn();fillStudio()};return b}))
  if(at>=0)bar.children[at]?.focus()
 }
 function snap(){
  draw(performance.now(),false,true)
  // Three picture pixels for each game pixel keep the edges crisp on any screen.
  const out=document.createElement('canvas'),g=out.getContext('2d')
  out.width=view.width*3;out.height=view.height*3;g.imageSmoothingEnabled=false
  g.drawImage(view,0,0,out.width,out.height)
  Motion.border(g,out.width,out.height,studio.frame,3,studio.title())
  Motion.iris();Sound.work('shutter');if(Snaps.keep(out,studio.title()))toast('照片也收進相簿了。')
  out.toBlob(blob=>{
   if(!blob)return toast('無法產生照片。')
   const a=document.createElement('a')
   a.href=URL.createObjectURL(blob);a.download='回聲港-第'+s.day+'天.png';a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),10000)
  })
 }
 function press(){
  gesture=null
  if(hidden)return snap()
  if(!menu.hidden){menu.hidden=true;return}
  if(near<0){halt();menu.hidden=false;return menu.firstChild?.focus()}
  const go=stops[near].fn
  halt();remember();go()
 }
 function zoom(by){
  Controls.data.zoom=Math.min(2,Math.max(.75,Math.round(Controls.data.zoom*by*100)/100));Controls.store()
 }
 const paints={k:'#1a2430',w:'#a4643a',l:'#ffe3a0',m:'#8fa6b2',s:'#e8f3f6',r:'#d4623f',g:'#f0bd62',b:'#58a6c8',c:'#fff6dc'}
 const emblems={
  hoe:'....kkkkk.../...kmssssk../...kkkkwmsk./......kwkmk./.....kwk.k../....kwk...../...kwk....../..kwk......./.kwk......../kwk........./kk..........',
  can:'............/..kkkk....../.k....k..kk./.kkkkkkkkbk./.kbsssbkbk../.kbssbbbk.../.kbbbbbk..../.kbbbbbk..../.kbbbbbk..../.kkkkkkk....',
  rod:'.........kk./........kwkc/.......kwk.c/......kwk..c/.....kwk...c/....kwk....c/...kwk....rr/..kgk.....cc/.kwk......../kwk........./kk..........',
  axe:'....kkkk..../...ksmmmkk../..ksmmmmwlk./..ksmmmwwk../...kkmwwk.../....kwwk..../....kwk...../...kwk....../..kwk......./.kwk......../.kk.........',
  food:'............/............/...kkkkkk.../..kggllggk../.kgglggglgk./.kggggggggk./.kwggggggwk./.kwwwwwwwwk./..kkkkkkkk..',
  coat:'............/..kkk..kkk../.kbbbkkbbbk./kbbbbwwbbbbk/kbkbbwwbbkbk/kkkbbwwbbkkk/..kbbwwbbk../..kbbwwbbk../..kbbwwbbk../..kkkkkkkk..',
  pony:'......kk..../.....kwwkk../....kwwwwwk./...kwwkwwwk./..kwwwwkwwk./..krwwwkkkk./.krwwwwk..../.krwwwwwk.../.krwwwwwwk../.kkkkkkkkk..',
  journal:'..kkkkkkkk../.krrwwwwwrk./.krrkkkkkrk./.krrwwwwwrk./.krrwkkkwrk./.krrwwwwwrk./.krrwwwwwrk./.krrrrrrrrk./..kkkkkkkk..',
  camera:'....kkkk..../...kbbbbk.../.kkkkkkkkkk./krrrkkkkrrrk/kbbkwwwwkbbk/kbbkwbbwkbbk/kbbkwwwwkbbk/kbbbkkkkbbbk/.kkkkkkkkkk.',
  bag:'....kkkk..../...kw..wk.../..kkkkkkkk../.krrrrrrrrk./.krrrrrrrrk./.kkkkggkkkk./.krrrggrrrk./.krrrrrrrrk./.krrrrrrrrk./..kkkkkkkk..'
 }
 // Tool pictures are drawn from the same pixels as the world.
 function emblem(name){
  const e=document.createElement('canvas'),g=e.getContext('2d')
  e.width=e.height=12;e.setAttribute('aria-hidden','true')
  emblems[name].split('/').forEach((row,j)=>[...row].forEach((k,i)=>{if(paints[k]){g.fillStyle=paints[k];g.fillRect(i,j,1,1)}}))
  // Highlights are aligned to the icon, not the size of the CSS button.
  g.fillStyle='#fff2b0'
  const gleams={hoe:[7,1],can:[3,5],rod:[9,1],axe:[6,2],food:[4,4],coat:[5,3],pony:[5,3],journal:[4,1],camera:[5,4],bag:[5,5]}
  g.fillRect(...gleams[name],2,1)
  return e
 }
 function numberTools(){
  if(!tools)return
  Array.from(tools.children).forEach((b,i)=>{
   const digit=String((i+1)%10)
   if(Controls.which(Controls.data,digit)){
    delete b.dataset.digit
    b.removeAttribute('aria-keyshortcuts')
   }else{
    b.dataset.digit=digit
    b.setAttribute('aria-keyshortcuts',digit)
   }
  })
 }
 function build(){
  root=document.createElement('div')
  root.id='harbor'
  root.innerHTML='<canvas aria-label="回聲港步行地圖"></canvas><div class="hud"><button class="card" title="收合或展開任務"><strong id="hudDay"></strong><span><i id="hudPower" role="img"></i><b id="hudCoins"></b><em aria-hidden="true"></em></span></button><div class="quest"></div></div>'+
   '<nav><output></output><button class="guide">導覽</button><button class="menu">選單</button></nav><section hidden aria-label="導覽"></section>'+
   '<div class="hint" hidden><p></p><button>帶路</button><button>略過教學</button></div><div class="fresh" hidden><p>新的一版：今日手帳、東岸園地、走進船艙和十間小舖、貓咪出任務，還有家人與傳承。</p><button>看新功能</button><button aria-label="關閉更新通知">✕</button></div><div class="tools" role="toolbar" aria-label="工具列"></div>'+
   '<button class="run" aria-pressed="false">跑</button><button class="use">附近地點</button><div class="studio" role="toolbar" aria-label="拍照設定"></div><button class="back">結束拍照</button>'
  $('status').before(root)
  view=root.querySelector('canvas');ctx=view.getContext('2d')
  hud=root.querySelector('.hud');quest=root.querySelector('.quest');menu=root.querySelector('section');status=root.querySelector('output')
  use=root.querySelector('.use');hint=root.querySelector('.hint');tools=root.querySelector('.tools')
  root.querySelector('.guide').onclick=()=>{halt();menu.hidden=!menu.hidden}
  root.querySelector('.menu').onclick=()=>$('menu').click()
  root.querySelector('.back').onclick=photo
  hint.lastChild.onclick=()=>lesson(false)
  fresh=root.querySelector('.fresh');fresh.children[1].onclick=()=>News.open();fresh.children[2].onclick=()=>News.dismiss()
  const run=root.querySelector('.run')
  run.onclick=()=>{padRun=!padRun;run.setAttribute('aria-pressed',padRun)}
  root.querySelector('.card').onclick=()=>{Controls.data.quest=!Controls.data.quest;Controls.store();refreshHud()}
  use.onclick=press
  // A clicked button must not swallow the next space bar.
  root.addEventListener('click',e=>{if(e.detail&&root.contains(document.activeElement))document.activeElement.blur()})
  let dragged=-1
  const arrange=(from,to)=>{
   if(!Controls.swap(Controls.data,from,to))return
   Controls.store()
   renderTools()
   numberTools()
   tools.children[to].focus()
  }
  function renderTools(){
   tools.replaceChildren()
   Controls.data.slots.forEach((id,i)=>{
    const [name,icon,fn]=toolset[id]
    const b=document.createElement('button')
    b.className=icon
    b.append(emblem(icon),name)
    b.onclick=()=>s.end>=0?festival():fn()
    const help={hoe:'前往田地',can:'前往澆水',rod:'前往釣台',axe:'前往柴堆',food:'查看可食用物品',bag:'整理與出售物品',coat:'試穿與儲存套裝',pony:'騎乘或查看馬廄',journal:'查看每日目標',camera:'拍下港口風景'}
    b.title=name+' · '+help[icon]+' · 拖曳或按 Alt + 左右鍵交換位置'
    b.draggable=true
    b.ondragstart=e=>{dragged=i;e.dataTransfer.setData('text/plain',name)}
    b.ondragover=e=>{if(dragged>=0)e.preventDefault()}
    b.ondragend=()=>{dragged=-1}
    b.ondrop=e=>{e.preventDefault();const from=dragged;dragged=-1;arrange(from,i)}
    b.onkeydown=e=>{
     if(!e.altKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
     e.stopPropagation();e.preventDefault()
     arrange(i,i+(e.key==='ArrowLeft'?-1:1))
    }
    tools.append(b)
   })
  }
  renderTools()
  numberTools()
  radar=document.createElement('canvas')
  radar.width=radar.height=128;radar.className='radar'
  radar.setAttribute('aria-label','回聲港小地圖，點選最近建築前往')
  root.append(radar)
  radar.onpointerdown=e=>{
   const rect=radar.getBoundingClientRect()
   const u=(e.clientX-rect.left)*size/rect.width,v=(e.clientY-rect.top)*size/rect.height
   const distance=([,a,b])=>Math.hypot(u-a,v-b)
   const closest=places.reduce((a,b)=>distance(a)<distance(b)?a:b)
   navigate(closest[1],closest[2],places.indexOf(closest))
  }
  pad=document.createElement('div');pad.className='pad'
  stick=document.createElement('i');pad.append(stick);root.append(pad)
  pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
  pad.onpointermove=e=>{
   if(!pad.hasPointerCapture(e.pointerId))return
   const rect=pad.getBoundingClientRect()
   const a=e.clientX-rect.left-rect.width/2,b=e.clientY-rect.top-rect.height/2,length=Math.hypot(a,b)
   if(length<6)return release()
   course=[];dest=null;after=null
   horizontal=a/length;vertical=b/length
   stick.style.transform='translate('+horizontal*29+'px,'+vertical*29+'px)'
  }
  pad.onlostpointercapture=pad.onpointercancel=release
  // One finger walks, two fingers zoom.
  const fingers=new Map()
  let spread=0
  view.onpointerdown=e=>{
   fingers.set(e.pointerId,[e.clientX,e.clientY])
   if(fingers.size===2){const [a,b]=[...fingers.values()];spread=Math.hypot(a[0]-b[0],a[1]-b[1]);halt();return}
   if(hidden)return
   if(!menu.hidden){menu.hidden=true;return}
   const r=view.getBoundingClientRect()
   const u=Math.round(x+((e.clientX-r.left)/r.width-.5)*view.width/tile)
   const v=Math.round(y+((e.clientY-r.top)/r.height-.58)*view.height/tile)
   let id=stops.findIndex(r=>r.person&&Math.abs(spotOf(r).x-u)<=1&&v>=spotOf(r).y-2&&v<=spotOf(r).y+1)
   if(id<0)id=stops.findIndex((r,i)=>i<places.length?Math.abs(r.x-u)<=2&&v>=r.y-4&&v<=r.y+1:Math.abs(r.x-u)<=1&&Math.abs(r.y-v)<=1)
   if(id<0&&u>=107&&u<=111&&v>=124&&v<=127)id=stopOf('site0')
   if(id<0)navigate(u,v)
   else navigate(...beside(stops[id]),id)
  }
  view.onpointermove=e=>{
   if(!fingers.has(e.pointerId))return
   fingers.set(e.pointerId,[e.clientX,e.clientY])
   if(fingers.size!==2)return
   const [a,b]=[...fingers.values()],now=Math.hypot(a[0]-b[0],a[1]-b[1])
   if(spread>20&&Math.abs(now-spread)>12){zoom(now/spread);spread=now}
  }
  view.onpointerup=view.onpointercancel=view.onpointerleave=e=>fingers.delete(e.pointerId)
  view.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.1:1/1.1)}
  window.addEventListener('blur',halt)
  document.addEventListener('visibilitychange',()=>{if(document.hidden){halt();if(active)remember()}})
  window.addEventListener('pagehide',()=>{if(active)remember()})
  // The small map fills in right after the first picture is on screen.
  setTimeout(chart,30)
 }
 function chart(){
  const paper=document.createElement('canvas');paper.width=paper.height=128
  const base=paper.getContext('2d')
  const palette={...colors,sea:'#1f7388',river:'#4bc5d8',falls:'#d9fbff',bridge:'#d78544',road:'#ffe39c',grass:'#83ad61'}
  for(let row=0;row<128;row++)for(let col=0;col<128;col++){
   base.fillStyle=palette[kind(col*2,row*2)];base.fillRect(col,row,1,1)
  }
  for(const [,u,v] of places){
   base.fillStyle='#4e3343';base.fillRect(u/2-2,v/2-2,5,5)
   base.fillStyle=cream;base.fillRect(u/2-1,v/2-1,3,3)
  }
  map=paper
 }
 function compass(){
  const overlay=radar.getContext('2d')
  if(!map)return
  overlay.drawImage(map,0,0)
  if(course.length){
   overlay.fillStyle='#ffce50'
   for(const [a,b] of course)overlay.fillRect(a/2,b/2,1.5,1.5)
  }
  const target=siteStop(objective().site)
  if(target>=0){overlay.fillStyle='#ee3e34';overlay.fillRect(stops[target].x/2-3,stops[target].y/2-3,6,6);overlay.fillStyle='#ffe57d';overlay.fillRect(stops[target].x/2-2,stops[target].y/2-2,4,4)}
  overlay.fillStyle='#102938';overlay.fillRect(x/2-4,y/2-4,9,9)
  overlay.fillStyle='#fff9e4';overlay.fillRect(x/2-3,y/2-3,7,7)
  overlay.fillStyle='#ee3e34';overlay.fillRect(x/2-2,y/2-2,5,5)
 }
 // Choose one unseen tile block beyond the leading edge. Visible blocks are
 // touched each draw, so reserve at least one LRU slot for the candidate.
 function ahead(cache,ox,oy,w,h,vx,vy){
  const left=Math.max(0,Math.floor(ox/256)),right=Math.min(15,Math.floor((ox+w-1)/256))
  const top=Math.max(0,Math.floor(oy/256)),bottom=Math.min(15,Math.floor((oy+h-1)/256))
  if((right-left+1)*(bottom-top+1)>=24)return null
  const col=vx<0?left-1:right+1,row=vy<0?top-1:bottom+1
  if(vx&&col>=0&&col<16)for(let b=top;b<=bottom;b++)if(!cache.has(col+b*16))return [col,b]
  if(vy&&row>=0&&row<16)for(let a=left;a<=right;a++)if(!cache.has(a+row*16))return [a,row]
  return null
 }
 let pending=null
 function prefetch(ox,oy,w,h,season){
  if(pending!==null||typeof requestIdleCallback!=='function')return
  const next=ahead(chunks,ox,oy,w,h,dx,dy)
  if(!next)return
  const startX=x,startY=y
  pending=requestIdleCallback(deadline=>{
   pending=null
   if(!active||paused()||document.hidden||autoLow||arch.almanac.low||deadline.timeRemaining()<6)return
   if(season!==Letters.season()||Math.hypot(x-startX,y-startY)>2||view.width!==w||view.height!==h)return
   if(!chunks.has(next[0]+16*next[1]))chunk(...next,season)
  })
 }
 function chunk(cx,cy,season){
  const id=cx+cy*16
  if(chunks.has(id)){
   const cached=chunks.get(id)
   chunks.delete(id)
   chunks.set(id,cached)
   return cached
  }
  const shorelines=[]
  const layer=document.createElement('canvas')
  layer.width=layer.height=256
  const original=c
  try{
   c=layer.getContext('2d')
   for(let a=0;a<16;a++)for(let b=0;b<16;b++){
    const u=cx*16+a,v=cy*16+b
    const type=extra.has(u+size*v)&&kind(u,v)==='sea'?'sand':built[0]&&footbridge(u,v)||built[1]&&pier(u,v)?'bridge':kind(u,v)
    const detail=(u*71+v*119+u*v)%397
    ground(a*tile,b*tile,type,detail,season,kind(u,v+1),kind(u,v-1))
    if(type==='sand'){
     const coast=Number(kind(u,v-1)==='sea')|Number(kind(u+1,v)==='sea')<<1|
      Number(kind(u,v+1)==='sea')<<2|Number(kind(u-1,v)==='sea')<<3
     Breeze.wrack(box,a*tile,b*tile,coast,detail)
    }
    if(type==='sea'||type==='river'){
     const mask=Breeze.coast(u,v,wet)
     if(mask){
      Breeze.surf(box,a*tile,b*tile,mask,0,true)
      shorelines.push([u*tile,v*tile,mask])
     }
    }
   }
  }finally{c=original}
  if(chunks.size>=24)chunks.delete(chunks.keys().next().value)
  const cached={layer,shorelines}
  chunks.set(id,cached)
  return cached
 }
 function key(e){
  const k=e.key.toLowerCase(),action=Controls.which(Controls.data,k)
  if(k==='escape'){
   if(hidden)photo();else if(!menu.hidden)menu.hidden=true;else $('menu').click()
   return true
  }
  if(!action&&k==='n'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){Street.open();return true}
  if(action==='photo'){photo();return true}
  if(hidden)return true
  if(action==='guide'){halt();menu.hidden=!menu.hidden;if(!menu.hidden)menu.firstChild.focus();return true}
  if(!menu.hidden)return false
  if(!action&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&/^[0-9]$/.test(k)){
   e.preventDefault()
   tools.children[(Number(k)+9)%10].click()
   return true
  }
  if(!action&&k==='u'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){atlas();return true}
  if(!action&&k==='q'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){profile();return true}
  if(action==='use'){e.preventDefault();press();return true}
  if(action==='bag'){halt();Satchel.open();return true}
  if(['up','down','left','right','run'].includes(action)){
   e.preventDefault();held.add(action);if(action!=='run'){course=[];dest=null;after=null}
   return true
  }
  return false
 }
 const keyup=e=>held.delete(Controls.which(Controls.data,e.key.toLowerCase()))
 function readPad(){
  const g=[...navigator.getGamepads?.()||[]].find(Boolean)
  if(!g){
   if(gamepad.on)held.delete('padrun')
   if(gamepad.x||gamepad.y)horizontal=vertical=0
   gamepad={};return
  }
  const down=i=>!!g.buttons[i]?.pressed,tap=i=>down(i)&&!gamepad[i]
  const open=paused(),ax=Math.abs(g.axes[0])>.25?g.axes[0]:0,ay=Math.abs(g.axes[1])>.25?g.axes[1]:0
  if(!open&&menu.hidden){
   if(ax||ay){course=[];dest=null;after=null;horizontal=ax;vertical=ay}
   else if(gamepad.x||gamepad.y)horizontal=vertical=0
   if(tap(0))press();else if(tap(2))root.querySelector('.guide').click();else if(tap(3))Satchel.open();else if(tap(9))$('menu').click()
  }else{
   const box=document.querySelector('dialog[open]')||(!$('shade').hidden?$('shade'):menu)
   const list=[...box.querySelectorAll('button:not(:disabled)')].filter(b=>b.offsetParent)
   const at=list.indexOf(document.activeElement)
   if(tap(13)||tap(15))list[(at+1)%list.length]?.focus()
   if(tap(12)||tap(14))list[(at-1+list.length)%list.length]?.focus()
   if(tap(0))(at<0?list[0]:list[at])?.click()
   if(tap(1)){if(!menu.hidden)menu.hidden=true;else if(!$('shade').hidden&&s.end<0)retreat()}
  }
  const next={on:true,x:ax,y:ay}
  g.buttons.forEach((b,i)=>next[i]=b.pressed)
  gamepad=next
  down(5)?held.add('padrun'):held.delete('padrun')
 }
 function move(dt){
  const on=k=>Number(held.has(k))
  let vx=horizontal+on('right')-on('left'),vy=vertical+on('down')-on('up')
  if(course.length){
   vx=course[0][0]-x;vy=course[0][1]-y
   if(Math.hypot(vx,vy)>1.6){[x,y]=course.shift();return true}
  }
  const length=Math.hypot(vx,vy)
  if(!length)return false
  if(!moved){moved=true;lessonStep()}
  dx=Math.sign(Math.round(vx*2));dy=Math.sign(Math.round(vy*2))
  const fast=held.has('run')||held.has('padrun')||padRun
  const step=Math.min(course.length?length:9,dt*(course.length?22:fast?11:6)*(Homestead.eaten(arch.homestead,s.day,1)?1.35:1)*(riding?1.5:bike?1.35:1)*(1+Ripple.gain(arch,0)/100))
  const u=x+step*vx/length,v=y+step*vy/length
  if(walk(Math.round(u),Math.round(y)))x=u
  if(walk(Math.round(x),Math.round(v)))y=v
  if(course.length&&Math.hypot(x-course[0][0],y-course[0][1])<.001){
   ;[x,y]=course.shift()
   if(!course.length&&after){const go=after;after=null;halt();remember();queueMicrotask(go)}
  }
  return true
 }
 let wasMoving=false,area='',mirror=null,prints=[],stride=0
 // What the traveller is doing with their hands. Purely for show: the save was written before it starts.
 let doing=null,turnTo=null,rested=0,stock=null,owed=[],nextPop=0
 const greeted=new Map(),moods=new Map()
 const facing={site0:[1,-1],site1:[0,1],site2:[0,-1]}
 function perform(name,{item='',spot=''}={}){
  gesture=null
  if(bike&&['stretch','look','doze'].includes(name))return
  bike=false
  if(!active||!Motion.acts[name]||Motion.calm())return
  if(riding)mount()
  doing={name,item,at:0,hit:0,...Motion.acts[name]}
  turnTo=facing[spot]||null;rested=0
 }
 function rest(name){if(!name||doing?.name===name)doing=null}
 function work(ms){
  if(!doing)return null
  if(!doing.at){doing.at=ms;if(turnTo)[dx,dy]=turnTo}
  const t=doing.length?(ms-doing.at)/doing.length:0
  if(t>=1){doing=null;return null}
  while(doing.hit<doing.hits.length&&t>=doing.hits[doing.hit]){
   doing.hit++
   const side=dx||1,low=['chip','straw','seed','drop'].includes(doing.burst)
   Motion.burst(doing.burst,x*tile+side*(doing.burst==='drop'?15:low?12:0),y*tile-(doing.burst==='drop'?7:low?5:26),doing.burst==='heart'?2:9,side)
   Sound.work(doing.sound)
  }
  const line=doing.name==='fish'?(dx?[w2+dx*26,h2+10]:[w2+20,h2+42]):null
  return {name:doing.name,t,item:doing.item,line}
 }
 let w2=0,h2=0
 // Whatever a saved action added floats up over the traveller, whichever screen it came from.
 function tally(){
  const next=new Map(Satchel.items(arch,s).map(r=>[r.id,[r.name,r.count]]))
  next.set('coins',['貝幣',arch.home.coins])
  if(stock)for(const [id,[name,n]] of next){const more=n-(stock.get(id)?.[1]??0);if(more>0)owed.push(['+'+more+' '+name,id==='coins'?'coin':id==='b1'?'fish':''])}
  stock=next
  if(owed.length>5){const rest=owed.length-4;owed=owed.slice(0,4).concat([['還有 '+rest+' 種','']])}
 }
 function float(ms){
  if(!owed.length||ms<nextPop)return
  const [text,kind]=owed.shift(),e=document.createElement('b')
  nextPop=ms+520;e.className='pop '+kind;e.textContent=text
  root.append(e);setTimeout(()=>e.remove(),1500)
 }
 // Neighbours look up when the traveller comes near, and show what is on their mind.
 function greet(ms){
  for(const r of everyone()){
   const m=r.at,away=Math.hypot(m.x-x,m.y-y),near=away<3.2,met=greeted.get(r.name)
   if(away>30&&!met){moods.delete(r.name);continue}
   if(r.close&&!moods.has(r.name)&&Math.random()<.004)moods.set(r.name,[['heart','note','sun'][floor(Math.random()*3)],ms+2200])
   if(near&&!met){
    greeted.set(r.name,true)
    const inviting=r.i!==undefined&&DailyLife.available(arch,s,r.i,Townsfolk.people.length)
    moods.set(r.name,[inviting?'wave':mood(r),ms+2600])
    if(inviting)toast(r.name+'正在向你招手。')
   }
   else if(!near&&met&&Math.hypot(m.x-x,m.y-y)>6)greeted.delete(r.name)
   // Now and then someone hums or daydreams on their own.
   if(!near&&!moods.has(r.name)&&Math.random()<.0006)moods.set(r.name,[s.energy<=1?'zzz':['note','sun','dots','fish'][floor(Math.random()*4)],ms+2400])
   if(moods.get(r.name)?.[1]<ms)moods.delete(r.name)
  }
 }
 function mood(r){
  if(r.job&&r.i!==undefined)return s.energy<=0?'zzz':r.i<100?Townsfolk.mood(r.i):Annals.mood(r.i-100)
  if(r.kin||r.id>2)return s.energy<=1?'zzz':['note','sun','dots'][(r.id+s.day)%3]
  if(s.votes[r.id]<0&&s.bag[r.id]>=2||s.festival>=0&&Tide.canBuild(s,r.id))return 'bang'
  if(s.bread&&s.gifts[r.id]!==s.day&&s.friends[r.id]<3)return 'bang'
  return s.friends[r.id]?'heart':s.votes[r.id]<0?'ask':'note'
 }
 function emote(key,name){const r=stops[stopOf(key)];const who=everyone().find(p=>p.at===r?.at);if(who)moods.set(who.name,[name,performance.now()+3200])}
 let autoLow=false,qualitySample
 function render(ms){
  if(!active)return
  raf=requestAnimationFrame(render)
  if(document.hidden){last=ms;return}
  readPad()
  const shape=innerWidth+'×'+innerHeight+s.day+s.energy+s.end
  // The float keeps bobbing behind the fishing panel. Every other panel pauses the harbor.
  if((paused()||!menu.hidden)&&painted===shape&&!casting){last=ms;return}
  const idle=paused()||!menu.hidden
  if(arch.almanac.low){
   if(ms+.5<nextPaint)return
   if(ms-nextPaint>=1000/30)nextPaint=ms
   nextPaint+=1000/30
  }
  qualitySample??=Breeze.governor()
  autoLow=qualitySample(idle||arch.almanac.low?0:ms-last)
  if(!idle)stroll(Math.min(.05,(ms-last)/1000))
  if(!idle)follow(ms)
  const moving=!idle&&!hidden&&move(Math.min(.05,(ms-last)/1000))
  const dt=Math.min(.05,(ms-last)/1000)
  last=ms
  if(!idle||casting){Motion.drift(dt);if(!idle){float(ms);greet(ms)}}
  if(moving){gesture=null;doing=null;rested=ms}
  else if(!gesture&&!idle&&!doing&&!hidden&&ms-rested>9000){if(rested)perform(s.energy<=1?'doze':['stretch','look'][floor(ms/1000)%2]);rested=ms}
  if(moving){
   const u=Math.round(x),v=Math.round(y),quick=held.has('run')||held.has('padrun')||padRun
   const under=pier(u,v)||crossing(u)&&Math.abs(y-135)<3?'bridge':kind(u,v),trace=prints.at(-1)
   if(ms>stride){stride=ms+(quick?210:320);Sound.foot(riding?'bridge':under,Letters.season(),quick||riding);if(quick&&!Motion.calm())Motion.burst(Sound.floorOf(under,Letters.season())==='snow'?'snow':'dust',x*tile-dx*5,y*tile-1,4,-dx)}
   if(['sand','snow'].includes(Sound.floorOf(under,Letters.season()))&&(!trace||Math.hypot(trace[0]-x,trace[1]-y)>.7)){
    prints.push([x,y,ms,trace?.[3]===1?-1:1,dx,dy])
    if(prints.length>60)prints.shift()
   }
  }
  if(!idle)heel()
  if(wasMoving&&!moving)remember()
  wasMoving=moving
  // Hidden places appear on the map only when someone walks close to them.
  const zone=secrets.concat(portal.map(p=>['',...p])).map(([,a,b])=>Number(Math.hypot(a-x,b-y)<7)).join('')
  if(zone!==area){area=zone;const id=dest===null?null:stops[dest]?.id;populate();if(id!==null){dest=stopOf(id);if(dest<0)dest=null}}
  draw(ms,moving)
  painted=shape
 }
 // People change a few pixels at a time, so each is painted twelve times a second and copied in between.
 const portraits=new Map()
 function portrait(key,mark,a,b,paint){
  let e=portraits.get(key)
  if(!e){e={mark:'',view:document.createElement('canvas')};e.view.width=96;e.view.height=88;portraits.set(key,e)}
  if(e.mark!==mark){
   const old=c,before=seed
   try{c=e.view.getContext('2d');c.clearRect(0,0,96,88);paint(48,68)}finally{c=old;seed=before}
   e.mark=mark
  }
  c.drawImage(e.view,Math.round(a)-48,Math.round(b)-68)
 }
 function draw(ms,moving,bare=false){
  const still=steady.matches||Controls.data.calm,time=still?0:ms/1000
  const season=Letters.season(),sky=Letters.weather()
  const low=arch.almanac.low||autoLow,wind=sky==='東風'?-1:sky==='西風'?1:0
  const sun=s.end>=0||sky==='海霧'||sky==='陣雨'?0:s.energy
  if(paintKey!==String(season)){chunks.clear();paintKey=String(season)}
  compass()
  const h=Math.round((innerWidth<innerHeight?435:348)/arch.journey.zoom/Controls.data.zoom),w=Math.round(h*innerWidth/innerHeight)
  if(view.width!==w||view.height!==h){view.width=w;view.height=h}
  const ox=Math.round(x*tile-w/2),oy=Math.round(y*tile-h*.58)
  const original=c,previousSeed=seed
  try{
   c=ctx
   box(0,0,w,h,'#237ea0')
   for(let a=Math.max(0,floor(ox/256));a<=Math.min(15,floor((ox+w-1)/256));a++){
    for(let b=Math.max(0,floor(oy/256));b<=Math.min(15,floor((oy+h-1)/256));b++){
     const {layer,shorelines}=chunk(a,b,season)
     ctx.drawImage(layer,a*256-ox,b*256-oy)
     if(!low)for(const [u,v,mask] of shorelines){
      if(u>=ox-tile&&v>=oy-tile&&u<ox+w&&v<oy+h)
       Breeze.surf(box,u-ox,v-oy,mask,time*2+(u+v)*.07)
     }
    }
   }
   if(moving&&!low)prefetch(ox,oy,w,h,season)
   if(!low&&s.end<0&&s.energy>1)skyglass(ox,oy,w,h,time,false)
   footprints(ox,oy,ms,season)
   if(course.length&&!hidden){
    const [u,v]=course[0],r=Math.atan2(v-y,u-x)
    for(let k=-3;k<=3;k++){
     const along=22-Math.abs(k)
     box(Math.round(w*.5+along*Math.cos(r)-k*Math.sin(r)),Math.round(h*.58+along*Math.sin(r)+k*Math.cos(r)),2,2,'#ffdc67')
    }
   }
   // Use viewport bounds once per frame without allocating point iterators.
   const rx=w/32,ry=h/32
   for(let j=0;j<course.length;j++){
    const point=course[j],u=point[0],v=point[1]
    if(Math.abs(u-x)<rx&&Math.abs(v-y)<ry)oval(u*tile-ox,v*tile-oy,2,2,cream)
   }
   falls(ox,oy,w,h,time)
   const shown=(a,b,r=40)=>a>-r&&a<w+r&&b>-20&&b<h+90
   if(shown(107*tile-ox,124*tile-oy,100))field(107*tile-ox-8,124*tile-oy-8)
   for(const g of grounds)if(g.under&&shown(g.mid[0]*tile-ox,g.mid[1]*tile-oy,g.reach||130))g.under(ox,oy,time)
   if(built[0]){const a=(river(121)+5)*tile-ox,b=121*tile-oy;if(shown(a,b))wheel(a,b,time)}
   // Trees, people and buildings share one back-to-front order.
   const sprites=[],busy=hidden?studio.act(time):gesture?{name:gesture,t:.5}:still?null:work(ms),fast=held.has('run')||held.has('padrun')||padRun
   w2=w/2;h2=h*.58
   for(let v=Math.max(0,floor(oy/tile));v<=Math.min(size-1,(oy+h)/tile+5);v++)for(let u=Math.max(0,floor(x-w/32)-1);u<=Math.min(size-1,x+w/32+1);u++){
    if(!woods[u+size*v])continue
    if(!low)Breeze.cast(box,u*tile-ox,v*tile-oy,10,sun)
    const sway=still||low?0:Math.round(sin(time*1.9+u*.47+v*.08)*(.85+.45*sin(time*.8+u*.1)))+wind
    sprites.push([v,()=>{
     const n=1+u*43+v*79,type=season===3||kind(u,v)==='snow'?3:season===0&&u%3===0?2:Number(season===2),paint=(a,b)=>{seed=n;tree(a,b,11,type,sway)}
     if(Math.abs(x-u)<1.5&&v>=y&&v-y<3){c.globalAlpha=.35;paint(u*tile-ox,v*tile-oy);c.globalAlpha=1}
     else Stroll.stamp('tree'+n+'.'+type+'.'+sway,64,60,32,48,()=>paint(32,48))(u*tile-ox,v*tile-oy)
    }])
   }
   for(let v=Math.max(1,floor(oy/tile));v<=Math.min(size-1,floor((oy+h)/tile)+1);v++)for(let u=Math.max(0,floor(ox/tile));u<=Math.min(size-1,floor((ox+w)/tile));u++){
    const n=(u*71+v*119+u*v)%397
    if(!low&&season!==3&&n%17===0&&kind(u,v)==='grass'&&!woods[u+size*v]){
     const lean=still?0:Math.round(sin(time*2+u*.5+v*.12)+wind*.5)
     const a=u*tile-ox+5,b=v*tile-oy+7
     box(a-2+lean,b+1,2,2,'#609751');box(a+1+lean,b,2,1,'#e5ee8a');box(a,b,1,4,'#448554');box(a+lean,b-2,1,3,'#539859')
     if(n%2)box(a+lean-1,b-3,3,2,season===0?'#ffc9dd':'#fff3ac')
    }
    if(!low&&n%13===0&&kind(u,v)==='sea'&&wet(u,v)&&wet(u-1,v)&&wet(u+1,v)){
     const phase=time*.95+n,dir=Math.cos(phase)<0?-1:1
     for(let k=0;k<3;k++){
      const a=u*tile-ox+Math.round(sin(phase)*9)+k*5-4
      const b=v*tile-oy+4+k*4+Math.round(sin(time*2+k))
      box(a,b,4,2,'#174c74a6');box(a+(dir>0?-1:4),b-1,1,3,'#15476e88')
      box(a+1,b,2,1,'#a5dcca9e')
     }
    }
    if(n%4===0&&kind(u,v)==='river'&&kind(u,v-1)==='grass'&&wet(u,v))sprites.push([v-.6,()=>reeds(u*tile-ox,v*tile-oy+1,n,time,season)])
   }
   for(const [i,[,a,b]] of places.entries()){
    const px=a*tile-ox,py=b*tile-oy
    if(!shown(px,py,60))continue
    if(!low)Breeze.cast(box,px,py,25,sun)
    sprites.push([b-.4,()=>{
     const behind=Breeze.behind(x-a,y-b,i===1||i===16)
     if(behind){c.save();c.globalAlpha=.38}
     if(i===16){mill(px,py,time);if(behind)c.restore();return}
     house(px,py,i,time)
     if(season===3||kind(a,b)==='snow')snowcap(px,py,i)
     Breeze.facade(box,px,py,{distance:Math.hypot(x-a,y-b),still,time:time+i*.37,low,wind})
     if(!low)Breeze.eaves(box,px,py,sky,time,season,s.end>=0||s.festival>=0||s.day%28===0,s.end>=0||s.energy<=1)
     if(behind)c.restore()
    }])
   }
   const at=(a,b,fn,r)=>{const px=a*tile-ox,py=b*tile-oy;if(shown(px,py,r))sprites.push([b,()=>fn(px,py)])}
   at(147,127.6,logs)
   const [farm,lamp,treeStory]=arch.cove.branch
   if(farm)at(farm===1?121:125,131,(a,b)=>{
    for(let j=0;j<5;j++){box(a+j*3,b-6,1,6,'#44834b');box(a+j*3-1,b-8,3,3,farm===1?'#ffcd55':'#ff8491')}
   })
   if(lamp)at(lamp===1?125:130,133,(a,b)=>{
    box(a,b-14,2,14,wood);box(a-2,b-16,6,7,ink);box(a-1,b-15,4,5,lamp===1?'#ff6840':'#64cfea')
   })
   if(treeStory)at(131,129,(a,b)=>{
    box(a,b-13,2,13,wood)
    if(treeStory===1)for(let i=0;i<5;i++)box(a+i*3,b-12+i%2,3,5,i%2?'#f57560':'#ffdc66')
    else{box(a-5,b-13,12,8,ink);box(a-4,b-12,10,6,cream);box(a-2,b-10,6,1,wood)}
   })
   for(const g of grounds)if(g.stand)at(g.mid[0],g.mid[1],(a,b)=>g.stand(a,b,time),90)
   Annals.lots.forEach(([u,v],k)=>at(u,v,(a,b)=>Annals.house(k,a,b,time),80))
   if(event>=0){const [a,b]=Happenings.list[event][1];at(a,b-.3,(u,v)=>Happenings.draw(event,u,v,time),70)}
   for(const [a,b,fn] of Manor.things(time))at(a,b,fn,120)
   for(const r of stops){
    if(r.treasure!==undefined)at(r.x,r.y,(a,b)=>drawTreasure(a,b,r.treasure,still||low?0:time))
    if(r.id==='cat')at(r.x,r.y,(a,b)=>Homestead.cat(a,b,arch.homestead.cat[3],Errand.back(arch.errand,s.day)?0:Math.round(sin(time*7)),sin(time*.7)>0?1:-1,Errand.back(arch.errand,s.day),time),40)
    if(r.id==='kid')at(r.x,r.y,(a,b)=>Heir.child(a,b,arch.heir,s.day,0,time,...(Math.hypot(r.x-x,r.y-y)<3?[Math.sign(Math.round(x-r.x)),1]:[sin(time*.5)>0?1:-1,1]),Math.hypot(r.x-x,r.y-y)<3?null:{name:'cheer',t:(time%1.6)/1.6}),40)
    if(typeof r.id==='string'&&(r.id.startsWith('trail')||r.near&&r.treasure===undefined))at(r.x,r.y+.2,(a,b)=>Trail.mark(a,b,time,r.near),50)
   }
   if(built[2])at(132,127.4,longTable,60)
   if(built[1])at(126.5,134,(a,b)=>boat(a,b+Math.round(sin(time*1.5))))
   const now=Courier.step(arch.courier,s.day)
   if(now==='choose'||now==='evening'){at(112,117.4,cart);at(113,118,(a,b)=>person(a,b,8,0,time))}
   if(now==='find')at(105,128,(a,b)=>{box(a-6,b-9+sin(time*4)*2,13,9,ink);box(a-5,b-8+sin(time*4)*2,11,7,cream);box(a-1,b-5+sin(time*4)*2,3,3,'#d65336')})
   if(!hidden||studio.people)for(const r of crowd){const m=r.at,go=m.path.length>0,by=!go&&greeted.has(r.name);at(m.x,m.y,(a,b)=>{
    const step=go?Math.round(sin(ms/1000*13+r.i)):0,[dx,dy]=by?[Math.sign(Math.round((x-m.x)/1.2)),y<m.y-1?-1:Math.abs(x-m.x)>1.5&&Math.abs(y-m.y)<1?0:1]:[m.dx,m.dy]
    const wave=by&&moods.get(r.name)?.[0]==='wave'
    const act=go||r.i>99||still?null:wave?{name:'wave',t:time%1}:by?null:Townsfolk.busy(r.i,time,shift())
    portrait(r.i,[step,dx,dy,act?.name,floor((time+r.i)*12),r.job,s.day].join(),a,b,(u,v)=>(r.i<100?Townsfolk:Annals).draw(r.i%100,u,v,step,time+r.i,dx,dy,act))
   })}
   if(!hidden||studio.people)for(const r of residents){const m=r.at,go=m.path.length>0;at(m.x,m.y,(a,b)=>person(a,b,r.kin?4+r.id:r.id<3?r.id:6+r.id%6,go?Math.round(sin(ms/1000*15)):0,time,...(go||!greeted.has(r.name)?[m.dx,m.dy]:[Math.sign(Math.round((x-m.x)/1.2)),y<m.y-1?-1:Math.abs(x-m.x)>1.5&&Math.abs(y-m.y)<1?0:1])))}
   if(pet)at(pet[0],pet[1]-.05,(a,b)=>Homestead.cat(a,b,arch.homestead.cat[3],pet[3]?Math.round(sin(ms/60)):0,pet[2],pet[4],time))
   const mound=stops[stopOf('dig')]
   if(mound)at(mound.x,mound.y-.2,(a,b)=>{oval(a,b-1,7,3,'#8a5a3a');oval(a,b-3,5,2,'#a5714a');if(sin(time*4)>0){box(a-1,b-9,3,1,'#fff7cf');box(a,b-10,1,3,'#fff7cf')}})
   const dark=s.end>=0||s.energy<=1
   Wildlife.draw(sprites,{ox,oy,w,h},kind,(a,b)=>walk(a,b)&&!['road','bridge','stairs'].includes(kind(a,b)),season,dark,low?0:time)
   for(const [u,v] of lamps)at(u,v,(a,b)=>{
    box(a-1,b-23,3,25,'#293849');box(a-4,b-28,9,7,'#293849')
    box(a-3,b-27,7,5,s.energy<=2||s.end>=0?'#ffd88b':'#d8b98b')
    box(a-5,b-29,11,2,'#374553')
    box(a-2,b-31,5,2,'#216664');box(a,b-33,1,2,'#ffdc89')
    box(a-2,b-26,2,3,'#fff6cd');box(a-3,b,7,2,'#253c45')
   })
   const stride2=moving?Math.round(sin(ms/1000*(fast?25:19))):0
   if(horse&&arch.hearth.pony)at(horse[0],horse[1],(a,b)=>{for(const k of [0,1])Hearth.pony(a,b,arch.hearth.pony,0,time,horse[2],0,k)})
   sprites.push([y+.01,()=>{
    if(bike)return cycle(w/2,h*.58,time,moving)
    if(!riding)return person(w/2,h*.58,3,stride2,time,dx,dy,busy,fast)
    Hearth.pony(w/2,h*.58,arch.hearth.pony,stride2,time,dx,dy,0);person(w/2,h*.58-13-Math.abs(stride2),3,0,time,dx,dy,{name:'ride',t:0});Hearth.pony(w/2,h*.58,arch.hearth.pony,stride2,time,dx,dy,1)
   }])
   sprites.sort((a,b)=>a[0]-b[0])
   if(low)for(const [,paint] of sprites)paint()
   else{
    // Everything that stands goes on one clear sheet, which serves both the reflection and the scene.
    mirror??=document.createElement('canvas')
    if(mirror.width!==w||mirror.height!==h){mirror.width=w;mirror.height=h}
    c=mirror.getContext('2d');c.clearRect(0,0,w,h);c.globalAlpha=1
    for(const [,paint] of sprites)paint()
    c=ctx;reflect(ox,oy,w,h,time);ctx.drawImage(mirror,0,0)
   }
   // Closest names win. A crowded name moves up a line, and hides when there is no room.
   const scale=innerHeight/h,letter=parseFloat(getComputedStyle(root).fontSize),taken=[]
   const order=stops.map((r,i)=>[Math.hypot(spotOf(r).x-x,spotOf(r).y-y)+(i<places.length?0:-1),i]).sort((a,b)=>a[0]-b[0])
   order.forEach(([,i])=>{
    const r=stops[i],label=signs[i],a=spotOf(r).x*tile-ox,b=spotOf(r).y*tile-oy
    label.hidden=hidden||a<-20||a>w+20||b<0||b>h+40||i<places.length&&Math.hypot(x-r.x,y-r.y)<2
    // Hands at work are not to be covered by the name of the place.
    if(doing&&!r.person&&Math.abs(a-w/2)<60&&Math.abs(b-h*.58)<60)label.hidden=true
    if((r.crowd||r.near)&&Math.hypot(spotOf(r).x-x,spotOf(r).y-y)>4.5)label.hidden=true
    if(label.hidden)return
    label.style.left=a/w*100+'%'
    let top=(i<places.length?b+2:r.person?b-38:b-(r.up??26))*scale
    const half=r.name.length*letter/2+8,height=letter*1.6+6
    const clash=()=>taken.some(([p,q,n])=>Math.abs(p-a*scale)<n+half&&Math.abs(q-top)<height)
    for(let k=0;k<2&&clash();k++)top-=height
    if(clash()){label.hidden=true;return}
    taken.push([a*scale,top,half])
    label.style.top=top+'px'
    // Quest figures such as the hurt courier stand still and have no walk of their own.
    if(r.person&&r.at)r.at.lift=b-38-top/scale
   })
   waterway(ox,oy,w,h,time)
   square(ox,oy,w,h)
   Chronicle.draw(ox,oy,w,h,time)
   if(!low&&!still&&!hidden&&!riding&&!bike){
    const a=w/2,b=h*.58
    if(moving&&stride2){for(const side of [-1,1])box(a+side*5-dx*4,b-1-Math.floor(time*12)%4,2,1,'#fff2caa8')}
    if(moving&&fast&&stride2)for(let j=1;j<=3;j++)box(a-dx*(6+j*3)-j,b-dy*j*3-j,4-j,1,'#fff1ccbb')
    if(busy?.name==='fish'&&busy.line){
     const f=Math.floor(time*8)%7
     box(busy.line[0]-f,busy.line[1],f*2+1,1,'#e5ffffaa')
    }
    if(['sow','reap','chop','water'].includes(busy?.name)){
     const n=Math.floor(busy.t*16)%8
     for(const dir of [-1,1])box(a+(dx||1)*12+dir*n,b-3-Math.round(sin(n*.4)*5),2,2,busy.name==='water'?'#aceaff':'#ffe7a6')
    }
   }
   if(!low&&!still&&season!==3)Breeze.flutter(box,w,h,time,season)
   if(!still)Motion.paint(ox,oy)
   if(!hidden||studio.people)for(const r of everyone()){
    const say=moods.get(r.name)
    if(say&&shown(r.at.x*tile-ox,r.at.y*tile-oy))Motion.bubble(r.at.x*tile-ox,r.at.y*tile-oy-42-(r.at.lift||0)+(still?0:Math.round(sin(time*4))),say[0])
   }
   if(expression&&ms<expression[1])Motion.bubble(x*tile-ox,y*tile-oy-38,expression[0])
   if(s.end>=0||s.festival>=0)lanterns(ox,oy,w,h,time)
   box(0,0,w,h,Almanac.light(s)[1])
   if(!low)Breeze.veil(box,w,h,s.end>=0?0:s.energy,sky,time)
   if(s.end>=0||s.energy<=1)box(0,0,w,h,s.energy&&s.end<0?'#2a1c4a33':'#0d1a4a5c')
   if(!low&&(s.end>=0||s.energy<=2))seaLight(ox,oy,w,h,still?0:time,s.end>=0||s.energy<2)
   if(!low&&(s.end>=0||s.energy<=1)){skyglass(ox,oy,w,h,time,true);glints(ox,oy,w,h,time)}
   if(s.end>=0||s.energy<=2){
    const lights=lamps.map(([u,v])=>[u*tile-ox,v*tile-oy-24,44,'255,205,126'])
    for(const [i,[,a,b]] of places.entries())for(const u of i===16?[0]:[-14,14])lights.push([a*tile-ox+u,b*tile-oy-14,31,'255,186,109'])
    lights.push([186*tile-ox+30,184*tile-oy-60,88,'255,228,158'])
    const visible=lights.filter(([a,b,r])=>a>-r&&a<w+r&&b>-r&&b<h+r)
    Wildlife.glow(ctx,visible,low?0:time,s.end>=0||!s.energy?1:s.energy===1?.78:.42)
   }
   Breeze.air(box,{w,h,sky,season,time,still,low,storm:season===1||s.day%2===0,rainbow:sun>0&&Happenings.list[event]?.[0]==='雨後的彩虹'})
   if(hidden){Motion.tint(ctx,w,h,studio.look);if(!bare)Motion.border(ctx,w,h,studio.frame,1,studio.title())}
  }finally{c=original;seed=previousSeed}
  near=-1
  let best=1.5
  stops.forEach((r,i)=>{const d=Math.hypot(x-spotOf(r).x,y-spotOf(r).y)-(r.person?.3:0);if(d<best){best=d;near=i}})
  // Whoever the traveller came to see goes first, even when someone else stands closer.
  if(dest!==null&&stops[dest]&&Math.hypot(x-spotOf(stops[dest]).x,y-spotOf(stops[dest]).y)<1.8)near=dest
  const label=hidden?'儲存照片':near<0?'附近地點':stops[near].verb+stops[near].name
  const title=course.length&&dest!==null?'前往'+stops[dest].name+' · '+course.length:'回聲港 · '+Almanac.light(s)[0]
  if(use.textContent!==label)use.textContent=label
  if(status.textContent!==title)status.textContent=title
 }
 function falls(ox,oy,w,h,time){
  for(let v=88;v<=91;v++){
   const b=v*tile-oy
   if(b<-20||b>h)continue
   for(let u=river(v)-3;u<=river(v)+3;u++){
    const a=u*tile-ox
    for(let j=0;j<4;j++)box(a+j*4,b+(j*7+time*38)%13,2,6,'#ffffffb0')
   }
  }
  const b=92*tile-oy
  if(b>-20&&b<h)for(let u=river(92)-3;u<=river(92)+3;u++)oval(u*tile-ox+8,b+2+sin(time*5+u)*2,8,4,'#f2ffffc0')
 }
 function wheel(x,y,time){
  shadow(x,y,18)
  for(let j=0;j<8;j++){
   const a=time*.9+j*Math.PI/4
   line(x,y-16,x+Math.cos(a)*17,y-16+sin(a)*17,wood,2)
   box(x+Math.cos(a)*17-3,y-16+sin(a)*17-3,7,7,'#dda15f')
  }
  oval(x,y-16,4,4,ink);oval(x,y-16,2,2,cream)
 }
 function longTable(x,y){
  shadow(x,y,28)
  box(x-26,y-13,53,9,ink);box(x-25,y-12,51,6,'#cc7f49');box(x-25,y-12,51,2,'#ffc27c')
  for(const a of [-22,20])box(x+a,y-5,4,8,wood)
  for(const a of [-15,-2,12]){oval(x+a,y-13,4,2,cream);oval(x+a,y-14,2,1,'#e98d47')}
 }
 function boat(x,y){
  for(let j=0;j<8;j++)box(x-17+j,y-8+j,35-j*2,1,j?'#b1503d':cream)
  box(x-1,y-38,3,31,wood)
  for(let j=0;j<22;j++){box(x+3,y-35+j,1+Math.floor(j*.7),1,cream);box(x-3-Math.floor(j*.5),y-33+j,1+Math.floor(j*.5),1,'#f6b369')}
 }
 const wet=(u,v)=>['river','sea'].includes(kind(u,v))&&!(built[0]&&footbridge(u,v))&&!(built[1]&&pier(u,v))&&!extra.has(u+size*v)
 // Water south of a bank shows whatever stands near it, upside down, fading and rippling with depth.
 function reflect(ox,oy,w,h,time){
  const from=Math.max(0,floor(ox/tile)),to=Math.min(size-1,floor((ox+w)/tile))
  ctx.imageSmoothingEnabled=false
  for(let v=Math.max(1,floor(oy/tile));v<=Math.min(size-1,floor((oy+h)/tile));v++){
   let run=null
   for(let u=from;u<=to+1;u++){
    let depth=0
    if(u<=to&&wet(u,v)&&!wet(u,v-1)){depth=1;while(depth<3&&wet(u,v+depth))depth++}
    if(run&&run[1]!==depth){
     const [first,deep]=run,a=first*tile-ox,b=v*tile-oy,long=(u-first)*tile,tall=deep*tile
     for(let j=0;j<tall;j+=2){
      // The bank itself is skipped and heights are pressed together, so more of each roof and crown fits.
      const row=b-4-j*1.5
      if(row<0)break
      ctx.globalAlpha=.7*(1-j/tall*.8)
      ctx.drawImage(mirror,a+Math.round(sin(time*2.4+(b+j+oy)*.35)*(.4+j*.05)),row,long,3,a,b+j,long,2)
     }
     run=null
    }
    if(depth&&!run)run=[u,depth]
   }
  }
  // A house a few steps from the bank still shows its whole front, as it would from this height.
  for(const [i,[,a,b]] of places.entries()){
   const px=a*tile-ox,py=b*tile-oy
   if(i===16||px<-40||px>w+40||py<0||py>h+120)continue
   for(let u=a-3;u<=a+2;u++){
    let v=b+3
    while(v<b+8&&!wet(u,v))v++
    if(v===b+8||wet(u,v-1))continue
    for(let j=0;j<48&&wet(u,v+floor(j/tile));j+=2){
     const row=py-2-j*1.15
     if(row<0)break
     ctx.globalAlpha=.82*(1-j/75)
     const at=v*tile-oy+j
     ctx.drawImage(mirror,u*tile-ox+Math.round(sin(time*2.4+(at+oy)*.35)*(.4+j*.05)),row,tile,2.3,u*tile-ox,at,tile,2)
    }
   }
  }
  ctx.globalAlpha=1
 }
 function reeds(a,b,n,time,season){
  for(let j=0;j<4;j++){
   const u=a+2+j*4-(n+j)%2,tall=9+(n+j*5)%6,sway=Math.round(sin(time*1.6+n+j)*1.2)
   box(u,b-tall,1,tall,season===3?'#9aa58c':'#4f8a4a');box(u+sway,b-tall-4,2,5,season===3?'#e9f2f4':'#8a5a3a')
  }
 }
 function seaLight(ox,oy,w,h,time,night){
  const v0=Math.max(0,floor(oy/tile)),v1=Math.min(size-1,floor((oy+h)/tile))
  const u0=Math.max(0,floor(ox/tile)),u1=Math.min(size-1,floor((ox+w)/tile))
  for(let v=v0;v<=v1;v++)for(let u=u0;u<=u1;u++){
   const seed=(u*71+v*119)%37
   if(seed>=7||kind(u,v)!=='sea')continue
   const offset=Math.round(sin(time*1.4+v)*3)+4
   const a=u*tile+offset-ox,b=v*tile+seed*2-oy
   box(a,b,5+seed,1,night?'#b9deff82':'#ffc77c99')
   box(a+2,b+2,3+seed,1,night?'#81a9df52':'#ef986255')
  }
 }
 function glints(ox,oy,w,h,time){
  const spots=[]
  for(const [i,[,a,b]] of places.entries())if(i!==16)for(const k of [-15,14])spots.push([a*tile+k,b])
  for(const k of [-40,40])spots.push([128*tile+k,132])
  for(const [px,b] of spots){
   const a=px-ox,u=floor(px/tile)
   if(a<-20||a>w+20)continue
   let v=b+1
   while(v<b+8&&!wet(u,v))v++
   if(v===b+8||wet(u,v-1))continue
   for(let j=2;j<46&&wet(u,v+floor(j/tile));j+=3){
    const wide=3+floor(sin(time*3+j)*1.5+1.5)
    box(a-wide/2+sin(time*2.4+j*.5)*1.5,v*tile-oy+j,wide,2,'#ffd27a'+['c8','a0','78','50'][floor(j/12)])
   }
  }
 }
 // Clouds drift across rivers by day and stars twinkle in them by night.
 function skyglass(ox,oy,w,h,time,dark){
  const drift=time*7
  for(let v=Math.max(0,floor(oy/tile));v<=Math.min(size-1,floor((oy+h)/tile));v++)for(let u=Math.max(0,floor(ox/tile));u<=Math.min(size-1,floor((ox+w)/tile));u++){
   if(kind(u,v)!=='river'||!wet(u,v))continue
   if(dark){
    const n=(u*71+v*119+u*v)%397
    if(n%3===0&&sin(time*2+n)>-.4){const a=u*tile-ox+n%14,b=v*tile-oy+n%11+2;box(a,b,2,1,'#fff7cf');if(n%2)box(a-1,b,4,1,'#fff7cf55')}
    continue
   }
   for(let j=0;j<16;j+=4)for(let i=0;i<16;i+=8){
    const a=u*tile+i-drift,b=v*tile+j
    if(sin(a*.019+sin(b*.045)*1.4)+sin(a*.043+b*.08)>.95)box(u*tile+i-ox,b-oy,8,4,'#ffffff2e')
   }
  }
 }
 function footprints(ox,oy,ms,season){
  prints=prints.filter(r=>ms-r[2]<14000)
  for(const [u,v,at,side,a,b] of prints){
   ctx.globalAlpha=.8*(1-(ms-at)/14000)
   const px=u*tile-ox+(b?side*3:0),py=v*tile-oy-1+(a&&!b?side*2:0)
   box(px-1,py+2,3,1,'#fff6ca');box(px+side,py-2,1,1,'#785344');box(px-1,py,3,2,season===3?'#5d839c':'#a87546')
  }
  ctx.globalAlpha=1
 }
 // True when the sea is close enough to hear.
 const shore=()=>[[0,0],[12,0],[-12,0],[0,12],[0,-12],[8,8],[-8,8]].some(([a,b])=>kind(Math.round(x+a),Math.round(y+b))==='sea')
 function wander(u,v,text){
  if(!active)show()
  const [a,b]=safe(u,v)
  navigate(a,b);toast(text)
 }
 function waterway(ox,oy,w,h,time){
  const season=Letters.season()
  for(let u=Math.max(104,floor(ox/tile));u<=Math.min(200,(ox+w)/tile);u++){
   const a=u*tile-ox,row=135+Math.round(Math.sin((u-128)/7)),b=row*tile-oy
   if(b<-30||b>h+30||kind(u,row)==='grass'||!canal(u,row))continue
   if(crossing(u)){
    if(!crossing(u+1)||!crossing(u-1)){
     const edge=a+(crossing(u+1)?1:12)
     box(edge,b-18,3,53,wood)
     for(let j=-18;j<=32;j+=10){box(edge-1,b+j,5,5,ink);box(edge-1,b+j,5,2,cream)}
    }
   }else{
    for(const offset of [-16,29]){
     if(offset<0&&built[1]&&Math.abs(u-124)<=1)continue
     box(a,b+offset,16,3,'#196e86');box(a,b+offset,14,1,'#acede0')
    }
    box(a+3+sin(time*2+u)*3,b+8+sin(time+u)*6,8,1,cream)
    if(season===3){if(u%3===0){oval(a+7,b+5,7,3,'#8fc9d8');oval(a+7,b+4,7,3,'#f2fbff');box(a+3,b+3,5,1,'#cfeaf3')}}
    else if(u%4===0){oval(a+7,b+4,5,3,'#3f9366');oval(a+6,b+2,2,2,'#ffb1ae')}
   }
  }
 }
 function square(ox,oy,w,h){
  for(const side of [-1,1]){
   const a=128*tile-ox+side*40,b=130*tile-oy
   if(Math.abs(a)>w+70||Math.abs(b)>h+80)continue
   for(const offset of [-18,35]){
    box(a-2,b+offset-25,4,26,wood);box(a-5,b+offset-28,10,12,ink)
    box(a-3,b+offset-26,6,8,'#ffb54a');box(a-2,b+offset-25,4,6,cream)
   }
   for(let j=0;j<7;j++){
    const px=a+side*j*9
    box(px,b+31,8,6,wood);box(px,b+30,8,3,'#45824e');oval(px+3,b+28,3,2,j%2?'#fe977b':'#fff9a4')
   }
  }
 }
 // Where the festival lamps went stays visible: strung over the square, or drifting on the canal.
 function lanterns(ox,oy,w,h,time){
  const sea=(s.end>=0?s.end:s.festival)===1
  for(let i=0;i<14;i++){
   const u=sea?141+i*2.6:118+i*1.55,v=sea?135+Math.sin((u-128)/7):128.6+Math.sin(i*1.9)*.35-1.6
   const a=u*tile-ox,b=v*tile-oy+sin(time*1.6+i)*2
   if(a<-10||a>w+10||b<-10||b>h+10)continue
   if(!sea&&i<13)line(a,b-5,a+25,b-5,'#613c39')
   if(s.end>=0)oval(a,b,10,9,'#ffd06a3d')
   box(a-4,b-4,9,9,ink);box(a-3,b-3,7,7,i%3?'#ffb54a':'#f0745a');box(a-1,b-2,3,4,cream)
   if(sea)box(a-6,b+5,13,2,wood)
  }
 }
 function show(){
  if(!root)build()
  if(active)return
  active=true;moved=false;painted=''
  try{sessionStorage.setItem('echo.view','harbor')}catch{}
  survey();recall();document.body.classList.add('roaming')
  root.hidden=false
  root.classList.toggle('left',arch.journey.flip)
  refreshHud()
  last=performance.now()
  cancelAnimationFrame(raf)
  render(last)
 }
 function hide(){
  if(!active)return
  if(pending!==null){cancelIdleCallback(pending);pending=null}
  bike=false;gesture=null;remember();halt();active=false;cancelAnimationFrame(raf)
  if(hidden)photo()
  document.body.classList.remove('roaming')
  root.hidden=true
  try{sessionStorage.setItem('echo.view','festival')}catch{}
 }
 function boot(){
  let last='harbor'
  try{last=sessionStorage.getItem('echo.view')}catch{}
  if(last!=='festival')show()
 }
 function update(){tally();if(active){root.classList.toggle('left',arch.journey.flip);refreshHud()}}
 // Step ashore at the end of the south pier.
 function dock(){halt();[x,y]=safe(128,213);remember();if(active)refreshHud()}
 return {ahead,atlas,beachStops,findTreasure,get bike(){return bike},profile,get gesture(){return gesture},numberTools,goTo,mount,get riding(){return riding},grounds,perform,rest,emote,photo,shore,wander,dock,happen,size,places,spots,secrets,portal,walk,river,route,roster,safe,works,kind,house,ground,mill,open:show,hide,boot,update,key,keyup,halt,home,lesson,
  get active(){return active},get spot(){return [x,y]}}
})()
if(typeof module!=='undefined')module.exports=Harbor
