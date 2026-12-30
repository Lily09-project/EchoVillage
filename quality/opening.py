"""Opening scene: new game, old saves, reload, the festival story and 送往風車的信, all with player controls."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

GAME = (Path(__file__).resolve().parents[1] / 'Tide/回聲村_潮燈祭.html').as_uri()
OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)
SAVED = "JSON.parse(localStorage.getItem('echo.tide.1'))"


class Player:
    def __init__(self, page):
        self.p = page
        self.errors = []
        page.on('pageerror', lambda e: self.errors.append(str(e)))
        page.set_default_timeout(15000)

    def choose(self, name):
        self.p.locator('#choices button').filter(has_text=name).first.click()

    def back(self):
        self.p.keyboard.press('Escape')
        self.p.locator('#shade').wait_for(state='hidden')

    def go(self, name, enter=True):
        """Pick a destination in the guide, walk there, then press the action button."""
        p = self.p
        p.locator('#harbor .guide').click()
        p.locator('#harbor section button').filter(has_text=name).first.click()
        p.wait_for_function("document.querySelector('#harbor output').textContent.startsWith('回聲港')", timeout=25000)
        action = p.locator('#harbor .use').filter(has_text=name)
        if enter:
            action.click(timeout=25000)
        else:
            action.wait_for(timeout=25000)

    def tool(self, name):
        self.p.locator('#harbor .tools button').filter(has_text=name).click()

    def fish(self, target):
        while self.p.evaluate('s.bag[1]') < target:
            before = self.p.evaluate('s.bag[1]')
            self.tool('釣竿')
            self.reel_in(True)
            assert self.p.evaluate('s.bag[1]') > before, 'green reel did not catch a fish'
        # Reopen synchronously while the last rendered marker is still in the green band.
        # This captures the first visible position before any animation frame can update it.
        position = self.p.evaluate("""() => {
            const bar = document.querySelector('#fish');
            const lastPosition = parseFloat(bar.firstChild.style.left);
            fish();
            const reopened = parseFloat(bar.firstChild.style.left);
            closePanel();
            return [lastPosition, reopened];
        }""")
        assert 43 <= position[0] <= 57 and position[1] == 0, position

    def reel_in(self, catch):
        # Read the visible float and activate the reel button in the same frame.
        # Waiting for the float and later sending a click can miss the short window.
        self.p.wait_for_function("""shouldCatch => {
            const float = document.querySelector('#fish');
            const button = [...document.querySelectorAll('#choices button')]
                .find(button => button.textContent.trim() === '收竿');
            if (!button || float.hidden || !float.firstChild.style.left) return false;
            const position = parseFloat(float.firstChild.style.left);
            if (shouldCatch ? !float.classList.contains('active') || position < 43 || position > 57
                            : position > 20) return false;
            button.click();
            return true;
        }""", arg=catch)

    def sleep(self):
        day = self.p.evaluate('s.day')
        self.go('海風別院')
        self.choose('睡到明天')
        assert self.p.evaluate('s.day') == day + 1

    def check(self):
        assert self.p.evaluate('persistent'), 'save failed'
        assert self.p.evaluate('Harbor.active') and self.p.locator('#harbor').is_visible()
        assert not self.errors, self.errors


def festival(page, ending):
    """The original story from the first seed to the festival, without leaving the big map."""
    g = Player(page)
    page.goto(GAME)
    g.check()
    assert page.evaluate('Harbor.spot') == [128, 130]
    # Tutorial follows real actions.
    assert '走動' in page.locator('#harbor .hint').inner_text()
    page.keyboard.down('a')
    page.wait_for_function('Harbor.spot[0]<127')
    page.keyboard.up('a')
    assert '田地' in page.locator('#harbor .hint').inner_text()
    page.locator('#harbor .hint button').filter(has_text='帶路').click()
    page.locator('#harbor .use').filter(has_text='田地').wait_for()
    page.wait_for_function("document.querySelector('#harbor output').textContent.startsWith('回聲港')")
    page.keyboard.press('e')
    page.wait_for_function('s.crop===1')
    assert '別院' in page.locator('#harbor .hint').inner_text()
    for n in (1, 2):
        g.tool('斧頭')
        page.wait_for_function(f's.bag[2]==={n}')
    g.fish(2)
    # Reload in the middle of the day keeps the scene, the spot and the resources.
    g.go('柴堆', False)
    spot = page.evaluate('Harbor.spot.map(Math.round)')
    page.wait_for_timeout(120)
    page.reload()
    g.check()
    assert page.evaluate('Harbor.spot') == spot, (spot, page.evaluate('Harbor.spot'))
    assert page.evaluate('s.bag') == [0, 2, 2]
    g.sleep()
    assert page.locator('#harbor .hint').is_hidden()
    g.tool('鋤頭')
    page.wait_for_function('s.bag[0]===2')
    for name in ('小禾', '阿湊', '桑婆婆'):
        g.go(name)
        g.choose('送往海上' if ending else '留在村裡')
    assert '燈塔' in page.locator('#harbor .quest').inner_text()
    g.go('舊燈室')
    g.choose('潮燈與燈塔')
    g.choose('點亮潮燈')
    page.locator('#title').filter(has_text='歸航之夜' if ending else '燈下的長桌').wait_for()
    assert page.evaluate('s.end') == ending
    page.reload()
    page.locator('#title').filter(has_text='歸航之夜' if ending else '燈下的長桌').wait_for()
    g.choose('看夜景')
    page.wait_for_timeout(300)
    page.screenshot(path=OUT / f'opening-festival-{ending}.png')
    g.go('舊燈室')
    g.choose('繼續生活')
    assert page.evaluate('[s.festival,s.end]') == [ending, -1]
    g.check()
    return g


def letter(page, rescue):
    """Both branches of the first letter, a reload half way and one failed save."""
    g = Player(page)
    page.goto(GAME)
    page.locator('#harbor .hint button').filter(has_text='略過').click()
    assert page.locator('#harbor .hint').is_hidden()
    page.reload()
    assert page.locator('#harbor .hint').is_hidden()
    g.tool('斧頭')
    page.wait_for_function('s.bag[2]===1')
    g.go('小禾')
    g.choose('幫忙找被風吹走的信')
    g.back()
    g.go('被風吹走的信')
    g.back()
    page.reload()
    assert '先救人' in page.locator('#harbor .quest').inner_text()
    page.locator('#harbor .card').click()
    assert page.locator('#harbor .quest').is_hidden()
    page.reload()
    assert page.locator('#harbor .quest').is_hidden(), 'collapsed list is remembered'
    page.locator('#harbor .card').click()
    # A full disk rolls the choice back, and the same button works once space returns.
    g.go('受傷的信差')
    before = page.evaluate(SAVED)
    page.evaluate("()=>{window.realSet=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('quota')}}")
    g.choose('先扶' if rescue else '先把信')
    page.locator('#title').filter(has_text='儲存失敗').wait_for()
    assert page.evaluate('[arch.courier.choice,s.energy]') == [-1, 5]
    assert page.evaluate(SAVED) == before
    page.evaluate('()=>{Storage.prototype.setItem=window.realSet}')
    g.back()
    g.go('受傷的信差')
    g.choose('先扶' if rescue else '先把信')
    g.back()
    if rescue:
        assert page.evaluate('s.energy') == 4
        g.go('風車磨坊')
        g.choose('交出那封信')
        g.back()
    page.screenshot(path=OUT / f'opening-letter-{int(rescue)}.png')
    g.sleep()
    assert '回信' in page.locator('#harbor .quest').inner_text()
    coins = page.evaluate('arch.home.coins')
    g.go('港灣驛站')
    g.choose('讀翌日的回信')
    assert ('晚了' if rescue else '沒署名') in page.locator('#body').inner_text()
    assert page.evaluate('arch.home.coins') == coins + 20
    g.back()
    g.go('阿湊')
    assert ('遲' if rescue else '信差') in page.locator('#body').inner_text() or '晚開門' in page.locator('#body').inner_text()
    g.back()
    if rescue:
        g.go('風車磨坊')
        g.choose('拿出濕信封')
    else:
        g.go('港灣驛站')
        g.choose('修好車輪')
        assert page.evaluate('s.bag[2]') == 0
    g.back()
    assert page.evaluate("Courier.step(arch.courier,s.day)") == 'done'
    # The finished errand leaves the list. The festival and the hundred letters stay.
    lines = page.locator('#harbor .quest button').filter(has_not_text='今日').all_inner_texts()
    assert [t[:2] for t in lines] == ['潮燈', '第 '], lines
    page.reload()
    assert page.evaluate("Courier.step(arch.courier,s.day)") == 'done'
    page.keyboard.press('j')
    assert '答應小禾' in page.locator('#body').inner_text()
    g.choose('對話紀錄')
    assert '翌日的回信' in page.locator('#body').inner_text()
    g.back()
    g.check()


def old_save(page):
    """A version 4 file opens straight in the harbor with its progress and no tutorial."""
    g = Player(page)
    old = dict(version=4, mail=[], sailed=0, dials=[0, 0, 0], built=[True, False, True], bread=3, friends=[2, 0, 1], gifts=[0, 0, 0],
               festival=1, day=40, energy=4, crop=39, bag=[7, 8, 9], votes=[1, 1, 0], end=-1)
    page.goto(GAME)
    page.evaluate("d=>{localStorage.clear();localStorage.setItem('echo.tide.1',JSON.stringify(d))}", old)
    # A spoiled position record must land on safe ground.
    page.evaluate("localStorage.setItem('echo.place.1','[100,111]')")
    page.reload()
    g.check()
    assert page.evaluate('[s.day,s.bag,s.built]') == [40, [7, 8, 9], [True, False, True]]
    assert page.evaluate('Harbor.walk(...Harbor.spot)')
    assert page.locator('#harbor .hint').is_hidden()
    assert page.evaluate('Harbor.walk(Harbor.river(118),118) && !Harbor.walk(132,127) && !Harbor.walk(124,133)'), 'public works'
    g.tool('鋤頭')
    page.wait_for_function('s.bag[0]===9')
    raw = json.loads(page.evaluate("localStorage.getItem('echo.tide.1.legacy')"))
    assert raw == old, 'original file kept'
    # The backpack sells through the store rules, protects favourites and survives a reload.
    tools = page.locator('#harbor .tools button')
    assert tools.count() == 10
    tools.nth(5).focus()
    page.keyboard.press('Alt+ArrowLeft')
    assert tools.nth(4).inner_text().strip() == '背包'
    page.keyboard.press('5')
    page.locator('.satchel input').fill('釣台')
    assert page.locator('.satchel li canvas').count() == 1
    favorites = page.get_by_role('button', name='只看最愛')
    favorites.click()
    assert page.locator('.satchel li').count() == 0
    favorites.click()
    page.locator('.satchel input').fill('銀')
    assert page.locator('.satchel li').count() == 1
    page.get_by_role('button', name='多賣一份 銀魚').click()
    page.get_by_role('button', name='多賣一份 銀魚').click()
    price = page.evaluate('Home.price(s.day,1)')
    coins = page.evaluate('arch.home.coins')
    g.choose('出售勾選')
    g.choose('確定出售')
    page.locator('#body').filter(has_text='已售出').wait_for()
    assert page.evaluate('[s.bag[1],arch.home.coins]') == [6, coins + 2 * price]
    page.get_by_role('button', name='加入最愛 銀魚').click()
    assert page.get_by_role('button', name='多賣一份 銀魚').is_disabled()
    g.back()
    page.reload()
    assert page.evaluate("[s.bag[1],Controls.data.stars]") == [6, ['b1']]
    assert page.locator('#harbor .tools button').nth(4).inner_text().strip() == '背包'
    # Hidden cave and secret garden: in through the waterfall and out again.
    page.evaluate('Harbor.hide()')
    page.evaluate("localStorage.setItem('echo.place.1','[109,95]')")
    page.evaluate('Harbor.open()')
    g.go('瀑布旁的洞口')
    assert page.evaluate('Harbor.spot') == [65, 150]
    coins = page.evaluate('arch.home.coins')
    g.go('秘密花園')
    assert page.evaluate('[arch.home.coins,arch.courier.finds]') == [coins + 10, 2]
    g.back()
    page.locator('#harbor .use').click()
    assert page.evaluate('arch.home.coins') == coins + 10, 'found once'
    g.back()
    page.reload()
    assert page.evaluate('arch.courier.finds') == 2
    g.go('樹籬下的地道')
    assert page.evaluate('Harbor.spot') == [109, 92]
    g.check()


def scenes(page):
    """One hundred switches between the two views leave one map, one loop and working keys."""
    g = Player(page)
    page.goto(GAME)
    for _ in range(50):
        page.keyboard.press('Escape')
        g.choose('原版潮燈祭畫面')
        assert not page.evaluate('Harbor.active') and page.locator('#harbor').is_hidden()
        page.keyboard.press('h')
        assert page.evaluate('Harbor.active')
    assert page.locator('#harbor').count() == 1
    ticks = page.evaluate("""async()=>{
      let n=0;const paint=CanvasRenderingContext2D.prototype.clearRect,raf=requestAnimationFrame
      window.requestAnimationFrame=f=>{n++;return raf(f)}
      const start=performance.now();while(performance.now()-start<1000)await new Promise(r=>raf(r))
      window.requestAnimationFrame=raf;return n}""")
    frames = page.evaluate("async()=>{let n=0;const t=performance.now();while(performance.now()-t<1000){await new Promise(r=>requestAnimationFrame(r));n++}return n}")
    assert ticks <= frames * 2.4, ('extra loops', ticks, frames)
    before = page.evaluate('[Harbor.spot[0],s.rev??0]')
    page.keyboard.down('d')
    page.wait_for_timeout(500)
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    stopped = page.evaluate('Harbor.spot[0]')
    page.wait_for_timeout(300)
    page.keyboard.up('d')
    assert stopped > before[0] and abs(page.evaluate('Harbor.spot[0]') - stopped) < .2, 'blur stops movement'
    # The chosen view survives a refresh, while a fresh visit always opens the harbor.
    page.keyboard.press('Escape')
    g.choose('原版潮燈祭畫面')
    page.reload()
    assert not page.evaluate('Harbor.active') and page.locator('#journey').is_visible()
    page.evaluate("sessionStorage.clear()")
    page.reload()
    g.check()


def fitting(page):
    """Trying clothes on changes nothing until they are worn, and a failed save keeps the old outfit."""
    g = Player(page)
    page.goto(GAME)
    g.check()
    room = page.locator('#wardrobe')
    g.tool('衣櫥')
    room.get_by_role('button', name='漁港水手').click()
    assert page.evaluate('arch.wardrobe.wear') is None
    room.get_by_role('button', name='穿搭碼', exact=True).click()
    code = room.get_by_label('穿搭代碼')
    sailor = code.input_value()
    # Inspect rendered pixels rather than counting catalogue names.
    duplicates = page.evaluate("""()=>{
      const canvas=document.createElement('canvas'),dups=[]
      canvas.width=40;canvas.height=40
      for(const part of [0,2,8,11,13]){
        const seen=new Map()
        for(let i=0;i<Wardrobe.limits[part];i++){
          const look=[1,2,0,2,8,0,1,0,0,2,0,0,5,0,1]
          look[part]=i
          Wardrobe.portrait(canvas,look,{x:20,y:36})
          const key=canvas.toDataURL()
          if(seen.has(key))dups.push([part,i,seen.get(key)])
          seen.set(key,i)
          for(const dx of [-1,0,1])for(const dy of [-1,0,1]){
            if(dx||dy)Wardrobe.portrait(canvas,look,{x:20,y:36,dx,dy,step:1})
          }
        }
      }
      return dups
    }""")
    assert not duplicates, duplicates
    room.get_by_role('button', name='帽子', exact=True).click()
    room.get_by_role('button', name='船長帽', exact=True).click()
    room.get_by_role('button', name='髮型', exact=True).click()
    hair = room.locator('.goods .tile canvas')
    assert hair.count() == 40
    assert hair.evaluate_all('tiles=>new Set(tiles.map(t=>t.toDataURL())).size') == 40
    room.get_by_role('button', name='星砂長髮').click()
    room.get_by_label('自選髮色').evaluate("e=>{e.value='#245faf';e.dispatchEvent(new Event('change'))}")
    page.screenshot(path=OUT / 'custom-hair.png')
    room.get_by_role('button', name='穿搭碼', exact=True).click()
    custom = code.input_value()
    assert custom.startswith('EV2-6.') and '#245faf' in custom
    preview = room.get_by_role('button', name='試穿代碼')
    code.fill('<b>test</b>')
    preview.click()
    assert '無效' in room.locator('output').inner_text()
    code.fill('EV1-000000000000000')
    preview.click()
    assert '郵差外套' in room.locator('output').inner_text()
    code.fill(sailor)
    preview.click()
    assert '水手服' in room.locator('output').inner_text()
    assert page.evaluate('arch.wardrobe.wear') is None
    room.get_by_role('button', name='套裝', exact=True).click()
    page.keyboard.press('Escape')
    room.wait_for(state='detached')
    g.tool('衣櫥')
    room.get_by_role('button', name='漁港水手').click()
    room.get_by_role('button', name='穿上', exact=True).click()
    room.get_by_role('button', name='存成套裝').click()
    room.get_by_label('套裝名稱').fill('出海')
    room.get_by_role('button', name='儲存', exact=True).click()
    page.reload()
    g.check()
    kept = page.evaluate('JSON.stringify(arch.wardrobe)')
    assert page.evaluate("arch.wardrobe.sets[0][0]==='出海'&&String(arch.wardrobe.wear)===String(Wardrobe.looks[1][1])")
    g.tool('衣櫥')
    room.get_by_role('button', name='穿搭碼', exact=True).click()
    code.fill(custom)
    preview.click()
    room.get_by_role('button', name='穿上', exact=True).click()
    page.reload()
    g.check()
    assert page.evaluate('arch.wardrobe.wear.slice(5,7)') == [39, '#245faf']
    kept = page.evaluate('JSON.stringify(arch.wardrobe)')
    page.evaluate("()=>{Storage.prototype.setItem=()=>{throw new DOMException('full','QuotaExceededError')}}")
    g.tool('衣櫥')
    room.get_by_role('button', name='貓咪日和').click()
    room.get_by_role('button', name='穿上', exact=True).click()
    assert '無法儲存' in room.locator('output').inner_text()
    assert page.evaluate('JSON.stringify(arch.wardrobe)') == kept
    assert not g.errors, g.errors


def motion(page):
    """Work poses, item notes, the day card and photo mode are for show: they never delay or change a save."""
    page.emulate_media(reduced_motion='no-preference')
    g = Player(page)
    page.goto(GAME)
    g.check()
    page.keyboard.press('q')
    profile = page.locator('dialog[data-id=traveller]')
    assert profile.locator('.card').count() == 15
    with page.expect_download() as download:
        profile.get_by_text('下載名片').click()
    download.value.save_as(OUT / 'traveller.png')
    assert (OUT / 'traveller.png').read_bytes().startswith(b'\x89PNG')
    profile.get_by_text('坐下', exact=True).click()
    page.wait_for_function("Harbor.gesture==='sit'")
    page.keyboard.down('d')
    page.wait_for_function('Harbor.gesture===null')
    page.keyboard.up('d')
    g.tool('斧頭')
    page.wait_for_function('s.bag[2]===1')
    assert page.evaluate("JSON.parse(localStorage.getItem(saveKey)).base.bag[2]") == 1, 'saved before the swing ends'
    page.locator('#harbor .pop').filter(has_text='+1 松木').wait_for()
    # Walking interrupts the pose at once.
    before = page.evaluate('Harbor.spot[0]')
    page.keyboard.down('a')
    page.wait_for_function(f'Harbor.spot[0]<{before}-1')
    page.keyboard.up('a')
    page.keyboard.press('p')
    kept = page.evaluate('localStorage.getItem(saveKey)')
    for name in ('姿勢', '轉身', '濾鏡', '相框', '村民'):
        page.locator('#harbor .studio button').filter(has_text=name).click()
    with page.expect_download() as shot:
        page.locator('#harbor .use').click()
    assert shot.value.suggested_filename.endswith('.png')
    page.keyboard.press('Escape')
    assert page.evaluate('localStorage.getItem(saveKey)') == kept
    page.evaluate("commit('sleep')")
    assert page.locator('.curtain.day').inner_text().startswith('第 2 天')
    # The card lets clicks through and leaves on its own.
    page.locator('#harbor .menu').click()
    page.locator('#title').filter(has_text='回聲村').wait_for()
    page.locator('.curtain').wait_for(state='detached')
    assert not g.errors, g.errors


def town(page):
    """One step in each large system through its own buttons, then a reload that must keep all of it."""
    g = Player(page)
    page.goto(GAME)
    g.check()
    page.evaluate("()=>{s.day=3;s.bag=[30,30,60];s.bread=9;arch.home.coins=3000;arch.home.cat=true;if(!commitVoyage())throw Error('save');Harbor.update()}")
    sheet = page.locator('dialog.sheet')

    def press(text, last=False):
        b = sheet.locator('button:enabled').filter(has_text=text)
        (b.last if last else b.first).click()

    def shut():
        page.keyboard.press('Escape')
        sheet.wait_for(state='detached')

    # The mailbox, the notice board and a shop are places to walk to.
    g.go('紅色信箱')
    press('收好這封信')
    page.wait_for_function('arch.saga.stage===1')
    shut()
    g.go('委託公告欄')
    press('走過去')
    # Walking up to somebody opens the talk by itself.
    press('聊聊')
    press('送麵包')
    page.wait_for_function('arch.townsfolk.seen.some(Boolean)&&arch.townsfolk.gift.some(Boolean)')
    assert '收到麵包' in sheet.locator('.memories').inner_text()
    shut()
    # The shop is a room: step in, walk up to the counter and offer to help.
    g.go('藤子花束')
    page.wait_for_function("Stroll.live&&document.querySelector('#stroll').getAttribute('aria-label')==='藤子花束'")
    page.keyboard.press('h')
    page.locator('#stroll section').get_by_role('button', name='藤子', exact=True).first.click()
    page.locator('#stroll .talk button').filter(has_text='幫忙看店').click()
    wish = page.evaluate('Townsfolk.customer(arch.townsfolk,0,s.day).wish')
    for row, choice in enumerate(wish):
        sheet.locator('section .row').nth(row).locator('button').nth(choice).click()
    press('交給客人')
    page.wait_for_function('arch.townsfolk.shops[0][3]===1')
    page.keyboard.press('Escape')
    page.locator('#stroll .exit').click()
    page.wait_for_function('!Stroll.live&&Harbor.active&&arch.parlor.visits[0]===1')
    # Shipyard: a better boat, a crew, a voyage and one cast on the line.
    page.evaluate('Seafaring.open(0)')
    press('改造成')
    press('船員與遠航')
    press('雇用')
    press('出航')
    press('海釣')
    press('下竿')
    page.wait_for_function('arch.seafaring.trip&&arch.seafaring.cast[1]===1')
    page.wait_for_function("document.querySelector('.reel').textContent==='再下一竿'", timeout=30000)
    shut()
    # A new field, a dish, a barrel of seeds and a game with a score.
    page.evaluate('Homestead.open(5)')
    sheet.locator('.row button[aria-pressed=false]:enabled').first.click()
    page.wait_for_function('arch.homestead.look.some(Boolean)')
    shut()
    page.evaluate('Arcade.open()')
    press('開始')
    sheet.locator('.pads button').first.click()
    sheet.locator('span').filter(has_text='個圓環').wait_for()
    press('回活動清單')
    shut()
    page.evaluate('Album.open(0)')
    press('收下')
    page.wait_for_function('arch.album.days.some(Boolean)')
    shut()
    kept = page.evaluate(SAVED)
    assert kept['version'] == 18
    page.reload()
    g.check()
    after = page.evaluate('JSON.parse(exportVoyage())')
    names = ('homestead', 'seafaring', 'townsfolk', 'saga', 'arcade', 'album')
    assert all(kept['arch'][k] == after['arch'][k] for k in names), 'a new record changed on reload'
    # Nobody stands in the water or on top of a door, whatever the hour.
    assert page.evaluate("Array.from({length:100},(_,i)=>Harbor.goTo('folk'+i,false)).every(Boolean)")
    page.evaluate('Harbor.halt()')
    assert not g.errors, g.errors



def days(page):
    """The picture menu, the diary and the pages behind them, each with one real step, then a reload that must keep it all."""
    g = Player(page)
    page.goto(GAME)
    g.check()
    page.evaluate("""()=>{s.day=20;s.bag=[60,60,60];s.bread=9;arch.home.coins=9000;arch.home.cat=true;arch.home.xp[0]=3;arch.hearth.shared=5;
      arch.seafaring.hull=2;arch.seafaring.caught=3;[0,1,2,3].forEach(i=>arch.seafaring.best[i]=Seafaring.sizes(i)[0]);if(!commitVoyage())throw Error('save');Harbor.update()}""")
    sheet = page.locator('dialog.sheet')

    def press(text):
        sheet.locator('button:enabled').filter(has_text=text).first.click()

    def tile(name):
        page.locator('#harbor .menu').click()
        assert page.locator('.hub button.tile').count() == 18
        page.locator('.hub button.tile').filter(has_text=name).click()

    def shut():
        page.keyboard.press('Escape')
        sheet.wait_for(state='detached')

    # The first lesson was already learned, so the first neighbour pays at once.
    tile('今日手帳')
    press('今天')
    page.locator('.gazette summary').click()
    assert '明日' in page.locator('.gazette').inner_text()
    press('十天引導')
    press('收下')
    page.wait_for_function('arch.diary.page===1')
    shut()
    tile('東岸園地')
    press('買地')
    press('第 3 塊')
    page.wait_for_function('arch.manor.land===4')
    press('動手布置')
    press('花草樹木')
    sheet.locator('.ware').first.click()
    box = sheet.locator('.plan canvas').bounding_box()
    page.mouse.click(box['x'] + box['width'] * .5, box['y'] + box['height'] * .5)
    page.wait_for_function('arch.manor.items.length===1')
    shut()
    tile('貓咪出任務')
    press('出發')
    page.wait_for_function('arch.errand.out&&arch.errand.out[1]===20')
    shut()
    tile('我的船艙')
    page.wait_for_function('Stroll.live')
    page.locator('#stroll .exit').click()
    page.wait_for_function('!Stroll.live')
    page.evaluate('Cabin.sheet(0)')
    press('裝上')
    page.wait_for_function('arch.cabin.gear.some(Boolean)')
    shut()
    tile('連環心事')
    press('問問看')
    page.wait_for_function('arch.trail.at.some(n=>n===0)')
    page.keyboard.press('Escape')
    tile('家人與傳承')
    sheet.locator('header').filter(has_text='家人與傳承').wait_for()
    page.evaluate("Heir.act(arch,s,'welcome',3)&&commitVoyage()")
    shut()
    tile('家人與傳承')
    press('一起出海')
    page.wait_for_function('arch.heir.kid[2]===1')
    shut()
    page.evaluate("Exhibit.act(arch,s,'fill')&&commitVoyage()")
    tile('展示廳')
    page.wait_for_function('Stroll.live')
    page.locator('#stroll .exit').click()
    page.wait_for_function('!Stroll.live')
    kept = page.evaluate(SAVED)
    page.reload()
    g.check()
    after = page.evaluate('JSON.parse(exportVoyage())')
    for name in ('manor', 'errand', 'cabin', 'parlor', 'exhibit', 'trail', 'ripple', 'heir', 'diary'):
        assert after['arch'][name] == kept['arch'][name], name
    # A night later the cat is home with a story, and the diary says so.
    day = page.evaluate('s.day')
    g.sleep()
    assert day == 20 and page.evaluate("Diary.today().flat().some(r=>r.title==='貓咪回來了')")


def harbor_light(page):
    """Exercise the real harbor renderer offline, without editing any player save."""
    g = Player(page)
    page.goto(GAME)
    g.check()
    page.evaluate("""() => {
        window.probe = {cast:0, door:0, frames:0}
        for (const name of ['cast', 'air', 'facade']) {
            const paint = Breeze[name]
            Breeze[name] = (...args) => {
                if(name==='cast') probe.cast++
                if(name==='facade' && args[3].distance<2) probe.door++
                if(name==='air'){
                    probe.frames++
                    probe.last=args[1]
                }
                return paint(...args)
            }
        }
    }""")
    page.wait_for_function('probe.cast && probe.last?.still')
    page.screenshot(path=OUT / 'quiet-harbor.png')
    page.emulate_media(reduced_motion='no-preference')
    page.wait_for_function('probe.last && !probe.last.still')
    g.go('海風別院', enter=False)
    page.wait_for_function('probe.door>0')
    page.screenshot(path=OUT / 'home-door.png')
    page.evaluate("""() => {
        const id=Happenings.list.findIndex(e=>e[0]==='雨後的彩虹')
        if(id<0)throw Error('missing rainbow event')
        Harbor.happen(id)
    }""")
    page.wait_for_function('probe.last.rainbow')
    page.screenshot(path=OUT / 'rainbow.png')
    page.evaluate('arch.almanac.low=true')
    page.wait_for_function('probe.last.low')
    casts = page.evaluate('probe.cast')
    page.evaluate('probe.frames=0')
    page.wait_for_function('probe.frames>3')
    assert page.evaluate('probe.cast') == casts
    page.reload()
    g.check()
    assert not page.evaluate('arch.almanac.low')


def tide9(page):
    """Use the packed game and the same buttons a player sees."""
    g = Player(page)
    page.goto(GAME)
    g.check()
    page.set_default_timeout(9000)
    sheet = page.locator('dialog.sheet[open]')

    def show(name):
        page.locator('#harbor .menu').click()
        page.locator('.destinations').get_by_role('button', name=name, exact=True).click()
        sheet.wait_for()
        assert sheet.evaluate('e=>e.scrollWidth<=e.clientWidth+1'), name

    def tap(name):
        sheet.get_by_role('button', name=name, exact=True).first.click()

    def shut():
        page.keyboard.press('Escape')
        sheet.wait_for(state='detached')
        g.check()

    page.set_viewport_size(dict(width=390, height=844))
    show('港區地圖')
    sheet.get_by_label('找地點或居民').fill('小禾')
    page.screenshot(path=OUT / 'atlas.png')
    tap('騎腳踏車')
    assert page.evaluate('Harbor.bike')
    page.keyboard.press('u')
    tap('停放單車')
    assert not page.evaluate('Harbor.bike')
    show('港口商會')
    for name in ['開設麵包店 · 35', '進貨 · 10', '上架', '招呼客人']:
        tap(name)
    assert page.evaluate('arch.enterprise.sold[0]===1')
    shut()
    show('海風庭院')
    page.screenshot(path=OUT / 'sanctuary.png')
    for name in ['採集', '調查', '拍照留念', '水族館', '放入水族箱']:
        tap(name)
    assert page.evaluate('arch.sanctuary.tank.length===1')
    shut()
    page.set_viewport_size(dict(width=1280, height=720))
    show('回聲港年誌')
    for name in ['接受邀約 · 1 體力', '第十三座燈塔', '拓印油漬']:
        tap(name)
    shut()
    show('遠洋探險')
    box = sheet.locator('canvas[data-voyage]').bounding_box()
    page.mouse.click(box['x'] + box['width'] * 157 / 320, box['y'] + box['height'] * 28 / 160)
    for name in ['登岸', '救援失聯小艇', '潛水']:
        tap(name)
    page.screenshot(path=OUT / 'dive.png')
    assert page.evaluate('arch.expedition.lands && arch.expedition.rescues')
    shut()
    state = '[arch.enterprise, arch.sanctuary, arch.chronicle, arch.expedition]'
    expected = page.evaluate(state)
    page.reload()
    g.check()
    assert page.evaluate(state) == expected


def fair_week(page):
    g = Player(page)
    page.goto(GAME)
    # Isolate a season-end day to verify both the cap and the retry after failure.
    page.evaluate('''() => {
        s.day=28
        arch.dailyLife={...DailyLife.start(),day:28,progress:8}
        arch.allotment.pick=28
        arch.allotment.cast=28
        Diary.open(2)
    }''')
    panel = page.locator('dialog[data-id="diary"]')
    claim = panel.get_by_role('button', name='週獎勵 · 24 貝幣')
    assert claim.is_enabled()
    page.evaluate('() => {window.realSave=commitVoyage;commitVoyage=()=>false}')
    claim.click()
    assert page.evaluate('arch.home.coins===60&&arch.cove.week===0')
    assert '還原' in panel.locator('output').inner_text()
    page.evaluate('() => {commitVoyage=window.realSave}')
    claim.click()
    assert '第 4 週已領取' in panel.inner_text()
    page.reload()
    assert page.evaluate('arch.home.coins===84&&arch.cove.week===4')
    assert not g.errors, g.errors


def cove(page):
    g = Player(page)
    page.goto(GAME)
    page.locator('#harbor .menu').click()
    page.locator('#choices').get_by_role('button', name='今日手帳').click()
    page.get_by_role('button', name='暗礁郵路', exact=True).click()
    panel = page.locator('dialog[data-id="cove"]')
    clue = panel.locator('canvas').get_attribute('aria-label').split('為')[1].split('、')
    assert set(clue) == {'浪花', '海鳥', '燈火'}
    panel.get_by_role('button', name=clue[1], exact=True).click()
    assert '重來' in panel.locator('output').inner_text()
    for name in clue:
        panel.get_by_role('button', name=name, exact=True).click()
    assert '潮燈芯' in panel.inner_text()
    panel.get_by_role('button', name='走進潮洞').click()
    assert '三短一長' in panel.inner_text()
    panel.get_by_role('button', name='沿原路回去').click()
    panel.get_by_role('button', name='居民回信').click()
    panel.get_by_role('button', name='分給鄰居').click()
    assert '分享花圃' in panel.inner_text()
    page.screenshot(path=OUT / 'cove.png')
    page.reload()
    assert page.evaluate('arch.cove.branch[0]===2 && arch.home.coins===68')
    assert not g.errors, g.errors


def allotment(page):
    g = Player(page)
    page.goto(GAME)
    yard = page.locator('dialog[data-id="allotment"]')

    def enter():
        page.locator('#harbor .menu').click()
        page.locator('#choices').get_by_role('button', name='今日手帳').click()
        page.get_by_role('button', name='四季小院', exact=True).click()

    enter()
    yard.get_by_role('button', name='播種').click()
    yard.get_by_role('button', name='找香草').click()
    yard.get_by_role('button', name='布置小院').click()
    yard.get_by_role('button', name='小漁棚').click()
    yard.get_by_role('button', name='位置 1').click()
    yard.get_by_role('button', name='轉向').click()
    yard.get_by_role('button', name='訂製並擺放').click()
    yard.get_by_role('button', name='圍欄').click()
    page.screenshot(path=OUT / 'allotment.png')
    page.reload()
    enter()
    saved = page.evaluate(SAVED)
    plot = saved['arch']['allotment']
    assert plot['plot'] == [0, 1] and plot['herbs'] == 1
    assert plot['rail'] == 1 and plot['decor'] == [[0, 1, 1]]
    assert saved['arch']['home']['coins'] == 52
    assert yard.get_by_role('button', name='收成').is_disabled()
    assert not g.errors, g.errors


def menu_review(page):
    """Check touch targets and the conservative default on the reset prompt."""
    g = Player(page)
    page.goto(GAME)

    def choose(name):
        page.locator('#harbor .menu').click()
        page.locator('#choices').get_by_role('button', name=name, exact=True).click()

    def targets(selector):
        sizes = page.locator(selector).evaluate_all(
            "els => els.map(e => [e.textContent,e.offsetWidth,e.offsetHeight])")
        assert sizes and all(w >= 44 and h >= 44 for _, w, h in sizes), sizes

    for w, h in [(320, 568), (568, 320), (390, 844), (1280, 720)]:
        page.set_viewport_size({'width': w, 'height': h})
        page.locator('#harbor .menu').click()
        targets('#choices .chips button')
        page.locator('#choices').get_by_role('button', name='職業與天賦').click()
        targets('.sheet .pair button')
        page.locator('.sheet .shut').click()
        choose('重新遊玩')
        targets('#choices button')
        assert page.locator('#choices button:focus').inner_text() == '取消'
        page.locator('#choices button').first.hover()
        assert page.locator('#choices button').first.evaluate(
            "e => getComputedStyle(e).backgroundColor === 'rgb(123, 41, 28)'")
        assert page.locator('#choices button:focus').inner_text() == '取消'
        before = page.evaluate('JSON.stringify([s,arch,localStorage])')
        page.keyboard.press('Enter')
        assert page.locator('#shade').is_hidden()
        assert before == page.evaluate('JSON.stringify([s,arch,localStorage])')
    page.set_viewport_size({'width': 320, 'height': 568})
    for name in ('貓咪出任務', '相簿'):
        choose(name)
        assert page.locator('.invitation canvas').is_visible()
        targets('.invitation button')
        page.locator('.sheet .shut').click()
    choose('存檔管理')
    assert page.locator('#choices [aria-current=true]').get_attribute('data-slot') == '1'
    assert page.locator('#choices [data-slot]').count() == 3
    page.keyboard.press('Escape')
    choose('原版潮燈祭畫面')
    assert page.locator('#portName').is_visible()
    assert page.locator('main>header .panel').evaluate(
        "e => getComputedStyle(e).backgroundImage.includes('linear-gradient')")
    assert not g.errors, g.errors


def layout(browser):
    """No control overlaps another, leaves the screen or drops below 44 px at any size."""
    boxes = """()=>[...document.querySelectorAll('#harbor .card,#harbor .quest button,#harbor nav button,#harbor output,#harbor .radar,#harbor .pad,#harbor .use,#harbor .run,#harbor .tools,#harbor .hint')]
      .filter(e=>e.offsetParent&&!e.hidden).map(e=>{const r=e.getBoundingClientRect();return [e.className||e.textContent,r.left,r.top,r.right,r.bottom]})"""
    small = "()=>[...document.querySelectorAll('#harbor button')].filter(e=>e.offsetParent).map(e=>[e.textContent,e.offsetWidth,e.offsetHeight]).filter(r=>r[1]<44||r[2]<44)"
    sizes = [(320, 568), (360, 640), (360, 800), (375, 812), (390, 844), (430, 932), (568, 320), (667, 375), (844, 390), (932, 430),
             (768, 1024), (1024, 768), (1280, 720), (1366, 768), (1920, 1080), (2560, 1440), (3440, 1440), (3840, 2160)]
    page = browser.new_page(offline=True, has_touch=True)
    g = Player(page)
    page.goto(GAME)
    for font in (1, 1.3):
        for flip in (False, True):
            page.evaluate("([f,l])=>{Controls.data.font=f;Controls.apply();arch.journey.flip=l;refresh()}", [font, flip])
            for w, h in sizes:
                page.set_viewport_size({'width': w, 'height': h})
                page.wait_for_timeout(60)
                rows = page.evaluate(boxes)
                assert len(rows) >= 10, rows
                for i, (name, a, b, c, d) in enumerate(rows):
                    assert a >= -1 and b >= -1 and c <= w + 1 and d <= h + 1, (w, h, font, flip, 'outside', rows[i])
                    for other, e, f, k, m in rows[:i]:
                        assert min(c, k) - max(a, e) < 1 or min(d, m) - max(b, f) < 1, (w, h, font, flip, name, other)
                assert not page.evaluate(small), (w, h, page.evaluate(small))
                if font == 1 and not flip and (w, h) in ((390, 844), (844, 390), (1280, 720)):
                    page.screenshot(path=OUT / f'opening-{w}x{h}.png')
    assert not g.errors, g.errors
    page.close()


def audit_companions(page):
    """Check pet movement, interaction and reload through the yard."""
    panel = page.locator('dialog[data-id="sanctuary"][open]')

    def open_yard():
        page.locator('#harbor .menu').click()
        page.get_by_role('button', name='海風庭院', exact=True).click()
        panel.wait_for()

    def tab(label):
        panel.get_by_role('button', name=label, exact=True).click()

    open_yard()
    tab('夥伴')
    panel.get_by_label('選擇夥伴').select_option(index=1)
    panel.get_by_role('button', name='領養 ◈ 10', exact=True).click()
    assert page.evaluate('arch.sanctuary.follow') == 1
    portrait = panel.get_by_label('夥伴互動')
    read_pixels = """(canvas, bounds) => Array.from(canvas.getContext('2d').getImageData(...bounds).data)"""
    prior = portrait.evaluate(read_pixels, [80, 15, 7, 4])
    panel.get_by_role('button', name='摸摸', exact=True).click()
    assert portrait.evaluate(read_pixels, [80, 15, 7, 4]) != prior
    page.screenshot(path=OUT / 'companion-interaction.png')

    page.emulate_media(reduced_motion='no-preference')
    frames = portrait.evaluate("""async canvas => {
        const seen = new Set();
        for (let n=0; n<9; n++) {
            const data = canvas.getContext('2d').getImageData(71, 25, 23, 18).data;
            seen.add(Array.from(data).join(','));
            await new Promise(resolve => setTimeout(resolve, 125));
        }
        return seen.size;
    }""")
    assert frames > 1
    page.emulate_media(reduced_motion='reduce')
    tab('家園')
    yard = panel.get_by_label('海風庭院')
    pet_pixel = """(canvas, bounds) => {
        const data=canvas.getContext('2d').getImageData(...bounds).data;
        for (let i=0; i<data.length; i+=4) {
            if (data[i]===188 && data[i+1]===115 && data[i+2]===80) return true;
        }
        return false;
    }"""
    move_left = panel.get_by_role('button', name='←', exact=True)
    move_left.click()
    assert yard.evaluate(pet_pixel, [164, 202, 12, 16])
    move_left.click()
    assert yard.evaluate(pet_pixel, [144, 202, 12, 16])
    assert not yard.evaluate(pet_pixel, [164, 202, 12, 16])
    page.reload()
    assert page.evaluate('arch.sanctuary.follow') == 1
    open_yard()
    tab('夥伴')
    panel.get_by_label('選擇夥伴').select_option(index=1)
    panel.get_by_role('button', name='休息', exact=True).click()
    tab('家園')
    assert not yard.evaluate(pet_pixel, [164, 202, 12, 16])
    page.reload()
    assert page.evaluate('arch.sanctuary.follow') == -1

    open_yard()
    tab('採集')
    panel.get_by_role('button', name='調查', exact=True).click()
    panel.get_by_role('button', name='拍照留念', exact=True).click()
    page.reload()
    open_yard()
    tab('相簿')
    text = panel.inner_text()
    assert '回聲內海' in text and '第 1 天' in text and '春' in text
    with page.expect_download() as download:
        panel.get_by_role('button', name='下載照片', exact=True).click()
    assert download.value.suggested_filename.endswith('.png')
    panel.get_by_role('button', name='關閉', exact=True).click()

    page.locator('#harbor .menu').click()
    page.get_by_role('button', name='今日手帳', exact=True).click()
    paper = page.locator('.gazette')
    paper.locator('summary').click()
    weather = page.evaluate("Diary.bulletin(arch, s.day)")
    assert f'今日{weather["sky"]}，明日{weather["tomorrow"]}。' in paper.inner_text()
    page.locator('dialog[open]').get_by_role('button', name='關閉', exact=True).click()



def audit_seasonal_events(page):
    """Walk both festival activities through the completed round and reload."""
    for day, name, choices in (
        (56, '夏夜煙火海灘派對', ('紅焰', '藍星', '金雨')),
        (112, '冬雪雕燈光節', ('雪兔', '冰船', '雪塔')),
    ):
        assert page.evaluate('day => { s.day=day-1; return commit(\'sleep\') }', day)
        page.locator('#harbor .menu').click()
        page.get_by_role('button', name='回聲港年誌', exact=True).click()
        fair = page.locator('dialog[data-id="chronicle"][open]')
        fair.get_by_role('button', name='歲時祭', exact=True).click()
        assert name in fair.inner_text()
        wallet = page.evaluate('arch.home.coins')
        sequence = page.evaluate('day => day === 56 ? Chronicle.pattern(day) : [0, 1, 0]', day)
        for option in sequence:
            fair.get_by_role('button', name=choices[option], exact=True).click()
        assert page.evaluate('arch.chronicle.festival') == sequence
        fair.get_by_text('獲勝！獲得 30 貝幣。下季再來。', exact=True).wait_for()
        assert page.evaluate('arch.home.coins') == wallet + 30
        assert fair.get_by_role('button', name=choices[0], exact=True).count() == 0
        page.reload()
        assert page.evaluate('arch.chronicle.festival') == sequence



def audit_movement_directions(page):
    """Use a clear patch verified by the real collision map for each key pair."""
    center = page.evaluate("""() => {
        for(let y=105;y<145;y++) for(let x=105;x<145;x++){
            if ([-2,-1,0,1,2].every(dx => [-2,-1,0,1,2].every(dy => Harbor.walk(x+dx,y+dy)))) return [x,y];
        }
        return null;
    }""")
    assert center
    for dx, dy in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)):
        start = page.evaluate("""
            point => {
                Harbor.hide();
                localStorage.setItem('echo.place.' + slot, JSON.stringify(point));
                Harbor.open();
                return Harbor.spot;
            }
        """, center)
        assert start == center
        keys = ((['ArrowRight'] if dx > 0 else ['ArrowLeft']) if dx else [])
        keys += ((['ArrowDown'] if dy > 0 else ['ArrowUp']) if dy else [])
        try:
            for key in keys:
                page.keyboard.down(key)
            page.wait_for_function(
                '([x,y,dx,dy]) => (!dx || (Harbor.spot[0]-x)*dx>.65) && (!dy || (Harbor.spot[1]-y)*dy>.65)',
                arg=[*start, dx, dy],
            )
        finally:
            for key in keys:
                page.keyboard.up(key)


def audit_bulletin(page):
    """Compare the printed forecast to the independent harbor HUD after rollover."""
    g = Player(page)
    page.goto(GAME)
    g.sleep()
    g.sleep()
    g.sleep()
    assert page.evaluate('s.day') == 4
    assert page.evaluate('s.energy') > 0
    day_four = page.evaluate("Object.fromEntries(Object.entries(localStorage))")

    def open_paper(headline):
        page.locator('#harbor .menu').click()
        page.get_by_role('button', name='今日手帳', exact=True).click()
        paper = page.locator('.gazette')
        summary = paper.locator('summary')
        assert summary.inner_text() == f'回聲港早報 · {headline}'
        summary.click()
        return paper

    def close_paper():
        page.locator('dialog[open]').get_by_role('button', name='關閉', exact=True).click()

    def read_weather(paper, today, tomorrow):
        paper.get_by_text(f'今日{today}，明日{tomorrow}。', exact=True).wait_for()
        assert page.locator('#hudDay').text_content().endswith(f' · {today}')

    paper = open_paper('熄滅的燈塔')
    read_weather(paper, '東風', '晴朗')
    assert '燈油用完了' in paper.inner_text()
    before = page.evaluate("[arch.home.coins, s.energy]")
    paper.get_by_role('button', name='看市場行情', exact=True).click()
    market = page.locator('dialog[open]')
    assert '行情' in market.inner_text()
    close_paper()
    assert page.evaluate("localStorage.getItem('echo.tide.1')") == day_four['echo.tide.1']

    g.go('熄滅的燈塔')
    g.choose('爬上去擦鏡片')
    assert page.evaluate('[arch.home.coins, s.energy]') == [before[0] + 9, before[1] - 1]
    g.back()
    page.reload()
    assert page.evaluate('[arch.happenings.last, arch.happenings.seen[5]]') == [4, 1]
    assert page.evaluate('[arch.home.coins, s.energy]') == [before[0] + 9, before[1] - 1]
    paper = open_paper('今日的求助已解決')
    read_weather(paper, '東風', '晴朗')
    assert not paper.get_by_role('button', name='熄滅的燈塔').count()
    close_paper()
    page.locator('#harbor .guide').click()
    assert not page.locator('#harbor section button').filter(has_text='熄滅的燈塔').count()
    page.keyboard.press('Escape')
    g.sleep()
    page.reload()
    assert page.evaluate('s.day') == 5
    paper = open_paper('落在草地的星')
    read_weather(paper, '晴朗', '海霧')
    close_paper()

    # Replay the same disposable save and let the lighthouse request expire.
    page.evaluate("""snapshot => {
        localStorage.clear();
        for (const [key, value] of Object.entries(snapshot)) localStorage.setItem(key, value);
    }""", day_four)
    page.reload()
    assert page.evaluate('s.day') == 4
    g.sleep()
    page.reload()
    assert page.evaluate('s.day') == 5
    paper = open_paper('迷路的夜航船')
    read_weather(paper, '晴朗', '海霧')
    page.screenshot(path=OUT / 'p200-followup-after-reload.png')
    close_paper()
    assert page.evaluate('arch.happenings.last') < 4
    g.check()


def audit_museum(page):
    """The four photo thresholds are visible as stars on the saved exhibition."""
    g = Player(page)
    page.goto(GAME)
    assert page.evaluate("""() => {
        arch.sanctuary.found = Array.from({length: 460}, (_, id) => [id, s.day, 0]);
        return Sanctuary.act(arch, s.day, 'show', 0, 0) && commitVoyage();
    }""")
    panel = page.locator('dialog[data-id="sanctuary"][open]')
    previous = 0
    for count, stars, title in (
        (0, 0, '初訪'), (1, 1, '觀察員'), (24, 1, '觀察員'), (25, 2, '攝影師'),
        (99, 2, '攝影師'), (100, 3, '博物學家'), (459, 3, '博物學家'), (460, 4, '群島館長'),
    ):
        if previous < count:
            assert page.evaluate("""([from, to]) => {
                for (let id=from; id<to; id++) {
                    if (!Sanctuary.act(arch, s.day, 'photo', id)) return false;
                }
                return !Sanctuary.act(arch, s.day, 'photo', to-1) && commitVoyage();
            }""", [previous, count])
        page.reload()
        page.locator('#harbor .menu').click()
        page.get_by_role('button', name='海風庭院', exact=True).click()
        panel.get_by_role('button', name='博物館', exact=True).click()
        assert f'攝影 {count}　{title}' in panel.inner_text()
        assert '已展示 1 件。' in panel.inner_text()
        assert page.evaluate('arch.sanctuary.displays') == [[0, 0]]
        canvas = panel.get_by_label('自由布展')
        star_count = canvas.evaluate("""canvas => {
            const ctx = canvas.getContext('2d');
            return [15, 35, 55, 75, 95].filter(x => {
                const [r,g,b] = ctx.getImageData(x, 17, 1, 1).data;
                return r === 255 && g === 245 && b === 128;
            }).length;
        }""")
        assert star_count == stars, (count, star_count, stars)
        previous = count
    page.screenshot(path=OUT / 'p189-permanent-stars.png')
    g.check()


def audit_lamp(page):
    """A fixed walkable tile beyond the dark cave radius is visible only with a lamp."""
    g = Player(page)
    page.goto(GAME)
    probe = page.evaluate("""() => {
        const [x,y] = Expedition.regions[5].pos;
        const atIsland = {...arch.expedition, x, y, ore: 100};
        arch.expedition = Expedition.change(Expedition.change(atIsland, 'land'), 'mine');
        if (!commitVoyage()) return null;
        const {walk, order} = Expedition.cave(arch.expedition.mine);
        const p = walk.find(n => n !== 90 && !order.includes(n)
            && Math.hypot(n%13*24, Math.floor(n/13)*22) > 100);
        return [16 + p%13*24, 12 + Math.floor(p/13)*22];
    }""")
    assert probe
    dark_save = page.evaluate(SAVED)
    panel = page.locator('dialog[data-id="expedition"][open]')
    pixel = """(c, [x,y]) => Array.from(c.getContext('2d').getImageData(x,y,1,1).data)"""
    canvas = panel.get_by_label('礦洞地圖')

    page.reload()
    page.evaluate('Expedition.open()')
    unlit = canvas.evaluate(pixel, probe)
    assert unlit != [88, 103, 128, 255]
    panel.get_by_role('button', name='關閉', exact=True).click()
    assert page.evaluate("""() => {
        const d = arch.expedition;
        const landed = Expedition.change(d, 'leave');
        const equipped = Expedition.change(landed, 'upgrade', 3);
        arch.expedition = {...equipped, mine: d.mine};
        return commitVoyage();
    }""")
    page.reload()
    assert page.evaluate('arch.expedition.parts[3]') == 1
    assert page.evaluate(SAVED + '.arch.expedition.mine') == dark_save['arch']['expedition']['mine']
    page.evaluate('Expedition.open()')
    assert canvas.evaluate(pixel, probe) == [88, 103, 128, 255]
    page.screenshot(path=OUT / 'p173-dark-cave-with-lamp.png')
    g.check()


def audit_guest(page):
    """Invite and dismiss a first and last resident, checking the rendered guest."""
    g = Player(page)
    page.goto(GAME)
    panel = page.locator('dialog[data-id="sanctuary"][open]')

    def open_yard():
        page.locator('#harbor .menu').click()
        page.get_by_role('button', name='海風庭院', exact=True).click()

    def portrait():
        return panel.get_by_label('海風庭院').evaluate("""canvas =>
            Array.from(canvas.getContext('2d').getImageData(127, 62, 16, 19).data)""")

    open_yard()
    selector = panel.get_by_label('邀請居民')
    empty = portrait()
    assert panel.get_by_role('button', name='家庭聚會', exact=True).is_disabled()
    for index in (1, selector.locator('option').count() - 1):
        name = selector.locator('option').nth(index).inner_text()
        selector.select_option(index=index)
        panel.get_by_text(f'{name}：「旅人，想一起布置客廳嗎？」', exact=True).wait_for()
        invited = portrait()
        assert invited != empty
        page.reload()
        assert page.evaluate('arch.sanctuary.guest') == index - 1
        open_yard()
        assert portrait() == invited
        selector.select_option(index=0)
        assert portrait() == empty
    page.reload()
    assert page.evaluate('arch.sanctuary.guest') == -1
    g.check()


def audit_harbor_edges(page):
    """Observe the packed harbor's draw calls and movement around two camera positions."""
    g = Player(page)
    page.goto(GAME)
    page.evaluate("""() => {
        window.edgeProbe = {frames: [], fish: [], petals: [], leaves: [], grass: [], foam: [],
                            facade: [], crowds: [], reflections: 0};
        const drawBox = window.box;
        window.box = function (x, y, width, height, color) {
            const list = {'#174c74a6':'fish','#ffc9dd':'petals','#ffb1c9':'leaves',
                          '#539859':'grass','#eaffefa8':'foam'}[color];
            if (list) edgeProbe[list].push([Math.round(x), Math.round(y)]);
            return drawBox(x, y, width, height, color);
        };
        const paintFacade = Breeze.facade;
        Breeze.facade = (...args) => {
            edgeProbe.facade.push([args[1], args[2], args[3].distance]);
            return paintFacade(...args);
        };
        const paintAir = Breeze.air;
        Breeze.air = (...args) => {
            const e = edgeProbe;
            const {low,still,sky} = args[1];
            e.frames.push({low,still,sky, fish:e.fish, petals:e.petals, leaves:e.leaves, grass:e.grass,
                           foam:e.foam, facade:e.facade, crowds:e.crowds, reflections:e.reflections});
            if (e.frames.length > 24) e.frames.shift();
            for (const key of ['fish','petals','leaves','grass','foam','facade','crowds']) e[key]=[];
            e.reflections=0;
            return paintAir(...args);
        };
        const image = CanvasRenderingContext2D.prototype.drawImage;
        CanvasRenderingContext2D.prototype.drawImage = function (...args) {
            if (this.canvas.matches('#harbor canvas') && args.length===9 && this.globalAlpha<1) {
                edgeProbe.reflections++;
            }
            return image.apply(this, args);
        };
        const wander = Townsfolk.wander;
        Townsfolk.wander = (resident, ...args) => {
            const [x,y] = Harbor.spot;
            edgeProbe.crowds.push([resident.i, resident.at.x-x, resident.at.y-y]);
            return wander(resident, ...args);
        };
        const stamp = Stroll.stamp;
        window.canopies = [];
        Stroll.stamp = (name, ...args) => {
            if (name.startsWith('tree')) {
                canopies.push(name);
                if (canopies.length>3500) canopies.splice(0,1000);
            }
            return stamp(name, ...args);
        };
    }""")

    def move_camera(position):
        actual = page.evaluate("""point => {
            Harbor.hide();
            const spot=Harbor.safe(...point);
            localStorage.setItem('echo.place.' + slot, JSON.stringify(spot));
            edgeProbe.frames=[];
            canopies=[];
            Harbor.open();
            return Harbor.spot;
        }""", position)
        assert abs(actual[0] - position[0]) <= 4 and abs(actual[1] - position[1]) <= 4, actual

    move_camera([128, 130])
    page.wait_for_function('edgeProbe.frames.length>=2 && edgeProbe.frames.at(-1).crowds.length>0')
    center = page.evaluate("edgeProbe.frames.at(-1)")
    assert len(center['facade']) > 1
    assert center['grass'] and center['petals'] and center['leaves']
    assert center['reflections'] > 0
    assert all(abs(dx) < 34 and abs(dy) < 24 for _, dx, dy in center['crowds'])
    assert {key.rsplit('.', 1)[-1] for key in page.evaluate('canopies')} == {'0'}

    page.emulate_media(reduced_motion='no-preference')
    page.wait_for_function("""() => {
        const frames=edgeProbe.frames.filter(r => !r.still && !r.low && r.grass.length && r.leaves.length);
        return frames.length>=2 && new Set(frames.map(r=>JSON.stringify(r.grass))).size>1
            && new Set(frames.map(r=>JSON.stringify(r.leaves))).size>1
            && canopies.some(key => !key.endsWith('.0'));
    }""")
    page.screenshot(path=OUT / 'p93-harbor-foliage.png')

    move_camera([110, 218])
    page.wait_for_function("""() => {
        const frames=edgeProbe.frames.filter(r=>!r.low && r.fish.length>0 && r.foam.length>0);
        return frames.length>=2 && new Set(frames.map(r=>JSON.stringify(r.fish))).size>1
           && new Set(frames.map(r=>JSON.stringify(r.foam))).size>1;
    }""")
    sea = page.evaluate("edgeProbe.frames.filter(r=>!r.low && r.fish.length).at(-1)")
    assert len(sea['fish']) >= 3 and len(sea['fish']) % 3 == 0
    assert len(sea['facade']) < len(center['facade'])
    assert all(distance >= 15 for _, _, distance in sea['facade'])
    assert not set(row[0] for row in sea['crowds']).intersection(row[0] for row in center['crowds'])
    page.screenshot(path=OUT / 'p99-school-at-the-pier.png')
    page.evaluate('arch.almanac.low=true; edgeProbe.frames=[]')
    page.wait_for_function('edgeProbe.frames.length>1 && edgeProbe.frames.at(-1).low')
    quiet = page.evaluate('edgeProbe.frames.at(-1)')
    assert not quiet['fish'] and not quiet['foam'] and quiet['reflections'] == 0, quiet
    assert not page.evaluate('Harbor.walk(110, 234)')
    page.evaluate('arch.almanac.low=false; s.day=5')
    g.sleep()
    page.reload()
    assert page.evaluate("s.day===6 && Happenings.open(arch.happenings,6)===18")
    assert page.evaluate('Harbor.walk(110, 234)')
    g.go('退潮的沙洲')
    g.choose('堆一座沙塔')
    g.back()
    page.reload()
    assert page.evaluate("Happenings.open(arch.happenings,6)===-1 && Harbor.walk(110, 234)")
    g.sleep()
    page.reload()
    assert page.evaluate('s.day===7 && !Harbor.walk(110, 234)')
    g.check()


