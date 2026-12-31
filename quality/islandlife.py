"""Exercise the bundled game in fresh, isolated Edge profiles."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = root / 'reports/acceptance/islandlife'
out.mkdir(parents=True, exist_ok=True)
url = sys.argv[1] if len(sys.argv)>1 else (root / 'Tide/回聲村_潮燈祭.html').as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge')
    for width,height in [(1280,720),(390,844),(844,390),(768,1024)]:
        touch = width != 1280
        ctx = browser.new_context(has_touch=touch, is_mobile=touch, reduced_motion='reduce',
                                  viewport=dict(width=width,height=height))
        page = ctx.new_page()
        page.set_default_timeout(6500)
        errors = []
        page.on('pageerror', lambda e:errors.append(str(e)))
        page.goto(url)
        def click(name):
            button = page.get_by_role('dialog').get_by_role('button',name=name,exact=True)
            if touch:
                button.tap()
            else:
                button.click()
        page.locator('#harbor .tools button').filter(has_text='手帳').click()
        click('群島物語')
        panel = page.locator('dialog[data-id=life]')
        for tab in ['秘境','鄰居','住宅','農場','野趣','博物館','小店','節日','年鑑']:
            click(tab)
            assert panel.evaluate('d=>d.scrollWidth<=d.clientWidth+1'), (width,tab)
            if tab!='年鑑':
                panel.locator('canvas').first.wait_for()
            page.screenshot(path=out/f'{width}-{tab}.png')
            if tab=='秘境':
                for _ in range(6):
                    click('向前 →')
                for rune in ['浪','月','星']:
                    click(rune)
            if tab=='住宅':
                panel.locator('canvas').click()
                click('拍進相簿')
            if tab=='農場':
                click('種櫻蘿蔔')
                click('澆水')
                click('雞舍 −8')
                click('撿雞蛋')
            if tab=='野趣':
                click('向右')
                click('向右')
                click('收竿')
            if tab=='博物館':
                click('櫻鯛 · 捐贈 ×1')
            if tab=='小店':
                click('陳列雞蛋 ×1')
                click('開市')
            if tab=='年鑑':
                click('大字')
                assert page.evaluate("document.body.classList.contains('ink-large')")
        click('關閉')
        page.reload()
        page.locator('#harbor canvas').first.wait_for()
        state = page.evaluate('arch.life')
        assert state['found']==state['museum']==state['sown']==state['water']==1, state
        assert state['total']==5 and state['photos'][0][6] and state['scale']==2, state
        assert not errors, errors
        print('PASS', width, height, flush=True)
        ctx.close()
    browser.close()
