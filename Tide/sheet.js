'use strict'
// One look for every large screen: a serif title, tabs, cards and pixel pictures.
const Sheet=(()=>{
 // Runs drawing helpers on another canvas and always hands the main one back.
 function ink(canvas,fn){
  const old=c
  try{c=canvas.getContext('2d');c.imageSmoothingEnabled=false;fn(canvas.width,canvas.height)}finally{c=old}
 }
 // Rules replace whole records, so a failed save can put every reference back.
 function save(fn){
  if(s.end!==-1)return '看完祭典之夜再繼續吧。'
  const old={...arch},base=structuredClone(s)
  if(!fn())return '沒有完成，請確認材料、貝幣與體力。'
  if(commitVoyage())return ''
  for(const k of Object.keys(arch))if(!Object.hasOwn(old,k))delete arch[k]
  Object.assign(arch,old);s=base;refresh()
  return '儲存失敗，已還原這次操作。'
 }
 function open({id='',title,tabs=[],tab=0,paint,close}){
  if(typeof closePanel==='function')closePanel()
  Harbor.halt()
  document.querySelector('dialog.sheet[data-id="'+id+'"]')?.close()
  const d=document.createElement('dialog')
  d.className='sheet';d.dataset.id=id;d.setAttribute('aria-label',title)
  const categories={post:['diary','saga','trail','chronicle','errand'],trade:['market','shop','parlor','enterprise','counter','reserve'],garden:['allotment','homestead','sanctuary','manor','stable'],sea:['cove','atlas','cabin','expedition','seafaring','derby'],town:['neighbour','town','album','annals','heir','traveller']}
  d.dataset.theme=Object.keys(categories).find(k=>categories[k].includes(id))||'port'
  const head=document.createElement('header'),nav=document.createElement('nav'),out=document.createElement('output'),body=document.createElement('section')
  out.setAttribute('role','status')
  d.append(head,nav,out,body)
  let timer=0
  const sh={
   tab,body,dialog:d,state:{},
   el(parent,tag,text='',cls=''){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;parent.append(e);return e},
   button(parent,text,fn,{on,off,cls}={}){
    const b=sh.el(parent,'button',text,cls||'');b.onclick=fn
    if(on!==undefined)b.setAttribute('aria-pressed',!!on)
    if(off)b.disabled=true
    return b
   },
   row:(cls='row')=>sh.el(body,'div','',cls),
   canvas(parent,w,h,fn,label=''){
    const e=sh.el(parent,'canvas');e.width=w;e.height=h;e.style.setProperty('--r',w/h);e.style.aspectRatio=w+'/'+h
    if(label)e.setAttribute('aria-label',label);else e.setAttribute('aria-hidden','true')
    ink(e,fn);return e
   },
   card(parent,name,text,draw,w=48,h=36){
    const e=sh.el(parent,'div','','card')
    if(draw)sh.canvas(e,w,h,draw)
    sh.el(e,'strong',name)
    if(text)sh.el(e,'span',text)
    return e
   },
   note(text){out.textContent=text},
   // Saves, says what happened and draws again.
   act(fn,done='已儲存。'){const wrong=save(fn);sh.draw();sh.note(wrong||(typeof done==='function'?done():done));return !wrong},
   every(ms,fn){clearInterval(timer);timer=setInterval(()=>{if(d.isConnected&&!document.hidden)fn()},ms)},
   close:()=>d.close(),
   draw(){
    const all=()=>[...d.querySelectorAll('button')],at=all().indexOf(document.activeElement),top=d.scrollTop
    clearInterval(timer);head.replaceChildren();nav.replaceChildren();body.replaceChildren();out.textContent=''
    sh.el(head,'h2',title);sh.el(head,'span','第 '+s.day+' 天　◈ '+arch.home.coins+'　✦ '+s.energy+'/6')
    sh.button(head,'關閉',()=>d.close(),{cls:'shut'})
    tabs.forEach((name,i)=>sh.button(nav,name,()=>{sh.tab=i;sh.draw();d.scrollTop=0},{on:i===sh.tab}))
    nav.hidden=!tabs.length
    paint(sh)
    if(at>=0)all()[Math.min(at,all().length-1)]?.focus({preventScroll:true})
    d.scrollTop=top
   }
  }
  d.onkeydown=e=>{e.stopPropagation();sh.key?.(e)}
  d.onkeyup=e=>{e.stopPropagation();sh.keyup?.(e)}
  d.onclose=()=>{clearInterval(timer);d.remove();close?.();refresh()}
  document.body.append(d);d.showModal();Motion.iris();sh.draw()
  return sh
 }
 return {ink,save,open}
})()
if(typeof module!=='undefined')module.exports=Sheet
