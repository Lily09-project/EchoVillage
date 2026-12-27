const test=require('node:test')
const assert=require('node:assert/strict')
const T=require('./townsfolk.js'),B=require('./satchel.js'),Harbor=require('./harbor.js')
const starts=Object.fromEntries(['home','fields','orchard','homestead','seafaring','happenings'].map(k=>[k,require('./'+k+'.js').start()]))
const world=()=>({a:{...structuredClone(starts),townsfolk:T.start()},s:{day:1,bag:[90,90,90],bread:90,end:-1}})
test('memories retain first meeting and gifts, cross one social link and never reward twice',()=>{
 const {a,s}=world(),i=4,friend=0
 assert.ok(T.act(a,s,'talk',i))
 const gift=T.favourite(i)
 assert.ok(T.act(a,s,'gift',i,gift))
 assert.equal(T.rumour(a.townsfolk,friend,1),null)
 const before=structuredClone(a.townsfolk)
 assert.equal(T.act(a,s,'gift',i,gift),false)
 assert.deepEqual(a.townsfolk,before)
 s.day++
 a.townsfolk=JSON.parse(JSON.stringify(a.townsfolk))
 assert.equal(T.rumour(a.townsfolk,friend,2).from,i)
 assert.equal(T.rumour(a.townsfolk,5,2),null)
 assert.ok(T.act(a,s,'gift',i,gift))
 assert.equal(T.rumour(a.townsfolk,friend,2).from,i)
 assert.equal(T.rumour(a.townsfolk,friend,3).from,i)
 assert.ok(T.act(a,s,'talk',friend))
 assert.equal(a.townsfolk.heart[friend],2)
 assert.equal(T.act(a,s,'talk',friend),false)
 assert.equal(T.rumour(a.townsfolk,friend,2),null)
 assert.ok(T.act(a,s,'talk',i))
 assert.equal(a.townsfolk.memories[i][0],1)
 assert.match(T.recall(a.townsfolk,i,40),/第 1 天/)
 for(const bad of [[3,0,0,0],[1,2,0,0],[1,1,5,0],[1,1,1,3]]){
  const d=structuredClone(a.townsfolk)
  d.memories[i]=bad
  assert.equal(T.valid(d,2),false)
 }
 const legacy=T.start()
 delete legacy.memories
 assert.ok(T.valid(legacy,1))
 assert.equal(T.rumour(before,friend,3),null)
})
test('a hundred different neighbours bring three hundred different favours',()=>{
 assert.equal(T.people.length,100);assert.equal(new Set(T.people.map(p=>p.name)).size,100)
 const tasks=T.people.flatMap(p=>p.tasks);assert.equal(tasks.length,300)
 assert.equal(new Set(tasks.map(t=>t.ask)).size,300);assert.equal(new Set(tasks.map(t=>t.thanks)).size,300)
 for(let k=0;k<20;k++)assert.equal(T.people.filter(p=>p.home===k).length,5)
 const others=[...require('./tales.js').people.map(p=>p.name),...require('./kin.js').cast.map(p=>p[0]),...require('./seafaring.js').crew.map(p=>p[0])]
 assert.deepEqual(T.people.filter(p=>others.includes(p.name)),[])
})
test('every one of the three hundred favours can really be finished',()=>{
 for(let i=0;i<100;i++){
  const {a,s}=world();a.home.coins=9000;a.townsfolk.heart[i]=20
  a.fields.stock.fill(9);a.orchard.stock.fill(9);a.homestead.store.fill(9)
  a.homestead.meals=[...Array(20).keys()];a.homestead.pressed=9;a.homestead.cat=[2,2,2,0];a.homestead.herd=Array(5).fill(0)
  a.seafaring.hull=4;a.seafaring.trips.fill(1);a.seafaring.best.fill(9)
  for(let k=0;k<3;k++){
   const t=T.task(a.townsfolk,i),before=T.have(a,s,t,i)
   if(t.kind==='@'){assert.equal(T.act(a,s,'favour',i),false);assert.ok(T.act(a,s,'talk',T.partner(i,t)));assert.ok(t.ask.includes(T.people[T.partner(i,t)].name))}
   assert.ok(T.act(a,s,'favour',i),T.people[i].name+k);assert.equal(a.townsfolk.done[i],k+1)
   if('wftbvhr'.includes(t.kind))assert.equal(T.have(a,s,t,i),before-t.n)
  }
  assert.equal(T.act(a,s,'favour',i),false);assert.ok(T.valid(a.townsfolk,1))
 }
})
test('friendship grows once a day and unlocks the next favour',()=>{
 const {a,s}=world();assert.ok(T.act(a,s,'talk',3));assert.equal(T.act(a,s,'talk',3),false)
 a.townsfolk.done[3]=1;assert.equal(T.known(a.townsfolk,3),false)
 while(!T.known(a.townsfolk,3)){s.day++;assert.ok(T.act(a,s,'talk',3));assert.ok(T.act(a,s,'gift',3,1))}
})
test('neighbours who fell out can be brought together',()=>{
 const {a,s}=world();let i=0;while(T.bond(a.townsfolk,i,1)>3)i++
 const old=T.bond(a.townsfolk,i,1);assert.ok(T.act(a,s,'mend',i));assert.ok(T.bond(a.townsfolk,i,1)>old);assert.equal(T.act(a,s,'mend',i),false)
})
test('prices follow the season, the news and what was just sold',()=>{
 const {a,s}=world();a.fields.stock.fill(50)
 for(let day=1;day<200;day++)for(let k=0;k<4;k++){const r=T.rate(a,day,k);assert.ok(r>=.5&&r<=1.8)}
 assert.ok(new Set(Array.from({length:60},(_,i)=>T.rate(a,i+1,0))).size>5)
 const row=B.items(a,s).find(r=>r.id==='f0'),r=B.sell(a,s,[['f0',10]])
 assert.equal(r.home.coins-a.home.coins,row.price*10);assert.equal(a.townsfolk.trade[1],0)
 a.townsfolk=r.townsfolk;assert.ok(T.rate(a,1,0)<T.rate({...a,townsfolk:T.start()},1,0));assert.ok(T.valid(a.townsfolk,1))
})
test('ten shops, each with its own trays and clues, pay for listening',()=>{
 assert.equal(T.shops.length,10);assert.equal(new Set(T.shops.flatMap(x=>x.trays.flatMap(t=>t.clues))).size,120);assert.ok(T.shops.every(x=>x.keeper>=0))
 for(let k=0;k<10;k++){
  const {a,s}=world()
  for(let n=0;n<3;n++){const c=T.customer(a.townsfolk,k,1),before=a.home.coins;assert.ok(T.act(a,s,'serve',k,c.wish));assert.equal(a.home.coins-before,24)}
  assert.equal(T.act(a,s,'serve',k,[0,0,0]),false);assert.deepEqual(a.townsfolk.shops[k],[9,1,3,3]);assert.ok(T.valid(a.townsfolk,1))
 }
})
test('everyone finds a free place to stand at any time of day',()=>{
 for(let day=1;day<9;day++)for(let period=0;period<3;period++){
  const spots=T.crowd(T.start(),day,period,Harbor.walk)
  assert.equal(new Set(spots.map(r=>r.x+','+r.y)).size,100);assert.ok(spots.every(r=>Harbor.walk(r.x,r.y)))
 }
})
test('damaged records are refused',()=>{
 for(const patch of [{heart:[]},{done:Array(100).fill(4)},{trade:[9,0,0,0,0]},{shops:[]},{seen:Array(100).fill(9)}])assert.equal(T.valid({...T.start(),...patch},3),false)
})
test('most neighbours have work that can be seen by day, and everyone rests at night',()=>{
 const acts=new Set(['reap','water','chop','hammer','fish','read','dance','sow','wave']),busy=T.people.filter(p=>acts.has(T.chore(p.job)))
 assert.ok(busy.length>=70,String(busy.length))
 for(let i=0;i<100;i++){assert.equal(T.busy(i,3,2),null);const seen=[...Array(90)].map((_,k)=>T.busy(i,k/10,1)).filter(Boolean);assert.equal(seen.length>0,acts.has(T.chore(T.people[i].job)));assert.ok(seen.every(r=>r.t>=0&&r.t<1))}
})
