'use strict'
// Keep slots independent. Never import over occupied slots.
let slot=1,rev=0,lastRaw=null,arch=Arch.start(Home)
try{slot=Number(localStorage.getItem('echo.selected'))||1}catch{}
if(!Number.isSafeInteger(slot)||slot<1)slot=1
const slotKey=n=>'echo.tide.'+n
const saveKey=slotKey(slot),backupKey=saveKey+'.previous'
const decode=raw=>Arch.read(raw,Tide,Home)
function newer(raw){
 try{return JSON.parse(raw)?.version>Arch.format}catch{return false}
}
// A failed browser transaction must never delete or replace the synchronous rescue copy.
const VoyageVault=(()=>{
 const enabled=/^https?:$/.test(location.protocol)
 let opening,queue=Promise.resolve()
 function open(){
  if(!opening)opening=new Promise((resolve,reject)=>{
   const op=indexedDB.open('EchoVillage.Tide',1)
   op.onupgradeneeded=()=>op.result.createObjectStore('slots')
   op.onerror=()=>reject(op.error)
   op.onblocked=()=>reject(Error('database blocked'))
   op.onsuccess=()=>{op.result.onversionchange=()=>{op.result.close();opening=null};resolve(op.result)}
  })
  return opening
 }
 async function transaction(n,raw){
  const db=await open()
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('slots',raw?'readwrite':'readonly')
   const table=tx.objectStore('slots'),query=table.get(n)
   let result=null
   tx.onabort=()=>reject(tx.error||Error('invalid backup'))
   tx.oncomplete=()=>resolve(result)
   query.onsuccess=()=>{
    const old=query.result
    result=old?.current
    if(!raw||result===raw)return
    if(!decode(raw)||newer(result)||localStorage.getItem(slotKey(n))!==raw){tx.abort();return}
    const before=decode(result)
    if(before&&before.rev>=decode(raw).rev){tx.abort();return}
    table.put({current:raw,previous:before?result:old?.previous},n)
    const check=table.get(n)
    check.onsuccess=()=>{if(check.result.current!==raw)tx.abort();else result=raw}
   }
  })
 }
 function record(n,raw){
  if(!enabled)return
  queue=queue.then(()=>{
   if(localStorage.getItem(slotKey(n))===raw)return transaction(n,raw)
  }).catch(()=>{
   opening=null
   if(n===slot)statusMessage('本機進度已留存，網站備份未更新。請下載存檔。')
  })
 }
 async function latest(n){await queue;return transaction(n)}
 return {enabled,record,latest}
})()
async function rescueBrowser(){
 try{
  const raw=await VoyageVault.latest(slot)
  if(!decode(raw))return panel('無可用網站備份','可試用上一代或下載磁碟原文。')
  panel('網站備份 · 槽 '+slot,describe(decode(raw)),[['另存到空槽',()=>previewImport(raw)],['下載備份',()=>downloadVoyage(raw)]])
 }catch{panel('無法存取網站備份','請先下載本機進度。')}
}
function loadVoyage(){
 try{
  lastRaw=localStorage.getItem(saveKey)
  let d=decode(lastRaw)
  if(newer(lastRaw)){
   locked=true;persistent=false;statusMessage('存檔版本較新，請用新版開啟。此處不會覆寫。');return
  }
  if(!d){
   d=decode(localStorage.getItem(backupKey))
   let archived=true
   if(lastRaw!==null){
    try{localStorage.setItem(saveKey+'.damaged',lastRaw)}catch{archived=false}
   }
   if(d)statusMessage(archived?'已載入上一份有效備份。':'已載入上一份有效備份。原始存檔仍在，請檢查儲存空間。')
   else if(lastRaw!==null)statusMessage(archived?'未能讀取存檔，已另存原始資料。':'未能讀取存檔，請先備份原文並檢查儲存空間。')
  }
  if(d){s=d.base;arch=d.arch;rev=d.rev}
  if(decode(lastRaw))VoyageVault.record(slot,lastRaw)
 }catch{persistent=false;statusMessage('無法儲存，進度僅保留在本頁。')}
}
function exportVoyage(){
 return JSON.stringify({version:Arch.format,rev,base:s,arch})
}
function save(){
 if(locked)return false
 try{
  const previous=localStorage.getItem(saveKey)
  if(newer(previous)||newer(localStorage.getItem(backupKey))){
   locked=true;persistent=false;statusMessage('存檔版本較新，已停止寫入。');return false
  }
  if(previous!==lastRaw){
   persistent=false;statusMessage('另一分頁已變更進度。請匯出本頁後重新載入。');return false
  }
  const payload=JSON.stringify({version:Arch.format,rev:rev+1,base:s,arch})
  if(!decode(payload))throw Error('invalid save')
  const prior=decode(previous)
  if(previous!==null&&!prior&&localStorage.getItem(saveKey+'.damaged')!==previous){
   localStorage.setItem(saveKey+'.damaged',previous)
  }
  if(prior){
   const from=JSON.parse(previous).version
   if(!(from>=Arch.format)){
    const archive=saveKey+'.legacy'
    const first=localStorage.getItem(archive)
    if(first===null)localStorage.setItem(archive,previous)
    else if(first!==previous)localStorage.setItem(saveKey+'.before'+Math.max(8,from+1),previous)
   }
   localStorage.setItem(backupKey,previous)
  }
  localStorage.setItem(saveKey,payload)
  lastRaw=payload;rev++;VoyageVault.record(slot,payload);persistent=true;statusMessage('')
  // Optional history failures cannot undo committed transactions.
  if(prior&&prior.base.day<s.day){
   try{localStorage.setItem(saveKey+'.day'+prior.base.day%7,previous)}
   catch{statusMessage('本次進度已保存，七日備份空間不足。')}
  }
  return true
 }catch{
  persistent=false;statusMessage('無法存檔，請保留此頁並檢查儲存空間或權限。');return false
 }
}
function commitVoyage(){
 const ok=save();refresh()
 if(!ok)queueMicrotask(refresh) // reflect any caller rollback
 return ok
}
function downloadVoyage(raw){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}))
 a.download='EchoVillage-'+slot+'-'+Date.now()+'.json'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
