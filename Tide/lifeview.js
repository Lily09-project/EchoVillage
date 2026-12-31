'use strict'
const LifeView=(()=>{
 const L=IslandLife
 const ink='#293049',cream='#fff0c0',pine='#21605b',rose='#ee795c',mint='#84dcb3',gold='#ffbf56'
 const colors=[rose,'#5589b4','#65a479'],furniture=['長桌','沙發','書架','床鋪','盆栽','風燈','畫架','烤箱']
 const friends=L.names,dates=['釣魚','散步','用餐']
 const tabs=['秘境','鄰居','住宅','農場','野趣','博物館','小店','節日','年鑑']
 function preferences(){
  const d=arch?.life
  document.body.classList.toggle('quiet-hud',!!d?.quiet)
  document.body.classList.toggle('ink-large',d?.scale===2)
  document.body.classList.toggle('ink-small',d?.scale===0)
 }
 // Integer sprites and a shared 160 × 96 view box keep hit testing independent of CSS scale.
 function person(x,y,k){
  box(x-5,y,11,2,'#26344a55');box(x-4,y-8,9,9,ink)
  box(x-3,y-7,7,6,colors[k]);box(x-5,y-15,11,9,ink)
  box(x-4,y-13,9,6,'#ffd395');box(x-2,y-12,1,2,ink);box(x+2,y-12,1,2,ink)
  box(x-5,y-16,11,3,k===2?cream:'#703947');box(x-3,y-18,7,2,colors[k])
 }
 function sky(q,night=false){
  box(0,0,160,96,night?'#182b50':['#f6ccc3','#8cdbeb','#ffb079','#c3deeb'][q])
  box(119,6,12,12,cream);box(121,4,8,16,cream)
  for(let j=0;j<20;j++){
   const a=j*9,b=18+j*17%12
   box(a,b,11,30,'#648f99');box(a+3,b-5,6,6,'#648f99')
   if(night)box(j*71%160,j*11%18,1,1,cream)
  }
  box(0,33,160,63,night?'#295269':['#99c975','#65b882','#dea860','#e1ecf5'][q])
  for(let j=0;j<48;j++)box(j*47%157,34+j*11%61,3,1,'#fffad550')
 }
 function tree(x,y,q){
  box(x-9,y-1,18,3,'#143a4d42')
  box(x-2,y-17,5,18,'#794749');box(x-1,y-12,2,12,'#c07d56')
  for(let i=0;i<4;i++)box(x-7+i*4,y-22-i%2*4,8,14,pine)
  const leaf=['#ffadac','#65ae64','#e78441','#c0dce3'][q]
  for(let i=0;i<6;i++){
   const a=x-10+i*3,b=y-20-[0,5,8,9,6,2][i]
   box(a,b,6,9,leaf);box(a+1,b-1,4,2,leaf);box(a,b+7,5,2,'#43254936')
   box(a+1,b+2,2,1,cream)
  }
  box(x-5,y-18,9,5,leaf);box(x-4,y-18,4,1,cream)
 }
 function cottage(x,y,k){
  box(x,y,42,24,ink);box(x+2,y+1,38,21,cream)
  for(let j=0;j<5;j++){box(x-4+j*3,y-j*3,50-j*6,4,ink);box(x-3+j*3,y-j*3,48-j*6,3,colors[k])}
  box(x+16,y+9,10,15,'#75423b')
  for(const p of [4,29]){box(x+p,y+7,9,9,ink);box(x+p+1,y+8,7,6,gold);box(x+p+4,y+8,1,6,ink)}
 }
 function room(d,k){
  box(0,0,160,96,[cream,'#9dd9d1','#eeb5a0'][d.wall])
  for(let j=0;j<16;j++)box(j*10,0,2,34,'#64394817')
  box(0,30,160,66,['#ae6645','#568086','#b78b72'][d.floor])
  for(let j=0;j<8;j++)box(0,31+j*9,160,1,'#ffe5a276')
  box(60,3,48,26,ink);box(62,5,44,22,'#a0e2ef');cottage(63,16,d.roof)
  box(60,29,51,13,['#ae6645','#568086','#b78b72'][d.floor]);box(83,4,2,24,cream)
  box(0,27,160,5,'#703f39');box(0,27,160,1,gold)
  for(const a of [56,104]){
   box(a,2,8,25,'#93374d');box(a+1,3,4,23,'#d2545e');box(a,18,8,2,gold)
  }
  box(53,1,62,2,ink)
  for(const a of [12,136]){
   box(a+3,0,1,10,ink);box(a,9,8,10,ink);box(a+1,10,6,8,d.light?gold:pine);box(a+3,11,2,6,cream)
  }
  box(28,5,20,17,'#7a493c');box(30,7,16,13,cream)
  box(31,8,14,10,[mint,'#89b3d2',gold,rose][k]);box(33,12,7,6,pine);box(39,10,4,3,cream)
  box(23,44,114,39,'#833e48');box(25,46,110,35,'#d37253')
  for(let j=0;j<13;j++)for(const y of [48,76])box(29+8*j,y,5,2,gold)
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)box(19+i*40,39+j*16,2,2,cream)
  d.decor.forEach((v,i)=>{
   if(!v||Math.floor((v-1)/32)!==k)return
   const pos=(v-1)>>1,x=20+pos%4*40,y=40+((pos>>2)%4)*16,r=(v-1)%2,w=r?6:12
   box(x-w,y-8,w*2,13,ink);box(x-w+1,y-7,w*2-2,9,[gold,rose,'#996443','#70a8bb','#b56242',gold,cream,'#637281'][i])
   box(x-w+2,y-6,w*2-4,2,cream)
   if(i===1||i===3)box(x-w+2,y-7,5,8,cream)
   if(i===2)for(let n=0;n<4;n++)box(x-w+1+n*(r?2:5),y-7,2,8,colors[n%3])
   if(i===4){box(x-5,y-16,10,9,pine);box(x-2,y-20,5,8,mint)}
   if(i===5){box(x-3,y-16,6,12,cream);box(x-5,y-17,10,2,ink)}
   if(i===6||i===7)box(x-4,y-5,8,5,i===6?pine:ink)
  })
  if(!d.light)box(0,0,160,96,'#1c235c72')
 }
 function trail(q,i,pos,done){
  sky(q,i===2)
  if(i===1){box(0,0,160,96,ink);for(let j=0;j<10;j++)box(j*17,0,12,6+j*7%18,'#51708b')}
  for(let j=0;j<7;j++){
   const x=8+j*23,y=69-(j%3)*12
   box(x-8,y,17,6,done?mint:cream)
   if(j===pos)person(x,y,1)
   if(i===2)for(let r=0;r<5;r++)box(x+r*13%18,12+(r*13+j*5)%30,2,2,gold)
   if(i===0||i===2)tree(x,31+(j*5)%9,i===2?1:q)
  }
  if(i===3)cottage(99,17,0)
  if(i===1){
   box(0,80,160,16,'#24789d')
   for(let j=0;j<17;j++){box(j*10,81+j%4,6,1,mint);box(j*10+1,16,3,4+j*5%14,'#94bbcc')}
  }else{
   for(let j=0;j<16;j++){
    const x=j*11,y=86+j*5%10
    box(x,y-6,8,9,pine);box(x+1,y-8,5,6,'#56995b');box(x+2,y-8,3,3,j%2?gold:cream)
   }
  }
  if(i===2)box(0,0,160,96,'#19295a33')
  box(138,61,14,10,ink);box(139,62,12,done?3:7,gold);box(144,64,2,3,rose)
 }
 function critter(x,y,i){
  const hue=[rose,gold,mint,cream,'#94adef'][i%5]
  if(i<6){box(x-7,y-2,4,6,hue);box(x-4,y-3,10,7,hue);box(x+3,y-2,2,2,ink);box(x-3,y+2,6,1,cream)}
  else{box(x-6,y-4,5,8,hue);box(x+1,y-4,5,8,hue);box(x-1,y-3,2,8,ink)}
 }
 function aquarium(d){
  box(0,0,160,96,ink)
  for(let i=0;i<10;i++){
   const x=i%5*31+3,y=i<5?4:50
   box(x,y,29,42,i<5?'#33879d':pine);box(x+1,y+2,27,9,'#ccfff852')
   box(x+1,y+33,27,7,'#d4a162');box(x+4,y+24,3,10,mint)
   if(L.bit(d.museum,i))critter(x+15,y+20,i)
  }
 }
 function open(tab=0){
  let area=arch.life.mark,step=0,code=[],k=0,item=0,turn=0,spot=0,bait=0,hook=0,net=false
  return Sheet.open({id:'life',tab,title:'群島物語',tabs,paint(sh){
   const d=arch.life,t=s.day,q=L.season(t),bit=L.bit
   const p=text=>sh.el(sh.body,'p',text),row=()=>sh.row('row')
   const btn=(r,text,fn,off=false,on)=>sh.button(r,text,fn,{off,on})
   const act=(op,i=0,j=0,note='已寫進手帳。')=>{
    if(sh.act(()=>L.act(arch,s,op,i,j),note))preferences()
   }
   const choose=(arr,value,set)=>{const r=row();arr.forEach((v,i)=>btn(r,v,()=>{set(i);sh.draw()},false,value===i))}
   const scene=(draw,label,tap)=>{
    const el=sh.canvas(sh.body,160,96,draw,label);el.className='life-scene'
    if(tap)el.onclick=e=>{const r=el.getBoundingClientRect();tap(Math.floor((e.clientX-r.left)*160/r.width),Math.floor((e.clientY-r.top)*96/r.height))}
    return el
   }
   sh.key=null
   if(d.title)sh.el(sh.body,'strong','✦ '+L.titles(d)[d.title-1][0])
   if(sh.tab===0){
    choose(L.paths,area,i=>{area=i;step=0;code=[]})
    const done=bit(d.found,area),ok=L.openPath(s,area)
    p('探索 '+L.count(d.found)+' / 4　⚑ '+L.paths[d.mark]+'　'+(done?'已找到寶箱':ok?'點右側或按 → 沿踏石前進。':'入口尚未開放'))
    const walk=n=>{if(ok){step=Math.min(6,Math.max(0,step+n));sh.draw()}}
    scene(()=>trail(q,area,step,done),'沿踏石前進至寶箱',x=>walk(x>8+step*23?1:-1))
    const r=row()
    btn(r,'← 返回',()=>walk(-1),!step);btn(r,'向前 →',()=>walk(1),!ok||step===6)
    btn(r,'標記此地',()=>act('mark',area),area===d.mark)
    sh.key=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();walk(e.key==='ArrowRight'?1:-1)}}
    if(!ok)p(area===1?'退潮條件為天數加體力是 3 的倍數。':'剩下 1 點體力或更少時，螢火蟲會帶路。')
    if(area===3&&step===6)btn(r,'走進守燈人家',()=>{sh.tab=2;sh.draw()})
    if(step===6&&!done&&ok){
     const icons=['月','浪','星'],key=L.solution(t,area)
     p('石碑由右往左讀　'+key.slice().reverse().map(j=>icons[j]).join(' · ')+'　刻入 '+code.map(j=>icons[j]).join(''))
     const buttons=row()
     icons.forEach((icon,i)=>btn(buttons,icon,()=>{
      code.push(i)
      if(code.length<3)return sh.draw()
      const match=code.every((v,n)=>key[n]===v),value=code.reduce((a,v)=>a*3+v,0);code=[]
      if(match)act('treasure',area,value,'寶箱裡有 12 貝幣和一顆星豆。')
      else{sh.draw();sh.note('機關重置，從石碑最右邊讀。')}
     }))
    }
   }else if(sh.tab===1){
    const period=s.energy>=5?0:s.energy>=2?1:2
    const callers=friends.map((_,i)=>d.met[i]&&d.met[i]<t&&d.visit!==t)
    scene(()=>{sky(q,!s.energy);cottage(13,23,d.roof);friends.forEach((_,i)=>person(callers[i]?34+i*12:80+i*21,63+((i+period)%3)*10,i))},'港口鄰里與來訪客人')
    const pair=t%3
    p(friends[pair]+'和'+friends[(pair+1)%3]+['正在一起掛魚網。「今天把第一尾送給誰？」','在果園野餐。「坐這裡，風很涼。」','正提燈散步。「橋那邊的燈亮了！」'][period])
    friends.forEach((name,i)=>{
     const ann=(t-1)%112+1===L.birthdays[i],date=d.last[i]
     p(name+' · '+[['田邊','碼頭','廚房'],['海堤','樹下','客廳'],['風車','茶桌','燈塔']][i][period]+'　♥ '+d.bonds[i]+'　生日第 '+L.birthdays[i]+' 天'+(date?'　記得第 '+d.met[i]+' 天和你'+dates[date-1]+'。':''))
     if(d.bonds[i]>=3)p(['小禾翻出爺爺留下的種子袋。「陪我把它種到橋邊吧。」','阿湊攤開一張舊海圖。「那個小點是我第一次出海的地方。」','桑婆婆把燈芯剪短。「我和你一樣大的時候，每晚都等船回來。」'][i])
     const r=row()
     if(d.met[i]&&t>d.met[i]&&(t-d.met[i])%112===0)p('相識週年 · '+name+'重提那次'+dates[date-1]+'的約定。')
     if(callers[i])btn(r,'迎接'+name+'來訪',()=>act('visit',i,0,'客人帶來一顆雞蛋。'))
     dates.forEach((v,j)=>btn(r,v+(j===2?' · '+L.goods[7+i]:''),()=>act('invite',i,j,name+'和你'+v+'，明日可迎接回訪。'),d.met[i]===t||j===2&&!d.stock[7+i]))
     if(ann)btn(r,'收生日回禮',()=>act('birthday',i,0,'收到星豆種子 ×2'),d.birth[i]===t)
    })
   }else if(sh.tab===2){
    choose(L.rooms.slice(0,d.rooms),k,i=>k=i)
    const place=n=>act('place',item,1+k*32+2*n+turn,'家具已放好。')
    scene(()=>{room(d,k);if(!k&&d.visit===t)person(86,70,d.visitor)}, '住宅布置，點選地板放置家具',(x,y)=>{if(y>=32&&y<96&&x>=0&&x<160)place(Math.floor(x/40)+4*Math.floor((y-32)/16))})
    p('選家具，再點地板。每件只有一份，換房會移動原件。')
    choose(furniture,item,i=>{item=i;turn=d.decor[i]?(d.decor[i]-1)%2:0})
    const r=row()
    btn(r,turn?'方向 · 直':'方向 · 橫',()=>{turn^=1;sh.draw()})
    btn(r,'收納',()=>act('place',item,0),!d.decor[item])
    btn(r,'保存配置',()=>act('saveDesign'));btn(r,'套用配置',()=>act('restore'))
    btn(r,'拍進相簿',()=>act('photo',k,0,'已拍攝，可在年鑑查看最近 12 張。'))
    if(d.rooms<4)btn(r,'擴建'+L.rooms[d.rooms]+' −'+10*d.rooms,()=>act('expand'))
    const looks=row()
    ;['wall','floor','roof','light'].forEach((op,i)=>btn(looks,['換牆紙','換地板','換屋瓦','切換燈光'][i],()=>act(op,(d[op]+1)%(i===3?2:3))))
    const keys=sh.el(sh.body,'details');sh.el(keys,'summary','用格號放置')
    for(let i=0;i<16;i++)btn(keys,'格 '+(i+1),()=>place(i))
   }else if(sh.tab===3){
    scene(()=>{
     sky(q);cottage(103,26,d.roof)
     if(bit(d.farm,0)){box(6,18,87,60,'#ddffff75');for(let i=0;i<4;i++)box(6+i*28,18,2,60,cream)}
     for(let i=0;i<9;i++){
      const x=14+i%3*32,y=49+Math.floor(i/3)*17
      box(x-8,y,22,8,d.water||bit(d.farm,1)?'#774433':'#b26842')
      if(d.sown){box(x,y-6,4,8,pine);box(x-4,y-5,12,3,mint);if(t>=L.ready(d))box(x-2,y-9,8,8,[rose,gold,'#a45579',cream,'#88ee9b'][d.crop])}
     }
     for(let i=0;i<2;i++)if(bit(d.farm,i+2)){
      const x=110+i*27;box(x,66,12+i*6,10,cream);box(x+8,61,8,9,i?ink:cream);box(x+11,63,2,2,ink);box(x+13,67,5,2,gold);box(x+3,76,2,4,ink)
     }
    },'溫室、畜舍和田地')
    p('星豆種子 ×'+d.seeds+'　上次品質 '+['尚未收成','普通','優良','珍稀'][d.grade]+'　澆水提升品質，溫室可跨季種植並提早一天收成。')
    const r=row()
    if(d.sown){
     p(L.crops[d.crop]+' · 第 '+L.ready(d)+' 天成熟')
     btn(r,'澆水',()=>act('water'),d.water===t||bit(d.farm,1));btn(r,'收成',()=>act('harvest'),t<L.ready(d))
    }else L.crops.forEach((v,i)=>btn(r,'種'+v,()=>act('plant',i),i===4?!d.seeds:i!==q&&!bit(d.farm,0)))
    const f=row()
    ;['溫室','自動灌溉','雞舍','羊牧場'].forEach((v,i)=>{
     if(!bit(d.farm,i))btn(f,v+' −'+[16,12,8,10][i],()=>act('farm',i))
     else if(i>1)btn(f,['撿雞蛋','擠羊奶'][i-2],()=>act('care',i-2),d.care[i-2]===t)
     else sh.el(f,'strong',v+' ✓')
    })
    p(L.goods.map((v,i)=>v+' ×'+d.stock[i]).join('　'))
    for(let i=0;i<3;i++){
     const meal=row()
     btn(meal,L.goods[7+i]+' · '+['蔬果＋蛋','蔬果＋奶','星豆＋蛋'][i],()=>act('cook',i))
     btn(meal,'品嘗 ＋'+(i+1)+' 體力',()=>act('eat',i),!d.stock[7+i]||d.meal===t||s.energy===6)
    }
   }else if(sh.tab===4){
    choose(['拋竿','捕蟲'],Number(net),i=>net=!!i)
    const aim=net?(t+q)%5:L.target(s,spot,bait)
    const cast=()=>act(net?'net':'fish',net?hook:spot*2+bait,hook,net?'昆蟲已入籠。':'魚已入簍。')
    const move=i=>{hook=(i+5)%5;sh.draw()}
    scene(()=>{
     sky(q,s.energy<=1)
     if(!net)box(0,38,160,58,spot?'#284c75':'#318897')
     for(let i=0;i<5;i++)box(i*32+1,76,30,2,cream)
     critter(aim*32+16,61,net?6+q:L.fish(s,spot,bait))
     box(hook*32+15,0,1,46,cream);box(hook*32+12,44,8,6,rose);box(hook*32+13,44,6,2,cream)
    },'點選魚或昆蟲所在的格子',x=>move(Math.floor(x/32)))
    p(L.sky(t)+' · 目標在第 '+(aim+1)+' 格，準星在第 '+(hook+1)+' 格。每天各捕獲一次。霧雨時去外礁，夜裡試試蛋餌。')
    const r=row()
    btn(r,'向左',()=>move(hook-1));btn(r,'向右',()=>move(hook+1))
    btn(r,net?'揮網':'收竿',()=>hook===aim?cast():sh.note('偏了一格？對準目標再試。'),(net?d.bugDay:d.catchDay)===t)
    if(!net){
     if(!d.rod)btn(r,'換遠投竿 −12',()=>act('rod'))
     else choose(['河岸','外礁'],spot,i=>spot=i)
     choose(['仿生餌','雞蛋餌 ×'+d.stock[5]],bait,i=>bait=i)
    }
   }else if(sh.tab===5){
    scene(()=>aquarium(d),'水族箱與昆蟲展櫃')
    p('館藏 '+L.count(d.museum)+' / 10　每件捐贈獲得 3 貝，每五件改為 15 貝。')
    const r=row()
    L.wildlife.forEach((v,i)=>btn(r,v+(bit(d.museum,i)?' ✓':' · 捐贈 ×'+d.bag[i]),()=>act('give',i),!d.bag[i]||bit(d.museum,i)))
   }else if(sh.tab===6){
    const n=d.shelf-1,who=(t+Math.max(0,n))%3
    scene(()=>{
     sky(q);cottage(20,30,d.roof);person(119,72,who)
     for(let i=0;i<6+d.shop*2;i++){box(12+i*9,25,9,15,i%2?cream:colors[d.awning]);box(12+i*9,60,9,9,'#8d4d38')
      if(n>=0)box(14+i*9,54,6,6,[rose,gold,mint][n%3])}
    },'今日店面與顧客')
    p('店面 '+(1+d.shop)+' 級 · 每天開市一次，最多售出 '+(1+d.shop)+' 件。'+(d.sale?'第 '+d.sale+' 天售出 '+d.units+' 件，收入 '+d.income+' 貝。':'')+'累計 '+d.total+' 貝。')
    const r=row()
    if(n>=0){
     p(friends[who]+'想買'+L.goods[n]+'，願付 '+L.demand(t,n,d)+' 貝。你的定價 '+d.price+' 貝。')
     btn(r,'降價',()=>act('list',n,d.price-1),d.price===1);btn(r,'加價',()=>act('list',n,d.price+1),d.price===30)
     btn(r,'開市',()=>d.price>L.demand(t,n,d)?sh.note('太貴了，客人還在猶豫。'):act('sell'),d.sale===t)
    }
    const stock=row()
    L.goods.forEach((v,i)=>{if(d.stock[i])btn(stock,'陳列'+v+' ×'+d.stock[i],()=>act('list',i,d.price))})
    if(!d.stock.some(Boolean))p('農場收成或照顧動物後就能陳列商品。')
    btn(r,'更換棚布',()=>act('awning',(d.awning+1)%3))
    if(d.shop<2)btn(r,'擴店 −'+15*(d.shop+1),()=>act('shop'))
   }else if(sh.tab===7){
    const g=L.guest(t)
    scene(()=>{
     sky(q,q===1);tree(14,45,q);tree(146,46,q)
     for(let i=0;i<3;i++){person(50+i*29,65,i);if(i<d.bridge)box(20+i*40,83,39,9,'#97503d')}
     if(d.festival===t){for(let i=0;i<15;i++)box(4+i*10,8+i%3*4,4,6,i%2?gold:rose)}
     if(q===1)for(let i=0;i<24;i++)box(80+Math.round(Math.cos(i)*17),20+Math.round(Math.sin(i)*17),2,2,i%2?rose:gold)
     else if(q===3){box(114,61,16,16,cream);box(116,50,12,12,cream);box(119,54,2,2,ink);box(124,54,2,2,ink)}
     else{box(30,68,96,11,q===0?rose:'#a25839');for(let j=0;j<7;j++)box(34+j*13,64,8,7,q?gold:cream)}
    },L.parties[q])
    p('每季最後七天舉辦'+L.parties[q]+'，可領限定餐點和 8 貝。')
    const r=row()
    btn(r,['鋪野餐墊','點燃煙火','擺豐收攤','堆雪人'][q],()=>act('party',q),(t-1)%28<21||Math.ceil(d.festival/28)===Math.ceil(t/28))
    btn(r,['旅行商人 · 2 貝換星豆種子 ×2','打開漂流瓶 · 收到雞蛋','神秘訪客 · 收到 3 貝'][g],()=>act('guest',g),d.guest===t)
    p('共建市集橋 '+d.bridge+' / 3　每認識一位鄰居可合建一段，通橋後顧客預算增加 2 貝。')
    btn(r,'合建一段 −6',()=>act('build'),d.bridge>=d.bonds.filter(Boolean).length)
   }else{
    p('顯示設定 · 手帳文字大小與港區簡潔模式')
    choose(['小字','標準','大字'],d.scale,i=>act('scale',i))
    btn(row(),d.quiet?'還原提示':'簡潔模式',()=>act('quiet'))
    const r=row()
    L.titles(d).forEach(([v,ok],i)=>btn(r,v,()=>act('title',i+1),!ok,d.title===i+1))
    p('走完四處秘境、捐齊十件藏品、累計百貝營收，或三位鄰居好感都達 3，即可選用稱號。')
    for(const [y,h,f,b,v] of d.ledger.slice().reverse())p('第 '+y+' 年　收成 '+h+' · 捕獲 '+f+' · 聚會 '+b+' · 營收 '+v)
    p('住宅相簿 · 最近十二張')
    for(const [day,i,wall,floor,roof,light,...decor] of d.photos.slice().reverse()){
     p('第 '+day+' 天 · '+L.rooms[i]);scene(()=>room({wall,floor,roof,light,decor},i),'住宅照片')
    }
   }
  }})
 }
 return {open,preferences}
})()
