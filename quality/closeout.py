"""Isolated save recovery, write/read cycles and harbor dialog response."""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)
GAME = Path(__file__).resolve().parents[1] / 'Tide/回聲村_潮燈祭.html'

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel='msedge')
    page = browser.new_page(offline=True, viewport={'width': 1280, 'height': 720})
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.route('https://closeout.invalid/', lambda route: route.fulfill(path=GAME))
    page.goto('https://closeout.invalid/')
    page.evaluate("""() => {
        arch.home.coins=237;
        if(!save()||!save()) throw Error('fixture did not save');
        sessionStorage.setItem('closeoutDamage',saveKey);
    }""")
    page.add_init_script("""(() => {
        const damaged=sessionStorage.getItem('closeoutDamage');
        if(!damaged)return;
        localStorage.setItem(damaged,'{damaged');
        sessionStorage.removeItem('closeoutDamage');
        const setItem=Storage.prototype.setItem;
        Storage.prototype.setItem=function(key,value){
            if(key.endsWith('.damaged')) { window.archiveBlocked=true; throw new DOMException('simulated full archive','QuotaExceededError'); }
            setItem.call(this,key,value);
        };
    })()""")
    page.reload()
    assert page.evaluate('window.archiveBlocked'), 'archive failure was not exercised'
    assert page.evaluate('arch.home.coins') == 237, 'valid backup must load even when the damaged copy cannot be archived'
    assert page.evaluate('localStorage.getItem(saveKey)') == '{damaged'
    assert page.evaluate('!save()'), 'writing must wait until the corrupt record can be preserved'
    assert page.evaluate('localStorage.getItem(saveKey)') == '{damaged'
    page.reload()
    assert page.evaluate("arch.home.coins===237 && localStorage.getItem(saveKey+'.damaged')==='{damaged' && save()")
    if '--recovery-only' in sys.argv:
        print('PASS recovery under archive quota failure')
        sys.exit(0)
    # Each cycle validates the newly written raw record through the actual decoder.
    # Reload repeatedly to verify browser persistence, in addition to decoding each cycle.
    samples = []
    for batch in range(20):
        page.set_default_timeout(20000)
        samples.extend(page.evaluate("""batch => {
            const samples=[];
            for(let i=0;i<500;i++){
                arch.home.coins=237+(batch*500+i)%43;
                const next=rev+1, start=performance.now();
                if(!save())throw Error('save failed at revision '+next);
                samples.push(performance.now()-start);
                const actual=decode(localStorage.getItem(saveKey));
                if(!actual||actual.rev!==next||actual.arch.home.coins!==arch.home.coins)
                    throw Error('round trip failed at revision '+next);
            }
            return samples;
        }""", batch))
        before = page.evaluate('[arch.home.coins,rev]')
        page.reload()
        assert page.evaluate('[arch.home.coins,rev]') == before
    p95 = sorted(samples)[9499]
    assert p95 < 50, p95
    # Measure opening an existing overlay through its keyboard binding and first frame.
    ui = page.evaluate("""async () => {
        const samples=[];
        const frame=()=>new Promise(done=>requestAnimationFrame(done));
        for(let i=0;i<40;i++){
            const start=performance.now();
            window.dispatchEvent(new KeyboardEvent('keydown',{key:'u',bubbles:true}));
            const map=document.querySelector('dialog[data-id="atlas"][open]');
            if(!map)throw Error('atlas did not open');
            await frame();
            await frame();
            samples.push(performance.now()-start);
            map.close();
            await frame();
        }
        return samples.sort((a,b)=>a-b)[37];
    }""")
    assert ui < 100, ui
    assert not errors, errors
    metrics = {'save_read_cycles': len(samples), 'reloads': 20, 'save_p95_ms': p95, 'atlas_p95_ms': ui}
    (OUT/'stability.json').write_text(json.dumps(metrics,indent=2),encoding='utf8')
    print('PASS',json.dumps(metrics))
