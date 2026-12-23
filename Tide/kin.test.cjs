const {test}=require('node:test'),assert=require('node:assert/strict')
const K=require('./kin')
test('24 adult companions, five distinct dates and a mutually exclusive partner',()=>{
 assert.equal(K.cast.length,24)
 let d=K.start()
 for(let i=0;i<24;i++){
  assert.equal(K.cast[i].length,8)
  assert.ok(+K.cast[i][1]>=18)
  for(let day=1;day<=5;day++){
   if(i===0)assert.equal(K.act(d,day,'date',i),null)
   d=K.act(d,Math.max(5*i+day,day),'talk',i)
   assert.ok(d)
   assert.equal(K.act(d,5*i+day,'talk',i),null)
  }
 }
 d=K.act(d,121,'date',0)
 assert.equal(K.act(d,121,'date',1),null)
 assert.equal(K.act(d,121,'marry',1),null)
 d=K.act(d,121,'marry',0)
 assert.ok(d)
 for(let i=0;i<12;i++){
  d=K.act(d,121+i,'travel',i)
  assert.ok(d)
  assert.equal(K.act(d,150,'travel',i),null)
 }
 assert.equal(K.valid(d,131),false)
 assert.equal(K.valid({...d,wedding:0},150),false)
})
test('malformed companions and travel history fail closed',()=>{
 const d=K.start()
 for(const patch of [{friends:[]},{wedding:3},{partner:2},{travel:[[0,1]]},{partner:24},{extra:4}])
  assert.equal(K.valid({...d,...patch},4),false)
})
