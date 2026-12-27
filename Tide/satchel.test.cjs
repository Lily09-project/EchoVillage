const test=require('node:test')
const assert=require('node:assert/strict')
const T=require('./rules.js'),A=require('./arch.js'),Home=require('./home.js'),S=require('./satchel.js')
const Fields=require('./fields.js'),Orchard=require('./orchard.js')
function rich(){
 const a=A.start(Home),s=T.start()
 s.bag=[3,0,120];s.bread=1;a.fields.stock[4]=5;a.fields.stock[36]=2;a.orchard.stock[0]=7;a.orchard.stock[2]=1
 return {a,s}
}
test('lists every store with a source and sorts, filters and searches',()=>{
 const {a,s}=rich(),rows=S.items(a,s)
 assert.deepEqual(rows.map(r=>r.id),['b0','b2','b3','f4','f36','o0','o2'])
 assert.ok(rows.every(r=>r.source&&r.price>0&&S.kinds.includes(r.kind)))
 assert.equal(S.view(rows,{sort:'count'})[0].id,'b2')
 assert.equal(S.view(rows,{sort:'count',stars:['o2']})[0].id,'o2')
 assert.deepEqual(S.view(rows,{text:'草莓'}).map(r=>r.id),['f4'])
 assert.deepEqual(S.view(rows,{kind:5}).map(r=>r.id),['b3'])
 assert.deepEqual(S.view(rows,{text:'<b>'}),[])
})
test('basket keys must identify exactly one item and cannot alias a stack',()=>{
 const {a,s}=rich()
 for(const basket of [[['b00',1]],[['b2',99],['b02',1]],[['b0',1,2]],[['f04',2]],[['o2',1],null]]){
  assert.equal(S.sell(a,s,basket),null)
 }
})
test('inventory can filter favorites and search source or grade',()=>{
 const rows=S.items(...Object.values(rich()))
 assert.deepEqual(S.view(rows,{favorites:true,stars:['b2']}).map(r=>r.id),['b2'])
 assert.deepEqual(S.view(rows,{text:'磨坊'}).map(r=>r.id),['b3'])
 assert.deepEqual(S.view(rows,{text:'特級'}).map(r=>r.id),['o2'])
 assert.equal(S.view(rows,{text:'不存在'}).length,0)
})
test('a basket is sold whole at the store prices or not at all',()=>{
 const {a,s}=rich(),before=structuredClone({a,s})
 const next=S.sell(a,s,[['b2',99],['f4',5],['o0',7]])
 assert.equal(next.home.coins-a.home.coins,99*Home.price(1,2)+5*Fields.price(4)+7*Orchard.price(0))
 assert.deepEqual([next.base.bag[2],next.fields.stock[4],next.orchard.stock[0]],[21,0,0])
 assert.deepEqual({a,s},before,'inputs stay untouched')
 for(const basket of [[],null,[['b2',100]],[['b2',0]],[['b2',-1]],[['b2',1.5]],[['b0',4]],[['f4',6]],[['b2',1],['b2',1]],[['x1',1]],[['b9',1]],[['o0',1],['b1',1]],[['f39',1]]])
  assert.equal(S.sell(a,s,basket),null,JSON.stringify(basket))
 assert.equal(S.sell(a,{...s,end:0},[['b2',1]]),null)
 assert.deepEqual({a,s},before)
})
