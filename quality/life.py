"""Isolated expansion UI and old-format save acceptance."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
from play import classic
out=Path(sys.argv[1])
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge')
 for w,h in [(960,540),(390,844),(844,390)]:
  p=b.new_page(viewport={'width':w,'height':h},has_touch=True,offline=True)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(4500)
  p.goto((Path(__file__).resolve().parents[1]/'Tide/回聲村_潮燈祭.html').as_uri())
  classic(p)
  p.wait_for_timeout(200)
  p.screenshot(path=out/f'new{w}.png')
  for n in range(1,4):
   p.tap('#life')
   p.locator('#choices button').nth(n).tap()
   assert ['田園與別館','居民與歲時','風鈴灘'][n-1] in p.inner_text('#title')
   first=p.locator('#choices button').first
   for _ in range([0,3,3,1][n]):
    first.tap()
   assert p.evaluate(['','arch.fields.plots[0][0]===0','arch.tales.letters[0].length===1','arch.reef.book[1][0]===1'][n])
   assert p.is_visible('#shade') and p.inner_text('#choices')
   p.keyboard.press('Escape')
  p.tap('#trail')
  p.wait_for_timeout(250)
  p.screenshot(path=out/f'walk{w}.png')
  p.get_by_role('button',name='進入港灣驛站').tap()
  p.get_by_role('button',name='走向印台').tap()
  p.get_by_role('button',name='蓋印').tap()
  p.wait_for_function('arch.almanac.stamps[0]===1')
  p.reload()
  assert p.evaluate('arch.almanac.stamps[0]')==1
  if w==960:
   p.tap('#trail')
   p.locator('#roam canvas').tap(position={'x':799,'y':142})
   p.get_by_role('button',name='進入麥香小舖').tap(timeout=15000)
   p.get_by_role('button',name='尋找碎片').tap()
   p.get_by_role('button',name='拾起稻穗').tap()
   p.get_by_role('button',name='走向印台').tap()
   p.get_by_role('button',name='蓋印').tap()
   p.wait_for_function('arch.almanac.stamps[0]===3')
   p.reload()
   assert p.evaluate('arch.almanac.stamps[0]')==3
  assert p.evaluate('arch.reef.book[1][0]===1 && arch.tales.letters[0].length===1 && arch.fields.plots[0][0]===0')
  assert not errors,errors
  p.close()
 b.close()
 print('桌面、直向與橫向觸控模擬，三系統入口、室內集章、重新載入通過')
