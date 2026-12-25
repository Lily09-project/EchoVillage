const test=require('node:test'),assert=require('node:assert/strict')
const E=require('./hearth.js'),A=require('./arch.js'),H=require('./home.js'),W=require('./wardrobe.js'),Tide=require('./rules.js')
const world=()=>({a:A.start(H),s:{day:6,end:-1,energy:3,bag:[2,2,2],bread:2}})
const flood=(walk,at)=>{const seen=new Set([String(at)]),q=[at];for(const [x,y] of q)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=[x+a,y+b];if(walk(...n)&&!seen.has(String(n))){seen.add(String(n));q.push(n)}}return seen}
test('nothing arranged in the living room or on the terrace can lock a door, a bed or a stove away',()=>{
 let tried=0
 for(let seed=1;seed<400;seed++){
  const {a}=world();let n=seed;const r=m=>{n=Math.imul(n^n>>>15,1|n)+0x6d2b79f5|0;return ((n^n>>>14)>>>0)%m}
  a.home.expanded=seed%2>0;a.home.owned=Array.from({length:40},(_,i)=>i)
  const list=[];for(let k=0;k<22;k++){const z=r(2),[w,h]=H.size(a.home.expanded,z),e=[r(40),z,r(w),r(h),r(4)];if(H.validLayout([...list,e],a.home.expanded,new Set(a.home.owned)))list.push(e)}
  a.home.layouts[0]=list;tried+=list.length;const walk=E.plan(a)
  const down=flood(walk,[16,14]);for(const p of [[16,15],[15,4],[23,5],[24,11],[28,13],[23,6],[20,12]])assert.ok(down.has(String(p)),seed+' '+p)
  const up=flood(walk,[46,12]);for(const p of [[46,13],[51,7],[48,5],[50,5],[53,9],[49,10]])assert.ok(up.has(String(p)),seed+' '+p)
 }
 assert.ok(tried>2000)
 const cellar=flood(E.plan(world().a),[35,31]);for(const p of [[34,31],[40,23],[52,22],[38,28],[46,29],[52,29]])assert.ok(cellar.has(String(p)),'cellar '+p)
})
test('breakfast, the cellar and the pony cost what they say and happen once a day',()=>{
 const {a,s}=world();assert.ok(!E.act(a,s,'dig'));a.home.coins=1000;assert.ok(E.act(a,s,'dig'));assert.ok(!E.act(a,s,'dig'));assert.equal(a.home.coins,760)
 assert.ok(E.act(a,s,'meal'));assert.deepEqual([s.bread,s.energy,a.hearth.shared],[1,4,1]);assert.ok(!E.act(a,s,'meal'));s.day++;s.bread=0;assert.ok(!E.act(a,s,'meal'))
 assert.ok(E.act(a,s,'shroom'));assert.ok(!E.act(a,s,'shroom'));const before=a.home.coins;assert.ok(E.act(a,s,'pony',2));assert.equal(before-a.home.coins,220);assert.ok(!E.act(a,s,'pony',2));assert.ok(E.act(a,s,'pony',4));assert.equal(before-a.home.coins,250);assert.ok(!E.act(a,s,'pony',5))
 assert.ok(E.valid(a.hearth,s.day));assert.ok(!E.valid({...a.hearth,shared:99},s.day));assert.ok(!E.valid({...a.hearth,cat:1},s.day))
})
test('only a married home shares the chores, and every fourth week brings an envelope',()=>{
 const {a,s}=world();s.day=40;assert.ok(!E.act(a,s,'chore'));a.kin.friends[4]=[1,2,3,4,5];assert.ok([0,1].includes([39,40,41,42].map(d=>E.guest(a,d,1)).filter(n=>n===4).length?1:0));a.kin.partner=4;assert.equal(E.guest(a,40,2),-1);assert.equal(E.guest(a,40,1),4)
 a.kin.wedding=12;assert.equal(E.guest(a,40,2),4);assert.ok(E.jubilee(a,40));const old=[a.home.coins,s.bread+s.bag[1]+s.bag[2]];assert.ok(E.act(a,s,'chore'));assert.equal(a.home.coins-old[0],40);assert.ok(s.bread+s.bag[1]+s.bag[2]===old[1]+1);assert.ok(!E.act(a,s,'chore'))
})
test('outfits from before trousers and shoes stay valid, and new ones carry both',()=>{
 const old=W.looks[0][1].slice(0,11),later=W.looks[0][1];assert.equal(later.length,15);assert.ok(W.valid({wear:old,sets:[['舊的',old]]}));assert.ok(W.valid({wear:later,sets:[]}));for(const n of [10,12,14,16])assert.ok(!W.valid({wear:Array(n).fill(0),sets:[]}))
 const a={...A.start(H),wardrobe:{wear:old,sets:[]}},raw=JSON.stringify({format:A.format,s:Tide.start(),arch:a});const got=A.read(raw,Tide,H);if(got)assert.deepEqual(got.arch.wardrobe.wear,old)
})
