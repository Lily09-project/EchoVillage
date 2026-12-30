'use strict'
// The seaside allotment uses village days, never the device clock.
const Allotment=(()=>{
 const crops=['櫻蘿蔔','日輪瓜','琥珀栗','雪白蔥']
 const dishes=['櫻色醋漬','冷瓜湯','烤栗糰','暖蔥餅']
 const fish=['花鱂','藍旗鯛','楓鱒','冰晶鰈']
 const roofs=['#b44f37','#32756d','#735086','#365f8a']
 const sets=['小漁棚','藥草架','觀星椅','陶茶席']
 const start=()=>({plot:null,stock:[0,0,0,0],angler:0,herbs:0,cast:0,pick:0,meals:0,roof:0,path:0,rail:0,decor:[],pet:0})
 const num=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 const season=day=>Math.floor((day-1)/28)%4
 const stage=(p,day)=>p?Math.min(3,day-p[1]):0
 function valid(d,day){
  if(!d||Array.isArray(d)||Object.keys(d).length!==Object.keys(start()).length||!Object.keys(start()).every(k=>Object.hasOwn(d,k)))return false
  const p=d.plot
  return (p===null||Array.isArray(p)&&p.length===2&&num(p[1],day)&&p[1]>0&&p[0]===season(p[1]))&&
   Array.isArray(d.stock)&&d.stock.length===4&&d.stock.every(n=>num(n,999))&&num(d.herbs,999)&&
   [d.cast,d.pick,d.pet].every(n=>num(n,day))&&num(d.meals,15)&&num(d.angler,15)&&(!d.angler||d.cast>0)&&
   num(d.roof,3)&&num(d.path,2)&&num(d.rail,2)&&Array.isArray(d.decor)&&d.decor.length<=4&&
   d.decor.every(a=>Array.isArray(a)&&a.length===3&&num(a[0],3)&&num(a[1],7)&&num(a[2],3))&&
   new Set(d.decor.map(a=>a[0])).size===d.decor.length&&new Set(d.decor.map(a=>a[1])).size===d.decor.length
 }
 const score=d=>d.decor.length*15+Number(d.rail>0)*10+Number(d.path>0)*10+Number(d.roof>0)*10+Number(d.decor.some(a=>a[0]===1)&&d.decor.some(a=>a[0]===3))*10
 const rare=(day,rank)=>day%4===0||(day+season(day)*3)%7<1+rank
 function act(a,s,op,i=0,j=0,k=0){
  if(s.end!==-1||!num(i,7)||!num(j,7)||!num(k,3))return false
  const d=structuredClone(a.allotment),h=structuredClone(a.home),day=s.day,q=season(day)
  const skill=n=>[30,90,180,300].filter(v=>h.xp[n]>=v).length
  const train=(n,x)=>h.xp[n]=Math.min(1e9,h.xp[n]+x)
  switch(op){
   case 'plant':if(d.plot)return false;d.plot=[q,day];break
   case 'reap':if(stage(d.plot,day)!==3)return false;d.stock[d.plot[0]]+=2+Number(skill(0)>=2);d.plot=null;train(0,4);break
   case 'pick':if(d.pick===day)return false;d.pick=day;d.herbs+=day%3===0?2:1;train(5,2);break
   case 'cast':if(d.cast===day)return false;d.cast=day
    if(rare(day,skill(1))){d.angler|=1<<q;h.coins+=6+skill(1)}
    else h.coins+=2
    train(1,3);break
   case 'cook':if(i>3||!d.stock[i]||!d.herbs)return false
    d.stock[i]--;d.herbs--;d.meals|=1<<i;h.coins+=12+skill(3)*2;train(3,5);break
   case 'roof':case 'rail':case 'path':if(i===d[op])return false;d[op]=i;break
   case 'place':if(i>3||d.decor.some(([id,pos])=>id!==i&&pos===j))return false
    if(!d.decor.some(([id])=>id===i))h.coins-=8
    d.decor=d.decor.filter(([id])=>id!==i).concat([[i,j,k]]);break
   case 'pet':if(!h.cat||d.pet===day)return false;d.pet=day;d.herbs++;break
   default:return false
  }
  if(!valid(d,day)||!num(h.coins,1e12))return false
  a.allotment=d;a.home=h;return true
 }
 function picture(d,day,cat,preview){
  box(0,0,160,96,['#b6e6e7','#83d2ee','#ffd3a1','#c7dcf8'][season(day)])
  oval(22,17,10,10,'#fff3b0')
  box(0,32,160,64,['#a8cd74','#6eb981','#ecb75e','#e1efef'][season(day)])
  for(let i=0;i<40;i++)box(i*43%158,34+i*13%58,2,1,'#fff3bf')
  c.save();c.translate(80,46);c.scale(.8,.8)
  cottage(0,0,['#493846',roofs[d.roof],'#ffd594'])
  c.restore()
  if(d.path)for(let i=0;i<12;i++){
   box(73,46+i*4,15,3,d.path===1?'#f8d691':'#889cac')
   box(74+i%2*6,46+i*4,6,1,cream)
  }
  if(d.rail)for(const a of [0,90]){
   const tone=d.rail===1?'#975633':'#fffbea'
   box(a,88,70,2,tone)
   for(let j=0;j<7;j++)box(a+4+10*j,84,3,9,tone)
  }
  box(5,36,34,10,'#925e3c')
  if(d.plot)for(let i=0;i<3;i++){
   const n=stage(d.plot,day),x=11+i*10
   box(x,40-n*3,2,3+n*3,'#367548');box(x-2,39-n*3,6,2,'#7ca144')
   if(n>=2)oval(x,38,n,n,['#f66c84','#f5ad26','#ba613a','#fffbf4'][d.plot[0]])
  }
  if(cat)Homestead.cat(131,44,0,0,-1,d.pet!==day,0)
  for(let pos=0;pos<8;pos++){
   const x=pos%4*36+26,y=pos<4?58:78
   oval(x,y,11,4,'#41664d45')
   const entry=preview?.[1]===pos?preview:d.decor.find(([id,p])=>p===pos&&id!==preview?.[0])
   if(!entry)continue
   const [id,,turn]=entry
   c.save();c.translate(x,y-5);c.rotate(turn*Math.PI/2);c.translate(-x,5-y)
   box(x-7,y-7,15,6,wood);box(x-6,y-1,2,3,ink);box(x+4,y-1,2,3,ink)
   if(id===0){box(x-9,y-14,19,4,'#278a99');for(const u of [-6,6])box(x+u,y-10,1,6,wood)}
   if(id===1)for(const u of [-4,0,4])oval(x+u,y-9,2,4,'#357053')
   if(id===2){box(x-7,y-14,15,8,'#3b5079');box(x-1,y-12,3,3,cream)}
   if(id===3){oval(x,y-9,4,3,'#bb5934');box(x+4,y-11,3,2,cream)}
   box(x-1,y-7,2,2,'#fff1af')
   c.restore()
   if(preview===entry&&d.decor.some(([item,at])=>item!==id&&at===pos)){
    box(x-10,y+3,21,2,'#bc3024')
   }else if(preview===entry)box(x-10,y+3,21,1,'#fff6c0')
  }
 }
 function show(tab=0){
  let id=0,pos=0,turn=0
  return Sheet.open({id:'allotment',title:'四季小院',tabs:['田地與漁簍','灶臺','布置小院'],tab,paint(sh){
   const d=arch.allotment,day=s.day,q=season(day),edit=sh.tab===2
   const hero=sh.row('hero'),view=sh.canvas(hero,160,96,()=>picture(d,day,arch.home.cat,edit?[id,pos,turn]:null),'四季小院全景')
   const side=sh.el(hero,'div','','side')
   if(!edit)sh.el(side,'span','春夏秋冬'[q]+'季 · '+(28-(day-1)%28)+' 天後換季')
   const action=(text,op,i=0,off=false,msg='已儲存。')=>sh.button(side,text,()=>sh.act(()=>act(arch,s,op,i,pos,turn),msg),{off})
   if(!sh.tab){
    sh.el(side,'strong',d.plot?crops[d.plot[0]]+' · '+['播種','冒芽','結實','成熟'][stage(d.plot,day)]:'本季種子 · '+crops[q])
    if(d.plot)action('收成','reap',0,stage(d.plot,day)<3)
    else action('播種 · 三天後收成','plant')
    action('找香草 · 已有 '+d.herbs,'pick',0,d.pick===day,day%3?'採到一束香草。':'石縫裡還藏著一束！')
    const catchRare=rare(day,[30,90,180,300].filter(v=>arch.home.xp[1]>=v).length)
    action('垂釣 · '+fish[q]+(d.angler>>q&1?' ✓':''),'cast',0,d.cast===day,()=>catchRare?'稀有魚上鉤了！'+fish[q]:'撈到小蝦，換了 2 貝幣。')
    sh.el(side,'p','每四天有一次魚群洄游。海釣專長會提高平日出現的機率。')
    return
   }
   if(!edit){
    sh.el(side,'strong','每份料理消耗當季食材與香草各一，售價隨料理專長增加。')
    dishes.forEach((name,i)=>action((d.meals>>i&1?'✓ ':'')+name+' · '+crops[i]+' × '+d.stock[i],'cook',i,!d.stock[i]||!d.herbs))
    return
   }
   sh.el(side,'strong','庭院評分 '+score(d)+' / 100 · 藥草架配陶茶席加 10 分')
   const row=sh.el(side,'div','','row')
   sets.forEach((name,i)=>sh.button(row,name,()=>{id=i;const old=d.decor.find(a=>a[0]===id);pos=old?.[1]??pos;turn=old?.[2]??0;sh.draw()},{on:i===id}))
   sh.el(side,'p','在庭院下半部點選或拖到陰影處預覽。亮點表示朝向。')
   view.style.touchAction='none'
   view.onpointerdown=e=>view.setPointerCapture(e.pointerId)
   view.onpointerup=e=>{
    const r=view.getBoundingClientRect(),x=(e.clientX-r.left)*160/r.width,y=(e.clientY-r.top)*96/r.height
    if(y<48||y>88||x<8||x>=152)return
    pos=Math.floor((x-8)/36)+(y>=68?4:0);sh.draw()
   }
   sh.button(row,'位置 '+(pos+1),()=>{pos=(pos+1)%8;sh.draw()})
   sh.button(row,'轉向 '+['↑','→','↓','←'][turn],()=>{turn=(turn+1)%4;sh.draw()})
   const own=d.decor.some(a=>a[0]===id)
   if(d.decor.some(a=>a[0]!==id&&a[1]===pos))sh.el(side,'span','位置已經有人使用，請換一格。')
   action(own?'移動家具':'訂製並擺放 · 8 貝幣','place',id,d.decor.some(a=>a[0]!==id&&a[1]===pos)||!own&&arch.home.coins<8)
   for(const [key,title,n] of [['roof','屋瓦',4],['rail','圍欄',3],['path','小徑',3]])action(title+' · '+(d[key]+1)+' / '+n,key,(d[key]+1)%n)
   sh.button(side,'下載小院明信片',()=>{
    const card=document.createElement('canvas')
    card.width=160;card.height=96
    Sheet.ink(card,()=>picture(d,day,arch.home.cat,null))
    const link=document.createElement('a')
    link.href=card.toDataURL();link.download='四季小院-第'+day+'天.png';link.click()
   })
   if(arch.home.cat)action('和港貓找香草','pet',0,d.pet===day,'港貓叼回了一束香草！')
  }})
 }
 return {start,valid,act,score,stage,season,rare,show}
})()
if(typeof module!=='undefined')module.exports=Allotment
