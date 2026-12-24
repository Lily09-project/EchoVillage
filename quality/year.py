"""A full island year, using player controls and read-only state assertions."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
from play import classic

out=Path(sys.argv[1])
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge')
    p=browser.new_page(offline=True,reduced_motion='reduce',viewport={'width':1280,'height':800})
    p.set_default_timeout(10000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto((Path(__file__).resolve().parents[1]/'Tide/回聲村_潮燈祭.html').as_uri())
    classic(p)
    def tag(label):
        p.locator('#tags span').filter(has_text=label).click()
    def click(label):
        p.get_by_role('button',name=label,exact=True).click()
    def home():
        p.locator('#atlas').click()
        click('家園與工坊')
        p.locator('dialog.tide-home[open]').wait_for()
    assert p.evaluate('s.day===1 && arch.home.coins===60 && s.bag[2]===0')
    for day in range(1,114):
        if day in (1,29,57,85,113):
            p.reload()
            p.locator('#atlas').click()
            season='春夏秋冬春'[(day-1)//28]
            assert season+'季 1 日' in p.inner_text('#body')
            p.screenshot(path=out/f'year-{day}.png')
            p.keyboard.press('Escape')
            print(day,season,flush=True)
        if day==113:
            break
        if day<=10:
            for j in range(6):
                tag('取木')
                p.wait_for_function('n=>s.bag[2]===n',arg=(day-1)*6+j+1)
            assert p.evaluate('s.energy===0')
        if day==11:
            home()
            click('市集')
            row=p.locator('dialog section div').filter(has_text='松木 ×')
            for n in range(30):
                row.get_by_role('button',name='售兩份 12',exact=True).click()
                assert p.evaluate('arch.home.coins')==60+12*(n+1)
            assert p.evaluate('s.bag[2]===0')
            click('家園')
            click('擴建 300')
            assert p.evaluate('arch.home.expanded && arch.home.coins===120')
            for i in range(3):
                click('布局 '+str(i+1))
                canvas=p.locator('dialog canvas')
                box=canvas.bounding_box()
                canvas.click(position={'x':box['width']*(i+2.5)/12,'y':box['height']*2.5/9})
                click('確定擺放')
                click('收納')
                click('撤銷')
                assert p.evaluate('arch.home.layouts[arch.home.active]')==[[0,0,i+2,2,0]]
            with p.expect_download() as d:
                click('下載明信片 ↓')
            d.value.save_as(out/'year-card.png')
            assert (out/'year-card.png').read_bytes()[:8]==bytes.fromhex('89504e470d0a1a0a')
            click('回港')
        tag('回家')
        click('睡到明天')
        assert p.evaluate('[s.day,s.energy]')==[day+1,6]
    assert p.evaluate('arch.home.layouts')==[[[0,0,i+2,2,0]] for i in range(3)]
    assert p.evaluate('arch.home.expanded && arch.home.coins===120 && s.bag[2]===0')
    assert not errors,errors
    browser.close()
    print('PASS 112 days, 60 timber, 30 sales, 300 expansion, 3 layouts, undo, postcard and 5 season reloads')
