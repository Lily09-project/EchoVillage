const test=require('node:test')
const assert=require('node:assert/strict')
// Drawing helpers are shared page globals.
Object.assign(globalThis,{sin:Math.sin,cos:Math.cos,floor:Math.floor,abs:Math.abs})
const M=require('./motion.js')
test('every work act and photo pose has a picture at every moment',()=>{
 const names=[...Object.keys(M.acts),...M.poses.map(r=>r[1]).filter(Boolean)]
 for(const name of names)for(let t=0;t<=1;t+=.05){
  const p=M.pose(name,t,t*3)
  assert.ok(p&&Number.isFinite(p.bob),name)
  if(p.arms)assert.ok(p.arms.length===2&&p.arms.every(Number.isFinite),name)
 }
 assert.equal(M.pose('',0,0),null)
})
test('acts are short, land their blows in order and use known bursts',()=>{
 for(const [name,a] of Object.entries(M.acts)){
  assert.ok(a.length>=0&&a.length<=3200,name)
  assert.deepEqual(a.hits,[...a.hits].sort((x,y)=>x-y));assert.ok(a.hits.every(h=>h>0&&h<1),name)
  if(a.burst)assert.ok(M.bursts[a.burst],name)
 }
})
test('particles fade out and never pile up',()=>{
 for(let i=0;i<60;i++)M.burst('chip',0,0,20)
 assert.ok(M.motes.length<=160)
 for(let i=0;i<60;i++)M.drift(.05)
 assert.equal(M.motes.length,0)
 M.burst('nothing',0,0);assert.equal(M.motes.length,0)
})
test('thought bubbles are five by five pictures',()=>{
 for(const [name,art] of Object.entries(M.icons))assert.ok(art.split('/').length===5&&art.split('/').every(r=>r.length===5),name)
})
