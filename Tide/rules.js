const Tide=(()=>{
 const start=()=>({version:4,mail:[],sailed:0,dials:[0,0,0],built:[false,false,false],bread:0,friends:[0,0,0],gifts:[0,0,0],festival:-1,day:1,energy:6,crop:0,bag:[0,0,0],votes:[-1,-1,-1],end:-1})
 const result=s=>s.votes.includes(-1)?-1:Number(s.votes.reduce((a,b)=>a+b)>=2)
 const range=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max
 function read(raw){
  try{
   if(typeof raw!=='string'||raw.length>65536)return null
   const s=JSON.parse(raw)
   if(!s||!['day','energy','crop','bag','votes','end'].every(k=>Object.hasOwn(s,k)))return null
   const triple=(a,min,max)=>Array.isArray(a)&&a.length===3&&a.every(v=>range(v,min,max))
   if(s.version===1){s.bread??=0;s.friends??=[0,0,0];s.gifts??=[0,0,0];s.festival??=-1;s.version=2}
   if(s.version===2){s.version=3;s.built=[false,false,false]}
   if(s.version===3){s.version=4;s.mail=[];s.sailed=0;s.dials=[0,0,0]}
   if(s.version===4&&Array.isArray(s.mail)&&s.mail.length<=2&&new Set(s.mail).size===s.mail.length
    &&s.mail.every(v=>range(v,0,1))&&range(s.sailed,s.mail.length,s.day)
    &&(s.mail.length>0||s.sailed===0)&&triple(s.dials,0,2)&&Array.isArray(s.built)&&s.built.length===3
    &&s.built.every((b,i)=>b===false||(b===true&&s.festival>=0&&s.friends[i]>0))
    &&triple(s.friends,0,3)&&triple(s.gifts,0,s.day)&&range(s.bread,0,1e10)
    &&(s.festival===-1||(s.end===-1&&s.festival===result(s)))&&range(s.day,1,1e9)&&range(s.energy,0,6)&&range(s.crop,0,s.day)
    &&triple(s.bag,0,1e10)&&triple(s.votes,-1,1)&&(s.end===-1||s.end===result(s)))return Object.fromEntries(Object.keys(start()).map(k=>[k,s[k]]))
  }catch{}
  return null
 }
 const projects=[
  {name:'花田水車',cost:[0,0,2],perk:'收成後自動播種',wish:'把溪水引進田裡吧。明年春天，整片田埂都會開花。'},
  {name:'雙帆漁船',cost:[0,2,0],perk:'每次釣起兩條銀魚',wish:'帶兩條銀魚去跟船匠換一張新帆，我們就能駛到外海了。'},
  {name:'樹下長桌',cost:[0,1,1],perk:'每次烘烤多一個麵包',wish:'拿銀魚換爐磚，松木做張長桌。咱們一起揉麵，還能多烤一個。'}
 ]
 function canBuild(s,i){
  return range(i,0,2)&&s.festival!==-1&&!s.built[i]&&s.friends[i]>0
   &&projects[i].cost.every((n,k)=>s.bag[k]>=n)
 }
 function act(s,action,i,v){
  if(s.day>=1e9&&(action==='sleep'||action==='continue'))return false
  if(s.end!==-1){
   if(action!=='continue')return false
   s.festival=s.end;s.end=-1;s.day++;s.energy=6
   return true
  }
  switch(action){
   case 'signal':
    if(s.sailed===s.day||s.mail.length===2||!range(i,0,2))return false
    s.dials[i]=(s.dials[i]+1)%3;break
   case 'land':
    if(s.sailed===s.day||!range(i,0,1)||s.mail.includes(i)||s.dials.join('')!=='121')return false
    if(i===0){
     if(s.bread>1e10-2)return false
     s.bread+=2
    }else{
     if(s.bag[2]>1e10-2)return false
     s.bag[2]+=2
    }
    s.mail.push(i);s.sailed=s.day;s.dials=[0,0,0];break
   case 'build':
    if(!canBuild(s,i))return false
    projects[i].cost.forEach((n,k)=>s.bag[k]-=n)
    s.built[i]=true;break
   case 'bake':
    if(s.bag[0]<2||!s.energy||s.bread+(s.built[2]?4:3)>1e10)return false
    s.bag[0]-=2;s.bread+=s.built[2]?4:3;s.energy--;break
   case 'gift':
    if(!range(i,0,2)||!s.bread||s.gifts[i]===s.day||s.friends[i]>=3)return false
    s.bread--;s.friends[i]++;s.gifts[i]=s.day;break
   case 'sleep': s.day++;s.energy=6;break
   case 'give':
    if(!range(i,0,2)||!range(v,0,1)||s.votes[i]!==-1||s.bag[i]<2)return false
    s.bag[i]-=2;s.votes[i]=v;break
   case 'light':
    if(s.festival!==-1||result(s)===-1)return false
    s.end=result(s);break
   case 'farm':case 'fish':case 'wood':
    if(!s.energy)return false
    if(action==='farm'&&s.crop&&s.bag[0]+2>1e10)return false
    if(action==='fish'&&s.bag[1]+(s.built[1]?2:1)>1e10)return false
    if(action==='wood'&&s.bag[2]>=1e10)return false
    if(action==='farm'){
     if(s.crop===s.day)return false
     if(s.crop){s.bag[0]+=2;s.crop=s.built[0]?s.day:0}
     else s.crop=s.day
    }else if(action==='fish')s.bag[1]+=s.built[1]?2:1
    else s.bag[2]++
    s.energy--;break
   default:return false
  }
  return true
 }
 function heard(s,i){
  const neighbor=(i+2)%3
  return s.gifts[neighbor]===s.day?neighbor:-1
 }
 return {start,read,act,heard,projects,canBuild}
})()
if(typeof module!=='undefined')module.exports=Tide
