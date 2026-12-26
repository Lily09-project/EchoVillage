const test=require('node:test')
const assert=require('node:assert/strict')
const C=require('./controls.js')
test('keys can be changed without losing or doubling an action',()=>{
 const d=C.start()
 assert.equal(C.bind(d,'use','F'),'')
 assert.equal(C.which(d,'f'),'use')
 assert.equal(C.which(d,'e'),'')
 for(const [a,k] of [['use','w'],['use','Escape'],['use','j'],['use',''],['fly','x'],['use',null],['use','arrowup']])assert.ok(C.bind(d,a,k),a+k)
 assert.equal(C.which(d,'f'),'use')
 assert.deepEqual(['arrowup','arrowleft',' '].map(k=>C.which(d,k)),['up','left','use'])
 assert.deepEqual(C.clean(JSON.parse(JSON.stringify(d))),d)
})
test('damaged preferences fall back to safe values',()=>{
 for(const raw of [null,1,'x',[],{keys:{up:'w'}},{keys:{...C.defaults,up:'s'}},{keys:{...C.defaults,use:'escape'}},{font:9,zoom:NaN,calm:'yes',stars:['b0','<b>',4]}]){
  const d=C.clean(raw)
  assert.deepEqual(d.keys,C.defaults)
  assert.deepEqual([d.font,d.zoom,d.calm],[1,1,false])
  assert.ok(d.stars.every(x=>x==='b0'))
 }
 const d=C.clean({font:1.3,zoom:2,lesson:true,quest:false})
 assert.deepEqual([d.font,d.zoom,d.lesson,d.quest],[1.3,2,true,false])
})

test('home farm favourites survive reload before a bulk deposit',()=>{
 assert.deepEqual(C.clean({stars:['h0','h71','h72','h0','h-1']}).stars,['h0','h71'])
})
