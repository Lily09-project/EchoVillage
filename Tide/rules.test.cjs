const test=require('node:test'), a=require('node:assert/strict')
const game=require('fs').existsSync(__dirname+'/rules.js')?require('./rules.js'):{}
test('seed grows overnight and harvest cannot repeat',()=>{
 a.ok(game.start)
 const s=game.start()
 a.equal(game.act(s,'farm'),true)
 a.equal(game.act(s,'farm'),false)
 a.equal(s.bag[0],0)
 game.act(s,'sleep')
 game.act(s,'farm')
 a.equal(s.bag[0],2)
 game.act(s,'farm')
 a.equal(s.bag[0],2)
})
test('no payment on missing ingredients or duplicate donation',()=>{
 a.ok(game.start)
 const s=game.start()
 a.equal(game.act(s,'give',1,1),false)
 game.act(s,'fish');game.act(s,'fish')
 a.ok(game.act(s,'give',1,1))
 a.equal(game.act(s,'give',1,0),false)
 a.equal(s.bag[1],0)
 a.deepEqual(s.votes,[-1,1,-1])
})
test('tired players can rest and recover',()=>{
 a.ok(game.start)
 const s=game.start()
 for(let i=0;i<6;i++) game.act(s,'wood')
 a.equal(game.act(s,'fish'),false)
 game.act(s,'sleep')
 a.ok(game.act(s,'fish'))
 a.equal(s.day,2)
})
test('all 8 routes require three lamps and persist the majority',()=>{
 a.ok(game.start)
 for(let n=0;n<8;n++){
  const s=game.start()
  a.equal(game.act(s,'light'),false)
  for(let i=0;i<3;i++){
   s.bag[i]=2
   game.act(s,'give',i,n>>i&1)
  }
  a.ok(game.act(s,'light'))
  a.equal(game.read(JSON.stringify(s)).end,[0,0,0,1,0,1,1,1][n])
  a.equal(game.act(s,'sleep'),false)
 }
})
test('reject corrupt and contradictory saves',()=>{
 a.ok(game.start)
 for(const patch of [{bag:[-1,0,0]},{day:0},{votes:[0,2,1]},{end:1},{energy:9},{crop:100}]){
  a.equal(game.read(JSON.stringify({...game.start(),...patch})),null)
 }
 a.equal(game.read('{'),null)
})
test('bread costs wheat, gifts travel between neighbors and persist after the festival',()=>{
 const s=game.start()
 a.equal(game.act(s,'bake'),false)
 s.bag[0]=2
 a.ok(game.act(s,'bake'))
 a.equal(s.bag[0],0)
 a.equal(s.bread,3)
 a.ok(game.act(s,'gift',1))
 a.equal(game.act(s,'gift',1),false)
 a.equal(s.bread,2)
 a.equal(game.heard(s,2),1)
 a.equal(game.heard(s,0),-1)
 s.votes=[0,1,0]
 game.act(s,'light')
 a.ok(game.act(s,'continue'))
 a.equal(s.end,-1)
 a.equal(s.festival,0)
 a.equal(game.act(s,'light'),false)
 a.ok(game.act(s,'gift',1))
 a.equal(game.read(JSON.stringify(s)).friends[1],2)
})
test('old saves migrate, impossible friendship values rejected',()=>{
 const old={version:1,day:2,energy:2,crop:0,bag:[1,0,0],votes:[0,-1,1],end:-1}
 a.deepEqual(game.read(JSON.stringify(old)).friends,[0,0,0])
 a.equal(game.read(JSON.stringify({...old,friends:[0,-1,0]})),null)
})
function afterFestival(){
 const s=game.start()
 s.votes=[0,1,1]
 game.act(s,'light');game.act(s,'continue')
 return s
}
test('a project needs the festival, a friend and all materials; no double charge',()=>{
 const s=game.start()
 s.friends[0]=1;s.bag=[0,0,2]
 a.equal(game.act(s,'build',0),false)
 const island=afterFestival()
 island.bag=[0,0,2]
 a.equal(game.act(island,'build',0),false)
 island.friends[0]=1;island.bag[2]=1
 a.equal(game.act(island,'build',0),false)
 a.equal(island.bag[2],1)
 island.bag[2]=4
 a.ok(game.act(island,'build',0))
 a.equal(game.act(island,'build',0),false)
 a.equal(island.bag[2],2)
})
test('garden reseeds, boat doubles catch and table adds a loaf across reload',()=>{
 const s=afterFestival()
 s.friends=[1,1,1];s.bag=[0,3,3]
 for(let i=0;i<3;i++)a.ok(game.act(s,'build',i))
 a.deepEqual(s.bag,[0,0,0])
 const t=game.read(JSON.stringify(s))
 game.act(t,'farm');game.act(t,'sleep');game.act(t,'farm')
 a.equal(t.crop,t.day)
 a.equal(game.act(t,'farm'),false)
 game.act(t,'fish');game.act(t,'bake')
 a.equal(t.bread,4)
 a.deepEqual(t.bag,[0,2,0])
})
test('legacy festival save survives, illegal construction flags rejected',()=>{
 const s=afterFestival()
 delete s.built;s.version=2
 a.deepEqual(game.read(JSON.stringify(s)).built,[false,false,false])
 for(const built of [[true,false,false],[0,0,0],[false],null])
  a.equal(game.read(JSON.stringify({...s,version:3,built})),null)
})
