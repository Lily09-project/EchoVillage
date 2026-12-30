'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const A=require('./arch.js'),T=require('./rules.js'),H=require('./home.js'),Y=require('./allotment.js')
function setup(){
 const a=A.start(H),s=T.start()
 const act=(...args)=>Y.act(a,s,...args)
 const read=(version=A.format)=>A.read(JSON.stringify({arch:a,base:s,rev:1,version}),T,H)
 return {a,s,act,read}
}
test('v16 upgrades without changing other records and v17 rejects partial or future saves',()=>{
 const {a,read}=setup()
 delete a.allotment
 assert.deepEqual(read(16).arch,{...a,allotment:Y.start()})
 assert.equal(read(17),null)
 assert.equal(read(),null)
 a.allotment=Y.start()
 assert.equal(read(A.format+1),null)
 for(const patch of [{plot:[1,1]},{plot:[0,2]},{stock:[1]},{pet:2},{x:1},{decor:[[0,1,1],[1,1,1]]},{decor:[[3,1,2],[3,2,1]]}]){
  a.allotment={...Y.start(),...patch}
  assert.equal(read(),null)
 }
})
test('plants keep planting season across winter, no premature or double harvest',()=>{
 const {a,s,act}=setup()
 s.day=112
 assert.ok(act('plant'))
 assert.ok(!act('plant'))
 for(let i=0;i<3;i++){assert.equal(Y.stage(a.allotment.plot,s.day),i);assert.ok(!act('reap'));s.day++}
 assert.ok(act('reap'))
 assert.ok(!act('reap'))
 assert.equal(a.allotment.stock[3],2)
 assert.ok(!act('cook',3));assert.ok(act('pick'));assert.ok(!act('pick'))
 assert.ok(act('cook',3));assert.equal(a.allotment.meals,8)
 assert.equal(a.home.coins,72)
})
test('rare fish, pet and skill rewards are bounded and persistent',()=>{
 const {a,s,act,read}=setup()
 assert.ok(!act('pet'));a.home.cat=true;assert.ok(act('pet'));assert.ok(!act('pet'))
 assert.ok(act('cast'));assert.ok(!act('cast'))
 assert.deepEqual(read().arch.allotment,a.allotment)
 assert.ok(Y.rare(4,0));assert.ok(!Y.rare(1,0));assert.ok(Y.rare(1,1))
 s.day=4;assert.ok(act('cast'));assert.equal(a.allotment.angler,1)
})
test('preview and move retain ownership, collisions and invalid inputs are atomic',()=>{
 const {a,act,read}=setup()
 for(let i=0;i<4;i++)assert.ok(act('place',i,i,i))
 assert.ok(act('place',0,6,2));assert.equal(a.home.coins,28)
 const copy=structuredClone(a)
 for(const args of [['place',1,6],['place',-1,0],['place',1,8],['place',2,2,4],['path',3],['roof',NaN],['unknown']])assert.ok(!act(...args))
 assert.deepEqual(a,copy)
 for(const name of ['roof','path','rail'])assert.ok(act(name,1))
 assert.equal(Y.score(a.allotment),100)
 assert.deepEqual(read().arch.allotment,a.allotment)
})
