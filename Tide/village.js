'use strict'
const Village=(()=>{
 const stores='蔬果攤 香草坊 沙拉屋 豆食堂 果醬舖 鮮榨吧 農家廚房 烘焙坊 蜂蜜屋 露天茶座'.split(' ')
 const skills=stores.concat('交際 送禮 營造 管理 議事'.split(' '))
 const goods=()=>(typeof module==='undefined'?Fields:require('./fields.js')).crops.concat('雞蛋','鮮奶','蜂蜜')
 const towns=()=>typeof module==='undefined'?Arch:require('./arch.js')
 const works=['遮雨棚・每日多一客','共享冰庫・貨架擴至 24 件','晨間渡輪・提高出價','村民會館・談心多一點好感']
 const chapters=[
  ['風吹走了第一張招牌。小禾撿回碎木，問新牌該寫什麼。','鄰里食堂・多一客','手工精選・出價加一'],
  ['阿湊說夜船又要靠港，空著的棧橋怎麼用？','加開夜市・多一客','預約提貨・出價加一'],
  ['桑婆婆打開舊帳本。下一代會如何記住這條街？','萬家共席・多一客','百年商號・出價加一']
 ]
 const array=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
 const blank=()=>({owned:false,item:-1,count:0,rate:1,staff:-1,sold:0,gross:0,wages:0,guest:-1,visited:0})
 const person=()=>({bond:0,met:0,gift:-1,given:0,promise:0})
 const start=()=>({day:0,bank:0,shops:array(10,blank),folk:array(24,person),xp:Array(15).fill(0),built:0,votes:[]})
 const total=v=>v.shops.reduce((n,t)=>n+t.sold,0)
 const friends=v=>v.folk.filter(p=>p.bond>=20).length
 const gates=v=>[total(v)>=5,v.built>=2&&friends(v)>=2,total(v)>=500&&v.built===4&&friends(v)>=8]
 const num=(x,max=1e12)=>Number.isSafeInteger(x)&&x>=0&&x<=max
 const list=(x,n,test)=>Array.isArray(x)&&x.length===n&&Array.from(x).every(test)
 const shape=(x,model)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===Object.keys(model).length&&Object.keys(model).every(k=>Object.hasOwn(x,k))
 const cap=v=>v.built>=2?24:12
 const hired=(v,j)=>v.shops.some(t=>t.staff===j)
 function valid(v,day=1e9){
  if(!num(day,1e9)||!day||!shape(v,start())||!num(v.day,day)||!num(v.bank)||!num(v.built,4)||
   !list(v.xp,15,x=>num(x,500))||!list(v.folk,24,p=>shape(p,person())&&num(p.bond,100)&&num(p.met,v.day)&&
   num(p.given,v.day)&&Number.isInteger(p.gift)&&num(p.gift+1,39)&&!!p.given===(p.gift!==-1)&&
   num(p.promise,2)&&(!p.promise||p.bond>=5)))return false
  const assigned=new Set()
  if(!list(v.shops,10,t=>{
   if(!shape(t,blank()))return false
   if(!t.owned)return Object.entries(blank()).every(([k,val])=>t[k]===val)
   if(t.staff!==-1){
    if(!num(t.staff,23)||v.folk[t.staff].bond<5||assigned.has(t.staff)||!t.wages)return false
    assigned.add(t.staff)
   }
   return t.owned===true&&num(t.rate,2)&&num(t.count,cap(v))&&(t.count?num(t.item,38):t.item===-1)&&
    num(t.sold)&&num(t.gross)&&num(t.wages)&&num(t.visited)&&t.visited>=t.sold&&
    (t.visited?num(t.guest,23):t.guest===-1)&&t.gross>=t.sold*5&&t.gross<=t.sold*18
  }))return false
  return v.shops.every((t,i)=>v.xp[i]===Math.min(500,t.sold*2)&&t.visited<=9*Math.max(0,v.day-1)&&t.wages<=4*v.day)&&
   v.xp[12]===125*v.built&&v.bank<=v.shops.reduce((n,t)=>n+t.gross,0)&&Array.isArray(v.votes)&&v.votes.length<=3&&
   list(v.votes,v.votes.length,(x,i)=>num(x,1)&&gates(v)[i])&&
   v.xp[14]===Math.min(500,20*(v.votes.length+v.folk.filter(p=>p.promise).length))&&
   (v.day>0||(!v.built&&!v.shops.some(t=>t.owned)&&!v.folk.some(p=>p.bond)&&!v.xp.some(Boolean)))
 }
 const level=(v,i)=>Math.floor(v.xp[i]/10)
 const train=(v,i,n)=>{v.xp[i]=Math.min(500,v.xp[i]+n)}
 const value=i=>i<36?4+i%3*2:[5,7,9][i-36]
 const specialty=(i,j)=>j%10===i
 const favorite=j=>(j*7+4)%39
 const fee=i=>i*25
 const price=t=>value(t.item)+[1,4,9][t.rate]
 const wage=v=>4-Math.floor(level(v,13)/25)
 const visitors=(v,i,day)=>{
  const t=v.shops[i],n=2+Number(v.built>=1)+v.votes.filter(x=>x===0).length+(t.staff<0?0:2)
  const pool=array(24,k=>(day*5+i*7+k)%24).filter(j=>!hired(v,j))
  const extra=pool.slice(n).find(j=>v.folk[j].promise===1&&specialty(i,favorite(j)))
  return pool.slice(0,n).concat(extra===undefined?[]:[extra])
 }
 function offer(v,i,j,day){
  const id=v.shops[i].item,p=v.folk[j]
  return value(id)+1+(day+i+j)%4+2*specialty(i,id)+2*(id===favorite(j))+
   Number(Math.floor(id/9)===Math.floor((day-1)/28)%4)+Math.floor(p.bond/25)+
   Number(p.promise===2)+Number(v.built>=3)+v.votes.filter(x=>x===1).length+Math.floor(level(v,i)/20)
 }
 // Each display contract lasts at most one season, even after a billion-day absence.
 function settle(v,day){
  for(let d=v.day;d<Math.min(day,v.day+28);d++){
   for(const [i,t] of v.shops.entries()){
    if(!t.count)continue
    for(const j of visitors(v,i,d)){
     t.guest=j;t.visited++
     const pay=price(t)
     if(pay>offer(v,i,j,d))continue
     t.gross+=pay;v.bank+=pay;t.sold++;train(v,i,2)
     if(!--t.count){t.item=-1;break}
    }
   }
   for(const t of v.shops)t.staff=-1
  }
  v.day=day
 }
 function act(a,day,op,i=0,j=0){
  if(!valid(a.village,day)||!num(i,38)||!num(j,38)||!num(a.home.coins)||!list(a.fields.stock,39,x=>num(x,1e9)))return false
  const v=structuredClone(a.village),stock=a.fields.stock.slice()
  let coins=a.home.coins
  settle(v,day)
  const t=v.shops[i],p=v.folk[i]
  switch(op){
   case 'sync':break
   case 'collect':if(!v.bank)return false;coins+=v.bank;v.bank=0;break
   case 'buy':if(!t||t.owned)return false;coins-=fee(i);t.owned=true;break
   case 'load':
    if(!t?.owned||!stock[j]||(t.count&&t.item!==j)||t.count===cap(v))return false
    t.item=j;t.count++;stock[j]--;break
   case 'return':
    if(!t?.count)return false
    stock[t.item]+=t.count;t.count=0;t.item=-1;break
   case 'price':if(!t?.owned||j>2)return false;t.rate=j;break
   case 'hire':
    if(!t?.count||t.staff!==-1||j>=24||hired(v,j)||v.folk[j].bond<5)return false
    t.staff=j;t.wages+=wage(v);coins-=wage(v);train(v,13,5);break
   case 'talk':
    if(!p||p.met===day)return false
    p.met=day;p.bond+=2+Number(v.built===4)+Math.floor(level(v,10)/25);train(v,10,2);break
   case 'give':
    if(!p||p.given===day||!stock[j])return false
    stock[j]--;p.given=day;p.gift=j;p.bond+=(favorite(i)===j?6:3)+Math.floor(level(v,11)/20);train(v,11,4);break
   case 'promise':
    if(!p||p.promise||p.bond<5||j<1||j>2)return false
    p.promise=j;train(v,14,20);break
   case 'build':
    if(v.built>=works.length)return false
    coins-=buildCost(v);v.built++;train(v,12,125);break
   case 'vote':
    if(!gates(v)[v.votes.length]||j>1)return false
    v.votes.push(j);train(v,14,20);break
   default:return false
  }
  if(p)p.bond=Math.min(100,p.bond)
  if(!num(coins)||!valid(v,day)||stock.some(n=>n>1e9))return false
  a.village=v;a.home.coins=coins;a.fields.stock=stock
  return true
 }
 const buildCost=v=>60*(1+v.built)-level(v,12)
 function save(a,day,commit,...args){
  const old=a.village,coins=a.home.coins,stock=a.fields.stock
  if(!act(a,day,...args))return false
  let ok=false
  try{ok=commit();return !!ok}
  finally{if(!ok){a.village=old;a.home.coins=coins;a.fields.stock=stock}}
 }
 function open(){
  const names=towns().people.map(row=>row[0]),items=goods(),day=s.day
  if(arch.village.day!==day&&!save(arch,day,commitVoyage,'sync'))return panel('無法結帳','請確認儲存空間，再重新開啟商會。')
  const show=(title,text,choices,back)=>panel(title,'第 '+day+' 天 · '+arch.home.coins+' 貝幣\n'+text,
   back?[...choices,['回上一頁',back]]:choices)
  const button=(label,next,...args)=>[label,()=>{
   if(save(arch,day,commitVoyage,...args))next()
   else panel('交易未完成','請確認餘額、庫存與存檔空間。進度未變更。',[['重試前返回',next]])
  }]
  function main(){
   const v=arch.village
   show('港邊商會','累計售出 '+total(v)+' 件 · 可領 '+v.bank+' 貝幣\n先免費開蔬果攤，將田園收成上架，回紅屋睡一晚再查看帳簿。每次開商會最多補算 28 天。',[
    ['十間店舖',street],['村民行程',folk],['公共建設',council],['職人手帳',journal],
    ...(v.bank?[button('領取營收 '+v.bank,main,'collect')]:[])])
  }
  function street(){
   show('十間店舖','主打品出價加二。每間店可選一種商品上架。',stores.map((name,i)=>{
    const t=arch.village.shops[i]
    return [name+' · '+(!t.owned?fee(i)+' 貝幣':t.count?items[t.item]+' × '+t.count:'待補貨'),()=>shop(i)]
   }),main)
  }
  function select(title,eligible,fn,back){
   const choices=items.flatMap((name,id)=>arch.fields.stock[id]&&eligible(id)?[fn(name,id)]:[])
   show(title,choices.length?'請選一件商品。':'請先去田園收成或餵養動物。',choices,back)
  }
  function shop(i){
   const v=arch.village,t=v.shops[i],again=()=>shop(i)
   const note='主打 '+items.filter((_,j)=>specialty(i,j)).join('、')
   if(!t.owned)return show(stores[i],note,[button('開店 · '+fee(i)+' 貝幣',again,'buy',i)],street)
   const choices=[]
   let detail='\n貨架空著'
   if(t.count){
    detail='\n'+items[t.item]+' × '+t.count+' / '+cap(v)+' · 單價 '+price(t)+'\n今日預估出價　'+visitors(v,i,day).map(j=>names[j]+offer(v,i,j,day)).join('、')
    choices.push(...['薄利','平價','精品'].map((n,j)=>button(n+' '+price({...t,rate:j})+(j===t.rate?' ✓':''),again,'price',i,j)))
    if(t.count<cap(v)&&arch.fields.stock[t.item])choices.push(button('補一件',again,'load',i,t.item))
    if(t.staff<0)choices.push(['聘請店員',()=>{
     const candidates=v.folk.flatMap((p,j)=>p.bond>=5&&!hired(v,j)?[button(names[j],again,'hire',i,j)]:[])
     show('今日輪班','好感達 5 可聘用。預付一日工資 '+wage(v)+' 貝幣，多招攬兩客。當班者不購物，撤貨不退薪。',candidates,again)
    }])
    choices.push(button('全數撤回',again,'return',i))
   }else choices.push(['上架',()=>select('選擇商品',()=>true,(n,j)=>button(n+' × '+arch.fields.stock[j],again,'load',i,j),again)])
   show(stores[i],note+detail+'\n當班 '+(names[t.staff]||'自營')+' · 末位來客 '+(names[t.guest]||'尚無')+
    '\n累計 '+t.visited+' 人次 · 售 '+t.sold+' 件 · 收入 '+t.gross+' · 工資 '+t.wages,choices,street)
  }
  function folk(){
   show('村民行程','每天可以聊天、送禮各一次。',names.map((n,i)=>[n+' ♥ '+arch.village.folk[i].bond,()=>meet(i)]),main)
  }
  function meet(i){
   const v=arch.village,p=v.folk[i],again=()=>meet(i),choices=[]
   const plan=hired(v,i)?'今天在'+stores[v.shops.findIndex(t=>t.staff===i)]+'幫忙':array(3,k=>'早午晚'[k]+'・'+towns().schedule(i,k,Letters.weather())).join('　')
   if(p.met!==day)choices.push(button('聊聊近況',again,'talk',i))
   if(p.given!==day)choices.push(['送禮',()=>select('挑選禮物',()=>true,(n,j)=>button(n,again,'give',i,j),again)])
   const promises=['','常去'+stores[favorite(i)%10]+'捧場','每件多付一貝']
   if(p.bond>=5&&!p.promise)choices.push(...[1,2].map(j=>button('約定・'+promises[j],again,'promise',i,j)))
   show(names[i]+' ♥ '+p.bond,plan+'\n「我最喜歡'+items[favorite(i)]+'。'+(p.given?'第 '+p.given+' 天你送的'+items[p.gift]+'，我還記得。':'')+'」\n'+
    (p.met?'上次聊天在第 '+p.met+' 天。':'')+(p.promise?'約好了要'+promises[p.promise]:'好感達 5 可約定一次。'),choices,folk)
  }
  function council(){
   const v=arch.village,k=v.votes.length,choices=[]
   if(v.built<4)choices.push(button('興建 '+works[v.built]+' · '+buildCost(v)+' 貝幣',council,'build'))
   const history=v.votes.map((x,i)=>chapters[i][x+1])
   if(gates(v)[k])choices.push(...[0,1].map(j=>button(chapters[k][j+1],council,'vote',0,j)))
   show('公共建設',works.slice(0,v.built).concat(history).join('\n')+'\n'+
    (k===3?'港邊商街的故事已收入村史。':gates(v)[k]?chapters[k][0]+'（永久選擇）':['售出 5 件開會','完成兩項建設，結交兩位好友','售出 500 件，完成四項建設，結交八位好友'][k])+'\n好感達 20 成為好友。',choices,main)
  }
  function journal(){
   const v=arch.village
   show('職人手帳','每級 10 點，滿級 50。成交提升各店出價，交際與送禮增加好感，營造及管理降低成本。\n'+
    skills.map((n,i)=>n+' '+level(v,i)).join('　')+'\n百年商街目標\n千件出貨 '+total(v)+'/1000　全村好友 '+friends(v)+'/24\n十店開張 '+v.shops.filter(t=>t.owned).length+'/10　全職精通 '+v.xp.filter(x=>x===500).length+'/15',[],main)
  }
  main()
 }
 return {start,valid,open,act,save,visitors,offer}
})()
if(typeof module!=='undefined')module.exports=Village
