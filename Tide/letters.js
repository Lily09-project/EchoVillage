'use strict'
const Letters=(()=>{
 const {islands,people,group,has,can}=Arch
 const partners=['獨航','阿湊 · 穿霧','溫岑 · 加急','織夏 · 救援']
 const guilds=['郵務局','商船社','護潮會','記錄館']
 const builds='郵筒碼頭 防霧浮橋 林間棧道 育魚池 風向塔 水閘 鹽渠 貨運吊臂 樹冠吊橋 水聽器 校時燈 記憶牆'.split(' ')
 const tasks='尋回門牌 校準航標 拼合松木 追蹤海馬 借風送信 調節水位 疏通鹽田 配重靠岸 修補樹道 靜帆觀鯨 星盤校時 解讀電碼'.split(' ')
 const season=()=>Math.floor((s.day-1)/28)%4
 const weather=()=>['晴朗','海霧','東風','陣雨','晴朗','晴朗','西風'][(s.day*3+4)%7]
 const stamp=()=>['花船','夜潛','豐收宴','冬燈會'][season()]
 const left=()=>3-(arch.lastDay===s.day?arch.trips:0)
 function hub(){
  if(s.end>=0)return festival()
  const text='春夏秋冬'[season()]+'季 '+((s.day-1)%28+1)+' 日  ·  '+weather()+'  ·  '+(s.day%2?'退潮':'漲潮')+
   '  ·  '+arch.home.coins+' 貝幣\n'+(!has(arch,1)?'溫岑來信　「這只郵袋在海上漂了二十年。來霧笛礁找我，好嗎？」':
    Arch.outcome(arch)||'海圖已展開 '+arch.unlocked+' 區。替居民完成心願，讓他們的故事留在島上。')
  const resume=arch.camp?[['繼續探索 · '+islands[arch.camp[0]],()=>port(arch.camp[0])]]:[]
  panel('群島來信　✦　回聲郵局',text,[...resume,['航海圖　'+left()+'／3',chart],['郵袋與貿易',post],['家園與工坊',()=>Home.open()],['居民通訊錄',directory],['年鑑與議會',book],['季節與保育',nature],['好友與共航',()=>onlineMenu()],['存檔管理',()=>slots()]])
 }
 function chart(){
  const choices=[]
  islands.forEach((n,i)=>{if(can(arch,i))choices.push([(has(arch,i)?'✓ ':'◇ ')+n,()=>port(i)])})
  const clue=!has(arch,1)?'先去霧笛礁，收集航標拓印。':!can(arch,5)?'松脂島、珊瑚灣、風箏丘任兩區調查完成後可進沉鐘城。':!has(arch,5)?'前往沉鐘城，核對失蹤郵船的最後一筆簽收。':'外海三線　白鹽港、琥珀林、極光臺各有一條航路。'
  panel('潮汐航圖　·　'+left()+' 趟',clue+'\n近海一格，遠洋兩格。回聲港與中途折返免費。',choices.concat([['回郵局',hub]]))
  drawChart()
 }
 function drawChart(){
  const frame=$('chartView')
  frame.hidden=false
  frame.parentElement.dataset.mode='chart'
  const small=innerWidth<550
  const coords=small?[[58,49],[180,49],[302,49],[58,134],[180,134],[302,134],[58,219],[58,304],[180,219],[180,304],[302,219],[302,304]]:
   [[79,139],[69,42],[191,55],[185,222],[75,226],[245,137],[379,50],[539,45],[405,136],[549,141],[370,221],[526,230]]
  const links=[[0,1],[1,2],[1,3],[1,4],[2,5],[3,5],[4,5],[5,6],[5,8],[5,10],[6,7],[8,9],[10,11]]
  const colors=['#9cce66','#8499be','#4eae85','#48d3cb','#f2a452','#8193bf','#f8e9bc','#db7852','#cb8c43','#51b4c7','#a495ea','#ddabb3']
  let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(small?'360 352':'620 278')+'" aria-label="群島航線"><defs><pattern id="waves" width="46" height="22" patternUnits="userSpaceOnUse"><path d="M4 7l5 2 5-2 5 2 5-2" fill="none" stroke="#80d6cb" opacity=".25"/></pattern></defs><rect width="100%" height="100%" fill="url(#waves)"/>'
  for(const [a,b] of links)svg+='<path d="M'+coords[a]+'L'+coords[b]+'" stroke="'+(can(arch,b)?'#ffd385':'#87afbf')+'" stroke-dasharray="5 5" stroke-width="2"/>'
  coords.forEach(([x,y],i)=>{
   const open=can(arch,i)
   svg+='<g transform="translate('+x+' '+y+')" '+(open?'tabindex="0" role="link" aria-label="航向'+islands[i]+'"':'opacity=".62"')+'><path class="shore" d="M-39 3l7-10 14-3 8-10 15 3 8-4 17 11 9 13-10 10-31 4-27-4Z" fill="'+(open?colors[i]:'#42687b')+'" stroke="'+(open?'#ffe3a4':'#789cab')+'" stroke-width="3"/><path d="M-9 2v-15h18V2Z" fill="#fff1cd"/><path d="M-14-12l14-11 14 11Z" fill="'+(open?'#e86340':'#8298a5')+'"/><path d="M-2 2v-9h5v9Z" fill="#643f45"/><rect x="-47" y="10" width="94" height="24" rx="6" fill="#082f41"/><text y="28" font-size="16" text-anchor="middle" font-weight="bold" fill="#fff5d9">'+(has(arch,i)?'✓ ':open?'':'· ')+islands[i]+'</text></g>'
  })
  frame.innerHTML=svg+'</svg>'
  frame.querySelectorAll('g').forEach((node,i)=>{
   if(!can(arch,i))return
   node.onclick=()=>port(i)
   node.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();port(i)}}
  })
 }
 function port(i){
  const title=islands[i],done=has(arch,i),choices=[]
  const festivalIsland=[0,3,2,1][season()]
  let text=tasks[i]+(done?'　✓ 已蓋章':'　·　首通可得 20 貝幣')+'\n'
  if(i===festivalIsland)text+='本季活動「'+stamp()+'」完成調查可收錄紀念章。\n'
  const journey=Arch.route(arch,i,s.day)
  if(i){
   text+='航程 '+journey.cost+' 格　'+journey.event+'　'+partners[arch.partner]+'\n'
   if(s.built[1])choices.push(['更換旅伴',()=>panel('同行名單','旅伴能在特定情境協助航行。',partners.map((name,k)=>[name,()=>{arch.partner=k;commitVoyage();port(i)}]))])
   else text+='和阿湊造好雙帆漁船可邀旅伴。\n'
  }
  if(arch.camp&&arch.camp[0]!==i){
   text+='另一個島上有未完成的探索，離開會放棄當次解謎進度。\n'
   choices.push(['繼續原來航程',()=>port(arch.camp[0])],['放棄舊線索',()=>{arch.camp=null;commitVoyage();port(i)}])
  }else if(journey.allowed)choices.push(['登岸探索',()=>exploreIsland(i,won=>{
   if(!won)return port(i)
   arch.camp=null
   if(i){arch.trips=3-left()+journey.cost;arch.lastDay=s.day}
   const fresh=Arch.visit(arch,i)
   const pay=fresh?20:0
   if(i===festivalIsland)arch.festivals|=1<<season()
   const delivery=arch.job===i&&arch.sent<1e9
   if(delivery){arch.sent++;arch.job=-1}
   const escort=i&&s.built[1]?arch.partner:0
   const salvage=journey.event==='漂木'&&s.bag[2]<1e10
   if(salvage)s.bag[2]++
   const aid=journey.event==='求救'?(escort===3?15:5):journey.event==='霧障'&&(escort===1||s.mail.includes(1))?8:0
   const earned=pay+(delivery?(escort===2?25:20):0)+aid
   const credited=Math.min(1e12-arch.home.coins,earned)
   arch.home.coins+=credited
   const freight=Arch.freight(arch,s,'deliver',i)||0
   arch.home.coins+=freight
   const bonus=credited+freight
   const notice=(credited<earned?' 錢包已滿。':'')+(arch.cargo?.[1]===i?' 運費無法全額入帳，貨物已留艙。':'')
   const skill=[5,4,2,5,4,5,6,6,7,7,8,8][i]
   arch.home.xp[skill]=Math.min(1e9,arch.home.xp[skill]+(fresh?30:5))
   if(!commitVoyage())return panel('暫存於本頁','儲存失敗，請先下載目前進度。',[['存檔管理',()=>slots()]])
   const result=i===5?'那艘船從未失約。最後一批乘客，是整座城的居民。三條外海航路已開放。':i===1?'濕透的郵袋裡夾著船單。阿湊正在等你選擇要打撈的貨物。':'郵戳已收入年鑑。'
   panel(title+'　·　回港',result+notice+(salvage?' 漂木 +1':'')+(aid&&credited===earned?' 海上協助 +'+aid:'')+'\n本趟入帳 '+bonus+' 貝幣。',[[i===1?'查看失物':'拜訪居民',i===1?voyage:()=>port(i)],['航海圖',chart]])
  },arch.camp?.[0]===i?arch.camp:null,next=>{
   if(JSON.stringify(arch.camp)!==JSON.stringify(next)){arch.camp=next;save()}
  })])
  else text+='今日剩餘航程不足。回紅屋睡一晚再來。\n'
  if(i===1)choices.push(['失物與船單',voyage])
  if(done){
   people.forEach(([n],j)=>{if(group(j)===i)choices.push([n+' '+(arch.stories[j]%4)+'/3',()=>letter(j)])})
   if(arch.projects&(1<<i)){
    text+=builds[i]+' 已完工，成為回郵站。\n'
    if(arch.job===i&&arch.stampDay!==s.day)choices.push(['委託轉交 · 10 貝幣',()=>{
     if(arch.home.coins>1e12-10||arch.sent>=1e9)return panel('委託仍保留','請先確認錢包與投遞上限。')
     arch.sent++;arch.job=-1;arch.home.coins+=10;arch.stampDay=s.day;commitVoyage();post()
    }])
   }
   else if(s.bag[2])choices.push(['建'+builds[i]+' · 松木 1',()=>{s.bag[2]--;arch.projects|=1<<i;commitVoyage();port(i)}])
   else text+='備好一份松木可建'+builds[i]+'。\n'
   if([7,9,11].includes(i)){
    const k=(i-7)/2
    const policy=arch.policy[k]
    text+='議會 · '+(Arch.policy[k][policy]||'待議')+'\n'
    if(policy>=0)text+=[
     ['小嶼讓出前排座位，孩子們正搭船回家。','兩排貨箱沿碼頭排開，夜班工人正在點貨。'],
     ['漁網已收起，月鯨帶著幼鯨穿過水道。','禾音正帶著觀察員替鯨群記錄呼吸。'],
     ['文舟在展櫃前掛上寄信人同意公開的名字。','青瓦逐一蓋好郵戳，把信收進沒有名牌的木箱。']
    ][k][policy]+'\n'

    Arch.policy[k].forEach((v,j)=>choices.push(['提案 · '+v,()=>{if(!Arch.vote(arch,s.day,k,j))return panel('議會休會','每條航線每季投票一次。下一季可以再議。')
     commitVoyage();book()}]))
   }
  }
  panel(title,text,choices.concat([['回航圖',chart]]))
 }
 function directory(){
  const options=[]
  people.forEach(([name],i)=>{
   const zone=group(i)
   if(has(arch,zone))options.push([name+'　'+Arch.schedule(i,shift(),weather()),()=>letter(i)])
  })
  panel('居民通訊錄','走訪各島完成第一次探索，就會收到當地居民的來信。\n已認識 '+options.length+'／24 位 · '+weather(),options.concat([['航海圖',chart]]))
 }
 function portrait(i){
  const canvas=$('portrait'),g=canvas.getContext('2d')
  canvas.hidden=false
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  const tone=['#ffd1a2','#edb884','#cd875e','#f4c6a1'][i%4]
  const dark='#27303f',coat=['#d75236','#3e77a2','#87477a','#197370','#99472a','#6b69aa'][i%6]
  const hair=['#833722','#273348','#eee5d2','#4c3841','#443e44','#733a36'][i%6]
  rect(0,0,40,42,['#9bddd0','#ffcf86','#a2c9dc','#f6b99a'][group(i)%4])
  for(let k=0;k<18;k++)rect((k*11+i*3)%40,(k*17)%42,2,1,'#fff5cd77')
  rect(5,31,30,11,dark);rect(7,33,26,9,coat);rect(15,33,10,3,'#fff3d9')
  rect(8,9,24,23,dark);rect(10,12,20,18,tone)
  rect(10,8,20,8,hair);rect(8,11,4,12+i%4,hair);rect(28,11,4,10+(i%3)*4,hair)
  rect(13+i%7,15,5,4,hair)
  for(const x of [14,24]){rect(x,20,3,5,dark);rect(x,20,1,2,'white');rect(x-2,25,5,2,'#e68164')}
  rect(18,27,5,1,'#923f3a')
  if(i%4===2){rect(13,3,14,6,dark);rect(14,4,12,6,hair)}
  if(i%4===1){rect(8,6,24,7,coat);rect(5,11,30,3,dark);rect(18,7,4,4,'#ffda79')}
  if(i%4===0){rect(26,10,7,4,'#ffec99');rect(28,8,3,8,'#fff2bc');rect(28,11,3,3,'#d35a33')}
 }
 function letter(i){
  const row=people[i],stage=arch.stories[i],step=stage%4,b=stage>>2
  const advance=j=>{
   if(step===2&&arch.home.coins>1e12-15)return panel('承諾仍保留','請先為 15 貝幣的謝禮騰出空間。')
   if(Arch.story(arch,i,j)){if(step===2)arch.home.coins+=15;commitVoyage()}
   letter(i)
  }
  const text=['「'+['我把每一筆都抄過，唯獨這件事對不上。','我想今天就出發。你願意陪我走一趟嗎？','如果把兩張舊照片疊在一起，會看到什麼呢？','這封信先別給別人看。等我查清楚再說。','說不定還來得及！一起想個辦法吧。','我在這裡等了很久。現在換你聽聽這段故事。'][i%6]+'」','「我想過兩條路。你覺得呢？」','「我們約好要'+row[2+b]+'。今天就動手吧。」',row[4+b]+'。\n這段回憶已收進年鑑。'][step]
  const actions=[[['收下信件',()=>advance(0)]],[[row[2],()=>advance(0)],[row[3],()=>advance(1)]],[['履行承諾 · 15 貝幣',()=>advance(b)]],[]][step]
  panel(row[0]+'　·　'+row[1],islands[group(i)]+' · '+Arch.schedule(i,shift(),weather())+'　'+['相遇','共事','約定','後日談'][step]+'\n'+text,actions.concat([['回'+islands[group(i)],()=>port(group(i))]]))
  portrait(i)
 }
 function post(){
  const actions=[]
  let text='已寄 '+arch.sent+' 封  ·  指定地點完成探索可交件。\n'
  if(arch.job>=0){
   text+='收件地　'+islands[arch.job]+'\n'
   actions.push(['前往投遞',()=>port(arch.job)],['取消信件',()=>{arch.job=-1;commitVoyage();post()}])
  }else{
   for(let i=1;i<12;i++)if(can(arch,i))actions.push([guilds[(i+s.day)%4]+' → '+islands[i],()=>{arch.job=i;commitVoyage();post()}])
  }
  if(arch.cargo){
   const [item,dest,n]=arch.cargo
   text+=things[item]+' × '+n+' 運往'+islands[dest]+'\n'
   const update=(op,i)=>{
    if(!Arch.freight(arch,s,op,i))return panel('貨艙未變更','請確認背包容量與可用航線。',[['返回',post]])
    if(!commitVoyage())return panel('暫存於本頁','請先匯出進度。',[['存檔管理',()=>slots()]])
    post()
   }
   actions.unshift(['改班',()=>panel('調度貨船','改往另一座已開放的遠洋港口，運費仍為 24 貝幣。',[
    ...islands.flatMap((name,i)=>i>=6&&i!==dest&&can(arch,i)?[[name,()=>update('redirect',i)]]:[]),
    ['維持原航線',post]
   ])],['退回貨物',()=>update('cancel')])
  }else if(has(arch,5))actions.unshift(['配貨出港',cargo])
  if(arch.news&&s.day>arch.news[0]&&!arch.corrected){
   text+=s.mail[0]?'診所缺藥，桑婆婆可以代收。':'稻生聽說你賣掉古鐘。阿湊的船單可以澄清。'
   actions.unshift([s.mail[0]?'請桑婆婆代收':'出示船單',()=>{arch.corrected=true;commitVoyage();book()}])
  }
  panel('跨島郵務',text,actions.concat([['回郵局',hub]]))
 }
 function cargo(){
  panel('運輸合約','每批兩份，抵達後結算 24 貝幣。取消可領回貨物。',things.flatMap((n,j)=>s.bag[j]<2?[]:[[n+' → '+islands[6+j*2],()=>{
   if(Arch.freight(arch,s,'load',j))commitVoyage()
   post()
  }]]))
 }
 function nature(){
  const seasonIndex=season(),zone=[0,3,2,1][seasonIndex]
  const animals=['林鴞','月鯨','海馬'],habitat=[8,9,3],range=Arch.migration(s.day)
  const text=['把紙花船送回舊址','到珊瑚灣拍夜潛照','拼好豐收宴的長桌','用東南東三盞燈送船回家'][seasonIndex]
  const choices=[]
  if(can(arch,zone))choices.push(['前往'+islands[zone],()=>port(zone)])
  animals.forEach((animal,j)=>{
   if(!has(arch,habitat[j]))return
   choices.push([(arch.habitats&(1<<j)?'✓ ':'')+animal+' · '+islands[range[j]],()=>{
    if(!has(arch,range[j]))return panel('追蹤遷徙',animal+' 已移居'+islands[range[j]]+'。先完成當地調查。',[[can(arch,range[j])?'前往調查':'查看航圖',()=>can(arch,range[j])?port(range[j]):chart()],['返回',nature]])
    const scenarios=[
     ['幼鳥停在樹根，親鳥還在上方呼喚。','留在遠處觀察','帶回旅店',0],
     ['鯨群正穿過航線，水面浮出一道光。','開足馬力','降帆讓路',1],
     ['海草上纏著一段斷線，海馬就在旁邊。','清理廢線','把海馬帶走',0]
    ][j]
    panel(animal+' · '+islands[range[j]],scenarios[0],scenarios.slice(1,3).map((label,k)=>[label,()=>{
     if(k!==scenarios[3])return panel('再觀察一下','保持距離，試著讓牠留在原來的棲地。',[['返回',nature]],'')
     if(!Arch.care(arch,s.day,j))return panel('護潮會','今日已巡護，明日再來。')
     arch.home.xp[7]=Math.min(1e9,arch.home.xp[7]+20)
     commitVoyage();panel('護潮會 · 自然照護 +20',animal+' 回到棲地。季節手冊多了一枚印記。')
    }]))
   }])
  })
  panel(stamp()+' · '+islands[zone],text+'。完成可得季節郵戳。\n在琥珀林、月鯨海與珊瑚灣調查後開放巡護。每日一次。\n已照護　'+(animals.filter((_,j)=>arch.habitats&(1<<j)).join('、')||'尚無'),choices.concat([['回郵局',hub]]))
 }
 function book(){
  const text=[Arch.outcome(arch)||'外海三線有兩票即可結案，剩餘提案可日後補齊。',
   ...arch.policy.map((v,k)=>v<0?'待議 · '+islands[7+2*k]:[
    ['公共渡輪接回了末班船上的孩子。','紅帆埠的夜班工人接通了貨運專線。'],
    ['漁場輪休，鯨群游回安靜的水道。','保育站的觀察員升起了藍旗。'],
    ['文舟把同意署名的信件送進展館。','無名驛留下一排沒有署名的信箱。']
   ][k][v]),
   ...arch.history.slice(-6).map(([day,k,v])=>'第 '+day+' 天 · '+Arch.policy[k][v]),
   arch.news?'船單紀錄 · '+(arch.news[1]?'優先取鐘':'先帶藥箱')+' · '+['阿湊親見','阿湊 → 桑婆婆','阿湊 → 桑婆婆 → 小禾'][Math.min(2,s.day-arch.news[0])]:'',
   arch.corrected?(s.mail[0]?'桑婆婆簽收了草藥。':'稻生看過船單，收回了誤會。'):'',
   ['花船','夜潛','豐收宴','冬燈會'].filter((_,i)=>arch.festivals&(1<<i)).join('　'),
   ...people.map((r,i)=>arch.stories[i]%4===3?r[0]+'　'+r[4+(arch.stories[i]>>2)]:'')].filter(Boolean)
  panel('村落年鑑',text.concat(Courier.record(arch.courier)).join('\n'),[['海圖',chart],['回郵局',hub]])
 }
 return {hub,chart,port,letter,season,weather}
})()
