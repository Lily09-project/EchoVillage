// Online play is explicitly enabled only by the same-origin harbor server.
// Login credentials never enter game saves, query strings or local storage.
const onlineMenu=(()=>{
 let key='',me='',active='',serial=0
 const icons=['☀ 日','☽ 月','★ 星']
 function view(title,text,actions){
  serial++
  panel(title,text,actions)
  $('body').style.overflowWrap='anywhere'
  $('body').parentElement.style.maxHeight='90dvh'
  $('body').parentElement.style.overflowY='auto'
 }
 function form(title,label,submit,secret=false){
  const input=document.createElement('input')
  input.type=secret?'password':'text'
  input.maxLength=secret?64:12
  input.placeholder=label
  input.autocomplete='off'
  input.setAttribute('aria-label',label)
  input.style.cssText='font:inherit;width:100%;border:2px solid #327986;border-radius:6px;padding:.3em;user-select:text'
  input.onkeydown=e=>{
   e.stopPropagation()
   if(e.key==='Enter'){e.preventDefault();closePanel();submit(input.value.trim())}
   if(e.key==='Escape'){closePanel();menu()}
  }
  view(title,label,[['確認',()=>submit(input.value.trim())],['回大廳',menu]])
  $('body').append(document.createElement('br'),input)
  input.focus()
 }
 async function call(op,data,next,poll=false,auth=key){
  if(!poll)view('港口電臺','正在連線…',[])
  const ticket=serial
  try{
   const response=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+auth},
    body:JSON.stringify({op,...data}),signal:AbortSignal.timeout(8000),redirect:'error',credentials:'omit'})
   const result=await response.json()
   if(ticket!==serial||$('shade').hidden)return
   if(response.status===401){key='';active='';me=''}
   if(!response.ok){
    view('港口通知',result.error,[...(active?[['同步房間',sync]]:[]),['回大廳',menu]])
    return
   }
   next(result)
  }catch{
   if(ticket===serial&&!$('shade').hidden)view('暫時離線','本機遊戲可以繼續。重新連線後先查閱雲端與房間狀態。',[
    ...(active?[['同步房間',sync]]:[]),['重新連線',menu]])
  }
 }
 function displayKey(title,message,value,label,done){
  view(title,message,[[label,done]])
  const box=document.createElement('input')
  box.value=value;box.readOnly=true
  box.style.cssText='width:100%;user-select:text;font:inherit'
  box.setAttribute('aria-label',title)
  box.onkeydown=e=>e.stopPropagation()
  $('body').append(document.createElement('br'),box);box.select()
 }
 function credentials(){
  displayKey('私人登入金鑰','請複製到私人密碼管理器。建議在帳號中另存一份復原碼。',key,'已保存，前往大廳',menu)
 }
 function recover(code){
  const replacement=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('')
  displayKey('新的登入金鑰','請先保存新金鑰。確認後舊金鑰與復原碼將一併失效。若回應中斷，先試用新金鑰登入。',replacement,'已保存，確認復原',()=>{
   call('recover',{replacement},()=>{key=replacement;menu()},false,code)
  })
 }
 function menu(){
  if(!document.querySelector('meta[name="echo-harbor"]')){
   view('港口電臺','目前是單機版。若有專案原始碼，請在專案根目錄執行 node server/harbor.cjs，再開啟 http://127.0.0.1:8787/。本機檔與網站間請用存檔匯出、匯入搬移。',[])
   return
  }
  if(!key){
   view('港口電臺','建立帳號將取得一組私人金鑰。只有主動備份或發布時才傳送村莊資料。',[
    ['建立帳號',()=>call('register',{},r=>{key=r.token;credentials()})],
    ['復原帳號',()=>form('復原帳號','貼上一次性復原碼',recover,true)],
    ['金鑰登入',()=>form('私人登入','貼上私人金鑰',v=>{key=v;menu()},true)]])
   return
  }
  call('profile',{},r=>{
   me=r.id
   view('港口電臺','好友碼 '+me+'　✉ '+r.pending.length+'　郵戳 '+r.stamps.length+'　回禮 '+r.gifts.length,[
    ['雲端備份',()=>cloud(r)],['好友與家園',()=>friends(r)],['共航與港口',lobby],
    ['紀念冊',()=>view('歸航紀念冊',r.stamps.map(a=>'✦ '+a.badge+'　'+a.code).join('\n')||'貢獻一盞燈並完成航程來取得郵戳。',[['回大廳',menu]])],
    ['帳號',()=>view('帳號管理','請勿向他人透露登入金鑰。',[
     ['產生復原碼',()=>view('更新復原碼','先前的復原碼會立即失效。',[
      ['確認產生',()=>call('issueRecovery',{},x=>displayKey('一次性復原碼','請與登入金鑰分開保存。使用後需重新產生。',x.code,'已保存',menu))],['取消',menu]])],
     ['查看金鑰',credentials],['登出',logout],['刪除帳號',()=>view('永久刪除？','將刪除帳號、連結、家園快照、雲端備份和紀念冊。',[['確認刪除',()=>call('delete',{},logout)]])]])]])
  })
 }
 function logout(){key='';active='';me='';menu()}
 function cloud(r){
  view('雲端備份','目前版本 '+r.revision+'。備份將以目前進度取代此帳號的雲端檔。匯入前會先預覽。',[
   ...(r.revision?[['預覽雲端檔',()=>call('cloud',{},x=>{closePanel();previewImport(x.raw)})]]:[]),
   ['確認上傳',()=>call('backup',{revision:r.revision,raw:exportVoyage()},x=>view('備份成功','雲端版次 '+x.revision,[['回大廳',menu]]))],['回大廳',menu]])
 }
 function friends(r){
  const link=(op,id)=>call(op,{id},menu)
  const card=id=>view('好友 '+id,'互相邀請才能參觀。封鎖會移除彼此的好友關係。',[
   ...(r.pending.includes(id)?[['接受',()=>link('invite',id)]]:[
    ['唯讀參觀',()=>call('visit',{id},v=>view('第 '+v.day+' 天的港口',v.built.map((b,i)=>(b?'✓ ':'· ')+Tide.projects[i].name).join('\n'),[
     ...(v.home?[['參觀家具',()=>Home.visit(v.home)]]:[]),['送一枚海星',()=>link('gift',id)]]))]]),
   ['撤回關係',()=>link('revoke',id)],['封鎖',()=>link('block',id)],['檢舉',()=>link('report',id)]])
  view('好友與家園','只分享日數、三項建設和家具位置。\n收到的海星 '+(r.gifts.join('、')||'尚無'),[
   ['邀請好友',()=>form('邀請','貼上對方好友碼',id=>link('invite',id))],
   ['發布目前快照',()=>call('publish',{day:s.day,built:s.built,home:Home.snapshot()},menu)],
   ...(r.published?[['撤下快照',()=>call('unpublish',{},menu)]]:[]),
   ...r.pending.map(id=>['✉ '+id,()=>card(id)]),...r.friends.map(id=>['⚑ '+id,()=>card(id)]),['回大廳',menu]])
 }
 function lobby(){
  const create=port=>call('create',{port},x=>{active=x.code;sync()})
  view('邀請房','燈滅之前　1–4 人，共同修復岸燈。\n萬帆歸港　8–12 人，辨旗、補給、投遞三回合。每人至少點亮一盞燈，完成後取得紀念郵戳。',[
   ...(active?[['重返 '+active,sync]]:[]),['開房・燈滅之前',()=>create(false)],['開房・萬帆歸港',()=>create(true)],
   ['加入邀請房',()=>form('登船','貼上房間邀請碼',code=>call('join',{code},r=>{active=code;room(r)}))],['回大廳',menu]])
 }
 function sync(){call('state',{code:active},room)}
 function room(r,refresh=false){
  const act=(op,extra={})=>call(op,{code:r.code,...extra},room)
  const players=r.players.map(p=>(p.id===me?'我':p.id.slice(-4))+(p.id===r.host?'⚑':'')+(p.active?p.ready?'✓':'…':'○')).join(' ')
  const title=(r.port?'萬帆歸港':'燈滅之前')+'　'+r.code
  const slots=r.port?['引航','補給','修燈','記錄']:['海圖','岸燈','浮木','修船']
  const step=r.port?['辨認旗號','修復補給','寄出信件'][r.stage]:'修復岸燈'
  const actions=[]
  if(!r.launched){
   if(!r.players.find(p=>p.id===me)?.ready)actions.push(['準備',()=>act('ready')])
   if(r.host===me)actions.push(['啟航',()=>act('launch')])
  }else if(!r.done){
   slots.forEach((name,station)=>{
    if(!r.lights[station])actions.push([name,()=>view(name+'訊號','依旗譜選出第 '+(station+1)+' 格的訊號。',[
     ...icons.map((icon,choice)=>[icon,()=>act('work',{station,choice,revision:r.revision,stage:r.stage})]),['重看旗譜',sync]])])
   })
  }
  if(r.host===me)actions.push(['關房',()=>view('確定關房？','所有人將離開本次活動。',[['確認關閉',()=>call('close',{code:r.code},()=>{active='';menu()})],['取消',sync]])])
  actions.push(['離隊',()=>call('leave',{code:r.code},()=>{active='';menu()})])
  let navigation=''
  if(r.launched&&!r.done&&r.ship){
   const [x,y,turn]=r.ship
   navigation='船位 '+(x+1)+'・'+(y+1)+'　'+(x===4&&y===2?'已抵燈塔':'繞過中央礁石，往東南燈塔')+'\n'
   for(let j=0;j<3;j++){
    for(let i=0;i<5;i++)navigation+=i===x&&j===y?'⛵':i===2&&j===1?'🪨':i===4&&j===2?'🏮':'🌊'
    navigation+='\n'
   }
   ;['北','東','南','西'].forEach((name,direction)=>actions.push(['往'+name,()=>act('steer',{direction,turn})]))
  }
  const status=r.done?'港燈全亮！'+(r.earned?'郵戳已入冊。':'下次記得參與點燈。'):r.launched?step+'　'+r.puzzle.map((p,i)=>r.lights[i]?'✓':icons[p]).join(' · '):'分享房號，所有人按準備後由 ⚑ 啟航。'
  const signature=JSON.stringify(r)
  if(!refresh||$('body').dataset.room!==signature){
   view(title,r.players.length+' 人　'+players+'\n'+navigation+status,actions)
   $('body').dataset.room=signature
  }
  const ticket=serial
  if(!r.done)setTimeout(()=>{
   if(ticket===serial&&!$('shade').hidden&&$('title').textContent===title)call('state',{code:r.code},next=>room(next,true),true)
  },1500)
 }
 return menu
})()
