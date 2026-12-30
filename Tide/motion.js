'use strict'
// Everything that only moves the picture: work poses, bursts of dust and water, item notes and day cards.
// Progress is saved before any of this starts, so walking away or closing the page never loses a thing.
const Motion=(()=>{
 const {PI}=Math
 const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n))
 const ease=t=>t*t*(3-2*t)
 const mix=(a,b,t)=>a+(b-a)*ease(clamp(t))
 // length in ms (0 repeats until stopped), moments that land a blow, and the burst and sound they make.
 const acts={
  sow:{length:1250,hits:[.3,.68],burst:'seed',sound:'soil'},reap:{length:1250,hits:[.34,.78],burst:'straw',sound:'swish'},
  chop:{length:1300,hits:[.34,.84],burst:'chip',sound:'wood'},water:{length:1700,hits:[.2,.34,.48,.62,.76],burst:'drop',sound:'water'},
  hammer:{length:1300,hits:[.34,.84],burst:'spark',sound:'wood'},give:{length:1100,hits:[.4],burst:'heart',sound:''},
  show:{length:1500,hits:[.2],burst:'spark',sound:''},cheer:{length:1500,hits:[.15,.6],burst:'spark',sound:''},
  startle:{length:800,hits:[],burst:'',sound:''},fish:{length:0,hits:[],burst:'',sound:''},
  stretch:{length:1900,hits:[],burst:'',sound:''},look:{length:2200,hits:[],burst:'',sound:''},doze:{length:3200,hits:[],burst:'',sound:''}
 }
 // Poses held for a photograph.
 const poses=[['站立',''],['揮手','wave'],['歡呼','joy'],['坐下','sit'],['跳舞','dance'],['讀信','read'],['指方向','point'],['打瞌睡','nap'],['拿釣竿','fish']]
 // Arms are angles in radians: 0 points ahead, a quarter turn points down. Null leaves the arms alone.
 function pose(name,t,time){
  const beat=(t*2)%1,swing=beat<.5?mix(.5,-2.1,beat/.5):mix(-2.1,.7,(beat-.5)/.18)
  switch(name){
   case 'chop':case 'hammer':return {arms:[swing,swing],tool:name==='chop'?'axe':'hammer',bob:beat>.6&&beat<.8?1:0}
   case 'reap':return {arms:[mix(1.3,-.2,beat/.6),mix(1.5,-.1,beat/.6)],tool:'sickle',bob:2}
   case 'sow':return {arms:[1.3,mix(1.6,-.5,beat/.6)],bob:1}
   case 'water':return {arms:[.35,.35],tool:'can',tilt:clamp(t*5)*clamp((1-t)*6),bob:0}
   case 'fish':return {arms:[-.35+sin(time*1.7)*.06,-.35],tool:'rod',bob:0}
   case 'give':return {arms:[-.1,.05],tool:'gift',bob:0}
   case 'show':return {arms:[-1.35,-1.8],tool:'item',bob:-Math.round(Math.abs(sin(clamp(t*2)*PI))*3),eyes:'happy'}
   case 'cheer':case 'joy':{const k=name==='joy'?time*1.1:t*3;return {arms:[-1.1,-2],bob:-Math.round(Math.abs(sin(k*PI))*4),eyes:'happy'}}
   case 'startle':return {arms:[-.6,-2.5],bob:t<.35?-2:0,eyes:'wide'}
   case 'stretch':return {arms:[-1.3,-1.85],bob:t>.2&&t<.8?-1:0,eyes:t>.15&&t<.85?'shut':''}
   case 'look':return {arms:null,bob:0,glance:t<.45?-1:t<.9?1:0}
   case 'doze':case 'nap':return {arms:null,bob:sin(time*1.6)>.3?1:0,eyes:'shut',sleep:true}
   case 'wave':return {arms:[1.45,-1.15+sin(time*9)*.35],bob:0,eyes:'happy'}
   case 'sit':return {arms:[1.1,1.1],bob:4,sit:true}
   case 'dance':return {arms:sin(time*6)>0?[-1.2,.9]:[.9,-1.9],bob:-Math.round(Math.abs(sin(time*6))*2),kick:sin(time*6)>0?1:-1,eyes:'happy'}
   case 'read':return {arms:[-.15,.1],tool:'letter',bob:0,eyes:'down'}
   case 'point':return {arms:[1.4,-.25],bob:0}
   default:return null
  }
 }
 // Items shown overhead, in the order of the original bag and then bread.
 const items={wheat:['#ffd35d','#d99a35'],fish:['#cfe6f2','#6f9fc0'],wood:['#cb7341','#fff2ba'],bread:['#f0bd62','#a4643a'],gift:['#f0bd62','#a4643a']}
 function held(kind,x,y,f){
  const [a,b]=items[kind]||items.gift
  if(kind==='wheat'){for(const k of [-3,0,3]){box(x+k,y-2,1,9,b);oval(x+k,y-4,2,3,a)}box(x-4,y+2,9,2,'#c54242')}
  else if(kind==='fish'){oval(x,y,7,4,ink);oval(x,y,6,3,a);box(x-4,y+1,8,1,b);for(let j=0;j<4;j++)box(x-f*(7+j),y-j,1,2*j+1,b);box(x+f*4,y-1,1,1,ink)}
  else if(kind==='wood'){box(x-8,y-3,17,7,ink);box(x-7,y-2,15,5,a);oval(x+f*7,y,3,3,b);box(x+f*7,y,1,1,'#884536')}
  else{box(x-5,y-3,11,7,ink);box(x-4,y-3,9,5,a);for(const k of [-2,1])box(x+k,y-3,1,3,b)}
 }
 // Draws one tool from the hand outwards. f is the facing side and a the arm angle.
 function tool(kind,x,y,a,f,now){
  const at=r=>[x+cos(a)*r*f,y+sin(a)*r],side=(r,o)=>[x+(cos(a)*r-sin(a)*o)*f,y+sin(a)*r+cos(a)*o]
  if(kind==='axe'||kind==='hammer'||kind==='sickle'){
   const long=kind==='sickle'?5:11,[u,v]=at(long)
   line(...at(-3),u,v,ink,2);line(...at(-2),...at(long-1),'#c98a55')
   if(kind==='axe'){for(let j=1;j<6;j++)line(...side(long-3,j),...side(long+1,j),j>4?'#e8f3f6':'#8fa6b2');line(...side(long-4,6),...side(long+2,6),'#ffffff')}
   else if(kind==='hammer'){line(...side(long,-4),...side(long,4),ink,4);line(...side(long,-3),...side(long,3),'#8fa6b2',2)}
   else for(let j=0;j<9;j++){const r=long+4*sin(j/8*PI),o=j*.95;box(...side(r+1,o),2,2,j%4?'#8fa6b2':'#e8f3f6')}
  }else if(kind==='can'){
   const tilt=Math.round(3*now.tilt),u=x+f*5
   box(u-5,y-4,10,9,ink);box(u-4,y-3,8,7,'#58a6c8');box(u-4,y-3,8,1,'#9fd6e8');box(u-3,y-7,6,1,ink);box(u-4,y-6,1,3,ink);box(u+3,y-6,1,3,ink)
   line(u+f*4,y+1,u+f*10,y-4+tilt,ink,2);box(u+f*10-1,y-6+tilt,3,4,'#9fd6e8')
  }else if(kind==='rod'){
   const [u,v]=at(25)
   line(...at(-4),u,v,ink,2);line(...at(-3),...at(24),'#c98a55');box(...at(3),2,2,'#d4623f')
   return [u,v]
  }else if(kind==='letter'){box(x-3,y-5,9,8,ink);box(x-2,y-4,7,6,'#fffaf0');for(const j of [-3,-1])box(x-1,y+j,5,1,'#b8a88a')}
  else if(kind==='gift')held('gift',x+f*3,y-2,f)
  return null
 }

 // Small particles in world pixels: [vx, vy, spread, gravity, life, sizes, colours].
 const bursts={
  dust:[0,-6,14,10,480,[2,3],['#e6d3a8a0','#fff4d680']],snow:[0,-8,16,30,520,[2,2],['#ffffffd0','#dcecf4d0']],
  chip:[0,-60,46,210,620,[2,3],['#cb7341','#f3c088','#884536']],seed:[34,-34,26,190,560,[1,2],['#ffe3a0','#d99a35']],
  straw:[0,-46,40,150,700,[1,3],['#ffd35d','#d99a35','#9ac945']],drop:[30,14,14,190,520,[1,2],['#9fe3f5','#d9fbff','#4bb4d6']],
  spark:[0,-52,46,50,820,[2,2],['#ffe57d','#fff7cf','#ffb35c']],heart:[0,-26,12,-6,1100,[5,5],['#ff6f86']],
  splash:[0,-54,30,190,620,[2,2],['#d9fbff','#9fe3f5','#ffffff']],leaf:[-10,-16,26,34,1300,[2,2],['#9ac945','#4f9e4e','#ffcc58']]
 }
 const motes=[]
 function burst(kind,x,y,n=8,f=1){
  const b=bursts[kind]
  if(!b)return
  for(let i=0;i<n;i++){
   const r=()=>Math.random()*2-1
   motes.push({kind,x:x+r()*3,y:y+r()*2,vx:b[0]*f+r()*b[2],vy:b[1]+r()*b[2]*.5,g:b[3],life:b[4]*(.7+Math.random()*.5),age:0,size:b[5][i%2],col:b[6][Math.floor(Math.random()*b[6].length)]})
  }
  if(motes.length>160)motes.splice(0,motes.length-160)
 }
 function drift(dt){
  for(let i=motes.length-1;i>=0;i--){
   const m=motes[i]
   m.age+=dt*1000;m.vy+=m.g*dt;m.x+=m.vx*dt;m.y+=m.vy*dt
   if(m.age>=m.life)motes.splice(i,1)
  }
 }
 function paint(ox,oy){
  for(const m of motes){
   const a=m.x-ox,b=m.y-oy
   c.globalAlpha=clamp((1-m.age/m.life)*2)
   if(m.kind==='heart')heart(a,b,m.col);else box(a,b,m.size,m.size,m.col)
  }
  c.globalAlpha=1
 }
 function heart(x,y,col){box(x-2,y-1,2,2,col);box(x+1,y-1,2,2,col);box(x-2,y+1,5,1,col);box(x-1,y+2,3,1,col);box(x,y+3,1,1,col)}

 // What people think, in a small bubble over the head.
 const icons={
  smile:'...../.y.y./...../y...y/.yyy.',wave:'b.b.b/bbb../.bb../.bb../.bb..',heart:'.r.r./rrrrr/rrrrr/.rrr./..r..',note:'..kkk/..k.k/..k.k/kkk.k/kk.kk',bang:'..r../..r../..r../...../..r..',dots:'...../...../k.k.k/...../.....',
  zzz:'bbbb./..b../.b.../bbbb./.....',sun:'y.y.y/.yyy./yyyyy/.yyy./y.y.y',ask:'.kkk./k...k/..kk./...../..k..',fish:'...../bbb.b/kbbbb/bbb.b/.....'
 }
 const inks={r:'#e2495f',k:'#393451',b:'#3f86b5',y:'#eaa12c'}
 function bubble(x,y,name){
  box(x-6,y-11,13,10,ink);box(x-5,y-12,11,12,ink);box(x-5,y-10,11,8,'#fffdf4');box(x-4,y-11,9,10,'#fffdf4');box(x-1,y,3,1,ink);box(x,y-1,1,2,'#fffdf4')
  icons[name].split('/').forEach((row,j)=>[...row].forEach((k,i)=>{if(inks[k])box(x-2+i,y-9+j,1,1,inks[k])}))
 }

 // Photograph looks are plain layers, so the saved picture is exactly the one on screen.
 const looks=['原色','晨霧','黃昏','月夜','舊照片','黑白']
 const frames=['無框','拍立得','郵票','電影']
 function tint(g,w,h,i){
  const lay=(mode,col)=>{g.globalCompositeOperation=mode;g.fillStyle=col;g.fillRect(0,0,w,h)}
  g.save();g.globalAlpha=1
  if(i===1){lay('screen','#5f7f8c70');lay('soft-light','#ffffff80')}
  if(i===2){lay('multiply','#ffb879b0');lay('soft-light','#ff7a3a80')}
  if(i===3){lay('multiply','#6f86d8d0');lay('soft-light','#1c2a7060')}
  if(i===4){lay('saturation','#808080b0');lay('multiply','#f3d3a0d0');lay('screen','#40281830')}
  if(i===5){lay('saturation','#808080');lay('soft-light','#ffffff40')}
  g.restore()
 }
 // unit is how many picture pixels make one game pixel.
 function border(g,w,h,i,unit,text){
  const u=n=>n*unit,fill=(col,...r)=>{g.fillStyle=col;g.fillRect(...r)}
  g.save();g.globalAlpha=1;g.textBaseline='middle'
  if(i===1){
   fill('#fffaf0',0,0,w,u(12));fill('#fffaf0',0,0,u(12),h);fill('#fffaf0',w-u(12),0,u(12),h);fill('#fffaf0',0,h-u(40),w,u(40));fill('#00000018',u(12),h-u(40),w-u(24),u(1))
   g.fillStyle='#5a4238';g.textAlign='center';g.font='bold '+u(13)+'px "Noto Serif TC","Microsoft JhengHei",serif';g.fillText(text,w/2,h-u(20))
  }else if(i===2){
   fill('#fffaf0',0,0,w,u(14));fill('#fffaf0',0,h-u(14),w,u(14));fill('#fffaf0',0,0,u(14),h);fill('#fffaf0',w-u(14),0,u(14),h)
   g.fillStyle='#2b4652'
   for(let k=0;k<=w;k+=u(12))for(const y of [0,h]){g.beginPath();g.arc(k,y,u(4),0,7);g.fill()}
   for(let k=0;k<=h;k+=u(12))for(const x of [0,w]){g.beginPath();g.arc(x,k,u(4),0,7);g.fill()}
   g.strokeStyle='#b4472d';g.lineWidth=u(1.5);g.strokeRect(u(17),u(17),w-u(34),h-u(34))
   g.fillStyle='#b4472d';g.textAlign='right';g.font='bold '+u(12)+'px "Noto Serif TC","Microsoft JhengHei",serif';g.shadowColor='#fffaf0';g.shadowBlur=u(3);g.fillText(text,w-u(24),h-u(28))
  }else if(i===3){
   const bar=Math.round(h*.12);fill('#0a0c12',0,0,w,bar);fill('#0a0c12',0,h-bar,w,bar)
   g.fillStyle='#f3dca6';g.textAlign='center';g.font=u(10)+'px "Noto Serif TC","Microsoft JhengHei",serif';g.fillText(text,w/2,h-bar/2)
  }
  g.restore()
 }

 let less=null
 const calm=()=>Controls.data.calm||(less??=matchMedia('(prefers-reduced-motion:reduce)')).matches
 // A curtain sits above dialogs, never takes a click and always removes itself.
 function curtain(kind,title='',note='',time=700){
  document.querySelector('.curtain')?.remove()
  if(calm())return
  const e=document.createElement('div')
  e.className='curtain '+kind;e.setAttribute('aria-hidden','true')
  if(title){
   const big=document.createElement('strong'),small=document.createElement('span')
   big.textContent=title;small.textContent=note;e.append(big,small)
  }
  if(e.showPopover)e.popover='manual'
  document.body.append(e);e.showPopover?.()
  setTimeout(()=>e.remove(),time)
 }
 const iris=()=>curtain('iris')
 const day=(title,note)=>curtain('day',title,note,2300)
 return {acts,poses,pose,tool,held,bursts,motes,burst,drift,paint,icons,bubble,looks,frames,tint,border,calm,iris,day}
})()
if(typeof module!=='undefined')module.exports=Motion
