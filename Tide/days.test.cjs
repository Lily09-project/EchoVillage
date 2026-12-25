const test=require('node:test'),assert=require('node:assert/strict')
const A=require('./arch.js'),H=require('./home.js'),W=require('./wardrobe.js'),Tide=require('./rules.js'),Harbor=require('./harbor.js')
const Manor=require('./manor.js'),Errand=require('./errand.js'),Cabin=require('./cabin.js'),Parlor=require('./parlor.js'),Exhibit=require('./exhibit.js'),Trail=require('./trail.js'),Ripple=require('./ripple.js'),Heir=require('./heir.js'),Diary=require('./diary.js')
const Happenings=require('./happenings.js'),Townsfolk=require('./townsfolk.js'),Seafaring=require('./seafaring.js')
const added={manor:Manor,errand:Errand,cabin:Cabin,parlor:Parlor,exhibit:Exhibit,trail:Trail,ripple:Ripple,heir:Heir,diary:Diary}
const world=(day=6)=>{const s={...Tide.start(),day},a=A.start(H);a.home.coins=5000;return {a,s}}
const flood=(walk,at)=>{const seen=new Set([String(at)]),q=[at];for(const [x,y] of q)for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=[x+i,y+j];if(walk(...n)&&!seen.has(String(n))){seen.add(String(n));q.push(n)}}return seen}
const beside=(seen,x,y,r=2)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(seen.has(String([x+i,y+j])))return true;return false}
const town=flood(Harbor.walk,[128,130])
const holds=(a,s)=>{for(const [name,rules] of Object.entries(added))assert.ok(rules.valid(a[name],s.day),name)}

