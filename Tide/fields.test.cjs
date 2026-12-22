'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const F=require('./fields.js')
const start=()=>({fields:F.start(),home:{coins:100000}})
function reject(a,...args){
 const old=structuredClone(a)
 assert.equal(F.act(a,...args),false)
 assert.deepEqual(a,old)
}
test('manual watering pauses for missed days; canal applies from installation only',()=>{
 const a=start()
 assert.ok(F.act(a,1,'plant',0,35))
 reject(a,1,'water',0)
 reject(a,20,'harvest',0)
 assert.ok(F.act(a,20,'canal'))
 reject(a,20,'canal')
 reject(a,21,'harvest',0)
 assert.ok(F.act(a,22,'harvest',0))
 assert.equal(a.fields.stock[35],2)
 reject(a,22,'harvest',0)
})
test('all 36 seeds reach harvest, all 60 dishes consume real ingredients and pay once',()=>{
 const a=start()
 assert.equal(new Set(F.crops).size,36)
 for(let i=0;i<36;i++){
  assert.ok(F.act(a,1,'plant',0,i))
  for(let day=2;day<=1+i%3;day++)assert.ok(F.act(a,day,'water',0))
  assert.ok(F.act(a,2+i%3,'harvest',0))
  assert.equal(a.fields.stock[i],i<9?3:2)
 }
 assert.equal(new Set(F.recipes.map(r=>r.name)).size,60)
 F.recipes.forEach((r,i)=>{
  a.fields.stock.fill(0)
  for(const g of r.need.slice(1))a.fields.stock[g]++
  reject(a,4,'cook',i)
  a.fields.stock[r.need[0]]++
  const before=a.home.coins
  assert.ok(F.act(a,4,'cook',i))
  assert.ok(a.home.coins>before&&a.fields.stock.every(n=>n===0))
  reject(a,4,'cook',i)
 })
 assert.ok(a.fields.cooked.every(Boolean))
})
test('animal care resets on game day only, selling respects coin cap',()=>{
 const a=start()
 for(let i=0;i<3;i++){
  reject(a,1,'feed',i)
  assert.ok(F.act(a,1,'adopt',i))
  reject(a,1,'adopt',i)
  assert.ok(F.act(a,1,'feed',i))
  a.fields=JSON.parse(JSON.stringify(a.fields))
  reject(a,1,'feed',i)
 }
 for(let i=0;i<3;i++){
  assert.ok(F.act(a,2,'feed',i))
  assert.equal(a.fields.stock[i+36],2)
  assert.ok(F.act(a,2,'sell',36+i))
 }
 a.home.coins=1e12
 reject(a,2,'sell',36)
 a.home.coins=0
 reject(a,3,'feed',0)
 reject(a,3,'plant',0,0)
})
test('all 300 furnishings can be owned, placed and removed without duplication',()=>{
 const a=start()
 assert.equal(new Set(F.icons).size,60)
 assert.equal(new Set(Array.from({length:300},(_,i)=>F.label(i))).size,300)
 reject(a,1,'place',1,0)
 for(let id=0;id<300;id++){
  if(id)assert.ok(F.act(a,1,'buy',id))
  reject(a,1,'buy',id)
  assert.ok(F.act(a,1,'place',id,0))
  assert.ok(F.act(a,1,'rotate',id))
  assert.ok(F.act(a,1,'place',id,23))
  assert.deepEqual(a.fields.room,[[id,23,1]])
  assert.ok(F.act(a,1,'store',id))
 }
 assert.ok(F.act(a,1,'place',0,0))
 reject(a,1,'place',1,0)
 reject(a,1,'place',1,4)
 for(let i=1;i<=5;i++){
  assert.ok(F.act(a,1,'expand'))
  assert.ok(F.act(a,1,'place',i,23+i*11))
 }
 reject(a,1,'expand')
 assert.ok(F.act(a,1,'wall',2)&&F.act(a,1,'floor',3))
 assert.ok(F.valid(JSON.parse(JSON.stringify(a.fields)),1))
})
test('invalid dates, repeated furniture, bad amounts and malformed containers are refused',()=>{
 for(const patch of [{care:[1,1,2]},{plots:[[35,2,0],null,null,null,null,null]},
  {room:[[0,0,4]]},{owned:[0,0]},{stock:Array(39).fill(-1)},{cooked:new Array(60)},
  {floor:5},{wall:5},{level:6},{unknown:true},{plots:null}]){
  assert.equal(F.valid({...F.start(),...patch},1),false)
 }
})
test('write failure restores wallet and garden together',()=>{
 global.arch=start();global.s={day:1,end:-1};global.commitVoyage=()=>false
 try{
  assert.match(F.save('plant',0,0),/失敗/)
  assert.deepEqual(global.arch,start())
 }finally{delete global.arch;delete global.s;delete global.commitVoyage}
})
