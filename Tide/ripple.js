'use strict'
// What happens in the harbour stays between people: help brings neighbours closer, trouble left alone makes them quarrel, and the town remembers.
const Ripple=(()=>{
 const num=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m
 const lib=n=>typeof module==='undefined'?{people:People,happenings:Happenings,homestead:Homestead,townsfolk:Townsfolk}[n]:require('./'+n+'.js')
 const hash=(...v)=>lib('homestead').hash(...v)
 // Which district feels each happening the most.
 const near=[0,6,9,12,13,17,4,6,11,2,2,17,1,19,10,0,1,2,16,0]
 // Four kinds of help. Each grows with what was solved over the years.
 const themes=[['修路的人',[0,1,6,7],'在港區走路快 {n}%',4],['動物的朋友',[2,8,14,17],'貓咪任務把握多 {n}%',4],['守港的人',[3,4,5,9,10,11],'遠航成功率多 {n}',3],['大家的老朋友',[12,13,15,16,18,19],'每天賣價多 {n}%',2]],steps=[3,9,20]
 const start=()=>({log:[],seen:0})
 const valid=(d,day=1e9)=>!!d&&typeof d==='object'&&Object.keys(d).length===2&&num(d.seen,day)&&Array.isArray(d.log)&&d.log.length<=16&&d.log.every((r,i)=>Array.isArray(r)&&r.length===3&&num(r[0],day)&&r[0]>0&&num(r[1],19)&&num(r[2],2)&&(!i||d.log[i-1][0]<=r[0]))
 // The two people it happened to: next to each other in the list, so their tie can change.
 const pair=(day,k)=>{const base=near[k]*5,i=base+hash(day,k,61)%5;return [i,i-i%5+(i+1)%5]}
 const level=(a,t)=>{const n=themes[t][1].reduce((x,k)=>x+(a.happenings?.seen[k]??0),0);return steps.filter(v=>n>=v).length}
 const done=(a,t)=>themes[t][1].reduce((x,k)=>x+a.happenings.seen[k],0)
 const gain=(a,t)=>a?.happenings?level(a,t)*themes[t][3]:0
 const push=(d,r)=>{d.log.push(r);if(d.log.length>16)d.log.shift()}
 // Called right after a happening was solved.
 function helped(a,s,k,choice){
  if(!valid(a.ripple,s.day)||!num(k,19)||!num(choice,1))return false
  const d=structuredClone(a.ripple),t=structuredClone(a.townsfolk),[i,j]=pair(s.day,k),home=near[k]*5
  for(let n=home;n<home+5;n++)t.heart[n]=Math.min(20,t.heart[n]+(n===i||n===j?3:1))
  t.ties[i]=Math.min(4,t.ties[i]+1);push(d,[s.day,k,choice]);d.seen=s.day
  a.ripple=d;a.townsfolk=t
  return true
 }
 // Morning: trouble nobody solved yesterday comes between two neighbours.
 function wake(a,s){
  const d=structuredClone(a.ripple),day=s.day-1
  if(day<4||s.end!==-1||d.seen>=day||!valid(a.ripple,s.day))return false
  d.seen=day
  const k=lib('happenings').open(a.happenings,day)
  if(k>=0&&k<12){const [i,j]=pair(day,k),t=structuredClone(a.townsfolk);t.ties[i]=Math.max(0,t.ties[i]-1);push(d,[day,k,2]);a.townsfolk=t}
  a.ripple=d
  return true
 }
 // What a neighbour says about something that is still fresh, or nothing.
 function word(a,i,day){
  for(const [then,k,how] of a.ripple.log.slice().reverse()){
   if(day-then>5)break
   const [p,q]=pair(then,k),list=lib('people').list,name=lib('happenings').list[k][0]
   if(i===p||i===q){const other=list[i===p?q:p].name;return how===2?'那天的'+name+'沒有人管，我和'+other+'為了這件事吵了一架。':'自從'+name+'那天一起幫忙，我和'+other+'就常常坐在一起吃飯。'}
   if(Math.floor(i/5)===near[k])return how===2?name+'一直沒有人處理，這幾天大家說話都有點衝。':'聽說'+name+'是你解決的？我們這邊的人都記得。'
  }
  return ''
 }
 function book(sh){
  const list=lib('people').list
  sh.el(sh.body,'p','你幫過的忙會留在鎮上。解決一件事，附近的居民會更信任你，兩位鄰居也會變熟；放著不管，隔天就有人吵架。')
  const grid=sh.row('cards wide');themes.forEach(([name,kinds,text,n],t)=>{const v=level(arch,t),c2=done(arch,t),e=sh.card(grid,name+'　'+'★'.repeat(v)+'☆'.repeat(3-v),(v?text.replace('{n}',v*n):'還沒有效果')+'\n'+(v<3?'再幫 '+(steps[v]-c2)+' 次，'+text.replace('{n}',(v+1)*n):'全鎮都認得你'),()=>{box(0,0,96,44,'#cfeef4');box(0,34,96,10,'#a8d88a');c.save();c.translate(t===2?48:56,40);c.scale(.7,.7);Happenings.draw(kinds[0],0,0,1);c.restore();Wardrobe.figure(22,40,Wardrobe.current(),0,1,1,0,{name:v?'joy':'look',t:.5})},96,44);if(v)e.classList.add('gold')})
  sh.el(sh.body,'h3','最近的事');const box2=sh.row('list')
  if(!arch.ripple.log.length)sh.el(box2,'div','還沒有發生過什麼大事。','line')
  for(const [day,k,how] of arch.ripple.log.slice().reverse()){const [i,j]=pair(day,k),r=sh.el(box2,'div','','line');sh.el(r,'b','第 '+day+' 天　'+Happenings.list[k][0]);sh.el(r,'small',how===2?list[i].name+'和'+list[j].name+'吵架了':'你選了「'+Happenings.list[k][3][how][0]+'」，'+list[i].name+'和'+list[j].name+'變熟了')}
 }
 return {themes,start,valid,helped,wake,word,level,gain,pair,book,near}
})()
if(typeof module!=='undefined')module.exports=Ripple
