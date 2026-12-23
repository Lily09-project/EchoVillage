"""Play the new routes in a disposable, offline browser. No production traffic."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys, json
out=Path(sys.argv[1])
sizes=[(320,568),(360,800),(390,844),(430,932),(844,390),(768,1024),(1024,768),
       (1366,768),(1920,1080),(2560,1440),(3840,2160),(3440,1440)]
url=(Path(__file__).resolve().parents[1]/'Tide/回聲村_潮燈祭.html').as_uri()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge')
 errors=[]
 for w,h in sizes:
  p=b.new_page(viewport={'width':w,'height':h},has_touch=True,offline=True)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(6500)
  p.goto(url)
  p.wait_for_selector('#journey')
  def btn(name):p.get_by_role('button',name=name,exact=True).tap()
  def choose(name):p.locator('#choices button').filter(has_text=name).first.tap()
  def close():p.keyboard.press('Escape')
  if w in (390,1366):p.screenshot(path=out/f'port7-{w}.png')
  assert p.evaluate("""()=>[...document.querySelectorAll('#launch button,#quick button,header button,footer button')].every(el=>{
   el.scrollIntoView({block:'nearest'})
   const r=el.getBoundingClientRect()
   return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  })"""),(w,h)
  assert p.evaluate("""()=>{
   const x=p.x
   const key=(type,key)=>window.dispatchEvent(new KeyboardEvent(type,{key}))
   key('keydown','d')
   move(.04)
   const walk=p.x-x
   key('keydown','Shift')
   move(.04)
   const sprint=p.x-x-walk
   key('keyup','Shift')
   key('keyup','d')
   p.x=x
   move(.04)
   return Math.abs(walk-3.8)<.001&&Math.abs(sprint-6.2)<.001&&p.x===x&&!keys.size
  }""")
  p.tap('#journey');choose('揚帆出海')
  p.wait_for_selector('#ocean')
  if w in (390,1366):
   p.screenshot(path=out/f'ocean7-{w}.png')
   btn('測繪');btn('登岸')
   p.locator('#roam canvas').wait_for()
   btn('進入港灣驛站')
   p.locator('#roam output').filter(has_text='港灣驛站').wait_for()
   btn('回船')
   p.locator('#ocean canvas').wait_for()
   btn('登岸');btn('回船')
   p.get_by_role('button',name='登岸',exact=True).wait_for()
   btn('下潛')
   p.locator('#ocean canvas').tap(position={'x':w/2,'y':h/2-h*42/(480 if h>w else 300)})
   p.wait_for_function("document.querySelector('#ocean output').textContent.includes('可打撈')")
   btn('打撈');choose('交給島民')
   assert p.evaluate('arch.journey.relics===1&&arch.home.coins===72')
   choose('五卷島信');choose('收錄這一頁')
   assert p.evaluate('arch.story.page===1')
   close();p.tap('#journey');choose('節慶遊藝')
   p.locator('#fair button').filter(has_text='春花編環').tap()
   p.screenshot(path=out/f'fair7-{w}.png')
   for color in '粉白黃白粉':p.locator('#fair').get_by_role('button',name=color,exact=True).tap()
   assert p.evaluate('arch.fair.claimed===0&&arch.fair.best[0]===100&&arch.home.coins===92')
   p.locator('#fair').get_by_role('button',name='離開').tap()
   p.tap('#journey')
   choose('果園與牧場')
   p.locator('#orchard [title="第 1 格"]').tap()
   assert p.evaluate('arch.orchard.plots[0]!==null')
   p.locator('#orchard').get_by_role('button',name='返回').tap()
   p.tap('#journey');choose('群島鄰居');choose('禾澄');choose('一起散步')
   assert p.evaluate('arch.kin.friends[0].length===1')
   close();p.tap('#journey')
   choose('群島博物館')
   for name in ['蝶影花房','岩層標本室','群島信庫','潮光水族館']:
    p.locator('.tideGallery button').filter(has_text=name).tap()
    assert name in p.locator('.tideGallery button[aria-pressed=true]').inner_text()
   with p.expect_download() as photo:btn('下載照片')
   assert photo.value.path().read_bytes().startswith(b'\x89PNG')
   btn('離館')
   p.evaluate('arch.orchard.stock[2]=2;arch.fields.stock[36]=2')
   balance=p.evaluate('arch.home.coins')
   p.tap('#journey');choose('雙園食堂');choose('小麥蛋餅');choose('出餐')
   assert p.evaluate('arch.home.coins')==balance+32
   assert p.evaluate('arch.orchard.stock[2]===1&&arch.fields.stock[36]===1&&arch.galley[0]===1')
   close();p.tap('#journey')
   choose('旅人衣櫥')
   p.get_by_label('旅人姓名').fill('浪花')
   choose('保存身分');close()
   p.tap('#shop');choose('十間店舖');choose('蔬果攤');choose('開店');close()
   p.reload()
   assert p.evaluate("arch.kin.friends[0].length===1&&arch.orchard.plots[0]!==null&&arch.village.shops[0].owned&&arch.journey.name==='浪花'&&arch.journey.relics===1")
   p.tap('#journey');choose('礦坑')
   p.screenshot(path=out/f'mine7-{w}.png')
   # Solve using the rendered buttons only.
   grid=p.locator('.cave button')
   slots=grid.evaluate_all("bs=>bs.map(b=>b.disabled?null:b.textContent)")
   pos=slots.index('●')
   for goal in ['1','2','3','▣']:
    to=slots.index(goal)
    paths={pos:[]}
    queue=[pos]
    for n in queue:
     for step in [-1,1,-15,15]:
      m=n+step
      if 0<=m<135 and slots[m]!=None and m not in paths:
       paths[m]=paths[n]+[m]
       queue.append(m)
    for m in paths[to]:grid.nth(m).tap()
    pos=to
   assert p.evaluate('arch.journey.ore===3&&arch.journey.floor===1')
   choose('築屋工房')
   p.locator('.estate select').select_option('9')
   p.locator('.estate canvas').tap(position={'x':12,'y':12})
   btn('復原');btn('重做');btn('換樓');btn('換樓')
   p.locator('.estate canvas').tap(position={'x':12,'y':12})
   btn('儲存藍圖')
   assert p.evaluate('arch.estate[0][0]===9&&arch.estate[1][0]===8&&arch.estate[2][0]===9')
   p.screenshot(path=out/f'estate7-{w}.png')
   btn('離開')
   p.tap('#journey')
   choose('改帆')
   assert p.evaluate('arch.journey.ore===0&&arch.journey.sails===1')
   close()
   assert p.evaluate("()=>{s.day++;return commitVoyage()}")
   p.click('#menu');choose('存檔管理');choose('每日備份');choose('第 1 天')
   assert '預覽' in p.inner_text('#title')
   close()
   p.evaluate("""()=>{const original=Storage.prototype.setItem
    Storage.prototype.setItem=function(k,v){if(k==='echo.tide.1')throw Error('quota');return original.call(this,k,v)}}""")
   p.tap('#journey');choose('旅人衣櫥');choose('外套')
   assert p.evaluate("arch.journey.coat===0")
   assert '無法保存' in p.inner_text('#body')
  else:
   btn('返航');close()
  assert not errors,errors
  print(w,h,'ok',flush=True)
  p.close()
 b.close()
 print('12 種畫面入口與航行、雙尺寸測繪打撈、礦坑改帆、商店、每日備份及儲存失敗回復通過')
