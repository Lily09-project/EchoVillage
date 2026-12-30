'use strict'
// The traveller's clothes. The save holds one worn outfit and up to six named sets, nothing else.
const Wardrobe=(()=>{
 const split=t=>t.split(' ')
 // Motifs are 5×5 pixel masks, shared by coordinated outfits.
 const motifs=[
  ['星芒',[4,4,31,4,4]],['海心',[10,31,31,14,4]],['菱晶',[4,10,17,10,4]],['錨紋',[4,14,4,21,14]],
  ['月牙',[14,24,24,25,14]],['浪花',[0,9,22,9,22]],['白帆',[4,6,23,31,14]],['雪松',[4,14,4,31,4]]
 ]
 const collection=(pieces,patterns=motifs)=>split(pieces).flatMap(piece=>patterns.map(([name])=>name+piece))
 const hats=split('郵差帽 不戴帽 草帽 貝雷帽 毛線帽 花環 船長帽 貓耳 兜帽 狐狸面具').concat(collection('禮帽 軟帽 漁夫帽 王冠 頭巾',motifs.slice(0,6)))
 const tops=split('郵差外套 水手服 吊帶褲 連身裙 針織毛衣 斗篷 羽織 雨衣').concat(collection('背心 長袍 短衫 禮服'))
 // Name, fringe depth from left to right, side length and finish.
 const styles=[
  ['眉上短髮','2222222',2],['斜瀏海','1234321',3],['海風短髮','1413121',2],
  ['小精靈','3210123',1],['耳下直髮','3333333',5],['學生頭','2233322',6],
  ['公主切','3222223',9],['月牙瀏海','4321234',7],['中分長髮','4310134',12],
  ['側分長髮','3443210',11],['羽毛剪','1312131',5],['碎浪','2321232',7,'wave'],
  ['泡泡捲','3232323',4,'wave'],['浪花長捲','4320123',11,'wave'],
  ['雲朵捲','2323232',9,'wave'],['魚尾捲','2100123',12,'wave'],
  ['雙丸子','2233322',3,'buns'],['兔耳髻','3210123',6,'buns'],
  ['花苞髻','3321233',2,'bun'],['芭蕾髻','3210123',1,'bun'],
  ['低雙辮','3333333',10,'braid'],['麻花長辮','3210123',13,'braid'],
  ['小麥辮','2123212',7,'braid'],['絲帶雙辮','1234321',11,'braid'],
  ['左側編髮','0123443',12,'left'],['右側編髮','3443210',12,'right'],
  ['左側短辮','2133210',7,'left'],['右側短辮','0123312',7,'right'],
  ['高雙尾','3222223',10,'tails'],['短雙尾','2223222',6,'tails'],
  ['風鈴雙尾','4310134',12,'tails'],['貓耳髻','1232321',4,'ears'],
  ['月夜貓耳','4210124',9,'ears'],['星砂長髮','3332333',13,'stars']
 ]
 const cuts=split('短髮 長髮 馬尾 雙辮 丸子頭 捲髮').concat(styles.map(s=>s[0]))
 const legwear=split('長褲 短褲 長裙 燈籠褲 條紋襪 綁腿').concat(collection('百褶裙 寬褲',motifs.slice(0,5)))
 const footwear=split('短靴 長靴 草鞋 木屐 帆布鞋 雨鞋 綁帶鞋 雪靴 皮涼鞋 芭蕾鞋 潛水蛙鞋 船夫鞋 釘鞋 登山靴 雲朵拖鞋 冰鞋')
 const extras=split('無配件 圍巾 眼鏡 領結 花束 手提燈 海鷗 貓尾巴').concat(collection('提袋 風車 旗幟 浮燈'))
 // The first eight are the coat colours of the earlier wardrobe, in the same order.
 const dyes=split('#1c887f #c54242 #2c559c #4c3b5a #e19f2d #ca6382 #75a44a #885340 #f4ead0 #3d404d #8fd0e8 #f2a48b #b9a3e3 #2f5d4a #cfd3dc #7a2036')
 const dyeNames=split('潮綠 朱紅 海藍 夜紫 琥珀 玫瑰 嫩葉 胡桃 米白 墨灰 冰藍 蜜桃 藤紫 松針 銀霧 酒紅')
 const locks=split('#543341 #c27338 #22223a #eee2bd #8a4b2c #e6b655 #b94a48 #5b7fa6 #7fa27a #d58bb0')
 const lockNames=split('栗棕 橘棕 墨黑 亞麻 紅棕 金黃 莓紅 霧藍 苔綠 櫻粉')
 const skins=split('#ffcc93 #e19967 #965d45 #693d37 #ffe0c2 #c98a5e')
 const skinNames=split('暖杏 蜜糖 可可 深栗 瓷白 麥色')
 // Order of one outfit: hat, hat dye, top, top dye, trim dye, hair, hair dye, skin, extra, extra dye, bag dye, legs, legs dye, shoes, shoes dye.
 // Outfits saved before there were trousers and shoes stop after the bag. They stay as they are and wear the plain ones.
 const limits=[hats.length,16,tops.length,16,16,cuts.length,locks.length,skins.length,extras.length,16,16,legwear.length,16,footwear.length,16],early=11,plain=[0,9,0,9]
 const slots=6
 const whole=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<max
 const custom=n=>typeof n==='string'&&/^#[0-9a-f]{6}$/.test(n)
 const legacy=w=>w[0]<10&&w[2]<8&&w[5]<6&&!custom(w[6])&&w[8]<8&&(w.length===early||w[11]<6&&w[13]<6)
 const fits=w=>Array.isArray(w)&&(w.length===limits.length||w.length===early)&&Array.from(w).every((n,i)=>whole(n,limits[i])||i===6&&custom(n))
 // Expand old eleven-field presets only in the preview, leaving the stored copy intact.
 const expand=wear=>wear.length===early?[...wear,...plain]:wear.slice()
 function encode(wear){
  if(!fits(wear))return null
  const w=expand(wear)
  if(legacy(w))return 'EV1-'+w.map(n=>n.toString(36)).join('')
  return 'EV2-'+w.map(n=>custom(n)?n:n.toString(36)).join('.')
 }
 function decode(code){
  if(typeof code!=='string'||code.length>43)return null
  const raw=code.toLowerCase()
  if(/^ev1-[0-9a-z]{15}$/.test(raw)){
   const w=Array.from(raw.slice(4),ch=>parseInt(ch,36))
   return fits(w)&&legacy(w)?w:null
  }
  if(!raw.startsWith('ev2-'))return null
  const w=raw.slice(4).split('.').map(n=>custom(n)?n:/^(?:[0-9a-z]|1[0-3])$/.test(n)?parseInt(n,36):NaN)
  return w.length===limits.length&&fits(w)&&encode(w).toLowerCase()===raw?w:null
 }
 const named=t=>typeof t==='string'&&/^[\p{L}\p{N}·]{1,8}$/u.test(t)
 const start=()=>({wear:null,sets:[]})
 const valid=d=>!!d&&typeof d==='object'&&Object.keys(d).length===2&&(d.wear===null||fits(d.wear))&&
  Array.isArray(d.sets)&&d.sets.length<=slots&&d.sets.every(r=>Array.isArray(r)&&r.length===2&&named(r[0])&&fits(r[1]))
 function apply(data,op,n){
  if(!valid(data))return null
  const d=structuredClone(data)
  if(op==='wear')d.wear=n
  else if(op==='keep')d.sets.push(n)
  else if(op==='drop'){
   if(!whole(n,d.sets.length))return null
   d.sets.splice(n,1)
  }else return null
  return valid(d)?structuredClone(d):null
 }
 // Ready-made looks, each complete with colours.
 const looks=[
  ['春日花農',[5,5,2,2,8,3,1,0,4,5,7,0,2,2,4]],['漁港水手',[6,2,1,2,8,0,2,1,6,8,1,3,8,4,1]],['雨天郵差',[8,4,7,4,3,0,0,0,5,4,7,0,9,5,4]],
  ['雪地旅人',[4,1,4,10,8,1,5,4,1,1,2,5,2,1,7]],['祭典之夜',[9,8,6,3,4,4,2,0,5,1,1,2,3,3,1]],['秋收麥田',[2,4,0,7,4,2,4,5,1,4,13,1,13,1,7]],
  ['讀書午後',[3,15,4,13,8,5,1,0,2,9,7,4,15,0,7]],['貓咪日和',[7,9,3,5,8,1,9,4,7,9,3,4,5,4,5]]
 ]
 // What the traveller already looks like, taken from the older coat, dye and hair settings.
 function current(){
  if(arch.wardrobe.wear)return expand(arch.wardrobe.wear)
  const [coat,hair,skin,bag]=arch.home.colors,old=arch.journey
  const top=old.coat||(arch.reef.dress>=0?[1,4,6,0,10,12,5,8,14,3][arch.reef.dress%10]:[0,1,3,4][coat])
  return [0,[4,2,1,13][old.hat],0,top,8,0,hair,skin,0,1,[1,4,0,12][bag],...plain]
 }
 const tint=()=>dyes[current()[3]]
 const shade=(hex,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('')

 // Feet at x,y. The proportions follow the other villagers, so the traveller still belongs among them.
 function stitch(x,y,index,color){
  motifs[index][1].forEach((bits,row)=>{
   for(let i=0;i<5;i++)if(bits&(16>>i))box(x+i-2,y+row-2,1,1,color)
  })
 }
 function textile(x,y,id,cloth,trim,dark){
  const shape=Math.floor(id/8)
  if(shape===0){
   for(const k of [-1,1])box(x+k*4-1,y-9,3,5,dark)
   box(x-5,y-4,11,1,trim)
  }else if(shape===1){
   box(x-7,y-8,15,9,ink);box(x-6,y-8,13,8,cloth)
   for(const k of [-5,5])box(x+k,y-8,1,8,trim)
  }else if(shape===2){
   for(const k of [-8,6]){box(x+k,y-10,3,4,cloth);box(x+k,y-7,3,1,trim)}
   box(x-5,y-4,11,1,dark)
  }else{
   for(let i=0;i<5;i++)box(x-5-i,y-5+i,11+i*2,1,i===4?trim:cloth)
   for(const k of [-6,6])box(x+k,y-4,1,3,dark)
  }
  stitch(x,y-6,id%8,trim===cloth?cream:trim)
 }
 function accessory(x,y,id,gear,time,dx){
  const shape=Math.floor(id/8),f=dx<0?-1:1,a=x+f*11
  let b=y-5
  if(shape===0){
   box(a-2,b-6,5,4,ink);box(a-1,b-5,3,3,cream)
   box(a-4,b-3,9,8,ink);box(a-3,b-3,7,7,gear)
  }else if(shape===1){
   b=y-14
   box(a,b,1,11,wood)
   for(let j=0;j<4;j++){
    const t=j*Math.PI/2+time*3
    box(a+Math.round(4*cos(t))-1,b+Math.round(4*sin(t))-1,3,3,j%2?trimColor(gear):gear)
   }
   oval(a,b,3,3,gear)
  }else if(shape===2){
   b=y-17
   box(a-f*4,b-4,1,17,wood)
   box(a-3,b-3,7,7,gear);box(a+f*4,b-3,1,6,shade(gear,.7))
  }else{
   b=y-15+Math.round(sin(time*3))
   oval(a,b,7,7,'#ffda8133');oval(a,b,4,5,gear)
   for(const k of [-5,5])box(a-2,b+k,5,1,ink)
   box(a,b+6,1,3,'#ffcf58')
  }
  stitch(a,b,id%8,trimColor(gear))
 }
 const trimColor=col=>[4,8,10,11,12,14].includes(dyes.indexOf(col))?ink:cream
 function figure(x,y,w,step=0,time=0,dx=0,dy=1,act=null,run=false){
  const [hat,hatDye,top,topDye,trimDye,cut,hairDye,skinTone,extra,extraDye,bagDye,legs,legDye,shoes,shoeDye]=w
  // Raised hands would cover a profile, so those poses turn a little towards the viewer.
  if(act&&dx&&!dy&&['show','cheer','joy','startle','stretch','wave','dance'].includes(act.name))dy=1
  const cloth=dyes[topDye],dark=shade(cloth,.74),trim=dyes[trimDye],hair=locks[hairDye]??hairDye,shine=shade(hair,1.28)
  const skin=skins[skinTone],cap=dyes[hatDye],capDark=shade(cap,.72),gear=dyes[extraDye],away=dy<0
  // Facing sideways shows a profile, and the four diagonals sit between it and the front or back view.
  const side=dx!==0&&!dy,slant=dx!==0&&dy!==0,f=dx||1,now=act?Motion.pose(act.name,act.t,time):null
  const blink=(time+2.7)%4<.14||now?.eyes==='shut',look=now?.glance??dx
  if(act?.name!=='ride')shadow(x,y,8)
  const boots=top===7&&shoes===undefined?'#d9b23c':ink
  // One leg from hip to sole, with its foot at v. The far one of a profile is darker.
  const leg=(u,v,h,far,wide)=>{
   const col=far?shade(dyes[legDye],.66):dyes[legDye],flesh=far?shade(skin,.8):skin,sole=far?shade(dyes[shoeDye],.66):dyes[shoeDye],toe=wide?(f>0?0:-1):0,long=wide?4:3
   if(legs===1){box(u,v-h,3,2,col);box(u,v-h+2,3,h-2,flesh)}
   else if(legs===2)box(u,v-h,3,h,flesh)
   else if(legs===3){box(u,v-h,3,h,col);box(u-1,v-4,5,2,col);box(u,v-2,3,1,trim)}
   else if(legs===4)for(let j=0;j<h;j++)box(u,v-h+j,3,1,j%2?'#fff6e0':col)
   else{box(u,v-h,3,h,col);if(legs===5)for(let j=1;j<h;j+=2)box(u,v-h+j,3,1,shade(dyes[legDye],1.5))}
   if(shoes>=6){
    const t=u+toe,pale=trimColor(sole)
    box(t,v-2,long,2,sole)
    switch(shoes){
     case 6:box(u,v-4,3,2,sole);box(u+1,v-4,1,3,pale);break
     case 7:box(u-1,v-4,5,4,sole);box(u-1,v-4,5,1,cream);break
     case 8:box(u,v-2,3,1,flesh);box(u+1,v-2,1,1,wood);break
     case 9:box(u-1,v-3,2,1,pale);box(u+2,v-3,2,1,pale);break
     case 10:box(t-2,v-1,long+4,1,sole);box(t-1,v-2,long+2,1,dark);break
     case 11:box(t-1,v-1,long+2,1,wood);box(u+1,v-2,1,1,cream);break
     case 12:box(t,v-1,long,1,ink);box(u,v-1,1,1,cream);box(u+2,v-1,1,1,cream);break
     case 13:box(u,v-4,3,2,sole);box(u,v-3,3,1,'#df9d56');box(t,v-1,long,1,ink);break
     case 14:oval(u+1,v-2,2,1,cream);box(u+1,v-2,1,1,sole);break
     case 15:box(t-1,v-1,long+2,1,'#b6e3f5');box(t-1,v-2,1,1,cream);break
    }
   }else if(shoes===1){box(u,v-3,3,2,sole);box(u+toe,v-1,long,1,shade(sole,.7))}
   else if(shoes===2){box(u+toe,v-1,long,1,'#d8b060');box(u+1,v-2,1,1,sole)}
   else if(shoes===3){box(u+toe,v-2,long,1,'#c98a55');box(u,v-1,1,1,ink);box(u+2,v-1,1,1,ink);box(u+1,v-3,1,1,sole)}
   else if(shoes===4){box(u+toe,v-2,long,1,sole);box(u+toe,v-1,long,1,'#fffaf0')}
   else if(shoes===5){box(u,v-4,3,3,sole);box(u,v-4,1,2,shade(sole,1.4));box(u+toe,v-1,long,1,sole)}
   else box(u+toe,v-2,long,2,sole)
  }
  if(extra===7){
   const s=Math.round(sin(time*3)*2)
   box(x+(dx>0?-10:6),y-7,5,3,ink);box(x+(dx>0?-9:6),y-6,3,1,gear)
   box(x+(dx>0?-12:10)+s*.5,y-13,3,8,ink);box(x+(dx>0?-11:11)+s*.5,y-12,1,6,gear)
  }
  if(now?.sit&&legs!==undefined)for(const k of [0,1]){box(x-2+f*(3+k*3),y-3+k,6,3,legs===2||legs===1?skin:dyes[legDye]);box(x-1+f*(7+k*2),y-4+k,3,4,dyes[shoeDye])}
  else if(now?.sit)for(const k of [0,1]){box(x-2+f*(3+k*3),y-3+k,6,3,ink);box(x-1+f*(7+k*2),y-4+k,3,4,boots)}
  else if(side){
   // Legs scissor past each other in profile, wider at a run.
   const reach=step*(run?5:3)
   for(const [k,far] of [[-1,true],[1,false]]){
    const a=x-1+k*reach*f+(step?0:k),up=run&&k*step<0?2:0
    if(legs!==undefined){leg(a,y-up,7,far,true);continue}
    if(top===2)box(a,y-6,3,4,far?shade(dark,.8):dark)
    box(a,y-(top===2?3:5)-up,3,top===2?3:5,far?ink:boots===ink?'#4a4465':boots);box(a+(f>0?2:-1),y-1-up,2,1,far?ink:boots)
   }
  }else for(const k of [-1,1]){
   const move=now?.kick?(k===now.kick?-2:0):step*k*(run?1.6:1),push=slant?step*k*f*(run?3:2):0
   if(legs!==undefined){leg(x+k*3-1+push,y+move,7+move,false,false);continue}
   if(top===2)box(x+k*3-1+push*.5,y-5,3,3+move,dark)
   box(x+k*3-1+push,y-(top===2?3:5),3,(top===2?3:5)+move,top===2?wood:boots)
  }
  y-=(now?0:abs(step)*(run?2:1)+Number(!step&&sin(time*2+3)>.75))-(now?.bob??0)
  if(run&&step)x+=dx*2
  if(!now&&!step&&time>0&&sin(time*2+3)<-.92)y+=1
  if(!now&&step&&!run)x+=dx*abs(step)
  // Standing on real legs lifts everything above them.
  if(legs!==undefined)y-=2
  if(legs===2&&!now?.sit){const sway=Math.round(sin(time*2)*.6+step);for(let j=0;j<5;j++)box(x-5-(j>>1)+(j>1?sway:0),y-4+j,11+(j>>1)*2,1,j===4?trim:dyes[legDye]);for(const k of [-3,0,3])box(x+k,y-2,1,2,shade(dyes[legDye],.75))}
  const swings=()=>{
   if(!now?.arms)return
   const reach=5,spread=!side&&(!now.tool||now.tool==='item')
   now.arms.forEach((a,k)=>{
    // Empty hands open outwards and reach past the face when raised.
    const far=a<-.7&&(!now.tool||now.tool==='item')?9:reach,way=spread?(k?1:-1):f
    const u=x+(side?f*2:k?5:-4),v=y-9,p=u+(spread?Math.max(.35,abs(cos(a))):cos(a))*far*way,q=v+sin(a)*far
    line(u-1,v-1,p-1,q-1,ink,4);line(u,v,p,q,k?dark:cloth,2);box(p,q,2,2,skin)
   })
   const a=now.arms[0],hx=x+f*4+cos(a)*reach*f,hy=y-9+sin(a)*reach
   if(now.tool==='item')Motion.held(act.item,x,y-33,f)
   else if(now.tool){
    const tip=Motion.tool(now.tool,hx,hy,a,f,now)
    if(tip&&act.line){const [lx,ly]=act.line,bobbing=sin(time*3)*1.2;line(tip[0],tip[1],lx,ly+bobbing,'#fff8e0b0');box(lx-1,ly-1+bobbing,3,3,'#e2495f');box(lx-1,ly-1+bobbing,3,1,'#ffffff')}
   }
  }
  if(away)swings()
  // Long hair falls behind the shoulders, or over them when the back is turned.
  const mane=()=>{
   if(cut===1){box(x-7,y-16,15,12,ink);box(x-6,y-16,13,11,hair);box(x-4,y-15,1,9,shine)}
   if(cut===2){const a=dx>0?-11:7;box(x+a,y-17,5,11,ink);box(x+a+1,y-16,3,9,hair);box(x+a+1,y-16,3,1,trim)}
  }
  if(!away)mane()
  if(top===5){box(x-8,y-11,17,10,ink);box(x-7,y-11,15,9,cloth);box(x-7,y-3,15,1,trim);box(x+(dx<0?-5:4),y-9,1,6,dark)}
  else if(top===3){
   box(x-6,y-11,13,7,ink);box(x-8,y-6,17,6,ink)
   box(x-5,y-11,11,6,cloth);box(x-7,y-5,15,4,cloth);box(x-7,y-2,15,1,trim);for(const k of [-4,0,4])box(x+k,y-5,1,3,dark)
  }else if(top===6||top===7){
   box(x-7,y-11,15,11,ink);box(x-6,y-11,13,9,cloth);box(x+4,y-9,3,7,dark)
   if(top===6){if(!away){box(x-1,y-11,1,9,trim);box(x+1,y-11,1,9,trim)}box(x-6,y-6,2,2,trim);box(x+4,y-6,2,2,trim)}
   else if(!away){box(x,y-11,1,9,dark);for(const j of [-9,-6])box(x+1,y+j,1,1,trim)}
  }else{
   box(x-6,y-11,13,9,ink);box(x-5,y-11,11,7,cloth);box(x+4,y-9,2,5,dark)
   if(top===0&&!away)box(x-4,y-10,2,6,trim)
   if(top===1){box(x-5,y-11,11,2,trim);box(x-5,y-7,11,1,trim);if(!away)box(x-1,y-9,3,3,'#d9483b')}
   if(top===2){box(x-5,y-11,11,3,trim);for(const k of [-3,3])box(x+k,y-11,1,4,cloth);if(!away)box(x-1,y-7,3,2,dark)}
   if(top===4){box(x-5,y-11,11,1,trim);for(const j of [-8,-6])for(let k=-4;k<6;k+=3)box(x+k,y+j,1,1,trim);box(x-5,y-4,11,1,dark)}
  }
  if(legs>=6&&!now?.sit&&top!==3){
   const fabric=dyes[legDye],thread=trimColor(fabric)
   if(legs<11){
    for(let j=0;j<5;j++)box(x-6-(j>>1),y-4+j,13+2*(j>>1),1,fabric)
    for(const k of [-6,-4,4,6])box(x+k,y-3,1,4,shade(fabric,.72))
   }else{
    for(const k of [-6,1])box(x+k,y-5,6,6,fabric)
   }
   stitch(x+(legs<11?0:-3),y-2,(legs-6)%5,thread)
  }
  if(top>=8)textile(x,y,top-8,cloth,trim,dark)
  // One swinging hand on each side.
  if(!now?.arms){
   if(side){const a=x-1-step*(run?5:3)*f;line(x-1,y-9,a,y-5-(run?2:0),ink,4);line(x,y-9,a+1,y-5-(run?2:0),dark,2);box(a+1,y-4-(run?2:0),2,2,skin)}
   else{box(x-7,y-7+step*(run?2:.5),2,3,skin);box(x+6,y-7-step*(run?2:.5),2,3,skin)}
  }
  if(top!==5){box(x-6,y-10,1,1,dyes[bagDye]);box(x-(dx>0?9:-5),y-6,5,5,ink);box(x-(dx>0?8:-6),y-5,3,3,dyes[bagDye]);if(!away)for(let j=0;j<5;j++)box(x-4+j*2,y-10+j,2,1,dyes[bagDye])}
  box(x-7,y-20,15,11,ink);box(x-5,y-17,11,8,skin)
  if(away){box(x-6,y-18,13,9,hair);if(slant){box(x+(dx>0?3:-5),y-15,3,5,skin);box(x+(dx>0?5:-5),y-14,1,2,ink)}}
  else{
   const eyes=side?[dx>0?3:-4]:slant?[dx>0?0:-4,dx>0?4:-0]:[-3+look*2,2+look*2]
   if(side){box(x+(dx>0?-6:1),y-17,6,8,hair);box(x+(dx>0?-1:0),y-13,2,3,shade(skin,.86));box(x+(dx>0?7:-7),y-13,1,2,skin)}
   if(slant)box(x+(dx>0?-6:5),y-17,2,7,hair)
   for(const k of eyes){
    if(now?.eyes==='happy'){box(x+k-1,y-13,1,1,ink);box(x+k,y-14,2,1,ink);box(x+k+2,y-13,1,1,ink)}
    else if(now?.eyes==='wide'){box(x+k-1,y-15,4,4,ink);box(x+k,y-14,2,2,'#ffffff')}
    else{box(x+k,y-(blink||now?.eyes==='down'?12:14),2,blink||now?.eyes==='down'?1:3,ink);if(!blink&&!now?.eyes)box(x+k,y-14,1,1,'#ffffff')}
   }
   for(const k of side?[dx>0?2:-3]:[-5+dx,4+dx])box(x+k,y-11,2,1,'#f08d7a90')
   if(!side&&!away)for(const cheek of [-4,4])box(x+cheek-1,y-11,2,1,'#d65b504d')
   if(now?.eyes==='happy')box(x+(side?dx*4:dx)-1,y-11,3,1,'#a8433a')
  }
  // Hair on top of the head.
  if(cut>=6)styleHair(styles[cut-6],x,y,hair,shine,trim,away,dx,step)
  else if(cut===5){
   for(const [a,b,r] of [[-6,-18,3],[-3,-21,3],[1,-22,3],[5,-20,3],[7,-16,2],[-7,-14,2]])oval(x+a,y+b,r,r,hair)
   box(x-2,y-23,2,1,shine)
  }else{
   box(x-6,y-20,13,4,hair);box(x-5,y-22,10,3,hair);box(x-6,y-18,2,6,hair)
   if(!away)box(x-2,y-18,4,3,hair)
   box(x+5,y-19,2,6,hair);box(x-3,y-21,4,1,shine)
  }
  if(away)mane()
  if(cut===3)for(const k of [-8,6]){box(x+k,y-14,3,8,hair);box(x+k,y-7,3,1,trim);box(x+k+1,y-13,1,5,shine)}
  if(cut===4&&(hat===1||hat===5||hat===7||hat===9)){oval(x,y-25,4,4,ink);oval(x,y-25,3,3,hair);box(x-1,y-27,2,1,shine)}
  headwear(x,y,hat,cap,capDark,trim,dx,away)
  if(extra===1){box(x-6,y-11,13,3,gear);box(x-6,y-9,13,1,shade(gear,.75));const s=Math.round(sin(time*4));box(x+3,y-8,3,6+s,gear);box(x+3,y-3+s,3,1,trim)}
  if(extra===2&&!away){for(const k of [-4,1]){box(x+k+dx*2,y-15,4,1,gear);box(x+k+dx*2,y-11,4,1,gear);box(x+k-1+dx*2,y-14,1,3,gear);box(x+k+4+dx*2,y-14,1,3,gear)}}
  if(extra===3&&!away){box(x-4,y-11,3,4,gear);box(x+2,y-11,3,4,gear);box(x-1,y-10,3,2,shade(gear,.7))}
  if(extra===4){const a=x+(dx<0?-10:8);box(a,y-8,2,6,'#3f8a5c');for(const [u,v,k] of [[-2,-11,0],[2,-11,1],[0,-14,2]]){oval(a+u,y+v,2,2,[gear,cream,shade(gear,1.25)][k]);box(a+u,y+v,1,1,'#ffd15a')}}
  if(extra===5){const a=x+(dx<0?-10:9),s=Math.round(sin(time*3));oval(a+s,y-2,8,8,'#ffd98a22');box(a,y-9,1,4,ink);box(a-2+s,y-6,5,7,ink);box(a-1+s,y-5,3,5,gear);box(a+s,y-4,1,3,'#fff3b8')}
  if(extra===6){const a=x+(dx>0?-8:8),j=Math.round(sin(time*5)>.8);oval(a,y-15-j,4,3,ink);oval(a,y-15-j,3,2,'#ffffff');box(a-2,y-15-j,4,1,gear);box(a+(dx<0?-4:3),y-17-j,2,1,'#f2a13b');box(a+(dx<0?-2:1),y-18-j,1,1,ink)}
  if(extra>=8)accessory(x,y,extra-8,gear,time,dx)
  if(!away)swings()
  if(now?.sleep){const k=(time*.7)%1;c.globalAlpha=1-k;Motion.bubble(x+10,y-20-k*4,'zzz');c.globalAlpha=1}
 }
 function headwear(x,y,hat,cap,dark,trim,dx,away){
  if(hat>=10){
   const id=hat-10,shape=Math.floor(id/6)
   if(shape===0){box(x-6,y-28,13,9,cap);box(x-10,y-20,21,2,dark)}
   if(shape===1){oval(x+1,y-23,9,4,cap);box(x-7,y-21,15,2,dark)}
   if(shape===2){box(x-7,y-26,15,6,cap);oval(x,y-20,11,2,dark)}
   if(shape===3){
    box(x-7,y-24,15,5,cap)
    for(const k of [-6,0,6]){box(x+k-1,y-27,3,4,cap);box(x+k,y-28,1,1,cream)}
   }
   if(shape===4){box(x-8,y-24,17,5,cap);box(x+6,y-21,3,8,dark);box(x+9,y-20,2,5,cap)}
   stitch(x,y-22,id%6,cap===trim?trimColor(cap):trim)
   return
  }
  if(hat===0||hat===6){
   if(hat===0){box(x-10,y-19,21,3,ink);box(x-9,y-19,19,2,cap);box(x-6,y-24,13,5,cap);box(x-4,y-25,9,1,trim);box(x-6,y-21,13,2,dark)}
   else{box(x-8,y-25,17,5,ink);box(x-7,y-25,15,4,'#fbf6e6');box(x-6,y-21,13,3,cap);if(!away){box(x-6,y-18,13,1,ink);box(x-1,y-23,3,3,'#f0bd4a')}}
  }
  if(hat===2){oval(x,y-19,12,2,ink);oval(x,y-20,11,2,'#e9bf6b');box(x-6,y-25,13,5,'#f3d08a');box(x-6,y-22,13,2,cap);for(let j=-9;j<10;j+=4)box(x+j,y-19,2,1,'#c78f41')}
  if(hat===3){oval(x+(dx>0?-2:2),y-22,9,3,ink);oval(x+(dx>0?-2:2),y-23,8,3,cap);box(x-6,y-20,13,1,dark);box(x+(dx>0?-2:2),y-27,1,2,dark)}
  if(hat===4){box(x-7,y-24,15,6,ink);box(x-6,y-25,13,5,cap);box(x-6,y-20,13,2,trim);for(let j=-5;j<6;j+=3)box(x+j,y-24,1,3,dark);oval(x,y-27,3,2,trim)}
  if(hat===5){for(let j=-6;j<=6;j+=3){oval(x+j,y-20-(abs(j)<5?1:0),2,2,['#5fa56a',cap,'#ffffff',cap,'#5fa56a'][(j+6)/3]);if(j%6)box(x+j,y-21,1,1,'#ffd15a')}}
  if(hat===7)for(const k of [-1,1]){for(let j=0;j<5;j++)box(x+k*5-(4-j)/2,y-27+j,Math.max(1,j+1),1,j?cap:ink);if(!away)box(x+k*5-1,y-24,2,2,'#f7a7a9')}
  if(hat===8){box(x-8,y-22,3,13,ink);box(x+6,y-22,3,13,ink);box(x-7,y-24,15,5,ink);box(x-6,y-24,13,4,cap);box(x-7,y-21,2,12,cap);box(x+6,y-21,2,12,cap);if(away)box(x-6,y-21,13,12,cap);box(x-6,y-24,13,1,trim)}
  if(hat===9){const a=x+(dx<0?-4:4);box(a-4,y-25,9,8,ink);box(a-3,y-24,7,6,'#fffaf0');box(a-3,y-26,2,2,cap);box(a+2,y-26,2,2,cap);box(a-2,y-22,2,1,ink);box(a+1,y-22,2,1,ink);box(a,y-20,1,1,ink);box(a-3,y-20,1,1,cap);box(a+3,y-20,1,1,cap)}
 }
 function styleHair([,bangs,length,kind],x,y,hair,shine,trim,away,dx,step){
  const shadow=shade(hair,.68)
  box(x-6,y-20,13,4,hair);box(x-5,y-22,11,2,hair);box(x-3,y-23,7,1,hair)
  box(x-3,y-22,4,1,shine)
  for(let i=0;i<7;i++)box(x-6+i*2,y-17,i===6?1:2,Number(bangs[i]),hair)
  if(away&&!['tails','braid','left','right'].includes(kind))box(x-5,y-17,11,length,hair)
  for(const sign of [-1,1]){
   const u=x+sign*6
   const plait=kind==='braid'||(kind==='left'&&sign<0)||(kind==='right'&&sign>0)
   const drop=plait||['left','right','tails'].includes(kind)?4:length
   box(u-1,y-18,3,drop+1,hair);box(u+sign,y-17,1,drop,shadow)
   box(u,y-18,1,Math.min(drop,3),shine)
   if(kind==='wave')for(let j=0;j<length;j+=3){
    const a=u+sign*(j%2+1)
    oval(a,y-17+j,2,2,hair);box(a,y-18+j,1,1,shine)
   }
   if(kind==='buns'||kind==='bun'&&sign===1){
    const a=kind==='bun'?x:u
    oval(a,y-23,4,4,shadow);oval(a,y-24,3,3,hair);box(a-1,y-26,2,1,shine);box(a-2,y-21,5,1,trim)
   }
   if(kind==='ears')for(let j=0;j<5;j++)box(u-sign*2-Math.floor(j/2),y-26+j,j+1,1,j===3?trim:hair)
   if(plait||kind==='tails'){
    const tail=kind==='tails',v=y-(tail?19:14)
    for(let j=0;j<length;j+=2){
     const a=u+sign*(tail?3:1+j%4/2)+Math.round(step*j/length)-dx
     if(tail){box(a-1,v+j,3,2,hair);box(a+sign*2,v+j,1,1,shadow)}
     else oval(a,v+j,1,1,hair)
     box(a,v+j,1,1,shine)
     if(j+2>=length)box(a-1,v+j,3,1,trim)
    }
    box(u+(sign<0?-3:0),v-1,4,2,trim)
   }
   if(kind==='stars')for(const j of [0,6]){
    box(u-1,y-15+j,3,1,trim);box(u,y-16+j,1,3,cream)
   }
  }
 }
 // Borrow the shared brush for one small picture.
 function portrait(canvas,wear,{x,y,step=0,time=0,dx=0,dy=1,scene=false}){
  const g=canvas.getContext('2d'),old=c
  try{
   c=g;g.clearRect(0,0,canvas.width,canvas.height)
   if(scene)room(canvas.width,canvas.height,time)
   figure(x,y,wear,step,time,dx,dy)
  }finally{c=old}
 }
 function room(w,h,time){
  box(0,0,w,h,'#e9d2a4');for(let j=0;j<w;j+=8)box(j,0,1,h-16,'#dcc08c')
  box(0,h-16,w,16,'#a9683f');for(let j=0;j<w;j+=12)box(j,h-16,1,16,'#8d5433');box(0,h-17,w,2,'#6d3f2c')
  box(5,7,17,17,'#6d3f2c');box(6,8,15,15,'#8fd3e6');box(6,17,15,6,'#3d9db3');box(8+(time*2)%8,11,4,1,'#ffffff');box(13,8,1,15,'#6d3f2c')
  box(w-20,5,14,h-21,'#6d3f2c');box(w-18,7,10,h-25,'#d3eef0');box(w-16,9,2,h-31,'#ffffff')
  oval(w/2,h-8,19,5,'#b4472d');oval(w/2,h-8,16,4,'#d9764f')
 }

 const tabs=[['套裝'],['帽子',0,1,hats],['上衣',2,3,tops],['下身',11,12,legwear],['鞋子',13,14,footwear],['髮型',5,6,cuts],['配件',8,9,extras],['膚色',7,null,skinNames],['滾邊與郵袋'],['穿搭碼']]
 let tab=0
 function commit(op,n){
  const old=arch.wardrobe,next=apply(old,op,n)
  if(!next)return false
  arch.wardrobe=next
  if(commitVoyage())return true
  arch.wardrobe=old;refresh();return false
 }
 function open(){
  document.querySelector('#wardrobe')?.close()
  const dlg=document.createElement('dialog'),still=matchMedia('(prefers-reduced-motion:reduce)')
  let draft=current(),turn=0,walking=false,raf=0,naming=false
  dlg.id='wardrobe';dlg.setAttribute('aria-label','試衣間')
  dlg.innerHTML='<div class="mirror"><canvas width="68" height="54" role="img" aria-label="試穿預覽"></canvas><div class="row"><button data-act="turn">轉身</button><button data-act="walk" aria-pressed="false">走走看</button><button data-act="mix">隨機搭配</button></div><output role="status"></output></div>'+
   '<div class="rack"><header><strong>試衣間</strong><button data-act="close" aria-label="離開試衣間">✕</button></header><div class="tabs" role="toolbar" aria-label="分類"></div><div class="goods"></div><div class="row end"><button data-act="keep">存成套裝</button><button data-act="undo">還原</button><button class="main" data-act="wear">穿上</button></div></div>'
  const big=dlg.querySelector('canvas'),note=dlg.querySelector('output'),goods=dlg.querySelector('.goods'),bar=dlg.querySelector('.tabs')
  const say=t=>note.textContent=t
  const worn=()=>String(draft)===String(current())
  const summary=()=>say(cuts[draft[5]]+' · '+hats[draft[0]]+' · '+tops[draft[2]]+' · '+legwear[draft[11]]+' · '+footwear[draft[13]]+(draft[8]?' · '+extras[draft[8]]:'')+(worn()?'':'　尚未穿上'))
  tabs.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>{tab=i;fill();b.scrollIntoView({block:'nearest',inline:'nearest'})};bar.append(b)})
  function choose(i,n){draft[i]=n;fill(true);summary()}
  function tile(label,wear,on,fn){
   const b=document.createElement('button'),pic=document.createElement('canvas'),name=document.createElement('span')
   pic.width=36;pic.height=34;portrait(pic,wear,{x:18,y:31});name.textContent=label
   b.className='tile';b.setAttribute('aria-pressed',on);b.append(pic,name);b.onclick=fn
   return b
  }
  function swatches(label,i,colors,labels){
   const box=document.createElement('div'),title=document.createElement('p'),line=document.createElement('div')
   title.textContent=label+'　'+(labels[draft[i]]??draft[i]);line.className='dyes'
   colors.forEach((col,n)=>{
    const b=document.createElement('button')
    b.style.setProperty('--dye',col);b.setAttribute('aria-label',label+' '+labels[n]);b.setAttribute('aria-pressed',draft[i]===n)
    b.onclick=()=>choose(i,n);line.append(b)
   })
   if(i===6){
    const pick=document.createElement('input')
    pick.type='color';pick.value=locks[draft[i]]??draft[i]
    pick.setAttribute('aria-label','自選髮色')
    pick.onchange=()=>choose(i,pick.value)
    line.append(pick)
   }
   box.append(title,line);return box
  }
  // Rebuilding keeps the scroll position and the focused choice.
  function fill(same=false){
   const top=goods.scrollTop,at=[...goods.querySelectorAll('button')].indexOf(document.activeElement)
   goods.replaceChildren()
   ;[...bar.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===tab))
   const grid=document.createElement('div');grid.className='grid'
   if(tab===0){
    looks.forEach(([name,wear])=>grid.append(tile(name,wear,String(wear)===String(draft),()=>{draft=wear.slice();fill(true);summary()})))
    goods.append(grid)
    const title=document.createElement('p');title.textContent='我的套裝　'+arch.wardrobe.sets.length+' / '+slots
    const mine=document.createElement('div');mine.className='grid'
    arch.wardrobe.sets.forEach(([name,wear],i)=>{
     const cell=document.createElement('div'),drop=document.createElement('button')
     cell.className='own';drop.textContent='刪除';drop.setAttribute('aria-label','刪除套裝 '+name)
     drop.onclick=()=>{
      if(drop.dataset.sure){if(commit('drop',i)){fill(true);say('已刪除「'+name+'」。')}else say('無法儲存，套裝沒有變更。');return}
      drop.dataset.sure='1';drop.textContent='確定刪除'
     }
     const full=expand(wear)
     cell.append(tile(name,full,String(full)===String(draft),()=>{draft=full;fill(true);summary()}),drop);mine.append(cell)
    })
    if(!arch.wardrobe.sets.length)mine.textContent='搭配好之後按「存成套裝」，之後一鍵就能換上。'
    if(!arch.wardrobe.sets.length)mine.className=''
    goods.append(title,mine)
   }else if(tab===tabs.length-1){
    const text=document.createElement('p'),code=document.createElement('input')
    const load=document.createElement('button'),select=document.createElement('button')
    text.textContent='複製這串穿搭碼分享目前的造型，或貼上朋友的代碼試穿。包含膚色與髮型，按「穿上」才會變更。'
    code.value=encode(draft);code.style.width='100%';code.spellcheck=false
    code.setAttribute('aria-label','穿搭代碼')
    select.textContent='選取我的穿搭碼'
    select.onclick=()=>{code.value=encode(draft);code.focus();code.select()}
    load.textContent='試穿代碼'
    load.onclick=()=>{
     const next=decode(code.value.trim())
     if(!next)return say('穿搭碼無效，請貼上完整的 EV1 或 EV2 代碼。')
     draft=next;summary()
    }
    goods.append(text,code,select,load)
   }else if(tab===tabs.length-2)goods.append(swatches('滾邊',4,dyes,dyeNames),swatches('郵袋',10,dyes,dyeNames))
   else{
    const [,part,dye,names]=tabs[tab]
    names.forEach((name,n)=>{
     const wear=draft.slice()
     wear[part]=n
     // Thumbnails show the cut without headgear. The mirror keeps the complete outfit.
     if(part===5){wear[0]=1;wear[8]=0}
     grid.append(tile(name,wear,draft[part]===n,()=>choose(part,n)))
    })
    if(dye!==null)goods.append(swatches('染色',dye,part===5?locks:dyes,part===5?lockNames:dyeNames))
    goods.append(grid)
   }
   if(same){goods.scrollTop=top;if(at>=0)goods.querySelectorAll('button')[at]?.focus({preventScroll:true})}
   else goods.scrollTop=0
  }
  function keep(){
   if(arch.wardrobe.sets.length>=slots)return say('套裝欄已滿，請先刪除一套。')
   if(naming)return
   naming=true
   const line=document.createElement('form'),name=document.createElement('input'),ok=document.createElement('button')
   line.className='row name';name.maxLength=8;name.value='套裝'+(arch.wardrobe.sets.length+1);name.setAttribute('aria-label','套裝名稱');ok.textContent='儲存'
   line.onsubmit=e=>{
    e.preventDefault()
    if(!named(name.value.trim()))return say('名稱請用 1 到 8 個文字或數字。')
    if(!commit('keep',[name.value.trim(),draft.slice()]))return say('無法儲存，請檢查儲存空間。')
    naming=false;line.remove();tab=0;fill();chime([659,880]);say('已存成「'+name.value.trim()+'」。')
   }
   line.append(name,ok);dlg.querySelector('.mirror').append(line);name.focus();name.select()
  }
  const acts={
   turn(){turn=(turn+1)%4},
   walk(e){walking=!walking;e.setAttribute('aria-pressed',walking)},
   mix(){draft=limits.map(n=>Math.floor(Math.random()*n));draft[7]=current()[7];fill(true);summary()},
   undo(){draft=current();fill(true);say('回到目前的穿著。')},
   wear(){
    if(!commit('wear',draft.slice()))return say('無法儲存，穿著沒有變更。')
    chime([523,784,988]);summary();say('換好了。'+note.textContent)
   },
   keep,close(){dlg.close()}
  }
  dlg.onclick=e=>{const b=e.target.closest('[data-act]');if(b)acts[b.dataset.act](b)}
  dlg.onclose=()=>{cancelAnimationFrame(raf);dlg.remove();refresh()}
  function paint(ms){
   if(!dlg.open)return
   raf=requestAnimationFrame(paint)
   const time=still.matches||Controls.data.calm?0:ms/1000,[dx,dy]=[[0,1],[1,0],[0,-1],[-1,0]][turn]
   portrait(big,draft,{x:34,y:47,step:walking&&time?Math.round(sin(time*12)):0,time,dx,dy,scene:true})
  }
  document.body.append(dlg);dlg.showModal();fill();summary();raf=requestAnimationFrame(paint)
 }
 return {fits,legacy,encode,decode,start,valid,apply,current,tint,figure,portrait,open,legwear,footwear,looks,limits,slots,hats,tops,cuts,extras,dyes}
})()
if(typeof module!=='undefined')module.exports=Wardrobe
