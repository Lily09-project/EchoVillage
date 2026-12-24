'use strict'
// First letter of the harbor: 送往風車的信. Every field is the day a step was finished, 0 when still open.
const Courier=(()=>{
 const start=()=>({taken:0,picked:0,choice:-1,helped:0,sent:0,read:0,mended:0,finds:0})
 const keys=Object.keys(start())
 const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max
 const last=d=>Math.max(d.helped,d.sent)
 // 0 rescued first, 1 delivered and returned the same evening, 2 delivered and left the courier overnight.
 const branch=d=>d.choice===0?0:d.helped?1:2
 function valid(d,day=1e9){
  if(!d||typeof d!=='object'||Object.keys(d).length!==keys.length||!keys.every(k=>Object.hasOwn(d,k)))return false
  if(!int(day,1,1e9)||!int(d.choice,-1,1)||!int(d.finds,0,31)||!['taken','picked','helped','sent','read','mended'].every(k=>int(d[k],0,day)))return false
  if(d.picked&&(!d.taken||d.picked<d.taken)||d.choice>=0&&!d.picked)return false
  if(d.choice<0)return !d.helped&&!d.sent&&!d.read&&!d.mended
  if(d.choice===0&&(d.helped<d.picked||d.sent&&d.sent<d.helped))return false
  if(d.choice===1&&(d.sent<d.picked||d.helped&&d.helped!==d.sent))return false
  if(d.read&&(!d.sent||d.read<=last(d)))return false
  return !d.mended||d.read>0&&d.mended>=d.read&&branch(d)!==1
 }
 function step(d,day){
  if(!d.taken)return 'ask'
  if(!d.picked)return 'find'
  if(d.choice<0)return 'choose'
  if(!d.sent)return 'deliver'
  if(d.choice===1&&!d.helped&&d.sent===day)return 'evening'
  if(day<=last(d))return 'wait'
  if(!d.read)return 'read'
  return branch(d)!==1&&!d.mended?'mend':'done'
 }
 // Change the save and the original resources together, or change nothing.
 function act(a,base,op,i=0){
  const day=base.day
  if(base.end!==-1||!valid(a.courier,day))return false
  const d={...a.courier},now=step(d,day)
  let energy=base.energy,wood=base.bag[2],bread=base.bread,coins=a.home.coins
  if(op==='take'&&now==='ask')d.taken=day
  else if(op==='pick'&&now==='find')d.picked=day
  else if(op==='rescue'&&now==='choose'){d.choice=0;d.helped=day;energy--}
  else if(op==='deliver'&&now==='choose'){d.choice=1;d.sent=day}
  else if(op==='deliver'&&now==='deliver')d.sent=day
  else if(op==='return'&&now==='evening'){d.helped=day;wood--}
  else if(op==='read'&&now==='read'){d.read=day;coins+=20}
  else if(op==='mend'&&now==='mend'){
   d.mended=day
   if(branch(d)===2){if(i===1)wood--;else if(i===0)bread--;else return false}
  }else if(op==='find'&&int(i,0,4)&&!(d.finds&1<<i)){d.finds|=1<<i;coins+=10}
  else return false
  if(energy<0||wood<0||bread<0||coins>1e12||!valid(d,day))return false
  a.courier=d;a.home.coins=coins;base.energy=energy;base.bag[2]=wood;base.bread=bread
  return true
 }
 const goals={find:['到田地旁撿起被風吹走的信','letter'],choose:['路邊有人受傷。先救人，還是先送信？','runner'],
  deliver:['把信送到風車磨坊',16],evening:['天黑前可帶一份松木回去幫忙修車','runner'],wait:['睡一晚，等明天的回信',0],
  read:['到港灣驛站讀回信',1],mend:['',-1]}
 function goal(d,day){
  const now=step(d,day)
  if(!goals[now])return null
  if(now==='mend')return branch(d)===0?['帶著濕信封到磨坊說明原委',16]:['帶麵包或松木到驛站探望赤舟',1]
  return goals[now]
 }
 const replies=[
  '磨坊今天晚了一個鐘頭才開工。\n桑婆婆　「麵粉單到得好晚，孩子們都餓著肚子上學。是路上貪玩了嗎？」\n赤舟　「她不知道你扶我走了一整段路。濕掉的信封還在你那裡，要不要拿去給她看？」',
  '兩封回信用同一條麻繩綁著。\n桑婆婆　「麵粉準時下鍋。聽說你又折回去修車，留了一塊給你。」\n赤舟　「輪子轉得比以前還順。下次換我幫你送信。」',
  '磨坊準時開工，長桌上擺滿熱麵包。\n信箱底下還壓著一張沒署名的紙條，「昨晚有人在路邊坐到天亮。」\n赤舟的車還停在驛站後面，輪子歪向一邊。'
 ]
 const amends=['桑婆婆把濕信封攤在爐邊烤乾，好一會兒才開口。「該先問清楚的是我。」她把那天的帳重寫了一遍，在旁邊補上赤舟的名字。',
  '','赤舟接過東西，往旁邊挪了個位子。「我沒生氣，只是那晚的風很大。」你們一起把輪子敲正。傍晚，信車又響著鈴鐺出發了。']
 const rumors=[
  [['婆婆說你昨天遲到了。可是阿湊看見你扶著一個人走。','聽說磨坊晚開門，我沒趕上早班的麵包。','信我收到了，就是晚了點。'],
   ['婆婆把濕信封貼在磨坊牆上了！','原來你那天在救人。早說嘛。','那天是我錯怪你了。']],
  [['赤舟的車鈴好響，田裡都聽得見！','一天跑兩趟，你的腿還好嗎？','信準時，人也平安。']],
  [['昨晚路邊好像有人在咳嗽。','有個信差在驛站後面坐了一夜。你見過赤舟嗎？','麵包準時出爐了。只是有人說，路邊的燈亮了一整晚。'],
   ['赤舟今天跟我揮手了！','聽說你去看了赤舟。這樣就好。','我多烤了一份，你替我帶給赤舟吧。']]
 ]
 // The village only talks about what already happened, from the following day.
 function rumor(d,j,day){
  if(!d.sent||day<=last(d))return ''
  const lines=rumors[branch(d)]
  return (d.mended&&day>=d.mended?lines[1]:lines[0])[j]||''
 }
 function record(d){
  if(!d.taken)return []
  const rows=['第 '+d.taken+' 天　答應小禾找回送往風車的信。']
  if(d.choice===0)rows.push('第 '+d.helped+' 天　先扶赤舟到驛站。')
  if(d.sent)rows.push('第 '+d.sent+' 天　把信送到磨坊'+(d.choice?'，準時開工。':'，比約定晚了。'))
  if(d.choice===1&&d.helped)rows.push('第 '+d.helped+' 天　當晚折回去，陪赤舟修好了車輪。')
  if(d.read)rows.push('第 '+d.read+' 天　讀了回信。')
  if(d.mended)rows.push('第 '+d.mended+' 天　'+(d.choice?'帶著東西探望赤舟，把話說開。':'拿濕信封向桑婆婆說明原委。'))
  return rows
 }
 function commitStep(op,i=0){
  const old=[arch.courier,arch.home.coins,s.energy,s.bag.slice(),s.bread]
  if(!act(arch,s,op,i)){panel('還差一點','請確認體力與攜帶的物品。');return false}
  if(commitVoyage()){chime();return true}
  ;[arch.courier,arch.home.coins,s.energy,s.bag,s.bread]=old
  refresh()
  panel('儲存失敗','這一步已復原，請檢查儲存空間後再試。')
  return false
 }
 function talk(j){
  if(j||step(arch.courier,s.day)!=='ask')return []
  return [['幫忙找被風吹走的信',()=>{
   if(commitStep('take'))panel('送往風車的信','小禾　「信是要給磨坊的，桑婆婆明早的麵粉單就夾在裡面！剛才一陣風，往田地那邊去了。」\n\n沿著路往西走，信就卡在田邊。')
  }]]
 }
 function letter(){
  if(commitStep('pick'))panel('沾了泥的信','信封上畫著一架小風車。往北走就是磨坊，石階旁似乎有人在喊。')
 }
 function runner(){
  const now=step(arch.courier,s.day)
  if(now==='evening')return panel('赤舟','「你還真的回來了。」\n一份松木就能把斷掉的車軸接好。',[['一起修車　松木 ×1',()=>{
   if(commitStep('return'))panel('修好的信車','天色暗下來時，輪子終於不再歪向一邊。赤舟搖了搖車鈴，整條路都聽見了。')
  }]])
  panel('受傷的信差','赤舟，二十四歲，負責跨島的急件。信車翻在石階旁，腳踝腫了起來。\n「驛站離這裡不遠。可是你手上那封信，磨坊也在等吧？」\n\n先救人，信會晚到。先送信，赤舟得在路邊等。',[
   ['先扶赤舟到驛站　體力 1',()=>{if(commitStep('rescue'))panel('到驛站的路','你們走得很慢。信封在口袋裡被汗水浸濕了一角。赤舟坐穩後說：「快去吧，磨坊還在等。」')}],
   ['先把信送到磨坊',deliver]])
 }
 function deliver(){
  if(commitStep('deliver'))panel('風車磨坊',arch.courier.choice?'磨坊的籃子降下來，把信接了上去。風車準時轉動。\n\n天黑前帶一份松木回去，還來得及幫赤舟修車。':'爐火已經熄了一半。磨坊的人接過濕信封，沒有多問，只嘆了口氣。')
 }
 function mill(){
  const now=step(arch.courier,s.day),choices=[]
  if(now==='choose'||now==='deliver')choices.push(['交出那封信',deliver])
  if(now==='mend'&&branch(arch.courier)===0)choices.push(['拿出濕信封說明原委',()=>{if(commitStep('mend'))panel('濕信封',amends[0])}])
  if(!choices.length||s.end>=0)return interact(8)
  panel('風車磨坊','風車的影子慢慢掃過石階。',[...choices,['烤麵包',()=>interact(8)]])
 }
 function station(){
  const now=step(arch.courier,s.day),d=arch.courier,choices=[]
  if(now==='read')choices.push(['讀翌日的回信　+20 貝幣',()=>{if(commitStep('read'))panel('翌日的回信',replies[branch(d)])}])
  if(now==='mend'&&branch(d)===2)choices.push(['送上麵包　麵包 ×1',()=>{if(commitStep('mend',0))panel('重新上路',amends[2])}],
   ['修好車輪　松木 ×1',()=>{if(commitStep('mend',1))panel('重新上路',amends[2])}])
  if(!choices.length||s.end>=0)return Letters.hub()
  panel('港灣驛站',now==='read'?'櫃臺上放著寫了你名字的信。':'赤舟坐在驛站後面，腳邊是那輛壞掉的信車。',[...choices,['航海郵局',Letters.hub]])
 }
 return {start,valid,act,step,branch,goal,rumor,record,replies,talk,letter,runner,mill,station,save:commitStep}
})()
if(typeof module!=='undefined')module.exports=Courier
