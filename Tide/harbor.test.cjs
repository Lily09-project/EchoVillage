const test=require('node:test')
const assert=require('node:assert/strict')
const H=require('./harbor.js')
test('every door can be reached from the square and back without walking through water or walls',()=>{
 assert.equal(H.size,256)
 assert.ok(H.places.length>=16)
 for(const [name,x,y] of H.places){
  assert.equal(H.walk(x,y-2),false,name)
  for(const [a,b,u,v] of [[128,130,x,y],[x,y,128,130]]){
   const path=H.route(a,b,u,v)
   assert.ok(path.length,name)
   let last=[a,b]
   for(const [m,n] of path){
    assert.ok(H.walk(m,n))
    assert.equal(Math.abs(last[0]-m)+Math.abs(last[1]-n),1)
    last=[m,n]
   }
   assert.deepEqual(last,[u,v])
  }
 }
})
test('river is fordable only on bridges and invalid travel is rejected',()=>{
 assert.ok(H.walk(128,135))
 assert.equal(H.walk(131,135),false)
 for(const y of [60,130,184])assert.ok(H.walk(H.river(y),y))
 for(const [x,y] of [[H.river(90),90],[0,0],[-1,120],[256,128],[120,NaN],[3.2,50],[128,255]]){
  assert.equal(H.walk(x,y),false)
  assert.deepEqual(H.route(128,130,x,y),[])
 }
})

test('residents have distinct accessible stops in every shift, including rain',()=>{
 const T=require('./tales.js')
 for(let day=1;day<=7;day++)for(let period=0;period<3;period++){
  const stops=H.roster(day,period)
  assert.equal(stops.length,6)
  assert.equal(new Set(stops.map(p=>p.x+256*p.y)).size,6)
  for(const p of stops){
   assert.ok(H.walk(p.x,p.y),p.name+' '+day+' '+period)
   assert.ok(H.places.every(([,x,y])=>Math.hypot(x-p.x,y-p.y)>=3))
   if(!p.kin)assert.equal(p.job,T.schedule(p.id,day)[period])
  }
 }
 assert.equal(H.roster(1,1)[0].job,'市集')
 assert.equal(H.roster(2,1)[0].job,'工坊')
})

test('editor rejects invalid layouts, duplicate sites and blocked spawns',()=>{
 const L=require('../tools/harbor-layout.js')
 const layout=L.start(H)
 assert.equal(L.error(H,layout),'')
 for(const point of [[0,0],[128,130],[162,114],[NaN,0],[133,131],[H.river(90),90]]){
  const rows=structuredClone(layout)
  rows[0]=[rows[0][0],...point]
  assert.ok(L.error(H,rows))
 }
 for(const invalid of [null,{},[],layout.slice(1)])assert.ok(L.error(H,invalid))
 layout[0]=[layout[0][0],80,80]
 assert.equal(L.error(H,layout),'')
 const weekend={...H,roster:(day,period)=>day===7&&period===2?
  [{x:80,y:80,name:'週末商人'}]:H.roster(day,period)}
 assert.match(L.error(weekend,layout),/週末商人/)
})

test('letter editor protects story gates and embeds markup as literal text',()=>{
 const {original,compile}=require('../tools/edit-letters.cjs')
 const copy=structuredClone(original)
 copy[0].title='潮風'
 copy[0].body='</script><b>紙船</b>'
 const html=compile(copy)
 assert.ok(html.includes('潮風'))
 assert.equal(html.includes(copy[0].body),false)
 for(const invalid of [null,[],copy.slice(1),copy.slice().reverse()])assert.throws(()=>compile(invalid))
 for(const change of [{goal:'跳關'},{body:''},{id:3},{title:'風'.repeat(33)},{script:1}]){
  const rows=structuredClone(copy)
  Object.assign(rows[0],change)
  assert.throws(()=>compile(rows))
 }
})
