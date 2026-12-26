'use strict'
const Reserve=(()=>{
 const capacity=9999
 const study=()=>({last:0,days:Array(15).fill(0)})
 const used=rows=>rows.reduce((n,row)=>n+row[1],0)
 function validStudy(record,day){
  if(!record||Object.keys(record).length!==2||!Number.isSafeInteger(record.last)||record.last<0||record.last>day||
     !Array.isArray(record.days)||record.days.length!==15||!record.days.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=49))return false
  const total=record.days.reduce((m,n)=>m+n,0)
  return total<=record.last&&!!total===!!record.last
 }
 function inventory(a,s){
  return {b:[...s.bag,s.bread],f:a.fields.stock.slice(),o:a.orchard.stock.slice(),h:a.homestead.store.slice()}
 }
 function check(rows,stock){
  if(!Array.isArray(rows)||rows.length>capacity)return false
  const seen=new Set()
  for(const row of rows){
   if(!Array.isArray(row)||row.length!==2)return false
   const [key,n]=row
   if(typeof key!=='string'||!/^[bfoh](0|[1-9]\d{0,2})$/.test(key)||seen.has(key)||
      Number(key.slice(1))>=stock[key[0]].length||!Number.isSafeInteger(n)||n<1||n>capacity)return false
   seen.add(key)
  }
  return used(rows)<=capacity
 }
 function valid(a,s,orchard){
  const stock=inventory(a,s)
  if(!check(a.chest,stock)||!validStudy(a.study,s.day))return false
  // Keep locked hybrids and animal products subject to the same provenance checks in storage.
  for(const [id,n] of a.chest)if(id[0]==='o'){
   const i=Number(id.slice(1))
   stock.o[i]=Math.min(1e9,stock.o[i]+n)
  }
  return orchard.valid({...a.orchard,stock:stock.o},s.day)
 }
 function move(a,s,basket,take){
  if(s.end!==-1||typeof take!=='boolean')return false
  const stock=inventory(a,s)
  if(!check(a.chest,stock)||!check(basket,stock)||!basket.length)return false
  const box=new Map(a.chest)
  for(const [key,n] of basket){
   const type=key[0],i=+key.slice(1),change=take?n:-n
   const left=(box.get(key)||0)-change,count=stock[type][i]+change
   if(left<0||count<0||count>(type==='b'?1e10:1e9))return false
   stock[type][i]=count
   if(left)box.set(key,left)
   else box.delete(key)
  }
  if(used([...box])>capacity)return false
  a.chest=[...box]
  s.bag=stock.b.slice(0,3);s.bread=stock.b[3]
  a.fields={...a.fields,stock:stock.f}
  a.orchard={...a.orchard,stock:stock.o}
  a.homestead={...a.homestead,store:stock.h}
  return true
 }
 return {capacity,used,study,valid,move}
})()
if(typeof module!=='undefined')module.exports=Reserve
