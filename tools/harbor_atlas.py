"""Export reproducible, deduplicated pixel art using the game's own drawing functions."""
import base64
import hashlib
import json
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DRAW = """() => {
 const sprites=[], sheet=document.createElement('canvas')
 const cell=128, ctx=sheet.getContext('2d')
 sheet.width=8*cell
 sheet.height=8*cell
 function add(id, draw){
  c.clearRect(0,0,cell,cell)
  seed=312
  draw()
  const data=c.getImageData(0,0,cell,cell)
  let minX=cell,minY=cell,maxX=-1,maxY=-1
  for(let i=0;i<cell*cell;i++){
   if(!data.data[i*4+3])continue
   const x=i%cell,y=Math.floor(i/cell)
   minX=Math.min(minX,x);maxX=Math.max(maxX,x)
   minY=Math.min(minY,y);maxY=Math.max(maxY,y)
  }
  if(maxX<0||!minX||!minY||maxX>=cell-1||maxY>=cell-1)throw Error('Empty or clipped '+id)
  const x=sprites.length%8*cell,y=Math.floor(sprites.length/8)*cell
  if(y>=sheet.height)throw Error('Atlas overflow')
  ctx.putImageData(data,x,y)
  sprites.push({id,x:x+minX,y:y+minY,w:maxX-minX+1,h:maxY-minY+1,
   anchor:[64-minX,96-minY],png:c.canvas.toDataURL()})
 }
 Harbor.places.forEach(([name],i)=>add('建築/'+name,()=>Harbor.house(64,96,i,0)))
 for(let type=0;type<3;type++)add('植物/'+type,()=>tree(64,96,16,type))
 for(const kind of ['grass','pine','snow','road','sand','river','bridge','sea']){
  for(let season=0;season<4;season++)add('地表/'+kind+'/'+'春夏秋冬'[season],
   ()=>Harbor.ground(64,96,kind,15,season))
 }
 for(let i=0;i<3;i++)for(let step=-1;step<=1;step++)
  add('居民/'+i+'/'+step,()=>person(64,96,i,step,1))
 return {sprites,image:sheet.toDataURL()}
}"""


def render(page):
    page.set_content('<canvas width="128" height="128"></canvas>')
    island = (ROOT/'Tide/island.js').read_text(encoding='utf8')
    harbor = (ROOT/'Tide/harbor.js').read_text(encoding='utf8')
    start = 'return {size,places,walk,river,route,roster,open}'
    if harbor.count(start) != 1:
        raise ValueError('Check Harbor exports before building the atlas')
    page.add_script_tag(content=island.split('\nterrain()\n')[0])
    page.add_script_tag(content=harbor.replace(start, 'return {places,house,ground}'))
    return page.evaluate(DRAW)


def png(url):
    raw = base64.b64decode(url.split(',',1)[1],validate=True)
    if not raw.startswith(b'\x89PNG\r\n\x1a\n'):
        raise ValueError('Invalid PNG')
    return raw


def manifest(data):
    hashes, assets = {}, {}
    for row in data['sprites']:
        key = row['id']
        if key in assets:
            raise ValueError('Duplicate key '+key)
        digest = hashlib.sha256(png(row['png'])).hexdigest()
        assets[key] = {k: v for k,v in row.items() if k not in ('png','id')}
        assets[key].update(sha256=digest, original=hashes.setdefault(digest,key))
    return {'unique':len(hashes),'assets':assets,'sha256':hashlib.sha256(png(data['image'])).hexdigest()}


if __name__ == '__main__':
    out = Path(sys.argv[1])
    out.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge')
        data = render(browser.new_page(offline=True))
        assert manifest(data) == manifest(render(browser.new_page(offline=True)))
        browser.close()
    index = manifest(data)
    assert len(index['assets']) == 60
    buildings = [item['sha256'] for key,item in index['assets'].items() if key.startswith('建築/')]
    assert len(set(buildings)) == len(buildings) == 16, 'Building sprites must be distinct'
    assert index['assets']['建築/港灣驛站']['h'] >= 77
    try:
        manifest(dict(data,sprites=data['sprites']*2))
    except ValueError as err:
        assert 'Duplicate key' in str(err)
    else:
        raise AssertionError('Duplicate key accepted')
    (out/'harbor.png').write_bytes(png(data['image']))
    (out/'harbor.json').write_text(json.dumps(index,indent=2,ensure_ascii=False),encoding='utf8')
    print(len(index['assets']), '個圖集項目，',index['unique'],'個不同畫面，邊界、重複鍵及重建一致性通過')
