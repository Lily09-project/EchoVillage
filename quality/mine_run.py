"""Finish all 200 floors from a new save via rendered controls, without state fixtures."""
from pathlib import Path
import json
import sys
from playwright.sync_api import sync_playwright
from play import classic

out = Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
game = Path(__file__).resolve().parents[1]/'Tide/回聲村_潮燈祭.html'
# Solve by reading the rendered tiles, independent of Journey.cave and Journey.relay.
solve = """level=>{
 const buttons=[...document.querySelectorAll('.cave button')]
 const slots=buttons.map(b=>b.disabled?null:b.textContent)
 if(slots.length!==135||slots.includes('◆')!==(level>100))throw Error('Unexpected board '+level)
 let pos=slots.indexOf('●'),steps=0
 for(const goal of (level>100?'◆123▣':'123▣')){
  const target=slots.indexOf(goal),parent=new Map([[pos,null]]),queue=[pos]
  for(const n of queue)for(const m of [n-1,n+1,n-15,n+15]){
   if(Math.abs(n%15-m%15)>1||slots[m]==null||parent.has(m))continue
   parent.set(m,n)
   queue.push(m)
  }
  if(!parent.has(target))throw Error('No path to '+goal)
  const route=[]
  for(let n=target;n!==pos;n=parent.get(n))route.push(n)
  for(const n of route.reverse()){
   buttons[n].click()
   steps++
  }
  pos=target
 }
 const result={level,steps}
 if(level%20===0){
  const find=part=>[...document.querySelectorAll('#choices button')].find(el=>el.innerText.includes(part))
  result.title=document.querySelector('#title').innerText
  const glyphs=document.querySelector('#body').innerText.split('壁畫　').at(-1).split('\\n')[0].trim().split(/\\s+/)
  if(glyphs.length!==3)throw Error('Invalid clue '+glyphs)
  result.clue=glyphs.join('')
  for(const [i,side] of ['左','中','右'].entries()){
   const drum=()=>find('轉動'+side+'鼓')
   for(let turn=0;turn<2&&!drum().innerText.includes(glyphs[i]);turn++)drum().click()
  }
  find('接通升降梯').click()
 }
 return result
}"""
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge')
    page = browser.new_page(offline=True,reduced_motion='reduce')
    errors, log = [], []
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.set_default_timeout(5000)
    page.goto(game.as_uri())
    classic(page)
    assert page.evaluate('[arch.journey.floor,arch.journey.ore]') == [0,0]
    page.click('#journey')
    for floor in range(1,201):
        page.locator('#choices button').filter(has_text='礦坑').click()
        assert 'B'+str(floor) in page.inner_text('#title')
        log.append(page.evaluate(solve,floor))
        if floor%20==0:
            page.reload()
            page.click('#journey')
            print('B'+str(floor),log[-1]['title'],flush=True)
        assert page.evaluate('[arch.journey.floor,arch.journey.ore]') == [floor,3*floor],floor
        assert not errors,errors
    assert len({row['clue'] for row in log if 'clue' in row})==10
    page.locator('#choices button').filter(has_text='礦坑').click()
    assert '兩百層礦脈已修復' in page.inner_text('#body')
    assert page.evaluate('[arch.journey.floor,arch.journey.ore]') == [200,600]
    browser.close()
(out/'mine-run.json').write_text(json.dumps(log,ensure_ascii=False,indent=2),encoding='utf8')
print('200 層、10 座遺跡、10 次重載、600 顆晶石，終點無重複獎勵')
