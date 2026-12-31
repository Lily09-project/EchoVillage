'use strict'
// One view over every resource store in the save. Ids: b = original bag, f = fields, o = orchard.
const Satchel=(()=>{
 const node=typeof module!=='undefined'
 const lib=()=>node?{Home:require('./home.js'),Fields:require('./fields.js'),Orchard:require('./orchard.js'),Homestead:require('./homestead.js'),Townsfolk:require('./townsfolk.js')}:{Home,Fields,Orchard,Homestead,Townsfolk}
 const kinds=['全部','材料','作物','花果','動物產品','食物']
 const grades=['普通','優良','特級']
 // Produce follows the day's market. The four starting goods keep their own daily price.
 const markets=['作物','花果','動物產品']
 const adjust=(price,rate)=>Math.max(1,Math.round(price*rate))
 const base=[['金麥','作物','田地播種，隔天收成'],['銀魚','材料','河邊釣台收竿'],['松木','材料','商街東邊的柴堆'],['麵包','食物','風車磨坊用兩份金麥烘烤']]
 function items(a,s){
  const {Home,Fields,Orchard,Homestead,Townsfolk}=lib(),rows=[],today=markets.map((_,k)=>Townsfolk.rate(a,s.day,k))
  const add=(id,name,kind,count,price,source)=>{if(count>0)rows.push({id,name,kind,count,price:id[0]==='b'?price:adjust(price,today[markets.indexOf(kind)]),source})}
  ;[...s.bag,s.bread].forEach((n,i)=>add('b'+i,base[i][0],base[i][1],n,Home.price(s.day,i),base[i][2]))
  a.fields.stock.forEach((n,i)=>add('f'+i,Fields.goods[i],i<36?'作物':'動物產品',n,Fields.price(i),i<36?'農園收成':'農園的牲口棚'))
  a.orchard.stock.forEach((n,k)=>{
   const i=Math.floor(k/3)
   add('o'+k,Orchard.names[i]+' · '+grades[k%3],i<44?'作物':i<114?'花果':'動物產品',n,Orchard.price(k),i<114?'玻璃溫室收成':'林間牧場照料')
  })
  a.homestead?.store.forEach((n,k)=>add('h'+k,Homestead.crops[Math.floor(k/3)]+' · '+grades[k%3],'作物',n,Homestead.worth(k),'露天農地收成'))
  return rows
 }
 function view(rows,{kind=0,text='',sort='name',stars=[],favorites=false}={}){
  const word=text.trim().toLowerCase()
  const order={group:(a,b)=>kinds.indexOf(a.kind)-kinds.indexOf(b.kind)||b.count-a.count,name:(a,b)=>a.name.localeCompare(b.name,'zh-Hant'),count:(a,b)=>b.count-a.count,price:(a,b)=>b.price-a.price}[sort]
  return rows.filter(r=>(!kind||r.kind===kinds[kind])&&(!favorites||stars.includes(r.id))&&(!word||[r.name,r.source,r.kind].some(field=>field?.toLowerCase().includes(word))))
   .sort((a,b)=>stars.includes(b.id)-stars.includes(a.id)||order(a,b)||a.id.localeCompare(b.id))
 }
 // Sells through each store's own rule, on a copy. Either the whole basket is sold or nothing is.
 function sell(a,s,basket){
  const {Home,Fields,Orchard,Homestead,Townsfolk}=lib()
  if(s.end!==-1||!Array.isArray(basket)||!basket.length||new Set(basket.map(x=>x?.[0])).size!==basket.length)return null
  const next={home:structuredClone(a.home),fields:structuredClone(a.fields),orchard:structuredClone(a.orchard),...(a.homestead&&{homestead:structuredClone(a.homestead)}),...(a.townsfolk&&{townsfolk:a.townsfolk})},t=structuredClone(s),kindOf=new Map(items(a,s).map(r=>[r.id,r.kind]))
  for(const row of basket){
   if(!Array.isArray(row)||row.length!==2||!kindOf.has(row[0])||typeof row[0]!=='string'||!/^[bfoh]\d{1,3}$/.test(row[0])||!Number.isInteger(row[1])||row[1]<1||row[1]>99)return null
   const id=Number(row[0].slice(1)),before=next.home.coins
   if(row[0][0]==='b'){
    if(!Home.act(next.home,t,t.day,'sell',id,row[1]))return null
   }else for(let n=0;n<row[1];n++){
    if(row[0][0]==='h'){if(!next.homestead||!Homestead.act(next,t,'sell',id))return null;continue}
    if(!(row[0][0]==='f'?Fields:Orchard).act(next,t.day,'sell',id))return null
   }
   const k=row[0][0]==='b'?-1:markets.indexOf(kindOf.get(row[0]))
   if(k>=0&&next.townsfolk){
    next.home.coins=before+adjust((next.home.coins-before)/row[1],Townsfolk.rate(a,t.day,k))*row[1]
    next.townsfolk=Townsfolk.sold(next.townsfolk,t.day,k,row[1])
   }
  }
  return {...next,base:t}
 }
 const badges={
  材料:['#4091b5',[0,2,62,251,255,62,2,0]],
  作物:['#df9631',[8,44,58,28,46,28,8,8]],
  花果:['#cc4c67',[6,12,126,255,255,126,60,0]],
  動物產品:['#ad7846',[24,60,60,126,126,126,60,0]],
  食物:['#c27333',[0,60,126,183,219,255,126,0]],
  松木:['#8f5031',[6,15,31,62,124,248,240,96]]
 }
 function badge(r){
  const icon=document.createElement('canvas')
  icon.width=icon.height=8
  icon.setAttribute('aria-hidden','true')
  const brush=icon.getContext('2d'),[color,mask]=badges[r.name]||badges[r.kind]
  mask.forEach((line,y)=>{
   for(let x=0;x<8;x++)if(line&(128>>x)){
    brush.fillStyle=y===3&&x===3?'#fff3ba':y<2&&r.kind==='花果'?'#51844c':y>=6?'#704735':color
    brush.fillRect(x,y,1,1)
   }
  })
  return icon
 }
 let favorites=false
 let kind=0,sort='name',text='',picked=new Map()
 const total=rows=>rows.reduce((n,r)=>n+r.price*(picked.get(r.id)||0),0)
 function open(note=''){
  const rows=items(arch,s),stars=Controls.data.stars
  for(const id of picked.keys())if(!rows.some(r=>r.id===id))picked.delete(id)
  const shown=view(rows,{kind,text,sort,stars,favorites})
  const again=()=>open()
  panel('背包','貝幣 '+arch.home.coins+'　'+rows.length+' 種物品'+(note?'\n'+note:''),[
   ['出售勾選　+'+total(rows)+' 貝幣',()=>{
    if(!picked.size)return open('先點物品勾選數量。')
    panel('確認出售',rows.filter(r=>picked.has(r.id)).map(r=>r.name+' ×'+picked.get(r.id)+'　+'+r.price*picked.get(r.id)).join('\n')+'\n合計 +'+total(rows)+' 貝幣',[['確定出售',checkout]],'取消')
   }],
   ['依'+{group:'分類',name:'名稱',count:'數量',price:'單價'}[sort]+'排序',()=>{sort={group:'name',name:'count',count:'price',price:'name'}[sort];again()}],
   ['依類整理',()=>{sort='group';kind=0;text='';favorites=false;again()}],['家園收納箱',chest],['清除勾選',()=>{picked.clear();again()}]])
  const list=document.createElement('div')
  list.className='satchel'
  const search=document.createElement('input')
  search.placeholder='搜尋物品、來源或分類';search.value=text;search.maxLength=20;search.setAttribute('aria-label','搜尋物品')
  search.oninput=()=>{text=search.value;fill()}
  search.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()}
  const tabs=document.createElement('div')
  tabs.className='tabs'
  kinds.forEach((name,i)=>{
   const b=document.createElement('button')
   b.textContent=name;b.setAttribute('aria-pressed',i===kind);b.onclick=()=>{kind=i;again()}
   tabs.append(b)
  })
  const favorite=document.createElement('button')
  favorite.textContent='只看最愛'
  favorite.setAttribute('aria-pressed',favorites)
  favorite.onclick=()=>{favorites=!favorites;again()}
  tabs.append(favorite)
  const summary=document.createElement('output')
  summary.className='bag-summary'
  const grid=document.createElement('ul')
  function fill(){
   grid.replaceChildren()
   const visible=view(rows,{kind,text,sort,stars,favorites})
   summary.textContent=visible.length+' / '+rows.length+' 種　已勾 '+picked.size+' 種 · '+total(rows)+' 貝幣'
   for(const r of visible){
    const row=document.createElement('li'),name=document.createElement('span'),star=document.createElement('button')
    const less=document.createElement('button'),more=document.createElement('button'),n=picked.get(r.id)||0
    name.textContent=r.name+' ×'+r.count+'\n'+r.source+' · '+r.price+' 貝幣'+(n?' · 賣 '+n:'')
    star.textContent=stars.includes(r.id)?'★':'☆';star.setAttribute('aria-label',(stars.includes(r.id)?'取消最愛 ':'加入最愛 ')+r.name)
    star.onclick=()=>{
     const i=stars.indexOf(r.id)
     if(i<0){stars.push(r.id);picked.delete(r.id)}else stars.splice(i,1)
     Controls.store();again()
    }
    less.textContent='−';less.setAttribute('aria-label','少賣一份 '+r.name);less.disabled=!n
    more.textContent='＋';more.setAttribute('aria-label','多賣一份 '+r.name);more.disabled=stars.includes(r.id)||n>=Math.min(99,r.count)
    less.onclick=()=>{n>1?picked.set(r.id,n-1):picked.delete(r.id);again()}
    more.onclick=()=>{picked.set(r.id,n+1);again()}
    row.classList.toggle('picked',n>0)
    name.title=r.source+' · 每份 '+r.price+' 貝幣 · 全部價值 '+r.price*r.count+' 貝幣'
    name.prepend(badge(r));row.append(star,name,less,more);grid.append(row)
   }
   if(!visible.length)grid.textContent=rows.length?(favorites?'沒有符合的最愛。再按「只看最愛」顯示全部。':'沒有符合的物品。'):'背包還是空的。去田地、釣台或柴堆看看吧。'
  }
  fill()
  list.append(search,tabs,summary,grid)
  $('body').append(list)
  return shown
 }
 function stowed(a,s){
  const stock={b:[0,0,0,0],f:a.fields.stock.map(()=>0),o:a.orchard.stock.map(()=>0),h:a.homestead.store.map(()=>0)}
  for(const [key,count] of a.chest)stock[key[0]][Number(key.slice(1))]=count
  return items({...a,fields:{...a.fields,stock:stock.f},orchard:{...a.orchard,stock:stock.o},homestead:{...a.homestead,store:stock.h}},
   {...s,bag:stock.b.slice(0,3),bread:stock.b[3]})
 }
 function chest(){
  picked.clear()
  return Sheet.open({id:'reserve',title:'家園收納箱',tabs:['存入','取回'],paint(sh){
   const take=sh.tab===1,stars=Controls.data.stars
   const bins=arch.bins??Reserve.bins(),selected=sh.state.bin??-1
   const rows=(take?stowed(arch,s):items(arch,s)).filter(r=>selected<0||Reserve.bin(arch,r.id)===selected)
   const tabs=sh.row()
   ;['全部箱子',...bins.names].forEach((name,n)=>sh.button(tabs,name,()=>{sh.state.bin=n-1;sh.draw()},{on:n-1===selected}))
   if(selected>=0){
    const controls=sh.row(),input=sh.el(controls,'input')
    input.value=bins.names[selected];input.maxLength=8;input.setAttribute('aria-label','箱子名稱')
    sh.button(controls,'重新命名',()=>sh.act(()=>Reserve.rename(arch,selected,input.value.trim()),'已更新箱名。'))
    sh.el(sh.body,'p','最多八個字，名稱不可重複。每種物品只佔一格，取空後回到目前歸箱規則。')
   }
   const space=Reserve.capacity-Reserve.used(arch.chest)
   const verb=take?'取回':'存入'
   sh.el(sh.body,'strong','已收納 '+(Reserve.capacity-space)+' / '+Reserve.capacity+' 份')
   const meter=sh.el(sh.body,'progress','','capacity')
   meter.max=Reserve.capacity;meter.value=Reserve.capacity-space
   meter.setAttribute('aria-label','收納箱已用容量')
   sh.el(sh.body,'p',take?'取回後才能出售、製作或交付。':'整批存入會保留最愛物品。箱內物品不參與出售、製作或交付。')
   const transfer=entries=>{
    if(Reserve.used(entries)>Reserve.capacity||!take&&Reserve.used(entries)>space)return sh.note('箱內空間不足，請分批存入。')
    sh.act(()=>Reserve.move(arch,s,entries,take),'已'+verb+' '+Reserve.used(entries)+' 份。')
   }
   const all=rows.filter(r=>take||!stars.includes(r.id)).map(r=>[r.id,r.count])
   const actions=sh.row()
   if(!take){
    const config=sh.el(sh.body,'details')
    sh.el(config,'summary','自訂歸箱規則')
    ;['隨身材料','農園','果園','牧場'].forEach((name,i)=>{
     const label=sh.el(config,'label',name+' ')
     const select=sh.el(label,'select')
     select.setAttribute('aria-label',name)
     select.add(new Option('使用預設分類','-1'))
     bins.names.forEach((bin,j)=>select.add(new Option(bin,j)))
     const source='bfoh'[i]
     select.value=arch.harborlife.rules.find(r=>r[0]===source)?.[1]??-1
     select.onchange=()=>sh.act(()=>HarborLife.rule(arch,source,Number(select.value)),'已儲存歸箱規則。')
    })
   }
   sh.button(actions,selected>=0?(take?'取回這箱':'收納此分類'):take?'全部取回':'一鍵收納（保留最愛）',()=>transfer(all),{off:!all.length,cls:'main'})
   sh.button(actions,'回背包',()=>{sh.close();open()})
   if(!rows.length)return sh.el(sh.body,'p',take?'箱裡還沒有物品。':'背包還沒有物品。')
   const search=sh.el(sh.body,'input')
   search.type='search';search.placeholder='搜尋名稱或分類';search.setAttribute('aria-label','搜尋收納物品')
   search.value=sh.state.query||''
   const grid=sh.row('cards wide')
   function fill(){
    grid.replaceChildren()
    const word=search.value.trim()
    for(const r of rows){
     if(!r.name.includes(word)&&!r.kind.includes(word))continue
     const card=sh.card(grid,(stars.includes(r.id)?'★ ':'')+r.name+' ×'+r.count,r.kind)
     const line=sh.el(card,'div','','row')
     if(take){
      const target=sh.el(line,'select')
      target.setAttribute('aria-label',r.name+'移到箱子')
      bins.names.forEach((name,i)=>target.add(new Option(name,i)))
      target.selectedIndex=Reserve.bin(arch,r.id)
      target.onchange=()=>sh.act(()=>Reserve.sort(arch,r.id,target.selectedIndex),'已移動整疊。')
     }
     const max=Math.min(r.count,take?r.count:space)
     const input=sh.el(line,'input')
     input.type='number';input.min=1;input.max=max;input.value=1;input.setAttribute('aria-label',r.name+'數量')
     sh.button(line,verb,()=>{
      if(!input.checkValidity()||!Number.isSafeInteger(input.valueAsNumber))return sh.note('請輸入 1 至 '+max+' 的整數。')
      transfer([[r.id,input.valueAsNumber]])
     },{off:!max})
     sh.button(line,verb+'整疊',()=>transfer([[r.id,r.count]]),{off:r.count>max})
    }
    if(!grid.children.length)sh.el(grid,'p','找不到符合的物品。')
   }
   search.oninput=()=>{sh.state.query=search.value;fill()}
   fill()
  }})
 }
 function checkout(){
  const basket=[...picked],result=sell(arch,s,basket)
  if(!result)return open('沒有賣出。請確認數量與祭典時間。')
  const old=[arch.home,arch.fields,arch.orchard,arch.homestead,arch.townsfolk,s]
  ;[arch.home,arch.fields,arch.orchard,arch.homestead,arch.townsfolk,s]=[result.home,result.fields,result.orchard,result.homestead,result.townsfolk,result.base]
  if(commitVoyage()){picked.clear();chime();return open('已售出並儲存。')}
  ;[arch.home,arch.fields,arch.orchard,arch.homestead,arch.townsfolk,s]=old
  refresh();open('儲存失敗，物品與貝幣已復原。')
 }
 return {items,view,sell,kinds,open,chest,stowed,move:(...args)=>(node?require('./reserve.js'):Reserve).move(...args)}
})()
if(typeof module!=='undefined')module.exports=Satchel
