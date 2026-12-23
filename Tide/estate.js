// Three fixed 12 × 9 blueprints. The central landing stays clear on all floors.
const Estate=(()=>{
 const W=12,N=108,landing=54
 const tools=['草坪','松木','磚牆','花窗','拱門','池塘','睡蓮','果樹','石板','雛菊']
 function start(){
  return [0,1,2].map(z=>Array.from({length:N},(_,i)=>{
   const x=i%W,y=Math.floor(i/W)
   if(x>=3&&x<=9&&y>=1&&y<=6){
    if(y===6&&x===6)return 4
    if(y===1||y===6)return x===4||x===8?3:2
    return x===3||x===9?2:z?8:1
   }
   if(z)return 8
   if([13,22,82].includes(i))return 7
   if(y>=5&&y<8&&x<3)return i===73?6:5
   return x===6?8:i%5===0?9:0
  }))
 }
 const bounded=(n,max)=>Number.isInteger(n)&&n>=0&&n<max
 function valid(data,day,owned){
  if(!Array.isArray(data)||data.length!==3)return false
  const seen=new Set()
  for(const floor of data){
   if(!Array.isArray(floor)||floor.length!==N||![1,8].includes(floor[landing]))return false
   for(const tile of floor){
    if(!bounded(tile,310))return false
    if(tile<10)continue
    if(seen.has(tile)||owned!==undefined&&(!Array.isArray(owned)||!owned.includes(tile-10)))return false
    seen.add(tile)
   }
  }
  return true
 }
 function step(floor,p,dx,dy){
  const q=p+dx+dy*W
  return Math.abs(dx)+Math.abs(dy)===1&&bounded(p%W+dx,W)&&bounded(q,N)&&[0,1,4,8,9].includes(floor[q])?q:p
 }
 function editor(initial,owned){
  const past=[],future=[]
  let current=initial
  function swap(from,to){
   if(!from.length)return false
   to.push(current);current=from.pop()
   return true
  }
  function paint(z,i,t){
   if(!bounded(z,3)||!bounded(i,N)||i===landing||!bounded(t,310)||current[z][i]===t)return false
   const next=current.map(f=>f.slice())
   if(t>=10)for(const floor of next){
    const old=floor.indexOf(t)
    if(old>=0)floor[old]=1
   }
   next[z][i]=t
   if(!valid(next,1,owned))return false
   past.push(current)
   if(past.length>64)past.shift()
   future.length=0;current=next
   return true
  }
  return {value:()=>current,paint,undo:()=>swap(past,future),redo:()=>swap(future,past)}
 }
 function save(a,next,day,commit){
  if(!valid(next,day,a.fields.owned))return false
  const old=a.estate
  a.estate=next
  try{if(commit())return true}catch{}
  a.estate=old
  return false
 }
 function draw(c,floor,cursor,person,tick){
  const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const ink='#443343',cream='#ffe4a4',leaf='#327765',sun='#ffc74f'
  for(let i=0;i<N;i++){
   const t=floor[i]
   c.save();c.translate(i%W*16,Math.floor(i/W)*16)
   if([0,7,9].includes(t)){
    box(0,0,16,16,i%3?'#99c959':'#a6d46b')
    for(const x of [2,7,12]){
     const y=3+(x*7+i*3)%11
     box(x,y,3,1,'#76ad53');box(x+1,y-1,1,1,'#e1ec88')
     if(t===9){box(x,y-1,3,2,'#fff8d1');box(x+1,y-1,1,1,'#eb864e')}
    }
    if(t===7){
     box(3,13,11,2,leaf);box(6,9,4,6,'#704337');box(7,9,1,5,'#c08042')
     box(1,5,14,6,leaf);box(4,1,8,11,leaf);box(2,4,11,5,'#45954c');box(4,1,7,5,'#70b84b')
     for(const [x,y] of [[3,6],[9,3],[10,8]]){box(x,y,3,3,'#e05e3f');box(x,y,2,1,sun)}
    }
   }else if(t===5||t===6){
    box(0,0,16,16,'#398ca1')
    for(let j=0;j<3;j++){
     const x=(tick+i*3+j*5)%11
     box(x,3+j*5,5,1,j===1?'#93e1d9':'#5bbbc1')
    }
    if(t===6){
     box(2,7,11,5,leaf);box(3,6,10,4,'#89c552')
     box(5,4,6,4,'#ef78a0');box(7,2,2,5,'#ffe1dc');box(4,5,8,1,'#ffd0cc')
    }
   }else if(t===8){
    box(0,0,16,16,'#819095')
    box(1,1,15,14,'#c8c9bd');box(2,1,12,1,'#eeead3');box(3,11,3,1,'#afb8ac')
   }else{
    box(0,0,16,16,'#aa6349')
    for(let y=0;y<16;y+=4){
     box(0,y,16,3,y%8?'#e9ad66':'#efc182')
     box((i+y)%13,y+1,3,1,'#d79657')
    }
    if(t>=2&&t<=4){
     box(0,0,16,16,ink)
     for(let y=4;y<=12;y+=4)for(let x=0;x<16;x+=8)box(x,y,7,3,'#bd6a4e')
     box(0,1,16,2,cream)
     if(t===3){
      box(2,3,12,11,cream);box(3,4,10,9,'#62a7bc')
      box(4,5,2,3,'#ade4ed');box(7,4,2,9,cream);box(3,8,10,1,cream)
     }
     if(t===4){box(2,5,12,11,cream);box(3,4,10,12,ink);box(5,3,6,12,ink);box(3,14,10,2,'#e8b272')}
    }
    if(t>=10){
     const id=t-10,icon=Fields.icons[id%60]
     for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(parseInt(icon.slice(2*y,2*y+2),16)&(128>>x)){
      box(x*2,y*2,2,2,ink)
      box(x*2,y*2,2,1,['#ad634d','#4c9092','#efaf43','#89699c','#d37686'][Math.floor(id/60)])
     }
    }
   }
   if(i===landing)for(let j=0;j<4;j++){
    box(2,2+3*j,12,3,ink);box(3,2+3*j,10,2,cream)
   }
   if(cursor>=0){
    box(0,0,16,1,'#34273930');box(0,0,1,16,'#34273930')
    if(i===cursor){
     c.strokeStyle='#fff';c.lineWidth=2;c.strokeRect(1,1,14,14)
     c.strokeStyle=ink;c.lineWidth=1;c.strokeRect(2.5,2.5,11,11)
    }
   }
   c.restore()
  }
  if(person<0)return
  c.save();c.translate(person%W*16,Math.floor(person/W)*16)
  box(2,13,12,2,'#38283d66')
  box(5,12,2,3,ink);box(9,12,2,3,ink)
  c.translate(0,-(tick%2))
  box(4,9,8,4,ink);box(5,9,6,3,'#ed5a42');box(6,9,2,2,cream)
  box(3,4,10,5,ink);box(5,5,6,4,'#ffbf80')
  box(6,6,1,2,ink);box(9,6,1,2,ink)
  box(4,1,8,4,sun);box(4,3,8,1,'#bd5140');box(1,4,14,1,cream)
  c.restore()
 }
 function open(){
  const d=document.createElement('dialog')
  d.className='estate'
  d.setAttribute('aria-label','海風別院')
  d.innerHTML=`<style>
   dialog.estate{width:min(96vw,680px);max-height:96dvh;overflow:auto;overscroll-behavior:contain;border:4px solid #433645;border-radius:16px;padding:10px;background:#fff1cb;color:#3a3040;font:16px/1.5 sans-serif}
   .estate::backdrop{background:#152639bb}
   .estate div{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;margin:5px 0}
   .estate button,.estate select{color:white;background:#215b60;font:bold 16px/1.4 sans-serif;padding:6px 9px;border:2px solid #263645;border-radius:8px;max-width:100%}
   .estate button:hover,.estate :focus-visible{color:#342c37;background:#ffcb65;outline:3px solid #a3473d}
   .estate canvas{display:block;position:static;width:min(100%,68dvh);height:auto;margin:auto;image-rendering:pixelated;cursor:crosshair;touch-action:manipulation}
   .estate output{display:block;text-align:center}
   .estate [hidden]{display:none}
  </style><div><strong>海風別院</strong></div>
  <canvas width="576" height="432" tabindex="0" aria-label="別院格線，方向鍵移動，空白鍵放置"></canvas>
  <output></output><div><select aria-label="建材與收藏"></select></div><div></div><div></div>`
  const canvas=d.querySelector('canvas'),ctx=canvas.getContext('2d')
  ctx.scale(3,3)
  const [bar,build,walk,actions]=d.querySelectorAll('div'),message=d.querySelector('output')
  const select=d.querySelector('select'),owned=arch.fields.owned,h=editor(arch.estate,owned)
  let z=0,pos=landing,walking=false,tick=0
  const render=()=>draw(ctx,h.value()[z],walking?-1:pos,walking?pos:-1,tick)
  const hint=()=>{
   const t=h.value()[z][pos]
   message.textContent=(z+1)+' 樓 · '+(pos%W+1)+' 欄 '+(Math.floor(pos/W)+1)+' 列 · '+
    (pos===landing?'樓梯':t<10?tools[t]:Fields.label(t-10))+
    (walking?' ｜ 方向鍵漫步':' ｜ 點格放置，選地板可清除')
   render()
  }
  function button(row,label,fn){
   const b=document.createElement('button')
   b.textContent=label;b.onclick=fn;row.append(b)
   return b
  }
  function place(){
   const ok=h.paint(z,pos,Number(select.value))
   hint()
   if(!ok)message.textContent=pos===landing?'樓梯需保持暢通。':'此格已使用相同配置。'
  }
  function move(dx,dy){
   const q=pos+dx+W*dy
   if(walking)pos=step(h.value()[z],pos,dx,dy)
   else if(bounded(pos%W+dx,W)&&bounded(q,N))pos=q
   hint()
  }
  button(bar,'換樓',()=>{z=(z+1)%3;pos=landing;hint()})
  const mode=button(bar,'漫步',()=>{
   walking=!walking;pos=landing
   build.hidden=walking;walk.hidden=!walking
   mode.textContent=walking?'編輯':'漫步'
   hint();canvas.focus()
  })
  button(bar,'拍照',()=>{
   const a=document.createElement('a')
   draw(ctx,h.value()[z],-1,walking?pos:-1,tick)
   a.href=canvas.toDataURL('image/png');a.download='海風別院-'+(z+1)+'F.png'
   a.click();render()
  })
  tools.forEach((name,i)=>select.add(new Option(name,i)))
  for(const id of owned)select.add(new Option('家具 · '+Fields.label(id),10+id))
  select.value='1'
  button(build,'復原',()=>{if(h.undo())hint();else message.textContent='沒有可復原的步驟。'})
  button(build,'重做',()=>{if(h.redo())hint();else message.textContent='沒有可重做的步驟。'})
  walk.hidden=true
  const dirs={ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0]}
  Object.values(dirs).forEach((dir,i)=>button(walk,['向左','向上','向下','向右'][i],()=>move(...dir)))
  canvas.onclick=e=>{
   const r=canvas.getBoundingClientRect()
   const x=Math.floor((e.clientX-r.left)*W/r.width),y=Math.floor((e.clientY-r.top)*9/r.height)
   if(!bounded(x,W)||!bounded(y,9))return
   if(walking){
    const dx=x-pos%W,dy=y-Math.floor(pos/W)
    if(Math.abs(dx)+Math.abs(dy)===1)move(dx,dy)
   }else{pos=x+y*W;place()}
  }
  d.onkeydown=e=>{
   if(e.target===select)return
   if(Object.hasOwn(dirs,e.key)){e.preventDefault();move(...dirs[e.key])}
   if(e.target===canvas&&!walking&&[' ','Enter'].includes(e.key)){e.preventDefault();place()}
  }
  button(actions,'儲存藍圖',()=>{
   message.textContent=s.end===-1&&save(arch,h.value(),s.day,commitVoyage)?
    '三層藍圖已儲存。':'無法儲存，原配置未變，請重試。'
  })
  button(actions,'離開',()=>d.close())
  d.oncancel=e=>{
   if(h.value()!==arch.estate&&!confirm('捨棄尚未儲存的配置？'))e.preventDefault()
  }
  actions.lastChild.onclick=()=>d.requestClose?d.requestClose():h.value()===arch.estate||confirm('捨棄尚未儲存的配置？')?d.close():null
  document.body.append(d);d.showModal();hint()
  const timer=setInterval(()=>{tick++;render()},350)
  d.onclose=()=>{clearInterval(timer);d.remove()}
 }
 return {start,valid,open,save,editor,step}
})()
if(typeof module!=='undefined')module.exports=Estate
