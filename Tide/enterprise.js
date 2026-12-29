'use strict'
// Farm and retail use one wallet. Display stock leaves the warehouse immediately.
const Enterprise=(()=>{
 const farm=()=>typeof module==='undefined'?Homestead:require('./homestead.js')
 const names='麵包店 咖啡館 花店 魚市場 餐廳 家具店 服裝店 旅館 農產行 船具店'.split(' ')
 const goods='番薯麵包 香草拿鐵 乾燥花 海魚拼盤 香煎蔬菜 松木椅 染布衫 住宿券 時蔬盒 防水帆'.split(' ')
 const sources=[0,11,13,-1,3,-2,10,14,2,-2]
 const crew='阿穗 芝芝 花芽 舟平 栗子 北森 織羽 夢子 禾風 洋一'.split(' ')
 const zeros=n=>Array(n).fill(0)
 const start=()=>({last:0,assistant:-1,facilities:0,stock:zeros(10),shelf:zeros(10),quality:zeros(10),price:zeros(10),shops:zeros(10),shift:zeros(10),sale:zeros(10),sold:zeros(10),seed:zeros(24),cargo:null,contracts:0,income:0,cost:0,log:[],harvest:0,award:0})
 const keys=Object.keys(start()),num=(n,m=1e12)=>Number.isSafeInteger(n)&&n>=0&&n<=m
 const arr=(v,n,m)=>Array.isArray(v)&&v.length===n&&Array.from(v).every(k=>num(k,m))
 const order=day=>(day*7+3)%10
 function valid(d,day=1e9){
  return !!d&&Object.keys(d).length===keys.length&&keys.every(k=>Object.hasOwn(d,k))&&num(d.last,day)&&Number.isInteger(d.assistant)&&d.assistant>=-1&&d.assistant<=2&&
   num(d.facilities,31)&&arr(d.seed,24,3)&&arr(d.stock,10,999)&&arr(d.shelf,10,12)&&arr(d.quality,10,2)&&arr(d.price,10,2)&&arr(d.shops,10,1)&&arr(d.shift,10,2)&&arr(d.sale,10,day)&&arr(d.sold,10,1e9)&&
   d.shops.every((v,i)=>v||!(d.shelf[i]||d.stock[i]||d.shift[i]||d.sale[i]||d.sold[i]||d.price[i]||d.quality[i]))&&
   [d.income,d.cost,d.harvest].every(n=>num(n))&&num(d.contracts,day)&&num(d.award,Math.floor(day/112))&&
   (d.cargo===null||arr(d.cargo,2,day+10)&&d.cargo[0]>0&&d.cargo[0]<=day&&d.cargo[1]===order(d.cargo[0])&&!!d.shops[d.cargo[1]])&&
   Array.isArray(d.log)&&d.log.length<=28&&d.log.every((v,i)=>arr(v,4,1e12)&&v[0]>0&&v[0]<=day&&v[1]<=10&&v[2]<=1&&(!i||v[0]>=d.log[i-1][0]))
 }
 const base=i=>10+i*2
 const area=(i,day)=>(i+Math.floor((day-1)/7))%3
 const districts=['回聲港','白鹽港','紅帆埠']
 const margin=(d,i,day)=>90+(day*11+i*7+area(i,day)*5)%31+Math.min(15,d.contracts)-Math.min(20,d.sold[i]%21)
 const quote=(d,i,day)=>Math.round(base(i)*[1.35,1.7,2.15][d.price[i]]*(margin(d,i,day)+d.quality[i]*15)/100)
 const demand=(d,i,day)=>Math.max(0,Math.min(8,Math.floor((margin(d,i,day)-65)/10)+d.quality[i]-2*d.price[i]))
 const facilities=['溫室','蜂箱','魚塭','雞舍','牛棚']
 const fee=[85,55,75,60,95]
 function pay(t,k,n){
  const d=t.enterprise
  if(!num(t.home.coins+n)||!num(d[n>=0?'income':'cost']+Math.abs(n)))return false
  t.home.coins+=n
  if(n){
   d[n>0?'income':'cost']+=Math.abs(n)
   d.log.push([t.day,k,Number(n>0),Math.abs(n)])
   if(d.log.length>28)d.log.shift()
  }
  return true
 }
 function sell(t,i,staff){
  const d=t.enterprise,n=Math.min(d.shelf[i],demand(d,i,t.day))
  if(!n||d.sale[i]===t.day)return false
  const amount=quote(d,i,t.day)*n
  // Check that revenue can post before writing the payroll entry.
  if(staff&&(!num(d.income+amount)||!num(t.home.coins-5+amount)||!pay(t,i,-5)))return false
  if(!pay(t,i,amount))return false
  d.shelf[i]-=n;d.sold[i]+=n;d.sale[i]=t.day
  return true
 }
 function work(t,s,op,i,j){
  const d=t.enterprise,H=farm(),h=t.homestead,day=s.day
  if(op==='assistant'){
   if(!num(i,2))return false
   d.assistant=d.assistant===i?-1:i;return true
  }
  if(op==='build'){
   if(!num(i,4)||d.facilities&(1<<i)||!pay(t,10,-fee[i]))return false
   d.facilities|=1<<i;return true
  }
  if(op==='breed'||op==='plant'){
   if(!num(i,23))return false
   if(op==='breed'){
    if(d.seed[i]===3)return false
    for(let n=0;n<2;n++){
     const k=H.best(h,i)
     if(k===undefined)return false
     h.store[i*3+k]--
    }
    d.seed[i]++;return true
   }
   const slot=h.beds.indexOf(null),before=t.home.coins
   if(slot<0||!H.act(t,s,'plant',slot,i))return false
   const cost=t.home.coins-before;t.home.coins=before
   const p=t.homestead.beds[slot]
   p[5]=Math.min(3,1+d.seed[i]);if(d.seed[i]===3)p[1]++
   return pay(t,10,cost)
  }
  if(!num(i,9))return false
  if(op==='open'){
   if(d.shops[i]||!pay(t,i,-35-i*5))return false
   d.shops[i]=1;return true
  }
  if(!d.shops[i])return false
  switch(op){
   case 'buy':if(!pay(t,i,-base(i)))return false;d.stock[i]++;break
   case 'process':{
    const crop=sources[i]
    if(crop<0){
     if(!s.bag[-crop])return false
     s.bag[-crop]--
    }else{
     const q=H.best(h,crop)
     if(q===undefined)return false
     h.store[crop*3+q]--
     d.quality[i]=Math.max(q,d.quality[i])
    }
    d.stock[i]+=2;break
   }
   case 'stock':if(!d.stock[i]||d.shelf[i]>=12)return false;d.stock[i]--;d.shelf[i]++;break
   case 'return':if(!d.shelf[i])return false;d.stock[i]++;d.shelf[i]--;break
   case 'price':if(!num(j,2)||d.price[i]===j||d.sale[i]===day)return false;d.price[i]=j;break
   case 'shift':if(!num(j,2)||d.shift[i]===j)return false;d.shift[i]=j;break
   case 'sell':return sell(t,i,false)
   case 'dispatch':
    if(d.cargo||i!==order(day)||d.stock[i]<4||!pay(t,i,-6))return false
    d.stock[i]-=4;d.cargo=[day,i];break
   default:return false
  }
  return true
 }
 function change(a,s,fn){
  if(s.end!==-1||!arr(s.bag,3,1e10)||!num(s.day,1e9)||!s.day||!valid(a.enterprise,s.day))return false
  const H=farm(),t=structuredClone({day:s.day,enterprise:a.enterprise,home:a.home,homestead:a.homestead})
  Object.assign(t,{calling:a.calling,study:a.study})
  const b={...s,bag:s.bag.slice()}
  if(!fn(t,b)||!valid(t.enterprise,s.day)||!H.valid(t.homestead,s.day)||!num(t.home.coins)||!arr(b.bag,3,1e10))return false
  a.home=t.home;a.homestead=t.homestead;a.enterprise=t.enterprise;s.bag=b.bag
  return true
 }
 const act=(a,s,op,i,j)=>change(a,s,(t,b)=>work(t,b,op,i,j))
 const scheduled=(mode,day)=>mode===1||mode===2&&day%7===0
 function wake(a,s){
  if(!a.enterprise||s.day<=a.enterprise.last)return false
  return change(a,s,(t,b)=>{
   const d=t.enterprise,H=farm(),day=s.day
   d.last=day
   if(d.cargo&&d.cargo[0]+2<=day){
    const i=d.cargo[1]
    if(pay(t,i,base(i)*7+10)){d.contracts++;d.cargo=null}
   }
   if(d.facilities||d.assistant>=0)t.homestead=structuredClone(H.settle(t.homestead,day))
   if(d.facilities&1)for(const p of t.homestead.beds)if(p){p[2]=1;p[4]=0}
   for(let n=1;n<5;n++){
    const i=[0,1,3,0,4][n]
    if(d.facilities&(1<<n)&&day%[1,3,4,2,5][n]===0&&d.shops[i]&&d.stock[i]<999)d.stock[i]++
   }
   if(d.assistant>=0&&t.home.coins>=4){
    let jobs=0
    for(let k=0;k<t.homestead.beds.length;k++){
     const p=t.homestead.beds[k]
     if(!p)continue
     if(d.assistant!==1&&H.ripe(t.homestead,k,day)&&H.act(t,b,'harvest',k)){jobs++;d.harvest++;continue}
     if(d.assistant!==0&&p[4]&&H.act(t,b,'pick',k))jobs++
    }
    if(d.assistant===2&&H.act(t,b,'water'))jobs++
    if(jobs)pay(t,10,-4)
   }
   for(let i=0;i<10;i++)if(scheduled(d.shift[i],day)&&t.home.coins>=5&&t.home.coins+quote(d,i,day)*8<=1e12)sell(t,i,true)
   if(day%112===0&&d.harvest>=10&&pay(t,10,80))d.award++
   return true
  })
 }
 function open(){
  return Sheet.open({id:'enterprise',title:'港口商會',tabs:['我的商店','農場助手','商船訂單','收支帳本'],paint(sh){
   const d=arch.enterprise,day=s.day,H=farm()
   const text=t=>sh.el(sh.body,'p',t)
   const action=(row,label,op,i,j,off=false)=>sh.button(row,label,()=>sh.act(()=>act(arch,s,op,i,j),label+' · 已記帳'),{off})
   const select=(values,key)=>{
    const picker=sh.el(sh.row(),'select')
    picker.setAttribute('aria-label',key)
    values.forEach((v,i)=>picker.add(new Option(v,i)))
    picker.selectedIndex=sh.state[key]??0
    picker.onchange=()=>{sh.state[key]=picker.selectedIndex;sh.draw()}
    return picker.selectedIndex
   }
   if(!sh.tab){
    const i=select(names.map((n,k)=>n+(d.shops[k]?' · 營業中':' · 招租')),'商店')
    const price=quote(d,i,day),buyers=demand(d,i,day)
    sh.canvas(sh.row('hero'),176,68,()=>{
     box(0,0,176,68,'#9cdce0');box(0,44,176,24,'#e8bb81')
     box(12,10,104,46,'#734035');box(16,15,96,36,'#98593e')
     for(let n=0;n<12;n++){
      const x=4+10*n,col=n%2?'#fff1ce':['#bc4342','#396e88','#508359'][i%3]
      box(x,6,10,12,col);oval(x+5,18,5,3,col)
      if(n<d.shelf[i]){const u=23+n%6*16,v=30+12*Math.floor(n/6);oval(u,v,5,4,['#f2bf55','#ba75a6','#75ab76'][i%3]);box(u-2,v-2,2,1,cream)}
     }
     box(10,48,108,8,'#512e35');box(10,48,108,2,'#e79257')
     if(d.shops[i])Wardrobe.figure(139,56,Wardrobe.current())
     if(buyers&&d.shelf[i])Townsfolk.draw((day+i)%100,162,61,0,0,-1,0)
    })
    text(districts[area(i,day)]+' · '+goods[i]+'　售價 '+price+'　預估客量 '+buyers+'　品牌 '+['街坊','精選','招牌'][d.quality[i]])
    if(!d.shops[i])return action(sh.row(),'開設'+names[i]+' · '+(35+i*5),'open',i)
    text('庫存 '+d.stock[i]+'　貨架 '+d.shelf[i]+'/12　累計售出 '+d.sold[i])
    const row=sh.row(),src=sources[i]
    action(row,'進貨 · '+base(i),'buy',i)
    action(row,'加工 '+(src<0?['','銀魚','松木'][-src]:H.crops[src])+' → 2 份','process',i)
    action(row,'上架','stock',i,null,!d.stock[i]||d.shelf[i]>=12)
    action(row,'退回倉庫','return',i,null,!d.shelf[i])
    const prices=sh.row()
    ;['平價','標準','精品'].forEach((n,k)=>action(prices,(k===d.price[i]?'✓ ':'')+n,'price',i,k,d.sale[i]===day||k===d.price[i]))
    action(prices,d.sale[i]===day?'今日已結帳':'招呼客人','sell',i,null,!d.shelf[i]||!buyers||d.sale[i]===day)
    text(crew[i]+' · 排班從明天生效。自動成交才收 5 貝幣。高品質原料可提升品牌。')
    const shifts=sh.row()
    ;['自行經營','每日上工','每週第七天'].forEach((n,k)=>action(shifts,(k===d.shift[i]?'✓ ':'')+n,'shift',i,k,d.shift[i]===k))
   }else if(sh.tab===1){
    text('助手每天清晨協助露天農地，有工作才付 4 貝幣。再次選擇可停班。累計採收 '+d.harvest+' 畦，年度獎 '+d.award+' 次。')
    const row=sh.row()
    ;['採收','除蟲','採收、除蟲與澆水'].forEach((n,k)=>action(row,(k===d.assistant?'✓ ':'')+n,'assistant',k))
    sh.button(row,'走訪農地',()=>{sh.close();H.open()})
    const crop=select(H.crops,'品種')
    text('育種 '+d.seed[crop]+'/3　每次消耗兩份，優先選高品質。滿級加速一天。')
    const actions=sh.row()
    action(actions,'選育 '+H.crops[crop],'breed',crop)
    action(actions,'種在空地 · '+(10+2*(crop%5)),'plant',crop)
    text('溫室每天防蟲補水。蜂箱、魚塭、雞舍、牛棚每 3、4、2、5 天供貨給咖啡館、魚市場、麵包店、餐廳各一份，需先開店。')
    const build=sh.row()
    facilities.forEach((f,k)=>action(build,f+(d.facilities&(1<<k)?' ✓':' · '+fee[k]),'build',k,null,!!(d.facilities&(1<<k))))
   }else if(sh.tab===2){
    const i=order(day)
    text('商會聲望 '+d.contracts+'　每完成一單，售價係數提高一點，最多十五點。')
    if(d.cargo)return text(goods[d.cargo[1]]+' × 4 已出港，第 '+(d.cargo[0]+2)+' 天自動結款。')
    text(districts[area(i,day)]+' 急件 · '+goods[i]+' × 4　來自 '+names[i]+'，倉庫有 '+d.stock[i]+' 份。運費 6，兩天後收入 '+(base(i)*7+10)+'。')
    action(sh.row(),'出貨','dispatch',i,null,d.stock[i]<4)
   }else{
    text('商會收入 '+d.income+'　成本 '+d.cost+'　現金淨流量 '+(d.income-d.cost))
    text('最近 28 筆，不含自備原料的價值。')
    for(const [at,i,plus,qty] of d.log.slice().reverse())sh.el(sh.body,'p','第 '+at+' 天　'+(names[i]||'農場')+'　'+(plus?'+':'−')+qty)
   }
  }})
 }
 return {start,valid,act,wake,open,order,demand,quote}
})()
if(typeof module!=='undefined')module.exports=Enterprise
