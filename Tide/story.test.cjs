const {test}=require('node:test'),assert=require('node:assert/strict')
const S=require('./story'),A=require('./arch'),T=require('./rules'),H=require('./home'),V=require('./village')
test('story evidence gates, all twelve home ports and permanent ending',()=>{
 const arch=A.start(H),base=T.start(),save={version:8,arch,base,rev:0}
 const read=()=>A.read(JSON.stringify(save),T,H)
 arch.story=S.next(arch,base)
 assert.equal(S.next(arch,base),null)
 arch.story={page:2,port:-1}
 assert.equal(read(),null)
 arch.story=S.start()
 base.day=7;base.votes=[1,1,1];base.festival=1
 arch.kin.friends[0]=[1,2,3,4,5]
 arch.almanac.stamps[0]=1
 assert.ok(V.act(arch,7,'buy',0))
 assert.ok(V.act(arch,7,'build'))
 for(let i=0;i<12;i++)assert.ok(A.visit(arch,i))
 Object.assign(arch.journey,{charted:4095,relics:4095,log:Array.from({length:12},(_,i)=>[i,i%2,1]),
  floor:5,ore:12,sails:1,fish:1,lastCast:1,today:1})
 for(let k=0;k<29;k++){
  arch.story=S.next(arch,base)
  assert.equal(arch.story.page,k+1)
  assert.ok(read())
 }
 const before=arch.story
 for(let i=0;i<12;i++){
  arch.story=before
  arch.story=S.next(arch,base,i)
  assert.equal(read().arch.story.port,i)
  assert.equal(S.next(arch,base,i),null)
 }
})
