'use strict'
// Below deck: a room is added with every larger hull, six pieces of gear with three levels each, a fish tank and a crew that lives here.
const Cabin=(()=>{
 const num=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m
 const sea=()=>typeof module==='undefined'?Seafaring:require('./seafaring.js'),hash=(...v)=>(typeof module==='undefined'?Homestead:require('./homestead.js')).hash(...v)
 const rooms=['船長室','廚房','水族貨艙','船員房','觀景艙']
 // name | room | first price | what each level adds
 const gear=[['海圖桌',0,80,'遠航收入每級 +8%'],['船用爐灶',1,120,'每天多釣一竿'],['大水族箱',2,200,'可以養自己釣到的魚，每天有人來參觀'],['冰櫃',2,160,'海釣魚價每級 +4%'],['吊床',3,240,'遠航成功率每級 +3'],['大望遠鏡',4,360,'更容易遇到稀有魚']]
 const woods=[['蜜色','#c98a55','#b1703d','#f4dcae'],['深棕','#8a5a3a','#6d432c','#e8c89a'],['白漆','#e8e0d0','#cfc4b0','#f8f4ea'],['海藍','#4a7a98','#37607c','#d8ecf4']],cloths=['#c1512f','#2c6d78','#8a6ad0','#d99a35','#4a8a5a','#a95879']
 const cost=(i,n)=>Math.round(gear[i][2]*[1,1.8,3][n]),space=d=>[0,2,4,6][d.gear[2]]
 const start=()=>({gear:[0,0,0,0,0,0],tank:[],toured:0,meal:0,meals:0,look:[0,0]})
 const list=(v,n,fn)=>Array.isArray(v)&&v.length===n&&v.every(fn)
 const valid=(d,day=1e9)=>!!d&&typeof d==='object'&&Object.keys(d).length===6&&list(d.gear,6,n=>num(n,3))&&Array.isArray(d.tank)&&d.tank.length<=space(d)&&d.tank.every(n=>num(n,71))&&new Set(d.tank).size===d.tank.length
  &&num(d.toured,day)&&num(d.meal,day)&&num(d.meals,1e6)&&d.meals<=day&&list(d.look,2,n=>num(n,5))&&d.look[0]<4
 const level=(a,i)=>a?.cabin?.gear[i]??0
 // Everything the ship gets from its rooms, asked for by the sailing rules.
 const gain=(a,what,day=0)=>what==='voyage'?1+level(a,0)*.08:what==='casts'?level(a,1)+2*Number(!!day&&a?.cabin?.meal===day):what==='price'?1+level(a,3)*.04:what==='safe'?level(a,4)*3:what==='rare'?level(a,5)*3:0
 const guests=d=>d.tank.reduce((n,i)=>n+3+(i%6)*2,0)
 function act(a,s,op,i=0,j=0){
  const day=s.day,d=structuredClone(a.cabin);let coins=0,bread=s.bread
  if(s.end!==-1||!valid(a.cabin,day))return false
  if(op==='fit'){if(!num(i,5)||d.gear[i]>2||a.seafaring.hull<gear[i][1])return false;coins=-cost(i,d.gear[i]);d.gear[i]++}
  else if(op==='keep'){if(!num(i,71)||!a.seafaring.best[i]||d.tank.includes(i)||d.tank.length>=space(d))return false;d.tank.push(i)}
  else if(op==='free'){if(!d.tank.includes(i))return false;d.tank=d.tank.filter(k=>k!==i)}
  else if(op==='tour'){if(d.toured===day||!d.tank.length)return false;d.toured=day;coins=guests(d)}
  else if(op==='meal'){if(d.meal===day||bread<1||!a.seafaring.crew.length)return false;d.meal=day;d.meals++;bread--}
  else if(op==='look'){if(!num(i,1)||!num(j,i?5:3)||d.look[i]===j)return false;d.look[i]=j}
  else return false
  if(a.home.coins+coins<0||a.home.coins+coins>1e12||!valid(d,day))return false
  a.cabin=d;a.home.coins+=coins;s.bread=bread
  return true
 }

 // ---- The ship from the inside. Rooms stand in a row from the stern to the bow.
 const H=17,R=11,first=4,top=5,low=13,width=n=>first*2+(n+1)*R+3
 const room=x=>Math.floor((x-first)/R)
 const left=k=>first+k*R
 // Solid things, relative to the left wall of each room.
 const solid=[[[1,8,3,8],[7,8,9,8]],[[1,8,5,8],[7,11,8,11]],[[1,8,5,8],[7,8,9,9]],[[1,8,2,9],[7,8,8,9],[4,12,5,12]],[[6,8,8,9],[1,11,2,11]]]
 const plan=n=>(x,y)=>{
  const k=room(x),u=(x-first)-k*R
  if(k<0||k>n||y<8||y>low)return false
  if(u===0)return k>0&&y>=10&&y<=11
  return !solid[k].some(([a,b,p,q])=>u>=a&&u<=p&&y>=b&&y<=q)
 }
 const lines=[
  ['今天的風會在下午轉向，我先把舵調好了。','你走路的聲音，我在上面就聽得出來。','要出港了嗎？說一聲就好。'],['剛才有一條魚跟著船走了很久。','我把昨天看到的燈都記下來了，一共十一盞。','上面風大，下來喝口熱的。'],
  ['鍋子不要動，那是晚餐。','海上煮湯要少放鹽，風會幫你加。','誰偷吃了一塊起司？我沒有生氣，我只是想知道。'],['繩子收好，人就安全。','我第一次出海的時候，也吐了三天。','這艘船的脾氣很好，你要多跟它說話。'],
  ['帆補好了，補丁是貓的形狀。','布料會記得每一場風。','我在縫你的旗子，再等兩針。'],['這裡有一塊海沒有名字，我先寫你的。','地圖畫錯了，但錯得很漂亮。','左邊第三個抽屜不要開，裡面是我的午睡。'],
  ['魚也會想家，所以我都挑清醒的時候放。','今天的浪適合釣深的。','線要順著牠，不要硬拉。'],['我在寫一首給引擎聽的曲子。','晚上我會吹一段，睡不著的人可以聽。','你哼的那個調子，借我用。'],
  ['手伸出來我看看。嗯，沒事，去玩吧。','暈船的時候，看遠一點的地方。','我的藥箱裡一半是糖果，別說出去。'],['它今天轉得很順，像在笑。','油加滿了，螺絲也數過了。','你聽，這個聲音就是一切正常。']
 ]
 function floor2(n,d){
  const [,a,b,w]=woods[d.look[0]],cloth=cloths[d.look[1]],x0=first*16,x1=(first+(n+1)*R+1)*16
  // Hull: planks curving in to the stern and the bow.
  for(let v=0;v<H*16-22;v++){const e=Math.max(0,Math.abs(v-H*8+4)-86),l=x0-18+e*.7-Math.min(0,0),r=x1+42-(Math.abs(v-H*8+4)/110)**2*60-e*.5;if(v<54)continue;box(l-2,v,r-l+4,1,ink);box(l,v,r-l,1,v%8<1?b:v<62||v>226?'#fffaf0':a)}
  // Portholes stop where the hull curves up to the bow.
  for(let x=x0+14;x<=x1-40;x+=56){oval(x,239,5,5,ink);oval(x,239,4,4,'#9fdcea');oval(x-1,238,1,1,'#fff')}
  for(let k=0;k<=n;k++){
   const x=left(k)*16
   box(x,64,R*16,64,w);for(let j=0;j<R*2;j+=2)box(x+j*8,64,8,64,'#00000008');box(x,64,R*16,4,cloth);box(x,120,R*16,8,b)
   for(let j=0;j<12;j++)for(let i=0;i<R;i++){box(x+i*16,128+j*8,16,8,(i+j)%2?a:b==='#cfc4b0'?'#efe8da':woods[d.look[0]][1]);box(x+i*16,128+j*8,16,1,'#ffffff30');if((i*3+j)%5===0)box(x+i*16,128+j*8,1,8,'#00000030')}
   box(x,64,16,160,ink);box(x+1,65,14,158,b);if(k){box(x,152,16,40,a);box(x,150,16,3,ink);box(x-2,192,20,3,ink)}
   if(k<=n)for(const u of [3,7]){if(k===2&&u<6)continue;oval(x+u*16+8,88,11,11,ink);oval(x+u*16+8,88,9,9,'#d9b45a');oval(x+u*16+8,88,7,7,'#8fd0ee');box(x+u*16+2,90,13,4,'#3a93b4');box(x+u*16+4,84,4,2,'#ffffff')}
  }
  const e=x1-16;box(e,64,16,160,ink);box(e+1,65,14,158,b);box(x0,224,x1-x0,4,ink)
 }
 const stuff={
  chart(x,y,n){box(x-24,y-16,49,17,ink);box(x-23,y-15,47,9,'#e8c890');box(x-23,y-6,47,6,'#8a5a3a');box(x-17,y-20,32,9,'#fffaf0');for(let j=0;j<4;j++)box(x-14+j*7,y-18+j%2*3,4,1,'#2f93b0');line(x-12,y-13,x+10,y-17,'#e2495f');if(n>1){oval(x+18,y-20,5,5,ink);oval(x+18,y-20,4,4,'#4bb4d6');box(x+16,y-21,3,3,'#8cc46f')}if(n>2){box(x-23,y-27,6,12,ink);box(x-22,y-26,4,9,'#ffe27a')}},
  bunk(x,y,cloth){box(x-22,y-20,45,21,ink);box(x-21,y-19,43,16,'#fffaf0');box(x-10,y-19,32,16,cloth);box(x-10,y-19,32,2,'#ffffff70');box(x-19,y-16,8,10,'#e8f0f4');box(x-21,y-3,43,3,'#7a4630')},
  stove(x,y,n,t){box(x-38,y-22,78,23,ink);box(x-37,y-21,76,6,'#e8e0d0');box(x-37,y-15,76,15,'#8a5a3a');if(!n){box(x-14,y-18,28,3,'#cfc4b0');return}box(x-14,y-28,30,28,ink);box(x-13,y-27,28,8,'#5a5468');for(const u of [-6,8]){oval(x+u,y-24,5,2,'#ff7a3a');box(x+u-4,y-32,9,7,ink);box(x+u-3,y-31,7,5,u>0?'#8fa6b2':'#c1512f')}for(let j=0;j<3;j++){const p=(t*.5+j/3)%1;c.globalAlpha=(1-p)*.6;oval(x-6+Math.round(sin(t*2+j)*2),y-34-p*20,2+p*2,2,'#fff');c.globalAlpha=1}box(x-10,y-15,22,11,'#ff9a4a');if(n>1)for(let j=0;j<4;j++)oval(x+24+j*4,y-24-j%2*3,3,3,['#e2495f','#ffd35d','#7fbf5a','#e8a02c'][j]);if(n>2){box(x-35,y-40,16,18,ink);box(x-34,y-39,14,16,'#c98a55');for(let j=0;j<4;j++)oval(x-31+j%2*7,y-34+(j>>1)*7,2,2,'#fffaf0')}},
  tank(x,y,d,t){const n=d.gear[2];box(x-39,y-52,80,54,ink);if(!n){box(x-38,y-51,78,52,'#7a5a44');for(let j=0;j<4;j++)box(x-38,y-40+j*12,78,1,'#5a4030');return}box(x-38,y-51,78,44,'#1f6a8a');box(x-38,y-51,78,16,'#2f8aac');box(x-38,y-14,78,7,'#e8d0a0');for(let j=0;j<8;j++)for(let q=0;q<4;q++)box(x-34+j*10+Math.round(sin(t*2+q+j)),y-16-q*4,2,4,['#4f9a5a','#e2798f'][j%2]);c.save();c.beginPath();c.rect(x-38,y-51,78,44);c.clip();d.tank.forEach((k,j)=>{const w=26,m=(t*(5+j*1.7)+j*23)%(w*4),f=m<w*2?1:-1,u=f>0?m-w:w*3-m;Seafaring.swim(x+u,y-44+j%3*11+Math.round(sin(t+j)*2),k,.75,f)});c.restore();for(let j=0;j<5;j++)box(x-30+j*15,y-20-(t*9+j*7)%28,2,2,'#c8f0f4');box(x-38,y-51,78,1,'#ffffff90');box(x-38,y-7,78,7,'#8a5a3a')},
  ice(x,y,n){box(x-22,y-30,45,31,ink);box(x-21,y-29,43,29,n?'#d8ecf4':'#a89a88');box(x-21,y-16,43,1,'#8fa6b2');box(x+12,y-26,3,7,'#8fa6b2');box(x+12,y-12,3,7,'#8fa6b2');if(n)for(let j=0;j<n*2;j++){oval(x-15+j*6,y-32,4,3,['#8fb4c8','#e8a07a','#c8d8a0'][j%3])}},
  hammock(x,y,n,cloth,t){const q=Math.round(sin(t*1.2)*1);for(const u of [-14,14])box(x+u,y-40,3,41,ink);if(!n){box(x-12,y-6,26,6,'#8a5a3a');return}for(let j=0;j<28;j++){const v=Math.round(Math.sin(j/27*Math.PI)*8)+q;box(x-13+j,y-28+v,1,7,ink);box(x-13+j,y-27+v,1,5,j%4<2?cloth:'#fffaf0')}if(n>1){box(x-8,y-30+q,9,5,'#fffaf0')}},
  scope(x,y,n,t){box(x-20,y-3,42,4,ink);if(!n){box(x-8,y-14,18,12,'#8a5a3a');return}line(x-10,y-3,x,y-22,ink,3);line(x+12,y-3,x+2,y-22,ink,3);for(let j=0;j<9;j++){line(x-14+j,y-14+j,x+16+j,y-38+j,j===0||j===8?ink:'#d9b45a',2)}oval(x+20,y-34,5,6,ink);oval(x+20,y-34,3,4,'#9fdcea');if(n>1)box(x-17,y-12,7,7,'#c1512f');if(n>2&&sin(t*2)>0){box(x+30,y-52,1,5,'#fff7c8');box(x+28,y-50,5,1,'#fff7c8')}}
 }
 function open(at){
  if(s.end!==-1)return panel('燈火仍明','看完祭典後再上船吧。')
  const n=()=>arch.seafaring.hull,d=()=>arch.cabin;let walk=plan(n())
  const redo=api=>{walk=plan(n());api.redraw()}
  const buy=(api,i)=>{const have=d().gear[i],[name,,,text]=gear[i],price=cost(i,Math.min(2,have));if(have>2)return api.say(name,text+'\n已經是最好的了。',i===2?[['挑魚進水族箱',()=>api.aside(()=>sheet(1))]]:[]);api.say(name+(have?'　'+have+' 級':''),text+'\n'+(have?'升級':'裝上')+'要 '+price+' 貝幣。',[[(have?'升級':'裝上')+' '+price+' 貝',()=>{const wrong=Sheet.save(()=>act(arch,s,'fit',i));if(wrong)return api.note(arch.home.coins<price?'貝幣還不夠，還差 '+(price-arch.home.coins)+'。':wrong);Sound.work('hammer');api.perform('hammer',()=>{redo(api);api.note(name+' '+d().gear[i]+' 級。'+text)})}],...(i===2&&have?[['挑魚進水族箱',()=>api.aside(()=>sheet(1))]]:[])],'先不用')}
  // Each room has a few places to stand, and nobody shares one.
  const places=[[[3,11],[9,10],[8,12]],[[3,11],[9,10],[5,12]],[[5,11],[9,12],[2,12]],[[8,11],[2,11],[9,12]],[[5,10],[9,12],[4,12]]]
  const mates=()=>{const full={};return arch.seafaring.trip?[]:arch.seafaring.crew.map(k=>{let r=Math.min(n(),[0,0,1,2,3,0,2,3,4,2][k]);while((full[r]??0)>2)r=(r+1)%(n()+1);const [u,y]=places[r][full[r]??0];full[r]=(full[r]??0)+1;return {k,x:left(r)+u,y}})}
  const crew=(api,k)=>{const [name,job]=Seafaring.crew[k],rows=[];if(d().meal!==s.day&&s.bread)rows.push(['分大家一個麵包',()=>{const wrong=Sheet.save(()=>act(arch,s,'meal'));if(wrong)return api.note(wrong);chime([523,659,784]);api.perform('give',()=>api.note('大家吃飽了，今天可以多釣兩竿。'))}]);api.say(name+'　'+job,'「'+lines[k][hash(s.day,k)%3]+'」'+(d().meal===s.day?'\n「早上那個麵包真好吃。」':''),rows)}
  const world={id:'cabin',name:'船艙',w:width(4),h:H,start:at??[left(0)+5,12],tune:-1,exit:'下船',view:290,tall:380,indoor:true,
   title:()=>Seafaring.hulls[n()][0]+' · '+rooms[Math.max(0,Math.min(n(),room(Math.round(Stroll.live?.p.x??9))))],
   walk:(x,y)=>walk(x,y),foot:()=>'bridge',frame:()=>[0,16,(first*2+(n()+1)*R+3)*16,H*16],
   stamp:()=>[n(),d().gear,d().look].join(),
   back(ox,oy,t,w,h){box(0,0,w,h,'#2f93b0');for(let j=0;j<46;j++){const x=((j*97+t*9)%(w+40))-20,y=(j*53)%h;box(x,y,10,1,'#a9e8ee80');box(x+3,y+2,6,1,'#1f7a9880')}},
   floor(){floor2(n(),d())},
   sprites(t){
    const g=d(),cloth=cloths[g.look[1]],l=[],add=(k,u,y,fn)=>{if(k<=n())l.push([y+.4,(ox,oy)=>fn((left(k)+u)*16+8-ox,y*16+14-oy),left(k)+u])}
    add(0,2,8,(x,y)=>g.gear[0]?stuff.chart(x,y,g.gear[0]):(box(x-24,y-14,49,15,ink),box(x-23,y-13,47,8,'#c98a55'),box(x-23,y-5,47,5,'#8a5a3a')));add(0,8,8,(x,y)=>stuff.bunk(x,y,cloth))
    add(1,3,8,(x,y)=>stuff.stove(x,y,g.gear[1],t));add(1,7,11,(x,y)=>{shadow(x+8,y,16);box(x-8,y-14,33,8,ink);box(x-7,y-13,31,6,'#e8b272');box(x-4,y-6,3,6,ink);box(x+18,y-6,3,6,ink);oval(x+8,y-13,6,2,'#fffaf0');if(g.meal===s.day)oval(x+8,y-15,3,2,'#d99a4a')})
    add(2,3,8,(x,y)=>stuff.tank(x,y,g,t));add(2,8,9,(x,y)=>stuff.ice(x,y,g.gear[3]))
    add(3,1,9,(x,y)=>stuff.hammock(x+8,y,g.gear[4],cloth,t));add(3,7,9,(x,y)=>stuff.hammock(x+8,y,g.gear[4],cloth,t+1));add(3,4,12,(x,y)=>{box(x-6,y-12,29,13,ink);box(x-5,y-11,27,11,'#a5663c');box(x-5,y-7,27,1,'#7a4630');box(x+7,y-8,4,4,'#ffd35d')})
    add(4,7,9,(x,y)=>stuff.scope(x,y,g.gear[5],t));add(4,1,11,(x,y)=>{box(x-6,y-12,29,12,ink);box(x-5,y-11,27,6,cloth);box(x-5,y-5,27,4,'#7a4630')})
    for(const m of mates())l.push([m.y,(ox,oy)=>{const p=Stroll.live?.p,near=p&&Math.hypot(p.x-m.x,p.y-m.y)<3;Wardrobe.figure(m.x*16+8-ox,m.y*16+14-oy,look(m.k),0,t+m.k,near?Math.sign(Math.round(p.x-m.x)):0,1)},m.x])
    if(arch.home.cat&&arch.following&&!arch.errand.out)l.push([12.6,(ox,oy)=>Homestead.cat((left(0)+3)*16+8-ox,12.6*16+12-oy,arch.homestead.cat[3],0,1,true,t),left(0)+3])
    return l
   },
   under(ox,oy,t){for(let k=0;k<=n();k++){const x=(left(k)+5)*16+8-ox,y=66-oy,q=Math.round(sin(t*1.1+k)*3);line(x,y,x+q,y+16,ink);box(x+q-4,y+15,9,9,ink);box(x+q-3,y+16,7,7,'#ffe27a');c.globalAlpha=.1;oval(x+q,y+80,42,18,'#fff2b0');c.globalAlpha=1}},
   stops(){
    const l=[{name:'舷梯',verb:'走下',x:left(0)+5,y:13,up:8,fn:api=>api.close()},{name:gear[0][0],verb:'查看',x:left(0)+2,y:8,up:36,wide:2.2,fn:api=>buy(api,0)},{name:'航海計畫',verb:'安排',x:left(0)+5,y:8,up:34,wide:1.6,fn:api=>api.aside(()=>Seafaring.open(2))},{name:'床鋪與布置',verb:'整理',x:left(0)+8,y:8,up:34,wide:2.2,fn:api=>api.aside(()=>sheet(2))}]
    if(n()>0)l.push({name:gear[1][0],verb:'查看',x:left(1)+3,y:8,up:46,wide:2.6,fn:api=>buy(api,1)},{name:'餐桌',verb:'坐到',x:left(1)+7,y:11,up:26,wide:2,fn:api=>mates().length?crew(api,mates()[0].k):api.say('餐桌',arch.seafaring.trip?'船員都出海了，桌上留著一張字條：「馬上回來。」':'還沒有船員。到造船塢雇人，這張桌子才會熱鬧。')})
    if(n()>1)l.push({name:gear[2][0],verb:'看',x:left(2)+3,y:8,up:58,wide:2.6,fn:api=>d().tank.length&&d().toured!==s.day?api.say(gear[2][0],'碼頭的孩子排隊想看魚。開放參觀可以收 '+guests(d())+' 貝幣。',[['開放參觀',()=>{const g=guests(d()),wrong=Sheet.save(()=>act(arch,s,'tour'));if(wrong)return api.note(wrong);chime();api.note('孩子們的鼻子貼在玻璃上。貝幣 +'+g)}],['挑魚進水族箱',()=>api.aside(()=>sheet(1))],['設備',()=>buy(api,2)]],'等一下'):buy(api,2)},{name:gear[3][0],verb:'打開',x:left(2)+8,y:9,up:40,wide:2.2,fn:api=>buy(api,3)})
    if(n()>2)l.push({name:gear[4][0],verb:'整理',x:left(3)+2,y:9,up:46,wide:2.2,fn:api=>buy(api,4)},{name:'船員的木箱',verb:'查看',x:left(3)+4,y:12,up:24,wide:2,fn:api=>api.say('船員的木箱',['裡面有一疊沒寄出去的明信片。','一雙沒織完的襪子，尺寸很大。','一副少了紅心七的撲克牌。','一罐沙子，標籤寫著「老家」。'][hash(s.day,5)%4])})
    if(n()>3)l.push({name:gear[5][0],verb:'看',x:left(4)+7,y:9,up:50,wide:2.4,fn:api=>buy(api,5)},{name:'窗邊座位',verb:'坐在',x:left(4)+2,y:11,up:26,wide:2,fn:api=>api.perform('sit',()=>api.note(['遠遠看得到家裡的屋頂。','一群海豚從左邊游到右邊。','雲的影子慢慢爬過海面。','什麼都不做，也是航海的一部分。'][hash(s.day,8)%4]))})
    for(const m of mates())l.push({name:Seafaring.crew[m.k][0],verb:'和',x:m.x,y:m.y,up:34,person:true,fn:api=>crew(api,m.k)})
    return l
   }}
  Stroll.open(world);return true
 }
 // Crew faces come from the wardrobe, one fixed outfit each.
 const looks=new Map(),look=k=>{if(!looks.has(k)){const h=j=>hash(k,j,211);looks.set(k,[[1,2,3,6,5,8,1,4,7,2][k],h(2)%16,[1,4,2,6,3,0,5,4,6,2][k],h(4)%16,[8,3,4,14][h(5)%4],h(6)%6,h(7)%10,h(8)%6,[0,2,0,1,3,0,0,5,0,1][k],h(10)%16,h(11)%16,h(12)%6,h(13)%16,h(14)%6,h(15)%16])}return looks.get(k)}
 function fit(sh){
  const d=arch.cabin,n=arch.seafaring.hull
  sh.el(sh.body,'p','船越大，艙房越多。現在是'+Seafaring.hulls[n][0]+'，有'+rooms.slice(0,n+1).join('、')+'。')
  const grid=sh.row('cards wide');gear.forEach(([name,r,,text],i)=>{const v=d.gear[i],ok=n>=r,b=sh.card(grid,name+'　'+v+' / 3',ok?text:'換成'+Seafaring.hulls[r][0]+'才有'+rooms[r]+'。',()=>{box(0,0,96,60,woods[d.look[0]][3]);box(0,44,96,16,woods[d.look[0]][1]);const q=Math.max(1,v);[()=>stuff.chart(48,50,q),()=>stuff.stove(48,54,q,0),()=>stuff.tank(48,55,{gear:[0,0,q],tank:d.tank},1),()=>stuff.ice(48,54,q),()=>stuff.hammock(48,54,q,cloths[d.look[1]],0),()=>stuff.scope(42,54,q,0)][i]()},96,60);if(!v)b.classList.add('dim');sh.button(b,v>2?'最高級':v?'升級 '+cost(i,v)+' 貝':'裝上 '+cost(i,0)+' 貝',()=>sh.act(()=>act(arch,s,'fit',i),name+'裝好了。'),{cls:'main',off:v>2||!ok||arch.home.coins<cost(i,v)})})
 }
 function tank(sh){
  const d=arch.cabin,room2=space(d)
  if(!d.gear[2]){sh.el(sh.body,'p','先在船艙裝上大水族箱。貨運帆船以上才放得下。');return}
  const view=sh.canvas(sh.row('hero'),92,58,()=>{},'水族箱'),show=()=>Sheet.ink(view,()=>{const t=Motion.calm()?0:performance.now()/1000;box(0,0,92,58,'#8a5a3a');stuff.tank(45,55,arch.cabin,t)});show();sh.every(90,show)
  sh.el(sh.body,'p','養了 '+d.tank.length+' / '+room2+' 條。每天開放參觀一次，可以收 '+guests(d)+' 貝幣，越稀有的魚越多人看。')
  if(d.tank.length)sh.button(sh.row(),d.toured===s.day?'今天參觀過了':'開放參觀',()=>sh.act(()=>act(arch,s,'tour'),()=>{chime();return '孩子們的鼻子貼在玻璃上。'}),{cls:'main',off:d.toured===s.day})
  const grid=sh.row('cards');arch.seafaring.best.forEach((cm,i)=>{if(!cm)return;const on=d.tank.includes(i),b=sh.card(grid,Seafaring.fish[i],cm+' 公分',()=>{box(0,0,48,36,'#2f8aac');Seafaring.swim(24,18,i,1,1)});if(on)b.classList.add('gold');sh.button(b,on?'放回大海':'放進來',()=>sh.act(()=>act(arch,s,on?'free':'keep',i),on?'牠甩了甩尾巴，游走了。':'牠在水草旁邊轉了一圈。'),{off:!on&&d.tank.length>=room2})})
  if(!arch.seafaring.best.some(Boolean))sh.el(sh.body,'p','還沒有釣過海魚。')
 }
 function paintRoom(sh){
  const d=arch.cabin
  sh.canvas(sh.row('hero'),216,128,()=>{box(0,0,216,128,'#2f93b0');c.save();c.translate(-44,-58);floor2(0,d);stuff.bunk((left(0)+8)*16+8,8*16+14,cloths[d.look[1]]);stuff.chart((left(0)+2)*16+8,8*16+14,Math.max(1,d.gear[0]));Wardrobe.figure((left(0)+5)*16+8,10*16+6,Wardrobe.current(),0,0,0,1);c.restore()},'船艙的樣子')
  sh.el(sh.body,'h3','木料');const r=sh.row();woods.forEach(([n],i)=>sh.button(r,n,()=>sh.act(()=>act(arch,s,'look',0,i),'換好了。'),{on:d.look[0]===i}))
  sh.el(sh.body,'h3','布料');const q=sh.row();cloths.forEach((col,i)=>{const b=sh.button(q,'',()=>sh.act(()=>act(arch,s,'look',1,i),'換好了。'),{on:d.look[1]===i,cls:'dot'});b.style.background=col;b.setAttribute('aria-label','布料 '+(i+1))})
 }
 const sheet=(tab=0)=>Sheet.open({id:'cabin',title:'我的船艙',tabs:['設備','水族箱','布置'],tab,paint:sh=>[fit,tank,paintRoom][sh.tab](sh)})
 return {rooms,gear,start,valid,act,gain,cost,space,guests,plan,left,width,low,open,sheet,stuff,look,woods,floor:floor2}
})()
if(typeof module!=='undefined')module.exports=Cabin
