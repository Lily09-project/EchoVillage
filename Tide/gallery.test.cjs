'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const Gallery=require('./gallery.js')
const Reef=require('./reef.js')
const Journey=require('./journey.js')
const islands=Array.from({length:12},(_,i)=>'島'+i)
test('empty museum mirrors all catalog slots and does not mutate the save',()=>{
 const a={reef:Reef.start(),journey:Journey.start(),almanac:{stamps:islands.map(()=>0)}}
 const copy=structuredClone(a)
 const rows=Gallery.exhibits(a,Reef.catalog,islands)
 assert.deepEqual(rows.map(r=>r.length),[80,40,50,30,24,60,48,12,60])
 assert.ok(rows.flat().every(item=>!item.shown))
 assert.deepEqual(a,copy)
})
test('separates returned relics from donations regardless of discovery order',()=>{
 const a={reef:Reef.start(),journey:{relics:2049,log:[[11,1,3],[0,0,4]]},almanac:{stamps:islands.map((_,i)=>i===11?16:0)}}
 a.reef.book[0][79]=4
 a.reef.book[6][47]=5
 const rows=Gallery.exhibits(a,Reef.catalog,islands)
 assert.deepEqual(rows.map(row=>row.filter(r=>r.shown).length),[1,0,0,0,0,0,1,1,1])
 assert.match(rows[7][0].status,/交給島民/)
 assert.match(rows[7][11].status,/3 天送展/)
 assert.ok(rows[8][59].shown)
 assert.equal(rows[0][79].name,Reef.catalog[0][79])
})
