"""EchoVillage isolated system checks. Run with python -X utf8 quality/system.py."""
from pathlib import Path
import datetime,hashlib,json,os,shutil,subprocess as sp,sys,time,traceback
import site,re,threading
from concurrent.futures import ThreadPoolExecutor
from webchecks import policies,generated
from processes import run_bounded
ROOT=Path(__file__).resolve().parents[1]
STAMP=datetime.datetime.now().strftime('%Y%m%d-%H%M%S')+'-'+str(os.getpid())
OUT=ROOT/'reports'/'acceptance'/STAMP
WORK=ROOT/'.test-data'/STAMP
OUT.mkdir(parents=True)
WORK.mkdir(parents=True)
(WORK/'.gdignore').touch()
(OUT/'.gdignore').touch()
print(OUT,flush=True)
ENV=os.environ.copy()
# Resolve the browser cache before redirecting LOCALAPPDATA to a clean profile.
if (ROOT/'.test-data/browsers').is_dir():
    ENV.setdefault('PLAYWRIGHT_BROWSERS_PATH',str(ROOT/'.test-data/browsers'))
elif os.name=='nt' and ENV.get('LOCALAPPDATA'):
    ENV.setdefault('PLAYWRIGHT_BROWSERS_PATH',str(Path(ENV['LOCALAPPDATA'])/'ms-playwright'))
ENV.update(PYTHONUTF8='1',PYTHONDONTWRITEBYTECODE='1')
for key in ['TEMP','TMP','APPDATA','LOCALAPPDATA','ECHO_VILLAGE_TEST_STORAGE_ROOT']:
    dest=WORK/key
    dest.mkdir()
    ENV[key]=str(dest)
ENV.pop('ECHO_VILLAGE_SECURITY_REPORT_PATH',None)
ENV.pop('ECHO_VILLAGE_VISUAL_QA',None)
ENV.pop('ECHO_VILLAGE_VISUAL_QA_OUTPUT_DIR',None)
ENV['PYTHONPATH']=os.pathsep.join([site.getusersitepackages(),ENV.get('PYTHONPATH','')])
ENGINE=ENV.get('GODOT_EXECUTABLE') or str(ROOT/'tools/godot/Godot_v4.5.2-stable_win64_console.exe')
ENV['GODOT_EXECUTABLE']=str(Path(ENGINE).resolve())
COPY=WORK/'game'
rows=[]
LOCK=threading.Lock()
ps=['powershell','-NoProfile','-ExecutionPolicy','Bypass','-File']
def dump(path,obj):
    path.write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding='utf8')
def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))
def need(ok,msg):
    if not ok:raise AssertionError(msg)
def run(label,args,cwd=COPY,seconds=180,fail=False,env=None):
    log=OUT/(label+'.log')
    with log.open('wb') as f:
        code=run_bounded(args,cwd=cwd,env=env or ENV,stdout=f,stderr=sp.STDOUT,seconds=seconds)
    need((code!=0)==fail,f'{label} exit={code}')
    return log.read_text(encoding='utf8',errors='replace')
def endurance():
    hours=8
    run('endurance',[sys.executable,'quality/voyage_profile.py',str(OUT),'--hours',str(hours)],seconds=hours*3600+600)
    metrics=read(OUT/'profile.json')
    expected=read(OUT/'inputs.json')['Tide/回聲村_潮燈祭.html']
    need(metrics['sha256']==expected,'離線版本與快照不同')
    need(metrics['elapsed_seconds']>=hours*3600 and not metrics['errors'],'耐久時間不足或發生錯誤')
    need(metrics['two_archives'] and metrics['downgrade_locked'],'舊版原檔或覆寫保護失敗')
    return f"{metrics['elapsed_seconds']:.1f} 秒，存檔 P95 {metrics['current']['p95']:.2f} ms，航行 {metrics['normal']['fps']:.2f} FPS，省電 {metrics['low']['fps']:.2f} FPS"

