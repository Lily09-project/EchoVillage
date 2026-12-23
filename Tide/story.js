'use strict'
const Story=(()=>{
 const books=['潮燈祭','遺失的郵船','沉鐘城的秘密','月鯨的回聲','最後一封信']
 const chapters=[
  ['寄錯的清晨','門下壓著半張褪色的地圖。背面是我的字，落款卻在一百年前。','翻開第一封信',()=>true],
  ['同名的人','禾澄認得那筆跡。每年潮燈祭都有人把一封舊信塞回她的花束裡。','與群島鄰居禾澄散步',a=>a.kin.friends[0].length],
  ['第一份地址','驛站的印泥還濕著。櫃檯底下有一張空白的投遞單，收件地址寫著海平面。','回聲港驛站蓋印',a=>a.almanac.stamps[0]&1],
  ['廢紙做的燈','三張投票紙被折成小船。船底各有一段水線，拼起來像一張海圖。','收齊三位居民的祭典選擇',(a,b)=>b.votes.every(n=>n>=0)],
  ['歸港的人','鐘響後，船夫留下舊郵袋。袋上的結繩方法已經失傳了兩代。','點燈後選擇繼續生活',(a,b)=>b.festival>=0],
  ['海圖上的光','第一條新航線出現時，燈塔回了一道短光。有人還在等郵船。','自由航海測繪回聲港',a=>a.journey.charted&1],
  ['玻璃裡的潮汐','瓶子裡塞著一片風乾的海藻，泡開後露出一串船號。','打撈回聲港的春潮瓶',a=>a.journey.relics&1],
  ['北方以外','羅盤指向海霧。有人在磁針底下刻了和船號相同的數字。','測繪並打撈霧笛礁',a=>a.journey.relics&2],
  ['船艙','海蝕洞深處留著新鮮的木屑。船沒有沉，它被拆開了。','完成霧笛礁登岸探索',a=>a.visited&2],
  ['空貨架','第一家小店開門時，有客人拿船板做的木箱來換一顆蘿蔔。','在港邊商會開蔬果攤',a=>a.village.shops[0].owned],
  ['山裡的鐵','水晶映出一道舊車轍。當年運船板上山的人走過這裡。','完成第一層礦坑',a=>a.journey.floor],
  ['舊帆','帆一吃風，迎光的縫線就拼出遠方的鐘塔。','完成第一次改帆',a=>a.journey.sails],
  ['林中碼頭','林場的巨樹間掛著纜繩。海水曾經漫過樹根。','完成松脂島登岸探索',a=>a.visited&4],
  ['小小的海','珊瑚上有木箱留下的壓痕，箱子裡盛過一整座村子的戶籍。','完成珊瑚灣登岸探索',a=>a.visited&8],
  ['水門','閘門打開後，從水裡冒出來的第一件東西竟是一張寫字桌。','完成沉鐘城登岸探索',a=>a.visited&32],
  ['鐘舌','刻在銅上的那些線不屬於潮汐。有人一直在這裡量孩子的身高。','打撈沉鐘城',a=>a.journey.relics&32],
  ['靜下來聽','石壁的另一端也有人敲了三下。礦脈把聲音送到了海床。','完成第五層礦坑',a=>a.journey.floor>=5],
  ['未曾沉沒','鐘城居民在漲水前拆下自己的家，沿著十二條航線離開。','取得至少六件打撈物',a=>a.journey.log.length>=6],
  ['魚腹的紙','魚鱗裡夾著閃亮的紙片，寫著一段只用長短音記下的旋律。','自由航海收線捕魚',a=>a.journey.fish],
  ['無聲水域','這片海域沒有船歌。沿岸的人把歌聲留給夜裡經過的巨鯨。','完成琥珀林登岸探索',a=>a.visited&256],
  ['第二個名字','海上的廣播傳來陌生人的名字。島上的人卻全都回了頭。','完成月鯨海登岸探索',a=>a.visited&512],
  ['歌的空白','休止符是留給下一座島的。原來那不是一首歌，是一封接力讀完的信。','打撈月鯨海',a=>a.journey.relics&512],
  ['重逢的雨棚','雨棚下掛滿舊門牌。找到同一條街的人把桌子拼成長桌。','興建第一項商街公共設施',a=>a.village.built],
  ['一百年的回聲','禾澄把花束裡的信念了一遍。每一代郵差都簽過我的名字。','完成禾澄五次散步',a=>a.kin.friends[0].length===5],
  ['逆光','底片上背對鏡頭的十二個人都背著郵袋。','完成極光臺登岸探索',a=>a.visited&1024],
  ['無名的站牌','站牌上沒有目的地。售票員說，名字要由下一個抵達的人填。','完成無名驛登岸探索',a=>a.visited&2048],
  ['海的另一邊','最後一張圖接上第一張。每一座島都是另一座島的故鄉。','測繪全部十二島',a=>a.journey.charted===4095],
  ['一張收據','十二件失物背後有同一個印。郵船載走的是回家的證據。','完成十二次不同島嶼打撈',a=>a.journey.relics===4095],
  ['歸還','村民把鐘城舊門牌掛回屋前。沒有一座島需要獨自保存整段過去。','完成十二島登岸探索',a=>a.visited===4095],
  ['寄向明天','下一艘郵船正在等你。選出永久母港，讓它成為日後每次揚帆的起點。','指定母港',()=>true]
 ]
 const ends=['每個春天，春潮瓶都會帶回新的航線。','守霧人把燈交給了下一班船。','郵船換上森林裡自然倒下的老木。','港灣讓出了一半泊位給新生的礁群。','風箏把新信送過了最高的山。','孩子們在水門旁重新敲響了下課鐘。','鹽田復原了那座消失的冬橋。','每條渡輪都留了一張免費返鄉票。','樹冠郵局迎來了第一批候鳥。','海上的郵差學會在鯨歌的空白裡回答。','觀星臺的燈成了北方的回信。','每個找不到地址的人都在驛站領到一把鑰匙。']
 const start=()=>({page:0,port:-1})
 const valid=d=>!!d&&Object.keys(d).length===2&&Number.isInteger(d.page)&&d.page>=0&&d.page<=30&&
  (d.page===30?Number.isInteger(d.port)&&d.port>=0&&d.port<12:d.port===-1)
 function consistent(a,b){
  return valid(a.story)&&chapters.slice(0,a.story.page).every(r=>r[3](a,b))
 }
 function next(a,b,port=-1){
  const page=a.story.page
  if(page>=30||!chapters[page][3](a,b))return null
  const d={page:page+1,port}
  return valid(d)?d:null
 }
 function open(){
  const {page,port}=arch.story
  const [title,text,goal,can]=chapters[page]||['寄往'+Arch.islands[port],ends[port],'終章完成，仍可自由生活。',()=>false]
  function advance(k){
   const old=arch.story,n=next(arch,s,k)
   if(!n)return
   arch.story=n
   if(!commitVoyage()){arch.story=old;return panel('進度未保存','請先檢查儲存空間。')}
   chime();open()
  }
  const options=page===29?Arch.islands.map((name,k)=>[name,()=>panel('寄往'+name,'母港將永久保留，可以從海圖改在其他港口出發。',[['確定寄出',()=>advance(k)],['重新選擇',open]])]):
   can(arch,s)?[['收錄這一頁',()=>advance(-1)]]:[]
  panel('卷 '+Math.min(5,1+Math.floor(page/6))+' · '+books[Math.min(4,Math.floor(page/6))],
   title+'　'+page+'/30\n'+text+'\n\n'+goal,[...options,['往日信箋',()=>history(0)],['回到航記',()=>Journey.open()]])
 }
 function history(n){
  const lines=chapters.slice(n*6,Math.min(n*6+6,arch.story.page)).map(([title,body])=>title+'　'+body)
  panel(books[n],lines.join('\n\n')||'這一卷尚未收錄信件。',[['下一卷',()=>history((n+1)%5)],['回到故事',open]])
 }
 return {open,start,valid,consistent,next}
})()
if(typeof module!=='undefined')module.exports=Story
