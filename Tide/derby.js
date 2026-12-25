'use strict'
// Ninety seconds on the pier against four neighbours. The three longest fish count.
const Derby=(()=>{
 const node=typeof module!=='undefined',num=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m
 const sea=()=>node?require('./seafaring.js'):Seafaring
 const hash=(...v)=>{let n=2166136261;for(const x of v)n=Math.imul(n^(x+307),16777619);n^=n>>>13;n=Math.imul(n,1274126177);return (n^n>>>16)>>>0}
 const length=90,week=7,anglers=[53,50,14,12],purse=[0,90,50,25],longest=150
 // name | seconds until a bite | seconds the bite lasts | shortest | longest
 const depths=[['淺水',.6,1.1,18,46],['中層',1.1,.95,36,84],['深海',1.7,.8,64,longest]]
 const start=()=>({best:0,medals:[0,0,0],last:0,played:0,big:0})
 const valid=(d,day=1e9)=>!!d&&typeof d==='object'&&Object.keys(d).length===5&&num(d.best,longest*3)&&Array.isArray(d.medals)&&d.medals.length===3&&Array.from(d.medals).every(n=>num(n,day))&&d.medals.reduce((a,b)=>a+b,0)<=d.played&&num(d.last,day)&&d.last%week===0&&num(d.played,Math.floor(day/week))&&num(d.big,longest)
 const today=day=>day%week===0,open=(a,day)=>today(day)&&a.derby.last!==day
 const score=top=>top.slice().sort((a,b)=>b-a).slice(0,3).reduce((a,b)=>a+b,0)
 // What the neighbours pull up and when, the same however often the page is opened.
 const catches=day=>anglers.map((who,k)=>{
  const out=[],skill=46+hash(day,k,1)%40;let t=5+hash(day,k,2)%6
  for(let n=0;t<length-1&&n<12;n++){out.push([t,Math.min(longest-20,skill-14+hash(day,k,n,3)%34)]);t+=8+hash(day,k,n,4)%9}
  return {who,out}
 })
 const totals=(day,t=length)=>catches(day).map(r=>score(r.out.filter(([at])=>at<=t).map(([,cm])=>cm)))
 const place=(day,mine)=>1+totals(day).filter(n=>n>mine).length
 function act(a,s,op,total=0,big=0){
  const d=structuredClone(a.derby),day=s.day
  if(op!=='finish'||!open(a,day)||!num(total,longest*3)||!num(big,longest)||big>total||total>big*3)return false
  const at=place(day,total),coins=total?purse[at]??0:0
  d.last=day;d.played++;d.best=Math.max(d.best,total);d.big=Math.max(d.big,big);if(coins)d.medals[at-1]++
  if(!valid(d,day)||a.home.coins+coins>1e12)return false
  a.derby=d;a.home.coins+=coins
  return true
 }
 // One heat. step takes what is pressed right now and answers with what just happened.
 function heat(day,seed,gear){
  return {day,seed,gear,t:0,n:0,depth:1,phase:'wait',left:1.4,fight:null,cm:0,top:[],news:''}
 }
 const cast=g=>{g.n++;g.phase='wait';g.fight=null;g.left=depths[g.depth][1]+hash(g.seed,g.n,5)%100/100*1.1}
 function step(g,dt,{hold=false,press=false,depth=g.depth}={}){
  g.t+=dt;g.news=''
  if(g.t>=length){g.phase='over';g.news='over';return g}
  if(g.phase!=='fight'&&depth!==g.depth){g.depth=depth;cast(g);return g}
  if(g.phase==='wait'){
   g.left-=dt
   if(press&&g.left>.15){g.left+=.7;g.news='early'}
   else if(g.left<=0){g.phase='bite';g.left=depths[g.depth][2];g.news='bite'}
  }else if(g.phase==='bite'){
   g.left-=dt
   if(press){
    const [,,,lo,hi]=depths[g.depth],r=hash(g.seed,g.n,6)%1000/1000
    g.cm=Math.round(lo+(hi-lo)*r**1.35);g.fight=sea().duel(g.depth*2+Number(r>.6),g.gear,1);g.fight.far=62+g.depth*14;g.phase='fight';g.news='hook'
   }else if(g.left<=0){cast(g);g.news='missed'}
  }else if(g.phase==='fight'){
   const end=sea().wrestle(g.fight,hold,dt)
   if(end==='landed'){g.top.push(g.cm);cast(g);g.news='landed'}else if(end){cast(g);g.news=end}
  }
  return g
 }

 // ---- Pictures.
 function banner(x,y,time){
  shadow(x,y,34);box(x-34,y-34,69,34,ink);box(x-33,y-33,67,32,'#e8c48c');for(let j=0;j<8;j++)box(x-33+j*9,y-33,1,32,'#c98a55')
  box(x-26,y-24,30,20,ink);box(x-25,y-23,28,18,'#3f93b0');Seafaring.swim(x-11,y-14,10,.8,time);box(x+9,y-24,19,24,ink);box(x+10,y-23,17,22,'#7a4a30');box(x+22,y-12,2,2,'#ffd35d')
  for(let j=0;j<11;j++){box(x-39+j*7,y-46,7,13,ink);box(x-38+j*7,y-45,j%2?6:6,11,j%2?'#fffaf0':'#3f86b5')}for(let j=0;j<11;j++)oval(x-35+j*7,y-34,3,3,j%2?'#fffaf0':'#3f86b5')
  for(const k of [-40,38]){box(x+k,y-66,3,66,wood);for(let j=0;j<9;j++)box(x+k+3,y-65+j,Math.round((9-j)*1.6+sin(time*4+j)*1.2),1,k<0?'#e2495f':'#ffd35d')}
 }
 function scene(g,time,w=320,h=170){
  const pier=64,sky=['#ffd9a8','#ffb98a','#f79a86','#c97a9a'];for(let j=0;j<4;j++)box(0,j*14,w,14,sky[3-j]);oval(238,40,13,13,'#fff2c0');box(0,54,w,h,'#2f7f9e')
  for(let j=0;j<9;j++)oval(20+j*40,56,26,7,'#5a5a86');box(0,56,w,4,'#8fd0dc');for(let j=0;j<16;j++)box((j*43+time*7)%w,62+j*9%14,9,1,'#c8f0f4')
  // The water below gets darker with every depth the bait can hang at.
  depths.forEach((_,k)=>{box(0,82+k*30,w,30,['#3f9ab8','#2b7596','#1c4f74'][k]);for(let j=0;j<7;j++)box((j*61+k*23+time*(6-k))%w,88+k*30+j*7%22,8,1,'#ffffff24')})
  for(let j=0;j<9;j++){const k=j%3,f=j%2?1:-1,x=((j*71+time*(9+j%4*3)*f)%(w+40)+w+40)%(w+40)-20;c.globalAlpha=.38;Seafaring.swim(x,96+k*30+j*5%12,k*2+j%2,.8+k*.25,time+j,f);c.globalAlpha=1}
  for(let j=0;j<11;j++){box(8+j*30,pier+6,5,26,ink);box(9+j*30,pier+6,3,25,'#7a4a30')}box(0,pier,w,9,ink);box(0,pier+1,w,7,'#c98a55');for(let j=0;j<40;j++)box(j*8,pier+1,1,7,'#8a5030');box(0,pier+1,w,1,'#ffe0a8')
  for(let j=0;j<22;j++){const y=8+Math.round(Math.abs(sin(j*.45))*6);for(let i=0;i<5;i++)box(4+j*15+i*.5,y+i,5-i,1,['#e2495f','#ffd35d','#6fb05a','#fffaf0'][j%4])}
  const mates=catches(g.day);mates.forEach((r,k)=>{
   const x=126+k*50,last=r.out.filter(([t])=>t<=g.t).at(-1),fresh=last&&g.t-last[0]<1.4,p=fresh?(g.t-last[0])/1.4:0
   Townsfolk.draw(r.who,x,pier+1,0,time+k,1,0,fresh?{name:'show',t:p}:{name:'fish',t:0})
   if(fresh){Seafaring.swim(x+22,pier+16-Math.round(sin(Math.PI*p)*44),k*6+2,last[1]/90,time*2);c.fillStyle='#fffaf0';c.font='bold 9px sans-serif';c.textAlign='center';c.fillText('+'+last[1],x+4,pier-36)}
   else{line(x+33,pier-22,x+38,82,'#fffaf0b0');box(x+36,80+Math.round(sin(time*2+k)),4,4,'#e2495f')}
  })
  const x=52,deep=96+g.depth*30,b=g.phase==='bite',f=g.fight
  Wardrobe.figure(x,pier+1,Wardrobe.current(),0,time,1,0,{name:'fish',t:0})
  if(f){const u=x+34+f.far*.55,v=deep-(1-f.far/76)*(deep-86)*.6+sin(time*8)*2;line(x+33,pier-22,u,v,f.strain>78?'#ff8a6a':'#fffaf0');Seafaring.swim(u,v,g.depth*2+1,.9+g.cm/110,time*(f.pull?3:1),f.pull?1:-1);if(f.pull){box(u-1,v-22,3,8,'#ffd35d');box(u-1,v-12,3,3,'#ffd35d')}}
  else{line(x+33,pier-22,x+40,82,'#fffaf0');line(x+40,82,x+40,deep+(b?5:0),'#ffffff70');box(x+38,79+(b?5:Math.round(sin(time*2))),5,5,b?'#ffd35d':'#e2495f');oval(x+40,deep+(b?6:1),2,2,'#ff9a6a');if(b){box(x+46,74,7,13,ink);box(x+48,75,3,7,'#ffd35d');box(x+48,83,3,2,'#ffd35d')}}
  const bar=(y,v,col)=>{box(9,y,102,8,ink);box(10,y+1,100,6,'#fff6dc');box(10,y+1,Math.max(0,Math.min(100,v*100)),6,col)}
  if(f){bar(150,f.strain/100,f.strain>78?'#e2495f':f.strain<15?'#8fa6b2':'#6fbf5a');bar(160,1-f.far/90,'#e8c04a')}
  box(w-92,h-14,84,8,ink);box(w-91,h-13,82*Math.max(0,1-g.t/length),6,g.t>length-15?'#e2495f':'#ffd35d')
 }

 let live=null
 function show(){
  if(s.end!==-1)return panel('燈火仍明','看完祭典後再來參加釣魚大賽吧。')
  let game=null,hold=false,press=false,want=1,last=0
  return Sheet.open({id:'derby',title:'碼頭釣魚大賽',tabs:[],close:()=>{game=live=null},paint(sh){
   const d=arch.derby,ready=open(arch,s.day),wait=week-s.day%week,left=sh.row('derby'),view=sh.canvas(left,320,170,()=>{},'釣魚大賽的碼頭'),side=sh.el(left,'ol','','board')
   const calm=heat(s.day,1,arch.seafaring);let over=''
   const names=[...anglers.map(i=>Townsfolk.people[i].name),'你']
   function board(t,top){
    const rows=[...totals(s.day,t),score(top)].map((n,i)=>[n,i]).sort((a,b)=>b[0]-a[0]||b[1]-a[1])
    side.replaceChildren(...rows.map(([n,i],k)=>{const e=document.createElement('li');e.textContent=(k+1)+'　'+names[i];const b=document.createElement('b');b.textContent=n+' 公分';e.append(b);if(i===4)e.className='me';return e}))
   }
   const say=sh.el(sh.body,'p',sh.state.say??(ready?'今天就是比賽日！九十秒內釣上來的魚，最長的三條加起來算分。':today(s.day)?'今天的比賽結束了，還可以練習。下一場在 '+week+' 天後。':'每七天一場。下一場在 '+wait+' 天後，現在可以先練習。'),'say')
   const row=sh.row(),main=sh.button(row,ready?'參加比賽':'練習一場',begin,{cls:'main'});main.classList.add('reel')
   const pick=depths.map(([name,,,lo,hi],k)=>sh.button(row,name+'　'+lo+'–'+hi,()=>{want=k;pick.forEach((b,j)=>b.setAttribute('aria-pressed',j===k))},{on:k===want}))
   sh.el(sh.body,'p','浮標沉下去時按一下上鉤，再按住收線；魚掙扎就放手。左下角上面那條是拉力，滿了會斷線；下面那條是收線進度。越深的魚越長，也越難拉。空白鍵收線，1、2、3 換深度。')
   sh.el(sh.body,'p','金牌 '+d.medals[0]+'　銀牌 '+d.medals[1]+'　銅牌 '+d.medals[2]+(d.best?'　最高 '+d.best+' 公分　最長的一條 '+d.big+' 公分':''))
   const idle=()=>{if(!game)Sheet.ink(view,()=>scene(calm,Motion.calm()?0:performance.now()/1000))};idle();sh.every(110,idle);board(0,[])
   function begin(){
    if(game)return
    const official=open(arch,s.day);game=heat(s.day,hash(s.day,d.played,official?1:performance.now()|0),arch.seafaring);game.depth=want;cast(game);game.official=official;live=game
    last=performance.now();hold=press=false;main.textContent='按住收線';say.textContent='看著浮標……';sh.state.say=null;Sound.work('water')
    requestAnimationFrame(tick)
   }
   function tick(now){
    if(!game||!sh.dialog.isConnected)return
    const g=game,dt=Math.min(.05,(now-last)/1000)*(Controls.data.calm?.7:1);last=now
    step(g,dt,{hold,press,depth:want});press=false
    Sheet.ink(view,()=>scene(g,now/1000));board(g.t,g.top)
    if(g.news==='bite'){Sound.chime([880]);say.textContent='沉下去了！快按！'}
    else if(g.news==='hook'){Sound.work('splash');say.textContent='上鉤了，按住收線。'}
    else if(g.news==='landed'){Sound.chime([523,659,784]);say.textContent=g.top.at(-1)+' 公分！'+(g.top.length>3?'目前最長三條共 '+score(g.top)+' 公分。':'')}
    else if(g.news==='snap')say.textContent='線斷了。魚掙扎的時候先放手。'
    else if(g.news==='away')say.textContent='線太鬆，魚跑掉了。'
    else if(g.news==='missed')say.textContent='慢了一步，餌被吃掉了。'
    else if(g.news==='early')say.textContent='太早拉了，等浮標沉下去。'
    else if(g.news==='over')return finish(g)
    requestAnimationFrame(tick)
   }
   function finish(g){
    const total=score(g.top),big=Math.max(0,...g.top),at=place(s.day,total);game=live=null
    if(g.official){const wrong=Sheet.save(()=>act(arch,s,'finish',total,big));over=wrong||'第 '+at+' 名，'+total+' 公分。'+(total&&purse[at]?'獎金 +'+purse[at]+' 貝幣！':'下一場再來！')}
    else over='練習結束：'+total+' 公分，'+(total?'放在今天會是第 '+at+' 名。':'沒關係，手感會來的。')
    Sound.chime(at===1&&total?[523,659,784,1047]:[523,659]);sh.state.say=over;sh.draw()
   }
   const down=()=>{if(game){hold=true;press=true}},up=()=>{hold=false}
   main.onpointerdown=down;main.onpointerup=main.onpointerleave=main.onpointercancel=main.onblur=up;main.oncontextmenu=e=>e.preventDefault()
   view.onpointerdown=down;view.onpointerup=view.onpointerleave=up
   sh.key=e=>{if(game&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(!e.repeat)down()}else if('123'.includes(e.key)&&e.key)pick[e.key-1].click()}
   sh.keyup=e=>{if(e.key===' '||e.key==='Enter'){if(game)e.preventDefault();up()}}
  }})
 }
 return {length,week,anglers,depths,purse,start,valid,act,today,open,score,catches,totals,place,heat,step,banner,scene,show,get live(){return live}}
})()
if(typeof module!=='undefined')module.exports=Derby
