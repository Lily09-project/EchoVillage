const test=require('node:test')
const assert=require('node:assert/strict')
const W=require('./wardrobe.js')
test('150 garments exclude empty options, all combinations fit the share code',()=>{
 const all=[...W.hats,...W.tops,...W.extras,...W.legwear,...W.footwear]
 assert.equal(new Set(all.filter(n=>!['不戴帽','無配件'].includes(n))).size,150)
 const last=W.limits.map(n=>n-1)
 last[6]='#12abcd'
 assert.deepEqual(W.decode(W.encode(last)),last)
 assert.equal(W.decode('EV1-z00000000000000'),null)
 assert.equal(W.decode('EV2-13.0.13.0.0.13.#12abcd.0.14.0.0.f.0.f.0'),null)
})
test('modern hair color and garments survive succession and invalid family portraits are refused',()=>{
 const a=A.start(Home),s=Tide.start(),heir=require('./heir.js')
 s.day=65;a.heir.kid=[12,2,25,0,0,50]
 const w=W.limits.map(n=>n-1);w[6]='#af26ce'
 assert.equal(heir.act(a,s,'pass',0,w.slice(0,11)),false)
 assert.equal(heir.act(a,s,'pass',0,w),true)
 const read=version=>A.read(JSON.stringify({version,arch:a,base:s,rev:4}),Tide,Home)
 assert.deepEqual(read(14).arch.heir.line[0][1],w)
 assert.equal(read(13),null)
 a.heir.line[0][1][6]='#x00000'
 assert.equal(read(14),null)
})
test('forty haircuts, RGB colors and old codes survive a v13 upgrade',()=>{
 assert.equal(new Set(W.cuts).size,40)
 const a=A.start(Home),base=Tide.start()
 const read=version=>A.read(JSON.stringify({version,base,arch:a,rev:102}),Tide,Home)
 a.wardrobe.wear=W.looks[0][1].slice()
 assert.ok(W.encode(a.wardrobe.wear).startsWith('EV1-'))
 assert.deepEqual(read(13).arch.wardrobe,a.wardrobe)
 for(let i=0;i<40;i++)for(const color of [0,9,'#000000','#ffffff','#7d93af']){
  const wear=a.wardrobe.wear
  wear[5]=i;wear[6]=color
  assert.deepEqual(W.decode(W.encode(wear)),wear)
 }
 assert.equal(read(13),null)
 assert.deepEqual(read(14).arch.wardrobe,a.wardrobe)
 assert.deepEqual(read(15).arch.wardrobe,a.wardrobe)
 assert.equal(read(A.format+1),null)
 for(const bad of ['#abc','#fffffg','#00000000','red',{},10,-1,null]){
  a.wardrobe.wear[6]=bad
  assert.equal(read(14),null)
 }
 assert.equal(W.decode('EV1-000006000000000'),null)
})
test('style codes round-trip without accepting invalid outfits or writing a save',()=>{
 for(const [,wear] of W.looks){
  const code=W.encode(wear)
  assert.deepEqual(W.decode(code),wear)
  assert.equal(W.decode(code+'0'),null)
  assert.equal(W.decode(code.replace('EV1','EV2')),null)
  const old=wear.slice(0,11)
  assert.deepEqual(W.decode(W.encode(old)),[...old,0,9,0,9])
  assert.equal(old.length,11)
 }
 for(const code of [null,1,'<img>','EV1-fffffffffffffff','EV1-000000000000000\n','a'.repeat(20000)])assert.equal(W.decode(code),null)
 assert.equal(W.encode([]),null)
})
const S=require('./sound.js')
const A=require('./arch.js'),Tide=require('./rules.js'),Home=require('./home.js')
test('an outfit is worn, kept as a set and removed without touching the original',()=>{
 const d=W.start(),look=W.looks[0][1]
 const worn=W.apply(d,'wear',look)
 assert.deepEqual(worn.wear,look);assert.equal(d.wear,null)
 let next=worn
 for(let i=0;i<W.slots;i++){next=W.apply(next,'keep',['套裝'+i,look]);assert.ok(next)}
 assert.equal(W.apply(next,'keep',['多一套',look]),null)
 next=W.apply(next,'drop',0)
 assert.deepEqual(next.sets.map(r=>r[0]),['套裝1','套裝2','套裝3','套裝4','套裝5'])
 assert.equal(W.apply(next,'drop',5),null)
})
test('every ready-made look and every single choice is wearable, and nothing beyond them',()=>{
 for(const [name,wear] of W.looks)assert.ok(W.apply(W.start(),'wear',wear),name)
 W.limits.forEach((max,i)=>{
  for(let n=-1;n<=max;n++){
   const wear=W.limits.map(()=>0);wear[i]=n
   assert.equal(W.valid({wear,sets:[]}),n>=0&&n<max,i+':'+n)
  }
 })
 for(const bad of [null,{},{wear:null},{wear:[],sets:[]},{wear:null,sets:[['<b>',W.looks[0][1]]]},{wear:null,sets:[],x:1},{wear:Array(11).fill(.5),sets:[]}])assert.equal(W.valid(bad),false)
})
test('a save from the previous release gains an empty wardrobe and a damaged one is refused',()=>{
 const arch=A.start(Home),base=Tide.start()
 const raw=(version,a)=>JSON.stringify({version,rev:0,base,arch:a})
 const {wardrobe,...older}=arch
 assert.deepEqual(A.read(raw(9,older),Tide,Home).arch.wardrobe,W.start())
 const worn={...arch,wardrobe:{wear:W.looks[3][1],sets:[['冬天',W.looks[3][1]]]}}
 assert.deepEqual(A.read(raw(A.format,worn),Tide,Home).arch.wardrobe,worn.wardrobe)
 assert.equal(A.read(raw(A.format,{...arch,wardrobe:{wear:[99],sets:[]}}),Tide,Home),null)
})
test('every tune fills eight bars, and each accompaniment note belongs to its chord',()=>{
 for(const [name,t] of Object.entries(S.tunes)){
  assert.equal(t.line.length,64,name);assert.equal(t.chords.length,8,name);assert.match(t.line,/^[0-9a-f.]+$/)
  for(let k=0;k<64;k++)for(const [n,length,voice] of S.notes(name,k)){
   assert.ok(Number.isInteger(n)&&n>=-24&&n<=36&&length>0,name+k)
   if(voice==='lead')continue
   const root=t.chords[Math.floor(k/8)],scale=[0,2,4,5,7,9,11],chord=[0,2,4].map(j=>scale[(root+j)%7])
   assert.ok(chord.includes((n%12+12)%12),name+' '+k+' '+voice)
  }
 }
})
test('footsteps follow the ground, and winter snow covers soft ground only',()=>{
 assert.deepEqual(['bridge','road','sand','grass','sea'].map(k=>S.floorOf(k,0)),['bridge','road','sand','grass','grass'])
 assert.deepEqual(['bridge','stairs','grass','sand'].map(k=>S.floorOf(k,3)),['bridge','stairs','snow','snow'])
})
