'use strict'
// The open field, pasture, new kitchen, cellar and the look of the house.
const Homestead=(()=>{
 const words=t=>t.split(' ')
 const crops=words('紫薯 蕪菁 羽衣甘藍 抱子甘藍 朝鮮薊 苤藍 荸薺 菱角 茴香 山葵 薑黃 香茅 鼠尾草 薰衣草 洋甘菊 番紅花 藍莓 覆盆子 蔓越莓 黑醋栗 葡萄 百香果 火龍果 奇異果')
 const tints=words('#8d4fb0 #f3e6f0 #3f8f58 #7fbf5a #7f9a6a #b9d98a #7a4a3a #6b3f4a #d8d86a #86b84a #e79a2c #a8c46a #8fa88a #9a78d8 #fff0a8 #e0553a #4a63c8 #e0446a #c42a4a #4a2a58 #7a3fa0 #e0a02c #e84a90 #8aa83a')
 const soils=['沙土','壤土','黏土'],grades=['普通','優良','特級']
 const feeds=[['堆肥','地力 +25',4],['魚肥','立刻多長一天',8],['花肥','收成品質升一級',10]]
 const days=i=>2+i%5
 const seed=i=>6+2*days(i)
 const worth=k=>Math.round((9+3*days(Math.floor(k/3)))*[1,1.5,2.2][k%3])
 const season=d=>Math.floor((d-1)/28)%4
 const need=(i,d)=>days(i)+(i%4===season(d)?0:1)
 // The same day always brings the same luck, so reloading changes nothing.
 const hash=(...v)=>{let n=2166136261;for(const x of v)n=Math.imul(n^(x+101),16777619);n^=n>>>13;n=Math.imul(n,1274126177);return (n^n>>>16)>>>0}

 const styles=[
  [n=>'炭烤'+n,n=>'清蒸'+n,n=>n+'燉飯',n=>'醃漬'+n,n=>'酥炸'+n,n=>'涼拌'+n,n=>n+'鹹派',n=>n+'濃湯'],
  [n=>n+'烤餅',n=>n+'奶茶',n=>n+'燉豆',n=>n+'漬鹽',n=>n+'麵包',n=>n+'蜂蜜',n=>n+'蛋糕',n=>n+'清湯'],
  [n=>n+'果醬吐司',n=>n+'塔',n=>n+'優格',n=>n+'冰沙',n=>n+'氣泡飲',n=>n+'鬆餅',n=>n+'果凍',n=>n+'熱飲']
 ]
 const effects=[['暖身','體力 +1'],['輕步','今天走路更快'],['農興','今天收成品質升一級'],['商運','今天賣價多兩成'],['漁運','今天釣魚更穩'],['親和','今天好感加倍'],['巧手','今天遊藝獎勵加倍'],['安眠','今晚露天農地多長一天']]
 const feasts=[['群島什錦鍋',[0,1,2],0],['薄暮香草盤',[8,12,13],1],['六色果盤',[16,17,18],2],['燈塔守夜湯',[6,7,9],7],['黃金海岸飯',[10,15,3],3],['花園午茶',[14,13,19],5],['遠航便當',[4,5,11],4],['慶典水果塔',[20,22,23],6]]
 const recipes=crops.flatMap((n,i)=>styles[Math.floor(i/8)].map((name,k)=>({name:name(n),need:[i],effect:k}))).concat(feasts.map(([name,need,effect])=>({name,need,effect})))
 const dishWorth=(r,q)=>r.need.reduce((n,i)=>n+worth(i*3+q),0)+(r.need.length>1?40:9)

 // Name, price, body length, height, legs, neck, ears, tail, three coats. The third coat is the rare one.
 const species=[
  ['迷你豬',40,11,6,3,0,'flop','curl',['#f0a8a0','#7a5548','#f8f0e4']],['驢子',70,14,7,7,4,'long','tuft',['#9a8f8a','#6f5a50','#e8dccc']],
  ['矮種馬',90,15,7,7,5,'point','mane',['#a86a42','#3f3430','#f0dcb8']],['梅花鹿',95,13,6,8,5,'point','dot',['#c98a55','#a5663c','#fff4e0']],
  ['孔雀',120,9,6,4,6,'crest','fan',['#2f8fa8','#4a9a5a','#f4f4f8']],['天鵝',85,12,6,3,7,'none','up',['#fbfbf6','#4a4654','#f8dce4']],
  ['垂耳兔',30,8,6,2,0,'lop','puff',['#d9b48f','#8f8a90','#fdf3e8']],['天竺鼠',24,9,5,1,0,'dot','none',['#c98a4a','#4f3f3a','#f8e8c8']],
  ['刺蝟',36,9,6,2,0,'dot','spike',['#8a6a50','#5a4a44','#f0e0cc']],['松鼠',28,7,6,2,1,'point','plume',['#b8683a','#6a6264','#f8dcc0']],
  ['陸龜',44,12,6,2,1,'none','shell',['#6f8f4a','#8a6a3f','#e8d48a']],['珠雞',32,9,7,4,2,'crest','up',['#5f5a68','#8a4a40','#eeeaf2']],
  ['鴛鴦',48,10,5,2,2,'crest','up',['#d07a3a','#4a7a8a','#f6e8d8']],['高地牛',130,17,9,5,1,'horn','tuft',['#b8602f','#4a3a34','#f4dcb0']],
  ['牧羊犬',60,12,6,5,2,'flop','plume',['#3f3a44','#a5663c','#e8e4ec']]
 ]
 const coat=([,a,b])=>Math.min(a,b)
 const show=(r,day)=>r[3]*7+r[4]*7+r[5]*3+[0,3,14][coat(r)]+hash(day,r[0],r[6])%9
 const rivals=day=>[0,1,2].map(i=>['林間牧場代表','星湖農家','南岸學徒'][i]&&38+i*13+hash(day,i,77)%16)
 const fairDay=day=>day%7===0

 const roofs=[['磚紅','#9f4244','#d96242','#ffb15c'],['海青','#235865','#277b83','#79d8ba'],['梅紫','#66406a','#a95879','#f8a075'],['森綠','#2f5a44','#4a8a5a','#a8d88a'],['麥金','#8a5a2a','#d99a35','#ffe08a'],['夜藍','#2a3560','#445a9a','#9ab8f0'],['櫻粉','#a04a6a','#e8809a','#ffd0d8'],['雪白','#7a8a98','#d8e4ec','#ffffff']]
 const yards=['無裝飾','玫瑰拱門','彩色燈串','小風車','木鞦韆','睡蓮水池','南瓜堆','雪人']
 const lofts=['原樣','老虎窗','觀星天窗','鴿舍']
 const stages=[[2,2,'新釀'],[4,3.5,'陳釀'],[7,6,'珍藏']]
 const kinds=['醃菜','香草油','果釀']

 const beds=18
 const start=()=>({day:0,beds:Array(beds).fill(null),soil:Array(beds).fill(60),last:Array(beds).fill(-1),store:Array(72).fill(0),feeds:[1,1,1],guard:0,pipes:false,
  herd:[],born:0,bred:0,entered:0,ribbons:[0,0,0],meals:[],meal:[0,-1],cat:[0,0,0,0],drill:0,dug:0,vats:[null,null,null,null],pressed:0,crate:[0,0],look:[0,0,0]})
 const keys=Object.keys(start())
 const num=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max
 const list=(v,n,fn)=>Array.isArray(v)&&v.length===n&&Array.from(v).every(fn)
 function valid(h,day=1e9){
  return !!h&&Object.keys(h).length===keys.length&&keys.every(k=>Object.hasOwn(h,k))&&num(h.day,day)
   &&list(h.beds,beds,p=>p===null||list(p,6,x=>num(x,99))&&p[0]<24&&p[2]<2&&p[3]<4&&p[4]<2&&p[5]<4)
   &&list(h.soil,beds,x=>num(x,100))&&list(h.last,beds,x=>x===-1||num(x,23))&&list(h.store,72,x=>num(x,1e9))
   &&list(h.feeds,3,x=>num(x,1e6))&&num(h.guard,2)&&typeof h.pipes==='boolean'
   &&Array.isArray(h.herd)&&h.herd.length<=12&&list(h.herd,h.herd.length,r=>list(r,9,x=>num(x,1e9))&&r[0]<15&&r[1]<3&&r[2]<3&&r[3]>0&&r[3]<6&&r[4]>0&&r[4]<6&&r[5]<11&&r[6]<=day&&r[7]<=day&&r[8]<2)
   &&num(h.born,1e6)&&num(h.bred,day)&&num(h.entered,day)&&list(h.ribbons,3,x=>num(x,1e6))
   &&Array.isArray(h.meals)&&h.meals.length<=200&&list(h.meals,h.meals.length,x=>num(x,199))&&new Set(h.meals).size===h.meals.length
   &&Array.isArray(h.meal)&&h.meal.length===2&&num(h.meal[0],day)&&(h.meal[1]===-1||num(h.meal[1],7))
   &&list(h.cat,4,x=>num(x,9))&&h.cat[3]<6&&num(h.drill,day)&&num(h.dug,day)
   &&list(h.vats,4,v=>v===null||list(v,4,x=>num(x,1e9))&&v[0]<24&&v[1]<3&&v[2]<3&&v[3]<=day)
   &&num(h.pressed,1e9)&&list(h.crate,2,x=>num(x,1e9))&&h.crate[1]<=day&&list(h.look,3,x=>num(x,7))&&h.look[2]<4
 }
 const ripe=(h,k,day)=>!!h.beds[k]&&h.beds[k][1]>=need(h.beds[k][0],day)
 // Nights that passed since the last visit, one by one. A long absence only counts the last forty.
 function settle(old,day){
  if(!old.day||old.day>=day)return old.day?old:{...old,day}
  const h=structuredClone(old)
  for(let d=Math.max(h.day,day-40);d<day;d++)h.beds.forEach((p,k)=>{
   if(!p){h.soil[k]=Math.min(100,h.soil[k]+4);return}
   if(p[1]>=need(p[0],d)){p[4]=0;return}
   if(p[4])p[5]=Math.max(0,p[5]-1)
   else if(p[2]||h.pipes){p[1]+=1+Number(h.meal[0]===d&&h.meal[1]===7);if(h.soil[k]>=70&&hash(d,k,5)%3===0)p[5]=Math.min(3,p[5]+1)}
   else p[5]=Math.max(0,p[5]-1)
   p[2]=0
   if(!p[4]&&p[1]>0&&p[1]<need(p[0],d+1)&&hash(d,k,p[0])%100<[18,9,3][h.guard]-h.cat[1])p[4]=1
  })
  h.day=day
  return h
 }
 const job=(a,i,b)=>(typeof module==='undefined'?Calling:require('./calling.js')).power(a,i,b)
 const eaten=(h,day,k)=>h.meal[0]===day&&h.meal[1]===k
 const grade=(p,h,k,day)=>Math.min(2,(p[5]>=3?2:p[5]>=2?1:0)+Number(p[3]===3)+Number(eaten(h,day,2)))
 const best=(h,i)=>[2,1,0].find(q=>h.store[i*3+q]>0)
 function act(a,s,op,i=0,j=0){
  const day=s.day,h=structuredClone(settle(a.homestead,day)),home=structuredClone(a.home),p=h.beds[i]
  let coins=home.coins,energy=s.energy
  const sale=n=>Math.round(n*(eaten(h,day,3)?1.2:1)*(1+job(a,0,1)/100))
  switch(op){
   case 'plant':
    if(!num(i,beds-1)||p||!num(j,23))return false
    coins-=seed(j);h.beds[i]=[j,0,1,0,0,1];home.xp[0]+=2;break
   case 'water':{
    let n=0
    for(const b of h.beds)if(b&&!b[2]&&!h.pipes){b[2]=1;n++}
    if(!n)return false
    break
   }
   case 'feed':
    if(!p||p[3]||!num(j,2)||!h.feeds[j]||ripe(h,i,day))return false
    h.feeds[j]--;p[3]=j+1
    if(j===0)h.soil[i]=Math.min(100,h.soil[i]+25)
    if(j===1)p[1]++
    break
   case 'pick':
    if(!p||!p[4])return false
    p[4]=0;home.xp[0]+=2;break
   case 'harvest':{
    if(!ripe(h,i,day))return false
    h.store[p[0]*3+grade(p,h,i,day)]+=2+Number(p[0]%3===Math.floor(i%6/2))
    h.soil[i]=Math.max(0,h.soil[i]-(h.last[i]===p[0]?24:12)+job(a,0,0));h.last[i]=p[0];h.beds[i]=null;home.xp[0]+=6;break
   }
   case 'clear':if(!p)return false;h.beds[i]=null;break
   case 'buyfeed':if(!num(i,2))return false;coins-=feeds[i][2];h.feeds[i]++;break
   case 'guard':if(h.guard===2)return false;coins-=[60,140][h.guard];h.guard++;break
   case 'pipes':if(h.pipes)return false;coins-=160;h.pipes=true;break
   case 'sell':if(!num(i,71)||!h.store[i])return false;h.store[i]--;coins+=sale(worth(i));break
   case 'ship':{
    // The crate pays a tenth more, but only the next morning.
    if(!num(i,71)||!h.store[i]||h.crate[0]&&h.crate[1]!==day)return false
    h.crate=[h.crate[0]+Math.round(worth(i)*h.store[i]*(1.1+job(a,0,1)/100)),day];h.store[i]=0;break
   }
   case 'collect':if(!h.crate[0]||h.crate[1]>=day)return false;coins+=h.crate[0];h.crate=[0,0];break
   case 'cook':case 'serve':{
    const r=recipes[i]
    if(!r)return false
    const q=r.need.map(n=>best(h,n))
    if(q.includes(undefined))return false
    r.need.forEach((n,k)=>h.store[n*3+q[k]]--)
    if(!h.meals.includes(i)){h.meals.push(i);home.xp[3]+=8}
    if(op==='serve')coins+=Math.round(sale(dishWorth(r,Math.min(...q)))*(1+job(a,3,0)/100))
    else{
     if(h.meal[0]===day)return false
     h.meal=[day,r.effect]
     if(!r.effect){if(energy>=6)return false;energy++}
     energy=Math.max(energy,Math.min(6,energy+job(a,3,1)))
    }
    break
   }
   case 'brew':{
    const q=best(h,j)
    if(!num(i,3)||h.vats[i]||!num(j,23)||q===undefined)return false
    h.store[j*3+q]--;h.vats[i]=[j,q,0,day];break
   }
   case 'age':{
    const v=h.vats[i]
    if(!v||v[2]===2||day-v[3]<stages[v[2]][0])return false
    v[2]++;v[3]=day;break
   }
   case 'tap':{
    const v=h.vats[i]
    if(!v||day-v[3]<stages[v[2]][0])return false
    coins+=sale(Math.round(worth(v[0]*3+v[1])*stages[v[2]][1]));h.vats[i]=null;h.pressed++;home.xp[3]+=5;break
   }
   case 'adopt':{
    if(!species[i]||h.herd.length>=12)return false
    const n=hash(day,h.born,i)
    coins-=species[i][1];h.herd.push([i,n%5?0:1,n%7?1:2,2+n%3,2+(n>>>4)%3,0,day,0,h.born%2]);h.born++;break
   }
   case 'groom':{
    const r=h.herd[i]
    if(!r||r[7]===day)return false
    coins-=2;r[7]=day;r[5]=Math.min(10,r[5]+(eaten(h,day,5)?2:1)+job(a,7,1));h.feeds[0]++;coins+=3+r[3]+job(a,7,0);home.xp[7]+=3;break
   }
   case 'breed':{
    const x=h.herd[i],y=h.herd[j]
    if(!x||!y||i===j||x[0]!==y[0]||x[8]===y[8]||x[5]<4||y[5]<4||day-x[6]<3||day-y[6]<3||h.bred===day||h.herd.length>=12)return false
    const n=hash(day,h.born,x[0]),mid=k=>Math.max(1,Math.min(5,Math.round((x[k]+y[k])/2)+[0,1,0,1,-1][(n>>>k)%5]))
    h.herd.push([x[0],x[1+n%2],y[1+(n>>>1)%2],mid(3),mid(4),2,day,0,(n>>>9)%2]);h.born++;h.bred=day;home.xp[7]+=10;break
   }
   case 'part':if(!h.herd[i])return false;coins+=Math.round(species[h.herd[i][0]][1]*.5);h.herd.splice(i,1);break
   case 'enter':{
    const r=h.herd[i]
    if(!r||!fairDay(day)||h.entered===day)return false
    const place=rivals(day).filter(n=>n>show(r,day)).length
    h.entered=day
    if(place<3){h.ribbons[place]++;coins+=[80,45,20][place]}
    break
   }
   case 'drill':
    // One lesson a day, paid with a silverfish. Nine lessons master a trick.
    if(!home.cat||!num(i,2)||h.drill===day||h.cat[i]>=9||s.bag[1]<1)return false
    s.bag=s.bag.map((n,k)=>n-Number(k===1));h.cat[i]++;h.drill=day;break
   case 'fur':if(!num(i,5)||h.cat[3]===i)return false;h.cat[3]=i;break
   case 'dig':if(!home.cat||a.errand?.out||h.dug===day)return false;h.dug=day;coins+=4+h.cat[0]*3+hash(day,3)%6;if(h.cat[0]>=5)h.feeds[2]++;break
   case 'look':
    if(!num(i,2)||!num(j,i===2?3:7)||h.look[i]===j)return false
    if(j)coins-=[30,45,60][i]
    h.look[i]=j;break
   default:return false
  }
  if(!num(coins,1e12)||!valid(h,day)){return false}
  home.coins=coins;home.xp=home.xp.map(n=>Math.min(1e9,n))
  a.homestead=h;a.home=home;s.energy=energy
  return true
 }

 // Pictures.
 function plant(x,y,p,day,big=false){
  const [i]=p,t=Math.min(1,p[1]/need(i,day)),col=tints[i],fruit=i>=16,herb=i>=8&&i<16
  if(t<.34){box(x+7,y+9,2,3,'#4f9e4e');box(x+5,y+8,2,2,'#9ac945');box(x+9,y+7,2,2,'#9ac945');return}
  if(fruit){
   box(x+7,y+2,2,11,'#7a4a32');line(x+3,y+3,x+13,y+3,'#a06a42')
   for(const [a,b] of [[2,3],[6,1],[10,3],[4,7],[9,7]])oval(x+a+1,y+b+1,3,2,'#3f8a4a')
   if(t>=1)for(const [a,b] of [[3,6],[8,5],[11,7],[6,9]]){oval(x+a,y+b,2,2,ink);oval(x+a,y+b,1,1,col)}
  }else if(herb){
   for(const a of [3,7,11]){line(x+a,y+13,x+a+(a-7)/3,y+4,'#4f9e4e');box(x+a-1,y+8,1,2,'#7fbf5a');box(x+a+1,y+6,1,2,'#7fbf5a');if(t>=1){oval(x+a+(a-7)/3,y+3,1,2,col)}}
  }else{
   oval(x+7,y+9,6,3,'#2f7a44');oval(x+7,y+7,5,3,'#4f9e4e');box(x+4,y+5,2,2,'#9ac945');box(x+9,y+6,2,2,'#9ac945')
   if(t>=1){oval(x+7,y+10,4,3,ink);oval(x+7,y+10,3,2,col);box(x+6,y+8,2,1,'#fff7dc')}
  }
 }
 function yard(x,y,h,day,time=0,sel=-1){
  box(x-3,y-3,110,56,'#6f4a32')
  for(let k=0;k<beds;k++){
   const a=x+k%6*18,b=y+Math.floor(k/6)*18,p=h.beds[k],kind=Math.floor(k%6/2),rich=h.soil[k]/100
   const wet=p&&(p[2]||h.pipes)
   box(a,b,16,16,wet?['#a8865a','#5f3a28','#6a4a44'][kind]:['#dcb87c','#9a5f3a','#a5786a'][kind])
   for(let j=3;j<16;j+=5)box(a+1,b+j,14,1,wet?'#00000030':'#00000020')
   if(rich>=.7)for(const j of [2,9,13])box(a+j,b+(j*5)%14,1,1,'#3f2a20')
   if(p){
    plant(a,b,p,day)
    if(p[4]&&sin(time*6+k)>-.6){oval(a+4+sin(time*3+k)*3,b+5,2,1,'#b8323a');box(a+4+sin(time*3+k)*3,b+4,1,1,ink)}
    if(ripe(h,k,day)&&sin(time*3+k)>.3){box(a+13,b+1,1,3,'#fff7cf');box(a+12,b+2,3,1,'#fff7cf')}
   }
   if(k===sel){box(a-1,b-1,18,1,'#fff7cf');box(a-1,b+16,18,1,'#fff7cf');box(a-1,b-1,1,18,'#fff7cf');box(a+16,b-1,1,18,'#fff7cf')}
  }
  if(h.guard){
   const a=x+112,b=y+30
   box(a,b-18,2,22,'#8a5a3a');box(a-7,b-13,16,3,'#a06a42');box(a-4,b-14,10,8,h.guard>1?'#4a7a9a':'#b8623a');oval(a+1,b-19,4,4,'#f0d49a');box(a-5,b-24,13,3,'#d99a35');box(a-2,b-27,7,4,'#d99a35');box(a-1,b-20,1,2,ink);box(a+3,b-20,1,2,ink)
  }
 }
 function beast(x,y,r,step=0,f=1){
  const [,,w,h,legs,neck,ear,tail,coats]=species[r[0]],col=coats[coat(r)],k=.8+r[3]*.07,W=Math.round(w*k),H=Math.round(h*k),dark=ink
  const X=u=>f>0?x+u:x-u-1,rect=(u,v,a,b,t)=>box(f>0?x+u:x-u-a,y+v,a,b,t),half=Math.round(W/2),top=-legs-H
  oval(x,y,half+1,2,'#24305638')
  // Tail first, body over it.
  if(tail==='fan')for(let j=-3;j<4;j++){line(X(-half+2),y-legs-3,X(-half-9+Math.abs(j)),y-legs-5+j*4,col,3);oval(X(-half-9+Math.abs(j)),y-legs-5+j*4,2,2,'#f0c84a');oval(X(-half-9+Math.abs(j)),y-legs-5+j*4,1,1,'#2a3a8a')}
  else if(tail==='plume'){oval(X(-half-2),y+top+1,3,5,dark);oval(X(-half-2),y+top+1,2,4,col)}
  else if(tail==='curl')rect(-half-2,top+1,2,2,col)
  else if(tail==='tuft'||tail==='mane'){rect(-half-1,top+1,1,H+2,dark);rect(-half-2,top+H+1,3,3,dark)}
  else if(tail==='up')rect(-half-2,top-1,3,3,col)
  else if(tail==='puff'){oval(X(-half),y+top+3,2,2,'#ffffff')}
  else if(tail==='dot')rect(-half-1,top+1,2,3,'#fff4e0')
  if(legs)for(const [u,p] of [[-half+2,1],[half-3,-1]])rect(u+step*p,-legs,2,legs,dark)
  oval(X(0),y-legs-H/2,half+1,H/2+1,dark);oval(X(0),y-legs-H/2,half,H/2,col)
  if(tail==='shell'){oval(X(0),y-legs-H/2-1,half-1,H/2,'#8a5a3a');for(const u of [-3,0,3])rect(u,-legs-H/2-2,2,2,'#c99a5a')}
  if(tail==='spike')for(let u=-half+1;u<half-1;u+=2)rect(u,top-1,1,3,'#3f302c')
  if(r[0]===3||r[0]===11)for(const [u,v] of [[-3,1],[0,3],[3,1]])rect(u,top+v,1,1,'#ffffff')
  const hx=half+(neck?1:0),hy=top-neck+1
  if(neck){rect(half-3,hy,4,neck+3,dark);rect(half-2,hy,2,neck+3,col)}
  const big=H>7?4:3
  oval(X(hx),y+hy,big,big-(neck>5?1:0),dark);oval(X(hx),y+hy,big-1,Math.max(1,big-1-(neck>5?1:0)),col)
  rect(hx+1,hy-1,1,1,dark)
  if(neck>5||[11,12].includes(r[0]))rect(hx+big-1,hy,3,1,'#e8902c')
  else rect(hx+big-1,hy+1,1,1,dark)
  if(ear==='long'){rect(hx-2,hy-7,2,5,col);rect(hx,hy-7,2,5,dark)}
  if(ear==='point'){rect(hx-2,hy-5,2,3,col);rect(hx+1,hy-5,1,3,dark)}
  if(ear==='flop')rect(hx-2,hy-2,2,4,dark)
  if(ear==='lop'){rect(hx-3,hy-2,2,6,dark);rect(hx-3,hy-1,1,4,col)}
  if(ear==='crest')for(const u of [-1,0,1])rect(hx+u,hy-5-(u?0:1),1,2,'#f0c84a')
  if(ear==='horn'){rect(hx-4,hy-5,2,3,cream);rect(hx+3,hy-5,2,3,cream);rect(hx-2,hy-3,4,2,col)}
  if(r[0]===3&&!r[8]){rect(hx-1,hy-9,1,5,'#8a5a3a');rect(hx+2,hy-9,1,5,'#8a5a3a');rect(hx-3,hy-8,2,1,'#8a5a3a');rect(hx+3,hy-8,2,1,'#8a5a3a')}
 }
 const furs=[['三花','#fff4e0','#e8904a','#4a3f44'],['橘虎斑','#f0a04a','#c8701c','#fff0d8'],['黑貓','#3f3a4c','#2c2838','#f8f0dc'],['灰貓','#9aa4b4','#74809a','#f0f4f8'],['白貓','#fbfbf6','#dfe4ea','#ffb8c0'],['乳牛貓','#fbfbf6','#3a3644','#ffd35d']]
 const tricks=[['尋寶','每天在港區挖出東西，越熟練挖到越多'],['守田','露天農地的蟲害變少'],['陪釣','釣魚時魚比較不會掙脫']]
 function cat(x,y,fur,step=0,f=1,sit=false,time=0){
  const [,a,b,e]=furs[fur],rect=(u,v,w,h,t)=>box(f>0?x+u:x-u-w+1,y+v,w,h,t),wag=Math.round(sin(time*3))
  oval(x,y,6,2,'#24305638')
  if(sit){rect(-6,-2+wag,3,2,ink);rect(-4,-7,8,8,ink);rect(-3,-6,6,6,a);rect(-3,-6,3,3,b);rect(0,-1,3,1,'#ffffff')}
  else{for(const [u,p] of [[-4,1],[3,-1]]){rect(u+step*p,-3,2,3,ink)};rect(-8,-11+wag,2,6,ink);rect(-6,-8,11,6,ink);rect(-5,-7,9,4,a);rect(-4,-7,3,2,b);rect(1,-7,2,2,b)}
  const v=sit?-13:-13,u=sit?-1:3
  rect(u-1,v-2,2,3,ink);rect(u+4,v-2,2,3,ink);rect(u-1,v,7,7,ink);rect(u,v+1,5,5,a);rect(u,v+1,2,2,b)
  if((time+1)%4>.15){rect(u+1,v+3,1,1,fur===2?e:ink);rect(u+4,v+3,1,1,fur===2?e:ink)}
  rect(u+2,v+4,1,1,'#f08d9a')
 }
 // Where today's treasure lies: a spot beside the main road.
 const burrow=day=>[110+hash(day,9)%30,hash(day,8)%2?133:122+hash(day,6)%5]
 const penW=176,penH=96
 function pen(x,y,h,time=0,front=false){
  if(front){for(let a=0;a<penW;a+=12){box(x+a,y+penH-12,3,13,ink);box(x+a+1,y+penH-11,1,11,'#e8c088')}for(const v of [-9,-4])box(x,y+penH+v,penW,2,'#c98a55');return}
  box(x,y,penW,penH,'#93cc6e')
  for(let j=0;j<40;j++)box(x+j*47%penW,y+j*29%penH,3,1,j%2?'#b8e08a':'#6fae58')
  for(let a=0;a<penW;a+=12){box(x+a,y-9,3,12,ink);box(x+a+1,y-8,1,10,'#e8c088')}
  for(const v of [-7,-2])box(x,y+v,penW,2,'#c98a55')
  for(const a of [0,penW-2])box(x+a,y-6,2,penH,'#c98a55')
  box(x+10,y+10,26,8,ink);box(x+11,y+11,24,5,'#5ec0d2');box(x+13,y+12,8,1,'#d9fbff')
  oval(x+penW-22,y+16,12,6,'#c98a35');oval(x+penW-22,y+13,11,5,'#f0c45a');box(x+penW-28,y+12,9,1,'#ffe8a0')
  const order=h.herd.map((r,i)=>{
   const w=.12+.05*(i%3),a=time*w+i*2.3,px=x+30+(penW-60)*(.5+.5*sin(a)),py=y+30+(penH-46)*(.5+.5*sin(a*.7+i*1.7)),go=Math.cos(a)
   return [py,px,r,Math.abs(go)>.25&&time?Math.round(sin(time*8+i)):0,go>=0?1:-1]
  }).sort((a,b)=>a[0]-b[0])
  for(const [py,px,r,step,f] of order)beast(Math.round(px),Math.round(py),r,step,f)
 }
 const roof=()=>typeof arch==='undefined'||!arch?.homestead?roofs[0].slice(1):roofs[arch.homestead.look[0]].slice(1)
 function trim(x,y,h,time){
  const [,yardKind,loft]=h.look
  if(loft===1){for(const d of [-1,1]){box(x+d*11-4,y-49,9,9,ink);box(x+d*11-3,y-48,7,6,'#ffd27a');box(x+d*11,y-48,1,6,wood)}}
  if(loft===2){oval(x,y-47,7,6,ink);oval(x,y-47,6,5,'#9fd6e8');line(x-3,y-44,x+3,y-50,'#ffffff')}
  if(loft===3){box(x-6,y-66,13,14,ink);box(x-5,y-65,11,12,'#f0d49a');for(const d of [-2,2])oval(x+d,y-60,1,2,ink);box(x-8,y-68,17,3,'#9f4244');if(sin(time*2)>0)box(x+7,y-62,4,3,'#ffffff')}
  const a=x+37
  if(yardKind===1){for(const u of [-10,10])box(a+u,y-26,2,26,wood);for(let j=0;j<11;j++){const u=-10+j*2,v=-26-Math.round(sin(j/10*Math.PI)*8);oval(a+u,y+v,3,2,'#3f8a4a');if(j%2)oval(a+u,y+v-1,2,2,'#f0607a')}}
  if(yardKind===2){for(const u of [-38,38])box(x+u,y-47,2,47,wood);for(let j=0;j<9;j++){const u=-36+j*9,v=-46+Math.round(sin(j/8*Math.PI)*9);box(x+u,y+v,3,4,['#ffd35d','#f0745a','#6ac8d8'][j%3]);if(sin(time*3+j)>0)box(x+u,y+v,3,2,'#fff7cf')}}
  if(yardKind===3){box(a-1,y-26,3,26,wood);for(let j=0;j<4;j++){const t=time*2+j*Math.PI/2;line(a,y-26,a+Math.cos(t)*10,y-26+sin(t)*10,['#f0745a','#ffd35d','#6ac8d8','#fff6dc'][j],3)}oval(a,y-26,2,2,ink)}
  if(yardKind===4){for(const u of [-9,9])box(a+u,y-28,2,28,wood);box(a-10,y-29,22,2,wood);const t=Math.round(sin(time*2)*3);line(a-4,y-27,a-4+t,y-9,'#e8d5b2');line(a+5,y-27,a+5+t,y-9,'#e8d5b2');box(a-6+t,y-9,13,3,'#b1503d')}
  if(yardKind===5){oval(a,y-3,13,6,'#8a8f96');oval(a,y-3,11,4,'#5ec0d2');oval(a-4,y-4,3,2,'#3f9366');oval(a+4,y-3,3,2,'#3f9366');oval(a-4,y-5,1,1,'#ffb1ae');box(a+1+sin(time)*4,y-3,3,1,'#d9fbff')}
  if(yardKind===6)for(const [u,v,r] of [[-6,-4,5],[5,-4,6],[0,-10,5]]){oval(a+u,y+v,r,r-1,ink);oval(a+u,y+v,r-1,r-2,'#e8842c');box(a+u,y+v-r,2,2,'#3f8a4a')}
  if(yardKind===7){oval(a,y-6,8,7,'#c8dce8');oval(a,y-6,7,6,'#ffffff');oval(a,y-17,6,5,'#ffffff');box(a-2,y-18,1,2,ink);box(a+2,y-18,1,2,ink);box(a,y-16,4,1,'#e8842c');box(a-6,y-13,13,2,'#d4623f');box(a-5,y-24,11,2,ink);box(a-3,y-29,7,5,ink)}
 }

 // Screens.
 let seen=[]
 const state=()=>{if(seen[0]!==arch.homestead||seen[1]!==s.day)seen=[arch.homestead,s.day,settle(arch.homestead,s.day)];return seen[2]}
 let bed=0,pick=0,page=0,mate=-1
 function open(tab=0){
  const sh=Sheet.open({id:'homestead',title:'晨露莊園',tabs:['露天農地','新廚房','地窖','牧場','貓咪','屋頂與庭院'],tab,paint:sh=>[field,kitchen,cellar,pasture,den,facade][sh.tab](sh)})
  return sh
 }
 const go=(sh,text,...args)=>sh.act(()=>act(arch,s,...args),text)
 function field(sh){
  const h=state(),hero=sh.row('hero'),view=sh.canvas(hero,136,62,()=>{},'露天農地，點格子選擇')
  const paintView=()=>Sheet.ink(view,()=>{box(0,0,136,62,'#8cc46f');yard(8,6,h,s.day,Motion.calm()?0:performance.now()/1000,bed)})
  paintView();sh.every(180,paintView)
  view.onclick=e=>{const r=view.getBoundingClientRect(),u=Math.floor(((e.clientX-r.left)/r.width*136-8)/18),v=Math.floor(((e.clientY-r.top)/r.height*62-6)/18);if(u>=0&&u<6&&v>=0&&v<3){bed=u+6*v;sh.draw()}}
  const p=h.beds[bed],side=sh.el(hero,'div','','side'),kind=Math.floor(bed%6/2)
  sh.el(side,'strong','第 '+(bed+1)+' 畦 · '+soils[kind])
  sh.el(side,'span','地力 '+h.soil[bed]+' / 100'+(h.last[bed]>=0?'　上次種'+crops[h.last[bed]]:''))
  if(p){
   const left=need(p[0],s.day)-p[1]
   sh.el(side,'span',crops[p[0]]+' · '+(left>0?'還要 '+left+' 晚':'可以收成')+(p[4]?' · 有蟲！':'')+(left>0&&!p[2]&&!h.pipes?' · 缺水':''))
   const row=sh.el(side,'div','','row')
   if(left<=0)sh.button(row,'收成',()=>go(sh,()=>{Harbor.perform('reap');return crops[p[0]]+'收成了。'},'harvest',bed),{cls:'main'})
   if(p[4])sh.button(row,'抓蟲',()=>go(sh,'蟲子抓走了。','pick',bed),{cls:'main'})
   if(left>0&&!p[3])feeds.forEach(([name,text],j)=>sh.button(row,name+' ×'+h.feeds[j],()=>go(sh,name+'：'+text+'。','feed',bed,j),{off:!h.feeds[j]}))
   sh.button(row,'鏟除',()=>go(sh,'這一畦空出來了。','clear',bed))
  }else sh.el(side,'span','空地會慢慢恢復地力。連續種同一種作物，地力會掉得更快。')
  const tools=sh.row()
  sh.button(tools,'全部澆水',()=>go(sh,()=>{Harbor.perform('water');return '全部澆好了。'},'water'),{off:h.pipes||!h.beds.some(b=>b&&!b[2]),cls:'main'})
  if(!h.pipes)sh.button(tools,'灌溉管 160',()=>go(sh,'以後每天自動澆水。','pipes'))
  if(h.guard<2)sh.button(tools,['稻草人 60','加強稻草人 140'][h.guard],()=>go(sh,'蟲害變少了。','guard'))
  feeds.forEach(([name,text,cost],j)=>sh.button(tools,'買'+name+' '+cost,()=>go(sh,name+' +1，'+text+'。','buyfeed',j)))
  if(!p){
   sh.el(sh.body,'h3','播種 · 現在是'+'春夏秋冬'[season(s.day)]+'季，當季作物少等一晚')
   const grid=sh.row('cards')
   crops.forEach((name,i)=>{
    const e=sh.card(grid,name,seed(i)+' 貝 · '+need(i,s.day)+' 晚 · 喜'+soils[i%3]+(i%3===kind?' ✓':''),()=>{box(0,0,48,36,'#c98a55');for(const a of [6,26])plant(a,14,[i,9],s.day)})
    if(i%4===season(s.day))e.classList.add('gold')
    sh.button(e,'播種',()=>go(sh,()=>{Harbor.perform('sow');return '種下'+name+'。'},'plant',bed,i),{off:arch.home.coins<seed(i)})
   })
  }
  stock(sh,h)
 }
 function stock(sh,h){
  const own=h.store.flatMap((n,k)=>n?[[n,k]]:[])
  sh.el(sh.body,'h3','收成倉庫')
  if(h.crate[0]){const r=sh.row();sh.el(r,'span','寄賣箱 '+h.crate[0]+' 貝幣'+(h.crate[1]<s.day?'':'，明天早上可以領'));if(h.crate[1]<s.day)sh.button(r,'領取',()=>go(sh,'寄賣所得入帳。','collect'),{cls:'main'})}
  if(!own.length)return sh.el(sh.body,'p','倉庫還是空的。種一畦試試看吧。')
  const box=sh.row('list')
  for(const [n,k] of own){
   const r=sh.el(box,'div','','line')
   sh.el(r,'b',crops[Math.floor(k/3)]+' · '+grades[k%3]+' ×'+n)
   sh.button(r,'賣 +'+worth(k),()=>go(sh,'賣出一份。','sell',k));sh.button(r,'全部寄賣 +'+Math.round(worth(k)*n*1.1),()=>go(sh,'放進寄賣箱，明天領錢。','ship',k),{off:h.crate[0]&&h.crate[1]!==s.day})
  }
 }
 function dish(i){
  const r=recipes[i],col=tints[r.need[0]],k=r.effect
  box(0,0,48,36,'#f3dcae');box(0,26,48,10,'#c98a55')
  if(i>=192||k===2||k===7){oval(24,24,15,8,ink);oval(24,23,14,7,'#b1503d');oval(24,20,13,5,ink);oval(24,20,12,4,col);for(const n of r.need)oval(17+r.need.indexOf(n)*7,19,2,1,tints[n])}
  else if(k===1||k===4||k===3){box(17,9,15,20,ink);box(18,10,13,18,'#e8f6fa');box(18,14,13,14,col);box(20,12,2,14,'#ffffff90');box(27,4,2,9,'#d4623f')}
  else{oval(24,25,17,6,ink);oval(24,24,16,5,'#fffaf0');oval(24,20,9,6,ink);oval(24,20,8,5,k===6?'#e8b45a':col);oval(22,17,3,2,k===6?col:'#ffffff70');box(29,15,3,2,'#4f9e4e')}
  if(!Motion.calm())for(const a of [18,28])oval(a,6,2,1,'#ffffff90')
 }
 function kitchen(sh){
  const h=state(),ready=recipes.flatMap((r,i)=>r.need.every(n=>best(h,n)!==undefined)?[i]:[])
  const nav=sh.row(),names=['現在可做','蔬菜料理','香草點心','水果甜品','宴席']
  names.forEach((n,i)=>sh.button(nav,n,()=>{page=i;sh.draw()},{on:page===i}))
  sh.el(sh.body,'p','做過 '+h.meals.length+' / 200 道。'+(h.meal[0]===s.day?'今天吃過了：'+effects[h.meal[1]].join('，')+'。':'每天可以吃一道，得到當天的效果；也可以端出去賣。'))
  const ids=page?recipes.flatMap((r,i)=>(i>=192?4:Math.floor(i/64)+1)===page?[i]:[]):ready
  if(!ids.length)sh.el(sh.body,'p','倉庫裡沒有新作物。先到露天農地收成吧。')
  const grid=sh.row('cards')
  for(const i of ids){
   const r=recipes[i],ok=ready.includes(i),q=ok?Math.min(...r.need.map(n=>best(h,n))):0
   const e=sh.card(grid,(h.meals.includes(i)?'✓ ':'')+r.name,r.need.map(n=>crops[n]).join('、')+'\n'+effects[r.effect].join('：'),()=>dish(i))
   if(!ok){e.classList.add('dim');continue}
   const row=sh.el(e,'div','','row')
   sh.button(row,'吃',()=>go(sh,()=>{Harbor.perform('cheer');return r.name+'！'+effects[r.effect][1]+'。'},'cook',i),{off:h.meal[0]===s.day||!r.effect&&s.energy>=6,cls:'main'})
   sh.button(row,'賣 +'+dishWorth(r,q),()=>go(sh,r.name+'賣出去了。','serve',i))
  }
 }
 function barrel(v,x,y){
  oval(x,y,13,4,'#24305638');box(x-12,y-26,25,25,ink);box(x-11,y-25,23,23,'#a5663c');for(const a of [-7,-1,5])box(x+a,y-25,1,23,'#7a4630');for(const b of [-21,-8])box(x-12,y+b,25,3,'#8fa6b2')
  if(v){box(x-5,y-18,11,8,'#fff6dc');box(x-3,y-16,7,4,tints[v[0]]);for(let j=0;j<=v[2];j++)box(x-4+j*4,y-12,2,1,'#d4623f')}
  box(x-2,y-6,4,3,'#ffc855')
 }
 function cellar(sh){
  const h=state()
  sh.canvas(sh.row('hero'),176,52,()=>{box(0,0,176,52,'#5a4048');for(let j=0;j<52;j+=8)for(let a=j%16?-6:0;a<176;a+=16)box(a+1,j+1,14,6,'#6f505a');box(0,42,176,10,'#8a5f42');for(const a of [30,146]){oval(a,8,14,9,'#ffd06a30');box(a-2,4,5,7,'#ffc855')}h.vats.forEach((v,i)=>barrel(v,34+i*36,48))},'地窖裡的四個木桶')
  sh.el(sh.body,'p','放得越久越值錢：'+stages.map(([d,x,n])=>n+' '+d+' 天 ×'+x).join('，')+'。已完成 '+h.pressed+' 桶。')
  h.vats.forEach((v,i)=>{
   const r=sh.row('line')
   if(!v){
    sh.el(r,'b','第 '+(i+1)+' 桶 · 空')
    const own=crops.flatMap((n,j)=>best(h,j)===undefined?[]:[j])
    if(!own.length)return sh.el(r,'span','需要新作物')
    const pickCrop=sh.el(r,'select');pickCrop.setAttribute('aria-label','選擇原料')
    own.forEach(j=>pickCrop.add(new Option(crops[j]+' → '+kinds[Math.floor(j/8)],j)))
    if(own.includes(pick))pickCrop.value=pick
    pickCrop.onchange=()=>{pick=+pickCrop.value}
    return sh.button(r,'封桶',()=>go(sh,'封好了，過幾天再來看。','brew',i,+pickCrop.value),{cls:'main'})
   }
   const [d,x,name]=stages[v[2]],left=d-(s.day-v[3])
   sh.el(r,'b',crops[v[0]]+kinds[Math.floor(v[0]/8)]+' · '+name)
   if(left>0)return sh.el(r,'span','還要 '+left+' 天')
   sh.button(r,'開桶賣出 +'+Math.round(worth(v[0]*3+v[1])*x),()=>go(sh,'好香！賣出去了。','tap',i),{cls:'main'})
   if(v[2]<2)sh.button(r,'繼續放成'+stages[v[2]+1][2],()=>go(sh,'再等等，會更值錢。','age',i))
  })
 }
 function pasture(sh){
  const h=state(),view=sh.canvas(sh.row('hero'),penW+16,penH+24,()=>{},'草原牧場')
  const paintView=()=>Sheet.ink(view,()=>{box(0,0,penW+16,penH+24,'#8cc46f');const t=Motion.calm()?0:performance.now()/1000;pen(8,14,h,t);pen(8,14,h,t,true)})
  paintView();sh.every(90,paintView)
  sh.el(sh.body,'p',(fairDay(s.day)?h.entered===s.day?'今天的品評會已經比完了。':'今天是品評會！選一隻動物上場。':'下一場品評會在 '+(7-s.day%7)+' 天後。')+'　彩帶：金 '+h.ribbons[0]+'　銀 '+h.ribbons[1]+'　銅 '+h.ribbons[2])
  const grid=sh.row('cards')
  h.herd.forEach((r,i)=>{
   const e=sh.card(grid,species[r[0]][0]+(r[8]?' ♀':' ♂'),'體型 '+r[3]+'　神采 '+r[4]+'　親密 '+r[5]+'/10\n'+['常見毛色','少見毛色','珍稀毛色'][coat(r)]+(s.day-r[6]<3?' · 幼崽':''),()=>{box(0,0,48,36,'#a8d88a');box(0,30,48,6,'#7fbf6a');beast(23,31,r)})
   if(coat(r)===2)e.classList.add('gold')
   const row=sh.el(e,'div','','row')
   sh.button(row,r[7]===s.day?'已照料':'照料 2',()=>go(sh,'牠蹭了蹭你。堆肥 +1。','groom',i),{off:r[7]===s.day,cls:'main'})
   if(fairDay(s.day)&&h.entered!==s.day)sh.button(row,'上場',()=>{const mine=show(r,s.day),rank=rivals(s.day).filter(n=>n>mine).length;go(sh,'得分 '+mine+'，對手 '+rivals(s.day).join('、')+'。'+['金彩帶！','銀彩帶！','銅彩帶！','沒有入圍，再培養看看。'][rank],'enter',i)})
   const other=h.herd.findIndex((q,k)=>k!==i&&q[0]===r[0]&&q[8]!==r[8]&&q[5]>=4&&s.day-q[6]>=3)
   if(r[5]>=4&&s.day-r[6]>=3&&other>=0&&h.bred!==s.day&&h.herd.length<12)sh.button(row,'配對',()=>go(sh,'小'+species[r[0]][0]+'出生了！','breed',i,other))
   if(mate===i)sh.button(row,'確定送養',()=>{mate=-1;go(sh,'送到新家了。','part',i)})
   else sh.button(row,'送養',()=>{mate=i;sh.draw()})
  })
  sh.el(sh.body,'h3','帶一隻回家 · '+h.herd.length+' / 12')
  const shop=sh.row('cards')
  species.forEach((x,i)=>{const e=sh.card(shop,x[0],x[1]+' 貝',()=>{box(0,0,48,36,'#cfe8f0');box(0,30,48,6,'#a8d88a');beast(23,31,[i,0,0,3,3])});sh.button(e,'領養',()=>go(sh,x[0]+'來到牧場了。','adopt',i),{off:arch.home.coins<x[1]||h.herd.length>=12})})
 }
 function den(sh){
  const h=state(),own=arch.home.cat,view=sh.canvas(sh.row('hero'),120,52,()=>{},'港貓')
  const paintView=()=>Sheet.ink(view,()=>{const t=Motion.calm()?0:performance.now()/1000,a=(t*14)%150-15;box(0,0,120,52,'#f0cfa0');for(let j=0;j<120;j+=16)box(j,0,1,34,'#e0b47c');box(0,34,120,18,'#b87a4e');box(14,8,26,18,ink);box(15,9,24,16,'#9fdcea');box(27,9,1,16,ink);oval(88,46,20,5,'#d4623f');oval(88,46,16,3,'#f0a04a');if(own){cat(88,45,h.cat[3],0,-1,true,t);cat(a,40,h.cat[3],Math.round(sin(t*9)),1,false,t)}else{box(80,36,18,9,'#a5663c')}})
  paintView();sh.every(110,paintView)
  if(!own){sh.el(sh.body,'p','碼頭有隻貓總是看著你。帶牠回家吧。');return sh.button(sh.row(),'領養港貓 25',()=>sh.act(()=>Home.act(arch.home,s,s.day,'cat'),'牠跳進了你的懷裡。'),{cls:'main',off:arch.home.coins<25})}
  sh.el(sh.body,'p','每天可以上一堂課，用一條銀魚當獎勵。銀魚 ×'+s.bag[1]+(h.drill===s.day?'　今天上過課了。':''))
  tricks.forEach(([name,text],i)=>{const r=sh.row('line');sh.el(r,'b',name+' · '+h.cat[i]+' / 9　'+text);sh.button(r,h.cat[i]===9?'學會了':'訓練',()=>go(sh,()=>{return name+'進步了！'},'drill',i),{off:h.cat[i]>=9||h.drill===s.day||!s.bag[1],cls:'main'})})
  const r=sh.row();sh.el(r,'span','毛色');furs.forEach((x,i)=>sh.button(r,x[0],()=>go(sh,'換好了。','fur',i),{on:h.cat[3]===i}))
  const w=sh.row()
  if(arch.catBond>=3)sh.button(w,arch.following?'讓牠留在家門口':'帶牠出門',()=>sh.act(()=>{arch.following=!arch.following;return true},()=>arch.following?'牠跟上來了。':'牠回家門口曬太陽。'),{cls:'main'})
  else sh.el(w,'span','到「家園與工坊」親近三次（目前 '+arch.catBond+'），牠就會跟你出門。')
 }
 function facade(sh){
  const h=state(),hero=sh.row('hero'),view=sh.canvas(hero,150,96,()=>{},'海風別院外觀')
  const paintView=()=>Sheet.ink(view,()=>{box(0,0,150,96,'#9fdcea');box(0,60,150,36,'#9fce72');const t=Motion.calm()?0:performance.now()/1000;Harbor.house(68,88,0,t)})
  paintView();sh.every(120,paintView)
  for(const [title,options,i,cost] of [['屋頂顏色',roofs.map(r=>r[0]),0,30],['庭院裝飾',yards,1,45],['閣樓',lofts,2,60]]){
   sh.el(sh.body,'h3',title+' · 每次更換 '+cost+' 貝幣，換回原樣免費')
   const row=sh.row()
   options.forEach((n,j)=>sh.button(row,n,()=>go(sh,'換成'+n+'了，回港就看得到。','look',i,j),{on:h.look[i]===j,off:h.look[i]!==j&&j&&arch.home.coins<cost}))
  }
 }
 return {cat,barrel,burrow,furs,start,valid,settle,act,open,crops,recipes,species,effects,need,ripe,yard,pen,beast,roof,trim,state,eaten,hash,worth,penW,penH,best,select:k=>{bed=k},rivals,show}
})()
if(typeof module!=='undefined')module.exports=Homestead
