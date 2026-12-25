'use strict'
// Tells returning players what changed, once per release, and takes them straight to it.
const News=(()=>{
 const release='2026-12-shores'
 const list=()=>[
  ['shores','十一座島可以走了','霧裡點燈、踩浪、乘風、推鹽磚、滑冰……每座島有自己的走法、市集和特產，低買高賣賺差價。','開船去看看',()=>Journey.open()],
  ['deep','潛進海底','珊瑚礁、沉船和海溝三處海底，帶相機去拍 72 種生物，找回 15 件遺物。','看海底圖鑑',()=>Seafaring.open(5)],
  ['home','走進你的家','客廳照著你的布置擺好，還有廚房、臥室、露台和地下室。一起吃早餐，家裡會慢慢長出新東西。','回家',()=>Hearth.open()],
  ['pony','騎小馬','紅屋旁開了馬廄，四種毛色任你挑。騎上去走快一半，下馬後牠會等你。','去馬廄',()=>Hearth.stable()],
  ['derby','釣魚大賽','每七天一場。九十秒，和四位鄰居比最長的三條魚，平常也能練習。','去碼頭比賽',()=>Derby.show()],
  ['hamlet','會長大的新村','十二戶人家會陸續從別的島搬來。你選地，他們蓋房子，鎮上的生意也跟著變好。','看看新村',()=>Annals.open(1)],
  ['prizes','年度盛會','每年頒五個獎，你和鄰居比一整年。你選的主題會改變接下來一年的行情與好感。','翻開鎮志',()=>Annals.open(0)],
  ['jobs','十五種職業','每天做本行領薪水，三階和五階各選一項天賦，走路、賣價和潛水都會不一樣。','選一份工作',()=>Townsfolk.open(4)],
  ['craft','小舖真的要動手','插花、裁布、倒茶、打鐵……十間店各有自己的手藝，聽完客人的話就動手做。','去練手藝',()=>Townsfolk.open(3)],
  ['album','相簿','拍下的照片會收進相簿，挑三張掛起來，走進家裡就看得到。','打開相簿',()=>Annals.open(4)],
  ['wardrobe','褲裙和鞋子','除了帽子、上衣和髮型，現在還有 6 種下身與 6 種鞋子，全都能換色。','去試衣間',()=>Wardrobe.open()],
  ['folk','居民有自己的日子','白天看得到農夫揮鐮、匠人敲打、釣客垂釣。他們也會搬家、換工作，還會來問你的意見。','看看近況',()=>Annals.open(2)],
  ['letters','一百封信','新的主線。十章、一百封沒有署名的信、十次選擇和 12 種結局。信箱就在海風別院旁邊。','去開信箱',()=>{Harbor.open();Harbor.goTo('mailbox')}],
  ['town','一百位新鄰居','每個人都有自己的樣子、交情和三件委託，合計 300 件。公告欄會告訴你他們在哪裡。','看公告欄',()=>Townsfolk.open(0)],
  ['shops','行情會變','賣價會隨季節、天氣、鎮上的事和今年的主題改變，公告板會列出原因。','看今日行情',()=>Townsfolk.open(2)],
  ['ship','造船塢','把小漁船改成旗艦，換帆、換色、雇船員，派船遠航。','看看你的船',()=>Seafaring.open(0)],
  ['fishing','海釣 72 種魚','魚一掙扎就放手，累了再收線。每座島有六種自己的魚。','下一竿',()=>Seafaring.open(1)],
  ['farm','露天農地與牧場','24 種新作物、200 道新料理、15 種新動物，還有地窖、品評會和貓咪訓練。','去農地',()=>Homestead.open(0)],
  ['arcade','潮風遊藝場','八種小遊戲，四季各有不同規則，一共 32 場活動。60 枚徽章和年報等你收。','去玩',()=>Arcade.open()],
  ['work','看得見的動作','播種、收成、澆水、砍樹和釣魚都有動作。走路分八個方向，跑步會揚起塵土。','去砍一根木柴',()=>Harbor.wander(147,130,'按「斧頭」或 E 開始砍柴。')],
  ['photo','拍照模式','9 種姿勢、5 種濾鏡和 3 種相框，可以轉身，也能讓村民入鏡。','打開相機',()=>{Harbor.open();Harbor.photo()}]
 ]
 const seen=()=>Controls.data.news===release
 function dismiss(){Controls.data.news=release;Controls.store();Harbor.update()}
 // A first visit has nothing to compare with, so only players with an earlier save see the notice.
 function boot(returning){if(!returning&&!seen()){Controls.data.news=release;Controls.store()}}
 const pictures={
  shores(c2){stage(c2,()=>{box(0,0,96,44,'#2f93b0');for(let j=0;j<14;j++)box(j*31%96,j*13%44,6,1,'#a9e8ee80');for(const [x,y,w,col] of [[20,30,17,'#f0d9a0'],[52,20,15,'#dfeef6'],[80,32,14,'#e8c48c']]){oval(x,y,w+2,10,'#8fdcea');oval(x,y,w,8,col);oval(x,y-2,w-4,5,col==='#dfeef6'?'#ffffff':'#8fc46a')}seed=5;tree(12,28,6,2);tree(28,30,6);box(48,6,3,13,ink);for(let j=0;j<8;j++)box(51,7+j,8-j,1,'#e2495f');Wardrobe.figure(80,32,Wardrobe.current(),0,1,0,1)},true)},
  deep(c2){stage(c2,()=>{for(let j=0;j<5;j++)box(0,j*9,96,9,['#4fb4cc','#3a93b4','#2a7598','#1f5a7c','#174563'][j]);for(let j=0;j<6;j++)oval(8+j*17,43,8,3+j%3*2,['#e2798f','#ffb04a','#8a6ad0'][j%3]);Seafaring.swim(70,16,9,.9,1);Seafaring.swim(24,28,20,.8,2,-1);Seafaring.swim(80,33,3,.7,0);Wardrobe.figure(48,34,Wardrobe.current(),0,1,1,0,{name:'point',t:.5});for(let j=0;j<4;j++)oval(56+j%2*3,12-j*3+4,2,2,'#c8f0f4')},true)},
  home(c2){stage(c2,()=>{box(0,0,96,26,'#f8e4bc');for(let j=0;j<96;j+=12)box(j,0,6,26,'#f4dcae');box(0,24,96,2,'#b1703d');box(0,26,96,18,'#d99a5e');for(let j=0;j<3;j++)box(0,30+j*6,96,1,'#a8693c');box(8,5,18,13,ink);box(9,6,16,11,'#a8def0');box(16,6,1,11,'#fffaf0');box(38,30,34,10,ink);box(39,31,32,6,'#e8b272');oval(55,33,8,2,'#fffaf0');oval(55,32,3,2,'#d99a4a');Wardrobe.figure(30,41,Wardrobe.current(),0,1,1,0);Homestead.cat(82,42,arch.homestead.cat[3],0,-1,true,1)},true)},
  pony(c2){stage(c2,()=>{box(0,0,96,44,'#bfe3ef');box(0,30,96,14,'#a8d078');for(let j=0;j<8;j++){box(j*13+4,20,3,13,ink);box(j*13+5,21,1,11,'#c98a55')}box(0,24,96,3,ink);box(0,25,96,1,'#c98a55');Hearth.pony(48,40,4,1,1,1,0,0);Wardrobe.figure(48,27,Wardrobe.current(),0,1,1,0,{name:'ride',t:0});Hearth.pony(48,40,4,1,1,1,0,1)},true)},
  derby(c2){stage(c2,()=>{c.save();c.scale(.42,.42);c.translate(0,-10);Derby.scene(Derby.heat(7,1,arch.seafaring),2);c.restore()},true)},
  hamlet(c2){stage(c2,()=>{box(0,0,96,44,'#a8d88a');box(0,35,96,9,'#e8cf9c');c.save();c.scale(.72,.72);for(const [x,col] of [[24,'#e95146'],[70,'#3f86a5'],[112,'#6a9f4a']])cottage(x,50,['#fff3d8',col,ink]);c.restore();[0,3,5].forEach((k,i)=>Annals.draw(k,17+i*31,43,0,i))},true)},
  prizes(c2){stage(c2,()=>{box(0,0,96,44,'#2c3560');for(let j=0;j<14;j++)oval(3+j*7,4+j%2*2,1,1,['#ffd35d','#ff9ab8','#9fdcea'][j%3]);for(const [x,y,col] of [[22,34,'#d8e0e8'],[48,28,'#ffd35d'],[74,37,'#d99a5e']]){box(x-11,y,23,44-y,ink);box(x-10,y+1,21,43-y,col)}Townsfolk.draw(20,22,34,0,1);Wardrobe.figure(48,28,Wardrobe.current(),0,1,0,1,{name:'joy',t:.5});Townsfolk.draw(53,74,37,0,2)},true)},
  jobs(c2){stage(c2,()=>{box(0,0,96,44,'#cfe8ee');box(0,36,96,8,'#c98a55');['reap','hammer','fish','read'].forEach((name,k)=>Wardrobe.figure(13+k*23,40,Wardrobe.looks[k+1][1],0,k,1,0,{name,t:.6}))},true)},
  craft(c2){stage(c2,()=>{box(0,0,96,44,'#ffe8c8');box(0,32,96,12,'#a5663c');box(0,32,96,1,'#ffe0a8');Townsfolk.product(0,22,30,[0,1,0],1);Townsfolk.product(2,50,30,[1,0,1],1);Townsfolk.product(8,78,30,[1,0,2],1)},true)},
  album(c2){stage(c2,()=>{box(0,0,96,44,'#f4dcae');for(const [x,y,k] of [[6,6,0],[36,10,1],[66,5,2]]){box(x,y,26,30,ink);box(x+1,y+1,24,28,'#fffaf0');box(x+3,y+3,20,18,['#8fd3e6','#ffd9a8','#cfe8b8'][k]);box(x+3,y+16,20,5,['#a5d487','#e8c48c','#8cc46f'][k]);c.save();c.beginPath();c.rect(x+3,y+3,20,18);c.clip();Wardrobe.figure(x+13,y+24,Wardrobe.looks[k*2+1][1],0,k,0,1,{name:['wave','joy','dance'][k],t:.5});c.restore()}},true)},
  letters(c2){stage(c2,()=>{box(0,0,96,44,'#bfe6f0');box(0,34,96,10,'#a8d88a');seed=4;tree(12,36,7,2);c.save();c.translate(50,29);c.scale(.62,.62);Saga.envelope(0,0,0,1,0);c.restore();Saga.mailbox(84,40,.1,true)},true)},
  town(c2){stage(c2,()=>{box(0,0,96,44,'#cfeef4');box(0,32,96,12,'#a8d88a');[3,17,42,58,74,90].forEach((n,i)=>Townsfolk.draw(n,9+i*16,40-(i%2)*3,0,i))},true)},
  shops(c2){stage(c2,()=>{box(0,0,96,44,'#bfe3ef');box(0,38,96,6,'#e8c48c');for(const [k,x] of [[0,18],[5,48],[8,78]]){c.save();c.translate(x,41);c.scale(.52,.62);Townsfolk.stall(k,0,0,0);c.restore()}},true)},
  ship(c2){stage(c2,()=>{box(0,0,96,44,'#9fdcea');box(0,34,96,10,'#2f93b0');c.save();c.translate(50,40);c.scale(.66,.66);Seafaring.ship(-42,0,{hull:1,paint:[1,0,1]},0);Seafaring.ship(18,0,{hull:4,paint:[0,1,3]},1);c.restore()},true)},
  fishing(c2){stage(c2,()=>{box(0,0,96,44,'#2f86a8');for(let j=0;j<14;j++)box(j*31%96,j*13%44,6,1,'#a9e8ee60');[[16,12,3],[50,14,22],[80,12,45],[24,32,28],[60,33,59]].forEach(([x,y,k])=>Seafaring.swim(x,y,k,.8,1))},true)},
  farm(c2){stage(c2,()=>{box(0,0,96,44,'#a8d88a');for(let j=0;j<3;j++)for(let i=0;i<4;i++){box(3+i*11,5+j*13,10,11,'#8a5a3a');box(7+i*11,8+j*13,2,6,'#4f8a4e');oval(8+i*11,8+j*13,2,2,['#e2495f','#ffd35d','#8a6ad0'][j])}Homestead.beast(62,24,[0,0,1,3,3]);Homestead.beast(82,38,[5,1,0,3,3]);Homestead.cat(56,41,1,0,0,0,1)},true)},
  arcade(c2){stage(c2,()=>{c.save();c.scale(.4,.33);Arcade.show(8,Arcade.begin(8,3),1);c.restore()},true)},
  wardrobe(c2){stage(c2,()=>{box(0,0,96,44,'#f4dcae');box(0,36,96,8,'#a9683f');[[2,9,0,9],[3,4,1,7],[0,7,3,0]].forEach((low,i)=>Wardrobe.figure(18+i*30,40,[...Wardrobe.looks[i+1][1].slice(0,11),...low],0,i))},true)},
  work(c2){stage(c2,()=>{
   box(0,0,96,44,'#a5d487');box(0,34,96,10,'#8cc46f')
   Wardrobe.figure(18,38,Wardrobe.looks[5][1],0,0,1,0,{name:'chop',t:.2});Wardrobe.figure(48,38,Wardrobe.looks[2][1],0,1,1,0,{name:'water',t:.5});Wardrobe.figure(80,42,Wardrobe.looks[1][1],0,0,1,0,{name:'show',t:.5,item:'fish'})
   for(const [a,b] of [[65,37],[67,40],[63,41]])box(a,b,1,2,'#4bb4d6')
  },true)},
  photo(c2){stage(c2,()=>{
   box(0,0,96,44,'#8fd3e6');box(0,28,96,16,'#a5d487');tree(24,34,9,2);tree(76,33,8)
   Wardrobe.figure(42,38,Wardrobe.looks[7][1],0,1,0,1,{name:'joy',t:.5});Wardrobe.figure(60,38,Wardrobe.looks[4][1],0,1,0,1,{name:'wave',t:.5})
   Motion.tint(c,96,44,2);box(0,0,96,3,'#fffaf0');box(0,38,96,6,'#fffaf0');box(0,0,4,44,'#fffaf0');box(92,0,4,44,'#fffaf0')
  },true)},
  folk(c2){stage(c2,()=>{box(0,0,96,44,'#a8d88a');for(let j=0;j<6;j++)box(2+j*8,34,7,8,'#8a5a3a');Townsfolk.draw(20,20,38,0,1,1,0,{name:'reap',t:.6});Townsfolk.draw(19,50,38,0,2,1,0,{name:'hammer',t:.4});Townsfolk.draw(60,80,38,0,1,0,1,{name:'read',t:0})},true)}
 }
 function stage(canvas,paint,clear){
  const old=c,before=seed
  try{c=canvas.getContext('2d');if(clear){c.clearRect(0,0,96,44);box(0,0,96,44,'#e9d2a4');box(0,34,96,10,'#a9683f')}paint()}finally{c=old;seed=before}
 }
 function open(){
  dismiss()
  panel('這次更新','點一項就直接帶你過去。',[])
  const grid=document.createElement('div')
  grid.className='news'
  for(const [id,title,text,label,go] of list()){
   const card=document.createElement('section'),pic=document.createElement('canvas'),head=document.createElement('strong'),body=document.createElement('span'),b=document.createElement('button')
   pic.width=96;pic.height=44;pic.setAttribute('aria-hidden','true');pictures[id](pic)
   head.textContent=title;body.textContent=text;b.textContent=label;b.onclick=()=>{closePanel();go()}
   card.append(pic,head,body,b);grid.append(card)
  }
  $('body').append(grid)
  grid.querySelector('button').focus({preventScroll:true})
 }
 return {release,list,seen,dismiss,boot,open}
})()
if(typeof module!=='undefined')module.exports=News
