'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const R=require('./reef.js')
test('all specimens, companions, outfits and badges reachable via ordinary exploration',()=>{
 const sizes=[80,40,50,30,24,60,48]
 assert.deepEqual(R.catalog.map(r=>new Set(r).size),sizes)
 let d=R.start(),coins=60
 function run(op,i){
  const result=R.act(d,coins,7,op,i)
  assert.ok(result,op+' '+i)
  d=result.data;coins=result.coins
 }
 for(let x=0;x<4;x++){
  if(x)run('move',x)
  for(const row of [[1,2,6],[0,5],[3,4]]){
   for(const k of row){
    for(let j=x;j<sizes[k];j+=4)run('find',k)
    assert.equal(R.act(d,coins,7,'find',k),null)
   }
   if(d.y<2)run('down')
  }
  run('up')
 }
 for(let i=0;i<3;i++)run('upgrade')
 for(let i=0;i<30;i++){run('move',i%2);run('down');run('up')}
 for(let i=0;i<150;i++)run('dress',i)
 for(let i=0;i<12;i++)run('pet',i)
 assert.equal(new Set(R.badges(d)).size,150)
 assert.ok(R.valid(JSON.parse(JSON.stringify(d)),7))
 assert.ok(!R.valid(d,6))
})
test('oxygen is optional and surfacing preserves data',()=>{
 let d=R.start()
 assert.ok(!d.limit)
 d=R.act(d,0,1,'oxygen').data
 d=R.act(d,0,1,'down').data
 d=R.act(d,0,1,'find',0).data
 for(let i=0;i<12&&d.y;i++)d=R.act(d,0,1,'move',1-d.x).data
 assert.equal(d.y,0)
 assert.equal(d.air,6)
 assert.equal(d.book[0][0],1)
})
test('reject malformed imports and illegal purchases, depth and outfit',()=>{
 const d=R.start()
 for(const patch of [{x:4},{air:0},{limit:1},{xp:Array(12)},{pet:0},{dress:0},{book:[]}]){
  assert.ok(!R.valid({...d,...patch}))
 }
 for(const op of ['upgrade','dress','find','pet','up'])assert.equal(R.act(d,0,1,op,0),null)
 assert.equal(R.act(d,40,1,'upgrade').coins,0)
 assert.deepEqual(d,R.start())
})
test('failed persistence rolls back both coins and journal',()=>{
 const ctx={arch:{reef:R.start(),home:{coins:60}},s:{day:1},commitVoyage:()=>false,
  panel:(t,b,c)=>{ctx.choices=c},document:{getElementById:()=>({prepend(){},querySelector:()=>({dataset:{}})}),
  createElement:()=>({style:{},setAttribute(){},getContext:()=>({fillRect(){},strokeRect(){},fillText(){},createLinearGradient:()=>({addColorStop(){}})})})}}
 require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('./reef.js'),'utf8')+'\nReef.open()',ctx)
 ctx.choices[0][1]()
 assert.deepEqual(ctx.arch,{reef:R.start(),home:{coins:60}})
})
