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
 for(const patch of [{version:A.format+1},{arch:null},{rev:-1},{base:{...s,energy:7}},{arch:{...data.arch,home:{}}},{arch:{...data.arch,stories:[-1]}}])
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

test('v8 import uses the same UTF-8 byte limit as online backup',()=>{

 const d=parse(JSON.stringify(Tide.start()))
 const text=JSON.stringify({...d,note:'港'})
 const limit=text.padEnd(text.length+262144-Buffer.byteLength(text))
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
test('112 days of redirected shipments survive saves, refunds and duplicate arrivals',()=>{
 let data=parse(JSON.stringify(Tide.start()))
 for(let i=0;i<12;i++)A.visit(data.arch,i)
 for(let day=1;day<=112;day++){
  const {arch:d,base:s}=data
  s.day=day
  const item=day%3
  s.bag[item]=2
  assert.ok(A.freight(d,s,'load',item))
  assert.equal(s.bag[item],0)
  assert.equal(A.freight(d,s,'redirect',1),false)
  assert.ok(A.freight(d,s,'redirect',7))
  data=parse(JSON.stringify(data))
  assert.ok(data)
  const a=data.arch,b=data.base
  assert.equal(A.freight(a,b,'deliver',6),false)
  if(day%2){
   assert.ok(A.freight(a,b,'cancel'))
   assert.equal(b.bag[item],2)
  }else assert.equal(A.freight(a,b,'deliver',7),24)
  assert.equal(A.freight(a,b,'deliver',7),false)
  assert.equal(A.freight(a,b,'cancel'),false)
 }
})
test('migration follows game seasons even after years away',()=>{
 for(const day of [1,28,29,56,57,84,85,112,113,999999999]){
  const j=Math.floor((day-1)/28)%4
  assert.deepEqual(A.migration(day),[[8,9,3],[2,3,1],[4,7,6],[8,11,3]][j])
 }
 assert.equal(A.migration(0),null)
})
test('policy history rejects conflicting, duplicate or out-of-order votes',()=>{
 const data=parse(JSON.stringify(Tide.start()))
 for(let i=0;i<12;i++)A.visit(data.arch,i)
 data.base.day=31
 A.vote(data.arch,1,0,0)
 A.vote(data.arch,30,0,1)
 assert.ok(parse(JSON.stringify(data)))
 for(const entry of [[31,0,1],[2,1,0],[31,2,1]]){
  data.arch.history.push(entry)
  assert.equal(parse(JSON.stringify(data)),null)
  data.arch.history.pop()
 }
 data.arch.policy[0]=0
 assert.equal(parse(JSON.stringify(data)),null)
})
test('full browser slots offer an independent import slot without overwriting',()=>{
 const store=new Map([['echo.selected','3'],['echo.tide.1','{}'],['echo.tide.2','{"version":6}'],['echo.tide.3','{}']])
 const context={localStorage:{getItem:k=>store.get(k)??null},location:{protocol:'file:'},Arch:A,Tide,Home:home,panel:(title,body,choices)=>context.choices=choices}
 require('node:vm').runInNewContext(require('node:fs').readFileSync(__dirname+'/storage.js','utf8')+';slots({base:Tide.start(),arch:Arch.start(Home)})',context)
 assert.equal(context.choices.length,1)
 assert.match(context.choices[0][0],/槽 4/)
 assert.equal(store.size,4)
})
test('full wallet defers freight until a complete payment fits',()=>{
 const d=A.start(home),s=Tide.start()
 d.home.coins=1e12-23;d.cargo=[0,6,2]
 assert.equal(A.freight(d,s,'deliver',6),false)
 assert.deepEqual(d.cargo,[0,6,2])
 d.home.coins--
 assert.equal(A.freight(d,s,'deliver',6),24)
})
test('the server image holds every module the server loads',()=>{
 const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..')
 const listed=new Set(fs.readFileSync(path.join(root,'server/Dockerfile'),'utf8').split('\n').filter(l=>l.startsWith('COPY')).flatMap(l=>l.match(/\S+\.(?:c?js|html)/g)))
 const need=new Set(['server/harbor.cjs'])
 for(const file of need){
  assert.ok(listed.has(file),file+' is missing from server/Dockerfile')
  for(const [,name] of fs.readFileSync(path.join(root,file),'utf8').matchAll(/require\('(\.[^']+)'\)/g))
   need.add(path.posix.join(path.posix.dirname(file),name))
 }
 assert.ok(need.has('Tide/isles.js')&&need.has('Tide/happenings.js'))
})
test('version 8 saves are read, and new saves carry a version the first 8.0 release refuses',()=>{
 const A=require('./arch.js'),T=require('./rules.js'),H=require('./home.js')
 const old={version:8,rev:4,base:T.start(),arch:A.start(H)}
 delete old.arch.isles;delete old.arch.happenings
 const next=A.read(JSON.stringify(old),T,H)
 assert.ok(next.version>8&&next.arch.isles&&next.arch.happenings)
 assert.deepEqual(A.read(JSON.stringify(next),T,H),next)
})
