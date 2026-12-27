'use strict'
// Pixel weather is derived from the world clock. Never consume the gameplay RNG.
const Breeze=(()=>{
 const wrap=(x,n)=>Math.floor(x-n*Math.floor(x/n))
 function air(rect,{w,h,sky,season,time,still,low}){
  const t=still?0:time
  if(sky==='海霧'){
   rect(0,0,w,h,'#ecfbff30')
   for(let i=0;i<(low?4:12);i++){
    const a=wrap(i*139+t*(3+i%4),w+140)-140,b=wrap(i*83,h)
    rect(a,b,140,5,'#f7ffff19')
    rect(a+18,b-3,85,3,'#f7ffff19')
   }
  }
  const snow=season===3,rain=!snow&&sky==='陣雨'
  const wind=sky==='東風'?-1:sky==='西風'?1:0
  if(rain)rect(0,0,w,h,'#2539621e')
  if(!snow&&!rain&&!wind&&season===1)return
  const count=Math.min(low?28:128,Math.ceil(w*h/(rain||snow?2300:12800)))
  for(let j=0;j<count;j++){
   const drift=rain?17:wind*24+5
   const x=wrap(j*71+j*j*13+t*drift+(rain?0:6*Math.sin(t+j)),w)
   const y=wrap(j*47+t*(rain?94:8+j%7),h)
   if(snow){
    const size=1+j%2
    rect(x,y,size,size,'#fffdf2')
   }else if(rain){
    rect(x,y,1,2,'#ceeeffb0')
    rect(x+1,y+2,1,2,'#ceeeff86')
   }else{
    const flip=Math.sin(t*3+j)>0
    rect(x,y,flip?2:1,1,['#ffb1c9','#98d759','#e57835'][season])
    rect(x+Number(flip),y+1,1,1,['#ffe8ed','#cde978','#ffd376'][season])
   }
  }
 }
 // NESW bit mask computed once per cached terrain chunk.
 function coast(u,v,wet){
  if(!wet(u,v))return 0
  return (!wet(u,v-1))|(!wet(u+1,v)<<1)|(!wet(u,v+1)<<2)|(!wet(u-1,v)<<3)
 }
 function surf(rect,x,y,mask,phase,base=false){
  for(let d=0;d<4;d++){
   if(!(mask&(1<<d)))continue
   for(let j=0;j<16;j+=4){
    const depth=base?5:1+Math.round(1.4+1.4*Math.sin(phase+j*.28))
    const k=d===1||d===2?16-depth:base?0:depth-1
    const len=base?4:2+(j%8===0?1:0),thick=base?5:1
    const color=base?'#58e2cb99':'#eaffefa8'
    if(d%2)rect(x+k,y+j,thick,len,color)
    else rect(x+j,y+k,len,thick,color)
   }
  }
 }
 return {air,coast,surf}
})()
if(typeof module!=='undefined')module.exports=Breeze
