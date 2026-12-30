'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const Daily=require('./dailylife.js')
const Harbor=require('./harbor.js')
const Arch=require('./arch.js')
const Rules=require('./rules.js')
const Home=require('./home.js')
const world=()=>({a:Arch.start(Home),s:Rules.start()})
const read=(a,s,version=Arch.format)=>Arch.read(JSON.stringify({version,base:s,arch:a,rev:4}),Rules,Home)

test('9.2 imports intact and malformed current or future records are rejected',()=>{
 const {a,s}=world()
 delete a.dailyLife
 a.harborlife.rules.push(['b',3])
 assert.equal(read(a,s),null)
 const loaded=read(a,s,15)
 assert.equal(loaded.version,17)
 assert.deepEqual(loaded.arch.harborlife.rules,[['b',3]])
 assert.deepEqual(loaded.arch.dailyLife,Daily.start())
 for(const patch of [{day:2},{paid:1},{stray:0},{finds:8},{greeted:1},{finds:1}]){
  loaded.arch.dailyLife={...Daily.start(),...patch}
  assert.equal(read(loaded.arch,s),null)
 }
 assert.equal(read(world().a,s,Arch.format+1),null)
})

test('three daily goals rotate and only completed goals pay once across a reload',()=>{
 const {a,s}=world()
 assert.deepEqual(Daily.goals(1),[0,1,2])
 assert.deepEqual(Daily.goals(5),[4,0,1])
 assert.equal(Daily.claim(a,s,2),false)
 assert.equal(Daily.track(a,s,'bake'),false)
 assert.ok(Daily.track(a,s,'wood'))
 assert.equal(Daily.track(a,s,'wood'),false)
 assert.ok(Daily.claim(a,s,2))
 const next=read(a,s).arch
 assert.equal(next.home.coins,a.home.coins)
 assert.equal(Daily.claim(next,s,2),false)
 s.day++
 assert.equal(Daily.today(next,s.day).progress,0)
 assert.ok(Daily.track(next,s,'wood'))
 assert.ok(Daily.claim(next,s,2))
 assert.equal(Daily.claim(next,s,undefined),false)
})

test('only the chosen resident can greet and gift cannot be duplicated or overflow',()=>{
 const {a,s}=world()
 s.day=2
 const id=Daily.who(s.day,100),before=a.home.coins
 assert.equal(Daily.greet(a,s,(id+1)%100,100),false)
 a.home.coins=1e12
 assert.equal(Daily.greet(a,s,id,100),false)
 assert.equal(a.dailyLife.greeted,false)
 a.home.coins=before
 assert.ok(Daily.greet(a,s,id,100))
 assert.equal(a.home.coins,before+Daily.giftCoins)
 assert.equal(Daily.greet(read(a,s).arch,s,id,100),false)
 s.day=3
 assert.ok(Daily.greet(a,s,Daily.who(3,100),100))
 assert.equal(a.home.coins,before+Daily.giftCoins)
})

test('all shoreline variants appear in reachable, distinct sand cells and pay only once',()=>{
 const {a,s}=world()
 const cells=new Set()
 for(let day=1;day<=60;day++){
  s.day=day
  const finds=Harbor.beachStops(a,s)
  assert.deepEqual(finds,Harbor.beachStops(a,s))
  assert.deepEqual(finds.map(r=>r.id).sort(),[0,1,2])
  for(const {x,y} of finds){
   assert.equal(Harbor.kind(x,y),'sand')
   const key=x+':'+y
   if(!cells.has(key))assert.ok(Harbor.route(128,213,x,y).length,key)
   cells.add(key)
  }
 }
 assert.equal(cells.size,24)
 s.day=3
 assert.equal(Daily.collect(a,s,3),false)
 assert.ok(Daily.collect(a,s,1,2))
 const next=read(a,s).arch
 assert.equal(Daily.collect(next,s,1,2),false)
 assert.equal(Harbor.beachStops(next,s).some(r=>r.id===1),false)
 s.end=1
 assert.deepEqual(Harbor.beachStops(next,s),[])
 assert.equal(Daily.collect(next,s,0),false)
})

test('the bottle accepts only the matching stamp and saves a single reward',()=>{
 const clues=[0,1,2,0,1,2]
 for(const [offset,answer] of clues.entries()){
  const {a,s}=world()
  s.day=offset+1
  const before=a.home.coins
  for(const bad of [undefined,'0',-1,3,(answer+1)%3,(answer+2)%3]){
   assert.equal(Daily.collect(a,s,1,bad),false)
   assert.deepEqual(a.dailyLife,Daily.start())
   assert.equal(a.home.coins,before)
  }
  assert.ok(Daily.collect(a,s,1,answer))
  assert.equal(a.home.coins,before+1)
  const next=read(a,s).arch
  assert.equal(Daily.collect(next,s,1,answer),false)
  s.day+=6
  assert.ok(Daily.collect(next,s,1,answer))
  assert.equal(next.home.coins,before+2)
 }
})
