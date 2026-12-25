"""Eleven walking islands through the player's own controls: one mark on each, a trade between two, and a reload."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

GAME = (Path(__file__).resolve().parents[1] / 'Tide/回聲村_潮燈祭.html').as_uri()
GROUPS = {'a': [1, 2, 3], 'b': [4, 5, 6, 7], 'c': [8, 9, 10, 11], 'd': [], 'e': [], 'f': []}
SLIDE = """()=>{const m=Shores.land(10),g=Shores.state(10),slick=(x,y)=>m.at(x,y)==='i',free=(x,y)=>Shores.walk(m,g,x,y),q=[[30,26,'']],seen=new Set(['30,26'])
  for(let n=0;n<q.length;n++){const [x,y,p]=q[n];for(const [k,a,b] of [['d',1,0],['a',-1,0],['s',0,1],['w',0,-1]]){if(!free(x+a,y+b))continue
    const to=slick(x+a,y+b)?Stroll.skid(free,slick,x,y,a,b):[x+a,y+b]
    for(let j=0;j<=Math.abs(to[0]-x)+Math.abs(to[1]-y);j++)if(m.marks.some(([u,v])=>u===x+a*j&&v===y+b*j))return p+k
    if(!seen.has(to.join())){seen.add(to.join());q.push([...to,p+k])}}}}"""


class Walk:
    def __init__(self, page):
        self.p = page
        self.act = page.locator('#stroll .act')

    def land(self, i):
        self.p.evaluate('i=>{window.left=0;Shores.open(i,()=>{window.left=i})}', i)
        self.p.wait_for_selector('#stroll')
        if self.p.locator('#stroll .talk').is_visible():
            self.p.locator('#stroll .talk button').last.click()

    def leave(self, i):
        self.p.locator('#stroll .exit').click()
        self.p.wait_for_function('i=>window.left===i&&!document.querySelector("#stroll")', arg=i)

    def use(self, name):
        """Pick a place from the list. The traveller walks there and does what the place offers."""
        self.p.keyboard.press('h')
        self.p.locator('#stroll section').get_by_role('button', name=name, exact=True).first.click()

    def to(self, x, y):
        self.p.evaluate('([x,y])=>Stroll.live.go(x,y)', [x, y])
        self.p.wait_for_function('([x,y])=>Stroll.live.p.x===x&&Stroll.live.p.y===y', arg=[x, y])

    def hold(self, key, until):
        self.p.keyboard.down(key)
        self.p.wait_for_function('()=>{const p=Stroll.live.p;return ' + until + '}')
        self.p.keyboard.up(key)

    def retry(self, x, y):
        """Set out again whenever a tide or a whale sent the traveller back."""
        for _ in range(60):
            if self.p.evaluate('Shores.bits(arch.shores.found[Shores.last])'):
                return
            if not self.p.evaluate('Stroll.live.busy'):
                self.p.evaluate('([x,y])=>Stroll.live.go(x,y)', [x, y])
            self.p.wait_for_timeout(300)


def island(w, i):
    p = w.p
    w.land(i)
    if i == 1:
        w.use('霧燈')
    elif i == 2:
        w.use('紅繩松')
    elif i == 3:
        w.to(14, 28)
        w.retry(12, 20)
    elif i == 4:
        w.use('風口')
        p.wait_for_function('Stroll.live.p.y<26&&!Stroll.live.busy')
        w.use('紙鳶')
    elif i == 5:
        w.to(23, 12)
        w.act.filter(has_text='沉鐘').click()
    elif i == 6:
        assert p.evaluate('[Shores.blocks(0),Shores.plates(0)].flat().join()') == '17,19,20,21'
        w.to(16, 19)
        w.hold('d', 'p.x>=19')
        w.to(20, 18)
        w.hold('s', 'p.y>=20')
    elif i == 7:
        w.to(13, 28)
        w.act.filter(has_text='木筏').click()
        p.wait_for_function('Stroll.live.p.y<26&&!Stroll.live.busy')
        w.use('紅旗')
    elif i == 8:
        for a, b, high in ((44, 31, 20), (43, 13, 99)):
            w.to(a, b)
            w.act.filter(has_text='樹洞').click()
            p.wait_for_function('([a,b])=>Math.hypot(Stroll.live.p.x-a,Stroll.live.p.y-b)>4', arg=[a, b])
        w.use('琥珀')
    elif i == 9:
        w.to(30, 28)
        w.retry(30, 22)
    elif i == 10:
        way = p.evaluate(SLIDE)
        w.to(30, 26)
        for key in way:
            p.keyboard.down(key)
            p.wait_for_function('Stroll.live.p.slide', polling=10)
            p.keyboard.up(key)
            p.wait_for_function('!Stroll.live.p.slide')
    elif i == 11:
        w.use('手搖車 · 北望站')
        p.wait_for_function('Stroll.live.p.y<10&&!Stroll.live.busy')
        w.use('郵袋')
    p.wait_for_function('i=>Shores.bits(arch.shores.found[i])>0&&persistent', arg=i)
    w.leave(i)
    print('  walked', i, flush=True)


def trade(w):
    p, sheet = w.p, w.p.locator('dialog.sheet')
    coins = p.evaluate('arch.home.coins')
    w.land(4)
    w.use('市集')
    sheet.locator('button').filter(has_text='買 5').click()
    assert p.evaluate('arch.shores.hold[4]') == 5 and p.evaluate('arch.home.coins') < coins
    p.keyboard.press('Escape')
    sheet.wait_for(state='detached')
    w.leave(4)
    w.land(9)
    w.use('市集')
    before = p.evaluate('arch.home.coins')
    sheet.locator('button').filter(has_text='全賣').click()
    assert p.evaluate('arch.home.coins') == before + 5 * p.evaluate('Shores.offer(9,4,s.day)') > coins
    p.keyboard.press('Escape')
    sheet.wait_for(state='detached')
    # A panel opens above the island, and the walk goes on when it closes.
    w.use('島務所')
    p.locator('#shade article').wait_for()
    p.keyboard.press('Escape')
    p.wait_for_function("document.querySelector('#stroll').open")
    w.leave(9)
    print('  traded', flush=True)


def dive(w):
    """From the pier of the coral bay down to the reef: a picture, a chest, new gear and back to the same pier."""
    p, sheet = w.p, w.p.locator('dialog.sheet')
    w.land(3)
    w.use('潛水點')
    p.wait_for_function("Stroll.live&&document.querySelector('#stroll').getAttribute('aria-label')==='珊瑚灣礁盤'")
    p.locator('#stroll .talk button').click()
    x, y = p.evaluate('()=>{const f=Deep.shoal(0,s.day).sort((a,b)=>a.y-b.y)[0];return [f.x,f.y]}')
    for _ in range(40):
        if p.evaluate('Deep.taken(arch.deep)'):
            break
        p.evaluate('([x,y])=>Stroll.live.busy||Stroll.live.go(x,y)', [x, y])
        p.wait_for_timeout(250)
        if '拍下' in w.act.inner_text():
            w.act.click()
    assert p.evaluate('Deep.taken(arch.deep)') >= 1
    w.use('舊箱子')
    p.wait_for_function('Deep.lost(arch.deep)===1')
    p.locator('#stroll .talk button').click()
    p.locator('#stroll .exit').click()
    p.wait_for_function("document.querySelector('#stroll')?.getAttribute('aria-label')==='珊瑚灣'")
    w.leave(3)
    p.evaluate('Seafaring.open(5)')
    sheet.locator('button').filter(has_text='升級 90').click()
    assert p.evaluate('arch.deep.gear.join()') == '0,1'
    p.keyboard.press('Escape')
    sheet.wait_for(state='detached')
    print('  dived', flush=True)


def home(w):
    """Through the red door: breakfast, a cellar, a night's sleep upstairs, new trousers, then out on the pony."""
    p, sheet = w.p, w.p.locator('dialog.sheet')
    talk = p.locator('#stroll .talk button')
    p.evaluate("()=>{arch.home.coins=900;s.bread=2;s.energy=3;s.crop=0;commitVoyage();interact(3)}")
    p.locator('#choices button').filter(has_text='走進家裡').click()
    p.wait_for_function("Stroll.live&&document.querySelector('#stroll').getAttribute('aria-label')==='我的家'")
    w.use('餐桌')
    talk.filter(has_text='坐下來吃').click()
    p.wait_for_function('arch.hearth.shared===1&&s.energy===4')
    talk.first.click()
    w.use('地板的活門')
    talk.filter(has_text='挖地下室').click()
    p.wait_for_function('arch.hearth.cellar===1')
    w.use('地下室')
    p.wait_for_function('Stroll.live.p.y>20')
    w.use('菇床')
    p.wait_for_function('arch.hearth.shroom===s.day')
    w.use('往上的石階')
    p.wait_for_function('Stroll.live.p.y<20')
    w.use('上樓的樓梯')
    p.wait_for_function('Stroll.live.p.x>32')
    day = p.evaluate('s.day')
    w.use('床鋪')
    talk.filter(has_text='睡到明天').click()
    p.wait_for_function(f's.day==={day + 1}&&s.energy===6')
    w.use('衣櫥')
    room = p.locator('#wardrobe')
    room.get_by_role('button', name='下身', exact=True).click()
    room.get_by_role('button', name='長裙').click()
    room.get_by_role('button', name='鞋子', exact=True).click()
    room.get_by_role('button', name='木屐').click()
    room.get_by_role('button', name='穿上', exact=True).click()
    assert p.evaluate('arch.wardrobe.wear.length===15&&arch.wardrobe.wear[11]===2&&arch.wardrobe.wear[13]===3')
    room.locator('[data-act=close]').click()
    p.locator('#stroll .exit').click()
    p.wait_for_function('!Stroll.live&&Harbor.active')
    p.locator('#harbor .tools button').filter(has_text='小馬').click()
    sheet.locator('.card').filter(has_text='牛奶').get_by_role('button').click()
    sheet.get_by_role('button', name='一起出發').click()
    p.wait_for_function('Harbor.riding')
    x = p.evaluate('Harbor.spot[0]')
    p.keyboard.down('ArrowRight')
    p.wait_for_function(f'Math.abs(Harbor.spot[0]-{x})>2')
    p.keyboard.up('ArrowRight')
    print('  home and out riding', flush=True)


