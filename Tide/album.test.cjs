const test=require('node:test')
const assert=require('node:assert/strict')
const B=require('./album.js'),A=require('./arch.js'),H=require('./home.js')
const world=()=>({a:A.start(H),s:{...require('./rules.js').start()}})
test('sixty different achievements all read something real',()=>{
 assert.equal(B.list.length,60);assert.equal(new Set(B.list.map(r=>r[0])).size,60);assert.equal(new Set(B.list.map(r=>r[2]+r[3])).size,60)
 const {a,s}=world();for(let i=0;i<60;i++){assert.equal(B.got(a,s,i),false,B.list[i][0]);assert.ok(!B.label(i).includes('{'))}
 for(const [name,n,max] of B.shelves(a))assert.ok(Number.isFinite(n)&&n<=max,name)
})
test('badges are kept once and only kept badges can be a title',()=>{
 const {a,s}=world();assert.equal(B.act(a,s,'keep'),false);assert.equal(B.act(a,s,'title',0),false)
 s.day=8;const before=a.home.coins;assert.ok(B.act(a,s,'keep'));assert.equal(a.home.coins,before+20);assert.equal(B.act(a,s,'keep'),false)
 assert.ok(B.act(a,s,'title',0));assert.equal(a.album.title,0);assert.ok(B.valid(a.album,8));assert.ok(B.act(a,s,'title',0));assert.equal(a.album.title,-1)
 assert.equal(B.valid({...B.start(),title:3},9),false)
})
