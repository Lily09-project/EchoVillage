'use strict'
// Device preferences. They never enter the voyage save, so a shared save keeps each player's own controls.
const Controls=(()=>{
 const actions={up:'往北',down:'往南',left:'往西',right:'往東',run:'奔跑',use:'互動',guide:'導覽',bag:'背包',photo:'拍照'}
 const defaults={up:'w',down:'s',left:'a',right:'d',run:'shift',use:'e',guide:'h',bag:'b',photo:'p'}
 const fixed=new Set(['g','j','l','m','v','escape','enter','tab',' ','arrowup','arrowdown','arrowleft','arrowright'])
 const slots=()=>Array.from({length:10},(_,i)=>i)
 function swap(d,a,b){
  if(![a,b].every(i=>Number.isInteger(i)&&i>=0&&i<10)||a===b)return false
  ;[d.slots[a],d.slots[b]]=[d.slots[b],d.slots[a]]
  return true
 }
 const start=()=>({slots:slots(),keys:{...defaults},font:1,calm:false,quest:true,zoom:1,stars:[],lesson:false,music:2,sfx:2,ambient:2,mute:false,news:''})
 function clean(raw){
  const d=start()
  if(!raw||typeof raw!=='object')return d
  if([1,1.15,1.3].includes(raw.font))d.font=raw.font
  if(typeof raw.zoom==='number'&&raw.zoom>=.75&&raw.zoom<=2)d.zoom=raw.zoom
  for(const k of ['music','sfx','ambient'])if(Number.isInteger(raw[k])&&raw[k]>=0&&raw[k]<=4)d[k]=raw[k]
  if(typeof raw.news==='string'&&raw.news.length<40)d.news=raw.news
  for(const k of ['calm','quest','lesson','mute'])if(typeof raw[k]==='boolean')d[k]=raw[k]
  if(Array.isArray(raw.stars))d.stars=[...new Set(raw.stars.filter(x=>typeof x==='string'&&/^[bfoh](0|[1-9]\d{0,2})$/.test(x)&&Number(x.slice(1))<({b:4,f:39,o:378,h:72})[x[0]]))]
  if(Array.isArray(raw.slots)&&raw.slots.length===10&&slots().every(i=>raw.slots.includes(i)))d.slots=raw.slots.slice()
  const keys=raw.keys
  if(keys&&typeof keys==='object'){
   const next=Object.fromEntries(Object.keys(defaults).map(k=>[k,keys[k]]))
   const used=Object.values(next)
   if(used.every(k=>typeof k==='string'&&k.length>0&&k.length<12&&!fixed.has(k))&&new Set(used).size===used.length)d.keys=next
  }
  return d
 }
 function bind(d,action,key){
  if(!Object.hasOwn(defaults,action)||typeof key!=='string')return '無法使用這個按鍵'
  key=key.toLowerCase()
  if(fixed.has(key)||!key||key.length>=12)return '這個按鍵已保留給其他功能'
  const other=Object.keys(d.keys).find(k=>k!==action&&d.keys[k]===key)
  if(other)return '已用於「'+actions[other]+'」'
  d.keys[action]=key
  return ''
 }
 const which=(d,key)=>Object.keys(d.keys).find(k=>d.keys[k]===key)||{arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',' ':'use'}[key]||''
 let data=start()
 // Reading localStorage itself throws when a browser blocks site data, so even the check stays inside try.
 try{data=clean(JSON.parse(localStorage.getItem('echo.controls')))}catch{}
 function store(){
  try{localStorage.setItem('echo.controls',JSON.stringify(data));return true}catch{return false}
 }
 function apply(){
  document.documentElement.style.setProperty('--font',data.font)
  document.body.classList.toggle('calm',data.calm)
 }
 function open(){
  const flip=(key,label)=>[label+'　'+(data[key]?'開':'關'),()=>{data[key]=!data[key];store();apply();refresh();open()}]
  panel('操作設定','只影響這台裝置，不會寫進存檔。\n方向鍵與空白鍵永遠可用。手把：左搖桿移動，A 互動，X 導覽，Y 背包，右肩鍵奔跑。',[
   ['字級　'+{1:'標準',1.15:'大',1.3:'特大'}[data.font],()=>{data.font={1:1.15,1.15:1.3,1.3:1}[data.font];store();apply();open()}],
   flip('calm','減少動態'),flip('quest','顯示追蹤任務'),
   ['更改按鍵',keyboard],['重看新手引導',()=>{data.lesson=false;store();Harbor.lesson(true)}],
   ['聲音',()=>Sound.open()],['左右手與高對比',()=>Journey.settings?Journey.settings():Journey.open()]])
 }
 function keyboard(){
  Harbor.numberTools()
  panel('更改按鍵','選一個動作，再按下想用的鍵。',[...Object.keys(actions).map(k=>[actions[k]+'　'+data.keys[k].toUpperCase(),()=>capture(k)]),
   ['恢復預設',()=>{data.keys={...defaults};store();keyboard()}],['操作設定',open]])
 }
 function capture(action){
  panel(actions[action],'請按下新的按鍵。Esc 取消。',[],'取消')
  const listen=e=>{
   if($('shade').hidden||$('title').textContent!==actions[action])return window.removeEventListener('keydown',listen,true)
   e.preventDefault();e.stopImmediatePropagation()
   window.removeEventListener('keydown',listen,true)
   if(e.key==='Escape')return keyboard()
   const problem=bind(data,action,e.key)
   if(!problem)store()
   keyboard()
   if(problem)toast(problem)
  }
  window.addEventListener('keydown',listen,true)
 }
 return {actions,defaults,swap,start,clean,bind,which,store,apply,open,get data(){return data}}
})()
if(typeof module!=='undefined')module.exports=Controls
