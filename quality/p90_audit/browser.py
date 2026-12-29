from pathlib import Path
import json
import sys
from playwright.sync_api import sync_playwright

game = Path(sys.argv[1])
out = Path(sys.argv[2])
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel='msedge')
    page = browser.new_page(offline=True, viewport={'width': 1280, 'height': 720})
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.goto(game.resolve().as_uri())
    tools = page.locator('#harbor .tools button')
    before = tools.all_text_contents()
    assert len(before) == 10 and len(set(before)) == 10
    tools.nth(5).drag_to(tools.nth(4))
    swapped = before.copy()
    swapped[4], swapped[5] = swapped[5], swapped[4]
    assert tools.all_text_contents() == swapped
    page.reload()
    assert tools.all_text_contents() == swapped
    page.keyboard.press('5')
    page.locator('.satchel input').wait_for()
    page.keyboard.press('Escape')
    hint = page.locator('#harbor .hint')
    assert hint.is_visible()
    hint.get_by_role('button', name='略過教學').click()
    assert not hint.is_visible()
    page.reload()
    assert not hint.is_visible()
    page.locator('#harbor .menu').click()
    page.get_by_role('button', name='操作設定', exact=True).click()
    page.get_by_role('button', name='重看新手引導', exact=True).click()
    hint.get_by_role('button', name='略過教學').wait_for()
    assert page.evaluate('!Controls.data.lesson && s.day === 1')
    assert not errors, errors
    browser.close()
result = {'P101': '10 slots; drag, reload and key 5', 'P109': 'skip, reload, replay in day 1'}
out.write_text(json.dumps(result, indent=2), encoding='utf-8')
print(json.dumps(result))
