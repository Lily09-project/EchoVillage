"""Ten in-game years via the actual browser action and save handlers."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path(sys.argv[1])
url = (Path(__file__).resolve().parents[1] / 'Tide/回聲村_潮燈祭.html').as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge')
    page = browser.new_page(offline=True, reduced_motion='reduce')
    errors, seasons = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(url)
    for season in range(1, 41):
        page.evaluate("""() => {
          for (let i=0;i<28;i++){
            for (const a of ['farm','fish','wood','sleep']){
              if (!commit(a) || !persistent) throw Error(a+' failed on '+s.day)
            }
          }
        }""")
        page.reload()
        state = page.evaluate("""() => ({
          day:s.day, bag:s.bag, energy:s.energy, crop:s.crop,
          backups:Array.from({length:7},(_,i)=>decode(localStorage.getItem(saveKey+'.day'+i)).base.day),
          previous:decode(localStorage.getItem(backupKey)).base.day,
          rev, bytes:new TextEncoder().encode(exportVoyage()).length
        })""")
        days = season * 28
        assert state['day'] == days + 1 and state['rev'] == 4 * days, state
        assert state['bag'] == [days]*3 and state['energy'] == 6 and state['crop'] == 0, state
        assert sorted(state['backups']) == list(range(days-6, days+1))
        assert state['previous'] == days
        assert not errors, errors
        seasons.append(state)
    browser.close()
(out/'decade.json').write_text(json.dumps(seasons, indent=2), encoding='utf8')
print('PASS 1120 days, 4480 actions, 40 reloads, inventory and 7 rotating backups')
