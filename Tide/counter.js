'use strict'
// What the hands do behind each of the ten counters. No two shops are worked the same way.
const Counter=(()=>{
 const W=240,H=135,shops=10,{sin,cos,abs,min,max,floor,round,hypot,PI}=Math
 const names=['插花','裁布','倒茶','找零','打鐵','看爐','代筆','調香','分糖','臨摹']
 const helps=['把花插進發亮的位置，越準越好看。方向鍵或手指移動，按下就插。','剪刀會自己往前走，上下移動，沿著虛線剪。','按住倒茶，到金線就放開。壺嘴會慢半拍。','從錢盤點出要找的零錢，剛好時按鈴。','指針進到火紅的地方就敲下去，紅區會越來越窄。','每個麵包熟的時間不一樣，烤到金黃色時點它。','照順序把句子排好，信就通了。','按住三支精油，讓瓶裡的顏色和標籤一樣，好了就按鈴。','左右移動漏斗，讓糖果落進同色的罐子。','照左邊的小畫，把右邊的格子塗成一樣。先選顏料，再點格子。']
 const start=()=>({best:Array(shops).fill(0),made:Array(shops).fill(0),today:[0,Array(shops).fill(0)]})
 const num=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m
 const row=(a,m)=>Array.isArray(a)&&a.length===shops&&Array.from(a).every(n=>num(n,m))
 const valid=(d,day=1e9)=>!!d&&typeof d==='object'&&Object.keys(d).length===3&&row(d.best,100)&&row(d.made,1e6)&&Array.isArray(d.today)&&d.today.length===2&&num(d.today[0],day)&&row(d.today[1],3)
 const level=n=>[3,10,20,40].filter(v=>n>=v).length+1
 const grade=n=>n>=90?3:n>=70?2:n>=45?1:0
 const words=['有點歪','不錯','漂亮','完美']
 const job=(a,i,b)=>(typeof module==='undefined'?Calling:require('./calling.js')).power(a,i,b)
 const tip=(d,k,score,more=0)=>round(score/100*(6+2*level(d.made[k]))*(1+more/100))
 // craft goes with a customer who was served today; practice only keeps the best mark.
 function act(a,s,op,k,score){
  if(!num(k,shops-1)||!num(score,100)||!valid(a.counter,s.day))return false
  const d=structuredClone(a.counter);let coins=0
  if(op==='craft'){
   const list=d.today[0]===s.day?[...d.today[1]]:Array(shops).fill(0),shop=a.townsfolk.shops[k]
   if(shop[1]!==s.day||list[k]>=shop[2])return false
   list[k]++;d.today=[s.day,list];coins=tip(d,k,score,job(a,10,0));d.made[k]=min(1e6,d.made[k]+1)
  }else if(op!=='practice')return false
  d.best[k]=max(d.best[k],score)
  if(a.home.coins+coins>1e12)return false
  a.counter=d;a.home.coins+=coins
  return true
 }

 // ---- Rules only. k is the hand: x and y on a 240 by 135 table, hold while pressed, tap for the first moment of a press.
 const dice=n=>()=>{n=Math.imul(n^n>>>15,1|n);n^=n+Math.imul(n^n>>>7,61|n);return((n^n>>>14)>>>0)/4294967296}
 const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0
 const clip=n=>round(max(0,min(100,n)))
 const letters=[['親愛的朋友，','上次分開以後，','我常常想起','我們一起看的海。','等你回來。'],['恭喜你！','聽說新店開張了，','我請船帶上','一籃剛烤的麵包，','記得趁熱吃。'],['對不起，','那天我話說得太急，','回家以後','一直睡不著。','我們再聊聊好嗎？'],['下週三傍晚，','大家要在碼頭','掛上新的燈籠，','你也一起來，','帶件外套就好。'],['給還不認識的你：','撿到這封信的時候，','請往天上看，','今晚的星星','和我這裡是同一片。']]
 const oils=[[232,92,108],[246,196,72],[84,150,226]]
 const blend=v=>{const n=v[0]+v[1]+v[2];return n?[0,1,2].map(i=>round(oils.reduce((a,o,j)=>a+o[i]*v[j],0)/n)):[240,244,248]}
 const inks=['#fff6dc','#2c6d78','#e2495f','#ffc83a']
 const sketches=['......111111.2112.121121111111......','..33...3333.33333322222222122121..22','.11.11111111.2222...22...2222.222222','...2....22...222..2222.111111.1111..','3.3.3..333.33222333.222..333...1....']
 const make=[
  r=>{ // flowers
   const slots=[[120,38],[98,50],[142,50],[84,68],[156,68],[108,66],[132,66]].map(([x,y])=>({x:x+round(r()*8-4),y:y+round(r()*8-4),got:-1,k:floor(r()*4)}))
   return {slots,at:0,t:0,step(dt,k){this.t+=dt;if(k.tap&&k.y<96){const o=slots.filter(o=>o.got<0).sort((a,b)=>hypot(a.x-k.x,a.y-k.y)-hypot(b.x-k.x,b.y-k.y))[0];o.got=clip(112-hypot(o.x-k.x,o.y-k.y)*7);o.px=k.x;o.py=k.y;this.at++}
    this.score=clip(slots.reduce((n,o)=>n+max(0,o.got),0)/7);return this.at>=7||this.t>32}}
  },
  r=>{ // cloth
   const a=r()*6,b=r()*6,line=x=>67+sin(x*.035+a)*22+sin(x*.081+b)*10
   return {line,x:14,y:line(14),off:[],cut:[],t:0,step(dt,k){this.t+=dt;if(this.t<1)return false;this.x+=17*dt;this.y+=max(-95*dt,min(95*dt,k.y-this.y));this.off.push(abs(this.y-line(this.x)));this.cut.push([this.x,this.y]);this.score=clip(108-mean(this.off)*9);return this.x>226}}
  },
  r=>{ // tea
   const cups=[0,1,2].map(()=>({goal:.45+r()*.4,fill:0}))
   return {cups,at:0,flow:0,rest:.6,t:0,done:[],step(dt,k){this.t+=dt;const c2=cups[this.at];if(!c2)return true;if(this.rest>0){this.rest-=dt;return false}
    this.flow=max(0,min(1,this.flow+(k.hold?3.2:-3.2)*dt));c2.fill=min(1.15,c2.fill+this.flow*.42*dt)
    if(!k.hold&&this.flow===0&&c2.fill>.04){this.done.push(clip(110-abs(c2.fill-c2.goal)*430));this.score=clip(this.done.reduce((a,b)=>a+b,0)/3);this.at++;this.rest=.5}
    return this.at>2||this.t>40}}
  },
  r=>{ // change
   const kinds=[1,5,10,50],goals=[0,1,2].map(i=>[7+floor(r()*20),28+floor(r()*40),61+floor(r()*38)][i])
   return {kinds,goals,at:0,sum:0,coins:[],right:0,t:0,flash:0,step(dt,k){this.t+=dt;this.flash=max(0,this.flash-dt);if(k.tap){
     if(k.y>92){const i=floor((k.x-20)/42);if(i>=0&&i<4&&this.sum<200){this.sum+=kinds[i];this.coins.push(i)}else if(i===4){this.good=this.sum===goals[this.at];this.right+=Number(this.good);this.at++;this.sum=0;this.coins=[];this.flash=.6}}
     else if(this.coins.length)this.sum-=kinds[this.coins.pop()]}
    this.score=clip(this.right/3*100-max(0,this.t-24)*1.5);return this.at>2||this.t>50}}
  },
  r=>({ // iron
   hits:[],p:0,t:0,zone:.5,heat:1,step(dt,k){this.t+=dt;const n=this.hits.length;this.p=.5+.5*sin(this.t*(2.1+n*.16));this.zone=.5+.32*sin(n*2.3+1);this.wide=.17-n*.011;this.spark=max(0,(this.spark||0)-dt)
    if(k.tap){const off=abs(this.p-this.zone);this.hits.push(clip(100-max(0,off-this.wide*.6)*330));this.spark=.3;this.good=off<this.wide}
    this.score=clip(this.hits.reduce((a,b)=>a+b,0)/8);return this.hits.length>=8||this.t>45}}),
  r=>{ // oven
   const loaves=Array.from({length:6},(_,i)=>({x:52+i%3*68,y:46+floor(i/3)*46,in:.3+i*.7+r()*.8,need:6+r()*6,out:0,mark:0}))
   return {loaves,t:0,step(dt,k){this.t+=dt;for(const o of loaves)o.bake=max(0,(o.out||this.t)-o.in)/o.need
    if(k.tap){const o=loaves.find(o=>!o.out&&abs(o.x-k.x)<30&&abs(o.y-k.y)<21);if(o&&o.bake>.1){o.out=this.t;o.mark=clip(108-abs(o.bake-1)*330)}}
    for(const o of loaves)if(!o.out&&o.bake>1.45){o.out=this.t;o.mark=0}
    this.score=clip(mean(loaves.map(o=>o.mark)));return loaves.every(o=>o.out)}}
  },
  r=>{ // letter
   const picks=[0,1,2,3,4].sort(()=>r()-.5).slice(0,2),mix=()=>{const a=[0,1,2,3,4];for(let i=4;i;i--){const j=floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
   return {picks,order:mix(),at:0,wrong:0,page:0,t:0,flash:0,get tiles(){return this.order.map(i=>i<this.at?'':letters[picks[this.page]][i])},step(dt,k){this.t+=dt;this.flash=max(0,this.flash-dt)
    if(k.key>=0){const i=this.order[k.key];if(i===this.at)this.at++;else if(i>this.at){this.wrong++;this.flash=.4}if(this.at>4){this.page++;if(this.page<2){this.at=0;this.order=mix()}}}
    this.score=clip((this.page*5+(this.page<2?this.at:0))*10-this.wrong*8-max(0,this.t-30));return this.page>1||this.t>60}}
  },
  r=>{ // scent
   const goal=[1+floor(r()*4),1+floor(r()*4),1+floor(r()*4)];if(goal[0]===goal[1]&&goal[1]===goal[2])goal[floor(r()*3)]+=3
   const want=blend(goal)
   return {want,goal,mix:[0,0,0],t:0,get now(){return blend(this.mix)},step(dt,k){this.t+=dt;const i=floor((k.x-14)/44),over=k.y>78;this.drip=-1
    if(k.hold&&over&&i>=0&&i<3&&this.mix[i]<9){this.mix[i]+=dt*1.6;this.drip=i}
    const far=hypot(...this.now.map((v,j)=>v-want[j]));this.score=this.mix.some(Boolean)?clip(112-far*1.25):0
    return k.tap&&over&&i>=4&&this.mix.some(Boolean)||this.t>45}}
  },
  r=>{ // sweets
   const drops=Array.from({length:14},(_,i)=>({k:floor(r()*3),at:.6+i*1.15,x:60+r()*120}))
   return {drops,x:120,right:0,t:0,step(dt,k){this.t+=dt;this.x+=max(-230*dt,min(230*dt,k.x-this.x));for(const o of drops){if(o.end||this.t<o.at)continue;const v=(this.t-o.at)/2.1;o.y=10+v*104
     if(o.y>58&&!o.in)o.in=1;if(o.in)o.x+=(this.x-o.x)*min(1,dt*9);if(v>=1){const j=floor((o.x-30)/60);o.end=j===o.k?1:-1;this.right+=Number(o.end>0)}}
    this.score=clip(this.right/14*100);return drops.at(-1).end!==undefined}}
  },
  r=>{ // painting
   const art=[...sketches[floor(r()*sketches.length)]].map(v=>v==='.'?0:Number(v)),mine=Array(36).fill(0),total=art.filter(Boolean).length
   return {art,mine,ink:1,t:0,step(dt,k){this.t+=dt
    if(k.hold){const x=floor((k.x-130)/14),y=floor((k.y-14)/14);if(x>=0&&x<6&&y>=0&&y<6){const i=x+y*6;if(k.tap)this.put=mine[i]===this.ink?0:this.ink;if(this.put!==undefined)mine[i]=this.put}}else this.put=undefined
    if(k.tap&&k.y>106){const i=floor((k.x-130)/21);if(i>=0&&i<4)this.ink=i}
    const miss=art.filter((v,i)=>v!==mine[i]).length;this.score=clip(100-miss/total*100);return !miss||this.t>60}}
  }
 ]
 const begin=(k,seed=1)=>{const g=make[k](dice(seed*7919+k*131+17));g.score=0;return g}

 // ---- Pictures.
 const rgb=v=>'rgb('+v.join()+')'
 const table=(a,b,y=96)=>{box(0,0,W,H,a);for(let j=0;j<12;j++)box(j*20,0,10,H,'#ffffff14');box(0,y,W,H-y,b);box(0,y,W,3,'#ffe2ae');for(let j=0;j<8;j++)box((j*37)%W,y+8+j*7%30,18,1,'#00000018')}
 const bloom=(x,y,k,on=1)=>{const [a,b]=[['#e2495f','#ffb0b8'],['#ffc83a','#8a5a2a'],['#fffaf0','#ffd35d'],['#7a9af0','#cfe0ff']][k];line(120+(x-120)*.25,104,x,y,'#4f8a4e',2);for(let j=0;j<7;j++){const q=j/7*PI*2;oval(x+cos(q)*6,y+sin(q)*6,4,4,ink)}for(let j=0;j<7;j++){const q=j/7*PI*2;oval(x+cos(q)*6,y+sin(q)*6,3,3,a)}oval(x,y,4,4,b)}
 const hand=(x,y,down)=>{const v=down?1:0;box(x-1,y-1+v,3,3,ink);box(x+1,y+1+v,8,10,ink);box(x+2,y+2+v,6,8,'#ffcc93');box(x-1,y+v,3,8,ink);box(x,y+1+v,1,7,'#ffcc93');box(x+2,y+9+v,7,4,'#4a78a8')}
 const bell=(x,y)=>{box(x-13,y+4,27,4,ink);for(let j=0;j<11;j++){const w=round(11*Math.sqrt(1-((10-j)/11)**2));box(x-w-1,y-7+j,w*2+3,1,ink);box(x-w,y-7+j,w*2+1,1,j<4?'#fff0b0':'#e8b84a')}box(x-1,y-10,3,3,ink)}
 const coin=(x,y,i)=>{const n=[7,8,9,11][i],col=['#c98a55','#d8dce6','#f0c040','#ffe08a'][i];oval(x,y+1,n,n-2,ink);oval(x,y,n-1,n-3,col);oval(x,y,n-3,max(1,n-5),'#00000018');digits([1,5,10,50][i],x,y-2,1)}
 const digits=(n,x,y,q=1)=>{const f={0:'111101101101111',1:'010110010010111',2:'111001111100111',3:'111001111001111',4:'101101111001001',5:'111100111001111',6:'111100111101111',7:'111001001001001',8:'111101111101111',9:'111101111001111'},t=String(n);x-=t.length*2*q;for(const [k,v] of [...t].entries())[...f[v]].forEach((on,j)=>{if(on==='1')box(x+k*4*q+j%3*q,y+floor(j/3)*q,q,q,ink)})}
 const paint=[
  (g,k)=>{table('#f8d8e0','#c98a66',104);for(const o of g.slots)if(o.got<0){c.globalAlpha=.35+.2*sin(g.t*4);oval(o.x,o.y,10,10,'#ffffff');c.globalAlpha=1;for(let j=0;j<10;j++){const q=j/10*PI*2;box(o.x+cos(q)*10,o.y+sin(q)*10,2,1,'#c0506a')}}else bloom(o.px,o.py,o.k)
   for(let j=0;j<30;j++){const w=16+sin(j/30*PI)*9;box(120-w-1,98+j,w*2+3,1,ink);box(120-w,98+j,w*2+1,1,j%9===4?'#ffffff':'#5e9ab0')}const o=g.slots.filter(o=>o.got<0)[0];if(o&&k.y<100){c.globalAlpha=.8;bloom(k.x,k.y,o.k);c.globalAlpha=1}},
  (g,k)=>{table('#e4e6f6','#8a6a5a',122);box(10,22,220,92,ink);box(11,23,218,90,'#7f8fd0');for(let j=0;j<11;j++)box(11+j*20,23,8,90,'#8f9fe0');for(let x=14;x<226;x+=6)box(x,g.line(x),4,2,'#fffaf0')
   for(const [x,y] of g.cut)box(x,y-1,2,3,ink);const x=round(g.x),y=round(g.y),o=2+round(abs(sin(g.t*11))*4);line(x,y-o,x-13,y+3,ink,3);line(x,y+o,x-13,y-4,ink,3);line(x+7,y-o,x-9,y+3,'#d8e0ea');line(x+7,y+o,x-9,y-4,'#d8e0ea');for(const d of [-6,5]){oval(x-17,y+d,5,4,ink);oval(x-17,y+d,3,2,'#e2495f')}},
  (g,k)=>{table('#d8e8d4','#8a5a3a',106);g.cups.forEach((o,i)=>{const x=52+i*68,on=i===g.at;box(x-19,58,39,50,ink);box(x-18,59,37,48,'#f4f8f4');const h=min(46,o.fill*46);box(x-17,106-h,35,h,'#9a5a2a');box(x-17,106-h,35,2,'#d08a4a');for(let j=0;j<6;j++)box(x-17+j*6,106-o.goal*46,4,2,'#e8b020');box(x+19,68,9,4,ink);box(x+25,68,4,20,ink);box(x+19,86,9,4,ink);if(on)box(x-18,110,37,2,'#ffd35d')})
   const i=min(2,g.at),x=52+i*68,q=round(g.flow*6);if(g.flow>.05)box(x-1,34+q,round(1+g.flow*3),max(0,72-q-min(46,(g.cups[i]?.fill??0)*46)),'#b8743a');oval(x-28,26-q,18,13,ink);oval(x-28,25-q,17,12,'#4f8a6a');oval(x-32,20-q,8,4,'#7fbf92');line(x-13,24-q,x+1,30+q,ink,5);line(x-13,24-q,x,30+q,'#4f8a6a',3);box(x-31,10-q,7,4,ink)},
  (g,k)=>{table('#f4e4c0','#a8703f',90);const goal=g.goals[min(2,g.at)];box(84,8,72,30,ink);box(85,9,70,28,g.flash?g.good?'#b8e8a8':'#f4b0a8':'#fffaf0');digits(goal,120,13,4);if(g.coins.length)digits(g.sum,190,18,2);for(let j=0;j<3;j++)oval(14+j*14,16,4,4,j<g.at?'#7fbf5a':'#c8b898')
   g.coins.forEach((i,n)=>coin(30+n%11*18,54+floor(n/11)*12+n%2*2,i));for(let i=0;i<4;i++){box(20+i*42,98,38,32,ink);box(21+i*42,99,36,30,'#7a4a30');coin(39+i*42,113,i)}bell(214,114)},
  (g,k)=>{box(0,0,W,H,'#2f2a3c');for(let j=0;j<9;j++)for(let i=0;i<9;i++)box(i*30+(j%2)*15-10,j*12,28,11,(i+j)%3?'#3c3650':'#464060');oval(36,96,34,20,ink);oval(36,94,30,16,'#c8401f');oval(36,95,22,11,'#ff9a3a');oval(36,97,12,6,'#ffe27a')
   const n=g.hits.length;box(84,96,78,11,ink);box(85,97,76,9,'#8f98a8');box(104,107,38,22,ink);box(105,108,36,20,'#6a7282');const w=26+n*3,h=14-n;box(122-w/2-1,96-h-1,w+2,h+2,ink);box(122-w/2,96-h,w,h,['#ffe27a','#ffc040','#ff9a3a','#ff7a3a'][min(3,n>>1)])
   const up=g.spark>0?0:18;line(150,70-up,132,84-up,'#c98a55',3);box(120,78-up,20,11,ink);box(121,79-up,18,9,'#c8d0dc');if(g.spark>0)for(let j=0;j<9;j++)box(122+cos(j*.7)*(30-g.spark*60),86-abs(sin(j*.7))*(26-g.spark*40),2,2,g.good?'#ffe27a':'#8f98a8')
   box(30,12,180,16,ink);box(31,13,178,14,'#5a5468');box(31+178*(g.zone-g.wide),13,178*g.wide*2,14,'#e2495f');box(31+178*(g.zone-g.wide*.5),13,178*g.wide,14,'#ffb03a');box(30+178*g.p,9,3,22,'#ffffff');for(let j=0;j<8;j++)box(178+j%4*8,40+(j>>2)*8,6,6,j<n?grade(g.hits[j])>1?'#ffd35d':'#8f98a8':'#4a4458')},
  (g,k)=>{box(0,0,W,H,'#8a4a34');for(let j=0;j<12;j++)for(let i=0;i<10;i++)box(i*26+(j%2)*13-10,j*12,25,11,(i*3+j)%4?'#9c5a40':'#a8664a');box(14,16,212,104,ink);box(16,18,208,100,'#3a2018');for(let j=0;j<20;j++)box(16+j*11,110+round(sin(g.t*8+j)*3),8,8,j%2?'#ff9a3a':'#ffc84a');for(const y of [68,114])box(16,y,208,2,'#8f7a6a')
   for(const o of g.loaves){if(g.t<o.in)continue;const b=o.bake,col=b<.55?'#f8ecd0':b<.8?'#f4d49a':b<.93?'#eab860':b<1.08?'#e09a3a':b<1.25?'#a8642a':'#4a3024';if(o.out){if(o.mark){for(let j=0;j<3;j++)box(o.x-9+j*8,o.y,5,5,j<grade(o.mark)?'#ffd35d':'#5a4438')}else for(let j=0;j<4;j++)oval(o.x-6+j*4,o.y-6-(g.t*9+j*5)%16,3,2,'#6a5a5a');continue}
    const r=1+b*.12;oval(o.x,o.y+8,24*r,12*r,ink);oval(o.x,o.y+7,23*r,11*r,col);for(const u of [-10,0,10])line(o.x+u-2,o.y+2,o.x+u+3,o.y+10,'#ffffff60',2);if(b>.93&&b<1.08)for(let j=0;j<3;j++)box(o.x-14+j*13,o.y-10-((g.t*12+j*4)%8),2,4,'#fff6dc')}},
  (g,k)=>{table('#dce4f4','#6a4a3a',118);box(46,10,150,112,ink);box(47,11,148,110,g.flash?'#f8d8d0':'#fffaf0');for(let p=0;p<2;p++)for(let j=0;j<5;j++){const on=p<g.page||p===g.page&&j<g.at,y=22+p*50+j*9;if(on)for(let i=0;i<13;i++)box(58+i*9+j%2*3,y+((i*7+j)%3),6,1+(i+j)%2,'#445a9a');else box(58,y+3,118,1,'#d8d0c0')}
   if(g.page<2){const y=22+g.page*50+g.at*9;line(60+g.at*6,y,84+g.at*6,y-20,ink,3);line(62+g.at*6,y-1,86+g.at*6,y-22,'#fff6dc',2)}else{oval(180,108,8,8,'#c8433a');oval(180,108,5,5,'#e2695a')}oval(214,104,12,8,ink);oval(214,103,10,6,'#2f3f7a')},
  (g,k)=>{table('#f0dce8','#8a5a5a',74);box(92,8,56,60,ink);box(93,9,54,58,'#fffaf0');box(98,14,44,30,rgb(g.want));box(98,46,44,2,'#d8c8b8');const full=min(1,(g.mix[0]+g.mix[1]+g.mix[2])/12);box(168,14,36,54,ink);box(169,15,34,52,'#f4faff');box(169,67-52*full,34,52*full,rgb(g.now));box(179,6,14,9,ink);box(180,7,12,7,'#c98a55');box(172,18,3,42,'#ffffffa0')
   for(let i=0;i<3;i++){const x=36+i*44,on=g.drip===i;box(x-15,84-(on?3:0),31,46,ink);box(x-14,85-(on?3:0),29,44,rgb(oils[i]));box(x-14,85-(on?3:0),5,44,'#ffffff60');box(x-6,78-(on?3:0),13,8,ink);box(x-5,79-(on?3:0),11,6,'#5a4438');if(on)for(let j=0;j<3;j++){const p=(g.t*2+j/3)%1;oval(x+(186-x)*p,70-sin(p*PI)*30,2,3,rgb(oils[i]))}}bell(204,112)},
  (g,k)=>{table('#fce4e8','#d88a9a',110);const cols=['#e2495f','#ffc83a','#5ec0a8'];for(let i=0;i<3;i++){const x=60+i*60;box(x-25,92,51,36,ink);box(x-24,93,49,34,'#f4faff');box(x-24,112,49,15,cols[i]);box(x-21,95,4,28,'#ffffff');box(x-27,88,55,6,ink);box(x-26,89,53,4,cols[i])}
   const x=round(g.x);line(x-15,56,x-5,74,ink,3);line(x+15,56,x+5,74,ink,3);box(x-5,72,11,10,ink);box(x-4,72,9,9,'#c8d0dc');for(let j=0;j<16;j++)box(x-14+j*.6,57+j,29-j*1.2,1,'#e4eaf2')
   for(const o of g.drops)if(!o.end&&g.t>=o.at){const y=o.y??10;oval(o.x,y,6,5,ink);oval(o.x,y,5,4,cols[o.k]);box(o.x-3,y-3,3,2,'#ffffff');for(const d of [-1,1])for(let j=0;j<4;j++)box(o.x+d*(6+j),y-j,1,j*2+1,cols[o.k])}},
  (g,k)=>{table('#dcecee','#9a6a48',118);for(const [x,a] of [[20,g.art],[130,g.mine]]){box(x-4,10,92,92,ink);box(x-3,11,90,90,'#c98a55');a.forEach((v,i)=>box(x+i%6*14,14+floor(i/6)*14,13,13,inks[v]))}for(let j=0;j<5;j++)box(110+j*2,56-j,3,2+j*2,'#8a6a5a')
   for(let i=0;i<4;i++){box(130+i*21,108,19,17,g.ink===i?'#ffffff':ink);box(132+i*21,110,15,13,inks[i])}}
 ]
 const show=(k,g,hand2={x:0,y:0})=>{paint[k](g,hand2);box(0,H-4,W,4,ink);box(0,H-3,W*g.score/100,3,['#8f98a8','#7fbf5a','#5ec0d2','#ffd35d'][grade(g.score)])}
 const says=[g=>'插好 '+g.at+' / 7 枝',g=>g.t<1?'準備下刀……':'偏了 '+round(mean(g.off))+' 分',g=>'第 '+min(3,g.at+1)+' 杯',g=>'要找 '+g.goals[min(2,g.at)]+' 元，手上 '+g.sum+' 元',g=>'敲了 '+g.hits.length+' / 8 下',g=>'出爐 '+g.loaves.filter(o=>o.out).length+' / 6 個',g=>'第 '+min(2,g.page+1)+' 段　排錯 '+g.wrong+' 次',g=>'顏色像 '+g.score+' 分',g=>'裝對 '+g.right+' / 14 顆',g=>'還差 '+g.art.filter((v,i)=>v!==g.mine[i]).length+' 格']

 // finish(score) decides what is saved; it returns a line to show.
 function play(k,title,finish,back){
  return Sheet.open({id:'counter',title,tabs:[],close:back,paint(sh){
   const view=sh.canvas(sh.row('hero craft'),W,H,()=>{},names[k]+'的工作檯'),hand1={x:120,y:67,hold:false,tap:false,key:-1},arrows=new Set()
   const tell=sh.el(sh.body,'p',helps[k],'say'),pads=sh.row('row tiles'),more=sh.row()
   let g=begin(k,3),run=false,last=0,shown='',over=false
   const main=sh.button(more,'開始',()=>go(),{cls:'main'});sh.button(more,'收工',()=>sh.close())
   const draw2=()=>Sheet.ink(view,()=>{show(k,g,hand1);if(run&&[0,3,5,7,9].includes(k))hand(round(hand1.x),round(hand1.y),hand1.hold)})
   view.tabIndex=0;if(k===7)g.mix=[2,1,2];draw2()
   function go(){if(run||over)return;g=begin(k,floor(Math.random()*1e6)+1);run=true;over=false;main.disabled=true;last=performance.now();view.focus({preventScroll:true});requestAnimationFrame(frame)}
   const place=e=>{const r=view.getBoundingClientRect();hand1.x=max(0,min(W,(e.clientX-r.left)/r.width*W));hand1.y=max(0,min(H,(e.clientY-r.top)/r.height*H))}
   view.onpointerdown=e=>{e.preventDefault();place(e);if(!run)return over||go();view.setPointerCapture(e.pointerId);hand1.hold=hand1.tap=true}
   view.onpointermove=place;view.onpointerup=view.onpointercancel=()=>{hand1.hold=false};view.oncontextmenu=e=>e.preventDefault()
   const dirs={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]}
   sh.key=e=>{const q=e.key.toLowerCase();if(!run)return;if(dirs[q]){e.preventDefault();arrows.add(q)}else if(q===' '||q==='enter'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)hand1.hold=hand1.tap=true}else if(/^[1-5]$/.test(q))hand1.key=Number(q)-1}
   sh.keyup=e=>{const q=e.key.toLowerCase();arrows.delete(q);if(q===' '||q==='enter'){e.preventDefault();hand1.hold=false}}
   function tiles(){const list=g.tiles,mark=list.join('|');if(mark===shown)return;shown=mark;pads.replaceChildren(...list.map((n,i)=>{const b=document.createElement('button');b.textContent=n||'✓';b.disabled=!n;b.className='main';b.onclick=()=>{hand1.key=i};return b}))}
   function frame(now){
    if(!view.isConnected||!run)return
    const dt=min(.05,(now-last)/1000)*(Controls.data.calm?.75:1);last=now
    for(const q of arrows){hand1.x=max(0,min(W,hand1.x+dirs[q][0]*150*dt));hand1.y=max(0,min(H,hand1.y+dirs[q][1]*150*dt))}
    if(hand1.tap)Sound.work(['swish','swish','water','wood','wood','soil','swish','water','soil','soil'][k])
    const end=g.step(dt,hand1);hand1.tap=false;hand1.key=-1
    if(k===6&&!end)tiles()
    draw2();const word=says[k](g);if(tell.textContent!==word)tell.textContent=word
    if(!end)return requestAnimationFrame(frame)
    run=false;over=true;arrows.clear();pads.replaceChildren();shown=''
    if(g.score>=70)chime([523,659,784])
    const text=finish(g.score,()=>{main.disabled=false;main.textContent='再做一次';over=false})
    tell.textContent='做好了：'+words[grade(g.score)]+'（'+g.score+' 分）。'+(text||'')
   }
  }})
 }
 const practice=(k,title)=>play(k,title+' · 練手藝',(score,again)=>{const top=score>arch.counter.best[k],wrong=Sheet.save(()=>act(arch,s,'practice',k,score));again();return wrong||(top?'新紀錄！':'最高 '+arch.counter.best[k]+' 分。')})
 return {names,helps,shops,start,valid,act,level,grade,words,tip,begin,show,play,practice}
})()
if(typeof module!=='undefined')module.exports=Counter
