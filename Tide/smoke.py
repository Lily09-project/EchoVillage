from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'quality'))
from play import classic
root=Path(__file__).resolve().parent
out=root.parent/'.test-data'/'tide'
out.mkdir(exist_ok=True,parents=True)
assert (root/'index.html').exists(), 'missing playable island'
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="msedge",headless=True)
 p=b.new_page(offline=True,viewport={'width':1152,'height':648})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(6000)
 import sys
 p.goto((root/(sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri())
 classic(p)
 p.wait_for_selector('canvas')
 p.wait_for_timeout(400)
 p.screenshot(path=out/'village.png')
 def go(x,y):
  p.mouse.click(x*2.4,y*2.4)
  p.wait_for_function("!path.length")
  p.wait_for_timeout(80)
 def visit(name):
  p.locator('#tags span').filter(has_text=name).first.click()
  p.wait_for_selector('#shade:not([hidden])')
 def catch():
  before=p.evaluate('s.bag[1]')
  go(51,142)
  # Click in the same frame that marks the float as in range.
  p.wait_for_function("""() => {
   const float = document.querySelector('#fish.active:not([hidden])');
   const button = [...document.querySelectorAll('#choices button')]
      .find(item => item.textContent.trim() === '收竿');
   if (!float || !button) return false;
   button.click();
   return true;
  }""")
  assert p.evaluate('s.bag[1]') > before, 'fish was not caught'
  assert '釣到了' in p.locator('#toast').inner_text()
 def button(t):
  area='#choices' if p.locator('#shade').is_visible() else 'main'
  p.locator(area+' button:visible').filter(has_text=t).first.click()
 go(160,178)
 assert '發芽' in p.inner_text('body')
 go(145,88);button('睡到明天')
 p.reload()
 assert '第 2 天' in p.inner_text('body')
 go(160,178)
 go(201,110)
 actor=p.locator('#tags span').last.bounding_box()
 assert abs(actor['x']+actor['width']/2-201*2.4)>30,'player covers villager'
 button('海上')
 for i in range(2):catch()
 go(111,150);button('海上')
 go(363,185);go(363,185)
 go(294,146);button('村裡')
 p.locator('#tags span').nth(4).click();button('點亮')
 p.wait_for_timeout(600)
 p.screenshot(path=out/'festival.png')
 assert '歸航' in p.inner_text('body')
 p.reload()
 assert '歸航' in p.inner_text('body')
 button('繼續生活')
 morning=p.locator('#tags span').filter(has_text='小禾').bounding_box()
 assert morning['y']>300, 'morning shift should be by the field'
 go(160,178)
 go(145,88);button('睡到明天')
 go(160,178)
 go(237,76);button('烤麵包')
 visit('阿湊');button('送麵包')
 p.keyboard.press('Escape')
 visit('桑婆婆')
 assert '阿湊說' in p.inner_text('body')
 p.keyboard.press('Escape')
 for name in ['桑婆婆','小禾']:
  visit(name);button('送麵包');p.keyboard.press('Escape')
 go(363,185);go(363,185)
 visit('小禾');button('花田水車');button('一起建造');p.keyboard.press('Escape')
 go(145,88);button('睡到明天')
 catch();catch()
 visit('阿湊');button('雙帆漁船');button('一起建造');p.keyboard.press('Escape')
 catch()
 assert '銀魚 × 2' in p.inner_text('body')
 go(363,185)
 visit('桑婆婆');button('樹下長桌');button('一起建造');p.keyboard.press('Escape')
 p.reload()
 assert '建設 3/3' in p.inner_text('body')
 p.screenshot(path=out/'community.png')
 button('手札')
 assert '雙帆漁船' in p.inner_text('body')
 for width,height in [(844,390),(1280,720)]:
  p.set_viewport_size({'width':width,'height':height})
  assert p.locator('article').evaluate('(el)=>el.getBoundingClientRect().bottom<=innerHeight')
 p.set_viewport_size({'width':1152,'height':648})
 p.keyboard.press('Escape')
 visit('燈塔')
 assert '燈塔留言簿' in p.inner_text('body')
 p.keyboard.press('Escape')
 go(363,185)
 p.wait_for_timeout(2200)
 tags=p.locator('#tags span:not(.self)').all()
 for i,tag in enumerate(tags):
  x=tag.bounding_box()
  for other in tags[:i]:
   y=other.bounding_box()
   assert abs(x['x']+x['width']/2-y['x']-y['width']/2)>=(x['width']+y['width'])/2 or abs(x['y']-y['y'])>=x['height'],(tag.inner_text(),other.inner_text())
 button('選單');button('重新');button('確定')
 assert '第 1 天' in p.inner_text('body')
 before=p.locator('#tags span').last.bounding_box()['x']
 p.keyboard.down('d');p.wait_for_timeout(350);p.keyboard.up('d')
 assert p.locator('#tags span').last.bounding_box()['x']>before
 button('手札')
 assert '麥' in p.inner_text('body')
 p.keyboard.press('Escape')
 button('出航')
 button('西標')
 p.reload()
 button('出航')
 assert '西標 →' in p.inner_text('body')
 button('中標');button('中標')
 p.screenshot(path=out/'voyage.png')
 button('東標');button('帶回藥箱')
 assert '診所收到' in p.inner_text('body')
 p.keyboard.press('Escape')
 go(145,88);button('睡到明天')
 button('出航')
 for label in ['西標','中標','中標','東標','帶回舊鐘']:button(label)
 assert '兩件失物' in p.inner_text('body')
 p.reload()
 p.screenshot(path=out/'harbor.png')
 p.keyboard.press('v')
 assert '兩件失物' in p.inner_text('body')
 p.keyboard.press('Escape')
 assert not errors,errors
 print('PASS island, harvest, sleep, reload, fishing, wood, memories, finale, shifts, construction, lighthouse, layout, restart, journal')
 b.close()
