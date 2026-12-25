const test=require('node:test'),assert=require('node:assert/strict')
const C=require('./calling.js'),A=require('./arch.js'),H=require('./home.js'),M=require('./homestead.js'),F=require('./seafaring.js'),T=require('./townsfolk.js'),X=require('./shores.js'),K=require('./counter.js'),G=require('./arcade.js')
const world=()=>({a:A.start(H),s:{day:3,end:-1,energy:4,bag:[90,90,90],bread:90}})
// Enough done in one occupation to stand at a rank, using the records the game itself keeps.
const reach=(a,i,n)=>{if(i<9)a.home.xp[i]=n;else if(i===9)a.deep.dives=Math.ceil(n/3);else if(i===10)a.counter.made[0]=Math.ceil(n/8);else if(i===11)a.shores.sold=n;else if(i===12)for(let k=1;C.xp(a,12)<n;k++)a.shores.found[k]=31;else if(i===13)for(let k=0;C.xp(a,13)<n;k++)a.arcade.best[k]=100;else for(let k=0;C.xp(a,14)<n;k++)a.townsfolk.done[k]=3}
test('ranks come from work already done and talents double at four',()=>{
 const {a,s}=world()
 C.jobs.forEach((j,i)=>{
  assert.ok(!C.act(a,s,'pick',i,0),j.name);reach(a,i,30);a.home.coins=500;assert.ok(C.act(a,s,'pick',i,0));assert.equal(C.power(a,i,0),j.talents[0][2][0]);assert.equal(C.power(a,i,1),0)
  reach(a,i,180);assert.equal(C.strength(a,i,0),2);reach(a,i,300);assert.equal(C.strength(a,i,1),1);assert.equal(a.home.coins,500);assert.ok(C.act(a,s,'pick',i,1));assert.equal(a.home.coins,440)
 })
 assert.ok(C.valid(a.calling,3));for(const bad of [{...a.calling,job:15},{...a.calling,base:[4,0]},{...a.calling,pick:[3]},{...a.calling,x:1}])assert.ok(!C.valid(bad,3))
})
test('a day of work pays once',()=>{
 const {a,s}=world();assert.ok(!C.act(a,s,'pay'));assert.ok(C.act(a,s,'take',0));assert.ok(!C.act(a,s,'pay'));a.home.xp[0]+=2
 const before=a.home.coins;assert.ok(C.act(a,s,'pay'));assert.equal(a.home.coins-before,10);a.home.xp[0]+=2;assert.ok(!C.act(a,s,'pay'))
 assert.ok(C.act(a,s,'take',1));a.home.xp[1]++;assert.ok(!C.act(a,s,'pay'));s.day=4;assert.ok(!C.act(a,s,'pay'));assert.ok(C.wake(a,s));assert.ok(!C.wake(a,s));a.home.xp[1]++;assert.ok(C.act(a,s,'pay'))
})
// Runs the same deed with and without one talent and returns what changed.
const both=(i,b,setup,deed,read)=>[false,true].map(on=>{const w=world();w.a.home.coins=5000;setup(w);if(on){reach(w.a,i,180);w.a.calling.pick[i]=b+1}const was=read(w);assert.ok(deed(w)!==false,C.jobs[i].talents[b][0]);return read(w)-was})
const coins=w=>w.a.home.coins,none=()=>{}
test('every talent changes the rule it names',()=>{
 const more=(name,[x,y],by)=>assert.equal(Math.round((y-x)*100)/100,by,name+' '+x+' → '+y),higher=(name,[x,y])=>assert.ok(y>x,name+' '+x+' → '+y)
 const crop=w=>{w.a.homestead.day=3;w.a.homestead.store[0]=3;for(const n of M.recipes[1].need)w.a.homestead.store[n*3]=3}
 more('深耕',both(0,0,w=>{w.a.homestead.day=3;w.a.homestead.beds[0]=[0,99,1,0,0,1];w.a.homestead.soil[0]=80},w=>M.act(w.a,w.s,'harvest',0),w=>w.a.homestead.soil[0]),10)
 higher('好賣相',both(0,1,w=>{w.a.homestead.day=3;w.a.homestead.store[69]=9},w=>M.act(w.a,w.s,'sell',69),coins))
 const cm=F.sizes?.(3)?.[1]??1
 higher('識魚',both(1,0,w=>{w.a.seafaring.cast=[3,1];w.a.seafaring.best[3]=cm},w=>F.act(w.a,w.s,'land',3,cm),coins))
 more('耐心',both(1,1,none,w=>{while(F.act(w.a,w.s,'cast',0));},w=>w.a.seafaring.cast[1]),2)
 higher('招牌菜',both(3,0,crop,w=>M.act(w.a,w.s,'serve',1),coins));more('飽足',both(3,1,crop,w=>{const n=M.recipes.findIndex((r,i)=>r.effect&&r.need.every(n=>w.a.homestead.store[n*3]));if(n<0){const r=M.recipes.findIndex(r=>r.effect);for(const q of M.recipes[r].need)w.a.homestead.store[q*3]=3;return M.act(w.a,w.s,'cook',r)}return M.act(w.a,w.s,'cook',n)},w=>w.s.energy),2)
 higher('滿載',both(4,0,w=>{w.a.seafaring.trip=[2,1,1]},w=>F.act(w.a,w.s,'return'),coins))
 more('慧眼',both(5,0,none,w=>X.act(w.a,w.s,'pick',2,0),w=>w.a.shores.hold[2]),2);more('命名權',both(5,1,w=>{w.a.seafaring.cast=[3,1]},w=>F.act(w.a,w.s,'land',3,cm),coins),24)
 higher('省料',both(6,0,none,w=>F.act(w.a,w.s,'hull'),coins));more('深艙',both(6,1,none,w=>{let n=0;for(let i=1;i<9;i++)while(X.act(w.a,w.s,'buy',i,i))n++},w=>w.a.shores.hold.reduce((x,y)=>x+y)),12)
 const herd=w=>{w.a.homestead.day=3;M.act(w.a,w.s,'adopt',0)}
 more('好毛',both(7,0,herd,w=>M.act(w.a,w.s,'groom',0),coins),2);more('知心',both(7,1,herd,w=>M.act(w.a,w.s,'groom',0),w=>w.a.homestead.herd[0][5]),2)
 more('心意',both(8,1,none,w=>T.act(w.a,w.s,'gift',5,0),w=>w.a.townsfolk.heart[5]),2)
 const wish=w=>T.act(w.a,w.s,'serve',2,T.customer(w.a.townsfolk,2,3).wish)
 more('金手指',both(10,0,w=>{wish(w);w.a.counter.made[2]=40},w=>K.act(w.a,w.s,'craft',2,100),coins),8);more('好耳力',both(10,1,none,wish,w=>w.a.townsfolk.heart.reduce((x,y)=>x+y)),2)
 higher('會開價',both(11,0,w=>{w.a.shores.hold[3]=9},w=>X.act(w.a,w.s,'sell',9,3,9),coins));higher('老主顧',both(11,1,none,w=>X.act(w.a,w.s,'buy',10,10,10),coins))
 more('尋寶',both(12,0,none,w=>X.act(w.a,w.s,'mark',11,4),coins),12)
 const zero=w=>{w.s.day=1};more('安可',both(13,0,zero,w=>G.act(w.a,w.s,'score',7,100),coins),16);more('越玩越有勁',both(13,1,zero,w=>G.act(w.a,w.s,'score',7,100),w=>w.s.energy),2)
 more('好聊',both(14,1,none,w=>T.act(w.a,w.s,'talk',9),w=>w.a.townsfolk.heart[9]),2)
 // The workshop only knows about talents through the open save.
 global.Calling=C
 const home=(i,b,op,id,read)=>both(i,b,w=>{global.arch=w.a;w.a.home.shipment=[2,1]},w=>{global.arch=w.a;return H.act(w.a.home,w.s,3,op,id)},read)
 more('行家價',home(2,0,'furniture',9,coins),16);more('巧手',home(2,1,'craft',13,w=>w.s.energy),1);more('準時',home(8,0,'deliver',0,coins),12)
 delete global.arch;delete global.Calling
})
