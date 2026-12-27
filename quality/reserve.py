"""Offline v13 inventory and career transactions, including quota failure."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
game = (Path(__file__).resolve().parents[1] / 'Tide/回聲村_潮燈祭.html').as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge')
    for width, height in [(375,667),(1366,768)]:
        p = browser.new_page(offline=True,has_touch=True,reduced_motion='reduce',viewport=dict(width=width,height=height))
        p.set_default_timeout(6000)
        errors = []
        p.on('pageerror',lambda err:errors.append(str(err)))
        p.goto(game)
        p.wait_for_function('Harbor.active')
        assert p.evaluate('()=>{s.bag=[3,2,0];return commitVoyage()}')
        def button(label):
            return p.get_by_role('button',name=label,exact=True)
        def storage():
            p.keyboard.press('b')
            p.locator('#choices button').filter(has_text='家園收納箱').tap()
        def quota():
            p.evaluate("""()=>{const write=Storage.prototype.setItem
              Storage.prototype.setItem=function(k,v){
                if(k===saveKey)throw new Error('quota')
                return write.call(this,k,v)
              }}""")
        p.keyboard.press('b')
        button('加入最愛 金麥').tap()
        p.locator('#choices button').filter(has_text='家園收納箱').tap()
        button('一鍵收納（保留最愛）').tap()
        assert p.evaluate("s.bag[0]===3&&s.bag[1]===0&&arch.chest[0][1]===2")
        p.reload()
        storage()
        p.locator('dialog[data-id=reserve] nav button').last.tap()
        d=p.locator('dialog[data-id=reserve]')
        d.get_by_label('銀魚移到箱子').select_option('1')
        button('農園').tap()
        d.get_by_label('箱子名稱').fill('保鮮箱')
        button('重新命名').tap()
        assert p.evaluate("arch.bins.names[1]==='保鮮箱'&&Reserve.bin(arch,'b1')===1")
        button('全部箱子').tap()
        d.locator('input[type=number]').fill('3')
        d.get_by_role('button',name='取回',exact=True).last.tap()
        assert p.evaluate("s.bag[1]===0&&arch.chest[0][1]===2")
        d.locator('input[type=number]').fill('1')
        d.get_by_role('button',name='取回',exact=True).last.tap()
        assert p.evaluate("s.bag[1]===1&&arch.chest[0][1]===1")
        assert d.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        p.screenshot(path=out/f'chest-{width}.png')
        quota()
        button('全部取回').tap()
        assert '儲存失敗' in d.locator('output').inner_text()
        assert p.evaluate("s.bag[1]===1&&arch.chest[0][1]===1")
        p.reload()
        assert p.evaluate("s.bag[1]===1&&arch.chest[0][1]===1")
        p.evaluate('()=>{Townsfolk.open(4)}')
        button('就職').first.tap()
        button('練習 · 1 體力換 10 經驗').tap()
        assert p.evaluate('s.energy===5&&arch.study.days[0]===1')
        assert button('今天已練習').is_disabled()
        p.screenshot(path=out/f'job-{width}.png')
        quota()
        p.locator('dialog[data-id=town] button').filter(has_text='領今天的薪水').tap()
        assert p.evaluate('arch.home.coins===60&&arch.calling.paid===0')
        p.reload()
        assert p.evaluate('s.energy===5&&arch.study.days[0]===1&&arch.home.coins===60')
        assert not errors,errors
        p.close()
    browser.close()
print('收納、保留最愛、數量上限、部分取回、職業練習、薪水及儲存失敗回復通過')
