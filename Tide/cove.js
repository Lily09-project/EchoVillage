'use strict'
// A stamped island opens its own inlet. Outcomes are tied to the saved route.
const Cove=(()=>{
 const relics='潮燈芯 霧銀砂 松脂珠 珊瑚片 風羽 古鐘鉚釘 鹽花 紅帆布 琥珀種 鯨歌螺 極光石 無名郵票'.split(' ')
 const signs=['浪花','海鳥','燈火']
 const tales=[
  ['小禾','阿湊','田埂下有枚被海水泡白的種子。','種在小院','分給鄰居','小院冒出一株金穗。','碼頭旁開了分享花圃。','船上的種子終於靠岸了。','我會替你留下一把收成。'],
  ['阿湊','桑婆婆','退潮時露出兩截舊浮標，木頭只夠修一邊。','修西岸','修東岸','西岸重新掛上紅燈。','東岸亮起藍燈。','走夜路的人現在看得見水邊了。','那是第一艘回航的船，不必再等到天亮。'],
  ['桑婆婆','小禾','老樹根下藏著一首沒有曲名的歌。','交給孩子','收進年鑑','廣場掛起孩子的彩帶。','樹下多了紀念牌。','我小時候也在樹下聽過它。','想家的時候，讀讀這段字。']
 ]
 const start=()=>({found:0,branch:[0,0,0],days:[0,0,0],mail:0,week:0})
 const num=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 const count=n=>n.toString(2).replaceAll('0','').length
 function valid(d,day){
  return !!d&&Object.keys(d).length===5&&num(d.found,4095)&&num(d.mail,7)&&num(d.week,Math.ceil(day/7))&&
   [d.days,d.branch].every(a=>Array.isArray(a)&&a.length===3)&&d.days.every((t,i)=>num(t,day)&&num(d.branch[i],2)&&
    (t?d.branch[i]!==0&&count(d.found)>i&&(!(d.mail>>i&1)||t<day):!d.branch[i]&&!(d.mail>>i&1)))
 }
 const available=(a,i)=>num(i,11)&&(i===0||!!(a.visited>>i&1))
 const encounter=(day,i)=>{
  let seed=Math.imul(day+71,0x9e3779b1)^Math.imul(i+13,0x85ebca6b)
  seed=Math.imul(seed^(seed>>>16),0x7feb352d)
  return ((seed^(seed>>>15))>>>0)%3
 }
 const key=(day,i)=>Array.from({length:3},(_,k)=>(i+encounter(day,i)+k*(1+i%2))%3)
 const week=day=>Math.ceil(day/7)
 function act(a,s,op,i=0,choice=0){
  if(s.end!==-1||!num(i,11))return false
  const d=structuredClone(a.cove),h=structuredClone(a.home),day=s.day
  switch(op){
   case 'solve':
    if(!available(a,i)||d.found>>i&1||!Array.isArray(choice)||choice.length!==3||!key(day,i).every((v,k)=>choice[k]===v))return false
    d.found|=1<<i
    // Collections pay at the transition only; reopening the chart pays nothing.
    h.coins+=8+(count(d.found)%4===0?12:0)
    break
   case 'reply':
    if(i>=3||d.branch[i]||count(d.found)<=i||![1,2].includes(choice))return false
    d.days[i]=day;d.branch[i]=choice;break
   case 'letter':
    if(i>=3||!d.branch[i]||day<=d.days[i]||d.mail>>i&1)return false
    d.mail|=1<<i;h.coins+=10+s.friends[i]*2;break
   case 'weekly':
    if(d.week===week(day)||!eligible(a,day))return false
    d.week=week(day);h.coins+=payout(day);break
   default:return false
  }
  if(!valid(d,day)||!num(h.coins,1e12))return false
  a.cove=d;a.home=h;return true
 }
 const fair=day=>(day-1)%28>=21
 const payout=day=>fair(day)?24:15
 const fairs=['春種交換會','夏夜潮市','秋收長桌','冬日燈船']
 function challenge(sh){
  const day=s.day,d=arch.allotment,claimed=arch.cove.week===week(day)
  const group=sh.el(sh.body,'section','','week-challenge')
  sh.el(group,'h3',fair(day)?fairs[Letters.season()]+' · 季末加碼':'本週挑戰 · 港邊的一天')
  const goals=[['手帳任一小目標',arch.dailyLife.day===day&&arch.dailyLife.progress!==0],['小院找香草',d.pick===day],['小院垂釣',d.cast===day]]
  if(claimed){sh.el(group,'p','第 '+week(day)+' 週已領取，下一週從第 '+(week(day)*7+1)+' 天開始。');return}
  sh.el(group,'p','同一天完成三項，每週限領一次。未完成可隔天重試。')
  sh.el(group,'p',goals.map(([name,ok])=>(ok?'✓ ':'○ ')+name).join('　'))
  const row=sh.el(group,'div','','row')
  sh.button(row,'前往四季小院',()=>{sh.close();Allotment.show()})
  sh.button(row,'週獎勵 · '+payout(day)+' 貝幣',()=>{
   if(sh.act(()=>act(arch,s,'weekly'),'本週挑戰完成！'))Sound.work('stamp')
  },{cls:'main',off:!eligible(arch,day)})
 }
 const eligible=(a,day)=>a.allotment.pick===day&&a.allotment.cast===day&&a.dailyLife.day===day&&a.dailyLife.progress!==0
 function inlet(i,sh){
  const day=s.day,d=arch.cove,done=d.found>>i&1
  const order=key(day,i),wind=encounter(day,i)
  const row=sh.row('hero')
  sh.canvas(row,144,78,()=>{
   box(0,0,144,78,['#277c93','#5085a4','#216e80'][wind])
   for(let j=0;j<45;j++)box((j*47)%138,(j*23)%76,4,1,'#89d8d5')
   for(let j=0;j<3;j++){
    const x=26+j*46,y=34+(j===1?10:0)
    oval(x,y+4,19,14,'#164457');oval(x,y,19,14,'#ffdb8b');oval(x,y-3,16,12,'#81b568')
    const mark=order[j]
    if(mark===0)for(let a=0;a<3;a++)box(x-8+a*2,y-6+a*3,13,2,'#136c94')
    if(mark===1)for(let a=0;a<5;a++)for(const side of [-1,1])box(x+side*a*2,y-2-a,3,2,'#fff8e1')
    if(mark===2){box(x-4,y-11,9,12,ink);box(x-3,y-10,7,9,'#ffb448');box(x,y-9,1,6,cream)}
    if(done||sh.state.code.length>j)box(x-4,y+8,9,2,'#fff9d9')
   }
   if(done){box(120,56,15,10,wood);box(120,60,15,2,'#fdc249');box(126,60,3,4,cream)}
  },'從左至右的地標為'+order.map(n=>signs[n]).join('、'))
  const side=sh.el(row,'div','','side')
  sh.el(side,'strong',Arch.islands[i]+' · '+['漂木指向潮洞','海霧裡傳來鳥鳴','漁人送來半張海圖'][wind])
  if(done){
   sh.el(side,'p','暗礁後方的航道已開通。收藏了'+relics[i]+'。')
   sh.button(side,'走進潮洞',()=>{sh.state.inside=true;sh.draw()})
   return
  }
  sh.el(side,'p','從左至右，依地標開啟石門。三條藍線是浪花，白翼是海鳥，金色的是燈火。')
  sh.el(side,'strong',sh.state.code.map(n=>signs[n]).join(' → ')||'等待第一個記號')
  signs.forEach((name,k)=>sh.button(side,name,()=>{
   const code=[...sh.state.code,k]
   if(order[code.length-1]!==k){sh.state.code=[];sh.draw();sh.note('潮水沖走了腳印，請從左邊重來。');return}
   sh.state.code=code
   if(code.length===3){
    sh.state.code=[]
    sh.act(()=>act(arch,s,'solve',i,code),'找到'+relics[i]+' · 8 貝幣')
   }else sh.draw()
  }))
 }
 function grotto(i,sh){
  const lines=['石壁上刻著最早的燈號，三短一長。','岩縫送來汽笛的回聲。','松脂把遠航的樹葉封在石頭裡。','小魚沿著潮池的月光游動。','風箏線一直通到洞頂。','鐘聲從腳下的水面傳來。','退潮後，腳印裡長出雪白的晶體。','帆布織著一行遇難船員的名字。','石心裡有顆種子，仍留著一點綠。','鯨歌在岩穴裡繞了一整夜。','海水把星光投上石壁。','最後一封信的收件人，是下一位旅人。']
  const hero=sh.row('hero')
  sh.canvas(hero,144,72,()=>{
   box(0,0,144,72,'#192443');box(0,51,144,21,'#19465f')
   for(let n=0;n<24;n++){
    const h=5+(n*17+i*13)%19
    box(n*6,0,6,h,'#364162');box(n*6,h,4,2,'#506687')
    box(n*6,52+n%6*3,4,1,'#4888aa')
   }
   for(const x of [14,30,104,120]){
    const h=12+(x+i*7)%20
    box(x,54-h,8,h,['#779dfa','#64d7bc','#db99c3'][i%3]);box(x,54-h,2,h,cream)
   }
   box(46,49,49,6,wood);box(46,48,49,1,cream);person(70,48,3,0,0)
  },Arch.islands[i]+'的潮洞')
  const side=sh.el(hero,'div','','side')
  sh.el(side,'strong',Arch.islands[i]+' · '+relics[i])
  sh.el(side,'p',lines[i],'say')
  sh.button(side,'沿原路回去',()=>{sh.state.inside=false;sh.draw()})
 }
 function show(tab=0){
  return Sheet.open({id:'cove',title:'暗礁郵路',tabs:['藏寶圖','居民回信','海藏圖鑑'],tab,paint(sh){
   const d=arch.cove
   sh.state.code??=[];sh.state.isle??=0
   sh.el(sh.body,'strong','航道 '+count(d.found)+' / 12　回信 '+count(d.mail)+' / 3')
   if(!sh.tab){
    if(sh.state.inside)return grotto(sh.state.isle,sh)
    const bar=sh.row()
    Arch.islands.forEach((n,i)=>{if(available(arch,i))sh.button(bar,n,()=>{sh.state.isle=i;sh.state.code=[];sh.draw()},{on:i===sh.state.isle})})
    inlet(sh.state.isle,sh)
    sh.button(sh.row(),'航海調查其他島嶼',()=>{sh.close();Letters.chart()})
   }else if(sh.tab===1){
    tales.forEach(([who,friend,prompt,a,b,left,right,remark,thanks],i)=>{
     sh.el(sh.body,'h3',who)
     if(count(d.found)<=i){sh.el(sh.body,'p','找到 '+(i+1)+' 件海藏後開信。');return}
     if(!d.branch[i]){
      sh.el(sh.body,'p',who+'：「'+prompt+'」','say')
      const row=sh.row()
      ;[a,b].forEach((label,k)=>sh.button(row,label,()=>sh.act(()=>act(arch,s,'reply',i,k+1),'已寄出，明天再來收信。')))
     }else{
      sh.el(sh.body,'p','第 '+d.days[i]+' 天，你選了「'+(d.branch[i]===1?a:b)+'」。'+(d.branch[i]===1?left:right))
      sh.el(sh.body,'p',friend+'：「'+remark+'」\n'+who+'：「'+thanks+'」','say')
      if(s.friends[i]>=2)sh.el(sh.body,'p',who+'悄悄留了一句話：「'+['明年一起來種第一排吧。','下次出航，船首的位置留給你。','來聽我哼完最後一段吧。'][i]+'」','memories')
      if(d.mail>>i&1)sh.el(sh.body,'strong','已收到謝禮')
      else if(s.day>d.days[i])sh.button(sh.row(),'收下回禮 · '+(10+s.friends[i]*2)+' 貝幣',()=>sh.act(()=>act(arch,s,'letter',i)))
      else sh.el(sh.body,'p','明天有回信。')
     }
    })
   }else{
    sh.el(sh.body,'p','每開通四條航道，另獲 12 貝幣。'+(d.found===4095?'海藏全數收齊':'下一階段還需 '+(4-count(d.found)%4)+' 件'))
    const list=sh.row('list')
    relics.forEach((name,i)=>sh.el(list,'div',Arch.islands[i]+' · '+(d.found>>i&1?name:available(arch,i)?'可探索':'請先登岸調查'),'line'))
   }
  }})
 }
 return {challenge,payout,fair,start,valid,act,available,encounter,key,show,eligible,week,count}
})()
if(typeof module!=='undefined')module.exports=Cove
