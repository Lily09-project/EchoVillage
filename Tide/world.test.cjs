const test=require('node:test')
const assert=require('node:assert/strict')
const {regions,pathfind,stops,solve}=require('./world.js')
const names='回聲港 霧笛礁 松脂島 珊瑚灣 風箏丘 沉鐘城 白鹽港 紅帆埠 琥珀林 月鯨海 極光臺 無名驛'.split(' ')
// Independent walkthroughs, button indices in order. Invalid input may not advance a goal.
const routes=['201','101','120','021','102','001','110','021','201','120','220','012']
test('voyage order, interiors and individual challenges',()=>{
 assert.deepEqual(regions.map(r=>r.name),names)
 assert.equal(new Set(regions.flatMap(r=>r.rooms)).size,24)
 routes.forEach((r,i)=>{
  assert.equal(solve(i,'').won,false)
  assert.equal(solve(i,'9').won,false)
  assert.equal(solve(i,r.slice(0,-1)).won,false)
  assert.equal(solve(i,r.slice(0,-1)+(Number(r[2])+1)%3).won,false)
  assert.equal(solve(i,r).won,true,names[i])
 })
})
test('all destinations are reachable on foot and with shortcuts',()=>{
 for(let i=0;i<12;i++) for(let room=0;room<3;room++){
  const map=stops(i,room)
  for(const dest of map.points){
   const steps=pathfind(map,map.start,dest)
   assert.deepEqual(steps.at(-1),dest)
   let [x,y]=map.start
   for(const [u,v] of steps){
    assert.ok(map.floor(u,v))
    assert.equal(Math.abs(u-x)+Math.abs(v-y),1)
    x=u;y=v
   }
   assert.equal(pathfind(map,dest,map.start).length,steps.length)
  }
  assert.deepEqual(pathfind(map,map.start,[-1,0]),[])
  assert.deepEqual(pathfind(map,map.start,map.start),[])
 }
})
test('all challenges expose progress for three feedback stations',()=>{
 routes.forEach((r,i)=>{
  for(let n=0;n<=3;n++)assert.equal(solve(i,r.slice(0,n)).progress,n)
  const outcomes=Array.from({length:27},(_,j)=>solve(i,j.toString(3).padStart(3,'0')))
  assert.equal(outcomes.filter(x=>x.won).length,1)
 })
})
