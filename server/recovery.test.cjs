const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {spawn,spawnSync}=require('node:child_process')
const {once}=require('node:events')
const {randomBytes}=require('node:crypto')
const {snapshot,restore,prune}=require('./continuity.cjs')

test('hard stop, lost primary, corrupted copy, identity and awards after restore',async t=>{
 const root=fs.mkdtempSync(path.join(__dirname,'drill-'))
 const children=[]
 t.after(async()=>{
  for(const active of children){
   if(active.exitCode===null&&!active.signalCode){
    const done=once(active,'exit')
    active.kill('SIGKILL')
    await done
   }
  }
  fs.rmSync(root,{recursive:true,force:true})
 })
 const live=path.join(root,'live')
 let child,url
 async function boot(dir){
  child=spawn(process.execPath,[path.join(__dirname,'harbor.cjs')],{
   env:{...process.env,PORT:'0',HARBOR_DIR:dir,HARBOR_ORIGIN:'',HARBOR_PUBLIC:'',HARBOR_BACKUPS:''},stdio:['ignore','pipe','inherit']})
  children.push(child)
  url=await new Promise((resolve,reject)=>{
   child.stdout.once('data',v=>resolve(v.toString().trim()+'api'))
   child.once('exit',()=>reject(Error('startup failed')))
  })
 }
 async function crash(){
  const exited=once(child,'exit')
  child.kill('SIGKILL');await exited
  await assert.rejects(fetch(url),/fetch failed/)
 }
 async function call(op,key='',args={},status=200){
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify({op,...args})})
  assert.equal(r.status,status,op)
  return r.json()
 }
 for(const origin of ['', 'http://example.invalid', 'https://example.invalid/path']){
  const result=spawnSync(process.execPath,[path.join(__dirname,'harbor.cjs')],{encoding:'utf8',timeout:6000,
   env:{...process.env,PORT:'0',HARBOR_PUBLIC:'1',HARBOR_ORIGIN:origin,HARBOR_DIR:live,HARBOR_BACKUPS:path.join(root,'copies')}})
  assert.equal(result.status,1)
  assert.match(result.stderr,/Public hosting needs/)
 }
 await boot(live)
 const health=url.replace(/api$/,'healthz')
 assert.deepEqual(await (await fetch(health)).json(),{ready:true})
 fs.writeFileSync(path.join(live,'maintenance'),'')
 assert.equal((await fetch(health)).status,503)
 fs.unlinkSync(path.join(live,'maintenance'))
 const early=path.join(root,'early.db')
 const a=await call('register'),b=await call('register')
 await crash()
 fs.copyFileSync(path.join(live,'continuity.db'),early)
 await boot(live)
 await call('register')
 const raw=JSON.stringify(require('../Tide/rules.js').start())
 await call('backup',a.token,{raw,revision:0})
 const {code:recovery}=await call('issueRecovery',a.token)
 const file=await snapshot(live,path.join(root,'copies'))
 const key=randomBytes(32).toString('hex')
 await call('recover',recovery,{replacement:key})
 await call('delete',b.token)
 const stranger=await call('register')
 await call('block',key,{id:stranger.id})
 const {code}=await call('create',key,{port:false})
 await call('ready',key,{code})
 let r=await call('launch',key,{code})
 for(let station=0;station<4;station++){
  r=await call('work',key,{code,station,stage:0,revision:r.revision,choice:r.puzzle[station]})
 }
 assert.ok(r.earned)
 await crash()
 await boot(live)
 assert.equal((await call('state',key,{code})).done,true)
 await crash()
 // Kill the writer while SQLite holds an uncommitted change, then open normally.
 const writer=spawn(process.execPath,['-e',`
  const db=new (require('node:sqlite').DatabaseSync)(process.argv[1])
  db.exec('BEGIN IMMEDIATE; UPDATE users SET raw=NULL; DELETE FROM awards')
  console.log('pending')
  setInterval(()=>{},10000)
 `,path.join(live,'harbor.db')],{stdio:['ignore','pipe','inherit']})
 children.push(writer)
 const pending=await Promise.race([once(writer.stdout,'data'),once(writer,'exit')])
 const killed=once(writer,'exit')
 writer.kill('SIGKILL')
 assert.equal(String(pending[0]).trim(),'pending')
 await killed
 await boot(live)
 assert.deepEqual(await call('cloud',key),{raw,revision:1})
 assert.equal((await call('profile',key)).stamps.length,1)
 await crash()
 const foreign=path.join(root,'foreign')
 await boot(foreign)
 await crash()
 assert.throws(()=>restore(file,path.join(foreign,'continuity.db'),path.join(root,'reject')),/unrelated/)
 const start=performance.now()
 fs.truncateSync(path.join(live,'harbor.db'),32)
 const journal=path.join(live,'continuity.db')
 const copy=path.join(root,'restored')
 assert.throws(()=>restore(file,journal,live))
 assert.throws(()=>restore(file,early,path.join(root,'stale')),/stale/)
 assert.throws(()=>restore(file,path.join(root,'missing'),copy))
 restore(file,journal,copy)
 await boot(copy)
 await call('profile',a.token,{},401)
 await call('profile',b.token,{},401)
 await call('recover',recovery,{replacement:randomBytes(32).toString('hex')},401)
 assert.deepEqual(await call('cloud',key),{raw,revision:1})
 assert.equal((await call('profile',key)).stamps.length,1)
 await call('state',key,{code},404)
 await call('invite',stranger.token,{id:a.id},403)
 const elapsed=performance.now()-start
 console.log('restore-ms',elapsed.toFixed(1))
 assert.ok(elapsed<3600000)
 await crash()
 fs.truncateSync(file,32)
 assert.throws(()=>restore(file,journal,path.join(root,'bad')))
 assert.equal(fs.existsSync(path.join(root,'bad','harbor.db')),false)
})
test('retention respects seven and thirty day cutoffs',()=>{
 const now=Date.now(),day=86400000
 const stamps=[0,7,8,29,30,31].map(d=>now-d*day)
 assert.deepEqual(prune(stamps,now),[stamps[4],stamps[5]])
 assert.deepEqual(prune([stamps[2]-1,stamps[2]],now),[stamps[2]-1])
})
