"""Exercise touch navigation and keyboard handoff in disposable offline contexts."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

game = (Path(__file__).resolve().parents[1] / 'Tide/回聲村_潮燈祭.html').as_uri()
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    for engine in ('chromium', 'firefox', 'webkit'):
        options = {'channel': 'msedge'} if engine == 'chromium' else {}
        browser = getattr(pw, engine).launch(**options)
        page = browser.new_page(offline=True, has_touch=True, viewport={'width': 390, 'height': 844})
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.set_default_timeout(10000)
        page.goto(game)
        page.locator('#district').tap()
        harbor = page.locator('#harbor')
        harbor.locator('output').filter(has_text='回聲港').wait_for()
        pad = harbor.locator('.pad').bounding_box()
        page.mouse.move(pad['x']+48, pad['y']+48)
        page.mouse.down()
        page.mouse.move(pad['x']+48, pad['y']+12)
        harbor.locator('.use').filter(has_text='進入港灣驛站').wait_for()
        page.mouse.up()
        page.keyboard.press('e')
        assert page.locator('#shade').is_visible()
        page.keyboard.press('Escape')
        page.keyboard.press('h')
        harbor.locator('nav button').last.tap()
        harbor.locator('section button').filter(has_text='小禾').tap()
        harbor.locator('.use').filter(has_text='拜訪小禾').tap()
        assert '小禾' in page.locator('#title').inner_text()
        page.screenshot(path=out / f'harbor-{engine}.png')
        page.keyboard.press('Escape')
        assert page.locator('dialog[open]').count() == 0
        assert not errors, errors
        print(engine, browser.version, 'PASS', flush=True)
        browser.close()