def gate(label,fn):
    t=time.monotonic()
    try:
        note=fn() or '符合條件'
        status='通過'
    except Exception as ex:
        (OUT/(label+'.error.txt')).write_text(traceback.format_exc(),encoding='utf8')
        note=str(ex).splitlines()[0] if str(ex) else type(ex).__name__
        status='失敗'
    with LOCK:
        rows.append([label,status,round(time.monotonic()-t,2),note])
        print(*rows[-1],flush=True)
        dump(OUT/'checks.json',rows)
def lanes(*groups):
    """Run independent player checks side by side. Timing and load measurements stay outside."""
    def lane(group):
        for label,fn in group:gate(label,fn)
    with ThreadPoolExecutor(len(groups)) as pool:list(pool.map(lane,groups))
def snapshot():
    run('copy',['git','clone','--no-checkout','--local','--no-hardlinks',str(ROOT),str(COPY)],ROOT)
    run('index',['git','read-tree','HEAD'])
    files=sp.check_output(['git','ls-files','-z','--cached','--others','--exclude-standard'],cwd=ROOT).decode().split('\0')
    hashes={}
    for name in set(files)-{''}:
        src=ROOT/name
        if not src.is_file():continue
        need(src.resolve().is_relative_to(ROOT),'outside workspace')
        dst=COPY/name
        dst.parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(src,dst)
        hashes[name]=hashlib.sha256(dst.read_bytes()).hexdigest()
    dump(OUT/'inputs.json',hashes)
    # Only the disposable clone's index is used by the tracked-file audit.
    run('candidate',['git','add','-A'])
    return f'{len(hashes)} 個輸入檔案'
def soak():
    file=COPY/'tests/soak_test_report.json'
    try:
        run('soak',ps+['tools/run_nightly_soak.ps1'],seconds=1100)
    finally:
        if file.is_file():shutil.copyfile(file,OUT/file.name)
    d=read(file)
    need(d['passed'] and d['daily_saves']==90 and all(d['checks'].values()),'soak failed')
    return '90 日，90 次存檔，記憶體增量 %d B，存檔 %d B，末段比 %.3f'%(d['memory_growth_bytes'],d['final_save_bytes'],d['final_segment_ratio'])
def godot():
    text=run('godot',['cmd','/d','/c','run_echo_village.bat','--test'],seconds=900)
    for name in ('simulation_test_report.json','security_audit_report.json'):
        shutil.copyfile(COPY/'tests'/name,OUT/name)
    report=read(OUT/'simulation_test_report.json')
    audit=read(OUT/'security_audit_report.json')
    need('TEST_RESULT passed=137 failed=0' in text and report['passed']==len(report['results'])==137 and report['failed']==0 and all(r['passed'] for r in report['results']),'137 checks required')
    need(audit['passed'] and audit['finding_count']==0,'unexpected finding')
    return f"137/137，敏感資訊與產物規則掃描 {audit['tracked_files']} 檔，0 項發現"
def visual():
    # The script supports both editions. The 76-image requirement below is the same either way.
    shell=[shutil.which('pwsh') or 'powershell','-NoProfile','-ExecutionPolicy','Bypass']
    run('matrix',[*shell,'-File','tools/run_visual_qa_matrix.ps1','-GodotExecutable',ENV['GODOT_EXECUTABLE'],'-OutputRoot',str(OUT/'matrix')],seconds=820)
    data=read(OUT/'matrix/matrix-report.json')
    need(data['capture_count']==19 and len(data['resolutions'])==4,'expected 76 PNG')
    for folder in (OUT/'matrix').iterdir():
        if folder.is_dir():
            images=list(folder.glob('*.png'))
            need(len(images)==19 and len({hashlib.sha256(f.read_bytes()).digest() for f in images})==19,
                 'missing or duplicate frames in '+folder.name)
    return '19 個不同情境 × 4 種解析度'
def rules():
    log=run('rules',['node','--test','--experimental-test-coverage','--test-coverage-include=Tide/rules.js',
                     '--test-coverage-lines=100','--test-coverage-branches=95','--test-coverage-functions=100',
                     'Tide/rules.test.cjs','Tide/integrity.test.cjs'])
    match=re.search(r'rules.js\s*\|\s*([\d.]+)\s*\|\s*([\d.]+)\s*\|\s*([\d.]+)',log)
    need(match and re.search(r'pass 17\b',log),'coverage or test count')
    return '17/17，規則行、分支、函式覆蓋率 '+ ' / '.join(match.groups())+' %，100 島 × 112 日'
