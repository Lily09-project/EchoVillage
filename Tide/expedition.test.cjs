'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const E=require('./expedition.js')
const boat={hull:0,crew:[]}
function play(d,op,i=0,j=0){
 const next=E.change(d,op,i,j)
 assert.ok(next,JSON.stringify([d,op,i,j]))
 assert.equal(E.valid(JSON.parse(JSON.stringify(next)),1),true)
 return next
}
function at(i){
 const [x,y]=E.regions[i].pos
 return {...E.start(),x,y}
}
test('navigation responds to sea, ship and crew and stays on chart',()=>{
 const d=E.start()
 assert.ok(E.valid(d,1))
 assert.equal(E.change(d,'land'),null)
 const drift=E.sail(d,1,0,1,boat)
 assert.notDeepEqual(d,drift)
 assert.notDeepEqual(drift,E.sail(d,1,0,2,boat))
 assert.notDeepEqual(drift,E.sail(d,1,0,1,{hull:4,crew:[0,4]}))
 let p=d
 for(let i=0;i<300;i++)p=E.sail(p,-1,1,1,boat)
 assert.ok(E.valid(p,1))
 assert.deepEqual(d,E.start())
})
test('rescue, chart, underwater photography, treasure, shortcut and workshop',()=>{
 let d=play(at(0),'land')
 assert.equal(E.change(d,'shortcut'),null)
 d=play(d,'rescue')
 assert.equal(E.change(d,'rescue'),null)
 d=play(d,'dive')
 assert.equal(E.change(d,'mine'),null)
 for(const [x,y] of [[3,3],[10,5],[6,6]]){
  while(d.dive.x!==x)d=play(d,'step',Math.sign(x-d.dive.x),0)
  while(d.dive.y!==y)d=play(d,'step',0,Math.sign(y-d.dive.y))
  d=play(d,y===6?'treasure':'photo')
 }
 assert.equal(d.species,3)
 assert.equal(E.change(d,'treasure'),null)
 d=play(d,'surface')
 d=play(d,'shortcut')
 assert.equal(E.near(d),3)
 const bought=play(d,'upgrade',0)
 assert.ok(bought.ore<d.ore)
 assert.equal(E.change(E.start(),'upgrade',1),null)
})
test('dives run out of air and recover without receiving loot',()=>{
 let d=play(play(at(5),'land'),'dive')
 for(let i=0;i<100&&d.dive;i++)d=play(d,'step',i%2?-1:1,0)
 assert.equal(d.dive,null)
 assert.equal(d.wrecks,0)
})
function route(m,to){
 const {walk}=E.cave(m)
 const queue=[[m.p,[]]],seen=new Set([m.p])
 for(const [p,path] of queue){
  if(p===to)return path
  for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const q=p+x+y*13
   if(!walk.includes(q)||seen.has(q)||Math.abs(q%13-p%13)>1)continue
   seen.add(q);queue.push([q,[...path,[x,y]]])
  }
 }
 assert.fail('unreachable '+to)
}
function descend(i){
 let d=play(play(at(i),'land'),'mine')
 for(let floor=1;floor<=3;floor++){
  assert.equal(d.mine.floor,floor)
  const {order}=E.cave(d.mine)
  assert.equal(E.change(d,'descend'),null)
  for(const p of [...order,90]){
   for(const [x,y] of route(d.mine,p))d=play(d,'step',x,y)
   d=play(d,p===90?'descend':'switch')
  }
 }
 return d
}
test('six solvable cave systems and guardians with equivalent peaceful rewards',()=>{
 for(let i=0;i<6;i++){
  let d=descend(i)
  assert.equal(d.spirits,1<<i)
  const battle=play(d,'mode',1)
  assert.equal(E.change(battle,'song',0),null)
  const f=E.fight(battle)
  assert.equal(E.change(battle,'win',f),null)
  while(f.hp&&f.enemy)E.tick(f,f.skill===0?'skill':'attack')
  assert.ok(f.hp)
  const won=play(battle,'win',f)
  for(const note of E.melody(d))d=play(d,'song',note)
  assert.equal(d.relics,1<<i)
  assert.equal(d.ore,won.ore)
  assert.equal(d.mine,null)
  assert.notDeepEqual(E.cave(play(d,'mine').mine),E.cave(play(play(at(i),'land'),'mine').mine))
 }
})
test('P174 every spirit lasts across maps and adds a point of health',()=>{
 let d=E.start()
 for(let i=0;i<6;i++){
  const [x,y]=E.regions[i].pos
  assert.equal(E.fight(d).hp,12+i)
  d=play({...d,x,y},'land')
  const first=play(d,'mine')
  d=first
  for(const cell of [...E.cave(first.mine).order,90]){
   for(const [dx,dy] of route(d.mine,cell))d=play(d,'step',dx,dy)
   d=play(d,cell===90?'descend':'switch')
  }
  d=JSON.parse(JSON.stringify(play(d,'leave')))
  assert.equal(d.spirits,(1<<(i+1))-1)
  const [otherX,otherY]=E.regions[(i+3)%6].pos
  assert.equal(E.fight({...d,x:otherX,y:otherY}).hp,13+i)
  assert.equal(play(d,'dive').dive.air,66)
 }
})

