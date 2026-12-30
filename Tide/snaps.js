'use strict'
// The photo album. Pictures stay on this device, next to the save but not inside it, and three of them hang at home.
const Snaps=(()=>{
 const most=24,wide=288,high=162,hung=3
 let list=null,ready=new Map()
 const key=()=>'echo.photos.'+slot
 const good=r=>Array.isArray(r)&&r.length===4&&Number.isSafeInteger(r[0])&&r[0]>0&&typeof r[1]==='string'&&r[1].length<60&&typeof r[2]==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(r[2])&&r[2].length<9e4&&(r[3]===0||r[3]===1)
 function all(){
  if(list)return list
  try{const old=JSON.parse(localStorage.getItem(key()));list=Array.isArray(old)?old.filter(good).slice(-most):[]}catch{list=[]}
  return list
 }
 // Room on the device is limited. The oldest picture that hangs nowhere makes way for a new one.
 function write(next){
  while(true){
   try{localStorage.setItem(key(),JSON.stringify(next));list=next;return true}catch{
    const k=next.findIndex((r,i)=>!r[3]&&i<next.length-1);if(k<0)return false
    next.splice(k,1)
   }
  }
 }
 function keep(canvas,title){
  const e=document.createElement('canvas'),g=e.getContext('2d'),f=Math.max(wide/canvas.width,high/canvas.height),w=canvas.width*f,h=canvas.height*f
  e.width=wide;e.height=high;g.drawImage(canvas,(wide-w)/2,(high-h)/2,w,h)
  const next=all().slice();next.push([s.day,String(title).slice(0,50),e.toDataURL('image/jpeg',.84),0])
  while(next.length>most){const k=next.findIndex(r=>!r[3]);next.splice(k<0?0:k,1)}
  return write(next)
 }
 function picture(r){
  if(!ready.has(r[2])){if(ready.size>most*2)ready.clear();const i=new Image();ready.set(r[2],i);i.src=r[2]}
  const i=ready.get(r[2]);return i.complete&&i.naturalWidth?i:null
 }
 const wall=()=>all().filter(r=>r[3]).slice(0,hung)
 const stamp=()=>wall().map(r=>r[0]+r[1].length+(picture(r)?'y':'n')+r[2].length).join()
 function frame(k,x,y,w=31,h=20){
  const r=wall()[k],i=r&&picture(r);if(!i)return
  box(x-3,y-3,w+6,h+6,ink);box(x-2,y-2,w+4,h+4,['#d99a35','#a5663c','#fffaf0'][k%3]);c.save();c.imageSmoothingEnabled=true;c.drawImage(i,x,y,w,h);c.restore();box(x,y,w,1,'#ffffff60')
 }
 function sheet(sh){
  const d=all(),n=wall().length
  if(!d.length){
   const invite=sh.row('invitation')
   News.picture('photo',sh.canvas(invite,96,44,()=>{}))
   sh.el(invite,'p','相簿還是空的。打開拍照模式，或在步行地圖上按「拍照」，照片就會收進來。')
   sh.button(invite,'打開相機',()=>{sh.close();Harbor.open();Harbor.photo()},{cls:'main'})
   return
  }
  sh.el(sh.body,'p','用拍照模式或地圖上的「拍照」拍下的照片，最近 '+most+' 張會留在這裡。挑 '+hung+' 張掛起來，走進家裡就看得到。照片只存在這台裝置，不會跟著存檔匯出。')
  const grid=sh.row('cards wide')
  d.map((r,k)=>[r,k]).reverse().forEach(([r,k])=>{
   const e=sh.el(grid,'div','','photo'),img=sh.el(e,'img');img.src=r[2];img.alt=r[1];sh.el(e,'b',r[1]);sh.el(e,'small','第 '+r[0]+' 天')
   if(r[3])e.classList.add('gold')
   sh.button(e,r[3]?'取下來':'掛在家裡',()=>{const next=d.slice();next[k]=[r[0],r[1],r[2],1-r[3]];sh.note(write(next)?r[3]?'照片收回相簿了。':'掛好了，回家看看。':'這台裝置放不下了。');sh.draw()},{off:!r[3]&&n>=hung})
   sh.button(e,'下載',()=>{const a=document.createElement('a');a.href=r[2];a.download='回聲村-第'+r[0]+'天.jpg';a.click()})
   sh.button(e,'丟掉',()=>{if(sh.state.drop!==r[2]){sh.state.drop=r[2];sh.note('再按一次「丟掉」，這張照片就會刪除。');return}write(d.filter((_,j)=>j!==k));sh.state.drop='';sh.draw()})
  })
 }
 return {all,keep,wall,stamp,frame,sheet}
})()
