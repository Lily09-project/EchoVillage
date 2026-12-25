'use strict'
// The traveller's own land east of the shop street: six lots, thirty things to build, all of it standing on the harbour map.
const Manor=(()=>{
 const W=24,H=30,X=165,Y=139,cols=12,rows=10,most=240
 const num=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m
 const prices=[60,180,360,620,960,1400]
 const groups=['路與圍籬','花草樹木','擺設','建築','會生產的']
 // name | group | price | width | depth | what it brings | walk over it | days between | kind of yield | amount
 const kinds=`石板路|0|1|1|1||1
木棧道|0|1|1|1||1
白圍籬|0|2|1|1|
樹籬|0|2|1|1|
鬱金香圃|1|3|1|1||1
薰衣草圃|1|3|1|1||1
向日葵|1|4|1|1|
櫻花樹|1|12|1|1|
楓樹|1|12|1|1|
橡樹|1|10|1|1|
雪松|1|10|1|1|
池塘|1|24|3|2|
長椅|2|8|2|1|
路燈|2|10|1|1|
野餐墊|2|10|2|2||1
石燈籠|2|14|1|1|
曬衣繩|2|10|3|1|
鞦韆|2|18|2|1|
稻草人|2|8|1|1|
貓跳台|2|16|1|1|
噴泉|2|40|2|2|
帳篷|3|36|2|2|
涼亭|3|70|3|2|
小燈塔|3|90|2|2|
熱氣球|3|160|3|2|
橘子樹|4|20|1|1|每 3 天賣橘子 12 貝幣||3|c|12
蜂箱|4|24|1|1|每 2 天賣蜂蜜 8 貝幣||2|c|8
柴房|4|60|3|2|每 2 天一份松木||2|t|1
雞舍|4|90|3|2|每 2 天賣雞蛋 16 貝幣||2|c|16
小風車|4|110|2|2|每 2 天磨出一個麵包||2|b|1`.split('\n').map(t=>{const [name,group,price,w,h,note,flat,days,gives,n]=t.split('|');return {name,group:+group,price:+price,w:+w,h:+h,note,flat:!!flat,days:+days||0,gives:gives||'',n:+n||0}})
 const start=()=>({land:0,items:[],made:0})
 const owned=d=>[0,1,2,3,4,5].filter(k=>d.land>>k&1)
 const lot=(x,y)=>Math.floor(x/cols)+2*Math.floor(y/rows)
 const cells=([k,x,y])=>Array.from({length:kinds[k].w*kinds[k].h},(_,j)=>[x+j%kinds[k].w,y+Math.floor(j/kinds[k].w)])
 const fits=(d,e,skip=-1)=>{
  const mine=cells(e)
  return mine.every(([x,y])=>num(x,W-1)&&num(y,H-1)&&d.land>>lot(x,y)&1)&&!d.items.some((o,i)=>i!==skip&&cells(o).some(([x,y])=>mine.some(([u,v])=>u===x&&v===y)))
 }
 function valid(d,day=1e9){
  if(!d||typeof d!=='object'||Object.keys(d).length!==3||!num(d.land,63)||!num(d.made,1e9)||!Array.isArray(d.items)||d.items.length>most)return false
  const full=new Set()
  return d.items.every(e=>Array.isArray(e)&&e.length===4&&num(e[0],kinds.length-1)&&num(e[1],W-1)&&num(e[2],H-1)&&num(e[3],day)&&e[3]>0&&cells(e).every(([x,y])=>{
   const at=x+W*y;if(x>=W||y>=H||full.has(at)||!(d.land>>lot(x,y)&1))return false
   full.add(at);return true
  }))
 }
 const at=(d,x,y)=>d.items.findIndex(e=>cells(e).some(([u,v])=>u===x&&v===y))
 const ripe=(d,day)=>d.items.filter(e=>kinds[e[0]].days&&day-e[3]>=kinds[e[0]].days)
 const next=d=>prices[owned(d).length]??0
 // The first lot is by the gate. After that only land that touches yours is for sale.
 const forsale=(d,k)=>!(d.land>>k&1)&&(d.land?owned(d).some(j=>Math.abs(j%2-k%2)+Math.abs((j>>1)-(k>>1))===1):k===2)
 const back=(e,day)=>e[3]===day&&!kinds[e[0]].days?kinds[e[0]].price:Math.floor(kinds[e[0]].price/2)
 function act(a,s,op,i=0,x=0,y=0){
  const day=s.day,d=structuredClone(a.manor),bag=s.bag.slice();let coins=0,bread=s.bread
  if(s.end!==-1||!valid(a.manor,day))return false
  if(op==='buy'){if(!num(i,5)||!forsale(d,i))return false;coins=-next(d);d.land|=1<<i}
  else if(op==='put'){if(!num(i,kinds.length-1)||d.items.length>=most||!fits(d,[i,x,y]))return false;coins=-kinds[i].price;d.items.push([i,x,y,day]);d.made++}
  else if(op==='take'){const k=at(d,i,x);if(k<0)return false;coins=back(d.items[k],day);d.items.splice(k,1)}
  else if(op==='gather'){
   const list=ripe(d,day);if(!list.length)return false
   for(const e of list){const q=kinds[e[0]];if(q.gives==='c')coins+=q.n;else if(q.gives==='b')bread+=q.n;else bag[2]+=q.n;e[3]=day}
  }else return false
  if(a.home.coins+coins<0||a.home.coins+coins>1e12||bread>1e10||bag[2]>1e10||!valid(d,day))return false
  a.manor=d;a.home.coins+=coins;s.bag=bag;s.bread=bread
  return true
 }
 const blocks=d=>d.items.flatMap(e=>kinds[e[0]].flat?[]:cells(e).map(([x,y])=>[X+x,Y+y]))
 const key=d=>d.items.map(e=>e.slice(0,3).join('.')).join()
 // How pleasant the land is: variety counts more than numbers.
 function charm(d){const set=new Set(d.items.map(e=>e[0]));return Math.min(100,set.size*3+Math.floor(d.items.length/4)+owned(d).length*2)}

 // ---- Pictures. x and y are the left edge and the bottom of the thing.
 const fence=(x,y,l,r)=>{for(const k of [2,11]){box(x+k-1,y-14,5,14,ink);box(x+k,y-13,3,12,'#fffaf0');box(x+k+1,y-15,1,2,'#fffaf0')}for(const v of [-10,-5]){box(x+(l?-1:1),y+v,(r?16:13)+(l?1:0),3,ink);box(x+(l?-1:1),y+v,(r?16:13)+(l?1:0),2,'#f4e8d0')}}
 const paint=[
  (x,y)=>{box(x,y-16,16,16,'#cfc6b4');for(const [u,v,w,h] of [[1,-15,7,6],[9,-15,6,8],[1,-8,5,7],[7,-6,8,5]]){box(x+u,y+v,w,h,'#e8e0cc');box(x+u,y+v+h-1,w,1,'#b0a690')}},
  (x,y)=>{box(x,y-16,16,16,'#8a5a3a');for(let j=0;j<4;j++){box(x,y-16+j*4,16,3,j%2?'#c98a55':'#d49a62');box(x+2+j*3,y-15+j*4,1,1,'#7a4630')}},
  (x,y,t,q)=>fence(x,y,q.l,q.r),
  (x,y)=>{box(x-1,y-14,18,14,'#234a3a');box(x,y-13,16,12,'#3f7f4c');for(let j=0;j<9;j++)box(x+1+j*7%14,y-12+j*5%9,3,2,'#6fb05a');box(x,y-13,16,2,'#8ac85a')},
  (x,y)=>{box(x+1,y-14,14,13,'#8a5a3a');for(let j=0;j<6;j++){const u=x+2+j%3*5,v=y-9+Math.floor(j/3)*6;box(u+1,v,1,4,'#3f8a4a');box(u,v-3,3,4,['#e2495f','#ffd35d','#ff9ab8'][j%3]);box(u+1,v-3,1,1,'#ffffff80')}},
  (x,y,t)=>{box(x+1,y-14,14,13,'#7a5a44');for(let j=0;j<8;j++){const u=x+2+j%4*3.4,v=y-7+Math.floor(j/4)*6,q=Math.round(Math.sin(t*1.5+j));box(u,v-2,1,5,'#5a8a5a');box(u+q*.5,v-6,2,5,j%2?'#8a6ad0':'#a88ae8')}},
  (x,y,t)=>{const q=Math.round(Math.sin(t+x));shadow(x+8,y-1,6);box(x+7,y-20,2,19,'#4f8a3a');box(x+3,y-9,5,2,'#6fb04a');box(x+9,y-13,4,2,'#6fb04a');oval(x+8+q,y-23,6,6,'#d9952a');oval(x+8+q,y-23,5,5,'#ffcc3a');oval(x+8+q,y-23,2,2,'#6a4028')},
  (x,y)=>{seed=71+x%5;tree(x+8,y-1,10,2)},(x,y)=>{seed=31+x%7;tree(x+8,y-1,10,1)},(x,y)=>{seed=12+x%9;tree(x+8,y-1,11,0)},
  (x,y)=>{shadow(x+8,y-1,9);box(x+6,y-7,4,7,wood);for(let j=0;j<4;j++)for(let i=0;i<9;i++){const w=(4+j*2)+i*.6;box(x+8-w/2-1,y-39+j*8+i,w+2,1,'#1f4a44');box(x+8-w/2,y-39+j*8+i,w,1,i<2?'#e8f4f4':j%2?'#3f7f6a':'#357060')}},
  (x,y,t)=>{oval(x+24,y-15,24,14,'#b8a888');oval(x+24,y-15,22,12,'#2f86a8');oval(x+24,y-17,20,10,'#4bb4d6');for(let j=0;j<4;j++)box(x+8+(j*11+Math.round(t*3))%30,y-22+j*4,6,1,'#c8f0f4');for(const [u,v] of [[10,-10],[33,-20],[37,-9]]){oval(x+u,y+v,4,2,'#4f9a4e');box(x+u,y+v-1,2,1,'#ffb0c8')}const f=t*.7%4;if(f<1)oval(x+20+f*10,y-14,2,1,'#f0813a')},
  (x,y)=>{shadow(x+16,y-1,13);box(x+2,y-17,28,8,ink);for(let j=0;j<2;j++)box(x+3,y-16+j*4,26,3,'#d49a62');box(x+2,y-9,28,5,ink);box(x+3,y-8,26,3,'#e8b272');for(const u of [4,25]){box(x+u,y-4,3,4,ink)}},
  (x,y,t)=>{shadow(x+8,y-1,4);box(x+7,y-34,3,34,ink);box(x+4,y-1,9,2,ink);box(x+3,y-43,11,11,ink);box(x+4,y-42,9,9,'#ffe27a');box(x+6,y-41,3,5,'#ffffff');box(x+5,y-46,7,3,ink)},
  (x,y)=>{box(x+1,y-31,30,30,'#fffaf0');for(let j=0;j<5;j++)for(let i=0;i<5;i++)if((i+j)%2===0)box(x+1+i*6,y-31+j*6,6,6,'#e2795a');oval(x+11,y-20,5,4,'#c98a55');oval(x+11,y-21,3,2,'#f4d49a');box(x+19,y-17,6,7,ink);box(x+20,y-16,4,5,'#5ec0d2');oval(x+22,y-8,3,2,'#e2495f')},
  (x,y,t)=>{shadow(x+8,y-1,7);box(x+3,y-4,11,4,'#8f8798');box(x+6,y-15,5,11,'#a8a0b0');box(x+2,y-24,13,9,ink);box(x+3,y-23,11,7,'#b8b0c0');box(x+6,y-22,5,5,'#ffd06a');box(x,y-27,17,3,'#7f7788');box(x+4,y-30,9,3,'#8f8798')},
  (x,y,t)=>{for(const u of [2,43]){box(x+u,y-26,3,26,ink);box(x+u+1,y-25,1,24,'#c98a55')}line(x+4,y-24,x+44,y-24,'#fffaf0');for(let j=0;j<4;j++){const q=Math.round(Math.sin(t*2+j)*1.2),u=x+7+j*9;box(u,y-24,7,13+q,ink);box(u+1,y-23,5,11+q,['#fffaf0','#8fb4d8','#e2795a','#ffe08a'][j])}},
  (x,y,t)=>{const q=Math.round(Math.sin(t*1.6)*4);for(const u of [2,28]){line(x+u,y,x+u+(u<9?3:-3),y-30,ink,3)}box(x+2,y-32,29,3,ink);box(x+3,y-32,27,1,'#d49a62');line(x+11,y-30,x+11+q,y-9,'#fffaf0');line(x+20,y-30,x+20+q,y-9,'#fffaf0');box(x+9+q,y-9,14,4,ink);box(x+10+q,y-9,12,2,'#c1512f')},
  (x,y,t)=>{shadow(x+8,y-1,6);box(x+7,y-26,3,26,'#8a5a3a');box(x-1,y-20,19,3,'#8a5a3a');box(x+3,y-21,11,11,ink);box(x+4,y-20,9,9,'#5a86b8');oval(x+8,y-26,5,5,'#e8c46a');box(x+6,y-27,1,2,ink);box(x+10,y-27,1,2,ink);box(x+1,y-32,15,3,'#c98a3a');box(x+4,y-36,9,4,'#d9a04a')},
  (x,y,t)=>{shadow(x+8,y-1,7);box(x+6,y-30,5,30,ink);box(x+7,y-29,3,28,'#e8d0a8');for(let j=0;j<7;j++)box(x+7,y-27+j*4,3,1,'#b89a70');for(const [u,v] of [[0,-14],[4,-24],[1,-33]]){box(x+u,y+v,13,4,ink);box(x+u+1,y+v,11,2,'#e2798f')}if(arch.home.cat&&arch.errand?.out===null)Homestead.cat(x+7,y-33,arch.homestead.cat[3],0,1,1,t)},
  (x,y,t)=>{oval(x+16,y-9,15,9,ink);oval(x+16,y-10,14,8,'#d8d0c4');oval(x+16,y-11,11,6,'#4bb4d6');box(x+14,y-25,5,14,ink);box(x+15,y-24,3,13,'#e8e0d4');oval(x+16,y-25,6,2,'#d8d0c4');for(let j=0;j<8;j++){const q=(t*1.4+j/8)%1,a=j*Math.PI/4;box(x+16+Math.cos(a)*q*11,y-28-Math.sin(q*Math.PI)*7+q*17,1,2,'#e8fbff')}},
  (x,y)=>{shadow(x+16,y-1,15);for(let j=0;j<26;j++)box(x+16-j*.6,y-28+j,j*1.2+1,1,j%6<3?'#e2795a':'#fffaf0');line(x+16,y-29,x,y-2,ink);line(x+16,y-29,x+32,y-2,ink);for(let j=0;j<15;j++)box(x+16-j*.3,y-16+j,j*.6+1,1,'#4a3440')},
  (x,y,t)=>{shadow(x+24,y-1,24);box(x+2,y-5,44,5,'#d8d0c4');box(x+2,y-5,44,1,'#ffffff');for(const u of [4,40]){box(x+u,y-32,5,28,ink);box(x+u+1,y-32,3,27,'#fffaf0')}for(let j=0;j<15;j++){box(x+23-j*1.7,y-47+j,3+j*3.4,1,ink);box(x+24-j*1.7,y-47+j,1+j*3.4,1,j%5<3?'#5a9a8a':'#7ab8a4')}box(x-2,y-33,52,3,ink);oval(x+24,y-49,3,3,'#ffd35d');for(const u of [9,33])box(x+u,y-9,7,4,'#c98a55')},
  (x,y,t)=>{shadow(x+16,y-1,13);for(let j=0;j<40;j++){const w=20-j*.22;box(x+16-w/2-1,y-2-j,w+2,1,ink);box(x+16-w/2,y-2-j,w,1,Math.floor(j/8)%2?'#e2495f':'#fffaf0')}box(x+8,y-52,17,10,ink);box(x+9,y-51,15,8,'#ffe27a');box(x+15,y-51,1,8,ink);for(let j=0;j<6;j++)box(x+16-j*1.6-1,y-58+j,j*3.2+3,1,'#c1512f');box(x+14,y-12,5,10,'#6a4028')},
  (x,y,t)=>{const q=Math.round(Math.sin(t*.8)*3);shadow(x+24,y-1,12);line(x+15,y-40-q,x+18,y-14-q,ink);line(x+33,y-40-q,x+30,y-14-q,ink);for(let j=-20;j<21;j++){const w=Math.sqrt(1-(j/21)**2)*20;for(let i=0;i<5;i++)box(x+24-w+i*w*.4,y-60+j-q,w*.4+1,1,['#e2495f','#ffd35d','#fffaf0','#5ec0d2','#8a6ad0'][i])}box(x+16,y-15-q,17,13,ink);box(x+17,y-14-q,15,11,'#c98a55');for(let j=0;j<3;j++)box(x+17,y-12-q+j*4,15,1,'#8a5030')},
  (x,y,t,q)=>{seed=17;tree(x+8,y-1,10,0);if(q.ripe)for(const [u,v] of [[2,-22],[11,-19],[7,-28],[14,-26],[5,-14]]){oval(x+u,y+v,2,2,'#e87a1a');box(x+u-1,y+v-1,1,1,'#ffd08a')}},
  (x,y,t,q)=>{shadow(x+8,y-1,7);for(let j=0;j<3;j++){box(x+1,y-9-j*6,15,7,ink);box(x+2,y-8-j*6,13,5,j%2?'#e8c04a':'#f4da7a')}box(x,y-24,17,4,'#8a5a3a');box(x+6,y-6,5,2,ink);for(let j=0;j<3;j++)box(x+8+Math.cos(t*3+j*2)*11,y-16+Math.sin(t*4+j*2)*7,2,1,'#3a2a1a');if(q.ripe)oval(x+13,y-3,3,3,'#e8a02c')},
  (x,y,t,q)=>{shadow(x+24,y-1,24);box(x+2,y-24,44,24,ink);for(let j=0;j<11;j++)box(x+3+j*4,y-23,3,22,j%2?'#a5663c':'#b87a4a');for(let j=0;j<12;j++){box(x-1+j*.4,y-36+j,50-j*.8,1,j%3?'#5a6a4a':'#6a7c56')}box(x+7,y-15,34,14,'#4a3028');for(let j=0;j<(q.ripe?12:4);j++){oval(x+11+j%6*6,y-4-Math.floor(j/6)*6,3,3,'#c98a55');oval(x+11+j%6*6,y-4-Math.floor(j/6)*6,1,1,'#f4d49a')}},
  (x,y,t,q)=>{shadow(x+24,y-1,24);box(x+4,y-22,40,20,ink);box(x+5,y-21,38,18,'#d9623f');for(let j=0;j<9;j++)box(x+5+j*4.3,y-21,1,18,'#b34a2c');for(let j=0;j<11;j++)box(x+24-j*2.2-2,y-34+j,j*4.4+5,1,j%3?'#f4e4c0':'#d8c49a');oval(x+24,y-10,6,7,'#3a2420');for(const [u,k] of [[6,0],[38,1]]){const m=x+u+Math.round(Math.sin(t+k*2)*3);oval(m,y-4,4,3,'#fffaf0');box(m+(k?-5:3),y-9,3,4,'#fffaf0');box(m+(k?-5:4),y-10,2,1,'#e2495f');box(m+(k?-7:6),y-7,2,1,'#ffb03a')}if(q.ripe)for(const u of [18,24,30])oval(x+u,y-1,2,2,'#fff4e0')},
  (x,y,t,q)=>{shadow(x+16,y-1,13);for(let j=0;j<30;j++){const w=22-j*.3;box(x+16-w/2-1,y-1-j,w+2,1,ink);box(x+16-w/2,y-1-j,w,1,'#f4e4c8')}for(let j=0;j<10;j++)box(x+16-j*.9-1,y-40+j,j*1.8+3,1,'#4a7aa8');box(x+12,y-12,8,11,'#7a4630');for(let j=0;j<4;j++){const a=t*.8+j*Math.PI/2,u=x+16+Math.cos(a)*19,v=y-28+Math.sin(a)*19;line(x+16,y-28,u,v,ink,2);line(x+16+Math.cos(a+.22)*8,y-28+Math.sin(a+.22)*8,u+Math.cos(a+1.4)*4,v+Math.sin(a+1.4)*4,'#fffaf0',3)}if(q.ripe){box(x+25,y-7,7,6,ink);oval(x+28,y-6,3,3,'#e0a050')}}
 ]
 const moves=new Set([5,6,11,16,17,19,20,24,26,28,29])
 // Things that never move are painted once and copied afterwards.
 function piece(k,x,y,t,q={}){
  const e=kinds[k];x=Math.round(x);y=Math.round(y)
  if(moves.has(k)&&t)return paint[k](x,y,t,q)
  Stroll.stamp('manor'+k+(q.l?'l':'')+(q.r?'r':'')+(q.ripe?'*':'')+(moves.has(k)?'s':''),e.w*16+28,96,14,90,()=>paint[k](14,90,0,q))(x,y)
 }
 const near=(d,e)=>({l:e[0]===2&&d.items[at(d,e[1]-1,e[2])]?.[0]===2,r:e[0]===2&&d.items[at(d,e[1]+1,e[2])]?.[0]===2})
 // One lot of ground, yours or still wild.
 function lawn(k,x,y,mine,sale,price){
  if(!mine){
   for(let j=0;j<26;j++){const u=(j*53+k*31)%184+4,v=(j*37+k*17)%150+6;if(j%5===0){oval(x+u,y+v,5,3,'#8f9aa0');oval(x+u-1,y+v-1,3,2,'#b8c2c4')}else{line(x+u,y+v,x+u-2,y+v-5,'#5f9a4a');line(x+u+2,y+v,x+u+4,y+v-4,'#6fae52')}}
   for(let j=0;j<12;j++){box(x+j*16+6,y+2,2,6,'#8a5a3a');box(x+j*16+6,y+154,2,6,'#8a5a3a')}for(let j=0;j<10;j++)for(const u of [2,188])box(x+u,y+j*16+6,2,6,'#8a5a3a')
   return
  }
  box(x,y,192,160,'#a2d684');for(let j=0;j<10;j++)for(let i=0;i<12;i++)if((i+j)%2)box(x+i*16,y+j*16,16,16,'#9bd07c')
  for(let j=0;j<22;j++)box(x+(j*47+k*13)%188,y+(j*29+k*7)%156,2,1,'#c4eaa0')
 }
 function edge(d,ox,oy){for(let k=0;k<6;k++){if(!(d.land>>k&1))continue;const x=k%2*192-ox,y=(k>>1)*160-oy,col='#e8d8b0';if(!(k>1&&d.land>>k-2&1))box(x,y-2,192,3,col);if(!(k<4&&d.land>>k+2&1))box(x,y+158,192,3,col);if(!(k%2&&d.land>>k-1&1))box(x-2,y,3,160,col);if(!(k%2===0&&d.land>>k+1&1))box(x+190,y,3,160,col)}}
 let ground=null,mark=''
 function under(ox,oy){
  const d=arch.manor,now=d.land+':'+d.items.filter(e=>kinds[e[0]].flat).map(e=>e.slice(0,3)).join()
  if(mark!==now||!ground){
   mark=now;ground??=document.createElement('canvas');ground.width=W*16+8;ground.height=H*16+8
   const old=c,before=seed
   try{c=ground.getContext('2d');for(let k=0;k<6;k++)lawn(k,4+k%2*192,4+(k>>1)*160,d.land>>k&1);edge(d,-4,-4);for(const e of d.items)if(kinds[e[0]].flat&&!moves.has(e[0]))paint[e[0]](4+e[1]*16,4+(e[2]+kinds[e[0]].h)*16,0,{})}finally{c=old;seed=before}
  }
  c.drawImage(ground,X*16-ox-8-4,Y*16-oy-8-4)
 }
 // Everything that stands, in harbour tiles, for the back-to-front order.
 function things(time){
  const d=arch.manor,day=s.day
  return d.items.filter(e=>!kinds[e[0]].flat||moves.has(e[0])).map(e=>{const q=kinds[e[0]];return [X+e[1],Y+e[2]+q.h-1,(a,b)=>piece(e[0],a-8,b+7,time,{...near(d,e),ripe:q.days&&day-e[3]>=q.days})]})
 }
 function sign(x,y,time){
  const d=arch.manor,ready=ripe(d,s.day).length
  shadow(x,y,9);box(x-11,y-14,3,15,ink);box(x+9,y-14,3,15,ink);box(x-16,y-31,33,18,ink);box(x-15,y-30,31,16,'#fffaf0');box(x-15,y-30,31,3,'#5a9a6a')
  if(d.land){for(let j=0;j<8;j++)box(x-j,y-25+j,j*2+1,1,'#c1512f');box(x-6,y-18,13,4,'#e8c890');box(x-1,y-18,3,4,'#7a4630')}else{for(const [u,h] of [[-10,6],[-4,9],[2,7],[8,5]])box(x+u,y-16-h,3,h,'#7fbf5a');box(x-12,y-16,25,1,'#8a5a3a')}
  if(ready&&Math.sin(time*3)>-.3){oval(x+13,y-36,6,6,'#c1512f');box(x+12,y-40,3,5,'#fff');box(x+12,y-34,3,2,'#fff')}
 }

 // ---- The building table.
 let pick=0,group=0,view=2,cursor=[5,5]
 const verse=(d,n)=>n<20?'空地剛開始有自己的樣子。':n<45?'路過的人會停下來看一眼了。':n<75?'孩子們把這裡叫做「那個很多東西的院子」。':'連島外的船長都聽說過這片園地。'
 function table(sh){
  const d=arch.manor
  if(!d.land)return market(sh)
  if(!(d.land>>view&1))view=owned(d)[0]
  const hero=sh.row('hero plan'),canvas=sh.canvas(hero,200,190,()=>{},'園地的一塊。點一下放上選好的東西'),side=sh.el(hero,'div','','side')
  const ox=view%2*cols,oy=(view>>1)*rows,tell=sh.el(side,'p')
  const word=()=>{const e=kinds[pick];tell.textContent=pick<0?'點院子裡的東西就會拆掉。當天放的拿回全額，其他拿回一半。':e.name+'　'+e.price+' 貝幣　'+e.w+'×'+e.h+(e.note?'\n'+e.note:'')+(e.flat?'\n可以踩上去':'')}
  const show=()=>Sheet.ink(canvas,()=>{
   const now=arch.manor,t=Motion.calm()?0:performance.now()/1000,px=4,py=26
   box(0,0,200,190,'#7fb862');lawn(view,px,py,1)
   const list=now.items.filter(e=>e[1]+kinds[e[0]].w>ox&&e[1]<ox+cols&&e[2]+kinds[e[0]].h>oy&&e[2]<oy+rows).sort((a,b)=>kinds[b[0]].flat-kinds[a[0]].flat||a[2]+kinds[a[0]].h-b[2]-kinds[b[0]].h)
   for(const e of list)piece(e[0],px+(e[1]-ox)*16,py+(e[2]-oy+kinds[e[0]].h)*16,t,{...near(now,e),ripe:kinds[e[0]].days&&s.day-e[3]>=kinds[e[0]].days})
   const [u,v]=cursor,q=pick<0?{w:1,h:1}:kinds[pick],ok=pick<0?at(now,ox+u,oy+v)>=0:fits(now,[pick,ox+u,oy+v]);c.globalAlpha=.45;box(px+u*16,py+v*16,q.w*16,q.h*16,ok?'#fff6b0':'#e2495f');c.globalAlpha=1
   if(pick>=0&&ok){c.globalAlpha=.75;piece(pick,px+u*16,py+(v+q.h)*16,t);c.globalAlpha=1}
  })
  const spot=e=>{const r=canvas.getBoundingClientRect();return [Math.max(0,Math.min(cols-1,Math.floor(((e.clientX-r.left)/r.width*200-4)/16))),Math.max(0,Math.min(rows-1,Math.floor(((e.clientY-r.top)/r.height*190-26)/16)))]}
  let down=false,last=''
  function use(quiet){
   const [u,v]=cursor,x=ox+u,y=oy+v,took=pick<0
   const wrong=took?at(arch.manor,x,y)<0?'這裡還是空的。':Sheet.save(()=>act(arch,s,'take',x,y)):!fits(arch.manor,[pick,x,y])?'這裡放不下。':arch.home.coins<kinds[pick].price?'貝幣不夠，還差 '+(kinds[pick].price-arch.home.coins)+'。':Sheet.save(()=>act(arch,s,'put',pick,x,y))
   if(wrong&&quiet)return
   if(!wrong)Sound.work(took?'soil':'wood')
   sh.note(wrong||(took?'拆掉了。':kinds[pick].name+'放好了。'));count.textContent='◈ '+arch.home.coins+'　擺了 '+arch.manor.items.length+' / '+most+'　風景 '+charm(arch.manor);show()
  }
  canvas.tabIndex=0;canvas.onpointermove=e=>{const p=spot(e);if(p.join()===cursor.join())return;cursor=p;if(down&&(pick<0||kinds[pick].w*kinds[pick].h===1)&&last!==p.join()){last=p.join();use(true)}show()}
  canvas.onpointerdown=e=>{e.preventDefault();canvas.setPointerCapture(e.pointerId);cursor=spot(e);last=cursor.join();down=true;use()}
  canvas.onpointerup=canvas.onpointercancel=()=>{down=false}
  sh.key=e=>{const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(document.activeElement!==canvas)return;if(m){e.preventDefault();cursor=[Math.max(0,Math.min(cols-1,cursor[0]+m[0])),Math.max(0,Math.min(rows-1,cursor[1]+m[1]))];show()}else if(e.key==='Enter'||e.key===' '){e.preventDefault();use()}}
  const count=sh.el(side,'b','◈ '+arch.home.coins+'　擺了 '+d.items.length+' / '+most+'　風景 '+charm(d))
  const lots=sh.el(side,'div','','row');owned(d).forEach(k=>sh.button(lots,'第 '+(k+1)+' 塊',()=>{view=k;sh.draw()},{on:k===view}))
  const tools=sh.el(side,'div','','row');sh.button(tools,'拆除',()=>{pick=pick<0?0:-1;sh.draw()},{on:pick<0});sh.button(tools,'到那裡走走',()=>{sh.close();Harbor.open();Harbor.goTo('manor',false)})
  word();show();if([...moves].length)sh.every(180,show)
  const tabs=sh.row();groups.forEach((n,i)=>sh.button(tabs,n,()=>{group=i;sh.draw()},{on:i===group}))
  const grid=sh.row('cards shelf');kinds.forEach((e,k)=>{if(e.group!==group)return;const b=sh.el(grid,'button','','ware');b.setAttribute('aria-pressed',k===pick);sh.canvas(b,56,48,()=>{const f=e.flat?Math.min(1.8,44/(e.w*16),40/(e.h*16)):Math.min(1,46/(e.w*16+14),46/62);c.save();c.scale(f,f);piece(k,28/f-e.w*8,46/f,0);c.restore()});sh.el(b,'span',e.name);sh.el(b,'small',e.price+' 貝');b.onclick=()=>{pick=k;sh.draw()}})
 }
 function market(sh){
  const d=arch.manor
  sh.el(sh.body,'p',d.land?'買下相鄰的地，園地就會一塊一塊接起來。':'小舖街東邊有六塊空地。買下第一塊，就能在上面鋪路、種樹、蓋房子，蓋好的東西會真的出現在回聲港。')
  const hero=sh.row('hero'),canvas=sh.canvas(hero,200,250,()=>{box(0,0,200,250,'#7fb862');c.save();c.scale(.5,.5);c.translate(8,10);for(let k=0;k<6;k++)lawn(k,k%2*192,(k>>1)*160,d.land>>k&1);edge(d,0,0);for(const e of d.items.slice().sort((a,b)=>kinds[b[0]].flat-kinds[a[0]].flat||a[2]-b[2]))piece(e[0],e[1]*16,(e[2]+kinds[e[0]].h)*16,0,near(d,e));c.restore()},'六塊地的地圖'),side=sh.el(hero,'div','','side')
  for(let k=0;k<6;k++){
   const mine=d.land>>k&1,ok=forsale(d,k)
   sh.button(side,'第 '+(k+1)+' 塊　'+(mine?'已經是你的':ok?'買下來 '+next(d)+' 貝':'先買旁邊那塊'),()=>mine?(view=k,sh.tab=0,sh.draw()):sh.act(()=>act(arch,s,'buy',k),()=>{view=k;Sound.work('soil');return '這塊地是你的了。'}),{cls:mine?'':ok?'main':'',off:!mine&&(!ok||arch.home.coins<next(d))})
  }
 }
 function yields(sh){
  const d=arch.manor,list=d.items.filter(e=>kinds[e[0]].days),ready=ripe(d,s.day)
  sh.el(sh.body,'p',list.length?'有 '+list.length+' 樣會生產的東西，今天 '+ready.length+' 樣可以收。':'蓋一間雞舍、放一個蜂箱，隔幾天就有東西可以收。')
  if(ready.length)sh.button(sh.row(),'全部收下',()=>{const was=[arch.home.coins,s.bread,s.bag[2]];sh.act(()=>act(arch,s,'gather'),()=>{chime([523,659,784]);return '收好了：'+[[arch.home.coins-was[0],'貝幣'],[s.bread-was[1],'麵包'],[s.bag[2]-was[2],'松木']].filter(r=>r[0]).map(r=>r[1]+' +'+r[0]).join('、')})},{cls:'main'})
  const grid=sh.row('cards');[...new Set(list.map(e=>e[0]))].forEach(k=>{const own=list.filter(e=>e[0]===k),n=ready.filter(e=>e[0]===k).length,wait=Math.min(...own.map(e=>Math.max(0,kinds[k].days-(s.day-e[3]))));const e=sh.card(grid,kinds[k].name+' ×'+own.length,kinds[k].note+'\n'+(n?n+' 樣可以收了':'再 '+wait+' 天'),()=>{box(0,0,96,60,'#a2d684');piece(k,48-kinds[k].w*8,56,0,{ripe:n>0})},96,60);if(n)e.classList.add('gold')})
  const n=charm(d);sh.el(sh.body,'h3','風景 '+n+' / 100');const bar=sh.el(sh.body,'div','','bar');sh.el(bar,'i').style.width=n+'%';sh.el(sh.body,'p',verse(d,n)+'種類越多、越完整，風景分數越高。')
 }
 const open=(tab=0)=>Sheet.open({id:'manor',title:'東岸園地',tabs:['動手布置','買地','收成'],tab,paint:sh=>[table,market,yields][sh.tab](sh)})
 return {W,H,X,Y,kinds,prices,start,valid,act,cells,fits,ripe,forsale,next,owned,blocks,key,charm,at,piece,under,things,sign,open}
})()
if(typeof module!=='undefined')module.exports=Manor
