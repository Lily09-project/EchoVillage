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
test('automatic detail resists single stalls, ignores tab suspensions and recovers slowly',()=>{
 const sample=B.governor()
 const run=(dt,n)=>Array.from({length:n},()=>sample(dt)).at(-1)
 assert.equal(run(44,12),false)
 assert.equal(sample(5000),false)
 assert.equal(run(36,30),true)
 assert.equal(run(16,60),true)
 assert.equal(run(16,120),false)
 assert.equal(run(25,200),false)
})
test('low sun reverses cast direction and night removes sun shadows',()=>{
 const shadow=energy=>{const p=[];B.cast((...r)=>p.push(r),60,50,10,energy);return p}
 assert.deepEqual(shadow(0),[])
 assert.ok(shadow(6).at(-1)[0]<shadow(3).at(-1)[0])
 assert.ok(shadow(1).at(-1)[0]>shadow(3).at(-1)[0])
})
test('chimney and door react independently to wind and approach',()=>{
 const draw=(distance,still,time,low=false)=>{
  const p=[]
  B.facade((...row)=>p.push(row),50,90,{distance,still,time,low,wind:1})
  return p
 }
 assert.notDeepEqual(draw(1,true,0),draw(4,true,0))
 assert.deepEqual(draw(1,true,0),draw(1,true,2))
 assert.notDeepEqual(draw(4,false,0),draw(4,false,2))
 assert.deepEqual(draw(4,false,0,true),[])
})
test('rainbow is still under reduced motion and storm does not flash the whole frame',()=>{
 const sky={sky:'晴朗',season:1,rainbow:true,still:true}
 assert.ok(scene(sky).length>60)
 const painted=new Set()
 for(const [x,y,w,h] of scene(sky))for(let row=y;row<y+h;row++)painted.add(row)
 assert.equal(painted.size,Math.max(...painted)-Math.min(...painted)+1)
 assert.deepEqual(scene(sky),scene({...sky,time:67}))
 assert.deepEqual(scene({...sky,rainbow:false}),[])
 const storm=scene({storm:true,time:0})
 assert.ok(storm.length>scene({time:0}).length)
 assert.deepEqual(scene({storm:true,still:true}),scene({still:true}))
 assert.deepEqual(scene({storm:true,low:true}),scene({low:true}))
})

test('the cached wet-sand edge paints only the sea-facing sides and stays in its tile',()=>{
 const draw=(mask,seed)=>{
  const pixels=[]
  B.wrack((...p)=>pixels.push(p),64,80,mask,seed)
  return pixels
 }
 assert.deepEqual(draw(0,15),[])
 assert.deepEqual(draw(4,1).map(p=>p.slice(0,4)),[[64,94,16,2],[65,93,8,1]])
 assert.equal(draw(2,15).length,5)
 for(let seed=0;seed<397;seed++)for(const [x,y,w,h] of draw(15,seed)){
  assert.ok(x>=64&&y>=80&&x+w<=80&&y+h<=96)
 }
})

test('only roofs between the player and camera fade',()=>{
 assert.equal(B.behind(0,-1,false),true)
 for(const [x,y] of [[2,-1],[-2,-1],[0,-.4],[0,1],[0,-3.5]])assert.equal(B.behind(x,y,false),false)
 assert.equal(B.behind(0,-4,true),true)
 assert.equal(B.behind(0,-5,true),false)
})
test('butterflies and leaves use a bounded number of pixels even on wide displays',()=>{
 for(const season of [0,1,2]){
  const pixels=[]
  B.flutter((...row)=>pixels.push(row),3840,2160,500,season)
  assert.equal(pixels.length,season===2?16:24)
  assert.ok(pixels.every(p=>p.slice(0,4).every(Number.isFinite)))
 }
})

test('sky bands distinguish morning and dusk; rain stops at frozen eaves',()=>{
 const sample=(method,...args)=>{const pixels=[];B[method]((...p)=>pixels.push(p),...args);return pixels}
 assert.notDeepEqual(sample('veil',320,200,6,'晴朗',0),sample('veil',320,200,1,'晴朗',0))
 assert.equal(sample('eaves',50,60,'陣雨',0,3,false,false).length,0)
 assert.equal(sample('eaves',50,60,'陣雨',0,0,false,false).length,4)
 assert.equal(sample('eaves',50,60,'晴朗',0,1,true,true).length,21)
})
