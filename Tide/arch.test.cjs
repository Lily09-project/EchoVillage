const {test}=require('node:test'),assert=require('node:assert/strict')
const Tide=require('./rules.js'), A=require('./arch.js')
const home={start:()=>({ok:true}),valid:h=>h?.ok===true}
const parse=raw=>A.read(raw,Tide,home)
test('legacy rescue preserves first cargo and rejects damaged migrations',()=>{
 const s=Tide.start();s.mail=[1,0];s.day=s.sailed=5;s.energy=2
 const data=parse(JSON.stringify(s))
 assert.deepEqual(data.base,s)
 const raw=JSON.stringify(data)
 assert.deepEqual(parse(raw),data)
 for(const patch of [{version:6},{arch:null},{rev:-1},{base:{...s,energy:7}},{arch:{...data.arch,home:{}}},{arch:{...data.arch,stories:[-1]}}])
  assert.equal(parse(JSON.stringify({...data,...patch})),null)
 assert.equal(parse(raw.padEnd(262145)),null)
})
test('three pairs of evidence, repeat rewards and routes',()=>{
 for(const pair of [[2,3],[2,4],[3,4]]){
  const d=A.start(home)
  assert.equal(A.visit(d,5),false)
  assert.ok(A.visit(d,1))
  assert.equal(A.visit(d,1),false)
  assert.ok(A.visit(d,pair[0]))
  assert.equal(A.visit(d,5),false)
  assert.ok(A.visit(d,pair[1]))
  assert.ok(A.visit(d,5))
  for(const i of [6,7,8,9,10,11])assert.ok(A.visit(d,i))
  assert.equal(d.unlocked,12)
 }
})
test('24 people, 72 beats with a durable branch and no duplicate choices',()=>{
 const d=A.start(home)
 assert.equal(A.people.length,24)
 assert.equal(A.story(d,23,0),false)
 for(let i=0;i<12;i++)A.visit(d,i)
 for(let i=0;i<24;i++){
  for(let j=0;j<3;j++)assert.ok(A.story(d,i,i%2))
  assert.equal(A.story(d,i,0),false)
  assert.equal(d.stories[i],i%2?7:3)
 }
})
test('20 distinct council decisions with one abstention at most',()=>{
 const d=A.start(home),ends=new Set
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){
  d.policy=[a,b,c];const entry=A.outcome(d);if(entry)ends.add(entry)
 }
 assert.equal(ends.size,20)
})
test('interrupted expedition validates each clue, zone and move before resume',()=>{
 const data=parse(JSON.stringify(Tide.start()))
 for(const camp of [[1,0,1,''],[1,2,2,''],[1,0,3,'10']]){
  data.arch.camp=camp
  assert.deepEqual(parse(JSON.stringify(data)),data)
 }
 for(const camp of [[1,9,1,''],[1,0,0,'10'],[11,1,1,''],[0,2,1,'199'],[2,0,3,'111']]){
  data.arch.camp=camp
  assert.equal(parse(JSON.stringify(data)),null)
 }
})
test('reject forged orders, achievements and invalid shipment quantities',()=>{
 const data=parse(JSON.stringify(Tide.start()))
 for(const patch of [{job:10},{cargo:[0,6,11]},{corrected:true},{projects:2},{visited:16},{policy:[1,1,0]}])
  assert.equal(parse(JSON.stringify({...data,arch:{...data.arch,...patch}})),null)
})
test('harbor events preserve source, seasonal care and policy votes',()=>{
 const d=A.start(home)
 assert.equal(A.witness(d,1),-1)
 A.rescue(d,4,1)
 assert.deepEqual([4,5,6,7].map(n=>A.witness(d,n)),[1,2,0,0])
 A.rescue(d,5,0)
 assert.equal(d.news[0],4)
 assert.equal(A.care(d,1,0),false)
 for(let i=0;i<12;i++)A.visit(d,i)
 assert.ok(A.care(d,28,0))
 assert.equal(A.care(d,28,1),false)
 assert.ok(A.care(d,29,1))
 assert.equal(d.habitats,3)
 assert.equal(A.vote(d,29,1,2),false)
 assert.ok(A.vote(d,29,1,0))
 assert.equal(A.vote(d,56,1,1),false)
 assert.ok(A.vote(d,57,1,1))
 assert.deepEqual(d.policy,[-1,1,-1])
 assert.equal(d.history.length,2)
})

test('v5 import uses the same UTF-8 byte limit as online backup',()=>{

 const d=parse(JSON.stringify(Tide.start()))
 const text=JSON.stringify({...d,note:'港'})
 const limit=text.padEnd(262144-2)
 assert.equal(Buffer.byteLength(limit),262144)
 assert.ok(parse(limit))
 assert.equal(parse(limit+' '),null)
})

test('budget, repeatable voyage event, companion rescue and references',()=>{
 const d=A.start(home)
 assert.deepEqual(A.route(d,1,1),A.route(d,1,1))
 assert.equal(A.route(d,0,1).cost,0)
 assert.equal(A.route(d,6,1).cost,2)
 assert.equal(A.route(d,0,1).event,'港內')
 assert.equal(A.route(d,12,1),null)
 const v=A.route(d,6,1)
 d.partner=1
 assert.equal(A.route(d,6,1).event,v.event)
 d.trips=2;d.lastDay=1
 assert.equal(A.route(d,6,1).allowed,false)
 assert.equal(A.route(d,6,2).allowed,true)
})

test('per-resident work, wet weather and witnessed memory expire without leaking private mail',()=>{
 const d=A.start(home)
 assert.equal(A.schedule(1,0,'晴朗'),'碼頭')
 assert.equal(A.schedule(0,0,'陣雨'),'工坊')
 assert.equal(new Set(A.people.map((_,i)=>A.schedule(i,0,'晴朗'))).size,24)
 A.rescue(d,4,0)
 assert.equal(A.knows(d,0,4),false)
 assert.equal(A.knows(d,0,6),true)
 assert.equal(A.knows(d,2,5),true)
 assert.equal(A.knows(d,0,8),false)
 assert.equal(A.knows(d,3,4),false)
})

test('cat care consumes one fish only once per day, earns follow and album',()=>{
 const d=A.start(home),s=Tide.start()
 s.bag[1]=1
 assert.equal(A.pet(d,s,0),false)
 d.home.cat=true
 assert.ok(A.pet(d,s,0))
 assert.equal(s.bag[1],0)
 s.bag[1]=1
 assert.equal(A.pet(d,s,0),false)
 assert.equal(s.bag[1],1)
 assert.ok(A.pet(d,s,1));assert.ok(A.pet(d,s,2))
 assert.equal(d.catBond,3)
 for(s.day=2;s.day<6;s.day++)assert.ok(A.pet(d,s,1))
 assert.equal(d.catBond,7)
 assert.equal(A.pet(d,s,4),false)
})
