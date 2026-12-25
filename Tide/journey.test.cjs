'use strict'
const {test}=require('node:test'),assert=require('node:assert/strict')
const J=require('./journey'),A=require('./arch'),T=require('./rules'),H=require('./home')
const read=data=>A.read(JSON.stringify(data),T,H)
test('v6 upgrades keep old values and reject incomplete v7',()=>{
 const old={version:6,rev:137,base:T.start(),arch:A.start(H)}
 for(const key of ['village','journey','estate','orchard','story','fair','galley','kin'])delete old.arch[key]
 old.arch.home.coins=812
 const next=read(old)
 assert.equal(next.version,A.format);assert.equal(next.rev,137)
 assert.equal(next.arch.home.coins,812)
 assert.deepEqual(next.arch.fields,old.arch.fields)
 assert.equal(read({...old,version:7}),null)
 assert.equal(read({...next,version:6}),null)
 assert.equal(read({...next,version:A.format+1}),null)
})
test('every floor admits a path visiting crystals in order, no duplicate payouts',()=>{
 let data=J.start()
 assert.equal(J.cave(0),null);assert.equal(J.cave(201),null)
 for(let k=1;k<=200;k++){
  const {cells,gems}=J.cave(k),reachable=new Set([61])
  for(const n of reachable)for(const step of [-15,15,-1,1])if(cells.has(n+step))reachable.add(n+step)
  assert.equal(reachable.size,cells.size)
  assert.equal(new Set(gems).size,3)
  assert.ok([...gems,73].every(n=>reachable.has(n)))
  data=J.apply(data,'mine',k,1)
  assert.equal(J.apply(data,'mine',k,1),null)
 }
 assert.equal(data.ore,600);assert.equal(J.apply(data,'mine',201,1),null)
 for(let n=0;n<4;n++)data=J.apply(data,'rig',0,1)
 assert.equal(data.ore,570);assert.equal(J.apply(data,'rig',0,1),null)
})
test('relic requires chart, rejects bad dates, missing entries and forged input',()=>{
 let data=J.start()
 assert.equal(J.apply(data,'relic',[2,1],1),null)
 for(let n=0;n<12;n++){
  data=J.apply(data,'chart',n,n+1)
  data=J.apply(data,'relic',[n,n%2],n+1)
  assert.equal(J.apply(data,'relic',[n,1],n+1),null)
 }
 assert.equal(J.valid(data,11),false)
 assert.equal(J.valid({...data,log:data.log.slice(1)},12),false)
 for(const bad of [{name:'<script>'},{zoom:4},{birthday:0},{birthday:113},{fish:1},{name:''}])
  assert.equal(J.apply(data,'style',bad,12),null)
 assert.equal(J.apply(data,'style',{birthday:112,name:'潮汐'},12).name,'潮汐')
})
test('10k deterministic commands with complete save restoration',()=>{
 let sample={version:A.format,rev:0,base:T.start(),arch:A.start(H)}
 let seed=17,caught=0
 for(let i=0;i<10000;i++){
  seed=seed*16807%2147483647
  const n=seed%8,old=sample.arch.journey
  sample.base.day=1+Math.floor(i/6)
  const next=n<4?J.apply(old,'catch',0,sample.base.day):J.apply(old,'style',{coat:n},sample.base.day)
  if(n<4)caught++
  sample.arch.journey=next
  sample.rev++
  const restored=read(sample)
  assert.deepEqual(restored,sample)
  assert.equal(restored.arch.journey.fish,caught)
  sample=restored
 }
})

test('v7 last floor migrates intact, v8 adds deep paths, rejects forged old progress',()=>{
 const prior={version:7,rev:23,base:T.start(),arch:A.start(H)}
 prior.arch.journey.floor=100
 prior.arch.journey.ore=300
 const next=read(prior)
 assert.deepEqual(next,{...prior,version:A.format})
 next.arch.journey=J.apply(next.arch.journey,'mine',101,1)
 assert.deepEqual(read(next),next)
 assert.equal(read({...next,version:7}),null)
 for(let level=101;level<=200;level++){
  const {cells,gems,seal}=J.cave(level)
  assert.ok(cells.has(seal)&&!gems.includes(seal)&&![61,73].includes(seal))
  assert.equal(J.unlocked(level,3,false),false)
  assert.equal(J.unlocked(level,2,true),false)
  assert.equal(J.unlocked(level,3,true),true)
 }
})

test('each buried relay starts locked and has a reachable inscription',()=>{
 const rooms=new Set(),stones=new Set(),patterns=new Set()
 for(let i=-1;i<=220;i++){
  const site=J.relay(i)
  if(i<20||i>200||i%20){assert.equal(site,null);continue}
  rooms.add(site.room);stones.add(site.stone);patterns.add(site.target.join(''))
  assert.equal(site.drums.length,3)
  site.target.forEach((glyph,j)=>{
   assert.ok([0,1,2].includes(glyph))
   const start=site.drums[j]
   assert.ok([(start+1)%3,(start+2)%3].includes(glyph))
  })
 }
 assert.deepEqual([rooms.size,stones.size,patterns.size],[10,10,10])
})
