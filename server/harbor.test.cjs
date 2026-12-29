const test=require('node:test')
const assert=require('node:assert/strict')
const {serve}=require('./harbor.cjs')
const {listenLocal}=require('./test-listen.cjs')
async function start(t,options={}) {
 const app=serve({dbPath:':memory:',limit:10000,...options})
 const port=await listenLocal(app)
 const stop=()=>app.listening?new Promise(resolve=>app.close(resolve)):undefined
 t.after(stop)
 return {...clientsFor(port),stop}
}
function clientsFor(port){
 const url='http://127.0.0.1:'+port+'/api'
 async function request(op,data={},token='',expected=200) {
  const res=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({op,...data})})
  const result=await res.json()
  assert.equal(res.status,expected,op+' '+(result.error||''))
  return result
 }
 async function create(){
  const {id,token}=await request('register')
  return Object.assign((op,data,status)=>request(op,data,token,status),{id,token})
 }
 return {create,request}
}
test('isolates accounts, validates cloud revision and limits public views',async t=>{
 const {request,create}=await start(t)
 await request('profile',{},'wrong',401)
 const a=await create(),b=await create()
 const raw=JSON.stringify(require('../Tide/rules.js').start())
 await a('backup',{raw,revision:0})
 await a('backup',{raw,revision:0},409)
 await a('backup',{raw:'{}',revision:1},400)
 assert.equal((await a('cloud')).raw,raw)
 assert.equal((await b('cloud',{id:a.id})).revision,0)
 await a('publish',{day:0,built:[]},400)
 const home={expanded:false,layout:[[1,0,2,3,0]]}
 await a('publish',{day:2,built:[true,false,false],home:{...home,layout:[[120,0,0,1,0]]}},400)
 await a('publish',{day:2,built:[true,false,false],home:{expanded:false,layout:[[3,0,7,0,0]]}},400)
 await a('publish',{day:2,built:[true,false,false],home:{expanded:false,layout:[[1,0,4,7,0]]}},400)
 await a('publish',{day:2,built:[true,false,false],private:'mail',home:{...home,secret:'mail'}})
 await b('visit',{id:a.id},403)
 await a('invite',{id:b.id})
 await b('invite',{id:a.id})
 const view=await b('visit',{id:a.id})
 assert.equal(view.day,2);assert.deepEqual(view.home,home)
 assert(!JSON.stringify(view).includes('mail'))
 await b('gift',{id:a.id})
 await b('gift',{id:a.id})
 assert.equal((await a('profile')).gifts.length,1)
 await a('unpublish')
 await b('visit',{id:a.id},403)
 await a('block',{id:b.id})
 await b('invite',{id:a.id},403)
 await a('delete')
 await a('profile',{},401)
})
for(const size of [1,2,3,4,8,9,10,11,12])test('room '+size+' participants, replay and recovery',async t=>{
 let now=1000
 const {create}=await start(t,{now:()=>now})
 const players=await Promise.all(Array.from({length:size},()=>create()))
 const guest=await create()
 const host=players[0]
 const {code}=await host('create',{port:size>=8})
 await guest('state',{code},403)
 for(const p of players.slice(1))await p('join',{code})
 if([4,12].includes(size))await guest('join',{code},409)
 if(size>1)await host('launch',{code},409)
 for(const p of players)await p('ready',{code})
 let state=await host('launch',{code})
 if(size>1){
  now+=21000
  assert.equal((await players[1]('state',{code})).host,players[1].id)
  await host('state',{code})
 }
 const stages=size>=8?3:1
 for(let stage=0;stage<stages;stage++){
  for(let station=0;station<4;station++){
   const p=players[(4*stage+station)%size]
   const move={code,station,stage,choice:state.puzzle[station],revision:state.revision}
   await p('work',{...move,choice:(move.choice+1)%3},422)
   state=await p('work',move)
   await p('work',move,409)
  }
 }
 assert(state.done)
 for(const p of players)assert.equal((await p('profile')).stamps.length,1)
 now+=901000
 await host('state',{code},404)
})
test('too few at port, expiry, rate limit',async t=>{
 let now=0
 const {create}=await start(t,{now:()=>now,limit:5})
 const p=await create(),{code}=await p('create',{port:true})
 await p('ready',{code})
 await p('launch',{code},409)
 now+=121000
 await p('state',{code},403)
 for(let i=0;i<4;i++)await p('profile')
 await p('profile',{},429)
})


