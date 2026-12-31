'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const D=require('./district.js'),A=require('./arch.js'),T=require('./rules.js'),H=require('./home.js'),L=require('./islandlife.js')
function world(){
 const a=A.start(H),s=T.start()
 const read=(version=20)=>A.read(JSON.stringify({version,rev:3,arch:a,base:s}),T,H)
 function go(...args){
  assert.ok(D.act(a,s,...args),args.join())
  assert.deepEqual(read()?.arch.district,a.district)
 }
 function deny(...args){
  const before=structuredClone([s,a])
  assert.equal(D.act(a,s,...args),false)
  assert.deepEqual([s,a],before)
 }
 return {a,s,read,go,deny}
}
test('19 imports the real household without creating balances, 20 requires complete records',()=>{
 const {a,read}=world()
 a.life.stock[1]=12
 delete a.district
 assert.deepEqual(read(19).arch,{...a,district:D.start()})
 assert.equal(read(),null)
 for(const bad of [{rep:1},{yard:[84]},{yard:[14,14]},{water:1},{pet:4},{upgrade:1},{story:[1,0,0]},{letters:2},{gate:4},{played:2},{shelves:[1,2,-1]},{plots:[0,0,3]},{assist:2},{x:1}]){
  a.district={...D.start(),...bad};assert.equal(read(),null,JSON.stringify(bad))
 }
})
test('nine maps spawn on open tiles with paths to all usable fixtures in both tides',()=>{
 for(const gate of [0,3])for(const energy of [5,6])D.maps.forEach((rows,z)=>{
  assert.ok(rows.every(row=>row.length===13))
  const m=D.scene(z,{...D.start(),gate},{day:1,energy}),start=D.entry(z)
  assert.equal(m[start],'.')
  m.forEach((v,k)=>{
   if(['#','.','~'].includes(v))return
   const p=D.path(m,start,k,1)
   if(v==='Q'&&!gate){assert.equal(p,null);return}
   assert.ok(p,z+' '+k)
   let at=start
   for(const step of p){assert.equal(D.near(at,step),1);assert.equal(m[step],'.');at=step}
   assert.equal(D.near(at,k),1)
  })
 })
})
test('birthdays repeat every 112 days, with one shared gift per resident and year',()=>{
 for(const [i,day] of [3,36,87].entries()){
  const {a,s,go,deny,read}=world()
  s.day=day-1
  assert.equal(L.untilBirthday(s.day,i),1)
  deny('birthday',i)
  s.day++
  assert.equal(L.untilBirthday(s.day,i),0)
  go('birthday',i)
  assert.equal(read().arch.life.seeds,3)
  assert.equal(read().arch.life.birth[i],day)
  deny('birthday',i)
  assert.equal(L.act(a,s,'birthday',i),false)
  s.day++
  assert.equal(L.untilBirthday(s.day,i),111)
  deny('birthday',i)
  s.day=112
  assert.equal(L.untilBirthday(s.day,i),day)
  s.day=day+112
  assert.ok(L.act(a,s,'birthday',i))
  deny('birthday',i)
  assert.equal(a.life.seeds,5)
 }
})
test('birthday gift fails atomically at capacity without losing the claim',()=>{
 const {a,s,go,deny}=world()
 s.day=3;a.life.seeds=9998
 deny('birthday',0)
 a.life.seeds=9997
 deny('birthday',3)
 go('birthday',0)
 assert.equal(a.life.seeds,9999)
})
test('picnic invitations use the shared memories, diary and daily visit cap',()=>{
 const {a,s,go,deny,read}=world()
 deny('picnic',3,0);deny('picnic',0,3);deny('visit',0)
 go('picnic',0,0)
 assert.equal(a.life.stock[0],1)
 assert.equal(a.life.bonds[0],2)
 assert.equal(a.life.ledger[0][3],1)
 assert.equal(read().arch.life.last[0],1)
 deny('meet');deny('picnic',1,1);deny('visit',0)
 assert.equal(L.act(a,s,'invite',0,1),false)
 s.day++
 go('visit',0)
 assert.equal(a.life.bonds[0],3)
 assert.equal(a.life.stock[5],1)
 assert.equal(L.act(a,s,'visit',0),false)
 go('picnic',1,1)
 assert.equal(a.life.bonds[1],2)
 s.day++
 assert.ok(L.act(a,s,'visit',1))
 deny('visit',0)
 assert.ok(L.act(a,s,'invite',1,0))
 deny('picnic',1,0)
 go('meet')
})
test('picnic rolls back meal, diary and bond on failure and never charges twice',()=>{
 const {a,go,deny}=world()
 deny('picnic',2,2)
 a.life.stock[9]=1;a.life.stock[0]=99999
 deny('picnic',2,2)
 a.life.stock[0]--
 go('picnic',2,2)
 assert.equal(a.life.stock[9],0)
 assert.equal(a.life.stock[0],99999)
 assert.equal(a.life.bonds[2],3)
 deny('picnic',2,2)
})
test('soil remembers planting season and gives one harvest, pet and yard persist',()=>{
 const {a,s,go,deny}=world()
 s.day=28;deny('seed');go('hoe');go('seed');go('water');deny('water');deny('pick')
 s.day++;go('pick');deny('pick');assert.equal(a.life.stock[0],2)
 go('feed');deny('feed');go('cook');assert.equal(a.life.stock[7],1)
 go('play');deny('play');go('yard',14);assert.equal(D.scene(2,a.district,s)[14],'f')
 go('yard',14);deny('yard',84);deny('yard',0)
})
test('quotes match actual payout at stock and price limits without reserving goods',()=>{
 const {a,s,go,deny,read}=world()
 assert.equal(D.quote(a,s.day,-1),null)
 s.day=103;a.life.shop=2;a.life.stock[5]=2;a.district.rep=100;a.district.visits[0]=100
 go('shelf',0,6);go('shelf',1,6)
 const before=structuredClone(a),cash=a.home.coins
 const q=D.quote(a,s.day,5)
 assert.deepEqual(a,before)
 assert.deepEqual(q,{stock:2,units:2,price:30,total:60,closed:false})
 deny('sale',0,31)
 go('sale',1,q.price)
 assert.equal(a.home.coins,cash+60)
 assert.equal(read().arch.life.income,60)
 assert.equal(D.quote(a,s.day,5).stock,0)
 assert.equal(D.quote(a,s.day,5).closed,true)
 go('shelf',0,0)
 assert.equal(D.quote(a,s.day+1,5).closed,false)
})
test('street and old shop share one sale, stock, ledger and transactional bounds',()=>{
 const {a,s,go,deny}=world()
 deny('hire',3);go('hire',1);deny('hire',1);deny('upgrade')
 deny('rack',84);deny('rack',32);go('rack',18);assert.equal(D.scene(3,a.district,s)[18],'R');assert.equal(D.scene(3,a.district,s)[29],'.')
 for(let t=1;t<=2;t++){
  s.day=t;go('feed');go('shelf',0,6)
  const price=L.demand(t,5,a.life)+D.bonus(a,5),cash=a.home.coins
  deny('sale',0,price+1);go('sale',0,price);deny('sale',0,price)
  assert.equal(a.home.coins,cash+price);assert.equal(a.life.stock[5],0)
  assert.equal(a.life.income,price);assert.equal(a.life.ledger[0][4],a.life.total)
  assert.equal(L.act(a,s,'sell'),false)
 }
 go('upgrade');deny('upgrade');a.home.coins=1e12;deny('wood')
})
test('gate sequence, tide lock, permanent choices and no repeat rewards',()=>{
 const {a,s,go,deny}=world()
 deny('letter',1);go('gate',0);go('gate',0);assert.equal(a.district.gate,0)
 go('gate',0);go('gate',1);deny('gate',2);s.energy=5;go('gate',2);deny('gate',2)
 for(let i=0;i<3;i++){
  deny('story',i,1);go('letter',i);go('story',i,i%2+1);deny('story',i,2)
 }
 go('dig',D.surprise(1));deny('dig',D.surprise(1))
 go('meet');deny('meet');go('catch');deny('catch')
})
test('letter guide follows all tide and gate states without granting rewards',()=>{
 const {a,s,go}=world()
 for(let n=0;n<=3;n++)for(const energy of [5,6]){
  const d={...a.district,gate:n},before=structuredClone(d)
  for(let i=0;i<3;i++){
   const hint=D.trail(d,{day:1,energy},i)
   if(i===1&&n===2&&energy===6){assert.equal(hint.tile,undefined);continue}
   assert.equal(hint.tile,i===1?'abcQ'[n]:i===0?'L':'N')
   const m=D.scene(hint.zone,d,{day:1,energy})
   assert.ok(m.includes(hint.tile))
   assert.ok(D.path(m,D.entry(hint.zone),m.indexOf(hint.tile),1))
  }
  assert.deepEqual(d,before)
 }
 assert.equal(D.trail(a.district,s,3),null)
 go('letter',0);assert.ok(D.trail(a.district,s,0).talk)
 go('story',0,1);assert.deepEqual(D.trail(a.district,s,0),{label:'已交還本人'})
 go('letter',2);go('story',2,2);assert.deepEqual(D.trail(a.district,s,2),{label:'已公開展覽'})
})
test('mixed seasonal harvest rolls back on a full basket, records the actual harvest year only once',()=>{
 const {a,s,go,deny,read}=world()
 s.day=112
 go('hoe',0);go('seed',0);go('water',0)
 s.day=113
 go('hoe',1);go('seed',1);go('hoe',2);go('seed',2)
 assert.deepEqual(D.fields(a.district,s.day).map(p=>p.op),['pick','water','water'])
 go('waterAll');deny('waterAll')
 assert.equal(a.district.water,7)
 s.day=114
 assert.deepEqual(D.fields(a.district,s.day).map(p=>p.crop),[3,0,0])
 a.life.stock[0]=99996
 deny('pickAll')
 a.life.stock[0]=99995
 go('pickAll');deny('pickAll')
 assert.deepEqual(a.life.stock.slice(0,4),[99999,0,0,2])
 assert.deepEqual(read().arch.life.ledger,[[2,6,0,0,0]])
 assert.equal(a.district.water,0)
})
test('one dry field can be picked without clearing other plots or resetting annual sales',()=>{
 const {a,s,go,deny}=world()
 go('hoe',0);go('seed',0);go('hoe',1)
 s.day=2
 go('seed',1);go('hoe',2)
 go('feed');go('shelf',0,6);go('sale',0,2)
 go('pickAll');deny('pickAll')
 assert.deepEqual(a.district.plots,[0,3,1])
 assert.deepEqual(a.life.ledger,[[1,1,0,0,2]])
 go('waterAll');s.day=3;go('pick',1)
 assert.deepEqual(a.life.ledger,[[1,3,0,0,2]])
 assert.equal(a.life.stock[0],3)
})
test('skill games cannot bypass the shared daily limits',()=>{
 const {s,go,deny}=world()
 go('assist');go('fish',0,L.target(s,0,0));deny('fish',0,L.target(s,0,0))
 go('net',1);deny('net',1);go('wood');deny('wood');deny('party')
 s.day=22;go('party');deny('party')
 s.end=1;deny('assist')
})