test('a save from before these pages opens with all nine of them empty, and a damaged one is refused',()=>{
 const base=Tide.start(),arch=A.start(H),old=structuredClone(arch);for(const name of Object.keys(added))delete old[name]
 const got=A.read(JSON.stringify({version:11,rev:3,base,arch:old}),Tide,H);assert.ok(got);assert.equal(got.version,A.format);assert.equal(got.rev,3)
 for(const [name,rules] of Object.entries(added))assert.deepEqual(got.arch[name],rules.start())
 const again=A.read(JSON.stringify(got),Tide,H);assert.deepEqual(again,got)
 const wrong={manor:{land:64,items:[],made:0},errand:{...Errand.start(),out:[10,1]},cabin:{...Cabin.start(),gear:[4,0,0,0,0,0]},parlor:{...Parlor.start(),bought:Array(10).fill(8)},exhibit:{...Exhibit.start(),stands:[...Array(22).fill(-1),5,5]},trail:{...Trail.start(),pick:[1,-1,-1,-1,-1,-1]},ripple:{log:[[1,20,0]],seen:1},heir:{...Heir.start(),head:3},diary:{page:2,last:0,quiet:0}}
 for(const [name,bad] of Object.entries(wrong)){
  assert.equal(A.read(JSON.stringify({...got,arch:{...got.arch,[name]:bad}}),Tide,H),null,name)
  assert.equal(A.read(JSON.stringify({...got,arch:{...got.arch,[name]:{...added[name].start(),extra:1}}}),Tide,H),null,name)
 }
})
test('land is bought next to land, holds one thing per tile, and pays back what it says',()=>{
 const {a,s}=world();a.home.coins=1e5
 assert.ok(!Manor.act(a,s,'buy',0));assert.ok(!Manor.act(a,s,'put',0,0,0));assert.ok(Manor.act(a,s,'buy',2));assert.ok(!Manor.act(a,s,'buy',2));assert.ok(!Manor.act(a,s,'buy',5))
 for(const k of [0,1,3,4,5])assert.ok(Manor.act(a,s,'buy',k),k);assert.equal(a.manor.land,63)
 const spent=Manor.prices.slice(0,6).reduce((x,y)=>x+y,0);assert.equal(a.home.coins,1e5-spent)
 let n=0;Manor.kinds.forEach((e,k)=>{let ok=false;for(let y=0;y<Manor.H&&!ok;y++)for(let x=0;x<Manor.W&&!ok;x++)ok=Manor.act(a,s,'put',k,x,y);assert.ok(ok,e.name);n+=e.price})
 assert.equal(a.home.coins,1e5-spent-n);assert.ok(Manor.valid(a.manor,s.day))
 const [k,x,y]=a.manor.items[0];assert.ok(!Manor.act(a,s,'put',k,x,y))
 assert.ok(!Manor.act(a,s,'gather'));s.day+=9;const ripe=Manor.ripe(a.manor,s.day).length,had=[a.home.coins,s.bread,s.bag[2]];assert.ok(ripe>2);assert.ok(Manor.act(a,s,'gather'));assert.ok(!Manor.act(a,s,'gather'))
 assert.ok(a.home.coins>had[0]&&s.bread>had[1]&&s.bag[2]>=had[2]);while(a.manor.items.length){const [,u,v]=a.manor.items[0];assert.ok(Manor.act(a,s,'take',u,v))}
 assert.ok(a.home.coins<=1e5-spent);a.home.coins=0;assert.ok(!Manor.act(a,s,'put',0,0,0))
})
test('the land, the annexe, the gangway and every story and secret can be walked to',()=>{
 assert.ok(town.size>5000);for(const [x,y] of [[163,156],[174,150],[135,214]])assert.ok(beside(town,x,y),x+' '+y)
 for(let k=0;k<6;k++){const [x,y]=[Manor.X+(k%2)*Manor.W/2+3,Manor.Y+(k>>1)*Manor.H/3+3];assert.ok(beside(town,Math.floor(x),Math.floor(y)),'lot '+k)}
 for(const e of Errand.list)if(e.at)assert.ok(beside(town,...e.at),e.name)
 for(const t of Trail.tales)for(const q of t.steps)assert.ok(beside(town,...q.at),t.title+' '+q.todo)
 for(const r of Trail.secrets)assert.ok(beside(town,...r.at),r.name)
})
test('the cat goes out, comes back after the days it said, and brings one of three endings',()=>{
 const {a,s}=world();assert.ok(!Errand.act(a,s,'send',0));a.home.cat=true;assert.ok(!Errand.act(a,s,'send',4));const seen=new Set
 for(let n=0;n<60;n++){
  const k=n%10,free=Errand.can(a,k),sent=Errand.act(a,s,'send',k);assert.equal(!!sent,!!free);if(!sent)continue
  assert.ok(!Errand.act(a,s,'send',0));assert.ok(!Errand.act(a,s,'welcome'));s.day+=Errand.list[k].days;const coins=a.home.coins;assert.ok(Errand.act(a,s,'welcome'));assert.ok(a.home.coins>coins);seen.add(a.errand.log.at(-1)[2]);assert.ok(Errand.valid(a.errand,s.day))
 }
 assert.deepEqual([...seen].sort(),[0,1,2]);assert.ok(a.errand.log.length<=12);for(let k=0;k<10;k++)assert.equal(Errand.tales[k].length,3)
 const dig=()=>require('./homestead.js').act(structuredClone(a),s,'dig');assert.ok(dig());assert.ok(Errand.act(a,s,'send',1));assert.ok(!dig());assert.ok(Errand.act(a,s,'call'));assert.equal(a.errand.out,null)
})
test('every room of every ship can be walked, and its fittings do what they cost',()=>{
 for(let n=0;n<5;n++){const seen=flood(Cabin.plan(n),[Cabin.left(0)+5,12]);for(let k=0;k<=n;k++)assert.ok(beside(seen,Cabin.left(k)+5,11,1),n+' '+k)}
 const {a,s}=world(),before=Cabin.gain(a,'voyage',s.day);assert.ok(Cabin.act(a,s,'fit',0));assert.equal(a.home.coins,5000-Cabin.cost(0,0));assert.ok(Cabin.gain(a,'voyage',s.day)>before);assert.ok(!Cabin.act(a,s,'fit',5))
 a.seafaring.hull=4;for(let k=0;k<6;k++)while(a.cabin.gear[k]<3){a.home.coins=5000;assert.ok(Cabin.act(a,s,'fit',k))}assert.ok(!Cabin.act(a,s,'fit',0))
 assert.ok(!Cabin.act(a,s,'keep',3));a.seafaring.best[3]=20;assert.ok(!Cabin.act(a,s,'tour'));assert.ok(Cabin.act(a,s,'keep',3));assert.ok(!Cabin.act(a,s,'keep',3));assert.ok(Cabin.act(a,s,'tour'));assert.ok(!Cabin.act(a,s,'tour'));assert.ok(Cabin.act(a,s,'free',3))
 s.bread=1;assert.ok(!Cabin.act(a,s,'meal'));a.seafaring.crew=[0];assert.ok(Cabin.act(a,s,'meal'));assert.equal(s.bread,0);assert.ok(Cabin.valid(a.cabin,s.day))
})
test('a shop opens its shelf to regulars, once each, and nobody is locked in',()=>{
 const {a,s}=world(),seen=flood(Parlor.walk,[8,12]);assert.ok(seen.has('8,'+(Parlor.H-1)));for(const p of [[8,7],[8,4],[4,6],[14,10]])assert.ok(beside(seen,...p,1),p)
 assert.ok(!Parlor.act(a,s,'buy',2,0));assert.ok(Parlor.act(a,s,'visit',2));assert.ok(!Parlor.act(a,s,'visit',2));assert.ok(Parlor.act(a,s,'buy',2,0));assert.ok(!Parlor.act(a,s,'buy',2,0));assert.ok(!Parlor.act(a,s,'buy',2,1))
 for(let n=0;n<7;n++){s.day++;assert.ok(Parlor.act(a,s,'visit',2))}assert.ok(Parlor.act(a,s,'buy',2,1)&&Parlor.act(a,s,'buy',2,2));assert.equal(a.home.coins,5000-Parlor.prices.reduce((x,y)=>x+y,0));assert.equal(Parlor.goods.flat().length,30)
})
test('only what you own goes on show, and each thing stands in one place',()=>{
 const {a,s}=world();assert.ok(!Exhibit.act(a,s,'set',0,4));assert.ok(!Exhibit.act(a,s,'open'));assert.ok(!Exhibit.act(a,s,'fill'))
 for(let k=0;k<30;k++)a.seafaring.best[k]=10+k;assert.ok(Exhibit.act(a,s,'set',0,4));assert.ok(Exhibit.act(a,s,'set',5,4));assert.equal(a.exhibit.stands[0],-1);assert.ok(Exhibit.act(a,s,'fill'));assert.ok(!a.exhibit.stands.includes(-1));assert.equal(new Set(a.exhibit.stands).size,24)
 const coins=a.home.coins;assert.ok(Exhibit.act(a,s,'open'));assert.equal(a.home.coins-coins,Exhibit.score(a.exhibit));assert.ok(!Exhibit.act(a,s,'open'));assert.ok(Exhibit.act(a,s,'clear',5));assert.ok(!Exhibit.act(a,s,'clear',5))
 const seen=flood(Exhibit.walk,[16,18]);for(let i=0;i<24;i++)assert.ok(beside(seen,...Exhibit.spot(i),1),i)
})
test('all six stories reach both endings, and every secret has a moment when it shows',()=>{
 for(const pick of [0,1]){
  const {a,s}=world(40);a.seafaring.hull=2;a.hearth.shared=20;s.bag=[90,90,90];s.bread=90
  Trail.tales.forEach((t,i)=>{
   assert.ok(!Trail.act(a,s,'step',i));assert.ok(Trail.act(a,s,'begin',i),t.title);assert.ok(!Trail.act(a,s,'begin',i));assert.equal(t.steps.length,6);let n=0
   while(a.trail.at[i]<6){assert.ok(++n<20,t.title);if(!Trail.act(a,s,'step',i,pick))s.day++}
   assert.equal(a.trail.pick[i],pick);assert.ok(!Trail.act(a,s,'step',i,pick));assert.ok(Trail.valid(a.trail,s.day))
  })
  assert.ok(a.townsfolk.heart.some(n=>n>=6));assert.ok(Townsfolk.valid(a.townsfolk,s.day))
 }
 const {a,s}=world(1);s.bread=0;for(let i=0;i<6;i++){a.trail.at[i]=0;const q=Trail.tales[i].steps.findIndex(r=>/b\d/.test(r.cost));if(q>=0){a.trail.at[i]=q;assert.ok(!Trail.act(a,s,'step',i))}}
 const shown=new Set;for(let day=1;day<=112;day++)for(const sky of ['晴朗','陣雨','海霧'])for(const energy of [0,2,6]){
  const g=world(day);g.s.energy=energy;g.a.home.cat=true;g.a.following=true;g.a.townsfolk.seen.fill(1);for(let i=0;i<12;i++)if(Trail.shows(g.a,g.s,i,{sky,cloak:true,riding:true}))shown.add(i)
 }
 assert.equal(shown.size,12);const f=world();assert.ok(Trail.act(f.a,f.s,'find',4));assert.ok(!Trail.act(f.a,f.s,'find',4));assert.ok(!Trail.shows(f.a,f.s,4,{sky:'海霧',cloak:true,riding:true}))
})
test('help brings two neighbours together and silence sets them apart',()=>{
 const {a,s}=world(8),[i,j]=Ripple.pair(8,3);assert.notEqual(i,j);assert.equal(Math.floor(i/5),Math.floor(j/5));const heart=a.townsfolk.heart[i],tie=a.townsfolk.ties[i]
 assert.ok(Ripple.helped(a,s,3,1));assert.equal(a.townsfolk.heart[i],heart+3);assert.equal(a.townsfolk.ties[i],Math.min(4,tie+1));assert.ok(Ripple.word(a,i,9));assert.ok(!Ripple.word(a,i,30))
 let quarrels=0;for(let day=9;day<60;day++){s.day=day;const n=a.ripple.log.length?a.ripple.log.at(-1).join():'';Ripple.wake(a,s);assert.ok(!Ripple.wake(a,s));if((a.ripple.log.at(-1)??[]).join()!==n)quarrels++;assert.ok(Ripple.valid(a.ripple,day)&&Townsfolk.valid(a.townsfolk,day))}
 assert.ok(quarrels>5);assert.ok(a.ripple.log.length<=16);for(let t=0;t<4;t++)assert.equal(Ripple.gain(a,t),0)
 a.happenings.seen.fill(9);for(let t=0;t<4;t++)assert.equal(Ripple.gain(a,t),3*Ripple.themes[t][3])
})
test('a whole generation passes, keeps its friends, and leaves every record valid',()=>{
 const {a,s}=world(12);assert.ok(!Heir.act(a,s,'welcome',3));a.hearth.shared=5;assert.ok(Heir.act(a,s,'welcome',3));assert.ok(!Heir.act(a,s,'welcome',4));assert.ok(!Heir.act(a,s,'pass',0,a.wardrobe.wear))
 const looks=W.looks[0][1].concat([0,0,0,0]).slice(0,15);a.kin.friends[0]=[1,2,3,4,5]
 for(let n=0;n<50;n++){assert.ok(Heir.act(a,s,'together',n%5?1:0));assert.ok(!Heir.act(a,s,'together',1));s.day++;assert.ok(Heir.valid(a.heir,s.day))}
 assert.equal(Heir.stage(a.heir,s.day),3);assert.ok(Heir.act(a,s,'gift'));assert.ok(!Heir.act(a,s,'gift'));const friends=structuredClone(a.kin.friends),coins=a.home.coins
 assert.ok(Heir.act(a,s,'pass',0,looks));assert.deepEqual(a.kin.friends,friends);assert.equal(a.kin.partner,-1);assert.equal(a.home.coins,coins);assert.equal(Heir.count(a,1),1);assert.equal(a.heir.kid,null);assert.equal(a.heir.head,3)
 assert.ok(W.valid(a.wardrobe));assert.ok(!Heir.act(a,s,'pass',0,looks));assert.ok(!Heir.act(a,s,'welcome',3)&&Heir.act(a,s,'welcome',5));holds(a,s)
})
test('ten neighbours teach ten things, one a day for newcomers and at once for old friends',()=>{
 const {a,s}=world(1);assert.ok(!Diary.act(a,s,'learn'));assert.equal(Diary.lessons.length,10);assert.ok(Diary.guiding(a,s))
 const all=a=>{a.home.xp.fill(9);s.bread=1;a.saga.stage=1;a.townsfolk.seen.fill(1);a.homestead.store[0]=1;a.calling.job=0;a.parlor.visits[0]=1;a.seafaring.caught=1;a.hearth.shared=1};all(a)
 for(let k=0;k<10;k++){const had=a.home.coins;assert.ok(Diary.act(a,s,'learn'),k);assert.equal(a.home.coins-had,Diary.prize(k));assert.ok(!Diary.act(a,s,'learn'));s.day++}
 assert.ok(!Diary.guiding(a,s)&&!Diary.act(a,s,'learn'));const o=world(200);s.day=200;all(o.a);o.s.bread=1;for(let k=0;k<10;k++)assert.ok(Diary.act(o.a,o.s,'learn'));assert.ok(Diary.act(o.a,o.s,'quiet'));assert.ok(Diary.valid(o.a.diary,200))
})
