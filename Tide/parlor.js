'use strict'
// Inside the ten little shops: each has its own room, its keeper, today's customers, a workbench and three things sold nowhere else.
const Parlor=(()=>{
 const W=17,H=13,num=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m
 const hash=(...v)=>(typeof module==='undefined'?Homestead:require('./homestead.js')).hash(...v)
 const need=[1,4,8],prices=[20,60,140]
 // Three keepsakes a shop: name=what is written on the card.
 const goods=`壓花書籤=去年春天的第一朵。|會唱歌的風信子=靠近聽，是很小聲的「早」。|永遠不謝的花環=藤子編了整整一個冬天。
口袋裡有口袋的手帕=摺起來可以放進自己裡面。|裁縫的銀頂針=仲夏說，它救過她一千次。|星空斗篷的一角=剩下的布，剛好夠做一個夢。
缺角的茶杯=茗茗說，缺口對著自己喝就好。|會變色的茶包=說謊的時候會變成藍色。|老茶樹的種子=要等三十年，但不急。
萬用鑰匙圈=掛什麼都不會掉，除了鑰匙。|走得比較慢的時鐘=給趕時間的人用。|阿歲的帳本第一冊=第一頁寫著：先記得笑。
小鐵貓=打鐵剩下的邊角，尾巴是意外。|不會生鏽的釘子=釘過整條小舖街。|星鐵鈴鐺=敲一下，隔壁島也聽得到。
麵包形狀的抱枕=聞起來真的像剛出爐。|百年老麵=每天要跟它說早安。|粉粉的祕密食譜=最後一行寫著：分一半給別人。
一句現成的道歉=空格自己填。|寫不完的筆=墨水是海的顏色。|沒有寄出的情書=信宜年輕時寫的，不准笑。
雨後的味道=打開三秒就要蓋上。|記得某個人的香水=每個人聞到的都不一樣。|空瓶子=香香說，裡面是「現在」。
會黏牙的友情=兩個人一起吃，會講不出話。|星星碎糖=據說真的是掉下來的。|不會化的糖鹿=小鹿照著自己做的。
畫眉的調色盤=上面的顏色已經沒辦法再調出來。|一張空白的畫=她說這是霧裡的海。|你的背影=不知道什麼時候畫的。`.split('\n').map(t=>t.split('|').map(r=>r.split('=')))
 const start=()=>({visits:Array(10).fill(0),last:Array(10).fill(0),bought:Array(10).fill(0)})
 const arr=(v,fn)=>Array.isArray(v)&&v.length===10&&v.every(fn)
 const valid=(d,day=1e9)=>!!d&&typeof d==='object'&&Object.keys(d).length===3&&arr(d.visits,n=>num(n,day))&&arr(d.last,n=>num(n,day))&&arr(d.bought,n=>num(n,7))
 const count=d=>d.bought.reduce((n,v)=>n+(v&1)+(v>>1&1)+(v>>2),0)
 function act(a,s,op,i=0,j=0){
  const day=s.day,d=structuredClone(a.parlor);let coins=0
  if(s.end!==-1||!num(i,9)||!valid(a.parlor,day))return false
  if(op==='visit'){if(d.last[i]===day)return false;d.last[i]=day;d.visits[i]++}
  else if(op==='buy'){if(!num(j,2)||d.bought[i]>>j&1||d.visits[i]<need[j])return false;d.bought[i]|=1<<j;coins=-prices[j]}
  else return false
  if(a.home.coins+coins<0||!valid(d,day))return false
  a.parlor=d;a.home.coins+=coins
  return true
 }
 const solid=[[1,4,3,4],[13,4,15,4],[5,6,11,6],[1,8,3,8],[13,8,15,8],[1,11,1,11],[15,11,15,11]]
 const walk=(x,y)=>x>0&&x<W-1&&y>3&&y<H-1&&!solid.some(([a,b,u,v])=>x>=a&&x<=u&&y>=b&&y<=v)&&!(y<6&&x>=5&&x<=11&&!(y===4))||x===8&&y===H-1
 const shades=[['#fbe4e8','#f6d4dc','#9a5a4a','#e8b890'],['#e4e6f6','#d8dcf0','#6a4a5a','#c99a72'],['#e0eee0','#d2e6d4','#5a4030','#b98a5a'],['#f8e8c4','#f2dcae','#8a5030','#d99a5e'],['#4a4458','#423c50','#2f2a3c','#7a7484'],['#fbe8c8','#f6dab0','#8a4a30','#d99a5e'],['#dfe6f4','#d2dcf0','#4a3a4a','#a87a5a'],['#f0e0f0','#e8d2ea','#6a4058','#c99a8a'],['#ffe6ea','#ffd8de','#a0506a','#f0c0a0'],['#e0f0f0','#d2e8ea','#5a4438','#c9a070']]
 // What hangs on the wall behind each counter, and what stands by the door.
 const wallArt=[
  (x,t)=>{for(let j=0;j<7;j++){const u=x-54+j*18,q=Math.round(sin(t*1.2+j));box(u,18,1,8,'#8a5a3a');oval(u+q,30,7,6,['#4f8a4e','#6fae52'][j%2]);for(const [a,b] of [[-3,0],[2,-2],[1,3]])oval(u+a+q,30+b,2,2,['#e2495f','#ffd35d','#c8a0f0','#ff9ab8'][(j+a+4)%4])}},
  (x)=>{for(let j=0;j<8;j++){box(x-52+j*13,18,11,26,ink);box(x-51+j*13,19,9,24,['#e2495f','#5a86b8','#e8c04a','#5a9a6a','#a95879','#f4ead2','#2c6d78','#e08a3a'][j]);box(x-51+j*13,19,2,24,'#ffffff50')}},
  (x,t)=>{for(let j=0;j<2;j++){box(x-52,28+j*14,104,3,'#7a4a30');for(let i=0;i<8;i++){box(x-48+i*13,18+j*14,9,10,ink);box(x-47+i*13,19+j*14,7,8,['#b8cf6a','#b8543a','#f0b0b8','#b98a4a','#7fae8a'][(i+j)%5]);box(x-46+i*13,22+j*14,5,3,'#fffaf0')}}},
  (x)=>{for(let j=0;j<2;j++){box(x-54,29+j*15,108,3,'#7a4a30');for(let i=0;i<9;i++){const u=x-50+i*12,k=(i*3+j*5)%5;if(k===0){box(u,20+j*15,7,9,'#d9b45a')}else if(k===1)oval(u+3,25+j*15,4,4,'#e2495f');else if(k===2){box(u,22+j*15,8,7,'#5ec0d2');box(u+2,19+j*15,3,3,ink)}else if(k===3){box(u+2,17+j*15,3,12,'#c98a55')}else{box(u,23+j*15,9,6,'#8a6ad0');box(u,25+j*15,9,1,'#fff')}}}},
  (x,t)=>{for(const [u,k] of [[-46,0],[-26,1],[-6,2],[16,0],[38,1]]){box(x+u,16,2,8,'#8f98a8');if(k===0){box(x+u-6,24,14,4,'#8f98a8');box(x+u,24,2,16,'#8a5a3a')}else if(k===1){for(let j=0;j<12;j++)box(x+u-4+Math.abs(j-6)*.3,24+j,1+Math.floor((12-j)*.6),1,'#c8d0dc')}else{line(x+u,24,x+u+6,40,'#c8d0dc',2);line(x+u+6,24,x+u,40,'#8f98a8',2)}}},
  (x,t)=>{for(let j=0;j<2;j++){box(x-54,29+j*15,108,3,'#7a4a30');for(let i=0;i<8;i++){oval(x-47+i*13,25+j*15,5,4,ink);oval(x-47+i*13,25+j*15,4,3,['#d99a4a','#f4d49a','#a8642a'][(i+j)%3]);line(x-49+i*13,23+j*15,x-46+i*13,26+j*15,'#fff0c8')}}},
  (x)=>{for(let j=0;j<5;j++)for(let i=0;i<9;i++){if((i*7+j*3)%4===0)continue;box(x-52+i*12,16+j*6,10,5,(i+j)%3?'#fffaf0':'#ffe0c8');box(x-44+i*12,17+j*6,2,2,['#e2495f','#2c6d78','#d99a35'][(i+j)%3])}},
  (x,t)=>{for(let j=0;j<2;j++){box(x-54,30+j*15,108,2,'#c9a0b8');for(let i=0;i<10;i++){const u=x-50+i*11,q=['#f8a8b8','#a8d8e8','#ffe08a','#c8a8f0','#a8e0c0'][(i*2+j)%5];box(u,22+j*15,7,8,ink);box(u+1,23+j*15,5,6,q);box(u+2,19+j*15,3,3,'#d9b45a')}}},
  (x,t)=>{for(let j=0;j<2;j++){box(x-54,31+j*15,108,2,'#c0607a');for(let i=0;i<7;i++){const u=x-46+i*15;box(u-5,19+j*15,12,12,ink);box(u-4,20+j*15,10,10,'#f4faff');for(let k=0;k<6;k++)oval(u-2+k%3*3,24+j*15+(k>>1)*2,1,1,['#e2495f','#ffd35d','#5ec0a8','#8a6ad0'][(k+i)%4]);box(u-4,17+j*15,10,3,'#e2798f')}}},
  (x,t)=>{for(const [u,v,w,h,k] of [[-52,16,22,28,0],[-26,18,30,22,1],[8,16,18,26,2],[30,18,24,24,3]]){box(x+u-2,v-2,w+4,h+4,ink);box(x+u-1,v-1,w+2,h+2,'#d9b45a');box(x+u,v,w,h,['#8fd0ee','#ffd9a8','#2a3560','#cfe8c0'][k]);box(x+u,v+h*.6,w,h*.4,['#3a93b4','#d98a4a','#1c2350','#6fae52'][k]);if(k===2)for(let j=0;j<7;j++)box(x+u+j*5%w,v+j*3%14,1,1,'#fff7c8');else oval(x+u+w*.7,v+6,3,3,'#fff0b0')}}
 ]
 const props=[
  (x,y,t,f)=>{for(let j=0;j<3;j++){box(x-14+j*10,y-9,9,10,ink);box(x-13+j*10,y-8,7,8,'#8fa6b2');for(let k=0;k<4;k++){line(x-10+j*10,y-8,x-14+j*10+k*3,y-18-k%2*3,'#4f8a4e');oval(x-14+j*10+k*3,y-19-k%2*3,2,2,[['#e2495f','#ffb0b8'],['#ffd35d','#fff6b0'],['#8a6ad0','#c8a8f0']][(j+f)%3][k%2])}}},
  (x,y,t,f)=>{box(x-1,y-6,3,7,ink);box(x-6,y,13,2,ink);for(let j=0;j<22;j++){const w=j<4?3:j<14?12-Math.abs(j-7)*.6:8+(j-14);box(x-w/2,y-28+j,w,1,f?'#e2798f':'#5a86b8')}oval(x,y-31,3,3,'#e8d0a8')},
  (x,y,t,f)=>{box(x-12,y-12,25,13,ink);box(x-11,y-11,23,11,'#7a4a30');oval(x,y-16,9,7,ink);oval(x,y-16,8,6,'#5f8f7a');box(x+8,y-19,6,2,'#5f8f7a');for(let j=0;j<3;j++){const p=(t*.5+j/3)%1;c.globalAlpha=(1-p)*.6;oval(x+12+Math.round(sin(t*2+j)*2),y-22-p*18,2,2,'#fff');c.globalAlpha=1}},
  (x,y,t,f)=>{box(x-14,y-16,29,17,ink);box(x-13,y-15,27,15,'#c98a55');box(x-13,y-8,27,1,'#8a5030');for(let j=0;j<5;j++)oval(x-10+j*5,y-17,3,3,[['#e2495f','#e8a02c'],['#7fbf5a','#d8d86a']][f][j%2])},
  (x,y,t,f)=>{if(f){box(x-16,y-26,33,27,ink);box(x-15,y-25,31,25,'#5a5468');oval(x,y-9,11,9,'#2a2030');oval(x,y-7,9,6,'#ff7a2a');oval(x,y-6,6,4,'#ffd05a');for(let j=0;j<4;j++)box(x-8+j*5,y-14-(t*20+j*7)%14,2,2,'#ffd05a')}else{box(x-6,y-6,13,7,ink);box(x-12,y-13,25,8,ink);box(x-11,y-12,23,4,'#a8b0bc');box(x-5,y-8,11,8,'#6a7282')}},
  (x,y,t,f)=>{if(f){box(x-17,y-30,35,31,ink);for(let j=0;j<5;j++)for(let i=0;i<4;i++)box(x-16+i*9-(j%2)*3,y-29+j*6,8,5,(i+j)%2?'#b0654a':'#c4775a');oval(x,y-9,11,8,'#2a1a18');oval(x,y-7,9,5,'#ff8a3a');for(const u of [-5,4])oval(x+u,y-7,4,2,'#e8b060')}else{for(let j=0;j<3;j++){box(x-14,y-24+j*9,29,2,'#8a5a3a');for(let i=0;i<4;i++)oval(x-10+i*7,y-26+j*9,3,2,'#d99a4a')}box(x-15,y-26,2,27,ink);box(x+14,y-26,2,27,ink)}},
  (x,y,t,f)=>{box(x-15,y-18,31,4,ink);box(x-14,y-18,29,2,'#a5663c');for(const u of [-13,11])box(x+u,y-14,3,15,ink);box(x-8,y-21,12,3,'#fffaf0');line(x+4,y-20,x+11,y-32,'#5a86b8',2);box(x+8,y-24,5,6,ink)},
  (x,y,t,f)=>{for(let j=0;j<3;j++){box(x-15,y-26+j*10,31,2,'#a8708a');for(let i=0;i<4;i++){box(x-13+i*8,y-33+j*10,5,7,ink);box(x-12+i*8,y-32+j*10,3,5,['#f8a8b8','#a8d8e8','#ffe08a','#c8a8f0'][(i+j+f)%4])}}for(let j=0;j<5;j++){const p=(t*.25+j/5)%1;c.globalAlpha=1-p;box(x-10+j*5+sin(t+j)*3,y-36-p*18,2,2,['#ffb0c8','#c8f0e0','#ffe08a'][j%3]);c.globalAlpha=1}},
  (x,y,t,f)=>{box(x-2,y-34,5,35,ink);box(x-1,y-33,3,33,'#fffaf0');for(let j=0;j<8;j++)box(x-1,y-33+j*4,3,2,'#e2495f');oval(x,y-39,9,9,ink);oval(x,y-39,8,8,f?'#5ec0a8':'#ff9ab8');for(let j=0;j<20;j++){const a=j*.6;box(x+cos(a)*j*.38,y-39+sin(a)*j*.38,2,1,'#fffaf0')}},
  (x,y,t,f)=>{line(x-9,y,x,y-34,ink,2);line(x+9,y,x+1,y-34,ink,2);box(x-12,y-30,25,19,ink);box(x-11,y-29,23,17,'#fffaf0');box(x-9,y-20,19,7,f?'#3a93b4':'#6fae52');oval(x+4,y-24,3,3,'#ffb04a');box(x-13,y-11,27,2,'#a5663c')}
 ]
 function keepsake(k,j,x,y){
  oval(x,y,9,2,'#00000030');c.save();c.translate(x,y-9)
  const q=['#d99a35','#c8d2dc','#ffd35d'][j];if(k===6){box(-8,-6,17,12,ink);box(-7,-5,15,10,'#fffaf0');oval(1,1,2,2,q);if(j===1){line(-6,4,8,-9,'#2c6d78',2)}}
  else if(k===4){if(j===1){box(-1,-9,3,17,'#c8d2dc');box(-4,-10,9,3,'#8f98a8')}else if(j){oval(0,0,7,7,ink);oval(0,0,6,6,q);box(-1,5,3,3,ink)}else{box(-6,-3,13,9,'#5a5f7a');box(-6,-8,3,5,'#5a5f7a');box(3,-8,3,5,'#5a5f7a');box(-4,0,2,2,'#ffd35d');box(3,0,2,2,'#ffd35d')}}
  else if(k===2){if(j===2){oval(0,2,5,6,ink);oval(0,2,4,5,'#8a5a3a')}else{box(-6,-4,12,11,ink);box(-5,-3,10,9,j?'#5a86b8':'#e8f0ea');oval(8,1,3,3,ink);if(!j)box(2,-4,4,3,'#f4dcae')}}
  else if(k===7){box(-5,-3,11,11,ink);box(-4,-2,9,9,['#9fd0e8','#f0a0b8','#ffffff60'][j]);box(-2,-8,5,5,'#d9b45a')}
  else if(k===8){oval(0,0,7,6,ink);oval(0,0,6,5,['#ff9ab8','#fff0a0','#c98a4a'][j]);if(j<2){for(const f of [-1,1])for(let i=0;i<4;i++)box(f*(7+i)-(f<0?0:0),-i,1,i*2+1,'#ff9ab8')}else{box(-4,-12,2,7,'#8a5030');box(3,-12,2,7,'#8a5030');box(-7,-11,3,2,'#8a5030');box(5,-11,3,2,'#8a5030')}}
  else if(k===9){box(-9,-9,19,17,ink);box(-8,-8,17,15,q);box(-6,-6,13,11,'#fffaf0');if(j===0)for(let i=0;i<5;i++)oval(-4+i%3*4,-3+(i>>1)*3,1,1,['#e2495f','#5a86b8','#ffd35d'][i%3]);if(j===2){oval(0,-2,2,2,'#543341');box(-2,0,5,5,'#2c6d78')}}
  else if(k===0){if(j===2){for(let i=0;i<10;i++){const a=i/10*Math.PI*2;oval(cos(a)*7,sin(a)*7,2,2,['#e2495f','#5f9e48'][i%2])}}else{line(0,8,0,-2,'#4f8a4e',2);for(let i=0;i<5;i++)oval(-3+i%3*3,-7+(i>>1)*3,2,2,j?'#8a9af0':'#ff9ab8')}}
  else if(k===1){if(j===1){box(-4,-4,9,9,ink);box(-3,-3,7,8,q);for(let i=0;i<6;i++)box(-2+i%3*2,-2+(i>>1)*2,1,1,'#8f98a8')}else for(let i=0;i<14;i++)box(-7+i*(j?.5:0),-7+i,14-i*(j?1:0),1,j?'#2a3560':i%4?'#e2798f':'#fff')}
  else if(k===5){oval(0,0,9,6,ink);oval(0,0,8,5,['#e0a050','#f8ecd0','#fffaf0'][j]);for(const u of [-4,0,4])line(u-1,-3,u+1,2,'#fff0c8')}
  else{box(-6,-7,13,14,ink);box(-5,-6,11,12,['#c8d2dc','#fffaf0','#a5663c'][j]);if(j===1){box(0,-4,1,5,ink);box(0,0,3,1,ink)}else box(-3,-3,7,1,'#ffd35d')}
  c.restore()
 }
 function open(k,from){
  if(s.end!==-1)return panel('燈火仍明','看完祭典後再來逛吧。')
  const x=Townsfolk.shops[k],[wa,wb,trim,ground]=shades[k],d=()=>arch.parlor,keeper=x.keeper
  if(d().last[k]!==s.day)Sheet.save(()=>act(arch,s,'visit',k))
  const today=[0,1,2].map(j=>(hash(s.day,k,j,17)%100)).filter((n,j,l)=>n!==keeper&&l.indexOf(n)===j).slice(0,1+hash(s.day,k)%3),spots=[[6,9],[11,10],[4,10]]
  const waiting=()=>Townsfolk.customer(arch.townsfolk,k,s.day).left
  const work=api=>api.aside(()=>Townsfolk.shop(k))
  const hail=api=>{const n=waiting();api.say(x.name+' · '+Townsfolk.people[keeper].name,'「'+[['今天忙得團團轉，你來得正好。','歡迎，隨便看，不用買也沒關係。','聽到門鈴就知道是你。'][hash(s.day,k)%3],n?'還有 '+n+' 位客人在等，要不要幫我招呼？':'今天的客人都招呼完了，辛苦你了。'].join('\n')+'」\n來過 '+d().visits[k]+' 天。',[...(n?[['幫忙看店',()=>work(api)]]:[]),['聊聊天',()=>api.aside(()=>Townsfolk.visit(keeper))]])}
  const shelf=(api,j)=>{const [name,text]=goods[k][j],own=d().bought[k]>>j&1,wait=need[j]-d().visits[k];api.say(name,text+(own?'\n已經帶回家了。展示廳可以擺出來。':wait>0?'\n「這個只留給熟客。」再來 '+wait+' 天，老闆就肯賣。':'\n'+prices[j]+' 貝幣'),own||wait>0?[]:[['買下來 '+prices[j]+' 貝',()=>{const wrong=Sheet.save(()=>act(arch,s,'buy',k,j));if(wrong)return api.note(arch.home.coins<prices[j]?'貝幣還不夠，還差 '+(prices[j]-arch.home.coins)+'。':wrong);chime([523,659,784]);api.redraw();api.note('買到「'+name+'」。收集了 '+count(d())+' / 30 件。')}]])}
  Stroll.open({id:'parlor',name:x.name,w:W,h:H,start:from??[8,11],tune:-1,exit:'出門',view:236,tall:330,indoor:true,
   title:()=>x.name+(waiting()?'　'+waiting()+' 位客人在等':''),walk,foot:()=>'bridge',frame:()=>[-24,-14,W*16+48,H*16+44],stamp:()=>d().bought[k],
   back(ox,oy,t,w,h){box(0,0,w,h,k===4?'#1a1622':'#2a2030')},
   floor(){
    box(-4,0,W*16+8,H*16,ink);box(0,0,W*16,60,wa);for(let j=0;j<W;j+=1)box(j*16,0,8,60,wb);box(0,0,W*16,5,x.colors[0]);for(let j=0;j<W*2;j++)oval(j*8+4,6,4,3,x.colors[0]);box(0,54,W*16,8,trim);box(0,54,W*16,1,'#ffffff50')
    for(let j=0;j<18;j++)for(let i=0;i<9;i++){const u=i*32-(j%2)*16;box(u,62+j*8,32,8,ground);box(u,62+j*8,32,1,'#ffffff38');box(u,62+j*8,1,8,'#00000028')}box(0,H*16-2,W*16,2,ink)
    box(5*16,8*16,7*16,3*16,x.colors[0]);box(5*16+2,8*16+2,7*16-4,3*16-4,'#ffffff40');box(5*16+4,8*16+4,7*16-8,3*16-8,x.colors[0]);box(7*16+2,H*16-14,28,12,'#8a5a3a');box(7*16+4,H*16-13,24,9,'#c98a55')
    for(const u of [1,13]){box(u*16-1,16,50,64,ink);box(u*16,17,48,62,trim);for(let j=0;j<3;j++){box(u*16+2,20+j*20,44,17,'#00000040');for(let i=0;i<3;i++){c.save();c.translate(u*16+9+i*15,30+j*20);c.scale(.36,.36);Townsfolk.product(k,0,0,[(i+j+(u>1?2:0))%4,(i*2+j+(u>1?1:0))%4,(i+j*2+(u>1?1:0))%4],0);c.restore()}}}
    box(0,0,3,H*16,ink);box(W*16-3,0,3,H*16,ink)
   },
   sprites(t){
    const l=[[5,(ox,oy)=>Townsfolk.draw(keeper,8*16+8-ox,5*16+14-oy,0,t,0,1),8],
     [6.4,(ox,oy)=>{const a=5*16-ox,b=6*16-oy;box(a-1,b-10,7*16+2,27,ink);box(a,b-9,7*16,7,'#ffe2ae');box(a,b-2,7*16,17,trim);for(let j=0;j<7;j++){box(a+3+j*16,b+1,10,11,'#ffffff24')}c.save();c.translate(a+20,b-19);c.scale(.6,.6);Townsfolk.product(k,0,0,[hash(s.day,k,1)%4,hash(s.day,k,2)%4,hash(s.day,k,3)%4],t);c.restore();box(a+90,b-16,12,8,ink);box(a+91,b-15,10,5,'#d9b45a')},8],
     [8.4,(ox,oy)=>{const a=16-ox,b=8*16-oy;box(a-1,b-6,50,21,ink);box(a,b-5,48,7,'#e8c890');box(a,b+2,48,12,'#8a5a3a');box(a+4,b-10,9,6,'#c1512f');box(a+18,b-9,14,4,'#c8d2dc');oval(a+40,b-8,4,3,'#ffd35d')},2],
     [8.4,(ox,oy)=>{const a=13*16-ox,b=8*16-oy;box(a-1,b-22,50,37,ink);box(a,b-21,48,19,'#d8ecf4');box(a,b-2,48,16,trim);for(let j=0;j<3;j++){const own=d().bought[k]>>j&1;if(!own){if(d().visits[k]<need[j])c.globalAlpha=.35;keepsake(k,j,a+9+j*15,b-3);c.globalAlpha=1}else box(a+5+j*15,b-6,8,2,'#d9b45a')}box(a,b-21,48,2,'#ffffff')},14],
     [11.3,(ox,oy)=>props[k](1*16+10-ox,11*16+14-oy,t,0),1],[11.3,(ox,oy)=>props[k](15*16+6-ox,11*16+14-oy,t,1),15]]
    today.forEach((n,j)=>{const [u,v]=spots[j];l.push([v,(ox,oy)=>{const p=Stroll.live?.p,by=p&&Math.hypot(p.x-u,p.y-v)<3;Townsfolk.draw(n,u*16+8-ox,v*16+14-oy,0,t+j,by?Math.sign(Math.round(p.x-u)):0,by?Math.sign(Math.round(p.y-v)):j%2?1:-1)},u])})
    return l
   },
   under(ox,oy,t){c.save();c.translate(0,-oy);wallArt[k](8*16+8-ox,t,0);c.restore()},
   over(ox,oy,t,w,h){c.globalAlpha=.1;for(const u of [4,12])oval(u*16+8-ox,7*16-oy,46,40,k===4?'#ff8a3a':'#fff2b0');c.globalAlpha=1},
   stops(){return [{name:'門口',verb:'走出',x:8,y:12,up:8,fn:api=>api.close()},{name:Townsfolk.people[keeper].name,verb:'和',x:8,y:6,up:58,wide:3.4,far:9,fn:hail},{name:'工作檯',verb:'坐到',x:2,y:8,up:24,wide:2.4,fn:api=>api.aside(()=>Counter.practice(k,x.name))},
    ...goods[k].map(([name],j)=>({name,verb:'看看',x:13+j,y:8,up:34+j%2*13,wide:1.6,far:4,fn:api=>shelf(api,j)})),
    ...today.map((n,j)=>({name:Townsfolk.people[n].name,verb:'和',x:spots[j][0],y:spots[j][1],up:36,person:true,fn:api=>api.aside(()=>Townsfolk.visit(n))}))]}
  })
  return true
 }
 function street(){
  return Sheet.open({id:'parlor',title:'逛小舖街',tabs:['十間店','限定紀念品'],paint(sh){
   const d=arch.parlor
   if(sh.tab){
    sh.el(sh.body,'p','收集了 '+count(d)+' / 30 件。每天去坐坐，老闆熟了就肯拿出來賣。買到的東西可以擺進展示廳。')
    const grid=sh.row('cards');goods.forEach((r,k)=>r.forEach(([name,text],j)=>{const own=d.bought[k]>>j&1,ok=d.visits[k]>=need[j],e=sh.card(grid,own||ok?name:'？',own?text:Townsfolk.shops[k].name+(ok?'\n'+prices[j]+' 貝幣':'\n來過 '+d.visits[k]+' / '+need[j]+' 天'),()=>{box(0,0,48,36,shades[k][0]);box(0,28,48,8,shades[k][2]);if(own||ok)keepsake(k,j,24,28)});e.classList.add(own?'gold':'dim')}))
    return
   }
   sh.el(sh.body,'p','十間店都可以走進去。進門跟老闆打招呼、找客人聊天、在工作檯練手藝。')
   const grid=sh.row('cards wide');Townsfolk.shops.forEach((x,k)=>{const n=Townsfolk.customer(arch.townsfolk,k,s.day).left,e=sh.card(grid,x.name,'來過 '+d.visits[k]+' 天　'+(n?n+' 位客人在等':'今天接待完了'),()=>{const [a,b,q,g]=shades[k];box(0,0,96,60,a);for(let j=0;j<12;j++)box(j*8,0,4,60,b);box(0,38,96,22,g);c.save();c.beginPath();c.rect(0,0,96,38);c.clip();c.translate(48,-8);c.scale(.8,.8);wallArt[k](0,1);c.restore();box(18,38,60,12,ink);box(19,39,58,4,'#ffe2ae');box(19,43,58,7,q);c.save();c.beginPath();c.rect(0,0,96,38);c.clip();Townsfolk.draw(x.keeper,48,46,0,0,0,1);c.restore();c.save();c.translate(30,32);c.scale(.42,.42);Townsfolk.product(k,0,0,[0,1,0],0);c.restore()},96,60);sh.button(e,'走進去',()=>{sh.close();open(k)},{cls:'main'})})
  }})
 }
 return {goods,need,prices,start,valid,act,count,walk,open,street,keepsake,W,H}
})()
if(typeof module!=='undefined')module.exports=Parlor
