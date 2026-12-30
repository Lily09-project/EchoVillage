"""Offline visual matrix. Each entry starts in a fresh page without user data."""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

GAME = (Path(__file__).resolve().parents[1] / 'Tide/回聲村_潮燈祭.html').as_uri()
ENTRIES = '#choices :is(.destinations,.hub,.chips) button'
SIZES = [(320, 568), (568, 320), (390, 844), (1280, 720)]


def inspect_entry(page, name):
    if name == '原版潮燈祭畫面':
        assert page.locator('#portName').is_visible()
        return 'classic'
    if name == '拍照模式':
        assert page.get_by_role('button', name='結束拍照').is_visible()
        return 'camera'
    root = page.locator('dialog[open]:visible, #shade:visible article')
    assert root.count() == 1, name
    assert not page.locator('#shade [data-mode=hub]').is_visible(), name
    metrics = root.evaluate("""d => ({
      screen: d.dataset.id || d.id || d.querySelector('h1')?.textContent,
      overflow: d.scrollWidth - d.clientWidth,
      small: [...d.querySelectorAll('button')].filter(b => b.offsetWidth &&
        (b.offsetWidth < 44 || b.offsetHeight < 44)).map(b => b.textContent)
    })""")
    assert metrics['overflow'] <= 1 and not metrics['small'], (name, metrics)
    return metrics['screen']


def run(browser, out, w, h):
    errors = []
    def fresh():
        page = browser.new_page(viewport={'width': w, 'height': h}, offline=True,
                            reduced_motion='reduce', has_touch=w < 700)
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(GAME)
        page.locator('#harbor .menu').click()
        return page

    page = fresh()
    names = page.locator(ENTRIES).all_text_contents()
    assert len(names) >= 35 and len(set(names)) == len(names), names
    results = {}
    for i, name in enumerate(names):
        if i:
            page.close()
            page = fresh()
        page.locator('#choices').get_by_role('button', name=name, exact=True).click()
        results[name] = inspect_entry(page, name)
        page.screenshot(path=out / f'{w}-{i:02}.png')
        assert not errors, (name, errors)
    page.close()
    (out / f'{w}.json').write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf8')
    print('PASS', w, h, len(results), flush=True)


if __name__ == '__main__':
    target = Path(sys.argv[1])
    target.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        edge = pw.chromium.launch(channel='msedge')
        for size in SIZES:
            run(edge, target, *size)
        edge.close()
