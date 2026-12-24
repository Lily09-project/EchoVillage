"""Build a standalone Pages tree after exporting Godot to classic/."""
from pathlib import Path
import hashlib, json, sys
ROOT=Path(__file__).resolve().parents[1]
TIDE=ROOT/'Tide/回聲村_潮燈祭.html'
REDIRECT='<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>回聲港</title><a href="../">返回群島來信</a><script>location.replace("../")</script></html>'
HELP="""<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>群島來信｜旅人手冊</title>
<style>body{max-width:40em;margin:8vh auto;padding:1.5em;background:#fbf4df;color:#143941;font:18px/1.85 system-ui}a{color:#055957}h2{color:#903f32}</style>
<a href="../">← 回聲港</a><h1>第一次來群島</h1>
<p>點地面走路，點名字自動靠近。方向鍵或 WASD 移動，空白鍵互動，J 看手札，M 看群島，V 出航。手機直向可直接點目的地。</p>
<h2>從一盞燈出發</h2><p>播種後回紅屋過夜，收成兩份金麥交給小禾。到群島的航海圖找霧笛礁，先進海蝕洞與船艙。關掉音效也能依方向解謎。</p>
<h2>群島航記 8.0</h2><p>開啟遊戲就在回聲港。使用小地圖、導覽或下方工具列前往各處，按 E 互動，按 B 開背包。想玩最初的單畫面，可從「選單 → 原版潮燈祭畫面」切換。按 G 開啟群島航記，或選「商街」經營店鋪。按 L 或選「島嶼生活」種田、裝潢、回信與潛水。航海測繪後可登岸，從驛站或島上按「回船」繼續航行。按「漫遊」進入回聲港，靠近房門按 E。點右上小地圖前往其他建築，尋找發光碎片再蓋印。五枚章可讀一封島信。第一次儲存後會寫入 v8，請先保留原版匯出檔。</p>
<h2>換裝置與救援</h2><p>在原本頁面選「選單 → 存檔管理 → 匯出目前進度」，再於新入口選「匯入檔案」，核對日數並存入空槽。遇到較新版本或損壞資料時先下載磁碟原文，保留原頁與備份，勿清除網站資料。舊版 Godot 進度獨立。</p>
<p>網站版可離線下載單檔。好友服務需要獨立伺服器，單人劇情不需登入。</p>
<a href="../classic/">開啟經典版</a> · <a href="../version.json">檢視版本摘要</a></html>"""
def verify(dst):
    raw=(dst/'index.html').read_bytes()
    if raw!=TIDE.read_bytes() or b'id="atlas"' not in raw or b'id="sail"' not in raw or b'id="trail"' not in raw or b'id="life"' not in raw:
        raise ValueError('Wrong Tide build')
    if (dst/'tide/index.html').read_text(encoding='utf8')!=REDIRECT or (dst/'help/index.html').read_text(encoding='utf8')!=HELP:
        raise ValueError('Wrong route')
    for name in ['index.html','index.wasm','index.js','index.pck']:
        asset=dst/'classic'/name
        if not asset.is_file() or not asset.stat().st_size:raise ValueError('Missing classic '+name)
    if json.loads((dst/'version.json').read_text())!=dict(sha256=hashlib.sha256(raw).hexdigest(),schema=8,entry='Tide'):
        raise ValueError('Wrong release manifest')
def build(dst):
    raw=TIDE.read_bytes()
    (dst/'index.html').write_bytes(raw)
    for name,data in [('tide',REDIRECT),('help',HELP)]:
        (dst/name).mkdir(exist_ok=True)
        (dst/name/'index.html').write_bytes(data.encode())
    (dst/'version.json').write_text(json.dumps(dict(sha256=hashlib.sha256(raw).hexdigest(),schema=8,entry='Tide')),encoding='utf8')
    verify(dst)
if __name__=='__main__':build(Path(sys.argv[1]))
