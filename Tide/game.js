'use strict'
const $=id=>document.getElementById(id)

let s=Tide.start(),persistent=true,locked=false

function statusMessage(text){
 $('status').textContent=text
 $('status').hidden=!text
}
loadVoyage()
let soundOn=!Controls.data.mute
function chime(notes=[523,659,784]){
 Sound.chime(notes)
}
const names=['小禾','阿湊','桑婆婆'],things=['金麥','銀魚','松木']
const requests=[
 '小時候，阿姊總把麥穗編成小船。風一吹，小船就沿著田埂跑。想幫我編一盞船燈嗎？',
 '那年出海，阿爸說只要看見一點火光，就知道家在哪裡。帶兩條銀魚來吧，我用魚油做燈。',
 '以前孩子們在我門前等故事。如今他們都長大了。要不要一起刻盞木燈，讓大夥再聚一次？'
]
const memories=[
 ['你留下的麥船在田裡搖。阿姊回來，一定認得那條路。','你讓麥船下了水。我把阿姊的小名寫在船底了。'],
 ['你說岸上也得有人等。我決定今晚陪阿爸吃飯。','聽你的，我把魚油燈繫在浮標上。海霧裡也看得見。'],
 ['照你的意思，燈掛在老樹上。孩子們已經搬好小板凳了。','你挑了海。我把第一個故事刻在木燈上，讓它去找遠方的孩子。']
]
const p={x:235,y:147,move:false},keys=new Set()
const sites=[[160,178],[51,142],[363,185],[145,88],[352,87],[201,110],[111,150],[294,146],[237,76]]
let path=[],target=-1,timer,casting=false,reel=0,clock=0
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function near(pos,hit=false){
 let best=hit?30:24,id=-1
 sites.forEach(([x,y],i)=>{
  let d=distance(pos,[x,y])
  if(hit)d=Math.min(d,distance(pos,[x,y-(i===4?32:i===3?20:10)]))
  if(d<best){best=d;id=i}
 })
 return id
}
function walkable(x,y){
 if(x>=27&&x<100&&y>=133&&y<=148)return true
 return shore(x,y)<.98&&![[145,88,28],[237,76,26],[352,87,15]].some(([a,b,r])=>abs(a-x)<r&&y<b&&y>b-39)
}
// Search in four-pixel steps so a tap from across the island can go around buildings.
// The walkable terrain never changes on this island. Cache grid neighbors once.
const gridWidth=121,gridSize=gridWidth*69
let nearby4=null
const neighbors=()=>nearby4??=Array.from({length:gridSize},(_,k)=>{
 const x=k%gridWidth*4,y=Math.floor(k/gridWidth)*4
 const cells=[]
 if(walkable(x+4,y))cells.push(k+1)
 if(walkable(x,y+4))cells.push(k+gridWidth)
 if(walkable(x-4,y))cells.push(k-1)
 if(walkable(x,y-4))cells.push(k-gridWidth)
 return cells
})
const queue=new Uint16Array(gridSize),parent=new Int16Array(gridSize)
function route(x,y){
 const near=neighbors()
 const start=Math.round(p.x/4)+Math.round(p.y/4)*gridWidth
 parent.fill(-1)
 queue[0]=start;parent[start]=start
 let size=1,best=start,min=Infinity
 for(let k=0;k<size;k++){
  const u=queue[k],dx=u%gridWidth*4-x,dy=Math.floor(u/gridWidth)*4-y
  const d=Math.hypot(dx,dy)
  if(d<min){best=u;min=d}
  if(min<3)break
  for(const n of near[u]){
   if(parent[n]!==-1)continue
   parent[n]=u;queue[size++]=n
  }
 }
 const steps=[]
 for(let n=best;n!==start;n=parent[n])steps.push([n%gridWidth*4,Math.floor(n/gridWidth)*4])
 steps.push([start%gridWidth*4,Math.floor(start/gridWidth)*4])
 return steps
}
function toast(text){
 clearTimeout(timer);$('toast').textContent=text;$('toast').hidden=false
 timer=setTimeout(()=>$('toast').hidden=true,3200)
}
function closePanel(){
 $('chartView').hidden=true;$('chartView').replaceChildren()
 $('shade').querySelector('article').removeAttribute('data-mode')
 $('portrait').hidden=true
 $('voyage').hidden=true;$('shade').hidden=true;if(casting)Harbor.rest('fish');casting=false;$('fish').hidden=true;$('fish').className=''
}
// The last sixty things villagers said, kept on this device only.
let talks=[]
try{const old=JSON.parse(localStorage.getItem('echo.talk.'+slot));if(Array.isArray(old))talks=old.filter(r=>Array.isArray(r)&&r.length===3&&Number.isInteger(r[0])&&typeof r[1]==='string'&&typeof r[2]==='string').slice(-60)}catch{}
function listen(title,body){
 const name=title.split(/[　 ]/)[0],last=talks.at(-1)
 if(!names.includes(name)&&!['赤舟','送往風車的信','翌日的回信','濕信封','重新上路'].includes(title)&&!Tales.people.some(p=>p.name===name)&&!Kin.cast.some(p=>p[0]===name))return
 if(last?.[0]===s.day&&last[1]===name&&last[2]===body)return
 talks.push([s.day,name,body]);talks=talks.slice(-60)
 try{localStorage.setItem('echo.talk.'+slot,JSON.stringify(talks))}catch{}
}
function dialogue(){
 panel('對話紀錄',talks.slice().reverse().map(([day,who,text])=>'第 '+day+' 天 · '+who+'\n'+text).join('\n\n')||'還沒有和村民說過話。',[['潮燈手札',journal]])
}
// back is a label, or [label, action] when leaving should lead somewhere other than the village.
let retreat=closePanel
function panel(title,body,choices=[],back='返回'){
 const leave=Array.isArray(back)?back:null
 retreat=leave?()=>{closePanel();leave[1]()}:closePanel
 Harbor.halt();listen(title,body)
 keys.clear();path=[];target=-1;closePanel()
 $('toast').hidden=true;$('shade').hidden=false
 $('shade').querySelector('article').scrollTop=0
 $('title').textContent=title;$('body').textContent=body
 $('choices').replaceChildren()
 if(back)choices.push(leave??[back,closePanel])
 for(const [text,fn] of choices){
  const b=document.createElement('button');b.textContent=text
  b.onclick=()=>{closePanel();fn()};$('choices').appendChild(b)
 }
 $('choices').firstChild.focus({preventScroll:true})
}
// Shifts follow the player's day, so closing a tab never advances the village.
const shifts=[
 [[194,173],[98,132],[308,171]],
 [[201,110],[111,150],[294,146]],
 [[188,142],[259,155],[309,130]]
]
function shift(){
 return s.festival<0?1:s.energy>=5?0:s.energy>=2?1:2
}
function settle(){
 shifts[shift()].forEach(([x,y],i)=>{sites[5+i]=[x,y]})
}
function walkToWork(dt){
 if(s.festival<0||!$('shade').hidden)return
 shifts[shift()].forEach(([x,y],i)=>{
  const j=i+5,pos=sites[j],d=distance(pos,[x,y])
  pos[2]=0
  if(!d||target===j)return
  const fraction=Math.min(1,dt*55/d)
  pos[0]+=(x-pos[0])*fraction
  pos[1]+=(y-pos[1])*fraction
  pos[2]=Math.round(sin(clock*16))
  const label=$('tags').children[j]
  label.style.left=pos[0]/4.8+'%'
  label.style.top=(pos[1]-25)/2.7+'%'
 })
}
function villageTask(){
 const ready=names.findIndex((_,i)=>Tide.canBuild(s,i))
 if(ready>=0)return '找'+names[ready]+'動工'
 if(s.built.every(Boolean))return s.friends.every(v=>v===3)?'全村摯友 ♥':'拜訪朋友'
 if(s.friends.some((f,i)=>f&&!s.built[i]))return '查看建設材料'
 return s.bread?'送麵包解鎖建設':'到磨坊烤麵包'
}
function materials(i){
 return Tide.projects[i].cost.map((n,k)=>n?things[k]+' '+s.bag[k]+'/'+n:'').filter(Boolean).join('、')
}
function project(i){
 const job=Tide.projects[i]
 const choices=Tide.canBuild(s,i)?[['一起建造',()=>{
  if(commit('build',i)){
   Harbor.perform('hammer')
   chime([659,784,1047,1319])
   panel(job.name+'完工了！',names[i]+'和你一起完成了'+job.name+'。'+job.perk+'。'+(s.built.every(Boolean)?'\n\n三項建設都完成了。去燈塔，看看大家留下的話吧。':''))
  }
 }]]:[]
 panel(job.name+' ・ '+names[i],job.wish+'\n\n'+job.perk+'。\n'+(s.built[i]?'已完工':materials(i)+(s.friends[i]?'':'　先送一份麵包')),choices)
}
// One tracked objective for both views. site is an interact() id, or null for the journal.
function objective(){
 const lamps=s.votes.filter(v=>v!==-1).length,tag=s.festival<0?'潮燈 '+lamps+'/3':'建設 '+s.built.filter(Boolean).length+'/3'
 const needs=things.flatMap((thing,i)=>s.festival<0&&s.votes[i]<0?[thing+' '+Math.min(2,s.bag[i])+'/2']:[])
 const row=(text,site)=>({tag,text,site,supplies:needs.join('、')})
 if(s.end>=0)return row('祭典之夜',4)
 if(s.festival>=0){
  const ready=names.findIndex((_,i)=>Tide.canBuild(s,i)),friend=s.friends.findIndex(v=>v<3)
  return row(villageTask(),ready>=0?5+ready:s.built.every(Boolean)?friend<0?null:5+friend:s.friends.some((f,i)=>f&&!s.built[i])?null:s.bread?5+Math.max(0,friend):8)
 }
 if(lamps===3)return row('前往燈塔點燈',4)
 const give=s.votes.findIndex((v,i)=>v<0&&s.bag[i]>=2)
 if(give>=0)return row('把材料送給村民',5+give)
 if(!s.energy)return row('回紅屋休息',3)
 if(s.votes[0]<0&&!s.crop)return row('點田地播種',0)
 if(s.votes[0]<0&&s.crop<s.day)return row('收成金麥',0)
 if(s.votes[1]<0)return row('到碼頭釣魚',1)
 if(s.votes[2]<0)return row('到木堆取材',2)
 return row('回紅屋過夜',3)
}
function refresh(){
 document.body.classList.toggle('contrast',arch.journey.contrast)
 $('sky').textContent='春夏秋冬'[Letters.season()]+' · '+Letters.weather()+' · '+arch.home.coins+' 貝'
 $('envelope').textContent=arch.camp?'續航 · '+Arch.islands[arch.camp[0]]:arch.job>=0?'送往'+Arch.islands[arch.job]:arch.visited&2?'回聲郵局 · '+Letters.weather():'霧笛礁來信'
 $('sail').textContent=s.mail.length===2?'⚓ 日誌':'⚓ 出航'
 $('day').textContent='第 '+s.day+' 天 ・ '+Almanac.light(s)[0]
 $('power').textContent='✦ '+s.energy+'/6'
 $('bag').textContent=things.map((t,i)=>t+' × '+s.bag[i]).join('　')+(s.bread?'　麵包 × '+s.bread:'')
 const {tag:progress,text:task}=objective()
 $('goal').innerHTML='<b>'+progress+'</b>　'+task+' ›'
 const labels=[s.crop?(s.crop<s.day?'收成':'發芽中'):'播種','釣魚','取木','回家','燈塔',...names.map((n,i)=>n+(s.festival>=0?(Tide.canBuild(s,i)?' ⚒':s.built[i]?' ♥':''):s.votes[i]>=0?' ✓':s.bag[i]>=2?' ！':'')),'磨坊']
 $('tags').replaceChildren()
 for(let i=0;i<=sites.length;i++){
  const tag=document.createElement('span')
  tag.textContent=labels[i]||'▼'
  if(i===sites.length)tag.className='self'
  else{
   tag.style.pointerEvents='auto';tag.style.cursor='pointer'
   tag.onpointerdown=()=>travel(i,sites[i])
   tag.style.left=(i===4?327:sites[i][0])/4.8+'%'
   tag.style.top=(sites[i][1]-[13,15,16,53,45,25,25,25,59][i])/2.7+'%'
  }
  $('tags').appendChild(tag)
 }
 Harbor.update()
}
function commit(action,i,v){
 if(!Tide.act(s,action,i,v))return false
 DailyLife.track(arch,s,action)
 if(action==='land')Arch.rescue(arch,s.day,i)
 const skill=['farm','fish','wood','bake','land'].indexOf(action)
 if(skill>=0)arch.home.xp[skill]=Math.min(1e9,arch.home.xp[skill]+5)
 if(action==='sleep'||action==='continue'){settle();Calling.wake(arch,s);Annals.wake(arch,s);Ripple.wake(arch,s);Enterprise.wake(arch,s);Chronicle.wake(arch,s)}
 save();refresh();chime()
 if(action==='sleep'||action==='continue')Motion.day('第 '+s.day+' 天','春夏秋冬'[Letters.season()]+'季 '+((s.day-1)%28+1)+' 日 · '+Letters.weather())
 if(!persistent&&!locked)toast('無法存檔')
 return true
}
function journal(){
 if(s.festival>=0){
  const jobs=Tide.projects.map((job,i)=>names[i]+' '+'♥'.repeat(s.friends[i])+'　'+(s.built[i]?'✓ '+job.perk:!s.friends[i]?'先送一份麵包':materials(i)))
  return panel('共築手札','送麵包給村民，解鎖一起建造的機會。備好材料後點選工程，或直接拜訪村民。\n\n'+jobs.join('\n')+'\n\n磨坊用兩份金麥烤麵包，每人每天收一份。',Tide.projects.map((job,i)=>[job.name,()=>project(i)]))
 }
 panel('潮燈手札',(s.festival<0?'湊齊三盞燈，再到燈塔。每盞燈都能決定祭典的方向。':'到磨坊用兩份金麥烤三個麵包。每人每天收一份，送滿三次就成為摯友。')+'\n\n'+names.map((n,i)=>n+' '+('♥'.repeat(s.friends[i]))+'　'+(s.votes[i]===-1?things[i]+' × 2　'+['播種後回家睡一晚','到水邊收竿','到柴堆取材'][i]:['留在村裡','送往海上'][s.votes[i]]+'　✓')).join('\n')+'\n\n點地點或人物就會走過去。也能用方向鍵移動、E 互動、J 查看手札。'+(Courier.record(arch.courier).length?'\n\n送往風車的信\n'+Courier.record(arch.courier).join('\n'):''),[['對話紀錄',dialogue]])
}
function festival(){
 panel(s.end?'歸航之夜':'燈下的長桌',s.end?'潮燈沿著浪紋漂出港口。霧裡傳來三聲船笛，小禾突然喊了一聲「姊！」，連鞋都沒穿好就衝下碼頭。':'村口的老樹掛滿了燈。桑婆婆才說了第一句，幾個白髮的老孩子就搶著把結尾說完了。誰都沒急著回家。', [['繼續生活',()=>{if(commit('continue'))toast('祭典後的早晨。去磨坊烤些麵包吧！')}],['看夜景',closePanel],['重新遊玩',restart]],'')
}
function restart(){
 panel('重新啟程','確定要清除這座島的進度，從第一天開始嗎？',[['確定',()=>{
  s=Tide.start();arch=Arch.start(Home);settle();p.x=235;p.y=147;Harbor.home();save();refresh();toast('新的一天，從田地播種開始吧。')
 }]],'取消')
 $('shade').querySelector('article').dataset.mode='restart'
 $('choices').lastElementChild.focus({preventScroll:true})
}
function voyage(){
 if(s.end>=0)return festival()
 const labels=['藥箱','舊鐘']
 const log=s.mail.map((n,i)=>'第'+(i+1)+'航　'+(n?'鐘樓重新報時，木匠送來松木 × 2。':'診所收到藥箱，村民送來麵包 × 2。')).join('\n')
 if(s.mail.length===2||s.day===s.sailed){
  return panel('航海日誌',log+'\n\n'+(s.mail.length===2?'兩件失物都已送達。回港找阿湊聽聽消息吧。':'潮水退了，睡一晚再來接回另一件。'),[['群島航圖',Letters.chart]])
 }
 if(s.dials.join('')==='121'){
  panel('霧笛礁 ・ 失物招領','船艙只剩一格。藥箱要送到診所，舊鐘能為霧中的漁船指路。'+(s.mail.length?'':'明天可以再來一趟。'),
   [0,1].filter(i=>!s.mail.includes(i)).map(i=>['帶回'+labels[i],()=>{
    if(commit('land',i))voyage()
    else toast('背包已滿，請先用掉一些物資。')
   }]))
  return
 }
 const symbols=['↑','→','↓']
 panel('霧笛礁 ・ '+(s.mail.length?'返航取件':'第一封漂流信'),'「起霧時，讓兩側的光都朝東，中間那盞朝南。」\n點選下方的浮標，讓三道光指向信裡的方向。',
  ['西','中','東'].map((n,i)=>[n+'標 '+symbols[s.dials[i]],()=>{if(commit('signal',i))voyage()}]).concat([['登岸探索',()=>Letters.port(1)]]))
 $('voyage').hidden=false
 $('voyage').replaceChildren()
 s.dials.forEach((d,i)=>{
  const mark=document.createElement('span')
  mark.textContent=symbols[d]
  mark.classList.toggle('lit',d===[1,2,1][i])
  $('voyage').appendChild(mark)
 })
}
function fish(){
 panel('西岸碼頭','等游標進入綠色區域時收竿。失手不消耗體力。',[['收竿',()=>{
  if(reel>=30&&reel<=70){if(commit('fish')){Harbor.perform('show',{item:'fish',spot:'site1'});Sound.work('splash');toast('釣到了！銀魚 +'+(s.built[1]?2:1))}}
  else{chime([262,196]);Harbor.perform('startle');toast('魚游走了，再試一次吧。')}
 }]])
 const bar=$('fish')
 reel=0;bar.firstChild.style.left='0%'
 bar.hidden=false;casting=true
 $('shade').querySelector('article').dataset.mode='fish'
 Harbor.perform('fish',{spot:'site1'})
}
function interact(i){
 if(s.end>=0)return festival()
 if(i<0)return toast('走近村民，或直接點地圖上的地點。')
 if(i<3&&!s.energy)return toast('今天累了，回紅屋睡一晚吧。')
 if(i===8){
  const ready=s.energy&&s.bag[0]>=2
  return panel('風車磨坊','兩份金麥和一點體力，能烤出'+(s.built[2]?'四':'三')+'個麵包。每位村民每天可以收一份。'+(ready?'':'\n還需要金麥或體力。'),ready?[['烤麵包',()=>{if(commit('bake')){Harbor.perform('show',{item:'bread'});toast('熱騰騰的麵包 +'+(s.built[2]?4:3))}}]]:[])
 }
 if(i===0){
  const harvesting=!!s.crop
  if(commit('farm')){Harbor.perform(harvesting?'reap':'sow',{spot:'site0'});toast(!harvesting?'播種完成，明天就能收成！':s.built[0]?'金麥 +2，水車已自動補種。':s.festival>=0?'金麥 +2，可以去磨坊了。':'收下金麥 +2，去找小禾吧。')}
  else toast('麥子還在發芽，睡一晚再來。')
 }else if(i===1)fish()
 else if(i===2){if(commit('wood')){Harbor.perform('chop',{spot:'site2'});toast('劈好了！松木 +1')}}
 else if(i===3){
  const guest=HarborLife.visitor(s),visit=guest>=0&&arch.harborlife.memory.at(-1)?.[0]!==s.day
  const greet=()=>{const failure=Sheet.save(()=>HarborLife.visit(arch,s));panel(names[guest],failure||'今天來看看你。聊了一會兒，已記入手帳。')}
  panel('海風小屋','睡一晚可以補滿體力，也會讓田裡的麥子成熟。',[...(visit?[[names[guest]+'正在等你',greet]]:[]),['走進家裡',()=>Hearth.open()],['晨露莊園',()=>Homestead.open(0)],['家園與工坊',()=>Home.open()],['別院布置',()=>Estate.open()],['睡到明天',()=>{if(commit('sleep'))toast('早安！'+(s.crop?'麥子熟了。':'今天想做什麼？'))}]])
 }
 else if(i===4){
  if(s.built.every(Boolean))panel('燈塔留言簿','小禾　今天第一朵花開了，和你的帽子一樣黃。\n阿湊　新船的名字決定了，就叫「回聲」。\n桑婆婆　桌子還留了一個空位。晚飯記得回來。')
  else if(s.festival!==-1)panel('潮燈祭的回憶',s.festival?'港口多了一條回家的船。':'老樹下，總有人為你留個座位。')
  else if(s.votes.includes(-1))journal()
  else panel('潮燈祭','三盞燈都準備好了。敲響港口的鐘，迎接祭典之夜。',[['點亮潮燈',()=>{if(commit('light')){chime([392,523,659,784,988,1047]);festival()}}]])
 }else{
  const j=i-5,v=s.votes[j]
  const friend=names[j]+'　'+'♥'.repeat(s.friends[j])+'♡'.repeat(3-s.friends[j])
  const neighbor=Tide.heard(s,j)
  const rumor=Arch.knows(arch,j,s.day)&&j!==1?(j===2?'阿湊剛從碼頭回來，說':'桑婆婆聽阿湊說，')+
   (arch.corrected?'船單跟物資都核過了，一切平安。':s.mail[0]?'霧警鐘響了，診所還在等藥。':'藥送到了，稻生卻以為鐘給賣了。')+'\n':''
  const word=Courier.rumor(arch.courier,j,s.day)
  const gossip=(word?word+'\n\n':'')+rumor+(s.mail.length&&j===1?(s.mail[0]===0?'診所說收到你的藥箱了。桑婆婆的手傷好多了。':'老鐘的聲音傳到外海了，霧裡也找得到家。')+'\n\n':'')+(neighbor<0?'':names[neighbor]+'說，你今天送了剛出爐的麵包。難怪一路上都是香味！\n\n')
  const gift=s.bread&&s.gifts[j]!==s.day&&s.friends[j]<3?[['送麵包',()=>{
   if(commit('gift',j)){Harbor.perform('give');Harbor.emote('site'+(5+j),'heart')
   panel(names[j],s.friends[j]===3?['明年第一把麥穗，留給你編船。','下次出海，我替你留船頭的位置。','我把你的名字刻在長桌旁，這兒也是你家。'][j]:'謝謝你！我得跟'+names[(j+1)%3]+'說說，今天有人替我留了早餐。')}
  }]]:[]
  gift.unshift(...Courier.talk(j))
  gift.push(['近況與來信',()=>Tales.resident(j)])
  if(s.festival>=0){
   const job=Tide.projects[j]
   const current=[['田埂上的露水還沒乾。','今天的魚群靠岸了。','趁日頭不烈，我來挑些木料。'],['我來看看風車轉得快不快。','海風有點大，先來曬網。','這裡的樹蔭最涼快。'],['收工了，去廣場吹吹風吧。','傍晚最適合聽故事。','你也來等晚飯嗎？']][shift()][j]
   return panel(friend,gossip+current+'\n'+(s.built[j]?job.name+'已完工，'+job.perk+'。':s.friends[j]?job.wish:'帶個麵包來吧，我有個主意想跟你聊。'),gift.concat([[job.name,()=>project(j)],['回想祭典',()=>panel(friend,memories[j][v])]]))
  }
  if(v!==-1)return panel(friend,gossip+memories[j][v],gift)
  const ready=s.bag[j]>=2
  panel(friend,gossip+requests[j]+'\n\n'+things[j]+'　'+s.bag[j]+' / 2'+(ready?'　把燈送去哪裡？':''),ready?['留在村裡','送往海上'].map((text,k)=>[text,()=>{
   if(commit('give',j,k)){Harbor.perform('cheer');Harbor.emote('site'+(5+j),'heart');toast(memories[j][k])}
  }]).concat(gift):gift.concat([['看手札',journal]]))
 }
}
$('atlas').onclick=Letters.hub
$('letterbox').onclick=()=>s.end>=0?festival():arch.camp?Letters.port(arch.camp[0]):arch.job>=0?Letters.port(arch.job):Letters.hub()
const published=location.protocol.startsWith('http')&&!document.querySelector('meta[name="echo-harbor"]')
const webLinks=published?[['經典版',()=>location.assign('./classic/')],['旅人手冊',()=>location.assign('./help/')],['下載離線版',()=>{
 const link=document.createElement('a');link.href='./index.html';link.download='回聲村_潮燈祭.html';link.click()
}]]:[]
$('journey').onclick=()=>Journey.open()
$('district').onclick=Harbor.open
$('shop').onclick=Village.open
$('life').onclick=Almanac.open
$('trail').onclick=()=>Almanac.walk(0)
$('book').onclick=$('goal').onclick=journal
$('sail').onclick=voyage
$('menu').onclick=Menu.open
$('sound').textContent=soundOn?'♫ 開':'♫ 關'
$('sound').onclick=Sound.mute
c.canvas.onpointerdown=e=>{
 const r=c.canvas.getBoundingClientRect(),pos=[(e.clientX-r.left)*480/r.width,(e.clientY-r.top)*270/r.height]
 if(pos[0]>=28&&pos[0]<=56&&pos[1]>=103&&pos[1]<=128)return Letters.hub()
 travel(near(pos,true),pos)
}
function travel(i,pos){
 target=i
 const [x,y]=i>=0?sites[i]:pos
 const beside=i>=5&&i<=7
 path=route(x+(beside?(p.x<x?-18:18):0),y+(beside?4:0))
 chime([440])
}
window.onkeydown=e=>{
 const k=e.key.toLowerCase()
 if((e.key===' '||e.key==='Enter')&&e.target.tagName==='BUTTON')return
 if(e.repeat||document.querySelector('dialog[open]')||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return
 if(!$('shade').hidden){
  // Close at once. Only wait a beat when another scene follows, or the same key press would close that too.
  if(k==='escape'){e.preventDefault();retreat===closePanel?closePanel():setTimeout(retreat)}
  else if(k==='e'||k===' '){e.preventDefault();($('choices').contains(document.activeElement)?document.activeElement:$('choices').firstChild).click()}
  return
 }
 if(Harbor.active&&Harbor.key(e))return
 if(k==='h')return Harbor.open()
 if(k==='g')Journey.open()
 if(k==='l')Almanac.open()
 if(k==='m')Letters.hub()
 if(k==='j')journal()
 if(k==='v')voyage()
 if(k==='escape')$('menu').click()
 if(k==='e'||k===' '){e.preventDefault();interact(near([p.x,p.y]))}
 if(k==='shift')keys.add(k)
 if(['a','s','d','w','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
  e.preventDefault();keys.add(k);target=-1;path=[]
 }
}
window.onkeyup=e=>{keys.delete(e.key.toLowerCase());Harbor.keyup(e)}
window.onblur=()=>keys.clear()
function move(dt){
 const pressed=(a,b)=>Number(keys.has(a)||keys.has(b))
 let dx=pressed('d','arrowright')-pressed('a','arrowleft'),dy=pressed('s','arrowdown')-pressed('w','arrowup')
 p.move=!!(dx||dy||path.length)
 if(path.length){
  let left=dt*195
  while(path.length&&left>0){
   const [x,y]=path.at(-1),d=Math.hypot(x-p.x,y-p.y)
   if(d>left){p.x+=(x-p.x)*left/d;p.y+=(y-p.y)*left/d;break}
   p.x=x;p.y=y;path.pop();left-=d
  }
  if(!path.length&&target>=0){
   let i=target;target=-1
   if(distance([p.x,p.y],sites[i])<24)interact(i)
  }
 }else if(dx||dy){
  const speed=dt*(keys.has('shift')?155:95)/Math.hypot(dx,dy)
  if(walkable(p.x+dx*speed,p.y))p.x+=dx*speed
  if(walkable(p.x,p.y+dy*speed))p.y+=dy*speed
 }
}
let last=performance.now()
function frame(ms){
 const dt=Math.min(.05,(ms-last)/1000);last=ms;clock+=dt
 const overlay=document.querySelector('dialog[open]')
 if($('shade').hidden&&!overlay&&!Harbor.active)move(dt)
 if(casting){
  reel=50+48*sin(clock*3)
  $('fish').firstChild.style.left=reel+'%'
  $('fish').classList.toggle('active',reel>=30&&reel<=70)
 }
 if(Harbor.active||overlay||(!$("shade").hidden&&!casting))return requestAnimationFrame(frame)
 walkToWork(dt)
 paint(s,p,clock,sites.slice(5,8))
 Almanac.weather(clock)
 const tag=$('tags').lastChild
 tag.style.left=p.x/4.8+'%';tag.style.top=(p.y-26+sin(clock*4))/2.7+'%'
 requestAnimationFrame(frame)
}
Controls.apply()
News.boot(rev>0||s.day>1)
settle()
Sound.boot()
Harbor.boot()
refresh()
$('splash').classList.add('gone');setTimeout(()=>$('splash').remove(),700)
if(s.end>=0)festival()
else if(!persistent)toast('瀏覽器無法儲存，關閉分頁會失去進度。')
requestAnimationFrame(frame)