test('corrupt snapshots, impossible positions, duplicate rewards and invalid actions rejected',()=>{
 const d=play(play(at(2),'land'),'mine')
 for(const patch of [{extra:1},{x:NaN},{y:-1},{ore:1.4},{wrecks:1},{relics:4},{species:1},{parts:[0,,1]},{mine:{...d.mine,p:100}},{mine:{...d.mine,floor:4}},{dive:{x:0,y:1,air:2}}])
  assert.equal(E.valid({...d,...patch}),false)
 for(const op of [['step',0,0],['step',1,1],['step',0,-1],['upgrade',-1],['mode',2],['toString']])
  assert.equal(E.change(d,...op),null)
})
test('every target reachable with stock vessel in each wind direction',()=>{
 for(const region of E.regions)for(let day=1;day<=4;day++){
  const [x,y]=region.pos
  let d=E.start()
  for(let n=0;n<110&&Math.hypot(x-d.x,y-d.y)>=9;n++)d=E.sail(d,x-d.x,y-d.y,day,boat)
  assert.equal(E.near(d),E.regions.indexOf(region))
 }
})
test('telegraphed attacks respect dodge, guard, cooldown and difficulty',()=>{
 const d=play(descend(0),'mode',1)
 assert.ok(E.fight(play(d,'level',0)).delay>E.fight(play(d,'level',2)).delay)
 for(const [key,damage] of [['guard',1],['dodge',0],['',4]]){
  const f=E.fight(d),hp=f.hp
  for(let t=1;t<f.delay;t++)E.tick(f,'')
  E.tick(f,key)
  assert.equal(f.hp,hp-damage)
 }
 const f=E.fight(d)
 E.tick(f,'skill')
 const left=f.enemy
 for(let n=0;n<10;n++)E.tick(f,'skill')
 assert.equal(f.enemy,left)
})
test('snapshot rejected across regions, floors, invalid notes and oxygen',()=>{
 const d=descend(1)
 assert.equal(E.valid({...d,mine:{...d.mine,notes:4}}),false)
 assert.equal(E.valid({...d,mine:{...d.mine,region:5}}),false)
 const v=play(play(at(0),'land'),'dive')
 for(const air of [0,55,-1,1.2,'10'])assert.equal(E.valid({...v,dive:{...v.dive,air}}),false)
 assert.equal(E.change(v,'upgrade',3),null)
})
test('peaceful retry resets wrong notes and never consumes materials',()=>{
 const d=descend(4),notes=E.melody(d)
 const retry=play(play(d,'song',notes[0]),'song',(notes[1]+1)%3)
 assert.deepEqual(retry,d)
})
test('underwater tunnels lock movement to passages, preserve oxygen and award a single specimen',()=>{
 let d=play(play(at(2),'land'),'dive')
 assert.equal(E.change(d,'grotto'),null)
 for(let n=0;n<6;n++)d=play(d,'step',0,1)
 d=play(d,'grotto')
 assert.equal(d.dive.air,48)
 assert.equal(E.change(d,'step',0,-1),null)
 const m={region:2,seed:0,floor:1,p:0}
 for(const [x,y] of route(m,E.cave(m).walk[8]))d=play(d,'step',x,y)
 d=play(d,'sample')
 assert.equal(E.change(d,'sample'),null)
 assert.equal(d.species>>12,4)
 assert.equal(play(d,'surface').dive,null)
})
