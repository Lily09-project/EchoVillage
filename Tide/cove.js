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
 const encounter=(day,i)=>(Math.imul(day,31)+i*7>>>0)%3
 const key=(day,i)=>Array.from({length:3},(_,k)=>(i+encounter(day,i)+k*(1+i%2))%3)
 const week=day=>Math.ceil(day/7)
 function act(a,s,op,i=0,choice=0){
  if(s.end!==-1||!num(i,11))return false
  const d=structuredClone(a.cove),h=structuredClone(a.home),day=s.day
  switch(op){
   case 'solve':
    if(!available(a,i)||d.found>>i&1||!Array.isArray(choice)||choice.length!==3||!key(day,i).every((v,k)=>choice[k]===v))return false
    d.found|=1<<i;h.coins+=8;break
   case 'reply':
    if(i>=3||d.branch[i]||count(d.found)<=i||![1,2].includes(choice))return false
    d.days[i]=day;d.branch[i]=choice;break
   case 'letter':
    if(i>=3||!d.branch[i]||day<=d.days[i]||d.mail>>i&1)return false
    d.mail|=1<<i;h.coins+=10+s.friends[i]*2;break
   case 'weekly':
    if(d.week===week(day)||!eligible(a,day))return false
    d.week=week(day);h.coins+=15;break
   default:return false
  }
  if(!valid(d,day)||!num(h.coins,1e12))return false
  a.cove=d;a.home=h;return true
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
  if(done){sh.el(side,'p','暗礁後方的航道已開通。收藏了'+relics[i]+'。');return}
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
 function show(tab=0){
  return Sheet.open({id:'cove',title:'暗礁郵路',tabs:['藏寶圖','居民回信','海藏圖鑑'],tab,paint(sh){
   const d=arch.cove
   sh.state.code??=[];sh.state.isle??=0
   sh.el(sh.body,'strong','航道 '+count(d.found)+' / 12　回信 '+count(d.mail)+' / 3')
   if(!sh.tab){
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
      if(d.mail>>i&1)sh.el(sh.body,'strong','已收到謝禮')
      else if(s.day>d.days[i])sh.button(sh.row(),'收下回禮 · '+(10+s.friends[i]*2)+' 貝幣',()=>sh.act(()=>act(arch,s,'letter',i)))
      else sh.el(sh.body,'p','明天有回信。')
     }
    })
   }else{
    const list=sh.row('list')
    relics.forEach((name,i)=>sh.el(list,'div',Arch.islands[i]+' · '+(d.found>>i&1?name:available(arch,i)?'可探索':'請先登岸調查'),'line'))
   }
  }})
 }
 return {start,valid,act,available,encounter,key,show,eligible,week,count}
})()
if(typeof module!=='undefined')module.exports=Cove
