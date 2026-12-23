const test=require('node:test'),assert=require('node:assert/strict')
const E=require('./estate.js')
test('all three storeys have an unobstructed landing and independent saves',()=>{
 const a=E.start(),b=E.start()
 assert.equal(a.length,3)
 assert.ok(E.valid(a,1,[0]))
 for(const f of [null,{},[[],[]],a.slice(1),[a[0].slice(1),a[1]]])assert.equal(E.valid(f,1),false)
 for(const t of [-1,310,NaN,'1',1.2,null,undefined]){
  a[1][0]=t
  assert.equal(E.valid(a,1),false)
 }
 delete a[1][0]
 assert.equal(E.valid(a,1),false)
 assert.ok(E.valid(b,1))
 b[0][54]=2
 assert.equal(E.valid(b,1),false)
})
test('edit, move unique furnishings across floors, undo/redo and branch',()=>{
 const h=E.editor(E.start(),[0,299])
 assert.equal(h.paint(0,54,2),false)
 assert.equal(h.paint(0,108,1),false)
 assert.equal(h.paint(0,1,11),false)
 assert.equal(h.paint(3,1,309),false)
 assert.equal(h.paint(2,54,309),false)
 assert.ok(h.paint(2,1,309))
 assert.ok(h.paint(0,1,309))
 assert.equal(h.value()[2][1],1)
 assert.ok(h.paint(1,1,309))
 assert.equal(h.value()[0][1],1)
 assert.ok(h.undo())
 assert.equal(h.value()[0][1],309)
 assert.ok(h.redo())
 assert.ok(h.undo())
 assert.ok(h.paint(0,1,2))
 assert.equal(h.redo(),false)
 const a=h.value()
 a[0][0]=10
 assert.equal(E.valid(a,1,[]),false)
 a[1][2]=10
 assert.equal(E.valid(a,1,[0]),false)
})
test('steps cannot wrap, cross walls, ponds or furniture, doors allow entry',()=>{
 const a=E.start()[0]
 for(const t of [2,3,5,6,7,10,309]){
  a[1]=t
  assert.equal(E.step(a,0,1,0),0)
 }
 a[1]=4
 assert.equal(E.step(a,0,1,0),1)
 assert.equal(E.step(a,11,1,0),11)
 assert.equal(E.step(a,0,0,-1),0)
})
test('failed commits restore original reference',()=>{
 const a={fields:{owned:[0]},estate:E.start()},old=a.estate,next=E.start()
 next[0][0]=1
 for(const commit of [()=>false,()=>{throw Error('quota')}]){
  assert.equal(E.save(a,next,1,commit),false)
  assert.equal(a.estate,old)
 }
 assert.ok(E.save(a,next,1,()=>true))
 assert.equal(a.estate,next)
})