def recovery():
    log=run('recovery',['node','--test','server/recovery.test.cjs'])
    elapsed=re.search(r'restore-ms ([0-9.]+)',log)
    need(elapsed and float(elapsed[1])<3600000 and re.search(r'pass [2-9]',log),'restore evidence missing')
    return f'隔離中斷、毀損副本、還原、撤銷與郵戳核對，還原 {elapsed[1]} ms'

def expansion():
    # Every module's tests, so a new file cannot be left out. rules, integrity and recovery have their own gates.
    own={'rules.test.cjs','integrity.test.cjs'}
    files=[p.relative_to(COPY).as_posix() for p in sorted((COPY/'Tide').glob('*.test.cjs')) if p.name not in own]
    log=run('expansion',['node','--test','--test-concurrency=4',*files,'server/harbor.test.cjs'],seconds=300,env={**ENV,'HARBOR_LOAD':'yes'})
    result=re.search(r'pass (\d+)',log)
    need(result and int(result[1])>0,'no expansion tests')
    loads=[json.loads(line.split('LOAD_RESULT ',1)[1]) for line in log.splitlines() if 'LOAD_RESULT ' in line]
    need([r['rooms'] for r in loads]==[1,10,100],'missing load tier')
    dump(OUT/'load.json',loads)
    delays=sorted(loads[-1]['delays'])
    rss=loads[-1]['rssIncrease']
    need(len(delays)==3600 and delays[3419]<250 and delays[3563]<500 and rss<=256*1024**2,'100 room budget')
    isolated=[json.loads(line.split('SERVER_RESULT ',1)[1]) for line in log.splitlines() if 'SERVER_RESULT ' in line]
    need([r['rooms'] for r in isolated]==[1,10,100],'missing process measurements')
    dump(OUT/'server-load.json',isolated)
    delays=sorted(isolated[-1]['delays'])
    rss=isolated[-1]['rssIncrease']
    need(len(delays)==3600 and delays[3419]<250 and delays[3563]<500 and rss<=256*1024**2,'isolated 100 room budget')
    return result[1]+f' 項通過，獨立程序 100 房 3600 次 P95 {delays[3419]:.2f} ms、P99 {delays[3563]:.2f} ms、服務 RSS 增量 {rss} B'
def browser():
    run('browser',[sys.executable,'quality/browser.py',str(OUT)])
    d=read(OUT/'latency.json')
    old=d['baseline'];new=d['candidate']
    return ('40 條路徑一致，批均值中位 %.3f → %.3f ms，P95 %.3f → %.3f ms；GC 後 JS 堆增量 %d B'%
            (old['median'],new['median'],old['p95'],new['p95'],d['retained_bytes']))
def screens(plan):
    if plan:
        run('plan',[sys.executable,'docs/tide/check.py'])
    else:
        run('play',[sys.executable,'Tide/smoke.py','回聲村_潮燈祭.html'])
    for image in (COPY/'.test-data/tide').glob('*.png'):
        shutil.copyfile(image,OUT/image.name)
    return '40 章、12 島、100 次切換、試算邊界、三種寬度' if plan else '離線單檔主線、釣魚、讀檔、三工程、祭典後生活與重開'
def security():
    report=OUT/'audit.json'
    args=ps+['tools/security_audit.ps1','-ReportPath',str(report)]
    run('audit',args)
    clean=read(report)
    need(clean['finding_count']==0 and clean['passed'],'audit not clean')
    # Synthetic assignment inside a disposable index. Never use real user credentials.
    canary=COPY/'quality'/'synthetic-check.js'
    need(not canary.exists(),'fixture collision')
    canary.write_text('api'+'_key = '+'Z'*12,encoding='utf8')
    run('fixture-index',['git','add',str(canary)])
    run('fixture-audit',args[:-1]+[str(OUT/'rejected.json')],fail=True)
    expected=read(OUT/'rejected.json')
    need(expected['finding_count']==1 and expected['findings'][0]['rule']=='secret_assignment','canary not detected')
    return f"候選 {clean['tracked_files']} 檔零命中；12 字元合成敏感值正確攔截"
