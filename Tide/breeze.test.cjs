const test=require('node:test')
const assert=require('node:assert/strict')
const B=require('./breeze.js')
function scene(options={}){
 const pixels=[]
 B.air((...p)=>pixels.push(p),{w:540,h:330,sky:'陣雨',season:0,time:3,still:false,low:false,...options})
 return pixels
}
test('calm weather keeps fog and precipitation without motion',()=>{
 for(const sky of ['海霧','陣雨','東風','西風']){
  const frame=scene({sky,still:true})
  assert.ok(frame.length)
  assert.deepEqual(frame,scene({sky,still:true,time:98}))
  assert.notDeepEqual(scene({sky}),scene({sky,time:98}))
 }
})
test('winter snow replaces rain and budget mode caps detail',()=>{
 const snow=scene({season:3})
 assert.ok(snow.some(p=>p[4]==='#fffdf2'))
 assert.ok(!snow.some(p=>p[4]==='#ceeeffb0'))
 assert.ok(scene({low:true}).length<scene().length)
 assert.ok(scene({w:8192,h:4096}).length<=400)
 for(const row of scene({w:1,h:1,time:1e6}))assert.ok(row.slice(0,4).every(Number.isInteger))
})
test('only water tiles adjacent to land get a tide edge',()=>{
 const water=(x,y)=>x<=0
 assert.equal(B.coast(-2,0,water),0)
 assert.equal(B.coast(0,0,water),2)
 assert.equal(B.coast(1,0,water),0)
 assert.equal(B.coast(0,0,(x,y)=>!x&&!y),15)
})
