'use strict'
// All sound is synthesised here. The four seasonal tunes and the festival tune are original to this game.
const Sound=(()=>{
 const levels=['關','小','中','大','最大']
 const parts={music:'音樂',sfx:'音效',ambient:'環境聲'}
 const major=[0,2,4,5,7,9,11]
 // Semitones above middle C for a step of the major scale. Eight steps make an octave.
 const pitch=n=>major[((n%7)+7)%7]+12*Math.floor(n/7)
 // Eight bars of eight steps. Hex digits are scale steps and a dot rests. Chords name their scale root.
 const tunes={
  spring:{beat:.3,chords:[0,5,3,4,0,2,3,4],line:'4.2.4.7.9.8.7.5.5.7.5.3.4.6.8...9.7.4.7.6.4.2.4.5.3.5.8.6.8.7...'},
  summer:{beat:.235,chords:[0,3,0,4,5,3,4,0],line:'7..4..2.5..3..5.4..7..9.8..6..4.7.7.9.7.5.5.7.5.6.4.6.8.7...4...'},
  autumn:{beat:.345,chords:[5,3,0,4,5,3,4,5],line:'5...7.9.8...7.5.4...7...6...4...9...7.5.5...3.5.6.4.2.4.5.......'},
  winter:{beat:.39,chords:[3,0,5,4,3,0,4,0],line:'7...5...9...7...9.7.5...8.....6.5...7...4...7.9.8...6...7.......'},
  festival:{beat:.205,chords:[5,5,3,4,5,5,4,5],line:'5.7.9.9.8.7.5...5.7.8.7.6.4.6...5.7.9.c.b.9.7...6.8.b.8.9...9...'}
 }
 // Twelve short tunes, one for each island. Four bars each.
 const isles=[
  {beat:.29,chords:[0,3,4,0],line:'4..5.7..9..8.7..6.4.5.6.7.......'},
  {beat:.42,chords:[5,3,5,4],line:'5.......9...8...7.......6...4...'},
  {beat:.33,chords:[0,5,3,4],line:'2.4.7...6.5.4...3.5.8...7.6.4...'},
  {beat:.24,chords:[0,4,3,0],line:'7.9.b.9.8.b.d...a.8.a.c.b.9.7...'},
  {beat:.22,chords:[3,4,0,0],line:'a.b.c...b.a.8...9.b.9.7.4.7.9...'},
  {beat:.46,chords:[5,4,3,5],line:'9...5...8...4...7...3...5.......'},
  {beat:.38,chords:[0,2,3,4],line:'7...9.b.b...9...a...8.a.b.......'},
  {beat:.25,chords:[5,0,4,5],line:'9.9.c.b.9.7.9...8.8.b.a.9.7.5...'},
  {beat:.36,chords:[3,0,3,4],line:'5.6.a...9.7.4...6.a.c...b.8.6...'},
  {beat:.48,chords:[0,3,5,4],line:'4.....7.b.......9.....7.8.......'},
  {beat:.4,chords:[3,4,5,0],line:'c...a...b...8...9...c...e.......'},
  {beat:.34,chords:[5,2,3,4],line:'5.7.9.7.6.4.6...5.3.5.8.7.6.4...'}
 ]
 const songs={...tunes,...Object.fromEntries(isles.map((t,i)=>['isle'+i,t]))}
 const tuneOf=(season,festival)=>festival?'festival':['spring','summer','autumn','winter'][season]
 // Every note of one step: [semitone, length in steps, voice].
 function notes(name,step){
  const {chords,line}=songs[name],k=step%line.length,bar=Math.floor(k/8),beat=k%8,root=chords[bar],out=[]
  const n=parseInt(line[k],16)
  if(Number.isFinite(n))out.push([pitch(n)+12,name==='winter'?5:3,'lead'])
  if(beat===0)out.push([pitch(root)-24,7,'bass'])
  if(beat===2||beat===6)out.push([pitch(root+2)-(root>3?12:0),2,'pluck'])
  if(beat===4)out.push([pitch(root+4)-(root>1?12:0),2,'pluck'])
  return out
 }
 const floors={grass:[850,.09,.5],garden:[850,.09,.5],road:[1700,.045,.6],stairs:[1700,.045,.6],ruin:[1500,.05,.6],bridge:[330,.08,1.5],sand:[620,.12,.6],trail:[700,.08,.6],snow:[2500,.1,.7]}
 const floorOf=(kind,season)=>season===3&&!['bridge','ruin','stairs'].includes(kind)?'snow':Object.hasOwn(floors,kind)?kind:'grass'

 let place=-1
 // Opening an island's page brings its own tune along.
 const visit=i=>{place=i}
 let context=null,buses=null,hiss=null,step=0,next=0,tune='',birds=0,waves=0,timer=0
 const on=part=>soundOn&&arch.journey.volume>0&&Controls.data[part]>0
 const gain=part=>arch.journey.volume/2*Controls.data[part]/2
 function ready(){
  if(!window.AudioContext)return null
  if(!context){
   context=new AudioContext()
   buses=Object.fromEntries(Object.keys(parts).map(k=>[k,context.createGain()]))
   for(const bus of Object.values(buses))bus.connect(context.destination)
   hiss=context.createBuffer(1,context.sampleRate,context.sampleRate)
   const data=hiss.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  if(context.state==='suspended')context.resume().catch(()=>{})
  for(const k of Object.keys(parts))buses[k].gain.setTargetAtTime(on(k)?gain(k):0,context.currentTime,.05)
  return context
 }
 function tone(part,hz,at,length,level,type='sine'){
  const o=context.createOscillator(),g=context.createGain()
  o.type=type;o.frequency.value=hz
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(level,at+.02);g.gain.exponentialRampToValueAtTime(.0001,at+length)
  o.connect(g).connect(buses[part]);o.start(at);o.stop(at+length+.05)
 }
 function noise(part,hz,at,length,level,rise=.005,q=.8){
  const source=context.createBufferSource(),filter=context.createBiquadFilter(),g=context.createGain()
  source.buffer=hiss;source.loop=true;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(level,at+rise);g.gain.exponentialRampToValueAtTime(.0001,at+length)
  source.connect(filter).connect(g).connect(buses[part]);source.start(at,Math.random()*.5);source.stop(at+length+.05)
 }
 function chime(list,part='sfx'){
  if(!on(part)||!ready())return
  list.forEach((hz,i)=>tone(part,hz,context.currentTime+i*.1,.65,.09))
 }
 function surf(){
  if(!on('ambient')||!ready())return
  noise('ambient',420,context.currentTime,3.4,.05,1.4,.4)
 }
 const works={bough:[[660,.36,.035],[1250,.28,.025]],latch:[[210,.09,.12],[800,.06,.05]],stamp:[[270,.12,.085],[1100,.06,.035]],wood:[[520,.09,.16],[180,.14,.12]],soil:[[430,.16,.1]],swish:[[2600,.16,.06]],water:[[1500,.24,.07],[2600,.16,.03]],shutter:[[3200,.03,.12],[1800,.05,.1]],splash:[[900,.3,.12]]}
 function work(kind){
  if(!works[kind]||!on('sfx')||!ready())return
  works[kind].forEach(([hz,length,level],i)=>noise('sfx',hz*(.92+Math.random()*.16),context.currentTime+(kind==='shutter'?i*.09:0),length,level))
 }
 function foot(kind,season,run){
  if(!on('sfx')||!ready())return
  const [hz,length,level]=floors[floorOf(kind,season)],at=context.currentTime
  noise('sfx',hz*(.9+Math.random()*.2),at,length,level*(run?.075:.055))
  if(floorOf(kind,season)==='bridge')tone('sfx',118,at,.08,.035)
 }
 const playing=()=>on('music')&&!document.hidden&&(Harbor.active||!!document.querySelector('#ocean,#isle'))&&!(document.querySelector('#roam')&&arch.almanac.music)
 // Notes are queued slightly ahead, so a busy frame never makes the tune stumble.
 function tick(){
  if(!context||context.state!=='running')return
  const now=context.currentTime
  if(playing()){
   ready()
   const night=s.end<0&&s.energy<=1,name=place<0?tuneOf(Letters.season(),s.end>=0):'isle'+place
   if(name!==tune){tune=name;step=0;next=0}
   if(next<now)next=now+.1
   while(next<now+.7){
    const indoors=!!document.querySelector('dialog[open]')
    const beat=songs[name].beat*(night?1.25:1)
    for(const [n,length,voice] of notes(name,step)){
     if(night&&voice==='pluck')continue
     tone('music',261.63*2**((n-(night&&voice==='lead'?12:0))/12),next,beat*length+.15,(indoors ? .62 : 1)*{lead:.034,bass:.036,pluck:.013}[voice],voice==='lead'?(name==='winter'||night?'sine':'triangle'):voice==='bass'?'sine':'triangle')
    }
    // A rest of two bars between rounds keeps the tune from wearing out.
    step++;next+=beat
    if(step%64===0&&step%128===0&&name!=='festival')next+=beat*16
   }
  }else next=0
  if(document.hidden||!Harbor.active||!on('ambient'))return
  ready()
  if(now>waves&&(Letters.weather()==='東風'||Letters.weather()==='西風'))noise('ambient',620,now,3,.012,1,.55)
  if(now>waves){waves=now+5+Math.random()*4;if(arch.almanac.surf&&Harbor.shore())surf();if(Letters.weather()==='陣雨')noise('ambient',1900,now,8,.022,1,.3)}
  if(now>birds){
   birds=now+4+Math.random()*7
   const base=2100+Math.random()*900
   if(s.energy<=1)for(let i=0;i<5;i++)tone('ambient',4100,now+i*.07,.04,.007)
   else if(Letters.season()!==3&&Letters.weather()!=='陣雨')for(let i=0;i<3;i++)tone('ambient',base*(1+(i%2)*.18),now+i*.13,.09,.011)
  }
 }
 // Browsers only allow sound after the first press.
 function boot(){
  const wake=()=>{if(!soundOn)return;ready();timer||=setInterval(tick,220)}
  addEventListener('pointerdown',wake,true);addEventListener('keydown',wake,true)
 }
 function mute(){
  soundOn=!soundOn;Controls.data.mute=!soundOn;Controls.store()
  $('sound').textContent=soundOn?'♫ 開':'♫ 關'
  ready();chime([523,659,784])
 }
 function open(msg=''){
  panel('聲音',msg||'每一種聲音都能分開調整。音樂會隨季節、夜晚和祭典更換。',[
   ['全部聲音　'+(soundOn?'開':'關'),()=>{mute();open()}],
   ['總音量　'+levels[arch.journey.volume],()=>{
    const old=arch.journey.volume
    arch.journey.volume=(old+1)%4
    if(!commitVoyage()){arch.journey.volume=old;refresh();return open('無法儲存音量。')}
    ready();chime([523,659]);open()
   }],
   ...Object.keys(parts).map(k=>[parts[k]+'　'+levels[Controls.data[k]],()=>{
    Controls.data[k]=(Controls.data[k]+1)%5;Controls.store();ready()
    if(k==='ambient')surf();else if(k==='sfx')chime([523,659])
    open()
   }]),
   ['操作設定',Controls.open]])
 }
 return {visit,isles,songs,tunes,notes,tuneOf,floorOf,parts,chime,surf,foot,work,boot,mute,open,get state(){return context?.state??'off'},get tune(){return tune}}
})()
if(typeof module!=='undefined')module.exports=Sound
