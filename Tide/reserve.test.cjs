'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const A=require('./arch'),H=require('./home'),T=require('./rules'),C=require('./calling'),S=require('./satchel')
const R=require('./reserve')
const read=(a,s,v=A.format)=>A.read(JSON.stringify({version:v,arch:a,base:s,rev:37}),T,H)
test('five existing ranks and fifty levels, daily practice reaches mastery for every profession',()=>{
 assert.equal(C.jobs.length,15)
 for(let i=0;i<15;i++){
  const a=A.start(H),s=T.start()
  assert.equal(C.level(0),1)
  assert.ok(C.act(a,s,'take',i))
  for(let j=1;j<=49;j++){
   s.day=j;s.energy=6
   assert.ok(C.act(a,s,'practice'))
   assert.equal(C.level(C.xp(a,i)),j+1)
   assert.equal(s.energy,5)
   assert.ok(!C.act(a,s,'practice'))
   assert.equal(s.energy,5)
  }
  assert.equal(C.wage(a,i),36)
  s.day++;assert.ok(!C.act(a,s,'practice'))
  assert.ok(read(a,s))
 }
 assert.equal(C.level(1e9),50)
 assert.equal(C.level(9),1)
 assert.equal(C.level(10),2)
})
test('practice cannot be repeated after changing jobs or reloading, or without energy',()=>{
 const a=A.start(H),s=T.start()
 assert.ok(C.act(a,s,'take',2))
 s.energy=0;assert.ok(!C.act(a,s,'practice'))
 s.energy=1;assert.ok(C.act(a,s,'practice'))
 assert.ok(C.act(a,s,'take',3))
 s.energy=3
 const save=read(a,s)
 assert.ok(!C.act(save.arch,save.base,'practice'))
 assert.equal(save.base.energy,3)
})
test('safe migrations and invalid storage records',()=>{
 const a=A.start(H),s=T.start()
 delete a.chest;delete a.study
 assert.equal(A.format,19)
 assert.equal(read(a,s,13),null)
 assert.equal(read(a,s),null)
 const d=read(a,s,12)
 assert.deepEqual(d.arch.chest,[])
 for(const chest of [[['b3',0]],[['b00',1]],[['h72',1]],[['f39',1]],[['o342',1]],[['b0',1],['b0',2]],[['__proto__',1]],[['b0',10000]],[['b2',1.5]]]){
  assert.equal(read({...d.arch,chest},s),null)
 }
 d.arch.study.days[0]=2
 assert.equal(read(d.arch,s),null)
})
test('move a basket through all stores without changing the wallet or losing goods',()=>{
 const a=A.start(H),s=T.start()
 s.bag=[3,2,1];s.bread=2;a.fields.stock[38]=3;a.orchard.stock[1]=2;a.homestead.store[71]=3
 const rows=S.items(a,s),basket=rows.map(r=>[r.id,r.count])
 const before=structuredClone([a,s])
 assert.ok(S.move(a,s,basket,false))
 assert.deepEqual(S.items(a,s),[])
 assert.ok(!S.sell(a,s,[['b0',1]]))
 const file=read(a,s)
 assert.ok(S.move(file.arch,file.base,basket,true))
 assert.deepEqual([file.arch,file.base],before)
})
test('reject invalid quantities, duplicate keys, over-capacity and partial moves atomically',()=>{
 const a=A.start(H),s=T.start();s.bag[0]=10000
 const raw=JSON.stringify([a,s])
 for(const bad of [[],[['b0',10000]],[['b0',1],['b2',1]],[['b0',1],['b0',1]],[['b0',-1]],[['b0',1.1]],[['b01',1]],[['b0',0]]]){
  assert.ok(!S.move(a,s,bad,false))
  assert.equal(JSON.stringify([a,s]),raw)
 }
 assert.ok(S.move(a,s,[['b0',9999]],false))
 assert.ok(!S.move(a,s,[['b0',1]],false))
 s.bag[0]=1e10
 assert.ok(!S.move(a,s,[['b0',1]],true))
 assert.deepEqual(a.chest,[['b0',9999]])
})
test('named compartments share capacity, never duplicate stock or accept markup',()=>{
 const a=A.start(H),s=T.start()
 s.bag=[6,2,2]
 assert.ok(R.move(a,s,[['b0',3]],false))
 assert.ok(R.rename(a,1,'備用糧'))
 assert.ok(!R.rename(a,1,'<b>'))
 assert.ok(!R.rename(a,2,'備用糧'))
 assert.ok(R.sort(a,'b0',1))
 assert.equal(R.bin(a,'b0'),1)
 assert.ok(!R.sort(a,'b1',1))
 assert.equal(read(a,s).arch.bins.names[1],'備用糧')
 assert.ok(R.move(a,s,[['b0',3]],true))
 assert.equal(R.bin(a,'b0'),0)
 assert.deepEqual(s.bag,[6,2,2])
 a.bins.tags=[['b1',3]]
 assert.equal(read(a,s),null)
})
