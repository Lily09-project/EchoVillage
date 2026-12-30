'use strict'
// Small lives and evening light for the harbor map. Decoration only, nothing here is saved.
const Wildlife=(()=>{
 const hash=(a,b)=>{let n=Math.imul(a+17,374761393)^Math.imul(b+31,668265263);n=Math.imul(n^n>>>13,1274126177);return (n^n>>>16)>>>0}
 const cell=9
 // Which animal lives in a patch of ground, by terrain, season and hour. Most patches stay empty.
 function resident(u,v,kind,season,dark){
  const n=hash(u,v)%12
  if(kind==='sand')return n<4?'crab':n<7?'gull':null
  if(kind==='river'||kind==='lake')return n<5?'duck':null
  if(kind==='pine')return n<3?'deer':n<6&&season!==3?'squirrel':null
  if(kind==='snow')return n<4?'hare':null
  if(kind==='garden')return dark?'firefly':'butterfly'
  if(kind!=='grass')return null
  if(dark)return season<2&&n<7?'firefly':n===8?'hedgehog':null
  if(season===3)return n<2?'hare':null
  return n<3?'butterfly':n===4?'sparrow':n===5&&season===1?'dragonfly':n===7&&season===2?'squirrel':null
 }
 const art={
  crab(x,y,t,n){const a=x+Math.round(sin(t*1.3+n)*9),leg=Math.round(sin(t*14+n));box(a-6,y-4,12,5,ink);box(a-5,y-4,10,4,'#ed6a4f');box(a-8,y-7,3,3,'#ed6a4f');box(a+5,y-7,3,3,'#ed6a4f');box(a-6+leg,y+1,2,2,ink);box(a+4-leg,y+1,2,2,ink);box(a-2,y-6,1,2,ink);box(a+2,y-6,1,2,ink)},
  gull(x,y,t,n){const a=x+Math.round(Math.cos(t*.5+n)*34),b=y-36+Math.round(sin(t*.9+n)*8),f=Math.round(sin(t*8+n)*3);oval(a,y+2,7,2,'#283f5426');box(a-3,b,7,3,'#ffffff');box(a-5,b+2,3,1,'#b8d3e0');box(a-8,b-f,6,2,'#eef6f7');box(a+3,b-f,6,2,'#eef6f7');box(a-9,b-f,2,2,ink);box(a+9,b-f,2,2,ink);box(a+4,b+1,2,1,'#f58c39')},
  duck(x,y,t,n){const a=x+Math.round(sin(t*.35+n)*14),b=y+Math.round(sin(t*2+n)),d=Math.cos(t*.35+n)>0?1:-1;box(a-9,b+2,18,1,'#c9f7fb');oval(a,b-2,6,3,ink);oval(a,b-3,5,3,n%2?cream:'#b98251');box(a+d*5-2,b-9,5,6,n%2?cream:'#2f7d5c');box(a+d*8-1,b-7,3,2,'#f29a3d');box(a+d*5,b-8,1,1,ink)},
  deer(x,y,t,n){const nod=sin(t*.6+n)>.3?4:0;box(x-8,y-15,16,8,ink);box(x-7,y-14,14,6,'#b3703f');for(const u of [-6,-3,3,6])box(x+u,y-8,2,8,ink);box(x+6,y-22+nod,6,8,ink);box(x+7,y-21+nod,5,6,'#c98650');box(x+6,y-27+nod,1,6,wood);box(x+10,y-27+nod,1,6,wood);box(x+4,y-26+nod,2,1,wood);for(let j=0;j<3;j++)box(x-5+j*4,y-13,1,1,cream);box(x-9,y-14,2,3,cream)},
  squirrel(x,y,t,n){const hop=Math.max(0,Math.round(sin(t*3+n)*3)),a=x+Math.round(sin(t*.7+n)*7);oval(a-5,y-9-hop,4,6,'#8a4727');box(a-3,y-7-hop,7,6,'#b8643a');box(a+2,y-11-hop,5,5,'#b8643a');box(a+5,y-9-hop,1,1,ink);box(a+2,y-12-hop,1,2,ink);box(a+4,y-4-hop,2,2,cream)},
  hare(x,y,t,n){const hop=Math.max(0,Math.round(sin(t*4+n)*4)),a=x+Math.round(sin(t*.8+n)*10);oval(a,y-4-hop,6,4,'#8fa4ad');oval(a,y-5-hop,5,4,'#ffffff');box(a+3,y-10-hop,5,5,'#ffffff');box(a+4,y-16-hop,2,6,'#ffffff');box(a+7,y-15-hop,1,5,'#ffd0c9');box(a+6,y-9-hop,1,1,ink);box(a-7,y-6-hop,2,2,'#ffffff')},
  sparrow(x,y,t,n){const p=sin(t*5+n)>.4?1:0;for(let j=0;j<2;j++){const a=x+j*13;box(a-3,y-6+(p^j),7,4,'#9a6a45');box(a+2,y-8+(p^j),4,4,'#7a4a30');box(a+6,y-6+(p^j),2,1,'#f29a3d');box(a-2,y-3+(p^j),4,1,cream);box(a,y-1,1,2,ink)}},
  hedgehog(x,y,t,n){const a=x+Math.round(sin(t*.3+n)*9);oval(a,y-4,7,4,ink);for(let j=0;j<6;j++)box(a-6+j*2,y-9+(j%2),1,3,'#8a6a55');box(a+5,y-5,5,3,'#d9b08a');box(a+9,y-5,1,1,ink)},
  butterfly(x,y,t,n){for(let j=0;j<2;j++){const a=x+Math.round(sin(t*.8+n+j*2)*16),b=y-13+Math.round(Math.cos(t*1.1+n+j)*8),f=sin(t*13+j)>0?3:1,col=['#ffb1ae','#fff3a1','#a9cdf5','#d3b1f2'][(n+j)%4];box(a-f,b-2,f,3,col);box(a+1,b-2,f,3,col);box(a,b-2,1,4,ink);if(f===3){box(a-3,b-2,1,1,'#fffbdf');box(a+3,b-2,1,1,'#fffbdf')}}},
  dragonfly(x,y,t,n){const a=x+Math.round(sin(t*1.7+n)*20),b=y-17+Math.round(sin(t*2.6+n)*5);box(a-5,b,9,1,'#2f8f9b');box(a+3,b-1,3,3,'#2f8f9b');box(a-1,b-3,5,2,'#d9fbffb0');box(a-1,b+2,5,2,'#d9fbffb0')},
  firefly(x,y,t,n){for(let j=0;j<4;j++){const g=sin(t*1.8+n+j*1.7);if(g<-.2)continue;const a=x+Math.round(sin(t*.5+j*2+n)*24),b=y-12+Math.round(Math.cos(t*.6+j*3)*13);oval(a,b,3,3,'#eaff7a30');box(a,b,2,2,g>.4?'#fbffb0':'#cfe86a')}}
 }
 // Pushes one sprite per lively patch in view, sorted with trees and people by the caller.
 function draw(sprites,view,kind,free,season,dark,time){
  const {ox,oy,w,h}=view
  for(let v=Math.floor(oy/16/cell);v<=Math.floor((oy+h)/16/cell)+1;v++)for(let u=Math.floor(ox/16/cell)-1;u<=Math.floor((ox+w)/16/cell)+1;u++){
   const n=hash(u,v),a=u*cell+n%5,b=v*cell+(n>>>4)%5
   if(a<0||b<0||a>255||b>255)continue
   const ground=kind(a,b),name=resident(u,v,ground,season,dark)
   if(!name||ground!=='river'&&!free(a,b))continue
   sprites.push([b,()=>art[name](a*16-ox,b*16-oy,time,n%97)])
  }
 }
 // Warm light is added over the evening tint so lamps and windows glow instead of fading.
 function glow(ctx,lamps,time,power){
  ctx.save();ctx.globalCompositeOperation='lighter'
  lamps.forEach(([x,y,r,tone],i)=>{
   const pulse=r*(1+.03*Math.sin(time*2.3+i*1.7)),g=ctx.createRadialGradient(x,y,1,x,y,pulse)
   g.addColorStop(0,'rgba('+(tone??'255,190,96')+','+.5*power+')');g.addColorStop(.35,'rgba('+(tone??'255,160,72')+','+.2*power+')');g.addColorStop(1,'rgba(255,140,60,0)')
   ctx.fillStyle=g;ctx.fillRect(x-pulse,y-pulse,pulse*2,pulse*2)
  })
  ctx.restore()
 }
 return {species:Object.keys(art),resident,draw,glow}
})()
if(typeof module!=='undefined')module.exports=Wildlife
