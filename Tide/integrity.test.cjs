const test=require('node:test'),a=require('node:assert/strict'),game=require('./rules.js')
const raw=JSON.stringify
test('a truncated legacy file cannot become a blank island',()=>{
 for(const obj of [{version:1},{version:1,day:1,energy:5},null,[],{version:4}]){
  a.equal(game.read(raw(obj)),null)
 }
})
test('actions must never commit values outside the save schema',()=>{
 for(const [action,extra] of [['sleep',{day:1e9}],['continue',{day:1e9,end:1,votes:[1,1,1]}],
  ['farm',{day:2,crop:1,bag:[1e10-1,0,0]}],['bake',{bag:[2,0,0],bread:1e10-2}],
  ['fish',{bag:[0,1e10,0]}],['wood',{bag:[0,0,1e10]}]]){
  const s={...game.start(),...extra},before=raw(s)
  a.ok(game.read(before))
  a.equal(game.act(s,action),false,action)
  a.equal(raw(s),before)
 }
 const t=game.start()
 t.bag[2]=1e10-1
 a.ok(game.act(t,'wood'))
 a.equal(game.read(raw(t)).bag[2],1e10)
})
test('malformed and oversized inputs are rejected without keeping unknown metadata',()=>{
 for(const key of ['day','energy','bag','votes','friends','gifts','crop','festival','bread','end','built']){
  const s=game.start()
  delete s[key]
  a.equal(game.read(raw(s)),null,key)
 }
 a.equal(game.read(raw({...game.start(),junk:'海'.repeat(65537)})),null)
 a.deepEqual(game.read(raw({...game.start(),note:'ignored'})),game.start())
})
test('100 deterministic islands × 112 days preserve state across every day boundary',()=>{
 for(let seed=1;seed<=100;seed++){
  let z=seed,s=game.start()
  for(let day=1;day<=112;day++){
   let stock=s.bag.slice(),crop=s.crop
   for(let turn=0;turn<6;turn++){
    z=z*16807%2147483647
    let k=z%3
    if(k===0&&crop===day)k=1
    if(k===0){if(crop){stock[0]+=2;crop=0}else crop=day}
    else stock[k]++
    a.ok(game.act(s,['farm','fish','wood'][k]))
   }
   a.deepEqual(s.bag,stock);a.equal(s.energy,0);a.equal(s.crop,crop)
   a.equal(game.act(s,'wood'),false)
   game.act(s,'sleep')
   a.equal(s.day,day+1)
   const t=game.read(raw(s))
   a.deepEqual(t,s);s=t
  }
 }
})
test('reef puzzle, choice and second voyage are durable and never double pay',()=>{
 const s=game.start()
 a.equal(game.act(s,'land',0),false)
 a.equal(game.act(s,'signal',3),false)
 for(const i of [0,1,2])a.ok(game.act(s,'signal',i))
 a.equal(game.act(s,'land',0),false)
 game.act(s,'signal',1)
 a.equal(game.act(s,'land',2),false)
 a.ok(game.act(s,'land',0))
 a.equal(s.bread,2)
 a.equal(game.act(s,'signal',1),false)
 game.act(s,'sleep')
 for(const i of [0,1,1,2])game.act(s,'signal',i)
 a.equal(game.act(s,'land',0),false)
 a.ok(game.act(s,'land',1))
 a.deepEqual(s.bag,[0,0,2])
 a.equal(game.act(s,'signal',0),false)
 a.deepEqual(game.read(raw(s)),s)
})
test('v3 migration and corrupt voyage flags',()=>{
 const s=game.start()
 const old={...s,version:3}
 delete old.mail;delete old.dials;delete old.sailed
 a.deepEqual(game.read(raw(old)),s)
 for(const patch of [{mail:[1,1]},{dials:[0,3,0]},{sailed:2},{mail:[0]}, {mail:[0,1],sailed:1}]){
  a.equal(game.read(raw({...s,...patch})),null)
 }
 const t=game.start()
 for(const i of [0,1,1,2])game.act(t,'signal',i)
 a.ok(game.act(t,'land',1))
 a.deepEqual(game.read(raw(t)).mail,[1])
})
test('the single page carries every script inside itself',()=>{
 const page=require('node:fs').readFileSync(require('node:path').join(__dirname,'回聲村_潮燈祭.html'),'utf8')
 a.deepEqual(page.match(/<script[^>]+src=[^>]*>/g)??[],[])
})
