'use strict'
const Arch=(()=>{
 // Raise this whenever a save gains something the previous release would refuse, so that release stops writing.
 const format=20
 const reserve=typeof module==='undefined'?Reserve:require('./reserve.js')
 const extensions=typeof module==='undefined'?{fields:Fields,tales:Tales,reef:Reef,almanac:Almanac}:
  {fields:require('./fields.js'),tales:require('./tales.js'),reef:require('./reef.js'),almanac:require('./almanac.js')}
 const frontier=typeof module==='undefined'?{village:Village,journey:Journey,estate:Estate,kin:Kin,orchard:Orchard,story:Story,fair:Fair,galley:Galley}:
  {village:require('./village.js'),journey:require('./journey.js'),estate:require('./estate.js'),kin:require('./kin.js'),orchard:require('./orchard.js'),story:require('./story.js'),fair:require('./fair.js'),galley:require('./galley.js')}
 const letters=typeof module==='undefined'?Courier:require('./courier.js')
 // Records added since format 8: courier, isles and happenings in 9, wardrobe in 10, homestead, seafaring, townsfolk, saga, arcade, album, shores, deep, counter, calling, hearth, annals and derby in 11, manor, errand, cabin, parlor, exhibit, trail, ripple, heir and diary in 12. A file without one has simply not started it.
 const later=typeof module==='undefined'?{district:District,life:IslandLife,cove:Cove,allotment:Allotment,dailyLife:DailyLife,harborlife:HarborLife,expedition:Expedition,chronicle:Chronicle,sanctuary:Sanctuary,enterprise:Enterprise,courier:letters,isles:Isles,happenings:Happenings,wardrobe:Wardrobe,homestead:Homestead,seafaring:Seafaring,townsfolk:Townsfolk,saga:Saga,arcade:Arcade,album:Album,shores:Shores,deep:Deep,counter:Counter,calling:Calling,hearth:Hearth,annals:Annals,derby:Derby,manor:Manor,errand:Errand,cabin:Cabin,parlor:Parlor,exhibit:Exhibit,trail:Trail,ripple:Ripple,heir:Heir,diary:Diary}:
  {district:require('./district.js'),life:require('./islandlife.js'),cove:require('./cove.js'),allotment:require('./allotment.js'),dailyLife:require('./dailylife.js'),harborlife:require('./harborlife.js'),expedition:require('./expedition.js'),chronicle:require('./chronicle.js'),sanctuary:require('./sanctuary.js'),enterprise:require('./enterprise.js'),courier:letters,isles:require('./isles.js'),happenings:require('./happenings.js'),wardrobe:require('./wardrobe.js'),homestead:require('./homestead.js'),seafaring:require('./seafaring.js'),townsfolk:require('./townsfolk.js'),saga:require('./saga.js'),arcade:require('./arcade.js'),album:require('./album.js'),diary:require('./diary.js'),heir:require('./heir.js'),ripple:require('./ripple.js'),trail:require('./trail.js'),exhibit:require('./exhibit.js'),parlor:require('./parlor.js'),cabin:require('./cabin.js'),errand:require('./errand.js'),manor:require('./manor.js'),derby:require('./derby.js'),annals:require('./annals.js'),hearth:require('./hearth.js'),calling:require('./calling.js'),counter:require('./counter.js'),deep:require('./deep.js'),shores:require('./shores.js')}
 const islands='回聲港 霧笛礁 松脂島 珊瑚灣 風箏丘 沉鐘城 白鹽港 紅帆埠 琥珀林 月鯨海 極光臺 無名驛'.split(' ')
 // Name, discovery, promise A/B, permanent outcome A/B
 const people=[
 '小禾 失去署名的麥船 留種還給家人 種進公田 田埂掛起家徽 設立共享種子箱',
 '阿湊 霧裡的三聲船笛 查船單 隨老水手重走航路 碼頭張貼尋人公告 夜航點亮了港灣',
 '桑婆婆 長桌下的刻字 經同意後記名 私下保密 廣場設故事牌 私人剪貼簿留在樹下',
 '溫岑 漂流郵袋的日期 投到新址 找原寄件人 郵局成立退件櫃 開設尋址站',
 '稻生 鐘芯的缺口 代用零件 尋找原件 工坊掛上修鐘人的銅牌 鐘樓恢復了三重音',
 '阿杭 失蹤的樹苗 補種 搭步道 第二代樹萌芽 林間架起觀察棧道',
 '織夏 藥瓶上的鹽漬 教急救 建藥圃 診所開課了 窗邊晾滿草藥',
 '海青 消失的海馬 公開觀察點 保留距離 居民輪值導覽 展館架起遠距鏡',
 '梨子 斷線的風箏 競速賽 親子接力 山頂插上終點旗 山腳架起接力門',
 '冬柏 缺一頁的食譜 照老方法烤 邀新移民改寫 宴席飄出麥香 秋收宴添了香料魚湯',
 '墨叔 半沉的舊郵局 原地修復 拆遷重組 老城新增紀念房 漂浮展船靠岸了',
 '南星 最後一張渡船票 恢復夜渡 保留晨班 船尾點亮夜燈 晨鐘響起時免費開船',
 '晴川 祖池出現淡水腳印 修復祖池 改作教室 市集換售粗鹽 學生帶來第一批鹽花',
 '谷雨 渠門卡住了船模 開公渠 裝蓄水桶 雨後可走水道 碼頭可以取水了',
 '小嶼 船尾吃水過深 調成快遞班 配成混載班 碼頭升起快船旗 碼頭掛上雙色旗',
 '茉茉 床位牌多出一個名字 岸上陪護 隨船輪值 候船室加床 船上新增補給架',
 '蕨生 樹心發出空響 留枯木作巢 架支柱護樹 鳥群停在樹洞裡 鳥群回到高枝',
 '棠棠 孩子的地圖繞過斷橋 試搭低棧道 架樹冠吊籃 開放無階步道 導覽從樹頂出發',
 '禾音 水聽器收到兩次回聲 設安靜時段 搭觀察站 清晨可以聽到鯨歌 觀察站外出現鯨尾',
 '老湛 空網裡有張觀察票 換低噪網 帶隊觀鯨 早餐攤供應魚湯 旅人帶走了紫菜飯糰',
 '子夜 星盤慢了一格 公布校時表 增設報時燈 夜航船對準了時間 塔頂亮起時船就開了',
 '鹿白 底片裡有第二道曙光 展出今昔照片 辦夜間導覽 臺頂增設觀景框 石階點起路燈',
 '青瓦 無署名求救碼再次響起 設匿名信箱 設代轉櫃 回信只留郵戳 代轉員出發了',
 '文舟 檔案裡有被剪掉的姓名 展出授權口述 保留空白名牌 展櫃傳來故人的聲音 牆上留下一方空白'
 ].map(x=>x.split(' '))
 const policy=[['公共渡輪','貨運專線'],['漁場輪休','保育站'],['授權署名','匿名典藏']]
 const group=i=>i<3?0:Math.floor(i/2)
 const between=(n,a,b)=>Number.isSafeInteger(n)&&a<=n&&n<=b
 const vector=(a,n,lo,hi)=>Array.isArray(a)&&a.length===n&&a.every(x=>between(x,lo,hi))
 const start=home=>({
  chest:[],bins:reserve.bins(),study:reserve.study(),
  ...Object.fromEntries(Object.entries({...extensions,...frontier}).map(([name,rules])=>[name,rules.start()])),
  ...Object.fromEntries(Object.entries(later).map(([name,rules])=>[name,rules.start()])),home:home.start(),visited:0,unlocked:2,stories:Array(24).fill(0),policy:[-1,-1,-1],
  catBond:0,catDays:[0,0,0],following:false,partner:0,camp:null,news:null,careDay:0,habitats:0,history:[],projects:0,festivals:0,lastDay:0,trips:0,job:-1,sent:0,cargo:null,corrected:false,stampDay:0})
 const has=(d,i)=>!!(d.visited&(1<<i))
 function can(d,i){
  if(!between(i,0,11))return false
  if(i<2)return true
  if(i<5)return has(d,1)
  if(i===5)return [2,3,4].filter(j=>has(d,j)).length>=2
  return has(d,i%2?i-1:5)
 }
 const count=d=>islands.filter((_,i)=>can(d,i)).length
 function visit(d,i){
  if(!can(d,i)||has(d,i))return false
  d.visited|=1<<i;d.unlocked=count(d);return true
 }
 function story(d,i,branch){
  if(!between(i,0,23)||!between(branch,0,1)||!has(d,group(i)))return false
  const n=d.stories[i]
  if(n%4===3)return false
  d.stories[i]=n===1?2+4*branch:n+1
  return true
 }
 function outcome(d){
  return d.policy.filter(x=>x>=0).length<2?'':policy.map((v,i)=>v[d.policy[i]]||'待議').join(' · ')
 }
 const jobs='農田 碼頭 長桌 郵局 鐘坊 森林 診所 礁湖 風旗 食堂 水閘 渡船 鹽池 公渠 貨船 病房 樹洞 棧橋 鯨灣 漁網 星盤 暗房 電臺 展館'.split(' ')
 function pet(d,s,kind){
  if(!d.home.cat||!between(kind,0,2)||d.catDays[kind]>=s.day||(!kind&&!s.bag[1]))return false
  if(!kind)s.bag[1]--
  d.catDays[kind]=s.day
  d.catBond=Math.min(7,d.catBond+1)
  return true
 }
 function schedule(i,period,sky){
  if(!between(i,0,23)||!between(period,0,2))return null
  if(sky==='陣雨')return i%2?'候船室':'工坊'
  return [jobs[i],i%2?jobs[i^1]:'市集',i%3?'碼頭':'公共長桌'][period]
 }
 function knows(d,i,day){
  if(!d.news||!between(i,0,2))return false
  const age=day-d.news[0]
  return age>=[2,0,1][i]&&age<=3
 }
 function rescue(d,day,item){
  if(d.news===null)d.news=[day,item]
 }
 function witness(d,day){
  if(!d.news||day<d.news[0])return -1
  return [1,2,0][Math.min(2,day-d.news[0])]
 }
 function migration(day){
  if(!between(day,1,1e9))return null
  return [[8,9,3],[2,3,1],[4,7,6],[8,11,3]][Math.floor((day-1)/28)%4]
 }
 function freight(d,s,op,index){
  if(op==='load'){
   if(d.cargo||!has(d,5)||!between(index,0,2)||s.bag[index]<2)return false
   s.bag[index]-=2
   d.cargo=[index,6+2*index,2]
   return true
  }
  if(!d.cargo)return false
  const [item,dest,n]=d.cargo
  if(op==='redirect'){
   if(!between(index,6,11)||index===dest||!can(d,index))return false
   d.cargo[1]=index
   return true
  }
  if(op==='cancel'){
   if(s.bag[item]+n>1e10)return false
   s.bag[item]+=n
  }else if(op!=='deliver'||dest!==index||d.home.coins>1e12-n*12)return false
  d.cargo=null
  return op==='deliver'?12*n:true
 }
 function consistentVotes(d){
  const last=[0,0,0],votes=[-1,-1,-1]
  let day=0
  for(const [t,k,v] of d.history){
   if(t<day||Math.ceil(last[k]/28)>=Math.ceil(t/28))return false
   day=last[k]=t
   votes[k]=v
  }
  // Old saves may have no ledger. Only the last 90 entries are retained.
  return votes.every((v,k)=>v===-1||v===d.policy[k])
 }
 function care(d,day,kind){
  if(!between(day,1,1e9)||!between(kind,0,2)||d.careDay>=day||!has(d,[8,9,3][kind]))return false
  d.careDay=day;d.habitats|=1<<kind;return true
 }
 function vote(d,day,k,choice){
  if(!between(day,1,1e9)||!between(k,0,2)||!between(choice,0,1)||!has(d,7+2*k))return false
  const last=d.history.findLast(v=>v[1]===k)
  if(last&&Math.floor((last[0]-1)/28)>=Math.floor((day-1)/28))return false
  d.policy[k]=choice;d.history.push([day,k,choice])
  if(d.history.length>90)d.history.shift()
  return true
 }
 function route(d,i,day){
  if(!between(i,0,11)||!between(day,1,1e9))return null
  const spent=d.lastDay===day?d.trips:0
  const cost=i===0?0:i<6?1:2
  const seed=(Math.imul(day,9301)+i*49297+spent*233)%233280
  const roll=(seed+233280)%100
  const event=!i?'港內':roll<60?'平靜':roll<75?'漂木':roll<90?'霧障':'求救'
  return {cost,event,allowed:cost+spent<=3}
 }
 function validCamp(d){
  if(d.camp===null)return true
  if(!Array.isArray(d.camp)||d.camp.length!==4)return false
  const [i,room,flags,moves]=d.camp
  return can(d,i)&&between(room,0,2)&&between(flags,0,3)&&typeof moves==='string'
   &&/^[012]{0,2}$/.test(moves)&&(!moves||(flags===3&&!room))
 }
 const schema=start({start:()=>null})
 function read(raw,tide,home){
  try{
   if(typeof raw!=='string'||raw.length>262144||new TextEncoder().encode(raw).length>262144)return null
   const data=JSON.parse(raw)
   if(![5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,format].includes(data.version)){
    const base=tide.read(raw)
    if(!base)return null
    const arch=start(home)
    if(base.mail.length)rescue(arch,base.sailed,base.mail[0])
    return {version:format,base,rev:0,arch}
   }
   const base=tide.read(JSON.stringify(data.base)),d=data.arch
   if(d&&typeof d==='object'&&!Object.hasOwn(d,'camp'))d.camp=null
   if(base&&d&&typeof d==='object'){
    // Only migrate intact legacy records. Reject partial expansion data.
    const legacy=Object.keys(extensions).every(name=>!Object.hasOwn(d,name))
    if(legacy!==(data.version===5))return null
    for(const [name,rules] of Object.entries(extensions)){
     if(legacy)d[name]=rules.start()
     else if(!rules.valid(d[name],base.day,d.fields.owned))return null
    }
    if(data.version===7&&d.journey?.floor>100)return null
    for(const [name,rules] of Object.entries(frontier)){
     if(data.version<7){
      if(Object.hasOwn(d,name))return null
      d[name]=rules.start()
     }else if(!rules.valid(d[name],base.day,d.fields.owned))return null
    }
    for(const [name,rules] of Object.entries(later)){
     if(!Object.hasOwn(d,name)){
      if(name==='district'&&data.version>=20||name==='life'&&data.version>=19||name==='cove'&&data.version>=18||name==='allotment'&&data.version>=17||name==='harborlife'&&data.version>=15||name==='dailyLife'&&data.version>=16)return null
      d[name]=rules.start()
     }
     else if(!rules.valid(d[name],base.day,...(name==='sanctuary'?[d.fields.owned]:[])))return null
    }
    if(data.version<14){
     const {wear,sets}=d.wardrobe
     if(wear&&!later.wardrobe.legacy(wear)||sets.some(([,w])=>!later.wardrobe.legacy(w))||d.heir.line.some(([,w])=>!later.wardrobe.legacy(w)))return null
    }
    if(data.version<13){
     if(!Object.hasOwn(d,'chest'))d.chest=[]
     if(!Object.hasOwn(d,'study'))d.study=reserve.study()
     if(d.chest?.length||d.study?.last)return null
    }
    if(!Object.hasOwn(d,'bins'))d.bins=reserve.bins()
    if(!reserve.valid(d,base,frontier.orchard))return null
    if(!Object.hasOwn(d,'catDays')){d.catDays=[0,0,0];d.catBond=0;d.following=false}
    if(!Object.hasOwn(d,'partner'))d.partner=0
    if(!Object.hasOwn(d,'news'))d.news=null
    if(!Object.hasOwn(d,'careDay')){d.careDay=0;d.habitats=0}
    if(!Object.hasOwn(d,'history'))d.history=[]
    if(d.news===null&&base.mail.length)rescue(d,base.sailed,base.mail[0])
   }
   if(!base||!frontier.story.consistent(d,base)||d.kin.travel.some(([i])=>i&&!has(d,i))||d.almanac.stamps.some((n,i)=>n&&i&&!has(d,i))||!vector(d.catDays,3,0,base.day)||!between(d.catBond,0,7)||typeof d.following!=='boolean'||
     (d.following&&d.catBond<3)||(d.catBond&&!d.home.cat)||!between(d.partner,0,3)||!between(d.careDay,0,base.day)||!between(d.habitats,0,7)||
     [8,9,3].some((zone,j)=>(d.habitats&(1<<j))&&!has(d,zone))||
     !(d.news===null||(vector(d.news,2,0,base.sailed)&&d.news[0]>0&&d.news[1]===base.mail[0]))||
     !Array.isArray(d.history)||d.history.length>90||
     !d.history.every(e=>vector(e,3,0,Math.max(2,base.day))&&between(e[0],1,base.day)&&e[1]<=2&&e[2]<=1&&has(d,7+2*e[1]))||
     !consistentVotes(d)||!validCamp(d)||(d.job!==-1&&!can(d,d.job))||(d.corrected&&!base.mail.length)||
     d.home?.last>base.day||d.home?.shipment?.[0]>base.day||!between(data.rev,0,Number.MAX_SAFE_INTEGER-1)||!home.valid(d.home)||
     !between(d.visited,0,4095)||(d.cove.found&~(d.visited|1))||d.unlocked!==count(d)||!between(d.projects,0,4095)||(d.projects&~d.visited)||
     !between(d.festivals,0,15)||!between(d.lastDay,0,base.day)||!between(d.trips,0,3)||
     !between(d.job,-1,11)||!between(d.sent,0,1e9)||typeof d.corrected!=='boolean'||
     !between(d.stampDay,0,base.day)||!vector(d.stories,24,0,7)||!vector(d.policy,3,-1,1)||
     d.stories.some((n,i)=>[4,5].includes(n)||(n&&!has(d,group(i))))||
     d.policy.some((n,i)=>n>=0&&!has(d,7+2*i))||islands.some((_,i)=>has(d,i)&&!can(d,i))||
     !(d.cargo===null||(vector(d.cargo,3,0,11)&&d.cargo[0]<3&&d.cargo[1]>=6&&d.cargo[2]===2&&can(d,d.cargo[1])))||
     Object.keys(d).some(k=>!Object.hasOwn(schema,k)))return null
   return {version:format,rev:data.rev,base,arch:d}
  }catch{return null}
 }
 return {format,migration,freight,pet,schedule,knows,route,rescue,witness,care,vote,islands,people,group,policy,start,read,visit,story,can,has,outcome}
})()
if(typeof module!=='undefined')module.exports=Arch
