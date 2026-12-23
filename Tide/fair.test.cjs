'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const Fair=require('./fair.js')
const routes=[
 '01210','0','00100','0010','000','0121','0001222','000','010101','00213','02345','000011','0000200000002000002','31','12110200002','14'
]
for(const [id,route] of routes.entries())test('festival '+id,()=>{
 const game=Fair.play(id,()=>0)
 assert.equal(game.score,0)
 for(const [j,i] of [...route].entries()){
  assert.equal(game.score,0)
  game.step(+i,({3:2000,4:2000,7:1200}[id]||0)+j*([3,4].includes(id)?3000:1600))
 }
 assert.equal(game.score,100)
 game.step(0,0)
 assert.equal(game.score,100)
})
test('timing, clues and errors',()=>{
 const g=Fair.play(7)
 for(const t of [0,1200,1210,2800])g.step(0,t)
 assert.equal(g.score,0)
 g.step(0,4400);assert.equal(g.score,0)
 g.step(0,6000);assert.equal(g.score,90)
 const egg=Fair.play(1,()=>0.95)
 egg.step(0);assert.match(egg.view().prompt,/右下/)
 egg.step(8);assert.equal(egg.score,90)
})
test('validate before mutation',()=>{
 for(const d of [0,NaN,1e9+1,1.2])assert.equal(Fair.valid(Fair.start(),d),false)
 for(const f of [null,{}, {...Fair.start(),claimed:0},{...Fair.start(),best:Array(16)},{...Fair.start(),extra:true},
  {claimed:1,best:Array(16).fill(100)},{claimed:-1,best:Array(16).fill(101)}])assert.equal(Fair.valid(f,7),false)
})
test('practice, prize, replay and new year',()=>{
 const a={home:{coins:0},fair:Fair.start()}
 const save=()=>true
 assert.equal(Fair.record(a,1,1,90,save),0)
 for(let w=0;w<=16;w++){
  const id=w%16
  assert.equal(Fair.record(a,w*7+1,id,40,save),20)
  assert.equal(Fair.record(a,w*7+7,id,100,save),0)
  assert.equal(a.fair.best[id],100)
  assert.equal(a.home.coins,(w+1)*20)
  assert.ok(Fair.valid(JSON.parse(JSON.stringify(a.fair)),w*7+7))
 }
})
test('rollback for declined and throwing saves, plus coin cap',()=>{
 const old=Fair.start(),a={home:{coins:8},fair:old}
 for(const save of [()=>false,()=>{throw Error()}]){
  assert.equal(Fair.record(a,1,0,100,save),false)
  assert.equal(a.fair,old);assert.equal(a.home.coins,8)
 }
 a.home.coins=1e12
 assert.equal(Fair.record(a,1,0,100,()=>true),false)
 assert.equal(a.fair,old)
})

test('scores are earned in increments of ten, zero means unplayed',()=>{
 for(let score=0;score<=100;score++){
  const f=Fair.start()
  f.best[0]=score
  assert.equal(Fair.valid(f,1),score%10===0)
  const a={fair:Fair.start(),home:{coins:0}}
  const ok=score>0&&score%10===0
  assert.equal(Fair.record(a,1,0,score,()=>true),ok?20:false)
  assert.equal(a.home.coins,ok?20:0)
  if(!ok)assert.deepEqual(a.fair,Fair.start())
 }
})
test('drum prompt and strike window agree across beat boundaries',()=>{
 for(const [t,hit] of [[1099.9,false],[1100,true],[1100.9,true],[1599.9,true],[1600,false],[2700,true]]){
  const g=Fair.play(7)
  assert.equal(g.view().clock(t)==='敲！',hit)
  g.step(0,t)
  assert.equal(g.errors,hit?0:1)
 }
})
