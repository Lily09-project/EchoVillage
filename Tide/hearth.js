'use strict'
// The house from the inside: a living room, a kitchen, a bedroom with a terrace and a cellar, whoever shares it, and a pony outside.
const Hearth=(()=>{
 const W=60,H=36,num=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m
 const floors=[{name:'一樓',at:[1,1,30,16]},{name:'二樓',at:[33,1,56,14]},{name:'地下室',at:[33,17,56,33]}]
 const coats=[['栗子',['#b9703f','#8f5230','#5a3020']],['牛奶',['#f4ead8','#cfc0a8','#e0a860']],['芝麻',['#6a6478','#4a4458','#2f2a3c']],['花豆',['#e8d8c0','#a8683c','#7a4630']]]
 const costs={cellar:240,pony:220,coat:30}
 // What a shared table slowly brings into the house. days | name | what happened
 const keeps=[[1,'成對的杯子','你們在櫥櫃深處翻到兩個缺了角的杯子，決定以後早餐都用它們。'],[3,'牆上的合照','阿湊路過時幫忙按了快門。兩個人都在笑，貓只拍到尾巴。'],[7,'窗邊的盆栽','從院子裡撿回來的小苗，換了盆就長出新葉子。澆水輪流來。'],
  [14,'一起做的搖椅','木料是撿的，椅腳是歪的，墊了一片紙板就剛剛好。'],[28,'星星燈','停電的晚上，用舊玻璃瓶串了一整排燈。後來每天都想點。'],[56,'日子牆','在門框上刻一道線，旁邊寫下當天最好笑的事。已經快寫到天花板了。']]
 const start=()=>({cellar:0,shared:0,last:0,chore:0,shroom:0,pony:0})
 const valid=(d,day=1e9)=>!!d&&typeof d==='object'&&Object.keys(d).length===6&&num(d.cellar,1)&&num(d.shared,day)&&num(d.last,day)&&num(d.chore,day)&&num(d.shroom,day)&&num(d.pony,coats.length)
 const hash=(...v)=>{let n=2166136261;for(const x of v)n=Math.imul(n^(x+101),16777619);n^=n>>>13;n=Math.imul(n,1274126177);return (n^n>>>16)>>>0}
 const farm=()=>typeof module==='undefined'?Homestead:require('./homestead.js')
 const married=a=>a.kin.partner>=0&&a.kin.wedding>0
 const jubilee=(a,day)=>married(a)&&day>a.kin.wedding&&(day-a.kin.wedding)%28===0
 // Who is in the house: a wife or husband always, a sweetheart by day, and otherwise a close friend now and then.
 function guest(a,day,period){
  if(married(a)||a.kin.partner>=0&&period<2)return a.kin.partner
  if(a.kin.partner>=0||period>1)return -1
  const close=a.kin.friends.flatMap((r,i)=>r.length===5?[i]:[])
  return close.length&&hash(day,5)%2?close[hash(day,7)%close.length]:-1
 }
 const thirsty=(a,day)=>{const h=farm().settle(a.homestead,day);return !h.pipes&&h.beds.some(b=>b&&!b[2])}
 const help=(a,day)=>{const k=hash(day,a.kin.partner)%4;return k===0&&!thirsty(a,day)?1:k}
 function act(a,s,op,i=0){
  const day=s.day
  if(s.end!==-1||!valid(a.hearth,day))return false
  const d=structuredClone(a.hearth),bag=s.bag.slice();let coins=0,bread=s.bread,energy=s.energy
  if(op==='dig'){if(d.cellar)return false;d.cellar=1;coins=-costs.cellar}
  else if(op==='meal'){if(d.last===day||bread<1)return false;d.last=day;d.shared++;bread--;energy=Math.min(6,energy+1)}
  else if(op==='chore'){
   if(!married(a)||d.chore===day)return false
   const k=help(a,day);d.chore=day
   if(jubilee(a,day))coins=40
   if(k===0){if(!farm().act(a,s,'water'))return false}else if(k===1)bread++;else bag[k===2?2:1]++
  }else if(op==='shroom'){if(!d.cellar||d.shroom===day)return false;d.shroom=day;coins=6+hash(day,3)%7}
  else if(op==='pony'){if(!num(i,coats.length)||i<1||d.pony===i)return false;coins=-(d.pony?costs.coat:costs.pony);d.pony=i}
  else return false
  if(a.home.coins+coins<0||a.home.coins+coins>1e12||bread>1e10||bag.some(n=>n>1e10)||!valid(d,day))return false
  a.hearth=d;a.home.coins+=coins;s.bag=bag;s.bread=bread;s.energy=energy
  return true
 }

 // ---- Rooms. The living room and the terrace hold whatever was arranged in the workshop, tile for tile.
 const room=[[3,5],[35,5]],inside=([a,b,u,v],x,y)=>x>=a&&x<=u&&y>=b&&y<=v
 const solid=[[18,4,28,4],[22,9,25,10],[17,1,17,8],[52,5,54,7],[47,4,48,4],[50,4,51,4],[45,1,45,9],[36,22,36,22],[39,22,39,22],[42,22,42,22],[45,22,45,22],[48,21,55,21],[37,27,39,27],[46,27,47,28],[51,27,54,28]]
 const where=(x,y)=>floors.findIndex(f=>inside(f.at,x,y))
 function placed(a){
  const set=new Set()
  for(const e of a.home.layouts[a.home.active]){const [u,v]=room[e[1]];for(const n of (typeof module==='undefined'?Home:require('./home.js')).cells(e))set.add((u+n%16)+W*(v+(n>>4)))}
  return set
 }
 function plan(a){
  const full=placed(a)
  return (x,y)=>{
   const k=where(x,y);if(k<0)return false
   const [u,v,p,q]=floors[k].at
   return x>u&&x<p&&y>v+2&&y<q&&!solid.some(r=>inside(r,x,y))&&!full.has(x+W*y)
  }
 }
 const doors={front:[16,15],up:[15,4],down:[46,13],hatch:[28,13],climb:[34,31]}

 // ---- Pictures.
 const wall=(k,colors)=>{
  const [u,v,p,q]=floors[k].at,[a,b,skirt]=colors,x=u*16,y=v*16,w=(p-u+1)*16,h=(q-v+1)*16
  box(x-4,y-4,w+8,h+8,ink);box(x,y,w,48,a);for(let j=0;j<w;j+=16)box(x+j,y,8,48,b);box(x,y,w,3,'#ffffff40');box(x,y+42,w,6,skirt);box(x,y+42,w,1,'#ffffff50')
  for(let j=0;j<h-48;j+=8)for(let i=0;i<w;i+=48){const n=(j/8*5+i/48*3)%7;box(x+i+(j/8%2)*24-24<x?x:x+i+(j/8%2)*24-24,y+48+j,0,0,ink);if(k<2){box(x+i,y+48+j,48,8,n%2?'#d99a5e':'#d08f54');box(x+i+(j/8%2)*24,y+48+j,1,8,'#a8693c');box(x+i,y+48+j,48,1,'#e8b27a')}else{box(x+i,y+48+j,48,8,n%2?'#7c7486':'#746c80');box(x+i+(j/8%2)*24,y+48+j,1,8,'#544c62');box(x+i,y+48+j,48,1,'#948ca0')}}
  box(x,y+h-6,w,6,ink)
 }
 function pane(x,y,w,time,period,season){
  box(x-1,y-1,w+2,26,ink);box(x,y,w,24,'#fff6e0');const sky=[['#a8def0','#e8f6ee'],['#8fd0ee','#d4f0f4'],['#1f2a5c','#3a3f7a']][period];box(x+2,y+2,w-4,20,sky[0]);box(x+2,y+12,w-4,10,sky[1])
  if(period===2){for(let j=0;j<6;j++)box(x+4+(j*11)%(w-8),y+4+j*5%9,1,1,'#fff7c8');oval(x+w-9,y+7,3,3,'#fff0b0')}else{oval(x+8+Math.round(time*2)%Math.max(8,w-14),y+7,4,2,'#ffffff');box(x+2,y+17,w-4,5,['#8cc474','#5fae5a','#d9a05a','#f0f6fa'][season])}
  box(x+(w>>1),y,1,24,'#fff6e0');box(x-3,y-3,w+6,3,'#c1512f');for(const k of [x-3,x+w-3]){box(k,y,6,17,ink);box(k+1,y,4,16,'#e2795a')}
 }
 const chair=(x,y)=>{box(x-6,y-14,13,9,ink);box(x-5,y-13,11,7,'#c98a55');box(x-6,y-6,13,4,ink);box(x-5,y-5,11,2,'#e0a86a');box(x-5,y-2,3,3,ink);box(x+3,y-2,3,3,ink)}
 function table(x,y,d){
  shadow(x,y+1,34);box(x-33,y-23,67,20,ink);box(x-32,y-22,65,14,'#e8b272');box(x-32,y-22,65,2,'#ffe0a8');box(x-32,y-8,65,4,'#b1703d');for(const k of [-30,26])box(x+k,y-4,5,6,ink)
  oval(x,y-15,20,4,'#fffaf0');for(let j=0;j<9;j++)box(x-18+j*4,y-15,2,1,'#e2795a')
  if(d.shared>=1)for(const [k,col] of [[-24,'#e2495f'],[22,'#2c6d78']]){box(x+k-3,y-21,7,8,ink);box(x+k-2,y-20,5,6,col);box(x+k+4,y-19,2,4,ink)}
  box(x-4,y-22,9,6,ink);oval(x,y-19,4,3,'#d99a4a');box(x-2,y-20,4,1,'#ffe0a0')
 }
 function bed(x,y,two){
  shadow(x,y+1,26);box(x-24,y-50,49,14,ink);box(x-23,y-49,47,12,'#a5663c');box(x-24,y-38,49,38,ink);box(x-23,y-37,47,35,'#fffaf0');for(const k of two?[-20,2]:[-9]){box(x+k,y-35,18,8,'#ffffff');box(x+k,y-28,18,1,'#cfd8e4')}
  box(x-23,y-24,47,20,'#5a86b8');box(x-23,y-24,47,3,'#cfe0f4');for(let j=0;j<4;j++)for(let i=0;i<6;i++)if((i+j)%2)box(x-20+i*8,y-19+j*4,3,2,'#8fb4d8');box(x-23,y-4,47,3,'#7a4a30')
 }
 function furniture(a,d,time,period,season){
  // Ground floor.
  wall(0,['#f8e4bc','#f4dcae','#b1703d']);for(const x of [5,10])pane(x*16,24,30,time,period,season);pane(20*16,24,46,time,period,season)
  const [u,v]=room[0],[w,h]=Home.size(a.home.expanded,0),x=u*16,y=v*16
  box(x-4,y-4,w*16+8,h*16+8,'#8a3f38');box(x-3,y-3,w*16+6,h*16+6,'#f4dcae');box(x-1,y-1,w*16+2,h*16+2,'#c1614f');box(x,y,w*16,h*16,'#e8c89a');for(let j=0;j<h;j++)for(let i=0;i<w;i++)if((i+j)%2)box(x+i*16,y+j*16,16,16,'#e2be8c')
  for(const e of a.home.layouts[a.home.active]){const [p,q]=room[e[1]];if(!e[1])Home.piece(box,e,p*16,q*16)}
  // The dividing wall and the kitchen along it.
  box(17*16,16,16,8*16,ink);box(17*16+1,16,14,8*16-1,'#f4dcae');box(17*16+1,8*16-1+16,14,2,'#b1703d')
  const k=18*16;box(k,58,11*16,24,ink);box(k+1,59,11*16-2,8,'#fff0d0');box(k+1,67,11*16-2,14,'#c98a55');for(let j=0;j<11;j++){box(k+j*16,67,1,14,'#8a5030');box(k+7+j*16,72,3,2,'#ffe2ae')}
  box(k+22,52,26,10,ink);box(k+23,53,24,8,'#a8c8d4');box(k+32,46,3,9,'#8fa6b2');box(k+72,48,34,34,ink);box(k+73,49,32,10,'#4a4458');for(const j of [80,96]){oval(k+j,54,5,3,'#e2603f');oval(k+j,54,3,2,'#ffb04a')}box(k+75,62,28,17,'#5a5468');box(k+79,66,20,9,'#ff9a4a');box(k+79,66,20,3,'#ffd06a')
  box(k+126,18,40,64,ink);box(k+127,19,38,62,'#a5663c');for(let j=0;j<3;j++){box(k+129,23+j*19,34,15,'#7a4630');for(let i=0;i<4;i++){oval(k+134+i*8,33+j*19,3,4,['#e2795a','#fffaf0','#8fb4d8','#e8c04a'][(i+j)%4])}}
  // Stairs up, the hatch and the front door.
  const st=15*16;box(st-1,16,34,50,ink);for(let j=0;j<7;j++){box(st,58-j*6,32,6,j%2?'#c98a55':'#d99a5e');box(st,58-j*6,32,1,'#ffe0a8')}box(st,16,32,8,'#4a3440')
  const hx=28*16+8,hy=13*16+8;box(hx-11,hy-9,23,19,ink);box(hx-10,hy-8,21,17,d.cellar?'#3a3048':'#b1703d');if(d.cellar)for(let j=0;j<4;j++)box(hx-8,hy-6+j*4,17,2,'#c98a55');else{for(let j=0;j<4;j++)box(hx-10,hy-4+j*5,21,1,'#8a5030');box(hx-2,hy+3,5,3,'#ffd35d')}
  box(15*16+4,15*16+6,40,10,'#7fa27a');box(15*16+6,15*16+8,36,6,'#9fc08f');box(15*16+4,16*16+2,40,14,'#6d3f2c');box(15*16+6,16*16+3,36,12,'#c1614f')
  Snaps.frame(0,36,24);Snaps.frame(1,122,24);Snaps.frame(2,53*16+6,24)
  if(d.shared>=3){box(13*16+4,20,20,16,ink);box(13*16+5,21,18,14,'#ffe8b0');for(const j of [0,8]){oval(13*16+10+j,28,3,3,'#ffcc93');box(13*16+7+j,30,7,5,j?'#2c6d78':'#e2495f')}}
  if(d.shared>=56)for(let j=0;j<12;j++){box(17*16+3,30+j*8,6+j%3*2,1,'#a8693c');box(17*16+11,29+j*8,2,1,'#e2795a')}
  // Upper floor: a terrace under the sky and the bedroom.
  wall(1,['#e4dcf4','#dcd2f0','#8a6aa0']);const tx=33*16,ty=16;box(tx,ty,12*16,13*16+8,['#a8def0','#8fd0ee','#1f2a5c'][period]);if(period===2)for(let j=0;j<16;j++)box(tx+(j*37)%186,ty+2+j*13%38,1,1,'#fff7c8')
  box(tx,ty+34,12*16,14,['#8cc474','#5fae5a','#d9a05a','#e8f0f4'][season]);for(let j=0;j<24;j++)oval(tx+j*8+4,ty+35,5,4,['#74b062','#4f9a50','#c98a45','#fffaf0'][season]);box(tx,ty+44,12*16,11*16,'#c8c0b0');for(let j=0;j<11;j++)for(let i=0;i<12;i++)box(tx+i*16+1,ty+45+j*16,14,14,(i+j)%2?'#d8d0c0':'#d0c8b8')
  box(tx,ty+36,12*16,3,ink);box(tx,ty+37,12*16,1,'#fffaf0');for(let j=0;j<24;j++){box(tx+j*8,ty+36,2,12,ink);box(tx+j*8,ty+37,1,10,'#fffaf0')}
  const [gu,gv]=room[1];box(gu*16-2,gv*16-2,164,132,'#6a8a50');for(let j=0;j<8;j++)for(let i=0;i<10;i++){box((gu+i)*16,(gv+j)*16,16,16,(i+j)%2?'#96c477':'#8bb96b');box((gu+i)*16+(i*5+j*3)%12,(gv+j)*16+(i*7+j*5)%12,2,1,'#c8e0a0')}
  for(const e of a.home.layouts[a.home.active])if(e[1])Home.piece(box,e,gu*16,gv*16)
  box(45*16,16,16,9*16,ink);box(45*16+1,16,14,9*16-1,'#dcd2f0');box(45*16+1,10*16-2,14,2,'#8a6aa0')
  pane(49*16+8,22,40,time,period,season);const wx=47*16;box(wx-1,20,34,62,ink);box(wx,21,32,60,'#a5663c');box(wx+2,24,13,54,'#c98a55');box(wx+17,24,13,54,'#cfe6ee');box(wx+19,26,4,30,'#ffffff');box(wx+13,48,2,5,'#ffd35d')
  const dx=50*16;box(dx-1,58,34,24,ink);box(dx,59,32,5,'#e8b272');box(dx,64,32,17,'#b1703d');box(dx+5,50,9,9,'#fffaf0');box(dx+7,52,5,1,'#445a9a');box(dx+7,54,4,1,'#445a9a');box(dx+22,46,7,13,ink);box(dx+23,47,5,6,'#ffe27a')
  const lx=46*16-8,ly=13*16-4;box(lx-1,ly-1,34,20,ink);for(let j=0;j<4;j++){box(lx,ly+j*5,32,5,j%2?'#a5663c':'#8a5030');box(lx,ly+j*5,32,1,'#d99a5e')}
  oval(49*16+8,10*16+8,30,15,'#a85f7a');oval(49*16+8,10*16+8,27,13,'#d88aa0');oval(49*16+8,10*16+8,18,8,'#f0b4c0')
  // Cellar.
  wall(2,['#6a5f74','#625870','#4a4258']);const cx=33*16,cy=17*16;for(let j=0;j<6;j++)for(let i=0;i<24;i++)if((i*3+j*5)%7<3)box(cx+i*16+(j%2)*8,cy+3+j*7,13,5,'#786d84')
  for(let j=0;j<4;j++){box(48*16+j*32-1,cy+18,33,46,ink);box(48*16+j*32,cy+19,31,44,'#8a5a3a');for(let i=0;i<3;i++)box(48*16+j*32+1,cy+30+i*14,29,3,'#c98a55')}
  for(let k=0;k<15;k++){const on=arch.deep.relics[Math.floor(k/5)]>>k%5&1,px=48*16+10+k%5*25,py=cy+29+Math.floor(k/5)*14;if(on){oval(px,py-3,4,4,ink);oval(px,py-3,3,3,['#ffb0c0','#9fdcea','#ffd35d','#e8f0f8','#e2795a'][k%5]);box(px-1,py-6,2,1,'#ffffff')}else box(px-2,py-3,5,3,'#5a3a2a')}
  const bx=37*16;box(bx-1,27*16-10,50,26,ink);box(bx,27*16-9,48,8,'#e8b272');box(bx,27*16-1,48,16,'#a5663c');line(bx+6,27*16-6,bx+18,27*16-12,'#c8d2dc',3);box(bx+26,27*16-11,12,5,'#c1512f');box(bx+4,27*16+4,40,8,'#7a4630')
  const mx=51*16;box(mx-1,27*16-2,66,35,ink);box(mx,27*16-1,64,33,'#8a5a3a');box(mx+3,27*16+2,58,27,'#4a3428');const ripe=d.shroom!==s.day;for(let j=0;j<11;j++){const px=mx+8+j*17%52,py=27*16+10+j*7%18;box(px-1,py,3,4,'#f4e8d0');if(ripe)oval(px,py-1,4,3,j%3?'#e2603f':'#e8c890');else oval(px,py,2,1,'#b89a80')}
  const cr=46*16;box(cr-1,27*16-6,34,38,ink);for(let j=0;j<2;j++){box(cr,27*16-5+j*18,32,17,j?'#b1703d':'#c98a55');box(cr,27*16+2+j*18,32,2,'#7a4630');box(cr+13,27*16+j*18,6,5,'#ffd35d')}
  const sx=33*16+8,sy=30*16;box(sx-1,sy-1,26,42,ink);for(let j=0;j<8;j++){box(sx,sy+j*5,24,5,j%2?'#8f8798':'#7f7788');box(sx,sy+j*5,24,1,'#b8b0c0')}
 }
 function pony(x,y,k,step=0,time=0,dx=1,dy=0,layer=0){
  const [body,dark,mane]=coats[k-1][1],f=dx||1,b=(u,v,w,h,col)=>box(f>0?x+u:x-u-w+1,y+v,w,h,col),bob=Math.abs(step),tail=Math.round(sin(time*3)*1.5),near=k===4
  if(!dx&&dy){
   if(!layer){oval(x,y,11,4,'#18444855');for(const [u,q] of [[-6,step],[4,-step]]){box(x+u,y-8+q,4,8,ink);box(x+u+1,y-8+q,2,6,dark)}box(x-8,y-20-bob,17,14,ink);box(x-7,y-19-bob,15,12,body);if(dy<0){box(x-2+tail,y-18-bob,5,14,ink);box(x-1+tail,y-18-bob,3,13,mane)}}
   else if(dy>0){box(x-6,y-27-bob,13,20,ink);box(x-5,y-26-bob,11,15,body);box(x-4,y-13-bob,9,5,dark);box(x-3,y-11-bob,2,2,ink);box(x+2,y-11-bob,2,2,ink);box(x-4,y-21-bob,2,3,ink);box(x+3,y-21-bob,2,3,ink);box(x-2,y-27-bob,5,8,mane);for(const u of [-7,4]){box(x+u,y-31-bob,4,6,ink);box(x+u+1,y-30-bob,2,4,body)}box(x-5,y-16-bob,11,1,'#c1512f')}
   return
  }
  if(!layer){
   oval(x,y,17,4,'#18444855')
   for(const [u,q,far] of [[-10,step,1],[6,-step,1],[-7,-step,0],[9,step,0]]){b(u+q*2-1,-9,5,9,ink);b(u+q*2,-9,3,7,far?dark:body);b(u+q*2,-2,3,2,'#3a2a30')}
   b(-18,-19-bob+tail,6,12,ink);b(-17,-18-bob+tail,4,11,mane);b(-13,-20-bob,27,13,ink);b(-12,-19-bob,25,11,body);b(-12,-10-bob,25,2,dark);b(-12,-19-bob,25,1,'#ffffff50')
   if(near){b(-9,-17-bob,7,5,dark);b(4,-14-bob,6,4,dark)}
   b(-6,-21-bob,12,4,ink);b(-5,-20-bob,10,4,'#c1512f');b(-5,-17-bob,10,1,'#ffd35d')
  }else{
   b(9,-31-bob,9,17,ink);b(10,-30-bob,7,17,body);b(13,-34-bob,14,10,ink);b(14,-33-bob,12,8,body);b(21,-30-bob,5,5,dark);b(24,-29-bob,1,1,ink);b(12,-38-bob,5,6,ink);b(13,-37-bob,3,4,body);b(18,-32-bob,2,3,ink);b(18,-32-bob,1,1,'#ffffff');b(8,-34-bob,4,18,mane);b(12,-34-bob,4,3,mane);b(20,-33-bob,1,8,'#c1512f');line(x+f*20,y-27-bob,x+f*5,y-20-bob,'#8a3a28')
  }
 }

 function shed(x,y,k,time){
  shadow(x,y+1,52);box(x-52,y-40,105,41,ink);box(x-51,y-39,103,39,'#5a4038');for(let j=0;j<13;j++)box(x-51+j*8,y-39,7,39,j%2?'#6a4c40':'#624638')
  for(let j=0;j<9;j++)box(x-46+j*11,y-3+j%2,8,2,'#e8c46a');box(x+26,y-14,20,12,ink);box(x+27,y-13,18,10,'#e8c46a');for(let j=0;j<4;j++)box(x+28+j*4,y-14-j%2*2,3,4,'#f4da8a')
  if(k)for(const q of [0,1])pony(x-10,y-2,k,0,time,1,0,q)
  for(const u of [-52,-2,48]){box(x+u,y-42,5,43,ink);box(x+u+1,y-41,3,41,'#a5663c')}box(x-52,y-13,54,4,ink);box(x-51,y-12,52,2,'#c98a55')
  for(let j=0;j<16;j++){box(x-59,y-58+j,119,1,ink);for(let i=0;i<15;i++)box(x-57+i*8,y-58+j,7,1,(j>>2)%2?(i%2?'#c1512f':'#d4623f'):(i%2?'#d4623f':'#b0452a'))}box(x-59,y-43,119,3,ink);box(x-58,y-60,117,3,ink);box(x-57,y-59,115,1,'#ffb08a')
  oval(x,y-50,7,7,ink);oval(x,y-50,6,6,'#fffaf0');for(let j=0;j<8;j++){const a=Math.PI*(j/7+0);box(x+Math.round(cos(a)*3)-1,y-51+Math.round(sin(a)*-3)+1,2,2,'#8a5030')}
 }

 // ---- Words.
 const hours=[['水剛燒開，你要先坐下還是先偷吃？','早。窗戶我開了一點，外面有麥子的味道。','貓一早就坐在你的椅子上，我沒趕牠。','今天的麵包切厚一點，路上比較不餓。','你昨晚說夢話，好像在跟一條魚道歉。'],
  ['{job}那邊今天沒什麼事，我就早點回來了。','我把靠窗的位置擦乾淨了，光會走進來。','剛剛有人來借鹽，還了我們兩顆蛋。','你帶回來的石頭我放在窗台，排成一條海岸線。','外面很好，等一下一起走到碼頭？'],
  ['燈我留著。你慢慢來，不用趕。','今天最好的事是什麼？你先說。','我把被子曬過了，有太陽的味道。','聽，遠遠那個是渡船，每天都晚三分鐘。','明天換我早起，你多睡一下。']]
 const chores=['我一早把田都澆過了，泥土喝得很滿意。','多烤了一個麵包，放在你的袋子裡。','在海邊撿到一段好木頭，幫你扛回來了。','天沒亮就去釣魚，這條給你。']
 const say=(who,period,day)=>hours[period][hash(day,who,period)%5].replace('{job}',Kin.cast[who][2])
 const spots=[[23,6],[20,12],[53,9]]
 // A growing child and the elders who handed over the keys find the nearest free floor to their favourite corner.
 const near=(walk,x,y)=>{for(let r=0;r<6;r++)for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(Math.max(Math.abs(u),Math.abs(v))===r&&walk(x+u,y+v)&&where(x+u,y+v)===where(x,y))return [x+u,y+v];return [x,y]}
 const elders=['門口那雙鞋，還是你小時候那雙大一號的。','我只是坐在這裡，什麼都沒管。真的。','那年我剛下船的時候，這裡只有一塊田。','你做得比我好。別得意，好一點點而已。','晚上別太晚回來。……好吧，晚一點也沒關係。']

 function open(from){
  if(s.end!==-1)return panel('燈火仍明','看完祭典後再回家吧。')
  let period=shift(),walk=plan(arch),dark=null
  const d=()=>arch.hearth,season=()=>Letters.season(),who=()=>guest(arch,s.day,period)
  const go=(api,fn)=>api.aside(fn),fresh=()=>{period=shift();walk=plan(arch)}
  const move=(api,at,text)=>{Sound.foot('bridge',0,false);Motion.iris();api.put(...at);api.note(text)}
  const keep=api=>{const n=keeps.find(k=>k[0]===d().shared);if(n)api.say(n[1],n[2]+'\n從今天起，它就擺在家裡。');api.redraw()}
  function eat(api){
   if(d().last===s.day)return api.say('餐桌','今天已經一起吃過了。杯子洗好倒扣在架子上。')
   if(!s.bread)return api.say('餐桌','桌上少了麵包。到風車磨坊烤一個，回來再一起吃。')
   const w=who(),name=w>=0?Kin.cast[w][0]:arch.home.cat?'貓咪':''
   api.say('餐桌',(name?name+'已經坐好了。':'一個人也要好好吃飯。')+'\n要切一個麵包，坐下來吃早餐嗎？體力 +1',[['坐下來吃',()=>{const wrong=Sheet.save(()=>act(arch,s,'meal'));if(wrong)return api.note(wrong);chime([523,659,784]);api.perform('cheer',()=>{api.note('一起吃了第 '+d().shared+' 頓早餐，體力 '+s.energy+' / 6');keep(api)})}]],'晚點再吃')
  }
  function talk(api){
   const w=who();if(w<0)return
   const name=Kin.cast[w][0],row=[];let text='「'+say(w,period,s.day)+'」'
   if(jubilee(arch,s.day))text+='\n「你記得今天嗎？結婚第 '+(s.day-arch.kin.wedding)+' 天。」'
   if(married(arch)&&d().chore!==s.day)row.push(['謝謝你幫忙',()=>{const k=help(arch,s.day),was=arch.home.coins,wrong=Sheet.save(()=>act(arch,s,'chore'));if(wrong)return api.note(wrong);chime();api.say(name,'「'+chores[k]+'」'+(arch.home.coins>was?'\n抽屜裡還有一個紅包，貝幣 +'+(arch.home.coins-was):''))}])
   row.push(['一起散步',()=>go(api,()=>Kin.resident(w))])
   api.say(name+(married(arch)?'　結婚第 '+(s.day-arch.kin.wedding+1)+' 天':''),text,row)
  }
  const kin=()=>{const h=arch.heir,last=h.line.at(-1),out=[];if(h.kid)out.push({id:'kid',name:Heir.names[h.kid[1]],at:near(walk,...(period===2?[49,11]:[20,14]))});if(last){out.push({id:'elder',name:last[0]<0?'第一代旅人':Heir.names[last[0]],at:near(walk,27,12)});if(last[4]>=0)out.push({id:'mate',name:Kin.cast[last[4]][0],at:near(walk,28,11)})}return out}
  const cat=t=>{const k=hash(s.day,period)%3;return [[18.6,12.6,0],[49.5,10,1],[7+Math.sin(t*.25)*3,14.2,2]][k]}
  const world={
   id:'home',name:'我的家',w:W,h:H,start:from??[16,14],tune:-1,exit:'出門',view:290,tall:400,indoor:true,
   title:()=>floors[Math.max(0,where(Math.round(Stroll.live?.p.x??16),Math.round(Stroll.live?.p.y??14)))].name+'　第 '+s.day+' 天 · '+['早晨','白天','夜晚'][period],
   walk:(x,y)=>walk(x,y),foot:(x,y)=>where(x,y)===2?'stairs':'bridge',
   // The camera keeps to the floor the traveller is on, with a little room for the buttons.
   frame(){const at=Stroll.live?.p??{x:16,y:14},[a,b,u,v]=floors[Math.max(0,where(Math.round(at.x),Math.round(at.y)))].at;return [a*16-24,b*16-40,(u-a+1)*16+48,(v-b+1)*16+72]},
   stamp:()=>[s.day,period,d().cellar,d().shared,d().shroom,arch.home.expanded,arch.home.active,JSON.stringify(arch.home.layouts[arch.home.active]),arch.deep.relics,Snaps.stamp()].join(),
   floor(){furniture(arch,d(),0,period,season())},
   back(ox,oy,t,w,h){box(0,0,w,h,'#1a1626')},
   under(ox,oy,t){
    if(period<2)for(const [x,y,w] of [[5,4,30],[10,4,30],[20,5,46],[50,5,40]]){c.globalAlpha=period?.12:.2;for(let j=0;j<44;j++)box(x*16-ox+j*.5,y*16+j-oy,w,1,'#fff2b0');c.globalAlpha=1}
    const k=18*16-ox;for(let j=0;j<3;j++){const p=(t*.5+j/3)%1;c.globalAlpha=(1-p)*.5;oval(k+80+Math.round(sin(t*2+j)*3),46-oy-p*26,3+p*3,2+p*2,'#ffffff');c.globalAlpha=1}
   },
   sprites(t){
    const list=[[10.4,(ox,oy)=>table(24*16-ox,11*16-oy,d()),24],[7.4,(ox,oy)=>bed(53*16+8-ox,8*16-oy,married(arch)),53]]
    for(const [x,y] of [[22,11.7],[25,11.7]])list.push([y-.2,(ox,oy)=>chair(x*16+8-ox,y*16+8-oy),x])
    Homestead.state().vats.forEach((v,i)=>list.push([22,(ox,oy)=>Homestead.barrel(v,(36+i*3)*16+8-ox,23*16-oy),36+i*3]))
    if(d().shared>=7)list.push([4.5,(ox,oy)=>{const x=13*16+8-ox,y=5*16-oy;box(x-6,y-9,13,9,ink);box(x-5,y-8,11,7,'#c1614f');for(let j=-3;j<4;j++)line(x,y-9,x+j*3,y-20+Math.abs(j)*2+Math.round(sin(t+j)),'#4f9a5a',2);oval(x-3,y-19,2,2,'#ffb0c0')},13])
    if(d().shared>=14)list.push([13.6,(ox,oy)=>{const r=Math.round(sin(t*1.3)*2),x=19*16+8-ox,y=14*16+6-oy;box(x-9+r,y-20,19,13,ink);box(x-8+r,y-19,17,11,'#b1703d');for(let j=0;j<4;j++)box(x-6+r+j*4,y-18,2,9,'#e0a86a');box(x-10,y-8,21,5,ink);box(x-9,y-7,19,3,'#e2795a');line(x-12,y-1-r,x+12,y-1+r,ink,3)},19])
    if(arch.home.cat){const [x,y,k]=cat(t);list.push([y,(ox,oy)=>{if(!k){oval(x*16+8-ox,y*16+8-oy,13,6,ink);oval(x*16+8-ox,y*16+7-oy,12,5,'#d8a060')}Homestead.cat(x*16+8-ox,y*16+7-oy,arch.homestead.cat[3],k===2?Math.round(sin(t*8)):0,Math.cos(t*.25)>0?1:-1,k!==2,t)},x])}
    for(const {id,at:[x,y]} of kin())list.push([y-.1,(ox,oy)=>{const p=Stroll.live?.p,by=p&&Math.hypot(p.x-x,p.y-y)<3,dx=by?Math.sign(Math.round(p.x-x)):id==='kid'?(sin(t*.4)>0?1:-1):0,a=x*16+8-ox,b=y*16+14-oy,last=arch.heir.line.at(-1);id==='kid'?Heir.child(a,b,arch.heir,s.day,0,t,dx,1):id==='elder'?Wardrobe.figure(a,b,last[1],0,t,dx,1):person(a,b,4+last[4],0,t,dx,1)},x])
    const w=who();if(w>=0){const [x,y]=spots[period];list.push([y,(ox,oy)=>person(x*16+8-ox,y*16+14-oy,4+w,0,t,...(Stroll.live&&Math.hypot(Stroll.live.p.x-x,Stroll.live.p.y-y)<4?[Math.sign(Math.round((Stroll.live.p.x-x)/2)),1]:[0,period?1:-1])),x])}
    return list
   },
   over(ox,oy,t,w,h){
    const at=Stroll.live?.p??{x:16,y:14},k=Math.max(0,where(Math.round(at.x),Math.round(at.y))),[a,b,u,v]=floors[k].at,x=a*16-ox-4,y=b*16-oy-4,p=(u+1)*16-ox+4,q=(v+1)*16-oy+4
    if(k===2||period===2){
     const holes=k===2?[[38,22,60],[44,22,60],[52,21,70],[34,31,50]]:k?[[51,4,80],[40,3,60]]:[[24,4,80],[24,10,66],[7,3,56],[12,3,56]]
     if(d().shared>=28&&k<2)for(let j=0;j<7;j++)holes.push([k?47+j*1.4:3+j*2,2.2,22])
     dark=Stroll.gloom(w,h,k===2?'#0c0a1ca8':'#14143c96',[[at.x,at.y-.5,64],...holes].map(([m,n,r])=>[m*16+8-ox,n*16+8-oy,r+Math.round(sin(t*5+m)*1.5)]));c.drawImage(dark,0,0)
    }
    if(d().shared>=28&&k<2)for(let j=0;j<26;j++){const m=(k?46.5:2)*16+j*(k?6:9)-ox,n=(b+.6)*16+Math.round(Math.abs(sin(j*.6))*5)-oy;box(m,n,2,3,(Math.floor(t*2)+j)%5?['#ffd35d','#ff9ab8','#9fdcea'][j%3]:'#ffffff')}
    box(0,0,w,y,'#1a1626');box(0,q,w,h-q,'#1a1626');box(0,0,x,h,'#1a1626');box(p,0,w-p,h,'#1a1626')
   },
   stops(){
    const list=[{name:'大門',verb:'走出',x:16,y:15,up:10,fn:api=>api.close()},{name:'上樓的樓梯',verb:'走',x:15,y:4,up:52,wide:2,fn:api=>move(api,[46,12],'二樓')},
     {name:'爐灶',verb:'用',x:23,y:5,up:50,far:7,fn:api=>go(api,()=>Homestead.open(1))},{name:'餐桌',verb:'坐到',x:24,y:11,up:44,wide:2.4,far:7,fn:eat},
     {name:'照片牆',verb:'看看',x:8,y:4,up:40,far:6,fn:api=>go(api,()=>Annals.open(4))},
     {name:'客廳布置',verb:'調整',x:room[0][0]+3,y:4,up:44,far:6,fn:api=>go(api,()=>Home.open())},
     {name:d().cellar?'地下室':'地板的活門',verb:d().cellar?'走下':'拉開',x:28,y:13,up:20,far:7,fn:api=>d().cellar?move(api,[35,31],'地下室'):api.say('地板的活門','底下是空的，聞得到涼涼的土味。請阿湊來挖開，要 '+costs.cellar+' 貝幣。',[['挖地下室',()=>{const wrong=Sheet.save(()=>act(arch,s,'dig'));if(wrong)return api.note(arch.home.coins<costs.cellar?'貝幣還不夠。':wrong);chime([262,330,392,523]);api.redraw();api.note('敲敲打打一個下午，家裡多了一層。')}]],'先蓋上')},
     {name:'下樓的樓梯',verb:'走',x:46,y:13,up:26,wide:2,fn:api=>move(api,[15,5],'一樓')},{name:'床鋪',verb:'躺上',x:51,y:7,up:44,wide:2,far:7,fn:api=>api.say('床鋪','睡一晚補滿體力，田裡的作物也會長大。',[['睡到明天',()=>{if(!commit('sleep'))return api.note('現在還睡不著。');fresh();api.redraw();api.put(51,9);api.note('早安，第 '+s.day+' 天。')}]],'再一下')},
     {name:'衣櫥',verb:'打開',x:48,y:5,up:52,far:7,fn:api=>go(api,()=>Wardrobe.open())},{name:'書桌',verb:'坐到',x:50,y:5,up:40,far:7,fn:api=>go(api,()=>Saga.open(0))},
     {name:'露台布置',verb:'調整',x:40,y:4,up:30,far:6,fn:api=>go(api,()=>Home.open())},
     {name:'酒桶',verb:'查看',x:40,y:23,up:40,wide:3.4,far:7,fn:api=>go(api,()=>Homestead.open(2))},{name:'遺物架',verb:'欣賞',x:52,y:22,up:44,wide:3,far:7,fn:api=>{const got=Deep.relics.flatMap((r,i)=>r.filter((_,k)=>arch.deep.relics[i]>>k&1));const pick=got[Math.floor(Math.random()*got.length)];api.say('遺物架　'+got.length+' / 15',pick?pick[0]+'\n'+pick[1]:'架子還是空的。去海底找找別人弄丟的東西吧。')}},
     {name:'工作檯',verb:'使用',x:38,y:28,up:28,wide:2,far:7,fn:api=>go(api,()=>Home.open())},{name:'儲物箱',verb:'打開',x:46,y:29,up:36,wide:2,far:7,fn:api=>go(api,()=>Satchel.open())},
     {name:'菇床',verb:'採',x:52,y:29,up:36,wide:2.4,far:7,fn:api=>{if(d().shroom===s.day)return api.note('今天採過了，明天又會冒出來。');const was=arch.home.coins;api.perform('reap',()=>{const wrong=Sheet.save(()=>act(arch,s,'shroom'));api.redraw();api.note(wrong||'採了一籃菇，賣給食堂。貝幣 +'+(arch.home.coins-was))})}},
     {name:'往上的石階',verb:'走',x:34,y:31,up:34,wide:2,fn:api=>move(api,[27,13],'一樓')}]
    for(const {id,name,at:[x,y]} of kin())list.push({name,verb:'和',x,y,up:id==='kid'?28:34,far:8,person:true,fn:api=>id==='kid'?api.say(name,'「'+Heir.line(arch.heir,s.day)+'」',[['一起做點事',()=>go(api,()=>Heir.open(0))]]):api.say(name,'「'+elders[hash(s.day,id==='elder'?1:2,period)%5]+'」',[['看看家譜',()=>go(api,()=>Heir.open(1))]])})
    const w=who();if(w>=0){const [x,y]=spots[period];list.push({name:Kin.cast[w][0],verb:'和',x,y,up:34,far:8,person:true,fn:talk})}
    if(arch.home.cat){const [x,y,k]=cat(performance.now()/1000);list.push({name:'貓咪',verb:'摸摸',x:Math.round(x),y:Math.round(y),up:22,person:true,fn:api=>api.perform('cheer',()=>api.note(['呼嚕呼嚕。','牠翻過來，把肚皮給你看。','牠用頭撞了你的手一下。'][k]))})}
    const here=where(Math.round(Stroll.live?.p.x??16),Math.round(Stroll.live?.p.y??14));return list.filter(q=>where(q.x,q.y)===here)
   },
   tick(){if(period!==shift()||dark===undefined)fresh();const mark=String(JSON.stringify(arch.home.layouts[arch.home.active])+arch.home.expanded);if(world.mark!==mark){world.mark=mark;walk=plan(arch)}}
  }
  Stroll.open(world)
  return true
 }
 // The stable next to the house.
 function stable(){
  return Sheet.open({id:'stable',title:'紅屋旁的馬廄',tabs:[],paint(sh){
   const now=arch.hearth.pony;sh.el(sh.body,'p',now?'小馬認得你的口哨。工具列的「小馬」能隨時上馬、下馬，騎著走快一半。':'挑一匹小馬當夥伴。騎著牠在島上走快一半，下馬後牠會等在原地。')
   const grid=sh.row('cards wide');coats.forEach(([name],i)=>{const e=sh.card(grid,name,now===i+1?'現在的夥伴':'',()=>{const t=Motion.calm()?0:performance.now()/1000;box(0,0,96,60,'#bfe3ef');box(0,46,96,14,'#a8d078');for(let j=0;j<8;j++){box(j*13,34,3,14,ink);box(j*13+1,35,1,12,'#c98a55')}box(0,38,96,3,ink);box(0,39,96,1,'#c98a55');pony(44,54,i+1,0,t,1,0,0);pony(44,54,i+1,0,t,1,0,1)},96,60)
    if(now===i+1)e.classList.add('gold');sh.button(e,now===i+1?'一起出發':now?'換成牠 '+costs.coat+' 貝':'帶回家 '+costs.pony+' 貝',()=>now===i+1?(sh.close(),Harbor.open(),Harbor.mount()):sh.act(()=>act(arch,s,'pony',i+1),name+'用鼻子蹭了蹭你的手。'),{cls:'main',off:now!==i+1&&arch.home.coins<(now?costs.coat:costs.pony)})})
  }})
 }
 return {floors,keeps,coats,costs,start,valid,act,guest,help,married,jubilee,plan,doors,where,open,pony,shed,stable}
})()
if(typeof module!=='undefined')module.exports=Hearth
