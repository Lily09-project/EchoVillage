'use strict'
// One page for the day: what is ready, who is waiting, what happens only today. Ten neighbours use the first days to show how things work.
const Diary=(()=>{
 const num=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m
 const start=()=>({page:0,last:0,quiet:0})
 const valid=(d,day=1e9)=>!!d&&typeof d==='object'&&Object.keys(d).length===3&&num(d.page,10)&&num(d.last,day)&&num(d.quiet,1)&&(d.page>0)===(d.last>0)
 // Who | draws them | what they teach | their words | how it is known | where to go: a place on the map, or a screen.
 const lessons=[
  ['小禾',['site',0],'種下一把金麥','「種子不用埋太深，讓它聽得到外面就好。睡一晚就會發芽。」',(a,s)=>a.home.xp[0]>0||s.crop>0,'site0','播種或收成一次'],
  ['阿湊',['site',1],'到釣台釣一條魚','「浮標動了再拉，太急的人只釣得到水草。」',a=>a.home.xp[1]>0,'site1','釣到一次魚'],
  ['桑婆婆',['site',2],'烤一個麵包','「兩份金麥換一個麵包。麵包可以送人，也可以自己吃。」',(a,s)=>a.home.xp[3]>0||s.bread>0,16,'到風車磨坊烤麵包'],
  ['信宜',['folk',62],'打開第一封信','「紅色信箱裡有一封沒有署名的信，是寄給你的。」',a=>a.saga.stage>0,'mailbox','讀第一封信'],
  ['茗茗',['folk',5],'認識三位鄰居','「跟人說說話，鎮上就會多認得你一點。先從三個人開始吧。」',a=>a.townsfolk.seen.filter(Boolean).length>=3,'board','和三位居民聊天'],
  ['小禾',['site',0],'在晨露農地種東西','「這塊地歸你了。種什麼都行，記得澆水。」',a=>a.homestead.beds.some(Boolean)||a.homestead.store.some(Boolean),'meadow','在露天農地種一格'],
  ['阿歲',['folk',8],'選一份工作','「有份工作，每天就有一份薪水。不喜歡再換，沒人會笑你。」',a=>a.calling.job>=0,()=>Townsfolk.open(4),'選一種職業'],
  ['粉粉',['folk',91],'走進一間小舖','「門沒鎖，推開就是了。工作檯可以讓你練手藝。」',a=>a.parlor.visits.some(Boolean),()=>Parlor.street(),'走進任何一間店'],
  ['海笙',['kin',1],'從船上釣一條海魚','「牠掙扎就放手，累了再收線。船就停在造船塢。」',a=>a.seafaring.caught>0,'shipyard','海釣一次'],
  ['禾澄',['kin',0],'在家裡吃早餐','「忙了這麼多天，明天早上坐下來，好好吃一頓吧。」',a=>a.hearth.shared>0,()=>Hearth.open(),'在家吃一次早餐']
 ]
 const prize=k=>k<9?15:120
 const learned=(a,s,k)=>!!lessons[k]?.[4](a,s)
 // Newcomers meet one neighbour a day. Someone who has lived here for a month can catch up at once.
 const ready=(a,s)=>{const d=a.diary;return d.page<10&&(d.last<s.day||s.day>28)&&learned(a,s,d.page)}
 const guiding=(a,s)=>!a.diary.quiet&&a.diary.page<10&&(a.diary.page>0||s.day<=12)
 function act(a,s,op){
  const d=structuredClone(a.diary);let coins=0
  if(s.end!==-1||!valid(a.diary,s.day))return false
  if(op==='learn'){if(!ready(a,s))return false;coins=prize(d.page);d.page++;d.last=s.day}
  else if(op==='quiet')d.quiet=1-d.quiet
  else return false
  if(a.home.coins+coins>1e12||!valid(d,s.day))return false
  a.diary=d;a.home.coins+=coins
  return true
 }

 // ---- Everything that is open today. Each line: picture, title, why, and how to get there.
 const visit=(key,go=true)=>()=>{Harbor.open();Harbor.goTo(key,go)}
 function today(){
  const day=s.day,a=arch,out=[[],[],[],[]],put=(k,pic,title,text,go)=>out[k].push({pic,title,text,go}),h=Homestead.state()
  // 0: ready to collect
  const f=Fields.ready(a.fields,day),o=Orchard.ready(a.orchard,day),beds=h.beds.filter((_,k)=>Homestead.ripe(h,k,day)).length,dry=h.pipes?0:h.beds.filter((b,k)=>b&&!b[2]&&!Homestead.ripe(h,k,day)).length,m=Manor.ripe(a.manor,day).length
  if(s.crop&&s.crop<day)put(0,'farm','收成金麥','海風別院旁的田地熟了。',visit('site0'))
  if(beds)put(0,'farm','露天農地收成 '+beds+' 格','晨露農地的作物熟了。',visit('meadow'))
  if(f)put(0,'farm','農園收成 '+f+' 格','農園的作物熟了。',visit(7))
  if(o)put(0,'farm','溫室收成 '+o+' 格','玻璃溫室的花果熟了。',visit(3))
  if(m)put(0,'manor','東岸園地收成 '+m+' 處','果樹和蜂箱都有東西可以拿。',visit('manor'))
  if(h.crate[0]&&h.crate[1]<day)put(0,'farm','領寄賣的貝幣','寄賣箱裡有 '+h.crate[0]+' 貝幣。',()=>Homestead.open(2))
  if(a.errand.out&&Errand.back(a.errand,day))put(0,'errand','貓咪回來了',Errand.list[a.errand.out[0]].name+'的事辦完了，去接牠。',visit('cat'))
  if(a.seafaring.trip&&day>=a.seafaring.trip[1]+a.seafaring.trip[2])put(0,'ship','船回港了','從'+Seafaring.places[a.seafaring.trip[0]]+'帶了東西回來。',()=>Seafaring.open(2))
  if(Album.fresh(a,s))put(0,'album','領 '+Album.fresh(a,s)+' 枚徽章','達成了新的成就。',()=>Album.open())
  if(Heir.stage(a.heir,day)>0&&a.heir.gift!==day)put(0,'heir','孩子帶了東西回來','去看看手裡握著什麼。',()=>Heir.open(0))
  // 1: people waiting
  if(Saga.can(a,s))put(1,'letters','第 '+(a.saga.stage+1)+' 封信到了','紅色信箱亮起來了。',visit('mailbox'))
  const mail=Courier.goal(a.courier,day);if(mail)put(1,'letters','驛站的來信',mail[0],visit(mail[1]))
  const asks=Townsfolk.people.map((_,i)=>i).filter(i=>Townsfolk.ready(a,s,i));if(asks.length)put(1,'town','交 '+asks.length+' 件委託',asks.slice(0,3).map(i=>Townsfolk.people[i].name).join('、')+(asks.length>3?'和其他人':'')+'在等你。',()=>Townsfolk.open(0))
  for(const [t,i] of Trail.goals(a,s))put(1,'trail',t.title,Trail.step(a,i).todo,visit('trail'+i,false))
  const tale=Trail.tales.findIndex((_,i)=>a.trail.at[i]<0&&Trail.ready(a,s,i));if(tale>=0)put(1,'trail','有人有心事',Trail.tales[tale].intro,()=>Trail.open())
  if(Annals.waiting(a,s)>=0)put(1,'hamlet','新村有人想搬來',Annals.families[Annals.waiting(a,s)].name+'在碼頭等你選地。',()=>Annals.open(1))
  if(a.annals.said[0]!==Annals.turnOf(day)&&day>6)put(1,'folk','有人想問你的意見',Annals.life(a,Annals.wish(a,Annals.turnOf(day)).i).name+'正在考慮一個改變。',()=>Annals.open(2))
  if(Hearth.married(a)&&a.hearth.chore!==day)put(1,'home',Kin.cast[a.kin.partner][0]+'幫了忙',Hearth.jubilee(a,day)?'今天是結婚紀念日。':'回家說聲謝謝。',()=>Hearth.open())
  if(a.heir.kid&&a.heir.kid[5]!==day)put(1,'heir','陪'+Heir.names[a.heir.kid[1]]+'一下','今天還沒有一起做一件事。',()=>Heir.open(0))
  if(Heir.ready(a,s))put(1,'heir','家裡多一張小床','有孩子在等一個家。這件事不急，也可以不做。',()=>Heir.open(0))
  if(Heir.grown(a,s))put(1,'heir',Heir.names[a.heir.kid[1]]+'可以當家了','準備好的話，把鑰匙交出去。',()=>Heir.open(2))
  // 2: only today
  const e=Happenings.open(a.happenings,day);if(e>=0)put(2,'ripple',Happenings.list[e][0],e<12?'今天不處理，明天鄰居會吵架。':'只有今天看得到。',visit('event'))
  if(Derby.open(a,day))put(2,'derby','釣魚大賽','七天一場，只在今天計分。',()=>Derby.show())
  if(day%7===0&&h.entered!==day&&h.herd.length)put(2,'farm','牧場品評會','挑一隻動物上場。',()=>Homestead.open(3))
  if(Seafaring.distress(a.seafaring,day))put(2,'ship','海上有人求救','今天之內要決定怎麼幫。',()=>Seafaring.open(0))
  if(a.home.cat&&!a.errand.out&&a.homestead.dug!==day)put(2,'errand','貓咪聞到東西了','跟著牠去挖挖看。',visit('dig'))
  if(!s.crop&&s.energy)put(2,'farm','播下今天的金麥','睡一晚就能收成。',visit('site0'))
  // 3: once a day, whenever there is time
  if(dry)put(3,'farm',dry+' 格田要澆水','點工具列的「水壺」一次澆完。',visit('meadow'))
  if(a.hearth.last!==day&&s.bread)put(3,'home','坐下來吃早餐','體力 +1，家裡會慢慢多出東西。',()=>Hearth.open())
  const shops=Townsfolk.shops.reduce((n,_,k)=>n+Townsfolk.customer(a.townsfolk,k,day).left,0);if(shops)put(3,'parlor','小舖還有 '+shops+' 位客人','走進店裡幫忙，賺貝幣和評價。',()=>Parlor.street())
  const casts=Seafaring.left(a.seafaring,day,Seafaring.extra(a,day));if(casts>0)put(3,'fishing','今天還能海釣 '+casts+' 竿','沒用完不會留到明天。',()=>Seafaring.open(1))
  if(a.cabin.tank.length&&a.cabin.toured!==day)put(3,'cabin','開放水族箱參觀','可以收 '+Cabin.guests(a.cabin)+' 貝幣。',()=>Cabin.sheet(1))
  if(a.exhibit.last!==day&&a.exhibit.stands.some(k=>k>=0))put(3,'exhibit','展示廳開門迎客','今天的人氣是 '+Exhibit.score(a.exhibit)+'。',()=>Exhibit.open())
  if(a.calling.job>=0&&!Calling.worked(a,day))put(3,'jobs','做一點本行','做過'+Calling.jobs[a.calling.job][0]+'的事，明天早上就有薪水。',()=>Townsfolk.open(4))
  if(a.calling.job<0&&day>3)put(3,'jobs','還沒有工作','十五種職業任你選，每天領薪水。',()=>Townsfolk.open(4))
  if(a.home.cat&&!a.errand.out)put(3,'errand','貓咪閒著','派牠出任務，會帶紀念品回來。',()=>Errand.open())
  if(a.hearth.cellar&&a.hearth.shroom!==day)put(3,'home','採地下室的菇','每天會冒出一籃。',()=>Hearth.open())
  return out
 }
 const heads=['可以收了','有人在等你','只有今天','有空再做']
 const total=()=>today().slice(0,3).reduce((n,l)=>n+l.length,0)
 // One line for the corner of the screen.
 const brief=()=>{if(guiding(arch,s)){const r=lessons[arch.diary.page];return ready(arch,s)?r[0]+'有話跟你說':learned(arch,s,arch.diary.page)?'明天再找'+r[0]:r[0]+'教你'+r[2]}const n=total();return n?n+' 件事可以做':'今天的事都做完了'}

 function face(row,x,y,t=0){const [kind,i]=row[1];kind==='folk'?Townsfolk.draw(i,x,y,0,t):person(x,y,kind==='kin'?4+i:i,0,t)}
 function bulletin(a,day){
  if(!num(day,1e9)||!day)return null
  const events=typeof module==='undefined'?Happenings:require('./happenings.js')
  const town=typeof module==='undefined'?Townsfolk:require('./townsfolk.js')
  const id=events.open(a.happenings,day)
  const headline=id>=0?events.list[id][0]:day===1?'回聲港迎來新住戶':'今日的求助已解決'
  const report=id>=0?events.list[id][2]:day===1?'到廣場認識鄰居，明天起留意港口消息。':'謝謝你伸出援手，明天再來看看吧。'
  const market=['作物','花果','動物產品'].map((name,k)=>({name,percent:Math.round(town.rate(a,day,k)*100)}))
  return {headline,report,market,sky:town.sky(day),tomorrow:town.sky(day+1)}
 }
 function dayPage(sh){
  const list=today(),n=list.flat().length
  if(guiding(arch,s))guideCard(sh,arch.diary.page,true)
  sh.el(sh.body,'p',n?'點一項就帶你過去。全部不做也沒關係，明天都還在，除了標「只有今天」的。':'今天沒有什麼非做不可的事。去散散步，或早點睡。')
  DailyLife.diary(sh)
  if(!arch.cove.found&&!arch.allotment.plot&&!arch.allotment.pick){
   sh.el(sh.body,'p','第一次來？先到四季小院播種，三天後回來收成。想解謎就去暗礁郵路，第一張藏寶圖不需要船。','say')
  }
  const sideTrips=sh.row('row journeys')
  sh.button(sideTrips,'南街漫遊',()=>{sh.close();Street.open()})
  sh.button(sideTrips,'群島物語',()=>{sh.close();LifeView.open()},{cls:'main'})
  sh.button(sideTrips,'暗礁郵路',()=>{sh.close();Cove.show()})
  sh.button(sideTrips,'四季小院',()=>{sh.close();Allotment.show()},{cls:'main'})
  const paper=bulletin(arch,s.day)
  const details=sh.el(sh.body,'details','','gazette')
  sh.el(details,'summary','回聲港早報 · '+paper.headline)
  sh.el(details,'p',paper.report)
  sh.el(details,'p',HarborLife.story(s.day))
  const guest=HarborLife.visitor(s)
  const memory=arch.harborlife.memory
  if(guest>=0&&memory.at(-1)?.[0]!==s.day)sh.button(details,names[guest]+'在別院等你',()=>{sh.close();Harbor.goTo(0)})
  for(const [day,who,mood] of memory.slice(-5).reverse())sh.el(details,'p','第 '+day+' 天 · '+names[who]+'來訪 · '+HarborLife.emotions[mood])
  sh.el(details,'p','今日'+paper.sky+'，明日'+paper.tomorrow+'。')
  sh.el(details,'p','今日售價相對基準　'+paper.market.map(m=>m.name+' '+m.percent+'%').join('　'))
  sh.button(details,'看市場行情',()=>{sh.close();Townsfolk.open(2)})
  list.forEach((l,k)=>{
   if(!l.length)return
   sh.el(sh.body,'h3',heads[k]+'　'+l.length);const grid=sh.row('tasks')
   for(const e of l){const b=sh.el(grid,'button','','task');b.onclick=()=>{sh.close();e.go()};sh.canvas(b,96,44,()=>News.picture(e.pic,c.canvas));const w=sh.el(b,'span');sh.el(w,'strong',e.title);sh.el(w,'small',e.text)}
  })
 }
 function guideCard(sh,k,small){
  const r=lessons[k],d=arch.diary,done=k<d.page,now=k===d.page,ok=now&&ready(arch,s),hero=sh.row(small?'lesson':'lesson'+(now?'':' past'))
  sh.canvas(hero,64,48,()=>{box(0,0,64,48,done?'#ffe8b0':'#cfeef4');box(0,38,64,10,'#a8d88a');if(k<=d.page)face(r,32,45);else{oval(32,30,9,12,'#8fa6b2');box(29,22,7,3,'#fff')}})
  const w=sh.el(hero,'span');sh.el(w,'strong','第 '+(k+1)+' 天　'+(k<=d.page?r[0]+'　'+r[2]:'還沒輪到的鄰居'));sh.el(w,'small',done?'學會了　貝幣 +'+prize(k):now?r[3]+'\n'+(learned(arch,s,k)?ok?'完成了，去找'+r[0]+'領 '+prize(k)+' 貝幣。':'完成了，明天早上再翻開手帳。':'要做的事：'+r[6]):'先完成前面的。')
  if(now)sh.button(hero,ok?'收下 '+prize(k)+' 貝':'帶我去',()=>{if(ok){if(sh.act(()=>act(arch,s,'learn'),k===9?'十位鄰居都認得你了。這裡就是你家。':r[0]+'點點頭：「你學得很快。」'))chime([523,659,784]);return}sh.close();typeof r[5]==='function'?r[5]():visit(r[5])()},{cls:'main',off:!ok&&learned(arch,s,k)})
 }
 function guidePage(sh){
  const d=arch.diary
  sh.el(sh.body,'p',d.page===10?'十位鄰居都帶你走過一遍了。':'每天有一位鄰居帶你認識一樣東西。已經會的，當場就能領獎。')
  lessons.forEach((_,k)=>guideCard(sh,k))
  if(d.page<10)sh.button(sh.row(),d.quiet?'重新在畫面上提醒':'先不用在畫面上提醒',()=>sh.act(()=>act(arch,s,'quiet'),'好的。'))
 }
 function weekPage(sh){
  Cove.challenge(sh)
  sh.el(sh.body,'p','未來七天的天氣、海流和活動。先看好，再決定哪天出海。')
  const grid=sh.row('week')
  for(let n=0;n<7;n++){
   const day=s.day+n,sky=Townsfolk.sky(day),e=sh.el(grid,'div','','card'),season=Math.floor((day-1)/28)%4,notes=[]
   sh.canvas(e,48,36,()=>{
    box(0,0,48,36,{晴朗:'#8fd3ee',海霧:'#cfdfe4',東風:'#a8dcee',西風:'#f8d8a8',陣雨:'#7f9fb8'}[sky]);box(0,27,48,9,['#a8d88a','#7fc46a','#e0b060','#eef4f8'][season])
    if(sky==='晴朗'){oval(35,10,7,7,'#ffe27a');oval(35,10,5,5,'#fff2b0')}else if(sky==='陣雨'){oval(24,10,13,5,'#f4f8fa');for(let j=0;j<9;j++)line(9+j*4,17+j%3*3,8+j*4,21+j%3*3,'#d3f4ff')}else if(sky==='海霧'){for(let j=0;j<4;j++)oval(10+j*10,12+j%2*7,12,3,'#ffffffb0')}else for(let j=0;j<4;j++)line(4+j*3,8+j*5,34+j*3,6+j*5,'#ffffffc0')
    if(day%7===0){for(let j=0;j<7;j++)box(3+j*6,24-j%2,4,3,['#e2495f','#ffd35d','#5ec0a8'][j%3])}
   })
   sh.el(e,'strong',n?n===1?'明天':'第 '+day+' 天':'今天');notes.push('春夏秋冬'[season]+'季 '+((day-1)%28+1)+' 日　'+sky,'海流　'+['平流','順流','逆流','渦流'][Seafaring.current(day)]);if(Cove.fair(day))notes.push('季末週獎勵 24 貝幣');if(day%7===0)notes.push('釣魚大賽、牧場品評會');if(Hearth.jubilee(arch,day))notes.push('結婚紀念日');if((day-1)%28===0)notes.push('換季');sh.el(e,'span',notes.join('\n'));if(!n)e.classList.add('gold')
  }
 }
 const open=(tab=0)=>s.end!==-1?panel('燈火仍明','看完祭典後再翻開手帳吧。'):Sheet.open({id:'diary',title:'今日手帳',tabs:['今天','十天引導 '+arch.diary.page+'/10','這一週'],tab,paint:sh=>[dayPage,guidePage,weekPage][sh.tab](sh)})
 return {bulletin,lessons,prize,start,valid,act,ready,guiding,learned,today,total,brief,open}
})()
if(typeof module!=='undefined')module.exports=Diary
