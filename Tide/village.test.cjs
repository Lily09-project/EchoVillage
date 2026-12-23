'use strict'
const assert=require('node:assert/strict')
const V=require('./village.js')
const fresh=()=>({village:V.start(),home:{coins:2000},fields:{stock:Array(39).fill(100)}})
const a=fresh()
const doIt=(...args)=>assert.ok(V.act(a,...args),JSON.stringify(args))
assert.ok(V.valid(a.village,1))
for(const change of [
 v=>v.day=3,v=>v.xp[0]=501,v=>v.shops[1].staff=0,v=>delete v.folk[1],
 v=>v.bank=5,v=>v.votes.push(1),v=>v.built=1,v=>v.folk[0].gift=null
]){
 const v=V.start()
 change(v)
 assert.equal(V.valid(v,1),false)
}
const original=structuredClone(a)
assert.equal(V.save(a,1,()=>false,'buy'),false)
assert.deepEqual(a,original)
doIt(1,'buy')
const forged=structuredClone(a.village)
Object.assign(forged.shops[0],{visited:9,sold:9,guest:0,gross:162})
forged.xp[0]=18
forged.bank=162
assert.equal(V.valid(forged,1),false)
assert.equal(V.valid(forged,2),false) // persisted day still 1
doIt(1,'load')
const before=structuredClone(a)
assert.equal(V.save(a,1,()=>false,'return'),false)
assert.throws(()=>V.save(a,1,()=>{throw Error('disk')},'return'))
assert.deepEqual(a,before)
assert.equal(V.act(a,1,'load',0,4),false)
doIt(1,'return')
assert.deepEqual(a.fields.stock,original.fields.stock)
for(let i=0;i<10;i++){
 if(i)doIt(1,'buy',i)
 doIt(1,'price',i,0)
 for(let j=0;j<12;j++)doIt(1,'load',i,i)
 assert.equal(V.act(a,1,'load',i,i),false)
}
const cold=V.offer(a.village,0,0,1)
doIt(1,'talk')
doIt(1,'give',0,4)
assert.equal(V.act(a,1,'talk'),false)
assert.equal(V.act(a,1,'give'),false)
doIt(1,'promise',0,2)
assert.equal(V.offer(a.village,0,0,1),cold+1)
assert.equal(V.act(a,1,'promise',0,1),false)
doIt(1,'hire')
assert.equal(V.act(a,1,'hire',1,0),false)
assert.equal(V.visitors(a.village,0,1).length,4)
const saved=structuredClone(a)
const unqualified=structuredClone(a.village)
unqualified.shops[0].staff=1
assert.equal(V.valid(unqualified,1),false)
assert.equal(V.save(a,2,()=>false,'sync'),false)
assert.deepEqual(a,saved)
doIt(2,'sync')
assert.equal(a.village.shops[0].sold,4)
assert.equal(a.village.shops[0].staff,-1)
assert.equal(a.home.coins,saved.home.coins)
const once=structuredClone(a)
doIt(2,'sync')
assert.deepEqual(a,once)
doIt(2,'vote',0,1)
doIt(2,'collect')
assert.equal(a.home.coins,saved.home.coins+once.village.bank)
assert.equal(V.act(a,2,'collect'),false)
for(let i=0;i<4;i++)doIt(2,'build')
assert.equal(V.act(a,2,'build'),false)
for(let day=3;day<=11200;day++){
 doIt(day,'sync')
 if(day<=10){
  for(let j=0;j<24;j++){
   doIt(day,'talk',j)
   doIt(day,'give',j,(j*7+4)%39)
   if(!a.village.folk[j].promise)doIt(day,'promise',j,1)
  }
 }
 if(day===10)doIt(day,'vote',0,0)
 if(day===100)doIt(day,'vote',0,1)
 if(day<=300){
  const i=day%10
  a.fields.stock[i]+=12
  for(let k=0;k<12;k++)doIt(day,'load',i,i)
 }
 if(day%112===0){
  a.village=JSON.parse(JSON.stringify(a.village))
  assert.ok(V.valid(a.village,day))
 }
}
assert.deepEqual(a.village.votes,[1,0,1])
assert.equal(a.village.xp[0],500)
assert.equal(a.village.xp[14],500)
assert.equal(a.village.shops.reduce((x,t)=>x+t.sold,0),120+298*12)
doIt(11200,'load',1,38)
doIt(1e9,'sync')
assert.equal(a.village.shops[1].count,0)
a.home.coins=1e12
assert.equal(V.act(a,1e9,'collect'),false)
assert.ok(a.village.bank>0)
console.log('Village: rollback, shop ledger, 100 years (11200 days), social memory and maximum day passed')
