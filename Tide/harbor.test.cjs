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

test('no walkable tile is a trap and every spot stays connected before and after public works',()=>{
 for(const flags of [[false,false,false],[true,false,false],[false,true,false],[false,false,true],[true,true,true]]){
  H.works(flags)
  const seen=new Uint8Array(65536),queue=[128+130*256]
  const gate=new Map([[0,1],[1,0]].map(([i,j])=>[H.portal[i][0]+256*H.portal[i][1],H.portal[j][0]+256*H.portal[j][1]]))
  seen[queue[0]]=1
  for(let i=0;i<queue.length;i++){
   const k=queue[i]
   for(const n of [k-1,k+1,k-256,k+256,gate.get(k)])if(n!==undefined&&!seen[n]&&H.walk(n%256,Math.floor(n/256))){seen[n]=1;queue.push(n)}
  }
  let open=0
  for(let k=0;k<65536;k++)if(H.walk(k%256,Math.floor(k/256))){open++;assert.ok(seen[k],'trap at '+k%256+','+Math.floor(k/256))}
  assert.ok(open>25000)
  for(const [name,x,y] of [...H.places,...H.spots,...H.secrets,['信',105,128],['信差',113,118],['洞口',...H.portal[0]],['地道',...H.portal[1]]])
   assert.ok(H.route(128,130,x,y).length&&H.route(x,y,128,130).length,name)
 }
 H.works([false,false,false])
})
test('public works change where people can walk',()=>{
 H.works([false,false,false])
 const cells=()=>[H.walk(H.river(118),118),H.walk(124,133),H.walk(132,127)]
 assert.deepEqual(cells(),[false,false,true])
 const far=H.route(92,118,108,118).length
 assert.equal(H.works([true,true,true]),true)
 assert.equal(H.works([true,true,true]),false)
 assert.deepEqual(cells(),[true,true,false])
 assert.ok(H.route(92,118,108,118).length<far,'the footbridge is a shortcut')
 H.works([false,false,false])
})
test('cliffs, falls, hedges and trees stop travellers, stairs and the cave let them through',()=>{
 const kinds=new Set()
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const k=H.kind(x,y);kinds.add(k)
  if(['cliff','falls','hedge','pillar','river','sea'].includes(k))assert.equal(H.walk(x,y),false,k)
  if(k==='stairs')assert.ok(H.walk(x,y))
 }
 for(const k of ['falls','stairs','cliff','hedge','garden','ruin','trail','bridge','sand','snow'])assert.ok(kinds.has(k),k)
 const path=H.route(...H.portal[0],...H.portal[1])
 assert.deepEqual(path,[H.portal[1]])
})
test('stale and forged positions return to the nearest safe tile',()=>{
 assert.deepEqual(H.safe(128,130),[128,130])
 for(const [x,y] of [[NaN,1],[Infinity,2],[undefined,3],['a',4],[0,0],[9e9,1]])assert.deepEqual(H.safe(x,y),[128,130])
 for(let y=20;y<236;y+=9)for(let x=20;x<236;x+=9)assert.ok(H.walk(...H.safe(x,y)))
})
test('idle terrain loading never evicts a visible chunk or crosses the chart edge',()=>{
 const cache=new Map()
 assert.deepEqual(H.ahead(cache,256,256,500,400,1,0),[3,1])
 cache.set(19,{})
 assert.deepEqual(H.ahead(cache,256,256,500,400,1,0),[3,2])
 assert.equal(H.ahead(cache,0,0,512,512,-1,0),null)
 assert.equal(H.ahead(cache,0,0,512,512,0,-1),null)
 assert.equal(H.ahead(cache,0,0,512,512,0,0),null)
 assert.equal(H.ahead(cache,0,0,2048,1024,1,0),null)
 assert.equal(H.ahead(cache,3584,3584,512,512,1,0),null)
 assert.deepEqual(H.ahead(cache,512,512,256,256,0,1),[2,3])
})

test('route workspace stays isolated across reverse, blocked and zero length queries',()=>{
 const saved=H.route(128,130,132,130)
 const copy=structuredClone(saved)
 for(let i=0;i<100;i++){
  assert.deepEqual(H.route(128,130,128,130),[])
  assert.deepEqual(H.route(128,130,-1,130),[])
  assert.equal(H.route(132,130,128,130).length,4)
  assert.deepEqual(H.route(128,130,132,130),copy)
 }
 assert.deepEqual(saved,copy)
})
