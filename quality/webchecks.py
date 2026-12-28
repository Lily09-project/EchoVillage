"""Pure checks for PR inputs. No external requests or real credentials."""
import importlib.metadata as meta
import json,re
from pathlib import Path
import yaml

def locked(pkg,lock):
    versions=pkg['dependencies']
    return (versions==lock['packages']['']['dependencies'] and
            all(re.fullmatch(r'\d+\.\d+\.\d+',v) and
                lock['packages']['node_modules/'+k]['version']==v for k,v in versions.items()) and
            all(rec.get('integrity','').startswith('sha512-') and
                rec.get('resolved','').startswith('https://registry.npmjs.org/')
                for key,rec in lock['packages'].items() if key))

def immutable(steps):
    return all(re.fullmatch(r'[^@]+@[0-9a-f]{40}',s['uses']) for s in steps if 'uses' in s)

def policies(root):
    deps=root/'tools/web_smoke'
    pkg=json.loads((deps/'package.json').read_text())
    lock=json.loads((deps/'package-lock.json').read_text())
    if not locked(pkg,lock) or locked({'dependencies':{'playwright':'*'}},lock):
        raise ValueError('dependency contract')
    for pin in (root/'quality/requirements.txt').read_text().splitlines():
        name,version=pin.split('==')
        if meta.version(name)!=version:raise ValueError('pin mismatch '+name)
    ci=yaml.safe_load((root/'.github/workflows/ci.yml').read_text(encoding='utf8'))
    if ci['permissions']!={'contents':'read'}:raise ValueError('CI default permissions')
    for name,job in ci['jobs'].items():
        if job.get('permissions',ci['permissions'])!={'contents':'read'} or not immutable(job['steps']):
            raise ValueError('permissions or mutable action '+name)
    if immutable([{'uses':'sample/example@latest'}]):raise ValueError('tag accepted')
    tide = ci['jobs']['tide-quality']['steps']
    if not any('quality/final_acceptance.py --web-only' in s.get('run','') for s in tide):
        raise ValueError('missing web gate')
    # Historical migration reads the original files by commit.
    if not any(s.get('with', {}).get('fetch-depth') == 0 for s in tide):
        raise ValueError('missing history for migration tests')
    workflow=yaml.safe_load((root/'.github/workflows/web.yml').read_text(encoding='utf8'))
    jobs=workflow['jobs']
    if set(jobs['deploy']['needs'])!={'web-build','release-quality'} or jobs['release-quality']['uses']!='./.github/workflows/ci.yml':
        raise ValueError('Pages deploy must wait for both checks')
    if not immutable(jobs['web-build']['steps']) or not immutable(jobs['deploy']['steps']):
        raise ValueError('Pages action not pinned')
    return 'CI 唯讀及動作固定版、Python 六項版本、npm 直接依賴及鎖檔來源，含錯誤版號與動態標籤反例'

def same(a,b):
    return a.replace('\r\n','\n')==b.replace('\r\n','\n')

def generated(root,run):
    checks=[('Tide/回聲村_潮燈祭.html',['node','Tide/pack.cjs']),
            ('docs/tide/群島來信_完整企劃.html',[__import__('sys').executable,'docs/tide/make.py'])]
    for i,(name,cmd) in enumerate(checks):
        path=root/name
        original=path.read_text(encoding='utf8')
        run('build'+str(i),cmd)
        rebuilt=path.read_text(encoding='utf8')
        if not same(original,rebuilt) or same(original+'stale',rebuilt):
            raise ValueError('stale output '+name)
    return '離線遊戲與企劃書重建一致，過期內容會被拒絕'