def audit_household(page):
    """Use the real party button for every existing guest combination."""
    g = Player(page)
    page.goto(GAME)
    page.evaluate('s.day=58; arch.home.coins=500')
    panel = page.locator('dialog[data-id="sanctuary"][open]')

    def open_yard():
        page.locator('#harbor .menu').click()
        page.get_by_role('button', name='海風庭院', exact=True).click()

    def family_pixels():
        return panel.get_by_label('海風庭院').evaluate("""canvas => {
            const ctx=canvas.getContext('2d');
            return [[198,65,14,17],[179,82,14,15],[141,84,14,17]]
                .map(bounds=>Array.from(ctx.getImageData(...bounds).data));
        }""")

    for mask in range(1, 8):
        assert page.evaluate("""mask => {
            arch.kin=Kin.start();
            if(mask&1){
                for(let day=1;day<=5;day++) arch.kin=Kin.act(arch.kin,day,'talk',0);
                arch.kin=Kin.act(arch.kin,5,'date',0);
                arch.kin=Kin.act(arch.kin,6,'marry',0);
            }
            arch.heir=Heir.start();
            if(mask&2) arch.heir.kid=[57,2,0,0,0,0];
            if(mask&4){
                arch.heir.head=1;
                arch.heir.since=52;
                arch.heir.line=[[-1,Wardrobe.current(),0,51,-1,52]];
            }
            arch.sanctuary.party=0;
            return commitVoyage();
        }""", mask)
        page.reload()
        open_yard()
        empty = family_pixels()
        panel.get_by_role('button', name='家庭聚會', exact=True).click()
        panel.get_by_role('button', name='家人已到齊', exact=True).wait_for()
        assert panel.get_by_role('button', name='家人已到齊', exact=True).is_disabled()
        arrived = family_pixels()
        assert [a != b for a, b in zip(arrived, empty)] == [bool(mask & bit) for bit in (1, 2, 4)], mask
        page.reload()
        assert page.evaluate('arch.sanctuary.party') == 58
        open_yard()
        assert family_pixels() == arrived
        panel.get_by_role('button', name='關閉', exact=True).click()
    g.sleep()
    page.reload()
    assert page.evaluate('s.day') == 59
    open_yard()
    assert panel.get_by_role('button', name='家庭聚會', exact=True).is_enabled()
    g.check()


