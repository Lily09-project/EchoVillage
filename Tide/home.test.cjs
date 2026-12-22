const test=require('node:test'),assert=require('node:assert/strict')
const H=require('./home.js'),T=require('./rules.js')
test('strict schema rejects invalid inventory, duplicate owners, negative progress',()=>{
 const h=H.start()
 assert.ok(H.valid(JSON.parse(JSON.stringify(h))))
 for(const x of [null,{}, {...h,xp:[-1,...h.xp.slice(1)]},{...h,coins:Infinity},{...h,owned:[0,0]},{...h,owned:[120]},{...h,extra:'oops'}])assert.equal(H.valid(x),false)
})
test('market: exact price, no arbitrage, overdraw and stale quote',()=>{
 const h=H.start(),s=T.start()
 s.bag[0]=2
 assert.ok(H.act(h,s,1,'sell',0,2))
 assert.equal(h.coins,72)
 assert.equal(s.bag[0],0)
 for(let day=1;day<=30;day++)for(let i=0;i<4;i++)assert.ok(H.price(day,i)<H.ask(i))
 const before=JSON.stringify([h,s])
 for(const op of [['sell',0,1],['buy',0,0],['buy',1,-1],['buy',1,200],['buy',4,1],['buy',0,0.5]])assert.equal(H.act(h,s,1,...op),false)
 assert.equal(H.act(h,s,2,'buy',0,1),false)
 assert.equal(before,JSON.stringify([h,s]))
})
test('dispatch removes stock, returns it on cancellation and pays exactly once',()=>{
 const h=H.start(),s=T.start()
 s.bag[0]=2
 assert.ok(H.act(h,s,1,'ship'))
 assert.equal(s.bag[0],0)
 assert.equal(H.act(h,s,1,'deliver'),false)
 assert.ok(H.act(h,s,1,'cancel'))
 assert.equal(s.bag[0],2)
 assert.ok(H.act(h,s,1,'ship'))
 s.day=2
 assert.ok(H.act(h,s,2,'deliver'))
 assert.equal(h.coins,95)
 assert.equal(H.act(h,s,2,'deliver'),false)
 assert.equal(H.act(h,s,2,'ship'),false)
 assert.ok(H.valid(h))
})
test('layouts require owned furniture, access, rotation, one per layout across rooms',()=>{
 const h=H.start()
 const ok=p=>H.valid({...h,layouts:[p,[],[]]})
 assert.ok(ok([[0,0,2,2,0]]))
 for(const p of [[[0,0,2,2,0],[0,1,3,2,1]],[[0,0,4,5,0]],[[0,0,8,1,0]],[[119,0,2,2,0]],[[0,0,1,0,0],[1,0,0,1,0]],[[0,0,3,3,0],[1,0,3,3,0]]])assert.equal(ok(p),false)
 assert.ok(ok([[0,0,2,2,0]]))
})
test('all 72 recipes and 120 unique products usable, cannot double craft',()=>{
 assert.equal(new Set(H.items.map(i=>i.name)).size,120)
 assert.equal(H.items.filter(i=>i.cost).length,72)
 H.items.forEach(({cost},i)=>{
  const h=H.start(),s=T.start()
  h.owned=[];h.coins=500;s.bag.fill(20);s.bread=20
  assert.ok(H.act(h,s,1,cost?'craft':'furniture',i))
  assert.equal(H.act(h,s,1,'craft',i),false)
  assert.ok(H.valid(h))
  assert.deepEqual(h.owned,[i])
 })
})
test('thresholds and housing expansion',()=>{
 assert.deepEqual([0,29,30,90,180,299,300].map(H.rank),[1,1,2,3,4,4,5])
 const h=H.start(),s=T.start()
 h.coins=300
 assert.ok(H.act(h,s,1,'expand'))
 assert.equal(h.coins,0)
 assert.ok(H.valid({...h,layouts:[[[0,0,11,8,0]],[],[]]}))
 assert.equal(H.act(h,s,1,'expand'),false)
})
test('three seasons of trade cannot duplicate shipments after save, missed deadline or reversal',()=>{
 for(let seed=0;seed<100;seed++){
  const h=H.start(),s=T.start()
  s.bag.fill(300);s.bread=300
  let total=1200,revenue=60
  for(let day=1;day<=112;day++){
   s.day=day
   if(h.shipment){
    const elapsed=day-h.shipment[0]
    if(elapsed>=1+seed%4){
     assert.equal(H.act(h,s,day,'deliver'),elapsed<=3)
     if(elapsed<=3){total-=2;revenue+=35}
     else assert.ok(H.act(h,s,day,'cancel'))
    }
   }else assert.ok(H.act(h,s,day,'ship'))
   assert.equal(s.bag.reduce((a,b)=>a+b)+s.bread+(h.shipment?2:0),total)
   assert.equal(h.coins,revenue)
   assert.ok(H.valid(JSON.parse(JSON.stringify(h))))
  }
 }
})
test('specializations require rank five, and price adjustment applies only once',()=>{
 const h=H.start(),s=T.start()
 h.xp[0]=299
 assert.equal(H.act(h,s,1,'special',0),false)
 assert.ok(H.act(h,s,1,'practice',0))
 assert.equal(s.energy,5)
 assert.ok(H.act(h,s,1,'furniture',2))
 assert.equal(h.coins,60-H.items[2].price+1)
 assert.ok(H.act(h,s,1,'special',0))
 assert.ok(H.act(h,s,1,'special',0))
 assert.equal(h.special[0],0)
})
test('wide furniture rejects overflow and overlap in every rotation',()=>{
 const h=H.start()
 h.owned.push(3)
 for(const [x,y,r] of [[7,2,0],[2,5,1],[0,3,2],[2,0,3]]){
  h.layouts[0]=[[3,0,x,y,r]]
  assert.equal(H.valid(h),false)
 }
 h.layouts[0]=[[3,0,1,1,0],[1,0,2,1,0]]
 assert.equal(H.valid(h),false)
 h.layouts[0][0][4]=1
 assert.ok(H.valid(h))
})
test('two income routes fund expansion and preserve three independent layouts after reload',()=>{
 for(const [item,n] of [[0,40],[1,30]]){
  const s=T.start(),h=H.start()
  s.bag[item]=n
  assert.ok(H.act(h,s,1,'sell',item,n))
  assert.equal(h.coins,300)
  assert.ok(H.act(h,s,1,'expand'))
  assert.equal(h.coins,0)
  h.layouts=[[[0,0,11,8,0]],[[1,1,1,1,0]],[[1,0,6,3,0],[0,1,4,4,0]]]
  const A=require('./arch.js'),arch=A.start(H)
  arch.home=h
  for(let i=0;i<3;i++){
   h.active=i
   const loaded=A.read(JSON.stringify({version:5,rev:1,base:s,arch}),T,H)
   assert.deepEqual(loaded.arch.home,h)
  }
 }
})
