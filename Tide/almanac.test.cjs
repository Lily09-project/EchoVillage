const {test}=require('node:test'),assert=require('node:assert/strict')
const A=require('./arch.js'),T=require('./rules.js'),H=require('./home.js'),M=require('./almanac.js')
const parse=x=>A.read(JSON.stringify(x),T,H)
test('v5 migration preserves revision and rejects partial or forged records',()=>{
 const old={version:5,arch:A.start(H),base:T.start(),rev:31}
 for(const name of ['almanac','fields','reef','tales','village','journey','estate','orchard','story','fair','galley','kin'])delete old.arch[name]
 const next=parse(old)
 assert.deepEqual(next.base,old.base)
 assert.equal(next.rev,31)
 assert.equal(next.version,A.format)
 assert.equal(parse({...old,version:6}),null)
 assert.equal(parse({...next,version:5}),null)
 assert.deepEqual(next.arch.home,old.arch.home)
 assert.deepEqual(parse(next),next)
 for(const name of ['almanac','fields','reef','tales','village','journey','estate','orchard','story','fair','galley','kin']){
  const broken=structuredClone(next)
  delete broken.arch[name]
  assert.equal(parse(broken),null)
 }
 next.arch.almanac.stamps[2]=1
 assert.equal(parse(next),null)
})
test('all 60 doors have walkable approaches, unique stamps and valid bit bounds',()=>{
 const d=M.start()
 for(let i=0;i<12;i++){
  assert.equal(M.points(i).length,5)
  for(const [j,[x,y]] of M.points(i).entries()){
   assert.ok(M.canWalk(i,x,y+14))
   assert.equal(M.canWalk(i,x,y-1),false)
   assert.ok(M.mark(d,i,j))
   assert.equal(M.mark(d,i,j),false)
  }
  assert.equal(d.stamps[i],31)
 }
 assert.ok(M.valid(d))
 for(const args of [[0,5],[12,0],[-1,2],[1,1.3]])assert.equal(M.mark(d,...args),false)
 d.stamps[0]=32
 assert.equal(M.valid(d),false)
})
test('1120 days of integrated round trips retain all previous stamps',()=>{
 let state={version:A.format,arch:A.start(H),base:T.start(),rev:0}
 for(let i=0;i<12;i++)A.visit(state.arch,i)
 for(let day=1;day<=1120;day++){
  state.base.day=day
  state.rev++
  if(day<=60)M.mark(state.arch.almanac,Math.floor((day-1)/5),(day-1)%5)
  const restored=parse(state)
  assert.deepEqual(restored,state)
  state=restored
 }
 assert.deepEqual(state.arch.almanac.stamps,Array(12).fill(31))
})

test('daily light changes at each energy level and keeps festival lighting',()=>{
 const colors=Array.from({length:7},(_,energy)=>M.light({energy,end:-1}))
 assert.deepEqual(colors.map(([time])=>time),['入夜','黃昏','暮光','午後','正午','上午','晨光'])
 assert.equal(new Set(colors.map(([,tint])=>tint)).size,7)
 assert.deepEqual(M.light({energy:6,end:0}),['祭夜','#2020559c'])
})

test('twelve coastlines have distinct landmarks and routes around blocked terrain',()=>{
 assert.equal(new Set(M.biomes.map(b=>b.landmark)).size,12)
 assert.equal(new Set(M.biomes.map(b=>b.shore.join(','))).size,12)
 for(let i=0;i<12;i++){
  const [,u,v]=M.biomes[i].feature
  assert.equal(M.trail(i,720,435,u,v),null)
  assert.equal(M.trail(i,720,435,0,0),null)
  assert.equal(M.trail(i,0,0,720,435),null)
  for(const [a,b] of M.points(i)){
   let point=M.trail(i,720,435,a,b+14)
   assert.ok(point)
   while(point[2]){
    assert.ok(M.canWalk(i,point[0],point[1]))
    point=point[2]
   }
   assert.deepEqual(point,[a,b+14])
  }
 }
})
