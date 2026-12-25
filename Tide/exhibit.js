'use strict'
// The exhibition hall: twenty-four plinths for anything worth keeping, a wall of badges, and visitors who have opinions.
const Exhibit=(()=>{
 const W=34,H=21,num=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m
 const hash=(...v)=>(typeof module==='undefined'?Homestead:require('./homestead.js')).hash(...v)
 // A thing on show is its kind times a hundred plus its number.
 const types=['海魚','海底遺物','徽章','小舖紀念品','貓咪帶回來的','獎盃','故事信物'],sizes=[72,15,60,30,10,6,18]
 const names=code=>{const t=Math.floor(code/100),i=code%100;return t===0?Seafaring.fish[i]:t===1?Deep.relics[Math.floor(i/5)][i%5][0]:t===2?'徽章 '+Album.list[i][0]:t===3?Parlor.goods[Math.floor(i/3)][i%3][0]:t===4?Errand.list[i].gift:t===5?['釣魚大賽金牌','釣魚大賽銀牌','釣魚大賽銅牌','品評會冠軍緞帶','品評會亞軍緞帶','品評會季軍緞帶'][i]:Trail.tokens[i]}
 function owns(a,code){
  const t=Math.floor(code/100),i=code%100
  if(!num(code,618)||i>=sizes[t])return false
  return t===0?a.seafaring.best[i]>0:t===1?!!(a.deep.relics[Math.floor(i/5)]>>i%5&1):t===2?a.album.days[i]>0:t===3?!!(a.parlor.bought[Math.floor(i/3)]>>i%3&1):t===4?!!(a.errand.gifts>>i&1):t===5?(i<3?a.derby.medals[i]:a.homestead.ribbons[i-3])>0:i<6?a.trail.at[i]===6:!!(a.trail.found>>i-6&1)
 }
 const all=a=>sizes.flatMap((n,t)=>Array.from({length:n},(_,i)=>t*100+i)).filter(k=>owns(a,k))
 const start=()=>({stands:Array(24).fill(-1),last:0,guests:0})
 const valid=(d,day=1e9)=>!!d&&typeof d==='object'&&Object.keys(d).length===3&&Array.isArray(d.stands)&&d.stands.length===24&&d.stands.every(k=>k===-1||num(k,618)&&k%100<sizes[Math.floor(k/100)])
  &&new Set(d.stands.filter(k=>k>=0)).size===d.stands.filter(k=>k>=0).length&&num(d.last,day)&&num(d.guests,1e9)
 const worth=k=>{const t=Math.floor(k/100),i=k%100;return [1+i%6,4,2,2+i%3*2,3,5,6][t]}
 // Each row of six is a little show of its own: all of one kind, or no two alike.
 const rows=d=>[0,1,2,3].map(r=>{const l=d.stands.slice(r*6,r*6+6),t=l.map(k=>k<0?-1:Math.floor(k/100));return t.includes(-1)?'':new Set(t).size===1?types[t[0]]+'專展':new Set(t).size===6?'什麼都有展':''})
 const score=d=>d.stands.reduce((n,k)=>n+(k<0?0:worth(k)),0)+rows(d).reduce((n,x)=>n+(x?x==='什麼都有展'?14:10:0),0)
 const crowd=d=>Math.min(9,Math.floor(score(d)/9)+Number(d.stands.some(k=>k>=0)))
 function act(a,s,op,i=0,k=-1){
  const day=s.day,d=structuredClone(a.exhibit);let coins=0
  if(s.end!==-1||!valid(a.exhibit,day))return false
  if(op==='set'){if(!num(i,23)||!owns(a,k)||d.stands[i]===k)return false;const j=d.stands.indexOf(k);if(j>=0)d.stands[j]=-1;d.stands[i]=k}
  else if(op==='clear'){if(!num(i,23)||d.stands[i]<0)return false;d.stands[i]=-1}
  else if(op==='open'){if(d.last===day||!d.stands.some(k=>k>=0))return false;d.last=day;d.guests+=crowd(d);coins=score(d)}
  else if(op==='fill'){const rest=all(a).filter(k=>!d.stands.includes(k)).sort((x,y)=>worth(y)-worth(x));if(!rest.length||!d.stands.includes(-1))return false;d.stands=d.stands.map(k=>k<0?rest.shift()??-1:k)}
  else return false
  if(a.home.coins+coins>1e12||!valid(d,day))return false
  a.exhibit=d;a.home.coins+=coins
  return true
 }
 const spot=i=>[4+i%6*5+(i%6>2?1:0),7+Math.floor(i/6)*3]
 const plinth=new Set(Array.from({length:24},(_,i)=>spot(i).join()))
 const walk=(x,y)=>x>0&&x<W-1&&y>5&&y<H-1&&!plinth.has(x+','+y)||(x===16||x===17)&&y===H-1

 // ---- Pictures. A thing stands on the point given.
 function thing(code,x,y,t=0){
  const k=Math.floor(code/100),i=code%100
  c.save();c.translate(x,y)
  if(k===0){oval(0,-1,9,2,'#00000030');Seafaring.swim(0,-9,i,.8,1)}
  if(k===1){const n=Math.floor(i/5),q=['#f0a0a8','#c8d2dc','#7ff6e8'][n],j=i%5;oval(0,-1,7,2,'#00000030');if(j===0){box(-7,-8,15,7,ink);box(-6,-7,13,5,q);for(let m=0;m<5;m++)box(-5+m*3,-4,1,4,ink)}else if(j===1){oval(0,-9,8,8,ink);oval(0,-9,7,7,q);oval(-2,-11,2,2,'#fff')}else if(j===2){box(-2,-14,4,13,ink);box(-1,-13,2,11,q);oval(0,-15,4,4,ink);oval(0,-15,2,2,q);box(1,-5,5,2,q)}else if(j===3){box(-5,-12,11,12,ink);box(-4,-11,9,10,q);box(-2,-16,5,5,ink);box(-1,-15,3,4,'#c98a55')}else{for(let m=0;m<12;m++)box(-m*.7,-15+m,m*1.4+1,1,m%3?q:'#fff');box(-8,-3,17,2,q)}}
  if(k===2){c.translate(0,-13);c.scale(.62,.62);Album.badge(0,0,i,true,t)}
  if(k===3)Parlor.keepsake(Math.floor(i/3),i%3,0,0)
  if(k===4)Errand.gift(i,0,0)
  if(k===5){const q=['#ffd35d','#d8e0e8','#d99a5e'][i%3];if(i<3){box(-6,-3,13,3,ink);box(-2,-8,5,6,ink);box(-1,-8,3,5,q);for(let j=0;j<8;j++){box(-7+j*.5,-17+j,15-j,1,ink);box(-6+j*.5,-17+j,13-j,1,q)}for(const f of [-9,7])box(f,-16,3,5,q)}else{oval(0,-13,7,7,ink);oval(0,-13,6,6,q);oval(0,-13,3,3,'#fff');line(-3,-7,-5,0,q,3);line(2,-7,4,0,q,3)}}
  if(k===6)Trail.token(i,0,0,t)
  c.restore()
 }
 const praise=['我每個禮拜都來看這個。','這個讓我想起一個人。','你怎麼找到的？真的假的？','我奶奶以前也有一個，沒這麼漂亮。','我站在這裡很久了，你不用管我。','如果它會說話，應該會很吵。','可以摸嗎？……我知道，不行。','我決定下輩子要當這個。']
 const seats=i=>{const [x,y]=spot(hash(s.day,i,3)%24);return [x+(i%2?1:-1),y+1]}
 function room(sh2,i,api){
  Sheet.open({id:'stand',title:'第 '+(i+1)+' 座展示臺',tabs:['全部',...types],tab:0,paint(sh){
   const d=arch.exhibit,now=d.stands[i],list=all(arch).filter(k=>!sh.tab||Math.floor(k/100)===sh.tab-1)
   sh.el(sh.body,'p',now<0?'挑一樣東西擺上來。':'現在擺著「'+names(now)+'」。')
   if(now>=0)sh.button(sh.row(),'收起來',()=>sh.act(()=>act(arch,s,'clear',i),'收回庫房了。'))
   if(!list.length)sh.el(sh.body,'p',['還沒有東西可以展示。釣到的魚、海底遺物、徽章、小舖紀念品都能擺上來。','到船上釣一條海魚。','潛進海底找回失物。','到「成就與年報」領取徽章。','到小舖街多坐幾天，老闆會賣給你。','派貓咪出任務。','參加釣魚大賽或牧場品評會。','完成一段連環心事。'][sh.tab])
   const grid=sh.row('cards');for(const k of list){const at=d.stands.indexOf(k),e=sh.card(grid,names(k),types[Math.floor(k/100)]+(at>=0?'　擺在第 '+(at+1)+' 座':''),()=>{box(0,0,48,36,'#e8e0f0');box(0,30,48,6,'#8a7a9a');thing(k,24,30)});if(at===i)e.classList.add('gold');sh.button(e,at===i?'就是它':'擺這個',()=>{if(sh.act(()=>act(arch,s,'set',i,k),'擺好了。'))chime()},{off:at===i,cls:'main'})}
  }})
 }
 function open(from){
  if(s.end!==-1)return panel('燈火仍明','看完祭典後再來看展吧。')
  const d=()=>arch.exhibit
  Stroll.open({id:'exhibit',name:'展示廳',w:W,h:H,start:from??[16,18],tune:-1,exit:'出館',view:280,tall:400,indoor:true,
   title:()=>'展示廳　'+d().stands.filter(k=>k>=0).length+' / 24 件　人氣 '+score(d()),walk,foot:()=>'stairs',frame:()=>[-20,-10,W*16+40,H*16+40],
   stamp:()=>arch.album.days.map(Number).filter(Boolean).length,
   back(ox,oy,t,w,h){box(0,0,w,h,'#1c1a2e')},
   floor(){
    box(-4,0,W*16+8,H*16,ink);box(0,0,W*16,96,'#5a4a78');for(let j=0;j<W;j++)box(j*16,0,8,96,'#625284');box(0,0,W*16,5,'#d9b45a');box(0,86,W*16,10,'#3f3458');box(0,86,W*16,1,'#d9b45a')
    for(let v=6;v<H;v++)for(let u=0;u<W;u++){box(u*16,v*16,16,16,(u+v)%2?'#e4dce8':'#d8cee0');box(u*16,v*16,16,1,'#ffffff60')}
    box(15*16,96,4*16,(H-6)*16,'#8f3a4a');box(15*16+3,96,4*16-6,(H-6)*16,'#b04a58');for(let v=6;v<H;v++)box(15*16+3,v*16+7,4*16-6,1,'#c25a66')
    // Every badge that was earned hangs on the back wall.
    for(let i=0;i<60;i++){const x=22+i%30*17+(i%30>14?4:0),y=26+Math.floor(i/30)*30;box(x-7,y-11,15,24,'#4a3c66');c.save();c.translate(x,y-1);c.scale(.42,.42);Album.badge(0,0,i,arch.album.days[i]>0,0);c.restore()}
    box(0,0,3,H*16,ink);box(W*16-3,0,3,H*16,ink)
   },
   sprites(t){
    const l=[]
    for(let i=0;i<24;i++){const [x,y]=spot(i),k=d().stands[i];l.push([y+.3,(ox,oy)=>{const a=x*16+8-ox,b=y*16+15-oy;shadow(a,b,12);box(a-10,b-17,21,18,ink);box(a-9,b-16,19,16,'#f4eef8');box(a-9,b-16,19,3,'#ffffff');box(a-9,b-3,19,3,'#c8bcd4');if(k>=0){thing(k,a,b-15,t);box(a-5,b-10,11,4,'#d9b45a')}else{box(a-3,b-11,7,1,'#a89ab8');box(a,b-14,1,7,'#a89ab8')}},x])}
    for(let i=0;i<crowd(d());i++){const n=hash(s.day,i,9)%100,[x,y]=seats(i);l.push([y,(ox,oy)=>Townsfolk.draw(n,x*16+8-ox,y*16+14-oy,0,t+i,i%2?-1:1,-1),x])}
    return l
   },
   under(ox,oy,t){for(let i=0;i<24;i++){if(d().stands[i]<0)continue;const [x,y]=spot(i);c.globalAlpha=.13;for(let j=0;j<40;j++)box(x*16+8-ox-6-j*.2,y*16-32-oy+j,12+j*.4,1,'#fff6c8');c.globalAlpha=1}},
   stops(){
    const l=[{name:'大門',verb:'走出',x:16,y:20,up:8,wide:2,fn:api=>api.close()},{name:'徽章牆',verb:'欣賞',x:16,y:6,up:64,wide:2.4,fn:api=>api.aside(()=>Album.open())},
     {name:'售票口',verb:'打理',x:13,y:18,up:20,wide:1.8,fn:api=>api.say('售票口','累計 '+d().guests+' 位客人。今天的人氣是 '+score(d())+'。'+(rows(d()).some(Boolean)?'\n'+rows(d()).filter(Boolean).join('、')+'正在展出，人氣更高。':'\n同一排擺滿同一類，或六樣全都不同類，會變成主題展。'),[...(d().last!==s.day&&d().stands.some(k=>k>=0)?[['開門迎客',()=>{const n=score(d()),wrong=Sheet.save(()=>act(arch,s,'open'));if(wrong)return api.note(wrong);chime([523,659,784]);api.note('今天來了 '+crowd(d())+' 位客人，留下 '+n+' 貝幣。')}]]:[]),['把空位擺滿',()=>{const wrong=Sheet.save(()=>act(arch,s,'fill'));api.note(wrong?'沒有新的東西可以擺了。':'擺好了，記得慢慢調整。')}]])}]
    for(let i=0;i<24;i++){const [x,y]=spot(i),k=d().stands[i];l.push({name:k<0?'空的展示臺':names(k),verb:k<0?'布置':'看看',x,y,up:k<0?22:36,far:5,wide:1.5,fn:api=>api.aside(()=>room(null,i,api))})}
    for(let i=0;i<crowd(d());i++){const n=hash(s.day,i,9)%100,[x,y]=seats(i);l.push({name:Townsfolk.people[n].name,verb:'和',x,y,up:36,far:4,person:true,fn:api=>api.say(Townsfolk.people[n].name,'「'+praise[hash(s.day,i,5)%praise.length]+'」')})}
    return l
   }})
  return true
 }
 // The annex beside the museum.
 function house(x,y,time){
  shadow(x,y+1,50);box(x-48,y-44,97,45,ink);box(x-47,y-43,95,43,'#f0e8f4');for(let j=0;j<7;j++){box(x-44+j*14,y-38,8,32,'#fffaff');box(x-37+j*14,y-38,1,32,'#cfc0dc')}
  for(let j=0;j<13;j++){box(x-52+j*3,y-58+j,105-j*6+0,1,'#0000');box(x-j*4-2,y-62+j,j*8+5,1,ink);box(x-j*4-1,y-62+j,j*8+3,1,'#8a6ab0')}box(x-53,y-49,107,6,ink);box(x-52,y-48,105,4,'#d9b45a')
  box(x-10,y-26,21,27,ink);box(x-9,y-25,19,26,'#5a4a78');box(x-1,y-25,1,26,ink);for(const u of [-32,26])for(let j=0;j<2;j++){box(x+u-4,y-34+j*14,10,10,ink);box(x+u-3,y-33+j*14,8,8,'#ffe9a8')}
  const q=Math.round(sin(time*1.4)*2);for(const u of [-46,42]){box(x+u,y-74,2,28,ink);for(let j=0;j<8;j++)box(x+u+2,y-73+j,12-Math.abs(j-4)+q*(j%2),1,'#e2495f')}
 }
 return {types,start,valid,act,owns,all,names,score,rows,crowd,worth,spot,walk,open,thing,house}
})()
if(typeof module!=='undefined')module.exports=Exhibit
