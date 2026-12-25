const test=require('node:test'),assert=require('node:assert/strict')
const N=require('./annals.js'),A=require('./arch.js'),H=require('./home.js'),T=require('./townsfolk.js'),F=require('./seafaring.js'),People=require('./people.js')
const world=(day=1)=>{const a=A.start(H),s={day,end:-1,energy:6,bag:[2,2,2],bread:2,built:[0,0,0]};N.wake(a,s);return {a,s}}
test('a year ends with five prizes, the purse is paid once and last year decides this one',()=>{
 const {a,s}=world(100);a.home.xp[0]+=3000;const before=a.home.coins
 for(s.day=101;s.day<113;s.day++)assert.ok(N.wake(a,s));s.day=113;assert.ok(N.wake(a,s))
 const last=a.annals.past.at(-1);assert.equal(last[0],1);assert.equal(last[1],1);assert.equal(a.home.coins-before,last.slice(1,6).reduce((n,k)=>n+(N.purse[k]??0),0));const paid=a.home.coins
 assert.ok(N.wake(a,s));assert.equal(a.home.coins,paid);assert.equal(N.theme(a,113),-1)
 const rate=T.rate(a,113,0),talk=(()=>{const b=structuredClone(a);T.act(b,s,'talk',3);return b.townsfolk.heart[3]})(),more=[...Array(20)].filter(()=>{const ok=F.act(a,s,'cast',0);return ok}).length
 for(const k of [0,1,2,3,4]){const b=structuredClone(a);b.seafaring.cast=[0,0];assert.ok(N.act(b,s,'theme',k));assert.ok(!N.act(b,s,'theme',k));assert.equal(N.theme(b,113),k);assert.equal(N.theme(b,224),k);assert.equal(N.theme(b,225),-1)
  if(k===0)assert.ok(Math.abs(T.rate(b,113,0)-rate-.1)<1e-9)
  if(k===1)assert.equal([...Array(20)].filter(()=>F.act(b,s,'cast',0)).length,more+1)
  if(k===3){T.act(b,s,'talk',3);assert.equal(b.townsfolk.heart[3],talk+1)}
 }
 assert.ok(N.valid(a.annals,113));assert.ok(!N.valid(a.annals,50))
})
test('neighbours really move and change trades, and advice decides what happens',()=>{
 const {a,s}=world(1);let moved=0
 for(s.day=1;s.day<=600;s.day++){
  const turn=N.turnOf(s.day),w=N.wish(a,turn)
  if(s.day%6===2){assert.ok(N.act(a,s,'advise',turn%2?1:2));assert.ok(!N.act(a,s,'advise',1))}
  const was=N.life(a,w.i);s.day++;N.wake(a,s);s.day--
  if((s.day)%6===0){const now=N.life(a,w.i);if(turn%2){moved++;assert.equal(w.kind?now.job:now.home,w.kind?w.name:w.to)}else assert.deepEqual([now.job,now.home],[was.job,was.home])}
  assert.ok(N.valid(a.annals,s.day+1),'day '+s.day)
 }
 assert.ok(moved>40);assert.ok(a.annals.lives.length>20);for(const i of N.keepers)assert.equal(N.life(a,i).job,People.list[i].job)
})
test('families arrive one by one, only onto free lots, and tell three things each',()=>{
 const {a,s}=world(1);a.townsfolk.heart.fill(20);s.built=[1,1,1];let coins=0
 for(s.day=1;s.day<120;s.day++){
  const k=N.waiting(a,s);if(k>=0){assert.equal(k,a.annals.folks.length);assert.ok(N.act(a,s,'welcome',(k*5)%12));assert.ok(!N.act(a,s,'welcome',(k*5)%12))}
  a.annals.folks.forEach((_,j)=>{while(N.chapter(a.annals,j,s.day)){const b=a.home.coins;assert.ok(N.act(a,s,'hear',j));coins+=a.home.coins-b}})
  assert.ok(N.valid(a.annals,s.day))
 }
 assert.equal(a.annals.folks.length,12);assert.equal(coins,12*70);assert.equal(N.people(a),112);assert.ok(N.families.every(f=>f.lines.length===3&&A.islands.includes(f.from)))
 const free=()=>true,seen=N.crowd(a.annals,5,1,free);assert.equal(new Set(seen.map(r=>r.x+','+r.y)).size,12)
})
test('broken chronicles are refused and an old save simply starts one',()=>{
 const d=N.start();assert.ok(N.valid(d,1))
 for(const bad of [null,{...d,extra:1},{...d,lives:[[67,2,-1]]},{...d,lives:[[1,1,1],[1,2,2]]},{...d,folks:[[12,1,0]]},{...d,folks:[[1,1,0],[1,1,0]]},{...d,past:[[1,0,1,1,1,1,-1]]},{...d,log:[[1,9,0,0]]},{...d,base:[1,2]}])assert.ok(!N.valid(bad,40),JSON.stringify(bad))
 const {a}=world(300);assert.equal(a.annals.year,3);assert.equal(a.annals.past.length,0)
})
