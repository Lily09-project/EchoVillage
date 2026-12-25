'use strict'
// Eight hand-made games. Every season dresses and bends them differently, which gives 32 activities a year.
const Arcade=(()=>{
 const W=240,H=135,node=typeof module!=='undefined'
 const {sin,cos,abs,min,max,floor,round,hypot,PI}=Math
 const lib=()=>node?require('./homestead.js'):Homestead
 const num=(v,m)=>Number.isSafeInteger(v)&&v>=0&&v<=m
 const names=[
  ['花瓣滑翔','溪口競舟','春潮節拍','野菜接力','跳石過溪','紙燈記憶','新芽投信','趕走田鼠'],
  ['海風穿環','紅帆競速','夏夜鼓點','冰品接力','海面打水漂','螢火記憶','椰影投信','沙灘挖螃蟹'],
  ['落葉滑翔','逆風賽船','豐收歌謠','南瓜接力','湖心打水漂','燈籠記憶','西風投信','麥田捉鼠'],
  ['雪谷滑翔','碎冰賽船','爐邊合奏','熱湯接力','冰面滑石','極光記憶','雪中投信','雪洞找狐狸']
 ]
 const helps=['按住上升，放開下降，穿過每一個圓環。','上下換航道，收集旗子，避開礁石。','音符落到線上時，按下對應的鍵。','左右移動籃子，照上面的順序接食材。','石子碰到水面的瞬間按一下。','記住燈亮的順序，再照著點一次。','按住蓄力，放開投出。信要落進信箱。','看到冒出來的就點，頭上有花的是朋友，別點。']
 // How each game is played: one button, up/down, four keys, left/right or six holes.
 const inputs=['hold','ud','four','lr','hold','four','hold','six']
 const kinds=helps.length,count=32
 const start=()=>({best:Array(count).fill(0),plays:0,paid:[0,0]})
 const valid=(d,day=1e9)=>!!d&&Object.keys(d).length===3&&Array.isArray(d.best)&&d.best.length===count&&Array.from(d.best).every(n=>num(n,100))&&num(d.plays,1e9)
  &&Array.isArray(d.paid)&&d.paid.length===2&&num(d.paid[0],day)&&num(d.paid[1],255)
 const season=day=>floor((day-1)/28)%4
 const medal=n=>n>=100?3:n>=80?2:n>=60?1:0
 // What the game would say out loud right now.
 const tell=[g=>'穿過 '+g.rings.filter(o=>o.hit>0).length+' / 12 個圓環',g=>'收集 '+g.got+' / 20 面旗，撞到 '+g.hits+' 次',g=>'打中 '+g.notes.filter(n=>n.hit>0).length+' / '+g.notes.length+' 個音符',g=>'接到 '+g.at+' / 10 樣，接錯 '+g.wrong+' 樣',g=>'第 '+min(3,g.tries+1)+' 顆石子，最多跳了 '+max(g.best,g.skips)+' 下',g=>g.mode==='show'?'看好順序':'換你了，'+g.at+' / '+(g.round+3),g=>(g.note>0?g.good?'投進了！':'差一點。':'')+'投進 '+g.got+' 封，還有 '+(10-g.shots)+' 封',g=>'找到 '+g.pops.filter(n=>n.hit&&!n.friend).length+' 隻'+(g.bad>=1?'，小心別點到朋友':'')]
 const job=(a,i,b)=>(node?require('./calling.js'):Calling).power(a,i,b)
 const open1=(d,day,id)=>floor(id/kinds)===season(day)&&!((d.paid[0]===day?d.paid[1]:0)&1<<id%kinds)
 const prize=(a,day,id,score)=>medal(score)&&open1(a.arcade,day,id)?[0,15,25,40][medal(score)]*(a.homestead&&lib().eaten(a.homestead,day,6)?2:1)*(1+job(a,13,0)/100):0
 const passed=d=>new Set(d.best.flatMap((n,i)=>n>=60?[i%kinds]:[])).size
 function act(a,s,op,id,score){
  if(op!=='score'||!num(id,count-1)||!num(score,100)||!valid(a.arcade,s.day))return false
  const d=structuredClone(a.arcade),home=structuredClone(a.home),gain=prize(a,s.day,id,score)
  d.best[id]=max(d.best[id],score);d.plays++
  if(gain){d.paid=[s.day,(d.paid[0]===s.day?d.paid[1]:0)|1<<id%kinds];home.coins+=gain;if(s.energy<6)s.energy=min(6,s.energy+job(a,13,1))}
  if(!num(home.coins,1e12)||!valid(d,s.day))return false
  a.arcade=d;a.home=home
  return true
 }

 // Rules only: every game is a small object that is stepped with the pressed keys, so it can also be played by a test.
 const dice=n=>()=>{n=Math.imul(n^n>>>15,1|n);n^=n+Math.imul(n^n>>>7,61|n);return((n^n>>>14)>>>0)/4294967296}
 const pct=(a,b)=>max(0,min(100,round(a/b*100)))
 const make=[
  (r,q)=>{ // glide
   const rings=Array.from({length:12},(_,i)=>({x:190+i*84,y:32+r()*66,hit:0}))
   return {rings,y:66,vy:0,t:0,step(dt,k){
    this.t+=dt;this.vy+=(k.hold?-190:150)*dt;if(q===2)this.vy+=sin(this.t*1.4)*70*dt
    this.vy*=1-(q===3?.4:1.6)*dt;this.vy=max(-85,min(85,this.vy));this.y+=this.vy*dt
    if(this.y<14){this.y=14;this.vy=0}if(this.y>118){this.y=118;this.vy=0}
    for(const o of rings){const old=o.x;o.x-=[62,72,66,70][q]*dt;if(old>44&&o.x<=44)o.hit=abs(o.y-this.y)<16?1:-1}
    this.score=pct(rings.filter(o=>o.hit>0).length,12);return rings.at(-1).x<20
   }}
  },
  (r,q)=>{ // race
   let safe=1
   const rows=Array.from({length:20},(_,i)=>{const flag=max(0,min(2,safe+floor(r()*3)-1));safe=flag;return {x:210+i*74,flag,rocks:[0,1,2].filter(l=>l!==flag&&r()<.62),done:0}})
   return {rows,lane:1,y:68,hits:0,got:0,t:0,flash:0,last:0,step(dt,k){
    this.t+=dt;this.flash=max(0,this.flash-dt)
    const d=k.dy&&!this.last?k.dy:0;this.last=k.dy
    this.lane=max(0,min(2,this.lane+d))
    const to=36+this.lane*34,v=[150,170,130,110][q];this.y+=max(-v*dt,min(v*dt,to-this.y))
    for(const o of rows){o.x-=[88,102,92,98][q]*dt;if(!o.done&&o.x<=48){o.done=1;const l=(this.y-36)/34;if(o.rocks.some(n=>abs(n-l)<.42)){this.hits++;this.flash=.5;o.done=2}else if(abs(o.flag-l)<.42){this.got++;o.done=3}}}
    this.score=max(0,pct(this.got,20)-this.hits*4);return rows.at(-1).x<10
   }}
  },
  (r,q)=>{ // rhythm
   const beat=[.46,.4,.43,.44][q],notes=[];let lane=1
   for(let i=0;i<34;i++){if(i%8===7&&r()<.7)continue;lane=(lane+1+floor(r()*3))%4;notes.push({at:2+i*beat,lane,hit:0});if(i%4===0&&r()<.3)notes.push({at:2+i*beat,lane:(lane+2)%4,hit:0})}
   return {notes,t:0,pop:[0,0,0,0],tone:-1,step(dt,k){
    this.t+=dt;this.tone=-1;this.pop=this.pop.map(n=>max(0,n-dt))
    if(k.key>=0){const o=notes.filter(n=>!n.hit&&n.lane===k.key&&abs(n.at-this.t)<.17).sort((a,b)=>a.at-b.at)[0];if(o){o.hit=1;this.pop[k.key]=.22;this.tone=k.key}else this.slip=(this.slip||0)+1}
    for(const o of notes)if(!o.hit&&this.t-o.at>.17)o.hit=-1
    this.score=max(0,pct(notes.filter(n=>n.hit>0).length,notes.length)-max(0,(this.slip||0)-4)*2);return this.t>notes.at(-1).at+.7
   }}
  },
  (r,q)=>{ // kitchen
   const order=Array.from({length:10},()=>floor(r()*6))
   return {order,x:120,at:0,wrong:0,items:[],t:0,next:.3,since:0,flash:0,step(dt,k){
    this.t+=dt;this.next-=dt;this.flash=max(0,this.flash-dt);this.v=(this.v||0)+((k.dx||0)*150-(this.v||0))*min(1,dt*(q===3?4:14))
    this.x=max(18,min(222,this.x+this.v*dt))
    if(this.next<0){const need=this.since>0||r()<.5;this.since=need?0:this.since+1;// What is needed next always lands somewhere else, so the basket has to move.
     const free=[0,1,2,3,4].map(n=>26+n*47).filter(x=>!need||abs(x-this.x)>24);this.items.push({x:free[floor(r()*free.length)],y:26,k:need?order[min(9,this.at)]:floor(r()*6)});this.next=[.95,.85,.9,.9][q]}
    for(const o of this.items){o.y+=[44,52,47,46][q]*dt;if(q===2)o.x+=sin(this.t*2+o.y*.05)*14*dt
     if(!o.gone&&o.y>108&&o.y<120&&abs(o.x-this.x)<18){o.gone=1;if(o.k===order[this.at]){this.at++;this.flash=.25}else{this.wrong++;this.flash=-.01}}}
    this.items=this.items.filter(o=>!o.gone&&o.y<130)
    this.score=max(0,this.at*10-this.wrong*3);return this.at>=10||this.t>48
   }}
  },
  (r,q)=>({ // skipping stone
   tries:0,skips:0,best:0,p:0,T:1.15,over:0,last:false,t:0,rings:[],step(dt,k){
    this.t+=dt;const tap=k.hold&&!this.last;this.last=k.hold
    if(this.over>0){this.over-=dt;if(this.over<=0){if(this.tries>=3)return true;this.p=0;this.skips=0;this.T=1.15}return false}
    this.p+=dt/this.T
    const sink=()=>{this.best=max(this.best,this.skips);this.tries++;this.over=1;this.sunk=this.skips}
    if(tap){if(abs(1-this.p)*this.T<[.15,.14,.14,.17][q]){this.skips++;this.rings.push(this.skips);this.p=0;this.T=max(.55,this.T*[.95,.94,.94,.93][q]);if(this.skips>=10){this.best=10;this.score=100;return true}}else sink()}
    else if((this.p-1)*this.T>.16)sink()
    this.score=this.best*10;return false
   }}),
  (r,q)=>{ // memory
   const seq=Array.from({length:8},()=>floor(r()*4)),pace=[.62,.55,.58,.52][q]
   return {seq,round:0,show:0,at:0,mode:'show',lit:-1,lives:2,t:0,wait:.8,tone:-1,step(dt,k){
    this.t+=dt;this.tone=-1
    const n=this.round+3
    if(this.wait>0){this.wait-=dt;this.lit=-1;return false}
    if(this.mode==='show'){const was=floor(this.show/pace);this.show+=dt;const i=floor(this.show/pace);this.lit=i<n&&this.show%pace<pace*.7?seq[i]:-1;if(i<n&&(i!==was||this.show===dt))this.tone=seq[i];if(i>=n){this.mode='play';this.at=0;this.lit=-1}return false}
    this.glow=max(0,(this.glow||0)-dt);if(!this.glow)this.lit=-1
    if(k.key>=0){this.lit=k.key;this.glow=.25;if(k.key===seq[this.at]){this.tone=k.key;if(++this.at>=n){this.round++;this.score=this.round*20;if(this.round>=5)return true;this.mode='show';this.show=0;this.wait=.8}}else{if(--this.lives<1)return true;this.mode='show';this.show=0;this.wait=1}}
    return false
   },score:0}
  },
  (r,q)=>({ // letter toss
   shots:0,got:0,power:0,charge:0,fly:null,t:0,last:false,wind:q===2?-14:0,note:0,box(t){return 150+sin(t*[.7,.85,.7,.6][q])*[44,52,46,58][q]},step(dt,k){
    this.t+=dt;this.note=max(0,this.note-dt)
    if(this.fly){this.fly.p+=dt/.75;if(this.fly.p>=1){const ok=abs(this.fly.x-this.box(this.t))<17;this.got+=Number(ok);this.good=ok;this.note=.6;this.fly=null;this.shots++;this.score=min(100,round(this.got/8*100));return this.shots>=10||this.got>=8}return false}
    if(k.hold){this.charge+=dt*.75;const c2=this.charge%2;this.power=c2<1?c2:2-c2}
    else if(this.last){this.fly={p:0,x:60+this.power*170+this.wind};this.charge=0}
    this.last=k.hold;return false
   },score:0}),
  (r,q)=>{ // whack
   const pops=[];let old=-1
   for(let i=0;i<26;i++){let h;do h=floor(r()*6);while(h===old);old=h;pops.push({at:1+i*[.8,.7,.75,.72][q],hole:h,friend:i>3&&r()<.2,hit:0})}
   const long=[1.05,.92,.95,.9][q]
   return {pops,long,t:0,bad:0,cursor:0,step(dt,k){
    this.t+=dt
    if(k.key>=0){const o=pops.find(n=>!n.hit&&n.hole===k.key&&this.t>=n.at&&this.t<n.at+long);if(o){o.hit=1;o.when=this.t;if(o.friend)this.bad++}else this.bad+=.34}
    const moles=pops.filter(n=>!n.friend);this.score=max(0,pct(moles.filter(n=>n.hit).length,moles.length)-round(this.bad*5));return this.t>pops.at(-1).at+long+.3
   }}
  }
 ]
 const begin=(id,seed=1)=>{const g=make[id%kinds](dice(seed*7919+id*131+17),floor(id/kinds));g.score??=0;return g}

 // Pictures.
 const looks=[{sky:['#a8dcec','#e4f4e4'],land:'#8cc474',deep:'#5fa85a',water:'#3f9fb8',bit:'#ff9ab8'},{sky:['#6fc4e8','#d8f4f0'],land:'#f0dca0',deep:'#d8b878',water:'#2f8fc0',bit:'#ffe27a'},{sky:['#f3b878','#fbe4b8'],land:'#d9a05a',deep:'#b87a3a',water:'#4a8a9a',bit:'#d8642a'},{sky:['#9cb8d8','#e4eef6'],land:'#eef6fa',deep:'#c8dae6',water:'#6aa8c8',bit:'#ffffff'}]
 const lanes=['#e2495f','#ffd35d','#5ec0d2','#8ac85a']
 const food=(x,y,k)=>{if(k===0){oval(x,y,5,5,'#d8402f');box(x-1,y-7,2,3,'#4f8a4e')}if(k===1){for(let j=0;j<9;j++)box(x-1+j*.0-(9-j)*.25,y-4+j,(9-j)*.5+1,1,'#f0802a');box(x-2,y-7,5,3,'#4f9e4e')}if(k===2){oval(x,y,4,6,'#fff6e0');oval(x-1,y-2,1,2,'#ffffff')}if(k===3){oval(x-1,y,6,3,'#8fb4c8');for(let j=0;j<4;j++)box(x+4+j,y-j,1,2*j+1,'#6f94a8');box(x-4,y-1,1,1,ink)}if(k===4){box(x-5,y-2,11,7,'#d08a44');oval(x,y-2,5,3,'#e8b272')}if(k===5){box(x-1,y,3,6,'#f4ead2');oval(x,y-1,6,4,'#b8503a');box(x-3,y-3,2,1,cream);box(x+2,y-2,2,1,cream)}}
 function sky(q,t,horizon=135){
  const L=looks[q];box(0,0,W,H,L.sky[0]);for(let j=0;j<40;j++){c.globalAlpha=j/40;box(0,30+j*2,W,2,L.sky[1])}c.globalAlpha=1
  for(let j=0;j<3;j++){const x=(j*97+t*(4+j*2))%300-30;oval(x,16+j*13,17,4,'#ffffffa0');oval(x-6,12+j*13,8,4,'#ffffffa0')}
  for(let j=0;j<18;j++){const x=((j*53-t*(12+j%4*5))%260+260)%260-10,y=(j*37+t*(q===3?18:9))%H;box(x+sin(t+j)*4,y,2,q===2?3:2,L.bit)}
  if(horizon<H)box(0,horizon,W,H-horizon,L.water)
 }
 const waves=(y,t,n=20)=>{for(let j=0;j<n;j++)box(((j*47-t*16)%270+270)%270-15,y+j*13%(H-y),8,1,'#ffffff50')}
 const hud=g=>{box(6,6,64,9,ink);box(7,7,62,7,'#4a4454');box(7,7,62*g.score/100,7,g.score>=100?'#ffd35d':g.score>=80?'#cfd8e0':g.score>=60?'#d99a5a':'#7fbf5a');for(const n of [60,80])box(7+62*n/100,7,1,7,cream)}
 const paint=[
  (g,q,t)=>{sky(q,t);const L=looks[q];for(let j=0;j<9;j++){const x=((j*41-t*30)%300+300)%300-30;for(let v=0;v<24;v++)box(x-v*1.1,H-24+v,v*2.2,1,v<5&&q===3?'#ffffff':L.deep)}box(0,H-7,W,7,L.land)
   for(const o of g.rings){if(o.x<-20||o.x>260)continue;const col=o.hit>0?'#7fe08a':o.hit<0?'#8f98a8':'#ffc83a';for(let j=0;j<26;j++){const a=j/26*PI*2;if(cos(a)>0)box(o.x+cos(a)*6-1,o.y+sin(a)*17-1,4,4,ink)}for(let j=0;j<40;j++){const a=j/40*PI*2;box(o.x+cos(a)*6,o.y+sin(a)*17,2,2,col)}}
   const y=round(g.y);for(let j=0;j<9;j++)box(30-j*1.5,y-14-j*.4+abs(j-4)*.4,28,1,j%3?'#e2495f':cream);line(34,y-13,42,y-3,ink);line(54,y-13,44,y-3,ink);c.save();c.translate(43,y+12);c.scale(.7,.7);Wardrobe.figure(0,0,Wardrobe.current(),0,t,1,0);c.restore()},
  (g,q,t)=>{const L=looks[q];sky(q,t,20);box(0,18,W,4,L.land);waves(24,t*3,34);for(let j=0;j<2;j++)for(let x=0;x<W;x+=16)box(((x-t*60)%W+W)%W,52+j*34,8,1,'#ffffff40')
   for(const o of g.rows){if(o.x<-20||o.x>260)continue;for(const n of o.rocks){const y=40+n*34;oval(o.x,y+3,11,5,'#ffffff70');oval(o.x,y,9,7,ink);oval(o.x-1,y-1,8,6,q===3?'#d8ecf6':'#7a8296');box(o.x-4,y-4,4,1,'#ffffff80')}if(o.done!==3){const y=40+o.flag*34;oval(o.x,y+2,4,2,ink);box(o.x,y-15,1,16,ink);box(o.x+1,y-15+round(sin(t*6)),8,6,'#ffd35d')}}
   if(!g.flash||floor(t*20)%2)Seafaring.ship(46,g.y+10+round(sin(t*5)),{hull:1,paint:arch.seafaring.paint},t);for(let j=0;j<6;j++)box(24-j*5,g.y+8+j%2*3,5,1,'#ffffff')},
  (g,q,t)=>{const L=looks[q];sky(q,t);box(0,108,W,27,L.deep);for(let k=0;k<4;k++){const x=66+k*36;box(x-13,18,27,117,'#1a203855');box(x-13,106,27,4,lanes[k]);if(g.pop[k])oval(x,108,18*g.pop[k]/.22,8,'#ffffffb0');for(const o of g.notes)if(o.lane===k&&!o.hit){const y=108-(o.at-g.t)*62;if(y>14&&y<140){oval(x,y,9,5,ink);oval(x,y,8,4,lanes[k]);box(x-3,y-2,4,1,'#ffffff')}}c.fillStyle='#fffaf0';c.font='bold 9px sans-serif';c.textAlign='center';c.fillText('←↓↑→'[k],x,125)}
   Townsfolk.draw(83,24,112,round(sin(t*8)),t,0,1,{name:'dance',t:t%1});Townsfolk.draw(76,216,112,0,t,0,1,{name:'dance',t:(t+.5)%1})},
  (g,q,t)=>{const L=looks[q];box(0,0,W,H,'#f4dcb0');for(let j=0;j<12;j++)for(let i=0;i<7;i++)box(j*20+1,i*20+1,18,18,(i+j)%2?'#fbe9c8':'#f0d09a');box(0,120,W,15,'#a5714a');box(0,118,W,3,'#ffe2ae')
   box(76,4,160,18,ink);box(77,5,158,16,'#fffaf0');g.order.forEach((k,j)=>{const x=86+j*15;if(j===g.at)box(x-7,6,15,14,'#ffe08a');c.globalAlpha=j<g.at?.25:1;food(x,13,k);c.globalAlpha=1})
   for(const o of g.items){oval(o.x,121,5,1,'#00000030');food(o.x,o.y,o.k)}
   const x=round(g.x);if(g.flash>0)oval(x,108,22,10,'#fff2a8');Wardrobe.figure(x,122,Wardrobe.current(),abs(g.v||0)>20?round(sin(t*14)):0,t,0,1);box(x-15,101,31,9,ink);box(x-14,102,29,7,'#c98a55');for(let j=0;j<7;j++)box(x-13+j*4,102,1,7,'#8a5a3a')
   if(q===3)for(let j=0;j<6;j++)box(12+sin(t*2+j)*3,110-j*8,3,3,'#ffffffa0')},
  (g,q,t)=>{const L=looks[q];sky(q,t,56);for(let j=0;j<40;j++)box(0,46+j*.25,W,1,L.land);waves(60,t,26)
   const x0=36+min(g.over>0?g.sunk||0:g.skips,10)*18,p=g.over>0?1:min(1.1,g.p),x=x0+p*18,y=84-sin(min(1,p)*PI)*26
   for(let j=0;j<(g.over>0?g.sunk||0:g.skips);j++){const u=54+j*18-18+18;oval(u,86,8,2,'#ffffff90');oval(u,86,5,1,L.water)}
   if(g.over>0){for(let j=0;j<5;j++)box(x-8+j*4,84-(1-abs(.5-g.over)*2)*(8+j%2*6),2,3,'#ffffff')}else{const near=abs(1-g.p)*g.T<.15;oval(x0+18,86,near?13:9,near?4:3,near?'#ffe27a':'#ffffff60');oval(x,y,5,3,ink);oval(x,y-1,4,2,'#aeb8c4')}
   Wardrobe.figure(18,84,Wardrobe.current(),0,t,1,0,{name:'point',t:0});for(let j=0;j<3-g.tries;j++){oval(228-j*12,11,4,3,ink);oval(228-j*12,10,3,2,'#aeb8c4')}},
  (g,q,t)=>{box(0,0,W,H,['#2a2450','#1a2a50','#3a2440','#14244a'][q]);for(let j=0;j<40;j++)if(sin(t*1.3+j*2)>-.4)box(j*53%W,j*31%80,1,1,'#fff7dc');box(0,112,W,23,'#1a1830')
   if(q===3)for(let x=0;x<W;x+=4){c.globalAlpha=.3;box(x,22+sin(x*.04+t)*9,4,22,'#5af0b0');c.globalAlpha=1}
   for(let k=0;k<4;k++){const x=45+k*50,y=62+round(sin(t*1.5+k)*3),on=g.lit===k;if(on)oval(x,y,30,30,lanes[k]+'60');line(x,20,x,y-17,'#8f7a6a');oval(x,y,18,18,ink);oval(x,y,17,17,on?lanes[k]:'#5a5070');for(let j=-2;j<3;j++)box(x+j*6,y-15+abs(j)*3,1,30-abs(j)*6,on?'#ffffff90':'#7a7090');box(x-7,y-19,15,4,ink);box(x-7,y+16,15,3,ink);c.fillStyle='#fffaf0';c.font='bold 9px sans-serif';c.textAlign='center';c.fillText('←↓↑→'[k],x,100)}
   for(let j=0;j<g.round+3;j++)box(120-(g.round+3)*5+j*10,121,6,6,g.mode==='play'&&j<g.at?'#ffd35d':'#5a5070');for(let j=0;j<g.lives;j++)box(222-j*9,8,6,6,'#e2495f')},
  (g,q,t)=>{const L=looks[q];sky(q,t);for(let j=0;j<6;j++){seed=j*9+q;tree(8+j*46,108,7,q===3?3:q===2?1:q===0?2:0)}box(0,106,W,29,L.land);box(0,106,W,2,L.deep)
   const bx=round(g.box(g.t));Saga.mailbox(bx,118,t,g.note>0&&g.good);if(g.note>0)for(let j=0;j<6;j++)box(bx+round(cos(j)*20),92-round(sin(j)*14),3,3,g.good?'#ffd35d':'#8f98a8')
   Wardrobe.figure(34,120,Wardrobe.current(),0,t,1,0,{name:g.fly?'point':'give',t:.5});box(20,126,64,6,ink);box(21,127,62*g.power,4,g.power>.8?'#e2495f':'#ffc83a')
   if(!g.fly&&g.power>.02){const x=60+g.power*170+g.wind;for(let j=0;j<3;j++)box(x-3+j,121+j,7-j*2,1,'#e2495f')}
   if(g.fly){const p=g.fly.p,x=42+(g.fly.x-42)*p,y=104-sin(p*PI)*62;box(x-6,y-4,13,9,ink);box(x-5,y-3,11,7,cream);line(x-5,y-3,x,y+1,'#d4513f');line(x+5,y-3,x,y+1,'#d4513f')}
   if(g.wind){box(212,24,1,20,ink);for(let j=0;j<8;j++)box(211-j*2,24+round(sin(t*8+j)),2,6-j*.4,'#e2495f')}
   for(let j=0;j<10-g.shots;j++)box(230-j*8,8,6,4,cream)},
  (g,q,t)=>{const L=looks[q];box(0,0,W,H,L.land);for(let j=0;j<50;j++)box(j*47%W,j*31%H,3,2,L.deep)
   for(let h=0;h<6;h++){const x=45+h%3*75,y=52+floor(h/3)*56;oval(x,y+4,24,9,L.deep);oval(x,y+3,21,7,'#4a3028')
    const o=g.pops.find(n=>n.hole===h&&g.t>=n.at&&g.t<n.at+g.long&&(!n.hit||g.t-n.when<.25))
    if(o){const p=(g.t-o.at)/g.long,up=o.hit?10:round(sin(min(1,max(0,p))*PI)**.4*24),col=q===1?'#e2603f':q===3?'#e8883a':'#8a6a50';c.save();c.beginPath();c.rect(x-26,y-40,52,44);c.clip()
     const b=y+16-up;if(q===1){oval(x,b,15,10,ink);oval(x,b,14,9,col);for(const k of [-1,1]){oval(x+k*15,b-7,5,5,ink);oval(x+k*15,b-7,4,4,col);box(x+k*5-1,b-13,2,5,ink)}}else{oval(x,b,12,15,ink);oval(x,b,11,14,col);for(const k of [-1,1]){oval(x+k*8,b-12,4,q===3?7:4,ink);oval(x+k*8,b-12,3,q===3?6:3,col)}oval(x,b+1,6,5,'#f4dcc0');box(x-1,b-1,3,2,ink)}
     box(x-5,b-5,2,o.hit?1:3,ink);box(x+4,b-5,2,o.hit?1:3,ink);if(o.friend){oval(x,b-14,4,4,'#ff9ab8');oval(x,b-14,1,1,'#ffd35d')}c.restore();if(o.hit)for(let j=0;j<5;j++)box(x-14+j*7,y-24-j%2*5,3,3,o.friend?'#8f98a8':'#ffd35d')}
    oval(x,y+9,21,3,L.land);c.fillStyle='#fffaf0';c.font='bold 8px sans-serif';c.textAlign='center';box(x-5,y+13,11,10,ink);c.fillStyle='#fffaf0';c.fillText(h+1,x,y+21)}
  }
 ]
 const show=(id,g,t)=>{paint[id%kinds](g,floor(id/kinds),t);hud(g)}
 function tent(x,y,time){
  oval(x,y+2,40,6,'#18444855')
  for(let j=0;j<34;j++){const w=20+j*1.3;for(let i=0;i<8;i++)box(x-w/1.4+i*w*2/1.4/8,y-62+j,w*2/1.4/8+1,1,i%2?'#e2495f':'#fff6e0')}
  box(x-38,y-29,77,30,ink);for(let i=0;i<9;i++)box(x-37+i*8.4,y-28,8.4,28,i%2?'#5ec0d2':'#fff6e0');box(x-11,y-22,23,23,ink);box(x-10,y-21,21,22,'#4a2a4a');for(let j=0;j<8;j++){box(x-10,y-21+j,8-j,1,'#e2495f');box(x+3+j,y-21+j,8-j,1,'#e2495f')}
  for(let i=0;i<10;i++)oval(x-36+i*8,y-28,3,3,i%2?'#ffd35d':'#e2495f');box(x,y-76,2,15,ink);const w2=round(sin(time*4));box(x+2,y-76+w2,12,8,'#ffd35d')
  for(let i=0;i<9;i++)if(floor(time*3+i)%3)box(x-32+i*8,y-32,2,2,'#fff2a8')
 }

 // Screens.
 const stars=n=>['未過關','銅牌','銀牌','金牌'][medal(n)]
 const demos=new Map()
 function thumb(id){if(!demos.has(id)){const g=begin(id,3);for(let j=0;j<130;j++)g.step(1/40,{hold:j%24<12,dy:0,dx:0,key:-1});demos.set(id,g)}return demos.get(id)}
 let tab=-1
 function open(){
  tab=season(s.day)
  return Sheet.open({id:'arcade',title:'潮風遊藝場',tabs:['春季活動','夏季活動','秋季活動','冬季活動'],tab,paint(sh){
   const d=arch.arcade,q=sh.tab,now=season(s.day)
   if(sh.state.id!==undefined)return play(sh)
   sh.el(sh.body,'p',(q===now?'現在是'+'春夏秋冬'[q]+'季，每場活動每天第一次過關有獎勵。':'還沒到這一季，可以先練習，成績一樣會留下來。')+'　金牌 '+d.best.filter(n=>medal(n)===3).length+' / 32')
   const grid=sh.row('cards wide')
   names[q].forEach((n,k)=>{
    const id=q*kinds+k,e=sh.card(grid,n,stars(d.best[id])+'　最高 '+d.best[id]+' 分\n'+(open1(d,s.day,id)?'今天有獎勵':q===now?'今天領過了':'練習'),()=>show(id,thumb(id),2),W,H)
    if(medal(d.best[id])===3)e.classList.add('gold')
    sh.button(e,'開始',()=>{sh.state.id=id;sh.draw()},{cls:'main'})
   })
  }})
 }
 function play(sh){
  const id=sh.state.id,kind=inputs[id%kinds],view=sh.canvas(sh.row('hero'),W,H,()=>{},names[floor(id/kinds)][id%kinds])
  let g=begin(id,floor(Math.random()*1e6)+1),last=0,run=false
  const k={hold:false,dx:0,dy:0,key:-1}
  sh.el(sh.body,'p',helps[id%kinds])
  const pad=sh.row(kind==='six'?'row pads six':'row pads'),more=sh.row()
  const down=(b,on,off=()=>{})=>{b.onpointerdown=e=>{e.preventDefault();if(!run)return go();on()};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>off();b.oncontextmenu=e=>e.preventDefault();b.onclick=e=>{if(!e.detail&&!run)go()}}
  const buttons=kind==='hold'?['按住']:kind==='ud'?['▲ 上','▼ 下']:kind==='lr'?['◀ 左','右 ▶']:kind==='four'?['←','↓','↑','→']:['1','2','3','4','5','6']
  buttons.forEach((n,i)=>{const b=sh.button(pad,n,()=>{},{cls:'main'});if(kind==='hold')down(b,()=>k.hold=true,()=>k.hold=false);else if(kind==='ud')down(b,()=>k.dy=i?1:-1,()=>k.dy=0);else if(kind==='lr')down(b,()=>k.dx=i?1:-1,()=>k.dx=0);else down(b,()=>k.key=i);if(kind==='four')b.style.background=lanes[i]})
  sh.button(more,'回活動清單',()=>{delete sh.state.id;sh.draw()})
  const tip=sh.el(more,'span','按任何一個鍵或點畫面開始。')
  const calm=()=>Controls.data.calm?.75:1
  view.onpointerdown=e=>{
   e.preventDefault();if(!run)return go()
   const r=view.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H
   if(kind==='hold')k.hold=true;else if(kind==='ud')k.dy=y<g.y?-1:1;else if(kind==='lr')k.dx=x<g.x?-1:1;else if(kind==='four')k.key=max(0,min(3,id%kinds===5?floor((x-20)/50):floor((x-48)/36)));else k.key=min(2,floor(x/80))+(y>74?3:0)
  }
  view.onpointerup=view.onpointerleave=()=>{k.hold=false;k.dx=k.dy=0}
  const arrows={ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3,a:0,s:1,w:2,d:3}
  sh.key=e=>{
   if(sh.state.id!==id||e.key==='Escape'||e.key==='Tab')return
   const n=arrows[e.key],ours=n!==undefined||e.key===' '||/^[1-6]$/.test(e.key)
   if(!ours)return
   e.preventDefault();if(e.repeat)return
   if(!run){if(document.activeElement?.closest?.('.pads,.sheet')&&e.key!=='Tab')go();return}
   if(kind==='hold')k.hold=true;else if(kind==='ud'&&n)k.dy=n===2?-1:n===1?1:k.dy;else if(kind==='lr'&&(n===0||n===3))k.dx=n?1:-1;else if(kind==='four'&&n!==undefined)k.key=n;else if(kind==='six'&&/^[1-6]$/.test(e.key))k.key=Number(e.key)-1
  }
  sh.keyup=e=>{if(kind==='hold')k.hold=false;if(kind==='ud')k.dy=0;if(kind==='lr')k.dx=0}
  Sheet.ink(view,()=>show(id,thumb(id),2))
  function go(){
   g=begin(id,floor(Math.random()*1e6)+1);run=true;last=performance.now();requestAnimationFrame(frame)
  }
  function frame(now){
   if(!view.isConnected||!run)return
   const dt=min(.05,(now-last)/1000)*calm();last=now
   const end=g.step(dt,k);k.key=-1
   if(g.tone>=0)chime([[262,330,392,523][g.tone]])
   Sheet.ink(view,()=>show(id,g,now/1000))
   const word=tell[id%kinds](g);if(tip.textContent!==word)tip.textContent=word
   if(!end)return requestAnimationFrame(frame)
   run=false
   const gain=prize(arch,s.day,id,g.score),top=g.score>arch.arcade.best[id],wrong=Sheet.save(()=>act(arch,s,'score',id,g.score))
   if(medal(g.score)&&!wrong)chime([523,659,784])
   tip.textContent=wrong||g.score+' 分，'+stars(g.score)+(top?'，新紀錄！':'')+(gain?'　+'+gain+' 貝幣':'')+'　再按一次重新開始。'
  }
 }
 return {names,helps,inputs,kinds,count,start,valid,act,season,medal,passed,prize,begin,open,show,tent}
})()
if(typeof module!=='undefined')module.exports=Arcade
