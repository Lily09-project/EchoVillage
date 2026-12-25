const test=require('node:test'),assert=require('node:assert/strict')
const C=require('./counter.js'),A=require('./arch.js'),H=require('./home.js'),T=require('./townsfolk.js')
// A steady hand for each shop, using nothing but the pointer, the button and the number keys.
const bots=[
 (g,k,n)=>{const o=g.slots.find(o=>o.got<0);if(o){k.x=o.x;k.y=o.y;k.tap=n%12===0}},
 (g,k)=>{k.y=g.line(g.x+1.5)},
 (g,k)=>{const o=g.cups[g.at];k.hold=!!o&&g.rest<=0&&o.fill<o.goal-.066},
 (g,k,n)=>{if(n%5)return;const left=g.goals[g.at]-g.sum;k.y=112;k.tap=true;if(!left){k.x=214;return}k.x=41+42*[50,10,5,1].map(v=>g.kinds.indexOf(v)).find(i=>g.kinds[i]<=left)},
 (g,k)=>{k.tap=Math.abs(g.p-g.zone)<.02&&!(g.spark>0)},
 (g,k)=>{const o=g.loaves.find(o=>!o.out&&o.bake>.98);if(o){k.x=o.x;k.y=o.y;k.tap=true}},
 (g,k,n)=>{if(n%8===0)k.key=g.order.indexOf(g.at)},
 (g,k)=>{k.y=100;const i=[0,1,2].find(i=>g.mix[i]<g.goal[i]);if(i===undefined){k.x=204;k.tap=true}else{k.x=36+i*44;k.hold=true}},
 (g,k)=>{const o=g.drops.find(o=>!o.end&&g.t>=o.at);if(o)k.x=60+o.k*60},
 (g,k,n)=>{k.hold=k.tap=n%2===0;const i=g.art.findIndex((v,j)=>v!==g.mine[j]);if(i<0)return;if(g.ink!==g.art[i]){k.x=139+g.art[i]*21;k.y=116}else{k.x=137+i%6*14;k.y=21+Math.floor(i/6)*14}}
]
const run=(k,seed,bot)=>{const g=C.begin(k,seed),hand={x:120,y:67,hold:false,tap:false,key:-1};let n=0;while(n<4000){hand.tap=hand.hold=false;hand.key=-1;bot(g,hand,n);n++;if(g.step(1/40,hand))break}assert.ok(n<4000,C.names[k]+' ends');return g.score}
test('a steady hand does well in all ten shops and an idle one does not',()=>{
 for(let k=0;k<10;k++)for(let seed=1;seed<6;seed++){const good=run(k,seed,bots[k]),idle=run(k,seed,()=>{});assert.ok(good>=90,C.names[k]+' '+good);assert.ok(idle<60,C.names[k]+' idle '+idle)}
})
test('only a customer served today can be made something, and better hands earn more',()=>{
 const a=A.start(H),s={end:-1,day:4,bag:[9,9,9],bread:9};assert.ok(!C.act(a,s,'craft',2,90));assert.ok(C.act(a,s,'practice',2,55));assert.equal(a.counter.best[2],55);assert.ok(!C.valid({...a.counter,extra:1}))
 const c=T.customer(a.townsfolk,2,4);assert.ok(T.act(a,s,'serve',2,c.wish));const before=a.home.coins
 assert.ok(C.act(a,s,'craft',2,100));assert.equal(a.home.coins-before,8);assert.ok(!C.act(a,s,'craft',2,100));assert.deepEqual([a.counter.best[2],a.counter.made[2]],[100,1])
 assert.ok(!C.act(a,s,'craft',10,50));assert.ok(!C.act(a,s,'practice',1,101));assert.ok(C.valid(a.counter,4));assert.ok(!C.valid(a.counter,3))
 a.counter.made[2]=40;assert.equal(C.level(40),5);assert.equal(C.tip(a.counter,2,100),16)
})
