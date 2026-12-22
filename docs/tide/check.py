from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
out=base.parents[1]/'.test-data'/'tide'
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True)
 p=b.new_page(offline=True,viewport={'width':1280,'height':900})
 p.set_default_timeout(3000)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto((base/'群島來信_完整企劃.html').as_uri())
 assert not errors,errors
 assert p.locator('nav a').count()==40
 assert p.locator('.sea button').count()==6
 for name in ['沉鐘城','松脂島','風箏丘','珊瑚灣','霧笛礁','回聲港']:
  p.get_by_role('button',name=name).click()
  assert name in p.inner_text('#info')
 p.get_by_role('button',name='十二區遠洋').click()
 assert '964–1700' in p.inner_text('#summary')
 p.get_by_role('button',name='六區正式版').click()
 assert '484–850' in p.inner_text('#summary')
 assert p.locator('#guide a').count()==7
 assert p.evaluate("Array.from(document.querySelectorAll('#guide a,nav a')).every(a=>document.querySelector(a.hash))")
 p.select_option('#region','outer')
 assert '12 區' in p.inner_text('#summary')
 assert p.locator('#region').evaluate("el=>getComputedStyle(el).color==='rgb(20, 62, 72)'")
 for name in ['白鹽港','紅帆埠','琥珀林','月鯨海','極光臺','無名驛']:
  p.get_by_role('button',name=name).click()
  assert name in p.inner_text('#info')
 p.screenshot(path=out/'plan-check.png')
 for n,expect in [(1,'9–15'),(3,'39–68'),(5,'61–109'),(8,'78–136'),(9,'115–208')]:
  p.select_option('#scope',str(n))
  assert expect in p.inner_text('#answer'),p.inner_text('#answer')
 p.fill('#hours','0')
 assert '請填入' in p.inner_text('#answer')
 p.fill('#hours','100')
 p.fill('#buffer','0')
 assert '15–26' in p.inner_text('#answer')
 p.fill('#buffer','101')
 assert '請填入' in p.inner_text('#answer')
 p.fill('#hours','1');p.fill('#buffer','100')
 assert '2868–5180' in p.inner_text('#answer')
 for i in range(100):
  p.select_option('#region','outer' if i%2 else 'places')
  assert p.locator('.sea button').count()==6 and p.locator('#land g').count()==6
 p.reload()
 assert p.locator('nav a').count()==40
 for width in [390,844,1280]:
  p.set_viewport_size({'width':width,'height':780})
  assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
  assert p.evaluate("""[...document.querySelectorAll('.sea button')].every((b,i,arr)=>arr.slice(i+1).every(a=>{
   let x=b.getBoundingClientRect(),y=a.getBoundingClientRect();return x.right<y.left||y.right<x.left||x.bottom<y.top||y.bottom<x.top}))""")
 assert not errors,errors
 print('PASS navigation, all islands, estimates, viewport bounds')
 b.close()
