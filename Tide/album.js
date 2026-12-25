'use strict'
// Sixty achievements that read the real save, titles to wear, one page for every collection and a yearly report.
const Album=(()=>{
 const node=typeof module!=='undefined',lib=k=>node?require('./'+k.toLowerCase()+'.js'):{Saga:()=>Saga,Arcade:()=>Arcade}[k]()
 const some=v=>v.filter(Boolean).length,sum=v=>v.reduce((a,b)=>a+b,0)
 // Name, words, check, count. Checks are the same ones the hundred letters use, plus a few of their own.
 const own={
  gold:['拿到 {n} 面遊藝場金牌',a=>a.arcade.best.filter(n=>n>=100).length],pass:['通過 {n} 場季節活動',a=>a.arcade.best.filter(n=>n>=60).length],
  full:['有 {n} 位居民的三件委託都完成了',a=>a.townsfolk.done.filter(n=>n===3).length],best:['和 {n} 位居民五顆愛心',a=>a.townsfolk.heart.filter(n=>n===20).length],
  star:['讓 {n} 間小舖達到五星',a=>a.townsfolk.shops.filter(r=>r[0]>=100).length],legend:['釣到 {n} 種傳說的魚',a=>a.seafaring.best.filter((n,i)=>n&&i%6===5).length],
  letter:['讀過 {n} 封信',a=>a.saga.stage],end:['收藏 {n} 個結局',a=>some(a.saga.ends)],bred:['看著 {n} 隻動物來到牧場',a=>a.homestead.born],dug:['和貓咪挖到寶',a=>Number(a.homestead.dug>0)],
  coins:['身上有 {n} 貝幣',a=>a.home.coins],page:['讀過潮燈祭故事 {n} 頁',a=>a.story.page],outfit:['存下 {n} 套穿搭',a=>a.wardrobe.sets.length]
 }
 const list=`初來乍到 在村裡住滿一週 day 7|四季都見過 春夏秋冬各走一遍 day 112|第三個春天 日曆換了兩本 day 225|點頭之交 記得十張臉 talk 10|全鎮都認識 每個人都打過招呼 talk 100|知心好友 五個人願意跟你說真話 heart 5|走到哪都有人留飯 三十個人把你當朋友 heart 30|五顆心 有一個人把心事全告訴你 best 1|十全十美 十個人把你當家人 best 10|跑腿的人 第一件委託 done 1|熱心過頭 五十件 done 50|兩百件小事 沒有一件是小事 done 200|有始有終 陪一個人把三件事都辦完 full 1|二十個圓滿 你比公告欄還可靠 full 20|和事佬 替五對鄰居說和 mend 5|第一位客人 他笑著走出去 perfect 1|聽得懂 三十位客人完全滿意 perfect 30|五星老闆 一間店的評價滿了 star 1|整條街都是你的 十間都滿了 star 10|下田的人 手上有土 farm 30|老農 看雲就知道明天 farm 300|大地主 土地記得你 farm 1000|滿倉 倉庫有二十種收成 grown 20|等得起 開了第一桶 barrel 1|地窖主人 二十桶 barrel 20|掌杓 第一道菜 meal 1|半本食譜 一百道 meal 100|兩百道菜 全部煮過一遍 meal 200|牧羊人 草原上有三隻 herd 3|十二隻 牧場客滿 herd 12|新生命 牧場越來越熱鬧 bred 15|緞帶 評審點了點頭 ribbon 1|十條緞帶 牆上快掛不下了 ribbon 10|貓老師 牠學會了九堂課 cat 9|寶藏獵人 是牠先聞到的 dug 1|第一尾 牠瞪著你 caught 1|百尾 手臂粗了一圈 caught 100|半片海 認識三十六種 fish 36|整片海 七十二種全認識 fish 72|傳說 你說了也沒人信 legend 1|十二個傳說 這下大家信了 legend 12|旗艦 船再也不會被浪笑 hull 4|遠方 完成十次遠航 trip 10|老船長 五十次 trip 50|燈塔的朋友 救回十艘船 rescue 10|踏上十二島 每座島都有你的腳印 isle 12|說島人 讀完四十八章 tale 48|十二件紀念品 一件都沒少 keep 12|小島控 登上十二座小島 small 12|礦工 走到第五層 floor 5|第一封 你拆開了它 letter 1|讀信的人 讀了一半 letter 50|第一百封 原來是你們 letter 100|不只一種結局 收藏三個 end 3|十二種人生 全部收藏 end 12|會玩 過關八場活動 pass 8|四季玩家 三十二場都過關 pass 32|金牌 滿分 gold 1|金牌收藏家 十六面 gold 16|衣櫥裡的人 存滿六套 outfit 6`.split('|').map(t=>{const [name,text,check,n]=t.split(' ');return [name,text,check,Number(n)]})
 const checkOf=k=>own[k]??lib('Saga').checks[k]
 const label=i=>checkOf(list[i][2])[0].replace('{n}',list[i][3])
 const now=(a,s,i)=>checkOf(list[i][2])[1](a,s)
 const got=(a,s,i)=>now(a,s,i)>=list[i][3]
 const start=()=>({title:-1,days:Array(60).fill(0)})
 const num=(v,m)=>Number.isSafeInteger(v)&&v>=0&&v<=m
 const valid=(d,day=1e9)=>!!d&&Object.keys(d).length===2&&Array.isArray(d.days)&&d.days.length===60&&Array.from(d.days).every(n=>num(n,day))&&(d.title===-1||num(d.title,59)&&d.days[d.title]>0)
 function act(a,s,op,i){
  const d=structuredClone(a.album),home=structuredClone(a.home)
  if(op==='keep'){
   const fresh=list.map((_,k)=>k).filter(k=>!d.days[k]&&got(a,s,k))
   if(!fresh.length)return false
   for(const k of fresh)d.days[k]=s.day
   home.coins+=fresh.length*20
  }else if(op==='title'){if(!num(i,59)||!d.days[i])return false;d.title=d.title===i?-1:i}
  else return false
  if(!valid(d,s.day)||!num(home.coins,1e12))return false
  a.album=d;a.home=home
  return true
 }
 const fresh=(a,s)=>list.reduce((n,_,k)=>n+Number(!a.album.days[k]&&got(a,s,k)),0)
 // Everything that can be collected, counted from the records themselves.
 const shelves=a=>[
  ['居民',some(a.townsfolk.seen),100],['委託',sum(a.townsfolk.done),300],['一百封信',a.saga.stage,100],['結局',some(a.saga.ends),12],['魚類',some(a.seafaring.best),72],['新廚房料理',a.homestead.meals.length,200],
  ['港邊料理',Array.isArray(a.galley)?some(a.galley):0,Array.isArray(a.galley)?a.galley.length:0],['島嶼故事',sum(a.seafaring.isles),48],['島嶼紀念品',a.seafaring.picks.filter(n=>n>=0).length,12],['小島',a.isles.picks.filter(n=>n>=0).length,24],['季節活動',a.arcade.best.filter(n=>n>=60).length,32],
  ['五星小舖',a.townsfolk.shops.filter(r=>r[0]>=100).length,10],['驛站印章',some(a.almanac.stamps),12],['鎮上的事',some(a.happenings.seen),a.happenings.seen.length],['成就',some(a.album.days),60]
 ]

 // Pictures.
 function badge(x,y,i,on,time=0){
  const col=on?['#e2495f','#3f86b5','#5f9e48','#d99a35','#8a6ad0','#2c8a8a'][i%6]:'#a8a094',edge=on?'#ffd35d':'#cfc8bc'
  for(const k of [-1,1])for(let j=0;j<14;j++)box(x+k*6-3+k*j*.25,y+8+j,6,1,j>11&&abs(k)?col:col)
  for(let j=0;j<12;j++){const a=j/12*Math.PI*2;oval(x+Math.cos(a)*13,y+sin(a)*13,4,4,edge)}
  oval(x,y,14,14,ink);oval(x,y,13,13,edge);oval(x,y,10,10,col)
  const k=list[i][2],w='#fffaf0'
  if('day'===k){oval(x,y,5,5,w);box(x,y-4,1,5,col);box(x,y,4,1,col)}else if(['talk','heart','best','mend','full','done'].includes(k)){oval(x-3,y-2,3,3,w);oval(x+3,y-2,3,3,w);for(let j=0;j<7;j++)box(x-6+j,y+j,13-j*2,1,w)}
  else if(['perfect','star','coins'].includes(k)){box(x-6,y-2,13,7,w);for(let j=0;j<4;j++)box(x-7+j*4,y-6,3,4,j%2?w:edge)}else if(['farm','grown','barrel'].includes(k)){box(x,y-5,1,11,w);for(let j=0;j<3;j++){oval(x-3,y-3+j*3,2,1,w);oval(x+3,y-3+j*3,2,1,w)}}
  else if(k==='meal'){oval(x,y+2,7,4,w);box(x-7,y,15,2,col);box(x-7,y-1,15,1,w)}else if(['herd','bred','ribbon','cat','dug'].includes(k)){oval(x,y+2,4,3,w);for(const [u,v] of [[-5,-1],[-2,-5],[2,-5],[5,-1]])oval(x+u,y+v,1,2,w)}
  else if(['caught','fish','legend'].includes(k)){oval(x-1,y,6,4,w);for(let j=0;j<4;j++)box(x+4+j,y-j,1,j*2+1,w);box(x-4,y-1,1,1,col)}else if(['hull','trip','rescue','isle','tale','keep','small','floor'].includes(k)){for(let j=0;j<8;j++)box(x+1,y-6+j,j*.8+1,1,w);for(let j=0;j<4;j++)box(x-7+j,y+3+j,15-j*2,1,w)}
  else if(['letter','end','page'].includes(k)){box(x-7,y-4,15,10,w);line(x-7,y-4,x,y+1,col);line(x+7,y-4,x,y+1,col)}else if(k==='outfit'){box(x-3,y-5,7,11,w);box(x-7,y-5,4,5,w);box(x+4,y-5,4,5,w)}
  else{for(let j=0;j<9;j++){const a=j/9*Math.PI*2;box(x+Math.cos(a)*5-1,y+sin(a)*5-1,3,3,w)}oval(x,y,2,2,w)}
  if(on&&sin(time*3+i)>.7){box(x+7,y-10,1,5,'#ffffff');box(x+5,y-8,5,1,'#ffffff')}
 }
 const go=(sh,text,...args)=>sh.act(()=>act(arch,s,...args),text)
 function open(tab=0){return Sheet.open({id:'album',title:'成就與年報',tabs:['成就','收藏總覽','年度報告'],tab,paint:sh=>[medals,shelf,report][sh.tab](sh)})}
 function medals(sh){
  const d=arch.album,n=fresh(arch,s),row=sh.row()
  sh.el(row,'span','收下 '+some(d.days)+' / 60 枚。收下的徽章可以當成稱號，居民會這樣叫你。')
  if(n)sh.button(row,'收下 '+n+' 枚新徽章　+'+n*20+' 貝幣',()=>go(sh,()=>{chime([523,659,784]);return '徽章別上去了。'},'keep'),{cls:'main'})
  const grid=sh.row('cards')
  list.forEach(([name,text,,max],i)=>{
   const on=d.days[i],ok=got(arch,s,i),e=sh.card(grid,name,(on?text:label(i))+'\n'+(on?'第 '+on+' 天':Math.min(max,now(arch,s,i))+' / '+max),()=>{box(0,0,64,44,on?'#fff2cc':ok?'#d8f0d0':'#e4ddd0');badge(32,18,i,!!on,1)},64,44)
   if(on)e.classList.add('gold');else if(!ok)e.classList.add('dim')
   if(on)sh.button(e,d.title===i?'使用中':'當作稱號',()=>go(sh,'換好了。','title',i),{on:d.title===i})
  })
 }
 function shelf(sh){
  const rows=shelves(arch).filter(r=>r[2]),all=rows.reduce((n,r)=>n+r[1]/r[2],0)/rows.length
  sh.el(sh.body,'p','所有收藏平均完成 '+Math.floor(all*100)+'%。')
  for(const [name,n,max] of rows){const r=sh.row('line'),b=sh.el(r,'b',name);b.style.minWidth='7em';const bar=sh.el(r,'div','','bar');bar.style.flex='1';sh.el(bar,'i').style.width=Math.min(100,n/max*100)+'%';sh.el(r,'span',n+' / '+max)}
 }
 function report(sh){
  const year=Math.floor((s.day-1)/112)+1,d=arch.album,t=arch.townsfolk,view=sh.canvas(sh.row('hero paper'),1280,720,()=>{},'第 '+year+' 年的報告')
  const best=t.heart.map((n,i)=>[n,i]).sort((a,b)=>b[0]-a[0]).filter(r=>r[0]>0).slice(0,3),big=arch.seafaring.best.map((n,i)=>[n,i]).sort((a,b)=>b[0]-a[0])[0]
  Sheet.ink(view,()=>{
   c.save();c.scale(4,4);box(0,0,320,180,'#f0d9b0');box(4,4,312,172,ink);box(5,5,310,170,'#fffaf0')
   const say=(text,x,y,size=9,col='#543341',align='left',font='sans-serif')=>{c.fillStyle=col;c.font=size+'px '+font;c.textAlign=align;c.fillText(text,x,y)}
   box(14,34,120,82,ink);c.save();c.beginPath();c.rect(15,35,118,80);c.clip();c.translate(15,35);c.scale(118/160,80/84);Seafaring.scene(arch.story.port>=0?arch.story.port:0,2);c.restore();Homestead.cat?.(40,108,arch.homestead.cat[3],0,0,0,1);Wardrobe.figure(74,112,Wardrobe.current(),0,1,0,1,{name:'joy',t:.5})
   best.forEach(([,i],k)=>Townsfolk.draw(i,100+k*13,112,0,k))
   say('回聲村年報 · 第 '+year+' 年',160,24,14,'#a4452c','center','serif');say('第 '+s.day+' 天　'+(d.title>=0?'「'+list[d.title][0]+'」':'')+arch.home.name,74,130,8,'#7a5244','center')
   const rows=[['認識的居民',some(t.seen)+' 位'],['完成的委託',sum(t.done)+' 件'],['讀過的信',arch.saga.stage+' 封'],['釣到的魚',arch.seafaring.caught+' 條'],['做過的料理',arch.homestead.meals.length+' 道'],['完成的遠航',sum(arch.seafaring.trips)+' 次'],['玩過的活動',arch.arcade.plays+' 場'],['收下的徽章',some(d.days)+' 枚']]
   rows.forEach(([a,b],k)=>{const y=46+k*13;say(a,150,y);say(b,300,y,9,'#a4452c','right');for(let j=0;j<16;j++)box(200+j*4,y-2,1,1,'#d8c4a0')})
   say(best[0]?'最好的朋友：'+t2(best[0][1]):'還沒有特別熟的朋友',14,152);say(big[0]?'最大的一條魚：'+Seafaring.fish[big[1]]+' '+big[0]+' 公分':'還沒釣到魚',14,166)
   for(let k=0,x=212;k<60&&x<310;k++)if(d.days[k]){c.save();c.translate(x,158);c.scale(.5,.5);badge(0,0,k,true);c.restore();x+=17}
   c.restore()
  })
  const row=sh.row();sh.button(row,'存成圖片',()=>{const a=document.createElement('a');a.href=view.toDataURL('image/png');a.download='回聲村年報-第'+year+'年.png';a.click();sh.note('圖片只存在這台裝置上。')},{cls:'main'})
  sh.el(row,'span','數字都從目前的存檔算出來。一年是 112 天。')
 }
 const t2=i=>Townsfolk.people[i].name+'（'+Annals.life(arch,i).job+'）'
 return {list,start,valid,act,got,fresh,label,shelves,badge,open}
})()
if(typeof module!=='undefined')module.exports=Album
