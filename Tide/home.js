// The editor only commits a candidate after all rooms and paths validate.
const Home=(()=>{
 const skills='農作 海釣 木作 料理 領航 博物 船匠 自然照護 報務'.split(' ')
 const goods=['金麥','銀魚','松木','麵包']
 const themes='白浪 麥穗 星芒 松針 櫻花 船錨 魚群 月牙 海螺 郵戳'.split(' ')
 const forms='矮凳 花盆 燈座 書桌 臥榻 屏風 壁櫃 魚缸 長椅 茶几 時鐘 音箱'.split(' ')
 const items=Array.from({length:120},(_,i)=>{
  const kind=i%12,theme=Math.floor(i/12)
  const cost=kind<7||i===7||i===19?[theme%3,1+kind%3,(theme+1+kind%3)%4,1+Math.floor(kind/3)]:null
  return {name:themes[theme]+forms[kind],kind,theme,cost,price:30+5*kind+2*theme}
 })
 const zeros=n=>Array(n).fill(0)
 const start=()=>({coins:60,xp:zeros(9),owned:[0,1],expanded:false,hold:false,cat:false,
  layouts:[[],[],[]],active:0,colors:zeros(5),special:zeros(9),shipment:null,last:0,name:'旅人'})
 const num=(x,hi)=>Number.isSafeInteger(x)&&x>=0&&x<=hi
 const list=(a,n,max)=>Array.isArray(a)&&a.length===n&&a.every(x=>num(x,max))
 const size=(expanded,z)=>z?[10,8]:expanded?[12,9]:[8,6]
 const wide=i=>[3,4,5,6,8].includes(i%12)
 function cells([id,z,x,y,r]){
  const n=x+16*y
  return wide(id)?[n,n+[1,16,-1,-16][r]]:[n]
 }
 function validLayout(entries,expanded,owned){
  if(!Array.isArray(entries)||entries.length>120)return false
  const seen=new Set(),blocks=[new Set(),new Set()]
  for(const a of entries){
   if(!list(a,5,119))return false
   const [id,z,x,y,r]=a
   if(z>1||r>3||seen.has(id)||!owned.has(id))return false
   const [w,h]=size(expanded,z)
   if(x>=w||y>=h)return false
   seen.add(id)
   for(const n of cells(a)){
    if(n<0||n%16>=w||n>=16*h||blocks[z].has(n))return false
    blocks[z].add(n)
   }
  }
  return blocks.every((b,z)=>{
   const [w,h]=size(expanded,z),door=16*(h-1)+Math.floor(w/2)
   if(b.has(door))return false
   const reachable=new Set([door])
   for(const p of reachable)for(const q of [p-1,p+1,p-16,p+16])
    if(q>=0&&q%16<w&&q<16*h&&!b.has(q))reachable.add(q)
   return reachable.has(0)&&reachable.has(w-1)
  })
 }
 const fields=Object.keys(start())
 function valid(h){
  if(!h||typeof h!=='object'||Object.keys(h).length!==fields.length||!fields.every(k=>Object.hasOwn(h,k)))return false
  const {owned,shipment}=h
  return num(h.coins,1e12)&&list(h.xp,9,1e9)&&list(h.special,9,1)&&list(h.colors,5,3)
   &&typeof h.name==='string'&&/^[\p{L}\p{N} ·]{1,12}$/u.test(h.name)&&!!h.name.trim()
   &&[h.expanded,h.cat,h.hold].every(v=>typeof v==='boolean')&&num(h.active,2)
   &&num(h.last,1e9)&&(shipment===null||(list(shipment,2,1e9)&&shipment[0]>0&&shipment[0]>=h.last&&shipment[1]===(shipment[0]-1)%4))
   &&Array.isArray(owned)&&owned.length<=120&&owned.every(i=>num(i,119))&&new Set(owned).size===owned.length
   &&Array.isArray(h.layouts)&&h.layouts.length===3&&h.layouts.every(l=>validLayout(l,h.expanded,new Set(owned)))
 }
 // Talents belong to the save as a whole, so they only count for the home that is part of it.
 const job=(h,i,b)=>typeof Calling!=='undefined'&&typeof arch!=='undefined'&&h===arch.home?Calling.power(arch,i,b):0
 const rank=x=>1+[30,90,180,300].filter(n=>x>=n).length
 const price=(day,i)=>Math.round([6,8,5,7][i]*[1,1.3,.8,1.1][(Math.floor((day-1)/3)*(i%2+1))%4])
 const ask=i=>[10,13,8,11][i]
 const stock=s=>[...s.bag,s.bread]
 function act(h,s,day,op,i,n=1){
  if(day!==s.day||s.end!==-1||!num(n,999)||n<1)return false
  const bag=stock(s),next=structuredClone(h)
  let energy=s.energy
  const train=(i,x)=>next.xp[i]=Math.min(1e9,next.xp[i]+x)
  switch(op){
   case 'sell':case 'buy':
    if(!num(i,3))return false
    next.coins+=n*(op==='sell'?price(day,i):-ask(i))
    bag[i]+=op==='sell'?-n:n
    break
   case 'expand':case 'hold':case 'cat':{
    const key=op==='expand'?'expanded':op
    if(h[key])return false
    next[key]=true;next.coins-=op==='expand'?300:op==='hold'?180:25;break
   }
   case 'ship':{
    if(h.shipment||h.last===day||day>=1e9)return false
    const item=(day-1)%4
    bag[item]-=2;next.shipment=[day,item];break
   }
   case 'cancel':case 'deliver':{
    if(!h.shipment)return false
    const [sent,item]=h.shipment
    if(op==='deliver'){
     if(day<=sent||day>sent+3)return false
     next.coins+=35+(h.hold?10:0)+bonus(h)+job(h,8,0);next.last=day;train(4,12);train(6,8)
    }else bag[item]+=2
    next.shipment=null;break
   }
   case 'craft':case 'furniture':{
    if(!num(i,119)||h.owned.includes(i))return false
    if(op==='craft'){
     const free=typeof Calling!=='undefined'&&typeof arch!=='undefined'&&h===arch.home&&Calling.strength(arch,2,1)>0
     if(!items[i].cost||energy<1&&!free)return false
     const [a,x,b,y]=items[i].cost
     bag[a]-=x;bag[b]-=y;if(free)bag[2]+=job(h,2,1);else energy--;train(2,12);train(i%9,10)
    }else next.coins-=items[i].price-discount(h)-job(h,2,0)
    next.owned.push(i);break
   }
   case 'practice':
    if(!num(i,8)||energy<1)return false
    energy--;train(i,10);break
   case 'special':
    if(!num(i,8)||rank(next.xp[i])<5)return false
    next.special[i]^=1;break
   default:return false
  }
  if(!valid(next)||bag.some(x=>!num(x,1e10)))return false
  Object.assign(h,next);s.energy=energy;s.bag=bag.slice(0,3);s.bread=bag[3]
  return true
 }
 const palette=[['#128a83','#b74437','#534599','#de923c'],['#543341','#c27338','#22223a','#eee2bd'],['#ffcc93','#e19967','#965d45','#693d37'],['#ff6545','#e9c459','#6ad7bd','#ab89ee'],['#fff0cc','#feb85d','#5a93cd','#e36351']]
 function look(colors){
  colors??=typeof arch!=='undefined'&&arch?.home?.colors||zeros(5)
  return Object.fromEntries(['coat','hair','skin','bag','sail'].map((k,i)=>[k,palette[i][colors[i]]]))
 }
 const snapshot=()=>({expanded:arch.home.expanded,layout:structuredClone(arch.home.layouts[arch.home.active])})
 const bonus=h=>h.xp.filter((xp,i)=>rank(xp)===5&&h.special[i]).length
 const discount=h=>h.xp.filter((xp,i)=>rank(xp)===5&&!h.special[i]).length
 // Pixel room shared by local edits, read-only visits and postcard export.
 const shapes=[
 ['0222220','2111112','2222222','0200020','0200020'],
 ['0030300','0333330','0003000','2222222','0211120','0022200'],
 ['0002000','0022200','0211120','2111112','2222222','0002000','0022200'],
 ['2222222','2111112','2222222','2022202','2000002'],
 ['0000000','0000000','2100012','2111112','2222222','0200020'],
 ['0022200','2221222','2121212','2121212','2121212','2222222','2000002'],
 ['2222222','2131212','2222222','2311312','2222222','2111112','2222222'],
 ['2222222','2444442','2444142','2414442','2344432','2222222','0200020'],
 ['2222222','2111112','2222222','0200020','2222222','2111112','0200020'],
 ['0022200','0211120','2111112','0222220','0002000','0022200'],
 ['0022200','0211120','2112112','2112212','2111112','0211120','0022200'],
 ['2222222','2111112','2122212','2121212','2122212','2111112','2222222']
 ]
 const marks=['000011101','010111010','101010101','010010111','101111010','010101111','010111011','110100110','111101011','111101111']
 // One piece of furniture, drawn with any brush that fills rectangles.
 function piece(rect,a,ox=0,oy=0){
  const {kind,theme}=items[a[0]],indices=cells(a)
  const col=['#fbecd0','#ecc146','#f28766','#75c594','#efa9b9','#759eca','#65dfd1','#a69bd9','#fe9d74','#e16854'][theme]
  const X=ox+Math.min(...indices.map(n=>n%16))*16,Y=oy+Math.min(...indices.map(n=>n>>4))*16
  const dx=indices.some(n=>n%16!==a[2])?4:2,dy=indices.some(n=>n>>4!==a[3])?4:2
  const dark='#412d3f',tiles=[null,col,dark,'#497049','#90dbe3']
  rect(X+2,Y+dy*7-1,dx*7,2,'#39223355')
  shapes[kind].forEach((row,y)=>[...row].forEach((p,x)=>{
   if(p!=='0')rect(X+1+x*dx,Y+1+y*dy,dx,dy,tiles[p])
  }))
  const x=ox+a[2]*16+10,y=oy+a[3]*16+1
  rect(x-1,y-1,5,5,dark)
  ;[...marks[theme]].forEach((p,i)=>{if(+p)rect(x+i%3,y+Math.floor(i/3),1,1,'#fff5bf')})
 }
 function scene(c,entries,expanded,z,grid,cat){
  const [w,h]=size(expanded,z)
  c.width=w*16;c.height=h*16
  const ctx=c.getContext('2d'),rect=(x,y,a,b,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,a,b)}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const X=x*16,Y=y*16
   rect(X,Y,16,16,(z?['#8bb96b','#96c477']:['#dda064','#e6af71'])[(x+y)%2])
   rect(X+3,Y+5,5,1,'#452d291f');rect(X+10,Y+12,3,1,'#ffecba70')
   if(grid){rect(X,Y,16,1,'#462d3438');rect(X,Y,1,16,'#462d3438')}
   if(y===0&&(x===0||x===w-1)||x===Math.floor(w/2)&&y===h-1){
    rect(X+1,Y+1,14,14,'#503141')
    ctx.fillStyle='#ffe8b2';ctx.font='11px sans-serif';ctx.fillText(y?'門':x?'倉':z?'井':'床',X+2,Y+12)
   }
  }
  const dark='#412d3f'
  for(const a of entries.filter(e=>e[1]===z))piece(rect,a)
  if(cat){
   const x=Math.floor(w/2)*16,y=h*16-16
   rect(x-4,y+4,9,7,dark);rect(x-4,y+2,2,2,dark);rect(x+3,y+2,2,2,dark)
   rect(x-2,y+6,1,2,'#ffd748');rect(x+2,y+6,1,2,'#ffd748')
  }
 }
 function visit(data){
  if(typeof data?.expanded!=='boolean'||!validLayout(data.layout,data.expanded,new Set(items.keys())))return false
  open(data);return true
 }
 function open(guest=null){
  if(!guest&&s.end!==-1)return panel('燈火仍明','看完祭典後再回家吧。')
  closePanel()
  const d=document.createElement('dialog')
  d.className='tide-home'
  d.setAttribute('aria-label',guest?'訪客明信片':'海岸小屋')
  d.innerHTML=`<style>
   .tide-home :is(button,select,input){max-width:100%}
   .tide-home canvas{position:static;width:min(100%,58dvh);height:auto;display:block;margin:auto;cursor:crosshair}
   .tide-home div{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0}
   .tide-home output{display:block;color:#943620;min-height:26px}
  </style><div><b></b><button>回港</button></div><div></div><output role="status"></output><section></section>`
  document.body.append(d)
  const title=d.querySelector('b'),nav=d.querySelectorAll('div')[1],notice=d.querySelector('output'),body=d.querySelector('section')
  d.querySelector('button').onclick=()=>d.close()
  d.onclose=()=>d.remove()
  d.onkeydown=e=>e.stopPropagation()
  d.showModal();Motion.iris()
  let tab=0,z=0,id=0,rotation=0,page=0,undo=[],cursor=null
  const el=(into,tag,text='')=>{
   const a=document.createElement(tag);a.textContent=text;into.append(a);return a
  }
  const button=(into,label,cb,active)=>{
   const b=el(into,'button',label);b.onclick=cb
   if(active!==undefined)b.setAttribute('aria-pressed',active)
   return b
  }
  function save(fn){
   const oldHome=structuredClone(arch.home),oldS=structuredClone(s)
   if(!fn()||!valid(arch.home)||!commitVoyage()){
    arch.home=oldHome;Object.assign(s,oldS)
    notice.textContent='未完成，請檢查材料、體力、布局與存檔權限。'
    return false
   }
   notice.textContent='已儲存'
   return true
  }
  function draw(){
   nav.replaceChildren();body.replaceChildren()
   const h=guest?null:arch.home,day=s.day
   title.textContent=guest?'拜訪朋友 · 唯讀':h.name+' 的家　◉ '+h.coins+'　✦ '+s.energy+'/6'
   if(!guest)['家園','市集','工坊','專長','換裝'].forEach((n,i)=>button(nav,n,()=>{tab=i;notice.textContent='';draw()},i===tab))
   const line=(text='')=>el(body,'div',text)
   const trade=(row,text,op,i,n)=>button(row,text,()=>{
    if(save(()=>act(h,s,day,op,i,n))){if(op==='craft'||op==='furniture')id=i;draw()}
   })
   if(tab===0){
    const layout=guest?guest.layout:h.layouts[h.active],expanded=guest?guest.expanded:h.expanded
    const tools=line()
    ;['小屋','庭院'].forEach((n,k)=>button(tools,n,()=>{z=k;cursor=null;draw()},k===z))
    if(!guest)h.layouts.forEach((_,i)=>button(tools,'布局 '+(i+1),()=>{
     if(save(()=>{h.active=i;return true})){undo=[];cursor=null;draw()}
    },h.active===i))
    const c=el(body,'canvas')
    scene(c,layout,expanded,z,!guest,h?.cat)
    c.setAttribute('aria-label','家園配置，左上與右上為設施，下方為門')
    if(guest)return
    const [w,height]=size(expanded,z)
    const select=el(tools,'select');select.setAttribute('aria-label','已擁有家具')
    h.owned.forEach(i=>{const opt=el(select,'option',items[i].name+(layout.some(a=>a[0]===i)?' · 已擺':''))
     opt.value=i;opt.selected=i===id})
    if(!h.owned.includes(id))id=h.owned[0]
    select.onchange=()=>{id=+select.value;cursor=null;draw()}
    const row=line('選家具，再點格子預覽。門、床和倉庫須可通行。')
    button(row,'轉向 '+['→','↓','←','↑'][rotation],()=>{rotation=(rotation+1)%4;draw()})
    function change(entries){
     if(save(()=>{h.layouts[h.active]=entries;return true})){
      undo.push(layout);if(undo.length>30)undo.shift()
      cursor=null;draw()
     }
    }
    if(cursor&&id!==undefined){
     const a=[id,z,...cursor,rotation],candidate=layout.filter(x=>x[0]!==id).concat([a])
     if(validLayout(candidate,expanded,new Set(h.owned))){
      scene(c,candidate,expanded,z,true,h.cat)
      const ctx=c.getContext('2d');ctx.strokeStyle='#fff'
      ctx.strokeRect(cursor[0]*16+.5,cursor[1]*16+.5,15,15)
      button(row,'確定擺放',()=>change(candidate))
     }else el(row,'span','無法放在這裡')
    }
    c.onclick=e=>{
     const r=c.getBoundingClientRect()
     cursor=[Math.floor((e.clientX-r.left)*w/r.width),Math.floor((e.clientY-r.top)*height/r.height)]
     notice.textContent='';draw()
    }
    if(layout.some(a=>a[0]===id))button(row,'收納',()=>change(layout.filter(a=>a[0]!==id)))
    if(undo.length)button(row,'撤銷',()=>{
     if(save(()=>{h.layouts[h.active]=undo.at(-1);return true})){undo.pop();cursor=null;draw()}
    })
    button(row,'下載明信片 ↓',()=>{
     const source=document.createElement('canvas'),card=document.createElement('canvas')
     scene(source,layout,expanded,z,false,h.cat)
     card.width=source.width*5+48;card.height=source.height*5+92
     const ctx=card.getContext('2d')
     ctx.fillStyle='#fff3cd';ctx.fillRect(0,0,card.width,card.height);ctx.imageSmoothingEnabled=false
     ctx.drawImage(source,24,24,source.width*5,source.height*5)
     ctx.fillStyle='#234955';ctx.font='bold 21px sans-serif';ctx.fillText('回聲港  /  第 '+day+' 天   •   '+(z?'庭院':'小屋'),24,card.height-25)
     const a=document.createElement('a');a.href=card.toDataURL();a.download='群島來信.png';a.click()
    })
    if(!expanded)trade(row,'擴建 300','expand')
    if(!h.cat)trade(row,'領養港貓 25','cat')
    else{
     const pets=line('港貓　♥ '+arch.catBond+'/7　'+(arch.catBond<3?'三次親近可跟隨':arch.catBond<7?'七次親近可拍合照':'可以合照了'))
     ;['餵銀魚','陪玩','打盹'].forEach((name,j)=>{
      if(arch.catDays[j]===day)return
      button(pets,name,()=>{
       const before=structuredClone(arch)
       if(!save(()=>Arch.pet(arch,s,j))){arch=before;refresh();return}
       draw()
      })
     })
     if(arch.catBond>=3)button(pets,arch.following?'留在家':'跟著走',()=>{
      arch.following=!arch.following
      if(!commitVoyage())arch.following=!arch.following
      draw()
     })
     if(arch.catBond>=7)button(pets,'下載港口合照',()=>{
      d.close()
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
       const link=document.createElement('a')
       link.download='港貓與我.png';link.href=document.querySelector('main>canvas').toDataURL();link.click()
      }))
     })
    }
   }
   if(tab===1){
    line('潮汐市集　每三天更新行情，距下次還有 '+(3-(day-1)%3)+' 天')
    goods.forEach((name,i)=>{
     const r=line(name+' × '+stock(s)[i])
     trade(r,'買入 '+ask(i),'buy',i)
     trade(r,'出售 '+price(day,i),'sell',i)
     trade(r,'售兩份 '+price(day,i)*2,'sell',i,2)
    })
    if(h.shipment){
     const [sent,k]=h.shipment
     const r=line('第 '+sent+' 天出港 · '+goods[k]+' × 2　領款期限第 '+(sent+3)+' 天')
     if(day>sent&&day<=sent+3)trade(r,'交貨 +'+((h.hold?45:35)+bonus(h)+job(h,8,0)),'deliver')
     trade(r,'退運取回','cancel')
    }else if(h.last!==day)trade(line('明日起三天可交貨，逾期可退運。'),'運出 '+goods[(day-1)%4]+' × 2','ship')
    else line('今日已交貨，明日再來')
    if(!h.hold)trade(line('升級後每趟額外 10 貝幣'),'貨艙 180','hold')
   }
   if(tab===2){
    const r=line('每次製作消耗 1 體力。各家具限一件。')
    button(r,'上一頁',()=>{page=(page+19)%20;draw()})
    el(r,'span',(page+1)+' / 20')
    button(r,'下一頁',()=>{page=(page+1)%20;draw()})
    items.slice(page*6,page*6+6).forEach(({name,cost,price},k)=>{
     const i=page*6+k,r=line(name)
     if(h.owned.includes(i))return button(r,'前往布置',()=>{id=i;tab=0;cursor=null;draw()})
     trade(r,'購入 '+(price-discount(h)-job(h,2,0)),'furniture',i)
     if(cost){
      const [a,x,b,y]=cost
      trade(r,'製作 · '+goods[a]+'×'+x+' '+goods[b]+'×'+y,'craft',i)
     }
    })
   }
   if(tab===3){
    line('練習一次消耗 1 體力、增加 10 經驗。五階可切換專精。')
    skills.forEach((skill,i)=>{
     const lv=rank(h.xp[i]),r=line(skill+' · '+lv+' 階　'+h.xp[i]+(lv===5?'':' / '+[0,30,90,180,300][lv]))
     if(lv<5)trade(r,'練習','practice',i)
     else trade(r,'專精 · '+(h.special[i]?'交貨加價':'工坊折扣'),'special',i)
    })
   }
   if(tab===4){
    const c=el(body,'canvas');c.width=96;c.height=36
    const colors=h.colors.slice(),name=el(line('署名'),'input');name.value=h.name;name.maxLength=12
    function preview(){
     const ctx=c.getContext('2d'),a=look(colors)
     const rect=(x,y,w,l,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,l)}
     rect(0,0,96,36,'#6ebfc9');rect(0,22,96,14,'#387a96')
     rect(0,24,47,12,'#dfa764');rect(12,25,18,2,'#ae673e')
     rect(15,17,4,8,'#473047');rect(23,17,4,8,'#473047')
     rect(15,15,12,8,a.coat);rect(14,6,14,10,a.skin)
     rect(13,4,16,5,a.hair);rect(13,5,3,9,a.hair)
     rect(18,11,2,3,'#392d42');rect(24,11,2,3,'#392d42')
     rect(13,18,6,4,a.bag);rect(53,24,34,4,'#a65337');rect(56,28,28,2,'#6f4235')
     rect(67,3,2,21,'#593846')
     for(let j=0;j<17;j++)rect(70,j+5,j+1,1,a.sail)
    }
    preview()
    const r=line()
    ;['服裝','頭髮','膚色','郵袋','船帆'].forEach((n,i)=>button(r,n,()=>{colors[i]=(colors[i]+1)%4;preview()}))
    button(line(),'儲存外觀',()=>{
     const old=arch.wardrobe
     if(old.wear){
      // Only what changed here is carried over to the outfit from the fitting room.
      const wear=old.wear.slice(),from=h.colors
      ;[[3,[0,1,3,4]],[6,[0,1,2,3]],[7,[0,1,2,3]],[10,[1,4,0,12]]].forEach(([k,map],i)=>{if(colors[i]!==from[i])wear[k]=map[colors[i]]})
      arch.wardrobe={...old,wear}
     }
     if(save(()=>{h.name=name.value.trim();h.colors=colors;return true}))draw()
     else{arch.wardrobe=old;refresh()}
    })
    button(body,'進試衣間',Wardrobe.open)
    button(body,'取消',()=>draw())
   }
  }
  draw()
 }
 return {start,valid,cells,size,piece,validLayout,act,price,ask,items,rank,look,snapshot,scene,open:()=>open(),visit}
})()
if(typeof module!=='undefined')module.exports=Home
