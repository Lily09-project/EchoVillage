'use strict'
const Fair=(()=>{
 const names='春花編環 草甸尋蛋 農夫市集 溪釣會 海港煙火 乘風帆賽 珊瑚潛水 潮音樂祭 金穗收割 南瓜濃湯 南瓜雕刻 月影會 冬日拍賣 冰湖滑行 雪燈遊行 極光之夜'.split(' ')
 const onBeat=t=>t%1600>=1100
 const week=d=>Math.floor((d-1)/7)
 const start=()=>({claimed:-1,best:Array(16).fill(0)})
 const integer=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi
 const validScore=n=>integer(n,0,100)&&n%10===0
 function valid(f,d){
  return integer(d,1,1e9)&&!!f&&Object.keys(f).length===2&&integer(f.claimed,-1,week(d))&&
   Array.isArray(f.best)&&f.best.length===16&&Array.from(f.best).every(validScore)&&
   (f.claimed<0||f.best[f.claimed%16]>0)
 }
 function record(a,d,id,score,commit){
  const old=a.fair,coins=a.home.coins
  if(!valid(old,d)||!integer(id,0,15)||!validScore(score)||score===0||!integer(coins,0,1e12))return false
  const prize=id===week(d)%16&&old.claimed<week(d)?20:0
  if(coins+prize>1e12)return false
  if(!prize&&old.best[id]>=score)return 0
  const best=old.best.slice()
  best[id]=Math.max(score,best[id])
  a.fair={claimed:prize?week(d):old.claimed,best}
  a.home.coins+=prize
  try{if(commit())return prize}catch{}
  a.fair=old;a.home.coins=coins
  return false
 }

 // Each turn exposes exactly the buttons available to the player.
 function play(id,random=Math.random){
  const pick=n=>Math.floor(random()*n)
  const egg=pick(9),bid=[3,6,4].map(n=>n+pick(3))
  let n=0,x=0,y=0,errors=0,done=false,mark=null
  const win=()=>{done=true}
  const miss=()=>{errors++}
  const check=ok=>{if(!ok)miss();else if(++n===3)win()}
  const bits=(a,b)=>Array.from({length:5},(_,i)=>(a>>i)&1?b:'·').join(' ')
  const turn=(prompt,keys,act,clock)=>({prompt,keys,act,clock})
  const paths=['左','右','上','下']
  function view(){
   switch(id){
   case 0:{
    const colors=['粉','白','黃']
    return turn('編出 粉白黃白粉 的花環。\n已編 '+('粉白黃白粉'.slice(0,n)||'空'),colors,i=>{
     if(colors[i]!=='粉白黃白粉'[n])miss()
     else if(++n===5)win()
    })
   }
   case 1:
    return turn('由左至右，從上到下排列九個草窩。'+(n?'\n上次往 '+(egg%3>x%3?'右':egg%3<x%3?'左':'')+(Math.floor(egg/3)>Math.floor(x/3)?'下':Math.floor(egg/3)<Math.floor(x/3)?'上':'')+' 找':'\n猜一窩，留意方向提示。'),
     Array.from({length:9},(_,i)=>'草窩 '+(i+1)),i=>{
      if(i===egg)win()
      else{x=i;n++;miss()}
     })
   case 2:
    return turn('替客人秤出 13 斤。超重會倒回籃子。\n秤盤 '+x+' 斤',['小米 +2','南瓜 +5','甘藷 +7'],i=>{
     x+=[2,5,7][i]
     if(x===13)win()
     if(x>13){miss();x=0}
    })
   case 3:
    return turn('等魚咬鉤再拉線。收線到 3，張力超過 2 會斷線。\n收線 '+x+'　張力 '+y,['拉線','放鬆'],(i,t)=>{
     if(i){y=0;return}
     if(t%3000<1700){miss();return}
     if(++y>2){miss();x=y=0}
     else if(++x===3)win()
    },t=>t%3000<1700?'水面平靜':'咬鉤了！')
   case 4:
    return turn('在高度 6 到 8 引爆三朵煙火，每輪只能點一次。\n成功 '+n+' / 3',['引爆'],(_,t)=>{
     const round=Math.floor(t/3000)
     if(mark===round)return
     mark=round;check(t%3000>=1800&&t%3000<2700)
    },t=>mark===Math.floor(t/3000)?'等待下一發':'高度 '+Math.floor(t%3000/300))
   case 5:{
    const wind=[1,-1,0,1],gate=[0,-1,0,1]
    return turn('風和舵各移動一格，穿過四道浮標。\n航道 '+x+'　風 '+['←','無','→'][wind[n]+1]+'　目標 '+gate[n],['左舵','直行','右舵'],i=>{
     if(x+wind[n]+i-1!==gate[n])miss()
     else{x=gate[n];if(++n===4)win()}
    })
   }
   case 6:
    return turn('潛到 3 米採珠，帶回水面。每次動作耗一格氧氣。\n深度 '+x+'　氧氣 '+(8-n)+(y?'　已採珠':''),['下潛','採珠','上浮'],i=>{
     if(i===0)x++
     if(i===1&&x===3)y=1
     if(i===2&&x>0)x--
     if(y&&!x)win()
     else if(++n===8){miss();x=y=n=0}
    })
   case 7:
    return turn('跟著節拍敲鼓三次，每拍一次。\n合拍 '+n+' / 3',['敲鼓'],(_,t)=>{
     const beat=Math.floor(t/1600)
     if(mark===beat)return
     mark=beat;check(onBeat(t))
    },t=>onBeat(t)?'敲！':['一','二','三'][Math.floor(t%1600/367)])
   case 8:
    return turn('一次割一列，左右交替。連割同側會踩倒稻穗。\n左田 '+(3-x)+'　右田 '+(3-y)+'　上次 '+(['左','右'][mark]||'無'),['割左','割右'],i=>{
     if(mark===i)return miss()
     mark=i;if(i)y++;else x++
     if(x+y===6)win()
    })
   case 9:
    return turn('加熱至 4 度，放南瓜，再降至 3 度起鍋。\n湯溫 '+x+' 度　'+(y?'燉煮中':'清湯'),['大火 +2','攪拌 −1','放南瓜','起鍋'],i=>{
     if(i===0)x=Math.min(x+2,8)
     else if(i===1)x=Math.max(0,x-1)
     else if(i===2&&x===4)y=1
     else if(i===3&&x===3&&y)win()
     else miss()
    })
   case 10:
    return turn('刻出兩眼和笑嘴。按格子切換挖空。\n目標　● · ● ／ ● ● ●',Array.from({length:6},(_,i)=>(i+1)+(x>>i&1?' ●':' ·')),i=>{
     x^=1<<i;if(x===61)win();else if(++n>=5)miss()
    })
   case 11:
    return turn('轉動月盤，讓兩道月影同時回到 0。每圈五格。\n銀盤 '+((x+2)%5)+'　金盤 '+((y+1)%5),['雙盤 +1','銀盤 +2'],i=>{
     x+=1+i;y+=1-i
     if((x+2)%5===0&&(y+1)%5===0)win()
     else if(++n>=6)miss()
    })
   case 12:
    return turn('以 22 枚代幣贏下三件拍品，須高於對手出價。\n剩 '+(22-x)+' 枚　對手 '+bid[n]+'　出價 '+y,['加一','減一','落槌'],i=>{
     if(i===0)y=Math.min(y+1,22-x)
     else if(i===1)y=Math.max(0,y-1)
     else if(y<=bid[n])miss()
     else{x+=y;y=0;if(++n===3)win();else if(22-x<=bid[n]){x=n=0;miss()}}
    })
   case 13:{
    const ice=['···■','·■··','···★','■··■']
    return turn('滑到岸邊或岩石才會停。停在星星上。\n'+ice.map((r,j)=>j===y?r.slice(0,x)+'人'+r.slice(x+1):r).join('\n'),paths,i=>{
     const dx=[-1,1,0,0][i],dy=[0,0,-1,1][i]
     while(ice[y+dy]?.[x+dx]&&ice[y+dy][x+dx]!=='■'){x+=dx;y+=dy}
     if(x===3&&y===2)win();else if(++n>=3)miss()
    })
   }
   case 14:
    return turn('依序送到 2、5、1 號屋。走過頭可以折返。\n位置 '+x+'　下一站 '+[2,5,1][n],['退一步','前進兩步','送燈'],i=>{
     if(i===0)x=Math.max(0,x-1)
     if(i===1)x=Math.min(6,x+2)
     if(i===2)check(x===[2,5,1][n])
    })
   case 15:
    return turn('撥動一束光會反轉它和左右兩側。點亮全部五束。\n'+bits(x,'◆'),['一','二','三','四','五'],i=>{
     x^=[3,7,14,28,24][i]
     if(x===31)win();else if(++n>=2)miss()
    })
   }
  }
  return {view,step(i,t){
   if(done)return
   const v=view()
   if(integer(i,0,v.keys.length-1))v.act(i,t)
  },get score(){return done?Math.max(10,100-errors*10):0},get errors(){return errors}}
 }

 function open(){
  const dlg=document.createElement('dialog'),d=s.day,current=week(d)%16
  dlg.id='fair';dlg.setAttribute('aria-label','群島歲時曆')
  dlg.onkeydown=e=>e.stopPropagation()
  let timer
  dlg.onclose=()=>{clearInterval(timer);dlg.remove()}
  function add(p,tag,text=''){
   const el=document.createElement(tag)
   el.textContent=text;p.append(el);return el
  }
  function button(p,label,fn){
   const b=add(p,'button',label)
   b.onclick=fn;return b
  }
  add(dlg,'style',`
   #fair{box-sizing:border-box;width:min(96vw,620px);max-height:94dvh;background:#fff2cf;color:#253e46;border:4px solid #235154;border-radius:18px;padding:14px;font:16px/1.55 sans-serif;overflow:auto}
   #fair::backdrop{background:#0d2736ac}
   #fair button{font:bold 15px/1.45 sans-serif;white-space:pre-line;background:#265759;color:#fff9da;padding:7px;border:2px solid #214749;border-radius:9px;min-height:44px;touch-action:manipulation}
   #fair button:hover,#fair button:focus-visible{outline:3px solid #c96125;outline-offset:1px}
   #fair button[aria-current]{background:#944129}
   #fair section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(115px,44%),1fr));gap:7px;margin:7px 0}
   #fair article{box-sizing:border-box;width:100%;max-height:none;overflow:visible;overflow-wrap:anywhere;border:0;box-shadow:none;color:#253e46;font:inherit;white-space:pre-line;padding:16px;background:#fae1a8;border-radius:10px;line-height:1.8;margin:12px 0}
   #fair strong{color:#253e46}
   #fair header{position:static;width:auto;pointer-events:auto;display:flex;flex-flow:row wrap;justify-content:space-between;align-items:center;gap:6px}
   #fair output{display:block;text-align:center;font-size:22px;font-weight:bold;color:#863619}
  `)
  const head=add(dlg,'header')
  const title=add(head,'strong')
  button(head,'離開',()=>dlg.close())
  const body=add(dlg,'div')
  function calendar(){
   clearInterval(timer);body.replaceChildren()
   title.textContent='歲時曆 · 第 '+(Math.floor(week(d)/16)+1)+' 年'
   add(body,'p','本週 '+names[current]+'　'+(arch.fair.claimed===week(d)?'已領獎':'首次過關 +20 貝')+'。其他活動可練習，保留歷年最高分。')
   for(let season=0;season<4;season++){
    add(body,'strong','春夏秋冬'[season]+'季')
    const row=add(body,'section')
    for(let k=0;k<4;k++){
     const id=season*4+k
     const b=button(row,(id===current?'本週 ':'')+(7*k+1)+'–'+(7*k+7)+' 日\n'+names[id]+'\n'+(arch.fair.best[id]?'最高 '+arch.fair.best[id]:'未通關'),()=>begin(id))
     if(id===current)b.setAttribute('aria-current','date')
    }
   }
   body.querySelector('[aria-current]').focus()
  }
  function begin(id){
   clearInterval(timer)
   body.replaceChildren()
   const g=play(id),since=performance.now()
   title.textContent=names[id]+(id===current&&arch.fair.claimed<week(d)?' · 挑戰':' · 練習')
   button(body,'回歲時曆',calendar)
   const note=add(body,'article')
   note.setAttribute('aria-live','polite')
   const meter=add(body,'output')
   const pad=add(body,'section')
   if(id===1||id===10)pad.style.gridTemplateColumns='repeat(3,1fr)'
   const v=g.view(),buttons=v.keys.map((label,i)=>button(pad,label,()=>{
    if(g.score)return
    g.step(i,performance.now()-since)
    if(!g.score)return draw()
    clearInterval(timer);meter.textContent='';pad.replaceChildren()
    const prize=s.day===d&&s.end===-1&&record(arch,d,id,g.score,commitVoyage)
    note.textContent='過關！ '+g.score+' 分\n'+(prize===false?'成績與獎勵未儲存，請檢查日期、餘額與儲存空間。':(prize?'獲得 20 貝。':'')+'歷年最高 '+arch.fair.best[id]+' 分')
    button(pad,'再玩一次',()=>begin(id)).focus()
   }))
   function draw(){
    const next=g.view()
    note.textContent=next.prompt+'\n失誤 '+g.errors+' 次'
    buttons.forEach((b,i)=>b.textContent=next.keys[i])
   }
   draw();buttons[0].focus()
   if(v.clock){
    const tick=()=>{
     const cue=v.clock(performance.now()-since)
     if(meter.textContent!==cue)meter.textContent=cue
    }
    tick();timer=setInterval(tick,50)
   }
  }
  document.body.append(dlg);dlg.showModal();calendar()
 }
 return {start,valid,open,play,record}
})()
if(typeof module!=='undefined')module.exports=Fair
