'use strict'
const {DatabaseSync,backup}=require('node:sqlite')
const fs=require('node:fs'),path=require('node:path')
const {randomUUID,createHash}=require('node:crypto')
const day=86400000
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
function integrity(db){
 if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok'||db.prepare('PRAGMA foreign_key_check').get())
  throw Error('invalid database')
}
function attach(db,dir){
 const file=path.join(dir,'continuity.db')
 const seeded=db.prepare("SELECT 1 FROM sqlite_master WHERE name='lineage'").get()
 if(Boolean(seeded)!==fs.existsSync(file))throw Error('missing or mismatched continuity file')
 db.prepare('ATTACH DATABASE ? AS ledger').run(file)
 db.exec('PRAGMA main.journal_mode=DELETE; PRAGMA ledger.journal_mode=DELETE; PRAGMA ledger.secure_delete=ON;')
 if(!seeded){
  const id=randomUUID()
  db.exec(`BEGIN IMMEDIATE;
    CREATE TABLE lineage(id TEXT PRIMARY KEY,seq INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE ledger.origin(id TEXT PRIMARY KEY,seq INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE ledger.identities(id TEXT PRIMARY KEY,digest TEXT UNIQUE);
    CREATE TABLE ledger.safety(src TEXT,dst TEXT,kind TEXT,PRIMARY KEY(src,dst,kind));
    INSERT INTO ledger.safety SELECT src,dst,kind FROM links WHERE kind IN ('block','report');
    CREATE TABLE ledger.stamps(owner TEXT,code TEXT,badge TEXT,PRIMARY KEY(owner,code));
    INSERT INTO ledger.identities SELECT id,digest FROM users;
    INSERT INTO ledger.stamps SELECT owner,code,badge FROM awards;`)
  db.prepare('INSERT INTO lineage(id) VALUES(?)').run(id)
  db.prepare('INSERT INTO ledger.origin(id) VALUES(?)').run(id)
  db.exec('COMMIT')
 }
 if(!db.prepare('SELECT 1 FROM lineage JOIN ledger.origin USING(id,seq)').get())throw Error('wrong lineage or stale ledger')
 const advance='UPDATE lineage SET seq=seq+1; UPDATE origin SET seq=seq+1;'
 db.exec(`
  CREATE TEMP TRIGGER save_identity AFTER INSERT ON main.users BEGIN
   ${advance}
   INSERT INTO identities VALUES(NEW.id,NEW.digest);
  END;
  CREATE TEMP TRIGGER rotate_identity AFTER UPDATE OF digest ON main.users BEGIN
   ${advance}
   UPDATE identities SET digest=NEW.digest WHERE id=NEW.id;
  END;
  CREATE TEMP TRIGGER retire_identity AFTER DELETE ON main.users BEGIN
   ${advance}
   DELETE FROM safety WHERE src=OLD.id OR dst=OLD.id;
   DELETE FROM identities WHERE id=OLD.id;
   DELETE FROM stamps WHERE owner=OLD.id;
  END;
  CREATE TEMP TRIGGER save_safety AFTER INSERT ON main.links WHEN NEW.kind IN ('block','report') BEGIN
   ${advance}
   INSERT OR IGNORE INTO safety VALUES(NEW.src,NEW.dst,NEW.kind);
  END;
  CREATE TEMP TRIGGER save_stamp AFTER INSERT ON main.awards BEGIN
   ${advance}
   INSERT OR IGNORE INTO stamps VALUES(NEW.owner,NEW.code,NEW.badge);
  END;`)
}
function prune(stamps,now){
 const seen=new Set(),expired=new Set()
 for(const t of [...stamps].sort((a,b)=>b-a)){
  const date=Math.floor(t/day),duplicate=seen.has(date)
  seen.add(date)
  if(now-t>=30*day||(now-t>=7*day&&duplicate))expired.add(t)
 }
 return stamps.filter(t=>expired.has(t))
}
async function snapshot(dir,out){
 fs.mkdirSync(out,{recursive:true,mode:0o700})
 const file=path.join(out,Date.now()+'.db'),tmp=file+'.partial'
 const db=new DatabaseSync(path.join(dir,'harbor.db'),{readOnly:true})
 try{
  if(!db.prepare('SELECT id FROM lineage').get())throw Error('unknown database')
  await backup(db,tmp)
  const copy=new DatabaseSync(tmp,{readOnly:true})
  try{integrity(copy)}finally{copy.close()}
  fs.chmodSync(tmp,0o600)
  fs.writeFileSync(file+'.sha256',digest(tmp),{flag:'wx',mode:0o600})
  fs.renameSync(tmp,file)
 }finally{db.close();fs.rmSync(tmp,{force:true})}
 const stamps=fs.readdirSync(out).filter(f=>/^\d{13}\.db$/.test(f)).map(f=>Number(f.slice(0,-3)))
 for(const t of prune(stamps,Date.now())){
  const old=path.join(out,t+'.db')
  if(fs.existsSync(old+'.sha256')){
   fs.unlinkSync(old);fs.unlinkSync(old+'.sha256')
  }
 }
 return file
}
function restore(file,journal,out){
 if(fs.existsSync(out)||!fs.statSync(journal).isFile()||digest(file)!==fs.readFileSync(file+'.sha256','utf8').trim())
  throw Error('restore requires a new directory and verified snapshot')
 const tmp=fs.mkdtempSync(path.join(path.dirname(out),'.rebuild-'))
 try{
  const dest=path.join(tmp,'harbor.db'),log=path.join(tmp,'continuity.db')
  fs.copyFileSync(file,dest)
  fs.copyFileSync(journal,log)
  const check=new DatabaseSync(log,{readOnly:true})
  try{integrity(check)}finally{check.close()}
  const db=new DatabaseSync(dest)
  try{
   integrity(db)
   db.prepare('ATTACH DATABASE ? AS ledger').run(log)
   if(!db.prepare('SELECT 1 FROM lineage JOIN ledger.origin USING(id)').get())throw Error('unrelated ledger')
   if(db.prepare('SELECT 1 FROM lineage JOIN ledger.origin USING(id) WHERE lineage.seq>origin.seq').get())
    throw Error('stale continuity ledger')
   // Never resurrect a revoked share, consumed recovery code or old room invitation.
   db.exec(`PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON; BEGIN IMMEDIATE;
    UPDATE lineage SET seq=(SELECT seq FROM ledger.origin);
    DELETE FROM rooms; DELETE FROM recovery; DELETE FROM links;
    DELETE FROM users WHERE id NOT IN (SELECT id FROM ledger.identities);
    UPDATE users SET picture=NULL,digest=(SELECT digest FROM ledger.identities WHERE id=users.id);
    INSERT OR IGNORE INTO users(id,digest) SELECT id,digest FROM ledger.identities;
    INSERT INTO links SELECT src,dst,kind FROM ledger.safety;
    DELETE FROM awards;
    INSERT INTO awards SELECT owner,code,badge FROM ledger.stamps;
    COMMIT;`)
   integrity(db)
  }finally{db.close()}
  fs.renameSync(tmp,out)
 }finally{if(fs.existsSync(tmp))fs.rmSync(tmp,{recursive:true,force:true})}
}
module.exports={attach,snapshot,restore,prune}
if(require.main===module){
 const [op,a,b,c]=process.argv.slice(2)
 if(op==='snapshot'&&a&&b)snapshot(a,b).then(console.log)
 else if(op==='restore'&&a&&b&&c)restore(a,b,c)
 else throw Error('snapshot DIR COPIES | restore SNAPSHOT OFFLINE_LEDGER NEW_DIR')
}
