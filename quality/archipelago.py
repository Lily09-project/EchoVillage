"""Exercise actual controls with a disposable browser profile and legacy fixture."""
from pathlib import Path
import sys,json
from playwright.sync_api import sync_playwright
from play import classic
out=Path(sys.argv[1])
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True)
 p=b.new_page(offline=True,has_touch=True,viewport={'width':390,'height':844},reduced_motion='reduce')
 p.set_default_timeout(6000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto((Path(__file__).resolve().parents[1]/'Tide/回聲村_潮燈祭.html').as_uri())
 classic(p)
 assert p.locator('#portName').inner_text()=='群島來信'
 assert p.locator('#letterbox').is_visible()
 assert p.evaluate("VoyageVault.enabled===false")
 def click(name):p.get_by_role('button',name=name,exact=True).click()
 def button(text):p.locator('#choices button').filter(has_text=text).first.click()
 p.evaluate("""() => localStorage.setItem('echo.tide.1', JSON.stringify({...Tide.start(),day:5,energy:2,
  votes:[1,1,0],festival:1,built:[true,true,true],friends:[1,2,3],bag:[0,1,0]}))""")
 p.reload()
 assert '建設 3/3' in p.inner_text('body')
 p.locator('#atlas').tap()
 button('航海圖')
 assert p.locator('#chartView svg').count()==1
 p.screenshot(path=out/'chart.png')
 button('霧笛礁');button('登岸探索')
 assert p.locator('dialog.expedition').evaluate('el=>el.offsetWidth>=innerWidth*.99 && el.offsetHeight>=innerHeight*.99')
 p.screenshot(path=out/'expedition.png')
 for n in ['海蝕洞','查看線索','走出海蝕洞','船艙','取得工具','走出船艙','校準浮標','↓ 南','↓ 南','↓ 南','重來','→ 東','↓ 南','→ 東','完成探索，回港']:
  click(n)
  if n=='取得工具':
   p.wait_for_function('arch.camp?.[2]===3')
   p.reload()
   click('✉ 群島');button('繼續探索');button('登岸探索')
 assert '20 貝幣' in p.inner_text('#body')
 button('查看失物')
 for n in ['西標','中標','中標','東標','帶回藥箱']:button(n)
 p.reload()
 assert p.evaluate('s.day===5 && s.energy===2 && s.mail[0]===0 && arch.home.coins===80 && arch.visited===2')
 assert p.evaluate("JSON.parse(localStorage.getItem('echo.tide.1.legacy')).version===4")
 click('✉ 群島');button('航海圖');button('霧笛礁');button('溫岑')
 for label in ['收下信件','找原寄件人','履行承諾']:button(label)
 assert '尋址站' in p.inner_text('#body')
 p.keyboard.press('Escape')
 click('✉ 群島');button('家園與工坊')
 p.locator('dialog[open]').wait_for()
 p.screenshot(path=out/'home.png')
 p.keyboard.press('Escape')
 click('選單');button('存檔管理')
 with p.expect_download() as info:button('匯出目前進度')
 saved=info.value.path()
 raw=json.loads(saved.read_text(encoding='utf8'))
 assert raw['arch']['stories'][3]==7 and raw['arch']['home']['coins']==95
 for confirm in [False,True]:
  click('選單');button('存檔管理')
  with p.expect_file_chooser() as fc:button('匯入檔案')
  fc.value.set_files(saved)
  button('槽 2')
  if confirm:button('確認切換')
  else:
   button('取消')
   assert not p.evaluate("localStorage.getItem('echo.tide.2')")
 p.wait_for_function('slot===2')
 assert p.evaluate("JSON.parse(exportVoyage())")==raw
 assert p.evaluate("localStorage.getItem('echo.tide.1')===localStorage.getItem('echo.tide.2')")
 p.evaluate("localStorage.setItem('echo.tide.2','{}')")
 p.locator('#tags span').filter(has_text='取木').tap()
 p.wait_for_function('!path.length')
 assert '另一分頁' in p.inner_text('body')
 assert p.evaluate("localStorage.getItem('echo.tide.2')")=='{}'
 for width,height in [(844,390),(1280,720),(1920,1080)]:
  p.set_viewport_size({'width':width,'height':height})
  assert p.evaluate('''()=>[...document.querySelectorAll('#tags span:not(.self)')].every(t=>{
   const a=t.getBoundingClientRect()
   return [...document.querySelectorAll('header button,#letterbox')].every(b=>{
    const r=b.getBoundingClientRect()
    return r.right<=a.left||a.right<=r.left||r.bottom<=a.top||a.bottom<=r.top
   })
  })'''),'landmark obscured by header'
 # A fresh page isolates council fixtures from the intentional storage conflict.
 from itertools import product
 p=b.new_page(offline=True,viewport={'width':844,'height':390})
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto((Path(__file__).resolve().parents[1]/'Tide/回聲村_潮燈祭.html').as_uri())
 classic(p)
 outcomes=set()
 expected=[('公共渡輪接回','夜班工人'),('鯨群游回','觀察員升起'),('文舟把','無名驛留')]
 for votes in product([-1,0,1],repeat=3):
  if votes.count(-1)>1:continue
  assert p.evaluate('''votes=>{
   arch=Arch.start(Home)
   for(let i=0;i<12;i++)Arch.visit(arch,i)
   votes.forEach((v,i)=>{if(v>=0)Arch.vote(arch,s.day,i,v)})
   return commitVoyage()
  }''',votes)
  saved=p.evaluate('JSON.parse(localStorage.getItem(saveKey)).arch.policy')
  assert saved==list(votes), ('council write',votes,saved)
  p.reload()
  loaded=p.evaluate('[arch.policy,rev,slot,persistent]')
  assert loaded[0]==saved, ('council reload',votes,loaded)
  click('✉ 群島');button('年鑑')
  text=p.inner_text('#body')
  assert p.evaluate('arch.policy')==list(votes), ('council display',votes,p.evaluate('arch.policy'))
  for k,v in enumerate(votes):
   assert (expected[k][v] if v>=0 else '待議 · '+['紅帆埠','月鯨海','無名驛'][k]) in text,text
  outcomes.add(text.splitlines()[0])
  p.screenshot(path=out/('council-'+''.join('XAB'[v+1] for v in votes)+'.png'))
  p.keyboard.press('Escape')
  for k,v in enumerate(votes):
   p.evaluate('i=>Letters.port(i)',7+k*2)
   expected_label=['公共渡輪','貨運專線','漁場輪休','保育站','授權署名','匿名典藏'][2*k+v] if v>=0 else '待議'
   assert '議會 · '+expected_label in p.inner_text('#body')
   p.keyboard.press('Escape')
  if -1 in votes:
   assert p.evaluate('k=>Arch.vote(arch,s.day,k,0)&&commitVoyage()',votes.index(-1))
   p.reload()
   assert p.evaluate('arch.policy')==[max(0,v) for v in votes]
 for day,season,festival,zone in [(1,'春','花船',0),(29,'夏','夜潛',3),(57,'秋','豐收宴',2),(85,'冬','冬燈會',1),(113,'春','花船',0)]:
  assert p.evaluate('day=>{s.day=day;return commitVoyage()}',day)
  p.reload()
  click('✉ 群島')
  assert season+'季 1 日' in p.inner_text('#body')
  p.keyboard.press('Escape')
  p.evaluate('i=>Letters.port(i)',zone)
  assert festival in p.inner_text('#body')
  p.screenshot(path=out/f'season-{day}.png')
  p.keyboard.press('Escape')
 assert len(outcomes)==20
 assert not errors,errors
 print('PASS legacy day 5, exploration error + solve, cargo, promise, home UI, import cancel/confirm, conflicting edit, 20 council outcomes and 12 follow-ups')
 b.close()
