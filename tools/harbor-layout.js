'use strict'
const HarborLayout=(()=>{
 const happenings=typeof module==='undefined'?Happenings:require('../Tide/happenings.js')
 const start=harbor=>harbor.places.map(([name,x,y])=>[name,x,y])
 function error(harbor,rows){
  if(!Array.isArray(rows)||rows.length!==harbor.places.length)return '地點數量錯誤'
  const used=new Set()
  const tile=(a,b)=>a+harbor.size*b
  for(const [index,row] of rows.entries()){
   if(!Array.isArray(row)||row.length!==3||row[0]!==harbor.places[index][0])return '地點名稱或順序錯誤'
   const [name,x,y]=row
   if(!Number.isInteger(x)||!Number.isInteger(y)||!harbor.walk(x,y))return name+'入口無法通行'
   const original=x===harbor.places[index][1]&&y===harbor.places[index][2]
   for(let a=x-2;a<=x+2;a++)for(let b=y-4;b<=y;b++){
    if(!original&&!harbor.walk(a,b))return name+'占用水域或既有建築'
    if(used.has(tile(a,b)))return name+'與其他建築重疊'
    if(a===128&&b===130)return '須保留廣場起點'
    used.add(tile(a,b))
   }
  }
  for(const [name,x,y] of [...harbor.spots,...harbor.secrets,...harbor.portal.map(p=>['洞口',...p])]){
   if(used.has(tile(x,y)))return '須保留'+name
  }
  for(const [k,[name,[x,y]]] of happenings.list.entries()){
   const {shut,extra}=happenings.ground(k)
   if([[x,y],...shut,...extra].some(([a,b])=>used.has(tile(a,b))))return '須保留每日事件「'+name+'」的位置'
  }
  for(let day=1;day<=7;day++)for(let period=0;period<=2;period++){
   for(const p of harbor.roster(day,period)){
    if(used.has(tile(p.x,p.y)))return '須保留'+p.name+'的站位'
   }
  }
  return ''
 }
 return {start,error}
})()
if(typeof module!=='undefined')module.exports=HarborLayout
