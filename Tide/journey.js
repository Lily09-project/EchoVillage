'use strict'
const Journey=(()=>{
 const int=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 const start=()=>({floor:0,ore:0,fish:0,lastCast:0,today:0,sails:0,charted:0,relics:0,log:[],coat:0,hat:0,
  name:'郵差',birthday:1,volume:2,zoom:1,flip:false,contrast:false})
 const keys=Object.keys(start())
 const bits=n=>n.toString(2).split('1').length-1
 function valid(d,day=1e9){
  return !!d&&Object.keys(d).length===keys.length&&keys.every(k=>Object.hasOwn(d,k))&&
   int(d.floor,200)&&int(d.ore,d.floor*3)&&int(d.fish,1e9)&&int(d.lastCast,day)&&int(d.today,6)&&d.today<=d.fish&&
   Boolean(d.lastCast)===Boolean(d.today)&&d.fish<=Math.max(0,d.lastCast-1)*6+d.today&&int(d.sails,4)&&
   d.ore+3*d.sails*(d.sails+1)/2===3*d.floor&&int(d.charted,4095)&&int(d.relics,4095)&&
   !(d.relics&~d.charted)&&Array.isArray(d.log)&&d.log.length===bits(d.relics)&&
   d.log.every((r,j)=>Array.isArray(r)&&r.length===3&&int(r[0],11)&&(d.relics&1<<r[0])&&
    int(r[1],1)&&int(r[2],day)&&r[2]>0&&(!j||r[2]>=d.log[j-1][2]))&&
   new Set(d.log.map(r=>r[0])).size===d.log.length&&int(d.coat,7)&&int(d.hat,3)&&
   typeof d.name==='string'&&/^[\p{L}\p{N}·]{1,12}$/u.test(d.name)&&int(d.birthday,112)&&d.birthday>0&&
   int(d.volume,3)&&[1,1.25,1.5].includes(d.zoom)&&typeof d.flip==='boolean'&&typeof d.contrast==='boolean'
 }
 function apply(data,op,n,day){
  if(!valid(data,day))return null
  const d=structuredClone(data)
  switch(op){
   case 'mine':
    if(n!==d.floor+1)return null
    d.floor++;d.ore+=3;break
   case 'rig':
    d.ore-=3*++d.sails;break
   case 'catch': d.fish++;d.today=d.lastCast===day?d.today+1:1;d.lastCast=day;break
   case 'chart':
    if(!int(n,11)||d.charted&1<<n)return null
    d.charted|=1<<n;break
   case 'relic':
    if(!Array.isArray(n)||!int(n[0],11)||!int(n[1],1)||d.relics&1<<n[0])return null
    d.relics|=1<<n[0];d.log.push([...n,day]);break
   case 'style':
    if(!n||Object.keys(n).some(k=>!['name','birthday','hat','coat','zoom','contrast','flip','volume'].includes(k)))return null
    Object.assign(d,n);break
   default:return null
  }
  return valid(d,day)?d:null
 }
 const sites=[[320,340],[835,185],[1350,250],[1880,185],[2400,350],[2630,850],
  [2180,1310],[1610,1280],[1060,1370],[370,1190],[830,780],[1660,770]]
 const paint=['#1c887f','#c54242','#2c559c','#4c3b5a','#e19f2d','#ca6382','#75a44a','#885340']
 const hues=['#78bb67','#63869b','#498163','#49c9bc','#c8d25a','#768095',
  '#ede7d4','#c95938','#cc8c38','#525998','#9cc4df','#aa7392']
 const titles='春潮瓶 霧中羅盤 木紋地契 珊瑚卵 風向箋 銅鐘舌 鹽晶模型 失物清冊 琥珀葉 鯨歌譜 極光底片 無名印'.split(' ')
 const chapters=[
  '潮瓶裡的紙條說，寄信人每年春天都會回到同一棵樹下。',
  '指針從不向北，卻總是指著霧裡最後一盞燈。',
  '樹皮上的契約曾允諾，林子留給每個願意補種的人。',
  '這枚小生命在白化的礁石下等了一個冬天。',
  '紙鳶上寫著一條新航線，末尾的名字被雨水沖淡。',
  '鐘舌上刻著水位。最深的刻度旁，是一隻很小的手印。',
  '鹽工把故鄉的街道雕在晶體裡，連窗台的貓都在。',
  '每件未領的包裹旁邊，都多了一個替它付清運費的人。',
  '葉子封住了一枚種子，細看還有一道綠色的芽。',
  '曲譜的休止符長得奇怪，原來那是留給幼鯨的回答。',
  '雪地裡有兩行足跡。同行的人從未出現在照片上。',
  '印面是十二島拼成的圓。最中央那一格，剛好放得下你的名字。'
 ]
 const choice=['交給島民','送進展館']
 function transact(op,n){
  const old=arch.journey,next=apply(old,op,n,s.day)
  if(!next)return false
  const coins=arch.home.coins
  const reward=op==='relic'?12:op==='catch'?3+next.log.filter(r=>r[1]).length:0
  if(coins+reward>1e12)return false
  arch.home.coins+=reward;arch.journey=next
  if(commitVoyage())return true
  arch.journey=old;arch.home.coins=coins;return false
 }
 function book(){
  const d=arch.journey
  panel('燈下航記　'+d.log.length+' / 12',
   (d.log.map(([i,k,day])=>'第 '+day+' 天 · '+Arch.islands[i]+' · '+titles[i]+' → '+choice[k]+'\n'+chapters[i]).join('\n\n')||'靠近島嶼測繪，再下潛尋找發光的寶物。')+
   (d.log.length===12?'\n\n'+(d.log.filter(r=>r[1]).length>6?'館長替十二封回信留了一整面牆。':'十二座碼頭同時升起了你的旗幟。'):''),
   [['返回航記',open]])
 }
 function tailor(msg=''){
  const d=arch.journey
  // The older coat and hat buttons also recolour an outfit from the fitting room.
  const recolour=(label,key,value)=>[label,()=>{
   const old=arch.wardrobe
   if(old.wear){
    const wear=old.wear.slice()
    if(key==='coat')wear[3]=value;else{wear[0]=0;wear[1]=[4,2,1,13][value]}
    arch.wardrobe={...old,wear}
   }
   const ok=transact('style',{[key]:value})
   if(!ok){arch.wardrobe=old;refresh()}
   tailor(ok?'':'無法保存設定')
  }]
  const change=(label,key,value)=>[label,()=>tailor(transact('style',{[key]:value})?'':'無法保存設定')]
  panel('旅人衣櫥',msg||'名字可用 1–12 個文字或數字。生日介於第 1 至 112 天。',[
   ['進試衣間',Wardrobe.open],
   ['保存身分',()=>tailor(transact('style',{name:name.value.trim(),birthday:Number(bday.value)})?'已保存':'請核對姓名、生日與儲存空間')],
   recolour('外套 '+(d.coat+1)+'/8','coat',(d.coat+1)%8),recolour('帽飾 '+(d.hat+1)+'/4','hat',(d.hat+1)%4),
   change('鏡頭 '+d.zoom+'×','zoom',d.zoom===1.5?1:d.zoom+.25),
   ['聲音',Sound.open],
   change('左右手互換','flip',!d.flip),change('高對比 '+(d.contrast?'開':'關'),'contrast',!d.contrast),['返回航記',open]])
  const name=document.createElement('input'),bday=document.createElement('input')
  name.value=d.name;name.maxLength=12;name.setAttribute('aria-label','旅人姓名')
  bday.type='number';bday.min=1;bday.max=112;bday.value=d.birthday;bday.setAttribute('aria-label','生日')
  $('body').append(document.createElement('br'),name,bday)
 }
 function open(msg=''){
  const d=arch.journey
  panel('群島航記　·　'+d.name,(msg||'迎風航行，靠近島嶼測繪。下潛尋寶，或到礦坑挖取改帆用的晶石。')+
   '\n航圖 '+bits(d.charted)+'/12　漁獲 '+d.fish+'　晶石 '+d.ore+'　船帆 '+d.sails+'/4'+
   ((s.day-1)%112+1===d.birthday?'\n今天是你的生日，生日快樂！':''),[
    ['揚帆出海',()=>sail(Math.max(0,arch.story.port))],['五卷島信 · '+arch.story.page+'/30',Story.open],['礦坑 · '+d.floor+'/200',()=>mine()],
    ['燈下航記',book],['小島札記 · '+Isles.found(arch.isles)+'/24',Isles.book],['港邊見聞',Happenings.book],['地層拓本',archive],['旅人衣櫥',()=>tailor()],
    ...(d.sails<4?[['改帆 · '+(d.sails+1)*3+' 晶石',()=>open(transact('rig')?'迎風速度提高了。':'晶石不足或無法保存。')]]:[]),
    ['群島鄰居',Kin.open],['果園與牧場',Orchard.open],['雙園食堂',()=>Galley.open()],['群島博物館',Gallery.open],['築屋工房',Estate.open],['節慶遊藝',Fair.open],['港邊商會',Village.open],['農園與別館',Fields.open],['回聲港漫遊',()=>Almanac.walk(0)]])
  $('shade').querySelector('article').dataset.mode='life'
 }
 // Each mine has a guaranteed winding path, a branch and three ordered crystals.
 function cave(level){
  if(!int(level-1,199))return null
  const cells=new Set(),gems=[]
  let y=4,seed=level*197
  const pick=()=>{seed=seed*16807%2147483647;return seed%7+1}
  for(let x=1;x<14;x+=2){
   const next=x===13?4:pick()
   for(let j=Math.min(y,next);j<=Math.max(y,next);j++)cells.add(j*15+x)
   if(x<13)cells.add(next*15+x+1)
   if(x%4===3)gems.push(next*15+x)
   if(x<13)cells.add(pick()*15+x)
   y=next
  }
  // Connect every pocket to its column.
  for(let x=1;x<=13;x+=2){
   const ys=[...cells].filter(n=>n%15===x).map(n=>Math.floor(n/15))
   for(let j=Math.min(...ys);j<=Math.max(...ys);j++)cells.add(j*15+x)
  }
  const switches=[...cells].filter(n=>!gems.includes(n)&&n!==61&&n!==73)
  const seal=level>100?switches[level%switches.length]:null
  return {cells,gems,seal}
 }
 function unlocked(level,taken,activated){
  return taken===3&&(level<=100||activated)
 }
 // Every twentieth lift is a buried relay. Its three stone drums restore a route.
 const strata=[
  ['潮汐石','淹水的候船室','石椅下藏著渡船時刻表。最早一班往山裡開。'],
  ['蜜蠟晶','松根庫房','樹根裹住了郵袋，封口的蠟上還能看見一片松針。'],
  ['紫雲母','聽風井','井口的長管把島上的風聲送到這裡，礦工靠它辨認風暴。'],
  ['海螢砂','無窗學堂','黑板上畫著星座。孩子們把會發光的砂粒嵌進北斗。'],
  ['沉鐘銅','水下鐘房','鐘壁內刻著一句話，聽到第三響，就跟著郵差走。'],
  ['冰紋銀','雪線診所','一排玻璃瓶裡封著雪水。藥架後方的地圖上多了一條隧道。'],
  ['孔雀岩','雙橋市集','兩座吊橋之間掛著秤盤，從前居民用它往返傳送食物。'],
  ['琥珀金','避難燈室','斷電那晚，每戶都捐了一滴燈油。牆上還留著一百道刻痕。'],
  ['星屑鐵','倒影觀測臺','水面映出十一盞星燈。第十二盞的燈座留給最後一班船。'],
  ['晨曦晶','初代郵局','最後那艘船沒有失蹤。它把全村人送到山下，船桅成了今天的燈塔。']
 ]
 function relay(level){
  if(!int(level,200)||!level||level%20)return null
  const n=level/20-1
  const [stone,room,note]=strata[n]
  const target=[n%3,Math.floor(n/3)%3,(n*2+Math.floor(n/3)+Math.floor(n/9)+1)%3]
  const drums=target.map((v,i)=>(v+1+(n+i)%2)%3)
  return {stone,room,note,target,drums}
 }
 function archive(){
  const count=Math.floor(arch.journey.floor/20)
  panel('地層拓本　'+count+'/10','每二十層有一處地下遺跡。接通石鼓後留下礦脈和壁文的拓本。',[
   ...strata.slice(0,count).map(([stone,room,note],i)=>['B'+(i+1)*20+'　'+stone,()=>panel(room,note,[['翻閱拓本',archive]])]),
   ['返回航記',()=>open()]])
 }
 function restoreRelay(site,finish){
  const glyphs=['山','月','潮']
  const label=xs=>xs.map(i=>glyphs[i]).join('　')
  function draw(warning=''){
   panel(site.room+'　·　'+site.stone+'礦脈','沿著壁畫依序對齊三面石鼓。每轉一格按山、月、潮循環。\n壁畫　'+label(site.target)+'\n石鼓　'+label(site.drums)+warning,[
    ...site.drums.map((v,i)=>['轉動'+['左','中','右'][i]+'鼓　'+glyphs[v],()=>{
     site.drums[i]=(v+1)%3
     chime([262,330,392].slice(i,i+1))
     draw()
    }]),
    ['接通升降梯',()=>site.drums.every((v,i)=>v===site.target[i])?finish():draw('\n仍有石鼓未對齊。')],
    ['安全撤離',()=>open()]])
  }
  draw()
 }
 function mine(msg=''){
  const level=arch.journey.floor+1
  if(level>200)return open('兩百層礦脈已修復，山神在洞口留下了一盞長明燈。')
  const {cells,gems,seal}=cave(level),site=relay(level)
  let pos=61,taken=0,activated=false
  panel('晶燈坑道　B'+level+(site?'　'+site.stone+'礦脈':''),(seal?'踏上 ◆ 啟動石印，':'')+'依序點亮三顆水晶，再走到金色升降梯。點相鄰格或用方向鍵。'+msg,[['安全撤離',open]],'')
  const grid=document.createElement('div')
  grid.className='cave'
  const colors=['#284359','#464268','#105864','#803d3c','#32615a']
  grid.style.backgroundColor=colors[Math.floor((level-1)/20)%colors.length]
  $('body').append(grid)
  function finish(){
   if(!transact('mine',level))return mine('　保存失敗，請重試。')
   open('第 '+level+' 層完成，獲得 3 顆晶石。'+(site?'\n已拓印'+site.stone+'。'+site.note:''))
  }
  function move(n){
   if(!grid.isConnected||!cells.has(n)||![1,15].includes(Math.abs(n-pos)))return
   pos=n
   if(gems[taken]===pos){taken++;chime([440+110*taken])}
   if(pos===seal&&!activated){activated=true;chime([262,392,523])}
   if(pos===73&&unlocked(level,taken,activated)){
    return site?restoreRelay(site,finish):finish()
   }
   draw()
  }
  function draw(){
   for(const [n,b] of [...grid.children].entries()){
    const j=gems.indexOf(n)
    b.textContent=n===pos?'●':n===73?'▣':n===seal?(activated?'✓':'◆'):j>=taken?String(j+1):''
    b.dataset.cell=n===pos?'player':n===73?'lift':n===seal&&!activated?'gem':j===taken?'gem':cells.has(n)?'path':'rock'
   }
  }
  for(let j=0;j<135;j++){
   const b=document.createElement('button')
   b.tabIndex=-1;b.disabled=!cells.has(j);b.setAttribute('aria-label','坑道 '+j)
   b.onclick=()=>move(j);grid.append(b)
  }
  grid.tabIndex=0;grid.onkeydown=e=>{
   const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-15,ArrowDown:15}[e.key]
   if(delta){e.preventDefault();move(pos+delta)}
  }
  draw();grid.focus()
 }
 function sail(from,spot=null){
  const dialog=document.createElement('dialog')
  dialog.id='ocean'
  dialog.innerHTML='<canvas aria-label="海上航行"></canvas><nav><button>返航</button><output></output><button>海圖</button></nav><aside><button>測繪</button><button>下潛</button><button>收線</button></aside>'
  if(arch.journey.flip)dialog.className='left'
  document.body.append(dialog);dialog.showModal();Motion.iris()
  const view=dialog.querySelector('canvas'),ctx=view.getContext('2d'),out=dialog.querySelector('output')
  const [exit,map,chart,dive,fish]=dialog.querySelectorAll('button')
  const islet=()=>under?-1:Isles.list.findIndex(r=>Math.hypot(x-r[1],y-r[2])<66)
  let x=spot?.[0]??sites[from][0],y=spot?.[1]??sites[from][1]+92,tx=x,ty=y,u=0,v=0,angle=0,at=from,under=false
  let air=45,frame,last=performance.now(),notice='',until=0,target=-1,ended=false
  const held=new Set(),d=arch.journey
  const box=(a,b,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(a),Math.round(b),w,h)}
  function oval(a,b,w,h,col){
   for(let j=-h;j<=h;j++){
    const r=Math.round(w*Math.sqrt(1-j*j/(h*h)))
    box(a-r,b+j,r*2+1,1,col)
   }
  }
  const dist=(a,b)=>Math.hypot(x-a,y-b)
  const tell=t=>{notice=t;until=performance.now()+2100}
  function end(){
   ended=true;cancelAnimationFrame(frame);dialog.close();dialog.remove()
   window.removeEventListener('blur',clear)
  }
  const clear=()=>{held.clear();tx=x;ty=y}
  window.addEventListener('blur',clear)
  // Leaving the water from the map puts the traveller back on the pier.
  exit.onclick=()=>{
   end()
   if(!Harbor.active)return open()
   Harbor.dock();toast('船靠岸了，歡迎回到回聲港。')
  }
  dialog.oncancel=e=>{e.preventDefault();exit.click()}
  map.onclick=()=>{
   end()
   panel('航海圖','由已測繪的港口出發。海上小圖的紅點是船的位置。',sites.flatMap((_,i)=>i&&!(arch.journey.charted&1<<i)?[]:[[Arch.islands[i],()=>sail(i)]]))
  }
  dialog.onkeydown=e=>{
   const k=e.key.toLowerCase()
   if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
    e.preventDefault();held.add(k);target=-1
   }
   if(!e.repeat&&k==='e')chart.click()
  }
  dialog.onkeyup=e=>held.delete(e.key.toLowerCase())
  function aim(e){
   const a=e.clientX*view.width/innerWidth,b=e.clientY*view.height/innerHeight
   if(!under&&a>=view.width-108&&b>=43&&b<=100){
    const i=sites.map(([m,n],k)=>[Math.hypot((a-view.width+108)*27-m,(b-43)*30-n),k]).sort((l,r)=>l[0]-r[0])[0][1]
    tx=sites[i][0];ty=sites[i][1]+90;target=i;return
   }
   tx=x+a-view.width/2;ty=y+b-view.height/2;target=-1
  }
  view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);aim(e)}
  view.onpointermove=e=>{if(view.hasPointerCapture(e.pointerId))aim(e)}
  const treasure=()=>[sites[at][0],sites[at][1]+50]
  const school=t=>[sites[at][0]+64*Math.sin(t*.94),sites[at][1]+93+22*Math.cos(t*.78)]
  fish.onclick=()=>{
   if(dist(...school(performance.now()/1000))>30)return tell('靠近金色魚群再收線')
   if(arch.journey.lastCast===s.day&&arch.journey.today>=6)return tell('今日已捕六尾，明天再來')
   if(performance.now()<cool)return tell('等待魚群聚集')
   if(transact('catch')){cool=performance.now()+4500;chime();tell('捕獲銀梭魚，已領取漁獲津貼')}
   else tell('無法儲存或錢包已滿')
  }
  let cool=0
  dive.onclick=()=>{
   if(!under&&(!(arch.journey.charted&1<<at)||dist(...sites[at])>155))return tell('靠近島嶼並先測繪')
   under=!under;air=45;clear();target=-1
   if(!under){x=tx=sites[at][0];y=ty=sites[at][1]+92}
   dive.textContent=under?'上浮':'下潛'
   tell(under?'向發光寶箱移動，靠近後打撈':'已回到船上')
  }
  chart.onclick=()=>{
   const near=islet()
   if(near>=0){const back=[Isles.list[near][1],Isles.list[near][2]+62];end();return Isles.visit(near,()=>sail(at,back))}
   if(under){
    if(dist(...treasure())>24)return tell('請靠近發光寶箱')
    if(arch.journey.relics&1<<at)return tell('此處已調查')
    end()
    panel(titles[at],chapters[at]+'\n交給島民能提高航速，送展能增加每次捕魚的收入。',choice.map((label,k)=>[label,()=>{
     if(!transact('relic',[at,k]))return open('保存失敗，寶物仍在原處。')
     chime();open('已記入燈下航記，獲得 12 貝。')
    }]).concat([['稍後決定',()=>sail(at)]]),'')
   }else if(dist(...sites[at])>155)tell('請靠近島嶼')
   else if(!(arch.journey.charted&1<<at))tell(transact('chart',at)?'已繪製航線，現在可以下潛':'未能保存')
   else{
    end()
    if(at===0||Arch.has(arch,at))Almanac.walk(at,()=>sail(at))
    else if(Arch.can(arch,at))Letters.port(at)
    else open('這座島尚未開放登岸。請先在群島航圖完成前置航程。')
   }
  }
  function art(a,b,k){
   oval(a,b,100,59,'#4ec6c9');oval(a,b,91,52,'#9eebe0')
   oval(a,b,82,45,'#ffefb5');oval(a,b,77,42,'#e5ad64')
   oval(a,b-5,74,40,hues[k])
   for(let j=0;j<19;j++){
    const m=a+(j*57+k*23)%103-51,n=b+(j*27+k*31)%42-21
    box(m,n,3,2,'#fff0a572')
    if(j%3)continue
    box(m-2,n-12,5,16,'#713e39')
    if(k%3===0){
     for(let q=0;q<17;q++)box(m-q/2,n-24+q,q+1,2,q<4?'#ffe8a0':'#1b6360')
    }else{
     oval(m,n-16,9,9,'#214962');oval(m,n-18,8,8,k%2?'#5d914e':'#be6239')
     oval(m-3,n-22,4,3,'#ffe66c')
    }
   }
   // Silhouettes for the timber docks, signal towers, windmills and observatories.
   const m=a+39,n=b+11
   oval(m,n,16,5,'#2348526b')
   if(k%4===0){
    for(let j=0;j<34;j++){
     const width=5+Math.floor(j/10)
     box(m-width-1,n-34+j,width*2+2,1,'#523849')
     box(m-width,n-34+j,width*2,1,j%15<8?'#fff0bd':'#df5742')
    }
    box(m-10,n-37,20,4,'#393453');box(m-6,n-47,12,11,'#55364a')
    box(m-5,n-46,10,8,'#ffde70');box(m,n-47,1,11,'#824638')
    for(let j=0;j<8;j++)box(m-j,n-55+j,2*j+1,1,'#92394c')
   }else if(k%4===1){
    for(let j=-1;j<2;j++){
     const z=m+j*10
     box(z-3,n-23+j*3,7,24-j*3,'#544851')
     box(z-2,n-22+j*3,4,22-j*3,'#f1c493')
     box(z-4,n-25+j*3,9,4,'#f7e3bd')
    }
   }else if(k%4===2){
    box(m-9,n-22,18,22,'#ffe3a0')
    for(let j=-14;j<=14;j++){
     box(m+j,n-20+j,2,2,'#ffefa9')
     box(m+j,n-20-j,2,2,'#d9994b')
    }
    oval(m,n-20,3,3,'#80352a')
   }else{
    oval(m,n-15,14,15,'#423c67');oval(m-2,n-17,11,12,'#8d8abc')
    box(m-15,n-16,30,17,'#e9b46f');box(m-4,n-14,8,14,'#57384c')
    for(let j=0;j<10;j++)box(m+j,n-26-j,4,4,'#ffe290')
   }
   box(a-6,b+26,13,25,'#593948')
   for(let j=0;j<6;j++)box(a-5,b+27+4*j,11,3,'#dd9458')
   box(a-14,b-13,29,28,'#423046');box(a-12,b-12,25,25,'#ffdf91')
   for(let j=0;j<14;j++)box(a-10-j/2,b-25+j,j+21,2,j%4?'#c95040':'#f78846')
   box(a-4,b+2,8,11,'#743e37')
   for(const sign of [-1,1]){
    box(a+sign*8-3,b-5,6,9,'#643a43');box(a+sign*8-2,b-4,4,6,'#fff6bf')
   }
   for(let z=0;z<4;z++)box(a-11,b-23+z*3,23,1,'#ffe3aa7a')
   if(arch.journey.charted&1<<k){
    box(a+19,b-28,2,37,'#452d44');box(a+21,b-27,13,8,'#f2e984')
   }
   ctx.fillStyle='#113445';ctx.font='bold 12px sans-serif';ctx.textAlign='center'
   box(a-31,b-49,62,17,'#10354e');ctx.fillStyle='#fff1bf';ctx.fillText(Arch.islands[k],a,b-36)
  }
  let nextPaint=0
  function draw(ms){
   if(ended)return
   frame=requestAnimationFrame(draw)
   if(document.hidden){last=ms;return}
   if(arch.almanac.low){
    if(ms+0.5<nextPaint)return
    // Carry fractional frame time across refreshes and discard missed slots.
    if(!nextPaint||ms-nextPaint>=1000/30)nextPaint=ms
    nextPaint+=1000/30
   }else nextPaint=0
   const dt=Math.min(.05,(ms-last)/1000),t=ms/1000
   last=ms
   const h=Math.round((innerWidth<innerHeight?480:300)/d.zoom),w=Math.round(h*innerWidth/innerHeight)
   if(view.width!==w||view.height!==h){view.width=w;view.height=h}
   const pressed=(a,b)=>Number(held.has(a)||held.has(b))
   let dx=tx-x,dy=ty-y
   if(held.size){
    dx=pressed('d','arrowright')-pressed('a','arrowleft')
    dy=pressed('s','arrowdown')-pressed('w','arrowup')
    tx=x;ty=y
   }
   const len=Math.hypot(dx,dy),speed=under?72:104+arch.journey.sails*24+arch.journey.log.filter(r=>!r[1]).length*3
   if(len&&(held.size||len>3)){
    angle=Math.atan2(dy,dx)
    const wind=under?0:Math.cos(angle-s.day)*14
    const scale=Math.min(speed+wind,held.size?Infinity:len*5)/len
    u=dx*scale;v=dy*scale
   }else u=v=0
   x=Math.min(2830,Math.max(40,x+dt*u));y=Math.min(1580,Math.max(40,y+dt*v))
   if(!under){
    for(let i=0;i<sites.length;i++)if(dist(...sites[i])<dist(...sites[at]))at=i
    const [a,b]=sites[at]
    if(((x-a)/84)**2+((y-b)/48)**2<1){
     const theta=Math.atan2((y-b)/48,(x-a)/84)
     x=a+85*Math.cos(theta);y=b+49*Math.sin(theta)
     if(target>=0){tx=a+(tx<a?-112:112);ty=b+100;target=-1}
    }
   }else if((arch.reef.limit&&(air-=dt)<=0)||dist(...sites[at])>220)dive.click()
   const ox=w/2-x,oy=h/2-y
   box(0,0,w,h,under?'#0c4964':'#156f92')
   for(let j=0;j<13;j++){
    const wx=(j*193+ox*.22)%(w+150),wy=(j*77+oy*.22)%(h+90)
    oval(wx,wy,58,18,under?'#21748552':'#39a8ae4c')
   }
   for(let j=0;j<260;j++){
    const a=((j*83+ox+(steady.matches?0:t*2))%w+w)%w,b=((j*137+oy)%h+h)%h
    box(a,b,j%7+1,1,j%4?'#a4efed4a':'#a4efedac')
   }
   if(!under){
    for(let k=0;k<12;k++){
     const a=sites[k][0]+ox,b=sites[k][1]+oy
     if(a>-102&&a<w+102&&b>-62&&b<h+65)art(a,b,k)
    }
    ctx.font='bold 10px sans-serif';ctx.textAlign='center'
    Isles.list.forEach(([name,m,n],k)=>{
     const a=m+ox,b=n+oy
     if(a<-50||a>w+50||b<-40||b>h+40)return
     Isles.draw(box,oval,a,b,k,arch.isles.picks[k]>=0)
     ctx.fillStyle='#fff1bf';ctx.fillText(name,a,b-38)
    })
    const a=w/2,b=h/2
    oval(a,b+6,22,6,'#103455');oval(a,b+3,20,5,'#a95638')
    box(a-19,b-1,39,3,'#ffcf7a');box(a-1,b-30,2,29,'#6b4037')
    for(let j=0;j<21;j++)box(a+1,b-26+j,j*.82+1,1,j%7?'#fff4ca':'#ffc778')
    box(a+1,b-31,11,5,'#fa6042');box(a-10,b-6,6,7,Wardrobe.tint())
   }else{
    for(let j=0;j<28;j++){
     const a=sites[at][0]+ox+((j*73)%360)-180,b=sites[at][1]+oy+(j*131)%300-105
     for(let k=-2;k<=2;k++){
      const height=8+(j+k*2)**2%15
      box(a+k*4,b-height,3,height,j%2?'#f07a68':'#2ca68d')
      oval(a+k*4,b-height,2,2,'#f7ca89')
     }
    }
    if(!(arch.journey.relics&1<<at)){
     const [a,b]=treasure()
     oval(a+ox,b+oy,18,16,'#fff79d4d');box(a+ox-9,b+oy-6,19,13,'#ffa53e')
     box(a+ox-9,b+oy-1,19,3,'#964433');box(a+ox-2,b+oy-3,5,6,'#fff3a6')
    }
    oval(w/2,h/2,8,6,Wardrobe.tint());oval(w/2+6,h/2-3,5,5,'#ffe6ab')
    box(w/2+6,h/2-6,6,4,'#2aaabc')
    for(let j=0;j<6;j++)oval(w/2+10+Math.sin(j+t)*3,h/2-8-(t*10+j*5)%30,1,1,'#b4f9ff')
   }
   const [a,b]=school(t)
   if(ms>=cool)for(let j=0;j<4;j++){
    const m=a+ox+Math.sin(j+t)*7,n=b+oy+5*j
    oval(m,n,5,2,'#ffda62');box(m-6,n-2,2,5,'#ff883e');box(m+3,n,1,1,'#2f3643')
   }
   if(!under){
    box(w-109,42,108,58,'#0b3648df')
    Isles.list.forEach(([,a,b],j)=>box(w-108+a/27,43+b/30,2,2,arch.isles.picks[j]>=0?'#fff1bf':'#ed8f6a'))
    sites.forEach(([a,b],j)=>oval(w-108+a/27,43+b/30,3,2,arch.journey.charted&1<<j?'#ffe385':'#75cdb7'))
    box(w-110+x/27,41+y/30,4,4,'#ff6041')
   }
   const close=islet(),label=close>=0?'登島':under?'打撈':arch.journey.charted&1<<at?'登岸':'測繪'
   if(chart.textContent!==label)chart.textContent=label
   const caption=under&&dist(...treasure())<24&&!(arch.journey.relics&1<<at)?'可打撈 · '+titles[at]:ms<until?notice:close>=0?Isles.names[close]+' · 可登島':Arch.islands[at]+(under?' · 氧 '+(arch.reef.limit?Math.ceil(air):'∞'):' · '+Math.round(dist(...sites[at]))+' m')
   if(out.textContent!==caption)out.textContent=caption
  }
  tell('點海面或方向鍵移動，靠近島嶼測繪')
  frame=requestAnimationFrame(draw)
 }
 return {paint,sites,start,valid,apply,cave,relay,open,sail,mine,unlocked,settings:()=>tailor()}
})()
if(typeof module!=='undefined')module.exports=Journey
