'use strict'
const test=require('node:test'),assert=require('node:assert')
const H=require('./happenings.js'),Harbor=require('./harbor.js')
const rich=day=>({arch:{happenings:H.start(),home:{coins:50}},base:{day,end:-1,energy:6,bread:9,bag:[9,9,9]}})
test('all 20 happenings appear, and trouble grows only when nobody helped',()=>{
 const seen=new Set()
 for(let day=2;day<240;day++)seen.add(H.kind(H.start(),day))
 assert.equal(seen.size,20)
 assert.equal(H.kind(H.start(),1),-1)
 for(let day=4;day<60;day+=3){
  const {arch,base}=rich(day),k=H.open(arch.happenings,day)
  assert.ok(k<6)
  assert.equal(H.open(arch.happenings,day+1),k+6)
  assert.ok(H.act(arch,base,0)||H.act(arch,base,1))
  assert.equal(H.open(arch.happenings,day),-1)
  assert.ok(H.open(arch.happenings,day+1)>11)
 }
})
test('solving a consequence does not bring back the same day',()=>{
 const {arch,base}=rich(5)
 assert.ok(H.act(arch,base,0)||H.act(arch,base,1))
 assert.equal(H.open(arch.happenings,5),-1)
 assert.ok(H.valid(arch.happenings,5))
})
test('every place stays reachable while a happening changes the ground',()=>{
 H.list.forEach(([name,[x,y]],k)=>{
  Harbor.happen(k)
  assert.ok(Harbor.walk(x,y)&&Harbor.route(128,130,x,y).length,name)
  for(const [place,a,b] of Harbor.places)if(a!==128||b!==130)assert.ok(Harbor.route(128,130,a,b).length,name+' '+place)
 })
 Harbor.happen(-1)
})
test('costs are paid once, and poor, late or festival visits change nothing',()=>{
 const {arch,base}=rich(4),k=H.open(arch.happenings,4),[,cost,coins]=H.list[k][3][0]
 const poor=structuredClone({arch,base});poor.base.energy=0;poor.base.bread=0;poor.base.bag=[0,0,0];poor.arch.home.coins=0
 const kept=JSON.stringify(poor)
 assert.ok(!H.act(poor.arch,poor.base,0));assert.equal(JSON.stringify(poor),kept)
 assert.ok(!H.act(arch,{...base,end:0},0))
 assert.ok(H.act(arch,base,0))
 assert.equal(arch.home.coins,50+coins-(cost.coins??0))
 assert.ok(!H.act(arch,base,1))
 assert.ok(!H.valid(arch.happenings,3))
 assert.ok(!H.valid({...arch.happenings,seen:[]},4))
})
test('the sandbar stays all day after its chest is opened, other scenes end at once',()=>{
 for(let day=2;day<60;day++){
  const {arch,base}=rich(day),k=H.open(arch.happenings,day)
  assert.equal(H.scene(arch.happenings,day),k)
  assert.ok(H.act(arch,base,1)||H.act(arch,base,0))
  assert.equal(H.scene(arch.happenings,day),k===18?18:-1)
 }
 const [x,y]=H.list[18][1]
 Harbor.happen(-1,18);assert.ok(Harbor.walk(x,y))
 Harbor.happen(-1);assert.ok(!Harbor.walk(x,y))
})
test('a custom map cannot cover a happening',()=>{
 const L=require('../tools/harbor-layout.js')
 let covered=0
 for(const [,[x,y]] of H.list)for(const [a,b] of [[x,y],[x,y+1],[x+1,y+2]]){
  const rows=L.start(Harbor);rows[0]=[rows[0][0],a,b]
  assert.ok(L.error(Harbor,rows))
  covered+=/每日事件/.test(L.error(Harbor,rows))
 }
 assert.ok(covered>0)
})
