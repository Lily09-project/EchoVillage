from pathlib import Path
import json
import re
import sys
from playwright.sync_api import sync_playwright

game, out = map(Path, sys.argv[1:])
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel='msedge')
    page = browser.new_page(offline=True, viewport={'width': 1280, 'height': 720})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(game.resolve().as_uri())
    def workshop():
        page.locator('#harbor .menu').click()
        page.get_by_role('button', name='海風庭院', exact=True).click()
        panel = page.locator('dialog[data-id="sanctuary"][open]')
        panel.get_by_role('button', name='工坊', exact=True).click()
        return panel
    panel = workshop()
    assert page.evaluate('arch.sanctuary.plan.decor') == [0,0,0,0]
    for i, name in enumerate(('牆紙', '地板', '屋頂', '外牆')):
        panel.get_by_role('button', name=re.compile('^'+name+r' · ')).click()
        assert page.evaluate('arch.sanctuary.plan.decor') == [1]*(i+1)+[0]*(3-i)
    wallet = page.evaluate('arch.home.coins')
    panel.get_by_role('button', name='製作 ◈ 10', exact=True).click()
    assert page.evaluate('arch.fields.owned.includes(1)')
    assert page.evaluate('arch.home.coins') == wallet-10
    page.reload()
    panel = workshop()
    assert page.evaluate('arch.sanctuary.plan.decor') == [1,1,1,1]
    assert panel.get_by_role('button', name='帶去放置', exact=True).is_visible()
    assert not errors, errors
    browser.close()
out.write_text(json.dumps({'P123': 'four independent settings survive reload', 'P126': 'woodworking charges once, saves and returns to placement'}), encoding='utf-8')
