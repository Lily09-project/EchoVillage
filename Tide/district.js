'use strict'
// One tile = 16px. Only the current room is instantiated.
const District=(()=>{
 const life=()=>typeof module==='undefined'?IslandLife:require('./islandlife.js')
 const names=['南街','風鈴屋','溪畔田','小賣店','自然館','杉林','潮窟','白沙灣','燈市']
 const maps=[
  ['#############','#...........#','#.1..2..3.4.#','#...........#','#..#..P..#..#','#...........#','#.5..6..7.8.#','#...........#','#############'],
  ['#############','#.W....W....#','#.B...C...K.#','#...........#','#..T...S....#','#...........#','#..F.....D..#','#.....0.....#','#############'],
  ['#############','#..#.....#..#','#..A..A..A..#','#...........#','#.H....X....#','#...........#','#..D.....F..#','#.....0.....#','#############'],
  ['#############','#...........#','#..R..R..R..#','#...........#','#...........#','#.J.......Y.#','#...........#','#.....0.....#','#############'],
  ['#############','#...........#','#.M.M.M.M.M.#','#...........#','#...........#','#.M.M.M.M.M.#','#...........#','#.....0.....#','#############'],
  ['#############','#...#.....I.#','#.#.#.###...#','#.#...#...#.#','#.###...#...#','#...#.#.###.#','#.Z...#...L.#','#.....0.....#','#############'],
  ['#############','#..a..#...#Q#','#.###.#.###G#','#...#...#...#','###.#.#.#.#.#','#.b.#.#...#.#','#.#...###.~c#','#.....0...#.#','#############'],
  ['#############','#~~~~~~~~~~~#','#~~V~~~~~V~~#','#...........#','#.U....U....#','#....#....U.#','#..N........#','#.....0.....#','#############'],
  ['#############','#...........#','#..E..E..E..#','#...........#','#...#...#...#','#.N.......P.#','#...........#','#.....0.....#','#############']
 ]
 const zero=n=>Array(n).fill(0)
 const start=()=>({plots:zero(3),water:0,pet:0,played:0,helper:0,rep:0,visits:zero(3),shelves:zero(3),racks:[29,32,35],yard:[],story:zero(3),letters:0,
  gate:0,dig:0,wood:0,assist:0,upgrade:0,feed:0,meet:0,catch:0})
 const keys=Object.keys(start())
 const limits={water:7,pet:30,helper:3,rep:100,letters:7,gate:3,assist:1,upgrade:3}
 const num=(v,m)=>Number.isSafeInteger(v)&&v>=0&&v<=m
 const vec=(a,n,m)=>Array.isArray(a)&&a.length===n&&a.every(v=>num(v,m))
 function valid(d,t){
  if(!d||Object.keys(d).length!==keys.length||!keys.every(k=>Object.hasOwn(d,k))||!Object.entries(limits).every(([k,v])=>num(d[k],v)))return false
  if(!['played','dig','wood','feed','meet','catch'].every(k=>num(d[k],t)))return false
  if(!vec(d.visits,3,t)||d.rep!==Math.min(100,d.visits.reduce((a,b)=>a+b,0))||d.upgrade*2>d.rep||
   !!d.played!==!!d.pet||d.pet>t||d.story?.[1]&&d.gate!==3||d.letters&2&&d.gate!==3)return false
  if(!vec(d.racks,3,116)||new Set(d.racks).size!==3||d.racks.some(k=>k===84||!['.','R'].includes(maps[3][Math.floor(k/13)]?.[k%13])))return false
  if(d.racks.some((k,i)=>k!==29+3*i)&&!accessible(3,d))return false
  if(Array.isArray(d.yard)&&d.yard.length>0&&(d.yard.length>6||!accessible(2,d)))return false
  return vec(d.plots,3,t+1)&&d.plots.every((v,i)=>v>1||!(d.water>>i&1))&&vec(d.story,3,2)&&
   d.story.every((v,i)=>!v||d.letters>>i&1)&&vec(d.shelves,3,10)&&
   Array.isArray(d.yard)&&d.yard.length<=6&&new Set(d.yard).size===d.yard.length&&d.yard.every(i=>num(i,116)&&i!==84&&maps[2][Math.floor(i/13)]?.[i%13]==='.')
 }
 const low=s=>(s.day+s.energy)%3===0
 const scene=(zone,d,s)=>maps[zone].join('').split('').map((v,i)=>{
  if(zone===3){
   if(d.racks.includes(i))return 'R'
   if(v==='R')return '.'
  }
  if(zone===2&&d.yard.includes(i))return 'f'
  if(zone===6&&(v==='~'&&low(s)||v==='G'&&d.gate===3))return '.'
  return v
 })
 const near=(a,b)=>Math.abs(a%13-b%13)+Math.abs(Math.floor(a/13)-Math.floor(b/13))
 function path(map,src,end,reach=0){
  const prev=new Int16Array(117).fill(-1),q=[src]
  prev[src]=src
  for(let i=0;i<q.length;i++){
   const n=q[i]
   if(near(n,end)<=reach){
    const route=[]
    for(let k=n;k!==src;k=prev[k])route.push(k)
    return route.reverse()
   }
   for(const k of [n-13,n+13,n-1,n+1])if(prev[k]===-1&&map[k]==='.'){prev[k]=n;q.push(k)}
  }
  return null
 }
 function accessible(z,d){
  const grid=scene(z,d,{})
  return grid.every((v,k)=>v==='#'||path(grid,84,k,v==='.'?0:1))
 }
 const visitor=(t,r)=>(t+r)%3
 const surprise=t=>((Math.imul(t,2654435761)>>>16)%3)
 const quality=(a,i)=>i<5?a.life.grade:i>=7?3:1
 const bonus=(a,i)=>Math.floor(a.district.rep/5)+quality(a,i)+a.district.upgrade
 function quote(a,t,k){
  const l=a.life
  if(!Number.isInteger(k)||k<0||k>=l.stock.length)return null
  const stock=l.stock[k],units=Math.min(stock,l.shop+1)
  const price=Math.min(30,life().demand(t,k,l)+bonus(a,k))
  return {stock,units,price,total:units*price,closed:l.sale===t}
 }
 const ready=(v,t)=>v>1&&v<=t
 function fields(d,t){
  const L=life()
  return d.plots.map((v,i)=>{
   const watered=!!(d.water>>i&1),crop=L.season(v>1?v-1:t)
   const op=!v?'hoe':v===1?'seed':ready(v,t)?'pick':watered?'rest':'water'
   return {i,crop,op,name:L.crops[crop],units:v>1?1+Number(watered):0}
  })
 }
 function act(a,s,op,i=0,j=0){
  if(s.end!==-1||!num(i,116)||!num(j,30))return false
  const L=life(),t=s.day,d=structuredClone(a.district),h={...a,life:structuredClone(a.life),home:{...a.home}},b={...s}
  const pay=n=>h.home.coins>=n&&(h.home.coins-=n,true)
  const l=h.life
  switch(op){
   case 'assist':d.assist^=1;break
   case 'hoe':if(i>2||d.plots[i])return false
    d.plots[i]=1;break
   case 'seed':if(d.plots[i]!==1)return false
    d.plots[i]=t+1;break
   case 'water':case 'pick':case 'waterAll':case 'pickAll':{
    const all=op.endsWith('All'),task=all?op.slice(0,-3):op
    const batch=fields(d,t).filter(p=>p.op===task&&(all||p.i===i))
    if(!batch.length)return false
    for(const plot of batch){
     if(task==='water'){d.water|=1<<plot.i;continue}
     l.grade=plot.units;l.stock[plot.crop]+=plot.units
     L.annual(l,t)[1]+=plot.units
     d.plots[plot.i]=0;d.water&=~(1<<plot.i)
    }
    break
   }
   case 'feed':if(d.feed===t)return false
    d.feed=t;l.stock[5]++;break
   case 'play':if(d.played===t)return false
    d.played=t;d.pet=Math.min(30,d.pet+1);break
   case 'yard':{
    const n=d.yard.indexOf(i)
    if(n>=0)d.yard.splice(n,1)
    else{
     if(maps[2][Math.floor(i/13)]?.[i%13]!=='.'||i===84||d.yard.length>=6)return false
     d.yard.push(i)
    }
    break
   }
   case 'wood':if(d.wood===t)return false
    d.wood=t;h.home.coins+=5;break
   case 'dig':if(d.dig===t||i!==surprise(t))return false
    d.dig=t;l.seeds++;h.home.coins+=6;break
   case 'fish':case 'net':case 'cook':
    if(!L.act(h,b,op,i,j))return false
    break
   case 'rack':if(j>=3)return false
    d.racks[j]=i;break
   case 'shelf':if(i>2||j>10||j&&!l.stock[j-1])return false
    d.shelves[i]=j;break
   case 'hire':if(i>2||d.helper===i+1||!pay(10))return false
    d.helper=i+1;break
   case 'sale':{
    const k=d.shelves[i]-1
    const offer=quote(a,t,k)
    if(!offer?.units||!j||j>offer.price||offer.closed)return false
    const price=Math.min(j,L.demand(t,k,l))
    if(!L.act(h,b,'list',k,price)||!L.act(h,b,'sell'))return false
    const after=h.life,delta=(j-price)*after.units
    after.income+=delta;after.total+=delta;after.price=j;after.ledger.at(-1)[4]+=delta
    h.home.coins+=delta;d.rep=Math.min(100,d.rep+1);d.visits[visitor(t,i)]++;break
   }
   case 'upgrade':if(d.upgrade>=3||d.rep<2*(d.upgrade+1)||!pay(8))return false
    d.upgrade++;break
   case 'letter':if(i>2||i===1&&d.gate!==3||d.letters>>i&1)return false
    d.letters|=1<<i;break
   case 'story':if(i>2||!(d.letters>>i&1)||d.story[i]||![1,2].includes(j))return false
    d.story[i]=j;h.home.coins+=j===1?4:2;if(j===2)l.seeds++;break
   case 'gate':if(i>2||d.gate>=3||i===2&&!low(s))return false
    d.gate=i===d.gate?d.gate+1:0;break
   case 'birthday':case 'visit':
    if(!L.act(h,b,op,i))return false
    break
   case 'picnic':case 'meet':
    if(d.meet===t||op==='picnic'&&!L.act(h,b,'invite',i,j))return false
    d.meet=t;h.life.stock[surprise(t)]++;break
   case 'catch':if(d.catch===t)return false
    d.catch=t;h.home.coins+=2;break
   case 'party':if(!L.act(h,b,'party',L.season(t)))return false
    break
   default:return false
  }
  if(!valid(d,t)||!L.valid(h.life,t)||!num(h.home.coins,1e12))return false
  a.district=d;a.life=h.life;a.home=h.home
  return true
 }
 const entry=z=>z===5||z===6?83:84
 // Read-only hints derived from v20. Never award a letter while navigating.
 function trail(d,s,i){
  if(!num(i,2))return null
  const zone=5+i
  if(d.story[i])return {label:d.story[i]===1?'已交還本人':'已公開展覽'}
  if(d.letters>>i&1)return {label:'帶信交談',talk:true}
  if(i===1&&d.gate<3){
   if(d.gate===2&&!low(s))return {label:'漲潮 · 等待退潮'}
   return {zone,tile:'abc'[d.gate],label:'潮窟 · '+['月','浪','星'][d.gate]+'機關'}
  }
  return {zone,tile:'LQN'[i],label:names[zone]+' · 找信'}
 }
 return {quote,fields,trail,entry,names,maps,start,valid,low,scene,path,near,act,ready,bonus,visitor,surprise}
})()
if(typeof module!=='undefined')module.exports=District
