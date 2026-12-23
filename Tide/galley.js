'use strict'
// Each row pairs two orchard harvests (by stable index) with a seasonal pantry ingredient.
const Galley=(()=>{
 const mains=[
 '小麥蛋餅 蘿蔔麥餅','大麥牛奶 大麥南瓜粥','黑麥蛋包 黑麥洋蔥麵包','草莓燕麥粥 燕麥蜂蜜脆餅',
 '蕎麥青蔥麵 蕎麥香菇盅','小米紅薯粥 小米菜飯','高粱薑茶 高粱蒸糕','藜麥萵苣船 番茄藜麥盅',
 '紅豆牛乳 紅豆湯圓','綠豆薑湯 綠豆芋泥糕','黃豆玉米漿 黃豆蛋豆腐','黑豆花生湯 黑豆菠菜飯',
 '蠶豆炒蛋 香蒜蠶豆','鷹嘴豆沙拉 鷹嘴豆泥餅','四季豆炒菇 四季豆甜椒捲','毛豆玉米拌飯 毛豆薯泥',
 '扁豆燉南瓜 扁豆番茄湯','長豆蔥餅 長豆炒蛋','絲瓜煎蛋 絲瓜薑湯','苦瓜鹹蛋 蜂蜜苦瓜冰',
 '冬瓜薑茶 冬瓜香菇盅','櫛瓜蛋捲 櫛瓜番茄焗烤','哈密瓜牛乳 哈密瓜蜜飲','香瓜草莓杯 香瓜西瓜冰',
 '佛手瓜炒蛋 蒜香佛手瓜','山藥蓮藕湯 山藥牛奶糊','牛蒡炊飯 牛蒡蘿蔔湯','竹筍炒蛋 筍絲白菜',
 '茭白筍炒甜椒 薑汁茭白筍','小白菜蛋花湯 小白菜炒飯','青江菜炒菇 蒜香青江菜','空心菜拌蒜 青蔥空心菜',
 '莧菜蛋花粥 莧菜炒蒜','茼蒿煮菇 茼蒿煎蛋','芹菜蘿蔔絲 芹菜拌花生','韭菜炒蛋 韭菜豆苗餅',
 '辣椒炒茄 辣椒蒜蓉醬','紫蘇番茄 紫蘇黃瓜捲','薄荷鳳梨冰 薄荷蜂蜜茶','迷迭香馬鈴薯 迷迭香南瓜',
 '百里香洋蔥湯 百里香蘑菇','芝麻菠菜 芝麻地瓜球','甘蔗薑汁 甘蔗橘茶','咖啡拿鐵 蜂蜜冷萃',
 '水梨薑湯 蜂蜜水梨','蜜桃牛乳 蜜桃草莓盅','李子蜜餞 李子蘋果酥','杏桃牛奶凍 杏桃蜜餅',
 '櫻桃奶昔 櫻桃蘋果派','芒果牛奶冰 芒果鳳梨汁','荔枝蜜凍 荔枝西瓜露','龍眼薑茶 龍眼米糕',
 '楊桃橘汁 楊桃鳳梨冰','芭樂蘋果汁 芭樂草莓盤','木瓜牛乳 木瓜鳳梨盅','酪梨蛋沙拉 酪梨牛乳',
 '檸檬蜜茶 檸檬薑汁','金桔蜂蜜凍 金桔橘茶','文旦蜜餞 文旦蘋果盅','無花果乳酪 無花果蜜餅',
 '柿子牛奶 柿子地瓜糕','石榴橘汁 石榴莓果冰','蓮霧菠蘿盤 蓮霧蘋果汁','桑葚草莓醬 桑葚鮮奶'
 ]
 const sides=[
 [36,0],[37,18],[36,29],[4,38],[1,22],[19,26],[34,26],[2,9],
 [37,26],[34,23],[10,36],[20,6],[36,31],[2,7],[22,14],[10,7],
 [18,9],[1,36],[36,34],[36,38],[34,22],[36,9],[37,38],[4,12],
 [36,31],[33,37],[26,0],[36,27],[14,34],[36,26],[22,31],[31,1],
 [36,31],[22,36],[0,20],[36,3],[13,31],[9,11],[15,38],[7,18],
 [29,22],[6,19],[34,35],[37,38],[34,38],[37,4],[38,24],[37,38],
 [37,24],[37,15],[38,12],[34,26],[35,15],[24,4],[37,15],[36,37],
 [38,34],[38,35],[38,24],[37,38],[37,19],[35,4],[15,24],[4,37]
 ]
 const recipes=mains.flatMap((line,i)=>line.split(' ').map((name,k)=>[name,i,sides[i][k]])).concat([
  ['羊奶芋頭冰',114,23],['羊乳南瓜羹',114,18],['鹹鴨蛋炒飯',117,26],['鴨蛋蔥餅',117,1],
  ['鵝蛋番茄盅',118,9],['鵝蛋薯餅',118,7],['鵪鶉蛋飯',119,26],['鵪鶉蛋菇串',119,22],
  ['火雞蛋捲',120,6],['鴕鳥蛋家庭鍋',121,27],['水牛奶草莓凍',122,4],['犛牛奶花生酥',124,20]
 ])
 const start=()=>Array(140).fill(0)
 const valid=(d,day)=>Array.isArray(d)&&d.length===140&&Array.from(d).every(n=>Number.isSafeInteger(n)&&n>=0&&n<=day)
 const grade=(a,i)=>[2,1,0].find(k=>a.orchard.stock[3*i+k]>0)
 function cook(a,day,id,commit){
  if(!Number.isInteger(id)||!recipes[id]||!valid(a.galley,day)||a.galley[id]===day)return false
  const [,i,j]=recipes[id],q=grade(a,i)
  if(q===undefined||!a.fields.stock[j])return false
  const amount=24+q*4+(id%7===day%7?8:0),coins=a.home.coins
  if(coins+amount>1e12)return false
  const prev=a.galley[id]
  a.orchard.stock[i*3+q]--;a.fields.stock[j]--;a.home.coins+=amount;a.galley[id]=day
  try{if(commit())return true}catch{}
  a.orchard.stock[i*3+q]++;a.fields.stock[j]++;a.home.coins=coins;a.galley[id]=prev
  return false
 }
 function open(page=0,note=''){
  const goods=Fields.crops.concat('雞蛋','鮮奶','蜂蜜')
  const list=recipes.flatMap(([name,i,j],id)=>{
   const ready=grade(arch,i)!==undefined&&arch.fields.stock[j]>0&&arch.galley[id]!==s.day
   if(page?Math.floor(id/7)!==page-1:!ready)return []
   const info=Orchard.names[i]+' ＋ '+goods[j]
   const amount=24+(grade(arch,i)||0)*4+(id%7===s.day%7?8:0)
   return [[(arch.galley[id]?'✓ ':'')+name,()=>panel(name,info+' 各一份。'+(ready?'優先使用最高品質，售 '+amount+' 貝。':arch.galley[id]===s.day?'今日已出餐。':'材料不足。'),[
    ...(ready?[['出餐',()=>open(page,cook(arch,s.day,id,commitVoyage)?name+' 已出餐':'未能儲存，已退回材料')]]:[]),
    ['返回菜單',()=>open(page)]])]]
  })
  panel('雙園食堂　'+arch.galley.filter(Boolean).length+'/140',
   (note||'溫室與六畦田園各取一份。每道每日一次，輪值菜額外加 8 貝。')+'\n'+(page?'菜單 '+page+'/20':list.length?'現在可做':'尚缺材料，選下一頁查看配方。'),[
   ['上一頁',()=>open((page+20)%21)],['可料理',()=>open()],['下一頁',()=>open((page+1)%21)],...list,
   ['溫室',Orchard.open],['六畦田園與原廚房',Fields.open]])
 }
 return {start,valid,recipes,cook,open}
})()
if(typeof module!=='undefined')module.exports=Galley
