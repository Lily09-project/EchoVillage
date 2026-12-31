"""Offline district regression and optional published-site check, disposable profiles only."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = sys.argv[1] if len(sys.argv)>1 else (root/'Tide/回聲村_潮燈祭.html').as_uri()
out = root/'reports/acceptance/street'
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge')
    for w,h in [(1280,720),(390,844),(844,390),(320,568)]:
        ctx = browser.new_context(viewport=dict(width=w,height=h),has_touch=w<1000,reduced_motion='reduce')
        page = ctx.new_page()
        page.set_default_timeout(8000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url)
        page.locator('#harbor .tools button').filter(has_text='手帳').click()
        page.get_by_role('button',name='南街漫遊',exact=True).click()
        panel=page.locator('dialog[data-id=street]')
        def press(name):
            b=panel.get_by_role('button',name=name,exact=True)
            if w<1000:
                b.tap()
            else:
                b.click()
        def tile(x,y):
            canvas=panel.locator('.street-view')
            canvas.scroll_into_view_if_needed()
            r=canvas.bounding_box()
            page.mouse.click(r['x']+(x+.5)*r['width']/13,r['y']+(y+.55)*r['height']/9)
        def visit(zone):
            press('地圖')
            press(zone)
            assert zone in panel.locator('header').inner_text()
            assert panel.evaluate('d=>d.scrollWidth<=d.clientWidth+1'),(w,zone)
        page.screenshot(path=out/f'{w}-town.png')
        press('首頁')
        press('回到南街')
        press('輔助')
        for zone in ['自然館','杉林','潮窟','白沙灣','燈市','風鈴屋','小賣店','溪畔田']:
            visit(zone)
        tile(3,2)
        page.wait_for_function('arch.district.plots[0]===1')
        tile(3,2)
        page.wait_for_function('arch.district.plots[0]===2')
        tile(3,2)
        page.wait_for_function('arch.district.water===1')
        tile(2,4)
        page.wait_for_function('arch.life.stock[5]===1')
        visit('小賣店')
        tile(3,2)
        press('移動貨架')
        tile(5,1)
        page.wait_for_function('arch.district.racks[0]===18')
        tile(5,1)
        press('擺上雞蛋')
        press('按預算結帳')
        page.wait_for_function('arch.district.rep===1')
        visit('風鈴屋')
        tile(10,2)
        press('出手')
        page.wait_for_function('arch.district.wood===1')
        press('居民')
        press('小禾')
        press('一起野餐')
        assert page.evaluate('arch.district.meet===1')
        press('關閉')
        page.reload()
        page.wait_for_function('arch.district.rep===1 && arch.district.water===1 && arch.life.sale===1')
        assert not errors,errors
        print('PASS',w,h,flush=True)
        ctx.close()
    browser.close()
