'use strict'
const Orchard=(()=>{
 const words=s=>s.split(' ')
 const crops=words('小麥 大麥 黑麥 燕麥 蕎麥 小米 高粱 藜麥 紅豆 綠豆 黃豆 黑豆 蠶豆 鷹嘴豆 四季豆 毛豆 扁豆 豇豆 絲瓜 苦瓜 冬瓜 櫛瓜 哈密瓜 香瓜 佛手瓜 山藥 牛蒡 竹筍 茭白筍 小白菜 青江菜 空心菜 莧菜 茼蒿 芹菜 韭菜 辣椒 紫蘇 薄荷 迷迭香 百里香 芝麻 甘蔗 咖啡')
 const trees=words('水梨 蜜桃 李子 杏桃 櫻桃 芒果 荔枝 龍眼 楊桃 番石榴 木瓜 酪梨 檸檬 金桔 文旦 無花果 柿子 石榴 蓮霧 桑葚')
 const flowers=words('玫瑰 鬱金香 康乃馨 菊花 百合 大理花 茶花 非洲菊 牡丹 金魚草')
  .flatMap(name=>words('紅 白 黃 粉 橙').map(c=>c+name))
 const animals=words('山羊 綿羊 羊駝 鴨 鵝 鵪鶉 火雞 鴕鳥 水牛 長毛兔 犛牛 蠶')
 const names=crops.concat(trees,flowers,words('羊奶 羊毛 羊駝毛 鴨蛋 鵝蛋 鵪鶉蛋 火雞蛋 鴕鳥蛋 水牛奶 兔毛 犛牛奶 蠶繭'))
 const days=i=>i<44?2+i%3:i<64?5+i%3:3
 const cost=i=>days(i)*(i>=44&&i<64?4:2)
 const price=k=>6+(Math.floor(k/3)%4)+k%3*3
 const num=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max
 const list=(v,n,fn)=>Array.isArray(v)&&v.length===n&&Array.from(v).every(fn)
 const start=()=>({plots:Array(20).fill(null),stock:Array(names.length*3).fill(0),care:Array(12).fill(-1),
  hybrids:Array(20).fill(false),irrigated:false})
 const keys=Object.keys(start())
 // Plot stores variety, most recent watering, completed wet nights, and missed nights (capped at two).
 function valid(f,day=1e9){
  return !!f&&num(day,1e9)&&day>0&&Object.keys(f).length===keys.length&&keys.every(k=>Object.hasOwn(f,k))
   &&typeof f.irrigated==='boolean'&&list(f.hybrids,20,x=>typeof x==='boolean')
   &&list(f.care,12,x=>x===-1||num(x,day))
   &&list(f.stock,names.length*3,(count,k)=>{
    if(!num(count,1e9))return false
    if(!count)return true
    const i=Math.floor(k/3)
    // Animals yield one ordinary item per care day, at most once per day.
    return i<114?unlocked(f,i):k%3===0&&count<=f.care[i-114]
   })
   &&list(f.plots,20,p=>p===null||(list(p,4,x=>num(x,1e9))&&p[1]<=day&&p[0]<114&&p[1]>p[2]+p[3]&&p[2]<days(p[0])&&p[3]<=2&&unlocked(f,p[0])))
 }
 const hybrid=i=>2*Math.floor((i-64)/5)+(i-64)%5-3
 const unlocked=(f,i)=>i<64||(i-64)%5<3||f.hybrids[hybrid(i)]
 const left=(f,p,d)=>Math.max(0,days(p[0])-p[2]-Math.min(d-p[1],f.irrigated?Infinity:1))
 function water(p,d){
  p[3]=Math.min(2,p[3]+d-p[1]-1)
  p[1]=d;p[2]++
 }
 function crossing(f,d,k,j){
  const a=f.plots[k],b=f.plots[j]
  if(!a||!b||left(f,a,d)||left(f,b,d)||!(Math.abs(k-j)===5||Math.abs(k-j)===1&&Math.floor(k/5)===Math.floor(j/5)))return -1
  const lo=Math.min(a[0],b[0]),diff=Math.abs(a[0]-b[0])
  return lo>=64&&(lo-64)%5===0&&(diff===1||diff===2)?lo+2+diff:-1
 }
 function act(a,d,op,k=0,j=0){
  if(!valid(a.orchard,d)||!num(k,names.length*3-1)||!num(j,113)||!num(a.home.coins,1e12))return false
  const f=structuredClone(a.orchard),p=f.plots[k]
  let coins=a.home.coins
  switch(op){
   case 'plant':
    if(p!==null||!unlocked(f,j)||d+days(j)>1e9)return false
    coins-=cost(j);f.plots[k]=[j,d,0,0];break
   case 'water':
    if(!p||f.irrigated||d===p[1]||!left(f,p,d))return false
    water(p,d);break
   case 'irrigate':
    if(f.irrigated)return false
    for(const t of f.plots)if(t&&d>t[1]&&left(f,t,d))water(t,d)
    coins-=80;f.irrigated=true;break
   case 'harvest':
    if(!p||left(f,p,d))return false
    f.stock[p[0]*3+2-p[3]]+=2
    f.plots[k]=p[0]>=44&&p[0]<64?[p[0],d,0,0]:null;break
   case 'clear':
    if(!p)return false
    f.plots[k]=null;break
   case 'cross':{
    const seed=crossing(f,d,k,j)
    if(seed<0||unlocked(f,seed))return false
    f.hybrids[hybrid(seed)]=true;break
   }
   case 'adopt':
    if(f.care[k]!==-1)return false
    f.care[k]=0;coins-=30+k*2;break
   case 'feed':
    if(k>=12||f.care[k]<0||f.care[k]===d)return false
    f.care[k]=d;coins-=2;f.stock[(114+k)*3]++;break
   case 'sell':
    if(!f.stock[k])return false
    f.stock[k]--;coins+=price(k);break
   case 'process':
    if(k>=114*3||f.stock[k]<2)return false
    f.stock[k]-=2;coins+=price(k)*2+5;break
   default:return false
  }
  if(!num(coins,1e12)||!valid(f,d))return false
  a.orchard=f;a.home.coins=coins
  return true
 }
 function save(a,d,commit,...args){
  const old=a.orchard,coins=a.home.coins
  if(!act(a,d,...args))return false
  try{if(commit())return true}catch{}
  a.orchard=old;a.home.coins=coins
  return false
 }

 function sprite(b,p,n){
  const c=document.createElement('canvas')
  c.width=16;c.height=15;c.style.cssText='position:static;width:40px;height:38px;display:block;margin:auto'
  const g=c.getContext('2d')
  function box(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
  box('#935439',1,12,14,2);box('#d69456',2,11,12,2)
  b.prepend(c)
  if(!p)return
  const i=p[0],tree=i>=44&&i<64,h=n===days(i)?3:n?6:9
  box(tree?'#824329':'#377946',7,12-h,2,h)
  for(let y=12-h;y<11;y+=4){
   box('#30835a',3,y,4,2);box('#90ce53',2,y-1,4,2)
   box('#589d34',9,y-1,4,3);box('#b0db61',10,y-2,4,2)
  }
  if(tree&&h>=6){
   box('#307d49',1,11-h,14,h-2);box('#7bbf4f',3,10-h,10,h-2)
  }
  if(n)return
  const tint=['#fa5941','#fff6e3','#fdd333','#fd97be','#ff9634'][i>=64?(i-64)%5:i%5]
  for(const [x,y] of tree?[[4,4],[9,3],[8,7]]:i>=64?[[7,3]]:[[4,7],[9,4]]){
   box(tint,x-1,y,5,3);box(tint,x,y-1,3,5)
   box(i>=64?'#b47828':'#fffadb',x+1,y+1,1,1)
  }
 }
 function open(){
  const dlg=document.createElement('dialog')
  dlg.id='orchard';dlg.setAttribute('aria-label','玻璃溫室')
  dlg.style.cssText='width:min(620px,97vw);max-height:94dvh;overflow:auto;background:#f9edcc;color:#224046;padding:10px;border:4px solid #375854;border-radius:14px;font:15px/1.6 sans-serif'
  dlg.onkeydown=e=>e.stopPropagation()
  dlg.onclose=()=>dlg.remove()
  let page=0,id=0,note=''
  function draw(){
   const f=arch.orchard,d=s.day
   dlg.replaceChildren()
   function add(parent,tag,text,style=''){
    const el=document.createElement(tag)
    el.textContent=text;el.style.cssText=style;parent.append(el);return el
   }
   const row=()=>add(dlg,'div','','display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin:5px 0')
   function button(parent,label,fn){
    const b=add(parent,'button',label,'font:bold 14px/1.35 sans-serif;padding:6px;min-height:42px;white-space:normal;color:#fff9dd;background:#295555;border:1px solid #153a39;border-radius:7px')
    b.onfocus=()=>b.style.outline='3px solid #f09c31'
    b.onblur=()=>b.style.outline=''
    b.onclick=fn;return b
   }
   function go(op,k,j){
    note=s.end===-1&&save(arch,d,commitVoyage,op,k,j)?'已儲存。':'未完成。請確認費用、日期、庫存及儲存空間。'
    draw()
   }
   const top=row()
   add(top,'strong','玻璃溫室 · 第 '+d+' 天 · '+arch.home.coins+' 貝幣','flex:1')
   button(top,'返回',()=>dlg.close())
   const tabs=row()
   ;['田園','加工出貨','牧舍','移除植株'].forEach((t,i)=>{
    button(tabs,(page===i?'◆ ':'')+t,()=>{page=i;note='';draw()})
   })
   add(dlg,'div',note,'color:#914124').setAttribute('role','status')
   if(page===2){
    animals.forEach((name,i)=>{
     const r=row(),last=f.care[i]
     add(r,'b',name+' · '+names[114+i],'flex:1')
     const b=button(r,last<0?'領養 '+(30+i*2):last===d?'今日已照料':'餵食 2 · 收取一份',()=>go(last<0?'adopt':'feed',i))
     b.disabled=last===d
    })
    return
   }
   if(page===1){
    add(dlg,'div','每兩份同級收成可加工出貨，多賺 5 貝幣。')
    if(!f.stock.some(Boolean))add(dlg,'p','倉庫空空的。先去田園採收或餵食動物吧！')
    f.stock.forEach((count,k)=>{
     if(!count)return
     const r=row(),i=Math.floor(k/3)
     add(r,'b',names[i]+' · '+['普通','優良','特級'][k%3]+' ×'+count,'flex:1')
     button(r,'賣 1 +'+price(k),()=>go('sell',k))
     if(count>=2&&i<114)button(r,(i<44?'乾燥包':i<64?'果醬':'花束')+' +'+(2*price(k)+5),()=>go('process',k))
    })
    return
   }
   if(!page){
    const controls=row(),select=add(controls,'select','','flex:1;min-width:140px;min-height:44px;font:16px sans-serif')
    for(const [title,lo,hi] of [['蔬菜與穀物',0,44],['果樹',44,64],['花卉',64,114]]){
     const group=add(select,'optgroup','');group.label=title
     for(let i=lo;i<hi;i++){
      const lock=!unlocked(f,i)
      const option=add(group,'option',names[i]+(lock?' · 需雜交':' · '+cost(i)+' 貝幣 / '+days(i)+' 晚'))
      option.value=i;option.disabled=lock
     }
    }
    select.value=id;select.onchange=()=>{id=Number(select.value)}
    if(!f.irrigated)button(controls,'自動灌溉 80',()=>go('irrigate'))
    add(dlg,'div','點空格播種，回紅屋過夜。'+(f.irrigated?'已安裝自動灌溉。':'播種附水，每日澆水保特級，缺水停長。')+'果樹可重複採收。')
   }else add(dlg,'b','點選植株後確認移除，不退還種子費。')
   const grid=add(dlg,'div','','display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;margin:6px 0')
   f.plots.forEach((p,k)=>{
    const n=p?left(f,p,d):0,wet=f.irrigated||p&&p[1]===d
    const b=button(grid,p?names[p[0]]:page===3?'':'＋',()=>{
     if(page===3){if(p&&confirm('移除'+names[p[0]]+'？'))go('clear',k);return}
     if(p&&n&&wet){note='今日已澆水，還需 '+n+' 晚。';draw();return}
     go(!p?'plant':n?'water':'harvest',k,id)
    })
    b.style.cssText+=';min-width:0;padding:2px;font-size:12px;background:'+(p&&!n?'#914124':p&&!wet?'#754c36':'#285456')
    sprite(b,p,n)
    b.disabled=page===3&&!p
    add(b,'div',!p?'空地':page===3?'移除':!n?'採收':wet?n+' 晚':'澆水')
    b.title='第 '+(k+1)+' 格'
   })
   if(page)return
   add(dlg,'div','相鄰同種花開花後，採收前可雜交解鎖新種子。紅＋白得粉色，紅＋黃得橙色。')
   const r=row()
   f.plots.forEach((p,k)=>{
    for(const j of [k+1,k+5]){
     const seed=crossing(f,d,k,j)
     if(seed>=0&&!unlocked(f,seed))button(r,'培育'+names[seed],()=>go('cross',k,j))
    }
   })
  }
  document.body.append(dlg);draw();dlg.showModal()
 }
 return {start,valid,open,act,save,names,days,price}
})()
if(typeof module!=='undefined')module.exports=Orchard
