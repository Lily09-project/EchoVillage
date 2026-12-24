"""Black-box storage recovery, viewport and route measurements in a disposable context."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from play import classic
import json,sys
root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1])
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True)
 ctx=b.new_context(offline=True,has_touch=True,viewport={'width':844,'height':390})
 errors=[]
 def page():
  p=ctx.new_page()
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(4000)
  p.goto((root/'Tide/index.html').as_uri())
  classic(p)
  return p
 p=page()
 p.add_script_tag(path=str(root/'quality/route_before.js'))
 session=ctx.new_cdp_session(p)
 def heap():
  session.send('HeapProfiler.collectGarbage')
  return session.send('Runtime.getHeapUsage')['usedSize']
 start=heap()
 metrics=p.evaluate("""()=>{
 const destinations=[[51,142],[352,87],[160,178],[363,185],[145,88],[237,76],[0,0],[479,269],[200,140],[300,120]]
 const xy=steps=>steps.map(([x,y])=>[x,y])
 const compare=(x,y)=>{
  const old=xy(baselineRoute(x,y)),now=xy(route(x,y))
  if(JSON.stringify(old)!==JSON.stringify(now))throw Error(JSON.stringify({x,y,p,old,now}))
  for(let i=1;i<now.length;i++){
   const [a,b]=now[i-1]
   if(!walkable(a,b)||distance(now[i-1],now[i])!==4)throw Error('illegal path')
  }
 }
 for(const [a,b] of [[235,147],[52,144],[360,184],[144,88]]){
  p.x=a;p.y=b
  for(const pos of destinations)compare(...pos)
 }
 p.x=235;p.y=147
 function measure(f){
  let samples=[]
  for(let i=0;i<40;i++){
   const t=performance.now()
   for(const pt of destinations)f(...pt)
   samples.push((performance.now()-t)/destinations.length)
  }
  samples.sort((a,b)=>a-b)
  return {median:samples[19],p95:samples[37],max:samples[39]}
 }
 return {baseline:measure(baselineRoute),candidate:measure(route)}
}""")
 metrics['retained_bytes']=heap()-start
 metrics['browser']=b.version
 print(metrics,flush=True)
 (out/'latency.json').write_text(json.dumps(metrics,indent=2),encoding='utf8')
 # Touch controls must not clip in portrait, and dialogs are escapable.
 for w,h in [(390,844),(844,390),(1280,720),(1920,1080)]:
  p.set_viewport_size({'width':w,'height':h})
  p.locator('#book').tap()
  assert p.locator('article').evaluate('(el)=>el.getBoundingClientRect().bottom<=innerHeight')
  p.keyboard.press('Escape')
  p.screenshot(path=out/f'tide-{w}.png')
  assert not p.locator('#shade').is_visible()
 p.set_viewport_size({'width':1280,'height':720})
 for name in ['播種','取木']:
  p.locator('#tags span').filter(has_text=name).tap()
  p.wait_for_function('!path.length')
 p.close()
 p=page()
 assert '松木 × 1' in p.inner_text('body')
 p.evaluate("localStorage.setItem('echo.tide.1','{')")
 p.reload()
 assert '發芽中' in p.inner_text('body'),'lost previous generation'
 assert '松木 × 0' in p.inner_text('body')
 assert p.evaluate("localStorage.getItem('echo.tide.1.damaged')")== '{'
 p.evaluate("localStorage.setItem('echo.tide.1',JSON.stringify({version:99}))")
 p.reload()
 p.locator('#tags span').filter(has_text='取木').tap()
 p.wait_for_function('!path.length')
 assert p.evaluate("JSON.parse(localStorage.getItem('echo.tide.1')).version")==99
 assert '版本' in p.inner_text('body')
 p.evaluate('localStorage.clear()')
 p.reload()
 p.locator('#tags span').filter(has_text='播種').tap()
 p.wait_for_function('!path.length')
 p.evaluate("""()=>{const orig=Storage.prototype.setItem
 Storage.prototype.setItem=function(k,v){
 if(k==='echo.tide.1')throw new DOMException('full','QuotaExceededError')
 return orig.call(this,k,v)}}""")
 p.locator('#tags span').filter(has_text='取木').tap()
 p.wait_for_function('!path.length')
 assert '無法存檔' in p.inner_text('body')
 p.reload()
 assert '發芽中' in p.inner_text('body') and '松木 × 0' in p.inner_text('body')
 p.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new DOMException('denied','SecurityError')}})")
 p.reload()
 assert '無法儲存' in p.inner_text('body')
 assert not errors,errors
 assert metrics['retained_bytes']<8*1024*1024
 assert metrics['candidate']['p95']<16.67
 assert metrics['candidate']['median']<metrics['baseline']['median']
 print('PASS storage, interruptions, offline, touch, navigation and latency')
 b.close()
