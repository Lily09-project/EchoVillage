'use strict'
const HarborLife=(()=>{
 const start=()=>({rules:[],memory:[]})
 const emotions=['期待','放鬆','想念']
 const codes=['b','f','o','h']
 const integer=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b
 function valid(d,day){
  return !!d&&Object.keys(d).length===2&&Array.isArray(d.rules)&&d.rules.length<=4&&
   Array.from(d.rules).every(r=>Array.isArray(r)&&r.length===2&&codes.includes(r[0])&&integer(r[1],0,3))&&
   new Set(d.rules.map(r=>r[0])).size===d.rules.length&&Array.isArray(d.memory)&&d.memory.length<=28&&
   Array.from(d.memory).every((r,i)=>Array.isArray(r)&&r.length===3&&integer(r[0],1,day)&&integer(r[1],0,2)&&integer(r[2],0,2)&&(!i||d.memory[i-1][0]<r[0]))
 }
 function rule(a,source,bin){
  if(!codes.includes(source)||!integer(bin,-1,3))return false
  const rules=a.harborlife.rules.filter(r=>r[0]!==source)
  if(bin>=0)rules.push([source,bin])
  a.harborlife={...a.harborlife,rules}
  return true
 }
 const destination=(a,id)=>a.harborlife?.rules.find(r=>r[0]===id[0])?.[1]??codes.indexOf(id[0])
 function visitor(s){
  if(s.day<2||s.end!==-1)return -1
  return [0,1,2].map(i=>(i+s.day)%3).find(i=>s.friends[i]>0)??-1
 }
 function visit(a,s){
  const who=visitor(s)
  if(who<0||a.harborlife.memory.at(-1)?.[0]>=s.day)return false
  const mood=s.friends[who]===3?1:(s.day+who)%3
  a.harborlife={...a.harborlife,memory:[...a.harborlife.memory,[s.day,who,mood]].slice(-28)}
  return true
 }
 const news=[
  '有人在渡口放了一艘紙船，船上寫著「等風回家」。',
  '磨坊今天試烤了鹽麥餅，香味一路飄到廣場。',
  '清晨的潮線留下兩串腳印，一串像小貓，一串像海鳥。',
  '老郵差捐出第一本投遞簿，下次去博物館可以找找。',
  '碼頭的船家把舊浮球漆成三種顏色，掛在船尾辨風向。'
 ]
 function story(day){
  const rng=Math.imul(day,0x9e3779b1)>>>0
  return news[((rng^(rng>>>16))>>>0)%news.length]
 }
 const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
 function winner(board){
  for(const [a,b,c] of lines)if(board[a]&&board[a]===board[b]&&board[a]===board[c])return board[a]
  return board.every(Boolean)?3:0
 }
 function turn(board,cell,day){
  if(!Array.isArray(board)||board.length!==9||winner(board)||!integer(cell,0,8)||board[cell])return null
  const next=board.slice();next[cell]=1
  if(winner(next))return next
  const empty=[4,0,2,6,8,1,3,5,7].filter(i=>!next[i])
  const completing=player=>empty.find(i=>{
   const trial=next.slice();trial[i]=player
   return winner(trial)===player
  })
  next[completing(2)??completing(1)??empty[day%empty.length]]=2
  return next
 }
 function board(sh){
  const cells=sh.state.harborBoard??=Array(9).fill(0),result=winner(cells)
  sh.el(sh.body,'h3','潮燈連線')
  sh.el(sh.body,'p',result===1?'你連成一線！':result===2?'桑婆婆先連成一線。':result===3?'平手。':'和桑婆婆輪流下棋，先連成一線的人獲勝。')
  for(let row=0;row<3;row++){
   const strip=sh.row('harbor-board-row')
   for(let col=0;col<3;col++){
    const i=row*3+col
    const label=['空位','潮燈','貝殼'][cells[i]]
    const button=sh.button(strip,label,()=>{
     const next=turn(cells,i,s.day)
     if(next){sh.state.harborBoard=next;sh.draw();sh.body.querySelector('.harbor-cell:not(:disabled)')?.focus()}
    },{off:!!result||!!cells[i],cls:'harbor-cell'})
    button.setAttribute('aria-label',(row+1)+' 排 '+(col+1)+' 格 '+label)
   }
  }
  sh.button(sh.row(),'再下一局',()=>{delete sh.state.harborBoard;sh.draw();sh.body.querySelector('.harbor-cell')?.focus()})
 }
 return {start,valid,rule,destination,visitor,visit,emotions,story,winner,turn,board}
})()
if(typeof module!=='undefined')module.exports=HarborLife
