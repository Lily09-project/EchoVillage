'use strict'
const Gallery=(()=>{
 const titles='春潮瓶 霧中羅盤 木紋地契 珊瑚卵 風向箋 銅鐘舌 鹽晶模型 失物清冊 琥珀葉 鯨歌譜 極光底片 無名印'.split(' ')
 const names=['潮光水族館','蝶影花房','岩層標本室','群島信庫']
 const groups=[[0,5],[1,2],[3,4],[6,7,8]]
 const labels=['魚類','昆蟲','植物','礦物','化石','海洋生物','漂流信','打撈物','印章']
 function exhibits(a,catalog,islands){
  const rows=catalog.map((row,i)=>row.map((name,j)=>{
   const day=a.reef.book[i][j]
   return {name,shown:day>0,status:day?'第 '+day+' 天入藏':'待發現'}
  }))
  rows.push(titles.map((name,i)=>{
   const record=a.journey.log.find(r=>r[0]===i)
   const found=Boolean(a.journey.relics&1<<i)&&!!record
   return {name:islands[i]+' · '+name,shown:found&&record[1]===1,
    status:found?'第 '+record[2]+' 天'+(record[1]?'送展':'交給島民'):'待打撈'}
  }))
  rows.push(islands.flatMap((island,i)=>Array.from({length:5},(_,j)=>{
   const shown=Boolean(a.almanac.stamps[i]&1<<j)
   return {name:island+' 第 '+(j+1)+' 枚',shown,status:shown?'已蓋章':'待蓋章'}
  })))
  return rows
 }
 function open(){
  const rows=exhibits(arch,Reef.catalog,Arch.islands)
  const ids=rows.map(row=>row.flatMap((item,i)=>item.shown?[i]:[]))
  const dlg=document.createElement('dialog')
  dlg.setAttribute('aria-label','群島博物館')
  dlg.className='tideGallery'
  dlg.innerHTML=`<style>
   dialog.tideGallery{box-sizing:border-box;width:min(94vw,820px,128dvh);max-height:94dvh;overflow:auto;padding:10px;background:#173443;color:#fff2cd;border:3px solid #d5a869;border-radius:12px;font:15px/1.55 sans-serif}
   .tideGallery::backdrop{background:#061626cc}
   .tideGallery canvas{display:block;position:static;width:100%;height:auto;aspect-ratio:16/9;image-rendering:pixelated;cursor:crosshair}
   .tideGallery div{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:5px 0}
   .tideGallery button{border:1px solid #87b1ab;padding:7px;border-radius:6px;font:bold 14px/1.4 sans-serif}
   .tideGallery button[aria-pressed=true]{background:#ffdb81;color:#183748}
   .tideGallery :focus-visible{outline:2px solid white;outline-offset:1px}
   .tideGallery details{max-height:25dvh;overflow:auto}
   .tideGallery summary{cursor:pointer;color:#9ae7da;position:sticky;top:0;background:#173443}
   .tideGallery ul{padding:0;margin:0;list-style:none;columns:15em}
   .tideGallery li{break-inside:avoid}
  </style>
  <div><strong style="margin-right:auto">群島博物館</strong><button>下載照片</button><button>離館</button></div>
  <div></div><canvas width="320" height="180" tabindex="0" aria-label="使用方向鍵或點地面移動，走到左右出口換館"></canvas>
  <div>方向鍵或點地面散步，左右換館</div>
  <details><summary aria-live="polite"></summary><section></section></details>`
  document.body.append(dlg)
  const canvas=dlg.querySelector('canvas'),ctx=canvas.getContext('2d')
  const [photo,close]=dlg.querySelectorAll('button')
  const nav=dlg.querySelectorAll('div')[1]
  const keys=new Set()
  let room=0,x=160,y=159,target=null,frame,last=0
  function enter(n,at=160){
   room=(n+4)%4;x=at;target=null
   Array.from(nav.children).forEach((btn,i)=>btn.setAttribute('aria-pressed',i===room))
   const section=dlg.querySelector('section')
   section.replaceChildren()
   let count=0,total=0
   for(const i of groups[room]){
    const heading=document.createElement('strong'),list=document.createElement('ul')
    heading.textContent=labels[i]+' '+ids[i].length+'/'+rows[i].length
    count+=ids[i].length;total+=rows[i].length
    rows[i].forEach(item=>{
     const li=document.createElement('li')
     li.textContent=item.name+' · '+item.status
     if(!item.shown)li.style.color='#b4c7ca'
     list.append(li)
    })
    section.append(heading,list)
   }
   dlg.querySelector('summary').textContent=names[room]+' · 展出 '+count+'/'+total+'　查看館藏與缺件'
   dlg.querySelector('details').scrollTop=0
  }
  names.forEach((name,i)=>{
   const btn=document.createElement('button')
   btn.textContent=name;btn.onclick=()=>enter(i);nav.append(btn)
  })
  enter(0)
  function box(a,b,w,h,color){
   ctx.fillStyle=color;ctx.fillRect(Math.round(a),Math.round(b),w,h)
  }
  const cream='#fff2bc',ink='#172536',wood='#874e42',gold='#efb761'
  const dye=i=>Reef.palette[i%9]
  const sin=Math.sin,cos=Math.cos
  function draw(t,moving){
   box(0,0,320,180,ink)
   for(let j=0;j<5;j++)for(let i=-1;i<11;i++){
    const a=i*32+j%2*16,b=130+j*10
    box(a,b,31,9,(j+i)%3?'#b57252':'#c88b5e');box(a+4,b+2,12,1,'#dc9965')
   }
   box(51,143,218,32,'#345865');box(53,145,214,28,gold);box(54,146,212,26,'#246167')
   for(let i=0;i<20;i++)box(62+i*10,158,3,3,'#438580')
   box(9,4,302,123,wood);box(12,7,296,117,gold)
   for(let i=0;i<11;i++)box(15,10+i*10,290,11,
    [['#4fc8d4','#289ebc','#217ba3','#225886'],['#ffdda1','#f7b776','#97bc70','#477b58'],
     ['#675979','#51486a','#413959','#302e4b'],['#ad795a','#955947','#734438','#543340']][room][Math.floor(i/3)])
   if(room===0){
    for(let i=0;i<12;i++){
     const a=19+i*24
     for(let j=0;j<16;j++)box(a+j,10+j*5,9,5,'#ffffff0c')
     for(let j=0;j<9+i%5;j++)box(a+sin(t+j/4+i)*3,113-j*3,4,4,j%2?'#278f84':'#45bb97')
     box(a+sin(t+i)*6,110-(t*14+i*37)%95,2,2,'#d2ffff')
    }
    ids[0].forEach(i=>{
     const dir=i%2?1:-1,a=160+133*sin(t*(.15+i%7*.03)+i*7),b=23+i*17%68+4*sin(t*2+i)
     const d=cos(t*(.15+i%7*.03)+i*7)>0?1:-1
     box(a-5,b,11,5,dye(i));box(a-3,b-2,5,2,dye(i));box(a-3,b+4,6,2,cream)
     box(a-8*d,b+sin(t*6)*dir,4,5,dye(i+2));box(a+3*d,b+1,1,2,ink)
    })
    ids[5].forEach(i=>{
     const a=21+i%30*9,b=101+Math.floor(i/30)*10
     box(a,b,6,5,dye(i));box(a+2,b-2,2,9,cream)
    })
   }else if(room===1){
    for(let i=0;i<7;i++)box(26+i*44,10,3,110,'#ffffff56')
    for(let i=0;i<28;i++)box(15+i*10,85+sin(i)*9,12,26,'#568459')
    ids[2].forEach(i=>{
     const a=21+i*39%268,b=55+i*13%49
     box(a,b,2,119-b,'#376850');box(a-4,b+7,5,3,'#99cd65')
     box(a-4,b,10,4,dye(i));box(a-1,b-3,4,10,dye(i));box(a,b+1,2,2,cream)
    })
    ids[1].forEach(i=>{
     const a=39+i*37%240+17*sin(i+t),b=32+i*17%51+11*cos(i+2*t)
     for(const d of [-1,1])box(a+d*(3+sin(8*t+i))-2,b,4,5,dye(i+3))
     box(a,b-1,2,8,ink)
    })
   }else{
    const items=groups[room].flatMap(k=>ids[k].map(i=>[k,i]))
    const cols=room===2?14:24,space=room===2?20:12
    for(let j=0;j<(room===2?4:5);j++){
     const b=room===2?31+j*27:26+j*21
     box(15,b,290,4,wood);box(15,b,290,1,gold)
     for(let i=0;i<cols;i++){
      const a=16+i*space,entry=items[j*cols+i]
      if(!entry)continue
      const [k,id]=entry
      box(a+1,b-2,space-3,2,ink)
      if(k===3){
       for(let h=0;h<3;h++){
        const height=7+(id+h*5)%10
        box(a+2+h*5,b-height,4,height-2,dye(id+h));box(a+3+h*5,b-height-2,2,4,cream)
       }
      }else if(k===4){
       for(let h=0;h<30;h++)box(a+8+h*.25*cos(h*.4),b-11+h*.25*sin(h*.4),2,2,cream)
      }else if(k===6){
       box(a+1,b-9,10,7,cream);box(a+4,b-7,4,2,wood)
      }else{
       box(a+2,b-12,8,10,k===7?gold:cream);box(a+3,b-10,6,6,dye(id));box(a+5,b-8,2,2,cream)
      }
     }
    }
   }
   for(const a of [1,306]){
    box(a,5,13,122,wood);box(a+3,8,3,119,'#c48352')
    for(const b of [5,118])box(a,b,13,6,gold)
    for(let i=0;i<6;i++)for(const d of [-1,1])box(a+5+(a===1?i:-i),155+d*i,3,3,cream)
   }
   const step=moving?Math.round(sin(t*14)*2):0
   box(x-9,y-2,19,4,'#0005')
   for(const d of [-1,1])box(x+d*4-2,y-6+d*step,5,6,ink)
   box(x-7,y-16,15,11,Journey.paint[arch.journey.coat]);box(x-6,y-14,12,2,cream)
   box(x-7,y-25,15,11,'#ffc289')
   for(const d of [-1,1])box(x+d*4,y-21,2,3,ink)
   box(x-12,y-26,25,3,gold);box(x-8,y-32,17,6,gold);box(x-8,y-28,17,2,'#b5493f')
  }
  function tick(ms){
   const dt=Math.min(.05,(ms-last)/1000);last=ms
   let dx=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))
   let dy=Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'))
   if(target){dx=target[0]-x;dy=target[1]-y}
   const len=Math.hypot(dx,dy),speed=dt*88
   if(len){
    const f=target?Math.min(1,speed/len):speed/len
    x+=dx*f;y=Math.max(136,Math.min(176,y+dy*f))
    if(target&&len<=speed)target=null
    if(x<7)enter(room-1,300)
    else if(x>313)enter(room+1,20)
   }
   draw(ms/1000,len>0)
   frame=requestAnimationFrame(tick)
  }
  canvas.onclick=e=>{
   const r=canvas.getBoundingClientRect(),a=(e.clientX-r.left)*320/r.width
   target=[a<18?0:a>302?320:a,Math.max(136,Math.min(176,(e.clientY-r.top)*180/r.height))]
   canvas.focus({preventScroll:true})
  }
  dlg.onkeydown=e=>{
   if(e.key.startsWith('Arrow')){
    e.preventDefault();keys.add(e.key);target=null
   }
  }
  dlg.onkeyup=e=>keys.delete(e.key)
  const reset=()=>keys.clear()
  window.addEventListener('blur',reset)
  close.onclick=()=>dlg.close()
  photo.onclick=()=>{
   const link=document.createElement('a')
   link.download=names[room]+'.png';link.href=canvas.toDataURL();link.click()
  }
  dlg.onclose=()=>{
   cancelAnimationFrame(frame);window.removeEventListener('blur',reset);dlg.remove()
  }
  dlg.showModal()
  tick(performance.now())
 }
 return {open,exhibits}
})()
if(typeof module!=='undefined')module.exports=Gallery
