const test=require('node:test')
const assert=require('node:assert/strict')
const T=require('./rules.js'),A=require('./arch.js'),Home=require('./home.js'),C=require('./courier.js')
const fresh=()=>({a:A.start(Home),s:T.start()})
const read=({a,s})=>A.read(JSON.stringify({version:8,rev:1,base:s,arch:a}),T,Home)
const play=(g,...steps)=>{for(const [op,i] of steps){assert.ok(op==='sleep'?T.act(g.s,'sleep'):C.act(g.a,g.s,op,i),op);assert.ok(read(g),op+' saves')}return g}

test('rescue first arrives late, then the wet envelope clears it up',()=>{
 const g=play(fresh(),['take'],['pick'],['rescue'],['deliver'])
 assert.equal(g.s.energy,5)
 assert.equal(C.rumor(g.a.courier,1,g.s.day),'','nobody can talk about it before the next day')
 assert.equal(C.act(g.a,g.s,'read'),false)
 play(g,['sleep'],['read'])
 assert.equal(g.a.home.coins,80)
 assert.equal(C.act(g.a,g.s,'read'),false,'one reward')
 const before=C.rumor(g.a.courier,2,g.s.day)
 play(g,['mend'])
 assert.notEqual(C.rumor(g.a.courier,2,g.s.day),before)
 assert.equal(C.step(g.a.courier,g.s.day),'done')
 assert.equal(C.record(g.a.courier).length,5)
})
test('delivery first can return the same evening or make amends later',()=>{
 const kind=fresh();kind.s.bag[2]=1
 play(kind,['take'],['pick'],['deliver'],['return'],['sleep'],['read'])
 assert.equal(C.branch(kind.a.courier),1)
 assert.equal(C.step(kind.a.courier,2),'done')
 assert.equal(C.act(kind.a,kind.s,'mend',0),false)
 for(const item of [0,1]){
  const g=play(fresh(),['take'],['pick'],['deliver'],['sleep'])
  assert.equal(C.act(g.a,g.s,'return'),false,'the evening has passed')
  play(g,['read'])
  assert.equal(C.act(g.a,g.s,'mend',item),false,'needs something to bring')
  g.s.bread=1;g.s.bag[2]=1
  play(g,['mend',item])
  assert.deepEqual([g.s.bread,g.s.bag[2]],item?[1,0]:[0,1])
 }
 const texts=[0,1,2].map(i=>C.replies[i])
 assert.equal(new Set(texts).size,3)
})
test('refused steps change nothing',()=>{
 const g=play(fresh(),['take'],['pick'])
 g.s.energy=0
 const before=structuredClone(g)
 for(const [op,i] of [['rescue'],['take'],['read'],['mend',0],['find',5],['find',-1],['find',1.5],['nope']])assert.equal(C.act(g.a,g.s,op,i),false,op)
 assert.deepEqual(g,before)
 g.s.end=1
 assert.equal(C.act(g.a,g.s,'deliver'),false)
})
test('hidden places pay once each',()=>{
 const g=fresh()
 for(let i=0;i<5;i++){assert.ok(C.act(g.a,g.s,'find',i));assert.equal(C.act(g.a,g.s,'find',i),false)}
 assert.equal(g.a.home.coins,110)
})
test('older version 8 files gain the story, forged records are refused',()=>{
 const g=fresh();delete g.a.courier
 const next=read(g)
 assert.deepEqual(next.arch.courier,C.start())
 const bad=[{taken:2},{picked:1},{taken:1,choice:0},{taken:1,picked:1,choice:0},{taken:1,picked:1,choice:1,sent:1,read:1},{finds:32},{finds:-1},{extra:1},
  {taken:1,picked:1,choice:1,sent:1,helped:1,mended:1},{choice:2},{taken:NaN}]
 for(const patch of bad){
  const h=fresh();Object.assign(h.a.courier,patch)
  assert.equal(read(h),null,JSON.stringify(patch))
 }
 for(const value of [null,[],1,'x']){const h=fresh();h.a.courier=value;assert.equal(read(h),null)}
})
test('every reachable story state keeps a way forward',()=>{
 const seen=new Set(),queue=[play(fresh(),['take'])]
 const ops=[['pick'],['rescue'],['deliver'],['return'],['read'],['mend',0],['mend',1],['sleep']]
 let ends=0
 while(queue.length){
  const g=queue.pop(),id=JSON.stringify([g.a.courier,g.s.day])
  if(seen.has(id)||g.s.day>5)continue
  seen.add(id);g.s.energy=6;g.s.bag=[2,2,2];g.s.bread=2
  const now=C.step(g.a.courier,g.s.day)
  if(now==='done'){ends++;continue}
  if(now!=='ask')assert.ok(C.goal(g.a.courier,g.s.day)?.[0],now)
  let moves=0
  for(const [op,i] of ops){
   const n=structuredClone(g)
   if(op==='sleep'?T.act(n.s,'sleep'):C.act(n.a,n.s,op,i)){moves+=op!=='sleep';assert.ok(read(n));queue.push(n)}
  }
  assert.ok(moves||now==='wait',now)
 }
 assert.ok(ends>6)
})
