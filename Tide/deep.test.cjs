const test=require('node:test'),assert=require('node:assert/strict')
const D=require('./deep.js'),A=require('./arch.js'),H=require('./home.js')
const far=(m,from)=>{const n=new Int32Array(m.W*m.H).fill(-1),q=[...from];q.forEach(([x,y])=>n[x+m.W*y]=0);for(let i=0;i<q.length;i++)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const [x,y]=q[i],u=x+a,v=y+b;if(m.free(u,v)&&n[u+m.W*v]<0){n[u+m.W*v]=n[x+m.W*y]+1;q.push([u,v])}}return n}
test('every chest and vent can be reached, and reached again on the first air tank',()=>{
 D.sites.forEach((q,i)=>{
  const m=D.bed(i),n=far(m,[q.start]);assert.ok(m.free(...q.start))
  for(const [x,y] of [...m.gems,...m.vents])assert.ok(n[x+m.W*y]>=0,q.name+' '+[x,y])
  // From the surface or a vent to a chest and back out, at the slower swimming pace of 5.1 tiles a second.
  const air=far(m,[...m.vents,...m.open.filter(([,y])=>y===3)])
  for(const [x,y] of m.gems)assert.ok(air[x+m.W*y]*2/5.1<D.airs[0]*.8,q.name+' air '+[x,y])
 })
})
test('all 72 kinds come by within a season, in open water',()=>{
 const seen=new Set()
 for(let day=1;day<=112;day++)for(let i=0;i<3;i++){const m=D.bed(i),list=D.shoal(i,day);assert.ok(list.length>8);for(const f of list){assert.ok(f.k>=i*24&&f.k<i*24+24&&m.free(f.x,f.y));seen.add(f.k)}}
 assert.equal(seen.size,72)
})
test('pictures pay the difference, chests pay once and gear is bought in order',()=>{
 const a=A.start(H),s={end:-1,day:3};a.home.coins=2000
 assert.ok(D.act(a,s,'shot',5,1));assert.equal(a.home.coins,2000+D.fee(5,1));assert.ok(!D.act(a,s,'shot',5,1));assert.ok(D.act(a,s,'shot',5,3));assert.equal(a.home.coins,2000+D.fee(5,3))
 for(let k=0;k<24;k++)if(k!==5)assert.ok(D.act(a,s,'shot',k,3));assert.equal(D.count(a.deep,0),24)
 assert.equal(a.home.coins,2100+Array.from({length:24},(_,k)=>D.fee(k,3)).reduce((x,y)=>x+y))
 assert.ok(D.act(a,s,'relic',1,4));assert.ok(!D.act(a,s,'relic',1,4));assert.ok(!D.act(a,s,'relic',3,0))
 for(let k=0;k<3;k++)assert.ok(D.act(a,s,'gear',0));assert.ok(!D.act(a,s,'gear',0));a.home.coins=5;assert.ok(!D.act(a,s,'gear',1))
 assert.ok(D.valid(a.deep));for(const bad of [null,{...a.deep,x:1},{...a.deep,shots:Array(71).fill(0)},{...a.deep,relics:[32,0,0]},{...a.deep,gear:[4,0]},{...a.deep,dives:.5}])assert.ok(!D.valid(bad))
})