def audit_expedition_log(page):
    """Verify chart movement and the six recorded region cards on a reloaded save."""
    g = Player(page)
    page.goto(GAME)
    panel = page.locator('dialog[data-id="expedition"][open]')
    page.evaluate('Expedition.open()')
    start = page.evaluate('[arch.expedition.x, arch.expedition.y]')
    panel.get_by_role('button', name='向右', exact=True).click()
    after_key = page.evaluate('[arch.expedition.x, arch.expedition.y]')
    assert after_key[0] > start[0]
    chart = panel.get_by_label('六區海圖，點選目的地航行')
    bounds = chart.bounding_box()
    chart.click(position={'x': bounds['width'] * 0.65, 'y': bounds['height'] * 0.60})
    panel.get_by_text('已下錨。', exact=True).wait_for()
    anchor = page.evaluate('[arch.expedition.x, arch.expedition.y]')
    assert anchor[0] > after_key[0] + 10 and anchor[1] > after_key[1]
    page.reload()
    assert page.evaluate('[arch.expedition.x, arch.expedition.y]') == anchor
    page.evaluate('Expedition.open()')
    panel.get_by_role('button', name='遠洋圖鑑', exact=True).click()
    assert '登岸 0/6　救援 0/6　生物 0/18　遺物 0/6' in panel.inner_text()
    panel.get_by_role('button', name='關閉', exact=True).click()

    expected = page.evaluate("""() => {
        Object.assign(arch.expedition, {
            lands:63, rescues:63, wrecks:63, species:262143, spirits:63, relics:63,
        });
        if (!Expedition.valid(arch.expedition) || !commitVoyage()) return null;
        return Expedition.regions.map((region,i) =>
            [region.name,region.small,region.large,region.spirit+'精靈',region.relic,
             '暗流通往'+Expedition.regions[(i+3)%6].name]);
    }""")
    assert expected and len(expected) == 6
    page.reload()
    page.evaluate('Expedition.open()')
    panel.get_by_role('button', name='遠洋圖鑑', exact=True).click()
    assert '登岸 6/6　救援 6/6　生物 18/18　遺物 6/6' in panel.inner_text()
    cards = panel.locator('.card')
    assert cards.count() == 6
    for index, (region, *details) in enumerate(expected):
        card = cards.nth(index)
        assert card.locator('strong').inner_text().startswith(region+'　')
        for detail in ['已登岸', '小艇已脫險', *details]:
            card.get_by_text(detail, exact=True).wait_for()
    page.screenshot(path=OUT / 'p169-expedition-log.png')
    g.check()


