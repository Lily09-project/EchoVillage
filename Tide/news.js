'use strict'
// Tells returning players what changed, once per release, and takes them straight to it.
const News=(()=>{
 const release='2026-12-wardrobe'
 const list=()=>[
  ['wardrobe','試衣間','9 種帽子、8 款上衣、6 種髮型和 7 種配件，全都能換色。穿好還能存成套裝。','去試衣間',()=>Wardrobe.open()],
  ['water','水面倒影與雪地','房子、樹和你都會映在水面。冬天屋頂積雪、河上有浮冰，走過會留下腳印。','去河邊看看',()=>Harbor.wander(122,133,'河面會映出兩岸，沿著河走走看。')],
  ['sound','四季音樂','春夏秋冬、夜晚和祭典各有曲子，踩在木橋、沙灘和雪地的腳步聲也不同。','調整聲音',()=>Sound.open()],
  ['isle','海上小島','群島之間有 24 座可登岸的小島，每座都有一段故事和一個選擇。','開船出海',()=>Journey.sail(Math.max(0,arch.story.port))]
 ]
 const seen=()=>Controls.data.news===release
 function dismiss(){Controls.data.news=release;Controls.store();Harbor.update()}
 // A first visit has nothing to compare with, so only players with an earlier save see the notice.
 function boot(returning){if(!returning&&!seen()){Controls.data.news=release;Controls.store()}}
 const pictures={
  wardrobe(c2){Wardrobe.looks.slice(0,3).forEach(([,wear],i)=>stage(c2,()=>Wardrobe.figure(18+i*30,39,wear,0,0),!i))},
  water(c2){stage(c2,()=>{
   box(0,0,96,24,'#a5d487');box(0,24,96,20,'#37adbf');tree(20,22,8,2);cottage(62,23,['#8f3d2f','#d0593f','#f08a5c'])
   c.save();c.globalAlpha=.4;c.setTransform(1,0,0,-1,0,48);c.drawImage(c2,0,0,96,24,0,0,96,24);c.restore()
   for(let j=0;j<5;j++)box(8+j*18,29+j%3*4,8,1,'#d5fbf5')
  },true)},
  sound(c2){stage(c2,()=>{
   box(0,0,96,44,'#1f5c60');for(let j=0;j<5;j++)box(8,10+j*6,80,1,'#f3dca680')
   ;[[18,28],[36,22],[54,16],[72,22]].forEach(([a,b],i)=>{oval(a,b,4,3,'#ffd98a');box(a+3,b-13,1,13,'#ffd98a');if(i%2)box(a+4,b-13,4,2,'#ffd98a')})
  },true)},
  isle(c2){stage(c2,()=>{box(0,0,96,44,'#237ea0');for(let j=0;j<6;j++)box(6+j*16,8+j*13%34,9,1,'#a9f5ee');Isles.draw(box,oval,48,32,2,false)},true)}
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
