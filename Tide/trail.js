'use strict'
// Longer stories told in six steps across the map, and twelve things that only show themselves under the right conditions.
const Trail=(()=>{
 const num=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m
 const lib=n=>typeof module==='undefined'?null:require('./'+n+'.js')
 // Title | neighbour | what opens it | first words. Then six steps: map tile | what to do | the story there | cost or + for "come back tomorrow" | afterwards.
 // The last step always offers two ways to end it.
 const chains=`慢了七分鐘的鐘|0|d3|鐘樓的鐘每天慢七分鐘。于晴說，昨天調好，今天又慢了。
126,127|聽于晴說鐘的事|「我每天早上調好，晚上又慢七分鐘。不多不少，就是七分鐘。」||你答應去找原因。
119,108|到風車磨坊問聲音|磨坊的人說，每到傍晚，鐘樓那邊會傳來很輕的「喀」一聲。||像是有人把什麼東西卡了進去。
124,136|傍晚在石碑旁等|天色暗下來時，一個小小的影子爬上鐘樓，手裡拿著一塊木片。|+|是青禾家的孩子。
137,133|去商街找那個孩子|「媽媽下班要七分鐘才走得到家。鐘慢一點，她就不會遲到了。」||孩子把木片藏到背後。
147,130|帶兩份松木給于晴|于晴聽完，看了鐘很久。「給我兩塊木頭，我想想怎麼做。」|t2|木屑落了一地。
126,127|決定那口鐘|于晴削好一片新的木片，問你：「還要放進去嗎？」|+|讓鐘繼續慢七分鐘=整個鎮都慢了七分鐘。沒有人遲到，也沒有人覺得哪裡不對。|把下班的鐘提早敲=鐘準了。每天傍晚會先響一聲，像是在說：可以回家囉。
會走路的稻草人|22|d5|晨露農地的稻草人每天早上都站在不同的地方。
78,130|看看稻草人站過的洞|田埂上有一排小洞，每個都是稻草人的腳印大小，一直往東邊去。||它好像在往某個方向走。
92,132|沿著洞走到農園|農園的人說，三天前看到它在這裡，面朝大海。||今天它又回到原地了。
106,130|在橋頭撿起草帽|橋邊掉了一頂草帽，帽子裡縫著一個名字：「阿木」。||稻草人原來有名字。
83,131|帶三份金麥補它的手|左手的麥稈鬆了，像是一路抓著什麼東西走過來。|w3|手補好了，掌心朝上。
76,128|隔天清晨再來|天還沒亮，一個老人扛著稻草人往海邊走。「它是我兒子紮的。他出海前說，想看日出。」|+|你們三個一起看了日出。
78,130|決定稻草人站哪裡|老人把稻草人插回田裡，拍了拍它的肩。「它年紀也不小了，別再跑了吧。」||在旁邊再紮一個陪它=現在有兩個稻草人。早上去看，它們的手靠在一起。|把它搬到看得到海的地方=麻雀少了一點管束，稻草人多了一片海。
倒著寫的航海日誌|15|h1|造船塢在舊船裡找到一本日誌，每一頁都是倒著寫的。
136,206|到造船塢看日誌|字是倒的，日期也是倒的。第一頁寫著「我們回來了」，最後一頁應該寫著出發。||得找一面鏡子。
146,133|借錨妹的銅盤當鏡子|銅盤裡的字正了過來：「第三天，風把我們往回推，大家都笑了。」||日誌裡沒有人害怕。
128,206|到碼頭問老水手|「那是『晚歸』。船長說，倒著寫，回家的路就會變成第一頁。」||碼頭安靜了一下。
126,131|帶兩條魚給說故事的人|他吃了魚才肯往下說。「他們只有最後一天沒寫。因為那天到家了。」|f2|魚骨頭排成一艘船。
162,117|隔天到書房找船員名單|名單上有十一個人，其中一個還住在鎮上，今年八十三歲。|+|她說她記得那本日誌的味道。
136,206|把日誌還給它的主人|老太太翻到最後一頁，也就是第一頁。「還空著一行。」||請她寫下最後一行=她寫：「門沒鎖。」|替她把整本抄成正的=孩子們現在從出發開始讀。她說，這樣也很好，像又出了一次海。
湖底的路燈|52|d10|星光湖畔的人說，湖底有一盞路燈，晚上會亮。
160,63|蹲在湖邊往下看|水很清。湖底真的有一條路，路旁站著一盞燈。||路通往更深的地方。
150,66|問住在湖邊的人|「湖是後來才有的。以前那裡是一條街，叫做星光街。」||原來名字是這樣來的。
162,132|到博物館找舊地圖|地圖上，星光街有七戶人家，每一戶門口都畫了一盞燈。||現在只剩一盞還亮著。
170,65|帶四十貝幣租一條小船|船夫不肯收太多。「我也想知道是誰在點燈。」|$40|船停在燈的正上方。
165,63|隔天夜裡再來一次|一個人划著船，把一只點亮的玻璃瓶用繩子放下去，剛好落在燈罩裡。|+|他每天都來。
160,63|和點燈的人說話|「我在那條街長大。總覺得哪天有人走回來，會看不到路。」||陪他多做六盞燈=湖底現在有七個光點。從山上看下去，像一條街。|幫他守住這個秘密=只有你們兩個知道，星星為什麼會掉進湖裡。
借了三十年的傘|1|d8|秋生的店裡掛著一把沒有人來拿的傘，標籤上寫著三十年前的日期。
139,131|看看那把傘|「客人說下雨天會來拿。這三十年，雨下了很多次。」秋生把傘拿給你。||傘柄上刻著一隻燕子。
128,187|到鄰居會館問燕子|會館的人說，以前有個郵差，每封信背面都會畫一隻燕子。||郵差姓什麼，沒有人記得。
126,127|到驛站翻舊郵包|郵包夾層有一張調職單：石柱遺跡，看守員。||他沒有走遠。
203,103|到石柱遺跡找看守員|「啊，那把傘。」他笑了。「那天雨停了。我想，下次吧。」||下次是三十年後。
139,131|隔天帶一個麵包去找秋生|秋生一邊吃一邊換傘骨。「修了三次，這次我想換新的布。」|+b1|布是黃昏的顏色。
203,103|把傘送回去|看守員撐開傘，天空剛好開始下雨。||請他回鎮上坐坐=他每個月來一次。秋生說傘又壞了，其實沒有。|替他帶一封信回去=信背面畫了一隻燕子。秋生把它貼在原本掛傘的地方。
多出來的那副碗筷|72|b5|雙園食堂每天都會多擺一副碗筷，沒有人知道是誰的。
139,144|到食堂數一數碗筷|來吃飯的有十二個人，桌上有十三副。廚師說他只拿了十二副。||多的那副永遠擺在窗邊。
116,143|到溫室問送菜的人|「窗邊？那是阿嬤的位子吧。她走了以後，大家都不坐那裡。」||可是碗筷是誰擺的？
139,144|帶三份金麥，留下來幫忙|洗碗的孩子一邊擦桌子，一邊偷偷看你。|w3|他手裡藏著一雙筷子。
133,131|隔天在廣場等那個孩子|「她說，只要有我的位子，我就不算遲到。所以我也幫她留。」|+|你們一起數了一會兒鴿子。
130,184|去會館找大家商量|大家都說早就知道了，只是沒有人先開口。||原來每個人都偷偷幫忙洗過那副碗。
139,144|決定窗邊的位子|今天的菜是阿嬤的拿手菜。廚師把第一碗端到窗邊。||讓位子一直空著=窗邊的位子空著，碗裡永遠是熱的。|讓每天最晚到的人坐=今天坐在窗邊的是一個剛下船的旅人。他說，好像有人在等他。`.split('\n')
 const tales=[];for(let i=0;i<chains.length;i+=7){
  const [title,who,when,intro]=chains[i].split('|'),steps=chains.slice(i+1,i+7).map((t,k)=>{const [at,todo,text,cost,after,other]=t.split('|');return {at:at.split(',').map(Number),todo,text,cost:cost||'',after:k<5?after:'',ends:k<5?null:[after,other].filter(Boolean).map(r=>r.split('='))}})
  // The final line keeps both endings after an empty cost.
  const last=chains[i+6].split('|');steps[5].ends=last.slice(-2).map(r=>r.split('='));steps[5].cost=last[3]==='+'?'+':''
  tales.push({title,who:+who,when,intro,steps})
 }
 // Name | riddle | tile | condition | what happens | coins
 const secrets=`彩虹的另一端|雨停之前，站在廣場噴水池的南邊。|128,137|rain|雨裡有一小塊地是乾的，形狀剛好站得下一個人。你站進去，聽見有人說「換你了」。|20
會發抖的石頭|冬天，瀑布下面有一顆石頭很冷。|92,93|winter|你把圍巾借給它。隔天，圍巾摺得整整齊齊放在原地。|25
沒有人的鞦韆|太陽快下山時，去看牧場南邊。|76,144|tired|鞦韆自己盪著，越盪越高，然後慢慢停下來，像在等你坐上去。|20
第十三級石階|往風車山丘的石階，你數過嗎？|116,113|day13|每次數都是十二級。今天是十三級。多出來的那一級，刻著你的名字。|30
貓的捷徑|帶著貓，到松林工房的後面。|60,107|cat|貓從兩塊木板中間鑽過去。你也鑽過去。出來的時候，你們在同一個地方，但夕陽比剛才早了一點。|25
郵筒的回答|穿著斗篷，去紅色信箱說聲早安。|113,130|cloak|信箱裡傳來一聲很小的「早」。你把耳朵貼上去，只聽見紙的聲音。|20
退潮時的鋼琴|霧很濃的日子，去海灘遊藝的南邊。|93,190|fog|沙子底下有人在彈琴。你把沙撥開，是一排黑色的貝殼，按下去真的有聲音。|30
春天的第一隻蝴蝶|春天，在秘密花園的圍籬外等一下。|65,162|spring|牠停在你的鞋帶上，把鞋帶當成花。你站了很久，不敢動。|20
月光下的棋局|體力用完的晚上，石柱遺跡有人在下棋。|206,107|night|兩根石柱之間擺著一盤棋。你走了一步。隔天再去，對方也走了一步。|35
會唱歌的井|秋天，農園的東邊。|94,132|autumn|你往井裡喊了一聲，回來的聲音比你唱得好聽。|20
騎馬的影子|騎著小馬，走到大路最北邊。|128,64|pony|雪地上有兩個影子，你的，和另一個跑得比較快的。它在山口停下來，向你揮了揮手。|30
大家的合照|認識五十個人以後，站到長桌旁。|134,130|fifty|桌上有一張照片，每個人都在笑。你仔細找，才發現拍照的人就是你。|50`.split('\n').map(t=>{const [name,hint,at,when,text,coins]=t.split('|');return {name,hint,at:at.split(',').map(Number),when,text,coins:+coins}})
 const tokens=[...['七分鐘的木片','稻草人阿木的草帽','倒著寫的日誌','裝著光的玻璃瓶','畫了燕子的傘','窗邊的碗筷'],...secrets.map(r=>r.name)]
 const start=()=>({at:Array(6).fill(-1),day:Array(6).fill(0),pick:Array(6).fill(-1),found:0})
 const arr=(v,n,fn)=>Array.isArray(v)&&v.length===n&&v.every(fn)
 const valid=(d,day=1e9)=>!!d&&typeof d==='object'&&Object.keys(d).length===4&&arr(d.at,6,n=>n===-1||num(n,6))&&arr(d.day,6,n=>num(n,day))&&arr(d.pick,6,(n,i)=>n===-1?d.at[i]<6:num(n,1)&&d.at[i]===6)&&num(d.found,4095)
 const ready=(a,s,i)=>{const w=tales[i].when,n=+w.slice(1);return w[0]==='d'?s.day>=n:w[0]==='h'?a.seafaring.hull>=n:a.hearth.shared>=n}
 const wait=i=>{const w=tales[i].when,n=w.slice(1);return w[0]==='d'?'第 '+n+' 天以後':w[0]==='h'?'先把船改造一次':'先在家裡吃 '+n+' 次早餐'}
 const step=(a,i)=>a.trail.at[i]>=0&&a.trail.at[i]<6?tales[i].steps[a.trail.at[i]]:null
 // Some steps can only happen on another day than the one before.
 const today=(a,s,i)=>{const q=step(a,i);return !!q&&!(q.cost.includes('+')&&a.trail.day[i]===s.day)}
 const bill=t=>t.replace('+',''),afford=(a,s,t)=>{t=bill(t);if(!t)return true;const n=+t.slice(1);return (t[0]==='$'?a.home.coins:t[0]==='b'?s.bread:s.bag['wft'.indexOf(t[0])])>=n}
 const words=t=>{t=bill(t);return t?{w:'金麥',f:'銀魚',t:'松木',b:'麵包',$:'貝幣'}[t[0]]+' '+t.slice(1):''}
 function act(a,s,op,i=0,j=0){
  const day=s.day,d=structuredClone(a.trail),bag=s.bag.slice();let coins=0,bread=s.bread,town=null
  if(s.end!==-1||!valid(a.trail,day))return false
  if(op==='begin'){if(!num(i,5)||d.at[i]!==-1||!ready(a,s,i))return false;d.at[i]=0;d.day[i]=day}
  else if(op==='step'){
   if(!num(i,5)||!today(a,s,i))return false
   const q=step(a,i),t=bill(q.cost)
   if(!afford(a,s,q.cost))return false
   if(t){const n=+t.slice(1);if(t[0]==='$')coins-=n;else if(t[0]==='b')bread-=n;else bag['wft'.indexOf(t[0])]-=n}
   if(d.at[i]===5){if(!num(j,1))return false;d.pick[i]=j;coins+=80;town=structuredClone(a.townsfolk);const w=tales[i].who;for(let k=0;k<5;k++)town.heart[w-w%5+k]=Math.min(20,town.heart[w-w%5+k]+(k===w%5?6:2))}
   d.at[i]++;d.day[i]=day
  }else if(op==='find'){if(!num(i,11)||d.found>>i&1)return false;d.found|=1<<i;coins=secrets[i].coins}
  else return false
  if(a.home.coins+coins<0||a.home.coins+coins>1e12||bag.some(n=>n<0)||bread<0||!valid(d,day))return false
  a.trail=d;a.home.coins+=coins;s.bag=bag;s.bread=bread;if(town)a.townsfolk=town
  return true
 }
 // Whether a secret would show itself now. around tells what only the harbour knows.
 function shows(a,s,i,around={}){
  const w=secrets[i].when,season=Math.floor((s.day-1)/28)%4
  return !(a.trail.found>>i&1)&&(w==='rain'?around.sky==='陣雨':w==='fog'?around.sky==='海霧':w==='spring'?season===0:w==='autumn'?season===2:w==='winter'?season===3:w==='tired'?s.energy<=2&&s.energy>0:w==='night'?s.energy===0:w==='day13'?s.day%13===0:w==='cat'?a.following&&!a.errand.out:w==='cloak'?!!around.cloak:w==='pony'?!!around.riding:w==='fifty'?a.townsfolk.seen.filter(Boolean).length>=50:false)
 }
 const goals=(a,s)=>tales.map((t,i)=>[t,i]).filter(([,i])=>today(a,s,i))

 // ---- On the map.
 function stops(a,s,around){
  const list=goals(a,s).map(([t,i])=>{const q=step(a,i);return {name:q.todo,verb:'',x:q.at[0],y:q.at[1],up:44,id:'trail'+i,fn:()=>scene(i)}})
  secrets.forEach((r,i)=>{if(shows(a,s,i,around))list.push({name:'微微發光的地方',verb:'靠近',x:r.at[0],y:r.at[1],up:24,id:'hush'+i,secret:true,near:true,fn:()=>reveal(i)})})
  return list
 }
 function mark(x,y,t,kind){
  if(kind){for(let j=0;j<6;j++){const a=t*1.4+j*1.05;box(x+cos(a)*9,y-8+sin(a)*5-Math.abs(sin(t+j))*5,2,2,j%2?'#fff7c8':'#c8f0ff')}oval(x,y-1,6,2,'#fff7c860');return}
  const q=Math.round(sin(t*3)*2);oval(x,y,6,2,'#18444855');box(x-6,y-26+q,13,17,ink);box(x-5,y-25+q,11,15,'#8a6ad0');box(x-3,y-22+q,7,1,'#fff');box(x-3,y-19+q,7,1,'#fff');box(x-3,y-16+q,4,1,'#fff');for(let j=0;j<4;j++)box(x-3+j,y-9+q+j,7-j*2,1,ink)
 }
 function scene(i){
  const q=step(arch,i),k=arch.trail.at[i];if(!q)return open()
  if(!today(arch,s,i))return panel(tales[i].title,'今天先到這裡，明天再來。')
  const done=j=>{const wrong=Sheet.save(()=>act(arch,s,'step',i,j));if(wrong)return panel(tales[i].title,wrong);chime(k===5?[523,659,784,1047]:[523,659]);Harbor.perform(k===5?'cheer':'read')
   k===5?panel(tales[i].title+'　完',q.ends[j][1]+'\n\n得到「'+tokens[i]+'」，貝幣 +80。'+Townsfolk.people[tales[i].who].name+'和鄰居們都記得這件事。',[['回到心事本',()=>open()]]):panel(tales[i].title+'　'+(k+1)+' / 6',q.after+'\n\n下一步　'+tales[i].steps[k+1].todo+(tales[i].steps[k+1].cost.includes('+')?'（明天）':''),[...(tales[i].steps[k+1].cost.includes('+')?[]:[['帶我去',()=>Harbor.goTo('trail'+i,false)]])])}
  if(k===5)return panel(tales[i].title,q.text,q.ends.map(([label],j)=>[label,()=>done(j)]),'再想想')
  const cost=words(q.cost),ok=afford(arch,s,q.cost)
  panel(tales[i].title,q.text+(cost?'\n\n需要　'+cost+(ok?'':'（還不夠）'):''),ok?[[cost?'交給對方':'記下來',()=>done(0)]]:[])
 }
 function reveal(i){
  const r=secrets[i],wrong=Sheet.save(()=>act(arch,s,'find',i));if(wrong)return toast(wrong)
  chime([784,988,1175]);panel(r.name,r.text+'\n\n貝幣 +'+r.coins+'　這是第 '+arch.trail.found.toString(2).replaceAll('0','').length+' 個被你發現的祕密。',[['看看其他祕密',()=>open(1)]])
 }
 function token(i,x,y,t=0){
  if(i>5){for(let j=0;j<8;j++){const a=j*Math.PI/4+t*.5;box(x+cos(a)*9-1,y-10+sin(a)*9-1,2,2,'#fff7c8')}oval(x,y-10,6,6,ink);oval(x,y-10,5,5,['#ff9ab8','#9fd0e8','#ffd35d','#c8c0b0','#8a8ae0','#e2495f','#5a6a8a','#ffb0d0','#fff0b0','#d99a5e','#c8e0f0','#ffe8c0'][i-6]);oval(x-2,y-12,1,1,'#fff');return}
  if(i===0){box(x-8,y-7,17,7,ink);box(x-7,y-6,15,5,'#c98a55');box(x-7,y-6,15,1,'#e8b272')}
  if(i===1){oval(x,y-3,11,3,ink);oval(x,y-4,10,2,'#e8c46a');box(x-5,y-11,11,7,ink);box(x-4,y-10,9,6,'#e8c46a');box(x-4,y-6,9,1,'#c1512f')}
  if(i===2){box(x-9,y-14,19,14,ink);box(x-8,y-13,17,12,'#2c6d78');box(x-8,y-13,2,12,'#174853');box(x-3,y-10,9,1,'#fff');box(x-1,y-7,7,1,'#fff')}
  if(i===3){c.globalAlpha=.35+.15*sin(t*3);oval(x,y-9,12,12,'#fff0a0');c.globalAlpha=1;box(x-5,y-14,11,14,ink);box(x-4,y-13,9,12,'#9fdcea');oval(x,y-7,3,3,'#fff6b0');box(x-2,y-18,5,4,'#c98a55')}
  if(i===4){for(let j=0;j<9;j++)box(x-j*1.4-1,y-20+j,j*2.8+3,1,j===8?ink:'#e89a5a');box(x,y-12,1,12,ink);box(x-3,y-1,4,1,ink)}
  if(i===5){oval(x,y-3,10,3,ink);for(let j=0;j<7;j++)box(x-9+j,y-9+j,19-j*2,1,'#fffaf0');box(x-9,y-9,19,1,ink);line(x+6,y-10,x+13,y-18,'#a5663c');line(x+4,y-10,x+11,y-18,'#a5663c')}
 }
 function open(tab=0){
  return Sheet.open({id:'trail',title:'連環心事',tabs:['心事本','鎮上的祕密'],tab,paint(sh){
   const d=arch.trail
   if(sh.tab){
    sh.el(sh.body,'p','找到 '+d.found.toString(2).replaceAll('0','').length+' / 12 個祕密。它們只在某些時候出現，提示都寫在這裡。')
    const grid=sh.row('cards wide');secrets.forEach((r,i)=>{const on=d.found>>i&1,e=sh.card(grid,on?r.name:'？',on?r.text:r.hint,()=>{box(0,0,96,44,on?'#3a3f70':'#5a5468');for(let j=0;j<14;j++)box(j*31%96,j*17%40,1,1,'#fff7c8');if(on)token(i+6,48,36,1)},96,44);if(on)e.classList.add('gold')})
    return
   }
   sh.el(sh.body,'p','一段心事要走六步，走遍半個鎮。最後怎麼收尾，由你決定。')
   const grid=sh.row('cards wide');tales.forEach((t,i)=>{
    const k=d.at[i],q=step(arch,i),ok=ready(arch,s,i),text=k===6?t.steps[5].ends[d.pick[i]][1]:k>=0?(today(arch,s,i)?'下一步　'+q.todo+(words(q.cost)?'　需要 '+words(q.cost):''):'明天　'+q.todo):ok?t.intro:'？　'+wait(i)
    const e=sh.card(grid,k<0&&!ok?'還沒聽說的事':t.title,text,()=>{box(0,0,96,48,k===6?'#ffe8b0':'#dff0f4');box(0,38,96,10,'#a8d88a');if(k<0&&!ok){
     // A sealed envelope keeps the resident and their story a surprise.
     oval(48,39,21,3,'#78af7c')
     box(29,12,38,26,ink);box(30,13,36,24,'#fff7dc')
     for(let x=0;x<18;x++)for(const u of [30+x,65-x])box(u,13+Math.floor(x*.7),1,2,'#ca935a')
     oval(48,26,5,5,'#a93f30');box(47,23,2,6,'#ffde91');box(45,25,6,2,'#ffde91')
     return
    }
    Townsfolk.draw(t.who,k===6?30:48,45,0,1);if(k===6)token(i,68,44,1);for(let j=0;j<6;j++){box(9+j*14,3,9,4,ink);box(10+j*14,4,7,2,j<k?'#e2795a':'#fffaf0')}},96,48)
    if(k===6)e.classList.add('gold');else if(k<0)sh.button(e,'問問看',()=>{if(sh.act(()=>act(arch,s,'begin',i),'記進心事本了。'))chime()},{cls:'main',off:!ok});else sh.button(e,'帶我去',()=>{sh.close();Harbor.open();Harbor.goTo('trail'+i,false)},{cls:'main',off:!today(arch,s,i)})
   })
  }})
 }
 return {tales,secrets,tokens,start,valid,act,ready,step,today,shows,goals,stops,mark,scene,reveal,token,open}
})()
if(typeof module!=='undefined')module.exports=Trail
