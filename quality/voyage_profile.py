"""Offline historical and current save compatibility, frame sampling and local persistence metrics."""
from pathlib import Path
import argparse,hashlib,json,subprocess,time
from playwright.sync_api import sync_playwright
from play import classic

base=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('out',type=Path)
parser.add_argument('--hours',type=float,default=0)
args=parser.parse_args()
args.out.mkdir(parents=True,exist_ok=True)
name='Tide/回聲村_潮燈祭.html'
source=(base/name).read_bytes()
old=subprocess.check_output(['git','show','5d6017d:'+name],cwd=base)
v6=subprocess.check_output(['git','show','5604dd9:'+name],cwd=base)
v12=subprocess.check_output(['git','show','401f742:'+name],cwd=base)
v13=subprocess.check_output(['git','show','2e18105:'+name],cwd=base)
metrics={'sha256':hashlib.sha256(source).hexdigest()}
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge')
 p=b.new_page(offline=True,viewport={'width':1280,'height':720})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 url='https://island.invalid/'
 # Route only to checked-out files. Neither the production site nor real profiles are used.
 def visit(body):
  p.unroute_all()
  p.route(url,lambda r:r.fulfill(body=body,content_type='text/html; charset=utf-8'))
  p.goto(url)
  p.wait_for_function('typeof arch!=="undefined"')
 def measure():
  return p.evaluate("""()=>{
   const samples=[]
   for(let i=0;i<200;i++){
    const t=performance.now()
    if(!commitVoyage())throw Error('save failed')
    samples.push(performance.now()-t)
   }
   samples.sort((a,b)=>a-b)
   return {p50:samples[99],p95:samples[189],p99:samples[197],bytes:new TextEncoder().encode(exportVoyage()).length}
  }""")
 visit(v6)
 p.evaluate('arch.home.coins=438;s.day=17')
 assert p.evaluate('commitVoyage()')
 first=p.evaluate('localStorage.getItem(saveKey)')
 visit(old)
 assert p.evaluate('arch.home.coins===438&&s.day===17&&rev===1')
 p.evaluate('arch.home.coins=511;arch.almanac.stamps[0]=15;s.day=18')
 metrics['v7']=measure()
 legacy=p.evaluate('exportVoyage()')
 visit(source)
 assert p.evaluate('s.day===18&&arch.home.coins===511&&arch.almanac.stamps[0]===15&&rev===201')
 metrics['schema']=p.evaluate('Arch.format')
 metrics['current']=measure()
 assert p.evaluate("JSON.parse(exportVoyage()).version")==metrics['schema']
 assert p.evaluate("localStorage.getItem(saveKey+'.legacy')")==first
 assert p.evaluate("localStorage.getItem(saveKey+'.before8')")==legacy
 metrics['two_archives']=True
 current=p.evaluate('exportVoyage()')
 for reader in (v13,v12,old,v6):
  visit(reader)
  assert p.evaluate('locked&&!save()')
  assert p.evaluate('localStorage.getItem(saveKey)')==current
 metrics['downgrade_locked']=True
 # Check a real v13 outfit with an existing legacy backup.
 p.evaluate("localStorage.setItem('echo.selected','3')")
 visit(v13)
 assert p.evaluate("slot===3&&Arch.format===13")
 assert p.evaluate("()=>{arch.wardrobe.wear=Wardrobe.looks[1][1].slice();return commitVoyage()}")
 prior=p.evaluate("localStorage.getItem(saveKey)")
 p.evaluate("first=>localStorage.setItem(saveKey+'.legacy',first)",first)
 visit(source)
 assert p.evaluate("slot===3&&Arch.format===18&&arch.wardrobe.wear[5]===0")
 assert p.evaluate("()=>{arch.wardrobe.wear[5]=39;arch.wardrobe.wear[6]='#123456';return commitVoyage()}")
 assert p.evaluate("localStorage.getItem(saveKey+'.before14')")==prior
 assert p.evaluate("localStorage.getItem(saveKey+'.legacy')")==first
 upgraded=p.evaluate('exportVoyage()')
 visit(v13)
 assert p.evaluate('locked&&!save()')
 assert p.evaluate('localStorage.getItem(saveKey)')==upgraded
 metrics['v13_upgrade']=True
 # Exercise a genuine direct upgrade from v12 in an independent slot.
 p.evaluate("localStorage.setItem('echo.selected','2')")
 visit(v12)
 assert p.evaluate('slot===2&&Arch.format===12&&commitVoyage()')
 prior=p.evaluate('localStorage.getItem(saveKey)')
 visit(source)
 assert p.evaluate('slot===2&&commitVoyage()')
 assert p.evaluate("localStorage.getItem(saveKey+'.legacy')")==prior
 p.evaluate("localStorage.setItem('echo.selected','1')")
 visit(source)
 classic(p)
 p.click('#sound')
 p.click('#journey')
 p.locator('#choices button').filter(has_text='揚帆出海').click()
 for low in [False,True]:
  metrics['low' if low else 'normal']=p.evaluate("""async low=>{
   arch.almanac.low=low
   const ctx=document.querySelector('#ocean canvas').getContext('2d')
   const orig=ctx.fillRect,frames=[]
   ctx.fillRect=function(...a){
    if(a[2]===this.canvas.width&&a[3]===this.canvas.height)frames.push(performance.now())
    return orig.apply(this,a)
   }
   await new Promise(r=>setTimeout(r,4000))
   ctx.fillRect=orig
   return {frames:frames.length,fps:(frames.length-1)*1000/(frames.at(-1)-frames[0])}
  }""",low)
 start=time.monotonic()
 while time.monotonic()-start<args.hours*3600:
  p.wait_for_timeout(30000)
  assert p.evaluate('document.querySelector("#ocean").open') and not errors
  p.keyboard.press('Escape')
  p.keyboard.press('Escape')
  assert p.evaluate('commitVoyage()&&arch.home.coins===511')
  p.reload()
  p.click('#journey')
  p.locator('#choices button').filter(has_text='揚帆出海').click()
  metrics['elapsed_seconds']=time.monotonic()-start
  (args.out/'soak-progress.json').write_text(json.dumps(metrics))
 b.close()
 metrics['errors']=errors
 (args.out/'profile.json').write_text(json.dumps(metrics,indent=2))
 print(metrics)
 assert not errors and metrics['current']['p95']<100
 assert metrics['normal']['fps']>=57 and 27<=metrics['low']['fps']<=32
