'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const A=require('./arch.js'),L=require('./islandlife.js'),T=require('./rules.js'),H=require('./home.js')
function world(){
 const a=A.start(H),s=T.start()
 const read=(version=20)=>A.read(JSON.stringify({version,base:s,arch:a,rev:1}),T,H)
 const go=(...args)=>{assert.equal(L.act(a,s,...args),true,args.join());assert.deepEqual(read().arch.life,a.life)}
 const deny=(...args)=>{const before=structuredClone([a,s]);assert.equal(L.act(a,s,...args),false,args.join());assert.deepEqual([a,s],before)}
 return {a,s,read,go,deny}
}
test('18 to 19 preserves previous choices, rejects missing records, future days and overlaps',()=>{
 const {a,read}=world()
 a.cove.found=1
 delete a.life
 assert.equal(read(),null)
 assert.deepEqual(read(18).arch,{...a,life:L.start()})
 for(const patch of [{extra:1},{rooms:0},{met:[1,0,0]},{care:[1,0]},{price:-1},{income:3},{title:1},{festival:1},{visitor:1},{scale:4},{photos:[[1]]},{ledger:[[2,0,0,0,0]]},{water:1},{sown:2},{stock:[1]},{decor:[1,2,0,0,0,0,0,0]}]){
  a.life={...L.start(),...patch};assert.equal(read(),null,JSON.stringify(patch))
 }
})
test('tide and night gates, rune order and each chest paid once',()=>{
 const {s,a,go,deny}=world()
 deny('treasure',0,0);deny('treasure',1,21);deny('treasure',2,7)
 go('treasure',0,11);deny('treasure',0,11)
 s.energy=5;go('treasure',1,21)
 s.energy=1;go('treasure',2,7);go('treasure',3,11)
 assert.equal(a.home.coins,108);go('title',1);go('mark',3)
})
test('residents remember invitations, daily visits, birthdays and bridge contributions',()=>{
 const {s,a,go,deny}=world()
 deny('build');deny('invite',2,2);go('invite',0,0);deny('invite',0,1);deny('visit',0)
 go('build');deny('build');s.day=3;go('visit',0);deny('visit',0)
 go('birthday',0);deny('birthday',0);deny('birthday',1)
 assert.equal(a.life.bonds[0],3);assert.equal(a.life.stock[5],1)
})
test('design restore, room collisions and bounded photo history',()=>{
 const {a,go,deny}=world()
 deny('place',0,33);go('expand');go('place',0,33);deny('place',1,34)
 go('saveDesign');go('place',0,0);go('restore');go('photo',1)
 go('place',0,34);assert.equal(a.life.photos[0][6],33)
 for(let i=0;i<12;i++)go('photo',0)
 assert.equal(a.life.photos.length,12);assert.equal(a.life.photos[0][1],0)
 deny('photo',2);deny('expand',-1);go('wall',2);go('light',0)
})
test('farm crosses the year, auto irrigation, animals, recipe and energy cap',()=>{
 const {s,a,go,deny}=world()
 s.day=112;deny('plant',1);go('farm',0);go('farm',1);go('farm',2);go('farm',3)
 go('plant',4);deny('harvest');go('care',0);deny('care',0);go('care',1)
 s.day=113;go('harvest');assert.equal(a.life.stock[4],3)
 go('cook',2);deny('eat',2);s.energy=5;go('eat',2);assert.equal(s.energy,6)
 go('plant',2);go('water');s.day=114;go('harvest');go('cook',1)
 assert.deepEqual(a.life.ledger.map(r=>r.slice(0,3)),[[1,0,0],[2,5,0]])
})
test('fish and insect aim, rare conditions and donation milestones',()=>{
 const {s,a,go,deny}=world()
 deny('fish',0,0);deny('fish',2,4);go('fish',0,2);deny('fish',0,2)
 go('net',1);deny('net',1);go('give',0);deny('give',0);go('give',6)
 go('rod');go('farm',2);go('care',0)
 s.day=2;s.energy=0;go('fish',3,0);go('give',5)
 assert.equal(a.life.stock[5],0)
 for(const t of [29,57,85]){
  s.day=t;go('fish',0,t%5);go('give',L.season(t))
  go('net',(t+L.season(t))%5);go('give',6+L.season(t))
 }
 s.day=86
 while(!['海霧','陣雨'].includes(L.sky(s.day)))s.day++
 go('fish',2,(s.day+2)%5);go('give',4);go('title',2)
 assert.equal(a.home.coins,60-20+8*3+2*15)
})
test('market demand caps prices, inventory and revenue stay balanced',()=>{
 const {s,a,go,deny}=world()
 deny('list',0,1);go('plant',0);go('water');s.day=3;go('harvest');go('shop')
 go('list',0,30);deny('sell');deny('list',0,0);go('list',0,5);go('sell');deny('sell')
 assert.deepEqual([a.life.units,a.life.total,a.home.coins,a.life.stock[0]],[2,10,55,0])
 go('awning',2);deny('awning',3)
})
test('seasonal rewards are gated by week and unique, guest and purse bounds are atomic',()=>{
 const {s,a,go,deny}=world()
 deny('party',0)
 for(let q=0;q<4;q++){
  s.day=q*28+22;go('party',q);s.day++;deny('party',q)
  go('guest',L.guest(s.day));deny('guest',L.guest(s.day))
 }
 a.home.coins=0;deny('shop');deny('farm',2)
 a.home.coins=1e12;s.day=113;deny('treasure',0,21)
 s.end=1;deny('scale',1)
})
