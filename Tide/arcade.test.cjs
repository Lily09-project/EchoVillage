const test=require('node:test')
const assert=require('node:assert/strict')
const A=require('./arcade.js'),Home=require('./home.js')
// A simple, human-like way to play each game.
const bots=[
 g=>{const o=g.rings.find(o=>!o.hit);return {hold:!!o&&g.y+g.vy*.35>o.y}},
 g=>{const o=g.rows.find(o=>!o.done);return {dy:o&&g.lane!==o.flag&&!g.last?Math.sign(o.flag-g.lane):0}},
 g=>{const o=g.notes.find(o=>!o.hit&&Math.abs(o.at-g.t)<.05);return {key:o?o.lane:-1}},
 g=>{const o=g.items.filter(o=>o.k===g.order[g.at]&&o.y<108).sort((a,b)=>b.y-a.y)[0],bad=g.items.find(o=>o.y>88&&o.k!==g.order[g.at]&&Math.abs(o.x-g.x)<24);return {dx:o?Math.abs(o.x-g.x)<5?0:Math.sign(o.x-g.x):bad?(g.x<120?1:-1):0}},
 g=>({hold:g.over<=0&&g.p>.97&&!g.last}),
 g=>({key:g.mode==='play'&&g.wait<=0&&!g.glow?g.seq[g.at]:-1}),
 g=>{if(g.fly)return {hold:false};const aim=(g.box(g.t+.75)-60-g.wind)/170;return {hold:!(g.last&&Math.abs(g.power-aim)<.03)}},
 g=>{const o=g.pops.find(o=>!o.hit&&!o.friend&&g.t>o.at+.35&&g.t<o.at+g.long);return {key:o?o.hole:-1}}
]
const run=(id,seed,bot)=>{const g=A.begin(id,seed);let t=0,end=false;while(!end&&t<120){end=g.step(1/60,{hold:false,dx:0,dy:0,key:-1,...bot(g)});t+=1/60}return [g.score,end,t]}
test('all 32 activities have their own name and can be passed by playing well',()=>{
 assert.equal(new Set(A.names.flat()).size,32)
 for(let id=0;id<32;id++)for(const seed of [1,7,42]){const [score,end,t]=run(id,seed,bots[id%8]);assert.ok(end&&t<60,A.names.flat()[id]+' '+t);assert.ok(score>=60,A.names.flat()[id]+' '+score)}
})
test('doing nothing never wins and every game still ends',()=>{
 for(let id=0;id<32;id++){const [score,,t]=run(id,5,()=>({}));assert.ok(score<60,A.names.flat()[id]+score);if(![5,6].includes(id%8))assert.ok(t<60)}
})
test('one prize a day for each activity of the season',()=>{
 const a={arcade:A.start(),home:{...Home.start(),coins:0}},s={day:1}
 assert.ok(A.act(a,s,'score',0,80));assert.equal(a.home.coins,25);assert.ok(A.act(a,s,'score',0,100));assert.equal(a.home.coins,25);assert.equal(a.arcade.best[0],100)
 assert.ok(A.act(a,s,'score',8,100));assert.equal(a.home.coins,25);assert.ok(A.act(a,s,'score',1,59));assert.equal(a.home.coins,25)
 s.day=2;assert.ok(A.act(a,s,'score',0,60));assert.equal(a.home.coins,40);assert.equal(A.passed(a.arcade),1);assert.equal(A.act(a,s,'score',0,101),false)
 assert.equal(A.valid({...A.start(),paid:[9,1]},3),false)
})
