'use strict'
const Almanac=(()=>{
 const districts=[
  '港灣驛站 麥香小舖 玻璃花房 山風工坊 舊燈室',
  '守霧人小屋 潮汐閘室 濕信庫 海螺洞 船醫室',
  '林場木屋 樹脂窯 橡果倉 伐木寮 樹冠亭',
  '潛水社 珊瑚診室 海草廊 貝殼屋 海馬育幼室',
  '風箏棚 測風塔 紙鳶坊 彩布寮 雲端郵局',
  '水鐘廳 浮橋站 古井底 鐘匠鋪 水門遺址',
  '曬鹽所 白晶庫 滷水坊 潮池屋 鹽花教室',
  '渡輪站 桅杆廠 帆布舖 旅人宿 船票亭',
  '古樹屋 琥珀室 苔蘚園 蕈菇房 林間吊艙',
  '聽音所 潮音室 月光屋 鯨歌廳 守夜亭',
  '觀星台 玻璃穹頂 校時室 底片房 雪屋',
  '尋址站 郵戳庫 口述館 漂流室 最後的信箱'
 ].map(row=>row.split(' '))
 const relics='稻穗 霧笛 松果 海星 紙鳶 銅鐘 鹽晶 船錨 蟬翼 鯨尾 星盤 羽筆'.split(' ')
 const turf=['98c767','87ada1','619f6e','72caaa','b9d96c','93a7b4','e0d4ab','dca96d','c58749','6b95b5','b9dddf','bc9ac1']
 // Coordinates describe the same landmarks used for drawing, collision and navigation.
 const biomes=[
  {shore:[628,335],feature:['pond',720,616,127,65],plants:'orchard',landmark:'回聲港農圃'},
  {shore:[578,356],feature:['reef',560,591,153,52],plants:'fog',landmark:'霧笛潮池'},
  {shore:[610,321],feature:['grove',983,568,129,62],plants:'pine',landmark:'老松保留林'},
  {shore:[634,296],feature:['reef',850,560,182,50],plants:'coral',landmark:'礁湖育幼區'},
  {shore:[579,333],feature:['kites',810,548,125,59],plants:'grass',landmark:'試風草原'},
  {shore:[605,338],feature:['ruins',742,612,156,64],plants:'stone',landmark:'潮鐘斷橋'},
  {shore:[632,305],feature:['salt',626,580,152,55],plants:'salt',landmark:'日曬鹽田'},
  {shore:[620,332],feature:['yard',880,593,152,55],plants:'cargo',landmark:'紅帆船坞'},
  {shore:[568,354],feature:['grove',550,574,150,70],plants:'amber',landmark:'琥珀古樹群'},
  {shore:[650,286],feature:['pond',790,560,165,52],plants:'shell',landmark:'月影灣'},
  {shore:[558,350],feature:['ice',846,600,134,61],plants:'ice',landmark:'星光冰原'},
  {shore:[612,326],feature:['mail',594,570,138,58],plants:'paper',landmark:'漂流郵袋場'}
 ]
 const start=()=>({stamps:Array(12).fill(0),music:false,surf:true,low:false})
 const valid=d=>!!d&&Object.keys(d).length===4&&['music','surf','low'].every(k=>typeof d[k]==='boolean')&&
  Array.isArray(d.stamps)&&d.stamps.length===12&&d.stamps.every(n=>Number.isInteger(n)&&n>=0&&n<=31)
 function mark(d,i,k){
  if(!Number.isInteger(i)||!Number.isInteger(k)||i<0||i>=12||k<0||k>=5||d.stamps[i]&(1<<k))return false
  d.stamps[i]|=1<<k
  return true
 }
 const hours=[
  ['入夜','#2b326d51'],['黃昏','#ef64462b'],['暮光','#e9904c25'],
  ['午後','#fac2691c'],['正午','#fff2aa11'],['上午','#fff2aa08'],
  ['晨光','#f1d28018']
 ]
 const light=s=>s.end>=0?['祭夜','#2020559c']:hours[s.energy]
 const count=n=>n.toString(2).replaceAll('0','').length
 function open(){
  const d=arch.almanac
  panel('島嶼生活　·　'+Arch.islands[0],
   '春夏秋冬'[Letters.season()]+'季 '+((s.day-1)%28+1)+' 日　'+Letters.weather()+'　◈ '+arch.home.coins+' 貝\n'+
   '在各地找尋印章，集齊五枚就能讀到一封島信。已收集 '+d.stamps.reduce((n,v)=>n+count(v),0)+' / 60',
   [['⌖　漫遊地圖',map],['✿　農園與商街',Fields.open],['✉　居民與歲時',Tales.open],['⚓　遠洋與博物館',Reef.open],['☷　航海郵局',Letters.hub],['♫　聲景與畫質',settings]])
  $('shade').querySelector('article').dataset.mode='life'
 }
 function map(){
  panel('漫遊地圖','先在群島航圖完成登岸，再來漫遊。點地面行走，右上角小地圖可指路。',[
   ...Arch.islands.flatMap((name,i)=>!i||Arch.has(arch,i)?[[name+'　'+count(arch.almanac.stamps[i])+'/5',()=>walk(i)]]:[]),
   ['前往航圖',Letters.chart],['島嶼生活',open]])
 }
 function settings(){
  const d=arch.almanac
  panel('聲景與畫質','漫遊時聆聽各地旋律。主畫面音效開關可將全遊戲靜音。',[
   ...['music','surf','low'].map((key,i)=>[['地方樂曲','潮聲','省電 30 FPS 上限'][i]+'　'+(d[key]?'開':'關'),()=>{
    d[key]=!d[key]
    if(!commitVoyage())d[key]=!d[key]
    settings()
   }]),['島嶼生活',open]])
 }
 function weather(t){
  if(steady.matches)return
  const w=Letters.weather(),season=Letters.season()
  if(w==='海霧')box(0,0,480,270,'#e2f9ff42')
  const rain=w==='陣雨'
  if(rain)box(0,0,480,270,'#26456244')
  for(let j=0;j<(rain?85:22);j++){
   const x=(j*151+t*(w==='東風'?-25:13)+4800)%480,y=(j*79+t*(rain?128:11))%270
   if(season===3)box(x,y,2,2,'#fff')
   else if(rain)line(x,y,x-2,y+6,'#cfffffad')
   else if(season!==1)box(x+sin(j+t)*7,y,2,1,season?'#ed8c38':'#ffc3c7')
  }
 }
 // Render terrain once per visit. All moving layers use the visible viewport.
 function terrainCache(i,room){
  const layer=document.createElement('canvas'),outside=room<0
  layer.width=outside?1440:360;layer.height=outside?810:210
  const original=c,initial=seed
  try{
   c=layer.getContext('2d');seed=1511+i*593+room
   if(!outside){
    box(0,0,360,210,ink)
    for(let j=0;j<19;j++)box(9,9+j*10,342,9,j<5?'#'+turf[i]:j%2?'#cc8156':'#dc925c')
    for(let x of [45,180,315]){
     box(x-18,14,36,38,wood);box(x-15,17,30,32,'#8cdded');box(x-15,17,30,13,cream)
     box(x-1,16,3,34,wood);box(x-16,32,32,3,wood)
    }
    box(89,88,182,84,cream);box(92,91,176,78,['#b54d40','#158082','#6c6497','#d28036','#567c50'][room])
    for(let j=0;j<12;j++){
     const x=22+j%2*280,y=66+floor(j/2)*21
     box(x,y,35,19,wood);box(x+1,y,33,15,'#f7b872')
     for(let k=0;k<5;k++)box(x+3+k*6,y+2,5,11,['#ae4d46','#447b83',cream,'#749744'][floor(rand()*4)])
    }
    box(159,190,42,20,wood)
    return layer
   }
   const [width,height]=biomes[i].shore
   box(0,0,1440,810,'#217e9c')
   for(let [w,h,col] of [[width+65,height+55,'#3cabb9'],[width+47,height+40,'#74dfce'],[width+31,height+26,cream],[width+23,height+17,'#ffd086'],[width+7,height+5,'#'+turf[i]]])oval(720,405,w,h,col)
   for(let j=0;j<9900;j++){
    const x=rand()*1440,y=rand()*810
    if(land(x,y,width,height))box(x,y,2+rand()*5,2,j%2?'#ffffff31':'#28493621')
    else if(!land(x,y,width+30,height+25))box(x,y,5+rand()*12,1,'#c2fff44a')
   }
   for(const [x,y] of points(i)){
    line(720,410,x,y,'#aa784c60',21);line(721,410,x,y,'#f6ce87',18)
    oval(x,y,66,39,'#ffdc9c')
   }
   for(let j=0;j<(i===0?17:0);j++){
    let x=480+j*30,y=141+sin(j*3)*13
    for(let k=0;k<62;k++)box(x-k,y+k,k*2,1,k<15?cream:j%2?'#517775':'#406367')
   }
   landmark(i)
   for(let j=0;j<(i===0?24:0);j++){
    const x=586+j%6*14,y=280+floor(j/6)*12
    box(x,y,13,11,wood);box(x,y,12,9,'#bc754a');oval(x+6,y+2,4,4,'#538442');box(x+3,y,4,3,cream)
   }
   for(let j=0;j<350;j++){
    const x=rand()*1440,y=rand()*810
    if(canWalk(i,x,y)&&Math.abs(x-720)>160&&Math.abs(y-405)>32&&points(i).every(([a,b])=>Math.hypot(x-a,y-b)>85))
     scenery(biomes[i].plants,x,y)
   }
   for(const [k,[x,y]] of points(i).entries()){
    cottage(x,y,[['#913846','#e45e3c','#ffab54'],['#14485a','#31877f','#7bdad0'],['#52436e','#8962ae','#d998cb']][(k+i)%3])
    if(k===0)beacon(x+66,y-10)
    else tree(x-53,y,17,k%2)
   }
  }finally{c=original;seed=initial}
  return layer
 }
 function scenery(kind,x,y){
  const n=8+floor(rand()*12)
  if(['orchard','amber'].includes(kind))return tree(x,y,n,kind==='amber'||Letters.season()===2)
  if(kind==='pine'){
   box(x-2,y-7,4,7,wood)
   for(let l=0;l<n;l++)box(x-l,y-n*2+l*1.5,l*2+1,2,l<n/2?'#3b826c':'#235c5a')
   return
  }
  const colors={fog:['#d0dfe1','#687c8a'],coral:['#dc7765','#ffc282'],grass:['#668650','#e4d46e'],
   stone:['#526678','#b0bbc6'],salt:['#b39b85','#f7f1dc'],cargo:['#87534e','#da8455'],
   shell:['#53538c','#aeb7e3'],ice:['#6b9dbd','#e4fffa'],paper:['#695977','#e7cbbd']}
  const [shade,light]=colors[kind]
  oval(x,y,n,5,shade)
  box(x-n+4,y-6,n+3,5,light)
  if(kind==='coral'||kind==='grass'){
   for(let j=-2;j<=2;j++)box(x+j*4,y-8-Math.abs(j)*2,2,7,light)
  }else if(kind==='ice'||kind==='salt'){
   line(x-n,y,x,y-n,light,3);line(x,y-n,x+n/2,y,light,3)
  }else if(kind==='cargo'||kind==='paper'){
   line(x-n+2,y-6,x+n-3,y,shade,2)
  }
 }
 function landmark(i){
  const [kind,x,y,w,h]=biomes[i].feature
  const water=['pond','reef','ice'].includes(kind)
  oval(x,y,w,h,cream)
  oval(x,y,w-4,h-4,water?'#61c2c1':kind==='ruins'?'#647680':'#ac9873')
  oval(x,y,w-13,h-13,water?kind==='ice'?'#b8e0ee':'#388fa5':kind==='grove'?'#427052':'#c2a581')
  if(kind==='salt'){
   for(let n=-2;n<=2;n++){box(x+n*49-19,y-17,38,34,wood);box(x+n*49-17,y-15,34,28,'#edf6ef')}
  }else if(kind==='ruins'){
   for(let n=-2;n<=2;n++){box(x+n*48-9,y-29,18,47,wood);box(x+n*48-6,y-29,12,39,'#a6b8bd')}
   line(x-105,y+13,x+105,y+13,ink,7)
  }else if(kind==='kites'){
   for(let n=-2;n<=2;n++){
    line(x+n*43,y+22,x+n*47-16,y-20,wood,2)
    oval(x+n*47-16,y-20,14,8,['#e6886b','#e3a255','#f6de70'][Math.abs(n)])
   }
  }else if(kind==='grove'){
   for(let n=-3;n<=3;n++)tree(x+n*32,y+10-(Math.abs(n)%2)*14,17+Math.abs(n),i===8)
  }else if(kind==='yard'||kind==='mail'){
   for(let n=-2;n<=2;n++){
    box(x+n*46-17,y-14,34,30,wood);box(x+n*46-14,y-11,28,23,kind==='yard'?'#c65d47':'#dfb08a')
    line(x+n*46-12,y-10,x+n*46+12,y+9,cream,2)
   }
  }else{
   for(let n=0;n<70;n++){
    const dx=(rand()*2-1)*(w-16),dy=(rand()*2-1)*(h-12)
    if((dx/w)**2+(dy/h)**2<.69)box(x+dx,y+dy,kind==='reef'?4:7,kind==='reef'?3:1,
     kind==='reef'&&n%3===0?'#ffd89a':'#c5f6ed')
   }
  }
  box(x-50,y+h-8,100,19,ink)
  c.fillStyle=cream;c.font='bold 11px sans-serif';c.textAlign='center'
  c.fillText(biomes[i].landmark,x,y+h+6)
 }
 function land(x,y,w=628,h=335){return ((x-720)/w)**2+((y-405)/h)**2<1}
 const doors=[
  [[720,405],[310,405],[1140,405],[495,210],[966,215]],
  [[720,405],[385,324],[1048,360],[514,191],[866,245]],
  [[720,405],[331,399],[1084,339],[460,256],[920,185]],
  [[720,405],[300,427],[1130,408],[573,201],[976,255]],
  [[720,405],[388,460],[1061,311],[554,238],[845,172]],
  [[720,405],[327,318],[1085,433],[497,185],[997,197]],
  [[720,405],[299,380],[1125,397],[525,222],[949,228]],
  [[720,405],[351,435],[1125,359],[487,212],[996,231]],
  [[720,405],[370,379],[1088,465],[531,200],[932,196]],
  [[720,405],[307,427],[1095,375],[535,254],[999,230]],
  [[720,405],[407,460],[1034,363],[554,183],[894,182]],
  [[720,405],[346,342],[1102,485],[535,234],[987,209]]
 ]
 const points=i=>doors[i]
 function canWalk(i,x,y){
  const biome=biomes[i]
  if(!biome||!land(x,y,...biome.shore))return false
  const [,a,b,w,h]=biome.feature
  return ((x-a)/w)**2+((y-b)/h)**2>1&&
   !doors[i].some(([a,b])=>Math.abs(x-a)<26&&y<b&&y>b-31)
 }
 const routeSteps=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]
 // Eight-pixel walk grid, computed on demand for a selected landmark.
 function trail(i,x,y,u,v){
  if(!canWalk(i,x,y)||!canWalk(i,u,v))return null
  const stride=180,size=stride*102
  const id=(a,b)=>Math.round(a/8)+stride*Math.round(b/8)
  const origin=id(x,y),end=id(u,v),prev=new Int32Array(size).fill(-1)
  const queue=[origin]
  prev[origin]=origin
  for(let n=0;n<queue.length&&prev[end]<0;n++){
   const at=queue[n]
   const a=at%stride,b=Math.floor(at/stride)
   for(const [dx,dy] of routeSteps){
    const j=a+dx+stride*(b+dy)
    if(dx&&dy&&(!canWalk(i,(a+dx)*8,b*8)||!canWalk(i,a*8,(b+dy)*8)))continue
    if(prev[j]===-1&&canWalk(i,(a+dx)*8,(b+dy)*8)){
     queue.push(j);prev[j]=at
    }
   }
  }
  if(prev[end]<0)return null
  let goal=[u,v],last=0
  for(let j=end;j!==origin;j=prev[j]){
   const delta=j-prev[j]
   if(last!==delta)goal=[j%stride*8,Math.floor(j/stride)*8,goal]
   last=delta
  }
  return goal
 }
 const notes=[
  '你寄來的種子，今天在燈塔下發了芽。','隔霧吹三短聲，我會記得回你一長聲。','松香封住的信，過了雨季還帶著森林的氣味。',
  '我們把船錨挪開一點，讓珊瑚長回來。','我的風箏在你頭上，替你看著回家的路。','水退的那天，我聽見鐘底傳出你的名字。',
  '今年第一朵鹽花，送給教我等潮的人。','紅帆補好了。回程的票一直替你留著。','一小塊琥珀，替整座林子留下了夏天。',
  '今晚船都停了，月亮下只剩兩頭鯨的和聲。','天光綠得像春麥，讓我想起港口的早餐。','沒有地址的那封信，終於到了你手裡。'
 ]
 function walk(i,returnToSea=null){
  if(i!==0&&!Arch.has(arch,i)||!districts[i]||document.querySelector('dialog[open]'))return
  keys.clear();path=[];target=-1
  const d=arch.almanac,dlg=document.createElement('dialog')
  dlg.id='roam'
  dlg.innerHTML='<canvas aria-label="島嶼漫遊"></canvas><nav><button>回港</button><output></output><button>地圖</button></nav><div class="stick"><i></i></div><button class="action"></button>'
  document.body.append(dlg);dlg.showModal()
  const [exit,chart,act]=dlg.querySelectorAll('button'),out=dlg.querySelector('output'),view=dlg.querySelector('canvas')
  const pad=dlg.querySelector('.stick'),held=new Set(),places=points(i),field=terrainCache(i,-1)
  let x=720,y=435,room=-1,bg=field,goal=null,ax=0,ay=0,ox=0,oy=0,raf,last=0,beat=0,step=0,nearby=0
  let notice='',until=0
  const locals=Tales.people.flatMap(({name,island},id)=>island===i?[{id,name}]:[])
  const period=shift()
  const cast=locals.map(({id,name},n)=>{
   const [a,b]=places[(n+period+4)%5]
   return {id,name,a:a+40,b:b+22,where:Tales.schedule(id,s.day)[period]}
  })
  for(let j=0;j<2;j++){
   const id=i*2+j,[a,b]=places[3+j]
   cast.push({id,name:Kin.cast[id][0],a:a-36,b:b+20,where:Kin.cast[id][2],kin:true})
  }
  const service=document.createElement('button')
  service.className='service';service.hidden=true
  const rooms=[['群島航記',()=>Journey.open()],['港邊商會',Village.open],['玻璃溫室',Orchard.open],['築屋工房',Estate.open],['島信',Story.open]]
  service.onclick=()=>{if(room>=0){dlg.close();rooms[room][1]()}}
  dlg.append(service)
  let contact,found=0
  const stop=()=>{cancelAnimationFrame(raf);window.removeEventListener('blur',clear);dlg.remove()}
  dlg.onclose=stop
  if(returnToSea)exit.textContent='回船'
  exit.onclick=()=>{dlg.close();returnToSea?.()}
  dlg.oncancel=e=>{e.preventDefault();exit.click()}
  chart.onclick=()=>{dlg.close();map()}
  function cleared(){ax=ay=0;pad.firstChild.style.transform='none'}
  function clear(){cleared();held.clear();goal=null}
  window.addEventListener('blur',clear)
  pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
  pad.onpointermove=e=>{
   if(!pad.hasPointerCapture(e.pointerId))return
   goal=null
   const r=pad.getBoundingClientRect()
   ax=(e.clientX-r.left-50)/30;ay=(e.clientY-r.top-50)/30
   const n=Math.max(1,Math.hypot(ax,ay));ax/=n;ay/=n
   pad.firstChild.style.transform='translate('+ax*30+'px,'+ay*30+'px)'
  }
  pad.onlostpointercapture=cleared
  dlg.onkeydown=e=>{
   const k=e.key.toLowerCase()
   if(k==='e'||k===' '){e.preventDefault();if(!e.repeat)act.click()}
   if(['w','a','s','d','arrowup','arrowdown','arrowright','arrowleft'].includes(k)){
    goal=null;held.add(k);e.preventDefault()
   }
  }
  dlg.onkeyup=e=>held.delete(e.key.toLowerCase())
  view.onpointerdown=e=>{
   const u=e.clientX*view.width/innerWidth,v=e.clientY*view.height/innerHeight
   if(room<0&&u>=view.width-100&&v>=46&&v<=100){
    const a=(u-view.width+100)*16,b=(v-46)*16
    const closest=places.reduce((best,q)=>distance(q,[a,b])<distance(best,[a,b])?q:best)
    goal=trail(i,x,y,closest[0],closest[1]+14)
   }else{
    goal=[u+ox,v+oy]
    const friend=room<0&&cast.find(({a,b})=>Math.abs(a-goal[0])<14&&Math.abs(b-12-goal[1])<18)
    if(friend){goal=trail(i,x,y,friend.a,friend.b);return}
    const house=room<0&&places.find(([a,b])=>Math.abs(a-goal[0])<32&&Math.abs(b-23-goal[1])<28)
    if(house)goal=trail(i,x,y,house[0],house[1]+14)
   }
  }
  function message(text){notice=text;until=performance.now()+2600}
  act.onclick=()=>{
   clear()
   if(room===-1){
    if(contact){dlg.close();(contact.kin?Kin:Tales).resident(contact.id);return}
    if(nearby<0)return message('靠近屋門或點小地圖')
    found=0
    room=nearby;bg=terrainCache(i,room);x=180;y=166
   }else if(y>174){
    ;[x,y]=places[room];y+=20;room=-1;bg=field
   }else if(room>0&&!(d.stamps[i]&(1<<room))&&found<room){
    const [a,b]=rune(i,room,found)
    if(Math.hypot(x-a,y-b)>20)goal=[a,b]
    else{found++;chime([330+found*110]);message(relics[i]+'碎片 '+found+'/'+room)}
   }else if(Math.hypot(x-180,y-94)<32){
    if(mark(d,i,room)){
     if(!commitVoyage()){d.stamps[i]^=1<<room;return message('儲存失敗，請回港檢查')}
     chime([660,880,990]);message('取得'+relics[i]+'印　'+count(d.stamps[i])+' / 5')
    }else if(d.stamps[i]===31){
     dlg.close();panel(Arch.islands[i]+'的來信',notes[i],[['下一座島',map],['回到島上',()=>walk(i,returnToSea)]])
    }else message('這枚印章已收入手冊')
   }else goal=[180,105]
  }
  // Original sixteen-beat phrases, one score for each port. A dot is a rest.
  const song=[
   '02475420.2479754','0.357.53875310..','0479b740257420..','497540.2479c975.',
   '579c97.57542.024','0.730.5320310...','25a9752.457972..','077a97525472.0..',
   '372.057a875320..','0.7.c.b.97.4.20.','4b97.42.7cbe974.','0.425.794.27520.'
  ][i]
  function play(ms){
   if(!soundOn||!arch.journey.volume||document.hidden||ms<beat||!window.AudioContext||(!d.music&&!d.surf))return
   beat=ms+460+(i%4)*50
   const tone=parseInt(song[step%song.length],16)
   if(d.music&&Number.isFinite(tone))chime([220*2**((tone+Letters.season()+i%3)/12)])
   if(d.surf&&step%8===0){
    audio??=new AudioContext()
    const buf=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),arr=buf.getChannelData(0)
    for(let j=1;j<arr.length;j++)arr[j]=arr[j-1]*.96+(Math.random()-.5)*.03*arch.journey.volume*sin(Math.PI*j/arr.length)
    const source=audio.createBufferSource()
    source.buffer=buf;source.connect(audio.destination);source.start()
   }
   step++
  }
  // North, east, west and south pedestals rotate between islands.
  function rune(island,k,n){
   return [[130,80],[269,122],[180,155],[91,122]][(island+k+n*(island%2?3:1))%4]
  }
  function render(ms){
   if(!dlg.open)return
   raf=requestAnimationFrame(render)
   if(d.low&&ms-last<32)return
   const dt=Math.min(.05,(ms-last)/1000);last=ms
   play(ms)
   const h=innerHeight>innerWidth?410:270,w=Math.round(h*innerWidth/innerHeight)
   if(view.height!==h||view.width!==w){view.height=h;view.width=w}
   const key=(a,b)=>Number(held.has(a)||held.has(b))
   let dx=ax+key('d','arrowright')-key('a','arrowleft'),dy=ay+key('s','arrowdown')-key('w','arrowup')
   if(goal){
    dx=goal[0]-x;dy=goal[1]-y
    if(Math.hypot(dx,dy)<5){goal=goal[2]||null;dx=dy=0}
   }
   const speed=dt*150/Math.max(1,Math.hypot(dx,dy)),ok=(a,b)=>room<0?canWalk(i,a,b):a>=60&&a<=300&&b>=68&&b<=195
   if(ok(x+dx*speed,y))x+=dx*speed
   if(ok(x,y+dy*speed))y+=dy*speed
   nearby=places.findIndex(([a,b])=>Math.hypot(x-a,y-b)<40)
   contact=room<0&&cast.find(({a,b})=>Math.hypot(x-a,y-b)<20)
   const shard=room>0&&!(d.stamps[i]&(1<<room))&&found<room?rune(i,room,found):null
   const label=contact?'拜訪'+contact.name:room<0?nearby<0?'尋找屋門':'進入'+districts[i][nearby]:y>174?'走出房間':shard?Math.hypot(x-shard[0],y-shard[1])>20?'尋找碎片':'拾起'+relics[i]:Math.hypot(x-180,y-94)<32?d.stamps[i]===31?'讀島信':'蓋印':'走向印台'
   if(service.hidden!==(room<0))service.hidden=room<0
   if(room>=0&&service.textContent!==rooms[room][0])service.textContent=rooms[room][0]
   if(act.textContent!==label)act.textContent=label
   const caption=ms<until?notice:contact?contact.where:(room<0?Arch.islands[i]:districts[i][room])+'　'+count(d.stamps[i])+'/5'
   if(out.textContent!==caption)out.textContent=caption
   ox=Math.round(x-w/2);oy=Math.round(y-h/2)
   const original=c
   try{
    c=view.getContext('2d')
    box(0,0,w,h,room<0?'#217e9c':ink)
    c.drawImage(bg,-ox,-oy)
    if(room>=0){
     if(shard){
      const u=shard[0]-ox,v=shard[1]-oy
      oval(u,v,13,5,'#f6ce77');oval(u,v,10,3,ink)
      for(let j=-6;j<=6;j++)box(u-6+Math.abs(j),v-11+j,13-2*Math.abs(j),1,j<0?'#fcffeb':'#71f3d1')
     }
     box(157-ox,74-oy,46,22,wood);box(159-ox,75-oy,42,16,'#f4af62')
     oval(180-ox,82-oy,7,6,'#c13d31');box(178-ox,71-oy,5,11,cream)
     c.fillStyle=cream;c.font='bold 11px sans-serif';c.fillText('↓ 出口',164-ox,201-oy)
    }else{
     for(const {a,b,id,name} of cast){
      const u=a-ox,v=b-oy
      person(u,v,id%3,steady.matches?0:Math.round(sin(ms/340+id)))
      box(u-17,v-39,34,12,ink)
      c.font='bold 9px sans-serif';c.fillStyle=cream;c.textAlign='center'
      c.fillText(name,u,v-30)
     }
     for(const [j,[a,b]] of places.entries()){
      const u=a-ox,v=b-oy-61
      box(u-36,v-10,72,14,ink)
      c.font='bold 10px sans-serif';c.fillStyle=cream;c.textAlign='center'
      c.fillText((d.stamps[i]&(1<<j)?'✓ ':'')+districts[i][j],u,v)
     }
    }
    if(room<0&&arch.kin.travel.at(-1)?.[0]===i&&arch.kin.travel.at(-1)[1]===s.day)
     person(x-ox+19,y-oy+3,arch.kin.partner%3,dx||dy?Math.round(sin(ms/48)):0)
    person(x-ox,y-oy,3,dx||dy?Math.round(sin(ms/48)):0)
    if(room<0){
     if(arch.reef.pet>=0){
      const u=x-ox-17,v=y-oy
      oval(u,v-4,6,5,ink);oval(u,v-5,5,4,Reef.palette[arch.reef.pet%10])
      box(u-3,v-6,1,2,ink);box(u+2,v-6,1,2,ink);box(u-1,v-3,2,1,cream)
     }
     box(0,0,w,h,light(s)[1])
     weather(ms/1000)
     box(w-101,45,92,53,ink);c.drawImage(field,w-100,46,90,51)
     places.forEach(([a,b],j)=>box(w-102+a/16,44+b/16,5,5,d.stamps[i]&(1<<j)?'#146057':cream))
     oval(w-100+x/16,46+y/16,2,2,'#ef4336')
    }
   }finally{c=original}
  }
  render(performance.now())
 }
 return {start,valid,mark,open,walk,weather,canWalk,points,trail,biomes,light}
})()
if(typeof module!=='undefined')module.exports=Almanac
