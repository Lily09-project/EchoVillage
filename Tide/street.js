'use strict'
const Street=(()=>{
 const D=District,L=IslandLife
 const ink='#232840',cream='#fff2cd',sun='#ffca55',sea='#227796',red='#d45648',leaf='#285d50'
 const colors=['#f29d4f','#56b976','#588dc9','#b780bd']
 const tags={B:'床鋪',W:'窗戶',C:'料理',K:'木作',T:'餐桌',S:'沙發',F:'家具',D:'陪貓',A:'田地',H:'餵食',X:'庭院',R:'貨架',J:'聘人',Y:'收銀',M:'展櫃',I:'捕蟲',Z:'觀察',L:'舊信',G:'石門',Q:'密信',V:'釣魚',U:'挖沙',N:'漂流信',E:'節慶',P:'街坊',a:'月',b:'浪',c:'星',f:'收椅'}
 const tag=v=>D.names[Number(v)]||tags[v]||''
 function sprite(x,y,n,dir,stride){
  const coat=colors[n],hair=['#763846','#713534','#323454','#cbc9dd'][n]
  box(x-6,y-1,13,3,'#16263955')
  for(const a of [-1,1]){
   box(x+a*2-1,y-4+stride*a,3,5,ink)
   box(x+a*5-1,y-8-stride*a,3,5,coat)
  }
  box(x-5,y-11,11,9,ink);box(x-4,y-10,9,7,coat)
  box(x-4,y-9,9,2,cream);box(x-1,y-8,2,4,red)
  box(x-6,y-19,13,11,ink);box(x-5,y-18,11,9,hair)
  if(dir!==-13){
   const f=dir===1?2:dir===-1?-2:0
   box(x-3+f,y-15,7,6,'#ffcd93')
   for(const j of [-2,2])if(!f||j===f)box(x+f+j,y-14,1,2,ink)
   box(x+f,y-11,2,1,'#a64c38')
  }
  if(!n){box(x-8,y-18,17,2,'#633946');box(x-7,y-19,15,2,sun);box(x-4,y-23,9,5,sun);box(x-4,y-20,9,2,red)}
  else{box(x-4,y-21,9,4,hair);box(x-5,y-19,4,2,coat);if(n===3)box(x-2,y-24,6,5,hair)}
 }
 function tree(x,y,n){
  box(x-7,y-2,15,4,'#153e4855');box(x-2,y-13,5,13,'#78443d')
  for(let j=0;j<3;j++){
   const w=10-j*2,b=y-5-j*6
   box(x-w,b-6,2*w,7,leaf);box(x-w+1,b-8,w*2-2,6,n%3?'#418856':'#b77b40')
   box(x-w+2,b-8,w,2,n%3?'#8dbf63':'#eeb454')
  }
 }
 function house(x,y,k){
  box(x-12,y-16,25,17,ink);box(x-11,y-15,23,14,cream)
  for(let j=0;j<4;j++){
   box(x-15+j*3,y-18-j*3,31-j*6,4,ink)
   box(x-14+j*3,y-18-j*3,29-j*6,3,[red,sea,leaf,'#985773'][k%4])
   box(x-12+j*3,y-18-j*3,8,1,'#fff1b386')
  }
  box(x+6,y-28,4,7,'#884540');box(x-3,y-10,7,10,'#67393d')
  for(const a of [-8,5]){box(x+a,y-12,5,7,ink);box(x+a+1,y-11,3,5,sun)}
  if(k===3)for(let j=0;j<6;j++)box(x-12+j*4,y-15,4,4,j%2?cream:red)
 }
 const xy=k=>[k%13*16+8,Math.floor(k/13)*16+14]
 function base(map,z,q){
  const canvas=document.createElement('canvas');canvas.width=208;canvas.height=144
  Sheet.ink(canvas,()=>{
   for(let i=0;i<117;i++){
    const [a,b]=xy(i),x=a-8,y=b-14,v=map[i],inside=[1,3,4].includes(z)
    const path=!z&&(i%13===6||Math.floor(i/13)===3||Math.floor(i/13)===5)
    const floor=z===6?'#526076':inside?'#c88656':z===7||path?'#f1ca88':['#96c36a','#82ba66','#e3ab57','#d5e6e6'][q]
    box(x,y,16,16,v==='~'||v==='V'?sea:floor)
    if(inside){box(x,y,16,1,'#864947');box(x+(i%2?4:10),y,1,16,'#975645');box(x+2,y+1,12,1,'#f0b675')}
    for(let j=0;j<4;j++)box(x+(i*7+j*3)%12,y+(i+j*7)%15,3,1,j%2?'#fffada44':'#38284423')
    if(v==='#'){
     if(z===6||inside){
      box(x,y,16,16,ink);box(x+1,y+1,14,13,z===6?'#384159':'#744144');box(x+2,y+1,12,2,'#a78670')
     }else if(i>12&&i<104)tree(a,b,i)
     else box(x,y,16,16,leaf)
    }
   }
   for(let i=0;i<117;i++){
    const [x,y]=xy(i),v=map[i]
    if(!tag(v)||v==='A')continue
    if(!z&&Number(v)){house(x,y,+v);continue}
    if(v==='0'){box(x-7,y-11,15,10,ink);box(x-4,y-8,9,2,sun);box(x-2,y-6,5,3,sun);continue}
    if(v==='M'||v==='W'){
     box(x-7,y-16,15,16,ink);box(x-6,y-15,13,13,sea);box(x-5,y-14,11,4,'#7cdcea')
     box(x-3,y-14,1,6,cream);continue
    }
    if(v==='E'){house(x,y,3);continue}
    box(x-7,y-11,15,12,ink);box(x-6,y-10,13,9,v==='B'?red:'#ad5c39')
    box(x-6,y-10,13,2,'#ffce83')
    if(v==='B'||v==='S')box(x-5,y-10,11,4,cream)
    else if(v==='R'){for(let n=0;n<3;n++)box(x-5+4*n,y-15,3,5,colors[n])}
    else{box(x-2,y-8,5,5,sun);box(x,y-7,1,3,ink)}
   }
  })
  return canvas
 }
 function open(){
  if(s.end!==-1)return
  let z=0,at=84,dir=-13,pet=85,route=[],goal=-1,tick=0,step=0,mode='',grid,background,actors=[],panel,view,info,buttons
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const d=()=>arch.district
  let farm,plots,shop
  function shopPanel(){
   shop.replaceChildren()
   shop.hidden=z!==3
   if(shop.hidden)return
   const l=arch.life,closed=l.sale===s.day
   panel.el(shop,'div',closed?'今日收據 · '+l.units+' 份入帳 '+l.income+' 貝':'今日可成交一筆 · 點貨架看報價','shop-note')
   d().shelves.forEach((id,i)=>{
    const q=D.quote(arch,s.day,id-1)
    const b=action((i+1)+' · '+(q?L.goods[id-1]+' ×'+q.stock:'空架'),()=>walk(d().racks[i]),shop)
    b.dataset.state=!q?'empty':!q.stock?'sold':closed?'closed':'ready'
    panel.el(b,'small',!q?'選商品':!q.stock?'缺貨':closed?'明日再售':q.units+' 份共 '+q.total+' 貝')
   })
  }
  function farmPanel(){
   farm.replaceChildren()
   farm.hidden=z!==2
   if(farm.hidden)return
   plots=D.fields(d(),s.day)
   const labels={hoe:'翻土',seed:'播種',water:'澆水',rest:'明日成熟',pick:'收成'}
   for(const p of plots){
    const label=p.name+(p.units?' ×'+p.units:'')
    const b=action(label,()=>walk(29+p.i*3),farm)
    b.dataset.stage=p.op
    panel.el(b,'small',labels[p.op])
   }
   const tools=panel.el(farm,'div','','farm-actions')
   for(const task of ['water','pick']){
    const group=plots.filter(p=>p.op===task)
    const total=group.reduce((sum,p)=>sum+p.units,0)
    const water=task==='water'
    const result=water?'澆水完成，明天每格可收兩份。':'入庫 '+group.map(p=>p.name+' ×'+p.units).join('、')+'。已計入年鑑。'
    const button=action(water?'一起澆水 · '+group.length+' 格':'全部收成 · '+total+' 份',()=>perform(task+'All',0,0,result),tools)
    button.disabled=!group.length
   }
  }
  function rebuild(){
   grid=D.scene(z,d(),s);background=base(grid,z,L.season(s.day));farmPanel();shopPanel()
  }
  function enter(i){
   z=i;at=D.entry(i);pet=at;route=[];goal=-1;dir=-13;step=0
   rebuild()
   view.parentNode.querySelectorAll('.signboard').forEach(e=>e.remove())
   if(!z)grid.forEach((v,k)=>{if(Number(v)){const el=panel.el(view.parentNode,'button',tag(v),'signboard');el.onclick=()=>walk(k);el.setAttribute('aria-label','走進'+tag(v));el.style.left=(k%13+.5)*100/13+'%';el.style.top=(Math.floor(k/13)-1.2)*100/9+'%'}})
   const floor=grid.flatMap((v,k)=>v==='.'?[k]:[])
   actors=[0,1,2].map((n)=>({at:floor[Math.floor((n+1)*floor.length/4)],dir:13,n,job:'散步',to:-1}))
   clear(D.names[i]+' · 點地面走路，點物件自動走近。')
   if(!reduced)view.animate([{opacity:.3,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:220})
   Sound.work('latch');panel.dialog.scrollTop=0;draw()
  }
  const action=(label,fn,parent=buttons)=>panel.button(parent,label,fn)
  let pin=-1
  function clear(text=''){
   pin=-1;goal=-1;route=[]
   view.parentNode.classList.remove('street-title')
   for(const a of actors){a.to=-1;a.pay=null}
   mode='';buttons.replaceChildren();info.textContent=text
  }
  function perform(op,i=0,j=0,text='已完成。'){
   const err=Sheet.save(()=>D.act(arch,s,op,i,j))
   clear(err||text)
   if(!err){rebuild();Sound.work('stamp')}
   draw();return !err
  }
  function popup(text){
   route=[];goal=-1;clear(text);mode='talk'
   action('繼續走',()=>clear())
  }
  const outings=['釣魚','散步','用餐']
  function residents(){
   const l=arch.life
   popup(d().meet===s.day?'今天已野餐，明天再約吧。':'選一位居民野餐，每天一次。')
   const row=panel.el(buttons,'div','','neighbors')
   L.names.forEach((name,i)=>{
    const b=action(name,()=>talk(i),row)
    b.setAttribute('aria-label',name)
    const face=panel.canvas(b,24,28,()=>sprite(12,25,i+1,13,0))
    face.className='face'
    const bond=panel.el(b,'small','♥ '+l.bonds[i])
    const ready=l.met[i]&&l.met[i]<s.day&&l.visit!==s.day
    if(ready)b.classList.add('calling')
    const status=panel.el(b,'small',ready?'可回訪':l.met[i]===s.day?'今日已約':l.met[i]?'上次'+outings[l.last[i]-1]:'初次邀約')
    const days=L.untilBirthday(s.day,i)
    const label=days?'生日還有 '+days+' 天':l.birth[i]===s.day?'已慶生':'今天生日'
    panel.el(b,'small',label,days?'':'birthday-tag')
    b.setAttribute('aria-description',bond.textContent+'，'+status.textContent+'，'+label)
   })
  }
  function picnic(n){
   const gift=L.goods[D.surprise(s.day)],dish=L.goods[7+n]
   popup('和'+L.names[n]+'野餐 · 帶回'+gift+' ×1。與群島物語共用今日邀約。')
   outings.forEach((name,j)=>{
    const b=action(name,()=>perform('picnic',n,j,'和'+L.names[n]+name+'，帶回'+gift+' ×1。明天可迎接回訪。'))
    panel.el(b,'small',j===2?'消耗'+dish+' ×1':n===j?'最喜歡':'不需食材')
    b.disabled=j===2&&!arch.life.stock[7+n]
   })
   action('返回對話',()=>talk(n))
  }
  function birthday(n){
   const done=arch.life.birth[n]===s.day
   const reply=['等星豆發芽了，我帶你去田邊看螢火蟲。','我許了個願，明年也要和你一起聽潮。','這兩顆星豆留給你，等收成再來做糕吧。'][n]
   popup(L.names[n]+(done?'說：「'+reply+'」':'的生日 · 一起吹蠟燭，收下星豆種子 ×2。'))
   const card=panel.canvas(buttons,144,36,()=>{
    box(0,0,144,36,'#22455d')
    box(0,29,144,7,'#42716c')
    for(let x=4;x<144;x+=9){
     const y=2+Math.round(4*Math.sin(x/144*Math.PI))
     box(x,y,9,1,cream);box(x+1,y+1,6,2,colors[(x-4)/9%4]);box(x+3,y+3,2,2,sun)
    }
    for(const x of [9,23,54,89,121,134]){
     const y=13+x%11
     box(x-2,y,5,1,sun);box(x,y-2,1,5,cream)
    }
    sprite(39,32,0,1,0);sprite(105,32,n+1,-1,0)
    box(56,31,32,2,sea);box(59,21,26,10,'#d88968')
    box(59,26,26,2,cream);box(58,20,28,4,cream)
    for(const x of [63,71,79]){
     box(x,15,2,5,red);box(x-1,21,4,2,red)
     if(!done){box(x-1,12,4,3,sun);box(x,10,2,4,cream)}
    }
   },done?'吹熄蠟燭的生日蛋糕':'點上三支蠟燭的生日蛋糕')
   card.className='birthday-card'
   if(done)panel.el(buttons,'strong','已收下星豆種子 ×2')
   else if(arch.life.seeds>9997)panel.el(buttons,'strong','種子空間不足，請先使用種子再回來。')
   else action('一起吹蠟燭',()=>{if(perform('birthday',n))birthday(n)})
   action('返回對話',()=>talk(n))
  }
  function talk(n){
   const ending=d().story[n]
   const speech=['風鈴屋的地板下，還藏著我們小時候的菜籽。','潮水退去時，聽得見老渡船的鈴聲。','孩子們寫給海的信，終於漂回來了。'][n]
   popup(L.names[n]+' · '+actors[n].job+'　'+(ending?ending===1?'謝謝你把信交給我。我把燈掛在南街了。':'信留在館裡，現在大家都能讀到。':speech))
   if(!reduced)info.animate([{opacity:.2,transform:'translateX(8px)'},{opacity:1,transform:'none'}],{duration:240})
   const face=panel.canvas(buttons,24,28,()=>sprite(12,25,n+1,13,0),L.names[n]);face.className='face'
   if(!ending&&d().letters>>n&1){
    action('交還本人',()=>perform('story',n,1,'南街亮起一盞燈。得到 4 貝。'))
    action('公開展覽',()=>perform('story',n,2,'自然館展出信件。得到星豆和 2 貝。'))
   }
   const l=arch.life
   if(!L.untilBirthday(s.day,n))action(l.birth[n]===s.day?'回看生日卡':'祝你生日快樂',()=>birthday(n))
   if(l.met[n])info.textContent+='　♥ '+l.bonds[n]+' · 第 '+l.met[n]+' 天一起'+outings[l.last[n]-1]
   if(l.met[n]&&l.met[n]<s.day&&l.visit!==s.day)
    action('迎接回訪',()=>perform('visit',n,0,L.names[n]+'帶來雞蛋 ×1，好感增加了。'))
   if(d().meet!==s.day){
    info.textContent+=l.met[n]===s.day?'　今天已邀約，還可一起野餐收蔬果。':'　一起野餐收蔬果，野餐邀約另加好感。每天二選一。'
    action('一起野餐',()=>perform('meet',0,0,'收到'+L.goods[D.surprise(s.day)]+' ×1。'))
    if(l.met[n]!==s.day)action('野餐邀約',()=>picnic(n))
   }
  }
  let rack=0,progress=0,mark=0,startTick=0,tension=0,stealth=false
  function game(type,idx=0){
   popup(({fish:'魚線拉力',net:'放慢腳步，等待蝴蝶',cook:'切菜 → 翻面 → 控火',wood:'對準榫眼',dig:'沿沙紋挖掘'})[type]+' · 游標進入金色區時按下。')
   mode=type;progress=0;startTick=tick;tension=0;stealth=false
   if(type==='net')action('潛行',()=>{stealth=true;info.textContent='腳步放輕了，等蝴蝶進入黃框。'})
   if(type==='fish')action('放線',()=>{tension=0;info.textContent='魚線已放鬆，瞄準下一次。'})
   action('出手',()=>{
    if(!d().assist&&type==='net'&&!stealth){info.textContent='先潛行，避免驚動蝴蝶。';return}
    if(!d().assist&&type==='fish'&&tension>=2){info.textContent='線太緊了，先放線！';return}
    if(!d().assist&&Math.abs(mark-5)>1){progress=0;info.textContent='偏離了，等金色區再試。';return}
    tension++;progress++;Sound.work(type==='fish'?'water':'wood')
    if(progress<(d().assist?1:type==='dig'?1:3)){
     info.textContent=(type==='cook'?['','翻面','控火'][progress]:'命中 '+progress+' / 3')+' · 下一拍'
     startTick=tick;mark=0;return
    }
    if(type==='fish')perform('fish',0,L.target(s,0,0),'銀光一閃，魚已入簍。')
    else if(type==='net')perform('net',(s.day+L.season(s.day))%5,0,'昆蟲已入籠。')
    else if(type==='cook')perform('cook',idx,0,'做好了，料理已送進農場庫存。')
    else if(type==='dig')perform('dig',idx,0,'發現星豆和 6 貝。')
    else perform('wood',0,0,'榫頭完成，工坊支付 5 貝。')
   })
  }
  function sell(i){
   const k=d().shelves[i]-1,l=arch.life
   popup('貨架 '+(i+1)+' · '+(k<0?'尚未陳列':L.goods[k]+' × '+l.stock[k])+'　口碑 '+d().rep)
   action('移動貨架',()=>{rack=i;popup('點選空地重新擺放，請保留入口與通道。');mode='rack'})
   if(k>=0)action('撤下',()=>perform('shelf',i,0))
   l.stock.forEach((v,n)=>{
    if(!v)return
    const q=D.quote(arch,s.day,n),label='擺上'+L.goods[n]
    const b=action(label,()=>{if(perform('shelf',i,n+1))sell(i)})
    if(!q.closed)panel.el(b,'small',q.units+' 份共 '+q.total+' 貝')
   })
   if(l.sale===s.day){info.textContent+=' · 今日已結帳，可先整理明天的貨架。';return}
   if(k<0||!l.stock[k]){info.textContent+=' · 可先到田裡餵雞取蛋。';return}
   const n=D.visitor(s.day,i),{price:max,units,total}=D.quote(arch,s.day,k)
   const buyer=actors[n]
   buyer.to=d().racks[i];buyer.job='挑選'
   info.textContent+='　'+L.names[n]+'來過 '+d().visits[n]+' 次，每份 '+max+' 貝，'+units+' 份共 '+total+' 貝。'
   buyer.pay=action('按預算結帳',()=>{
    if(!d().helper&&D.near(buyer.at,buyer.to)>1){info.textContent='客人還在走來，請等他走到貨架旁。';return}
    if(perform('sale',i,max,'成交！今日已結帳。'))buyer.to=-1
   })
   buyer.pay.disabled=!d().helper&&D.near(buyer.at,buyer.to)>1
  }
  function use(k){
   const v=grid[k],ordinal=grid.slice(0,k).filter(c=>c===v).length
   if(/[0-8]/.test(v))return enter(Number(v))
   const l=arch.life
   switch(v){
    case 'W':return popup('推開窗，'+L.sky(s.day)+'。'+(D.low(s)?'潮窟的水退了。':'潮水還沒退。'))
    case 'B':popup('睡一晚，明天再繼續。');action('睡到明天',()=>{panel.close();commit('sleep')});break
    case 'T':case 'S':case 'D':
     popup(v==='D'?'港貓親密度 '+d().pet:v==='T'?'一起吃點心':'坐下休息，港貓跳上了膝頭。')
     action('陪貓玩',()=>perform('play',0,0,'港貓開始跟著你。'));break
    case 'F':panel.close();LifeView.open(2);break
    case 'C':popup('選擇一道菜，食材取自群島物語農場。')
     L.goods.slice(7).forEach((name,i)=>action(name,()=>game('cook',i)));break
    case 'K':game('wood');break
    case 'A':{
     const {op,name,units}=plots[ordinal]
     if(op==='rest')return popup('已澆水，明早可收成。')
     perform(op,ordinal,0,{hoe:'已翻土，再點一下播種。',seed:'已播種，澆水可增加產量。',water:'幼苗喝飽了。',pick:name+' ×'+units+' 已入庫並計入年鑑。'}[op]);break
    }
    case 'H':perform('feed',0,0,'餵雞後收下一顆蛋。');break
    case 'X':popup('點空地放置庭椅，點椅子收回。最多六件，不能封住路。');mode='yard';break
    case 'f':perform('yard',k);break
    case 'R':sell(d().racks.indexOf(k));break
    case 'J':popup('付 10 貝聘請店員，遠端代收款。')
     L.names.forEach((name,i)=>action(name,()=>perform('hire',i)));break
    case 'Y':popup('口碑 '+d().rep+' · 店員 '+(L.names[d().helper-1]||'無')+' · 每累積 2 口碑可花 8 貝修建街燈。')
     action('修建街燈',()=>perform('upgrade'));break
    case 'M':popup(L.wildlife[ordinal]+(l.museum>>ordinal&1?' · 已入館':' · 尚未捐贈'))
     action('查看館藏',()=>{panel.close();LifeView.open(5)});break
    case 'V':game('fish');break
    case 'I':game('net');break
    case 'U':if(ordinal===D.surprise(s.day))game('dig',ordinal);else popup('沙紋很淺，看看其他沙丘。');break
    case 'Z':perform('catch',0,0,'觀察到'+['斑鹿','野兔','山雀'][D.surprise(s.day)]+'，獲得 2 貝。');break
    case 'a':case 'b':case 'c':perform('gate','abc'.indexOf(v),0,'機關順序是月、浪、星。最後一格需要退潮。');break
    case 'G':popup('石門刻著月、浪、星。天數加體力為 3 的倍數時退潮。');break
    case 'N':case 'L':case 'Q':{
     const n=v==='L'?0:v==='Q'?1:2
     if(v==='Q'&&d().gate!==3)return popup('先解開石門。')
     if(!(d().letters>>n&1)&&!perform('letter',n))return
     popup(['一封寫著「給未來農人的種子」的信。','渡船的最後一班乘客留下了一張航圖。','瓶中有一封寄給海的童年來信。'][n]+'　去找'+L.names[n]+'。')
     mode='letter';startTick=tick;action('找'+L.names[n],()=>talk(n));action('略過演出',()=>clear());break
    }
    case 'E':popup(L.parties[L.season(s.day)]+' · 每季最後七天開場。')
     action('參加活動',()=>perform('party'));break
    case 'P':talk(s.day%3);break
   }
  }
  function walk(k){
   if(mode==='rack'&&grid[k]==='.'&&at!==k)return perform('rack',k,rack)
   if(mode==='yard'&&grid[k]==='.'&&at!==k)return perform('yard',k)
   clear()
   const target=grid[k]
   if(!target||target==='#'||target==='~')return
   if(z===6&&target==='c'&&!D.low(s)){popup('等退潮再來。');return}
   goal=target==='.'?-1:k
   route=D.path(grid,at,k,goal===-1?0:1)||[]
   if(!route.length&&goal>=0&&D.near(at,k)===1){goal=-1;use(k)}
  }
  function move(n){
   if(mode==='trail')clear()
   dir=n;goal=-1;route=[]
   if(grid[at+n]==='.'){clear();pet=at;at+=n;step++;Sound.foot('grass',L.season(s.day),false)}
   draw()
  }
  function post(){
   const completed=d().story.filter(Boolean).length
   popup('南街尋信 · '+completed+' / 3　'+(D.low(s)?'退潮中':'漲潮中，天數與體力合計為 3 的倍數時退潮。'))
   const list=panel.el(buttons,'div','','postlist')
   L.names.forEach((name,i)=>{
    const hint=D.trail(d(),s,i)
    const b=action(name+'　'+hint.label,()=>{
     if(hint.talk)return talk(i)
     if(z!==hint.zone)enter(hint.zone)
     clear('沿著金色路標前進，到達後按互動。')
     pin=grid.indexOf(hint.tile)
     const steps=D.path(grid,at,pin,1)
     if(!steps)return clear('目前無法抵達，試試其他入口。')
     mode='trail';route=steps;arrive()
    },list)
    b.disabled=!hint.tile&&!hint.talk
   })
  }
  function arrive(){
   if(pin>=0&&!route.length&&D.near(at,pin)===1){
    dir=pin-at
    info.textContent='到達「'+tag(grid[pin])+'」，按互動或 E。'
   }
  }
  function interact(){
   if(mode==='trail'&&route.length)return
   const next=[dir,...[13,-13,1,-1].filter(v=>v!==dir)].find(j=>tag(grid[at+j]))
   if(next)use(at+next)
   else popup('走近有標記的物件，或直接點選。')
  }
  function welcome(){
   popup('島嶼日常 · 從南街開始，選一段今天的旅程。')
   mode='welcome';view.parentNode.classList.add('street-title')
   action('回到南街',()=>enter(0))
   action('前往農田',()=>enter(2))
   action('探索杉林',()=>enter(5))
   action('前往燈市',()=>enter(8))
  }
  function bag(){
   popup('背包 · 點商品查看說明')
   const tray=panel.el(buttons,'div','','tray')
   for(const r of Satchel.items(arch,s))action(r.name+' ×'+r.count,()=>{info.textContent=r.source+' · 每份 '+r.price+' 貝'},tray)
   L.goods.forEach((v,i)=>{if(arch.life.stock[i])action(v+' ×'+arch.life.stock[i],()=>{info.textContent='南街貨架可陳列'+v},tray)})
   action('前往整理',()=>{panel.close();Satchel.open()})
  }
  function mapMenu(){
   popup('南街路線圖 · 點名稱快行')
   const tray=panel.el(buttons,'div','','tray')
   for(const i of [1,2,3,4,0,5,6,7,8])action(D.names[i],()=>enter(i),tray)
  }
  function skyTitle(phase){
   box(0,0,208,144,'#102943');box(0,45,208,40,'#ef9469');box(0,85,208,59,sea)
   for(let i=0;i<30;i++)box((phase+i*83)%208,i*11%42,1,1,cream)
   for(let j=0;j<12;j++)box(134+Math.abs(j-6),56+2*j,24-2*Math.abs(j-6),2,sun)
   for(let i=0;i<7;i++)tree(10+i*15,86,i)
   house(75,91,1);house(36,89,0)
   for(let i=0;i<45;i++)box((i*71+phase)%208,88+i*13%55,8,1,i%3?cream:sun)
   c.textAlign='center';c.font='bold 17px serif';c.fillStyle=cream;c.fillText('島 嶼 日 常',104,31)
  }
  function draw(){
   const q=L.season(s.day),r=d(),l=arch.life,phase=reduced?0:tick
   const challenge=['fish','net','cook','wood','dig'].includes(mode)
   Sheet.ink(view,()=>{
    c.drawImage(background,0,0)
    for(let i=0;i<grid.length;i++){
     const v=grid[i]
     if(v==='.'||v==='#')continue
     const [x,y]=xy(i)
     if(v==='~'||v==='V'){
      box(x-7+phase%6,y-5,7,1,'#a5eeef')
      box(x-6,y-11,8,2,'#74cbd97c')
      if(v==='V'){box(x-4,y-4,8,3,sun);box(x+3,y-5,2,5,cream)}
     }
     if(v==='A'){
      const n=(i-29)/3,a=r.plots[n],grow=D.ready(a,s.day)
      box(x-7,y-8,15,10,!a?'#b1d37f':r.water>>n&1?'#70402e':'#a0623d')
      for(let k=0;k<3;k++)box(x-6,y-7+k*3,12,1,'#57333777')
      if(a>1){
       const {crop,units}=plots[n]
       box(x-1,y-10,2,7,leaf);box(x-5,y-11,4,3,'#abe16b');box(x+1,y-12,4,3,'#62a345')
       if(units===2){box(x+5,y-10,2,3,'#6ce3ff');box(x+5,y-11,1,1,cream)}
       if(grow){
        const color=['#ed6675','#78bf62','#ac608b','#ffdf75'][crop]
        const w=[4,6,5,4][crop]
        box(x-w,y-8,w*2,6,ink);box(x-w+1,y-8,w*2-2,5,color)
        box(x-2,y-7,2,1,cream)
        if(crop===0)box(x-1,y-3,2,3,cream)
        if(crop===1)for(const j of [-3,0,3])box(x+j,y-8,1,5,leaf)
        if(crop===2)box(x-3,y-3,5,2,color)
        if(crop===3)box(x-2,y-10,4,3,color)
        box(x-7,y,14,1,sun)
       }
      }
     }
     if(v==='f'||v==='S'||v==='T'){
      box(x-6,y-13,13,6,'#713c37');box(x-5,y-12,11,4,v==='T'?sun:'#ea9677')
      box(x-4,y-1,2,4,ink);box(x+4,y-1,2,4,ink)
     }
     if(v==='M'||v==='R'){
      const index=v==='R'?r.racks.indexOf(i):grid.slice(0,i).filter(n=>n===v).length
      if(v==='M'?l.museum>>index&1:r.shelves[index])box(x-4,y-8,8,4,sun)
     }
     if(v==='0'||v==='E'||v==='V'||v==='Z'||v==='I'||v==='A'||v==='R'){
      const text=v==='A'?({hoe:'翻土',seed:'播種',water:'澆水',rest:'幼苗',pick:'成熟'})[plots[(i-29)/3].op]:tag(v)
      c.font='bold 8px sans-serif';c.textAlign='center'
      const b=y-(v==='0'?2:v==='A'?13:v==='E'||!z?30:17)
      box(x-text.length*4-2,b-8,text.length*8+4,10,ink)
      c.fillStyle=cream;c.fillText(text,x,b)
     }
    }
    if(!z){
     for(const x of [6,54,119,186])for(let j=0;j<4;j++){
      const y=89+j%2*3;box(x+j*3,y,1,4,leaf);box(x+j*3-1,y,3,2,j%2?sun:cream)
     }
    }
    if(z===7){
     const [x,y]=xy(at)
     if(y<72){box(x-4,45,9,3,'#ffec9c9c');box(x-5+phase%3,41,8,2,'#ffd9a78c')}
    }
    for(let i=0;i<3;i++){
     if(!z&&(r.story[i]===1||r.upgrade>i)||z===4&&r.story[i]===2){
      box(55+i*48,60,2,14,ink);box(53+i*48,56,6,7,sun);box(54+i*48,57,4,4,cream)
     }
    }
    if(z===2||z===5){
     const a=50+Math.round(Math.sin(phase*.08)*29)
     if(z===5){
      box(a-8,68,12,9,'#8a4b38')
      if(D.surprise(s.day)===0){box(a+6,55,2,12,ink);box(a+3,57,8,2,ink)}
      if(D.surprise(s.day)===1)box(a+7,54,3,13,cream)
      if(D.surprise(s.day)===2)box(a-10,61,14,6,sea)
     }
     box(a,69,10,8,z===2?cream:'#ad5b42');box(a+7,66,6,7,cream);box(a+11,67,1,2,ink);box(a+12,70,3,1,sun)
    }
    if(z===8){
     for(let i=0;i<9;i++){
      const x=22+19*i,y=85+Math.round(Math.sin(i+phase*.08)*6)
      if(q===3){box(x,y,8,8,cream);box(x+1,y-6,6,6,cream);box(x+2,y-5,2,1,ink)}
      else if(q===1){for(let j=0;j<8;j++)box(x+Math.round(8*Math.cos(j)),y+Math.round(8*Math.sin(j)),2,2,j%2?sun:red)}
      else box(x,y,6,4,q===0?'#ffacbd':sun)
     }
    }
    if(z===8)for(let i=0;i<12;i++){
     box(i*17,17+i%3*2,8,9,[red,sun,cream][i%3]);box(i*17+3,26+i%3*2,2,4,sun)
    }
    if(pin>=0){
     const [x,y]=xy(pin)
     for(let j=0;j<4;j++)box(x-4+j,y-22+j,9-j*2,1,sun)
     box(x-7,y+1,15,2,sun)
    }
    for(const k of route){const [a,b]=xy(k);box(a,b-3,2,2,cream)}
    if(r.pet){
     const [x,y]=xy(pet)
     box(x-5,y-5,11,6,'#733d31');box(x-4,y-8,9,7,sun)
     for(const i of [-3,3]){box(x+i,y-10,2,3,sun);box(x+i,y-6,1,2,ink)}
    }
    for(const a of actors){
     if(a.at===at)continue
     const [x,y]=xy(a.at)
     sprite(x,y,a.n+1,a.dir,phase%2)
     if(D.near(at,a.at)<=2||a.to>=0){
      box(x-5,y-34,11,9,cream);box(x,y-26,2,3,cream)
      c.font='8px sans-serif';c.textAlign='center';c.fillStyle=ink;c.fillText(a.to>=0?'貝':r.story[a.n]?'♥':'!',x,y-27)
     }
    }
    if(z===3&&r.helper){sprite(151,82,r.helper,13,0);box(144,64,15,2,cream)}
    const [px,py]=xy(at)
    sprite(px,py,0,dir,reduced?0:step%2?1:-1)
    if(s.energy<=1)box(0,0,208,144,'#2726573d')
    if(challenge){
     const speed=mode==='net'?(stealth?.18:.55):mode==='cook'?.22+progress*.08:mode==='fish'?.26+tension*.04:.32
     mark=d().assist?5:Math.round(5+5*Math.sin((tick-startTick)*speed-1.57))
     if(mode==='fish'){box(58,92,92,5,ink);box(59,93,30+30*tension,3,tension>=2?red:sun)}
     box(40,99,128,33,ink);box(48,118,112,6,'#61748b');box(87,118,35,6,sun)
     const x=49+mark*11
     box(x,115,3,12,cream);box(x-4,105,10,5,mode==='net'?red:'#6ddccb')
     if(mode==='net'){box(x-7,102,6,8,sun);box(x+2,102,6,8,sun)}
     if(mode==='fish'){box(x+5,103,4,9,red);box(x-2,106,1,2,ink)}
     for(let i=0;i<progress;i++)box(44+i*5,129,4,2,sun)
    }
    if(mode==='welcome'){
     skyTitle(phase)
    }
    if(mode==='letter'){
     const w=reduced?46:Math.min(46,4+(tick-startTick)*3)
     box(104-w,47,2*w,49,cream);for(let i=0;i<4;i++)box(107-w,55+i*9,2*w-6,2,'#a87051')
    }
   })
   panel.dialog.querySelector('header span').textContent=D.names[z]+' · '+s.day+' 日 '+L.sky(s.day)+' ✦'+s.energy+' ◈'+arch.home.coins
  }
  function update(){
   tick++
   if(route.length){
    const n=route.shift();dir=n-at;pet=at;at=n;step++
    arrive()
    if(!route.length&&goal>=0){const k=goal;goal=-1;use(k)}
   }
   if(tick%4===0&&mode!=='welcome'){
    actors.forEach((a,i)=>{
     const shift=Math.floor(tick/40)+i+Math.floor((6-s.energy)/2)
     a.job=a.to>=0?'挑選':['工作','午餐','購物','休息'][shift%4]
     const dest=a.to>=0?a.to:shift%4===1?at:[29,88,83,36][shift%4]
     const space=grid.slice();if(dest!==at)space[at]='#'
     const hop=D.path(space,a.at,dest,1)?.[0]
     if(hop!==undefined&&hop!==at&&(a.to>=0||!actors.some(b=>b.at===hop))){a.dir=hop-a.at;a.at=hop}
     if(a.pay&&a.to>=0)a.pay.disabled=!d().helper&&D.near(a.at,a.to)>1
     if(z!==2&&a.to<0&&D.near(at,a.at)===1&&!mode&&!route.length)info.textContent=L.names[i]+'來打招呼了！點人物交談。'
    })
    if(z!==2&&tick%40===0&&!mode&&D.near(actors[0].at,actors[1].at)<=3)info.textContent='小禾分給阿湊半塊麵包，兩人約好明天再聚。'
   }
   if(tick%100===0&&(z===5||z===7))Sound.work(z===5?'bough':'splash')
   draw()
  }
  Sheet.open({id:'street',title:'島嶼日常',paint(sh){
   panel=sh
   const frame=sh.el(sh.body,'div','','street-frame')
   view=sh.canvas(frame,208,144,()=>{},'南街步行地圖');view.className='street-view'
   shop=sh.el(sh.body,'div','','farm-strip shop-strip')
   farm=sh.el(sh.body,'div','','farm-strip')
   info=sh.el(sh.body,'div','','notice');info.setAttribute('role','status')
   buttons=sh.row('choices')
   const bar=sh.row('street-bar')
   action('首頁',welcome,bar);action('尋信',post,bar);action('地圖',mapMenu,bar);action('背包',bag,bar)
   action('居民',residents,bar)
   action('輔助',()=>perform('assist',0,0,d().assist?'恢復一般難度。':'輔助模式：一次命中即可完成。'),bar)
   const pad=sh.row('street-bar pad')
   const stick=panel.el(pad,'button','✥','thumb')
   stick.setAttribute('aria-label','拖曳搖桿')
   let drag=null
   stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];stick.dataset.dir=''}
   stick.onpointermove=e=>{
    if(!drag)return
    const vx=e.clientX-drag[0],vy=e.clientY-drag[1]
    stick.dataset.dir=Math.hypot(vx,vy)<8?'':String(Math.abs(vx)>Math.abs(vy)?Math.sign(vx):Math.sign(vy)*13)
   }
   stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=()=>{drag=null;stick.dataset.dir=''}
   stick.onclick=()=>stick.focus()
   ;[-1,-13,13,1].forEach((n,i)=>action(['←','↑','↓','→'][i],()=>move(n),pad))
   action('互動',interact,pad)
   sh.key=e=>{
    const n={ArrowUp:-13,ArrowDown:13,ArrowLeft:-1,ArrowRight:1,w:-13,s:13,a:-1,d:1}[e.key]
    if(n){e.preventDefault();move(n)}
    else if(e.key==='e')interact()
    else if(e.key==='m')mapMenu()
    else if(e.key==='l')post()
   }
   view.onclick=e=>{
    if(mode==='welcome')return
    const r=view.getBoundingClientRect(),k=Math.floor((e.clientX-r.left)*13/r.width)+13*Math.floor((e.clientY-r.top)*9/r.height)
    if(!z&&grid[k]==='.'&&Number(grid[k+13]))return walk(k+13)
    const who=actors.find(a=>a.at===k)
    if(who&&mode!=='rack'&&mode!=='yard'&&grid[k]==='.')talk(who.n)
    else walk(k)
   }
   enter(0);sh.every(110,()=>{if(drag&&stick.dataset.dir)move(Number(stick.dataset.dir));update()})
  }})
 }
 return {open}
})()
