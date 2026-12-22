const test=require('node:test'),a=require('node:assert/strict')
const T=require('./tales.js'),Arch=require('./arch.js')
const game=()=>({tales:T.start(),home:{coins:300}})
test('36 residents share the atlas, remember both routes and close after five days',()=>{
 a.equal(new Set(T.people.map(p=>p.name)).size,36)
 for(const b of [0,1]){
  const d=game(),beats=new Set()
  for(let k=0;k<5;k++){
   for(const [i,p] of T.people.entries()){
    if(i<24)a.equal(p.name,Arch.people[i][0])
    a.equal(T.schedule(i,1).length,3)
    const beat=T.chapter(d.tales,i,k)
    beats.add(p.name+beat[0])
    if(k===4)a.ok(beat[0].includes(p.endings[b]))
    a.ok(T.play(d,k+1,'letters',i,b))
    a.equal(T.play(d,k+1,'letters',i,b),false)
    d.tales=JSON.parse(JSON.stringify(d.tales))
   }
  }
  for(const i of T.people.keys()){
   a.equal(T.play(d,6,'letters',i,b),false)
   a.equal(T.relation(d.tales,i).length,6)
  }
  a.equal(beats.size,180)
  a.ok(T.valid(d.tales,5))
  a.equal(T.valid(d.tales,4),false)
 }
})
test('full calendar, weekly and daily limits survive a year boundary',()=>{
 const d=game()
 for(let day=1;day<=112;day++){
  for(const kind of ['events','festivals']){
   const id=T.current(kind,day)
   a.equal(T.play(d,day,kind,id,0),kind==='events'||day%7===1)
   a.equal(T.play(d,day,kind,id,1),false)
  }
 }
 a.equal(d.tales.events.filter(Boolean).length,100)
 a.equal(d.tales.festivals.filter(Boolean).length,16)
 a.ok(T.play(d,113,'festivals',0,1))
 a.ok(T.valid(d.tales,113))
})
test('invalid days, tampered history and impossible payments fail atomically',()=>{
 for(const coins of [0,1e12]){
  const d=game()
  d.home.coins=coins
  const before=structuredClone(d)
  a.equal(T.play(d,1,'events',0,coins?0:1),false)
  a.equal(T.play(d,0,'events',0,0),false)
  a.equal(T.play(d,1,'events',1,0),false)
  a.deepEqual(d,before)
 }
 for(const edit of [t=>t.events[1]=[1,1],t=>t.festivals[0]=[8,1],t=>t.letters[2]=[[1,0],[1,1]],t=>t.letters[1]=[[1,2]],t=>delete t.events[0]]){
  const t=T.start()
  edit(t)
  a.equal(T.valid(t),false)
 }
})
test('neighbor trust increases pay and failed browser save restores both records',()=>{
 const d=game()
 for(let day=1;day<=3;day++)a.ok(T.play(d,day,'letters',1,0))
 a.equal(T.relation(d.tales,0)[1],1)
 a.ok(T.play(d,101,'events',0,0))
 a.equal(d.home.coins,303)
 let choices
 global.panel=(title,body,buttons)=>choices=buttons
 global.arch=game()
 global.s={day:1}
 global.commitVoyage=()=>false
 T.open()
 choices[1][1]()
 choices[1][1]()
 a.deepEqual(global.arch,game())
})
