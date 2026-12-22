'use strict'
const { DatabaseSync } = require('node:sqlite')
const { randomBytes,createHash,randomInt } = require('node:crypto')
const { createServer } = require('node:http')
const Arch=require('../Tide/arch.js')
const Tide=require('../Tide/rules.js')
const Home=require('../Tide/home.js')
const fs=require('node:fs')
const path=require('node:path')
const random=n=>randomBytes(n).toString('hex')
const hash=s=>createHash('sha256').update(s).digest('hex')
function check(ok,status=400,message='格式錯誤'){
 if(!ok)throw Object.assign(new Error(message),{status})
}

function serve({dbPath,continuity=false,now=Date.now,limit=600,origin='',paused=()=>false}={}){
 const db=new DatabaseSync(dbPath)
 db.exec(`
 PRAGMA foreign_keys=ON;
 PRAGMA secure_delete=ON;
 CREATE TABLE IF NOT EXISTS users(
   id TEXT PRIMARY KEY, digest TEXT UNIQUE, picture TEXT,
   raw TEXT, revision INTEGER DEFAULT 0
 );
 CREATE TABLE IF NOT EXISTS recovery(
   owner TEXT PRIMARY KEY REFERENCES users ON DELETE CASCADE,
   digest TEXT UNIQUE NOT NULL
 );
 CREATE TABLE IF NOT EXISTS links(
   src TEXT REFERENCES users ON DELETE CASCADE,
   dst TEXT REFERENCES users ON DELETE CASCADE,
   kind TEXT, PRIMARY KEY(src,dst,kind)
 );
 CREATE TABLE IF NOT EXISTS awards(
   owner TEXT REFERENCES users ON DELETE CASCADE, code TEXT,
   badge TEXT, PRIMARY KEY(owner,code)
 );
 CREATE TABLE IF NOT EXISTS rooms(code TEXT PRIMARY KEY, value TEXT, expires INTEGER);
 `)
 if(continuity)require("./continuity.cjs").attach(db,path.dirname(dbPath))
 // SQL text is fixed by this module. Values remain bound for every call.
 const statements=new Map()
 function statement(q){
  if(!statements.has(q))statements.set(q,db.prepare(q))
  return statements.get(q)
 }
 const get=(q,...p)=>statement(q).get(...p)
 const run=(q,...p)=>statement(q).run(...p)
 const list=(q,...p)=>statement(q).all(...p)
 const linked=(a,b,k)=>!!get('SELECT 1 FROM links WHERE src=? AND dst=? AND kind=?',a,b,k)
 const blocked=(a,b)=>linked(a,b,'block')||linked(b,a,'block')
 const link=(a,b,k)=>run('INSERT OR IGNORE INTO links VALUES(?,?,?)',a,b,k)
 const idle=900000
 function store(room){
  run('INSERT OR REPLACE INTO rooms VALUES (?,?,?)',room.code,JSON.stringify(room),room.expires)
 }
 function roomAction(user,q){
  check(!paused(),503,'港口維護中，請稍後再同步。帳號與備份仍可使用。')
  const t=now(),id=user.id
  if(q.op==='create'){
   run('DELETE FROM rooms WHERE expires<=?',t)
   check(typeof q.port==='boolean')
   check(get('SELECT count(*) n FROM rooms').n<500,503,'港口忙碌中')
   const code=random(6)
   const puzzle=()=>Array.from({length:4},()=>randomInt(3))
   store({code,port:q.port,expires:t+idle,deadline:t+3600000,host:id,players:{[id]:{seen:t}},
    launched:false,stage:0,lights:[false,false,false,false],revision:0,
    patterns:Array.from({length:q.port?3:1},puzzle),done:false,crew:[]})
   return {code}
  }
  check(typeof q.code==='string'&&/^[a-f0-9]{12}$/.test(q.code))
  const row=get('SELECT value FROM rooms WHERE code=? AND expires>?',q.code,t)
  check(row,404,'邀請已過期或房間已關閉')
  const r=JSON.parse(row.value)
  for(const [k,p] of Object.entries(r.players))if(t-p.seen>120000)delete r.players[k]
  const members=()=>Object.keys(r.players)
  if(q.op==='join'&&!r.players[id]){
   check(!r.done&&(!r.launched||r.port),409,'已啟航或結束')
   check(!members().some(k=>blocked(k,id)),403,'無法加入')
   check(members().length<(r.port?12:4),409,'已滿員')
   r.players[id]={seen:t}
  }
  r.ship??=[0,0,0]
  const me=r.players[id]
  check(me,403,'沒有席位或已離線兩分鐘')
  me.seen=t
  if(!r.players[r.host]||t-r.players[r.host].seen>20000)r.host=id
  switch(q.op){
   case 'join': case 'state':break
   case 'leave':delete r.players[id];break
   case 'close':
    check(r.host===id,403,'僅領航者可以關房')
    run('DELETE FROM rooms WHERE code=?',r.code)
    return {}
   case 'ready':
    check(!r.launched,409,'已啟航')
    me.ready=true
    break
   case 'launch':
    check(r.host===id,403,'僅領航者可以啟航')
    check(!r.launched&&members().length>=(r.port?8:1)&&members().every(k=>r.players[k].ready),409,'人數不足或有人尚未準備')
    r.launched=true
    break
   case 'steer':{
    const [x,y,turn]=r.ship
    check(r.launched&&!r.done&&turn===q.turn,409,'船位已更新，請重新同步')
    check(Number.isInteger(q.direction)&&q.direction>=0&&q.direction<4)
    const nx=x+[0,1,0,-1][q.direction],ny=y+[-1,0,1,0][q.direction]
    check(nx>=0&&nx<5&&ny>=0&&ny<3&&!(nx===2&&ny===1),422,'前方有礁石或已抵海界')
    r.ship=[nx,ny,turn+1]
    break
   }
   case 'work':{
    const i=q.station
    check(Number.isInteger(i)&&i>=0&&i<4)
    check(r.launched&&!r.done&&q.revision===r.revision&&q.stage===r.stage&&!r.lights[i],409,'航況已變，請重新同步')
    check(q.choice===r.patterns[r.stage][i],422,'訊號不符，請再看一次旗譜')
    r.lights[i]=true
    if(!r.crew.includes(id))r.crew.push(id)
    r.revision++
    if(r.lights.every(Boolean)){
     if(r.stage+1===r.patterns.length){
      r.done=true
      for(const k of r.crew)run('INSERT OR IGNORE INTO awards VALUES(?,?,?)',k,r.code,r.port?'萬帆歸港':'燈滅之前')
     }else{r.stage++;r.lights.fill(false)}
    }
    break
   }
   default:check(false)
  }
  r.expires=Math.min(t+idle,r.deadline)
  store(r)
  return {code:r.code,ship:r.ship,players:members().map(k=>({id:k,ready:!!r.players[k].ready,active:t-r.players[k].seen<20000})),
   host:r.host,stage:r.stage,port:r.port,launched:r.launched,done:r.done,revision:r.revision,
   lights:r.lights,puzzle:r.patterns[r.stage],earned:r.done&&r.crew.includes(id)}
 }
 function api(q,token){
  check(q&&typeof q.op==='string')
  if(q.op==='register'){
   const id=random(6),key=random(32)
   run('INSERT INTO users(id,digest) VALUES(?,?)',id,hash(key))
   return {id,token:key}
  }
  if(q.op==='recover'){
   const row=get('SELECT owner FROM recovery WHERE digest=?',hash(token))
   check(row,401,'復原碼已失效')
   const replacement=q.replacement
   check(typeof replacement==='string'&&/^[0-9a-f]{64}$/.test(replacement)&&replacement!==token)
   check(!get('SELECT id FROM users WHERE digest=?',hash(replacement)),409,'請重新產生金鑰')
   run('UPDATE users SET digest=? WHERE id=?',hash(replacement),row.owner)
   run('DELETE FROM recovery WHERE owner=?',row.owner)
   return {id:row.owner}
  }
  const user=get('SELECT id,revision FROM users WHERE digest=?',hash(token))
  check(user,401,'請重新登入')
  const {id,revision}=user
  const other=q.id
  if(['invite','visit','gift','block','report','revoke'].includes(q.op)){
   check(typeof other==='string'&&other!==id&&get('SELECT id FROM users WHERE id=?',other),404,'查無好友碼')
   if(!['report','block','revoke'].includes(q.op))check(!blocked(id,other),403,'無法互動')
  }
  switch(q.op){
   case 'issueRecovery':{
    const code=random(32)
    run('INSERT OR REPLACE INTO recovery VALUES(?,?)',id,hash(code))
    return {code}
   }
   case 'profile':{
    const incoming=kind=>list('SELECT src FROM links WHERE dst=? AND kind=?',id,kind).map(x=>x.src)
    const invites=incoming('invite')
    return {id,revision,published:!!get('SELECT picture FROM users WHERE id=?',id).picture,
     friends:invites.filter(x=>linked(id,x,'invite')),pending:invites.filter(x=>!linked(id,x,'invite')),
     gifts:incoming('gift'),stamps:list('SELECT badge,code FROM awards WHERE owner=?',id)}
   }
   case 'delete':
    for(const row of list('SELECT value FROM rooms')){
     const r=JSON.parse(row.value)
     delete r.players[id]
     r.crew=r.crew.filter(k=>k!==id)
     if(r.host===id)r.host=Object.keys(r.players)[0]||null
     store(r)
    }
    run('DELETE FROM users WHERE id=?',id)
    break
   case 'backup':
    check(typeof q.raw==='string'&&Buffer.byteLength(q.raw)<=262144)
    check(Arch.read(q.raw,Tide,Home),400,'備份格式無法驗證')
    check(q.revision===revision,409,'雲端版本已變更，請先下載比較。兩端各自保留。')
    run('UPDATE users SET raw=?,revision=revision+1 WHERE id=?',q.raw,id)
    return {revision:revision+1}
   case 'cloud':return get('SELECT revision,raw FROM users WHERE id=?',id)
   case 'publish':{
    const {day,built}=q
    let home
    if(q.home){
     const {expanded,layout}=q.home
     check(typeof expanded==='boolean'&&Home.validLayout(layout,expanded,new Set(Home.items.keys())))
     home={expanded,layout}
    }
    check(Number.isSafeInteger(day)&&day>0&&day<=1e9&&Array.isArray(built)&&built.length===3&&built.every(x=>typeof x==='boolean'))
    run('UPDATE users SET picture=? WHERE id=?',JSON.stringify({day,built,home}),id)
    break
   }
   case 'unpublish':run('UPDATE users SET picture=NULL WHERE id=?',id);break
   case 'revoke':case 'block':
    run("DELETE FROM links WHERE ((src=? AND dst=?) OR (dst=? AND src=?)) AND kind IN ('invite','gift')",id,other,other,id)
    if(q.op==='block')link(id,other,'block')
    break
   case 'invite':case 'report':link(id,other,q.op);break
   case 'gift':case 'visit':
    check(linked(id,other,'invite')&&linked(other,id,'invite'),403,'尚未互相邀請')
    if(q.op==='gift'){link(id,other,'gift');break}
    const photo=get('SELECT picture FROM users WHERE id=?',other).picture
    check(photo,403,'尚未發布或已撤下')
    return JSON.parse(photo)
   default:return roomAction(user,q)
  }
  return {}
 }
 const rates=new Map()
 const app=createServer(async(req,res)=>{
  function reply(status,result){
   res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'})
   res.end(JSON.stringify(result))
  }
  try{
   if(req.method==='GET'&&req.url==='/healthz'){
    const ready=!paused()
    return reply(ready?200:503,{ready})
   }
   if(req.method==='GET'&&req.url==='/'){
    const page=fs.readFileSync(path.join(__dirname,'../Tide/回聲村_潮燈祭.html'))
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
    return res.end(page.toString().replace('<html lang="zh-Hant">','<html lang="zh-Hant"><meta name="echo-harbor" content="1">'))
   }
   check(req.method==='POST'&&req.url==='/api',404)
   check(req.headers['content-type']==='application/json',415)
   const allowed=origin||'http://127.0.0.1:'+app.address().port
   check(!req.headers.origin||req.headers.origin===allowed,403,'來源不符')
   const ip=req.socket.remoteAddress
   const t=now()
   if(!rates.has(ip)||rates.get(ip).until<=t)rates.set(ip,{until:t+60000,count:0})
   check(++rates.get(ip).count<=limit,429,'操作太快，請稍候')
   let size=0,body=[]
   for await(const part of req){
    size+=part.length
    check(size<=600000,413)
    body.push(part)
   }
   const q=JSON.parse(Buffer.concat(body).toString())
   const token=/^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization)?.[1]||''
   db.exec('BEGIN IMMEDIATE')
   try{
    const result=api(q,token)
    db.exec('COMMIT')
    reply(200,result)
   }catch(e){db.exec('ROLLBACK');throw e}
  }catch(e){
   reply(e.status||(e instanceof SyntaxError?400:500),{error:e.status?e.message:'服務無法處理請求'})
  }
 })
 app.on('close',()=>db.close())
 return app
}
module.exports={serve}
if(require.main===module){
 const dir=process.env.HARBOR_DIR||path.join(__dirname,'private')
 fs.mkdirSync(dir,{recursive:true,mode:0o700})
 const port=Number(process.env.PORT||8787)
 const origin=process.env.HARBOR_ORIGIN||''
 const external=process.env.HARBOR_PUBLIC==='1'
 const copies=process.env.HARBOR_BACKUPS
 if(external&&(!origin.startsWith('https://')||new URL(origin).origin!==origin||!process.env.HARBOR_DIR||!copies))
  throw Error('Public hosting needs an HTTPS origin, persistent data and backup paths')
 if(copies&&path.resolve(copies)===path.resolve(dir))throw Error('Use a dedicated backup directory')
 const app=serve({dbPath:path.join(dir,'harbor.db'),continuity:true,origin,paused:()=>fs.existsSync(path.join(dir,'maintenance'))})
 const host=external?'0.0.0.0':'127.0.0.1'
 if(copies){
  let running=false
  const tick=async()=>{
   if(running)return
   running=true
   try{await require('./continuity.cjs').snapshot(dir,copies)}
   catch{console.error('Harbor snapshot failed')}
   finally{running=false}
  }
  setInterval(tick,900000).unref()
  tick()
 }
 app.listen(port,host,()=>console.log('http://'+host+':'+app.address().port+'/'))
 process.on('SIGTERM',()=>app.close())
}
