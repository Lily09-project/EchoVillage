// Pixel map. Coordinates are in the 480 × 270 logical world.
let c=document.querySelector('canvas').getContext('2d')
const {sin,cos,floor,abs}=Math
let seed=312
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function box(x,y,w,h,col){
 c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
function oval(x,y,w,h,col){
 for(let j=-h;j<=h;j++){
  let r=Math.round(w*Math.sqrt(1-j*j/h/h))
  box(x-r,y+j,2*r+1,1,col)
 }
}
function line(x,y,u,v,col,w=1){
 const n=Math.max(1,Math.ceil(Math.hypot(x-u,y-v)))
 for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,w,w,col)
}
const ink='#393451',wood='#884536',cream='#fff2ba'
function shadow(x,y,r){oval(x+2,y,r,Math.ceil(r/3),'#283f543d')}
function shore(x,y){
 return Math.hypot((x-239)/197,(y-131)/106)+sin(x*.063+y*.031)*.039+cos(y*.12-x*.042)*.043+sin(x*.19+y*.15)*.011
}
function terrain(season=0){
 seed=64
 const colors=['#2484a6','#299eb3','#3cb7be','#74d9ce','#e3ffdc','#ecaa69','#ffdc92','#fff0ae','#b7ce65','#94c65d']
 colors[9]=['#97ce74','#76c677','#e9b45f','#cee7ea'][season]
 for(let y=0;y<270;y++)for(let x=0;x<480;x++){
  let d=shore(x,y)
  let i=[1.31,1.19,1.1,1.05,1.024,1.002,.94,.9,.871].findIndex(t=>d>t)
  box(x,y,1,1,colors[i<0?9:i])
 }
 for(let i=0;i<3000;i++){
  let x=rand()*480,y=rand()*270,d=shore(x,y)
  if(d<.855){
   oval(x,y,1+floor(rand()*6),1+floor(rand()*2),[['#a4db72','#86c572'],['#84cc63','#63b26e'],['#f9c16e','#d9a257'],['#e5f7fb','#b9d8e5']][season][Number(rand()<.5)])
   if(rand()<.28)line(x,y,x-1,y-2,'#589956')
  }else if(d<1)box(x,y,2,1,'#edb671')
 }
 for(let [x,y,u,v] of [[75,142,231,136],[231,136,348,145],[345,145,356,88],[332,143,366,184],[150,138,145,81],[150,138,163,181],[231,136,237,72],[231,136,233,212]]){
  for(let i=0;i<=100;i++)oval(x+(u-x)*i/100+sin(i*.13),y+(v-y)*i/100+sin(i*.09),9+floor(rand()*3),7+floor(rand()*2),'#eaba73')
  line(x-6,y-6,u-6,v-6,'#ffd991',13)
 }
 for(let i=0;i<1400;i++){
  let x=rand()*480,y=rand()*270
  if(shore(x,y)<.82)box(x,y,1+rand()*2,1,rand()<.5?'#fff1a763':'#98724b36')
 }
 for(let x=25;x<96;x+=7){
  box(x,134,7,19,ink);box(x,132,6,18,wood)
  box(x,132,6,16,'#d88a51');box(x,132,2,16,'#ffbd71')
  box(x+3,134+rand()*7,1,5,'#ba6343')
 }
 for(let x=26;x<90;x+=21)for(let y of [132,151]){
  box(x,y-6,5,9,wood);box(x,y-6,5,2,cream)
 }
 for(let [x,y,n] of [[105,105,3],[168,98,4],[259,87,5],[283,183,4],[114,189,3],[319,112,2]]){
  for(let k=0;k<2;k++)box(x,y-7+k*4,n*10,3,wood)
  for(let i=0;i<=n;i++){box(x+i*10,y-10,4,12,wood);box(x+i*10,y-10,3,9,'#efab5f');box(x+i*10,y-10,4,2,cream)}
 }
 for(let i=0;i<160;i++){
  let x=rand()*480,y=rand()*270
  if(shore(x,y)<.68||shore(x,y)>.85)continue
  box(x,y,1,4,'#518443');box(x-1,y-1,3,2,['#fffddd','#ff8263','#ffd555'][i%3])
 }
}
function tree(x,y,r,type=0,sway=0){
 shadow(x,y,r)
 box(x-3,y-17,7,17,ink);box(x-2,y-17,4,16,wood);box(x-2,y-9,1,7,'#cd7544')
 let palette=type===3?['#24505a','#3f7b80','#a9d3da','#ffffff']:type===2?['#903b52','#bf5062','#f98990','#ffe0b1']:type?['#844046','#c25b39','#f58c39','#ffcc58']:['#245557','#25745b','#4f9e4e','#9ac945']
 for(let [a,b,z] of [[0,0,1],[-.62,-.22,.64],[.58,-.36,.66],[0,-.8,.78]]){
  let i=x+r*a+sway,j=y-r-7+r*b,h=Math.round(z*r)
  oval(i,j,h,h,palette[0]);oval(i-1,j-2,h-1,h-1,palette[1])
  oval(i-2,j-4,h-2,h-3,palette[2])
  for(let k=0;k<10;k++)oval(i-2+(rand()-.5)*h*1.2,j-h*.65+rand()*5-3,2,1,palette[3])
  if(type===3)oval(i-1,j-Math.round(h*.6),Math.max(2,h-3),2,palette[3])
 }
}
function cottage(x,y,color){
 shadow(x,y,33)
 box(x-25,y-30,51,31,ink);box(x-23,y-29,47,27,'#f6b369')
 box(x-23,y-20,47,16,'#ffdf99')
 for(let j of [-22,-6,5,21])box(x+j,y-24,2,23,wood)
 box(x-4,y-16,9,16,wood);box(x-3,y-14,6,14,'#a3573f');box(x+1,y-8,2,2,cream)
 for(let a of [-15,14]){
  box(x+a-5,y-17,11,11,ink);box(x+a-4,y-16,9,8,'#ffab49')
  box(x+a-4,y-16,9,4,cream);box(x+a,y-16,1,8,wood);box(x+a-6,y-7,13,2,wood)
 }
 box(x+13,y-50,8,16,wood);box(x+12,y-50,10,3,'#fdbe86')
 for(let j=0;j<24;j++){
  let w=19+floor(j*.57)
  box(x-w,y-46+j,2*w+1,3,ink)
  box(x-w+2,y-46+j,2*w-3,1,color[j%6===0?0:j%6===1?2:1])
  for(let z=-w+6;z<w-2;z+=8)box(x+z,y-46+j,1,1,color[0])
 }
 box(x-19,y-48,39,3,color[2])
 box(x-8,y,17,3,wood);box(x-8,y,17,1,cream)
}
function beacon(x,y){
 shadow(x,y,22)
 for(let j=0;j<43;j++){
  let w=9+floor(j/7)
  box(x-w,y-42+j,2*w+1,1,ink)
  box(x-w+1,y-42+j,2*w-1,1,j%24<12?'#fff2cd':'#ee5943')
  box(x+w-5,y-42+j,5,1,j%24<12?'#c09a92':'#ac3543')
 }
 box(x-5,y-13,10,14,ink);box(x-3,y-11,6,12,wood)
 box(x-3,y-33,6,7,ink);box(x-2,y-32,3,5,'#88dfdc')
 box(x-15,y-45,31,4,ink);box(x-10,y-58,21,14,ink)
 for(let j of [-8,-2,4])box(x+j,y-56,5,10,'#ffc452')
 for(let i=0;i<11;i++)box(x-i-2,y-68+i,5+i*2,1,i<8?'#df493b':ink)
 box(x,y-76,1,10,wood);box(x+1,y-76,9,5,'#ff6b45')
}
// Neighbours beyond the first three: coat, hair, skin and one thing people recognise them by.
const folk=[
 ['#3f8f6b','#6b3f2a','#f6c08d','scarf'],['#4c62a8','#2f2b45','#e8a978','cap'],['#d9a441','#33293a','#ffd2a3','bow'],
 ['#8a5a9c','#c98a3a','#ffcc93','bun'],['#2f7f94','#8b8f9c','#eab88a','glasses'],['#c4566e','#4a2f2a','#c98a5e','braid'],
 ['#6c7a3c','#a5552f','#ffcf9d','straw'],['#54607a','#e3d6bd','#f1bd8c','beard']
]
function person(x,y,i,step,time=0,dx=0,dy=1,act=null,run=false){
 if(i===3)return Wardrobe.figure(x,y,Wardrobe.current(),step,time,dx,dy,act,run)
 const own=i>3?folk[(i-4)%folk.length]:null
 const style=i===3?Home.look(arch.home.colors):own?{coat:own[0],hair:own[1],skin:own[2]}:null
 const coat=i===3&&arch.journey.coat?Journey.paint[arch.journey.coat]:i===3&&arch.reef.dress>=0?Reef.palette[arch.reef.dress%10]:style?.coat??['#ec6b49','#437fa7','#99539a','#128a83'][i],hair=style?.hair??['#9f4734','#494660','#753c32','#543341'][i]
 shadow(x,y,8)
 const side=dx&&!dy
 for(let k of [-1,1])if(side)box(x-1+k*step*3+(step?0:k),y-5,3,5,k<0?'#25213a':ink);else box(x+k*3-1,y-5,3,5+(step*k),ink)
 y-=abs(step)+Number(!step&&sin(time*2+i)>0.75)
 box(x-6,y-11,13,9,ink);box(x-5,y-11,11,7,coat)
 box(x-4,y-10,2,6,cream);box(x+4,y-7,2,3,'#ffbe85')
 box(x-7,y-20,15,11,ink);box(x-5,y-17,11,8,style?.skin??'#ffcc93')
 if(dy<0)box(x-5,y-17,11,8,hair)
 else if(side){box(x+(dx>0?-6:1),y-17,6,8,hair);box(x+(dx>0?3:-4),y-14,2,(time+i*.9)%4<.14?1:3,ink);box(x+(dx>0?7:-7),y-13,1,2,style?.skin??'#ffcc93')}
 else for(let k of [-3,2])box(x+k+dx*2,y-14,2,(time+i*.9)%4<.14?1:3,ink)
 box(x-6,y-20,13,4,hair);box(x-5,y-22,10,3,hair);box(x-6,y-18,2,6,hair)
 box(x-2,y-18,4,3,hair);box(x+5,y-19,2,6,hair)
 if(i===3){
  box(x-10,y-19,21,3,wood);box(x-9,y-19,19,2,'#ffdd78')
  box(x-6,y-24,13,5,'#ffb941');box(x-4,y-25,9,2,cream);box(x-6,y-21,13,2,'#e24a36')
  if(arch.journey.hat){
   const hat=['','#30566e','#b43945','#236b5b'][arch.journey.hat]
   box(x-10,y-19,21,3,hat);box(x-6,y-24,13,5,hat)
   if(arch.journey.hat===2)oval(x,y-25,3,2,cream)
   if(arch.journey.hat===3)box(x+4,y-26,3,5,'#faac5b')
  }
  box(x-6,y-10,11,2,style.bag)
 }
 if(i===1){box(x-7,y-21,15,4,'#eff5d5');box(x-4,y-24,9,4,'#eff5d5');box(x-6,y-18,13,2,ink)}
 if(i===0)box(x+4,y-21,4,4,cream)
 if(i===2)oval(x+4,y-22,4,4,hair)
 if(!own)return
 const mark=own[3]
 if(mark==='scarf'){box(x-6,y-10,13,3,'#f3dca6');box(x+3,y-8,3,6,'#f3dca6')}
 else if(mark==='cap'){box(x-6,y-23,13,4,'#24344f');box(x-4,y-25,9,3,'#24344f');if(dy>=0)box(x-7,y-19,15,1,'#f3dca6')}
 else if(mark==='bow'){box(x-8,y-24,5,4,'#d4523f');box(x-2,y-24,5,4,'#d4523f');box(x-4,y-23,3,2,'#ffb7a0')}
 else if(mark==='bun'){oval(x,y-25,4,4,ink);oval(x,y-25,3,3,hair)}
 else if(mark==='glasses'&&dy>=0){box(x-5,y-14,4,3,ink);box(x+1,y-14,4,3,ink);box(x-4,y-13,2,1,'#dff3f7');box(x+2,y-13,2,1,'#dff3f7')}
 else if(mark==='braid'){box(x+6,y-14,3,8,hair);box(x+6,y-7,3,2,'#f3dca6')}
 else if(mark==='straw'){box(x-9,y-20,19,2,'#d9a95a');box(x-5,y-24,11,5,'#efc877');box(x-5,y-21,11,1,'#8a4c38')}
 else if(mark==='beard'&&dy>=0){box(x-5,y-11,11,4,hair);box(x-3,y-8,7,2,hair)}
}
// Painted the first time the classic island is shown, so opening the harbour does not wait for it.
const background=document.createElement('canvas')
background.width=480;background.height=270
function improvements(s,t){
 if(s.built[0]){
  // Irrigation wheel and flower border
  box(153,195,39,5,'#396875');box(153,196,39,3,'#5aded2')
  for(let n=0;n<9;n++){
   const x=151+4*n,y=195-n%3
   box(x,y-3,1,4,'#368553')
   oval(x,y-3,1,1,['#f56f69',cream,'#ffb535'][n%3])
  }
  const x=188,y=186
  box(x-4,y,9,12,wood)
  for(let k=0;k<10;k++){
   const a=t*.85+k*Math.PI/5
   const u=x+cos(a)*10,v=y+sin(a)*10
   line(x,y,u,v,ink,2)
   line(u,v,x+cos(a+.63)*10,y+sin(a+.63)*10,wood,3)
   box(u,v,3,2,'#ffc071')
   box(155+(k*6+t*9)%35,197,2,1,cream)
  }
  oval(x,y,3,3,ink);oval(x,y,2,2,cream)
 }
 if(s.built[1]){
  const x=43,y=181+Math.round(sin(t*2))
  oval(x,y+6,22,3,'#17536a77')
  line(31,151,x-14,y,wood)
  for(let k=0;k<7;k++)box(x-21+k,y+k,42-k*2,1,[ink,'#ffbc65',wood,wood,'#9f4c37',ink,ink][k])
  box(x-2,y-27,2,27,ink)
  const sailColor=Home.look(arch.home.colors).sail
  for(let n=0;n<21;n++){
   let w=1+floor(n*.74)
   box(x-2-w,y-25+n,w,1,n>15?'#ec5d3c':sailColor)
   if(n>4)box(x+1,y-25+n,w-2,1,n>15?'#df6442':'#ffcc88')
  }
  box(x,y-27,8,4,'#ff6448')
 }
 if(s.built[2]){
  for(let x of [262,283])box(x,192,4,9,wood)
  for(let y of [181,199]){box(254,y,38,4,wood);box(255,y,36,2,'#f4ac5e')}
  box(252,185,42,11,ink);box(253,185,40,9,'#cb723d')
  box(268,185,10,11,cream)
  for(let x of [259,286]){oval(x,189,4,2,cream);oval(x,188,3,1,'#eb9137')}
  oval(273,188,2,3,'#399687');oval(273,183,3,2,'#ff7758')
 }
}
const steady=matchMedia('(prefers-reduced-motion: reduce)')
function coast(s,t,actor){
 const season=Letters.season(),weather=Letters.weather()
 if(arch.home.cat){
  const x=arch.following?actor.x-13:125+floor(sin(t*.45)*14),y=arch.following?actor.y+5:96
  oval(x,y+2,6,2,'#48303a66');oval(x,y-2,5,3,'#bd593b')
  box(x-4,y-8,2,4,ink);box(x+1,y-8,2,4,ink)
  box(x-4,y-6,7,6,'#ffb463');box(x-3,y-4,1,2,ink);box(x+1,y-4,1,2,ink)
  line(x+3,y-1,x+8,y-4+sin(t*4)*2,'#e97c38',2)
 }
 // First return extends the fishing pier with a small floating post office.
 if(!(arch.visited&2)){
  const y=113+Math.round(sin(t*2))
  oval(43,y+9,18,3,'#12426388')
  for(let j=0;j<6;j++)box(27+j,y+j,32-j*2,1,[ink,'#ffd272','#c25236',wood,wood,ink][j])
  box(42,y-23,2,23,wood)
  for(let k=0;k<18;k++)box(44,y-21+k,k*.68,1,k<13?cream:'#da4e3a')
  box(36,y-24,7,4,'#ec5848')
  box(33,y-8,9,7,ink);box(34,y-7,7,5,cream);box(36,y-5,3,2,'#d14337')
 }else{
  const y=115+Math.round(sin(t))
  for(let x=28;x<=56;x+=4)box(x,y+8,3,12,'#aa6541')
  box(32,y-6,20,17,ink);box(33,y-5,18,15,'#e76345')
  for(let j=0;j<6;j++)box(35-j,y-11+j,14+2*j,1,j%2?'#225863':'#387578')
  box(36,y-2,12,8,cream);line(36,y-2,42,y+2,wood);line(42,y+2,47,y-2,wood)
 }
 for(let k=0;k<12;k++)if(arch.projects&(1<<k)){
  const x=181+k*10
  box(x,210,1,9,wood);box(x,210,7,4,['#db4e34','#336ba7','#f2bf47'][k%3])
 }
 if(arch.stories[0]%4===3){
  const communal=arch.stories[0]===7
  box(128,184,11,9,wood);box(129,185,9,5,communal?'#7cb35e':'#cb4832');box(132,186,3,3,cream)
 }
 if(arch.policy[0]===0)box(60,128,7,4,cream)
 if(arch.policy[1]===1)for(let k=0;k<3;k++)oval(380+15*k,224+sin(t+k)*3,3,1,'#ffbe76')
 if(arch.policy[2]>=0){box(327,81,9,9,wood);box(328,82,7,6,cream);if(!arch.policy[2])box(329,84,5,1,ink)}
 if(season===1)box(0,0,480,270,'#ffb43d14')
 if(season===2)box(0,0,480,270,'#ca65252b')
 if(season===3)box(0,0,480,270,'#bedfff44')
 if(weather==='海霧')for(let i=0;i<6;i++)oval((i*107+t*4)%620-70,47+i*32,104,10,'#f7fcff39')
 for(let j=0;j<44;j++){
  const x=(97*j+t*(weather==='東風'?14:5))%480
  if(weather==='陣雨')line(x,(j*23+t*85)%270,x-2,(j*23+t*85)%270+5,'#d4f2ffac')
  else if(season!==1)box(x,(j*73+t*9)%270,2,season===3?2:1,['#ffcee4',cream,'#ffac37','#ffffff'][season])
 }
}
let groundSeason=-1
function paint(s,p,t,npcs){
 const season=Letters.season()
 if(season!==groundSeason){
  terrain(season);background.getContext('2d').drawImage(c.canvas,0,0);groundSeason=season
 }
 if(steady.matches)t=0
 c.drawImage(background,0,0);seed=76
 for(let i=0;i<420;i++){
  const x=(rand()*480+t*3)%480,y=rand()*270
  if(shore(x,y)>1.035&&(x>97||y<125||y>155))box(x,y,3+2*sin(t*2+i),1,sin(t+i)>.5?'#e4fff4':'#a0f8e87a')
 }
 for(let [x,y] of [[93,87],[114,74],[193,64],[211,62],[269,63],[310,70],[393,119],[409,144],[390,174],[99,176],[119,192],[197,211],[283,209],[312,201],[337,210]]){
  if((s.built[0]&&x===197)||(s.built[2]&&x===283))continue
  tree(x,y,11+x%5,season===0&&x%3!==1?2:season===2||x%4===1)
  if(season===3)oval(x,y-29,9,4,'#edf8ff')
 }
 cottage(145,88,['#a3363d','#e65a3b','#ff9960'])
 cottage(237,76,['#30536a','#327c86','#73c3aa'])
 beacon(352,87)
 // The two recovered objects stay in the village after returning home.
 if(s.mail.includes(0)){
  box(167,75,2,16,wood);box(159,73,18,13,ink);box(160,74,16,11,cream)
  box(166,75,4,9,'#dc5033');box(163,78,10,3,'#dc5033')
 }
 if(s.mail.includes(1)){
  for(const x of [319,335])box(x,80,3,18,wood)
  box(317,78,23,4,ink);box(319,78,19,2,'#df9e56')
  const swing=sin(t*3)*2
  oval(328+swing,88,5,6,'#bb652f')
  oval(327+swing,87,4,5,'#ffc652');box(320+swing,91,16,3,wood)
  box(321+swing,91,14,2,cream);box(327+swing,94,3,2,ink)
 }
 for(let i=0;i<7;i++){
  const h=(t*7+i*4)%26
  oval(161+h*.48,37-h,2+floor(h/8),2,'#ffffee77')
 }
 for(let i=0;i<4;i++){
  let a=t*.65+i*Math.PI/2
  line(237,45,237+cos(a)*27,45+sin(a)*27,wood,2)
  line(236+cos(a)*10,44+sin(a)*10,236+cos(a)*26,44+sin(a)*26,cream,4)
 }
 oval(237,45,4,4,wood);oval(237,45,2,2,cream)
 for(let k=0;k<2;k++)for(let j=0;j<5;j++){
  let x=136+j*10,y=170+k*10
  box(x,y,10,10,wood);box(x,y,9,8,'#bc7042');box(x+1,y+1,7,1,'#f3a45a')
  if(s.crop){
   let h=s.crop<s.day?10:3
   line(x+4,y+4,x+4,y+4-h,'#427e45',2)
   for(let q of [-1,1])line(x+4,y+3,x+4+q*3,y,'#8acd4a',2)
   if(h===10)oval(x+4,y-6,2,4,'#ffdb50')
  }
 }
 for(let i=0;i<5;i++){
  let x=352+i%3*8+floor(i/3)*4,y=185-floor(i/3)*7
  box(x,y-3,15,8,wood);oval(x,y,4,4,ink);oval(x,y,3,3,'#ffc066');box(x-1,y-1,3,2,wood)
 }
 // Strings of festival flags and lamps
 for(let x of [186,276]){
  box(x,105,2,21,wood);box(x-1,104,4,3,cream)
 }
 for(let i=0;i<=90;i++){
  let y=105+sin(i/90*Math.PI)*9
  box(186+i,y,1,1,wood)
  if(i%10===5)for(let k=0;k<4;k++)box(183+i+k,y+1+k,7-k*2,1,['#fe6650',cream,'#30999b'][floor(i/10)%3])
 }
 for(let i=0;i<3;i++)if(s.votes[i]>=0){
  let x=210+i*20
  box(x,113,1,6,wood);oval(x,120,4,5,s.votes[i]?'#ff8b46':'#62d6dd');box(x-1,117,3,6,cream)
 }
 // Village gardens mirror the state of the player's fields.
 for(let i=0;i<6;i++){
  const x=265+i%3*11,y=190+floor(i/3)*10
  const crop=arch.fields.plots[i]
  box(x,y,10,9,'#895238');box(x+1,y,8,7,'#c78951')
  if(crop){
   const h=s.day>crop[1]?7:3
   line(x+4,y+4,x+4,y+4-h,'#267154',2)
   oval(x+2,y+3-h,2,2,'#62ab46');oval(x+6,y+2-h,2,2,'#37814e')
   if(h>3)oval(x+4,y+3-h,2,2,['#f8754e','#ffce4e',cream][crop[0]%3])
  }
 }
 // Market awnings and lamps at dusk.
 for(let j=0;j<2;j++){
  const x=259+j*28,y=104
  shadow(x,y+12,13);box(x-11,y-6,22,18,wood);box(x-9,y-4,18,10,'#ffe8ab')
  for(let k=0;k<5;k++){
   box(x-12+k*5,y-8,5,8,k%2?cream:j?'#378889':'#dc5746')
   oval(x-10+k*5,y+4,2,2,['#e44d42','#ffb020','#82b84b'][k%3])
  }
 }
 for(let [x,y] of [[184,163],[264,164],[317,154],[124,119],[217,190]]){
  shadow(x,y,4);box(x-1,y-13,3,13,wood)
  box(x-3,y-16,7,8,ink);box(x-2,y-15,5,6,'#ffb731');box(x-1,y-14,3,4,cream)
  if(s.energy<3)oval(x,y-12,10,9,'#ffc93e49')
 }
 for(let j=0;j<3;j++){
  const x=64+j*13+sin(t*.57)*16,y=68+j*5+cos(t*.78+j)*3
  for(const dir of [-1,1])line(x,y,x+dir*4,y-2-sin(t*4+j)*2,cream)
 }
 for(let j=0;j<5;j++){
  const x=165+j*32,y=216+Math.round(sin(j*9)*4)
  if(j===2)continue
  box(x,y-6,2,7,wood);box(x-3,y-9,8,4,'#398050')
  for(let k=-1;k<=1;k++)oval(x+k*3,y-10+(k%2),2,2,j%2?'#ff9561':'#fff4af')
 }
 if(arch.village.built){
  for(let k=0;k<arch.village.built;k++){
   const x=177+k*9
   box(x,85,2,13,wood);box(x+2,85,6,5,['#e14d50','#5aa8b5','#ffcd54','#5b8c55'][k])
  }
 }
 improvements(s,t)
 coast(s,t,p)
 const people=npcs.map(([x,y,step],i)=>[x,y,i,step||0,t])
 people.push([p.x,p.y,3,p.move?Math.round(sin(t*(keys.has('shift')?31:21))):0,t])
 people.sort((a,b)=>a[1]-b[1]).forEach(a=>person(...a))
 let night=s.end>=0
 box(0,0,480,270,Almanac.light(s)[1])
 if(night){
  for(let i=0;i<42;i++){
   let x=rand()*480,y=(rand()*270+270-t*8%270)%270
   oval(x,y,8,8,'#ffc74822');box(x-2,y-3,5,6,'#ff9749');box(x-1,y-2,3,4,cream)
  }
  for(let r of [32,21,12,6])oval(352,36,r,r,'#ffe96a50')
  oval(352,36,5,5,cream)
 }
 for(let i=0;i<24;i++){
  let x=rand()*480+sin(t+i)*10,y=rand()*270+cos(t+i)*6
  if(sin(i+t*3)>.2)box(x,y,2,2,cream)
 }
}
