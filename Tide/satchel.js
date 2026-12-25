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
 function view(rows,{kind=0,text='',sort='name',stars=[]}={}){
  const word=text.trim().toLowerCase()
  const order={name:(a,b)=>a.name.localeCompare(b.name,'zh-Hant'),count:(a,b)=>b.count-a.count,price:(a,b)=>b.price-a.price}[sort]
  return rows.filter(r=>(!kind||r.kind===kinds[kind])&&(!word||r.name.toLowerCase().includes(word)))
   .sort((a,b)=>stars.includes(b.id)-stars.includes(a.id)||order(a,b)||a.id.localeCompare(b.id))
 }
 // Sells through each store's own rule, on a copy. Either the whole basket is sold or nothing is.
 function sell(a,s,basket){
  const {Home,Fields,Orchard,Homestead,Townsfolk}=lib()
  if(s.end!==-1||!Array.isArray(basket)||!basket.length||new Set(basket.map(x=>x?.[0])).size!==basket.length)return null
  const next={home:structuredClone(a.home),fields:structuredClone(a.fields),orchard:structuredClone(a.orchard),...(a.homestead&&{homestead:structuredClone(a.homestead)}),...(a.townsfolk&&{townsfolk:a.townsfolk})},t=structuredClone(s),kindOf=new Map(items(a,s).map(r=>[r.id,r.kind]))
  for(const row of basket){
   if(!Array.isArray(row)||typeof row[0]!=='string'||!/^[bfoh]\d{1,3}$/.test(row[0])||!Number.isInteger(row[1])||row[1]<1||row[1]>99)return null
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
 let kind=0,sort='name',text='',picked=new Map()
 const total=rows=>rows.reduce((n,r)=>n+r.price*(picked.get(r.id)||0),0)
 function open(note=''){
  const rows=items(arch,s),stars=Controls.data.stars
  for(const id of picked.keys())if(!rows.some(r=>r.id===id))picked.delete(id)
  const shown=view(rows,{kind,text,sort,stars})
  const again=()=>open()
  panel('背包','貝幣 '+arch.home.coins+'　'+rows.length+' 種物品'+(note?'\n'+note:''),[
   ['出售勾選　+'+total(rows)+' 貝幣',()=>{
    if(!picked.size)return open('先點物品勾選數量。')
    panel('確認出售',rows.filter(r=>picked.has(r.id)).map(r=>r.name+' ×'+picked.get(r.id)+'　+'+r.price*picked.get(r.id)).join('\n')+'\n合計 +'+total(rows)+' 貝幣',[['確定出售',checkout]],'取消')
   }],
   ['依'+{name:'名稱',count:'數量',price:'單價'}[sort]+'排序',()=>{sort={name:'count',count:'price',price:'name'}[sort];again()}],
   ['清除勾選',()=>{picked.clear();again()}]])
  const list=document.createElement('div')
  list.className='satchel'
  const search=document.createElement('input')
  search.placeholder='搜尋物品';search.value=text;search.maxLength=20;search.setAttribute('aria-label','搜尋物品')
  search.oninput=()=>{text=search.value;fill()}
  search.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()}
  const tabs=document.createElement('div')
  tabs.className='tabs'
  kinds.forEach((name,i)=>{
   const b=document.createElement('button')
   b.textContent=name;b.setAttribute('aria-pressed',i===kind);b.onclick=()=>{kind=i;again()}
   tabs.append(b)
  })
  const grid=document.createElement('ul')
  function fill(){
   grid.replaceChildren()
   const visible=view(rows,{kind,text,sort,stars})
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
    row.append(star,name,less,more);grid.append(row)
   }
   if(!visible.length)grid.textContent=rows.length?'沒有符合的物品。':'背包還是空的。去田地、釣台或柴堆看看吧。'
  }
  fill()
  list.append(search,tabs,grid)
  $('body').append(list)
  return shown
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
 return {items,view,sell,kinds,open}
})()
if(typeof module!=='undefined')module.exports=Satchel
