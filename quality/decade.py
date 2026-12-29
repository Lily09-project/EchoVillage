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
        for _ in range(28):
            # Keep each simulated day in its own browser task, then check the
            # archive write before navigating away from that storage context.
            result = page.evaluate("""() => {
              const day = s.day;
              for (const action of ['farm', 'fish', 'wood', 'sleep']) {
                if (!commit(action) || !persistent) throw Error(action + ' failed on ' + day);
              }
              const raw = localStorage.getItem(saveKey + '.day' + day % 7);
              return [day, decode(raw)?.base.day ?? null, raw?.length ?? 0];
            }""")
            day, backup_day, raw_size = result
            assert backup_day == day, ('daily backup before reload', day, backup_day, raw_size)
        page.reload()
        state = page.evaluate("""() => {
          const keys = Array.from({length:7}, (_, i) => saveKey + '.day' + i);
          const snapshots = [...keys, backupKey].map(key => {
            const raw = localStorage.getItem(key);
            return {key, day:decode(raw)?.base.day ?? null, length:raw?.length ?? 0};
          });
          return {
            day:s.day, bag:s.bag, energy:s.energy, crop:s.crop, rev,
            backups:snapshots.slice(0,7).map(record => record.day),
            previous:snapshots.at(-1).day, snapshots,
            bytes:new TextEncoder().encode(exportVoyage()).length
          };
        }""")
        days = season * 28
        assert state['day'] == days + 1 and state['rev'] == 4 * days, state
        assert state['bag'] == [days]*3 and state['energy'] == 6 and state['crop'] == 0, state
        assert None not in state['backups'] and sorted(state['backups']) == list(range(days-6, days+1)), state
        assert state['previous'] == days, state
        assert not errors, errors
        seasons.append(state)
    browser.close()
(out/'decade.json').write_text(json.dumps(seasons, indent=2), encoding='utf8')
print('PASS 1120 days, 4480 actions, 40 reloads, inventory and 7 rotating backups')
