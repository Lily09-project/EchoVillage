const test=require('node:test')
const assert=require('node:assert/strict')
const S=require('./saga.js'),A=require('./arch.js'),H=require('./home.js'),People=require('./people.js')
const world=()=>({a:A.start(H),s:{...require('./rules.js').start()}})
// Raises exactly the thing a letter asks for, in a way the real record accepts.
function fulfil(a,s,check,n){
 const t=a.townsfolk,h=a.homestead,v=a.seafaring,bits=(1<<Math.min(n,30))-1
 const set={day:()=>{s.day=Math.max(s.day,n)},talk:()=>t.seen.fill(1,0,n),heart:()=>t.heart.fill(8,0,n),done:()=>{for(let i=0,left=n;i<100;i++){t.done[i]=Math.min(3,left);left-=t.done[i]}},
  mend:()=>t.ties.fill(1,0,n),serve:()=>{t.shops[0]=[n,1,0,t.shops[0][3]]},perfect:()=>{t.shops[1]=[n,1,0,n]},votes:()=>{s.votes=[0,0,0]},event:()=>{a.happenings.seen.fill(1,0,n);a.happenings.last=Math.min(s.day,99)},
  wear:()=>{a.wardrobe.wear=[0,0,0,0,0,0,0,0,0,0,0]},find:()=>{a.courier.finds=bits},farm:()=>{a.home.xp[0]=n},grown:()=>h.store.fill(1,0,n),look:()=>{h.look[0]=1},barrel:()=>{h.pressed=n},meal:()=>{h.meals=[...Array(n).keys()]},
  herd:()=>{h.herd=Array(n).fill([0,0,0,3,3,2,1,0,0])},ribbon:()=>{h.ribbons=[n,0,0]},cat:()=>{h.cat=[Math.min(3,n),Math.max(0,Math.min(3,n-3)),0,0]},caught:()=>{v.caught=n},fish:()=>v.best.fill(9,0,n),rod:()=>{v.rod=n},hull:()=>{v.hull=n},
  crew:()=>{v.crew=[...Array(n).keys()]},trip:()=>{v.trips[0]=n},tale:()=>{for(let i=0,left=n;i<12;i++){v.isles[i]=Math.min(4,left);left-=v.isles[i]}},keep:()=>{v.isles.fill(4,0,n);v.picks.fill(0,0,n)},rescue:()=>{v.rescues=n},isle:()=>{a.visited=bits},
  small:()=>a.isles.picks.fill(0,0,n),chart:()=>{a.journey.charted=bits},floor:()=>{a.journey.floor=n},play:()=>{a.arcade.best.fill(60,0,n)}}
 set[check]()
}
test('a hundred letters, one from every neighbour, each with its own words',()=>{
 assert.equal(S.letters.length,100);assert.equal(S.chapters.length,10)
 assert.deepEqual(S.letters.map(m=>m.from).sort(),People.list.map(p=>p.name).sort())
 assert.equal(new Set(S.letters.map(m=>m.text)).size,100);assert.ok(S.letters.every(m=>S.checks[m.check]&&m.n>0))
})
test('no letter opens early and the whole road can be walked to the end',()=>{
 for(const pick of [0,1]){
  const {a,s}=world()
  S.letters.forEach((m,k)=>{
   if(S.count(a,s,k)<m.n){assert.equal(S.act(a,s,'read',pick),false,m.title);fulfil(a,s,m.check,m.n)}
   if(k%10===9)assert.equal(S.act(a,s,'read'),false)
   assert.ok(S.act(a,s,'read',k%10===9?pick:-1),(k+1)+m.name);assert.ok(S.valid(a.saga,s.day))
  })
  assert.equal(a.saga.stage,100);assert.equal(S.act(a,s,'read'),false)
 }
})
test('twelve endings are closed until earned and each can be reached',()=>{
 const need=[a=>{},a=>fulfil(a,0,'trip',10),a=>{a.home.xp[0]=500},a=>fulfil(a,0,'meal',40),a=>{fulfil(a,0,'fish',60);fulfil(a,0,'rescue',5)},a=>fulfil(a,0,'keep',12),a=>fulfil(a,0,'done',300),a=>{a.homestead.cat=[3,3,3,0]},a=>{a.kin.partner=0},a=>fulfil(a,0,'perfect',60),a=>{a.story={page:30,port:0}},(a,s)=>{s.day=112;fulfil(a,s,'heart',50)}]
 assert.equal(S.endings.length,12);assert.equal(new Set(S.endings.map(e=>e.text)).size,12)
 need.forEach((give,k)=>{
  const {a,s}=world();s.day=9;assert.equal(S.act(a,s,'end',k),false)
  a.saga.stage=100;const trait={1:'海',2:'土',3:'人',10:'夢'}[k]
  a.saga.picks=S.chapters.map(r=>Math.max(0,r.choices.findIndex(x=>x.trait===trait)))
  if(k)assert.equal(S.act(a,s,'end',k),false,S.endings[k].title)
  give(a,s);assert.ok(S.act(a,s,'end',k),S.endings[k].title);assert.equal(S.act(a,s,'end',k),false);assert.ok(S.valid(a.saga,s.day))
 })
})
test('a damaged story is refused',()=>{
 for(const patch of [{stage:101},{stage:10},{picks:[]},{ends:Array(12).fill(1)},{picks:Array(10).fill(0)}])assert.equal(S.valid({...S.start(),...patch},9),false)
})
