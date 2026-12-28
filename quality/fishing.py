"""Check the visible fishing window and its miss/catch outcomes in clean profiles."""
import json
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright

from opening import GAME, Player


def main():
    output = Path(sys.argv[1])
    results = []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel='msedge')
        for trial in range(10):
            mobile = trial % 2 == 1
            page = browser.new_page(
                offline=True,
                viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 720},
                has_touch=mobile,
            )
            session = page.context.new_cdp_session(page)
            rate = (1, 2, 4)[trial % 3]
            session.send('Emulation.setCPUThrottlingRate', {'rate': rate})
            player = Player(page)
            try:
                page.goto(GAME)
                state = page.evaluate('() => [s.bag[1], s.energy]')
                player.tool('釣竿')
                player.reel_in(False)
                assert page.evaluate('() => [s.bag[1], s.energy]') == state, 'miss changed inventory or energy'
                player.fish(state[0] + 1)
                assert page.evaluate('() => [s.bag[1], s.energy]') == [state[0] + 1, state[1] - 1]
                page.reload()
                assert page.evaluate('() => [s.bag[1], s.energy]') == [state[0] + 1, state[1] - 1]
                player.check()
            except Exception:
                page.screenshot(path=output / f'fishing-failure-{trial + 1}.png')
                raise
            finally:
                page.close()
            results.append({'trial': trial + 1, 'mobile': mobile, 'cpu_throttle': rate})
            print(f'PASS fishing {trial + 1}/10', flush=True)
        browser.close()
    (output / 'fishing.json').write_text(json.dumps(results, indent=2), encoding='utf-8')


if __name__ == '__main__':
    main()