test('file-backed cloud and active room survive application restart',async t=>{
 const path=require('node:path'),fs=require('node:fs')
 const dir=fs.mkdtempSync(path.join(__dirname,'test-'))
 t.after(()=>{fs.unlinkSync(dbPath);fs.rmdirSync(dir)})
 const dbPath=path.join(dir,'test.db')
 const first=await start(t,{dbPath})
 const p=await first.create()
 const raw=JSON.stringify(require('../Tide/rules.js').start())
 await p('backup',{revision:0,raw})
 const {code}=await p('create',{port:false})
 await p('ready',{code})
 await p('launch',{code})
 await first.stop()
 const second=await start(t,{dbPath})
 assert.equal((await second.request('cloud',{},p.token)).raw,raw)
 assert.equal((await second.request('state',{code},p.token)).launched,true)
 await second.stop()
})
function checkLoad(p95,p99,rss){
 assert(p95<250,'P95 must be below 250 ms')
 assert(p99<500,'P99 must be below 500 ms')
 assert(rss<=256*1024*1024,'RSS growth above 256 MiB')
}
test('load gates reject equality on latency and excess memory',()=>{
 const cap=256*1024*1024
 checkLoad(249.999,499.999,cap)
 assert.throws(()=>checkLoad(250,310,0),/P95/)
 assert.throws(()=>checkLoad(240,500,0),/P99/)
 assert.throws(()=>checkLoad(30,40,cap+1),/RSS/)
})
test('isolated load, 100 rooms, 1200 distinct players, 3 polls each', {skip:process.env.HARBOR_LOAD!=='yes'}, async t=>{
 const {create}=await start(t,{limit:20000})
 await exerciseRooms(create,()=>process.memoryUsage().rss,'LOAD_RESULT')
})
test('separate process server RSS and latency', {skip:process.env.HARBOR_LOAD!=='yes'}, async t=>{
 const {fork}=require('node:child_process')
 const {once}=require('node:events')
 const child=fork(require.resolve('./load-child.cjs'),[],{stdio:['ignore','ignore','inherit','ipc']})
 t.after(async()=>{
  if(child.exitCode===null&&!child.signalCode){child.kill();await once(child,'exit')}
 })
 const [port]=await once(child,'message')
 await exerciseRooms(clientsFor(port).create,async()=>{
  const reply=once(child,'message')
  child.send('rss')
  return (await reply)[0]
 },'SERVER_RESULT')
})
async function exerciseRooms(create,usage,label){
 const clients=[],baseline=await usage()
 for(const count of [1,10,100]){
  while(clients.length<count*12){
   const people=await Promise.all(Array.from({length:12},()=>create()))
   const {code}=await people[0]('create',{port:true})
   for(const person of people.slice(1))await person('join',{code})
   for(const person of people)clients.push(async()=>{
    const before=performance.now()
    const state=await person('state',{code})
    assert.equal(state.players.length,12)
    return performance.now()-before
   })
  }
  const delays=[]
  for(let n=0;n<3;n++){
   for(let i=0;i<clients.length;i+=24)delays.push(...await Promise.all(clients.slice(i,i+24).map(fn=>fn())))
  }
  delays.sort((a,b)=>a-b)
  const percentiles=[.5,.95,.99].map(p=>delays[Math.ceil(p*delays.length)-1])
  const rssIncrease=(await usage())-baseline
  console.log(label+' '+JSON.stringify({rooms:count,samples:delays.length,percentiles,rssIncrease,delays}))
  assert.equal(delays.length,count*36)
  checkLoad(percentiles[1],percentiles[2],rssIncrease)
 }
}
test('recovery rotates login once, old codes expire and account progress survives',async t=>{
 const {create,request}=await start(t)
 const a=await create()
 await a('backup',{raw:JSON.stringify(require('../Tide/rules.js').start()),revision:0})
 const old=await a('issueRecovery'),current=await a('issueRecovery')
 assert.match(current.code,/^[a-f0-9]{64}$/)
 await request('recover',{},old.code,401)
 await request('profile',{},current.code,401)
 await request('recover',{replacement:'bad'},current.code,400)
 const replacement=require('node:crypto').randomBytes(32).toString('hex')
 const restored=await request('recover',{replacement},current.code)
 assert.equal(restored.id,a.id)
 await request('recover',{},current.code,401)
 await a('profile',{},401)
 assert.equal((await request('profile',{},replacement)).revision,1)
 const next=await request('issueRecovery',{},replacement)
 await request('delete',{},replacement)
 await request('recover',{},next.code,401)
})
test('maintenance holds rooms without blocking private backup or losing seats',async t=>{
 let paused=false
 const {create}=await start(t,{paused:()=>paused})
 const a=await create(),{code}=await a('create',{port:true})
 paused=true
 await a('state',{code},503)
 await a('create',{port:false},503)
 assert.equal((await a('profile')).id,a.id)
 paused=false
 assert.equal((await a('state',{code})).host,a.id)
})
test('crew navigates shared waypoints and rejects stale moves',async t=>{
 const {create}=await start(t)
 const a=await create(),b=await create(),{code}=await a('create',{port:false})
 await b('join',{code})
 await a('ready',{code});await b('ready',{code})
 await a('launch',{code})
 await a('steer',{code,direction:3,turn:0},422)
 await a('steer',{code,direction:1,turn:0})
 await b('steer',{code,direction:1,turn:0},409)
 assert.deepEqual((await b('state',{code})).ship,[1,0,1])
 await b('steer',{code,direction:2,turn:1})
 await a('steer',{code,direction:1,turn:2},422)
 assert.deepEqual((await a('state',{code})).ship,[1,1,2])
})
