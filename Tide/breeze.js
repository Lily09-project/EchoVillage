'use strict'
// Pixel weather is derived from the world clock. Never consume the gameplay RNG.
const Breeze=(()=>{
 const wrap=(x,n)=>Math.floor(x-n*Math.floor(x/n))
 // Avoid responding to one missed frame, an inactive tab or a slow menu transition.
 function governor(){
  let slow=0,fast=0,reduced=false
  return dt=>{
   if(!(dt>0&&dt<250)){slow=fast=0;return reduced}
   slow=dt>29?slow+1:0
   fast=dt<21?fast+1:0
   if(slow>=24)reduced=true
   if(fast>=150)reduced=false
   return reduced
  }
 }
 function cast(rect,x,y,r,energy){
  if(energy<=0)return
  const angle=3-energy,depth=4+Math.abs(angle)*2
  for(let i=1;i<=depth;i++){
   const half=Math.round(r*(1-i*i/(depth*depth)*.48))
   rect(x+Math.round(i*angle*.89)-half,y+i,half*2+1,1,'#282d5736')
  }
 }
 function facade(rect,x,y,{distance,still,time,low,wind}){
  if(still)time=0
  const gap=Math.min(6,Math.ceil((2-distance)*6))
  if(gap>0){
   rect(x+3-gap,y-18,gap,14,'#382840')
   rect(x+3-gap,y-6,gap,2,'#f5bc6c')
   if(gap<6)rect(x+2-gap,y-12,1,2,'#ffdc90')
  }
  if(low)return
  for(let i=0;i<3;i++){
   const f=(time*.38+i/3)%1,size=3+Math.round(f*4)
   const drift=Math.round(wind*f*12+2*Math.sin(f*6))
   rect(x+16+drift,y-58-Math.floor(19*f),size,size-1,['#fff7dbbd','#fff7db85','#fff7db40'][Math.floor(f*3)])
   rect(x+17+drift,y-59-Math.floor(19*f),size-2,1,'#fff7db68')
  }
 }
 function arc(rect,w,h){
  const radius=Math.max(8,Math.min(86,Math.floor(w*.34),Math.floor(h*.31)))
  const colors=['#ff948db0','#ffc575b0','#fff7a1ac','#9ef3b2a8','#89dbffa6','#afa5f8a0']
  const center=Math.round(w*.54)
  // Fill each scanline between successive radii, including the steep tips.
  for(let j=0;j<=radius;j+=2){
   let edge=Math.floor(Math.sqrt(radius*radius-j*j))
   for(let n=0;n<colors.length&&edge>=0;n++){
    const r=radius-(n+1)*2
    const inner=r<j?-1:Math.floor(Math.sqrt(r*r-j*j))
    if(inner<0)rect(center-edge,12+radius-j,edge*2+1,2,colors[n])
    else{
     rect(center-edge,12+radius-j,edge-inner,2,colors[n])
     rect(center+inner+1,12+radius-j,edge-inner,2,colors[n])
    }
    edge=inner
   }
  }
 }
 function air(rect,{w,h,sky,season,time,still,low,rainbow=false,storm=false}){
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
  if(rainbow)arc(rect,w,h)
  if(storm&&rain&&!low&&!still&&t%9<.46){
   // One short, local streak without a full-screen brightness change.
   const x=Math.round(w*(.28+.43*(Math.floor(t/9)%2)))
   for(let i=0;i<36;i++){
    const offset=Math.floor(i*.56)-(i>=17?8:0)
    rect(x-offset,7+i,3,1,'#fffadcbb')
   }
  }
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
    if(season===2&&!low)rect(x-1,y+1,2,1,'#f2a858b0')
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
    if(base){
     const inner=d===1||d===2?8:5
     if(d%2)rect(x+inner,y+j,3,4,'#75f4cd47')
     else rect(x+j,y+inner,4,3,'#75f4cd47')
    }else if(j%8===0)rect(x+(d%2?k:j+2),y+(d%2?j+2:k),1,1,'#fffee0')
    if(!base&&d===2&&j%8===0){
     rect(x+j+1,y+k-2,2,1,'#f4fff398')
     rect(x+j+3,y+k-3,1,1,'#d5f8ee90')
    }
   }
  }
 }
 // Painted into the terrain cache so the wet edge and driftwood stay visible in compact modes.
 function wrack(rect,x,y,mask,seed){
  if(!mask)return
  const wet='#c3845666',edge='#f8ddad9c'
  if(mask&1){rect(x,y,16,2,wet);rect(x+seed%5,y+2,8,1,edge)}
  if(mask&2){rect(x+14,y,2,16,wet);rect(x+13,y+seed%5,1,8,edge)}
  if(mask&4){rect(x,y+14,16,2,wet);rect(x+seed%5,y+13,8,1,edge)}
  if(mask&8){rect(x,y,2,16,wet);rect(x+2,y+seed%5,1,8,edge)}
  const a=x+4+seed%6,b=y+4+seed%7
  if(seed%5===0){
   rect(a,b,5,2,'#956b55');rect(a+1,b-1,4,1,'#b18566');rect(a+4,b-2,2,1,'#b18566')
  }else if(seed%3===0){
   rect(a,b,4,1,'#a47766');rect(a+1,b-1,2,1,'#fff1ce');rect(a+2,b-2,1,1,'#ffdbc4')
  }
 }
 // Only fade roofs that are between the player and the camera.
 const behind=(dx,dy,tall)=>Math.abs(dx)<2&&dy<-.4&&dy>(tall?-5:-3.5)
 function flutter(rect,w,h,time,season){
  const count=Math.min(8,Math.ceil(w/160))
  for(let i=0;i<count;i++){
   const t=time+i*19,x=Math.round((t*14+i*117)%(w+16))-8
   const y=Math.round((season===2?t*17:35+i*77+Math.sin(t*1.6)*11)%h)
   if(season===2){
    rect(x,y,4,2,'#d97238');rect(x+1,y-1,2,1,'#ffbd5e')
   }else{
    const wing=Math.sin(t*12)>0?2:1
    rect(x,y,1,3,'#533646')
    for(const d of [-1,1])rect(x+d*wing-(d<0?1:0),y-1,2,wing+1,i%2?'#fffbbb':'#ffd7ec')
   }
  }
 }
 // Atmospheric layers follow the same clock as the existing sky and water.
 function veil(rect,w,h,energy,sky,t){
  const hue=energy<=0?'#343776':energy===1?'#f47568':energy>=5?'#ffbf74':'#85d4ea'
  const alpha=energy===1||energy===6?['24','20','1c','18','14','10','0c','08']:['12','10','0e','0c','0a','08','06','04']
  for(let i=0;i<8;i++)rect(0,Math.floor(h*i/8),w,Math.ceil(h/8),hue+alpha[i])
  if(energy<=1||energy===6){
   for(let j=0;j<4;j++)rect(0,h-1-Math.floor((j+1)*h/12),w,Math.ceil(h/12),energy===0?'#5e8cff0a':'#ffb5570e')
  }
  if(energy>1&&sky!=='海霧'){
   for(let i=0;i<4;i++){
    const x=wrap(t*6+i*173,w+190)-180,y=wrap(i*87+40,h)
    rect(x,y,144,19,'#253b6109');rect(x+26,y-8,93,35,'#253b6108')
   }
  }
  if(sky==='海霧')for(let i=0;i<5;i++)rect(wrap(i*93-t*9,w+90)-90,wrap(72*i+18,h),90,9,'#eefaff20')
 }
 function eaves(rect,x,y,sky,t,season,festival,night){
  if(sky==='陣雨'&&season!==3){
   for(const k of [-29,29]){
    const j=Math.floor((t*38+(k>0?13:0))%28)
    if(j<23)rect(x+k,y-23+j,1,3,'#ccf4ff')
    else rect(x+k-3,y,7,1,'#e2fcff')
    rect(x+k-6,y+1,12,2,'#77a9ba99')
   }
  }
  if(festival)for(let i=-2;i<=2;i++){
   const a=x+i*10,b=y-26-Math.abs(i)
   rect(a-2,b,5,5,['#fa8291','#62c6da','#e48339','#cc94da'][season])
   rect(a-1,b,3,1,'#ffe990');rect(a,b+5,1,2,'#ac3b29')
  }
  if(night)for(const k of [-15,14]){
   rect(x+k-4,y-19,4,6,'#ffe28b');rect(x+k+1,y-19,4,6,'#ffcf60')
   rect(x+k-3,y-17,1,3,'#fffbc2')
  }
 }
 return {veil,eaves,behind,flutter,air,coast,surf,cast,governor,facade,wrack}
})()
if(typeof module!=='undefined')module.exports=Breeze
