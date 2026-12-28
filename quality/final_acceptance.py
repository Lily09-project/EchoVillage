"""Run the full EchoVillage release regression and collect local evidence."""
import argparse
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import re
import statistics
import subprocess
import sys
import time

from processes import run_bounded


ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / 'reports' / 'acceptance'
GAME = 'Tide/回聲村_潮燈祭.html'


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT, encoding='utf-8').strip()


def run_step(output, name, script, *args, timeout):
    """Keep failures and timeouts in the same report as successful checks."""
    log = output / f'{name}.log'
    print(name, flush=True)
    start = time.monotonic()
    exit_code = None
    try:
        with log.open('wb') as stream:
            exit_code = run_bounded(
                [sys.executable, '-X', 'utf8', script, *map(str, args)],
                cwd=ROOT, stdout=stream, stderr=subprocess.STDOUT,
                env={**os.environ, 'PYTHONUTF8': '1'}, seconds=timeout,
            )
    except subprocess.TimeoutExpired:
        with log.open('ab') as stream:
            stream.write(f'\nTimed out after {timeout} seconds.\n'.encode('utf-8'))
    return {
        'name': name,
        'passed': exit_code == 0,
        'exit_code': exit_code,
        'seconds': round(time.monotonic() - start, 2),
        'log': log.name,
    }


def verify_index(path, prefix, first, last):
    text = path.read_text(encoding='utf-8-sig')
    actual = re.findall(rf'^\| ({prefix}\d+) \|', text, re.MULTILINE)
    expected = [f'{prefix}{n:02d}' for n in range(first, last + 1)]
    if actual != expected:
        raise ValueError(f'{path.name}: expected each of {expected[0]}–{expected[-1]} once in order')
    return len(expected)


def verify_system(output, step, expected, source_hash):
    if not step['passed']:
        return
    log = (output / step['log']).read_text(encoding='utf-8')
    try:
        evidence = Path(log.splitlines()[0].strip()).resolve()
        if evidence.parent != REPORTS.resolve():
            raise ValueError('unexpected system report path')
        checks = json.loads((evidence / 'checks.json').read_text(encoding='utf-8'))
        hashes = json.loads((evidence / 'inputs.json').read_text(encoding='utf-8'))
        if len(checks) != expected or len({r[0] for r in checks}) != expected:
            raise ValueError(f'expected {expected} distinct system checks, got {len(checks)}')
        if any(r[1] != '通過' for r in checks) or hashes.get(GAME) != source_hash:
            raise ValueError('failed system check or source hash mismatch')
        step['evidence'] = evidence.name
    except (OSError, ValueError, IndexError, TypeError, KeyError) as error:
        step.update(passed=False, error=str(error))


def metrics_for(output, steps, series, source_hash=None):
    groups = {}
    for group in series:
        values = []
        for step in (row for row in steps if row['name'].startswith(group + '-')):
            if not step['passed']:
                continue
            file = output / step['name'] / series[group]
            try:
                sample = json.loads(file.read_text(encoding='utf-8'))
                if group == 'profile' and sample.get('sha256') != source_hash:
                    raise ValueError('profile source hash mismatch')
                values.append(sample)
            except (OSError, ValueError) as error:
                step.update(passed=False, error=str(error))
        groups[group] = values
    return groups


def write_report(output, report):
    target = output / '驗證報告.md'
    body = [
        '# EchoVillage 收尾自動化驗證', '',
        f"候選 Git 提交為 `{report['commit']}`。離線 HTML SHA-256 為 `{report['sha256']}`。",
        f"判定為 **{'通過' if report['passed'] else '失敗'}**。", '',
        '| 測試 | 判定 | 秒數 | 日誌 |', '| --- | --- | --- | --- |',
    ]
    for step in report['steps']:
        log = step.get('log')
        link = f'[{log}]({log})' if log else step.get('error', '—')
        verdict = '通過' if step['passed'] else '失敗'
        body.append(f"| {step['name']} | {verdict} | {step.get('seconds', '—')} | {link} |")
    body.extend(['', '完整量測、系統報告目錄及清冊計數見 [result.json](result.json)。',
                 '逐項功能判定與正式部署驗收使用對應的獨立證據。', ''])
    target.write_text('\n'.join(body), encoding='utf-8')
    (output / 'result.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n',
                                        encoding='utf-8')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--web-only', action='store_true', help='Tide CI profile without Godot')
    args = parser.parse_args()
    stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    output = REPORTS / ('final-' + stamp)
    output.mkdir(parents=True)
    print(output, flush=True)
    commit = git('rev-parse', 'HEAD')
    source_hash = sha256(ROOT / GAME)
    before = git('status', '--porcelain=v1', '--untracked-files=all')
    steps = []
    inventory = {}
    try:
        for file, prefix, first, last in (
            ('audit9.md', 'P', 90, 229), ('closeout91.md', 'S', 1, 120),
        ):
            inventory[prefix] = verify_index(ROOT / 'docs' / 'tide' / file, prefix, first, last)
        steps.append(dict(name='清冊編號', passed=True))
    except (ValueError, OSError) as error:
        steps.append(dict(name='清冊編號', passed=False, error=str(error)))

    option = ['--web-only'] if args.web_only else []
    step = run_step(output, 'system', 'quality/system.py', *option, timeout=2400)
    verify_system(output, step, 26 if args.web_only else 32, source_hash)
    steps.append(step)
    series = {'closeout': 'stability.json', 'profile': 'profile.json'}
    for run in range(1, 2 if args.web_only else 4):
        for group in series:
            name = f'{group}-{run}'
            script = 'closeout' if group == 'closeout' else 'voyage_profile'
            steps.append(run_step(output, name, f'quality/{script}.py', output / name, timeout=420))

    fishing = output / 'fishing'
    fishing.mkdir()
    step = run_step(output, 'fishing', 'quality/fishing.py', fishing, timeout=420)
    if step['passed']:
        try:
            evidence = json.loads((fishing / 'fishing.json').read_text(encoding='utf-8'))
            if [row['trial'] for row in evidence] != list(range(1, 11)):
                raise ValueError('missing distinct fishing trials')
        except (OSError, ValueError, KeyError, TypeError) as error:
            step.update(passed=False, error=str(error))
    steps.append(step)

    same_candidate = (git('rev-parse', 'HEAD') == commit and sha256(ROOT / GAME) == source_hash
                      and git('status', '--porcelain=v1', '--untracked-files=all') == before)
    steps.append(dict(name='候選版本一致性', passed=same_candidate))
    metrics = metrics_for(output, steps, series, source_hash)
    stability = metrics['closeout']
    medians = {key: statistics.median(run[key] for run in stability)
               for key in ('save_p95_ms', 'atlas_p95_ms')} if stability else {}
    passed = all(step['passed'] for step in steps)
    write_report(output, dict(commit=commit, sha256=source_hash, working_tree=before,
                              profile='web' if args.web_only else 'full', inventory=inventory,
                              steps=steps, metrics=metrics, stability_medians=medians, passed=passed))
    return 0 if passed else 1


if __name__ == '__main__':
    sys.exit(main())