function thumbnail(d,index){
 // Optional artwork must never prevent loading a save.
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas')
 if(!canvas.getContext('2d'))return
 const container=index===undefined?$('body'):$('choices').children[index]
 canvas.className='slotPreview'
 canvas.setAttribute('aria-label',d.arch.journey.name+'的家園')
 const h=d.arch.home
 Home.scene(canvas,h.layouts[h.active],h.expanded,0,false,h.cat)
 container.append(canvas)
}
const describe=d=>d.arch.journey.name+' · 第 '+d.base.day+' 天 · 建設 '+d.base.built.filter(Boolean).length+'/3 · '+d.arch.unlocked+' 區'
function previewImport(raw){
 const data=decode(raw)
 if(!data)return panel('未匯入','版本過新、內容不完整或檔案超過限制。原有存檔未變更。')
 slots(data)
}
function slots(data=null){
 try{
  const choices=[],previews=[]
  const numbers=new Set([1,2,3,slot])
  for(let i=0;i<localStorage.length;i++){
   const match=/^echo\.tide\.([1-9]\d*)(?:\.|$)/.exec(localStorage.key(i))
   if(match&&Number.isSafeInteger(+match[1]))numbers.add(+match[1])
  }
  const available=n=>n!==slot&&localStorage.getItem(slotKey(n))===null&&localStorage.getItem(slotKey(n)+'.previous')===null
  if(data&&![...numbers].some(available)){
   let next=4
   while(numbers.has(next)||!available(next))next++
   numbers.add(next)
  }
  const ordered=[...numbers].sort((a,b)=>a-b)
  for(const n of ordered){
   const k=slotKey(n),old=localStorage.getItem(k),backup=localStorage.getItem(k+'.previous')
   const d=decode(old),empty=old===null&&backup===null
   if(data&&(!empty||n===slot))continue
   const label='槽 '+n+'　'+(data?'另存於此':d?describe(d):empty?'空白': '待救援')
   if(d&&!data)previews.push([choices.length,d])
   choices.push([label,()=>{
    if(n===slot)return slots()
    panel('切換到存檔 '+n,'目前進度會保留。'+(data?'將建立獨立副本。':'請確認已存檔。'),[['確認切換',()=>{
     try{
      if(data){
       if(localStorage.getItem(k)!==null||localStorage.getItem(k+'.previous')!==null)return slots(data)
       localStorage.setItem(k,JSON.stringify(data))
      }
      localStorage.setItem('echo.selected',String(n));location.reload()
     }catch{panel('無法切換','請檢查儲存空間與權限。')}
    }]],'取消')
   }])
  }
  if(data){
   panel('匯入預覽',describe(data)+(choices.length?'\n請選擇空槽。':'\n沒有其他空槽。請先匯出備份。'),choices,'取消')
   thumbnail(data)
   return
  }
  choices.push(['手動儲存',()=>{if(commitVoyage())toast('已儲存第 '+s.day+' 天')}])
  const daily=Array.from({length:7},(_,i)=>localStorage.getItem(saveKey+'.day'+i))
   .map(raw=>({raw,data:decode(raw)})).filter(x=>x.data).sort((a,b)=>b.data.base.day-a.data.base.day)
  if(daily.length)choices.push(['每日備份',()=>panel('每日備份','選擇一天預覽，還原到其他空槽。',daily.map(({raw,data})=>['第 '+data.base.day+' 天',()=>previewImport(raw)]))])
  if(VoyageVault.enabled)choices.push(['查看網站備份',rescueBrowser])
  for(const [suffix,name] of [['.previous','上一代'],['.legacy','首次升級前'],['.before8','v8 升級前'],['.before9','v9 升級前'],['.before10','v10 升級前'],['.before11','v11 升級前'],['.before12','v12 升級前'],['.before13','v13 升級前'],['.before14','v14 升級前'],['.before15','v15 升級前'],['.before16','v16 升級前'],['.before17','v17 升級前'],['.before18','v18 升級前'],['.before19','v19 升級前'],['.before20','v20 升級前'],['.damaged','損壞原文'],['','磁碟原文']]){
   const raw=localStorage.getItem(saveKey+suffix)
   if(raw!==null)choices.push(['下載'+name,()=>downloadVoyage(raw)])
  }
  panel('存檔管理 · 槽 '+slot,'匯出可帶到另一台裝置。匯入僅寫入其他空槽。',choices.concat([['匯出目前進度',()=>downloadVoyage(exportVoyage())],['匯入檔案',pickFile]]))
  $('shade').querySelector('article').dataset.mode='slots'
  const buttons=$('choices').children
  ordered.forEach((n,i)=>{
   buttons[i].dataset.slot=n
   if(n===slot)buttons[i].setAttribute('aria-current','true')
  })
  for(const [i,d] of previews)thumbnail(d,i)
 }catch{panel('儲存權限不足','請先下載本頁的進度。',[['匯出目前進度',()=>downloadVoyage(exportVoyage())]])}
}
function pickFile(){
 const input=document.createElement('input');input.type='file';input.accept='.json'
 input.onchange=async()=>{
  const file=input.files[0]
  try{if(file)previewImport(file.size>262144?'':await file.text())}
  catch{panel('無法讀取','請確認檔案可存取。')}
 }
 input.click()
}
