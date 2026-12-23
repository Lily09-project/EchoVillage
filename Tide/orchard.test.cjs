'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const O=require('./orchard.js')
const start=()=>({home:{coins:10000},orchard:O.start()})
function reject(a,...args){
 const before=structuredClone(a)
 assert.equal(O.act(a,...args),false)
 assert.deepEqual(a,before)
}
test('all varieties grow, sell and process with distinct names',()=>{
 assert.equal(new Set(O.names).size,44+20+50+12)
 for(let i=0;i<114;i++){
  const a=start()
  if(i>=64&&(i-64)%5>=3)a.orchard.hybrids[2*Math.floor((i-64)/5)+(i-64)%5-3]=true
  assert.ok(O.act(a,1,'irrigate'))
  assert.ok(O.act(a,1,'plant',19,i))
  reject(a,1,'plant',19,i)
  reject(a,O.days(i),'harvest',19)
  const day=1+O.days(i)
  assert.ok(O.act(a,day,'harvest',19))
  assert.equal(Boolean(a.orchard.plots[19]),i>=44&&i<64)
  assert.ok(O.act(a,day,'process',i*3+2))
  reject(a,day,'sell',i*3+2)
 }
})
test('dry spells pause growth and lower quality, irrigation never backdates',()=>{
 const a=start()
 assert.ok(O.act(a,1,'plant',0,44))
 reject(a,1,'water',0)
 assert.ok(O.act(a,10,'water',0))
 assert.ok(O.act(a,19,'irrigate'))
 reject(a,19,'harvest',0)
 assert.ok(O.act(a,30,'harvest',0))
 assert.equal(a.orchard.stock[132],2)
 reject(a,30,'harvest',0)
 assert.ok(O.act(a,30,'clear',0))
})
test('pink seed needs adjacent blooming red and white flowers, no row wrap',()=>{
 const a=start()
 reject(a,1,'plant',0,67)
 for(const [k,id] of [[4,64],[5,65],[9,65]])assert.ok(O.act(a,1,'plant',k,id))
 assert.ok(O.act(a,1,'irrigate'))
 reject(a,1,'cross',4,9)
 reject(a,9,'cross',4,5)
 assert.ok(O.act(a,9,'cross',4,9))
 assert.ok(O.act(a,9,'plant',0,67))
})
test('animals require adoption, once per day',()=>{
 const a=start()
 for(let i=0;i<12;i++){
  reject(a,1,'feed',i)
  assert.ok(O.act(a,1,'adopt',i))
  assert.ok(O.act(a,1,'feed',i))
  reject(a,1,'feed',i)
  assert.ok(O.act(a,1,'sell',(114+i)*3))
 }
})
test('reject invalid dates, corrupted or full inventory, capped coins and failed writes',()=>{
 const a=start()
 reject(a,1e9,'plant',0,0)
 reject(a,0,'irrigate')
 reject(a,1,'plant',20,0)
 reject(a,1,'plant',0,114)
 for(const commit of [()=>false,()=>{throw Error()}]){
  const old=a.orchard
  assert.equal(O.save(a,1,commit,'plant',0,0),false)
  assert.equal(a.orchard,old)
  assert.equal(a.home.coins,10000)
 }
 assert.ok(O.act(a,1,'irrigate'))
 assert.ok(O.act(a,1,'plant',0,0))
 a.orchard.stock[2]=1e9
 reject(a,10,'harvest',0)
 a.home.coins=1e12
 reject(a,10,'sell',2)
 a.orchard.stock[2]=NaN
 assert.equal(O.valid(a.orchard,1),false)
})

test('locked flowers and impossible animal products cannot be sold or processed',()=>{
 for(const [key,care,count] of [[201,-1,100],[206,-1,2],[342,-1,1],[342,0,1],[344,-1,100],[343,1,1],[344,1,1],[342,1,2]]){
  const a=start()
  a.orchard.care[0]=care
  a.orchard.stock[key]=count
  assert.equal(O.valid(a.orchard,1),false,'stock '+key+' care '+care)
  reject(a,1,'sell',key)
  reject(a,1,'process',key)
 }
 const a=start()
 assert.ok(O.act(a,1,'adopt',0))
 assert.ok(O.act(a,1,'feed',0))
 assert.ok(O.act(a,2,'feed',0))
 assert.equal(a.orchard.stock[342],2)
 assert.ok(O.valid(a.orchard,2))
})
