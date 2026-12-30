'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const Life=require('./harborlife.js')
const Arch=require('./arch.js')
const Home=require('./home.js')
const Rules=require('./rules.js')
const Reserve=require('./reserve.js')

test('v14 progresses into the current format and preserves new records after reload',()=>{
 const base={...Rules.start(),day:3,friends:[2,0,0]}
 const arch=Arch.start(Home)
 delete arch.harborlife
 const load=(version,a)=>Arch.read(JSON.stringify({version,rev:8,base,arch:a}),Rules,Home)
 const migrated=load(14,arch)
 assert.equal(migrated.version,Arch.format)
 assert.deepEqual(migrated.arch.harborlife,Life.start())
 assert.equal(load(15,arch),null)
 assert.ok(Life.rule(migrated.arch,'b',3))
 assert.equal(Reserve.bin(migrated.arch,'b0'),3)
 assert.ok(Life.visit(migrated.arch,base))
 assert.equal(Life.visit(migrated.arch,base),false)
 const current=load(15,migrated.arch)
 assert.deepEqual(current.arch.harborlife,migrated.arch.harborlife)
 current.arch.harborlife.memory.push([4,0,1])
 assert.equal(load(15,current.arch),null)
})

test('routing rules reject unknown sources and permit resetting to the natural bin',()=>{
 const arch=Arch.start(Home)
 assert.equal(Life.rule(arch,'__proto__',3),false)
 assert.equal(Life.rule(arch,'b',4),false)
 assert.ok(Life.rule(arch,'b',3))
 assert.ok(Life.rule(arch,'b',2))
 assert.equal(Reserve.bin(arch,'b0'),2)
 assert.ok(Life.rule(arch,'b',-1))
 assert.equal(Reserve.bin(arch,'b0'),0)
 assert.ok(new Set(Array.from({length:28},(_,i)=>Life.story(i+1))).size>=4)
})

test('board enforces occupied cells and stops after a win',()=>{
 const initial=[1,1,0,2,2,0,0,0,0]
 assert.equal(Life.turn(initial,0,1),null)
 const won=Life.turn(initial,2,1)
 assert.equal(Life.winner(won),1)
 assert.equal(Life.turn(won,5,1),null)
 assert.equal(Life.winner(Life.turn([2,2,0,1,0,0,0,0,0],4,2)),2)
 assert.equal(Life.winner([1,2,1,1,2,2,2,1,1]),3)
 assert.deepEqual(initial,[1,1,0,2,2,0,0,0,0])
})
