from pathlib import Path
import mistune
from bs4 import BeautifulSoup
base=Path(__file__).parent
md=mistune.create_markdown(plugins=['table'])
soup=BeautifulSoup(md((base/'plan.md').read_text(encoding='utf-8')),'html.parser')
nav=[]
for i,h in enumerate(soup.find_all('h2'),1):
 h['id']='part'+str(i)
 nav.append('<a href="#part%d">%s</a>'%(i,h.get_text()))
for table in soup.select('table'):
 table.wrap(soup.new_tag('div',attrs={'class':'scroll'}))
next(t for t in soup.select('table') if '沉鐘城' in t.get_text() and '開放條件' in t.get_text())['id']='places'
next(t for t in soup.select('table') if '外海區域' in t.get_text())['id']='outer'
next(t for t in soup.select('table') if 'P9' in t.get_text() and '製作範圍' in t.get_text())['id']='later'
phase=next(t for t in soup.select('table') if 'P0' in t.get_text())
phase['id']='phase'
for table in (phase,soup.find(id='later')):
    for row in table.tbody.find_all('tr'):
        lo,hi=map(int,row.find_all('td')[3].get_text(strip=True).split('–'))
        if not 0<lo<=hi:raise ValueError('Invalid work estimate')
page=(base/'shell.html.in').read_text(encoding='utf8')
page=page.replace('@@NAV@@',''.join(nav)).replace('@@CONTENT@@',str(soup))
(base/'群島來信_完整企劃.html').write_text(page,encoding='utf8')
