'use strict'
// The main menu: picture cards in three groups, small buttons for settings.
const Menu=(()=>{
 const groups=()=>[
  ['今天',[['diary','今日手帳',()=>Diary.open()],['letters','一百封信',()=>Saga.open()],['trail','連環心事',()=>Trail.open()],['errand','貓咪出任務',()=>Errand.open()],['derby','釣魚大賽',()=>Derby.show()],['arcade','潮風遊藝場',()=>Arcade.open()]]],
  ['鎮上',[['town','居民與小鎮',()=>Townsfolk.open()],['parlor','逛小舖街',()=>Parlor.street()],['exhibit','展示廳',()=>Exhibit.open()],['hamlet','回聲鎮志',()=>Annals.open()],['ship','造船塢與遠洋',()=>Seafaring.open()],['shores','群島航記',()=>Journey.open()]]],
  ['我的',[['home','走進家裡',()=>Hearth.open()],['manor','東岸園地',()=>Manor.open()],['cabin','我的船艙',()=>Cabin.open()],['heir','家人與傳承',()=>Heir.open()],['jobs','職業與天賦',()=>Townsfolk.open(4)],['wardrobe','試衣間',Wardrobe.open]]]
 ]
 // What deserves a dot: something is waiting behind this card.
 const waiting=id=>s.end===-1&&(id==='diary'?Diary.ready(arch,s)&&Diary.guiding(arch,s):id==='letters'?Saga.can(arch,s):id==='trail'?Trail.goals(arch,s).length>0:id==='errand'?!!arch.errand.out&&Errand.back(arch.errand,s.day):id==='derby'?Derby.open(arch,s.day):id==='heir'?Heir.grown(arch,s):id==='manor'?Manor.ripe(arch.manor,s.day).length>0:false)
 function open(){
  panel('回聲村 ・ 群島來信',persistent?'第 '+s.day+' 天 · ◈ '+arch.home.coins+' 貝幣　每次行動都會自動儲存在這個瀏覽器。':'目前無法儲存進度。',[])
  const box2=$('choices'),last=box2.lastChild,make=(tag,cls,text='')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=text;return e},press=(b,fn)=>{b.onclick=()=>{closePanel();fn()}}
  $('shade').querySelector('article').dataset.mode='hub'
  const hub=make('div','hub')
  for(const [title,rows] of groups()){
   const part=make('section'),grid=make('div','tiles');part.append(make('h2','',title),grid)
   for(const [id,name,fn] of rows){const b=make('button','tile'),pic=make('canvas');pic.width=96;pic.height=44;pic.setAttribute('aria-hidden','true');News.picture(id,pic);b.append(pic,make('span','',name));if(waiting(id)){b.classList.add('due');b.title='有事情在等你'}press(b,fn);grid.append(b)}
   hub.append(part)
  }
  const destinations=make('div','destinations')
  for(const [name,fn] of [['港區地圖',()=>Harbor.atlas()],['港口商會',()=>Enterprise.open()],['海風庭院',()=>Sanctuary.open()],['遠洋探險',()=>Expedition.open()],['回聲港年誌',()=>Chronicle.open()]]){
   const b=make('button','',name);press(b,fn);destinations.append(b)
  }
  box2.insertBefore(destinations,last)
  const chips=make('div','chips')
  for(const [name,fn] of [['群島來信',Letters.hub],['成就與年報',()=>Album.open()],['相簿',()=>Annals.open(4)],['旅人名片與動作',()=>Harbor.profile()],['拍照模式',()=>{Harbor.open();Harbor.photo()}],['這次更新',News.open],['聲音',()=>Sound.open()],['操作設定',Controls.open],['存檔管理',()=>slots()],['操作手札',journal],Harbor.active?['原版潮燈祭畫面',()=>{Harbor.hide();refresh()}]:['回到回聲港',Harbor.open],...webLinks,['重新遊玩',restart]]){const b=make('button','',name);press(b,fn);chips.append(b)}
  box2.insertBefore(hub,last);box2.insertBefore(chips,last)
  hub.querySelector('button').focus({preventScroll:true})
 }
 return {groups,waiting,open}
})()
if(typeof module!=='undefined')module.exports=Menu
