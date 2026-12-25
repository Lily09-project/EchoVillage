'use strict'
// One walking engine for every smaller map: the islands across the sea and the rooms of the house.
const Stroll=(()=>{
 const tile=16,sides=[[1,0],[-1,0],[0,1],[0,-1]]
 // Four-way search. When the goal cannot be reached it leads to the closest tile that can, unless exact is set.
 function route(w,h,walk,x,y,u,v,exact=false){
  if(!walk(x,y))return []
  const from=new Int32Array(w*h).fill(-1),begin=x+w*y,queue=[begin]
  from[begin]=begin
  let best=begin,far=Math.hypot(x-u,y-v)
  for(let i=0;i<queue.length&&far;i++){
   const k=queue[i],a=k%w,b=(k-a)/w
   for(const [p,q] of sides){
    const m=a+p,n=b+q,j=m+w*n
    if(m<0||n<0||m>=w||n>=h||from[j]>=0||!walk(m,n))continue
    from[j]=k;queue.push(j)
    const d=Math.hypot(m-u,n-v)
    if(d<far){far=d;best=j}
   }
  }
  if(far&&exact)return []
  const path=[]
  for(let k=best;k!==begin;k=from[k])path.push([k%w,Math.floor(k/w)])
  return path.reverse()
 }
 // Where a push onto slippery ground ends: straight on until something blocks the way or the ground grips again.
 function skid(walk,slick,x,y,a,b){
  while(walk(x+a,y+b)){x+=a;y+=b;if(!slick(x,y))break}
  return [x,y]
 }
 const axis=(a,b)=>Math.abs(a)>=Math.abs(b)?[Math.sign(a),0]:[0,Math.sign(b)]
 // Things that never change are drawn once and copied from then on.
 const stamps=new Map()
 function stamp(key,w,h,ax,ay,paint){
  let e=stamps.get(key)
  if(!e){
   if(stamps.size>500)stamps.clear()
   e=document.createElement('canvas');e.width=w;e.height=h
   const old=c,before=seed
   try{c=e.getContext('2d');paint()}finally{c=old;seed=before}
   stamps.set(key,e)
  }
  return (x,y)=>c.drawImage(e,Math.round(x)-ax,Math.round(y)-ay)
 }
 // Darkness with holes in it, for lamps, windows and whoever carries a light.
 let night=null
 function gloom(w,h,fill,holes){
  night??=document.createElement('canvas');if(night.width!==w||night.height!==h){night.width=w;night.height=h}
  const f=night.getContext('2d');f.globalCompositeOperation='source-over';f.clearRect(0,0,w,h);f.fillStyle=typeof fill==='function'?fill(f):fill;f.fillRect(0,0,w,h);f.globalCompositeOperation='destination-out'
  for(const [x,y,r] of holes){if(x<-r||y<-r||x>w+r||y>h+r)continue;const g=f.createRadialGradient(x,y,r*.2,x,y,r);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');f.fillStyle=g;f.fillRect(x-r,y-r,r*2,r*2)}
  return night
 }
 let live=null
 function open(spec){
  live?.close()
  if(typeof closePanel==='function')closePanel()
  Harbor.halt()
  const {w:W,h:H}=spec,d=document.createElement('dialog')
  d.id='stroll';d.setAttribute('aria-label',spec.name)
  if(arch.journey.flip)d.className='left'
  d.innerHTML='<canvas></canvas><div class="names"></div><nav><button class="exit"></button><output></output><button class="snap">拍照</button></nav><section hidden aria-label="前往"></section>'+
   '<div class="talk" hidden><strong></strong><p></p><div></div></div><div class="pad"><i></i></div><button class="run" aria-pressed="false">跑</button><button class="act"></button>'
  document.body.append(d)
  const at=q=>d.querySelector(q),view=at('canvas'),ctx=view.getContext('2d'),out=at('output'),act=at('.act'),talk=at('.talk'),names=at('.names'),menu=at('section'),pad=at('.pad'),stick=at('.pad i')
  const p={x:spec.start[0],y:spec.start[1],dx:0,dy:1,ride:null,slide:null,moving:false}
  const held=new Set(),base=document.createElement('canvas')
  base.width=W*tile;base.height=H*tile
  let stamp=null,course=[],then=null,ax=0,ay=0,frame=0,last=performance.now(),stops=[],near=-1,dest=-1,note='',until=0,fast=false,stride=0,step=0,push=0,ended=false,away=false,paused=0
  const calm=()=>steady.matches||Controls.data.calm
  const slick=(x,y)=>!!spec.slick?.(x,y)
  const here=()=>[Math.round(p.x),Math.round(p.y)]
  const free=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&spec.walk(x,y)
  const clear=()=>{held.clear();course=[];then=null;dest=-1;ax=ay=0;stick.style.transform='none'}
  const api={
   p,dialog:d,
   get busy(){return !!p.ride||!!p.act||!talk.hidden},
   note(text,time=3200){note=text;until=performance.now()+time},
   // A line of talk with its answers. Every answer closes the box first.
   say(title,text,choices=[],back='好'){
    clear();talk.hidden=false
    talk.children[0].textContent=title;talk.children[1].textContent=text
    const row=talk.children[2];row.replaceChildren()
    for(const [label,fn] of [...choices,...(back?[[back,null]]:[])]){
     const b=document.createElement('button');b.textContent=label
     b.onclick=()=>{hush();fn?.()};row.append(b)
    }
    row.firstChild?.focus({preventScroll:true})
   },
   // Carries the traveller along points without any steering.
   ride(points,{speed=9,arc=0,vehicle='',then:next=null}={}){
    clear();p.slide=null
    let long=0;const way=[[p.x,p.y],...points].map((q,i,all)=>[...q,long+=i?Math.hypot(q[0]-all[i-1][0],q[1]-all[i-1][1]):0])
    p.ride={way,long,at:0,speed,arc,vehicle,next}
   },
   // Any ordinary panel or sheet can open on top. The map waits and comes back when the last one is closed.
   aside(fn){clear();away=true;d.close();fn();paused=performance.now()+60},
   put(x,y){clear();p.slide=null;p.x=x;p.y=y},
   // A short piece of work. What follows happens when the movement ends.
   perform(name,next){
    clear()
    if(calm()||!Motion.acts[name])return next?.()
    p.act={name,t:0,at:0,hit:0,next,...Motion.acts[name]}
   },
   redraw(){stamp=null},
   go,close
  }
  live=api
  function hush(){talk.hidden=true;act.focus({preventScroll:true})}
  function close(next){
   if(ended)return
   ended=true;cancelAnimationFrame(frame);window.removeEventListener('blur',clear);window.removeEventListener('keydown',down);window.removeEventListener('keyup',lift);Sound.visit(-1)
   if(d.open)d.close();d.remove();if(live===api)live=null
   refresh();next?.()
  }
  const exit=()=>{
   if(!talk.hidden)return hush()
   if(!menu.hidden){menu.hidden=true;return}
   close(spec.leave)
  }
  function go(u,v,next=null){
   const [a,b]=here()
   clear()
   if(p.ride)return
   if(slick(a,b)){const [m,n]=axis(u-p.x,v-p.y);if(free(a+m,b+n))p.slide={dir:[m,n],to:[a+m,b+n]};return}
   course=route(W,H,(x,y)=>free(x,y)&&!slick(x,y),a,b,u,v);then=next
   if(!course.length){then=null;next?.()}
  }
  const beside=r=>{for(const [a,b] of [[0,0],[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1]])if(free(r.x+a,r.y+b)&&!(r.person&&!a&&!b))return [r.x+a,r.y+b];return [r.x,r.y]}
  const reach=r=>Math.hypot(p.x-r.x,p.y-r.y)<(r.wide??1.75)
  // Every place that can be walked to from here. The rest needs a wind, a tide or a raft first.
  function within(){
   const [u,v]=here(),seen=new Set([u+','+v]),q=[[u,v]]
   for(const [x,y] of q)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=x+a+','+(y+b);if(!seen.has(k)&&free(x+a,y+b)){seen.add(k);q.push([x+a,y+b])}}
   return r=>q.some(([x,y])=>Math.hypot(x-r.x,y-r.y)<(r.wide??1.75))
  }
  // The same place again after the list was rebuilt. People and cats may have wandered a little.
  const same=r=>e=>e.name===r.name&&(r.person||e.x===r.x&&e.y===r.y)
  function visit(i){const r=stops[i];if(!r)return;menu.hidden=true;if(reach(r))return use(r);go(...beside(r),()=>{const q=stops.find(same(r));if(q&&reach(q))use(q);else api.note('現在還走不到那裡。')});dest=i}
  function use(r){clear();r.fn(api)}
  function press(){
   if(p.ride||p.slide||p.act)return
   if(near>=0)return use(stops[near])
   menu.hidden=!menu.hidden
   if(menu.hidden)return
   stops=spec.stops(api)
   const open=within()
   menu.replaceChildren(...stops.map(r=>[r,Math.hypot(r.x-p.x,r.y-p.y)+(open(r)?0:1e3)]).sort(([,a],[,b])=>a-b).map(([r,far])=>{const b=document.createElement('button');b.textContent=r.name;if(far>=1e3){b.className='far';b.title='從這裡還走不到'}b.onclick=()=>visit(stops.findIndex(same(r)));return b}))
   menu.firstChild?.focus()
  }
  function snap(){
   draw(performance.now(),true)
   const e=document.createElement('canvas'),g=e.getContext('2d')
   e.width=view.width*3;e.height=view.height*3;g.imageSmoothingEnabled=false;g.drawImage(view,0,0,e.width,e.height)
   Motion.border(g,e.width,e.height,1,3,spec.name+' · 第 '+s.day+' 天');Motion.iris();Sound.work('shutter');if(Snaps.keep(e,spec.name))api.note('照片也收進相簿了。')
   e.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=spec.name+'-第'+s.day+'天.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)})
  }
  at('.exit').textContent=spec.exit??'離開';at('.exit').onclick=exit;at('.snap').onclick=snap;act.onclick=press
  at('.run').onclick=e=>{fast=!fast;e.currentTarget.setAttribute('aria-pressed',fast)}
  d.oncancel=e=>{e.preventDefault();exit()}
  window.addEventListener('blur',clear)
  // Keys are heard on the window, because a click on the map leaves nothing focused.
  const covered=()=>away||!$('shade').hidden||[...document.querySelectorAll('dialog[open]')].some(e=>e!==d)
  const down=e=>{
   if(covered()||e.ctrlKey||e.metaKey||e.altKey)return
   const what=Controls.which(Controls.data,e.key.toLowerCase())
   if(!talk.hidden||!menu.hidden&&what!=='guide')return
   if(['up','down','left','right','run'].includes(what)){e.preventDefault();if(what!=='run'){course=[];then=null;dest=-1}held.add(what)}
   else if(what==='use'&&!e.repeat){e.preventDefault();press()}
   else if(what==='guide'&&!e.repeat){e.preventDefault();near=-1;press()}
   else if(what==='photo'&&!e.repeat)snap()
  }
  const lift=e=>held.delete(Controls.which(Controls.data,e.key.toLowerCase()))
  window.addEventListener('keydown',down);window.addEventListener('keyup',lift)
  d.addEventListener('click',e=>{if(e.detail&&talk.hidden&&menu.hidden&&d.contains(document.activeElement))document.activeElement.blur()})
  pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
  pad.onpointermove=e=>{
   if(!pad.hasPointerCapture(e.pointerId))return
   const r=pad.getBoundingClientRect(),a=e.clientX-r.left-r.width/2,b=e.clientY-r.top-r.height/2,n=Math.hypot(a,b)
   if(n<6){ax=ay=0;stick.style.transform='none';return}
   course=[];then=null;dest=-1;ax=a/n;ay=b/n;stick.style.transform='translate('+ax*29+'px,'+ay*29+'px)'
  }
  pad.onlostpointercapture=pad.onpointercancel=()=>{ax=ay=0;stick.style.transform='none'}
  let ox=0,oy=0
  view.onpointerdown=e=>{
   if(!talk.hidden)return
   if(!menu.hidden){menu.hidden=true;return}
   const r=view.getBoundingClientRect(),a=(e.clientX-r.left)/r.width*view.width+ox,b=(e.clientY-r.top)/r.height*view.height+oy
   const u=Math.round((a-8)/tile),v=Math.round((b-8)/tile)
   const i=stops.findIndex(q=>Math.abs(q.x-u)<=1&&v<=q.y+1&&v>=q.y-(q.tall??2))
   if(i>=0)visit(i);else go(u,v)
  }
  function pad2(){
   const g=[...navigator.getGamepads?.()||[]].find(Boolean)
   return g?[Math.abs(g.axes[0])>.25?g.axes[0]:0,Math.abs(g.axes[1])>.25?g.axes[1]:0,g.buttons[5]?.pressed]:[0,0,false]
  }
  function work(dt){
   const a=p.act;a.at+=dt*1000;a.t=a.at/a.length
   while(a.hit<a.hits.length&&a.t>=a.hits[a.hit]){a.hit++;Motion.burst(a.burst,p.x*tile+8+(p.dx||1)*12,p.y*tile+4,8,p.dx||1);Sound.work(a.sound)}
   if(a.t>=1){p.act=null;a.next?.()}
   return false
  }
  function move(dt){
   if(p.act)return work(dt)
   if(p.ride){
    const r=p.ride;r.at=Math.min(r.long,r.at+r.speed*dt)
    let i=1;while(i<r.way.length-1&&r.way[i][2]<r.at)i++
    const [a,b,m]=r.way[i-1],[u,v,n]=r.way[i],f=n>m?(r.at-m)/(n-m):1
    p.x=a+(u-a)*f;p.y=b+(v-b)*f
    if(u!==a||v!==b){p.dx=Math.sign(Math.round((u-a)*2));p.dy=Math.sign(Math.round((v-b)*2))}
    if(r.at>=r.long){p.ride=null;r.next?.()}
    return false
   }
   if(!talk.hidden||!menu.hidden)return false
   const g=pad2(),on=k=>Number(held.has(k))
   let vx=ax+g[0]+on('right')-on('left'),vy=ay+g[1]+on('down')-on('up')
   if(g[0]||g[1]){course=[];then=null}
   const [cx,cy]=here()
   if(p.slide||slick(cx,cy)){
    course=[]
    if(!p.slide){
     // Stepping onto the ice carries the traveller on the way they were going. After that every push needs a key.
     if(p.on&&!vx&&!vy)return false
     const dir=vx||vy?axis(vx,vy):axis(p.dx,p.dy)
     ;[p.dx,p.dy]=dir
     const fresh=!p.on;p.on=true
     if(fresh)p.slide={dir,to:[cx,cy]}
     else if(free(cx+dir[0],cy+dir[1]))p.slide={dir,to:[cx+dir[0],cy+dir[1]]}
     else return false
    }
    const q=p.slide,far=Math.hypot(q.to[0]-p.x,q.to[1]-p.y),go2=dt*12
    p.on=true;p.dx=q.dir[0];p.dy=q.dir[1]
    if(far>go2){p.x+=(q.to[0]-p.x)*go2/far;p.y+=(q.to[1]-p.y)*go2/far}
    else{
     [p.x,p.y]=q.to
     const n=[q.to[0]+q.dir[0],q.to[1]+q.dir[1]]
     if(slick(...q.to)&&free(...n))p.slide={dir:q.dir,to:n}
     else{p.slide=null;p.on=slick(...q.to)}
    }
    return false
   }
   p.on=false
   if(course.length){vx=course[0][0]-p.x;vy=course[0][1]-p.y;if(!free(...course[0])){course=[];then=null;return false}}
   const long=Math.hypot(vx,vy)
   p.fast=false
   if(!long){if(course.length)course.shift();return false}
   p.dx=Math.sign(Math.round(vx*2));p.dy=Math.sign(Math.round(vy*2));if(p.dx)p.face=p.dx
   const quick=fast||held.has('run')||g[2],n=Math.min(course.length?long:9,dt*(course.length?(spec.pace?quick?11:7:13):quick?10:6)*(spec.pace??1)*(1+Calling.power(arch,12,1)/100))
   p.fast=!!quick
   const u=p.x+n*vx/long,v=p.y+n*vy/long
   let hit=true
   if(free(Math.round(u),Math.round(p.y))){if(u!==p.x)hit=false;p.x=u}
   if(free(Math.round(p.x),Math.round(v))){if(v!==p.y)hit=false;p.y=v}
   // Leaning against something for a moment pushes it.
   push=hit?push+dt:0
   if(hit&&push>.16&&spec.bump){push=0;const [m,o]=axis(vx,vy);spec.bump(cx+m,cy+o,m,o,api)}
   if(course.length&&Math.hypot(p.x-course[0][0],p.y-course[0][1])<.01){
    course.shift()
    if(!course.length){const next=then;then=null;dest=-1;next?.()}
   }
   return true
  }
  function draw(ms,bare=false){
   const time=calm()?0:ms/1000,tall=innerWidth<innerHeight,h=Math.round((tall?(spec.tall??400):(spec.view??300))/Controls.data.zoom),w=Math.round(h*innerWidth/innerHeight)
   if(view.width!==w||view.height!==h){view.width=w;view.height=h}
   const px=p.x*tile+8,py=p.y*tile+14,[fx,fy,fw,fh]=spec.frame?.()??[0,0,W*tile,H*tile],fit=(c0,from,long,win)=>Math.round(long<=win?from+(long-win)/2:Math.max(from,Math.min(from+long-win,c0)))
   ox=fit(px-w/2,fx,fw,w);oy=fit(py-h*.56,fy,fh,h)
   const old=c,before=seed
   try{
    const mark=String(spec.stamp?.()??'')
    if(stamp!==mark){stamp=mark;c=base.getContext('2d');c.clearRect(0,0,base.width,base.height);spec.floor()}
    c=ctx;c.imageSmoothingEnabled=false
    spec.back(ox,oy,time,w,h)
    c.drawImage(base,-ox,-oy)
    spec.under?.(ox,oy,time,w,h)
    for(const [u,v] of course)oval(u*tile+8-ox,v*tile+8-oy,2,1,cream)
    const lift=p.ride?.arc?p.ride.arc*sin(Math.PI*p.ride.at/Math.max(.01,p.ride.long)):0,a=Math.round(px-ox),b=Math.round(py-oy)
    const list=spec.sprites(time,ms).filter(([y,,x])=>x===undefined||x*tile-ox>-110&&x*tile-ox<w+110&&y*tile-oy>-40&&y*tile-oy<h+150)
    list.push([p.y+.02,()=>{
     if(p.ride?.vehicle)spec.vehicle?.(p.ride.vehicle,a,b,time,false,p)
     if(lift)oval(a,b,8,3,'#1b2a3a55')
     if(spec.figure)spec.figure(a,b-lift,p,p.moving?Math.round(sin(step*19)):0,time)
     else person(a,b-lift,3,p.moving?Math.round(sin(step*19)):0,time,p.dx,p.dy,p.act)
     if(p.ride?.vehicle)spec.vehicle?.(p.ride.vehicle,a,b,time,true,p)
    }])
    list.sort((m,n)=>m[0]-n[0]).forEach(([,paint])=>paint(ox,oy))
    spec.over?.(ox,oy,time,w,h,a,b)
    if(!spec.indoor)box(0,0,w,h,Almanac.light(s)[1])
    if(!calm())Motion.paint(ox,oy)
   }finally{c=old;seed=before}
   if(!bare)label(w,h)
  }
  const tags=[]
  function label(w,h){
   const k=innerHeight/h,size=parseFloat(getComputedStyle(names).fontSize),taken=[]
   while(tags.length<stops.length){const e=document.createElement('span');names.append(e);tags.push(e)}
   const order=stops.map((r,i)=>[Math.hypot(r.x-p.x,r.y-p.y),i]).sort((a,b)=>a[0]-b[0])
   for(const e of tags)e.hidden=true
   for(const [far,i] of order){
    const r=stops[i],e=tags[i],a=r.x*tile+8-ox,b=r.y*tile+8-oy
    if(far>(r.person?5:r.far??11)||a<0||a>w||b<10||b>h+30||p.ride)continue
    const half=r.name.length*size/2+9,high=size*1.7+4
    let top=Math.max(b-(r.up??30),8)*k
    const clash=()=>taken.some(([m,n,l])=>Math.abs(m-a*k)<l+half&&Math.abs(n-top)<high)
    if(clash())top-=high
    if(clash())continue
    taken.push([a*k,top,half]);e.hidden=false
    if(e.textContent!==r.name)e.textContent=r.name
    e.style.left=a/w*100+'%';e.style.top=top+'px'
   }
  }
  function tick(ms){
   if(ended)return
   frame=requestAnimationFrame(tick)
   if(document.hidden){last=ms;return}
   if(away){
    last=ms
    if(ms<paused||!$('shade').hidden||document.querySelector('dialog[open]'))return
    away=false;stamp=null;d.showModal();Sound.visit(spec.tune??-1)
   }
   // Something else may be open above the map. It waits without moving.
   const dt=Math.min(.05,(ms-last)/1000);last=ms
   if(!covered()){
    spec.tick?.(dt,api,ms)
    if(ended||away)return
    p.moving=move(dt)
    if(ended||away)return
    if(p.moving){step+=dt;if(ms>stride){stride=ms+(fast||held.has('run')?220:320);const ground=spec.foot?.(...here())??'grass';if(ground)Sound.foot(ground,0,fast)}}
    Motion.drift(dt)
   }
   stops=spec.stops(api)
   near=-1;let best=9
   if(!p.ride&&!p.slide)stops.forEach((r,i)=>{const far=Math.hypot(r.x-p.x,r.y-p.y);if(reach(r)&&far<best){best=far;near=i}})
   if(dest>=0&&stops[dest]&&reach(stops[dest]))near=dest
   draw(ms)
   const text=near>=0?stops[near].verb+stops[near].name:'附近地點',title=ms<until?note:spec.title?.()??spec.name
   if(act.textContent!==text)act.textContent=text
   if(out.textContent!==title)out.textContent=title
   act.hidden=!!p.ride||!!p.act||!talk.hidden
  }
  d.showModal();Motion.iris();Sound.visit(spec.tune??-1);act.focus({preventScroll:true})
  spec.enter?.(api)
  frame=requestAnimationFrame(tick)
  return api
 }
 return {tile,sides,route,skid,axis,stamp,gloom,open,get live(){return live}}
})()
if(typeof module!=='undefined')module.exports=Stroll
