const test=require('node:test'),assert=require('node:assert/strict')
const A=require('./arch.js'),T=require('./rules.js'),H=require('./home.js'),C=require('./cove.js')
function setup(){
 const a=A.start(H),s=T.start()
 return {a,s,go:(...args)=>C.act(a,s,...args),read:(version=A.format)=>A.read(JSON.stringify({arch:a,base:s,rev:3,version}),T,H)}
}
test('old yards migrate intact and records cannot claim unvisited coves',()=>{
 const {a,read}=setup()
 delete a.cove
 assert.equal(read(),null)
 assert.deepEqual(read(17).arch,{...a,cove:C.start()})
 for(const patch of [{found:2},{mail:1},{days:[1,0,0]},{found:-1},{found:1,branch:[1,0,0],days:[1,0,0],mail:1},{week:2},{unexpected:true}]){
  a.cove={...C.start(),...patch};assert.equal(read(),null)
 }
})
test('each passage requires its own stamp, correct puzzle and one reward',()=>{
 const {a,s,go,read}=setup()
 for(let i=0;i<12;i++){
  const solution=C.key(s.day,i)
  assert.equal(new Set(solution).size,3)
  if(i)assert.ok(!go('solve',i,solution))
  assert.ok(A.visit(a,i))
  assert.ok(!go('solve',i,[0,0,0]));assert.ok(!go('solve',i,solution.slice(1)))
  assert.ok(go('solve',i,solution));assert.ok(!go('solve',i,solution))
  assert.ok(read())
 }
 assert.equal(a.home.coins,192);assert.equal(a.cove.found,4095)
})
test('branches survive a reload and delayed gifts are paid once',()=>{
 for(const k of [1,2]){
  const {a,s,go,read}=setup()
  assert.ok(!go('reply',0,k))
  assert.ok(go('solve',0,C.key(1,0)));assert.ok(go('reply',0,k));assert.ok(!go('reply',0,3-k))
  assert.ok(!go('letter',0));s.day++;s.friends[0]=3
  assert.ok(go('letter',0));assert.ok(!go('letter',0))
  assert.equal(a.home.coins,84)
  assert.equal(read().arch.cove.branch[0],k)
 }
})

test('daily goals must coincide, week changes restore eligibility, festival bonus cannot repeat',()=>{
 const {a,s,go}=setup()
 const ready=()=>{a.dailyLife.day=a.allotment.cast=a.allotment.pick=s.day;a.dailyLife.progress=1}
 assert.ok(!go('weekly'))
 s.day=7;ready();assert.ok(go('weekly'));assert.ok(!go('weekly'))
 s.day=8;assert.ok(!go('weekly'));ready();assert.ok(go('weekly'))
 for(const day of [22,50,78,106]){
  s.day=day;ready();assert.ok(go('weekly'));assert.ok(!go('weekly'))
  assert.equal(C.payout(day-1),15);assert.equal(C.payout(day),24)
 }
 assert.equal(a.home.coins,60+30+96)
 s.day=113;ready();a.home.coins=1e12
 assert.ok(!go('weekly'));assert.equal(a.cove.week,16)
})
