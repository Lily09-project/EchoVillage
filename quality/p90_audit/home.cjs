const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const project=path.resolve(process.argv[2])
const mod=k=>require(project+'/Tide/'+k+'.js')
const S=mod('sanctuary'),F=mod('fields'),H=mod('homestead'),Home=mod('home'),E=mod('enterprise')
const house=()=>({sanctuary:S.start(),fields:F.start(),home:{...Home.start(),coins:250}})
{
 const a=house()
 assert.ok(S.act(a,1,'craft',2))
 assert.ok(S.act(a,1,'place',0,91,0))
 assert.equal(S.act(a,1,'remake',0,91,3),false)
 assert.ok(S.act(a,1,'dye',0,91,2))
 assert.ok(S.act(a,1,'remake',0,91,2))
 assert.deepEqual(a.sanctuary.plan.items.find(row=>row[1]===91),[0,91,2,0,2])
 assert.ok(S.valid(JSON.parse(JSON.stringify(a.sanctuary)),1,a.fields.owned))
}
for(let i=0;i<S.pets.length;i++){
 const a=house(),initial=a.home.coins
 assert.equal(S.act(a,1,'follow',i),false)
 assert.ok(S.act(a,1,'adopt',i))
 assert.equal(a.home.coins,initial-10)
 assert.ok(S.act(a,1,'follow',i))
 assert.equal(S.act(a,1,'adopt',i),false)
 assert.ok(S.valid(JSON.parse(JSON.stringify(a.sanctuary)),1))
}
{
 const a=house()
 assert.equal(S.act(a,1,'party'),false)
 a.kin={partner:0}
 assert.ok(S.act(a,1,'guest',0))
 assert.ok(S.act(a,1,'party'))
 assert.equal(S.act(a,1,'party'),false)
 assert.deepEqual([a.sanctuary.guest,a.sanctuary.party],[0,1])
 assert.ok(S.valid(JSON.parse(JSON.stringify(a.sanctuary)),1))
}
{
 const a={home:house().home,homestead:H.start(),enterprise:E.start()}
 const s={day:28,bag:[0,0,0],energy:6,end:-1}
 assert.ok(H.act(a,s,'plant',0,4))
 a.homestead.beds[0][4]=1
 const before=H.settle(a.homestead,29)
 assert.equal(before.beds[0][1],0)
 assert.ok(H.act(a,s,'pick',0))
 assert.equal(H.act(a,s,'pick',0),false)
 assert.equal(H.settle(a.homestead,29).beds[0][1],1)
 assert.ok(H.act(a,s,'buyfeed',0))
 a.homestead.soil[0]=90
 assert.ok(H.act(a,s,'feed',0,0))
 assert.equal(a.homestead.soil[0],100)
 assert.equal(H.act(a,s,'feed',0,0),false)
 const plain=structuredClone(a),green=structuredClone(a)
 plain.homestead.beds[0][2]=0
 assert.ok(E.act(green,s,'build',0))
 s.day=29
 assert.ok(E.wake(plain,s))
 assert.ok(E.wake(green,s))
 assert.equal(green.homestead.beds[0][2],1)
 assert.equal(green.homestead.beds[0][4],0)
 assert.equal(plain.homestead.beds[0][2],0)
 assert.ok(H.settle(green.homestead,30).beds[0][1]>H.settle(plain.homestead,30).beds[0][1])
}
const report={P127:'craft, dye and remake with ownership guard',P129:'guest selection, eligible and ineligible party, day limit',P140:'soil cap and duplicate fertilizer',P141:'infestation prevents growth; removal resumes it',P143:'greenhouse compared across day 28 to 30',P180:'all pet types with price, duplicate and reload'}
fs.writeFileSync(process.argv[3],JSON.stringify(report,null,2))
console.log(report)