def hygiene():
    run('whitespace',['git','diff','--cached','--check'])
    run('matrix-contract',ps+['tools/test_ci_visual_matrix_contract.ps1'])
    return policies(COPY)
def portable():
    runtime=ROOT/'tools/godot/Godot_v4.5.2-stable_win64.exe'
    opts={**ENV,'GODOT_RUNTIME':ENV.get('GODOT_RUNTIME',str(runtime)),
          'ECHO_VILLAGE_TEST_STORAGE_ROOT':str(WORK/'portable-saves')}
    text=run('portable',['cmd','/d','/c','build_release.bat'],seconds=900,env=opts)
    need('RELEASE READY' in text,'smoke not complete')
    return f"Windows 封裝可啟動，PCK {(COPY/'release/EchoVillage/EchoVillage.pck').stat().st_size} B"
def web():
    tpl=ROOT/'.test-data/templates'
    run('template',[sys.executable,'tools/fetch_web_template.py','--dest',str(tpl)],seconds=720)
    preset=COPY/'export_presets.cfg'
    raw=preset.read_text(encoding='utf8')
    pos=raw.index('custom_template/release=""',raw.index('[preset.1.options]'))
    preset.write_text(raw[:pos]+raw[pos:].replace('custom_template/release=""','custom_template/release="'+(tpl/'web_nothreads_release.zip').as_posix()+'"',1),encoding='utf8')
    build=COPY/'release/web'
    (build/'classic').mkdir(parents=True,exist_ok=True)
    run('export',[ENV['GODOT_EXECUTABLE'],'--headless','--path','.','--export-release','Web','release/web/classic/index.html'])
    for extension in ('html','js','wasm','pck'):
        need((build/'classic'/('index.'+extension)).stat().st_size>0,extension+' absent')
    shutil.copyfile(COPY/'docs/screenshots/rumor-network.png',build/'og-image.png')
    run('pages',[sys.executable,'quality/pages.py',str(build)])
    opts={**ENV,'ECHO_BROWSER_CHANNEL':'msedge'}
    run('npm',['npm.cmd','ci','--prefix','tools/web_smoke','--cache',str(ROOT/'.test-data/npm-cache'),
               '--ignore-scripts','--no-audit','--no-fund','--prefer-offline'],env=opts)
    run('web',['node','tools/web_smoke/smoke.mjs',str(build),str(OUT/'web.png')],seconds=420,env=opts)
    return '實際 Web 匯出，桌面渲染、手機選擇載入、PCK 中斷後重載'