def town(w):
    """A family moves in, a year ends, a contest is fished on the pier and a photograph ends up on the wall."""
    p, sheet = w.p, w.p.locator('dialog.sheet')
    p.evaluate("()=>{s.day=110;commit('sleep');arch.home.xp[0]+=2000;commit('sleep');commit('sleep')}")
    p.wait_for_function('arch.annals.past.length===1&&arch.annals.past[0][1]===1')
    p.evaluate('Annals.open(0)')
    sheet.locator('.card').filter(has_text='漁汛年').get_by_role('button').click()
    p.wait_for_function('Annals.theme(arch,s.day)===1')
    sheet.get_by_role('button', name='新村', exact=True).click()
    sheet.get_by_role('button', name='第 6 塊地').click()
    p.wait_for_function('arch.annals.folks.length===1&&arch.annals.folks[0][0]===5')
    sheet.get_by_role('button', name='有話想說').click()
    sheet.get_by_role('button', name='歡迎搬來').click()
    p.wait_for_function('arch.annals.folks[0][2]===1')
    sheet.get_by_role('button', name='關閉').click()
    p.evaluate('Annals.open(2)')
    sheet.get_by_role('button', name='去試試看吧').click()
    p.wait_for_function('arch.annals.said[1]===1')
    sheet.get_by_role('button', name='關閉').click()
    p.evaluate("()=>{s.day=119;commitVoyage();Derby.show()}")
    sheet.get_by_role('button', name='參加比賽').click()
    p.evaluate("""()=>{const key=(t,k)=>document.querySelector('dialog.sheet').dispatchEvent(new KeyboardEvent(t,{key:' ',bubbles:true}));let on=false
      window.angler=setInterval(()=>{const g=Derby.live;if(!g)return clearInterval(angler);if(g.top.length&&g.t<88)g.t=88
        const want=g.phase==='bite'||g.phase==='fight'&&g.fight.strain<(g.fight.pull?40:68);if(want!==on){on=want;key(on?'keydown':'keyup')}},16)}""")
    p.wait_for_function('arch.derby.played===1', timeout=60000)
    assert p.evaluate('arch.derby.big>30&&arch.derby.last===119')
    sheet.get_by_role('button', name='關閉').click()
    p.evaluate('Harbor.photo()')
    with p.expect_download():
        p.locator('#harbor .use').click()
    p.evaluate('Harbor.photo()')
    p.evaluate('Annals.open(4)')
    sheet.get_by_role('button', name='掛在家裡').click()
    p.wait_for_function('Snaps.wall().length===1')
    sheet.get_by_role('button', name='關閉').click()
    print('  town grew', flush=True)


