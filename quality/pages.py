"""Build a standalone Pages tree after exporting Godot to classic/."""
from pathlib import Path
import hashlib, json, re, sys
ROOT=Path(__file__).resolve().parents[1]
TIDE=ROOT/'Tide/回聲村_潮燈祭.html'
REDIRECT='<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>回聲港</title><a href="../">返回群島來信</a><script>location.replace("../")</script></html>'
HELP="""<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>群島來信｜旅人手冊</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100dvh;padding:clamp(16px,6vh,64px) 16px;background:radial-gradient(ellipse at top,#24646a,#0c2430 70%) fixed;color:#2d2c3b;font:17px/1.9 "Microsoft JhengHei",system-ui,sans-serif}main{max-width:44em;margin:auto;padding:clamp(24px,5vw,56px);background:linear-gradient(#fffdf6,#f8ecd0);border:1px solid #8b6a3a;border-radius:20px;outline:1px solid #c3954c8c;outline-offset:-9px;box-shadow:0 24px 60px #06182273}h1,h2{font-family:"Noto Serif TC","Source Han Serif TC","Songti TC","Microsoft JhengHei",serif;color:#7c3524;letter-spacing:.05em;line-height:1.4}h1{font-size:clamp(26px,5vw,36px);margin:.6em 0}h2{font-size:21px;margin:1.8em 0 .4em;padding-bottom:.4em;border-bottom:1px solid #dcc394}a{display:inline-block;min-height:44px;padding:7px 18px;border-radius:12px;background:linear-gradient(#24646a,#194a51);color:#fdf3dc;font-weight:bold;text-decoration:none;margin:4px 6px 4px 0}a:hover,a:focus-visible{background:linear-gradient(#ffe3a0,#f0bd62);color:#3a2a22;outline:2px solid #b4472d;outline-offset:2px}</style>
<main><a href="../">← 回聲港</a><h1>第一次來群島</h1>
<p>點地面走路，點名字自動靠近。方向鍵或 WASD 移動，E 互動，J 看手札，U 開啟港區地圖，M 開啟群島來信。手機直向可直接點目的地。</p>
<h2>從一盞燈出發</h2><p>播種後回紅屋過夜，收成兩份金麥交給小禾。到群島的航海圖找霧笛礁，先進海蝕洞與船艙。關掉音效也能依方向解謎。</p>
<h2>南街生日會</h2><p>按 N 選居民查看生日倒數。壽星生日當天選「祝你生日快樂」，一起吹蠟燭領兩顆星豆種子。當天可回看生日卡，回禮與群島物語共用。</p><h2>南街野餐日</h2><p>按 N 選居民。一起野餐只收蔬果，野餐邀約可再選釣魚、散步或帶料理用餐，兩者每天擇一。邀約隔天起可迎接一位居民回訪，收到雞蛋。邀約與回訪紀錄和群島物語共用。</p><h2>南街小掌櫃</h2><p>按 N 後選地圖、小賣店。點貨架選商品，比較整筆報價，等客人靠近再結帳。三座貨架共用庫存，每天和群島物語的小店合計只能成交一筆。</p><h2>溪畔豐收</h2><p>南街的溪畔田可點田格翻土、播種。當天一起澆水，明日每格多收一份。收成會計入群島物語年鑑。</p><h2>島嶼日常</h2><p>在回聲港按 N，或開啟手帳選南街漫遊。點建築自動走近，使用方向鍵移動、E 互動、M 快行。按 L 或選「尋信」查看進度，跟著金色路標走到信件或機關，再按互動。觸控可拖曳搖桿，輔助模式可簡化操作。</p><h2>群島物語</h2><p>打開手帳，在今天選群島物語。從松林找寶箱、邀約居民、布置住宅，或種植後到小店販售。年鑑可調整文字、查看住宅相簿和營收。</p><h2>四季小院與暗礁郵路</h2><p>進入回聲港後打開手帳。四季小院能種作物、釣魚和布置庭院。暗礁郵路從回聲港開始，登岸後解鎖更多海藏。每週挑戰在「這一週」分頁，需在同一天完成手帳目標、採香草及垂釣。</p><h2>群島航記</h2><p>開啟遊戲就在回聲港。使用小地圖、導覽或下方工具列前往各處，按 E 互動，按 B 開背包。想玩最初的單畫面，可從「選單 → 原版潮燈祭畫面」切換。按 G 開啟群島航記，或選「商街」經營店鋪。按 L 或選「島嶼生活」種田、裝潢、回信與潛水。航海測繪後可登岸，從驛站或島上按「回船」繼續航行。按「漫遊」進入回聲港，靠近房門按 E。點右上小地圖前往其他建築，尋找發光碎片再蓋印。五枚章可讀一封島信。目前的存檔格式為 v{save_schema}。匯入舊檔前請先保留原版匯出檔。</p>
<h2>換裝置與救援</h2><p>在原本頁面選「選單 → 存檔管理 → 匯出目前進度」，再於新入口選「匯入檔案」，核對日數並存入空槽。遇到較新版本或損壞資料時先下載磁碟原文，保留原頁與備份，勿清除網站資料。舊版 Godot 進度獨立。</p>
<p>網站版可離線下載單檔。好友服務需要獨立伺服器，單人劇情不需登入。</p>
<a href="../classic/">開啟經典版</a><a href="../version.json">檢視版本摘要</a></main></html>"""
def schema(raw):
    versions=re.findall(rb'(?m)^ *const format=(\d+)\s*$',raw)
    if len(versions)!=1:raise ValueError('Missing or ambiguous Tide save format')
    return int(versions[0])

def help_page(raw):
    return HELP.replace('{save_schema}', str(schema(raw)))

def verify(dst):
    raw=(dst/'index.html').read_bytes()
    if raw!=TIDE.read_bytes() or b'id="atlas"' not in raw or b'id="sail"' not in raw or b'id="trail"' not in raw or b'id="life"' not in raw:
        raise ValueError('Wrong Tide build')
    if (dst/'tide/index.html').read_text(encoding='utf8')!=REDIRECT or (dst/'help/index.html').read_text(encoding='utf8')!=help_page(raw):
        raise ValueError('Wrong route')
    for name in ['index.html','index.wasm','index.js','index.pck']:
        asset=dst/'classic'/name
        if not asset.is_file() or not asset.stat().st_size:raise ValueError('Missing classic '+name)
    if json.loads((dst/'version.json').read_text())!=dict(sha256=hashlib.sha256(raw).hexdigest(),schema=schema(raw),entry='Tide'):
        raise ValueError('Wrong release manifest')
def build(dst):
    raw=TIDE.read_bytes()
    (dst/'index.html').write_bytes(raw)
    for name,data in [('tide',REDIRECT),('help',help_page(raw))]:
        (dst/name).mkdir(exist_ok=True)
        (dst/name/'index.html').write_bytes(data.encode())
    (dst/'version.json').write_text(json.dumps(dict(sha256=hashlib.sha256(raw).hexdigest(),schema=schema(raw),entry='Tide')),encoding='utf8')
    verify(dst)
if __name__=='__main__':build(Path(sys.argv[1]))
