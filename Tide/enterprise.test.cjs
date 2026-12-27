const test=require('node:test'),assert=require('node:assert/strict')
const E=require('./enterprise.js'),H=require('./homestead.js'),Home=require('./home.js')
function world(){
 const a={home:Home.start(),enterprise:E.start(),homestead:H.start()}
 a.home.coins=5000
 return [a,{day:1,bag:[0,0,0],energy:6,end:-1}]
}
test('shop stock has a cost, shifts and dispatch cannot pay twice',()=>{
 const [a,s]=world(),d=()=>a.enterprise
 assert.ok(E.act(a,s,'open',0))
 assert.ok(!E.act(a,s,'open',0))
 assert.ok(E.act(a,s,'buy',0))
 assert.ok(E.act(a,s,'stock',0))
 assert.ok(E.act(a,s,'sell',0))
 assert.equal(d().shelf[0],0)
 const old=structuredClone(a)
 assert.ok(!E.act(a,s,'sell',0))
 assert.deepEqual(a,old)
 assert.equal(a.home.coins,5000+d().income-d().cost)
 assert.ok(E.act(a,s,'shift',0,1))
 for(let n=0;n<4;n++){E.act(a,s,'buy',0);E.act(a,s,'stock',0)}
 s.day++;E.wake(a,s)
 const after=structuredClone(a)
 E.wake(a,s);assert.deepEqual(a,after)
 assert.ok(d().shelf[0]<4)
 assert.equal(a.home.coins,5000+d().income-d().cost)
})
test('helpers follow real soil and store, breeding consumes stock and cannot duplicate',()=>{
 const [a,s]=world()
 a.homestead.beds[0]=[0,10,0,0,0,1]
 a.homestead.day=1
 assert.ok(E.act(a,s,'assistant',0))
 s.day=2;E.wake(a,s)
 assert.equal(a.homestead.beds[0],null)
 assert.equal(a.homestead.store[0],3)
 assert.ok(E.act(a,s,'breed',0))
 assert.equal(a.homestead.store[0],1)
 assert.ok(!E.act(a,s,'breed',0))
 assert.ok(E.act(a,s,'plant',0))
 assert.equal(a.homestead.beds[0][5],2)
})
test('bad quantities, unknown fields, future data and insufficient funds fail atomically',()=>{
 const [a,s]=world()
 a.home.coins=0
 const old=structuredClone(a)
 for(const i of [-1,0,'1',.2,10,Infinity])assert.equal(E.act(a,s,'open',i),false)
 assert.deepEqual(a,old)
 for(const bad of [{shelf:[]},{last:2},{x:1},{income:NaN},{cargo:[0,0,1]}])assert.equal(E.valid({...E.start(),...bad},1),false)
})
test('large contract reserves goods until delivery, return is paid once',()=>{
 const [a,s]=world(),k=E.order(1)
 E.act(a,s,'open',k)
 for(let i=0;i<4;i++)E.act(a,s,'buy',k)
 assert.ok(E.act(a,s,'dispatch',k))
 assert.ok(!E.act(a,s,'dispatch',k))
 const coins=a.home.coins
 s.day=2;E.wake(a,s);assert.equal(a.home.coins,coins)
 s.day=3;E.wake(a,s);assert.ok(a.home.coins>coins)
 assert.deepEqual(a.enterprise.cargo,null)
})
