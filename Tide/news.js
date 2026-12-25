'use strict'
// Tells returning players what changed, once per release, and takes them straight to it.
const News=(()=>{
 const release='2026-12-isles'
 const list=()=>[
  ['letters','一百封信','新的主線。十章、一百封沒有署名的信、十次選擇和 12 種結局。信箱就在海風別院旁邊。','去開信箱',()=>{Harbor.open();Harbor.goTo('mailbox')}],
  ['town','一百位新鄰居','每個人都有自己的樣子、交情和三件委託，合計 300 件。公告欄會告訴你他們在哪裡。','看公告欄',()=>Townsfolk.open(0)],
  ['shops','小舖街與行情','十間小舖請你顧店，聽客人說話挑東西。賣價會隨季節、天氣和鎮上的事改變。','去小舖街',()=>{Harbor.open();Harbor.goTo('shop2',false)}],
  ['ship','造船塢','把小漁船改成旗艦，換帆、換色、雇船員，派船遠航。','看看你的船',()=>Seafaring.open(0)],
  ['fishing','海釣 72 種魚','魚一掙扎就放手，累了再收線。每座島有六種自己的魚。','下一竿',()=>Seafaring.open(1)],
  ['isles','十二島手帖','每座島都有自己的風景、曲子、四章故事和紀念品。','翻開手帖',()=>Seafaring.open(3)],
  ['farm','露天農地與牧場','24 種新作物、200 道新料理、15 種新動物，還有地窖、品評會和貓咪訓練。','去農地',()=>Homestead.open(0)],
  ['arcade','潮風遊藝場','八種小遊戲，四季各有不同規則，一共 32 場活動。60 枚徽章和年報等你收。','去玩',()=>Arcade.open()],
  ['work','看得見的動作','播種、收成、澆水、砍樹和釣魚都有動作。走路分八個方向，跑步會揚起塵土。','去砍一根木柴',()=>Harbor.wander(147,130,'按「斧頭」或 E 開始砍柴。')],
  ['photo','拍照模式','9 種姿勢、5 種濾鏡和 3 種相框，可以轉身，也能讓村民入鏡。','打開相機',()=>{Harbor.open();Harbor.photo()}],
  ['folk','村民會理你了','走近時他們會轉頭看你，頭上冒出想法。看到「！」代表可以把東西交給對方。','去廣場走走',()=>Harbor.wander(128,131,'走近村民看看。')],
  ['wardrobe','試衣間','9 種帽子、8 款上衣、6 種髮型和 7 種配件，全都能換色。穿好還能存成套裝。','去試衣間',()=>Wardrobe.open()]
 ]
 const seen=()=>Controls.data.news===release
 function dismiss(){Controls.data.news=release;Controls.store();Harbor.update()}
 // A first visit has nothing to compare with, so only players with an earlier save see the notice.
 function boot(returning){if(!returning&&!seen()){Controls.data.news=release;Controls.store()}}
 const pictures={
  letters(c2){stage(c2,()=>{box(0,0,96,44,'#bfe6f0');box(0,34,96,10,'#a8d88a');seed=4;tree(12,36,7,2);c.save();c.translate(50,29);c.scale(.62,.62);Saga.envelope(0,0,0,1,0);c.restore();Saga.mailbox(84,40,.1,true)},true)},
  town(c2){stage(c2,()=>{box(0,0,96,44,'#cfeef4');box(0,32,96,12,'#a8d88a');[3,17,42,58,74,90].forEach((n,i)=>Townsfolk.draw(n,9+i*16,40-(i%2)*3,0,i))},true)},
  shops(c2){stage(c2,()=>{box(0,0,96,44,'#bfe3ef');box(0,38,96,6,'#e8c48c');for(const [k,x] of [[0,18],[5,48],[8,78]]){c.save();c.translate(x,41);c.scale(.52,.62);Townsfolk.stall(k,0,0,0);c.restore()}},true)},
  ship(c2){stage(c2,()=>{box(0,0,96,44,'#9fdcea');box(0,34,96,10,'#2f93b0');c.save();c.translate(50,40);c.scale(.66,.66);Seafaring.ship(-42,0,{hull:1,paint:[1,0,1]},0);Seafaring.ship(18,0,{hull:4,paint:[0,1,3]},1);c.restore()},true)},
  fishing(c2){stage(c2,()=>{box(0,0,96,44,'#2f86a8');for(let j=0;j<14;j++)box(j*31%96,j*13%44,6,1,'#a9e8ee60');[[16,12,3],[50,14,22],[80,12,45],[24,32,28],[60,33,59]].forEach(([x,y,k])=>Seafaring.swim(x,y,k,.8,1))},true)},
  isles(c2){stage(c2,()=>{for(const [k,i] of [[7,0],[9,1],[10,2]]){c.save();c.beginPath();c.rect(i*32,0,31,44);c.clip();c.translate(i*32-(k===9?28:k===10?46:34),0);c.scale(.62,.53);Seafaring.scene(k,2);c.restore()}},true)},
  farm(c2){stage(c2,()=>{box(0,0,96,44,'#a8d88a');for(let j=0;j<3;j++)for(let i=0;i<4;i++){box(3+i*11,5+j*13,10,11,'#8a5a3a');box(7+i*11,8+j*13,2,6,'#4f8a4e');oval(8+i*11,8+j*13,2,2,['#e2495f','#ffd35d','#8a6ad0'][j])}Homestead.beast(62,24,[0,0,1,3,3]);Homestead.beast(82,38,[5,1,0,3,3]);Homestead.cat(56,41,1,0,0,0,1)},true)},
  arcade(c2){stage(c2,()=>{c.save();c.scale(.4,.33);Arcade.show(8,Arcade.begin(8,3),1);c.restore()},true)},
  wardrobe(c2){Wardrobe.looks.slice(0,3).forEach(([,wear],i)=>stage(c2,()=>Wardrobe.figure(18+i*30,39,wear,0,0),!i))},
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
  folk(c2){stage(c2,()=>{
   box(0,0,96,44,'#efc789');for(let j=0;j<44;j+=8)box(0,j,96,1,'#daae77')
   ;['heart','bang','note'].forEach((k,i)=>{person(16+i*30,40,i,0,0,i<1?1:i>1?-1:0,1);Motion.bubble(27+i*30,24,k)})
  },true)}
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
