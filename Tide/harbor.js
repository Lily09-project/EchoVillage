'use strict'
const Harbor=(()=>{
 const size=256, tile=16
 const places=[
  ['海風別院',120,128,()=>Estate.open()],
  ['港灣驛站',128,125,()=>Letters.hub()],
  ['商街',136,128,()=>Village.open()],
  ['玻璃溫室',116,140,()=>Orchard.open()],
  ['雙園食堂',139,141,()=>Galley.open()],
  ['博物館',162,130,()=>Gallery.open()],
  ['島信書房',162,114,()=>Story.open()],
  ['農園',89,130,()=>Fields.open()],
  ['松林工房',64,108,()=>Fields.open()],
  ['山谷礦坑',128,60,()=>Journey.mine()],
  ['林間牧場',106,60,()=>Orchard.open()],
  ['星光湖畔',167,60,()=>Reef.open()],
  ['港口碼頭',128,211,()=>Journey.sail(0)],
  ['舊燈室',186,184,()=>Almanac.walk(0)],
  ['海灘遊藝',87,184,()=>Fair.open()],
  ['鄰居會館',128,184,()=>Kin.open()]
 ]
 const canal=(x,y)=>x>river(y)&&x<=201&&Math.abs(y-135-Math.round(Math.sin((x-128)/7)))<=1
 const crossing=x=>[116,128,139,162,186].some(col=>Math.abs(x-col)<=1)
 const river=y=>100+Math.round(5*Math.sin(y/13))
 const bridge=y=>[60,130,184].some(row=>Math.abs(y-row)<=1)
 const dist=(x,y)=>((x-128)/113)**2+((y-128)/99)**2
 function terrain(x,y){
  const d=dist(x,y)
  if(d>1)return 'sea'
  if(Math.abs(x-river(y))<=3)return bridge(y)?'bridge':'river'
  if(canal(x,y))return crossing(x)?'bridge':'river'
  if(d>.89)return 'sand'
  if(Math.abs(x-128)<=1||bridge(y)||places.some(([,a,b])=>Math.abs(x-a)<=1&&y>=b&&y<=b+5))return 'road'
  return y<52?'snow':y<90?'pine':'grass'
 }
 const blocked=new Set()
 for(const [,x,y] of places){
  for(let a=x-2;a<=x+2;a++)for(let b=y-4;b<y;b++)blocked.add(a+size*b)
 }
 function walk(x,y){
  if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=size||y<0||y>=size)return false
  return dist(x,y)<=1&&(Math.abs(x-river(y))>3||bridge(y))&&(!canal(x,y)||crossing(x))&&!blocked.has(x+size*y)
 }
 function route(x,y,u,v){
  if(!walk(x,y)||!walk(u,v))return []
  const start=x+y*size,end=u+v*size
  const from=new Int32Array(size*size).fill(-1),queue=[start]
  from[start]=start
  for(let i=0;i<queue.length&&from[end]<0;i++){
   const at=queue[i]
   for(const n of [at-1,at+1,at-size,at+size]){
    if(from[n]===-1&&walk(n%size,Math.floor(n/size))){
     from[n]=at
     queue.push(n)
    }
   }
  }
  const path=[]
  if(from[end]>=0)for(let n=end;n!==start;n=from[n])path.push([n%size,Math.floor(n/size)])
  return path.reverse()
 }
 const roofs=[['#9f4244','#d96242','#ffb15c'],['#235865','#277b83','#79d8ba'],['#66406a','#a95879','#f8a075']]
 const colors={sea:'#237ea0',river:'#37adbf',bridge:'#b47247',sand:'#ffe1a4',road:'#efc789',snow:'#ecf5ea',pine:'#619c70'}
 function ground(x,y,kind,n,season){
  const col=colors[kind]||['#9fce72','#7ac577','#deb155','#c4deda'][season]
  box(x,y,tile,tile,col)
  if(kind==='bridge'){
   for(let j=0;j<16;j+=4){box(x+j,y,1,16,wood);box(x+j+1,y,1,16,'#eeb672')}
  }else if(kind==='road'){
   for(let j=0;j<16;j+=8){
    box(x,y+j,16,1,'#daae77')
    box(x+(j?4:12),y+j,1,8,'#daae77')
    box(x+2,y+j+1,10,1,'#ffe1a4')
   }
  }else if(kind==='river'||kind==='sea'){
   box(x+n%8,y+n%13,7,1,'#a9f5ee')
  }else{
   for(let j=0;j<4;j++)box(x+(n+j*7)%13,y+(n+j*9)%15,3,1,j%2?'#ffffd339':'#365c5324')
   if(n%5===0){
    box(x+8,y+6,1,5,'#468055')
    box(x+7,y+6,3,2,season===3?cream:n%3?'#fff6b1':'#ff7775')
   }
  }
 }
 function house(x,y,i,time){
  const roof=roofs[i%3]
  cottage(x,y-4,roof)
  for(const dir of [-1,1]){
   const a=x+dir*26
   box(a-7,y-8,15,7,wood);box(a-6,y-7,13,3,'#eda661')
   for(let j=-5;j<6;j+=3){
    box(a+j,y-10,3,4,'#407354')
    box(a+j,y-12+Math.abs(j%3),3,3,j%2?cream:'#fd8d7e')
   }
  }
  if(i===1){
   box(x-9,y-59,19,21,ink);box(x-7,y-58,15,18,roof[1])
   oval(x,y-49,6,6,cream)
   line(x,y-49,x,y-53,ink);line(x,y-49,x+3,y-47,ink)
   for(let j=0;j<10;j++)box(x-j,y-68+j,j*2+1,1,j%3?roof[0]:roof[2])
   box(x,y-77,1,10,ink);box(x+1,y-77,8,5,'#f96443')
  }else if([2,4,7,14].includes(i)){
   for(let j=-4;j<=4;j++){
    const a=x+j*6-3
    box(a,y-28,6,7,j%2?'#f26b52':cream)
    oval(a+3,y-21,3,2,j%2?'#bf4942':'#ffdb96')
   }
  }else if(i===13)beacon(x+30,y-4)
  const block=(u,v,w,h,col)=>box(x+u,y+v,w,h,col)
  const dot=(u,v,w,h,col)=>oval(x+u,y+v,w,h,col)
  const gold='#ffc855',aqua='#8fe2d5',leaf='#46885e'
  if(i===0){
   // A climbing rose over the front door.
   for(const side of [-1,1]){
    block(side*8,-22,1,21,leaf)
    for(let j=0;j<4;j++){
     dot(side*8,-5-j*5,2,2,leaf)
     dot(side*8+1,-6-j*5,1,1,'#ff6a7b')
    }
   }
   block(-9,-23,19,2,wood)
  }else if(i===3){
   // Glasshouse ridges, copper mullions and young citrus trees.
   for(let j=0;j<23;j++){
    const w=16+Math.floor(j*.64)
    block(-w,-52+j,w*2+1,1,ink)
    block(1-w,-52+j,w*2-1,1,j%7?'#62bebb':cream)
    for(let k=-2;k<=2;k++)block(Math.round(k*w/3),-52+j,2,1,ink)
   }
   for(const side of [-1,1]){
    block(side*16-7,-25,15,20,ink)
    block(side*16-6,-24,13,18,aqua)
    block(side*16,-15,2,10,wood)
    dot(side*16,-15,5,5,leaf)
    dot(side*16-2,-17,2,2,gold)
    dot(side*16+3,-14,1,1,gold)
   }
  }else if(i===5){
   for(let j=0;j<18;j++){
    block(-2*j,-52+j,4*j+1,1,j<2||j>14?ink:'#ffe5b4')
   }
   dot(0,-41,5,5,wood);dot(0,-41,3,3,gold)
   block(-31,-33,63,5,wood)
   for(const u of [-24,-9,9,24]){
    block(u-3,-28,7,24,ink);block(u-2,-28,5,24,'#e9c498')
    block(u-2,-28,2,23,cream);block(u-4,-6,9,4,wood)
   }
  }else if(i===6){
   for(let j=0;j<3;j++){
    const w=12+j*3
    block(-w,-60+j*7,w*2,6,ink)
    block(2-w,-59+j*7,w*2-4,4,cream)
    block(-w,-61+j*7,w*2+2,2,roof[j])
   }
   block(5,-52,3,8,'#ed4b51')
  }else if(i===7){
   // Windmill with four rotating canvas blades.
   block(-3,-63,7,26,wood)
   for(let j=0;j<4;j++){
    const a=time*.8+j*Math.PI/2
    for(let r=2;r<=20;r++){
     const u=Math.round(r*Math.cos(a)),v=Math.round(r*sin(a))-55
     block(u-1,v-1,3,3,wood)
     if(r>=8)block(u,v,4,4,r%6?cream:gold)
    }
   }
   dot(0,-55,4,4,ink);dot(0,-55,2,2,gold)
  }else if(i===8){
   for(let j=0;j<3;j++){
    const u=-22+(j%2)*12,v=-6-Math.floor(j/2)*10
    dot(u,v,6,6,ink);dot(u,v,5,5,'#cb7341');dot(u,v,3,3,cream);dot(u,v,1,1,wood)
   }
   for(let j=0;j<7;j++)block(12+j*2,-64+j*3,2,16,'#297054')
  }else if(i===9){
   for(let j=0;j<4;j++){
    const u=-18+j*12,h=[11,22,16,8][j]
    for(let k=0;k<h;k++){
     const r=Math.min(5,k)
     block(u-r,-42-h+k,r*2+1,1,ink)
     block(u-r+1,-42-h+k,r,1,aqua)
     block(u,-42-h+k,r,1,'#488fb2')
    }
   }
   block(-10,-24,21,24,wood);block(-7,-21,15,21,ink)
   for(const u of [-5,4])block(u,-9,2,12,cream)
  }else if(i===10){
   block(-10,-24,21,23,cream)
   block(-9,-23,19,21,'#be4432')
   for(let j=0;j<19;j++){
    block(j-9,j-23,2,2,cream);block(9-j,j-23,2,2,cream)
   }
   dot(0,-47,10,7,ink);dot(0,-48,9,6,cream)
   for(const u of [-7,5])block(u,-53,4,5,wood)
   dot(0,-45,5,3,'#ed8664')
  }else if(i===11){
   dot(0,-47,14,7,ink);dot(0,-48,13,6,aqua);dot(-7,-49,2,2,ink)
   for(let j=0;j<7;j++)block(12+j,-48-j,1,1+2*j,'#2f91a2')
   for(let j=0;j<3;j++)dot(-15+j*5,-55-j*5,2,2,cream)
  }else if(i===12){
   block(-2,-74,3,32,wood)
   for(let j=0;j<26;j++)block(2,-71+j,1+Math.floor(j*.73),1,j%9?cream:'#ef5947')
   for(let j=0;j<6;j++)block(j-20,-45+j,42-2*j,1,wood)
   dot(20,-16,7,7,'#df5239');dot(20,-16,5,5,cream);dot(20,-16,3,3,ink)
  }else if(i===14){
   for(const u of [-19,0,19]){
    block(u,-58,1,18,ink)
    dot(u,-58,6,8,ink);dot(u,-59,5,7,u<0?gold:u?aqua:'#fc727d')
    block(u-3,-63,2,3,cream)
   }
  }else if(i===15){
   for(const u of [-18,18]){
    block(u,-65,2,22,wood);block(u+2,-65,10,7,aqua)
    block(u-3,-24,7,18,ink);block(u-2,-23,5,16,'#cf4f46')
   }
   dot(0,-41,8,8,ink);dot(0,-41,6,6,cream)
   dot(-2,-43,2,2,'#e95555');dot(2,-43,2,2,'#e95555')
   for(let j=0;j<5;j++)block(-4+j,-42+j,9-2*j,1,'#e95555')
  }
  if(i===0||i===4){
   for(let j=0;j<3;j++){
    const rise=(time*6+j*7)%21
    oval(x+16+sin(rise/4)*3,y-56-rise,2+j,2,'#fffce692')
   }
  }

 }
 const stations={
  農田:[89,134],碼頭:[128,215],長桌:[139,145],公共長桌:[139,145],
  市集:[133,131],工坊:[64,112],候船室:[125,211],食堂:[139,145],
  花店:[116,144],廣場:[123,131],驛站:[124,125],書房:[162,118]
 }
 function roster(day,period){
  const people=typeof module==='undefined'?Tales:require('./tales.js')
  const neighbors=typeof module==='undefined'?Kin:require('./kin.js')
  const folk=people.people.flatMap(({name,island},id)=>island===0?
   [{name,id,job:people.schedule(id,day)[period]}]:[])
  for(const [id,jobs] of [['驛站','廣場','書房'],['書房','驛站','食堂']].entries()){
   folk.push({id,kin:true,name:neighbors.cast[id][0],job:jobs[period]})
  }
  const occupied=new Set()
  for(const person of folk){
   const [x,y]=stations[person.job]
   const stop=[0,3,-3,6,-6,9].map(n=>x+n).find(u=>
    walk(u,y)&&!occupied.has(u+y*size)&&places.every(([,a,b])=>Math.hypot(u-a,y-b)>=3))
   person.x=stop
   person.y=y
   occupied.add(stop+y*size)
  }
  return folk
 }
 let position=[128,130]
 function open(){
  if(document.querySelector('dialog[open]'))return
  keys.clear();path=[];target=-1
  const dialog=document.createElement('dialog')
  dialog.id='harbor'
  dialog.classList.toggle('left',arch.journey.flip)
  dialog.innerHTML='<canvas aria-label="回聲港步行地圖"></canvas><nav><button>離開</button><output></output><button>導覽</button></nav><section hidden></section><button class="use">附近地點</button>'
  document.body.append(dialog)
  const view=dialog.querySelector('canvas'),ctx=view.getContext('2d')
  const [exit,guide,use]=dialog.querySelectorAll('button')
  const menu=dialog.querySelector('section'),status=dialog.querySelector('output')
  let [x,y]=position,dx=0,dy=1,course=[],dest=null,raf,last=performance.now(),near=-1
  const residents=roster(s.day,shift())
  const stops=places.concat(residents.map(({name,x,y,id,kin,job})=>[
   name+' · '+job,x,y,()=>(kin?Kin:Tales).resident(id)
  ]))
  const radar=document.createElement('canvas')
  radar.width=radar.height=128
  radar.className='radar'
  radar.setAttribute('aria-label','回聲港小地圖，點選最近建築前往')
  dialog.append(radar)
  const map=document.createElement('canvas')
  map.width=map.height=128
  const base=map.getContext('2d'),overlay=radar.getContext('2d')
  const palette={sea:'#1f7388',river:'#4bc5d8',bridge:'#d78544',road:'#ffe39c',grass:'#83ad61'}
  for(let row=0;row<128;row++)for(let col=0;col<128;col++){
   const kind=terrain(col*2,row*2)
   base.fillStyle=palette[kind]||colors[kind]
   base.fillRect(col,row,1,1)
  }
  for(const [,u,v] of places){
   base.fillStyle='#4e3343'
   base.fillRect(u/2-2,v/2-2,5,5)
   base.fillStyle=cream
   base.fillRect(u/2-1,v/2-1,3,3)
  }
  radar.onpointerdown=e=>{
   const rect=radar.getBoundingClientRect()
   const u=(e.clientX-rect.left)*size/rect.width,v=(e.clientY-rect.top)*size/rect.height
   const distance=([,a,b])=>Math.hypot(u-a,v-b)
   const closest=places.reduce((a,b)=>distance(a)<distance(b)?a:b)
   navigate(closest[1],closest[2],places.indexOf(closest))
  }
  function compass(){
   overlay.drawImage(map,0,0)
   if(dest!==null){
    overlay.fillStyle='#ffce50'
    for(const [a,b] of course)overlay.fillRect(a/2,b/2,1.5,1.5)
   }
   overlay.fillStyle='#fff9e4'
   overlay.fillRect(x/2-3,y/2-3,7,7)
   overlay.fillStyle='#ee3e34'
   overlay.fillRect(x/2-2,y/2-2,5,5)
  }
  const signs=stops.map(([name])=>{
   const label=document.createElement('span')
   label.textContent=name
   dialog.insertBefore(label,dialog.querySelector('nav'))
   return label
  })
  const pad=document.createElement('div')
  pad.className='pad'
  const stick=document.createElement('i')
  pad.append(stick)
  dialog.append(pad)
  let horizontal=0,vertical=0
  function release(){
   horizontal=vertical=0
   stick.style.transform='none'
  }
  pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
  pad.onpointermove=e=>{
   if(!pad.hasPointerCapture(e.pointerId))return
   const rect=pad.getBoundingClientRect()
   const a=e.clientX-rect.left-rect.width/2,b=e.clientY-rect.top-rect.height/2
   const length=Math.hypot(a,b)
   if(length<6)return release()
   course=[];dest=null
   horizontal=a/length;vertical=b/length
   stick.style.transform='translate('+horizontal*29+'px,'+vertical*29+'px)'
  }
  pad.onlostpointercapture=release
  const held=new Set(),chunks=new Map()
  let nextPaint=0
  const season=Letters.season(),sky=Letters.weather()
  function chunk(cx,cy){
   const id=cx+cy*16
   if(chunks.has(id))return chunks.get(id)
   const layer=document.createElement('canvas')
   layer.width=layer.height=256
   const original=c
   try{
    c=layer.getContext('2d')
    for(let a=0;a<16;a++)for(let b=0;b<16;b++){
     const u=cx*16+a,v=cy*16+b
     ground(a*tile,b*tile,terrain(u,v),(u*71+v*119+u*v)%397,season)
    }
   }finally{c=original}
   if(chunks.size>=24)chunks.delete(chunks.keys().next().value)
   chunks.set(id,layer)
   return layer
  }
  function halt(){release();held.clear();course=[];dest=null}
  function leave(){
   position=[Math.round(x),Math.round(y)]
   halt();cancelAnimationFrame(raf)
   window.removeEventListener('blur',halt)
   dialog.close();dialog.remove()
  }
  exit.onclick=leave
  function navigate(u,v,i=null){
   if(!walk(u,v))return
   halt()
   x=Math.round(x)
   y=Math.round(y)
   course=route(Math.round(x),Math.round(y),u,v)
   dest=i
   menu.hidden=true
   guide.focus({preventScroll:true})
  }
  for(const [i,[name,u,v]] of stops.entries()){
   const button=document.createElement('button')
   button.textContent=name
   button.onclick=()=>navigate(u,v,i)
   menu.append(button)
  }
  guide.onclick=()=>{halt();menu.hidden=!menu.hidden}
  use.onclick=()=>{
   if(near<0)return guide.click()
   leave();stops[near][3]()
  }
  dialog.oncancel=e=>{e.preventDefault();if(menu.hidden)leave();else menu.hidden=true}
  window.addEventListener('blur',halt)
  dialog.onkeydown=e=>{
   const k=e.key.toLowerCase()
   if(k==='e'&&menu.hidden&&!e.repeat){e.preventDefault();use.click();return}
   if(!menu.hidden)return
   if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift'].includes(k)){
    e.preventDefault();held.add(k);course=[];dest=null
   }
  }
  dialog.onkeyup=e=>held.delete(e.key.toLowerCase())
  view.onpointerdown=e=>{
   if(!menu.hidden){menu.hidden=true;return}
   const r=view.getBoundingClientRect()
   const u=Math.round(x+((e.clientX-r.left)/r.width-.5)*view.width/tile)
   const v=Math.round(y+((e.clientY-r.top)/r.height-.58)*view.height/tile)
   const visitor=residents.findIndex(r=>Math.abs(r.x-u)<=1&&v>=r.y-2&&v<=r.y+1)
   if(visitor>=0){
    const r=residents[visitor]
    return navigate(r.x,r.y,places.length+visitor)
   }
   const id=places.findIndex(([,a,b])=>Math.abs(a-u)<=2&&v>=b-4&&v<=b+1)
   if(id<0)navigate(u,v)
   else navigate(places[id][1],places[id][2],id)
  }
  function move(dt){
   const pressed=(a,b)=>Number(held.has(a)||held.has(b))
   let vx=horizontal+pressed('d','arrowright')-pressed('a','arrowleft')
   let vy=vertical+pressed('s','arrowdown')-pressed('w','arrowup')
   if(course.length){vx=course[0][0]-x;vy=course[0][1]-y}
   const length=Math.hypot(vx,vy)
   if(!length)return false
   dx=Math.sign(vx);dy=Math.sign(vy)
   const step=Math.min(length,dt*(course.length?22:held.has('shift')?11:6))
   const u=x+step*vx/length,v=y+step*vy/length
   if(walk(Math.round(u),Math.round(y)))x=u
   if(walk(Math.round(x),Math.round(v)))y=v
   if(course.length&&Math.hypot(x-course[0][0],y-course[0][1])<.001){
    ;[x,y]=course.shift()
   }
   return true
  }
  function render(ms){
   raf=requestAnimationFrame(render)
   if(document.hidden||!menu.hidden){last=ms;return}
   if(arch.almanac.low){
    if(ms+.5<nextPaint)return
    if(ms-nextPaint>=1000/30)nextPaint=ms
    nextPaint+=1000/30
   }
   const moving=move(Math.min(.05,(ms-last)/1000))
   last=ms
   const time=steady.matches?0:ms/1000
   compass()
   const h=Math.round((innerWidth<innerHeight?435:348)/arch.journey.zoom),w=Math.round(h*innerWidth/innerHeight)
   if(view.width!==w||view.height!==h){view.width=w;view.height=h}
   const ox=Math.round(x*tile-w/2),oy=Math.round(y*tile-h*.58)
   const original=c,previousSeed=seed
   try{
    c=ctx
    box(0,0,w,h,'#237ea0')
    for(let a=Math.max(0,floor(ox/256));a<=Math.min(15,floor((ox+w)/256));a++){
     for(let b=Math.max(0,floor(oy/256));b<=Math.min(15,floor((oy+h)/256));b++)
      ctx.drawImage(chunk(a,b),a*256-ox,b*256-oy)
    }
    for(const [u,v] of course){
     if(Math.abs(u-x)<w/32&&Math.abs(v-y)<h/32)oval(u*tile-ox,v*tile-oy,2,2,cream)
    }
    for(let v=floor(oy/tile);v<=(oy+h)/tile+5;v++){
     for(let u=floor(x-w/32)-1;u<=x+w/32+1;u++){
      seed=1+u*43+v*79
      if((u*11+v*13+u*v)%17!==0||!['grass','pine','snow'].includes(terrain(u,v)))continue
      if(canal(u,v+1)||canal(u,v-1)||places.some(([,a,b])=>Math.abs(u-a)<4&&Math.abs(v-b)<5))continue
      ctx.globalAlpha=Math.abs(x-u)<1.5&&v>=y&&v-y<3?.35:1
      tree(u*tile-ox,v*tile-oy,11,season===0&&u%3===0?2:season===2)
      ctx.globalAlpha=1
     }
    }
    for(const [i,[,a,b]] of places.entries()){
     const px=a*tile-ox,py=b*tile-oy
     const visible=px>-60&&px<w+60&&py>-20&&py<h+85
     const label=signs[i]
     label.hidden=!visible||Math.hypot(x-a,y-b)<2
     if(!visible)continue
     house(px,py,i,time)
     if(!label.hidden){
      label.style.left=px/w*100+'%'
      label.style.top=(py+2)/h*100+'%'
     }
    }
    for(let u=Math.max(104,floor(ox/tile));u<=Math.min(200,(ox+w)/tile);u++){
     const a=u*tile-ox,b=(135+Math.round(Math.sin((u-128)/7)))*tile-oy
     if(b<-30||b>h+30)continue
     if(crossing(u)){
      if(!crossing(u+1)||!crossing(u-1)){
       const edge=a+(crossing(u+1)?1:12)
       box(edge,b-18,3,53,wood)
       for(let j=-18;j<=32;j+=10){box(edge-1,b+j,5,5,ink);box(edge-1,b+j,5,2,cream)}
      }
     }else{
      for(const offset of [-16,29]){
       box(a,b+offset,16,3,'#196e86')
       box(a,b+offset,14,1,'#acede0')
      }
      box(a+3+sin(time*2+u)*3,b+8+sin(time+u)*6,8,1,cream)
      if(u%4===0){oval(a+7,b+4,5,3,'#3f9366');oval(a+6,b+2,2,2,'#ffb1ae')}
     }
    }
    for(const side of [-1,1]){
     const a=128*tile-ox+side*40,b=130*tile-oy
     if(Math.abs(a)>w+70||Math.abs(b)>h+80)continue
     for(const offset of [-18,35]){
      box(a-2,b+offset-25,4,26,wood)
      box(a-5,b+offset-28,10,12,ink)
      box(a-3,b+offset-26,6,8,'#ffb54a')
      box(a-2,b+offset-25,4,6,cream)
     }
     for(let j=0;j<7;j++){
      const px=a+side*j*9
      box(px,b+31,8,6,wood);box(px,b+30,8,3,'#45824e')
      oval(px+3,b+28,3,2,j%2?'#fe977b':'#fff9a4')
     }
    }
    for(const [i,r] of residents.entries()){
     const a=r.x*tile-ox,b=r.y*tile-oy
     const sign=signs[places.length+i]
     sign.hidden=a<-20||a>w+20||b<0||b>h+40
     if(sign.hidden)continue
     person(a,b,r.id%3,0,time)
     sign.style.left=a/w*100+'%'
     sign.style.top=(b-38)/h*100+'%'
    }
    person(w/2,h*.58,3,moving?Math.round(sin(time*19)):0,time,dx,dy)
    box(0,0,w,h,Almanac.light(s)[1])
    if(!steady.matches){
     if(sky==='海霧')box(0,0,w,h,'#ecfbff38')
     if(sky==='陣雨'||season===3){
      for(let j=0;j<85;j++){
       const a=(j*71+time*12)%w,b=(j*47+time*(season===3?12:94))%h
       if(season===3)box(a,b,2,2,cream)
       else line(a,b,a-1,b+4,'#d3f4ffac')
      }
     }
    }
   }finally{c=original;seed=previousSeed}
   near=stops.findIndex(([,a,b])=>Math.hypot(x-a,y-b)<1.5)
   const label=near<0?'附近地點':(near<places.length?'進入':'拜訪')+stops[near][0]
   const title=course.length&&dest!==null?'前往'+stops[dest][0]+' · '+course.length:'回聲港 · '+Almanac.light(s)[0]
   if(use.textContent!==label)use.textContent=label
   if(status.textContent!==title)status.textContent=title
  }
  dialog.showModal()
  render(performance.now())
 }
 return {size,places,walk,river,route,roster,open}
})()
if(typeof module!=='undefined')module.exports=Harbor
