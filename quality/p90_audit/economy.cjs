const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const project=path.resolve(process.argv[2])
const E=require(project+'/Tide/enterprise.js')
const H=require(project+'/Tide/homestead.js')
const Home=require(project+'/Tide/home.js')
const setup=()=>[{home:{...Home.start(),coins:5000},enterprise:E.start(),homestead:H.start()},{day:1,end:-1,bag:[0,0,0],energy:6}]
{
 const [a,s]=setup()
 for(let i=0;i<10;i++){
  const wallet=a.home.coins
  assert.ok(E.act(a,s,'open',i))
  assert.equal(a.home.coins,wallet-35-i*5)
  assert.equal(a.enterprise.shops[i],1)
  const before=structuredClone(a)
  assert.equal(E.act(a,s,'open',i),false)
  assert.deepEqual(a,before)
 }
 const [poor,s2]=setup()
 poor.home.coins=34
 assert.equal(E.act(poor,s2,'open',0),false)
 assert.equal(poor.home.coins,34)
}
{
 const [a,s]=setup()
 for(const [facility,shop] of [[1,1],[2,3],[3,0],[4,4]]){
  assert.ok(E.act(a,s,'build',facility))
  assert.equal(E.act(a,s,'build',facility),false)
  assert.ok(E.act(a,s,'open',shop))
 }
 for(let day=1;day<=20;day++){
  s.day=day
  assert.ok(E.wake(a,s))
  assert.equal(E.wake(a,s),false)
  a.enterprise=JSON.parse(JSON.stringify(a.enterprise))
  assert.deepEqual([a.enterprise.stock[1],a.enterprise.stock[3],a.enterprise.stock[0],a.enterprise.stock[4]],
    [3,4,2,5].map(period=>Math.floor(day/period)))
 }
}
{
 const [a,s]=setup()
 assert.ok(E.act(a,s,'open',0))
 a.homestead.store[2]=1
 const initial=E.quote(a.enterprise,0,1)
 assert.ok(E.act(a,s,'process',0))
 assert.equal(a.homestead.store[2],0)
 assert.equal(a.enterprise.stock[0],2)
 assert.equal(a.enterprise.quality[0],2)
 const quality=E.quote(a.enterprise,0,1)
 assert.ok(quality>initial)
 assert.ok(E.act(a,s,'price',0,1))
 assert.ok(E.quote(a.enterprise,0,1)>quality)
 const intact=structuredClone(a)
 assert.equal(E.act(a,s,'price',0,3),false)
 assert.deepEqual(a,intact)
 assert.ok(E.act(a,s,'stock',0))
 const wallet=a.home.coins, quote=E.quote(a.enterprise,0,1)
 assert.ok(E.act(a,s,'sell',0))
 assert.equal(a.home.coins,wallet+quote)
 assert.equal(a.enterprise.shelf[0],0)
 assert.equal(E.act(a,s,'price',0,0),false)
}
const evidence={P146:'four facilities validated through 20 days and re-serialization',P151:'quality increases the recorded brand grade and quote',P152:'all ten shop costs, repeat and low funds',P153:'pricing bounds, displayed stock, sold quantity and final wallet'}
fs.writeFileSync(process.argv[3],JSON.stringify(evidence,null,2))
console.log(evidence)
