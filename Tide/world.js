// Self-contained expedition. Only the caller can commit a trip to the player's save.
const exploreIsland=(()=>{
 const regions=[
  ['回聲港','郵務局 尋址站','投遞舊信','老郵差指著一張名冊。按信封年份，由早到晚投遞。','找到三張舊郵戳','麥田・春 暖燈・冬 漁火・秋','舊址的信終於有了回音。','236f92 8bb75e 308654 ff794b','春與冬同年，秋比春早了一年。'],
  ['霧笛礁','海蝕洞 船艙','校準浮標','兩側的光都迎著日出，中間的光照向南方。','打撈防水船單','↓ 南,→ 東,← 西','霧裡傳來三聲回笛，安全航線亮了。','365679 70969d 42667a ffbd56','依序指定西、中、東三盞燈的方向。'],
  ['松脂島','伐木屋 榫卯坊','拼接棧橋','三道缺口只能各用一塊木板，第一道寬三格，末道最短。','借到三塊漂木','二格 三格 五格','新棧橋跨過了湍流，幼苗安然無恙。','205d68 90ae55 1b654c f09946','從近到遠鋪好十格棧橋。'],
  ['珊瑚灣','潛水亭 水族館','海馬取景','下潛三米，先避開逆流，再對焦。每次調整後自動拍照。','裝上微距鏡','下潛 對焦 向右','照片裡，一雙海馬正把尾巴繞在一起。','107391 6fcabd dd656f ffada4','安全水道在右方。'],
  ['風箏丘','製帆棚 風向屋','滑翔投遞','從地面起飛，三面風旗的高度依次是二、三、一。','繫緊安全索','升一 升二 降二','郵袋輕輕落在山丘的三戶人家。','487691 adc963 3e8756 f3665b','每經一面旗就投遞一次。'],
  ['沉鐘城','鐘室 泵房','調整水閘','水深八格。舊照顯示鐘室的門檻在三格水位。','修好水閘轉柄','排三 引一 排一','石梯浮出水面，鐘室的門開了。','263c60 687c91 36667a e4a558','轉動三次，最後一次必須引水潤滑機關。'],
  ['白鹽港','粗鹽倉 水利站','鹽田濃縮','池水現在有兩分鹽。入夜前蒸到六分，再引淡水降到五分。','領取鹽度計','引水−1 蒸發+2 開渠+1','池底結出一片晶白的鹽花。','3b91ae f2d5a3 55897e 59c8c4','共三次操作，第三次才能引水。'],
  ['紅帆埠','配貨所 救護室','平衡船艙','左舷已有兩箱，右舷空著。兩箱物資分別重三、五。','領到兩箱藥與一副擔架','左裝 擔架 右裝','船身回正，救護船準時離港。','8b4558 d4935e 94434a f1533e','依序裝三、五，再將擔架放中央。'],
  ['琥珀林','樹洞 屋頂教室','尋找幼鳥','巢裡的叫聲由低到高，最後是最清亮的一聲。','帶上觀察手冊','啾・中 啾・高 咕・低','親鳥越過林梢，飛回剛修好的巢。','824950 d8a54f ac542b f9c153','依次回應三聲，別驚動老樹。'],
  ['月鯨海','觀測艙 水聽室','無聲觀鯨','先讓帆靜下來。水紋先在右，再往左，跟著水紋拍攝。','掛好水聽器','向左 收帆 向右','月光下，母鯨帶著幼鯨浮上海面。','171e4a 45678b 656cac f1d593','每次改向都會留下航跡。'],
  ['極光臺','觀星室 暗房','星盤校時','現在指向十二點。連轉三次，先經四點，再到八點，最後停在六點。','取回底片','逆二 順三 順四','兩束極光交會，事故夜的時間重現。','16234c a7c6c7 5974a2 63e4bc','星盤以十二小時為一圈。'],
  ['無名驛','收發室 文書庫','重接電纜','先是最短的信號，再接長音，最後接一段沉默。','取出兩封失散的信','短・ 長— 靜音','兩封信的郵戳終於拼成完整的圓。','372e54 b08287 674872 f6ae7a','按照線索接線，第三段之後會自動送出。']
 ].map(([name,rooms,task,clue,tool,symbols,result,colors,hint])=>({
  name,rooms:rooms.split(' '),task,clue,tool,symbols:symbols.split(symbols.includes(',')?',':' '),
  result,palette:colors.split(' ').map(c=>'#'+c),hint
 }))
 function solve(i,moves){
  if(!/^[012]{0,3}$/.test(moves))return {won:false,status:'無效操作'}
  const n=moves.length
  const sum=(start,values)=>[...moves].reduce((v,k)=>v+values[k],start)
  let status=[...moves].map(k=>regions[i].symbols[k]).join(' · ')||'等待操作'
  let correct=false
  switch(i){
   case 0: correct=moves==='201';break
   case 1: correct=moves==='101';break
   case 2: {
    const span=sum(0,[2,3,5])
    correct=span===10&&moves[0]==='1'&&moves[2]==='0'
    status+='  ｜  '+span+' / 10 格';break
   }
   case 3:correct=moves==='021';break
   case 4:status+='  ｜  高度 '+sum(0,[1,2,-2]);correct=moves==='102';break
   case 5:status+='  ｜  水深 '+sum(8,[-3,1,-1]);correct=moves[2]==='1'&&sum(8,[-3,1,-1])===3;break
   case 6:status+='  ｜  鹽度 '+sum(2,[-1,2,1]);correct=moves[2]==='0'&&sum(2,[-1,2,1])===5;break
   case 7:{
    const tilt=[...moves].reduce((v,k,j)=>v+[1,0,-1][k]*[3,5,0][j],2)
    status+='  ｜  '+(!tilt?'平衡':(tilt>0?'左':'右')+'偏 '+Math.abs(tilt))
    correct=tilt===0&&moves[2]==='1';break
   }
   case 8:correct=moves==='201';break
   case 9:correct=moves==='120';break
   case 10:status+='  ｜  '+((12+sum(0,[-2,3,4]))%12||12)+' 點';correct=moves==='220';break
   case 11:correct=moves==='012';break
  }
  return {won:n===3&&correct,status,progress:n}
 }
 function stops(i,room){
  if(room)return {start:[8,6],points:[[8,3],[8,7]],floor:(x,y)=>x>=4&&x<=12&&y>=3&&y<=7}
  const a=3+i%3,b=13-((i*5)%3),h=3+(i%2)
  const points=[[a,h],[b,7-h],[8,2]]
  return {points,start:[8,7],floor(x,y){
   if(x<1||x>15||y<1||y>7)return false
   if(y===1&&Math.abs(x-8)>3||y===7&&Math.abs(x-8)>4)return false
   if(y===6&&(x===a||x===b))return false
   return points.slice(0,2).every(([u,v])=>Math.abs(u-x)>1||y>=v||y<v-2)
  }}
 }
 function pathfind(map,start,end){
  const queue=[[start,[]]],seen=new Set([String(start)])
  for(let j=0;j<queue.length;j++){
   const [[x,y],steps]=queue[j]
   if(x===end[0]&&y===end[1])return steps
   for(const next of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
    if(map.floor(...next)&&!seen.has(String(next))){
     seen.add(String(next));queue.push([next,[...steps,next]])
    }
   }
  }
  return []
 }
 if(typeof module!=='undefined')module.exports={regions,stops,pathfind,solve}

 // Render to a small offscreen chart, retaining crisp nearest-neighbour edges on all displays.
 function painter(ctx){
  const ink='#252940',paper='#fff4c4'
  function rect(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
  function disk(x,y,rx,ry,col){
   for(let k=-ry;k<=ry;k++){
    const len=Math.round(rx*Math.sqrt(1-(k/ry)**2))
    rect(x-len,y+k,len*2+1,1,col)
   }
  }
  function tree(x,y,color,kind){
   disk(x,y,11,3,'#19324155')
   rect(x-2,y-16,5,16,ink);rect(x-1,y-16,2,15,'#a55a3a')
   if(kind===1){
    for(let k=0;k<3;k++)for(let v=0;v<10;v++){
     rect(x-v,y-31+7*k+v,2*v+1,2,k?color:ink)
     rect(x-v,y-31+7*k+v,v,1,'#fffdba66')
    }
   }else{
    disk(x,y-16,12,10,ink);disk(x,y-19,12,10,color)
    disk(x-2,y-23,9,6,'#fff2a336')
    rect(x-5,y-25,4,2,'#fff2a395')
   }
  }
  function building(x,y,color,k){
   disk(x,y,29,6,'#1d274555')
   rect(x-21,y-27,42,26,ink);rect(x-19,y-25,38,21,'#b25e43')
   rect(x-18,y-23,36,16,'#ffc481')
   for(const u of [x-16,x+7]){
    rect(u,y-17,10,11,ink);rect(u+1,y-16,8,8,paper)
    rect(u+4,y-16,1,8,'#ce855a')
   }
   rect(x-5,y-17,10,17,ink);rect(x-3,y-15,6,14,'#623846')
   rect(x-6,y-2,12,3,paper)
   for(let n=0;n<15;n++){
    const w=(k?10:13)+n
    rect(x-w-2,y-36+n,2*w+4,3,ink)
    rect(x-w,y-36+n,2*w,1,color)
    if(!(n%4))rect(x-w,y-36+n,2*w,1,'#fffcc95e')
   }
   rect(x-2,y-45,2,10,ink);rect(x,y-45,10,5,color);rect(x,y-45,10,1,paper)
  }
  function person(x,y,t){
   disk(x,y,8,3,'#17293866')
   const step=Math.round(1.5*Math.sin(t))
   rect(x-4,y-5,3,5+step,ink);rect(x+1,y-5,3,5-step,ink)
   rect(x-6,y-12,12,9,ink);rect(x-4,y-10,8,6,'#22b4ac')
   rect(x-6,y-10,2,5,'#ffd699');rect(x+4,y-10,2,5,'#ffd699')
   rect(x-7,y-20,14,11,ink);rect(x-5,y-18,10,8,'#ffcb9c')
   rect(x-3,y-15,2,3,ink);rect(x+2,y-15,2,3,ink)
   rect(x-6,y-24,12,6,'#ffae41');rect(x-5,y-24,9,2,paper)
   rect(x-6,y-20,12,2,'#b74033');rect(x-9,y-18,18,2,'#ffca62')
  }
  function backdrop(map,i,room){
   const [sea,grass,leaf,roof]=regions[i].palette
   rect(0,0,340,180,sea)
   if(room){
    rect(0,0,340,180,'#14152cc9')
    rect(72,12,196,156,ink);rect(76,16,188,148,leaf)
    for(let y=20;y<60;y+=7)rect(78,y,184,6,'#fff3a534')
    for(let j=0;j<10;j++){
     rect(80,60+j*10,180,9,room===1?'#ae694c':'#86514c')
     for(let x=80+(j%2)*15;x<259;x+=30)rect(x,60+j*10,1,10,'#653946')
    }
    rect(125,64,90,80,paper);rect(127,66,86,76,roof);rect(129,68,82,72,leaf)
    for(const x of [85,220]){
     rect(x,21,34,40,ink);rect(x+2,23,30,36,sea)
     for(let n=0;n<18;n++){
      const u=x+3+(n%6)*5,v=24+Math.floor(n/6)*11
      if(room===1)rect(u,v+n%4,4,10-n%4,[roof,grass,paper][n%3])
      else rect(u,v,4,9,n%3?grass:leaf)
     }
    }
    rect(147,24,46,26,ink);rect(149,26,42,22,sea)
    disk(173,38,11,5,grass);disk(174,38,6,3,leaf)
    rect(144,49,52,13,ink);rect(145,50,50,8,'#c88660')
    rect(160,50,20,7,paper);rect(169,50,2,7,'#9e5e48')
    rect(159,157,22,10,paper)
    return
   }
   for(let y=0;y<180;y++)for(let x=0;x<340;x++){
    const d=Math.hypot((x-170)/162,(y-90)/84)+.02*Math.sin(y*.34+x*.08)+.022*Math.cos(x*.19)
    if(d<1.17)rect(x,y,1,1,d<.92?grass:d<.98?'#ffce7f':d<1?'#fff0c6':d<1.035?'#bdfff4':'#63e0db73')
   }
   for(let y=1;y<8;y++)for(let x=1;x<16;x++){
    if(!map.floor(x,y))continue
    const u=x*20,v=y*20
    if(x===8||y===5||map.points.slice(0,2).some(([a,b])=>x===a&&y>=b&&y<5)){
     rect(u,v,20,20,grass);rect(u,v,20,20,'#ffda969e')
    }else{
     rect(u,v,20,20,grass)
     for(let k=0;k<6;k++)rect(u+(k*9+x+y)%18,v+(y+k*7+x*k)%18,2,1,k%2?'#36384d2a':'#fffbb467')
    }
   }
   for(let j=0;j<10;j++){
    rect(155,143+j*4,30,4,ink);rect(156,143+j*4,28,3,'#e4a35f')
   }
   const [a,b]=map.points
   for(const [x,y] of [[a[0]*20+10,132],[b[0]*20+10,132],[37,77],[303,89],[136,36],[204,36]]){
    if([1,5,6,10].includes(i)){
     disk(x,y,12,6,ink);disk(x-2,y-5,10,7,leaf);disk(x-5,y-8,6,3,grass)
    }else tree(x,y,leaf,[2,4,8].includes(i)?1:0)
   }
   building(a[0]*20+10,a[1]*20+6,roof,0)
   building(b[0]*20+10,b[1]*20+6,leaf,1)
   // Regional landmarks at the final interaction point.
   rect(166,16,8,32,ink);rect(168,16,4,32,paper)
   disk(170,44,12,4,ink);disk(170,41,10,3,roof)
   if(i===1){
    for(let k=-1;k<=1;k++){rect(167+10*k,20,6,16,roof);rect(167+10*k,25,6,5,paper)}
   }else if(i===10||i===5){
    disk(170,22,11,11,ink);disk(170,22,9,9,roof)
    rect(169,15,2,8,paper);rect(170,21,6,2,paper)
   }else if(i===4||i===7){
    for(let k=0;k<18;k++)rect(171,11+k,18-k,1,k<13?roof:paper)
   }else{
    rect(160,18,20,14,ink);rect(161,19,18,11,roof)
    rect(164,21,12,2,paper);rect(169,26,2,2,paper)
   }
  }
  function challenge(i,moves,t){
   const [sea,grass,leaf,roof]=regions[i].palette
   const {progress,won}=solve(i,moves)
   rect(0,0,340,180,'#0e1936ab')
   rect(32,31,276,118,ink);rect(34,33,272,114,paper)
   rect(36,35,268,110,sea)
   const gold='#ffcf69'
   for(let j=0;j<3;j++){
    const x=98+j*72,y=84,k=Number(moves[j]),set=j<progress
    rect(x-27,126,54,5,ink);rect(x-26,127,52,2,set?(won?'#7fface':gold):leaf)
    if(i===1){
     const v=y+Math.round(Math.sin(t*2+j)*3)
     rect(x-26,v+14,52,2,'#8ee4e7');rect(x-13,v+18,30,1,paper)
     disk(x,v+10,13,5,ink);disk(x,v+8,12,4,roof)
     rect(x-5,v-17,10,25,'#e05443');rect(x-5,v-6,10,7,paper)
     rect(x-7,v-22,14,8,ink);rect(x-5,v-20,10,4,set?gold:grass)
     if(set)for(let a=1;a<23;a++){
      const u=Math.floor(a/5)
      if(k===0)rect(x-u,v-18+a,2*u+1,1,gold)
      else rect(x+(k===1?a:-a),v-18-u,1,2*u+1,gold)
     }
    }else if(i===2||i===7){
     rect(x-30,y+19,60,6,leaf)
     const h=i===2?[2,3,5][k]:[3,5,1][j]
     if(set)for(let a=0;a<h;a++){
      rect(x-23,y+10-a*10,46,10,ink)
      rect(x-22,y+11-a*10,44,8,a%2?roof:'#ffbe77')
      rect(x-19,y+14-a*10,38,1,ink)
     }
    }else if(i===4){
     const h=set?[1,2,-2][k]*10:0
     rect(x,y-h,1,30+h,paper)
     for(let a=-13;a<=13;a++){
      const w=13-Math.abs(a)
      rect(x-w,y+a-h,w+1,1,set?roof:leaf);rect(x,y+a-h,w+1,1,paper)
     }
    }else if(i===5||i===6){
     rect(x-22,y-24,44,50,ink)
     const height=set?(i===5?[9,43,22]:[11,44,32])[k]:4
     rect(x-20,y+24-height,40,height,i===5?'#49b9d4':grass)
     for(let a=-18;a<=18;a+=6)rect(x-20,y+a,6,1,paper)
    }else if(i===3||i===9||i===8){
     const v=y+Math.round(Math.sin(t*2+j)*3)
     const col=set?gold:leaf
     for(let a=0;a<10;a++)rect(x-26+a,v-10+a,1,21-2*a,col)
     disk(x,v,19,12,col);disk(x+2,v+6,14,5,paper);rect(x+9,v-4,4,4,ink)
     if(i===8){disk(x+11,v-7,10,9,col);rect(x+9,v-9,3,4,ink);rect(x+18,v-5,9,3,gold)}
     if(i===9)for(let a=-1;a<=1;a++)rect(x+5+a*4,v-24,2,9,paper)
     if(i===3)for(let a=0;a<3;a++)disk(x+19-a*3,v-14-a*7,2,2,paper)
    }else if(i===10){
     disk(x,y,25,25,ink);disk(x,y,22,22,leaf)
     for(let a=0;a<12;a++)disk(x+18*Math.sin(a*Math.PI/6),y-18*Math.cos(a*Math.PI/6),1,1,paper)
     if(set)for(let a=0;a<17;a++)rect(x+a*Math.sin([ -2,3,4 ][k]*Math.PI/6),y-a*Math.cos([-2,3,4][k]*Math.PI/6),2,2,gold)
    }else{
     rect(x-23,y-15,46,30,ink);rect(x-22,y-14,44,28,set?paper:leaf)
     for(let a=0;a<22;a++)rect(x-22+a*2,y-11+Math.abs(11-Math.abs(a-11)),2,2,ink)
     disk(x,y+2,5,5,set?roof:ink)
    }
   }
  }
  return {backdrop,person,disk,rect,challenge}
 }

 return function exploreIsland(index,done,camp=null,checkpoint=()=>{}){
  const r=regions[index]
  if(!Number.isInteger(index)||!r||typeof done!=='function')throw new TypeError('Invalid expedition')
  if(document.querySelector('dialog.expedition'))return
  keys.clear();path=[];target=-1
  const d=document.createElement('dialog')
  d.className='expedition'
  d.setAttribute('aria-label',r.name+'探索')
  d.innerHTML=`<style>
   .expedition{width:min(95vw,920px);max-height:96dvh;padding:clamp(8px,2vw,20px);border:2px solid #719eaa;background:linear-gradient(155deg,#1d4853,#102636);color:#fff5d4;border-radius:16px;box-shadow:0 12px 60px #04192999;font-size:16px;line-height:1.55}
   .expedition::backdrop{background:#061a2ae6}
   .expedition .heading,.expedition .actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
   .expedition .heading{justify-content:space-between;margin-bottom:8px}
   .expedition canvas{display:block;position:static;width:100%;height:auto;aspect-ratio:340/180;border-radius:8px;touch-action:manipulation}
   .expedition button{min-height:44px;min-width:44px;padding:6px 12px;border:1px solid #7fafa8;border-radius:8px;font-size:15px}
   .expedition .actions button{flex:1}
   .expedition button:disabled{opacity:.65;cursor:progress}
   .expedition button.first,.expedition button:hover,.expedition button:focus-visible{background:#ffda87;color:#382932}
   .expedition button:focus-visible{outline:3px solid white;outline-offset:1px}
   .expedition .notice{margin:8px 0;color:#213945;border-radius:8px;background:#fbe9bd;padding:10px;white-space:pre-line}
   .expedition small{display:block;margin-top:8px;color:#b8ded5}
   @media(min-aspect-ratio:3/2) and (max-height:650px){
    .expedition .deck{display:grid;grid-template-columns:56% 1fr;gap:10px}
    .expedition .notice{margin-top:0}
   }
   dialog.expedition[open]{display:flex;flex-direction:column;justify-content:safe center;align-items:center;position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:clamp(8px,2vw,28px);border:0;border-radius:0;background:radial-gradient(ellipse at 50% 35%,#296578,#0b2432 78%);overflow:auto}
   .expedition .heading,.expedition .deck{width:min(100%,max(620px,calc((100dvh - 250px)*1.88)));flex-shrink:0}
   .expedition .heading strong{color:#ffe6a8;font-size:clamp(18px,2vw,26px)}
   .expedition .deck canvas{box-shadow:0 4px 0 #031a2580,inset 0 0 0 2px #92e7dd}
   .expedition .actions button{white-space:normal}
   @media(max-width:500px){.expedition .heading,.expedition .deck{width:100%}.expedition .notice{margin:18px 0}.expedition .actions button{padding:6px 7px}}
   @media(min-aspect-ratio:3/2) and (max-height:650px){.expedition .deck,.expedition .heading{width:100%}.expedition .deck{align-items:center}}
  </style>
  <div class="heading"><strong></strong><button type="button">回港</button></div>
  <div class="deck"><canvas width="340" height="180" aria-label="探索地圖"></canvas>
  <div><div class="notice" role="status"></div><div class="actions"></div>
  <small>點地圖或選目的地　方向鍵移動 · E 互動 · Esc 返回</small></div></div>`
  document.body.append(d)
  const view=d.querySelector('canvas'),ctx=view.getContext('2d')
  const base=document.createElement('canvas')
  base.width=340;base.height=180
  const art=painter(ctx),staticArt=painter(base.getContext('2d'))
  const actions=d.querySelector('.actions'),notice=d.querySelector('.notice')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const flags=camp?.[2]||0
  const visited=[!!(flags&1),!!(flags&2)]
  let map,room=0,pos,steps=[],goal=-1,task=false,moves='',won=false,finished=false,frameId,last=0
  const equal=(a,b)=>a[0]===b[0]&&a[1]===b[1]
  const point=()=>map.points.findIndex(p=>equal(pos,p))
  function finish(){
   if(finished)return
   finished=true
   cancelAnimationFrame(frameId)
   d.close();d.remove()
   done(won)
  }
  function action(label,fn,primary=false){
   const button=document.createElement('button')
   button.textContent=label
   if(primary)button.className='first'
   button.onclick=fn
   actions.append(button)
  }
  function open(next,at){
   room=next;map=stops(index,room);pos=at||map.start;steps=[];goal=-1
   staticArt.backdrop(map,index,room)
   controls()
  }
  function leaveRoom(){open(0,stops(index,0).points[room-1])}
  function controls(message=''){
   if(!won)checkpoint([index,room,Number(visited[0])+Number(visited[1])*2,task&&moves.length<3?moves:''])
   d.querySelector('strong').textContent=r.name+'　/　'+(room?r.rooms[room-1]:r.task)
   actions.replaceChildren()
   if(won){
    notice.textContent='✦  '+r.result
    action('完成探索，回港',finish,true)
   }else if(task){
    const {status}=solve(index,moves)
    notice.textContent=r.clue+' '+r.hint+'\n'+status+(moves.length===3?'　未成功，再試一次。':'')
    if(moves.length<3)r.symbols.forEach((label,k)=>action(label,()=>{
     moves+=k
     won=solve(index,moves).won
     controls()
    }))
    action('重來',()=>{moves='';controls()})
    action('回地圖',()=>{task=false;controls()})
   }else if(room){
    const found=visited[room-1]
    notice.textContent=found?(room===1?r.clue:r.tool+'。'+r.hint):'走到桌前，調查發光的地方。'
    if(!found)action(room===1?'查看線索':'取得工具',()=>walk(0),true)
    action('走出'+r.rooms[room-1],()=>walk(1),found)
   }else{
    const next=visited.findIndex(v=>!v)
    notice.textContent=message||(next<0?'已備齊線索與工具，前往北側的標記。':'先調查兩棟屋子，再前往北側的標記。')
    r.rooms.forEach((name,j)=>action((visited[j]?'✓ ':'')+name,()=>walk(j),j===next))
    action(r.task,()=>walk(2),next<0)
   }
   actions.querySelector('button').focus({preventScroll:true})
  }
  function interact(j){
   if(j<0||task||won)return
   if(room){
    if(j===1)leaveRoom()
    else{visited[room-1]=true;controls()}
   }else if(j<2)open(j+1)
   else if(!visited.every(Boolean))controls('你還需要兩棟屋子裡的線索和工具。')
   else{task=true;controls()}
  }
  function busy(enabled){
   for(const button of actions.children)button.disabled=enabled
  }
  function walk(j,end=map.points[j]){
   if(task||won)return
   steps=pathfind(map,pos,end);goal=j;busy(steps.length>0&&j>=0)
   if(!steps.length&&j>=0&&equal(pos,end))interact(j)
  }
  function back(){
   if(won)finish()
   else if(task){task=false;controls()}
   else if(room)leaveRoom()
   else finish()
  }
  d.querySelector('button').onclick=finish
  d.oncancel=e=>{e.preventDefault();back()}
  d.onclose=finish
  d.onkeydown=e=>{
   e.stopPropagation()
   const k=e.key.toLowerCase()
   if(k==='escape'){e.preventDefault();if(!e.repeat)back();return}
   if(task||won)return
   if(k==='e'){
    if(!e.repeat)interact(point())
    return
   }
   const delta=new Map([['arrowup',[0,-1]],['arrowdown',[0,1]],['arrowleft',[-1,0]],['arrowright',[1,0]],
    ['w',[0,-1]],['s',[0,1]],['a',[-1,0]],['d',[1,0]]]).get(k)
   if(delta){
    e.preventDefault();steps=[];goal=-1;busy(false)
    const next=[pos[0]+delta[0],pos[1]+delta[1]]
    if(map.floor(...next))pos=next
   }
  }
  d.onkeyup=e=>e.stopPropagation()
  view.onclick=e=>{
   const b=view.getBoundingClientRect()
   const x=(e.clientX-b.left)/b.width*17,y=(e.clientY-b.top)/b.height*9
   const j=map.points.findIndex(([u,v])=>Math.abs(x-u-.5)<1.3&&y>v-1.9&&y<v+1.2)
   if(j>=0)walk(j)
   else walk(-1,[Math.floor(x),Math.floor(y)])
  }
  function render(ms){
   if(finished)return
   const dt=reduced?16:94
   if(ms-last>=dt&&steps.length){
    pos=steps.shift()
    if(!steps.length){const dest=goal;goal=-1;busy(false);interact(dest)}
    last=ms
   }
   if(!steps.length)last=ms
   ctx.drawImage(base,0,0)
   const t=reduced?0:ms/1000
   if(!room)for(let n=0;n<30;n++){
    const x=(n*43+t*7)%340,y=n%2?9+n%8:169+n%7
    if(Math.abs(x-170)>92)art.rect(x,y,3+n%5,1,'#ffffda91')
   }
   map.points.forEach(([x,y],n)=>{
    const lit=room?n===0&&!visited[room-1]:n<2?!visited[n]:visited.every(Boolean)
    if(!lit||won)return
    const u=x*20+10,v=y*20+7+Math.round(Math.sin(t*4)*2)
    art.disk(u,v,6,6,'#3c3844')
    art.rect(u-1,v-4,2,5,'#ffdf76');art.rect(u-1,v+2,2,2,'#ffdf76')
   })
   for(const [x,y] of steps)art.disk(x*20+10,y*20+14,2,2,'#fffcd0')
   let [x,y]=pos
   if(steps.length&&!reduced){
    const f=Math.min(1,(ms-last)/dt)
    x+=(steps[0][0]-x)*f;y+=(steps[0][1]-y)*f
   }
   art.person(x*20+10,y*20+16,steps.length?t*20:0)
   if(task)art.challenge(index,moves,t)
   frameId=requestAnimationFrame(render)
  }
  d.showModal();Motion.iris()
  if(camp?.[3]){task=true;moves=camp[3]}
  open(camp?.[1]||0)
  render(performance.now())
 }
})()