def main():
    gate('snapshot',snapshot)
    if rows[0][1]!='通過':return
    gate('PR',hygiene)
    gate('bundle',lambda:generated(COPY,run))
    gate('pages-contract',lambda:run('pages-contract',[sys.executable,'quality/pages_test.py']).strip().splitlines()[-1])
    gate('rules',rules)
    gate('expansion',expansion)
    gate('recovery',recovery)
    gate('archive-quota',lambda:run('archive-quota',[sys.executable,'quality/closeout.py',str(OUT),'--recovery-only']).strip())
    if '--web-only' not in sys.argv:
        gate('godot',godot)
        gate('soak',soak)
        gate('visual',visual)
        gate('portable',portable)
        gate('web',web)
    # Measured alone, before anything else competes for the processor.
    gate('browser',browser)
    # Independent player stories, each in its own browser and profile.
    stories=['village','sea','rescue','deliver']
    parts=['fair-week','cove','allotment','menu-review','drift-letter','daily-life','harbor-life','old','scenes','fitting','motion','town','days','layout','tide9','light','audit-followup','audit-bulletin','audit-museum','audit-lamp','audit-guest','audit-harbor-edges','audit-household','audit-expedition-log','audit-pony-coats','audit-hud-contrast','audit-coral-tide','audit-version-update','audit-reserve-bins','audit-beacon-endings','audit-map-navigation','audit-idle-prefetch','audit-annual-reel','audit-yard-stairs']
    def opening():
        def check_opening(name):
            log=run('opening-'+name,[sys.executable,'quality/opening.py',str(OUT),name])
            need('PASS '+name in log,'missing opening part '+name)
        # The opening stories require real-time travel and moving residents.
        for name in stories:
            check_opening(name)
        with ThreadPoolExecutor(2) as pool:
            list(pool.map(check_opening,parts))
        return '季末週挑戰儲存失敗還原、暗礁郵路、四季小院、潮線來信、港區 9.2 新功能及 v14 升級、開場直達港區、兩結局、兩種送信選擇、舊檔、試衣間、動作與拍照、手帳與新頁面、港區光影與省電、9.0 五個入口與進度重載、寵物與房客重載、館藏星章、早報分支及預報、礦燈照明、港區生態與視野裁切、家庭聚會、遠洋操舵與日誌、高潮退潮、日期卡對比、舊分頁與收納分類、三種燈塔結局、地圖與任務導航、閒置預載、年度回顧與庭院樓梯、100 次切換、18 種尺寸×字級×左右手'
    gate('opening',opening)
    walks=list('abcdef')
    def shores():
        with ThreadPoolExecutor(3) as pool:
            logs=list(pool.map(lambda name:run('shores-'+name,[sys.executable,'quality/shores.py',name]),walks))
        need(all('PASS shores '+name in log for name,log in zip(walks,logs)),'missing shores part')
        return '十一座島步行、跨島買賣、潛水、住宅與小馬、新村、年度盛會、釣魚大賽、相簿與重新載入'
    gate('shores',shores)
    py=lambda label,script,*args,seconds=180:run(label,[sys.executable,script,*args],seconds=seconds).strip()
    out=str(OUT)
    long=[] if '--web-only' in sys.argv else [('odyssey',lambda:py('odyssey','quality/odyssey.py',out,seconds=420).splitlines()[-1])]
    # Keep the mine browser startup and ten reloads clear of the other rendering lanes.
    gate('mine-run',lambda:py('mine-run','quality/mine_run.py',out,seconds=420).splitlines()[-1])
    lanes([('harbor-atlas',lambda:py('harbor-atlas','tools/harbor_atlas.py',out)),
           ('harbor-editor',lambda:py('harbor-editor','quality/harbor_editor.py',out)),
           ('harbor-engines',lambda:py('harbor-engines','quality/harbor_engines.py',out).replace('\n',' / ')),
           ('reserve',lambda:py('reserve','quality/reserve.py',out)),
           ('life',lambda:py('life','quality/life.py',out).splitlines()[-1]),
           ('journey',lambda:py('journey','quality/archipelago.py',out))],
          [('transfer',lambda:py('transfer','quality/transfer.py',seconds=300).splitlines()[-1]),
           ('rooms',lambda:py('rooms','server/smoke.py').splitlines()[-1])],
          [('year',lambda:py('year','quality/year.py',out,seconds=420).splitlines()[-1]),
           ('decade',lambda:py('decade','quality/decade.py',out,seconds=420)),*long],
          [('play',lambda:screens(False)),('plan',lambda:screens(True))])
    # Test 4K touch and canvas startup without other browser lanes competing for the runner.
    gate('frontier',lambda:py('frontier','quality/frontier.py',out,seconds=300).splitlines()[-1])
    gate('audit',security)
    if '--endurance' in sys.argv:
        gate('endurance',endurance)
if __name__=='__main__':
    main()
    failed=any(row[1]!='通過' for row in rows)
    lines=['# 回聲村系統驗證紀錄',STAMP+'　'+('有未通過項目' if failed else '所選檢查通過'),
           '範圍為 '+('Tide 與企劃書' if '--web-only' in sys.argv else 'Godot、Tide 與企劃書'),
           '|檢查|判定|秒|證據摘要|','|---|---|---|---|']
    lines.extend('| '+' | '.join(map(str,row))+' |' for row in rows)
    lines+=['','時間為本機執行值。路徑延遲取 40 批、每批 10 次，非整體畫面幀率。覆蓋率僅計 rules.js。',
            '詳見同資料夾的 JSON、日誌及截圖。通過不代表線上發布、真機相容、人工可用性或完整資安審查。']
    (OUT/'驗證報告.md').write_text('\n'.join(lines),encoding='utf8')
    sys.exit(int(failed))
