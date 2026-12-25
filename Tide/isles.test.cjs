'use strict'
const test=require('node:test'),assert=require('node:assert')
const Isles=require('./isles.js'),Journey=require('./journey.js'),Arch=require('./arch.js')
const traveller=()=>({arch:{isles:Isles.start(),home:{coins:0}},base:{day:3,end:-1}})
test('24 islets have their own name and place, clear of the ports and each other',()=>{
 assert.equal(Isles.list.length,24)
 assert.equal(new Set(Isles.names).size,24)
 Isles.list.forEach(([,x,y],i)=>{
  assert.ok(x>40&&x<2790&&y>40&&y<1540)
  for(const [a,b] of Journey.sites)assert.ok(Math.hypot(a-x,b-y)>100,Isles.names[i])
  Isles.list.slice(i+1).forEach(([name,a,b])=>assert.ok(Math.hypot(a-x,b-y)>66,Isles.names[i]+' '+name))
 })
})
test('every landmark can be walked to from its dock',()=>{
 for(let i=0;i<24;i++){
  const land=Isles.land(i)
  assert.ok(Isles.route(land,...land.dock,land.mark[0],land.mark[1]+1).length>1,Isles.names[i])
 }
})
test('an islet pays once and forged records are refused',()=>{
 const {arch,base}=traveller()
 assert.ok(Isles.act(arch,base,4,1))
 assert.equal(arch.home.coins,12)
 assert.ok(!Isles.act(arch,base,4,0))
 assert.equal(arch.home.coins,12)
 assert.ok(Isles.valid(arch.isles,3))
 assert.ok(!Isles.valid(arch.isles,2))
 assert.ok(!Isles.valid({...arch.isles,extra:1},3))
 assert.ok(!Isles.valid({picks:Array(23).fill(-1),days:Array(24).fill(0)},3))
})
