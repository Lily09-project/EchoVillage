const test=require('node:test'),assert=require('node:assert/strict')
const S=require('./shores.js'),A=require('./arch.js'),H=require('./home.js'),R=require('./stroll.js')
const world=()=>{const a=A.start(H),s={end:-1,day:4,energy:6,bag:[5,5,5],built:[true,true,true]};a.home.coins=1000;return [a,s]}
const next=(m,g,x,y)=>{
 const slick=(a,b)=>m.at(a,b)==='i',out=[]
 for(const [a,b] of R.sides){
  if(!S.walk(m,g,x+a,y+b))continue
  out.push(slick(x+a,y+b)?R.skid((u,v)=>S.walk(m,g,u,v),slick,x,y,a,b):[x+a,y+b])
 }
 return out
}
// Marks passed while sliding count too, just as they do in play.
const passed=(from,to)=>{const n=Math.max(Math.abs(to[0]-from[0]),Math.abs(to[1]-from[1])),out=[];for(let j=0;j<=n;j++)out.push([from[0]+Math.sign(to[0]-from[0])*j,from[1]+Math.sign(to[1]-from[1])*j]);return out}
function explore(i,found){
 const m=S.land(i),g0=S.state(i,found),key=(x,y,g)=>[x,y,g.wind,g.level,g.turn.join('')].join(),seen=new Map(),start=[...m.dock,g0]
 const queue=[start],touched=new Set(),edges=new Map();seen.set(key(...start),start)
 for(let q=0;q<queue.length;q++){
  const [x,y,g]=queue[q],here=key(x,y,g)
  const add=(u,v,h)=>{const k=key(u,v,h);if(!seen.has(k)){seen.set(k,1);queue.push([u,v,h])}if(!edges.has(k))edges.set(k,[]);edges.get(k).push(here)}
  for(const to of next(m,g,x,y)){for(const p of passed([x,y],to))touched.add(p.join());add(...to,g)}
  for(const [u,v,c] of S.jumps(m,g,x,y))add(u,v,{...g,...c})
 }
 const back=new Set([key(...start)]),line=[...back]
 while(line.length)for(const k of edges.get(line.pop())??[])if(!back.has(k)){back.add(k);line.push(k)}
 return {m,touched,trapped:queue.filter(([x,y,g])=>!back.has(key(x,y,g))).length}
}
const close=(t,[x,y],r)=>{for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(t.has((x+a)+','+(y+b)))return true;return false}
test('every island can be walked to all five marks, and back, whatever is switched on the way',()=>{
 for(const i of [1,3,4,5,6,7,8,9,10,11]){
  const {m,touched,trapped}=explore(i,0)
  if(![3,9].includes(i)){m.marks.forEach((p,k)=>assert.ok(close(touched,p,i===10?0:1),S.names[i]+' mark '+k));assert.equal(trapped,0,S.names[i]+' traps')}
  for(const p of [m.houses.map(([x,y])=>[x,y+1]),[[m.stall[0],m.stall[1]+1],[m.spot[0],m.spot[1]+1],[28,40],[30,40]],m.gather(4),m.gather(99)].flat())assert.ok(close(touched,p,1),S.names[i]+' '+p)
  assert.equal(m.gather(7).length,3)
 }
})
test('felled pines open the pine forest one stream at a time',()=>{
 let found=0
 for(let k=0;k<5;k++){const {m,touched}=explore(2,found);assert.ok(close(touched,m.marks[k],1),'pine '+k);if(k<4)assert.ok(!close(touched,m.marks[k+1],1),'pine '+(k+1)+' too early');found|=1<<k}
})
test('tides and whales leave enough time to cross at a walking pace',()=>{
 for(const [i,period] of [[3,S.tide],[9,S.breath]]){
  const m=S.land(i),step=1/6,slots=Math.round(period/step),seen=new Uint8Array(S.W*S.H*slots),queue=[[...m.dock,0]],touched=new Set()
  for(let q=0;q<queue.length;q++){
   const [x,y,t]=queue[q],n=(t+1)%slots,g={...S.state(i),t:n*step+.01}
   touched.add(x+','+y)
   for(const [a,b] of [[0,0],...R.sides]){const u=x+a,v=y+b,k=(u+v*S.W)*slots+n;if(u>=0&&v>=0&&u<S.W&&v<S.H&&!seen[k]&&S.walk(m,g,u,v)){seen[k]=1;queue.push([u,v,n])}}
  }
  m.marks.forEach((p,k)=>assert.ok(close(touched,p,0),S.names[i]+' '+k))
 }
})
test('every salt garden can be solved by pushing',()=>{
 S.yards.forEach((_,k)=>{
  const m=S.land(6),first=S.blocks(k),code=(p,b)=>p.join()+'|'+b.map(q=>q.join()).sort().join(';')
  const [gx,gy]=[m.marks[k][0],m.marks[k][1]-1],queue=[[[gx,gy],first]],seen=new Set([code(...queue[0])])
  let won=false
  for(let q=0;q<queue.length&&!won&&q<4e5;q++){
   const [[x,y],b]=queue[q]
   for(const [a,c] of R.sides){
    const g=S.state(6);g.salt[k]=b.map(p=>[...p]);let to=[x+a,y+c]
    if(!S.walk(m,g,...to)){if(S.shove(m,g,...to,a,c)<0)continue;to=[x,y]}
    if(to[1]>gy)continue
    if(S.settled(g,k)){won=true;break}
    const n=code(to,g.salt[k]);if(!seen.has(n)){seen.add(n);queue.push([to,g.salt[k]])}
   }
  }
  assert.ok(won,'garden '+k)
 })
})
test('marks pay once, gathering is three a day and the hold follows the hull',()=>{
 const [a,s]=world(),c=a.home.coins
 for(let k=0;k<5;k++)assert.ok(S.act(a,s,'mark',4,k))
 assert.equal(a.home.coins,c+5*8+60);assert.ok(!S.act(a,s,'mark',4,0));assert.ok(!S.act(a,s,'mark',0,0));assert.ok(S.done(a.shores,4))
 for(let k=0;k<3;k++)assert.ok(S.act(a,s,'pick',4,k));assert.ok(!S.act(a,s,'pick',4,1));assert.equal(a.shores.hold[4],3)
 assert.ok(!S.act(a,s,'buy',4,4,10));assert.ok(S.act(a,s,'buy',4,4,9));assert.equal(S.full(a.shores),12);assert.ok(!S.act(a,s,'buy',4,4,1))
 assert.ok(!S.act(a,s,'sell',4,4,1));const before=a.home.coins;assert.ok(S.act(a,s,'sell',9,4,12));assert.equal(a.home.coins,before+12*S.offer(9,4,4))
 assert.ok(S.valid(a.shores,4));s.day++;assert.ok(S.act(a,s,'pick',4,0))
})
test('trade always gains by carrying goods away and never by standing still',()=>{
 for(let day=1;day<60;day++)for(let i=0;i<12;i++){
  assert.ok(S.wanted(i,day)!==i)
  for(let k=0;k<12;k++)if(i!==k)assert.ok(S.offer(i,k,day)>S.price(k,k,day)*.95,day+' '+i+' '+k)
 }
})
test('broken shore records are refused',()=>{
 const ok=S.start();assert.ok(S.valid(ok,3))
 for(const bad of [null,{},{...ok,x:1},{...ok,found:Array(12).fill(32)},{...ok,found:[1,...Array(11).fill(0)]},{...ok,hold:Array(11).fill(0)},{...ok,picks:[9,Array(12).fill(0)]},{...ok,deal:[1,Array(12).fill(11)]},{...ok,sold:-1},{...ok,found:Array(12)}])assert.ok(!S.valid(bad,3))
})
