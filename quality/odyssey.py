from pathlib import Path
from playwright.sync_api import sync_playwright
from play import classic
import hashlib
import sys
out=Path(sys.argv[1])
names='回聲港 霧笛礁 松脂島 珊瑚灣 風箏丘 沉鐘城 白鹽港 紅帆埠 琥珀林 月鯨海 極光臺 無名驛'.split()
moves='201 101 120 021 102 001 110 021 201 120 220 012'.split()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True)
 p=b.new_page(offline=True,reduced_motion='reduce',viewport={'width':1280,'height':720})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(7000)
 p.goto((Path(__file__).resolve().parents[1]/'Tide/回聲村_潮燈祭.html').as_uri())
 classic(p)
 def choose(text):p.locator('#choices button').filter(has_text=text).first.click()
 def key(text):p.get_by_role('button',name=text,exact=True).click()
 def travel(name):
  p.locator('#atlas').click()
  choose('航海圖')
  choose(name)
 p.screenshot(path=out/'new-harbor.png')
 terrain=set()
 for i,name in enumerate(names):
  if i in (4,6,7,8,9,10,11):
   p.locator('#tags span').filter(has_text='回家').click()
   choose('睡到明天')
  travel(name)
  choose('登岸探索')
  for room,label in enumerate(['查看線索','取得工具']):
   p.locator('dialog .actions button').nth(room).click()
   key(label)
   p.locator('dialog .actions button').filter(has_text=label).wait_for(state='detached')
   p.locator('dialog .actions button').filter(has_text='走出').click()
   p.locator('dialog .actions button').nth(2).wait_for()
  p.locator('dialog .actions button').nth(2).click()
  key('重來')
  for k in moves[i]:p.locator('dialog .actions button').nth(int(k)).click()
  key('完成探索，回港')
  # With this itinerary, the final three ocean crossings each rescue a boat.
  due=25 if i>=9 else 20
  assert '回港' in p.inner_text('#title') and f'本趟入帳 {due} 貝幣' in p.inner_text('#body'),(name,p.inner_text('#title'),p.inner_text('#body'))
  assert p.evaluate('arch.home.coins')==60+(i+1)*20+5*max(0,i-8)
  p.keyboard.press('Escape')
  if i in (7,9,11):
   travel(name);choose('提案');p.keyboard.press('Escape')
  p.reload()
  assert p.evaluate('arch.visited')==2**(i+1)-1
  p.locator('#trail').click()
  key('地圖')
  choose(name+'　')
  roam=p.locator('#roam')
  roam.locator('output').filter(has_text=name).wait_for()
  terrain.add(hashlib.sha256(roam.locator('canvas').screenshot()).hexdigest())
  key('回港')
  print(name,'ok',flush=True)
 assert len(terrain)==len(names),terrain
 assert p.evaluate('arch.policy')==[0,0,0]
 assert p.evaluate('arch.home.coins')==315
 p.locator('#atlas').click();choose('年鑑')
 assert '公共渡輪' in p.inner_text('#body')
 assert not errors,errors
 b.close()
 print('PASS 12 distinct outdoor maps, 24 interiors, 3 policies, 12 reloads, 255 coins including 15 for rescues')
