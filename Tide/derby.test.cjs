const test=require('node:test'),assert=require('node:assert/strict')
const D=require('./derby.js'),A=require('./arch.js'),H=require('./home.js')
const play=(day,depth,gear,skill=true)=>{const g=D.heat(day,day*7,gear);g.depth=depth;let hold=false
 for(let n=0;n<4000&&g.phase!=='over';n++){const bite=g.phase==='bite'&&g.left<D.depths[g.depth][2]-.25;if(g.phase==='fight')hold=skill?g.fight.strain<(g.fight.pull?40:68):true;D.step(g,1/30,{hold,press:skill?bite:n%9===0,depth})}
 return D.score(g.top)}
test('the contest can be won with care, never by mashing, and every depth is worth a try',()=>{
 const a=A.start(H),gear=a.seafaring;let wins=0,mash=0;const deep=[0,0,0]
 for(let day=7;day<=140;day+=7){const got=[0,1,2].map(k=>play(day,k,gear));got.forEach((n,k)=>deep[k]+=n);if(D.place(day,Math.max(...got))<=2)wins++;if(D.place(day,play(day,2,gear,false))===1)mash++
  const totals=D.totals(day);assert.equal(totals.length,4);assert.ok(totals.every(n=>n>80&&n<360));assert.deepEqual(totals,D.totals(day))}
 assert.ok(wins>=12,'top two '+wins);assert.ok(mash<=3,'mash '+mash);assert.ok(deep[1]>deep[0]);assert.ok(deep.every(n=>n>0))
})
test('one official heat a week, paid by place',()=>{
 const a=A.start(H),s={day:6,end:-1};assert.ok(!D.act(a,s,'finish',200,80));s.day=7;assert.ok(!D.act(a,s,'finish',200,20));assert.ok(!D.act(a,s,'finish',900,150));const c=a.home.coins
 assert.ok(D.act(a,s,'finish',450,150));assert.equal(a.home.coins-c,90);assert.deepEqual(a.derby.medals,[1,0,0]);assert.ok(!D.act(a,s,'finish',450,150));s.day=14;assert.ok(D.act(a,s,'finish',0,0));assert.equal(a.home.coins-c,90);assert.ok(D.valid(a.derby,14));assert.ok(!D.valid({...a.derby,last:13},14));assert.ok(!D.valid({...a.derby,played:9},14))
})
