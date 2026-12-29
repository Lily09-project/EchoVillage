"""Headless two-browser test. Only contacts a temporary loopback, memory-only database."""
from subprocess import Popen,PIPE
from pathlib import Path
import re
from playwright.sync_api import sync_playwright
cmd="""const app=require('./server/harbor.cjs').serve({dbPath:':memory:'})
require('./server/test-listen.cjs').listenLocal(app).then(port=>console.log('http://127.0.0.1:'+port+'/'))"""
service=Popen(['node','-e',cmd],cwd=Path(__file__).resolve().parents[1],stdout=PIPE,text=True)
try:
 url=service.stdout.readline().strip()
 assert url.startswith('http://127.0.0.1:')
 with sync_playwright() as pw:
  browser=pw.chromium.launch(channel='msedge',headless=True)
  errors=[]
  def click(page,name):
   page.get_by_role('button',name=name,exact=True).click()
  def account(size):
   p=browser.new_page(viewport=size)
   p.on('pageerror',lambda e:errors.append(str(e)))
   p.set_default_timeout(4500)
   p.goto(url)
   p.evaluate('onlineMenu()')
   click(p,'建立帳號')
   click(p,'已保存，前往大廳')
   p.locator('#body').filter(has_text='好友碼').wait_for()
   return p
  a=account({'width':1280,'height':800})
  b=account({'width':390,'height':844})
  click(a,'帳號')
  click(a,'產生復原碼')
  click(a,'確認產生')
  recovery=a.locator('#body input').input_value()
  click(a,'已保存')
  click(a,'帳號')
  click(a,'登出')
  click(a,'復原帳號')
  a.locator('#body input').fill(recovery)
  click(a,'確認')
  click(a,'已保存，確認復原')
  click(a,'雲端備份')
  click(a,'確認上傳')
  click(a,'回大廳')
  click(a,'好友與家園')
  click(a,'發布目前快照')
  click(a,'共航與港口')
  click(a,'開房・燈滅之前')
  a.locator('#title').filter(has_text='燈滅之前').wait_for()
  code=a.locator('#title').inner_text().split()[-1]
  assert re.fullmatch('[a-f0-9]{12}',code)
  click(b,'共航與港口')
  click(b,'加入邀請房')
  b.locator('#body input').fill(code)
  click(b,'確認')
  click(b,'準備')
  b.locator('#body').filter(has_text='我✓').wait_for()
  click(a,'準備')
  click(a,'啟航')
  click(a,'往東')
  b.locator('#body').filter(has_text='船位 2・1').wait_for()
  click(b,'往南')
  a.locator('#body').filter(has_text='船位 2・2').wait_for()
  for i,name in enumerate(['海圖','岸燈','浮木','修船']):
   p=[a,b][i%2]
   p.get_by_role('button',name=name,exact=True).wait_for()
   p.wait_for_function('n=>document.getElementById("body").innerText.split("修復岸燈").pop().split("✓").length===n+1',arg=i)
   flag=p.locator('#body').inner_text().split('修復岸燈')[-1].strip().split(' · ')[i]
   click(p,name)
   click(p,flag)
  for p in [a,b]:
   p.locator('#body').filter(has_text='郵戳已入冊').wait_for()
  assert not errors, errors
  print('PASS independent sessions, backup, share, join, co-op, two stamps')
  browser.close()
finally:
 service.terminate()
 service.wait()