if __name__ == '__main__':
    part = sys.argv[1] if len(sys.argv) > 1 else 'all'
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge')
        for name, islands in GROUPS.items():
            if part not in ('all', name):
                continue
            page = browser.new_page(offline=True, reduced_motion='reduce', viewport={'width': 1280, 'height': 720})
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.set_default_timeout(15000)
            page.goto(GAME)
            page.evaluate("()=>{s.day=5;arch.home.coins=900;arch.visited=4095;arch.unlocked=12;if(!commitVoyage())throw Error('save')}")
            walk = Walk(page)
            for i in islands:
                island(walk, i)
            if name == 'c':
                trade(walk)
            if name == 'd':
                dive(walk)
            if name == 'e':
                home(walk)
            if name == 'f':
                town(walk)
            kept = page.evaluate('JSON.stringify([arch.shores,arch.deep,arch.hearth,arch.annals,arch.derby])')
            page.reload()
            assert page.evaluate('JSON.stringify([arch.shores,arch.deep,arch.hearth,arch.annals,arch.derby])') == kept and page.evaluate('persistent&&Harbor.active')
            assert page.evaluate('arch.shores.found.filter(Boolean).length') == len(islands)
            assert not errors, errors
            page.close()
            print('PASS shores', name, flush=True)
        browser.close()
