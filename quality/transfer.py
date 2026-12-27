"""Disposable cross-engine recovery drill. No real player accounts or profiles."""
import json, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
from play import classic

root = Path(__file__).resolve().parents[1]
service = subprocess.Popen(['node','-e',"""
const app=require('./server/harbor.cjs').serve({dbPath:':memory:'})
const {randomInt}=require('node:crypto')
// Use the dynamic port range to avoid browser-restricted ports on Windows.
let attempts=0
function bind(){
  attempts++
  app.listen(randomInt(49152,65536),'127.0.0.1')
}
app.on('error',error=>{
  if(error.code!=='EADDRINUSE'||attempts>=16)throw error
  bind()
})
app.once('listening',()=>console.log('http://127.0.0.1:'+app.address().port+'/'))
bind()
"""], cwd=root, stdout=subprocess.PIPE, text=True)
try:
    url=service.stdout.readline().strip()
    assert url.startswith('http://127.0.0.1:')
    with sync_playwright() as pw:
        edge=pw.chromium.launch(channel='msedge')
        firefox=pw.firefox.launch()
        a,b=edge.new_page(),firefox.new_page()
        errors=[]
        for page in [a,b]:
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.set_default_timeout(10000)
            page.goto(url)
            classic(page)
        def button(page,name):
            page.locator('#choices button').filter(has_text=name).first.click()
        a.evaluate("""()=>localStorage.setItem('echo.tide.1',JSON.stringify({...Tide.start(),day:5,
          energy:2,votes:[1,1,0],festival:1,built:[true,true,true],friends:[1,2,3],bag:[0,1,0]}))""")
        a.reload()
        assert a.evaluate('commitVoyage()')
        a.click('#atlas')
        button(a,'存檔管理')
        assert a.locator('#choices canvas.slotPreview').count()==1
        assert a.locator('#choices canvas.slotPreview').evaluate('el=>el.width===128&&el.height===96')
        with a.expect_download() as download:
            button(a,'匯出目前進度')
        file=download.value.path()
        raw=json.loads(file.read_text(encoding='utf8'))
        assert raw['version']==14 and raw['base']['day']==5 and raw['base']['energy']==2
        assert raw['base']['built']==[True]*3 and raw['base']['bag']==[0,1,0]
        b.evaluate("""()=>{for(let i=1;i<=3;i++)localStorage.setItem('echo.tide.'+i,JSON.stringify(Tide.start()))}""")
        b.reload()
        b.click('#atlas')
        button(b,'存檔管理')
        with b.expect_file_chooser() as chooser:
            button(b,'匯入檔案')
        chooser.value.set_files(file)
        b.locator('#body canvas.slotPreview').wait_for()
        assert b.locator('#choices canvas.slotPreview').count()==0
        button(b,'槽 4')
        button(b,'確認切換')
        b.wait_for_function('slot===4')
        assert b.evaluate('JSON.parse(exportVoyage())')==raw
        assert b.evaluate("""[1,2,3].every(i=>JSON.parse(localStorage.getItem('echo.tide.'+i)).day===1)""")
        assert b.evaluate('async()=>await VoyageVault.latest(4)===localStorage.getItem("echo.tide.4")')
        a.evaluate('onlineMenu()')
        button(a,'建立帳號')
        k=a.locator('#body input').input_value()
        button(a,'已保存')
        button(a,'雲端備份')
        b.evaluate('onlineMenu()')
        button(b,'金鑰登入')
        b.locator('#body input').fill(k)
        button(b,'確認')
        button(b,'雲端備份')
        button(a,'確認上傳')
        a.locator('#title').filter(has_text='備份成功').wait_for()
        button(b,'確認上傳')
        b.locator('#body').filter(has_text='雲端版本已變更').wait_for()
        assert b.evaluate('JSON.parse(exportVoyage())')==raw
        button(b,'回大廳')
        button(b,'共航與港口')
        button(b,'開房・燈滅之前')
        b.locator('#title').filter(has_text='燈滅之前').wait_for()
        room=b.inner_text('#title')
        b.context.set_offline(True)
        b.locator('#title').filter(has_text='暫時離線').wait_for()
        b.context.set_offline(False)
        button(b,'同步房間')
        b.locator('#title').filter(has_text=room).wait_for()
        assert b.evaluate('JSON.parse(exportVoyage())')==raw
        assert not errors,errors
        edge.close()
        firefox.close()
        print('PASS Edge v4 to Firefox v14 slot 4, original three retained, IndexedDB, revision conflict, offline room rejoin')
finally:
    service.terminate()
    service.wait()
