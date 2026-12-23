const {test}=require('node:test'), assert=require('node:assert/strict')
const G=require('./galley'),A=require('./arch'),H=require('./home'),O=require('./orchard')
test('140 distinct dishes consume both harvests, give one daily payout and roll back errors',()=>{
 const a=A.start(H)
 assert.equal(new Set(G.recipes.map(r=>r[0])).size,140)
 for(const [id,[name,i,j]] of G.recipes.entries()){
  assert.ok(O.names[i]&&j>=0&&j<39,name)
  const k=3*i+(i>=114?0:2)
  if(i>=114)a.orchard.care[i-114]=7
  a.orchard.stock[k]=2;a.fields.stock[j]=2
  const prev=structuredClone(a)
  for(const commit of [()=>false,()=>{throw Error('full')}]){
   assert.equal(G.cook(a,7,id,commit),false)
   assert.deepEqual(a,prev)
  }
  assert.ok(G.cook(a,7,id,()=>true))
  assert.equal(a.home.coins,prev.home.coins+24+k%3*4+(id%7===0?8:0))
  assert.equal(a.orchard.stock[k],1);assert.equal(a.fields.stock[j],1)
  assert.equal(G.cook(a,7,id,()=>true),false)
  assert.ok(G.cook(a,8,id,()=>true))
  a.galley[id]=7
 }
 assert.equal(G.valid(a.galley,6),false)
 assert.equal(G.cook(a,8,140,()=>true),false)
 assert.equal(G.cook(a,8,0,()=>true),false)
})