def audit_pony_coats(page):
    g = Player(page)
    page.goto(GAME)
    assert page.evaluate('arch.home.coins=500; commitVoyage()')
    g.tool('小馬')
    stable = page.locator('dialog[data-id="stable"][open]')
    cards = stable.locator('.card')
    assert cards.count() == 4
    pixels = [canvas.evaluate("c => c.toDataURL()") for canvas in cards.locator('canvas').all()]
    assert len(set(pixels)) == 4
    for index in range(4):
        label = '帶回家 220 貝' if index == 0 else '換成牠 30 貝'
        cards.nth(index).get_by_role('button', name=label, exact=True).click()
        assert page.evaluate('[arch.hearth.pony, arch.home.coins]') == [index+1, 280-30*index]
        cards.nth(index).get_by_role('button', name='一起出發', exact=True).wait_for()
    page.reload()
    assert page.evaluate('arch.hearth.pony') == 4
    g.tool('小馬')
    assert page.evaluate('Harbor.riding')
    g.tool('小馬')
    assert not page.evaluate('Harbor.riding')
    g.check()


def audit_hud_contrast(page):
    """High-contrast date and balance stay legible on hover and keyboard focus."""
    g = Player(page)
    page.goto(GAME)
    page.evaluate('Journey.settings()')
    g.choose('高對比 關')
    g.back()
    contrast = """(button, labels) => {
        const channels = color => color.match(/\\d+/g).slice(0,3).map(Number);
        const luminance = color => channels(color).map(v => v/255)
            .map(v => v<=0.04045 ? v/12.92 : ((v+0.055)/1.055)**2.4)
            .reduce((sum,v,i) => sum+v*[0.2126,0.7152,0.0722][i],0);
        const bg = luminance(getComputedStyle(button).backgroundColor);
        return labels.map(selector => {
            const fg=luminance(getComputedStyle(button.querySelector(selector)).color);
            return (Math.max(fg,bg)+0.05)/(Math.min(fg,bg)+0.05);
        });
    }"""
    for width, height in [(1280, 720), (390, 844)]:
        page.set_viewport_size({'width': width, 'height': height})
        page.reload()
        assert page.locator('body').evaluate("el => el.classList.contains('contrast')")
        controls = [
            (page.locator('#harbor .hud button.card').first, ['#hudDay', '#hudCoins']),
            (page.locator('#harbor .quest button').first, ['b', 'span']),
        ]
        for button, labels in controls:
            page.mouse.move(width-2, height//2)
            page.locator('#harbor nav .menu').focus()
            ratio = button.evaluate(contrast, labels)
            assert min(ratio) >= 4.5, ('normal', width, labels, ratio)
            button.hover()
            ratio = button.evaluate(contrast, labels)
            assert min(ratio) >= 4.5, ('hover', width, labels, ratio)
            page.mouse.move(width-2, height//2)
            page.keyboard.press('Tab')
            button.focus()
            assert button.evaluate("el => el.matches(':focus-visible')")
            ratio = button.evaluate(contrast, labels)
            assert min(ratio) >= 4.5, ('focus', width, labels, ratio)
        page.screenshot(path=OUT / f'p108-hud-focus-{width}.png')
    g.check()


def audit_coral_tide(page):
    """Check the live tide transition and being sent back to dry shore."""
    g = Player(page)
    page.goto(GAME)
    page.evaluate("""() => {
        const open = Stroll.open;
        Stroll.open = spec => {
            const tick = spec.tick;
            window.advanceCoralTide = dt => tick(dt, Stroll.live);
            return open({...spec, tick:(_dt,api) => tick(0,api)});
        };
        Arch.visit(arch, 1);
        return Shores.open(3, () => Harbor.open());
    }""")
    coast = page.locator('#stroll')
    talk = coast.locator('.talk')
    if talk.is_visible():
        talk.get_by_role('button').last.click()
    banner = coast.locator('output')
    page.wait_for_function("""() => document.querySelector('#stroll output').textContent.includes('退潮')""")
    assert page.evaluate("Shores.land(3).at(14,28)+Shores.land(3).at(14,27)") == ':s'
    page.evaluate('Stroll.live.put(14,28)')
    page.evaluate('Stroll.live.go(14,27)')
    page.wait_for_function('Stroll.live.p.y===27')
    page.evaluate('advanceCoralTide(9.49)')
    assert '退潮' in banner.text_content()
    assert page.evaluate("() => {advanceCoralTide(.02); return Stroll.live.p.ride?.vehicle}") == 'swim'
    page.wait_for_function('!Stroll.live.p.ride && Stroll.live.p.y===28')
    assert '漲潮' in banner.text_content()
    page.evaluate('Stroll.live.go(14,27)')
    assert page.evaluate('Stroll.live.p.y') == 28
    page.evaluate('advanceCoralTide(6.5)')
    page.wait_for_function("""() => document.querySelector('#stroll output').textContent.includes('退潮')""")
    page.evaluate('Stroll.live.go(14,27)')
    page.wait_for_function('Stroll.live.p.y===27')
    page.screenshot(path=OUT / 'p92-coral-tide.png')
    g.check()


def audit_version_update(page):
    """An offline v13 save upgrades once, and stale tabs cannot write after a future save arrives."""
    g = Player(page)
    page.goto(GAME)
    legacy = page.evaluate("""() => {
        const value=JSON.parse(exportVoyage());
        value.version=13;
        value.base.bag[0]=7;
        const raw=JSON.stringify(value);
        localStorage.setItem(saveKey,raw);
        return raw;
    }""")
    page.reload()
    assert page.evaluate('s.bag[0]') == 7

    stale = page.context.new_page()
    try:
        stale.goto(GAME)
        assert stale.evaluate('s.bag[0]') == 7
        assert page.evaluate('commitVoyage()')
        assert page.evaluate("localStorage.getItem(saveKey+'.legacy')") == legacy
        current = page.evaluate('localStorage.getItem(saveKey)')
        assert json.loads(current)['version'] == 18
        assert not stale.evaluate('commitVoyage()')
        assert stale.evaluate('localStorage.getItem(saveKey)') == current

        future = page.evaluate("""() => {
            const value=JSON.parse(exportVoyage());
            value.version=Arch.format+1;
            value.base.bag[0]=42;
            const raw=JSON.stringify(value);
            localStorage.setItem(saveKey,raw);
            return raw;
        }""")
        assert not page.evaluate('commitVoyage()')
        page.reload()
        assert page.evaluate('locked && !persistent')
        assert not page.evaluate('commitVoyage()')
        assert page.evaluate('localStorage.getItem(saveKey)') == future
        assert page.evaluate("localStorage.getItem(saveKey+'.legacy')") == legacy

        page.evaluate('raw => localStorage.setItem(saveKey,raw)', current)
        page.reload()
        assert page.evaluate('s.bag[0]===7 && !locked')
        g.check()
    finally:
        stale.close()


def audit_reserve_bins(page):
    """The bulk button routes all four stock sources and respects favorites."""
    g = Player(page)
    page.goto(GAME)
    assert page.evaluate("""() => {
        s.bag[0]=2; s.bag[1]=3;
        arch.fields.stock[0]=4; arch.orchard.stock[0]=5; arch.homestead.store[0]=6;
        return commitVoyage();
    }""")

    def cabinet():
        g.tool('背包')
        page.locator('#choices button').filter(has_text='家園收納箱').click()
        return page.locator('dialog[data-id="reserve"][open]')

    def stored():
        return page.evaluate("""() => Satchel.stowed(arch,s).map(item =>
            [item.id, item.count, Reserve.bin(arch,item.id)])""")

    g.tool('背包')
    page.get_by_role('button', name='加入最愛 金麥', exact=True).click()
    page.locator('#choices button').filter(has_text='家園收納箱').click()
    panel = page.locator('dialog[data-id="reserve"][open]')
    panel.get_by_role('button', name='一鍵收納（保留最愛）', exact=True).click()
    assert page.evaluate('s.bag.slice(0,2)') == [2, 0]
    expected = [['b1', 3, 0], ['f0', 4, 1], ['o0', 5, 2], ['h0', 6, 3]]
    assert sorted(stored()) == sorted(expected)
    panel.get_by_role('button', name='取回', exact=True).first.click()
    panel.get_by_label('銀魚移到箱子').select_option('1')
    panel.get_by_role('button', name='農園', exact=True).click()
    panel.get_by_label('箱子名稱').fill('島上備料')
    panel.get_by_role('button', name='重新命名', exact=True).click()
    page.reload()
    panel = cabinet()
    panel.locator('nav').get_by_role('button', name='取回', exact=True).click()
    panel.get_by_role('button', name='島上備料', exact=True).click()
    assert '銀魚 ×3' in panel.inner_text()
    panel.get_by_role('button', name='取回這箱', exact=True).click()
    assert page.evaluate('s.bag.slice(0,2)') == [2, 3]
    assert page.evaluate("arch.fields.stock[0]===4 && Reserve.bin(arch,'b1')===0")
    assert sorted(stored()) == [['h0', 6, 3], ['o0', 5, 2]]
    g.check()


def audit_beacon_endings(page):
    """Replay the same late story save, then check each ending in the harbor renderer."""
    g = Player(page)
    page.goto(GAME)
    assert page.evaluate("""() => {
        const choices=[0,1,2,0,1];
        for (const [i,choice] of choices.entries()) {
            s.day=Chronicle.story[i].day;
            if (!Chronicle.act(arch,s,'chapter',choice)) return false;
        }
        s.day=225;
        return commitVoyage();
    }""")
    preface = page.evaluate("localStorage.getItem(saveKey)")
    panel = page.locator('dialog[data-id="chronicle"][open]')
    for branch, choice, title, color in (
        (0, '交給潮汐站', '星圖之港', '#2d8787'),
        (1, '交給船隊', '不沉的燈塔', '#cb5446'),
        (2, '交給街坊', '百家燈火', '#a75e98'),
    ):
        page.evaluate('raw => localStorage.setItem(saveKey,raw)', preface)
        page.reload()
        page.evaluate('Chronicle.open(1)')
        panel.get_by_role('button', name=choice, exact=True).click()
        panel.get_by_text(title, exact=False).wait_for()
        assert panel.get_by_role('button', name=choice, exact=True).count() == 0
        page.reload()
        assert page.evaluate('Chronicle.ending(arch.chronicle)') == branch
        assert page.evaluate('s.end') == -1
        page.evaluate("""() => {
            window.beaconColors = null;
            const draw=Chronicle.draw, rect=window.box;
            Chronicle.draw = (...args) => {
                const seen=new Set();
                window.box = (...paint) => { seen.add(paint[4]); return rect(...paint); };
                try { return draw(...args); }
                finally { window.box=rect; beaconColors=Array.from(seen); }
            };
            Harbor.hide();
            localStorage.setItem('echo.place.'+slot,JSON.stringify([128,130]));
            Harbor.open();
        }""")
        assert page.evaluate('beaconColors') is not None
        beacon_colors = page.evaluate('beaconColors')
        assert (set(beacon_colors) & {'#2d8787','#cb5446','#a75e98'}) == {color}
        page.screenshot(path=OUT / f'p199-beacon-{branch}.png')
        page.evaluate("""() => {
            Harbor.hide();
            localStorage.setItem('echo.place.'+slot,JSON.stringify(Harbor.safe(110,218)));
            Harbor.open();
        }""")
        assert page.evaluate('beaconColors') == []
    g.sleep()
    page.reload()
    assert page.evaluate('s.day===226 && s.end===-1 && Chronicle.ending(arch.chronicle)===2')
    g.check()


def audit_map_navigation(page):
    """Check the atlas pin, minimap route and task progress through real entry points."""
    g = Player(page)
    page.goto(GAME)
    page.keyboard.press('u')
    atlas = page.locator('dialog[data-id="atlas"][open]')
    chart = atlas.locator('canvas.mapview')

    def point(x, y):
        chart.evaluate("""(canvas, [x,y]) => {
            const rect=canvas.getBoundingClientRect();
            canvas.dispatchEvent(new MouseEvent('click', {bubbles:true,
                clientX:rect.left+canvas.clientLeft+(x+.5)*canvas.clientWidth/256,
                clientY:rect.top+canvas.clientTop+(y+.5)*canvas.clientHeight/256}));
        }""", [x, y])

    point(5, 5)
    atlas.get_by_text('這一格不能走，請點道路或草地。', exact=True).wait_for()
    assert not atlas.get_by_role('button', name='走到旗子', exact=False).count()
    point(132, 130)
    assert '路線 4 格' in atlas.locator('.atlas-goal').inner_text()
    atlas.get_by_role('button', name='4 倍', exact=True).click()
    assert atlas.get_by_role('button', name='4 倍', exact=True).get_attribute('aria-pressed') == 'true'
    atlas.get_by_label('地圖分類').select_option(label='居民')
    atlas.get_by_label('找地點或居民').fill('無此居民測試')
    atlas.get_by_text('沒有符合的目標。', exact=True).wait_for()
    atlas.get_by_role('button', name='走到旗子 132、130', exact=True).click()
    page.wait_for_function('Harbor.spot[0]===132 && Harbor.spot[1]===130')
    page.reload()
    assert page.evaluate('Harbor.spot') == [132, 130]

    task = page.locator('#harbor .quest button').first
    assert '播種' in task.inner_text()
    page.evaluate("""() => {
        const radar=document.querySelector('#harbor .radar').getContext('2d');
        const fill=radar.fillRect;
        window.routeDraws=0;
        radar.fillRect=function(x,y,w,h) {
            if(this.fillStyle==='#ffce50' && w===1.5 && h===1.5) routeDraws++;
            return fill.call(this,x,y,w,h);
        };
    }""")
    task.click()
    page.wait_for_function('routeDraws>0')
    action = page.locator('#harbor .use').filter(has_text='田地')
    action.wait_for()
    action.click()
    page.wait_for_function('s.crop === s.day')
    assert '到碼頭釣魚' in task.inner_text()
    page.reload()
    assert '到碼頭釣魚' in task.inner_text() and page.evaluate('s.crop === s.day')
    g.check()


def audit_idle_prefetch(page):
    """Observe the real idle queue and count just the chunk canvases it paints."""
    g = Player(page)
    page.add_init_script("""(() => {
        let sequence=0;
        const callbacks=new Map();
        const cancelled=[];
        window.idleProbe={callbacks,cancelled,scheduled:0,chunks:0};
        window.requestIdleCallback=fn=>{
            idleProbe.scheduled++;
            callbacks.set(++sequence,fn);
            return sequence;
        };
        window.cancelIdleCallback=id=>{
            cancelled.push(id);
            callbacks.delete(id);
        };
        const getContext=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(...args){
            if(this.width===256&&this.height===256&&!this.isConnected) idleProbe.chunks++;
            return getContext.apply(this,args);
        };
        idleProbe.run=budget=>{
            const [id,callback]=callbacks.entries().next().value;
            const before=idleProbe.chunks;
            callbacks.delete(id);
            callback({timeRemaining:()=>budget,didTimeout:false});
            return idleProbe.chunks-before;
        };
    })()""")
    page.goto(GAME)

    def queue_idle(key='ArrowRight'):
        page.keyboard.down(key)
        try:
            page.wait_for_function('idleProbe.callbacks.size===1')
        finally:
            page.keyboard.up(key)

    queue_idle()
    assert page.evaluate('idleProbe.run(5)') == 0
    queue_idle()
    assert page.evaluate('idleProbe.run(30)') == 1
    queue_idle()
    assert page.evaluate("""() => {
        arch.almanac.low=true;
        return idleProbe.run(30);
    }""") == 0
    queued = page.evaluate('idleProbe.scheduled')
    page.keyboard.down('ArrowRight')
    try:
        start = page.evaluate('Harbor.spot[0]')
        page.wait_for_function('start=>Harbor.spot[0]>start+.5', arg=start)
    finally:
        page.keyboard.up('ArrowRight')
    assert page.evaluate('idleProbe.scheduled') == queued
    page.evaluate('arch.almanac.low=false')
    queue_idle('ArrowLeft')
    assert page.evaluate("""() => {
        const [id]=idleProbe.callbacks.keys();
        Harbor.hide();
        return idleProbe.callbacks.size===0 && idleProbe.cancelled.includes(id);
    }""")
    page.evaluate('Harbor.open()')
    g.check()


def audit_annual_reel(page):
    """Follow the actual year picker and four seasons from a saved town history."""
    g = Player(page)
    page.goto(GAME)
    assert page.evaluate("""() => {
        for(const day of [1,29,57,85,113,141,169,197]){
            s.day=day;
            s.energy=6;
            if(!Chronicle.act(arch,s,'visit',Chronicle.guest(day))) return false;
        }
        s.day=225;
        return Chronicle.wake(arch,s)&&commitVoyage();
    }""")
    page.reload()
    page.evaluate('Chronicle.open(4)')
    panel = page.locator('dialog[data-id="chronicle"][open]')
    previous_year = panel.get_by_role('button', name='上一年', exact=True)
    following_year = panel.get_by_role('button', name='下一年', exact=True)
    assert following_year.is_disabled()
    for year in [2,1]:
        panel.get_by_role('heading', name=f'第 {year} 年 · 四季回顧', exact=True).wait_for()
        captions = panel.locator('.hero + .say').first
        art = panel.get_by_label('本年度回顧影片')
        images = set()
        for season, text in [('春','完成 0 次展演'),('夏','與街坊赴約 4 次'),('秋','贏得 0 場競賽'),('冬','年末人口 100 人')]:
            assert captions.inner_text().startswith(f'{season} · {text}'), captions.inner_text()
            images.add(art.evaluate('canvas => canvas.toDataURL()'))
            panel.get_by_role('button', name='下一幕', exact=True).click()
        assert len(images) == 4
        assert captions.inner_text().startswith('春 · ')
        if year == 2:
            previous_year.click()
    assert previous_year.is_disabled() and following_year.is_enabled()
    following_year.click()
    panel.get_by_role('heading', name='第 2 年 · 四季回顧', exact=True).wait_for()
    page.screenshot(path=OUT / 'p139-year-review.png')
    g.check()


def audit_yard_stairs(page):
    g = Player(page)
    page.goto(GAME)
    assert page.evaluate('arch.home.coins=300; commitVoyage()')
    panel = page.locator('dialog[data-id="sanctuary"][open]')

    def open_yard():
        page.locator('#harbor .menu').click()
        page.get_by_role('button', name='海風庭院', exact=True).click()

    def button(name):
        return panel.get_by_role('button', name=name, exact=True)

    open_yard()
    assert button('上樓').is_disabled()
    button('加蓋一層並加寬 ◈ 40').click()
    assert page.evaluate('[arch.sanctuary.level, arch.home.coins]') == [1,260]
    button('上樓').click()
    panel.get_by_text('站在樓梯上才能換樓層。', exact=True).wait_for()
    assert '1 樓 · 庭院' in panel.inner_text()
    for _ in range(2):
        button('↑').click()
        assert '1 樓 · 庭院' in panel.inner_text()
    button('↑').click()
    assert '1 樓 · 屋內' in panel.inner_text()
    for _ in range(5):
        button('↑').click()
    button('上樓').click()
    assert '2 樓 · 屋內' in panel.inner_text()
    button('下樓').click()
    assert '1 樓 · 屋內' in panel.inner_text()
    for _ in range(6):
        button('↓').click()
    assert '1 樓 · 庭院' in panel.inner_text()
    page.reload()
    assert page.evaluate('[arch.sanctuary.level, arch.home.coins]') == [1,260]
    open_yard()
    assert '1 樓 · 庭院' in panel.inner_text()
    assert button('上樓').is_enabled()
    g.check()


def audit_followup(page):
    g = Player(page)
    page.goto(GAME)
    audit_companions(page)
    audit_seasonal_events(page)
    audit_movement_directions(page)
    assert not g.errors, g.errors


def harbor_life(page):
    g = Player(page)
    page.goto(GAME)
    old_save = page.evaluate("""() => {
        const old = JSON.parse(exportVoyage());
        old.version = 14;
        old.base.day = 2;
        old.base.friends[0] = 1;
        delete old.arch.harborlife;
        delete old.arch.dailyLife;
        const raw = JSON.stringify(old);
        localStorage.setItem(saveKey,raw);
        return raw;
    }""")
    page.reload()
    assert page.evaluate('s.day === 2 && s.friends[0] === 1')
    assert page.evaluate('commitVoyage()')
    assert page.evaluate("localStorage.getItem(saveKey+'.legacy')") == old_save
    page.keyboard.press('u')
    atlas = page.get_by_role('dialog', name='回聲港地圖')
    assert '金麥 0/2' in atlas.inner_text()
    atlas.get_by_role('textbox').fill('藤子花束')
    atlas.get_by_role('button', name='藤子花束', exact=False).filter(has_text='晨光至入夜').wait_for()
    page.keyboard.press('Escape')
    g.go('海風別院')
    g.choose('小禾正在等你')
    assert '已記入手帳' in page.locator('#body').inner_text()
    g.back()
    page.evaluate('Diary.open(0)')
    paper = page.locator('details.gazette')
    paper.locator('summary').click()
    assert page.evaluate('HarborLife.story(s.day)') in paper.inner_text()
    assert '第 2 天 · 小禾來訪' in paper.inner_text()
    page.keyboard.press('Escape')
    g.go('別院庭門')
    yard = page.get_by_role('dialog', name='海風別院')
    yard.get_by_role('button', name='查看家具').click()
    assert '家具' in yard.locator('output').inner_text()
    yard.get_by_role('button', name='離開').click()
    page.evaluate('Harbor.profile()')
    page.get_by_role('button', name='招手', exact=True).click()
    page.evaluate('Satchel.chest()')
    box = page.get_by_role('dialog', name='家園收納箱')
    box.get_by_text('自訂歸箱規則', exact=True).click()
    box.get_by_label('隨身材料').select_option('3')
    page.reload()
    assert page.evaluate("Reserve.bin(arch,'b0')===3 && arch.harborlife.memory[0][1]===0")
    page.evaluate('Chronicle.open(3)')
    page.get_by_role('button', name='潮燈連線', exact=True).click()
    page.get_by_role('button', name='2 排 2 格 空位').click()
    assert page.get_by_role('button', name='2 排 2 格 潮燈').is_disabled()
    page.set_viewport_size({'width': 390, 'height': 844})
    page.get_by_role('button', name='再下一局').click()
    cells = page.locator('.harbor-cell:enabled')
    assert cells.count() == 9
    assert cells.evaluate_all('buttons => buttons.every(b => b.getBoundingClientRect().right <= innerWidth)')
    page.screenshot(path=OUT / 'tide92-board-390.png')
    g.check()



def daily_life(page):
    g = Player(page)
    page.goto(GAME)
    # A 9.2 file from day 2, near the pier, with one of each gift to exercise the normal UI.
    old = page.evaluate("""() => {
        const prior=JSON.parse(exportVoyage());
        prior.version=15;
        delete prior.arch.dailyLife;
        prior.base.day=2;
        prior.base.bag=[1,1,1];
        prior.base.bread=1;
        localStorage.setItem('echo.place.'+slot,JSON.stringify([128,213]));
        localStorage.setItem(saveKey,JSON.stringify(prior));
        return JSON.stringify(prior);
    }""")
    page.reload()
    g.tool('手帳')
    diary=page.get_by_role('dialog',name='今日手帳')
    assert diary.locator('.daily-goal').count()==3
    diary.get_by_role('button',name='前往海灘拾物').click()
    find=page.locator('#harbor .use').filter(has_text='撿起')
    page.wait_for_function("!document.querySelector('#harbor output').textContent.startsWith('前往')",timeout=25000)
    find.click(timeout=25000)
    assert '貝幣 +' in page.locator('#body').inner_text()
    assert page.evaluate(SAVED)['version']==18
    assert page.evaluate("localStorage.getItem(saveKey+'.legacy')")==old
    g.back()
    page.reload()
    g.tool('手帳')
    assert '今日拾物 1 / 3' in diary.inner_text()
    # The route gets a separate beach check above. Open the invited resident on a narrow screen.
    page.set_viewport_size({'width':390,'height':844})
    page.keyboard.press('Escape')
    page.evaluate('Townsfolk.visit(DailyLife.who(s.day,Townsfolk.people.length))')
    visits=page.locator('dialog[data-id=neighbour]')
    greeting=visits.get_by_role('button',name='回應招呼')
    before=page.evaluate('arch.home.coins')
    # Simulate a storage failure and observe transaction rollback from the player UI.
    page.evaluate("""() => {
        window.writeSlot=Storage.prototype.setItem;
        Storage.prototype.setItem=function(key,value){
            if(key===saveKey)throw new DOMException('test quota','QuotaExceededError');
            return window.writeSlot.call(this,key,value);
        }
    }""")
    greeting.click()
    assert '儲存失敗' in visits.locator('output').inner_text()
    assert page.evaluate('arch.home.coins')==before
    assert greeting.is_enabled()
    page.evaluate('() => { Storage.prototype.setItem=window.writeSlot }')
    greeting.click()
    assert '居民送了 4 貝幣' in visits.locator('output').inner_text()
    assert greeting.count()==0
    visits.get_by_role('button',name='最愛',exact=False).click()
    assert '送中了最喜歡的禮物' in visits.locator('output').inner_text()
    assert visits.locator('.gift-actions button:disabled').count()==4
    assert visits.locator('.gift-actions button').evaluate_all(
        'buttons => buttons.every(b => b.getBoundingClientRect().right <= innerWidth && b.getBoundingClientRect().height >= 44)')
    page.screenshot(path=OUT/'tide93-resident-390.png')
    page.keyboard.press('Escape')
    g.tool('手帳')
    talk=diary.locator('.daily-goal').filter(has_text='和鎮上居民聊天')
    talk.get_by_role('button',name='領取 5 貝幣').click()
    assert '已領取' in talk.inner_text()
    assert page.evaluate('arch.home.coins')==before+9
    page.reload()
    g.tool('手帳')
    assert '已領取' in talk.inner_text()
    page.screenshot(path=OUT/'tide93-diary-390.png')
    page.keyboard.press('Escape')
    g.check()



def drift_letter(page):
    g = Player(page)
    page.goto(GAME)
    # Set the day and start near the eastern sandbar, without collecting any items.
    page.evaluate("""() => {
        s.day=2;
        if(!commitVoyage())throw Error('failed to prepare the day');
        localStorage.setItem('echo.place.'+slot,JSON.stringify([156,215]));
    }""")
    page.reload()
    saved_before = page.evaluate(SAVED)
    g.tool('手帳')
    diary = page.get_by_role('dialog', name='今日手帳')
    bottle = diary.locator('.drift-list li').filter(has_text='漂流瓶')
    assert '東岸沙灘' in bottle.inner_text()
    bottle.get_by_role('button',name='追蹤漂流瓶').tap()
    page.wait_for_function("document.querySelector('#harbor output').textContent.startsWith('回聲港')")
    page.locator('#harbor .use').filter(has_text='撿起漂流瓶').tap()
    letter = page.get_by_role('dialog',name='潮線來信')
    assert '船桅' in letter.inner_text()
    assert letter.locator('.drift-stamps canvas').count()==3
    assert letter.locator('.drift-stamps button').evaluate_all(
        'all => all.every(b => b.getBoundingClientRect().height>=44 && b.getBoundingClientRect().right<=innerWidth)')
    letter.get_by_role('button',name='燈塔',exact=True).tap()
    assert '印章對不上' in letter.locator('output').inner_text()
    assert page.evaluate(SAVED)==saved_before
    page.screenshot(path=OUT/'tide94-stamps-390.png')
    # Force the primary write to fail. Keep the correct stamp available for retry.
    page.evaluate("""() => {
        window.writeDriftSlot=Storage.prototype.setItem;
        Storage.prototype.setItem=function(key,value){
            if(key===saveKey)throw new DOMException('test quota','QuotaExceededError');
            return window.writeDriftSlot.call(this,key,value);
        }
    }""")
    letter.get_by_role('button',name='船帆',exact=True).tap()
    assert '儲存失敗' in letter.locator('output').inner_text()
    assert page.evaluate(SAVED)==saved_before
    assert page.evaluate('DailyLife.today(arch,s.day).finds===0')
    page.evaluate('() => { Storage.prototype.setItem=window.writeDriftSlot }')
    letter.get_by_role('button',name='船帆',exact=True).tap()
    assert '裁縫' in letter.inner_text()
    kept = page.evaluate(SAVED)
    assert kept['version']==18
    assert kept['arch']['dailyLife']['finds']==2
    assert kept['arch']['home']['coins']==saved_before['arch']['home']['coins']+1
    page.reload()
    g.tool('手帳')
    assert '今日拾物 1 / 3' in diary.inner_text()
    assert '已拾起' in bottle.inner_text()
    bottle.get_by_role('button',name='重讀今日來信').tap()
    assert '裁縫' in letter.inner_text()
    assert letter.locator('.drift-stamps button').count()==0
    assert page.evaluate(SAVED)==kept
    page.screenshot(path=OUT/'tide94-letter-390.png')
    letter.get_by_role('button',name='關閉').tap()
    g.check()


if __name__ == '__main__':
    part = sys.argv[2] if len(sys.argv) > 2 else 'all'
    jobs = {'fair-week': fair_week, 'cove': cove, 'allotment': allotment, 'menu-review': menu_review, 'drift-letter': drift_letter, 'daily-life': daily_life, 'harbor-life': harbor_life, 'village': lambda p: festival(p, 0), 'sea': lambda p: festival(p, 1), 'rescue': lambda p: letter(p, True),
            'deliver': lambda p: letter(p, False), 'old': old_save, 'scenes': scenes, 'fitting': fitting, 'motion': motion, 'town': town, 'days': days, 'tide9': tide9, 'light': harbor_light, 'audit-followup': audit_followup,
            'audit-bulletin': audit_bulletin, 'audit-museum': audit_museum,
            'audit-lamp': audit_lamp, 'audit-guest': audit_guest,
            'audit-harbor-edges': audit_harbor_edges, 'audit-household': audit_household,
            'audit-expedition-log': audit_expedition_log, 'audit-pony-coats': audit_pony_coats,
            'audit-hud-contrast': audit_hud_contrast, 'audit-coral-tide': audit_coral_tide,
            'audit-version-update': audit_version_update, 'audit-reserve-bins': audit_reserve_bins,
            'audit-beacon-endings': audit_beacon_endings, 'audit-map-navigation': audit_map_navigation,
            'audit-idle-prefetch': audit_idle_prefetch, 'audit-annual-reel': audit_annual_reel,
            'audit-yard-stairs': audit_yard_stairs}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge')
        for name, job in jobs.items():
            if part in ('all', name):
                touch = name in ('drift-letter','allotment','cove')
                viewport = {'width': 390, 'height': 844} if touch else {'width': 1280, 'height': 720}
                context = browser.new_context(offline=True, reduced_motion='reduce', viewport=viewport, has_touch=touch)
                try:
                    job(context.new_page())
                finally:
                    context.close()
                print('PASS', name, flush=True)
        if part in ('all', 'layout'):
            layout(browser)
            print('PASS layout', flush=True)
        browser.close()
