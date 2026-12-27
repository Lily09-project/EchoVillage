"""Offline round trip and invalid layout checks for the map editor."""
import json
import subprocess
import tempfile
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from play import classic

out = Path(sys.argv[1])
out.mkdir(exist_ok=True, parents=True)
editor = Path(__file__).resolve().parents[1] / "tools/harbor-editor.html"
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    p = browser.new_page(offline=True)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(editor.as_uri())
    assert not errors, errors
    assert p.locator("option").count() == 17
    x, y = p.locator("input[type=number]").all()
    for value in ("0", "80"):
        x.fill(value)
        y.fill(value)
        p.click("#place")
        assert p.locator("#undo").is_enabled() == (value == "80")
    with p.expect_download() as download:
        p.click("#save")
    path = out / "harbor-layout.json"
    download.value.save_as(path)
    assert json.loads(path.read_text(encoding="utf8"))[0] == ["海風別院", 80, 80]
    p.click("#undo")
    assert x.input_value() == "120"
    p.set_input_files("input[type=file]", path)
    p.wait_for_function("document.querySelector('input').value==='80'")
    p.set_input_files("input[type=file]", {"name":"bad.json","mimeType":"application/json","buffer":b"{"})
    p.locator("output").filter(has_text="無法讀取").wait_for()
    assert x.input_value() == "80" and not errors, errors
    p.screenshot(path=out/"editor.png")
    with tempfile.TemporaryDirectory(dir=out) as folder:
        custom = Path(folder) / "preview.html"
        command = ["node", str(editor.with_name("build-harbor.cjs")), str(path), str(custom)]
        subprocess.run(command, check=True, timeout=60)
        p.goto(custom.resolve().as_uri())
        assert p.evaluate("Harbor.places[0].slice(1,3)") == [80,80]
        p.locator("#harbor output").filter(has_text="回聲港").wait_for()
        p.get_by_role("button",name="導覽",exact=True).click()
        p.get_by_role("button",name="海風別院",exact=True).click()
        p.get_by_role("button",name="進入海風別院",exact=True).click(timeout=20000)
        p.locator("#choices button").filter(has_text="別院布置").click()
        p.locator(".estate canvas").wait_for()
        house = p.locator(".estate")
        with p.expect_download() as export:
            house.get_by_text("下載配置").click()
        blueprint = Path(folder) / "house.json"
        export.value.save_as(blueprint)
        plan = json.loads(blueprint.read_text(encoding="utf8"))
        original_home = p.evaluate("arch.estate")
        assert plan["floors"] == original_home
        plan["floors"][1][0] = 9
        blueprint.write_text(json.dumps(plan), encoding="utf8")
        house.locator("input[type=file]").set_input_files(blueprint)
        house.locator("output").filter(has_text="已預覽").wait_for()
        assert p.evaluate("arch.estate") == original_home
        house.get_by_text("復原", exact=True).click()
        house.get_by_text("重做", exact=True).click()
        house.get_by_text("儲存藍圖").click()
        assert p.evaluate("arch.estate") == plan["floors"]
        house.locator("input[type=file]").set_input_files(path)
        house.locator("output").filter(has_text="未匯入").wait_for()
        assert p.evaluate("arch.estate") == plan["floors"]
        assert not errors, errors
        original = custom.read_bytes()
        result = subprocess.run(command, capture_output=True, timeout=60)
        assert result.returncode and b"EEXIST" in result.stderr and custom.read_bytes()==original
        manuscript = Path(folder) / "letters.json"
        book = Path(folder) / "book.html"
        tool = str(editor.with_name("edit-letters.cjs"))
        subprocess.run(["node",tool,"export",str(manuscript)],check=True)
        rows = json.loads(manuscript.read_text(encoding="utf8"))
        rows[0]["body"] = "燈影下的信封 </script><b>港口</b>"
        manuscript.write_text(json.dumps(rows,ensure_ascii=False),encoding="utf8")
        subprocess.run(["node",tool,"build",str(manuscript),str(book)],check=True)
        p.goto(book.resolve().as_uri())
        classic(p)
        p.click("#journey")
        p.locator("#choices button").filter(has_text="五卷島信").click()
        assert rows[0]["body"] in p.inner_text("#body")
        assert p.locator("#body b").count()==0
        p.locator("#choices button").filter(has_text="收錄這一頁").click()
        assert p.evaluate("arch.story.page===1") and not errors,errors
    browser.close()
    print("17 個地點、拒絕水域、復原、下載、重新匯入與錯誤資料保護、自訂地圖尋路、防覆寫及島信內容試玩通過")
