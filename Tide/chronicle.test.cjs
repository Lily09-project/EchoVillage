'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const C=require('./chronicle.js'),A=require('./arch.js'),H=require('./home.js'),N=require('./annals.js'),T=require('./townsfolk.js')
function world(day=1){
 const a=A.start(H),s={day,end:-1,energy:6,bag:[10,10,10],bread:1,built:[false,false,false]}
 a.chronicle=C.start()
 N.wake(a,s)
 assert.ok(C.wake(a,s))
 return {a,s}
}
function tomorrow(a,s,day=s.day+1){
 s.day=day;s.energy=6
 assert.ok(N.wake(a,s));assert.ok(C.wake(a,s))
 assert.ok(C.valid(JSON.parse(JSON.stringify(a.chronicle)),day))
}
function reject(a,s,...args){
 const old=structuredClone({a,s})
 assert.equal(C.act(a,s,...args),false);assert.deepEqual({a,s},old)
}
test('one hundred unique memories, rotating visits, birthday and shared ties survive the next morning',()=>{
 const {a,s}=world(),i=C.guest(1),j=T.next(i)
 assert.equal(new Set(T.people.map((p,n)=>C.life[n])).size,100)
 assert.equal(new Set(T.people.map((p,n)=>C.birthday(n))).size,100)
 assert.equal(new Set(Array.from({length:100},(_,k)=>C.guest(k+1))).size,100)
 const raw=JSON.stringify(a.chronicle)
 C.wake(a,s);assert.equal(JSON.stringify(a.chronicle),raw)
 reject(a,s,'visit',j)
 assert.ok(C.act(a,s,'visit',i));reject(a,s,'visit',i)
 assert.ok(a.townsfolk.heart[i]&&a.townsfolk.heart[j]&&a.townsfolk.ties[i])
 assert.ok(C.act(a,s,'birthday',0));reject(a,s,'birthday',0)
 assert.ok(C.act(a,s,'party'));reject(a,s,'party')
 tomorrow(a,s)
 assert.ok(C.profile(a,s.day,i).memory)
 assert.ok(C.profile(a,s.day,j).rumour)
 assert.ok(T.valid(a.townsfolk,s.day))
})
test('votes require one ballot per season, storms suspend shipping until repaired',()=>{
 const {a,s}=world()
 reject(a,s,'vote',3)
 assert.ok(C.act(a,s,'vote',1));reject(a,s,'vote',0)
 assert.equal(a.chronicle.routes.reduce((x,y)=>x+y),1)
 assert.ok(C.act(a,s,'ship'));reject(a,s,'ship')
 tomorrow(a,s,43)
 assert.ok(a.chronicle.damage);reject(a,s,'ship')
 while(a.chronicle.damage)assert.ok(C.act(a,s,'repair'))
 assert.ok(C.act(a,s,'ship'))
 assert.ok(C.wake(a,s));assert.equal(a.chronicle.damage,0)
})
test('the thirteenth beacon spans years, branches and leaves the town playable',()=>{
 for(let route=0;route<3;route++){
  const {a,s}=world()
  reject(a,s,'chapter',9)
  for(const [k,r] of C.story.entries()){
   if(r.day>s.day){reject(a,s,'chapter',route);tomorrow(a,s,r.day)}
   assert.ok(C.act(a,s,'chapter',route),'chapter '+k)
  }
  reject(a,s,'chapter',0)
  assert.equal(C.ending(a.chronicle),route)
  assert.ok(C.act(a,s,'visit',C.guest(s.day)))
  assert.equal(s.end,-1)
 }
})
test('weekly sale, four seasonal contests and multi-turn tavern and sports games pay once',()=>{
 const {a,s}=world(7)
 assert.ok(C.act(a,s,'market',1));reject(a,s,'market',1)
 for(let k=0;k<4;k++){
  tomorrow(a,s,k*28+28)
  for(let i=0;i<3;i++)assert.ok(C.act(a,s,'festival',i))
  reject(a,s,'festival',0)
  for(let g=0;g<3;g++){
   reject(a,s,'play',g,3)
   for(let i=0;i<3;i++){
    assert.ok(C.act(a,s,'play',g,i))
    a.chronicle=JSON.parse(JSON.stringify(a.chronicle))
   }
   reject(a,s,'play',g,0)
  }
 }
 tomorrow(a,s)
 assert.equal(a.chronicle.years.length,1)
 assert.equal(a.chronicle.years[0][1],4)
 assert.ok(C.wake(a,s));assert.equal(a.chronicle.years.length,1)
})
test('invalid save data and rejected actions cannot partly spend or reward',()=>{
 const {a,s}=world()
 for(const patch of [{last:2},{routes:[-1,0,0]},{book:[[1,4]]},{book:[[1,0],[1,1]]},{wallet:[1]},{years:[[1,4]]},{extra:0},{games:[null,null,null]}])
  assert.equal(C.valid({...a.chronicle,...patch},1),false)
 for(const op of ['market','festival','repair','ship','unknown'])reject(a,s,op,0)
 s.energy=0;reject(a,s,'visit',C.guest(1))
})
test('full archive round trip preserves a mid-turn game, rejects a fabricated ledger and migrates missing data',()=>{
 const R=require('./rules.js'),s=R.start(),a=A.start(H)
 const read=()=>A.read(JSON.stringify({version:A.format,rev:3,arch:a,base:s}),R,H)
 delete a.chronicle
 a.chronicle=read().arch.chronicle
 assert.deepEqual(a.chronicle,C.start())
 assert.ok(C.act(a,s,'play',0,1))
 assert.ok(C.act(a,s,'visit',0))
 assert.deepEqual(read().arch.chronicle,a.chronicle)
 a.chronicle.games[0].push(1)
 assert.equal(read(),null)
})
test('all shifts and needs change actual outcomes, help has a daily limit and costs one energy',()=>{
 const {a,s}=world()
 for(let i=0;i<100;i++){
  const p=C.profile(a,s.day,i)
  assert.equal(p.schedule.length,3)
  assert.equal(p.off,!p.schedule.includes(p.job+'值班'))
 }
 const i=8
 a.chronicle.wallet[i]=0
 const p=C.profile(a,s.day,i),before=s.energy
 assert.equal(p.need,'想吃點東西')
 assert.ok(C.act(a,s,'help',i,0))
 assert.equal(C.profile(a,s.day,i).mood,'安心')
 assert.equal(a.townsfolk.heart[i],2)
 assert.equal(s.energy,before-1)
 reject(a,s,'help',i,0)
 tomorrow(a,s)
 assert.ok(C.act(a,s,'help',i,1))
})
test('more than thirty years retain bounded records, one disaster per year, and a readable legislature',()=>{
 const {a,s}=world()
 for(let k=0;k<130;k++){
  if(k)tomorrow(a,s,k*28+1)
  assert.ok(C.act(a,s,'vote',k%3))
  if(k%4===1){
   tomorrow(a,s,k*28+15)
   assert.ok(a.chronicle.damage)
   while(a.chronicle.damage)assert.ok(C.act(a,s,'repair'))
   assert.ok(C.wake(a,s));assert.equal(a.chronicle.damage,0)
  }
 }
 assert.equal(a.chronicle.years.length,30)
 assert.equal(a.chronicle.votes.length,16)
 assert.equal(a.chronicle.routes.reduce((n,x)=>n+x),130)
})
test('season exhibition rewards bouquets, timed shells, balanced harvest and mirrored snow lanterns',()=>{
 const same=[0,0,0],rainbow=[0,1,2],mirror=[0,1,0]
 assert.ok(C.points(28,3,rainbow)>C.points(28,3,same))
 assert.ok(C.points(84,3,rainbow)>C.points(84,3,same))
 assert.ok(C.points(112,3,mirror)>C.points(112,3,rainbow))
 assert.ok(C.points(56,3,C.pattern(56))>C.points(56,3,C.pattern(56).map(x=>(x+1)%3)))
})
test('a sea heir brings larger deliveries, a farm heir improves sales and a scholar sways voters',()=>{
 const {a,s}=world(7)
 assert.ok(C.act(a,s,'vote',0))
 const b=structuredClone(a),bs=structuredClone(s)
 b.heir.line=[[0,[],0],[0,[],1],[0,[],2]]
 assert.ok(C.act(a,s,'ship'));assert.ok(C.act(b,bs,'ship'))
 assert.equal(b.home.coins-a.home.coins,4)
 assert.ok(C.act(a,s,'market',0));assert.ok(C.act(b,bs,'market',0))
 assert.equal(b.home.coins-a.home.coins,5)
 assert.ok(C.ballot(b,7,0)[0]>C.ballot(a,7,0)[0])
})
test('the election ledger, season limits, dated memories and reconstruction stay mutually consistent',()=>{
 const {a,s}=world()
 C.act(a,s,'vote',0)
 const d=a.chronicle
 for(const patch of [
  {score:[1,0,0]},{score:[0,1,0]},{score:[0,0,4]},{birthday:0,damage:3},
  {repairs:1},{votes:[[1,0,0,100,1]]},{routes:[0,0,0]},{memory:d.memory.map((v,k)=>k?0:1)}
 ])assert.equal(C.valid({...d,...patch},1),false,JSON.stringify(patch))
})
test('all five sheets render with saved progress in all seasons and the annual reel can play',()=>{
 const vm=require('node:vm'),fs=require('node:fs')
 const {a,s}=world(),empty=()=>({setAttribute(){}}),paint=(p,w,h,f)=>f()
 let reel=null,buttons=new Map()
 const sheet={open:({paint:render,tab})=>{
  const sh={tab,row:empty,el:empty,state:{},body:{},canvas:paint,card:(p,n,t,f)=>f(),button:(p,label,fn)=>{buttons.set(label,fn);return {}},every:(ms,fn)=>{reel=fn}}
  render(sh)
 },ink:(canvas,fn)=>fn()}
 const ctx=vm.createContext({Sheet:sheet,Townsfolk:{...T,draw:empty},Annals:N,Homestead:require('./homestead.js'),arch:a,s,shift:()=>1,box:empty,oval:empty})
 vm.runInContext(fs.readFileSync(require.resolve('./chronicle.js'),'utf8'),ctx)
 for(const day of [28,56,84,112,113]){
  tomorrow(a,s,day)
  C.act(a,s,'chapter',1)
  for(let x=0;x<3;x++)C.act(a,s,'festival',x)
  for(let tab=0;tab<5;tab++)vm.runInContext('Chronicle.open('+tab+')',ctx)
  vm.runInContext('Chronicle.draw(2100,2050,240,130,1)',ctx)
 }
 buttons.get('播放回顧')()
 for(let j=0;j<80;j++)reel()
})
