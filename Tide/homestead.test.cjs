const test=require('node:test')
const assert=require('node:assert/strict')
const H=require('./homestead.js'),F=require('./fields.js'),O=require('./orchard.js'),G=require('./galley.js'),Home=require('./home.js'),E=require('./estate.js')
const world=()=>({a:{homestead:H.start(),home:{...Home.start(),coins:5000}},s:{day:1,energy:6,bag:[9,9,9]}})
const night=w=>{w.s.day++}
test('the game grows 175 different crops and serves 400 different dishes',()=>{
 const crops=['金麥',...F.crops,...O.names.slice(0,114),...H.crops],dishes=[...F.recipes.map(r=>r.name),...G.recipes.map(r=>r[0]),...H.recipes.map(r=>r.name)]
 assert.equal(new Set(crops).size,175);assert.equal(crops.length,175)
 assert.equal(new Set(dishes).size,400);assert.equal(dishes.length,400)
})
test('1,020 furnishings have distinct names and the new styles can be bought and placed',()=>{
 const names=[...Home.items.map(i=>'屋'+i.name),...Array.from({length:900},(_,i)=>F.label(i))]
 assert.equal(new Set(names).size,1020)
 const a={fields:F.start(),home:{...Home.start(),coins:1e6}}
 assert.ok(F.act(a,1,'buy',899)&&F.act(a,1,'place',899,3)&&F.valid(a.fields,1));assert.equal(F.act(a,1,'buy',900),false)
 assert.ok(E.editor(E.start(),[899]).paint(0,1,909))
})
test('every crop can be planted, watered, grown and harvested',()=>{
 for(let i=0;i<24;i++){
  const w=world()
  assert.ok(H.act(w.a,w.s,'plant',0,i))
  for(let n=0;n<12&&!H.ripe(H.settle(w.a.homestead,w.s.day),0,w.s.day);n++){
   night(w);if(H.settle(w.a.homestead,w.s.day).beds[0][4])assert.ok(H.act(w.a,w.s,'pick',0))
   H.act(w.a,w.s,'water')
  }
  assert.ok(H.act(w.a,w.s,'harvest',0));assert.ok(w.a.homestead.store.slice(i*3,i*3+3).some(n=>n>=2));assert.equal(w.a.homestead.beds[0],null)
 }
})
test('dry or infested plants stop growing and repeated planting tires the soil',()=>{
 const w=world();H.act(w.a,w.s,'plant',0,4);w.a.homestead.beds[0][2]=0
 night(w);assert.equal(H.settle(w.a.homestead,w.s.day).beds[0][1],0)
 const x=world();x.a.homestead.last[0]=4;x.a.homestead.beds[0]=[4,99,0,0,0,0];x.a.homestead.day=1;H.act(x.a,x.s,'harvest',0);assert.equal(x.a.homestead.soil[0],36)
 const y=world();y.a.homestead.last[0]=5;y.a.homestead.beds[0]=[4,99,0,0,0,0];y.a.homestead.day=1;H.act(y.a,y.s,'harvest',0);assert.equal(y.a.homestead.soil[0],48)
})
test('all 200 new dishes can be cooked and each effect is felt once a day',()=>{
 const w=world();w.a.homestead.store.fill(99)
 for(let i=0;i<200;i++)assert.ok(H.act(w.a,w.s,'serve',i),H.recipes[i].name)
 assert.equal(w.a.homestead.meals.length,200)
 w.s.energy=5;assert.ok(H.act(w.a,w.s,'cook',0));assert.equal(w.s.energy,6);assert.equal(H.act(w.a,w.s,'cook',1),false)
 night(w);assert.ok(H.act(w.a,w.s,'cook',1));assert.ok(H.eaten(w.a.homestead,w.s.day,1))
})
test('barrels only open when ready and are worth more with patience',()=>{
 const w=world();w.a.homestead.store[0]=3
 assert.ok(H.act(w.a,w.s,'brew',0,0)&&H.act(w.a,w.s,'brew',1,0));assert.equal(H.act(w.a,w.s,'tap',0),false)
 w.s.day=3;let c=w.a.home.coins;assert.ok(H.act(w.a,w.s,'tap',0));const young=w.a.home.coins-c
 assert.ok(H.act(w.a,w.s,'age',1));w.s.day=7;c=w.a.home.coins;assert.ok(H.act(w.a,w.s,'tap',1));assert.ok(w.a.home.coins-c>young)
})
test('livestock can be raised, bred and shown without breaking the record',()=>{
 const w=world()
 for(let i=0;i<15;i++){const x=world();assert.ok(H.act(x.a,x.s,'adopt',i));assert.ok(H.act(x.a,x.s,'groom',0));assert.equal(H.act(x.a,x.s,'groom',0),false)}
 H.act(w.a,w.s,'adopt',3);H.act(w.a,w.s,'adopt',3);w.a.homestead.herd.forEach(r=>{r[5]=6});w.s.day=7
 assert.ok(H.act(w.a,w.s,'breed',0,1));assert.equal(w.a.homestead.herd.length,3);assert.equal(H.act(w.a,w.s,'breed',0,1),false)
 assert.ok(H.act(w.a,w.s,'enter',0));assert.equal(H.act(w.a,w.s,'enter',1),false);assert.ok(H.valid(w.a.homestead,7))
})
test('the cat learns one lesson a day and digs once a day',()=>{
 const w=world();assert.equal(H.act(w.a,w.s,'drill',0),false);w.a.home.cat=true
 assert.ok(H.act(w.a,w.s,'drill',0));assert.equal(w.s.bag[1],8);assert.equal(H.act(w.a,w.s,'drill',1),false)
 assert.ok(H.act(w.a,w.s,'dig'));assert.equal(H.act(w.a,w.s,'dig'),false)
})
test('damaged records are refused and a refused action changes nothing',()=>{
 for(const patch of [{beds:[]},{soil:Array(18).fill(101)},{herd:[[99,0,0,1,1,0,1,0,0]]},{meals:[1,1]},{look:[9,0,0]},{extra:1}])assert.equal(H.valid({...H.start(),...patch},5),false)
 const w=world(),before=JSON.stringify(w);w.a.home.coins=5000;assert.equal(H.act(w.a,w.s,'harvest',0),false);assert.equal(H.act(w.a,w.s,'nonsense'),false);assert.equal(JSON.stringify(w),before)
})
