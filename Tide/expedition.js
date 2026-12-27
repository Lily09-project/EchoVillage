'use strict'
// 船位、潛點與礦洞都可中途離開。海圖上的像素座標也是存檔座標。
const Expedition=(()=>{
 const regions=[
  ['霜月群島',[48,37],'#b4edff','冰層吸光，潛水每步耗氧兩格。','雪羽魟','長角冰鯨','霜鈴','白鹿','不融雪晶'],
  ['翡翠雨林',[157,28],'#57d891','藤根包著雙倍晶礦。','苔葉龍','綠背巨龜','青苔','樹蛙','雨滴琥珀'],
  ['星砂沙洲',[266,43],'#ffdc80','星砂映出沉船，無需救援圖。','金砂蝶','星河鯨鯊','流沙','寄居蟹','星軌盤'],
  ['赤焰火山',[268,125],'#ff785a','火口的守護者多兩點生命。','熔岩蝦','紅帆巨魷','炭火','火蜥','熔金面具'],
  ['雲海浮島',[156,135],'#eee2ff','上升氣流讓航速加快。','羽鰭魚','雲紋飛鯨','捲雲','風隼','天空之羽'],
  ['月影深淵',[46,120],'#b69cfa','暗洞中只看得清身邊的路，礦燈能照亮全圖。','月盞水母','深淵巨鰻','微光','月兔','潮汐之眼']
 ].map(([name,pos,color,rule,small,large,spirit,boss,relic])=>({name,pos,color,rule,small,large,spirit,boss,relic}))
 const upgrades=['引擎・航速','船帆・借風','船艙・氧氣','礦燈・照明與採礦','護甲・生命','潮杖・攻擊']
 const start=()=>({x:158,y:80,lands:0,rescues:0,wrecks:0,species:0,spirits:0,relics:0,ore:0,parts:[0,0,0,0,0,0],mode:0,level:1,seed:0,dive:null,mine:null})
 const num=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max
 const exact=(obj,keys)=>!!obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k))
 const bit=i=>1<<i
 const near=d=>regions.findIndex(({pos:[x,y]})=>Math.hypot(d.x-x,d.y-y)<=21)
 const air=d=>54+12*d.parts[2]+(d.spirits&1?12:0)
 const chart=(d,i)=>i===2||!!(d.rescues&bit(i))
 const active=d=>d.mine||d.dive
 const keys=Object.keys(start())
 function valid(d){
  if(!exact(d,keys)||!num(d.x,312)||d.x<8||!num(d.y,152)||d.y<10||!num(d.ore,99999)||!num(d.mode,1)||!num(d.level,2)||!num(d.seed,65535))return false
  if(!Array.isArray(d.parts)||d.parts.length!==6||!Array.from(d.parts).every(v=>num(v,3)))return false
  if(![d.lands,d.rescues,d.wrecks,d.spirits,d.relics].every(v=>num(v,63))||!num(d.species,262143))return false
  if((d.rescues|d.wrecks|d.spirits)&~d.lands||d.relics&~d.spirits||d.wrecks&~(d.rescues|4))return false
  if(regions.some((_,i)=>d.species&(3<<(2*i))&&!(d.lands&bit(i))))return false
  if((d.species>>12)&~((d.rescues|4)&d.lands))return false
  const i=near(d),m=d.mine,v=d.dive
  if((m!==null||v!==null)&&(i<0||!(d.lands&bit(i))))return false
  if(v!==null){
   if(m!==null||!v||!num(v.x,12)||!num(v.y,6)||!num(v.air,air(d))||!v.air)return false
   return exact(v,['x','y','air'])||(exact(v,['x','y','air','grotto'])&&v.grotto===true&&chart(d,i)&&tunnel(i).includes(v.y*13+v.x))
  }
  if(m===null)return true
  if(!exact(m,['floor','p','lit','seed','region','notes'])||m.region!==i||m.seed!==d.seed||!num(m.floor,4)||!m.floor||!num(m.p,90)||!num(m.lit,3)||!num(m.notes,5))return false
  if(m.floor>1&&!(d.spirits&bit(i)))return false
  return m.floor===4?m.p===90&&m.lit===3&&m.notes<melody(d).length:m.notes===0&&cave(m).walk.includes(m.p)
 }
 const dirs=[[1,0],[0,1],[-1,0],[0,-1]]
 const arrows='→↓←↑'
 function sea(d,day){
  return {wind:day%4,current:(day+1+Math.floor(d.x/80)+Math.floor(d.y/80))%4,wave:(day+Math.floor(d.x/40)+Math.floor(d.y/40))%4}
 }
 function sail(d,dx,dy,day,boat){
  if(active(d)||!Math.hypot(dx,dy))return d
  const {wind,current,wave}=sea(d,day),crew=k=>boat.crew.includes(k)
  const speed=5+d.parts[0]+boat.hull*.4+crew(0)+(Math.abs(d.x-156)<33&&d.y>100?2:0)-Math.max(0,wave-boat.hull-Number(crew(3)))*.65
  const move=(delta,axis,max,min)=>{
   const windPush=dirs[wind][axis],flow=dirs[current][axis]
   const push=(v,n)=>delta*v<0&&crew(4)?0:v*n
   return Math.max(min,Math.min(max,Math.round(d[axis?'y':'x']+delta*speed/Math.hypot(dx,dy)+push(windPush,.7+(windPush*delta>0?d.parts[1]*.65:0))+push(flow,1))))
  }
  return {...d,x:move(dx,0,312,8),y:move(dy,1,152,10)}
 }
 // Seeded depth-first spanning tree on a 7 × 4 lattice. Intermediate cells form corridors.
 function cave(m){
  let state=m.seed*73+m.region*137+m.floor*733
  const random=n=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return Math.floor(state/4294967296*n)}
  const seen=new Set([0]),stack=[0]
  while(stack.length){
   const p=stack.at(-1),choices=dirs.map(([x,y])=>p+2*x+26*y).filter(q=>num(q,90)&&Math.abs(q%13-p%13)<=2&&!seen.has(q))
   if(!choices.length){stack.pop();continue}
   const q=choices[random(choices.length)]
   seen.add((q+p)/2);seen.add(q);stack.push(q)
  }
  const cells=[...seen].filter(p=>p!==0&&p!==90&&!(p%2))
  const order=Array.from({length:3},()=>cells.splice(random(cells.length),1)[0])
  return {walk:[...seen],order}
 }
 const tunnel=i=>cave({region:i,seed:0,floor:1}).walk
 const samples=['冰晶海綿','翡翠珊瑚','星砂貝','赤焰海星','浮雲海蛞蝓','月影海葵']
 const melody=d=>Array.from({length:3+d.level},(_,k)=>(d.seed+d.mine.region+k*k+k*d.mine.region)%3)
 const count=n=>n.toString(2).split('1').length-1
 function fight(d){
  const enemy=7+d.level*4+(near(d)===3?2:0)
  return {seed:d.seed,region:near(d),level:d.level,hp:12+d.parts[4]*4+count(d.spirits),enemy,max:enemy,attack:1+d.parts[5],turn:0,skill:0,dodge:0,guard:0,rest:0,delay:18-d.level*4}
 }
 // One tick is 0.1 s. A visible countdown gives time to parry or dodge.
 function tick(f,key){
  if(!f.hp||!f.enemy)return
  f.turn++
  for(const k of ['rest','skill','dodge','guard'])if(f[k])f[k]--
  if(!f.rest){
   if(key==='attack'){f.enemy-=f.attack;f.rest=3}
   if(key==='skill'&&!f.skill){f.enemy-=f.attack+3;f.skill=24;f.rest=4}
   if(key==='guard'){f.guard=6;f.rest=5}
   if(key==='dodge'){f.dodge=4;f.rest=8}
  }
  f.enemy=Math.max(0,f.enemy)
  if(f.enemy&&f.turn%f.delay===0&&!f.dodge)f.hp=Math.max(0,f.hp-(f.guard?1:3+f.level))
 }
 const price=(d,k)=>3*(d.parts[k]+1)
 function change(old,op,a=0,b=0,boat={crew:[]}){
  const d=structuredClone(old),i=near(d),flag=bit(i),m=d.mine,v=d.dive
  const gain=n=>{d.ore=Math.min(99999,d.ore+n)}
  const finish=()=>{gain(6);d.relics|=flag;d.mine=null}
  if(op==='mode'||op==='level'){
   if(!num(a,op==='mode'?1:2))return null
   d[op]=a
   if(m)m.notes=0
   return d
  }
  if(op==='step'){
   if(!dirs.some(([x,y])=>x===a&&y===b))return null
   if(v){
    if(!num(v.x+a,12)||!num(v.y+b,6))return null
    if(v.grotto&&!tunnel(i).includes((v.y+b)*13+v.x+a))return null
    v.x+=a;v.y+=b;v.air-=i===0?2:1
    if(v.air<=0)d.dive=null
   }else if(m&&m.floor<4){
    const q=m.p+a+b*13
    if(!cave(m).walk.includes(q)||Math.abs(q%13-m.p%13)>1)return null
    m.p=q
   }else return null
   return d
  }
  if(v){
   if(op==='surface')d.dive=null
   else if(v.grotto){
    if(op!=='sample'||v.y*13+v.x!==tunnel(i)[8]||d.species&bit(12+i))return null
    d.species|=bit(12+i);gain(4)
   }else if(op==='grotto'&&v.x===6&&v.y===6&&chart(d,i))d.dive={x:0,y:0,air:v.air,grotto:true}
   else if(op==='treasure'&&v.x===6&&v.y===6&&chart(d,i)&&!(d.wrecks&flag)){d.wrecks|=flag;gain(8)}
   else if(op==='photo'){
    const large=v.x===10&&v.y===5
    if(!large&&!(v.x===3&&v.y===3))return null
    const mask=bit(i*2+Number(large))
    if(d.species&mask)return null
    d.species|=mask;gain(2)
   }else return null
   return d
  }
  if(m){
   if(op==='leave')d.mine=null
   else if(op==='switch'&&m.floor<4&&m.lit<3&&cave(m).order[m.lit]===m.p)m.lit++
   else if(op==='descend'&&m.floor<4&&m.lit===3&&m.p===90){
    gain((2+d.parts[3])*(i===1?2:1));d.spirits|=flag
    if(++m.floor<4){m.lit=0;m.p=0}
   }else if(op==='song'&&m.floor===4&&!d.mode&&num(a,2)){
    const notes=melody(d)
    m.notes=a===notes[m.notes]?m.notes+1:0
    if(m.notes===notes.length)finish()
   }else if(op==='win'&&m.floor===4&&d.mode&&a?.hp>0&&a.enemy===0&&a.seed===m.seed&&a.region===i&&a.level===d.level)finish()
   else return null
   return d
  }
  if(op==='upgrade'){
   if(!num(a,5)||d.parts[a]>=3||d.ore<price(d,a))return null
   d.ore-=price(d,a);d.parts[a]++
   return d
  }
  if(i<0)return null
  if(op==='land'&&!(d.lands&flag))d.lands|=flag
  else if(!(d.lands&flag))return null
  else if(op==='rescue'&&!(d.rescues&flag)){d.rescues|=flag;gain(3+(boat.crew.includes(8)?2:0))}
  else if(op==='dive')d.dive={x:6,y:0,air:air(d)}
  else if(op==='shortcut'&&(d.wrecks&flag))[d.x,d.y]=regions[(i+3)%6].pos
  else if(op==='mine'){
   d.seed=(d.seed+1)%65536
   d.mine={p:0,lit:0,floor:1,region:i,notes:0,seed:d.seed}
  }else return null
  return d
 }
 // All drawing stays at integer pixel coordinates inside Sheet.ink.
 const ink='#172942',foam='#eaffef',sun='#ffd766'
 function box(x,y,w,h,color){
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)
 }
 function disc(x,y,rx,ry,color){
  for(let h=-ry;h<=ry;h++){
   const n=Math.floor(rx*Math.sqrt(1-(h/ry)**2))
   box(x-n,y+h,n*2+1,1,color)
  }
 }
 function label(x,y,t,color=foam){
  c.textAlign='center';c.font='bold 10px sans-serif'
  c.fillStyle=ink;c.fillText(t,x+1,y+1)
  c.fillStyle=color;c.fillText(t,x,y)
 }
 function island(i,x,y,t){
  const color=regions[i].color
  disc(x,y+3,24,7,'#379da9');disc(x,y+2,21,6,'#9cdacf')
  disc(x,y,18,6,ink);disc(x,y-1,17,5,i===3?'#814d4b':color)
  if(i===0||i===3){
   for(const [offset,size] of (i?[[0,19]]:[[-7,11],[4,17],[11,8]])){
    for(let h=0;h<size;h++){
     const w=1+Math.floor(h*.68)
     box(x+offset-w,y-size+h,2*w+1,1,h<6?color:'#527494')
     box(x+offset-w,y-size+h,w,1,h<6?(i?sun:foam):i?'#583941':'#779ccd')
     if(i&&h%4!==3)box(x+(h%6)-2,y-size+h,3,1,color)
    }
   }
   if(i)for(let n=0;n<6;n++)box(x+n*3-8,y-18-(t+n*7)%9,2,2,sun)
  }else if(i===1||i===2){
   for(const a of i===1?[-10,9,0]:[7]){
    const h=a?12:18
    box(x+a-1,y-h,3,h,'#884e38')
    disc(x+a,y-h,8,i===1?8:3,'#1b6d57')
    disc(x+a-2,y-h-2,6,i===1?6:2,'#7bd06e')
    box(x+a-4,y-h-4,4,2,'#d9f78f')
   }
   if(i===2)for(let n=0;n<4;n++)box(x-12+n*4,y-5+(n%2)*4,2,2,foam)
  }else if(i===4){
   for(let h=0;h<11;h++)box(x-11+h,y+h,23-2*h,1,h<3?'#61b78a':'#836791')
   for(let n=-1;n<=1;n++)disc(x+n*9,y-5+Math.round(Math.sin(t/5+n)),7,4,foam)
   box(x-3,y-19,7,13,'#9774aa');box(x-5,y-20,11,4,sun);box(x-1,y-13,3,5,foam)
  }else{
   disc(x,y-1,14,4,'#4a3673');disc(x,y-1,10,3,ink)
   disc(x,y-15,8,8,sun);disc(x+3,y-17,7,7,'#244d72')
   for(const a of [-12,12]){box(x+a,y-9,2,9,'#503f78');box(x+a,y-10,2,3,foam)}
  }
 }
 function ocean(d,t){
  for(let y=0;y<8;y++)box(0,y*20,320,20,['#265477','#246486','#207397','#227f9c','#227793','#236587','#24567e','#244d72'][y])
  for(let n=0;n<180;n++){
   const x=(n*57+Math.floor(t/2))%320,y=(n*n*13+n*7)%157
   box(x,y,5,1,n%4?'#4090aa':'#78c7cd');box(x+5,y-1,2,1,'#4090aa')
  }
  for(let i=0;i<6;i++){
   const [x,y]=regions[i].pos
   if(d.wrecks&bit(i)){
    const [u,v]=regions[(i+3)%6].pos
    for(let n=0;n<40;n++)box(x+(u-x)*n/40,y+(v-y)*n/40,2,1,sun)
   }
   island(i,x,y,t)
   box(x-25,y+8,50,13,ink)
   label(x,y+18,regions[i].name,d.lands&bit(i)?sun:foam)
   if(!(d.rescues&bit(i)))label(x+22,y-6,'!',sun)
  }
  const {x,y}=d
  disc(x,y+4,12,3,'#183e61');box(x-9,y,19,4,ink);box(x-7,y,15,3,'#d98a54')
  box(x,y-14,1,14,ink);box(x,y-14,6,3,'#ff634c')
  for(let k=0;k<9;k++)box(x-k-1,y-10+k,k+1,1,foam)
  box(x-9,y+5,12,1,foam)
 }
 const point=p=>[16+p%13*24,12+Math.floor(p/13)*22]
 function swimmer(x,y){
  disc(x,y+5,6,3,ink);box(x-3,y-1,7,7,'#e56742');disc(x,y-4,6,5,ink)
  box(x-4,y-6,9,5,sun);box(x-2,y-5,7,3,'#53bfc8');box(x+2,y-5,2,2,foam)
  box(x-5,y+6,4,2,sun);box(x+2,y+6,4,2,sun)
 }
 function fish(x,y,color,size,t){
  const s=size
  for(let h=0;h<6*s;h++)box(x-12*s+h,y-6*s+h,1,12*s-2*h,color)
  disc(x,y,9*s,5*s,ink);disc(x,y,8*s,4*s,color);box(x-4*s,y+2*s,10*s,s,foam)
  box(x+3*s,y-2*s,2*s,2*s,ink);box(x+4*s,y-2*s,s,s,foam)
  for(let a=0;a<3;a++)box(x-4*s+a*2*s,y-s+Math.round(Math.sin(t/4+a)),s,3*s,'#475781')
 }
 function underwater(d,t){
  const i=near(d),v=d.dive,color=regions[i].color
  if(v.grotto){
   box(0,0,320,160,ink)
   const walk=tunnel(i)
   for(const p of walk){
    const [x,y]=point(p)
    box(x-12,y-11,24,22,'#225c7e');box(x-7,y+6,5,1,'#5195ad')
    if(p===walk[8]&&!(d.species&bit(12+i))){
     disc(x,y,8,7,color);label(x,y+4,'✦',sun)
    }
   }
   swimmer(...point(v.y*13+v.x))
   return
  }
  for(let y=0;y<8;y++)box(0,y*20,320,20,['#5bbdcc','#2994ac','#277f9e','#226b8a','#1b527a','#1a466e','#193961',ink][y])
  for(let n=0;n<30;n++){
   box(n*37%320,149-(n*47+t)%146,2,2,'#92e7dd')
   disc(n*21%320,159,10,3+n%11,'#344a68')
  }
  for(const x of [0,300]){
   for(let k=0;k<6;k++)box(x,158-k*7,18-k*2,7,k%2?color:'#6a759e')
  }
  if(chart(d,i)){
   disc(160,145,25,21,'#486182');disc(160,145,18,17,ink)
   box(143,145,33,6,'#9c6040');box(166,126,2,19,'#ac8558')
   if(!(d.wrecks&bit(i))){box(153,138,14,9,sun);box(153,141,14,2,'#a45939')}
  }
  fish(88,78,color,1,t);fish(256,122,color,2,t)
  swimmer(...point(v.y*13+v.x))
 }
 function cavern(d,t,battle){
  const m=d.mine,i=m.region,r=regions[i]
  box(0,0,320,160,ink)
  if(m.floor===4){
   for(let k=0;k<16;k++){box(k*21,0,16,15+k*k%28,'#324160');disc(k*21,152,14,8+k%6,r.color)}
   disc(220,100,39,10,'#0c1c36')
   for(const side of [-1,1]){disc(220+side*20,52,6,15,r.color);disc(220+side*30,83,7,9,r.color)}
   disc(220,76,26,24,r.color);disc(220,74,19,11,ink)
   for(const side of [-1,1])box(218+side*8,71,4,6,sun)
   label(220,122,r.boss+'守護者')
   swimmer(battle?.dodge?51:80,88)
   if(battle?.guard)box(90,75,4,25,'#70e8f4')
   if(battle&&battle.delay-battle.turn%battle.delay<=5)label(125,86,'◀ ◀ ◀',sun)
   if(!d.mode)label(80,62,'♪  ♫  ♪',sun)
   return
  }
  const {walk,order}=cave(m)
  for(const p of walk){
   const [x,y]=point(p),[u,v]=point(m.p)
   if(i===5&&!d.parts[3]&&Math.hypot(x-u,y-v)>74&&!order.includes(p)&&p!==90)continue
   box(x-12,y-11,24,22,'#46516a');box(x-10,y-8,20,16,'#586780')
   box(x+4,y+3,4,2,'#66728a')
   const n=order.indexOf(p)
   if(n>=0){
    disc(x,y,9,9,n<m.lit?'#22845b':ink);label(x,y+4,n<m.lit?'✓':String(n+1),n===m.lit?sun:r.color)
   }
   if(p===90)label(x,y+4,'▼',m.lit===3?sun:foam)
  }
  swimmer(...point(m.p))
 }
 const tones=['泉','石','風']
 const levels=['悠遊','標準','挑戰']
 const encounters=['雪橇翻在浮冰間，兩盞燈還亮著。','藤網纏住了渡河人的船槳。','採砂船擱淺，船尾升起紅旗。','漁人被火山灰困在灣口。','送信人的風箏纏上了浮島。','研究船在黑潮裡失去動力。']
 function open(){
  return Sheet.open({id:'expedition',title:'六海遠征',tabs:['遠洋海圖','船塢與整備','遠洋圖鑑'],paint})
 }
 function paint(sh){
  const d=arch.expedition,boat=arch.seafaring,i=near(d),r=regions[i],flag=bit(i),v=d.dive,m=d.mine
  const text=(parent,t)=>sh.el(parent,'span',t)
  const write=(next,msg)=>{
   if(!next||!valid(next)){sh.note('這裡無法行動。');return}
   sh.act(()=>{arch.expedition=next;return true},msg)
  }
  const run=(op,a,b)=>{
   const next=change(d,op,a,b,boat)
   if(!next)return sh.note('這裡無法行動。')
   const earned=next.ore-d.ore
   let msg={land:'已記下登岸位置。',rescue:'小艇已靠岸，領到標有海底洞穴的藏寶圖。',photo:'已記錄海洋生物。',treasure:'發現隱藏航線！',shortcut:'穿過暗流抵達彼岸。',upgrade:'已完成整備。',leave:'離開礦洞，再進入時地形會改變。',descend:'礦石已入袋，'+r?.spirit+'精靈與你同行。'}[op]||''
   if(v&&!next.dive&&op==='step')msg='氧氣用盡，已安全上浮。'
   if(m&&op==='song'&&next.mine&&!next.mine.notes)msg='音調不合，從頭再試一次。'
   if(m&&!next.mine&&op!=='leave')msg='守護者送給你「'+r.relic+'」。'
   write(next,msg+(earned>0?' 晶礦 +'+earned:''))
  }
  const action=(parent,label,op,a,main=false)=>sh.button(parent,label,()=>run(op,a),{cls:main?'main':''})
  sh.key=null
  if(sh.tab===1){
   const row=sh.row()
   sh.el(row,'strong','晶礦 '+d.ore+'　'+Seafaring.hulls[boat.hull][0])
   text(row,'船員 '+(boat.crew.map(k=>Seafaring.crew[k][0]).join('、')||'尚未招募'))
   sh.button(row,'改造船體',()=>{sh.close();Seafaring.open(0)},{off:!!active(d)})
   sh.button(row,'招募船員',()=>{sh.close();Seafaring.open(2)},{off:!!active(d)})
   sh.el(sh.body,'p','船體減輕浪高影響。渡川加快航速，錨叔穩船，帆子可抵抗逆流，苗醫讓救援多得 2 晶礦。')
   const cards=sh.row('cards')
   upgrades.forEach((name,k)=>{
    const card=sh.card(cards,name,'等級 '+d.parts[k]+' / 3')
    const cost=price(d,k)
    sh.button(card,d.parts[k]===3?'已滿級':'升級・'+cost+' 晶礦',()=>run('upgrade',k),{off:!!active(d)||d.parts[k]===3||d.ore<cost})
   })
   if(active(d))sh.el(sh.body,'p','上浮或離開礦洞後即可整備。')
   sh.el(sh.body,'h3','守護者試煉')
   const settings=sh.row()
   ;['和平合奏','即時戰鬥'].forEach((name,k)=>sh.button(settings,name,()=>run('mode',k),{on:k===d.mode}))
   levels.forEach((name,k)=>sh.button(settings,name,()=>run('level',k),{on:k===d.level}))
   sh.el(sh.body,'p','兩條路線都能獲得相同晶礦和遺物。難度會改變合奏長度與守護者強度，切換後重試本次試煉。')
   return
  }
  if(sh.tab===2){
   sh.el(sh.body,'h3','航海日誌　登岸 '+count(d.lands)+'/6　救援 '+count(d.rescues)+'/6　生物 '+count(d.species)+'/18　遺物 '+count(d.relics)+'/6')
   const cards=sh.row('cards')
   regions.forEach((region,k)=>{
    const f=bit(k)
    const card=sh.card(cards,region.name+'　'+region.pos.join(', '),region.rule,()=>{
     box(0,0,108,50,'#244d72');island(k,34,31,0);fish(84,28,region.color,1,0)
    },108,50)
    for(const line of [d.lands&f?'已登岸':'尚未登岸',d.rescues&f?'小艇已脫險':'求援中',d.wrecks&f?'暗流通往'+regions[(k+3)%6].name:'未打撈沉船',d.species&bit(k*2)?region.small:'小型生物 ？',d.species&bit(k*2+1)?region.large:'大型生物 ？',d.species&bit(k+12)?samples[k]:'洞穴生物 ？',d.spirits&f?region.spirit+'精靈':'精靈 ？',d.relics&f?region.relic:'遺物 ？'])text(card,line)
   })
   return
  }
  const hero=sh.row('hero')
  const view=sh.canvas(hero,320,160,()=>{},v?'海底洞穴':m?'礦洞地圖':'六區海圖，點選目的地航行')
  view.dataset.voyage=''
  const side=sh.el(hero,'div','','side')
  const location=sh.el(side,'strong',r?.name||'回聲港外海')
  const status=text(side,'')
  let pos=d,target=null,battle=null,command='',t=0
  const draw=()=>{
   Sheet.ink(view,()=>{
    if(v)underwater(d,t)
    else if(m)cavern(d,t,battle)
    else ocean(pos,t)
   })
  }
  const nav=()=>{
   const {wind,current,wave}=sea(pos,s.day)
   location.textContent=(regions[near(pos)]?.name||'外海')+'　'+pos.x+', '+pos.y
   status.textContent='風向 '+arrows[wind]+'　洋流 '+arrows[current]+'　浪高 '+wave+' m'
  }
  draw()
  const controls=sh.row()
  if(m?.floor===4){
   location.textContent=r.boss+'守護者・'+levels[d.level]
   if(!d.mode){
    const notes=melody(d)
    status.textContent='依序合奏　'+notes.map((n,k)=>k<m.notes?'✓':tones[n]).join(' · ')
    tones.forEach((tone,k)=>action(controls,tone,'song',k))
   }else{
    status.textContent='守護者出招前會出現箭頭，閃避可躲過攻擊，防禦可減傷。離開畫面會重置對戰。'
    const buttons=[],keys=['attack','guard','dodge','skill']
    const begin=sh.button(side,'開始試煉',()=>{
     battle=fight(d);command='';begin.disabled=true
     buttons.forEach(b=>b.disabled=false)
    },{cls:'main'})
    ;['攻擊 Z','防禦 X','閃避 C','潮擊 V'].forEach((name,k)=>buttons.push(sh.button(controls,name,()=>{command=keys[k]},{off:true})))
    sh.key=e=>{const k=['z','x','c','v'].indexOf(e.key.toLowerCase());if(k>=0&&battle)command=keys[k]}
    sh.every(100,()=>{
     if(!battle||!sh.dialog.open)return
     tick(battle,command);command=''
     draw()
     status.textContent='生命 '+battle.hp+' · 對手 '+battle.enemy+'　'+((battle.delay-battle.turn%battle.delay)/10).toFixed(1)+' 秒後攻擊　潮擊 '+(battle.skill?(battle.skill/10).toFixed(1)+' 秒':'就緒')
     if(!battle.enemy)return run('win',battle)
     if(!battle.hp){battle=null;begin.disabled=false;buttons.forEach(b=>b.disabled=true);status.textContent='先喘口氣，可重試或到整備切換和平合奏。'}
    })
   }
   action(side,'離開礦洞','leave')
   return
  }
  const move=(x,y)=>{
   if(active(d))return run('step',x,y)
   write(sail(pos,x,y,s.day,boat),'')
  }
  dirs.forEach(([x,y],k)=>sh.button(controls,arrows[k],()=>move(x,y)).setAttribute('aria-label','向'+'右下左上'[k]))
  sh.key=e=>{
   const key=e.key.toLowerCase(),k=[['arrowright','d'],['arrowdown','s'],['arrowleft','a'],['arrowup','w']].findIndex(keys=>keys.includes(key))
   if(k>=0){e.preventDefault();move(...dirs[k])}
  }
  if(v){
   status.textContent='氧氣 '+v.air+' / '+air(d)+'　位置 '+v.x+', '+v.y
   if(v.grotto){
    text(side,d.species&bit(i+12)?'已觀察到'+samples[i]+'。':'沿著水道尋找發光的洞穴生物 ✦。')
    if(change(d,'sample'))action(side,'記錄洞穴生物','sample',0,true)
   }else text(side,'生物在 (3,3) 與 (10,5)。'+(chart(d,i)?'海底洞穴入口與沉船在 (6,6)。':'先救援小艇取得海底洞穴位置。'))
   if(change(d,'photo'))action(side,'拍攝生物','photo',0,true)
   if(change(d,'treasure'))action(side,'打撈寶箱','treasure',0,true)
   if(change(d,'grotto'))action(side,'進入海底洞穴','grotto')
   action(side,'上浮','surface')
  }else if(m){
   const n=cave(m).order.indexOf(m.p)
   status.textContent='礦坑 '+m.floor+' / 3 層　機關 '+m.lit+' / 3'
   text(side,'依序啟動 1、2、3，再走到右下角 ▼。'+r.rule)
   if(n===m.lit)action(side,'啟動機關 '+(n+1),'switch',0,true)
   if(m.p===90&&m.lit===3)action(side,m.floor===3?'拜訪守護者':'開採並下樓','descend',0,true)
   action(side,'離開礦洞','leave')
  }else{
   nav()
   view.style.cursor='crosshair'
   view.onclick=e=>{
    const rect=view.getBoundingClientRect()
    target={x:(e.clientX-rect.left)*320/rect.width,y:(e.clientY-rect.top)*160/rect.height,steps:0}
    sh.note('航行中，按方向鍵接手操舵。')
   }
   if(!r)text(side,'點選島嶼航行，或用方向鍵操舵。黃色驚嘆號是小艇求救訊號。')
   else if(!(d.lands&flag)){text(side,r.rule);action(side,'登岸','land',0,true)}
   else{
    if(!(d.rescues&flag)){text(side,encounters[i]);action(side,'救援失聯小艇','rescue',0,true)}
    action(side,'潛水','dive')
    action(side,'進入礦洞','mine')
    if(d.wrecks&flag)action(side,'暗流往'+regions[(i+3)%6].name,'shortcut')
   }
  }
  text(controls,'方向鍵 / WASD　晶礦 '+d.ore)
  sh.every(90,()=>{
   if(!sh.dialog.open)return
   if(target){
    const dx=target.x-pos.x,dy=target.y-pos.y
    if(Math.hypot(dx,dy)<9||++target.steps>110)return write(pos,'已下錨。')
    pos=sail(pos,dx,dy,s.day,boat)
    nav()
   }
   if(!Motion.calm())t++
   if(target||(!m&&!Motion.calm()))draw()
  })
 }
 return {start,valid,open,regions,change,sail,sea,near,cave,melody,fight,tick}
})()
if(typeof module!=='undefined')module.exports=Expedition
