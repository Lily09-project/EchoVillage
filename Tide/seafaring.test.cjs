const test=require('node:test')
const assert=require('node:assert/strict')
const S=require('./seafaring.js'),Home=require('./home.js'),Sound=require('./sound.js')
const world=()=>({a:{seafaring:S.start(),home:{...Home.start(),coins:50000},visited:4095},s:{day:1,bag:[99,99,99]}})
test('72 different fish, and every one can be hooked somewhere on some day',()=>{
 assert.equal(new Set(S.fish).size,72);assert.equal(S.fish.length,72)
 const seen=new Set()
 for(let day=1;day<120;day++)for(let i=0;i<12;i++)for(let n=0;n<8;n++){const [k,cm]=S.bite({...S.start(),rod:3,crew:[1],cast:[day,n]},i,day);assert.ok(Math.floor(k/6)===i&&cm>=S.sizes(k)[0]&&cm<=S.sizes(k)[1]);seen.add(k)}
 assert.equal(seen.size,72)
})
test('a careful angler lands every kind and a careless one loses it',()=>{
 const play=(kind,d,rule,easy=0)=>{const f=S.duel(kind,d,easy);let end='',t=0;while(!end&&t<120){end=S.wrestle(f,rule(f),1/60);t+=1/60}return [end,t]}
 for(let k=0;k<72;k++){
  const [end,t]=play(k,S.start(),f=>f.pull?f.strain<30:f.strain<72);assert.equal(end,'landed',S.fish[k]);assert.ok(t<60,S.fish[k]+t)
  assert.equal(play(k,S.start(),()=>true)[0]==='landed'&&k%6>2,false)
  assert.equal(play(k,S.start(),()=>false)[0],'away')
 }
})
test('casts are limited each day and a catch needs a cast',()=>{
 const w=world();assert.equal(S.act(w.a,w.s,'land',0,20),false)
 for(let i=0;i<6;i++)assert.ok(S.act(w.a,w.s,'cast',0));assert.equal(S.act(w.a,w.s,'cast',0),false)
 assert.ok(S.act(w.a,w.s,'land',0,20));assert.equal(w.a.seafaring.best[0],20);assert.equal(S.act(w.a,w.s,'land',0,999),false)
 w.s.day=2;assert.equal(S.left(w.a.seafaring,2),6)
})
test('the ship grows, hires a crew and comes home with a record',()=>{
 const w=world();assert.equal(S.act(w.a,w.s,'send',1),false)
 assert.ok(S.act(w.a,w.s,'hire',3));assert.equal(S.act(w.a,w.s,'hire',2),false)
 for(let i=0;i<4;i++)assert.ok(S.act(w.a,w.s,'hull'));assert.equal(S.act(w.a,w.s,'hull'),false);assert.ok(S.act(w.a,w.s,'hire',2))
 assert.ok(S.act(w.a,w.s,'send',11));assert.equal(S.act(w.a,w.s,'return'),false);assert.equal(S.act(w.a,w.s,'dismiss',3),false)
 w.s.day=1+w.a.seafaring.trip[2];assert.ok(S.act(w.a,w.s,'return'));assert.equal(w.a.seafaring.trips[11],1);assert.equal(w.a.seafaring.log.length,1);assert.ok(S.valid(w.a.seafaring,w.s.day))
})
test('every island tells four chapters and both endings can be reached',()=>{
 for(let i=0;i<12;i++)for(const pick of [0,1]){
  const w=world(),d=w.a.seafaring;assert.equal(S.tales[i].length,9)
  assert.ok(S.act(w.a,w.s,'tale',i));assert.equal(S.act(w.a,w.s,'tale',i),false)
  w.a.seafaring.best[i*6]=10;assert.ok(S.act(w.a,w.s,'tale',i));assert.equal(S.act(w.a,w.s,'tale',i),false)
  w.a.seafaring.trips[i]=1;assert.ok(S.act(w.a,w.s,'tale',i));assert.equal(S.act(w.a,w.s,'tale',i,pick),false)
  w.a.seafaring.best[i*6+1]=20;w.a.seafaring.best[i*6+2]=30;assert.ok(S.act(w.a,w.s,'tale',i,pick));assert.equal(w.a.seafaring.picks[i],pick);assert.ok(S.valid(w.a.seafaring,1));assert.equal(d.picks[i],-1)
 }
})
test('a distress call is answered once',()=>{
 const w=world();while(!S.distress(w.a.seafaring,w.s.day))w.s.day++
 assert.ok(S.act(w.a,w.s,'rescue',0));assert.equal(S.act(w.a,w.s,'rescue',0),false)
})
test('damaged voyages are refused',()=>{
 for(const patch of [{hull:9},{crew:[1,1]},{crew:[1,2]},{best:[]},{picks:Array(12).fill(1)},{trip:[1,9,1]}])assert.equal(S.valid({...S.start(),...patch},5),false)
})
test('the twelve island tunes are all different and playable',()=>{
 assert.equal(new Set(Sound.isles.map(t=>t.line)).size,12)
 for(const name of Object.keys(Sound.songs)){const t=Sound.songs[name];assert.equal(t.line.length,t.chords.length*8,name);for(let i=0;i<t.line.length;i++)for(const [n,len] of Sound.notes(name,i))assert.ok(Number.isFinite(n)&&len>0,name)}
})
