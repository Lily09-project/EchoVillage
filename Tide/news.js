'use strict'
// Tells returning players what changed, once per release, and takes them straight to it.
const News=(()=>{
 const release='2026-12-motion'
 const list=()=>[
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
